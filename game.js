// ============================================================
//  微信小游戏 · 军训节奏：齐步走（横屏 · 朝右 + 翻滚 + 口号音版）
//  人物面朝右；被踢向前滚一圈但可被打断；节拍只有 1-2-3-4 口号音
// ============================================================

// ============ 1. 环境初始化 ============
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

// ============ 2. 横屏布局 ============
const GROUND_Y = Math.round(H * 0.82);
const TRACK_Y  = Math.round(H * 0.94);
const TRACK_X0 = Math.round(W * 0.18);
const TRACK_X1 = Math.round(W * 0.97);
const CS = Math.max(0.85, Math.min(1.25, H / 440));

const CHAR_XS = [
  Math.round(W * 0.70), Math.round(W * 0.60), Math.round(W * 0.50),
  Math.round(W * 0.40), Math.round(W * 0.30),
];
const PLAYER_INDEX = 2;
const FRONT_INDEX  = 1;
const BEHIND_INDEX = 3;

// ============ 3. emoji 表情 ============
const EMOJI = {
  smile: '😊',
  happy: '😄',
  sweat: '😅',
  angry: '😠',
};

// ============ 4. 配置 ============
const CFG = {
  MIN_BPM: 60, MAX_BPM_SLIDER: 120, BPM_STEP_UI: 5, DEFAULT_BPM: 80,
  MAX_BPM: 140, BPM_STEP: 6, COMBO_PER_SPEED: 8,
  TOTAL_BEATS: 40, READY_SECONDS: 4,
  PERFECT_WIN: 0.06, GOOD_WIN: 0.13, MISS_REACH: 0.38,
  LEAD_BEATS: 2.6,
};

const UI = {
  btnMinus: { cx: W * 0.23, cy: H * 0.42, r: Math.max(18, H * 0.048) },
  btnPlus:  { cx: W * 0.77, cy: H * 0.42, r: Math.max(18, H * 0.048) },
  slider:   { x: W * 0.30, w: W * 0.40, cy: H * 0.42, h: Math.max(6, H * 0.016) },
  btnStart: { x: W * 0.5 - W * 0.15, y: H * 0.80, w: W * 0.30, h: Math.max(36, H * 0.085) },
};

// ============ 5. 状态 ============
const state = {
  phase: 'idle', sliderBpm: CFG.DEFAULT_BPM,
  startTime: 0, startBpm: 0, bpm: 0, readyBeats: 5,
  nextBeatTime: 0, nextBeatIndex: 0, beatQueue: [],
  stats: { perfect: 0, good: 0, miss: 0 }, combo: 0, maxCombo: 0,
  chars: [], groundOffset: 0, finishTimer: -1,
  banner: null, judgeFlash: null, result: null,
};

// ============ 6. 音频：只有口号音 + 加速音 ============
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

// 只保留口号 1-4 与加速提示音
const SFX_DEFS = {
  shout1:  { freq: 880, dur: 0.13, vol: 0.24, type: 'sawtooth' },
  shout2:  { freq: 660, dur: 0.11, vol: 0.16, type: 'sawtooth' },
  shout3:  { freq: 990, dur: 0.12, vol: 0.20, type: 'sawtooth' },
  shout4:  { freq: 550, dur: 0.11, vol: 0.16, type: 'sawtooth' },
  speedup: { freq: 1320, dur: 0.14, vol: 0.18, type: 'triangle' },
};

const SFX = {};

function initAudio() {
  try { wx.setInnerAudioOption({ obeyMuteSwitch: false }); } catch (e) {}
  Object.keys(SFX_DEFS).forEach(name => {
    const d = SFX_DEFS[name];
    const path = `${CACHE_DIR}/${name}.wav`;
    try {
      FS.writeFileSync(path, makeWav(d.freq, d.dur, d.vol, d.type));
    } catch (e) { return; }
    const ia = wx.createInnerAudioContext();
    ia.src = path;
    ia.volume = 1;
    ia.onError(err => console.log('[SFX error]', name, err));
    SFX[name] = ia;
  });
}

function playSfx(name) {
  const ia = SFX[name];
  if (!ia) return;
  try { ia.stop(); ia.play(); } catch (e) {}
}

const sfxSpeedUp = () => playSfx('speedup');

// ============ 7. 角色 ============
function createChars() {
  return CHAR_XS.map((x, i) => ({
    baseX: x,
    isPlayer: i === PLAYER_INDEX,
    offsetX: 0,
    stepT: 0,  stepDur: 0.28,
    bumpT: 0,  bumpDur: 0.52,
    rollT: 0,  rollDur: 0.32,
    recoverT: 0,
    kickT: 0,  kickDur: 0.42,
    hitFlash: 0,
    emojiState: 'smile',
    emojiTimer: 0,
  }));
}

function setEmoji(c, name, duration) {
  if (!c) return;
  c.emojiState = name;
  c.emojiTimer = duration;
}

