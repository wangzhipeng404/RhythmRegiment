// ============================================================
//  关卡：正步 —— 抬腿更高、节拍更密、判定更严，漏拍栽跟头
// ============================================================

const Zhengbu = (function () {
  const theme = SOLDIER_THEME.player;
  const rh = makeRhythm({
    id: 'zhengbu', index: 2,
    title: '军训节奏 · 正步',
    subtitle: ['正步要求高抬腿、落地脆，判定严', '连击越高分倍率越高，稳住节拍别断连'],
    bpm: 90, maxBpm: 132,
    sliderMin: 70, sliderMax: 110, sliderStep: 5,
    total: 44, readySec: 4,
    perfectWin: 0.05, goodWin: 0.11, missReach: 0.34,
    comboPerSpeed: 6, bpmStep: 7,
    playerAnim: 'Walk', hitAnim: 'Kick_Right',
    segments: [
      { pct: 0.40, name: '主段', banner: '主 段 · 加把劲', color: '#ffe066', mult: 1.2, mood: 'smile' },
      { pct: 0.75, name: '高潮', banner: '高 潮 冲 刺！', color: '#ff9a3c', mult: 1.5, mood: 'sweat' },
    ],
  });

  rh.O.bgDraw = function (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0e1a12'); g.addColorStop(0.82, '#1a2a1a'); g.addColorStop(1, '#0c140c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const gy = Math.round(H * 0.82);
    ctx.strokeStyle = 'rgba(140,190,90,0.30)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  };

  rh.O.onBeat = function (b) { playSfx('shout' + ((b.index % 4) + 1)); };
  rh.O.onStart = function (st) { st.runtime = { stepT: 0, stagger: 0 }; };
  rh.O.onUpdate = function (dt) {
    const r = rh.S.runtime;
    if (r.stepT > 0) r.stepT += dt;
    if (r.stagger > 0) r.stagger += dt;
  };

  function judgeTap(t, st) {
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
      st.runtime.stepT = 0.001;
    } else if (g === 'good') {
      target.judged = 'good'; st.stats.good++;
      rh.comboUp(); rh.showJudge('GOOD', '#9acd32');
      st.runtime.stepT = 0.001;
    } else {
      target.judged = 'miss'; st.stats.miss++;
      rh.resetCombo(); rh.showJudge('MISS', '#ff5555');
      st.runtime.stagger = 0.001;
    }
  }
  rh.O.onInput = function (p, lane, t, st) { judgeTap(t, st); };
  rh.O.onMissBeat = function (b) { rh.S.runtime.stagger = 0.001; };

  rh.O.onDraw = function (ctx) {
    if (rh.stage3D()) return;   // 3D 舞台接管角色
    const r = rh.S.runtime;
    const x = W * 0.42, gy = Math.round(H * 0.82);
    const stepP = r.stepT > 0 ? Math.sin(Math.min(1, r.stepT / 0.26) * Math.PI) : 0;
    const stag = r.stagger > 0 ? Math.sin(Math.min(1, r.stagger / 0.5) * Math.PI) : 0;
    const hipY = gy - 52, shY = gy - 94, headCY = gy - 120, headR = 15;

    Soldier.shadow(x, gy, 22);
    if (stag > 0) {
      ctx.save();
      ctx.translate(x, gy - 46); ctx.rotate(0.5 * stag); ctx.translate(-x, -(gy - 46));
    }
    Soldier.leg(x, hipY, 0.15, 52, theme);
    Soldier.leg(x, hipY, 0.9 * stepP + 0.1, 52, theme);
    Soldier.torso(x, hipY, shY, theme);
    Soldier.arm(x + 4, shY, -0.5 * stepP - 0.2, 38, theme.dark);
    Soldier.arm(x + 4, shY, 0.5 * stepP + 0.2, 38, theme.body);
    const face = stag > 0.2 ? '😵' : (stepP > 0.4 ? '😄' : '😎');
    Soldier.head(x + 6, headCY, headR, theme, face);
    if (stag > 0) ctx.restore();
    Soldier.marker(x + 6, headCY - headR * 2.5);
  };

  return {
    onEnter() {
      rh.S.phase = 'idle'; rh.S.result = null; rh.S.queue = []; rh.S.runtime = {};
      // 3D 训练场：正步 = 稍高机位正面偏侧，看队列
      rh.stage({ count: 5, camera: { side: [3.0, 1.0, -0.8], front: [0, 0.9, 3.6], look: [0, 0.6, -1.2] } });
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
  const lv = getLevel('zhengbu');
  if (lv) lv.impl = Zhengbu;
})();
