// ============================================================
//  关卡：跑步走 —— 高速连续点击，掉队就断连
// ============================================================

const Paobu = (function () {
  const theme = SOLDIER_THEME.player;
  const rh = makeRhythm({
    id: 'paobu', index: 3,
    title: '军训节奏 · 跑步走',
    subtitle: ['跟上快节奏，持续点击别掉队', '连击越高越快；看到红 X 忍住别点，乱点断连'],
    bpm: 100, maxBpm: 150,
    sliderMin: 80, sliderMax: 120, sliderStep: 5,
    total: 48, readySec: 3,
    perfectWin: 0.06, goodWin: 0.13, missReach: 0.40,
    comboPerSpeed: 6, bpmStep: 8,
    playerAnim: 'Run', hitAnim: 'Run',
    decoyEvery: 7, decoyStart: 16,
    segments: [
      { pct: 0.45, name: '提速', banner: '加 速 跑！', color: '#ffe066', mult: 1.2, mood: 'smile' },
      { pct: 0.78, name: '冲刺', banner: '最 后 冲 刺！', color: '#ff9a3c', mult: 1.5, mood: 'sweat' },
    ],
  });

  rh.O.bgDraw = function (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0c1810'); g.addColorStop(0.82, '#16241a'); g.addColorStop(1, '#0a120c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const t = nowSec();
    ctx.strokeStyle = 'rgba(150,200,110,0.12)'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      const yy = H * (0.2 + i * 0.06);
      const off = (t * 400 + i * 90) % (W + 200) - 100;
      ctx.beginPath(); ctx.moveTo(W - off, yy); ctx.lineTo(W - off - 70, yy); ctx.stroke();
    }
    const gy = Math.round(H * 0.82);
    ctx.strokeStyle = 'rgba(140,190,90,0.30)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  };

  rh.O.onBeat = function (b) { playSfx('shout' + ((b.index % 4) + 1)); };
  rh.O.onStart = function (st) { st.runtime = { runT: 0, missFlash: 0 }; };
  rh.O.onUpdate = function (dt) {
    const r = rh.S.runtime;
    r.runT += dt;
    if (r.missFlash > 0) r.missFlash -= dt;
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
    } else if (g === 'good') {
      target.judged = 'good'; st.stats.good++;
      rh.comboUp(); rh.showJudge('GOOD', '#9acd32');
    } else {
      target.judged = 'miss'; st.stats.miss++;
      rh.resetCombo(); rh.showJudge('MISS', '#ff5555');
      st.runtime.missFlash = 0.6;
    }
  }
  rh.O.onInput = function (p, lane, t, st) { judgeTap(t, st); };
  rh.O.onMissBeat = function (b) { rh.S.runtime.missFlash = 0.6; };

  rh.O.onDraw = function (ctx) {
    if (rh.stage3D()) return;   // 3D 舞台接管角色
    const r = rh.S.runtime;
    const x = W * 0.42, gy = Math.round(H * 0.82);
    const spd = (rh.S.bpm - 80) / 70;
    const bob = Math.sin(r.runT * 14) * 5 * (1 - spd * 0.3);
    const missDip = r.missFlash > 0 ? Math.sin((1 - r.missFlash / 0.6) * Math.PI) : 0;
    const lean = 0.25 + 0.2 * spd - missDip * 0.3;

    ctx.save();
    ctx.translate(x, gy - 50); ctx.rotate(lean); ctx.translate(-x, -(gy - 50)); ctx.translate(0, bob);
    const hipY = gy - 52 + bob, shY = gy - 92 + bob, headCY = gy - 118 + bob, headR = 15;
    Soldier.shadow(x, gy - bob, 24);
    const legPhase = r.runT * 16, legA = Math.sin(legPhase) * 0.8;
    Soldier.leg(x, hipY, -legA, 50, theme);
    Soldier.leg(x, hipY, legA, 50, theme);
    Soldier.torso(x, hipY, shY, theme);
    Soldier.arm(x + 4, shY, legA * 0.8 + 0.3, 38, theme.dark);
    Soldier.arm(x + 4, shY, -legA * 0.8 - 0.3, 38, theme.body);
    const face = r.missFlash > 0 ? '😖' : (spd > 0.6 ? '😤' : '😅');
    Soldier.head(x + 8, headCY, headR, theme, face);
    ctx.restore();
    Soldier.marker(x + 8, headCY - headR * 2.5);
  };

  return {
    onEnter() {
      rh.S.phase = 'idle'; rh.S.result = null; rh.S.queue = []; rh.S.runtime = {};
      rh.stage({ count: 5, playerAnim: 'Run', npcAnim: 'Run',
        camera: { side: [2.6, 0.7, -0.4], front: [0, 0.66, 3.2], look: [0, 0.5, -1.3] } });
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
  const lv = getLevel('paobu');
  if (lv) lv.impl = Paobu;
})();
