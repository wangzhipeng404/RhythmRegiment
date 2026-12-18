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

// 站酷快乐体（OFL 免费商用，已按游戏用字子集化）：全 UI 的节奏天国式圆胖标题字
try {
  if (typeof wx.loadFont === 'function') wx.loadFont('fonts/ZCOOLKuaiLe-Sub.ttf');
} catch (e) {}
const FONT_STACK = '"RRDisplay","ZCOOL KuaiLe","ZCOOLKuaiLe","PingFang SC","Microsoft YaHei",sans-serif';
function fontStr(size, weight) { return (weight || 900) + ' ' + Math.round(size) + 'px ' + FONT_STACK; }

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

function makeWav(freq, durSec, vol, type, freq2) {
  const sampleRate = 32000;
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
  const decay = (type === 'noise' || type === 'sweep' || type === 'click' || type === 'note' || type === 'pluck' || type === 'hat' || type === 'snare');
  let phase = 0;
  let prevNz = 0;
  let seed = 1234567;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  for (let i = 0; i < n; i++) {
    const t = i / sampleRate;
    let s = 0;
    let env = 1;
    let customEnv = false;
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
      case 'noise': {
        s = rnd() * 2 - 1;
        break;
      }
      case 'sweep': {
        const f = freq + ((freq2 || freq) - freq) * (t / durSec);
        phase += 2 * Math.PI * f / sampleRate;
        s = Math.sin(phase);
        break;
      }
      case 'click': {
        // 节拍器：短促的"哒"，两个泛音 + 指数衰减
        const e = Math.exp(-t * 105);
        s = (Math.sin(2 * Math.PI * freq * t) + 0.45 * Math.sin(2 * Math.PI * freq * 2.02 * t)) * e;
        break;
      }
      case 'note':
      case 'pluck': {
        // 主旋律拨弦音色：三角波主体 + 锯齿泛音 + 八度/低八度垫底 + 轻微颤音
        const vib = 1 + 0.0035 * Math.sin(2 * Math.PI * 5.6 * t) * Math.min(1, t * 5);
        const f = freq * vib;
        const p = (t * f) % 1;
        const tri = 1 - 4 * Math.abs(p - 0.5);
        const saw = 2 * p - 1;
        const oct = Math.sin(2 * Math.PI * f * 2 * t);
        const sub = Math.sin(2 * Math.PI * f * 0.5 * t);
        s = 0.60 * tri + 0.20 * saw + 0.16 * oct + 0.08 * sub;
        const tail = Math.min(1, Math.max(0, (durSec - t) / Math.max(0.001, durSec * 0.3)));
        env = Math.min(1, t / 0.006) * Math.exp(-t * (type === 'note' ? 3.4 : 4.2)) * (0.55 + 0.45 * tail);
        customEnv = true;
        break;
      }
      case 'bass': {
        // 圆润合成贝斯：基音 + 三角波 + 轻微饱和
        const p = (t * freq) % 1;
        const tri = 1 - 4 * Math.abs(p - 0.5);
        let val = 0.72 * Math.sin(2 * Math.PI * freq * t) + 0.42 * tri + 0.10 * Math.sin(2 * Math.PI * freq * 2 * t);
        val = Math.tanh(val * 1.35) / 1.05;
        s = val;
        env = Math.min(1, t / 0.008) * Math.exp(-t * 2.8) * Math.min(1, (durSec - t) / 0.05);
        customEnv = true;
        break;
      }
      case 'chord':
      case 'chordm': {
        // 柔和合成铺底和弦：大三/小三和弦 + 八度
        const third = type === 'chordm' ? 3 : 4;
        const parts = [[1, 0.50], [Math.pow(2, third / 12), 0.32], [Math.pow(2, 7 / 12), 0.32], [2, 0.20]];
        let val = 0;
        const lfo = 0.12 * Math.sin(2 * Math.PI * 4.2 * t);
        for (let k = 0; k < parts.length; k++) {
          val += parts[k][1] * Math.sin(2 * Math.PI * freq * parts[k][0] * t + lfo);
        }
        s = val * 0.8;
        env = Math.min(1, t / 0.10) * Math.min(1, Math.max(0, (durSec - t) / 0.30)) * (0.72 + 0.28 * Math.exp(-t * 1.2));
        customEnv = true;
        break;
      }
      case 'kick': {
        // 底鼓：快速下扫基频 + 起音噪声打击
        const f = 48 + (freq || 150) * Math.exp(-t * 30);
        phase += 2 * Math.PI * f / sampleRate;
        const click = Math.exp(-t * 240) * 0.35 * (rnd() * 2 - 1);
        s = Math.sin(phase) * Math.exp(-t * 13) + click;
        env = Math.min(1, t / 0.0015) * Math.min(1, (durSec - t) / 0.02);
        customEnv = true;
        break;
      }
      case 'hat': {
        // 踩镲：高通噪声 + 极快衰减
        const nz = rnd() * 2 - 1;
        const hp = nz - prevNz; prevNz = nz;
        const f = (freq || 0) > 0 ? Math.sin(2 * Math.PI * freq * t) * 0.4 : 0;
        s = hp * 0.55 + f;
        env = Math.min(1, t / 0.001) * Math.exp(-t * 95);
        customEnv = true;
        break;
      }
      case 'snare': {
        // 军鼓：噪声 + 鼓腔基频
        const nz = rnd() * 2 - 1;
        const hp = nz - prevNz * 0.6; prevNz = nz;
        s = hp * 0.68 + Math.sin(2 * Math.PI * (freq || 190) * t) * 0.42 * Math.exp(-t * 26);
        env = Math.min(1, t / 0.002) * Math.exp(-t * 24);
        customEnv = true;
        break;
      }
      case 'shaker': {
        const nz = rnd() * 2 - 1;
        const hp = nz - prevNz; prevNz = nz;
        s = hp * 0.5;
        env = Math.min(1, t / 0.004) * Math.exp(-t * 70);
        customEnv = true;
        break;
      }
      default:
        s = Math.sin(2 * Math.PI * freq * t) >= 0 ? 1 : -1;
    }
    if (!customEnv) {
      if (decay) env = Math.min(1, i / (sampleRate * 0.004)) * Math.exp(-4 * t / durSec);
      else if (i < fadeSamples) env = i / fadeSamples;
      else if (i > n - fadeSamples) env = (n - i) / fadeSamples;
    }
    const val = Math.max(-1, Math.min(1, s * env * vol));
    v.setInt16(44 + i * 2, Math.round(val * 32767), true);
  }
  return buf;
}

