// ============================================================
//  浏览器启动器：按序加载游戏模块
//  模块间通过 globalThis 共享状态（与微信端 require 模式等价）
// ============================================================

(function () {
  const FILES = [
    'lib/three.min.js',
    'lib/GLTFLoader.js',
    '../js/common/base.js',
    '../js/common/save.js',
    '../js/core/soldier.js',
    '../js/core/stage3d.js',
    '../js/core/rhythm.js',
    '../js/levels/index.js',
    '../js/levels/qibuzou.js',
    '../js/levels/zhengbu.js',
    '../js/levels/paobu.js',
    '../js/levels/liding.js',
    '../js/levels/zhuan.js',
    '../js/levels/baoshu.js',
    '../js/levels/juntiquan.js',
    '../js/levels/lage.js',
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
      console.log('[军训节奏] 加载完成');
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
