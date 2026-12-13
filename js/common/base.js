// ============================================================
//  基础层：canvas / 时间 / 音频系统 / 场景切换
//  （微信小游戏无 ES module，各 js 文件共享 globalThis 全局作用域）
// ============================================================

let sysInfo;
try {
  sysInfo = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
} catch (e) {
  sysInfo = wx.getSystemInfoSync();
}

const DPR = sysInfo.pixelRatio || 1;
const SCREEN_W = sysInfo.windowWidth;
const SCREEN_H = sysInfo.windowHeight;

const canvas = wx.createCanvas();
canvas.width  = Math.round(SCREEN_W * DPR);
canvas.height = Math.round(SCREEN_H * DPR);
const ctx = canvas.getContext('2d');

const W = 900;
const H = Math.round(W * SCREEN_H / SCREEN_W);
const SCALE = canvas.width / W;

// 大体积资源不打进小程序代码包，改从 GitHub Pages 拉取
// （本地小游戏没有 fetch，用它区分真机和浏览器；浏览器端仍走本地相对路径）。
// 对应本地文件登记在 project.config.json 的 packOptions.ignore 里。
// 挂在 globalThis 上：小游戏各 require 文件是独立模块作用域。
globalThis.REMOTE_BASE = 'https://wangzhipeng404.github.io/RhythmRegiment/';
globalThis.IS_WX_GAME = !!(globalThis.__WX_GAME__ || (
  typeof wx !== 'undefined' && typeof wx.createCanvas === 'function' && typeof fetch !== 'function'
));
globalThis.assetUrl = function (path) {
  return globalThis.IS_WX_GAME ? globalThis.REMOTE_BASE + path : path;
};

function nowSec() { return Date.now() / 1000; }

function toLogical(clientX, clientY) {
  let cx = clientX, cy = clientY;
  if (SCREEN_W > SCREEN_H && cx < cy && cy > SCREEN_W * 0.8) {
    cx = clientY; cy = clientX;
  }
  return { x: cx / SCREEN_W * W, y: cy / SCREEN_H * H };
}

// 圆角矩形路径
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---- 音频：程序合成 WAV + InnerAudio 播放 ----
const FS = wx.getFileSystemManager();
const CACHE_DIR = `${wx.env.USER_DATA_PATH}/sfx_cache`;
try { FS.mkdirSync(CACHE_DIR, true); } catch (e) {}

function makeWav(freq, durSec, vol, type) {
  const sampleRate = 22050;
  const n = Math.max(1, Math.round(sampleRate * durSec));
  const bytesPerSample = 2;
  const dataSize = n * bytesPerSample;
  const buf = new ArrayBuffer(44 + dataSize);
  const v = new DataView(buf);

  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  v.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, sampleRate, true);
  v.setUint32(28, sampleRate * bytesPerSample, true);
  v.setUint16(32, bytesPerSample, true);
  v.setUint16(34, 16, true);
  writeStr(36, 'data');
  v.setUint32(40, dataSize, true);

  const fadeSamples = Math.min(100, Math.floor(n * 0.2));
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    let s;
    switch (type) {
      case 'triangle': {
        const p = (t * freq) % 1;
        s = 1 - 4 * Math.abs(p - 0.5);
        break;
      }
      case 'sawtooth': {
        const p = (t * freq) % 1;
        s = 2 * p - 1;
        break;
      }
      case 'click': {
        // 节拍器：短促的"哒"，两个泛音 + 指数衰减
        const e = Math.exp(-t * 105);
        s = (Math.sin(2 * Math.PI * freq * t) + 0.45 * Math.sin(2 * Math.PI * freq * 2.02 * t)) * e;
        break;
      }
      default:
        s = Math.sin(2 * Math.PI * freq * t) >= 0 ? 1 : -1;
    }
    let env = 1;
    if (i < fadeSamples) env = i / fadeSamples;
    else if (i > n - fadeSamples) env = (n - i) / fadeSamples;
    v.setInt16(44 + i * 2, Math.round(s * env * vol * 32767), true);
  }
  return buf;
}

const SFX_DEFS = {
  // file：真实采样口令（一二三四），读不到自动回退下方合成参数
  shout1:  { file: 'images/sfx/shout1.wav', freq: 880,  dur: 0.13, vol: 0.24, type: 'sawtooth' },
  shout2:  { file: 'images/sfx/shout2.wav', freq: 660,  dur: 0.11, vol: 0.16, type: 'sawtooth' },
  shout3:  { file: 'images/sfx/shout3.wav', freq: 990,  dur: 0.12, vol: 0.20, type: 'sawtooth' },
  shout4:  { file: 'images/sfx/shout4.wav', freq: 550,  dur: 0.11, vol: 0.16, type: 'sawtooth' },
  tick:    { freq: 950,  dur: 0.05, vol: 0.24, type: 'click' },       // 预备节拍倒计时
  tickGo:  { freq: 1500, dur: 0.08, vol: 0.30, type: 'click' },       // 开始那一记
  metro:   { freq: 1000, dur: 0.045, vol: 0.26, type: 'click' },      // 节拍器弱拍
  metroAccent: { freq: 1600, dur: 0.055, vol: 0.30, type: 'click' },  // 节拍器强拍（小节第一拍）
  metroWarn:   { freq: 2000, dur: 0.09, vol: 0.26, type: 'click' },   // 换节奏预告
  miss:    { freq: 420,  dur: 0.10, vol: 0.18, type: 'click' },       // 错拍低闷敲击
  speedup: { freq: 1320, dur: 0.14, vol: 0.18, type: 'triangle' },
};

const SFX = {};
let audioInited = false;

