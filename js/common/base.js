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
  tick:    { freq: 1000, dur: 0.05, vol: 0.22, type: 'square' },      // 预备节拍倒计时
  tickGo:  { freq: 1500, dur: 0.12, vol: 0.26, type: 'square' },      // 开始那一记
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

// 统一输入入口：菜单阶段交给菜单，其余交给当前关卡
wx.onTouchStart(e => {
  if (!e.touches || !e.touches.length) return;
  const t = e.touches[0];
  const p = toLogical(t.clientX, t.clientY);
  initAudio();
  if (Scene.current === 'menu') {
    Scene.menu.onInput(p);
    return;
  }
  const obj = Scene.levelObj;
  if (obj && obj.onInput) obj.onInput(p);
});

// 松手：交给当前关卡（长按科目用）
function endTouch() {
  const obj = Scene.current === 'menu' ? null : Scene.levelObj;
  if (obj && obj.onHoldEnd) obj.onHoldEnd();
}
wx.onTouchEnd(endTouch);
wx.onTouchCancel(endTouch);

// ---- 导出到全局（各 require 模块共享）----
globalThis.W = W; globalThis.H = H; globalThis.SCALE = SCALE; globalThis.ctx = ctx;
globalThis.canvas = canvas;
globalThis.nowSec = nowSec; globalThis.roundRect = roundRect;
globalThis.playSfx = playSfx; globalThis.setAudioMuted = setAudioMuted;
globalThis.initAudio = initAudio;
globalThis.Scene = Scene;
