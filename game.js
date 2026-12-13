// ============================================================
//  节奏天团 · 游戏集合 —— 入口
//  加载顺序决定模块可用顺序：
//    base → 3D 舞台垫片/three → save → 共享(士兵/节奏核心) → 科目表 → 各关卡 → 菜单
// ============================================================

require('./js/common/base.js');        // canvas / 时间 / 音频 / 场景 / 输入

// 3D 舞台：小游戏没有 DOM，先垫最小浏览器环境再加载 three，
// 渲染到离屏 WebGL 画布、由 rhythm 每帧 drawImage 合成到主画布；
// 任一环节失败会置 Stage3D.available=false，自动回退 2D 队伍。
require('./js/lib/wx-three-shim.js');
globalThis.THREE = require('./js/lib/three.min.js');
require('./js/lib/GLTFLoader.js');      // 挂到 THREE.GLTFLoader
require('./js/core/stage3d.js');       // 3D 训练场舞台

require('./js/common/save.js');        // 军衔 / 存档
require('./js/core/soldier.js');       // 士兵绘制原语
require('./js/core/rhythm.js');        // 节奏核心 makeRhythm
require('./js/levels/index.js');       // LEVELS 登记表

// 综合科目（依赖 rhythm/soldier，故在其后加载；自行注册到 LEVELS）
require('./js/levels/march.js');

require('./js/scenes/menu.js');        // 主菜单：训练场

Save.load();
setAudioMuted(Save.data.muted);
Scene.set('menu');

// ============ 主循环 ============
let lastMs = 0;
function loop() {
  requestAnimationFrame(loop);
  const ms = Date.now();
  if (!lastMs) lastMs = ms;
  let dt = (ms - lastMs) / 1000;
  lastMs = ms;
  if (dt > 0.06) dt = 0.06;
  if (dt < 0) dt = 0;

  const obj = Scene.current === 'menu' ? Scene.menu : Scene.levelObj;
  if (obj) {
    if (obj.update) obj.update(dt);
    obj.render();
  }
}
requestAnimationFrame(loop);
