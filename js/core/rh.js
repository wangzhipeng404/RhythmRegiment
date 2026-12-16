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
    _padSide: null, _padDown: false, _padFlash: 0, _padFlashSide: null,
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
    // 自动伴奏层：按小节添加贝斯、铺底和弦、反拍军鼓与沙锤（可在关卡里用 accomp:false 关闭）
    if (O.song && O.song.length && O.accomp !== false) {
      const prog = [0, 1, 2, 3];           // C 大调经典进行 C - G - Am - F
      const addEv = (beat, snd) => {
        if (rng && (beat < rng[0] - 1e-6 || beat >= rng[1] - 1e-6)) return;
        S.drumEv.push({ t: S.playStart + (beat - shift) * beatSec(), s: snd, fired: false });
      };
      const firstBar = rng ? Math.floor(rng[0] / 4) : 0;
      const lastBar = rng ? Math.ceil(rng[1] / 4) : Math.ceil(endBeat / 4);
      for (let bar = firstBar; bar < lastBar; bar++) {
        const b0 = bar * 4;
        const ch = prog[((bar % 4) + 4) % 4];
        addEv(b0, 'pad' + ch);
        addEv(b0, 'bass' + ch);
        addEv(b0 + 2, 'bass' + ch);
        addEv(b0 + 3.5, 'bass' + ch);
        addEv(b0 + 1, 'snare');
        addEv(b0 + 3, 'snare');
        addEv(b0 + 0.5, 'shaker');
        addEv(b0 + 1.5, 'shaker');
        addEv(b0 + 2.5, 'shaker');
        addEv(b0 + 3.5, 'shaker');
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
    S._comboPop = 0; S._lastHudCombo = 0;
    S._padSide = null; S._padDown = false; S._padFlash = 0; S._padFlashSide = null;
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
    if (S.combo !== S._lastHudCombo) { if (S.combo > S._lastHudCombo && S.combo > 1) S._comboPop = 1; S._lastHudCombo = S.combo; }
    if (S._comboPop > 0) S._comboPop = Math.max(0, S._comboPop - dt * 3.2);
    if (S._padFlash > 0) S._padFlash = Math.max(0, S._padFlash - dt * 2.6);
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
    S._padSide = null;
    if (p && hitPad(p, padL)) S._padSide = 'L';
    else if (p && hitPad(p, padR)) S._padSide = 'R';
    S._padDown = !!S._padSide;
    if (S._padSide) { S._padFlash = 1; S._padFlashSide = S._padSide; }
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
    if (S._padDown) {
      S._padDown = false;
      if (S._padSide) { S._padFlash = 1; S._padFlashSide = S._padSide; }
      S._padSide = null;
    }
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
  const btnBack = { x: W * 0.03, y: H * 0.035, w: Math.max(72, W * 0.10), h: Math.max(32, H * 0.072) };
  const btnStart = globalThis.btnGo;
  const FONT = '"PingFang SC","Microsoft YaHei",sans-serif';
  // 演奏期左右下角操作按钮（与开始按钮同尺寸、左右对称，整块均可点）
  const padR = { x: btnStart.x, y: btnStart.y, w: btnStart.w, h: btnStart.h };
  const padL = { x: W - btnStart.x - btnStart.w, y: btnStart.y, w: btnStart.w, h: btnStart.h };
  function hitPad(p, r) {
    const m = 10;
    return p.x >= r.x - m && p.x <= r.x + r.w + m && p.y >= r.y - m && p.y <= r.y + r.h + m;
  }
  function padLabels() {
    let tap = 0, hold = 0;
    for (const p of (O.pattern || [])) {
      if (p.kind === 'tap') tap++;
      else if (p.kind === 'hold') hold++;
    }
    if (hold && tap) return { L: '按住', R: '点按' };
    if (hold) return { L: '按住', R: '按住' };
    return { L: '点按', R: '点按' };
  }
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
      drawHUD(t);
      drawJudgeFlash();
      drawBanner();
      drawControls(t);
    } else if (S.phase === 'idle') {
      drawIdle(t);
    } else {
      drawResult(t);
    }
    drawBack();
  }

  function drawBack() {
    const b = btnBack;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.30)';
    roundRect(b.x + 1, b.y + 3, b.w, b.h, b.h / 2); ctx.fill();
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e6ddd0');
    ctx.fillStyle = g; roundRect(b.x, b.y, b.w, b.h, b.h / 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    roundRect(b.x, b.y, b.w, b.h, b.h / 2); ctx.stroke();
    Art.text('‹ 选关', b.x + b.w / 2, b.y + b.h / 2 + 1, Math.round(b.h * 0.46), '#3a2d1c', { stroke: null, shadow: false, lw: 0 });
    ctx.restore();
  }

  function drawIdle(t) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.2);
    // 顶部渐变暗幕，保证标题可读又露出场景
    const sc = ctx.createLinearGradient(0, 0, 0, H * 0.36);
    sc.addColorStop(0, 'rgba(14,10,30,.78)');
    sc.addColorStop(0.58, 'rgba(14,10,30,.30)');
    sc.addColorStop(1, 'rgba(14,10,30,0)');
    ctx.fillStyle = sc; ctx.fillRect(0, 0, W, H * 0.36);
    // 标题背后柔光
    ctx.save();
    ctx.globalAlpha = 0.18 + pulse * 0.14;
    const rg = ctx.createRadialGradient(W / 2, H * 0.12, 0, W / 2, H * 0.12, Math.max(W * 0.34, H * 0.46));
    rg.addColorStop(0, 'rgba(255,232,150,.9)'); rg.addColorStop(1, 'rgba(255,232,150,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H * 0.36);
    ctx.restore();
    // 关卡徽章
    const lv = getLevel(O.id);
    if (lv) {
      const tag = lv.remix ? 'REMIX · 第 ' + lv.world + ' 组' : 'STAGE ' + lv.world + '-' + lv.stage;
      ctx.save();
      ctx.font = '800 ' + Math.max(10, Math.round(H * 0.022)) + 'px ' + FONT;
      const tw = ctx.measureText(tag).width + 26, th = Math.max(18, H * 0.04);
      const tx = W / 2 - tw / 2, ty = H * 0.02;
      ctx.fillStyle = lv.remix ? '#9b6bd9' : '#e8503a';
      roundRect(tx, ty, tw, th, th / 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; roundRect(tx, ty, tw, th, th / 2); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tag, W / 2, ty + th / 2 + 1);
      ctx.restore();
    }
    // 主标题
    const titleSize = Math.max(26, Math.round(H * 0.08));
    const tPulse = 1 + Math.sin(t * 2.4) * 0.012;
    ctx.save();
    ctx.translate(W / 2, H * 0.115); ctx.scale(tPulse, tPulse);
    Art.text(O.title, 0, 0, titleSize, '#fff7dc', { lw: Math.round(titleSize * 0.17), stroke: INK });
    ctx.restore();
    // 标题两侧小星星
    const titleW = Math.max(1, O.title.length) * titleSize;
    Art.sparkle(W / 2 - (titleW * 0.5 + titleSize * 0.42), H * 0.105, titleSize * 0.22, '#ffe066');
    Art.sparkle(W / 2 + (titleW * 0.5 + titleSize * 0.42), H * 0.10, titleSize * 0.28, '#ffe066');
    // 说明卡片
    const lines = O.subtitle || [];
    if (lines.length) {
      const fs = Math.max(11, Math.round(H * 0.027));
      ctx.font = '600 ' + fs + 'px ' + FONT;
      let mw = 0;
      lines.forEach(l => { mw = Math.max(mw, ctx.measureText(l).width); });
      const lh = Math.max(17, H * 0.038);
      const cw = Math.min(W * 0.80, mw + 62), ch = lines.length * lh + 14;
      const cx = W / 2 - cw / 2, cy = H * 0.185;
      Art.panel(cx, cy, cw, ch, 16, 'rgba(18,14,36,.62)', 'rgba(255,255,255,.35)');
      ctx.fillStyle = '#ffcf3f';
      ctx.beginPath(); ctx.arc(cx + 17, cy + ch / 2, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '600 ' + fs + 'px ' + FONT;
      lines.forEach((l, i) => ctx.fillText(l, W / 2 + 7, cy + 7 + lh * (i + 0.5)));
    }
    drawStartBtn(false);
  }

  function drawStartBtn(retry) {
    const b = btnStart;
    const t = now();
    const pulse = (Math.sin(t * 3.2) + 1) / 2;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    ctx.save();
    // 外发光
    ctx.globalAlpha = 0.20 + pulse * 0.20;
    ctx.fillStyle = retry ? '#8fd14f' : '#ffe066';
    const pad = 7 + pulse * 4;
    roundRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2, 22); ctx.fill();
    ctx.globalAlpha = 1;
    // 厚底描边
    ctx.fillStyle = INK;
    roundRect(b.x - 2.5, b.y - 2.5, b.w + 5, b.h + 8, 20); ctx.fill();
    // 按钮主体
    const g = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
    if (retry) { g.addColorStop(0, '#b4ec6a'); g.addColorStop(0.55, '#84cf42'); g.addColorStop(1, '#5fa62b'); }
    else { g.addColorStop(0, '#fff08a'); g.addColorStop(0.55, '#ffcc40'); g.addColorStop(1, '#f09a1e'); }
    ctx.fillStyle = g; roundRect(b.x, b.y, b.w, b.h, 18); ctx.fill();
    ctx.save();
    roundRect(b.x, b.y, b.w, b.h, 18); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.38)';
    ctx.beginPath(); ctx.ellipse(cx, b.y + b.h * 0.16, b.w * 0.44, b.h * 0.16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    roundRect(b.x, b.y, b.w, b.h, 18); ctx.stroke();
    // 文字（带一点立体投影）
    const fs = Math.max(18, Math.round(b.h * (retry ? 0.36 : 0.44)));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 ' + fs + 'px ' + FONT;
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.fillText(retry ? '再来一次' : '开 始', cx, cy + 2);
    ctx.fillStyle = '#2a1a00';
    ctx.fillText(retry ? '再来一次' : '开 始', cx, cy);
    ctx.restore();
  }

  function drawPad(r, side, label, t) {
    const holdBtn = label === '按住';
    const pressed = S._padDown && S._padSide === side;
    const holding = pressed && S.hold;
    const flash = S._padFlashSide === side ? S._padFlash : 0;
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const dy = pressed ? 3 : 0;
    const bs = Math.max(0.2, beatSec());
    const inPlay = t >= S.playStart;
    const bp = inPlay ? (((t - S.playStart) / bs) % 1 + 1) % 1 : 1;
    const beatPulse = inPlay ? Math.max(0, 1 - bp * 2.2) : 0;
    ctx.save();
    // 外发光（按下/长按更亮，跟拍轻闪）
    const pulse = (Math.sin(t * 3.2) + 1) / 2;
    ctx.globalAlpha = pressed ? 0.42 : 0.14 + pulse * 0.08 + beatPulse * 0.16;
    ctx.fillStyle = holdBtn ? '#7fd0ff' : '#ffe066';
    const pad = 5 + beatPulse * 4;
    roundRect(r.x - pad, r.y - pad, r.w + pad * 2, r.h + pad * 2, 22); ctx.fill();
    ctx.globalAlpha = 1;
    // 厚底墨线
    ctx.fillStyle = INK;
    roundRect(r.x - 2.5, r.y - 2.5 + dy, r.w + 5, r.h + 8, 20); ctx.fill();
    // 按钮主体
    const g = ctx.createLinearGradient(0, r.y + dy, 0, r.y + r.h + dy);
    if (holdBtn) { g.addColorStop(0, '#c2ecff'); g.addColorStop(0.55, '#63bdf8'); g.addColorStop(1, '#2f86d8'); }
    else { g.addColorStop(0, '#fff08a'); g.addColorStop(0.55, '#ffcc40'); g.addColorStop(1, '#f09a1e'); }
    ctx.fillStyle = g; roundRect(r.x, r.y + dy, r.w, r.h, 18); ctx.fill();
    // 顶部高光 + 长按进度
    ctx.save();
    roundRect(r.x, r.y + dy, r.w, r.h, 18); ctx.clip();
    ctx.fillStyle = pressed ? 'rgba(255,255,255,.22)' : 'rgba(255,255,255,.40)';
    ctx.beginPath(); ctx.ellipse(cx, r.y + dy + r.h * 0.16, r.w * 0.42, r.h * 0.15, 0, 0, Math.PI * 2); ctx.fill();
    if (holding && S.hold && S.hold.cue) {
      const c = S.hold.cue;
      const pr = Math.max(0, Math.min(1, (t - S.hold.startT) / Math.max(0.01, c.endT - S.hold.startT)));
      ctx.fillStyle = 'rgba(35,33,43,.25)';
      roundRect(r.x + 14, r.y + dy + r.h - 12, r.w - 28, 6, 3); ctx.fill();
      ctx.fillStyle = '#fff7dc';
      roundRect(r.x + 14, r.y + dy + r.h - 12, Math.max(6, (r.w - 28) * pr), 6, 3); ctx.fill();
    }
    ctx.restore();
    // 描边
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    roundRect(r.x, r.y + dy, r.w, r.h, 18); ctx.stroke();
    // 文字
    const txt = holding ? '按住中' : label;
    const fs = Math.max(15, Math.round(r.h * (txt.length >= 3 ? 0.32 : 0.40)));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 ' + fs + 'px ' + FONT;
    const ty = cy + dy - (holding ? 2 : 0);
    ctx.fillStyle = 'rgba(255,255,255,.45)';
    ctx.fillText(txt, cx, ty + 2);
    ctx.fillStyle = holdBtn ? '#0d2b47' : '#2a1a00';
    ctx.fillText(txt, cx, ty);
    // 按下扩散圈
    if (flash > 0) {
      ctx.globalAlpha = flash * 0.7;
      ctx.strokeStyle = holdBtn ? '#d8f2ff' : '#fff3a8';
      ctx.lineWidth = 3;
      const ex = (1 - flash) * 12;
      roundRect(r.x - ex, r.y - ex, r.w + ex * 2, r.h + ex * 2, 20 + ex); ctx.stroke();
    }
    ctx.restore();
  }

  function drawControls(t) {
    const labels = padLabels();
    drawPad(padL, 'L', labels.L, t);
    drawPad(padR, 'R', labels.R, t);
    // 开局操作提示（倒计时期间显示，正式开演后淡出）
    if (t < S.playStart + 1.8) {
      const a = t < S.playStart ? 1 : Math.max(0, 1 - (t - S.playStart) / 1.8);
      const hasHold = labels.L === '按住' || labels.R === '按住';
      const hasTap = labels.L === '点按' || labels.R === '点按';
      let dont = false;
      for (const p of (O.pattern || [])) if (p.kind === 'dont') { dont = true; break; }
      let txt;
      if (hasHold && hasTap) txt = '点「点按」/ 长按「按住」' + (dont ? ' / 忍住别点' : '') + ' · 也可点击屏幕任意处';
      else if (hasHold) txt = '按住下方按钮' + (dont ? ' · 忍住别点' : '') + '（也可按住屏幕任意处）';
      else txt = '点击下方按钮' + (dont ? ' · 忍住别点' : '') + '（也可点击屏幕任意处）';
      const fs = Math.max(11, Math.round(H * 0.027));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = '700 ' + fs + 'px ' + FONT;
      const tw = Math.min(W - 2 * (padL.x + padL.w) - 16, ctx.measureText(txt).width + 26);
      const th = Math.max(24, H * 0.052);
      const tx = W / 2 - tw / 2, ty = padR.y + padR.h / 2 - th / 2 + 2;
      Art.panel(tx, ty, tw, th, th / 2, 'rgba(16,12,32,.60)', 'rgba(255,255,255,.28)');
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(txt, W / 2, ty + th / 2 + 1, tw - 18);
      ctx.restore();
    }
  }

  function drawCountdown(t) {
    if (t >= S.playStart) return;
    const bs = beatSec();
    const idx = Math.floor((t - S.countStart) / bs);
    if (idx < 0) return;
    const remain = O.readyBeats - idx;
    const ph = ((t - S.countStart) / bs) % 1;
    const pop = 1 + Math.sin(ph * Math.PI) * 0.24;
    const txt = remain === 1 ? 'GO!' : String(remain);
    const cx = W / 2, cy = H * 0.40;
    // 扩散光环
    ctx.save();
    ctx.globalAlpha = (1 - ph) * 0.55;
    ctx.strokeStyle = remain === 1 ? '#ffe066' : '#ffffff';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, cy, H * (0.12 + ph * 0.13), 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(pop, pop);
    ctx.globalAlpha = 0.20;
    Art.rays(0, 0, H * 0.10, H * 0.24, 12, remain === 1 ? '#ffe066' : '#ffffff', t * 0.6);
    ctx.globalAlpha = 1;
    const size = Math.max(42, Math.round(H * 0.17));
    const mg = ctx.createLinearGradient(0, -size * 0.5, 0, size * 0.5);
    if (remain === 1) { mg.addColorStop(0, '#fff7b0'); mg.addColorStop(1, '#ffb020'); }
    else { mg.addColorStop(0, '#ffffff'); mg.addColorStop(1, '#ffd9e6'); }
    Art.text(txt, 0, 0, size, mg, { lw: Math.round(size * 0.16), stroke: INK });
    ctx.restore();
    if (idx !== S._lastCount) { S._lastCount = idx; playSfx(remain === 1 ? 'tickGo' : 'tick'); }
  }

  function drawHUD(t) {
    const padX = W * 0.03;
    const pw = Math.max(150, W * 0.20), ph = Math.max(36, H * 0.085);
    const px = W - padX - pw, py = H * 0.028;
    Art.panel(px, py, pw, ph, 14, 'rgba(16,12,32,.58)', 'rgba(255,255,255,.35)');
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe066';
    ctx.font = '800 ' + Math.max(10, Math.round(H * 0.022)) + 'px ' + FONT;
    ctx.fillText('SCORE', px + 14, py + ph * 0.31);
    ctx.fillStyle = '#fff';
    ctx.font = '900 ' + Math.max(18, Math.round(H * 0.046)) + 'px ' + FONT;
    ctx.fillText(String(Math.round(S._score)), px + 14, py + ph * 0.68);
    if (S.combo > 1) {
      const cpop = 1 + S._comboPop * 0.22;
      const hot = S.comboMult >= 2;
      const ct = S.combo + ' COMBO' + (S.comboMult > 1 ? '  ×' + S.comboMult : '');
      const fs = Math.max(13, Math.round(H * 0.03));
      ctx.font = '900 ' + fs + 'px ' + FONT;
      const bw = ctx.measureText(ct).width + 24, bh = Math.max(26, H * 0.056);
      ctx.save();
      ctx.translate(W - padX, py + ph + Math.max(10, H * 0.024));
      ctx.scale(cpop, cpop);
      const bg = ctx.createLinearGradient(0, -bh / 2, 0, bh / 2);
      if (hot) { bg.addColorStop(0, '#ffe066'); bg.addColorStop(1, '#ff9f1c'); }
      else { bg.addColorStop(0, 'rgba(30,24,54,.85)'); bg.addColorStop(1, 'rgba(16,12,32,.85)'); }
      ctx.fillStyle = bg; roundRect(-bw, -bh / 2, bw, bh, bh / 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; roundRect(-bw, -bh / 2, bw, bh, bh / 2); ctx.stroke();
      ctx.fillStyle = hot ? '#3a1c00' : '#9acd32';
      ctx.textAlign = 'right'; ctx.fillText(ct, -12, 1);
      ctx.restore();
    }
  }

  function drawJudgeFlash() {
    const f = S.judgeFlash; if (!f) return;
    const p = f.t / 0.7;
    const alpha = p < 0.6 ? 1 : Math.max(0, 1 - (p - 0.6) / 0.4);
    const pop = 1 + 0.38 * Math.max(0, 1 - p / 0.22);
    const size = Math.max(22, Math.round(H * 0.07));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W / 2, H * 0.29 - p * 26);
    ctx.scale(pop, pop);
    if (f.text === 'PERFECT') {
      Art.sparkle(-W * 0.115, -H * 0.01, size * 0.34, '#fff3a0');
      Art.sparkle(W * 0.115, H * 0.012, size * 0.26, '#fff3a0');
    }
    Art.text(f.text, 0, 0, size, f.color, { lw: Math.round(size * 0.22), stroke: INK });
    ctx.restore();
  }

  function drawBanner() {
    const b = S.banner; if (!b) return;
    const p = b.t / b.dur;
    const alpha = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;
    const pop = 1 + 0.14 * Math.max(0, 1 - p * 6);
    const fs = Math.max(18, Math.round(H * 0.052));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W / 2, H * 0.155);
    ctx.scale(pop, pop);
    ctx.font = '900 ' + fs + 'px ' + FONT;
    const tw = ctx.measureText(b.text).width + 56, th = fs * 1.55;
    const bg = ctx.createLinearGradient(0, -th / 2, 0, th / 2);
    bg.addColorStop(0, '#ffdf6b'); bg.addColorStop(1, '#ff9d2e');
    Art.panel(-tw / 2, -th / 2, tw, th, th / 2, bg, INK);
    Art.sparkle(-tw / 2 - 16, 0, fs * 0.36, b.color);
    Art.sparkle(tw / 2 + 16, 0, fs * 0.28, b.color);
    Art.text(b.text, 0, 1, fs, '#4a1d00', { stroke: null, shadow: false, lw: 0 });
    ctx.restore();
  }

  function drawResult(t) {
    const r = S.result;
    const tint = r.rating === '完美演出' ? '46,28,74' : r.rating === '合格通过' ? '18,44,44' : '52,20,32';
    const rg = ctx.createRadialGradient(W / 2, H * 0.38, H * 0.08, W / 2, H * 0.5, Math.max(W, H) * 0.78);
    rg.addColorStop(0, 'rgba(' + tint + ',.66)');
    rg.addColorStop(1, 'rgba(8,6,16,.92)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    // 旋转光芒
    ctx.save();
    ctx.globalAlpha = 0.09;
    Art.rays(W / 2, H * 0.36, H * 0.16, H * 1.05, 20, r.color, t * 0.16);
    ctx.restore();
    // 关卡名
    Art.text(O.title, W / 2, H * 0.082, Math.max(18, Math.round(H * 0.048)), '#ffffff', { lw: 6 });
    // 评级横幅
    const fs = Math.max(26, Math.round(H * 0.088));
    const bandW = Math.min(W * 0.62, Math.max(300, r.rating.length * fs + 90));
    const bandH = Math.max(52, H * 0.14);
    const bx = W / 2 - bandW / 2, by = H * 0.135;
    ctx.save();
    ctx.translate(W / 2, by + bandH / 2); ctx.rotate(-0.022); ctx.translate(-W / 2, -(by + bandH / 2));
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    roundRect(bx + 3, by + 6, bandW, bandH, bandH * 0.34); ctx.fill();
    const bg = ctx.createLinearGradient(0, by, 0, by + bandH);
    bg.addColorStop(0, Art.shade(r.color, 0.12)); bg.addColorStop(1, Art.shade(r.color, -0.30));
    roundRect(bx, by, bandW, bandH, bandH * 0.34); ctx.fillStyle = bg; ctx.fill();
    ctx.save();
    roundRect(bx, by, bandW, bandH, bandH * 0.34); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.24)'; ctx.fillRect(bx, by, bandW, bandH * 0.48);
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5;
    roundRect(bx, by, bandW, bandH, bandH * 0.34); ctx.stroke();
    Art.text(r.rating, W / 2, by + bandH / 2 + 1, fs, '#ffffff', { lw: Math.round(fs * 0.18), stroke: INK });
    ctx.restore();
    // 星星
    const stars = r.rating === '完美演出' ? 3 : r.rating === '合格通过' ? 2 : 0;
    const sy = H * 0.35, sr = Math.max(13, H * 0.038);
    for (let i = 0; i < 3; i++) {
      const sx = W / 2 + (i - 1) * sr * 2.7;
      const bob = Math.sin(t * 3 + i * 1.2) * 2;
      if (i < stars) {
        Art.star(sx, sy + bob, sr, '#ffd23f');
        Art.sparkle(sx + sr * 0.55, sy - sr * 0.55 + bob, sr * 0.30, 'rgba(255,255,255,.9)');
      } else {
        Art.star(sx, sy, sr * 0.86, 'rgba(255,255,255,.15)');
      }
    }
    // 数据面板
    const sw = Math.min(W * 0.66, 600), sh = Math.max(84, H * 0.205);
    const sx0 = W / 2 - sw / 2, sy0 = H * 0.415;
    Art.panel(sx0, sy0, sw, sh, 18, 'rgba(16,12,32,.62)', 'rgba(255,255,255,.32)');
    const cols = [['PERFECT', r.perfect, '#ffe066'], ['GOOD', r.good, '#9acd32'], ['MISS', r.miss, '#ff6b6b']];
    cols.forEach((c, i) => {
      const cx = sx0 + sw * (i + 0.5) / 3;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = c[2];
      ctx.font = '900 ' + Math.max(20, Math.round(H * 0.058)) + 'px ' + FONT;
      ctx.fillText(String(c[1]), cx, sy0 + sh * 0.38);
      ctx.fillStyle = 'rgba(255,255,255,.78)';
      ctx.font = '700 ' + Math.max(10, Math.round(H * 0.022)) + 'px ' + FONT;
      ctx.fillText(c[0], cx, sy0 + sh * 0.77);
      if (i > 0) { ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(sx0 + sw * i / 3, sy0 + sh * 0.18, 1.5, sh * 0.64); }
    });
    // 连击 / 得分
    const my = H * 0.675;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(255,255,255,.88)';
    ctx.font = '700 ' + Math.max(12, Math.round(H * 0.03)) + 'px ' + FONT;
    ctx.fillText('最高连击  ' + r.maxCombo, W / 2, my);
    const scSize = Math.max(20, Math.round(H * 0.056));
    Art.text('得分 ' + r.score, W / 2, my + Math.max(26, H * 0.062), scSize, '#ffe066', { lw: Math.round(scSize * 0.2), stroke: INK });
    if (r.pass) {
      const gtxt = '节奏点 +' + S.gain;
      const gfs = Math.max(11, Math.round(H * 0.026));
      ctx.font = '800 ' + gfs + 'px ' + FONT;
      const gw = ctx.measureText(gtxt).width + 30, gh = Math.max(22, H * 0.05);
      const gx = W / 2 - gw / 2, gy = H * 0.79;
      const gg = ctx.createLinearGradient(0, gy, 0, gy + gh);
      gg.addColorStop(0, '#7fd35f'); gg.addColorStop(1, '#4a9e3c');
      ctx.fillStyle = gg; roundRect(gx, gy, gw, gh, gh / 2); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; roundRect(gx, gy, gw, gh, gh / 2); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.fillText(gtxt, W / 2, gy + gh / 2 + 1);
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.68)';
      ctx.font = '600 ' + Math.max(11, Math.round(H * 0.026)) + 'px ' + FONT;
      ctx.fillText('别灰心，再听一遍节奏试试！', W / 2, H * 0.815);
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