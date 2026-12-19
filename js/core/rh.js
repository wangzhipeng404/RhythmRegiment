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
    noPads: false,     // 强制隐藏左右下角操作按钮（单键关默认已自动隐藏）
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
    stars: [],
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
    S.stars = [];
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

  // ---- 按下反馈：任何一次按下都会炸出的小星星 ----
  const STAR_COLS = ['#ffe066', '#fffbe6', '#ff9ad5', '#7fe6ff', '#ffd23f'];
  function spawnStars(x, y, count) {
    const n = count || 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + Math.random() * 0.6;
      const sp = 90 + Math.random() * 170;
      S.stars.push({
        x, y,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
        g: 300, life: 0.55 + Math.random() * 0.3, max: 0.85,
        size: 4.5 + Math.random() * 6.5,
        rot: Math.random() * Math.PI, spin: (Math.random() - 0.5) * 8,
        col: STAR_COLS[i % STAR_COLS.length],
        big: i === 0,
      });
    }
    if (S.stars.length > 90) S.stars.splice(0, S.stars.length - 90);
  }

  function ageStars(dt) {
    if (!S.stars.length) return;
    for (const s of S.stars) {
      s.life -= dt;
      s.x += s.vx * dt; s.y += s.vy * dt;
      s.vy += s.g * dt;
      s.rot += s.spin * dt;
    }
    S.stars = S.stars.filter(s => s.life > 0);
  }

  function drawStars() {
    if (!S.stars.length) return;
    ctx.save();
    for (const s of S.stars) {
      const k = Math.max(0, s.life / s.max);
      ctx.globalAlpha = Math.min(1, k * 2.4);
      if (s.big) {
        const grow = 1 + (1 - k) * 0.9;
        Art.star(s.x, s.y, s.size * 1.9 * grow, s.col);
        Art.sparkle(s.x + s.size * 0.9, s.y - s.size * 0.8, s.size * 0.55, '#fff');
      } else {
        ctx.save();
        ctx.translate(s.x, s.y); ctx.rotate(s.rot);
        const r = s.size * (0.5 + k * 0.8);
        ctx.fillStyle = s.col;
        ctx.beginPath();
        ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
        ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
        ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
        ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function update(dt) {
    ageStars(dt);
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
    // 只要按下就炸星星，不管对不对拍
    if (S.phase === 'idle' || S.phase === 'playing') {
      spawnStars(p ? p.x : W / 2, p ? p.y : H * 0.72, S.phase === 'playing' ? 6 : 5);
    }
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
  const btnBack = { x: W * 0.03, y: H * 0.035, w: Math.max(84, W * 0.115), h: Math.max(36, H * 0.078) };
  const btnStart = globalThis.btnGo;
  // 演奏期左右下角的圆形操作按钮（整块均可点，点屏幕任意处也等效；仅含 hold 的双键关显示）
  const padR = { cx: W * 0.855, cy: H - Math.max(62, H * 0.155), r: Math.max(34, Math.min(W * 0.062, H * 0.115)) };
  const padL = { cx: W - padR.cx, cy: padR.cy, r: padR.r };
  function hitPad(p, r) {
    const dx = p.x - r.cx, dy = p.y - r.cy, rr = r.r * 1.45;
    return dx * dx + dy * dy <= rr * rr;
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
    globalThis.__kitId = O.id || null;
    if (O.draw) O.draw(ctx, S, t);
    if (S.phase === 'playing') {
      const pre = !!O.cinePre && t < S.playStart;   // 开场演出模式：倒数/HUD 隐藏，只留最后 4 拍操作提示
      if (!pre) {
        drawCountdown(t);
        drawHUD(t);
        drawJudgeFlash();
        drawBanner();
      }
      drawControls(t, pre);
    } else if (S.phase === 'idle') {
      drawIdle(t);
    } else {
      drawResult(t);
    }
    drawStars();
    drawBack();
  }

  function drawBack() {
    const b = btnBack;
    Art.sticker(b.x, b.y, b.w, b.h, b.h / 2, POP.white, { rim: 3, rot: -0.025, lw: 2.6 });
    Art.text('◀ 选关', b.x + b.w / 2, b.y + b.h / 2 + 1, b.h * 0.42, POP.ink, { stroke: null, shadow: false, lw: 0 });
  }

  function drawIdle(t) {
    // 顶部米白柔光，保证云朵标题稳稳浮在场景上
    const sc = ctx.createLinearGradient(0, 0, 0, H * 0.46);
    sc.addColorStop(0, 'rgba(255,247,224,.62)');
    sc.addColorStop(0.6, 'rgba(255,247,224,.18)');
    sc.addColorStop(1, 'rgba(255,247,224,0)');
    ctx.fillStyle = sc; ctx.fillRect(0, 0, W, H * 0.46);

    // 黑墨云朵标题（外层青边 + 白边，节奏天国 logo 同款）
    const titleSize = Math.max(30, Math.round(H * 0.085));
    ctx.font = fontStr(titleSize, 900);
    const tw = ctx.measureText(O.title).width;
    const cw = Math.min(W * 0.76, Math.max(360, tw + 220));
    const ch = titleSize * 1.95;
    const cy = H * 0.125 + Math.sin(t * 1.7) * 2.4;
    const tilt = -0.02 + Math.sin(t * 1.15) * 0.005;
    Art.cloudBadge(W / 2, cy, cw, ch, [POP.cyan, POP.white, POP.ink], tilt);

    // 关卡编号小贴纸
    const lv = getLevel(O.id);
    if (lv) {
      const tag = lv.remix ? 'REMIX · 第 ' + lv.world + ' 组' : 'STAGE ' + lv.world + '-' + lv.stage;
      const fs = Math.max(10, Math.round(H * 0.026));
      ctx.font = fontStr(fs, 900);
      const bw = ctx.measureText(tag).width + 28, bh = Math.max(20, H * 0.044);
      const ty = cy - ch * 0.52 - bh * 0.55;
      Art.sticker(W / 2 - bw / 2, ty, bw, bh, bh / 2, lv.remix ? POP.purple : POP.pink, { rim: 3, rot: -0.025 });
      Art.text(tag, W / 2, ty + bh / 2 + 1, fs, '#fff', { stroke: null, shadow: false, lw: 0, rot: -0.025 });
    }

    // 标题字
    Art.text(O.title, W / 2, cy + ch * 0.03, titleSize, POP.yellow, { lw: Math.round(titleSize * 0.22), stroke: INK, rot: tilt });
    Art.sparkle(W / 2 - cw * 0.38, cy - ch * 0.16, titleSize * 0.26, POP.yellow);
    Art.sparkle(W / 2 + cw * 0.38, cy + ch * 0.12, titleSize * 0.32, POP.pink);

    // 玩法说明：白纸气泡
    const lines = O.subtitle || [];
    if (lines.length) {
      const fs = Math.max(11, Math.round(H * 0.028));
      ctx.font = fontStr(fs, 900);
      let mw = 0;
      lines.forEach(l => { mw = Math.max(mw, ctx.measureText(l).width); });
      const lh = Math.max(19, H * 0.043);
      const bw = Math.min(W * 0.84, mw + 70), bh = lines.length * lh + 20;
      const bx = W / 2 - bw / 2, by = cy + ch / 2 + Math.max(12, H * 0.032);
      Art.sticker(bx, by, bw, bh, 22, POP.paper, { rim: 4, rot: 0 });
      // 气泡小尾巴
      ctx.save();
      ctx.fillStyle = POP.paper;
      ctx.beginPath();
      ctx.moveTo(bx + bw * 0.30, by + bh - 3);
      ctx.lineTo(bx + bw * 0.25, by + bh + 13);
      ctx.lineTo(bx + bw * 0.38, by + bh - 3);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
      ctx.restore();
      lines.forEach((l, i) => Art.text(l, W / 2, by + 10 + lh * (i + 0.5), fs, POP.ink, { stroke: null, shadow: false, lw: 0 }));
    }

    drawComic(t);
    drawStartBtn(false);

    const hfs = Math.max(10, Math.round(H * 0.024));
    Art.text('点按 / 按住 / 忍住别点 · 点屏幕任意处也算', W * 0.05, H * 0.945, hfs, '#fff',
      { align: 'left', lw: hfs * 0.55, stroke: 'rgba(34,26,44,.55)', shadow: false });
  }

  // ---- 待机说明书：原版四格漫画卡片（assets/comics/<key>_1..4.jpg），每 2.1 秒翻一格 ----
  const COMIC_KEYS = {};
  ['hoop', 'umbrella', 'frisbee', 'dino', 'frogrocket', 'stuntbike', 'hurdle', 'pinchlab',
   'kitchen', 'sneezymoon', 'crabs', 'rollmarch', 'cheek', 'dialogue', 'dancer',
   'bugcatch', 'thunder', 'softcatch', 'wiper', 'shoot', 'scrub', 'thea', 'samurai',
   'grabstick', 'petrope', 'guardian', 'beatkeep', 'flexgerm', 'migratory',
   'remix1', 'remix2', 'remix3', 'remix4', 'remix5', 'remix6', 'remix7', 'remix8',
  ].forEach(k => { COMIC_KEYS[k] = true; });
  function comicKey(id) {
    if (!id) return null;
    if (COMIC_KEYS[id]) return id;
    if (id.indexOf('remix') === 0) return null;
    const base = id.replace(/2$/, '');
    return COMIC_KEYS[base] ? base : null;
  }
  function drawComic(t) {
    const key = comicKey(O.id);
    if (!key) return;
    const total = 4, hold = 2.1;
    const idx = Math.floor(t / hold) % total;
    const p = (t % hold) / hold;
    Art.image('assets/comics/' + key + '_' + ((idx + 1) % total + 1) + '.jpg'); // 预载下一格
    const img = Art.image('assets/comics/' + key + '_' + (idx + 1) + '.jpg');

    const pad = 7;
    const iw = Math.round(W * 0.335);
    const ih = Math.round(iw * 548 / 912);
    const w = iw + pad * 2, h = ih + pad * 2;
    const cx = W * 0.19, cy = Math.min(H * 0.655, H * 0.885 - h / 2);
    const rot = -0.018 + Math.sin(t * 0.9) * 0.004;
    const pop = p < 0.13 ? 0.90 + 0.10 * Math.sin((p / 0.13) * Math.PI * 0.5) : 1;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(pop, pop);
    const x = -w / 2, y = -h / 2;
    Art.sticker(x, y, w, h, 12, '#fffdf5', { rim: 4, lw: 2.6, shadow: 'rgba(20,16,30,.28)' });
    const rx = x + pad, ry = y + pad;
    ctx.save();
    roundRect(rx, ry, iw, ih, 6); ctx.clip();
    if (img) {
      ctx.drawImage(img, rx, ry, iw, ih);
    } else {
      ctx.fillStyle = '#efe9dc'; ctx.fillRect(rx, ry, iw, ih);
      ctx.fillStyle = '#b9ae95';
      for (let i = 0; i < 3; i++) {
        const a = Math.sin(t * 4 + i * 0.9) * 0.5 + 0.5;
        ctx.beginPath(); ctx.arc(rx + iw / 2 + (i - 1) * 22, ry + ih / 2 + (a - 0.5) * 10, 6, 0, _TAU); ctx.fill();
      }
    }
    ctx.restore();
    // 翻页圆点（压在内框底边中央的小胶囊上）
    const dw = total * 15 + 16, dh = 15;
    const dx = -dw / 2, dy = y + h - pad - dh - 7;
    ctx.fillStyle = 'rgba(28,22,40,.62)';
    roundRect(dx, dy, dw, dh, dh / 2); ctx.fill();
    for (let i = 0; i < total; i++) {
      ctx.beginPath();
      ctx.arc(dx + 15 + i * 15, dy + dh / 2, i === idx ? 4 : 2.5, 0, _TAU);
      ctx.fillStyle = i === idx ? POP.yellow : 'rgba(255,255,255,.75)';
      ctx.fill();
    }
    ctx.restore();
  }

  function drawStartBtn(retry) {
    const b = btnStart;
    const t = now();
    const bob = Math.sin(t * 3.4) * 2.5;
    const x = b.x, y = b.y + bob;
    const pulse = (Math.sin(t * 3.2) + 1) / 2;
    ctx.save();
    ctx.globalAlpha = 0.30 + pulse * 0.30;
    Art.star(x - 8, y + b.h * 0.16, b.h * 0.26, POP.yellow);
    ctx.globalAlpha = 1;
    Art.sticker(x, y, b.w, b.h, b.h / 2, POP.red, { rim: 6, lw: 3.4 });
    Art.text(retry ? '再挑战' : '开始!', x + b.w / 2 + 6, y + b.h / 2 + 1, b.h * 0.44, '#fff', { lw: Math.round(b.h * 0.14), stroke: INK });
    ctx.restore();
  }

  function drawPad(pad, side, label, t) {
    const holdBtn = label === '按住';
    const pressed = S._padDown && S._padSide === side;
    const holding = pressed && S.hold;
    const flash = S._padFlashSide === side ? S._padFlash : 0;
    const bs = Math.max(0.2, beatSec());
    const inPlay = t >= S.playStart;
    const bp = inPlay ? (((t - S.playStart) / bs) % 1 + 1) % 1 : 1;
    const beatPulse = inPlay ? Math.max(0, 1 - bp * 2.6) : 0;
    const col = holdBtn ? POP.cyan : POP.orange;
    const r = pad.r * (pressed ? 0.94 : 1);
    const x = pad.cx, y = pad.cy + (pressed ? 3 : 0);
    ctx.save();

    // 跟拍外圈
    if (beatPulse > 0) {
      ctx.globalAlpha = beatPulse * 0.4;
      ctx.strokeStyle = holdBtn ? POP.sky : POP.yellow;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(x, y, r + 12 + beatPulse * 8, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // 白圈 + 墨线
    ctx.beginPath(); ctx.arc(x, y, r + 7, 0, Math.PI * 2);
    ctx.fillStyle = POP.white; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.stroke();
    // 主体
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    // 底部暗面（保持"扁平但有厚度"的贴纸感）
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(34,26,44,.18)';
    ctx.beginPath(); ctx.ellipse(x, y + r * 0.82, r * 1.05, r * 0.46, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();

    // 图标
    const iy = y - r * 0.30;
    if (holdBtn) {
      ctx.fillStyle = 'rgba(255,255,255,.95)';
      ctx.beginPath(); ctx.arc(x, iy, r * 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = r * 0.07;
      ctx.beginPath(); ctx.arc(x, iy, r * 0.30, 0, Math.PI * 2); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.95)';
      ctx.beginPath(); ctx.arc(x, iy, r * 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = r * 0.075; ctx.lineCap = 'round';
      for (const a of [-2.0, -1.57, -1.14]) {
        ctx.beginPath();
        ctx.moveTo(x + Math.cos(a) * r * 0.30, iy + Math.sin(a) * r * 0.30);
        ctx.lineTo(x + Math.cos(a) * r * 0.46, iy + Math.sin(a) * r * 0.46);
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }

    // 文本
    Art.text(label, x, y + r * 0.44, Math.max(14, r * 0.40), '#fff', { lw: Math.max(4, r * 0.13), stroke: INK });

    // 按住进度环
    if (holding && S.hold && S.hold.cue) {
      const c = S.hold.cue;
      const pr = Math.max(0, Math.min(1, (t - S.hold.startT) / Math.max(0.01, c.endT - S.hold.startT)));
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y, r + 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * pr); ctx.stroke();
      ctx.lineCap = 'butt';
    }
    // 按下扩散圈
    if (flash > 0) {
      ctx.globalAlpha = flash * 0.7;
      ctx.strokeStyle = '#fff8d0';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(x, y, r + 7 + (1 - flash) * 16, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  function drawControls(t, pre) {
    const labels = padLabels();
    // 单键关卡（pattern 无 hold，只有 tap/dont）不显示左右下角操作按钮，点屏幕任意处即可
    const hasHold = (O.pattern || []).some(p => p.kind === 'hold');
    if (!pre && !O.noPads && hasHold) {
      drawPad(padL, 'L', labels.L, t);
      drawPad(padR, 'R', labels.R, t);
    }
    // 开局操作提示（默认倒计时期间显示，正式开演后淡出；cinePre 时只在 playStart 前 4 拍淡入显示）
    const hs = S.playStart - 4 * beatSec();
    if (pre ? t >= hs : t < S.playStart + 2.2) {
      const a = pre ? Math.min(1, (t - hs) / 0.35)
        : (t < S.playStart ? 1 : Math.max(0, 1 - (t - S.playStart) / 2.2));
      const hasHold = labels.L === '按住' || labels.R === '按住';
      const hasTap = labels.L === '点按' || labels.R === '点按';
      let dont = false;
      for (const p of (O.pattern || [])) if (p.kind === 'dont') { dont = true; break; }
      let txt;
      if (hasHold && hasTap) txt = '点「点按」· 按住「按住」' + (dont ? '· 忍住别点' : '') + '· 点屏幕任意处也算';
      else if (hasHold) txt = '按住别松手！' + (dont ? '忍住别点·' : '') + '点屏幕任意处也算';
      else txt = '点一下！' + (dont ? '忍住别点·' : '') + '点屏幕任意处也算';
      const fs = Math.max(11, Math.round(H * 0.027));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = fontStr(fs, 900);
      const tw = Math.min(W * 0.62, ctx.measureText(txt).width + 34);
      const th = Math.max(26, H * 0.056);
      const tx = W / 2 - tw / 2, ty = H * 0.665 - th / 2;
      Art.sticker(tx, ty, tw, th, th / 2, POP.paper, { rim: 3, lw: 2.4, rot: -0.012 });
      Art.text(txt, W / 2, ty + th / 2 + 1, fs, POP.ink, { stroke: null, shadow: false, lw: 0, rot: -0.012 });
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
    const go = remain === 1;
    const pop = 1 + Math.sin(ph * Math.PI) * 0.10;
    const cx = W / 2, cy = H * 0.42;
    // 背后撞色放射盘
    ctx.save();
    ctx.globalAlpha = 0.9;
    Art.burst(cx, cy, H * (0.145 + ph * 0.03), go ? [POP.yellow, POP.white] : [POP.cyan, POP.white], t * 0.6);
    ctx.globalAlpha = (1 - ph) * 0.55;
    ctx.strokeStyle = go ? POP.yellow : POP.white;
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(cx, cy, H * (0.17 + ph * 0.12), 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(pop, pop);
    const size = Math.max(46, Math.round(H * 0.17));
    Art.text(go ? 'GO!' : String(remain), 0, 2, size, go ? POP.yellow : '#fff',
      { lw: Math.round(size * 0.20), stroke: INK, rot: go ? -0.05 : 0 });
    ctx.restore();
    // 「准备…」小贴纸
    if (!go) {
      const fs = Math.max(11, Math.round(H * 0.026));
      ctx.font = fontStr(fs, 900);
      const tw = ctx.measureText('准备…').width + 30, th = Math.max(22, H * 0.046);
      Art.sticker(cx - tw / 2, cy - H * 0.155 - th, tw, th, th / 2, POP.paper, { rim: 3, rot: 0.02, lw: 2.4 });
      Art.text('准备…', cx, cy - H * 0.155 - th / 2 + 1, fs, POP.ink, { stroke: null, shadow: false, lw: 0 });
    }
    if (idx !== S._lastCount) { S._lastCount = idx; playSfx(go ? 'tickGo' : 'tick'); }
  }

  function drawHUD(t) {
    const padX = W * 0.035;
    // 得分：右上角直接压在画面上，只有字没有面板
    const fs = Math.max(20, Math.round(H * 0.052));
    const scoreTxt = String(Math.round(S._score));
    ctx.save();
    ctx.font = fontStr(fs, 900);
    const sw = ctx.measureText(scoreTxt).width;
    Art.sparkle(W - padX - sw - fs * 0.55, H * 0.062, fs * 0.30, POP.yellow);
    Art.text(scoreTxt, W - padX, H * 0.062, fs, '#fff', { align: 'right', lw: Math.round(fs * 0.24), stroke: INK });
    ctx.restore();

    // 连击：侧面小贴纸
    if (S.combo > 1) {
      const cpop = 1 + S._comboPop * 0.18;
      const hot = S.comboMult >= 2;
      const ct = S.combo + ' 连' + (S.comboMult > 1 ? ' ×' + S.comboMult : '');
      const cfs = Math.max(14, Math.round(H * 0.032));
      ctx.font = fontStr(cfs, 900);
      const bw = ctx.measureText(ct).width + 34, bh = Math.max(28, H * 0.06);
      ctx.save();
      ctx.translate(W - padX - bw / 2, H * 0.062 + H * 0.085);
      ctx.rotate(0.03); ctx.scale(cpop, cpop);
      Art.sticker(-bw / 2, -bh / 2, bw, bh, bh / 2, hot ? POP.yellow : POP.white, { rim: 3, lw: 2.6 });
      Art.text(ct, 0, 1, cfs, hot ? POP.ink : POP.red, { stroke: null, shadow: false, lw: 0 });
      ctx.restore();
    }
  }

  function drawJudgeFlash() {
    const f = S.judgeFlash; if (!f) return;
    const p = f.t / 0.7;
    const alpha = p < 0.6 ? 1 : Math.max(0, 1 - (p - 0.6) / 0.4);
    const pop = 1 + 0.30 * Math.max(0, 1 - p / 0.22);
    let size, fill, rot;
    if (f.text === 'PERFECT') { size = H * 0.072; fill = POP.yellow; rot = -0.055; }
    else if (f.text === 'GOOD') { size = H * 0.058; fill = POP.green; rot = 0.05; }
    else if (f.text === 'MISS') { size = H * 0.052; fill = POP.red; rot = -0.03; }
    else { size = H * 0.058; fill = POP.red; rot = 0.04; }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W / 2, H * 0.27 - p * 22);
    ctx.scale(pop, pop);
    ctx.font = fontStr(size, 900);
    const tw = ctx.measureText(f.text).width + size * 0.95, th = size * 1.62;
    Art.sticker(-tw / 2, -th / 2, tw, th, th / 2, fill, { rim: 4, rot, lw: 3 });
    Art.text(f.text, 0, 1, size, '#fff', { lw: Math.round(size * 0.20), stroke: INK, rot, shadow: false });
    if (f.text === 'PERFECT') {
      Art.sparkle(-tw / 2 - 10, -th * 0.1, size * 0.34, POP.yellow);
      Art.sparkle(tw / 2 + 12, th * 0.12, size * 0.28, POP.pink);
    }
    ctx.restore();
  }

  function drawBanner() {
    const b = S.banner; if (!b) return;
    const p = b.t / b.dur;
    const alpha = p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1;
    const pop = 1 + 0.16 * Math.max(0, 1 - p * 6);
    const fs = Math.max(18, Math.round(H * 0.05));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W / 2, H * 0.155);
    ctx.scale(pop, pop);
    ctx.rotate(-0.03);
    ctx.font = fontStr(fs, 900);
    const tw = ctx.measureText(b.text).width + 56, th = fs * 1.62;
    Art.sticker(-tw / 2, -th / 2, tw, th, th / 2, POP.pink, { rim: 4 });
    Art.sparkle(-tw / 2 - 14, 0, fs * 0.36, POP.yellow);
    Art.sparkle(tw / 2 + 14, 0, fs * 0.30, '#fff');
    Art.text(b.text, 0, 1, fs, '#fff', { lw: Math.round(fs * 0.18), stroke: INK, shadow: false });
    ctx.restore();
  }

  function drawResult(t) {
    const r = S.result;
    const win = r.rating === '完美演出', ok = r.rating === '合格通过';
    const main = win ? POP.red : ok ? POP.blue : POP.purple;
    const accent = win ? POP.yellow : ok ? POP.cyan : POP.pink;

    // 米白纸面 + 淡淡放射与波点
    ctx.fillStyle = POP.paper; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha = 0.12;
    Art.burst(W * 0.5, H * 0.34, Math.max(W, H) * 0.95, [main, POP.paper], t * 0.04);
    ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.13;
    Art.dots(W * 0.035, H * 0.06, 5, 4, 21, 4, main);
    Art.dots(W * 0.865, H * 0.60, 4, 5, 19, 3.4, accent);
    ctx.restore();

    // 关卡名
    Art.text(O.title, W / 2, H * 0.075, Math.max(20, Math.round(H * 0.048)), POP.ink, { stroke: null, shadow: false, lw: 0 });

    // 大印章
    const fs = Math.max(30, Math.round(H * 0.105));
    const label = win ? '完美演出!' : r.rating;
    ctx.font = fontStr(fs, 900);
    const bw = ctx.measureText(label).width + fs * 0.95, bh = fs * 1.5;
    const cy = H * 0.215;
    ctx.save();
    ctx.translate(W / 2, cy); ctx.rotate(-0.04);
    ctx.globalAlpha = 0.95;
    Art.burst(0, 0, bh * 1.55, [POP.cream, POP.white], t * 0.25);
    ctx.globalAlpha = 1;
    Art.sticker(-bw / 2, -bh / 2, bw, bh, bh * 0.28, POP.white, { rim: 6, lw: 4 });
    Art.text(label, 0, 2, fs, main, { lw: Math.round(fs * 0.20), stroke: INK, shadow: false });
    if (win) {
      Art.sparkle(-bw / 2 - 4, -bh * 0.42, fs * 0.34, POP.yellow);
      Art.sparkle(bw / 2 + 8, bh * 0.34, fs * 0.28, POP.pink);
    }
    ctx.restore();

    // 星级
    const stars = win ? 3 : ok ? 2 : 0;
    const sy = H * 0.355, sr = Math.max(14, H * 0.042);
    for (let i = 0; i < 3; i++) {
      const sx = W / 2 + (i - 1) * sr * 2.9;
      const bob = Math.sin(t * 3 + i * 1.2) * 2.5;
      if (i < stars) {
        Art.star(sx, sy + bob, sr, POP.yellow);
        Art.sparkle(sx + sr * 0.6, sy - sr * 0.6 + bob, sr * 0.32, 'rgba(255,255,255,.95)');
      } else {
        Art.star(sx, sy, sr * 0.84, 'rgba(34,26,44,.10)');
      }
    }

    // 判定统计票据
    const sw = Math.min(W * 0.66, 640), sh = Math.max(92, H * 0.205);
    const sx0 = W / 2 - sw / 2, sy0 = H * 0.435;
    Art.sticker(sx0, sy0, sw, sh, 20, POP.white, { rim: 4, lw: 3, rot: -0.006 });
    const cols = [['PERFECT', r.perfect, '#e09a00'], ['GOOD', r.good, POP.green], ['MISS', r.miss, POP.red]];
    cols.forEach((c, i) => {
      const cx = sx0 + sw * (i + 0.5) / 3;
      Art.text(String(c[1]), cx, sy0 + sh * 0.40, Math.max(20, Math.round(H * 0.058)), POP.ink, { stroke: null, shadow: false, lw: 0 });
      Art.text(c[0], cx, sy0 + sh * 0.78, Math.max(10, Math.round(H * 0.022)), c[2], { stroke: null, shadow: false, lw: 0 });
      if (i > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(34,26,44,.28)'; ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath(); ctx.moveTo(sx0 + sw * i / 3, sy0 + sh * 0.20); ctx.lineTo(sx0 + sw * i / 3, sy0 + sh * 0.80); ctx.stroke();
        ctx.restore();
      }
    });

    // 连击 / 得分
    Art.text('最高连击  ' + r.maxCombo, W / 2, H * 0.70, Math.max(13, Math.round(H * 0.032)), POP.ink, { stroke: null, shadow: false, lw: 0 });
    const scSize = Math.max(22, Math.round(H * 0.058));
    Art.text('得分 ' + r.score, W / 2, H * 0.775, scSize, main, { lw: Math.round(scSize * 0.18), stroke: INK });

    // 节奏点 / 鼓励语
    if (r.pass) {
      const gtxt = '节奏点 +' + S.gain + ' ★';
      const gfs = Math.max(12, Math.round(H * 0.027));
      ctx.font = fontStr(gfs, 900);
      const gw = ctx.measureText(gtxt).width + 44, gh = Math.max(24, H * 0.052);
      const gx = W / 2 - gw / 2, gy = H * 0.825;
      Art.sticker(gx, gy, gw, gh, gh / 2, POP.green, { rim: 3, rot: 0.02, lw: 2.4 });
      Art.text(gtxt, W / 2, gy + gh / 2 + 1, gfs, '#fff', { lw: Math.round(gfs * 0.3), stroke: 'rgba(34,26,44,.55)', shadow: false, rot: 0.02 });
    } else {
      Art.text('再来一次，跟着鼓点！', W / 2, H * 0.855, Math.max(12, Math.round(H * 0.028)), main, { stroke: null, shadow: false, lw: 0 });
    }

    drawStartBtn(true);
  }

  return {
    S, O, btnBack, btnStart,
    onEnter() { S.phase = 'idle'; S.result = null; S.cues = []; S.songEv = []; S.drumEv = []; S.runtime = {}; S.hold = null; S.stars = []; if (O.onStart) O.onStart(S); if (O.onEnter) O.onEnter(S); },
    onInput, onHoldEnd, update, render: draw,
    start,
  };
}

globalThis.makeRH = makeRH;