// ============ 8. 开始 ============
function startGame() {
  const chosen = state.sliderBpm;
  const beatSec = 60 / chosen;
  const readyBeats = Math.max(4, Math.round(CFG.READY_SECONDS / beatSec / 4) * 4);

  state.phase = 'playing';
  state.startTime = nowSec() + 1.0;
  state.startBpm = chosen;
  state.bpm = chosen;
  state.readyBeats = readyBeats;
  state.nextBeatTime = state.startTime;
  state.nextBeatIndex = 0;
  state.beatQueue = [];
  state.stats = { perfect: 0, good: 0, miss: 0 };
  state.combo = 0;
  state.maxCombo = 0;
  state.chars = createChars();
  state.groundOffset = 0;
  state.finishTimer = -1;
  state.banner = null;
  state.judgeFlash = null;
  state.result = null;
}

// ============ 9. 拍点 ============
function fillBeatQueue(now) {
  const lastIdx = state.readyBeats + CFG.TOTAL_BEATS - 1;
  const horizon = now + 0.6;
  while (state.nextBeatTime < horizon) {
    if (state.nextBeatIndex > lastIdx) break;
    const idx = state.nextBeatIndex;
    state.beatQueue.push({
      time: state.nextBeatTime, index: idx,
      isReady: idx < state.readyBeats, strong: idx % 4 === 0,
      judged: false, npcDone: false, sounded: false,
    });
    state.nextBeatTime += 60 / state.bpm;
    state.nextBeatIndex++;
  }
}

// 每拍喊 1-4 号口号，只有声音，不画文字
function triggerBeatSounds(now) {
  for (const b of state.beatQueue) {
    if (b.sounded || now < b.time) continue;
    b.sounded = true;
    playSfx('shout' + ((b.index % 4) + 1));
  }
}

// ============ 10. 判定 ============
function onInput() {
  if (state.phase !== 'playing') return;
  const now = nowSec();
  let target = null, minDist = Infinity;
  for (const b of state.beatQueue) {
    if (b.isReady || b.judged) continue;
    const d = Math.abs(b.time - now);
    if (d < minDist) { minDist = d; target = b; }
  }
  if (!target || minDist > CFG.MISS_REACH) return;

  const diff = now - target.time;
  const ad = Math.abs(diff);

  if (ad <= CFG.PERFECT_WIN) {
    target.judged = 'perfect'; onHit('perfect'); playerStepAnim();
  } else if (ad <= CFG.GOOD_WIN) {
    target.judged = 'good'; onHit('good'); playerStepAnim();
  } else if (diff < 0) {
    target.judged = 'miss'; onHit('miss'); playerBumpAnim();
  } else {
    target.judged = 'miss'; onHit('miss'); playerRollAnim();
  }
}

function onHit(type) {
  const p = state.chars[PLAYER_INDEX];
  if (type === 'perfect') {
    state.stats.perfect++; state.combo++;
    showJudgeFlash('PERFECT', '#ffe066');
    setEmoji(p, 'happy', 0.5);
  } else if (type === 'good') {
    state.stats.good++; state.combo++;
    showJudgeFlash('GOOD', '#9acd32');
    setEmoji(p, 'happy', 0.4);
  } else {
    state.stats.miss++; state.combo = 0;
    showJudgeFlash('MISS', '#ff5555');
    setEmoji(p, 'sweat', 0.7);
  }
  state.maxCombo = Math.max(state.maxCombo, state.combo);
  if (type !== 'miss') checkSpeedUp();
}

function checkSpeedUp() {
  if (state.bpm >= CFG.MAX_BPM) return;
  if (state.combo > 0 && state.combo % CFG.COMBO_PER_SPEED === 0) {
    state.bpm = Math.min(CFG.MAX_BPM, state.bpm + CFG.BPM_STEP);
    showBanner('节拍加速！', '#ffe066');
    sfxSpeedUp();
  }
}

function checkMissed(now) {
  for (const b of state.beatQueue) {
    if (b.isReady || b.judged) continue;
    if (now > b.time + CFG.GOOD_WIN) {
      b.judged = 'miss'; state.stats.miss++; state.combo = 0;
      playerRollAnim();
      showJudgeFlash('MISS', '#ff5555');
    }
  }
}

// ============ 11. 动作与表情 ============
function triggerNpcSteps(now) {
  for (const b of state.beatQueue) {
    if (b.npcDone || now < b.time) continue;
    b.npcDone = true;
    for (let i = 0; i < state.chars.length; i++) {
      if (i === PLAYER_INDEX) continue;
      const c = state.chars[i];
      if (c.bumpT > 0 || c.kickT > 0) continue;
      c.stepT = 0.001;
    }
  }
}

