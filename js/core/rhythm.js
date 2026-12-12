// ============================================================
//  节奏核心：可复用框架
//  makeRhythm(opts) 返回一个关卡对象，统一处理：
//    节拍队列 / 时间线 / 判定窗口 / 连击加速 / 计分 / 结算存档 / 轨道与结算 UI
//  每个科目只需在 opts 里提供少量"科目专属"钩子，其余玩法由框架承载。
//
//  轨道布局（横屏）：判定圈在左 (trackX0)，音符从右 (trackX1) 向左飞行，
//  音符到达判定圈的瞬间 = 节拍时间。lane 用于同一拍的多列（左右转）。
//
//  opts 字段：
//    id, index            科目 id / 序号（用于存档）
//    title, subtitle      标题 / 说明行（最多两行）
//    bpm, maxBpm          起始 / 上限 BPM
//    sliderMin/Max/step   BPM 选择器范围（可选）
//    total, readySec      有效拍数 / 预备秒数
//    perfectWin, goodWin, missReach
//    comboPerSpeed, bpmStep
//    trackLanes           1=单列  2=左右两列
//    bgDraw               背景绘制（可选）
//    playMode             'tap' 单点  'hold' 长按
//    onBeat(b,now)        每拍触发（音效/剧情/喊话）
//    onHit(p,now)         玩家命中（p.kind=perfect/good/miss, p.lane, p.beat）
//    onMissBeat(b,now)    漏拍
//    onLaneHit(p,now)     命中且带方向
// ============================================================

const RHY = {
  UI: {
    trackY: 0,        // 运行时填充
    ringR: 0,
  },
};

