// ============================================================
//  关卡：拉歌 —— 跟着军歌长短音按住、松手（长按音符）
//  音符是一条"长条"，在起点按住、到终点松手即为 PERFECT
// ============================================================

const Lage = (function () {
  const theme = SOLDIER_THEME.player;
  // 一段简单旋律：len = 音符长度（拍数）。0 = 休止
  const MELODY = [2, 0, 1, 1, 2, 0, 1, 1, 1, 1, 2, 2, 0, 1, 1, 1, 0, 2, 1, 1, 2, 0, 1, 1];
  const rh = makeRhythm({
    id: 'lage', index: 8,
    title: '军训节奏 · 拉歌',
    subtitle: ['跟着旋律按住音符条，到长条末尾再松手', '起止越准分越高，唱砸会断连扣分'],
    bpm: 76, maxBpm: 100,
    sliderMin: 60, sliderMax: 90, sliderStep: 5,
    total: 64, readySec: 4,
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.36,
    comboPerSpeed: 10, bpmStep: 4,
    playMode: 'hold',
    noNotes: true,
  });

  rh.O.bgDraw = function (ctx) {
    // 黄昏拉歌场景（用生成图）
    const img = Lage._bg;
    if (img) {
      const iw = img.width || W, ih = img.height || H;
      const s = Math.max(W / iw, H / ih);
      ctx.drawImage(img, (W - iw * s) / 2, (H - ih * s) / 2, iw * s, ih * s);
      ctx.fillStyle = 'rgba(10,10,20,.28)'; ctx.fillRect(0, 0, W, H);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#2a2040'); g.addColorStop(0.6, '#5a3a4a'); g.addColorStop(1, '#1a1420');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
  };

  // 用旋律填充每拍：len>0 的拍为可长按音符起点，其余为 skip 尾巴/休止
  rh.O.onQueue = function (b, idx, st) {
    const m = MELODY[idx % MELODY.length];
    if (m > 0) {
      b.meta = { len: m };
    } else {
      b.meta = { skip: true };
    }
    if (m > 0) st.judgedCount = (st.judgedCount || 0) + 1;
  };

  rh.O.onStart = function (st) { st.runtime = { singT: 0, note: null }; };
  rh.O.onUpdate = function (dt) {
    const r = rh.S.runtime;
    if (r.singT > 0) r.singT += dt;
    // 3D：正在唱→挥手打拍，否则待机
    if (rh.stage3D()) {
      const a = r.note ? 'Wave' : 'Idle_Neutral';
      if (r._pAnim !== a) { r._pAnim = a; rh.stagePlay(a); }
    }
  };

  rh.O.onBeat = function (b) {
    if (b.meta && b.meta.len) playSfx('shout' + (1 + (b.index % 4)));
  };

  rh.O.onHoldStart = function (beat, p, t, st) {
    const dur = beat.meta.len * (60 / st.bpm);
    // 起音判定：进圈时机（锚定到起始口号音结束后）
    const g = rh.judgeAnchor(t, beat);
    if (g === 'perfect') beat.meta.startGrade = 'perfect';
    else if (g === 'good') beat.meta.startGrade = 'good';
    else beat.meta.startGrade = 'miss';
    st.runtime.note = beat;
    st.runtime.singT = 0;
  };

  rh.O.onHoldEnd = function (st) {
    const beat = st.runtime.note;
    if (!beat || beat.judged) { st.runtime.note = null; return; }
    const dur = beat.meta.len * (60 / st.bpm);
    const endT = beat.time + dur;
    const rel = nowSec();
    const ad = Math.abs(rel - endT);
    // 收尾越接近长条末尾越准
    const sg = beat.meta.startGrade;
    let grade;
    if (ad <= rh.O.goodWin && sg !== 'miss') grade = (ad <= rh.O.perfectWin) ? 'perfect' : 'good';
    else grade = (sg === 'miss') ? 'miss' : 'good';
    beat.judged = grade;
    if (grade === 'perfect') { st.stats.perfect++; rh.comboUp(); rh.showJudge('PERFECT', '#ffe066'); }
    else if (grade === 'good') { st.stats.good++; rh.comboUp(); rh.showJudge('GOOD', '#9acd32'); }
    else { st.stats.miss++; rh.resetCombo(); rh.showJudge('MISS', '#ff5555'); }
    st.runtime.note = null;
    st.runtime.singT = 0;
  };

  rh.O.onDraw = function (ctx, st, t) {
    const T = rh.T, lead = rh.O.leadBeats * (60 / st.bpm);
    const y = T.y, x0 = T.x0, x1 = T.x1;

    ctx.save();
    roundRect(x0 - T.padX, y - T.padY, (x1 - x0) + T.padX + 30, T.padY * 2, 14); ctx.clip();
    for (const b of st.queue) {
      if (b.meta && b.meta.skip) continue;
      if (b.judged === 'skip') continue;
      const len = b.meta.len;
      const startPx = x0 + ((b.time - t) / lead) * (x1 - x0);
      const beatPx = (x1 - x0) / lead;
      const endPx = startPx - len * beatPx;
      const left = Math.min(startPx, endPx), right = Math.max(startPx, endPx);
      if (right < x0 - 100 || left > x1 + 80) continue;

      const holding = st.runtime.note === b;
      let fill = 0.5;
      if (holding) {
        const dur = len * (60 / st.bpm);
        fill = Math.max(0, Math.min(1, (st.runtime.singT / dur)));
      }
      // 音符条底
      ctx.globalAlpha = b.judged ? 0.4 : 1;
      ctx.fillStyle = b.judged === 'perfect' ? '#ffe066' : (b.judged === 'good' ? '#9acd32' : (b.judged === 'miss' ? '#ff5555' : '#4a6a3a'));
      roundRect(left, y - 10, right - left, 20, 10); ctx.fill();
      // 已唱进度
      if (holding) {
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = '#fff8d0';
        roundRect(left, y - 6, (right - left) * fill, 12, 6); ctx.fill();
      }
      // 起音圈
      ctx.globalAlpha = 1;
      ctx.beginPath(); ctx.arc(startPx, y, 12, 0, Math.PI * 2);
      ctx.fillStyle = holding ? '#ffd166' : '#c8e08a'; ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    // 唱歌士兵
    const x = W * 0.42, gy = Math.round(H * 0.82);
    const singing = st.runtime.note !== null;
    const hipY = gy - 52, shY = gy - 94, headCY = gy - 120, headR = 15;
    const sway = singing ? Math.sin(st.runtime.singT * 6) * 0.12 : 0;
    if (!rh.stage3D()) {
    Soldier.shadow(x, gy, 22);
    Soldier.leg(x, hipY, -0.05 + sway, 52, theme);
    Soldier.leg(x, hipY, 0.05 + sway, 52, theme);
    Soldier.torso(x, hipY, shY, theme);
    Soldier.arm(x - 8, shY, singing ? -0.9 : 0.12, 38, theme.dark);   // 举拳
    Soldier.arm(x + 10, shY, singing ? -1.1 : 0.12, 38, theme.body);
    Soldier.head(x + sway * 6, headCY, headR, theme, singing ? '🎤' : '🙂');
    Soldier.marker(x, headCY - headR * 2.5);
    }
  };

  return {
    onEnter() {
      rh.S.phase = 'idle'; rh.S.result = null; rh.S.queue = []; rh.S.runtime = {}; rh.S.judgedCount = 0;
      rh.stage({ count: 5, playerAnim: 'Idle_Neutral', npcAnim: 'Walk',
        camera: { side: [2.7, 0.78, -0.7], front: [0, 0.72, 3.3], look: [0, 0.55, -1.3] } });
      if (!Lage._bg) {
        const im = wx.createImage();
        im.src = 'images/song_bg.png';
        im.onload = () => { Lage._bg = im; };
        im.onerror = () => { Lage._bg = null; };
      }
    },
    onInput: rh.onInput,
    onHoldEnd: rh.onHoldEnd,
    render: rh.draw,
    update: rh.update,
    S: rh.S,
  };
})();

// 注册到科目登记表
(function register() {
  const lv = getLevel('lage');
  if (lv) lv.impl = Lage;
})();
