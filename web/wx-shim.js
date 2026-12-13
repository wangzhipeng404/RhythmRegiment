// ============================================================
//  浏览器端 wx API 兼容层
//  将微信小游戏 API 映射到浏览器等价物，使 js/common/base.js
//  及其引用的所有模块无需任何修改即可在浏览器运行
// ============================================================

(function () {
  const canvas = document.createElement('canvas');
  document.body.appendChild(canvas);
  // 主画布 = 2D UI 层，置顶（z-index:1）；3D 舞台画布在其后(z-index:0)作场景层
  canvas.style.cssText = 'position:fixed;inset:0;display:block;width:100vw;height:100vh;touch-action:none;z-index:1;';

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
  }
  resize();
  window.addEventListener('resize', resize);

  const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

  // 预加载真实采样口令（浏览器无法同步读文件，这里异步预缓存）
  const sfxCache = {};
  ['shout1', 'shout2', 'shout3', 'shout4'].forEach(n => {
    fetch('../images/sfx/' + n + '.wav')
      .then(r => r.ok ? r.arrayBuffer() : null)
      .then(b => { if (b) sfxCache[n] = b; })
      .catch(() => {});
  });

  function makeAudio() {
    const audio = new Audio();
    audio.preload = 'auto';
    return {
      src: '',
      volume: 1,
      _url: null,
      play() {
        if (this._url) {
          this.currentTime = 0;
          this.play().catch(() => {});
        }
      },
      stop() { try { this.pause(); this.currentTime = 0; } catch (e) {} },
      onError() {},
      set src(val) {
        if (val && val.startsWith('blob:')) {
          this._url = val;
          audio.src = val;
        }
      },
      get src() { return this._url || ''; },
    };
  }

  const audioPool = {};
  let mouseTouch = null;

  function mapTouches(list) {
    return Array.from(list || []).map(t => ({
      clientX: t.clientX, clientY: t.clientY,
      identifier: t.identifier != null ? t.identifier : 0,
    }));
  }

  globalThis.wx = {
    getWindowInfo() {
      return { pixelRatio: window.devicePixelRatio || 1, windowWidth: window.innerWidth, windowHeight: window.innerHeight };
    },
    getSystemInfoSync() {
      return { pixelRatio: window.devicePixelRatio || 1, windowWidth: window.innerWidth, windowHeight: window.innerHeight };
    },
    createCanvas() { return canvas; },
    env: { USER_DATA_PATH: 'browser' },
    setInnerAudioOption() {},
    createInnerAudioContext() { return makeAudio(); },
    getFileSystemManager() {
      return {
        mkdirSync() {},
        writeFileSync(path, buf) {
          // path 形如 "browser/sfx_cache/shout1.wav"
          const name = path.split('/').pop();
          const blob = new Blob([buf], { type: 'audio/wav' });
          audioPool[name] = URL.createObjectURL(blob);
        },
      };
    },
    createImage() {
      const im = new Image();
      // 用原生 src setter 赋值，避免触发自定义 setter 造成递归
      const nativeSet = Object.getOwnPropertyDescriptor(Image.prototype, 'src');
      let _val = '';
      Object.defineProperty(im, 'src', {
        set(val) {
          _val = val;
          if (nativeSet && nativeSet.set) nativeSet.set.call(im, '../' + val);
          else im.setAttribute('src', '../' + val);
        },
        get() { return _val; },
        configurable: true,
      });
      return im;
    },
    getStorageSync(key) {
      try {
        const v = localStorage.getItem('wx_' + key);
        return v ? JSON.parse(v) : '';
      } catch (e) { return ''; }
    },
    setStorageSync(key, val) {
      try { localStorage.setItem('wx_' + key, JSON.stringify(val)); } catch (e) {}
    },
    onTouchStart(h) {
      canvas.addEventListener('touchstart', e => {
        e.preventDefault();
        h({ touches: mapTouches(e.touches), changedTouches: mapTouches(e.changedTouches) });
      }, { passive: false });
      canvas.addEventListener('mousedown', e => {
        mouseTouch = { clientX: e.clientX, clientY: e.clientY, identifier: 'mouse' };
        h({ touches: [mouseTouch], changedTouches: [mouseTouch] });
      });
    },
    onTouchMove(h) {
      canvas.addEventListener('touchmove', e => {
        e.preventDefault();
        h({ touches: mapTouches(e.touches), changedTouches: mapTouches(e.changedTouches) });
      }, { passive: false });
      canvas.addEventListener('mousemove', e => {
        if (!mouseTouch) return;
        mouseTouch = { clientX: e.clientX, clientY: e.clientY, identifier: 'mouse' };
        h({ touches: [mouseTouch], changedTouches: [mouseTouch] });
      });
    },
    onTouchEnd(h) {
      canvas.addEventListener('touchend', e => {
        e.preventDefault();
        h({ touches: mapTouches(e.touches), changedTouches: mapTouches(e.changedTouches) });
      }, { passive: false });
      const up = () => {
        const ended = mouseTouch ? [mouseTouch] : [];
        mouseTouch = null;
        h({ touches: [], changedTouches: ended });
      };
      canvas.addEventListener('mouseup', up);
      canvas.addEventListener('mouseleave', up);
    },
    onTouchCancel(h) {
      canvas.addEventListener('touchcancel', e => {
        h({ touches: mapTouches(e.touches), changedTouches: mapTouches(e.changedTouches) });
      });
    },
  };

  // 重写 base.js 的 audio 初始化：
  // 它用 writeFileSync 写 WAV 到文件系统，再用 createInnerAudioContext 播放文件路径。
  // 浏览器端 writeFileSync 已生成 blob URL，这里 patch makeWav 后的播放路径
  // 但更简单的做法：patch FS.writeFileSync 已存 blob url，
  // 然后 patch InnerAudioContext 让 src 赋值为 blob url。

  // base.js 写: ia.src = path;  其中 path = `${CACHE_DIR}/${name}.wav`
  // 我们让 makeAudio 的 src setter 在收到这种路径时，去 audioPool 找对应 blob url
  const origMakeAudio = makeAudio;
  // 无需额外 patch，因为 FS.writeFileSync 已经存入 audioPool，
  // 但 base.js 的 ia.src = path 赋的是字符串路径。
  // 我们拦截：重写 makeAudio 的 src setter
  // 简单做法：在 writeFileSync 时把 name→url 存好，src setter 匹配 name

  // 重新生成 audio shim 更干净
  const audioInstances = [];

  function makeAudio2() {
    const audio = new Audio();
    audio.preload = 'auto';
    const inst = {
      _audio: audio,
      _url: '',
      volume: 1,
      src: '',
      play() {
        if (this._url) {
          audio.src = this._url;
          audio.currentTime = 0;
          audio.volume = this.volume;
          audio.play().catch(() => {});
        }
      },
      stop() { try { audio.pause(); audio.currentTime = 0; } catch (e) {} },
      onError() {},
    };
    Object.defineProperty(inst, 'src', {
      set(val) {
        if (typeof val === 'string') {
          const name = val.split('/').pop();
          this._url = audioPool[name] || '';
        } else {
          this._url = val || '';
        }
      },
      get() { return this._url; },
    });
    audioInstances.push(inst);
    return inst;
  }

  // 替换 wx.createInnerAudioContext
  globalThis.wx.createInnerAudioContext = makeAudio2;
  globalThis.wx.getFileSystemManager = function () {
    return {
      mkdirSync() {},
      // base.js 用它读打包内采样音频；浏览器端返回预缓存的 ArrayBuffer
      readFileSync(path, enc) {
        const name = path.split('/').pop().replace(/\.[^.]+$/, '');
        const b = sfxCache[name];
        if (!b) throw new Error('not found: ' + path);
        return b;
      },
      writeFileSync(path, buf) {
        const name = path.split('/').pop();
        const blob = new Blob([buf], { type: 'audio/wav' });
        audioPool[name] = URL.createObjectURL(blob);
      },
    };
  };
})();