// 读取打包内的真实采样音频；成功返回 true，失败回退程序合成
function tryLoadSample(name, ia) {
  const d = SFX_DEFS[name];
  if (!d.file) return false;
  try {
    const buf = FS.readFileSync(d.file, 'arraybuffer');
    if (!buf || buf.byteLength < 64) return false;
    const path = `${CACHE_DIR}/${name}.wav`;
    FS.writeFileSync(path, buf);
    ia.src = path;
    return true;
  } catch (e) { return false; }
}

function initAudio() {
  if (audioInited) return;
  audioInited = true;
  try { wx.setInnerAudioOption({ obeyMuteSwitch: false }); } catch (e) {}
  Object.keys(SFX_DEFS).forEach(name => {
    const d = SFX_DEFS[name];
    const path = `${CACHE_DIR}/${name}.wav`;
    const ia = wx.createInnerAudioContext();
    ia.volume = 1;
    ia.onError(err => console.log('[SFX error]', name, err));
    // 优先用真实采样口令，读不到则程序合成兜底
    if (!tryLoadSample(name, ia)) {
      try { FS.writeFileSync(path, makeWav(d.freq, d.dur, d.vol, d.type)); } catch (e) { return; }
    }
    if (!ia.src) ia.src = path;
    SFX[name] = ia;
  });
}

// 全局右下角"开始"按钮（训练场阶段点击后才进入倒数→正式开始）
globalThis.btnGo = { x: W * 0.80, y: H * 0.84, w: W * 0.16, h: Math.max(44, H * 0.11) };

let audioMuted = false;

function setAudioMuted(m) {
  audioMuted = !!m;
  Object.keys(SFX).forEach(k => {
    try { SFX[k].volume = audioMuted ? 0 : 1; } catch (e) {}
  });
}

function playSfx(name) {
  const ia = SFX[name];
  if (!ia) return;
  try { ia.stop(); ia.play(); } catch (e) {}
}

// ---- 场景管理（menu / level）----
const Scene = {
  current: 'menu',
  menu: null,
  levelObj: null,
  set(next, levelId) {
    this.current = next;
    if (next === 'menu') { this.menu.onEnter(); return; }
    if (next === 'level') {
      const lvl = LEVELS.find(l => l.id === levelId);
      if (lvl && lvl.impl) { this.levelObj = lvl.impl; this.levelObj.onEnter(); }
      else { this.menu.onEnter(); }
    }
  },
};

// ---- 输入状态：多指触摸 + 键盘 ----
// touches 每帧可直接查询（按住判定），keys 供桌面端双键测试
const Input = {
  touches: [],
  keys: { left: false, right: false },
  anyIn(rect) {
    for (const p of this.touches) {
      if (p.x >= rect.x && p.x <= rect.x + rect.w &&
          p.y >= rect.y && p.y <= rect.y + rect.h) return true;
    }
    return false;
  },
  held(side) { return side === 'left' ? this.keys.left : this.keys.right; },
};

function touchPoint(t) {
  const p = toLogical(t.clientX, t.clientY);
  return { x: p.x, y: p.y, id: t.identifier != null ? t.identifier : 0 };
}
function syncTouches(e) {
  Input.touches = Array.from((e && e.touches) || []).map(touchPoint);
}
function changedPoints(e) {
  const list = (e && e.changedTouches && e.changedTouches.length)
    ? e.changedTouches
    : ((e && e.touches) || []);
  return Array.from(list).map(touchPoint);
}

// 统一输入入口：菜单阶段交给菜单，其余交给当前关卡（每个新触点各派发一次）
wx.onTouchStart(e => {
  if (!e) return;
  initAudio();
  syncTouches(e);
  const fresh = changedPoints(e);
  if (Scene.current === 'menu') {
    for (const p of fresh) Scene.menu.onInput(p);
    return;
  }
  const obj = Scene.levelObj;
  if (obj && obj.onInput) for (const p of fresh) obj.onInput(p);
});
if (wx.onTouchMove) wx.onTouchMove(syncTouches);

// 松手：更新触点表；全部松开时通知关卡（长按科目用）
function endTouch() {
  const obj = Scene.current === 'menu' ? null : Scene.levelObj;
  if (obj && obj.onHoldEnd) obj.onHoldEnd();
}
wx.onTouchEnd(e => { syncTouches(e); if (!Input.touches.length) endTouch(); });
wx.onTouchCancel(e => { syncTouches(e); if (!Input.touches.length) endTouch(); });

// 桌面浏览器：左右方向键 / A D 模拟两侧按钮（可同时按住）
if (typeof window !== 'undefined' && window.addEventListener) {
  const KEY_SIDE = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
  window.addEventListener('keydown', e => {
    const side = KEY_SIDE[e.code];
    if (!side) return;
    initAudio();
    Input.keys[side] = true;
    if (e.repeat) return;
    const obj = Scene.current === 'menu' ? Scene.menu : Scene.levelObj;
    if (obj && obj.onKeyTap) obj.onKeyTap(side);
  });
  window.addEventListener('keyup', e => {
    const side = KEY_SIDE[e.code];
    if (side) Input.keys[side] = false;
  });
  window.addEventListener('blur', () => {
    Input.keys.left = false; Input.keys.right = false; Input.touches = [];
  });
}

// ---- 导出到全局（各 require 模块共享）----
globalThis.W = W; globalThis.H = H; globalThis.SCALE = SCALE; globalThis.ctx = ctx;
globalThis.canvas = canvas;
globalThis.nowSec = nowSec; globalThis.roundRect = roundRect;
globalThis.playSfx = playSfx; globalThis.setAudioMuted = setAudioMuted;
globalThis.initAudio = initAudio;
globalThis.Input = Input;
globalThis.Scene = Scene;