function makeRhythm(opts) {
  const O = Object.assign({
    title: '', subtitle: [],
    bpm: 80, maxBpm: 120,
    sliderMin: 60, sliderMax: 120, sliderStep: 5,
    total: 40, readySec: 4,
    perfectWin: 0.06, goodWin: 0.13, missReach: 0.38,
    comboPerSpeed: 8, bpmStep: 6,
    trackLanes: 1, leadBeats: 2.6,
    bgDraw: null,
    playMode: 'tap',
    onBeat: null, onHit: null, onMissBeat: null,
  }, opts);

  // 轨道几何
  const T = {
    y: Math.round(H * 0.90),
    x0: Math.round(W * 0.18),
    x1: Math.round(W * 0.97),
    padX: 70, padY: Math.max(22, H * 0.062),
    ringR: Math.max(22, H * 0.062),
  };

  const S = {
    phase: 'idle',
    bpm: O.bpm, startBpm: O.bpm, sliderBpm: O.bpm,
    startTime: 0, nextBeatTime: 0, nextBeatIndex: 0, readyBeats: 4,
    queue: [],
    stats: { perfect: 0, good: 0, miss: 0 }, combo: 0, maxCombo: 0,
    banner: null, judgeFlash: null, result: null, gain: 0,
    // 长按状态
    hold: { active: false, beat: null, holding: false, holdStart: 0 },
    // 队列：正中间是各关主角，其余由核心统一绘制
    squad: null,
    squadFx: { mood: 'smile', timer: 0 },
    // 科目自定义运行时
    runtime: {},
    // 交互：BPM 滑块
    dragging: false,
  };

  function now() { return nowSec(); }

  function laneX(lane) {
    if (O.trackLanes <= 1) return T.x0;
    return lane === 0 ? T.x0 : T.x0 + Math.round(W * 0.20);
  }

  function start() {
    const beatSec = 60 / S.sliderBpm;
    S.bpm = S.sliderBpm;
    S.startBpm = S.sliderBpm;
    S.phase = 'playing';
    S.startTime = now() + 1.0;
    S.readyBeats = Math.max(4, Math.round(O.readySec / beatSec / 4) * 4);
    S.nextBeatTime = S.startTime;
    S.nextBeatIndex = 0;
    S.queue = [];
    S.stats = { perfect: 0, good: 0, miss: 0 };
    S.combo = 0; S.maxCombo = 0;
    S.banner = null; S.judgeFlash = null; S.result = null; S.gain = 0;
    S.finishTimer = -1;
    S.hold = { active: false, beat: null, holding: false, holdStart: 0 };
    S.squad = createSquad();
    S.squadFx = { mood: 'smile', timer: 0 };
    S.dragging = false;
    if (O.onStart) O.onStart(S);
  }

  // ---- 拍点生成 ----
  function fillQueue(t) {
    const lastIdx = S.readyBeats + O.total - 1;
    const horizon = t + 0.6;
    while (S.nextBeatTime < horizon) {
      if (S.nextBeatIndex > lastIdx) break;
      const idx = S.nextBeatIndex;
      const b = {
        time: S.nextBeatTime, index: idx,
        isReady: idx < S.readyBeats,
        strong: idx % 4 === 0,
        lane: idx % O.trackLanes,         // 0 / 1
        holdLen: 1,                          // 长按拍长度（拍数）
        judged: false, sounded: false, npcDone: false,
        meta: null,
      };
      if (O.onQueue && b.meta === null) O.onQueue(b, idx, S);
      // skip：长按尾巴 / 休止拍，直接标记不参与判定
      if (b.meta && b.meta.skip) b.judged = 'skip';
      S.queue.push(b);
      S.nextBeatTime += 60 / S.bpm;
      S.nextBeatIndex++;
    }
  }

  function soundBeats(t) {
    if (!O.onBeat) return;
    for (const b of S.queue) {
      if (b.sounded || t < b.time) continue;
      b.sounded = true;
      O.onBeat(b, t, S);
    }
  }

  // 默认所有非预备拍都参与判定；关卡可用 O.isTappable 限制（如报数/立定）
  function isBeatLive(b, t, st) {
    return O.isTappable ? O.isTappable(b, t, st) : true;
  }
  function missBeat(b, t) {
    b.judged = 'miss';
    S.stats.miss++; S.combo = 0;
    if (O.onMissBeat) O.onMissBeat(b, t, S);
    S.judgeFlash = { text: 'MISS', color: '#ff5555', t: 0 };
  }

  function checkMissed(t) {
    for (const b of S.queue) {
      if (b.isReady || b.judged) continue;
      if (O.playMode === 'hold') {
        const len = (b.meta && b.meta.len) || 1;
        const dur = len * (60 / S.bpm);
        if (t > b.time + dur + O.goodWin) missBeat(b, t);
      } else if (isBeatLive(b, t, S)) {
        if (t > b.time + O.goodWin) missBeat(b, t);
      }
    }
  }

  // ---- 队列（正中间为主角，另 4 人由核心统一绘制）----
  const SQUAD_XS = [0.28, 0.35, 0.49, 0.56]; // 主角在 0.42
  function createSquad() {
    return SQUAD_XS.map((fx, i) => ({
      x: Math.round(W * fx),
      stepT: Math.random() * 0.2,
      staggerT: 0,
      face: i % 2 === 0 ? '🙂' : '😐',
    }));
  }

  function beatPulse(t) {
    // 找到最接近节拍点的人，返回 0~1 迈步强度
    let best = 0;
    for (const b of S.queue) {
      if (b.isReady || b.judged === 'skip') continue;
      const dt = Math.abs(b.time - t);
      if (dt < 0.18) best = Math.max(best, 1 - dt / 0.18);
    }
    return best;
  }

  function updateSquad(dt, t) {
    // 玩家失误：集体皱眉，随机一人踉跄
    if (S.stats.miss !== S._lastMiss) {
      if (S.stats.miss > (S._lastMiss || 0)) {
        S.squadFx.mood = 'sweat'; S.squadFx.timer = 0.8;
        const m = S.squad[(Math.random() * S.squad.length) | 0];
        if (m) m.staggerT = 0.5;
      }
      S._lastMiss = S.stats.miss;
    }
    for (const m of S.squad) {
      m.stepT += dt;
      if (m.staggerT > 0) m.staggerT = Math.max(0, m.staggerT - dt);
    }
    if (S.squadFx.timer > 0) {
      S.squadFx.timer -= dt;
      if (S.squadFx.timer <= 0) S.squadFx.mood = 'smile';
    }
  }

  function setSquadMood(mood, dur) { S.squadFx.mood = mood; S.squadFx.timer = dur; }

  function drawSquad() {
    const t = now();
    const pulse = beatPulse(t);
    const face = S.squadFx.mood === 'angry' ? '😠' : (S.squadFx.mood === 'sweat' ? '😅' : '🙂');
    for (const m of S.squad) {
      const x = m.x, gy = Math.round(H * 0.82);
      const stepP = m.staggerT > 0 ? 0 : pulse;
      const stag = m.staggerT > 0 ? Math.sin((1 - m.staggerT / 0.5) * Math.PI) : 0;
      const hipY = gy - 52, shY = gy - 94, headCY = gy - 120, headR = 15;
      Soldier.shadow(x, gy, 20);
      if (stag > 0) { ctx.save(); ctx.translate(x, gy - 46); ctx.rotate(0.45 * stag); ctx.translate(-x, -(gy - 46)); }
      Soldier.leg(x, hipY, -0.55 * stepP + 0.05, 52, SOLDIER_THEME.npc);
      Soldier.leg(x, hipY, 0.55 * stepP - 0.05, 52, SOLDIER_THEME.npc);
      Soldier.torso(x, hipY, shY, SOLDIER_THEME.npc);
      Soldier.arm(x - 10, shY, 0.5 * stepP + 0.1, 38, SOLDIER_THEME.npc.dark);
      Soldier.arm(x + 10, shY, -0.5 * stepP - 0.1, 38, SOLDIER_THEME.npc.body);
      Soldier.head(x, headCY, headR, SOLDIER_THEME.npc, stag > 0.2 ? '😵' : face);
      if (stag > 0) ctx.restore();
    }
  }

  function scoreNow() {
    return S.stats.perfect * 30 + S.stats.good * 12 + S.maxCombo;
  }

  function finish() {
    S.phase = 'finished';
    const p = S.stats.perfect, g = S.stats.good, m = S.stats.miss;
    const total = judgeTotal();
    const score = scoreNow();
    let rating, color, pass;
    if (p >= total * 0.8 && m === 0) { rating = '队列标兵'; color = '#ffe066'; pass = true; }
    else if ((p + g) >= total * 0.7) { rating = '合格通过'; color = '#9acd32'; pass = true; }
    else { rating = '留下加练'; color = '#ff5555'; pass = false; }
    const res = { score, perfect: p, good: g, miss: m, maxCombo: S.maxCombo, startBpm: S.startBpm, finalBpm: S.bpm, rating, color, pass };
    S.result = res;
    const lv = getLevel(O.id);
    if (lv) S.gain = Save.recordResult(lv.id, lv.index, res);
    if (O.onFinish) O.onFinish(S, res);
  }

  function checkFinish(t) {
    const lastFormal = S.readyBeats + O.total - 1;
    if (S.finishTimer >= 0) {
      if (t >= S.finishTimer) finish();
      return;
    }
    if (S.nextBeatIndex <= lastFormal) return;
    if (S.queue.some(b => !b.isReady && !b.judged)) return;
    S.finishTimer = t + 1.0;
  }

  function update(dt) {
    if (S.phase !== 'playing') return;
    const t = now();
    fillQueue(t);
    soundBeats(t);
    checkMissed(t);
    while (S.queue.length && S.queue[0].time < t - 1.4) S.queue.shift();
    updateSquad(dt, t);
    if (O.onUpdate) O.onUpdate(dt, t, S);
    if (S.judgeFlash) { S.judgeFlash.t += dt; if (S.judgeFlash.t > 0.7) S.judgeFlash = null; }
    if (S.banner) { S.banner.t += dt; if (S.banner.t > S.banner.dur) S.banner = null; }
    checkFinish(t);
  }

  // ---- 输入 ----
  // 2 列：点屏幕上/下两半（对应上=左、下=右两行）
  function hitLane(p) {
    if (O.trackLanes <= 1) return 0;
    return p.y < T.y ? 0 : 1;
  }
  // 2 列时两行音符的 y 坐标
  function laneY(lane) {
    if (O.trackLanes <= 1) return T.y;
    return lane === 0 ? T.y - 30 : T.y + 30;
  }

  function onInput(p) {
    if (S.phase === 'idle' || S.phase === 'finished') {
      onUI(p, S.phase);
      return;
    }
    // 游戏中
    if (O.playMode === 'hold') { onHoldStart(p); return; }
    if (O.onInput) O.onInput(p, hitLane(p), now(), S);
  }

  function onHoldEnd() {
    if (S.phase === 'playing' && O.playMode === 'hold' && S.hold.holding) {
      if (O.onHoldEnd) O.onHoldEnd(S);
    }
    S.hold.holding = false;
  }

  function onHoldStart(p) {
    const t = now();
    let best = null, bestD = Infinity;
    for (const b of S.queue) {
      if (b.isReady || b.judged) continue;
      const d = Math.abs(b.time - t);
      if (d < bestD) { bestD = d; best = b; }
    }
    if (!best || bestD > O.missReach) return;
    S.hold.active = true; S.hold.beat = best; S.hold.holding = true; S.hold.holdStart = t;
    if (O.onHoldStart) O.onHoldStart(best, p, t, S);
  }

  // ---- UI 交互（非 playing 阶段）----
  const btnBack = { x: W * 0.03, y: H * 0.035, w: Math.max(64, W * 0.09), h: Math.max(30, H * 0.07) };
  const btnStart = { x: W * 0.5 - W * 0.15, y: H * 0.80, w: W * 0.30, h: Math.max(36, H * 0.085) };
  const btnMinus = { cx: W * 0.23, cy: H * 0.42, r: Math.max(18, H * 0.048) };
  const btnPlus = { cx: W * 0.77, cy: H * 0.42, r: Math.max(18, H * 0.048) };
  const slider = { x: W * 0.30, w: W * 0.40, cy: H * 0.42, h: Math.max(6, H * 0.016) };

  function hitC(p, c) { const dx = p.x - c.cx, dy = p.y - c.cy, rr = c.r + 16; return dx * dx + dy * dy <= rr * rr; }
  function hitR(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
  function hitSl(p) { const padX = 30, padY = Math.max(28, H * 0.075); return p.x >= slider.x - padX && p.x <= slider.x + slider.w + padX && Math.abs(p.y - slider.cy) <= padY; }

  function setBpmFromX(x) {
    const pct = Math.max(0, Math.min(1, (x - slider.x) / slider.w));
    const raw = O.sliderMin + pct * (O.sliderMax - O.sliderMin);
    S.sliderBpm = Math.max(O.sliderMin, Math.min(O.sliderMax, Math.round(raw / O.sliderStep) * O.sliderStep));
  }

  function onUI(p, phase) {
    if (hitR(p, btnBack)) { Scene.set('menu'); return; }
    if (hitC(p, btnMinus)) { S.sliderBpm = Math.max(O.sliderMin, S.sliderBpm - O.sliderStep); return; }
    if (hitC(p, btnPlus)) { S.sliderBpm = Math.min(O.sliderMax, S.sliderBpm + O.sliderStep); return; }
    if (hitSl(p)) { S.dragging = true; setBpmFromX(p.x); return; }
    if (hitR(p, btnStart)) { start(); return; }
  }

  // ---- 渲染 ----
  function draw() {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);

    if (O.bgDraw) O.bgDraw(ctx, S);
    else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#101c12'); g.addColorStop(1, '#0a120c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }

    // 队列（主角画在中心，先画队友让其位于主角之下）
    if (S.squad && S.phase === 'playing') drawSquad();

    // 科目专属绘制（在轨道之上）
    if (O.onDraw) O.onDraw(ctx, S, now());

    if (S.phase === 'playing') {
      drawTrack(true);
      drawJudgeFlash();
      drawBanner();
      drawReady();
    } else {
      drawTrack(false);
      drawOverlay();
    }
    if (O.postDraw) O.postDraw(ctx, S, now());
    drawBack();
  }

  // 有效判定总数（用于评级；长按关卡可用它替代 O.total）
  function judgeTotal() {
    return S.judgedCount != null ? S.judgedCount : O.total;
  }

  function drawBack() {
    const b = btnBack;
    ctx.fillStyle = 'rgba(8,14,8,.5)';
    roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5;
    roundRect(b.x, b.y, b.w, b.h, 10); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.font = `bold ${Math.round(b.h * .5)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('‹ 训练场', b.x + b.w / 2, b.y + b.h / 2 + 1);
  }

  function drawOverlay() {
    ctx.fillStyle = 'rgba(8,14,8,.85)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';

    ctx.fillStyle = '#b8d46a';
    ctx.font = `bold ${Math.max(22, Math.round(H * 0.06))}px sans-serif`;
    ctx.fillText(O.title, W / 2, H * 0.12);

    ctx.fillStyle = '#7a9a5a';
    ctx.font = `${Math.max(11, Math.round(H * 0.028))}px sans-serif`;
    (O.subtitle || []).forEach((line, i) => {
      ctx.fillText(line, W / 2, H * (0.20 + i * 0.06));
    });

    if (S.phase === 'finished' && S.result) drawResult();
    drawBpmRow();
    drawStartBtn();
  }

  function drawResult() {
    const r = S.result;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#a8c088';
    ctx.font = `${Math.max(12, Math.round(H * 0.03))}px sans-serif`;
    ctx.fillText(`PERFECT ${r.perfect}　GOOD ${r.good}　MISS ${r.miss}`, W / 2, H * 0.55);
    ctx.fillText(`最高连击 ${r.maxCombo}　BPM ${r.startBpm} → ${r.finalBpm}`, W / 2, H * 0.61);
    ctx.fillStyle = '#e8ffb0';
    ctx.font = `bold ${Math.max(15, Math.round(H * 0.042))}px sans-serif`;
    ctx.fillText(`得分 ${r.score}`, W / 2, H * 0.68);
    ctx.fillStyle = r.color;
    ctx.font = `bold ${Math.max(18, Math.round(H * 0.05))}px sans-serif`;
    ctx.fillText(r.rating + (r.pass ? `　·　获得军功 +${S.gain}` : ''), W / 2, H * 0.745);
  }

  function drawBpmRow() {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#7a9a5a';
    ctx.font = `${Math.max(11, Math.round(H * 0.026))}px sans-serif`;
    ctx.fillText('起始节奏', W / 2, H * 0.35);

    drawCircleBtn(btnMinus, '−');
    drawCircleBtn(btnPlus, '＋');

    ctx.fillStyle = '#2a3a22';
    roundRect(slider.x, slider.cy - slider.h / 2, slider.w, slider.h, slider.h / 2); ctx.fill();
    const pct = (S.sliderBpm - O.sliderMin) / (O.sliderMax - O.sliderMin);
    ctx.fillStyle = '#5a8a3a';
    roundRect(slider.x, slider.cy - slider.h / 2, slider.w * pct, slider.h, slider.h / 2); ctx.fill();

    const hx = slider.x + slider.w * pct, hr = Math.max(9, Math.round(H * 0.024));
    ctx.beginPath(); ctx.arc(hx, slider.cy, hr, 0, Math.PI * 2);
    ctx.fillStyle = '#9acd32'; ctx.fill();
    ctx.strokeStyle = '#1a2a1a'; ctx.lineWidth = 3; ctx.stroke();

    ctx.fillStyle = '#e8ffb0';
    ctx.font = `bold ${Math.max(14, Math.round(H * 0.038))}px sans-serif`;
    ctx.fillText(`${S.sliderBpm} BPM`, W / 2, H * 0.50);
  }

  function drawCircleBtn(btn, text) {
    ctx.beginPath(); ctx.arc(btn.cx, btn.cy, btn.r, 0, Math.PI * 2);
    ctx.fillStyle = '#2a3a22'; ctx.fill();
    ctx.strokeStyle = '#4a6a3a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#c8e08a';
    ctx.font = `bold ${Math.round(btn.r * 1.1)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(text, btn.cx, btn.cy + 1);
  }

  function drawStartBtn() {
    const b = btnStart;
    ctx.fillStyle = '#6b8e23';
    roundRect(b.x, b.y, b.w, b.h, Math.min(20, b.h * .4)); ctx.fill();
    ctx.fillStyle = '#0a100a';
    ctx.font = `bold ${Math.round(b.h * .42)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(S.phase === 'finished' ? '再 来 一 次' : '开 始', W / 2, b.y + b.h / 2);
  }

  function drawTrack(active) {
    const y = T.y, x0 = T.x0, x1 = T.x1;
    const lead = O.leadBeats * (60 / (S.bpm || O.bpm));

    ctx.fillStyle = 'rgba(4,8,4,.72)';
    roundRect(x0 - T.padX, y - T.padY, (x1 - x0) + T.padX + 30, T.padY * 2, 14); ctx.fill();
    ctx.strokeStyle = 'rgba(120,160,90,.28)'; ctx.lineWidth = 2;
    roundRect(x0 - T.padX, y - T.padY, (x1 - x0) + T.padX + 30, T.padY * 2, 14); ctx.stroke();

    ctx.beginPath(); ctx.moveTo(x0 - T.padX + 10, y); ctx.lineTo(x1 + 20, y);
    ctx.strokeStyle = 'rgba(120,160,90,.14)'; ctx.lineWidth = 3; ctx.stroke();

    const t = now();
    let hitPulse = 0;
    if (active) {
      for (const b of S.queue) {
        const dt = t - b.time;
        if (dt >= -0.02 && dt < 0.16) hitPulse = Math.max(hitPulse, 1 - Math.abs(dt) / 0.16);
      }
    }

    // 判定圈（可多列）
    const lanes = O.trackLanes <= 1 ? [0] : [0, 1];
    for (const ln of lanes) {
      const lx = laneX(ln), ly = laneY(ln);
      ctx.beginPath(); ctx.arc(lx, ly, T.ringR + hitPulse * 10, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,210,90,${.22 + hitPulse * .55})`; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(lx, ly, T.ringR * .65, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,230,120,${.45 + hitPulse * .45})`; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(lx, ly, 4 + hitPulse * 4, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,240,160,${.6 + hitPulse * .4})`; ctx.fill();
      // 列标签
      if (O.trackLanes > 1) {
        ctx.font = `bold ${Math.max(13, Math.round(H * 0.032))}px sans-serif`;
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillStyle = 'rgba(200,224,138,.7)';
        ctx.fillText(ln === 0 ? '左' : '右', lx + T.ringR + 8, ly);
      }
    }

    // 音符（长按关卡用 noNotes 关闭，由关卡自绘音符条）
    if (active && !O.noNotes) {
      ctx.save();
      roundRect(x0 - T.padX, y - T.padY, (x1 - x0) + T.padX + 30, T.padY * 2, 14); ctx.clip();
      for (const b of S.queue) {
        const dt = b.time - t;
        if (dt > lead + 0.3 || dt < -0.5) continue;
        const px = x0 + (dt / lead) * (x1 - x0);
        if (px < x0 - 100 || px > x1 + 80) continue;
        const ny = laneY(b.lane);

        let color, radius;
        if (b.judged === 'perfect') { color = '#ffe066'; radius = 14; }
        else if (b.judged === 'good') { color = '#9acd32'; radius = 12; }
        else if (b.judged === 'miss') { color = '#ff5555'; radius = 10; }
        else if (b.isReady) { color = '#4a6a3a'; radius = 8; }
        else if (b.strong) { color = '#ffd166'; radius = 13; }
        else { color = '#c8e08a'; radius = 10; }

        let alpha = 1;
        if (b.judged && dt < -0.08) alpha = Math.max(0, 1 + (dt + 0.08) / 0.4);

        ctx.globalAlpha = alpha * 0.35;
        ctx.beginPath(); ctx.arc(px, ny, radius + 7, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.arc(px, ny, radius, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
        ctx.globalAlpha = alpha * 0.6;
        ctx.beginPath(); ctx.arc(px - radius * 0.25, ny - radius * 0.3, radius * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }

    ctx.font = `bold ${Math.max(11, Math.round(H * 0.026))}px sans-serif`;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(140,180,100,.55)';
    ctx.fillText(`BPM ${S.bpm || S.sliderBpm}`, x0 - T.padX + 14, y + 3);
  }

  function drawJudgeFlash() {
    const f = S.judgeFlash;
    if (!f) return;
    const p = f.t / 0.7;
    const alpha = p < 0.55 ? 1 : 1 - (p - 0.55) / 0.45;
    const rise = (26 + p * 42) * (H / 420);
    const scale = p < 0.12 ? 0.7 + (p / 0.12) * 0.4 : 1.1 - Math.min(0.1, (p - 0.12) * 0.5);
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.translate(W / 2, H * 0.30 - rise); ctx.scale(scale, scale);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.max(20, Math.round(H * 0.06))}px sans-serif`;
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,.7)';
    ctx.strokeText(f.text, 0, 0); ctx.fillStyle = f.color; ctx.fillText(f.text, 0, 0);
    ctx.restore();
  }

  function drawBanner() {
    const b = S.banner;
    if (!b) return;
    const p = b.t / b.dur;
    let scale = 1;
    if (p < 0.15) scale = 0.6 + (p / 0.15) * 0.55;
    else if (p < 0.3) scale = 1.15 - ((p - 0.15) / 0.15) * 0.15;
    const alpha = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.translate(W / 2, H * 0.20); ctx.scale(scale, scale);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.max(22, Math.round(H * 0.065))}px sans-serif`;
    ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,.6)';
    ctx.strokeText(b.text, 0, 0); ctx.fillStyle = b.color; ctx.fillText(b.text, 0, 0);
    ctx.restore();
  }

  function drawReady() {
    if (S.phase !== 'playing') return;
    const rel = now() - S.startTime;
    if (rel < 0) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `bold ${Math.max(26, Math.round(H * 0.06))}px sans-serif`;
      ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,.6)';
      ctx.strokeText('准 备', W / 2, H * 0.30); ctx.fillStyle = '#c8e08a';
      ctx.fillText('准 备', W / 2, H * 0.30);
    }
  }

  return {
    S, T, O,
    start, update, onInput, onHoldEnd,
    laneX, scoreNow,
    showJudge: (text, color) => { S.judgeFlash = { text, color, t: 0 }; },
    showBanner: (text, color, dur) => { S.banner = { text, color, t: 0, dur: dur || 1.0 }; },
    comboUp: () => {
      S.combo++; S.maxCombo = Math.max(S.maxCombo, S.combo);
      if (S.bpm < O.maxBpm && S.combo > 0 && S.combo % O.comboPerSpeed === 0) {
        S.bpm = Math.min(O.maxBpm, S.bpm + O.bpmStep);
        S.banner = { text: '节拍加速！', color: '#ffe066', t: 0, dur: 1.0 };
        playSfx('speedup');
      }
    },
    resetCombo: () => { S.combo = 0; },
    draw,
  };
}

globalThis.makeRhythm = makeRhythm;
