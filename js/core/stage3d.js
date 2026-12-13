// ============================================================
//  3D 训练场舞台：Three.js 渲染 GLB 队列（主角 + 队员），
//  整块透明 WebGL 画布铺在 2D 主画布"背后"，作为游戏的"场景层"。
//  2D 主画布只画 UI（轨道/音符/判定/HUD/结算）。
//
//  · 每关可给一套相机运镜（side / front 两个机位，focus 0..1 平滑过渡）
//  · 高潮段把 focus 推到 1（正前方），段过后再转回侧边
//  · 主角动画由关卡通过 play()/pulse() 驱动；队员统一循环走/跑
//  · THREE 缺失（微信端）→ available=false，全部空操作，rhythm 回退 2D 舞台
// ============================================================

const Stage3D = {
  available: (typeof globalThis.THREE !== 'undefined'),
  ready: false,
  _renderer: null, _scene: null, _cam: null,
  _model: null, _chars: [], _mixers: [], _anims: {},
  _ground: null, _groundTex: null,
  _camSide: null, _camFront: null, _look: null,
  _focus: 0, _focusTarget: 0,
  _speed: 1, _march: 0,          // _march：累计行进（驱动地面滚动）
  _playerAnim: 'Idle_Neutral', _npcAnim: 'Walk',
  _pending: [],
  _w: 0, _h: 0,

  // 每人肤色（主角=你 略亮，队员各不相同，便于区分）
  _tints() { return [0xf0c8a0, 0x9d6b3d, 0xd9a066, 0xc68642, 0x8d5524]; },

  // 机位默认（侧边 / 正前方），lookAt 固定在地面队列中心
  // 人物朝 +Z 排成"一路纵队"（沿 Z 纵深）：
  //   side  = 从 +X 看过去 → 整列都是侧身（行进侧影）
  //   front = 从 +Z 看过去 → 整列正脸
  _camDefaults() {
    const s = new THREE.Vector3(4.7, 0.95, 0.0);
    const f = new THREE.Vector3(0.0, 0.95, 5.4);
    const l = new THREE.Vector3(0.0, 0.6, 0.0);
    return { side: s, front: f, look: l };
  },

  _applyCamera(opts) {
    const THREE = globalThis.THREE;
    const d = this._camDefaults();
    const cam = (opts && opts.camera) || {};
    this._camSide = (cam.side && new THREE.Vector3().fromArray(cam.side)) || d.side;
    this._camFront = (cam.front && new THREE.Vector3().fromArray(cam.front)) || d.front;
    this._look = (cam.look && new THREE.Vector3().fromArray(cam.look)) || d.look;
    this._focus = this._focusTarget = 0;
    if (this._cam) { this._cam.position.copy(this._camSide); this._cam.lookAt(this._look); }
  },

  // opts: { count, camera: {side?, front?, look?} }
  // 可重复调用：首次初始化 WebGL/模型；之后仅刷新相机机位（每关独立运镜）
  ensure(opts) {
    opts = opts || {};
    if (opts.playerAnim) this._playerAnim = opts.playerAnim;
    if (opts.npcAnim) this._npcAnim = opts.npcAnim;
    if (this._renderer) {
      this._applyCamera(opts);
      if (this.ready) this._applyAnims();   // 切关后按本关动作重放整队
      return;
    }
    if (!this.available) return;
    const THREE = globalThis.THREE;
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1);
    const W3 = Math.round((globalThis.canvas ? globalThis.canvas.width : 900));
    const H3 = Math.round((globalThis.canvas ? globalThis.canvas.height : 500));
    this._w = W3; this._h = H3;

    const canvas = document.createElement('canvas');
    canvas.width = W3; canvas.height = H3;
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:0;';
    // 放到 body 最前，确保在主画布(z-index:1)背后
    document.body.insertBefore(canvas, document.body.firstChild);
    this._canvas = canvas;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(dpr);
    renderer.setSize(W3, H3, false);
    this._renderer = renderer;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0b120c, 5, 16);
    const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x243318, 0.95);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff0cc, 0.85); key.position.set(3, 6, 4); scene.add(key);
    const rim = new THREE.DirectionalLight(0x7fa0ff, 0.4); rim.position.set(-3, 3, -3); scene.add(rim);
    this._scene = scene;

    const cam = new THREE.PerspectiveCamera(38, W3 / H3, 0.05, 60);
    this._cam = cam;

    this._applyCamera(opts);
    this._buildGround(scene);

    // 加载模型：把 GLB 抓一次缓存，然后 parse N 次得到 N 个"完全独立"的角色
    // （three.js r128 的 clone() 不重建蒙皮骨骼，克隆体会挤到原型位置；
    //   多次 parse 得到的每个角色骨骼/材质都独立，天然正确、可各自染色）
    const THREE2 = THREE;
    const loader = new THREE2.GLTFLoader();
    const count = Math.max(1, Math.min(6, opts.count || 5));
    const spacing = 0.66;
    const tints = this._tints();
    const mid = Math.floor((count - 1) / 2);
    this._pendingNums = [];
    let built = 0;

    const finishAll = () => {
      this._pendingNums.sort((a, b) => a.z - b.z).forEach((p, k) => {
        this._makeNumberSprite(String(k + 1), false, scene).position.set(p.x, 1.16, p.z);
      });
      this._pendingNums = null;
      this.ready = true;
      this._applyAnims();
      this._flushPending();
    };

    const addChar = (gltf, i) => {
      const root = gltf.scene;
      // 归一化：居中 + 脚底到 y=0 + 缩放到身高 1.0
      const box = new THREE2.Box3().setFromObject(root);
      const size = box.getSize(new THREE2.Vector3());
      const ctr = box.getCenter(new THREE2.Vector3());
      const s = 1.0 / (size.y || 1);
      root.scale.set(s, s, s);
      // 居中偏移（脚底到 y=0、模型居 x/z 中心），放置时叠加
      const offX = -ctr.x, offY = -box.min.y, offZ = -ctr.z;
      if (i === 0) {
        this._model = root;
        gltf.animations.forEach(c => { this._anims[c.name] = c; });
      }
      const isPlayer = (i === mid);
      // 一路纵队：沿 Z 纵深排开，主角(你)在 z=0，其余前后等距；朝 +Z
      const z = (i - mid) * spacing;
      root.position.set(offX, offY, z + offZ);
      this._tintSkin(root, tints[i % tints.length]);
      scene.add(root);
      const mixer = new THREE2.AnimationMixer(root);
      this._chars.push({ obj: root, mixer, isPlayer });
      this._mixers.push(mixer);
      if (isPlayer) this._makeNumberSprite('你', true, scene).position.set(0, 1.16, z);
      else this._pendingNums.push({ x: 0, z: z });
      built++;
      if (built >= count) finishAll();
    };

    const buildAll = (buf) => {
      for (let i = 0; i < count; i++) {
        loader.parse(buf, '', (gltf) => {
          try { addChar(gltf, i); }
          catch (e) { console.warn('[Stage3D] 角色构建失败', e); }
        }, (e) => { console.warn('[Stage3D] parse 失败', e); });
      }
    };

    if (this._glbCache) { buildAll(this._glbCache); }
    else {
      fetch('../images/hero.glb')
        .then(r => (r.ok ? r.arrayBuffer() : null))
        .then(buf => {
          if (!buf) { console.warn('[Stage3D] GLB 抓取失败，回退 2D'); return; }
          this._glbCache = buf;
          buildAll(buf);
        })
        .catch(e => console.warn('[Stage3D] GLB 抓取失败，回退 2D', e));
    }

    this.ready = false; // 模型未加载完前不算 ready
    this._loading = true;
  },

  // 把角色的"皮肤"材质染成指定肤色（每个角色骨骼/材质独立，直接染色即可）
  _tintSkin(cloneObj, hex) {
    cloneObj.traverse(o => {
      if (o.isMesh && o.material) {
        const m = o.material;
        if (m.name === 'Skin' || m.name === 'skin') {
          o.material = m.clone();
          o.material.color.setHex(hex);
        }
      }
    });
  },

  // 头顶编号标签（sprite，始终面向相机）
  _makeNumberSprite(text, isPlayer, scene) {
    const THREE = globalThis.THREE;
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    g.clearRect(0, 0, 128, 128);
    // 圆形底
    g.beginPath(); g.arc(64, 64, 54, 0, Math.PI * 2);
    g.fillStyle = isPlayer ? 'rgba(255,209,102,.95)' : 'rgba(40,52,32,.9)';
    g.fill();
    g.lineWidth = 5; g.strokeStyle = isPlayer ? 'rgba(120,80,20,.9)' : 'rgba(200,224,138,.7)';
    g.stroke();
    g.font = `bold ${isPlayer ? 50 : 62}px sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = isPlayer ? '#5a3a08' : '#e8ffb0';
    g.fillText(text, 64, 66);
    const tex = new THREE.CanvasTexture(cv);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false }));
    sp.scale.set(0.3, 0.3, 1);
    sp.renderOrder = 999;
    scene.add(sp);
    return sp;
  },

  _buildGround(scene) {
    const THREE = globalThis.THREE;
    const cw = 256, ch = 512;
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const g = cv.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, ch);
    grad.addColorStop(0, '#1b2a17'); grad.addColorStop(1, '#0d150c');
    g.fillStyle = grad; g.fillRect(0, 0, cw, ch);
    // 训练场跑道横线（随滚动产生前进感）
    g.strokeStyle = 'rgba(150,200,110,0.35)'; g.lineWidth = 3;
    for (let i = 0; i <= 8; i++) { const y = i / 8 * ch; g.beginPath(); g.moveTo(0, y); g.lineTo(cw, y); g.stroke(); }
    g.strokeStyle = 'rgba(150,200,110,0.18)'; g.lineWidth = 1;
    for (let i = 0; i <= 6; i++) { const x = i / 6 * cw; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, ch); g.stroke(); }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 6);
    this._groundTex = tex;
    const geo = new THREE.PlaneGeometry(9, 24);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0.0 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, 0, -6);
    scene.add(mesh);
    this._ground = mesh;
  },

  _applyAnims() {
    this._chars.forEach((c, i) => {
      const name = c.isPlayer ? this._playerAnim : this._npcAnim;
      this._playOn(c, name);
    });
  },
  _playOn(c, name) {
    const clip = this._anims[name] || this._anims['Idle_Neutral'] || null;
    if (!clip || !c.mixer) return;
    if (c._clip === clip) { if (c._active) c._active.setEffectiveTimeScale(this._speed); return; }
    const action = c.mixer.clipAction(clip);
    if (c._active && c._active !== action) c._active.fadeOut(0.18);
    action.reset().fadeIn(0.18).play();
    action.setEffectiveTimeScale(this._speed);
    c._active = action; c._clip = clip;
  },

  // 切主角动画（队员不变）
  play(name) {
    if (!this.ready) { this._pending.push(['play', name]); return; }
    this._playerAnim = name;
    const c = this._chars.find(c => c.isPlayer);
    if (c) this._playOn(c, name);
  },
  // 整队切动画（如"立定"全体停）
  setAll(name) {
    if (!this.ready) { this._pending.push(['setAll', name]); return; }
    this._npcAnim = name; this._playerAnim = name;
    this._chars.forEach(c => this._playOn(c, name));
  },
  setNpcAnim(name) { if (this.ready) { this._npcAnim = name; this._chars.forEach(c => { if (!c.isPlayer) this._playOn(c, name); }); } },
  setSpeed(s) { this._speed = s; this._chars.forEach(c => { if (c._active) c._active.setEffectiveTimeScale(s); }); },

  // focus 0=侧边 1=正前方；传 0..1 目标，内部平滑
  setFocusTarget(f) { this._focusTarget = Math.max(0, Math.min(1, f)); },
  setFocus(f) { this._focus = this._focusTarget = Math.max(0, Math.min(1, f)); },

  // 节拍脉冲：轻微弹跳 + 地面加速
  pulse() { if (this.ready) this._pulse = 0.18; },
  // 每拍：全员弹跳 + 队员(NPC)切到本拍动作（整队行进/踢/出拳）；
  // 主角保留自己的动作，由 hitAnim / 关卡在命中时驱动
  pulseAll(name) {
    if (!this.ready) return;
    this._pulse = 0.18;
    if (name) this._chars.forEach(c => { if (!c.isPlayer) this._playOn(c, name); });
  },

  _flushPending() {
    this._pending.forEach(([k, v]) => {
      if (k === 'play') this.play(v);
      else if (k === 'setAll') this.setAll(v);
    });
    this._pending = [];
  },

  // dt 秒。由 rhythm.update 每帧驱动
  update(dt, state) {
    if (!this.ready) return;
    dt = dt || 0.016;
    if (this._mixers) for (const m of this._mixers) m.update(dt);
    // 相机：focus 平滑 + 正前方机位
    this._focus += (this._focusTarget - this._focus) * Math.min(1, dt * 3.2);
    const f = this._focus;
    const t = nowSec();
    const px = this._camSide.x + (this._camFront.x - this._camSide.x) * f;
    const py = this._camSide.y + (this._camFront.y - this._camSide.y) * f;
    const pz = this._camSide.z + (this._camFront.z - this._camSide.z) * f;
    // 高潮时轻微环绕 + 呼吸，增强"运镜"感
    const swing = f * 0.12;
    this._cam.position.set(px + Math.sin(t * 0.5) * swing, py + Math.sin(t * 0.9) * 0.03, pz);
    this._cam.lookAt(this._look);
    // 行进（地面滚动 + 队员位置微动）
    this._march += dt * this._speed;
    if (this._groundTex) this._groundTex.offset.y = -(this._march * 0.6) % 1;
    if (this._pulse > 0) {
      this._pulse = Math.max(0, this._pulse - dt);
      const p = this._chars.find(c => c.isPlayer);
      if (p) p.obj.position.y = Math.sin((1 - this._pulse / 0.18) * Math.PI) * 0.03;
    }
  },

  render() {
    if (!this.ready || !this._renderer) return;
    this._renderer.render(this._scene, this._cam);
  },

  destroy() {
    if (this._canvas && this._canvas.parentNode) this._canvas.parentNode.removeChild(this._canvas);
    if (this._renderer) { this._renderer.dispose(); this._renderer = null; }
    this._chars = []; this._mixers = []; this._scene = null; this._model = null;
    this.ready = false;
  },
};

globalThis.Stage3D = Stage3D;
globalThis.Hero3D = Stage3D; // 兼容旧引用（qibuzou PoC 曾用 Hero3D）
