// ============================================================
//  关卡：立定 —— 一直点着跑，口令一响立刻停手屏息
//  前段跑（点拍），后段"立定"（不能点，点错扣分，稳住得满分）
// ============================================================

const Liding = (function () {
  const theme = SOLDIER_THEME.player;
  const RUN = 24; // 前 24 拍跑，之后立定
  const rh = makeRhythm({
    id: 'liding', index: 4,
    title: '军训节奏 · 立定',
    subtitle: ['前面跟着节拍点，听口令"立定"后立刻停手', '立定后稳住别动，乱点或漏拍都会断连扣分'],
    bpm: 84, maxBpm: 120,
    sliderMin: 70, sliderMax: 100, sliderStep: 5,
    total: 40, readySec: 4,
    perfectWin: 0.06, goodWin: 0.13, missReach: 0.38,
    comboPerSpeed: 8, bpmStep: 6,
  });

  rh.O.bgDraw = function (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0f1c12'); g.addColorStop(0.82, '#1a2a1a'); g.addColorStop(1, '#0c140c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const gy = Math.round(H * 0.82);
    ctx.strokeStyle = 'rgba(140,190,90,0.30)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  };

  rh.O.onStart = function (st) { st.runtime = { running: true, frozen: false, frozenMiss: false, stepT: 0, holdT: 0 }; };
  rh.O.onUpdate = function (dt) {
    const r = rh.S.runtime;
    if (r.running) { if (r.stepT > 0) r.stepT += dt; }
    else { r.holdT += dt; }
    // 3D：跑→整队走；立定→整队定住
    if (rh.stage3D()) {
      const a = r.running ? 'Walk' : 'Idle_Neutral';
      if (r._npcAnim !== a) { r._npcAnim = a; rh.stageNpc(a); rh.stagePlay(a); }
    }
  };

  rh.O.isTappable = function (b) { return b.index < RUN; };

  rh.O.onBeat = function (b, t, st) {
    if (b.index < RUN) {
      playSfx('shout' + ((b.index % 4) + 1));
    } else {
      const r = st.runtime;
      if (!r.frozen) {
        r.frozen = true; r.running = false;
        b.judged = 'perfect'; st.stats.perfect++;
        rh.showBanner('立 定！屏 住', '#ffe066', 1.6);
        playSfx('shout4');
      } else {
        // 稳住没动 → 每一拍满分；动过则这拍记失误
        b.judged = r.frozenMiss ? 'miss' : 'perfect';
        if (r.frozenMiss) { st.stats.miss++; } else { st.stats.perfect++; }
      }
    }
  };

  function judgeRun(t, st) {
    let target = null, minDist = Infinity;
    for (const b of st.queue) {
      if (b.isReady || b.judged || b.index >= RUN) continue;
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
    }
  }

  rh.O.onInput = function (p, lane, t, st) {
    const r = st.runtime;
    if (r.frozen) {
      st.stats.miss++; st.combo = 0; r.frozenMiss = true;
      rh.showJudge('没停住！', '#ff5555');
      return;
    }
    judgeRun(t, st);
  };
  rh.O.onMissBeat = function (b) { /* 跑段漏拍已由判定处理 */ };

  rh.O.onDraw = function (ctx) {
    const r = rh.S.runtime;
    const x = W * 0.42, gy = Math.round(H * 0.82);
    const stepP = r.running && r.stepT > 0 ? Math.sin(Math.min(1, r.stepT / 0.26) * Math.PI) : 0;
    const hipY = gy - 52, shY = gy - 94, headCY = gy - 120, headR = 15;
    if (!rh.stage3D()) {
    Soldier.shadow(x, gy, 22);
    if (r.frozen) {
      // 立正：身体笔直
      Soldier.leg(x - 2, hipY, -0.04, 52, theme);
      Soldier.leg(x + 2, hipY, 0.04, 52, theme);
      Soldier.torso(x, hipY, shY, theme);
      Soldier.arm(x - 10, shY, -0.10, 38, theme.dark);
      Soldier.arm(x + 10, shY, 0.10, 38, theme.body);
      Soldier.head(x, headCY, headR, theme, r.frozenMiss ? '😱' : '😐');
    } else {
      Soldier.leg(x, hipY, -stepP * 0.6, 52, theme);
      Soldier.leg(x, hipY, stepP * 0.6, 52, theme);
      Soldier.torso(x, hipY, shY, theme);
      Soldier.arm(x + 4, shY, stepP * 0.5 - 0.2, 38, theme.dark);
      Soldier.arm(x + 4, shY, -stepP * 0.5 + 0.2, 38, theme.body);
      Soldier.head(x, headCY, headR, theme, '🙂');
    }
    Soldier.marker(x, headCY - headR * 2.5);
    }

    // 立定提示
    if (r.frozen) {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `bold ${Math.max(18, Math.round(H * 0.05))}px sans-serif`;
      ctx.fillStyle = r.frozenMiss ? '#ff5555' : '#ffe066';
      ctx.fillText(r.frozenMiss ? '！动 了' : '站 稳', W * 0.72, H * 0.30);
    }
  };

  return {
    onEnter() {
      rh.S.phase = 'idle'; rh.S.result = null; rh.S.queue = []; rh.S.runtime = {};
      rh.stage({ count: 5, camera: { side: [2.8, 0.85, -0.6], front: [0, 0.72, 3.4], look: [0, 0.55, -1.3] } });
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
  const lv = getLevel('liding');
  if (lv) lv.impl = Liding;
})();
