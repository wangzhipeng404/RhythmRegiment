// ============================================================
//  浏览器启动器：按序加载游戏模块
//  模块间通过 globalThis 共享状态（与微信端 require 模式等价）
// ============================================================

(function () {
  const FILES = [
    '../js/common/base.js',
    '../js/common/save.js',
    '../js/core/art.js',
    '../js/core/rh.js',
    '../js/core/remix.js',
    '../js/games/index.js',
    '../js/core/res.js',
    '../js/games/hoop.js',
    '../js/games/umbrella.js',
    '../js/games/frisbee.js',
    '../js/games/dino.js',
    '../js/games/remix1.js',
    '../js/games/frogrocket.js',
    '../js/games/stuntbike.js',
    '../js/games/hurdle.js',
    '../js/games/pinchlab.js',
    '../js/games/remix2.js',
    '../js/games/kitchen.js',
    '../js/games/sneezymoon.js',
    '../js/games/crabs.js',
    '../js/games/rollmarch.js',
    '../js/games/remix3.js',
    '../js/games/cheek.js',
    '../js/games/dialogue.js',
    '../js/games/recycle.js',
    '../js/games/dancer.js',
    '../js/games/remix4.js',
    '../js/games/bugcatch.js',
    '../js/games/thunder.js',
    '../js/games/softcatch.js',
    '../js/games/wiper.js',
    '../js/games/remix5.js',
    '../js/games/shoot.js',
    '../js/games/scrub.js',
    '../js/games/thea.js',
    '../js/games/samurai.js',
    '../js/games/remix6.js',
    '../js/games/stuntbike2.js',
    '../js/games/cheek2.js',
    '../js/games/rollmarch2.js',
    '../js/games/umbrella2.js',
    '../js/games/remix7.js',
    '../js/games/softcatch2.js',
    '../js/games/sneezymoon2.js',
    '../js/games/frogrocket2.js',
    '../js/games/dialogue2.js',
    '../js/games/remix8.js',
    '../js/games/hoop2.js',
    '../js/games/dancer2.js',
    '../js/games/bugcatch2.js',
    '../js/games/grabstick.js',
    '../js/games/remix9.js',
    '../js/games/scrub2.js',
    '../js/games/hurdle2.js',
    '../js/games/thunder2.js',
    '../js/games/petrope.js',
    '../js/games/remix10.js',
    '../js/games/shoot2.js',
    '../js/games/frisbee2.js',
    '../js/games/crabs2.js',
    '../js/games/guardian.js',
    '../js/games/remix11.js',
    '../js/games/grabstick2.js',
    '../js/games/samurai2.js',
    '../js/games/wiper2.js',
    '../js/games/beatkeep.js',
    '../js/games/remix12.js',
    '../js/games/recycle2.js',
    '../js/games/petrope2.js',
    '../js/games/thea2.js',
    '../js/games/flexgerm.js',
    '../js/games/remix13.js',
    '../js/games/guardian2.js',
    '../js/games/kitchen2.js',
    '../js/games/pinchlab2.js',
    '../js/games/migratory.js',
    '../js/games/remix14.js',
    '../js/games/flexgerm2.js',
    '../js/games/dino2.js',
    '../js/games/beatkeep2.js',
    '../js/games/migratory2.js',
    '../js/games/remix15.js',
    '../js/games/remix16.js',
    '../js/games/remix17.js',
    '../js/games/remix18.js',
    '../js/games/remix19.js',
    '../js/games/remix20.js',
    '../js/scenes/menu.js',
  ];

  let i = 0;
  function next() {
    if (i >= FILES.length) {
      // 启动游戏（等价于 game.js 尾部逻辑）
      globalThis.Save.load();
      globalThis.setAudioMuted(globalThis.Save.data.muted);
      globalThis.Scene.set('menu');

      let lastMs = 0;
      function loop() {
        requestAnimationFrame(loop);
        const ms = Date.now();
        if (!lastMs) lastMs = ms;
        let dt = (ms - lastMs) / 1000;
        lastMs = ms;
        if (dt > 0.06) dt = 0.06;
        if (dt < 0) dt = 0;
        const obj = globalThis.Scene.current === 'menu' ? globalThis.Scene.menu : globalThis.Scene.levelObj;
        if (obj) {
          if (obj.update) obj.update(dt);
          obj.render();
        }
      }
      requestAnimationFrame(loop);
      console.log('[节奏天团] 加载完成');
      return;
    }
    const s = document.createElement('script');
    s.src = FILES[i];
    s.onload = () => { i++; next(); };
    s.onerror = (e) => {
      console.error('[加载失败]', FILES[i], e);
      document.body.innerHTML = '<p style="color:#f66;font:20px sans-serif;padding:40px">加载失败: ' + FILES[i] + '</p>';
    };
    document.body.appendChild(s);
  }
  next();
})();