const SFX_DEFS = {
  tick:    { freq: 950,  dur: 0.05, vol: 0.24, type: 'click' },    // 预备节拍倒计时
  tickGo:  { freq: 1500, dur: 0.08, vol: 0.30, type: 'click' },    // 开始那一记
  whoosh:  { freq: 300,  freq2: 900,  dur: 0.18, vol: 0.20, type: 'sweep' },   // 物件飞来
  zip:     { freq: 1200, dur: 0.06, vol: 0.22, type: 'square' },   // 命中/拍手/夹住
  ding:    { freq: 1568, dur: 0.25, vol: 0.25, type: 'triangle' }, // PERFECT
  flag:    { freq: 220,  dur: 0.25, vol: 0.25, type: 'sawtooth' }, // 失误
  pop:     { freq: 700,  dur: 0.05, vol: 0.20, type: 'square' },   // cue 出现
  gun:     { freq: 0,    dur: 0.12, vol: 0.30, type: 'noise' },    // 打幽灵
  stomp:   { freq: 150,  freq2: 60,   dur: 0.10, vol: 0.30, type: 'sweep' },   // 踏步
  whistle: { freq: 1800, freq2: 2400, dur: 0.30, vol: 0.20, type: 'sweep' },   // 立定口令
  sing:    { freq: 660,  dur: 0.30, vol: 0.20, type: 'triangle' }, // 张嘴唱/嚼
  kick:    { freq: 150,  dur: 0.16, vol: 0.28, type: 'kick' },     // 底鼓
  hat:     { freq: 0,    dur: 0.045, vol: 0.085, type: 'hat' },    // 踩镲
  snare:   { freq: 190,  dur: 0.16, vol: 0.11, type: 'snare' },    // 军鼓
  shaker:  { freq: 0,    dur: 0.045, vol: 0.045, type: 'shaker' }, // 沙锤
  chomp:   { freq: 0,    dur: 0.09, vol: 0.24, type: 'noise' },    // 咬/吃
  bark:    { freq: 520,  freq2: 240,  dur: 0.11, vol: 0.22, type: 'sweep' },    // 狗叫
  splash:  { freq: 0,    dur: 0.22, vol: 0.16, type: 'noise' },    // 淋雨/水花
  pa:      { freq: 300,  dur: 0.09, vol: 0.17, type: 'square' },   // 跳圈圈 ぱ
  pi:      { freq: 370,  dur: 0.09, vol: 0.17, type: 'square' },   // ぴ
  pu:      { freq: 440,  dur: 0.09, vol: 0.17, type: 'square' },   // ぷ
  pe:      { freq: 520,  dur: 0.09, vol: 0.17, type: 'square' },   // ぺ
  po:      { freq: 660,  dur: 0.14, vol: 0.22, type: 'triangle' }, // ぽ（玩家）
  // ---- 第 2 组起新增动作 / 提示音 ----
  boing:   { freq: 200,  freq2: 620,  dur: 0.12, vol: 0.22, type: 'sweep' },    // 弹射
  horn:    { freq: 420,  dur: 0.15, vol: 0.20, type: 'square' },               // 喇叭
  dink:    { freq: 1200, dur: 0.06, vol: 0.22, type: 'click' },                // 倒数 dink
  hop:     { freq: 440,  dur: 0.07, vol: 0.20, type: 'note' },                 // hop
  step:    { freq: 523,  dur: 0.07, vol: 0.20, type: 'note' },                 // step
  jump:    { freq: 659,  dur: 0.10, vol: 0.24, type: 'note' },                 // JUMP
  sli:     { freq: 330,  dur: 0.07, vol: 0.20, type: 'note' },                 // sli
  ding2:   { freq: 440,  dur: 0.07, vol: 0.20, type: 'note' },                 // ding（滑铲口令）
  goo:     { freq: 587,  dur: 0.12, vol: 0.24, type: 'note' },                 // GOO
  bub:     { freq: 300,  freq2: 520,  dur: 0.09, vol: 0.18, type: 'sweep' },   // 气泡膨胀
  popS:    { freq: 900,  dur: 0.05, vol: 0.22, type: 'square' },               // 小 pop
  popL:    { freq: 0,    dur: 0.12, vol: 0.22, type: 'noise' },                // 长 pop
  throwV:  { freq: 250,  freq2: 700,  dur: 0.14, vol: 0.18, type: 'sweep' },   // 抛菜
  chop:    { freq: 700,  dur: 0.06, vol: 0.24, type: 'noise' },                // 切菜
  sneezeL: { freq: 800,  freq2: 200,  dur: 0.50, vol: 0.24, type: 'sweep' },   // 长喷嚏
  sneezeS: { freq: 900,  freq2: 300,  dur: 0.18, vol: 0.22, type: 'sweep' },   // 短喷嚏
  bounce:  { freq: 380,  dur: 0.08, vol: 0.20, type: 'triangle' },             // 弹跳
  dig:     { freq: 0,    dur: 0.10, vol: 0.18, type: 'noise' },                // 埋沙
  boss:    { freq: 520,  dur: 0.16, vol: 0.22, type: 'square' },               // 头猫信号
  flex:    { freq: 260,  dur: 0.09, vol: 0.20, type: 'sawtooth' },             // 绷肌肉
  alien1:  { freq: 300,  freq2: 600,  dur: 0.16, vol: 0.20, type: 'sweep' },   // 外星呼叫
  alien2:  { freq: 420,  freq2: 820,  dur: 0.16, vol: 0.20, type: 'sweep' },
  alien3:  { freq: 520,  freq2: 980,  dur: 0.16, vol: 0.20, type: 'sweep' },
  beep:    { freq: 880,  dur: 0.06, vol: 0.22, type: 'square' },               // 压罐 beep
  crush:   { freq: 180,  freq2: 60,   dur: 0.20, vol: 0.26, type: 'noise' },   // 压扁
  call:    { freq: 620,  dur: 0.14, vol: 0.20, type: 'square' },               // 舞者挂声
  meep:    { freq: 1400, dur: 0.04, vol: 0.20, type: 'square' },               // 虫鸣
  flit:    { freq: 500,  freq2: 1100, dur: 0.09, vol: 0.18, type: 'sweep' },   // 振翅
  net:     { freq: 0,    dur: 0.08, vol: 0.22, type: 'noise' },                // 挥网
  charge:  { freq: 200,  freq2: 1200, dur: 0.22, vol: 0.20, type: 'sweep' },   // 蓄雷
  thunder: { freq: 0,    dur: 0.25, vol: 0.28, type: 'noise' },                // 雷击
  beep2:   { freq: 1046, dur: 0.05, vol: 0.20, type: 'square' },               // 机器人 beep
  yum:     { freq: 392,  freq2: 660,  dur: 0.16, vol: 0.20, type: 'triangle' },// 好布丁
  nasty:   { freq: 440,  freq2: 180,  dur: 0.16, vol: 0.20, type: 'sawtooth' },// 坏家伙
  laser:   { freq: 1800, freq2: 200,  dur: 0.20, vol: 0.22, type: 'sweep' },   // 激光
  indicator: { freq: 1000, dur: 0.05, vol: 0.20, type: 'click' },              // 指示灯
  wiper:   { freq: 0,    dur: 0.12, vol: 0.16, type: 'noise' },                // 雨刷扫过
  chest:   { freq: 220,  dur: 0.09, vol: 0.22, type: 'triangle' },             // 停胸
  head:    { freq: 330,  dur: 0.09, vol: 0.22, type: 'square' },               // 头球
  go:      { freq: 440,  dur: 0.14, vol: 0.22, type: 'square' },               // GO / 停一拍
  spin:    { freq: 300,  freq2: 900,  dur: 0.18, vol: 0.20, type: 'sweep' },   // SPIN
  ghost:   { freq: 180,  freq2: 420,  dur: 0.22, vol: 0.18, type: 'sweep' },   // 幽灵飘入
  slash:   { freq: 900,  freq2: 1600, dur: 0.07, vol: 0.24, type: 'noise' },   // 斩击
  throwS:  { freq: 320,  freq2: 760,  dur: 0.10, vol: 0.18, type: 'sweep' },   // 抛棍
  catchS:  { freq: 1000, dur: 0.06, vol: 0.22, type: 'click' },                // 接棍
  clack:   { freq: 800,  dur: 0.05, vol: 0.22, type: 'click' },                // 木棍相碰
  chain:   { freq: 1040, dur: 0.04, vol: 0.20, type: 'click' },                // 连续抓挂声
  rope:    { freq: 0,    dur: 0.03, vol: 0.14, type: 'noise' },                // 跳绳
  double:  { freq: 560,  dur: 0.09, vol: 0.20, type: 'square' },               // 双跳
  oy:      { freq: 420,  dur: 0.14, vol: 0.20, type: 'square' },               // オイ
  ay:      { freq: 660,  dur: 0.12, vol: 0.22, type: 'square' },               // エイ
  boomerang: { freq: 320, freq2: 780, dur: 0.20, vol: 0.18, type: 'sweep' },   // 回旋镖
  boom:    { freq: 0,    dur: 0.20, vol: 0.26, type: 'noise' },                // 爆裂
  clap:    { freq: 0,    dur: 0.05, vol: 0.22, type: 'noise' },                // 击掌
  call123: { freq: 523,  dur: 0.10, vol: 0.20, type: 'square' },               // 1,2,3 呼叫
  call321: { freq: 392,  dur: 0.10, vol: 0.20, type: 'square' },               // 3,2,1 呼叫
  stop:    { freq: 150,  dur: 0.12, vol: 0.22, type: 'square' },               // 停拍令
  germFast:{ freq: 660,  dur: 0.09, vol: 0.20, type: 'square' },               // 快模式
  germSlow:{ freq: 330,  dur: 0.24, vol: 0.20, type: 'square' },               // 慢模式
  breath:  { freq: 0,    dur: 0.15, vol: 0.10, type: 'noise' },                // 呼吸
  flapF:   { freq: 0,    dur: 0.04, vol: 0.16, type: 'noise' },                // 快振翅
  flapS:   { freq: 0,    dur: 0.12, vol: 0.16, type: 'noise' },                // 慢振翅
  lead:    { freq: 520,  dur: 0.16, vol: 0.20, type: 'triangle' },             // 头鸟呼叫
  uo1:     { freq: 330,  dur: 0.07, vol: 0.16, type: 'square' },               // 雨伞开伞「パッ」橙
  uo2:     { freq: 392,  dur: 0.07, vol: 0.16, type: 'square' },               // 雨伞开伞「パッ」粉
  uo3:     { freq: 494,  dur: 0.07, vol: 0.17, type: 'square' },               // 雨伞开伞「パッ」绿
  uo4:     { freq: 587,  dur: 0.09, vol: 0.20, type: 'square' },               // 雨伞开伞「パッ」你
  uc:      { freq: 640,  freq2: 320,  dur: 0.11, vol: 0.18, type: 'sweep' },   // 雨伞收伞「チュッ」
};

