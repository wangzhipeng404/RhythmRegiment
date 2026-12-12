// ============================================================
//  3D 主角：Three.js 渲染 GLB 绑定模型（仅 Web 端启用）
//  在主角位置叠一个透明 WebGL 画布，只画 3D 角色，
//  2D 背景/轨道/UI 保持原样。THREE 缺失时整块不启用（回退 2D 角色）。
//
//  用法（关卡 render/update 里）：
//    Hero3D.ensure();            // 关卡 onEnter 时调用一次
//    Hero3D.play('Walk');        // 切换动画
//    Hero3D.setSpeed(1.0);       // 动画播放速率（跟 BPM）
//    Hero3D.render();            // 每帧调用
//    if (Hero3D.enabled) 跳过 2D 主角绘制
// ============================================================

const Hero3D = {
  enabled: false,
  _scene: null, _cam: null, _renderer: null, _gl: null,
  _model: null, _anims: {}, _mixer: null, _active: null,
  _w: 0, _h: 0, _dpr: 1,

  // 主角锚点（2D 逻辑坐标）：x=水平中心，groundY=脚落地线
  anchor: { x: 0, groundY: 0, scale: 1 },

  get available() { return typeof globalThis.THREE !== 'undefined'; },

  ensure(anchor) {
    if (this.enabled || !this.available) return;
    if (anchor) this.anchor = anchor;
    try {
      const THREE = globalThis.THREE;
      const W3 = this._w = Math.round(360 * (this._dpr = (globalThis.devicePixelRatio || 1)));
      const H3 = this._h = Math.round(520 * this._dpr);

      const canvas = document.createElement('canvas');
      canvas.width = W3; canvas.height = H3;
      canvas.style.cssText = 'position:fixed;display:block;pointer-events:none;z-index:5;';
      document.body.appendChild(canvas);
      this._canvas = canvas;

      const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      renderer.setClearColor(0x000000, 0);
      renderer.setSize(W3, H3, false);
      this._renderer = renderer;
      this._gl = renderer.getContext();

      const scene = new THREE.Scene();
      // 简单光照（模型无贴图，靠漫反射+环境光出体积）
      const hemi = new THREE.HemisphereLight(0xffffff, 0x445533, 0.9);
      scene.add(hemi);
      const dir = new THREE.DirectionalLight(0xfff2cc, 0.9);
      dir.position.set(2, 4, 3);
      scene.add(dir);
      const back = new THREE.DirectionalLight(0x88aacc, 0.4);
      back.position.set(-2, 2, -2);
      scene.add(back);
      this._scene = scene;

      const cam = new THREE.PerspectiveCamera(32, W3 / H3, 0.01, 100);
      this._cam = cam;

      // 加载模型（Web 端页面在 /web/，GLB 在根 /images/，用相对路径）
      new THREE.GLTFLoader().load('../images/hero.glb', (gltf) => {
        const m = gltf.scene;
        // 归一化：包围盒居中 + 缩放到固定高度
        const box = new THREE.Box3().setFromObject(m);
        const size = box.getSize(new THREE.Vector3());
        const ctr = box.getCenter(new THREE.Vector3());
        m.position.x -= ctr.x;
        m.position.z -= ctr.z;
        m.position.y -= box.min.y;   // 脚底到 y=0
        const targetH = 1.0;
        const s = targetH / (size.y || 1);
        m.scale.set(s, s, s);
        this._model = m;
        scene.add(m);
        this._cam.position.set(0, 0.42, 1.5);
        this._cam.lookAt(0, 0.42, 0);
        this._mixer = new THREE.AnimationMixer(m);
        gltf.animations.forEach(clip => { this._anims[clip.name] = clip; });
        if (this._pendingAnim) this.play(this._pendingAnim);
      }, undefined, (err) => { console.warn('[Hero3D] GLB 加载失败，回退 2D', err); });

      this.enabled = true;
    } catch (e) {
      console.warn('[Hero3D] 初始化失败，回退 2D', e);
      this.enabled = false;
    }
  },

  _place() {
    if (!this._canvas) return;
    const a = this.anchor;
    // 逻辑坐标 → 屏幕像素
    const px = a.x * (globalThis.canvas.width / globalThis.W);
    const py = a.groundY * (globalThis.canvas.height / globalThis.H);
    const cw = this._canvas.offsetWidth, ch = this._canvas.offsetHeight;
    // 脚底对齐 groundY，角色水平居中于 a.x
    const left = Math.round(px - cw / 2);
    const top = Math.round(py - ch * 0.92);
    this._canvas.style.left = left + 'px';
    this._canvas.style.top = top + 'px';
  },

  play(name) {
    if (!this._mixer || !this._anims[name]) { this._pendingAnim = name; return; }
    const clip = this._anims[name];
    const action = this._mixer.clipAction(clip);
    if (this._active && this._active !== action) {
      this._active.fadeOut(0.15);
    }
    action.reset().fadeIn(0.15).play();
    if (this._speed) action.setEffectiveTimeScale(this._speed);
    this._active = action;
    this._pendingAnim = null;
  },

  _speed: 1,
  setSpeed(s) {
    this._speed = s;
    if (this._active) this._active.setEffectiveTimeScale(s);
  },

  // dt：秒
  render(dt) {
    if (!this.enabled || !this._model) return;
    this._place();
    if (this._mixer) this._mixer.update(dt || 0.016);
    this._renderer.render(this._scene, this._cam);
  },

  destroy() {
    if (this._canvas && this._canvas.parentNode) this._canvas.parentNode.removeChild(this._canvas);
    this._renderer = null; this._model = null; this._mixer = null;
    this.enabled = false;
  },
};

globalThis.Hero3D = Hero3D;
