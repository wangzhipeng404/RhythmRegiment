// ============================================================
//  关卡：左 / 右转 —— 轨道分左右两列，按口令点左半边或右半边
// ============================================================

const Zhuan = (function () {
  const theme = SOLDIER_THEME.player;
  const rh = makeRhythm({
    id: 'zhuan', index: 5,
    title: '军训节奏 · 左 / 右转',
    subtitle: ['音符分上下两行，上=左、下=右', '点错方向会断连扣分，连击越高倍率越高'],
    bpm: 84, maxBpm: 128,
    sliderMin: 70, sliderMax: 105, sliderStep: 5,
    total: 40, readySec: 4,
    perfectWin: 0.06, goodWin: 0.13, missReach: 0.36,
    comboPerSpeed: 7, bpmStep: 6,
    playerAnim: 'Idle_Neutral', hitAnim: 'Punch_Right',
    trackLanes: 2,
    decoyEvery: 6, decoyStart: 14,
    segments: [
      { pct: 0.70, name: '快转', banner: '转 速 提 升！', color: '#ff9a3c', mult: 1.5, mood: 'sweat' },
    ],
  });

  rh.O.bgDraw = function (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0f1c12'); g.addColorStop(0.82, '#1a2a1a'); g.addColorStop(1, '#0c140c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const gy = Math.round(H * 0.82);
    ctx.strokeStyle = 'rgba(140,190,90,0.30)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  };

  rh.O.onStart = function (st) { st.runtime = { turn: 0, turnT: 0, dir: 0 }; };
  rh.O.onUpdate = function (dt) {
    const r = rh.S.runtime;
    if (r.turnT > 0) r.turnT -= dt;
  };

  rh.O.onBeat = function (b) {
    playSfx(b.lane === 0 ? 'shout2' : 'shout3');
    const r = rh.S.runtime;
    r.dir = b.lane === 0 ? -1 : 1;
    r.turnT = 0.3;
  };

  rh.O.onInput = function (p, lane, t, st) {
    let target = null, minDist = Infinity;
    for (const b of st.queue) {
      if (b.isReady || b.judged) continue;
      const d = Math.abs(b.time - t);
      if (d < minDist) { minDist = d; target = b; }
    }
    if (!target || minDist > rh.O.missReach) return;
    const wrong = target.lane !== lane;
    const g = rh.judgeAnchor(t, target);
    if (wrong) {
      target.judged = 'miss'; st.stats.miss++;
      rh.resetCombo(); rh.showJudge('转反了！', '#ff5555');
    } else if (g === 'perfect') {
      target.judged = 'perfect'; st.stats.perfect++;
      st.runtime.turnT = 0.3; st.runtime.dir = target.lane === 0 ? -1 : 1;
      if (rh.stage3D()) rh.stagePlay(st.runtime.dir < 0 ? 'Punch_Left' : 'Punch_Right');
      rh.comboUp(); rh.showJudge('PERFECT', '#ffe066');
    } else if (g === 'good') {
      target.judged = 'good'; st.stats.good++;
      st.runtime.turnT = 0.3; st.runtime.dir = target.lane === 0 ? -1 : 1;
      if (rh.stage3D()) rh.stagePlay(st.runtime.dir < 0 ? 'Punch_Left' : 'Punch_Right');
      rh.comboUp(); rh.showJudge('GOOD', '#9acd32');
    } else {
      target.judged = 'miss'; st.stats.miss++;
      rh.resetCombo(); rh.showJudge('MISS', '#ff5555');
    }
  };

  rh.O.onDraw = function (ctx) {
    const r = rh.S.runtime;
    const x = W * 0.42, gy = Math.round(H * 0.82);
    const hipY = gy - 52, shY = gy - 94, headCY = gy - 120, headR = 15;
    if (!rh.stage3D()) {
    // 转向
    const yaw = r.turnT > 0 ? r.dir * Math.sin((1 - r.turnT / 0.3) * Math.PI) * 0.6 : 0;
    const stepP = r.turnT > 0 ? Math.sin((1 - r.turnT / 0.3) * Math.PI) : 0;
    const lean = yaw * 0.5;

    ctx.save();
    ctx.translate(x, gy - 50); ctx.rotate(lean); ctx.translate(-x, -(gy - 50));
    Soldier.shadow(x, gy - 50, 22);
    Soldier.leg(x, hipY, -stepP * 0.5 + lean, 52, theme);
    Soldier.leg(x, hipY, stepP * 0.5 + lean, 52, theme);
    Soldier.torso(x, hipY, shY, theme);
    // 转身时手抬起指方向
    Soldier.arm(x + 4, shY, -1.1 * (r.dir >= 0 ? 1 : 0.3) + lean, 38, theme.dark);
    Soldier.arm(x + 4, shY, 1.1 * (r.dir < 0 ? 1 : 0.3) + lean, 38, theme.body);
    Soldier.head(x + yaw * 8, headCY, headR, theme, r.turnT > 0 ? '😯' : '🙂');
    ctx.restore();
    Soldier.marker(x, headCY - headR * 2.5);
    }

    // 左右提示
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = `bold ${Math.max(14, Math.round(H * 0.038))}px sans-serif`;
    if (r.turnT > 0 && r.dir === -1) { ctx.fillStyle = '#8fd14f'; ctx.fillText('◀ 左转', W * 0.30, H * 0.24); }
    else if (r.turnT > 0 && r.dir === 1) { ctx.fillStyle = '#8fd14f'; ctx.fillText('右转 ▶', W * 0.70, H * 0.24); }
  };

  return {
    onEnter() {
      rh.S.phase = 'idle'; rh.S.result = null; rh.S.queue = []; rh.S.runtime = {};
      rh.stage({ count: 5, playerAnim: 'Idle_Neutral', npcAnim: 'Idle_Neutral',
        camera: { side: [2.9, 0.75, -0.9], front: [0, 0.7, 3.5], look: [0, 0.55, -1.3] } });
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
  const lv = getLevel('zhuan');
  if (lv) lv.impl = Zhuan;
})();
