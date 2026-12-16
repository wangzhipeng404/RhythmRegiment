// ============================================================
//  节奏天国式 · cue 内核 makeRH(opts)
//  与旧"音符轨道"内核不同：没有滚动音符条，判定完全靠
//  "画面 cue + 声音 cue" 的单键/按住/松手时机（节奏天国玩法）。
//
//  pattern: [{ beat, kind, dur?, pre?, tag? }]
//    beat   cue 目标时刻（拍，可为小数=反拍/变速）
//    kind  'tap' 单点 | 'hold' 按住到 dur 拍后松手 | 'dont' 忍住别点
//    dur   hold 的持续拍数
//    pre   cue 提前量（秒）：onCue 在 t-pre 触发（起势/发射音）
//    tag   关卡自定义标记（用于画面区分，如空手道三连贯）
//
//  判定：perfectWin / goodWin（秒），missReach 为可受理输入的最大偏差。
//  dont cue 在窗口内没点=成功；点了=失误。
//  hold cue 按下记一次精度，松手记一次精度，综合定档。
// ============================================================

function makeRH(opts) {
  const O = Object.assign({
    title: '', subtitle: [],
    bpm: 100,
    perfectWin: 0.09, goodWin: 0.18, missReach: 0.30,
    lead: 0.9,
    pattern: [],
    song: [],          // [{ b:拍, n:音阶序号 0~12 }] 原创合成旋律
    drums: null,       // [{ b:小节内拍, s:'kick'|'hat' }] 每 4 拍循环
    readyBeats: 4,
    countLead: 0.6,
    noSave: false,     // REMIX 分段用：分段不单独存档
    draw: null, onCue: null, onHit: null, onMiss: null, onWrong: null, onUpdate: null,
    score: { perfect: 30, good: 12 },
    comboMults: [{ combo: 8, mult: 1.5 }, { combo: 16, mult: 2 }, { combo: 24, mult: 3 }],
    hint: true,
  }, opts);

  const S = {
    phase: 'idle',
    bpm: O.bpm, beatSec: 60 / O.bpm,
    playStart: 0, countStart: 0,
    cues: [],
    songEv: [], drumEv: [],
    stats: { perfect: 0, good: 0, miss: 0 },
    combo: 0, maxCombo: 0, comboMult: 1, _score: 0,
    _prevP: 0, _prevG: 0,
    hold: null,
    banner: null, judgeFlash: null, result: null, gain: 0,
    runtime: {},
    finishTimer: -1,
    elapsedStart: 0,
    O,
  };

  function now() { return nowSec(); }
  function beatSec() { return 60 / S.bpm; }

  function buildCues() {
    const rng = O.beatRange;                 // 片段截取 [from, to)：只保留区间内事件并平移到 0 拍
    const shift = rng ? rng[0] : 0;
    const inRange = b => !rng || (b >= rng[0] - 1e-6 && b < rng[1] - 1e-6);
    const pat = (O.pattern || []).filter(p => inRange(p.beat)).map(p => {
      let d = p.dur || 0;
      if (rng && p.beat + d > rng[1]) d = Math.max(0, rng[1] - p.beat);
      return { beat: p.beat - shift, kind: p.kind, dur: d, tag: p.tag || null, pre: (p.pre != null ? p.pre : O.lead) };
    });
    S.cues = pat.map(p => ({
      beat: p.beat, kind: p.kind, dur: p.dur, tag: p.tag,
      pre: p.pre,
      t: S.playStart + p.beat * beatSec(),
      endT: S.playStart + (p.beat + p.dur) * beatSec(),
      judged: false, fired: false, pressGrade: null, wrong: false,
    }));
    const endBeat = pat.reduce((m, p) => Math.max(m, p.beat + p.dur), 0) + 4;
    S.songEv = (O.song || []).filter(n => inRange(n.b)).map(n => ({ t: S.playStart + (n.b - shift) * beatSec(), n: n.n, fired: false }));
    S.drumEv = [];
    if (O.drums) {
      if (rng) {
        const firstBar = Math.floor(rng[0] / 4), lastBar = Math.ceil(rng[1] / 4);
        for (let bar = firstBar; bar <= lastBar; bar++) {
          for (const d of O.drums) {
            const ab = bar * 4 + d.b;
            if (!inRange(ab)) continue;
            S.drumEv.push({ t: S.playStart + (ab - shift) * beatSec(), s: d.s, fired: false });
          }
        }
      } else {
        for (let bar = 0; bar * 4 < endBeat; bar++) {
          for (const d of O.drums) S.drumEv.push({ t: S.playStart + (bar * 4 + d.b) * beatSec(), s: d.s, fired: false });
        }
      }
    }
  }

  function judgeTotal() {
    return S.cues.filter(c => c.kind !== 'rest').length;
  }

  function start() {
    S.phase = 'playing';
    S.bpm = O.bpm; S.beatSec = beatSec();
    S.stats = { perfect: 0, good: 0, miss: 0 };
    S.combo = 0; S.maxCombo = 0; S.comboMult = 1; S._score = 0;
    S._prevP = 0; S._prevG = 0;
    S.hold = null; S.banner = null; S.judgeFlash = null; S.result = null; S.gain = 0;
    S.finishTimer = -1;
    S.countStart = now() + O.countLead;
    S.playStart = S.countStart + O.readyBeats * beatSec();
    S.elapsedStart = S.playStart;
    buildCues();
    if (O.onStart) O.onStart(S);
  }

  function addScore(grade) {
    if (grade === 'perfect') { S.stats.perfect++; S.combo++; }
    else if (grade === 'good') { S.stats.good++; S.combo++; }
    else { S.stats.miss++; S.combo = 0; }
    S.maxCombo = Math.max(S.maxCombo, S.combo);
    let m = 1;
    for (const st of O.comboMults) if (S.combo >= st.combo) m = st.mult;
    if (m > S.comboMult) { S.comboMult = m; S.banner = { text: '×' + m + ' 分！', color: '#ffe066', t: 0, dur: 0.8 }; }
    else if (m < S.comboMult) S.comboMult = m;
  }

  function showJudge(text, color) { S.judgeFlash = { text, color, t: 0 }; }

  function resolve(cue, grade, t) {
    cue.judged = grade;
    addScore(grade);
    if (grade === 'miss') { showJudge('MISS', '#ff5555'); if (O.onMiss) O.onMiss(cue, t, S); }
    else { showJudge(grade === 'perfect' ? 'PERFECT' : 'GOOD', grade === 'perfect' ? '#ffe066' : '#9acd32'); if (O.onHit) O.onHit(cue, grade, t, S); }
  }

  function update(dt) {
    if (S.phase !== 'playing') { if (O.onUpdate) O.onUpdate(dt, now(), S); return; }
    const t = now();
    // 旋律 / 鼓点（原创合成伴奏）
    for (const e of S.songEv) if (!e.fired && t >= e.t) { e.fired = true; playSfx('n' + e.n); }
    for (const e of S.drumEv) if (!e.fired && t >= e.t) { e.fired = true; playSfx(e.s); }
    // cue 触发（起势/发射）
    for (const c of S.cues) {
      if (!c.fired && t >= c.t - c.pre) { c.fired = true; if (O.onCue) O.onCue(c, t, S); }
    }
    // 自动判定
    for (const c of S.cues) {
      if (c.judged) continue;
      if (c.kind === 'tap') {
        if (t > c.t + O.goodWin) resolve(c, 'miss', t);
      } else if (c.kind === 'dont') {
        if (t > c.t + O.goodWin) { c.judged = 'perfect'; addScore('perfect'); if (O.onHit) O.onHit(c, 'perfect', t, S); }
      } else if (c.kind === 'hold') {
        const held = S.hold && S.hold.cue === c;
        if (!held && t > c.t + O.goodWin) resolve(c, 'miss', t);
        else if (held && t > c.endT + O.goodWin) { S.hold = null; resolve(c, 'miss', t); }
      }
    }
    // 计分累积
    let base = 0;
    while (S._prevP < S.stats.perfect) { S._prevP++; base += O.score.perfect; }
    while (S._prevG < S.stats.good) { S._prevG++; base += O.score.good; }
    if (base > 0) S._score += base * S.comboMult;
    if (O.onUpdate) O.onUpdate(dt, t, S);
    if (S.judgeFlash) { S.judgeFlash.t += dt; if (S.judgeFlash.t > 0.7) S.judgeFlash = null; }
    if (S.banner) { S.banner.t += dt; if (S.banner.t > S.banner.dur) S.banner = null; }
    // 收尾（REMIX 分段缩短留白，让段间几乎不断）
    const lastEnd = S.cues.reduce((m, c) => Math.max(m, c.kind === 'hold' ? c.endT : c.t), 0);
    const tail = O.noSave ? 0.15 : 0.6, hold = O.noSave ? 0.1 : 0.8;
    if (S.finishTimer >= 0) { if (t >= S.finishTimer) finish(); }
    else if (S.cues.every(c => c.judged) && t > lastEnd + tail) S.finishTimer = t + hold;
  }

  function finish() {
    S.phase = 'finished';
    const p = S.stats.perfect, g = S.stats.good, m = S.stats.miss;
    const total = judgeTotal();
    const score = Math.round(S._score);
    let rating, color, pass;
    if (m === 0 && p >= total * 0.8) { rating = '完美演出'; color = '#ffe066'; pass = true; }
    else if ((p + g) >= total * 0.7) { rating = '合格通过'; color = '#9acd32'; pass = true; }
    else { rating = '再练一次'; color = '#ff5555'; pass = false; }
    S.result = { score, perfect: p, good: g, miss: m, maxCombo: S.maxCombo, rating, color, pass };
    const lv = getLevel(O.id);
    if (lv && !O.noSave) S.gain = Save.recordResult(lv.id, lv.index, S.result);
    if (O.onFinish) O.onFinish(S, S.result);
  }

  // ---- 输入 ----
  function nearestCue(t, kinds) {
    let best = null, bd = Infinity;
    for (const c of S.cues) {
      if (c.judged || kinds.indexOf(c.kind) < 0) continue;
      const d = Math.abs(t - c.t);
      if (d < bd) { bd = d; best = c; }
    }
    return { cue: best, d: bd };
  }

  function onInput(p) {
    if (S.phase !== 'playing') { onUI(p); return; }
    const t = now();
    if (S.hold) return;                       // 按住中，忽略重复按下
    const { cue, d } = nearestCue(t, ['tap', 'dont', 'hold']);
    if (!cue || d > O.missReach) return;      // 空点不罚
    if (cue.kind === 'dont') {
      if (d <= O.goodWin) { cue.judged = 'miss'; cue.wrong = true; addScore('miss'); showJudge('别点！', '#ff5555'); if (O.onWrong) O.onWrong(cue, t, S); }
      return;
    }
    if (cue.kind === 'tap') {
      const grade = d <= O.perfectWin ? 'perfect' : (d <= O.goodWin ? 'good' : 'miss');
      resolve(cue, grade, t);
      return;
    }
    if (cue.kind === 'hold') {
      const pg = d <= O.perfectWin ? 'perfect' : (d <= O.goodWin ? 'good' : 'miss');
      cue.pressGrade = pg;
      S.hold = { cue, startT: t };
      if (O.onHoldStart) O.onHoldStart(cue, pg, t, S);
    }
  }

  function onHoldEnd() {
    if (S.phase !== 'playing' || !S.hold) return;
    const t = now();
    const cue = S.hold.cue;
    S.hold = null;
    const ad = Math.abs(t - cue.endT);
    let grade;
    if (cue.pressGrade === 'miss') grade = 'miss';
    else if (t < cue.endT - O.goodWin) grade = 'miss';        // 松太早
    else grade = ad <= O.perfectWin ? 'perfect' : (ad <= O.goodWin ? 'good' : 'miss');
    resolve(cue, grade, t);
    if (O.onHoldEnd) O.onHoldEnd(cue, grade, t, S);
  }

  // ---- UI ----
  const btnBack = { x: W * 0.03, y: H * 0.035, w: Math.max(64, W * 0.09), h: Math.max(30, H * 0.07) };
  const btnStart = globalThis.btnGo;
  function hitR(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }
  function onUI(p) {
    if (hitR(p, btnBack)) { Scene.set('menu'); return; }
    if (hitR(p, btnStart)) start();
  }

  // ---- 渲染 ----
  function draw() {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const t = now();
    if (O.draw) O.draw(ctx, S, t);
    if (S.phase === 'playing') {
      drawCountdown(t);
      drawHUD();
      drawJudgeFlash();
      drawBanner();
    } else if (S.phase === 'idle') {
      drawIdle();
    } else {
      drawResult();
    }
    drawBack();
  }

  function drawBack() {
    const b = btnBack;
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    roundRect(b.x, b.y, b.w, b.h, 10); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.font = `bold ${Math.round(b.h * .5)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('‹ 选关', b.x + b.w / 2, b.y + b.h / 2 + 1);
  }

  function drawIdle() {
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(0, 0, W, H * 0.30);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${Math.max(22, Math.round(H * 0.06))}px sans-serif`;
    ctx.fillText(O.title, W / 2, H * 0.09);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.font = `${Math.max(12, Math.round(H * 0.03))}px sans-serif`;
    (O.subtitle || []).forEach((l, i) => ctx.fillText(l, W / 2, H * (0.17 + i * 0.05)));
    drawStartBtn(false);
  }

  function drawStartBtn(retry) {
    const b = btnStart;
    const t = now();
    const pulse = (Math.sin(t * 3.2) + 1) / 2;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(1 + pulse * 0.04, 1 + pulse * 0.04); ctx.translate(-cx, -cy);
    ctx.globalAlpha = 0.25 + pulse * 0.2;
    ctx.fillStyle = retry ? '#8fd14f' : '#ffe066';
    roundRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12, 20); ctx.fill();
    ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(b.x, b.y, b.x, b.y + b.h);
    g.addColorStop(0, retry ? '#7aa82f' : '#ffd166'); g.addColorStop(1, retry ? '#5a7a20' : '#e8a020');
    ctx.fillStyle = g;
    roundRect(b.x, b.y, b.w, b.h, 18); ctx.fill();
    ctx.fillStyle = '#201400';
    ctx.font = `bold ${Math.round(b.h * .42)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(retry ? '再来一次' : '开 始', cx, cy + 1);
    ctx.restore();
  }

  function drawCountdown(t) {
    if (t >= S.playStart) return;
    const bs = beatSec();
    const idx = Math.floor((t - S.countStart) / bs);
    if (idx < 0) return;
    const remain = O.readyBeats - idx;
    const ph = ((t - S.countStart) / bs) % 1;
    const pop = 1 + Math.sin(ph * Math.PI) * 0.25;
    const txt = remain === 1 ? 'GO!' : String(remain);
    ctx.save();
    ctx.translate(W / 2, H * 0.4); ctx.scale(pop, pop);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.round(H * 0.16)}px sans-serif`;
    ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,.5)';
    ctx.strokeText(txt, 0, 0);
    ctx.fillStyle = remain === 1 ? '#ffe066' : '#fff';
    ctx.fillText(txt, 0, 0);
    ctx.restore();
    // 倒计时音
    if (idx !== S._lastCount) { S._lastCount = idx; playSfx(remain === 1 ? 'tickGo' : 'tick'); }
  }

  function drawHUD() {
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.max(14, Math.round(H * 0.036))}px sans-serif`;
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.5)';
    const score = 'SCORE ' + Math.round(S._score);
    ctx.strokeText(score, W - W * 0.03, H * 0.05);
    ctx.fillStyle = '#fff'; ctx.fillText(score, W - W * 0.03, H * 0.05);
    if (S.combo > 1) {
      const ct = S.combo + ' COMBO' + (S.comboMult > 1 ? ' ×' + S.comboMult : '');
      ctx.strokeText(ct, W - W * 0.03, H * 0.11);
      ctx.fillStyle = S.comboMult >= 2 ? '#ffe066' : '#9acd32';
      ctx.fillText(ct, W - W * 0.03, H * 0.11);
    }
  }

  function drawJudgeFlash() {
    const f = S.judgeFlash; if (!f) return;
    const p = f.t / 0.7;
    const alpha = p < 0.55 ? 1 : 1 - (p - 0.55) / 0.45;
    const rise = p * 30;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.translate(W / 2, H * 0.30 - rise);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.round(H * 0.06)}px sans-serif`;
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,.6)';
    ctx.strokeText(f.text, 0, 0); ctx.fillStyle = f.color; ctx.fillText(f.text, 0, 0);
    ctx.restore();
  }

  function drawBanner() {
    const b = S.banner; if (!b) return;
    const p = b.t / b.dur;
    const alpha = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.round(H * 0.06)}px sans-serif`;
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,.5)';
    ctx.strokeText(b.text, W / 2, H * 0.2); ctx.fillStyle = b.color; ctx.fillText(b.text, W / 2, H * 0.2);
    ctx.restore();
  }

  function drawResult() {
    const r = S.result;
    ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${Math.max(20, Math.round(H * 0.055))}px sans-serif`;
    ctx.fillText(O.title, W / 2, H * 0.14);
    ctx.fillStyle = r.color;
    ctx.font = `bold ${Math.max(26, Math.round(H * 0.085))}px sans-serif`;
    ctx.fillText(r.rating, W / 2, H * 0.30);
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.font = `${Math.max(13, Math.round(H * 0.032))}px sans-serif`;
    ctx.fillText(`PERFECT ${r.perfect}　GOOD ${r.good}　MISS ${r.miss}`, W / 2, H * 0.44);
    ctx.fillText(`最高连击 ${r.maxCombo}`, W / 2, H * 0.50);
    ctx.fillStyle = '#ffe066';
    ctx.font = `bold ${Math.max(16, Math.round(H * 0.045))}px sans-serif`;
    ctx.fillText(`得分 ${r.score}`, W / 2, H * 0.58);
    if (r.pass) {
      ctx.fillStyle = '#9acd32';
      ctx.font = `${Math.max(12, Math.round(H * 0.03))}px sans-serif`;
      ctx.fillText(`节奏点 +${S.gain}`, W / 2, H * 0.65);
    }
    drawStartBtn(true);
  }

  return {
    S, O, btnBack, btnStart,
    onEnter() { S.phase = 'idle'; S.result = null; S.cues = []; S.songEv = []; S.drumEv = []; S.runtime = {}; S.hold = null; if (O.onStart) O.onStart(S); if (O.onEnter) O.onEnter(S); },
    onInput, onHoldEnd, update, render: draw,
    start,
  };
}

globalThis.makeRH = makeRH;