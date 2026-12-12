// ============================================================
//  关卡：齐步走 —— 听口号"一二三四"，在口号结束后点击跟队
//  与其它科目共用 makeRhythm 核心（节拍/判定/连击/计分/结算/UI 一致）
//  特色：3D 队列行进；漏拍会被"踢得滚一圈"(Roll)，踩点稳住
// ============================================================

const Qibuzou = (function () {
  const rh = makeRhythm({
    id: 'qibuzou', index: 1,
    title: '军训节奏 · 齐步走',
    subtitle: ['听口号"一二三四"，口号一结束就点，跟住队伍', '连击越高分倍率越高；踩错点会被后面的人踢得滚一圈'],
    bpm: 80, maxBpm: 140,
    sliderMin: 60, sliderMax: 120, sliderStep: 5,
    total: 40, readySec: 4,
    perfectWin: 0.06, goodWin: 0.13, missReach: 0.38,
    comboPerSpeed: 8, bpmStep: 6,
    playerAnim: 'Walk', hitAnim: 'Walk',
    segments: [
      { pct: 0.70, name: '高潮', banner: '加 快 行 进！', color: '#ff9a3c', mult: 1.5, mood: 'sweat' },
    ],
  });

  rh.O.onEnter = function () {
    rh.S.phase = 'idle'; rh.S.result = null; rh.S.queue = []; rh.S.runtime = {};
    rh.stage({ count: 5, playerAnim: 'Walk', npcAnim: 'Walk',
      camera: { side: [2.8, 0.85, -0.7], front: [0, 0.72, 3.5], look: [0, 0.55, -1.3] } });
  };

  rh.O.bgDraw = function (ctx) {
    // 仅回退 2D 时用到的操场背景
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0d1710'); g.addColorStop(1, '#1a2a1a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const gy = Math.round(H * 0.82);
    ctx.strokeStyle = 'rgba(140,190,90,0.30)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  };

  rh.O.onStart = function (st) { st.runtime = { rollT: 0 }; };
  rh.O.onUpdate = function (dt) {
    const r = rh.S.runtime;
    if (r.rollT > 0) r.rollT -= dt;
  };

  rh.O.onBeat = function (b) { playSfx('shout' + ((b.index % 4) + 1)); };

  rh.O.onInput = function (p, lane, t, st) {
    let target = null, minDist = Infinity;
    for (const b of st.queue) {
      if (b.isReady || b.judged) continue;
      const d = Math.abs(b.time - t);
      if (d < minDist) { minDist = d; target = b; }
    }
    if (!target || minDist > rh.O.missReach) return;
    const g = rh.judgeAnchor(t, target);
    if (g === 'perfect') {
      target.judged = 'perfect'; st.stats.perfect++;
      rh.comboUp(); rh.showJudge('PERFECT', '#ffe066');
    } else if (g === 'good') {
      target.judged = 'good'; st.stats.good++;
      rh.comboUp(); rh.showJudge('GOOD', '#9acd32');
    } else {
      target.judged = 'miss'; st.stats.miss++;
      rh.resetCombo(); rh.showJudge('MISS', '#ff5555');
      st.runtime.rollT = 0.4;
      if (rh.stage3D()) rh.stagePlay('Roll');   // 踩错点：滚一圈
    }
  };
  rh.O.onMissBeat = function (b) {
    rh.S.runtime.rollT = 0.4;
    if (rh.stage3D()) rh.stagePlay('Roll');
  };

  // 2D 回退时的主角（朝右行进）；3D 下跳过
  rh.O.onDraw = function (ctx, st, t) {
    if (rh.stage3D()) return;
    const theme = SOLDIER_THEME.player;
    const x = W * 0.42, gy = Math.round(H * 0.82);
    const rollP = st.runtime.rollT > 0 ? Math.sin((1 - st.runtime.rollT / 0.4) * Math.PI) : 0;
    const stepP = Math.sin(t * (60 / rh.S.bpm) * Math.PI) * 0.5;
    const hipY = gy - 52, shY = gy - 94, headCY = gy - 120, headR = 15;
    Soldier.shadow(x, gy, 22);
    if (rollP > 0) { ctx.save(); ctx.translate(x, gy - 42); ctx.rotate(rollP * Math.PI * 2); ctx.translate(-x, -(gy - 42)); }
    Soldier.leg(x, hipY, -0.55 * stepP, 52, theme);
    Soldier.leg(x, hipY, 0.55 * stepP, 52, theme);
    Soldier.torso(x, hipY, shY, theme);
    Soldier.arm(x - 10, shY, 0.5 * stepP + 0.1, 38, theme.dark);
    Soldier.arm(x + 10, shY, -0.5 * stepP - 0.1, 38, theme.body);
    Soldier.head(x, headCY, headR, theme, rollP > 0.2 ? '😵' : '🙂');
    if (rollP > 0) ctx.restore();
    Soldier.marker(x, headCY - headR * 2.5);
  };

  return {
    onEnter: rh.O.onEnter,
    onInput: rh.onInput,
    onHoldEnd: rh.onHoldEnd,
    render: rh.draw,
    update: rh.update,
    S: rh.S,
  };
})();

// 注册到科目登记表
(function register() {
  const lv = getLevel('qibuzou');
  if (lv) lv.impl = Qibuzou;
})();
