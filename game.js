// ============================================================
//  军训节奏 · 游戏集合 —— 入口
//  加载顺序决定模块可用顺序：
//    base → save → 共享(士兵/节奏核心) → 科目表 → 各关卡 → 菜单
// ============================================================

require('./js/common/base.js');        // canvas / 时间 / 音频 / 场景 / 输入
require('./js/common/save.js');        // 军衔 / 存档
require('./js/core/soldier.js');       // 士兵绘制原语
require('./js/core/rhythm.js');        // 节奏核心 makeRhythm
require('./js/levels/index.js');       // LEVELS 登记表

// 各科目（依赖 rhythm/soldier，故在其后加载；每个文件自行注册到 LEVELS）
require('./js/levels/qibuzou.js');
require('./js/levels/zhengbu.js');
require('./js/levels/paobu.js');
require('./js/levels/liding.js');
require('./js/levels/zhuan.js');
require('./js/levels/baoshu.js');
require('./js/levels/juntiquan.js');
require('./js/levels/lage.js');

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
