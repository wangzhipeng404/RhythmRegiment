// ============================================================
//  3D 训练场舞台：Three.js 渲染 GLB 队列（主角 + 队员），
//  整块透明 WebGL 画布铺在 2D 主画布"背后"，作为游戏的"场景层"。
//  2D 主画布只画 UI（轨道/音符/判定/HUD/结算）。
//
//  · 每关可给一套相机运镜（side / front 两个机位，focus 0..1 平滑过渡）
//  · 高潮段把 focus 推到 1（正前方），段过后再转回侧边
//  · 主角动画由关卡通过 play()/pulse() 驱动；队员统一循环走/跑
//  · 浏览器：独立透明 WebGL 画布铺在 2D 主画布背后
//  · 小游戏：无 DOM，渲染到离屏 WebGL 画布，由 rhythm 每帧合成到主画布
//  · 任一环节失败 → available=false，全部空操作，rhythm 回退 2D 舞台
// ============================================================

// 垫片没就位时的兜底：直接向 wx 要离屏画布，补上 three 用到的几个 DOM 方法
function wxOffscreenCanvas(w, h) {
  const cv = wx.createCanvas();
  if (w != null) cv.width = w;
  if (h != null) cv.height = h;
  if (!cv.style) cv.style = {};
  if (!cv.addEventListener) cv.addEventListener = function () {};
  if (!cv.removeEventListener) cv.removeEventListener = function () {};
  if (!cv.setAttribute) cv.setAttribute = function () {};
  return cv;
}

