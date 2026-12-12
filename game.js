// ============================================================
//  军训节奏 · 游戏集合 —— 入口
//  加载顺序决定模块可用顺序：
//    base → save → levels 登记表 → 各关卡模块 → 菜单
// ============================================================

require('./js/common/base.js');   // canvas / 时间 / 音频 / 场景
require('./js/common/save.js');   // 军衔 / 存档
require('./js/levels/index.js');  // LEVELS 登记表
require('./js/levels/qibuzou.js'); // 关卡：齐步走（实装）
require('./js/scenes/menu.js');   // 主菜单：训练场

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
