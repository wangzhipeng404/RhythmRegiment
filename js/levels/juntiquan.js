// ============================================================
//  关卡：军体拳 —— 每拍出现一个方向（上/下/左/右），
//  在节拍点到达时点屏幕对应方位，按对方向才得分
// ============================================================

const Juntiquan = (function () {
  const theme = SOLDIER_THEME.player;
  const DIRS = ['上', '下', '左', '右'];
  const DIR_ICON = { 上: '↑', 下: '↓', 左: '←', 右: '→' };
  const rh = makeRhythm({
    id: 'juntiquan', index: 7,
    title: '军训节奏 · 军体拳',
    subtitle: ['跟着出现的方向出拳：↑↓←→', '出拳又快又准，连击越高分倍率越高'],
    bpm: 90, maxBpm: 140,
    sliderMin: 75, sliderMax: 115, sliderStep: 5,
    total: 40, readySec: 4,
    perfectWin: 0.06, goodWin: 0.13, missReach: 0.34,
    comboPerSpeed: 5, bpmStep: 7,
    decoyEvery: 8, decoyStart: 16,
    playerAnim: 'Idle_Neutral', hitAnim: 'Punch_Right',
    segments: [
      { pct: 0.72, name: '连招', banner: '连 招 输 出！', color: '#ff9a3c', mult: 1.5, mood: 'sweat' },
    ],
  });

  rh.O.bgDraw = function (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#12180f'); g.addColorStop(0.82, '#1c2415'); g.addColorStop(1, '#0d120b');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const gy = Math.round(H * 0.82);
    ctx.strokeStyle = 'rgba(180,190,110,0.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  };

  // 每拍分配一个方向
  rh.O.onQueue = function (b, idx, st) { b.meta = DIRS[(idx + ((idx >> 2) & 1)) % 4]; };

  rh.O.onStart = function (st) { st.runtime = { punch: 0, punchDir: null }; };
  rh.O.onUpdate = function (dt) {
    const r = rh.S.runtime;
    if (r.punch > 0) r.punch -= dt;
  };

  rh.O.onBeat = function (b) { playSfx(b.meta === '上' || b.meta === '右' ? 'shout1' : 'shout4'); };

  // 根据点击位置判定方位（以屏幕中心为基准，取最近的边）
  function tapDir(p) {
    const nx = p.x / W - 0.5, ny = p.y / H - 0.5;
    if (Math.abs(nx) > Math.abs(ny)) return nx > 0 ? '右' : '左';
    return ny > 0 ? '下' : '上';
  }

  rh.O.onInput = function (p, lane, t, st) {
    let target = null, minDist = Infinity;
    for (const b of st.queue) {
      if (b.isReady || b.judged) continue;
      const d = Math.abs(b.time - t);
      if (d < minDist) { minDist = d; target = b; }
    }
    if (!target || minDist > rh.O.missReach) return;
    const d = tapDir(p);
    if (d !== target.meta) {
      target.judged = 'miss'; st.stats.miss++;
      rh.resetCombo(); rh.showJudge('方向错！', '#ff5555');
      return;
    }
    const g = rh.judgeAnchor(t, target);
    st.runtime.punch = 0.28; st.runtime.punchDir = d;
    if (rh.stage3D() && (g === 'perfect' || g === 'good')) {
      const A = { 上: 'Kick_Right', 下: 'Kick_Left', 左: 'Punch_Left', 右: 'Punch_Right' };
      if (A[d]) rh.stagePlay(A[d]);
    }
    if (g === 'perfect') {
      target.judged = 'perfect'; st.stats.perfect++;
      rh.comboUp(); rh.showJudge('PERFECT', '#ffe066');
    } else if (g === 'good') {
      target.judged = 'good'; st.stats.good++;
      rh.comboUp(); rh.showJudge('GOOD', '#9acd32');
    } else {
      target.judged = 'miss'; st.stats.miss++;
      rh.resetCombo(); rh.showJudge('MISS', '#ff5555');
    }
  };

  rh.O.onDraw = function (ctx, st, t) {
    const r = rh.S.runtime;
    const x = W * 0.42, gy = Math.round(H * 0.82);

    // 找最近的未判定拍作为当前目标方向
    let tgt = null;
    for (const b of st.queue) {
      if (b.isReady || b.judged) continue;
      if (b.time - t < 1.2) { tgt = b; break; }
    }

    const hipY = gy - 52, shY = gy - 94, headCY = gy - 120, headR = 15;
    const punchP = r.punch > 0 ? Math.sin((1 - r.punch / 0.28) * Math.PI) : 0;
    // 出拳手臂角度
    let fAng = 0.3, fDir = 1;
    if (r.punchDir === '上') { fAng = -1.5; fDir = 1; }
    else if (r.punchDir === '下') { fAng = 0.9; fDir = 1; }
    else if (r.punchDir === '左') { fAng = -0.9; fDir = -1; }
    else if (r.punchDir === '右') { fAng = 0.6; fDir = 1; }

    if (!rh.stage3D()) {
    Soldier.shadow(x, gy, 22);
    Soldier.leg(x, hipY, -0.1, 52, theme);
    Soldier.leg(x, hipY, 0.25, 52, theme);
    Soldier.torso(x, hipY, shY, theme);
    Soldier.arm(x + 4, shY, fAng * punchP + 0.2, 38 + punchP * 6, theme.body);
    Soldier.arm(x - 6, shY, -0.2, 38, theme.dark);
    Soldier.head(x + 4, headCY, headR, theme, r.punch > 0 ? '😤' : '🙂');
    Soldier.marker(x + 4, headCY - headR * 2.5);
    }

    // 大方向提示
    if (tgt && !tgt.isReady) {
      const d = tgt.meta;
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const pulse = 0.8 + Math.sin(t * 8) * 0.2;
      ctx.font = `bold ${Math.round(H * 0.22 * pulse)}px sans-serif`;
      ctx.lineWidth = 10; ctx.strokeStyle = 'rgba(0,0,0,.5)';
      ctx.strokeText(DIR_ICON[d], W * 0.72, H * 0.30);
      ctx.fillStyle = '#ffe066';
      ctx.fillText(DIR_ICON[d], W * 0.72, H * 0.30);
      ctx.font = `bold ${Math.max(16, Math.round(H * 0.04))}px sans-serif`;
      ctx.fillStyle = '#f4f8e8';
      ctx.fillText(d, W * 0.72, H * 0.30 + H * 0.14);
      ctx.restore();
    }
  };

  return {
    onEnter() {
      rh.S.phase = 'idle'; rh.S.result = null; rh.S.queue = []; rh.S.runtime = {};
      rh.stage({ count: 5, playerAnim: 'Idle_Neutral', npcAnim: 'Idle_Neutral',
        camera: { side: [2.8, 0.8, -0.7], front: [0, 0.74, 3.3], look: [0, 0.55, -1.3] } });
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
  const lv = getLevel('juntiquan');
  if (lv) lv.impl = Juntiquan;
})();