// 旋律音阶（C4 起 13 个音，供关卡 song 使用）
const NOTE_FREQS = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88,
                    523.25, 587.33, 659.25, 698.46, 783.99, 880.00];
NOTE_FREQS.forEach((f, i) => {
  SFX_DEFS['n' + i] = { freq: f, dur: 0.55, vol: 0.17, type: 'pluck' };
});
// 自动伴奏：贝斯（C-G-Am-F 根音）与大三/小三铺底和弦
[65.41, 98.00, 110.00, 87.31].forEach((f, i) => {
  SFX_DEFS['bass' + i] = { freq: f, dur: 0.50, vol: 0.13, type: 'bass' };
});
[[130.81, 'chord'], [98.00, 'chord'], [110.00, 'chordm'], [87.31, 'chord']].forEach((it, i) => {
  SFX_DEFS['pad' + i] = { freq: it[0], dur: 2.10, vol: 0.075, type: it[1] };
});

const SFX = {};
let audioInited = false;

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
    try { FS.writeFileSync(path, makeWav(d.freq, d.dur, d.vol, d.type, d.freq2)); } catch (e) { return; }
    ia.src = path;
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
    if (typeof globalThis.__bgmStop === 'function') { try { globalThis.__bgmStop(); } catch (e) {} }
    this.current = next;
    if (next === 'menu') { this.menu.onEnter(); return; }
    if (next === 'level') {
      const lvl = LEVELS.find(l => l.id === levelId);
      if (lvl && lvl.impl) {
        if (typeof preloadLevelRes === 'function') { try { preloadLevelRes(lvl); } catch (e) {} }
        this.levelObj = lvl.impl; this.levelObj.onEnter();
      }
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
globalThis.fontStr = fontStr; globalThis.FONT_STACK = FONT_STACK;
globalThis.playSfx = playSfx; globalThis.setAudioMuted = setAudioMuted;
globalThis.initAudio = initAudio;
globalThis.Scene = Scene;