const Stage3D = {
  available: (typeof globalThis.THREE !== 'undefined'),
  ready: false,
  offscreen: false,   // 小游戏：3D 画在离屏画布，需每帧合成到主画布
  _renderer: null, _scene: null, _cam: null,
  _model: null, _chars: [], _mixers: [], _anims: {},
  _ground: null, _groundTex: null,
  _camSide: null, _camFront: null, _look: null,
  _focus: 0, _focusTarget: 0,
  _zoom: 0, _zoomTarget: 0,      // 推近运镜 0..1（高潮段相机朝主体收拢）
  _speed: 1, _march: 0,          // _march：累计行进距离（世界单位，驱动地面/景物滚动）
  _motionTarget: null, _motionCur: 0, _motionInit: false, // 地面滚动速度（单位/秒），null=跟随 _speed
  _fall: null,                   // 立定没稳住时的前扑状态 { t, obj, char }
  _stumble: null,                // 踩错拍时的小踉跄 { t, obj }（不影响走/跑动画）
  _playerAnim: 'Idle_Neutral', _npcAnim: 'Walk',
  _pending: [],
  _w: 0, _h: 0,
  _shaderChecked: false,
  _loadTotal: 0, _loadDone: 0,

  // 每人肤色（主角=你 略亮，队员各不相同，便于区分）
  _tints() { return [0xf0c8a0, 0x9d6b3d, 0xd9a066, 0xc68642, 0x8d5524]; },

  // 机位默认（侧边 / 正前方），lookAt 固定在地面队列中心
  // 人物翻 180° 后朝 -Z 排成"一路纵队"（沿 Z 纵深），侧边相机下朝右走：
  //   side  = 从 +X 看过去 → 整列侧身，朝屏幕右行（从左向右走）
  //   front = 从 -Z 看过去 → 正对队伍正脸
  _camDefaults() {
    const s = new THREE.Vector3(4.7, 0.95, 0.0);
    const f = new THREE.Vector3(0.0, 0.95, -5.4);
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
    this._zoom = this._zoomTarget = 0;
    if (this._cam) { this._cam.position.copy(this._camSide); this._cam.lookAt(this._look); }
  },

  // opts: { count, camera: {side?, front?, look?} }
  // 可重复调用：首次初始化 WebGL/模型；之后仅刷新相机机位（每关独立运镜）
  ensure(opts) {
    opts = opts || {};
    if (opts.playerAnim) this._playerAnim = opts.playerAnim;
    if (opts.npcAnim) this._npcAnim = opts.npcAnim;
    if (this._fall && this._fall.obj) { this._fall.obj.rotation.x = 0; this._fall = null; }
    if (this._stumble && this._stumble.obj) { this._stumble.obj.rotation.x = 0; this._stumble = null; }
    if (this._renderer) {
      this._applyCamera(opts);
      if (this.ready) this._applyAnims();   // 切关后按本关动作重放整队
      return;
    }
    if (!this.available) return;
    const THREE = globalThis.THREE;
    // 小游戏判定按能力走，不单靠垫片标志：开发者工具有假 document，
    // 但 fetch 不存在；真实微信端两者都没有 fetch。
    const hasWxCanvas = typeof wx !== 'undefined' && typeof wx.createCanvas === 'function';
    const isWx = !!(globalThis.__WX_GAME__ || (hasWxCanvas && typeof fetch !== 'function'));
    this.offscreen = isWx;

    // 小游戏：屏幕画布已被 2D 占用，3D 只能渲染到离屏 WebGL 画布，
    // 每帧再由 drawUnder() 合成到主画布。3D 分辨率取逻辑尺寸的 1~1.5 倍省性能。
    let W3, H3, pix;
    if (isWx) {
      const screenDpr = (globalThis.canvas && globalThis.W) ? globalThis.canvas.width / globalThis.W : 1;
      const q = Math.min(1.5, Math.max(1, screenDpr || 1));
      W3 = Math.round((globalThis.W || 900) * q);
      H3 = Math.round((globalThis.H || 500) * q);
      pix = 1;
    } else {
      pix = Math.min(2, globalThis.devicePixelRatio || 1);
      W3 = Math.round(globalThis.canvas ? globalThis.canvas.width : 900);
      H3 = Math.round(globalThis.canvas ? globalThis.canvas.height : 500);
    }
    this._w = W3; this._h = H3;

    let canvas;
    if (isWx) {
      canvas = globalThis.__makeCanvas ? globalThis.__makeCanvas(W3, H3) : wxOffscreenCanvas(W3, H3);
    } else {
      canvas = document.createElement('canvas');
      canvas.width = W3; canvas.height = H3;
      canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:0;';
      // 放到 body 最前，确保在主画布(z-index:1)背后
      document.body.insertBefore(canvas, document.body.firstChild);
    }
    this._canvas = canvas;

    // 小游戏统一用 WebGL1：微信的 WebGL2 实现不完整，编译 three r128
    // 的 GLSL 1.0 片元着色器会报 "Fragment shader is not compiled"。
    let glCtx = null;
    if (isWx) {
      const attrs = {
        alpha: true, antialias: true, depth: true, stencil: true,
        preserveDrawingBuffer: true, premultipliedAlpha: true,
      };
      glCtx = canvas.getContext('webgl', attrs) || canvas.getContext('experimental-webgl', attrs);
      if (!glCtx) { this._fail('WebGL 上下文创建失败'); return; }
      try { console.log('[Stage3D] WebGL1 初始化', glCtx.getParameter(glCtx.VERSION)); } catch (e) {}
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, context: glCtx || undefined, alpha: true, antialias: true, preserveDrawingBuffer: isWx });
    } catch (e) {
      this._fail('WebGL 初始化失败 ' + (e && e.message ? e.message : e));
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(pix);
    renderer.setSize(W3, H3, false);
    this._renderer = renderer;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x1a2d3a, 8, 30);
    const hemi = new THREE.HemisphereLight(0xdfe8ff, 0x3a5228, 1.1);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff5d6, 1.0); key.position.set(4, 7, 5); scene.add(key);
    const rim = new THREE.DirectionalLight(0x7fa0ff, 0.5); rim.position.set(-4, 3, -3); scene.add(rim);
    const fill = new THREE.DirectionalLight(0xffe0b0, 0.3); fill.position.set(-2, 2, 6); scene.add(fill);
    this._scene = scene;

    const cam = new THREE.PerspectiveCamera(38, W3 / H3, 0.05, 60);
    this._cam = cam;

    this._applyCamera(opts);
    this._buildSky(scene);
    this._buildGround(scene);
    this._buildEnvironment(scene);

    // 加载模型：把 GLB 抓一次缓存，然后 parse N 次得到 N 个"完全独立"的角色
    // （three.js r128 的 clone() 不重建蒙皮骨骼，克隆体会挤到原型位置；
    //   多次 parse 得到的每个角色骨骼/材质都独立，天然正确、可各自染色）
    const THREE2 = THREE;
    const loader = new THREE2.GLTFLoader();
    const count = Math.max(1, Math.min(6, opts.count || 5));
    this._loadTotal = count;
    this._loadDone = 0;
    const spacing = 0.66;
    const tints = this._tints();
    const mid = Math.floor((count - 1) / 2);
    let built = 0;

    const finishAll = () => {
      if (this._loadTimer) { clearTimeout(this._loadTimer); this._loadTimer = null; }
      if (!this.available) return;   // 已超时回退 2D，不再切回
      this._loadDone = this._loadTotal;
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
      // 一路纵队：沿 Z 纵深排开，主角(你)在 z=0，其余前后等距；
      // 模型朝 +Z，翻 180° 后朝 -Z（+X 侧边相机下朝右走）；
      // 正前方相机(-Z)此时正对整列正脸
      root.rotation.y = Math.PI;
      const z = (i - mid) * spacing;
      root.position.set(offX, offY, z + offZ);
      this._tintSkin(root, tints[i % tints.length]);
      scene.add(root);
      // 脚下软阴影（径向渐变 sprite），让角色"落地"
      const sh = this._makeContactShadow(scene);
      sh.position.set(offX, 0.015, z + offZ);
      const mixer = new THREE2.AnimationMixer(root);
      this._chars.push({ obj: root, mixer, isPlayer });
      this._mixers.push(mixer);
      // 只在主角头上放"向下三角"标识；其他 NPC 不再出现任何数字/标签
      if (isPlayer) this._makePlayerMarker(scene).position.set(0, 1.16, z);
      built++;
      this._loadDone = built;
      if (built >= count) finishAll();
    };

    // 逐个解析、每帧之间让出主线程：手机端一次 parse 可能要几百毫秒，
    // 排队 5 次同步解析会长时间冻住加载界面。
    const buildAll = (buf) => {
      let i = 0;
      const step = () => {
        if (i >= count || !this.available) return;
        const idx = i++;
        loader.parse(buf, '', (gltf) => {
          try { addChar(gltf, idx); }
          catch (e) { console.warn('[Stage3D] 角色构建失败', e); }
          setTimeout(step, 0);
        }, (e) => {
          console.warn('[Stage3D] parse 失败', e);
          setTimeout(step, 0);
        });
      };
      step();
    };

    // GLB 统一走线上地址：小游戏包体限制严格，模型不随包分发。
    // 小游戏需在后台把 wangzhipeng404.github.io 加入 request 合法域名。
    const GLB_URL = 'https://wangzhipeng404.github.io/RhythmRegiment/images/hero.glb';

    const fetchGlb = (url) => {
      if (typeof fetch !== 'function') return Promise.resolve(false);
      return fetch(url)
        .then(r => {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.arrayBuffer();
        })
        .then(buf => { this._glbCache = buf; buildAll(buf); return true; })
        .catch(e => {
          console.warn('[Stage3D] GLB 抓取失败', url, e && e.message ? e.message : e);
          return false;
        });
    };

    // 小游戏没有 fetch，用 wx.request 拉 arraybuffer
    const wxLoadGlb = () => new Promise((resolve) => {
      if (typeof wx === 'undefined' || typeof wx.request !== 'function') { resolve(false); return; }
      wx.request({
        url: GLB_URL,
        method: 'GET',
        responseType: 'arraybuffer',
        timeout: 20000,
        success: (res) => {
          const d = res && res.data;
          if (res && res.statusCode >= 200 && res.statusCode < 300 && d && d.byteLength) {
            this._glbCache = d;
            buildAll(d);
            resolve(true);
          } else {
            console.warn('[Stage3D] GLB 请求异常', res && res.statusCode);
            resolve(false);
          }
        },
        fail: (e) => {
          console.warn('[Stage3D] GLB 请求失败', e && e.errMsg ? e.errMsg : e);
          resolve(false);
        },
      });
    });

    // 线上不可用时退回代码包内文件（调试期兜底）
    const loadLocalGlb = () => {
      let wxFS = null;
      try {
        if (typeof wx !== 'undefined' && wx.getFileSystemManager) {
          const f = wx.getFileSystemManager();
          if (f && typeof f.readFileSync === 'function') wxFS = f;
        }
      } catch (e) { wxFS = null; }
      if (!wxFS) return false;
      let buf = null;
      const paths = ['images/hero.glb', '/images/hero.glb', 'images/hero.glb.stl', '/images/hero.glb.stl'];
      for (const p of paths) {
        try { buf = wxFS.readFileSync(p); } catch (e) { buf = null; }
        if (buf) break;
      }
      if (buf) { this._glbCache = buf; buildAll(buf); return true; }
      return false;
    };

    if (this._glbCache) { buildAll(this._glbCache); }
    else if (isWx) {
      wxLoadGlb().then(ok => {
        if (ok || !this.available) return;
        if (!loadLocalGlb()) this._fail('GLB 加载失败（网络与代码包均不可用）');
      });
    } else {
      // 浏览器：优先本地文件，失败再走线上
      fetchGlb('../images/hero.glb').then(ok => {
        if (!ok && this.available) fetchGlb(GLB_URL).then(ok2 => {
          if (!ok2 && this.available) this._fail('GLB 抓取失败');
        });
      });
    }

    this.ready = false; // 模型未加载完前不算 ready
    if (!this.available) return;   // 同步阶段已失败（如 GLB 读取失败）
    this._loading = true;
    this._loadTimer = setTimeout(() => {
      if (!this.ready) this._fail('模型加载超时');
    }, 30000);
  },

  // 加载进度 0..1：3D 不可用（已回退 2D）视为"无需再等"
  progress() {
    if (this.ready) return 1;
    if (!this.available) return 1;
    const t = this._loadTotal || 0;
    return t ? Math.min(1, (this._loadDone || 0) / t) : 0;
  },

  // 3D 不可用（WebGL/模型/合成任一失败）：整块降级为 2D 舞台，不阻塞游戏
  _fail(msg) {
    if (msg) console.warn('[Stage3D] ' + msg + '，回退 2D');
    this.available = false;
    this.ready = false;
    this._loading = false;
    if (this._loadTimer) { clearTimeout(this._loadTimer); this._loadTimer = null; }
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

  // 脚下软阴影：径向渐变黑椭圆 sprite，铺在地面上让角色落地
  _makeContactShadow(scene) {
    const THREE = globalThis.THREE;
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 64;
    const g = cv.getContext('2d');
    const grad = g.createRadialGradient(64, 32, 4, 64, 32, 62);
    grad.addColorStop(0, 'rgba(0,0,0,0.5)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.save(); g.translate(64, 32); g.scale(1, 0.5); g.beginPath(); g.arc(0, 0, 60, 0, Math.PI * 2); g.fill(); g.restore();
    const tex = new THREE.CanvasTexture(cv);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(0.7, 0.35, 1);
    sp.renderOrder = 1;
    scene.add(sp);
    return sp;
  },

  // 玩家标识：头顶向下的三角形箭头（金色，指向脚下，始终面向相机）
  _makePlayerMarker(scene) {
    const THREE = globalThis.THREE;
    const cv = document.createElement('canvas'); cv.width = 128; cv.height = 128;
    const g = cv.getContext('2d');
    g.clearRect(0, 0, 128, 128);
    // 向下三角（略圆角观感），指向下方=指向玩家
    g.beginPath();
    g.moveTo(28, 34); g.lineTo(100, 34); g.lineTo(64, 98);
    g.closePath();
    g.fillStyle = 'rgba(255,209,102,.95)';
    g.fill();
    g.lineWidth = 7; g.lineJoin = 'round'; g.strokeStyle = 'rgba(120,80,20,.95)';
    g.stroke();
    const tex = new THREE.CanvasTexture(cv);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true }));
    sp.scale.set(0.34, 0.34, 1);
    sp.renderOrder = 999;
    scene.add(sp);
    return sp;
  },

  // 天空穹顶：竖向渐变（地平线暖色 → 顶部蓝），营造清晨训练场的天光
  _buildSky(scene) {
    const THREE = globalThis.THREE;
    const cv = document.createElement('canvas'); cv.width = 4; cv.height = 256;
    const g = cv.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, '#3a6ea5');   // 顶部：淡蓝
    grad.addColorStop(0.55, '#6f9cc4');  // 中部
    grad.addColorStop(0.85, '#b8d0dc');  // 地平线附近：暖白
    grad.addColorStop(1.0, '#e8dcc4');   // 地平线：暖黄
    g.fillStyle = grad; g.fillRect(0, 0, 4, 256);
    const tex = new THREE.CanvasTexture(cv);
    const geo = new THREE.SphereGeometry(40, 24, 16);
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false });
    const dome = new THREE.Mesh(geo, mat);
    dome.position.set(0, 0, 0);
    scene.add(dome);
    this._sky = dome;
  },

  // 跑道地面：更宽 + 白边线 + 车道分隔，随滚动前进
  _buildGround(scene) {
    const THREE = globalThis.THREE;
    const cw = 256, ch = 512;
    const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
    const g = cv.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, ch);
    grad.addColorStop(0, '#2a3d20'); grad.addColorStop(1, '#16240f');
    g.fillStyle = grad; g.fillRect(0, 0, cw, ch);
    // 跑道两侧白边线
    g.strokeStyle = 'rgba(240,245,220,0.5)'; g.lineWidth = 5;
    g.beginPath(); g.moveTo(10, 0); g.lineTo(10, ch); g.stroke();
    g.beginPath(); g.moveTo(cw - 10, 0); g.lineTo(cw - 10, ch); g.stroke();
    // 车道分隔虚线
    g.strokeStyle = 'rgba(240,245,220,0.28)'; g.lineWidth = 2;
    g.setLineDash([22, 26]);
    for (let i = 1; i <= 3; i++) { const x = (i / 4) * cw; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, ch); g.stroke(); }
    g.setLineDash([]);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 6);
    this._groundTex = tex;
    const geo = new THREE.PlaneGeometry(14, 44);
    const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0.0 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, 0, -6);
    scene.add(mesh);
    this._ground = mesh;
    // 跑道两侧草地带
    const grassMat = new THREE.MeshStandardMaterial({ color: 0x28401c, roughness: 1.0 });
    const grassL = new THREE.Mesh(new THREE.PlaneGeometry(16, 44), grassMat);
    grassL.rotation.x = -Math.PI / 2; grassL.position.set(-11, 0.001, -6); scene.add(grassL);
    const grassR = new THREE.Mesh(new THREE.PlaneGeometry(16, 44), grassMat);
    grassR.rotation.x = -Math.PI / 2; grassR.position.set(11, 0.001, -6); scene.add(grassR);
  },

  // 环境点缀：跑道边树木 + 灌木 + 远处林带，打破空场单调
  _buildEnvironment(scene) {
    const THREE = globalThis.THREE;
    this._envItems = [];
    // 大地基底：铺到远处，托住林带与草带，避免"悬空"
    const base = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 90),
      new THREE.MeshStandardMaterial({ color: 0x1c2e15, roughness: 1 })
    );
    base.rotation.x = -Math.PI / 2; base.position.set(0, -0.02, -4);
    scene.add(base);
    // 一棵树（树冠 + 树干），返回 group，放在 (x, z)
    const makeTree = (x, z, s) => {
      const grp = new THREE.Group();
      const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.09 * s, 0.13 * s, 0.8 * s, 7),
        new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 1 })
      );
      trunk.position.y = 0.4 * s;
      grp.add(trunk);
      const crownMat = new THREE.MeshStandardMaterial({ color: 0x2f5a22, roughness: 1, flatShading: true });
      const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.55 * s, 0), crownMat); c1.position.y = 1.05 * s;
      const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42 * s, 0), crownMat); c2.position.set(0.28 * s, 0.9 * s, 0.1);
      const c3 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36 * s, 0), crownMat); c3.position.set(-0.26 * s, 0.95 * s, -0.08);
      grp.add(c1, c2, c3);
      grp.position.set(x, 0, z);
      scene.add(grp);
      return grp;
    };
    // 一排灌木球
    const bushMat = new THREE.MeshStandardMaterial({ color: 0x355c26, roughness: 1, flatShading: true });
    const makeBush = (x, z, s) => {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32 * s, 0), bushMat);
      b.position.set(x, 0.22 * s, z); b.scale.y = 0.8;
      scene.add(b);
      return b;
    };
    // 两侧各放几棵树 + 灌木（沿纵深错落，靠近队列但不挡路）
    const xs = [-6.5, -7.5, -6.2];
    const zs = [3.5, 0.5, -4.5, -9, 12];
    for (let i = 0; i < zs.length; i++) {
      const t1 = makeTree(xs[i % xs.length], zs[i], 0.9 + (i % 3) * 0.35);
      const t2 = makeTree(-xs[i % xs.length], zs[i] + 1.2, 0.85 + (i % 2) * 0.3);
      this._envItems.push({ obj: t1, z0: zs[i] }, { obj: t2, z0: zs[i] + 1.2 });
      if (i % 2 === 0) {
        const b1 = makeBush(xs[i % xs.length] + 1.4, zs[i] + 0.8, 1);
        const b2 = makeBush(-xs[i % xs.length] - 1.3, zs[i], 1.1);
        this._envItems.push({ obj: b1, z0: zs[i] + 0.8 }, { obj: b2, z0: zs[i] });
      }
    }
    // 远处林带：一圈矮墙式的深绿带，制造"外面还有环境"的层次
    const farMat = new THREE.MeshStandardMaterial({ color: 0x24421d, roughness: 1, flatShading: true });
    for (let i = 0; i < 26; i++) {
      const ang = (i / 26) * Math.PI * 2;
      const rad = 15 + Math.sin(i * 3.1) * 2.5;
      const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8 + (i % 3) * 0.6, 0), farMat);
      blob.position.set(Math.cos(ang) * rad, 0.9, Math.sin(ang) * rad);
      blob.scale.y = 1.2;
      scene.add(blob);
    }
  },

  _applyAnims() {
    this._chars.forEach((c, i) => {
      const name = c.isPlayer ? this._playerAnim : this._npcAnim;
      this._playOn(c, name);
    });
  },
  _playOn(c, name) {
    if (this._fall && c === this._fall.char) { c._deferredAnim = name; return; }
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
  // 指定队员临时做一个动作（如 miss 反应）；下一拍 pulseAll 会覆盖回队伍动作
  playNpcAt(which, name) {
    if (!this.ready) return;
    const i = this._chars.findIndex(c => c.isPlayer);
    if (i < 0) return;
    const c = which === 'front' ? this._chars[i - 1]
      : which === 'behind' ? this._chars[i + 1] : null;
    if (c) this._playOn(c, name);
  },
  setSpeed(s) { this._speed = s; this._chars.forEach(c => { if (c._active) c._active.setEffectiveTimeScale(s); }); },
  // 地面/景物滚动速度（世界单位/秒）：与当前步态匹配——齐步≈步行速，跑步更快，立定为 0
  setMotion(v) { this._motionTarget = (typeof v === 'number' && isFinite(v)) ? Math.max(0, v) : null; },

  // focus 0=侧边 1=正前方；传 0..1 目标，内部平滑
  setFocusTarget(f) { this._focusTarget = Math.max(0, Math.min(1, f)); },
  setFocus(f) { this._focus = this._focusTarget = Math.max(0, Math.min(1, f)); },
  // 推近 0=原位 1=最近（朝 look 点收拢 30%），内部平滑
  setZoomTarget(z) { this._zoomTarget = Math.max(0, Math.min(1, z)); },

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
    // 相机：focus 平滑 + 正前方机位 + 推近（高潮运镜）
    this._focus += (this._focusTarget - this._focus) * Math.min(1, dt * 3.2);
    this._zoom += (this._zoomTarget - this._zoom) * Math.min(1, dt * 2.2);
    const f = this._focus;
    const z = this._zoom;
    const t = nowSec();
    const px = this._camSide.x + (this._camFront.x - this._camSide.x) * f;
    const py = this._camSide.y + (this._camFront.y - this._camSide.y) * f;
    const pz = this._camSide.z + (this._camFront.z - this._camSide.z) * f;
    // 推近：机位朝 look 点收拢，画面主体放大
    const zk = 1 - 0.3 * z;
    const cx = this._look.x + (px - this._look.x) * zk;
    const cy = this._look.y + (py - this._look.y) * zk;
    const cz = this._look.z + (pz - this._look.z) * zk;
    // 转正面/推近时抬高机位：队列沿纵深排开，俯一点才能越过前排拍到玩家
    const lift = f * 0.8 + z * 0.3;
    // 高潮时轻微环绕 + 呼吸 + 微格，增强"运镜"感
    const swing = f * 0.12 * (0.5 + 0.5 * z);
    this._cam.position.set(cx + Math.sin(t * 0.5) * swing, cy + lift + Math.sin(t * 0.9) * 0.03, cz);
    this._cam.lookAt(this._look);
    if (z > 0.02) this._cam.rotateZ(Math.sin(t * 1.7) * 0.01 * z);
    // 行进：人物朝屏幕右，地面纹理与路边树木应反向（向左）滚动。
    // 地面贴图的 v 轴映射到世界 -Z（即屏幕右），offset.y 增大才会向左。
    // 滚动距离统一按世界单位累计，地面一贴图周期 = 44/6 个世界单位。
    const target = this._motionTarget == null ? this._speed : this._motionTarget;
    if (!this._motionInit) { this._motionCur = target; this._motionInit = true; }
    else this._motionCur += (target - this._motionCur) * Math.min(1, dt * 6);
    this._march += dt * this._motionCur;
    if (this._groundTex) this._groundTex.offset.y = (this._march / (44 / 6)) % 1;
    if (this._envItems) {
      const MIN = -10, SPAN = 20;
      for (const e of this._envItems) {
        let z = e.z0 + this._march;
        z = MIN + ((z - MIN) % SPAN + SPAN) % SPAN;
        e.obj.position.z = z;
      }
    }
    if (this._pulse > 0) {
      this._pulse = Math.max(0, this._pulse - dt);
      const p = this._chars.find(c => c.isPlayer);
      if (p && !this._fall) p.obj.position.y = Math.sin((1 - this._pulse / 0.18) * Math.PI) * 0.03;
    }
    if (this._stumble) this._stepStumble(dt);
    if (this._fall) this._stepFall(dt);
  },

  // 踩错拍：保持走/跑，身体只向前小晃一下
  //  stumble()     玩家被后一人顶得前倾
  //  stumbleFront() 玩家抢拍撞到前一人，前一人向前踉跄
  stumble() {
    if (!this.ready || this._fall) return;
    const p = this._chars.find(c => c.isPlayer);
    if (p) this._startStumble(p, -0.22);
  },

  stumbleFront() {
    if (!this.ready || this._fall) return;
    const idx = this._chars.findIndex(c => c.isPlayer);
    const front = idx > 0 ? this._chars[idx - 1] : null;
    if (front) this._startStumble(front, -0.36);
  },

  _startStumble(c, amp) {
    if (this._stumble) this._stumble.obj.rotation.x = 0;   // 连续错拍时先复位上一次
    this._stumble = { t: 0, obj: c.obj, amp: amp || -0.22 };
  },

  _stepStumble(dt) {
    const S = this._stumble;
    S.t += dt;
    const DUR = 0.42 * Math.max(1, Math.abs(S.amp) / 0.22);
    const k = S.t / DUR;
    if (k >= 1) {
      S.obj.rotation.x = 0;
      this._stumble = null;
      return;
    }
    // 快速前倾再回正，像被撞得踉跄一下
    S.obj.rotation.x = S.amp * Math.sin(Math.PI * Math.min(1, k * 1.15));
  },

  // 未立定：撞倒前面的人（玩家自己保持站立）
  bumpFront() {
    if (!this.ready || this._fall) return;
    const idx = this._chars.findIndex(c => c.isPlayer);
    const front = idx > 0 ? this._chars[idx - 1] : null;
    if (front) this._startFall(front);
  },

  // 向前扑倒 → 趴一会儿 → 爬起来（程序化，无需额外动画帧）
  fallForward() {
    const p = this.ready ? this._chars.find(c => c.isPlayer) : null;
    if (p) this._startFall(p);
  },

  _startFall(c) {
    if (!this.ready || this._fall) return;
    if (this._stumble) { this._stumble.obj.rotation.x = 0; this._stumble = null; }
    if (c._active) { c._active.fadeOut(0.12); c._active = null; c._clip = null; }
    c.obj.position.y = 0;
    this._fall = { t: 0, obj: c.obj, char: c };
  },

  _stepFall(dt) {
    const F = this._fall;
    F.t += dt;
    const T_FALL = 0.38, T_LIE = 1.20, T_RISE = 1.75;
    const LIM = -Math.PI / 2 * 0.98;   // 绕脚踝前倾：头顶倒向行进方向
    let ang;
    if (F.t < T_FALL) {
      const k = F.t / T_FALL;
      ang = LIM * k * k;               // 越来越快地倒下
    } else if (F.t < T_LIE) {
      const k = Math.min(1, (F.t - T_FALL) / 0.14);
      ang = LIM + 0.07 * Math.sin(k * Math.PI);   // 落地轻微回弹
    } else if (F.t < T_RISE) {
      const k = (F.t - T_LIE) / (T_RISE - T_LIE);
      ang = LIM * (1 - k) * (1 - k);   // 撑起来，最后放缓
    } else {
      ang = 0;
    }
    F.obj.rotation.x = ang;
    if (F.t >= T_RISE) {
      const c = F.char;
      const next = c._deferredAnim || (c.isPlayer ? 'Idle_Neutral' : this._npcAnim);
      c._deferredAnim = null;
      this._fall = null;
      this._playOn(c, next);           // 起来后恢复行进/立定
    }
  },

  render() {
    if (!this.ready || !this._renderer) return;
    this._renderer.render(this._scene, this._cam);
    // 首帧后检查着色器：个别机型/工具编译失败时，程序会标记 runnable=false。
    // 与其黑屏，不如带着完整日志回退 2D。
    if (!this._shaderChecked && this._renderer.info && this._renderer.info.programs) {
      this._shaderChecked = true;
      for (const p of this._renderer.info.programs) {
        const d = p.diagnostics;
        if (d && d.runnable === false) {
          const vs = (d.vertexShader && d.vertexShader.log) || '';
          const fs = (d.fragmentShader && d.fragmentShader.log) || '';
          this._fail('着色器编译失败 | program: ' + (d.programLog || '') + ' | VS: ' + vs + ' | FS: ' + fs);
          return;
        }
      }
    }
  },

  // 小游戏专用：把离屏 WebGL 画布合成到主 2D 画布（在 rhythm 每帧 clear 之后、
  // 画 UI 之前调用）。浏览器端 3D 是独立 DOM 画布，不需要也不应调用。
  drawUnder(ctx, W, H) {
    if (!this.available || !this._renderer || !this._canvas) return;
    try {
      ctx.drawImage(this._canvas, 0, 0, W, H);
    } catch (e) {
      this._fail('离屏 3D 合成失败 ' + (e && e.message ? e.message : e));
      return;
    }
    // 首次合成后抽检一个像素，便于排查"离屏画布取不出内容"的环境。
    // 只告警不回退：部分平台主画布 getImageData 不可用/返回空，误判会白白丢掉 3D。
    if (!this._compositeChecked && this.ready) {
      this._compositeChecked = true;
      try {
        const sc = globalThis.SCALE || 1;
        const px = ctx.getImageData(Math.round(W * sc * 0.5), Math.round(H * sc * 0.5), 1, 1).data;
        if (px && px[3] === 0) console.warn('[Stage3D] 合成抽检为空：该环境可能不支持离屏 WebGL 画布 drawImage');
      } catch (e) { /* 主画布不支持 getImageData，忽略 */ }
    }
  },

  destroy() {
    if (this._loadTimer) { clearTimeout(this._loadTimer); this._loadTimer = null; }
    if (this._canvas && this._canvas.parentNode) this._canvas.parentNode.removeChild(this._canvas);
    if (this._renderer) { this._renderer.dispose(); this._renderer = null; }
    this._chars = []; this._mixers = []; this._scene = null; this._model = null;
    this._motionTarget = null; this._motionCur = 0; this._motionInit = false; this._march = 0;
    if (this._fall && this._fall.obj) this._fall.obj.rotation.x = 0;
    this._fall = null;
    if (this._stumble && this._stumble.obj) this._stumble.obj.rotation.x = 0;
    this._stumble = null;
    this._compositeChecked = false;
    this._shaderChecked = false;
    this.ready = false;
    this.offscreen = false;
  },
};

globalThis.Stage3D = Stage3D;
globalThis.Hero3D = Stage3D; // 兼容旧引用（qibuzou PoC 曾用 Hero3D）