// 玩家按中时立即打断翻滚，回归正轨
function playerStepAnim() {
  const p = state.chars[PLAYER_INDEX];
  p.rollT = 0;
  p.recoverT = 0;
  p.offsetX = 0;
  p.stepT = 0.001;
}

// 抢拍撞到前面的人
function playerBumpAnim() {
  const p = state.chars[PLAYER_INDEX];
  p.bumpT = 0.001; p.bumpDur = 0.52;
  setEmoji(p, 'sweat', 0.7);

  const f = state.chars[FRONT_INDEX];
  if (f) {
    f.bumpT = 0.001; f.bumpDur = 0.52; f.hitFlash = 1;
    setEmoji(f, 'angry', 0.9);
  }
}

// 漏拍 / 晚了：被后面的人踢，向前滚一圈
// 增加 recoverT 防止“一 miss 就无限滚”，并允许按中立即中断
function playerRollAnim() {
  const p = state.chars[PLAYER_INDEX];
  if (p.rollT > 0) return;
  if (p.recoverT > 0) return;   // 恢复期不再重复翻滚

  p.rollT = 0.001;
  p.rollDur = 0.32;
  p.recoverT = 0.75;
  setEmoji(p, 'sweat', 0.8);

  const b = state.chars[BEHIND_INDEX];
  if (b) {
    b.kickT = 0.001;
    b.kickDur = 0.42;
    setEmoji(b, 'angry', 0.8);
  }
}

function updateChars(dt) {
  for (const c of state.chars) {
    if (c.recoverT > 0) c.recoverT = Math.max(0, c.recoverT - dt);

    if (c.rollT > 0) {
      c.rollT += dt;
      if (c.rollT >= c.rollDur) { c.rollT = 0; c.offsetX = 0; }
      else {
        const p = c.rollT / c.rollDur;
        c.offsetX = Math.sin(p * Math.PI) * 55 * CS;
      }
    } else if (c.kickT > 0) {
      c.kickT += dt;
      if (c.kickT >= c.kickDur) { c.kickT = 0; c.offsetX = 0; }
      else {
        const s = Math.sin(c.kickT / c.kickDur * Math.PI);
        c.offsetX = s * 15 * CS;
      }
    } else if (c.bumpT > 0) {
      c.bumpT += dt;
      if (c.bumpT >= c.bumpDur) { c.bumpT = 0; c.offsetX = 0; }
      else {
        const s = Math.sin(c.bumpT / c.bumpDur * Math.PI);
        c.offsetX = c.isPlayer ? s * 68 * CS : s * 24 * CS;
      }
    } else if (c.stepT > 0) {
      c.stepT += dt;
      if (c.stepT >= c.stepDur) { c.stepT = 0; c.offsetX = 0; }
      else { c.offsetX = Math.sin(c.stepT / c.stepDur * Math.PI) * 11 * CS; }
    } else {
      c.offsetX = 0;
    }

    if (c.hitFlash > 0) c.hitFlash = Math.max(0, c.hitFlash - dt * 2.5);

    if (c.emojiTimer > 0) {
      c.emojiTimer -= dt;
      if (c.emojiTimer <= 0) {
        c.emojiTimer = 0;
        c.emojiState = 'smile';
      }
    }
  }
}

// ============ 12. 主更新 ============
function update(dt) {
  const now = nowSec();
  fillBeatQueue(now);
  triggerBeatSounds(now);
  triggerNpcSteps(now);
  checkMissed(now);
  while (state.beatQueue.length && state.beatQueue[0].time < now - 1.2) state.beatQueue.shift();
  updateChars(dt);
  if (state.judgeFlash) {
    state.judgeFlash.t += dt;
    if (state.judgeFlash.t > 0.7) state.judgeFlash = null;
  }
  if (state.banner) {
    state.banner.t += dt;
    if (state.banner.t > state.banner.dur) state.banner = null;
  }
  checkFinish(now);
}

function checkFinish(now) {
  if (state.finishTimer >= 0) {
    if (now >= state.finishTimer) finishGame();
    return;
  }
  const lastFormal = state.readyBeats + CFG.TOTAL_BEATS - 1;
  if (state.nextBeatIndex <= lastFormal) return;
  if (state.beatQueue.some(b => !b.isReady && !b.judged)) return;
  state.finishTimer = now + 1.0;
}

function finishGame() {
  state.phase = 'finished';
  const total = CFG.TOTAL_BEATS;
  const p = state.stats.perfect, g = state.stats.good, m = state.stats.miss;
  let rating, color;
  if (p >= total * 0.8 && m === 0) { rating = '队列标兵'; color = '#ffe066'; }
  else if ((p + g) >= total * 0.7) { rating = '合格通过'; color = '#9acd32'; }
  else { rating = '留下加练'; color = '#ff5555'; }
  state.result = {
    perfect: p, good: g, miss: m, maxCombo: state.maxCombo,
    startBpm: state.startBpm, finalBpm: state.bpm, rating, color,
  };
}

