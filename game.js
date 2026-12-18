// ============================================================
//  节奏天团 · 小游戏合集 —— 入口
//  加载顺序决定模块可用顺序：
//    base → save → 美术/cue 内核 → 关卡表 → 各小游戏 → 菜单
// ============================================================

require('./js/common/base.js');        // canvas / 时间 / 音频 / 场景 / 输入
require('./js/common/save.js');        // 段位 / 解锁 / 存档
require('./js/core/art.js');           // 原创扁平美术原语
require('./js/core/rh.js');            // cue 内核 makeRH
require('./js/core/remix.js');         // REMIX 连演内核 makeRemix
require('./js/games/index.js');        // LEVELS 登记表（80 关）
require('./js/core/res.js');           // 资源分包按需加载 preloadLevelRes

// 各小游戏（依赖 art/rh，故在其后加载；每个文件自行注册到 LEVELS）
// 第 1 组
require('./js/games/hoop.js');
require('./js/games/umbrella.js');
require('./js/games/frisbee.js');
require('./js/games/dino.js');
require('./js/games/remix1.js');
// 第 2 组
require('./js/games/frogrocket.js');
require('./js/games/stuntbike.js');
require('./js/games/hurdle.js');
require('./js/games/pinchlab.js');
require('./js/games/remix2.js');
// 第 3 组
require('./js/games/kitchen.js');
require('./js/games/sneezymoon.js');
require('./js/games/crabs.js');
require('./js/games/rollmarch.js');
require('./js/games/remix3.js');
// 第 4 组
require('./js/games/cheek.js');
require('./js/games/dialogue.js');
require('./js/games/recycle.js');
require('./js/games/dancer.js');
require('./js/games/remix4.js');
// 第 5 组
require('./js/games/bugcatch.js');
require('./js/games/thunder.js');
require('./js/games/softcatch.js');
require('./js/games/wiper.js');
require('./js/games/remix5.js');
// 第 6 组
require('./js/games/shoot.js');
require('./js/games/scrub.js');
require('./js/games/thea.js');
require('./js/games/samurai.js');
require('./js/games/remix6.js');
// 第 7 组
require('./js/games/stuntbike2.js');
require('./js/games/cheek2.js');
require('./js/games/rollmarch2.js');
require('./js/games/umbrella2.js');
require('./js/games/remix7.js');
// 第 8 组
require('./js/games/softcatch2.js');
require('./js/games/sneezymoon2.js');
require('./js/games/frogrocket2.js');
require('./js/games/dialogue2.js');
require('./js/games/remix8.js');
// 第 9 组
require('./js/games/hoop2.js');
require('./js/games/dancer2.js');
require('./js/games/bugcatch2.js');
require('./js/games/grabstick.js');
require('./js/games/remix9.js');
// 第 10 组
require('./js/games/scrub2.js');
require('./js/games/hurdle2.js');
require('./js/games/thunder2.js');
require('./js/games/petrope.js');
require('./js/games/remix10.js');
// 第 11 组
require('./js/games/shoot2.js');
require('./js/games/frisbee2.js');
require('./js/games/crabs2.js');
require('./js/games/guardian.js');
require('./js/games/remix11.js');
// 第 12 组
require('./js/games/grabstick2.js');
require('./js/games/samurai2.js');
require('./js/games/wiper2.js');
require('./js/games/beatkeep.js');
require('./js/games/remix12.js');
// 第 13 组
require('./js/games/recycle2.js');
require('./js/games/petrope2.js');
require('./js/games/thea2.js');
require('./js/games/flexgerm.js');
require('./js/games/remix13.js');
// 第 14 组
require('./js/games/guardian2.js');
require('./js/games/kitchen2.js');
require('./js/games/pinchlab2.js');
require('./js/games/migratory.js');
require('./js/games/remix14.js');
// 第 15 组
require('./js/games/flexgerm2.js');
require('./js/games/dino2.js');
require('./js/games/beatkeep2.js');
require('./js/games/migratory2.js');
require('./js/games/remix15.js');
// 第 16 组（总混演，需在所有 kit 之后）
require('./js/games/remix16.js');
require('./js/games/remix17.js');
require('./js/games/remix18.js');
require('./js/games/remix19.js');
require('./js/games/remix20.js');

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
