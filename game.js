// ============================================================
//  节奏乐园 · 小游戏合集 —— 入口
//  加载顺序决定模块可用顺序：
//    base → save → 美术/cue 内核 → 关卡表 → 各小游戏 → 菜单
// ============================================================

require('./js/common/base.js');        // canvas / 时间 / 音频 / 场景 / 输入
require('./js/common/save.js');        // 段位 / 解锁 / 存档
require('./js/core/art.js');           // 原创扁平美术原语
require('./js/core/rh.js');            // cue 内核 makeRH
require('./js/core/remix.js');         // REMIX 连演内核 makeRemix
require('./js/games/index.js');        // LEVELS 登记表（80 关）

// 各小游戏（依赖 art/rh，故在其后加载；每个文件自行注册到 LEVELS）
// 第 1 组
require('./js/games/hoop.js');
require('./js/games/umbrella.js');
require('./js/games/frisbee.js');
require('./js/games/dino.js');
require('./js/games/remix1.js');

require('./js/scenes/menu.js');        // 选关主菜单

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