function showJudgeFlash(text, color) { state.judgeFlash = { text, color, t: 0 }; }
function showBanner(text, color) { state.banner = { text, color, t: 0, dur: 1.0 }; }

// ============ 13. 渲染工具 ============
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ============ 14. 背景 ============
function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  g.addColorStop(0, '#0d1710'); g.addColorStop(1, '#1a2a1a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, GROUND_Y);

  const wallH = Math.round(H * 0.16);
  ctx.fillStyle = '#14200f';
  ctx.fillRect(0, GROUND_Y - wallH, W, wallH);

  const off = (state.groundOffset * 0.35) % 60;
  ctx.strokeStyle = 'rgba(90,130,70,0.09)'; ctx.lineWidth = 1;
  for (let x = -off; x < W + 60; x += 60) {
    ctx.beginPath(); ctx.moveTo(x, GROUND_Y - wallH); ctx.lineTo(x, GROUND_Y); ctx.stroke();
  }
  for (let y = GROUND_Y - wallH; y < GROUND_Y; y += 25) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }

  const gg = ctx.createLinearGradient(0, GROUND_Y, 0, H);
  gg.addColorStop(0, '#243018'); gg.addColorStop(1, '#0e1509');
  ctx.fillStyle = gg; ctx.fillRect(0, GROUND_Y, W, H - GROUND_Y);

  const sp = 80, off2 = state.groundOffset % sp;
  ctx.strokeStyle = 'rgba(140,190,90,0.11)'; ctx.lineWidth = 2;
  for (let x = -off2; x < W + sp; x += sp) {
    ctx.beginPath(); ctx.moveTo(x, GROUND_Y); ctx.lineTo(x - 34, H); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(140,190,90,0.38)';
  ctx.beginPath(); ctx.moveTo(0, GROUND_Y); ctx.lineTo(W, GROUND_Y); ctx.stroke();
}

// ============ 15. 角色绘制（朝右） ============
function drawChars() {
  [...state.chars].sort((a, b) => b.baseX - a.baseX).forEach(drawChar);
}

