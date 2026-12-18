// ============================================================
//  浏览器端 wx API 兼容层
//  将微信小游戏 API 映射到浏览器等价物，使 js/common/base.js
//  及其引用的所有模块无需任何修改即可在浏览器运行
// ============================================================

(function () {
  const canvas = document.createElement('canvas');
  document.body.appendChild(canvas);
  canvas.style.cssText = 'position:fixed;inset:0;display:block;width:100vw;height:100vh;touch-action:none;z-index:1;';

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
  }
  resize();
  window.addEventListener('resize', resize);

  // base.js 用 writeFileSync 写程序合成的 WAV，这里转成 blob URL 供播放
  const audioPool = {};

  function makeAudio() {
    const audio = new Audio();
    audio.preload = 'auto';
    const inst = {
      _url: '',
      volume: 1,
      play() {
        if (this._url) {
          if (audio.getAttribute('src') !== this._url) audio.src = this._url;
          try { audio.currentTime = 0; } catch (e) {}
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
          if (audioPool[name]) {
            this._url = audioPool[name];
          } else if (/\.(mp3|m4a|ogg|wav|aac)$/i.test(val) && !/^(wxfile:|https?:)/.test(val)) {
            // 工程内音频资源（如原版 BGM）：相对 /web/ 页面加 ../ 前缀并预载
            this._url = '../' + val;
            try { audio.src = this._url; } catch (e) {}
          } else {
            this._url = '';
          }
        } else {
          this._url = val || '';
        }
      },
      get() { return this._url; },
    });
    return inst;
  }

  globalThis.wx = {
    // 浏览器端显示字体由 index.html 内联 @font-face 提供（家族名 RRDisplay）
    loadFont() { return 'RRDisplay'; },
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
          const name = path.split('/').pop();
          const blob = new Blob([buf], { type: 'audio/wav' });
          audioPool[name] = URL.createObjectURL(blob);
        },
      };
    },
    createImage() {
      const im = new Image();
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
        h({ touches: Array.from(e.touches).map(t => ({ clientX: t.clientX, clientY: t.clientY })) });
      }, { passive: false });
      canvas.addEventListener('mousedown', e => {
        h({ touches: [{ clientX: e.clientX, clientY: e.clientY }] });
      });
    },
    onTouchMove(h) {
      canvas.addEventListener('touchmove', e => {
        e.preventDefault();
        if (e.touches.length) {
          h({ touches: Array.from(e.touches).map(t => ({ clientX: t.clientX, clientY: t.clientY })) });
        }
      }, { passive: false });
      canvas.addEventListener('mousemove', e => {
        h({ touches: [{ clientX: e.clientX, clientY: e.clientY }] });
      });
    },
    onTouchEnd(h) {
      canvas.addEventListener('touchend', e => {
        e.preventDefault();
        h();
      }, { passive: false });
      canvas.addEventListener('mouseup', () => h());
      canvas.addEventListener('mouseleave', () => h());
    },
    onTouchCancel(h) {
      canvas.addEventListener('touchcancel', () => h());
    },
  };
})();