function drawLeg(hipX, hipY, angle, len, color) {
  const footX = hipX + Math.sin(angle) * len;
  const footY = hipY + Math.cos(angle) * len;

  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(footX, footY);
  ctx.strokeStyle = color;
  ctx.lineWidth = 10 * CS;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(footX + 3 * CS, footY + 1 * CS, 9 * CS, 4.5 * CS, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#151515';
  ctx.fill();
}

function drawArm(shX, shY, angle, len, color) {
  const handX = shX + Math.sin(angle) * len;
  const handY = shY + Math.cos(angle) * len;

  ctx.beginPath();
  ctx.moveTo(shX, shY);
  ctx.lineTo(handX, handY);
  ctx.strokeStyle = color;
  ctx.lineWidth = 8 * CS;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(handX, handY, 4.5 * CS, 0, Math.PI * 2);
  ctx.fillStyle = '#e8c8a0';
  ctx.fill();
  ctx.strokeStyle = '#c0a070';
  ctx.lineWidth = 1 * CS;
  ctx.stroke();
}

function drawChar(c) {
  const x = c.baseX + c.offsetX;
  const y = GROUND_Y;

  let lean = 0, legL = 0, legR = 0, armL = 0, armR = 0;

  if (c.rollT > 0) {
    legL = 0.7; legR = 0.5;
    armL = -0.6; armR = 0.6;
    lean = 0.15;
  } else if (c.kickT > 0) {
    const s = Math.sin(c.kickT / c.kickDur * Math.PI);
    legL = 1.40 * s;
    legR = -0.15 * s;
    lean = 0.32 * s;
    armR = 0.75 * s;
    armL = -0.55 * s;
  } else if (c.bumpT > 0) {
    const s = Math.sin(c.bumpT / c.bumpDur * Math.PI);
    if (c.isPlayer) {
      lean = 0.75 * s;
      legL = 0.85 * s; legR = -0.30 * s;
      armL = -0.70 * s; armR = 0.70 * s;
    } else {
      lean = 0.50 * s;
      legL = 0.45 * s; legR = -0.45 * s;
      armL = -0.55 * s; armR = 0.55 * s;
    }
  } else if (c.stepT > 0) {
    const s = Math.sin(c.stepT / c.stepDur * Math.PI);
    lean = 0.20 * s;
    legL = 0.65 * s; legR = -0.65 * s;
    armL = -0.55 * s; armR = 0.55 * s;
  }

  const hipY      = y - 50 * CS;
  const shoulderY = y - 90 * CS;
  const headCY    = y - 116 * CS;
  const headR     = 15 * CS;

  const leanPx = lean * 20 * CS;
  const hipX  = x;
  const shX   = x + leanPx * 0.55;
  const headX = x + leanPx * 0.9;

  const legLen = 50 * CS;
  const armLen = 38 * CS;

  // 翻滚：绕腰部偏下旋转，并带一个向上弧线，看起来像前滚翻
  ctx.save();
  if (c.rollT > 0) {
    const p = c.rollT / c.rollDur;
    const angle = p * Math.PI * 2;
    const pivotX = x;
    const pivotY = y - 42 * CS;
    const lift = Math.sin(p * Math.PI) * 26 * CS;
    ctx.translate(0, -lift);
    ctx.translate(pivotX, pivotY);
    ctx.rotate(angle);
    ctx.translate(-pivotX, -pivotY);
  }

  const isP = c.isPlayer;
  let bodyColor  = isP ? '#d4b83a' : '#567a38';
  let bodyDark   = isP ? '#a88e22' : '#3a5624';
  const pantsColor = isP ? '#7a6020' : '#2f4420';
  const capColor   = isP ? '#e8d060' : '#4a6a30';

  if (c.hitFlash > 0) {
    const f = Math.min(1, c.hitFlash * 1.6);
    bodyColor = `rgb(${Math.round(86 + 150 * f)},${Math.round(122 - 50 * f)},${Math.round(56 - 40 * f)})`;
    bodyDark  = `rgb(${Math.round(58 + 150 * f)},${Math.round(86 - 50 * f)},${Math.round(36 - 30 * f)})`;
  }

  if (c.rollT <= 0) {
    ctx.beginPath();
    ctx.ellipse(x, y + 2, 22 * CS, 5 * CS, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.fill();
  }

  drawLeg(hipX, hipY, legR, legLen, pantsColor);
  drawArm(shX, shoulderY, armL, armLen, bodyDark);

  // 躯干
  ctx.beginPath();
  ctx.moveTo(hipX - 12 * CS, hipY);
  ctx.lineTo(hipX + 12 * CS, hipY);
  ctx.lineTo(shX + 16 * CS, shoulderY);
  ctx.lineTo(shX - 14 * CS, shoulderY);
  ctx.closePath();
  ctx.fillStyle = bodyColor;
  ctx.fill();
  ctx.strokeStyle = bodyDark;
  ctx.lineWidth = 1.5 * CS;
  ctx.stroke();

  // 纽扣
  ctx.beginPath();
  ctx.arc(shX + 6 * CS, shoulderY + 10 * CS, 1.6 * CS, 0, Math.PI * 2);
  ctx.arc(shX + 5 * CS, shoulderY + 20 * CS, 1.6 * CS, 0, Math.PI * 2);
  ctx.arc(shX + 5 * CS, shoulderY + 30 * CS, 1.6 * CS, 0, Math.PI * 2);
  ctx.fillStyle = '#c8a040';
  ctx.fill();

  // 腰带
  ctx.beginPath();
  ctx.rect(hipX - 12 * CS, hipY - 8 * CS, 24 * CS, 6 * CS);
  ctx.fillStyle = '#1a1a10';
  ctx.fill();
  ctx.beginPath();
  ctx.rect(hipX - 3.5 * CS, hipY - 7.5 * CS, 7 * CS, 5 * CS);
  ctx.fillStyle = '#c8a040';
  ctx.fill();

  // 肩章
  ctx.beginPath();
  ctx.ellipse(shX - 12 * CS, shoulderY + 2 * CS, 5 * CS, 3 * CS, -0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#c8a040';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(shX + 14 * CS, shoulderY + 2 * CS, 5 * CS, 3 * CS, 0.3, 0, Math.PI * 2);
  ctx.fillStyle = '#c8a040';
  ctx.fill();

  drawLeg(hipX, hipY, legL, legLen, pantsColor);
  drawArm(shX, shoulderY, armR, armLen, bodyColor);

  // 脖子
  ctx.beginPath();
  ctx.rect(headX - 5 * CS, shoulderY - 8 * CS, 10 * CS, 12 * CS);
  ctx.fillStyle = '#e8c8a0';
  ctx.fill();

  // 头部亮底圆
  const headBgR = headR * 1.35;
  const grad = ctx.createRadialGradient(
    headX - headR * 0.3, headCY - headR * 0.3, 0,
    headX, headCY, headBgR
  );
  grad.addColorStop(0, '#fffde8');
  grad.addColorStop(0.7, '#f8eaa0');
  grad.addColorStop(1, '#d8c060');

  ctx.beginPath();
  ctx.arc(headX, headCY, headBgR, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#9a8020';
  ctx.lineWidth = 2 * CS;
  ctx.stroke();

  // 耳朵（暗示朝右）
  ctx.beginPath();
  ctx.arc(headX - headBgR * 0.92, headCY + 2 * CS, 3.5 * CS, 0, Math.PI * 2);
  ctx.fillStyle = '#e8c8a0';
  ctx.fill();
  ctx.strokeStyle = '#9a8020';
  ctx.lineWidth = 1 * CS;
  ctx.stroke();

  // emoji
  const emojiSize = Math.round(headR * 2.3);
  ctx.font = `${emojiSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(EMOJI[c.emojiState] || EMOJI.smile, headX + headR * 0.15, headCY + 1 * CS);

  // 军帽
  ctx.beginPath();
  ctx.ellipse(headX + headR * 0.35, headCY - headR * 1.05,
              headR * 1.7, headR * 0.22, 0.06, 0, Math.PI * 2);
  ctx.fillStyle = '#1a2a10';
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(headX, headCY - headR * 1.15, headR * 1.05, headR * 0.55, 0, Math.PI, Math.PI * 2);
  ctx.fillStyle = capColor;
  ctx.fill();
  ctx.strokeStyle = '#1a2a10';
  ctx.lineWidth = 1.5 * CS;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(headX + headR * 0.15, headCY - headR * 1.45, headR * 0.20, 0, Math.PI * 2);
  ctx.fillStyle = '#ff3030';
  ctx.fill();

  // 玩家标识
  if (c.isPlayer && c.rollT <= 0) {
    const ay = headCY - headR * 2.4;
    ctx.beginPath();
    ctx.moveTo(headX - 8 * CS, ay);
    ctx.lineTo(headX + 8 * CS, ay);
    ctx.lineTo(headX, ay + 12 * CS);
    ctx.closePath();
    ctx.fillStyle = '#ffd166';
    ctx.fill();
    ctx.strokeStyle = '#8a6a20';
    ctx.lineWidth = 1 * CS;
    ctx.stroke();

    ctx.font = `bold ${Math.round(12 * CS)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('你', headX, ay - 9 * CS);
  }

  ctx.restore();
}

// ============ 16. 节拍轨道 ============
function drawTrack(active) {
  const y = TRACK_Y, x0 = TRACK_X0, x1 = TRACK_X1;
  const lead = CFG.LEAD_BEATS * (60 / (state.bpm || CFG.DEFAULT_BPM));
  const padX = 70, padY = Math.max(20, H * 0.06);

  ctx.fillStyle = 'rgba(4,8,4,.72)';
  roundRect(x0 - padX, y - padY, (x1 - x0) + padX + 30, padY * 2, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(120,160,90,.28)'; ctx.lineWidth = 2;
  roundRect(x0 - padX, y - padY, (x1 - x0) + padX + 30, padY * 2, 14); ctx.stroke();

  ctx.beginPath(); ctx.moveTo(x0 - padX + 10, y); ctx.lineTo(x1 + 20, y);
  ctx.strokeStyle = 'rgba(120,160,90,.14)'; ctx.lineWidth = 3; ctx.stroke();

  const now = nowSec();
  let hitPulse = 0;
  if (active) {
    for (const b of state.beatQueue) {
      const dt = now - b.time;
      if (dt >= -0.02 && dt < 0.16) hitPulse = Math.max(hitPulse, 1 - Math.abs(dt) / 0.16);
    }
  }

  const ringR = Math.max(20, H * 0.06);
  ctx.beginPath(); ctx.arc(x0, y, ringR + hitPulse * 10, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,210,90,${.22 + hitPulse * .55})`; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.arc(x0, y, ringR * .65, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,230,120,${.45 + hitPulse * .45})`; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(x0, y, 4 + hitPulse * 4, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255,240,160,${.6 + hitPulse * .4})`; ctx.fill();

  const arrowY = y - ringR - 14;
  ctx.beginPath(); ctx.moveTo(x0 - 9, arrowY - 7); ctx.lineTo(x0 + 9, arrowY - 7);
  ctx.lineTo(x0, arrowY + 2); ctx.closePath();
  ctx.fillStyle = `rgba(255,220,100,${.4 + hitPulse * .5})`; ctx.fill();

  if (active) {
    ctx.save();
    roundRect(x0 - padX, y - padY, (x1 - x0) + padX + 30, padY * 2, 14); ctx.clip();
    for (const b of state.beatQueue) {
      const dt = b.time - now;
      if (dt > lead + .3 || dt < -.5) continue;
      const px = x0 + (dt / lead) * (x1 - x0);
      if (px < x0 - 100 || px > x1 + 80) continue;

      let color, radius;
      if (b.judged === 'perfect') { color = '#ffe066'; radius = 14; }
      else if (b.judged === 'good') { color = '#9acd32'; radius = 12; }
      else if (b.judged === 'miss') { color = '#ff5555'; radius = 10; }
      else if (b.isReady) { color = '#4a6a3a'; radius = 8; }
      else if (b.strong) { color = '#ffd166'; radius = 13; }
      else { color = '#c8e08a'; radius = 10; }

      let alpha = 1;
      if (b.judged && dt < -0.08) alpha = Math.max(0, 1 + (dt + .08) / .4);

      ctx.globalAlpha = alpha * .35;
      ctx.beginPath(); ctx.arc(px, y, radius + 7, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.beginPath(); ctx.arc(px, y, radius, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
      ctx.globalAlpha = alpha * .6;
      ctx.beginPath(); ctx.arc(px - radius * .25, y - radius * .3, radius * .35, 0, Math.PI * 2);
      ctx.fillStyle = '#fff'; ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  ctx.font = `bold ${Math.max(11, Math.round(H * 0.026))}px sans-serif`;
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(140,180,100,.55)';
  ctx.fillText(`BPM ${state.bpm || state.sliderBpm}`, x0 - padX + 14, y + 3);
}

// ============ 17. 飘字 / 横幅 / 预备 ============
function drawJudgeFlash() {
  const f = state.judgeFlash;
  if (!f) return;
  const p = f.t / .7;
  const alpha = p < .55 ? 1 : 1 - (p - .55) / .45;
  const rise = (26 + p * 42) * (H / 420);
  const scale = p < .12 ? .7 + (p / .12) * .4 : 1.1 - Math.min(.1, (p - .12) * .5);
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.translate(W / 2, H * .30 - rise); ctx.scale(scale, scale);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.max(20, Math.round(H * 0.06))}px sans-serif`;
  ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,.7)';
  ctx.strokeText(f.text, 0, 0); ctx.fillStyle = f.color; ctx.fillText(f.text, 0, 0);
  ctx.restore();
}

function drawBanner() {
  const b = state.banner;
  if (!b) return;
  const p = b.t / b.dur;
  let scale = 1;
  if (p < .15) scale = .6 + (p / .15) * .55;
  else if (p < .3) scale = 1.15 - ((p - .15) / .15) * .15;
  const alpha = p > .7 ? 1 - (p - .7) / .3 : 1;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.translate(W / 2, H * .20); ctx.scale(scale, scale);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `bold ${Math.max(22, Math.round(H * 0.065))}px sans-serif`;
  ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,.6)';
  ctx.strokeText(b.text, 0, 0); ctx.fillStyle = b.color; ctx.fillText(b.text, 0, 0);
  ctx.restore();
}

function drawReadyHint() {
  if (state.phase !== 'playing') return;
  const rel = nowSec() - state.startTime;
  if (rel < 0) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.max(26, Math.round(H * 0.06))}px sans-serif`;
    ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,.6)';
    ctx.strokeText('准 备', W / 2, H * .30); ctx.fillStyle = '#c8e08a';
    ctx.fillText('准 备', W / 2, H * .30);
  }
}

// ============ 18. 界面 ============
function drawOverlay() {
  ctx.fillStyle = 'rgba(8,14,8,.85)'; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

  ctx.fillStyle = '#b8d46a';
  ctx.font = `bold ${Math.max(22, Math.round(H * 0.06))}px sans-serif`;
  ctx.fillText('军训节奏 · 齐步走', W / 2, H * .12);

  ctx.fillStyle = '#7a9a5a';
  ctx.font = `${Math.max(11, Math.round(H * 0.028))}px sans-serif`;
  ctx.fillText('跟着口号 一、二、三、四，圆点进圈时点击屏幕', W / 2, H * .22);
  ctx.fillText('抢拍会撞到前面的人，漏拍会被后面的人踢得滚一圈', W / 2, H * .28);

  if (state.phase === 'finished' && state.result) drawResult();

  drawBpmRow();
  drawStartButton();
}

function drawResult() {
  const r = state.result;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#a8c088';
  ctx.font = `${Math.max(12, Math.round(H * 0.03))}px sans-serif`;
  ctx.fillText(`PERFECT ${r.perfect}　GOOD ${r.good}　MISS ${r.miss}`, W / 2, H * .58);
  ctx.fillText(`最高连击 ${r.maxCombo}　BPM ${r.startBpm} → ${r.finalBpm}`, W / 2, H * .64);
  ctx.fillStyle = r.color;
  ctx.font = `bold ${Math.max(18, Math.round(H * 0.05))}px sans-serif`;
  ctx.fillText(r.rating, W / 2, H * .72);
}

function drawBpmRow() {
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#7a9a5a';
  ctx.font = `${Math.max(11, Math.round(H * 0.026))}px sans-serif`;
  ctx.fillText('起始节奏', W / 2, H * .35);

  drawCircleButton(UI.btnMinus, '−');
  drawCircleButton(UI.btnPlus, '＋');

  const sl = UI.slider;
  ctx.fillStyle = '#2a3a22';
  roundRect(sl.x, sl.cy - sl.h / 2, sl.w, sl.h, sl.h / 2); ctx.fill();

  const pct = (state.sliderBpm - CFG.MIN_BPM) / (CFG.MAX_BPM_SLIDER - CFG.MIN_BPM);
  ctx.fillStyle = '#5a8a3a';
  roundRect(sl.x, sl.cy - sl.h / 2, sl.w * pct, sl.h, sl.h / 2); ctx.fill();

  const hx = sl.x + sl.w * pct, hr = Math.max(9, Math.round(H * 0.024));
  ctx.beginPath(); ctx.arc(hx, sl.cy, hr, 0, Math.PI * 2);
  ctx.fillStyle = '#9acd32'; ctx.fill();
  ctx.strokeStyle = '#1a2a1a'; ctx.lineWidth = 3; ctx.stroke();

  ctx.fillStyle = '#e8ffb0';
  ctx.font = `bold ${Math.max(14, Math.round(H * 0.038))}px sans-serif`;
  ctx.fillText(`${state.sliderBpm} BPM`, W / 2, H * .50);
}

function drawCircleButton(btn, text) {
  ctx.beginPath(); ctx.arc(btn.cx, btn.cy, btn.r, 0, Math.PI * 2);
  ctx.fillStyle = '#2a3a22'; ctx.fill();
  ctx.strokeStyle = '#4a6a3a'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#c8e08a';
  ctx.font = `bold ${Math.round(btn.r * 1.1)}px sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, btn.cx, btn.cy + 1);
}

function drawStartButton() {
  const b = UI.btnStart;
  ctx.fillStyle = '#6b8e23';
  roundRect(b.x, b.y, b.w, b.h, Math.min(20, b.h * .4)); ctx.fill();
  ctx.fillStyle = '#0a100a';
  ctx.font = `bold ${Math.round(b.h * .42)}px sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.phase === 'finished' ? '再 来 一 次' : '开 始', W / 2, b.y + b.h / 2);
}

// ============ 19. 渲染 ============
function render() {
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.clearRect(0, 0, W, H);
  drawBackground();
  drawChars();
  if (state.phase === 'playing') {
    drawTrack(true);
    drawJudgeFlash();
    drawBanner();
    drawReadyHint();
  } else {
    drawTrack(false);
    drawOverlay();
  }
}

// ============ 20. 触摸 ============
let draggingSlider = false;

function hitCircle(p, c) {
  const dx = p.x - c.cx, dy = p.y - c.cy, rr = c.r + 16;
  return dx * dx + dy * dy <= rr * rr;
}
function hitRect(p, r) {
  return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
}
function hitSlider(p) {
  const sl = UI.slider, padX = 30, padY = Math.max(28, H * 0.075);
  return p.x >= sl.x - padX && p.x <= sl.x + sl.w + padX && Math.abs(p.y - sl.cy) <= padY;
}
function setBpmFromX(x) {
  const sl = UI.slider;
  const pct = Math.max(0, Math.min(1, (x - sl.x) / sl.w));
  const raw = CFG.MIN_BPM + pct * (CFG.MAX_BPM_SLIDER - CFG.MIN_BPM);
  state.sliderBpm = Math.max(CFG.MIN_BPM, Math.min(CFG.MAX_BPM_SLIDER,
    Math.round(raw / CFG.BPM_STEP_UI) * CFG.BPM_STEP_UI));
}

wx.onTouchStart(e => {
  if (!e.touches || !e.touches.length) return;
  const t = e.touches[0];
  const p = toLogical(t.clientX, t.clientY);

  if (state.phase === 'playing') { onInput(); return; }

  if (hitCircle(p, UI.btnMinus)) {
    state.sliderBpm = Math.max(CFG.MIN_BPM, state.sliderBpm - CFG.BPM_STEP_UI); return;
  }
  if (hitCircle(p, UI.btnPlus)) {
    state.sliderBpm = Math.min(CFG.MAX_BPM_SLIDER, state.sliderBpm + CFG.BPM_STEP_UI); return;
  }
  if (hitSlider(p)) { draggingSlider = true; setBpmFromX(p.x); return; }
  if (hitRect(p, UI.btnStart)) { startGame(); return; }
});

wx.onTouchMove(e => {
  if (!draggingSlider || !e.touches || !e.touches.length) return;
  setBpmFromX(toLogical(e.touches[0].clientX, e.touches[0].clientY).x);
});
wx.onTouchEnd(() => { draggingSlider = false; });
wx.onTouchCancel(() => { draggingSlider = false; });

// ============ 21. 启动 ============
let audioInited = false;
function ensureAudioInit() {
  if (audioInited) return;
  audioInited = true;
  initAudio();
}

const _startGame = startGame;
startGame = function () {
  ensureAudioInit();
  _startGame();
};

state.chars = createChars();

let lastMs = 0;
function loop() {
  requestAnimationFrame(loop);
  const ms = Date.now();
  if (!lastMs) lastMs = ms;
  let dt = (ms - lastMs) / 1000;
  lastMs = ms;
  if (dt > 0.06) dt = 0.06;
  if (dt < 0) dt = 0;
  if (state.phase === 'playing') {
    update(dt);
    state.groundOffset += 130 * dt;
  }
  render();
}
requestAnimationFrame(loop);