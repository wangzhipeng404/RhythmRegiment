// ============================================================
//  关卡：报数 —— 队列里轮到自己编号的那拍才点，别的拍忍住别按
// ============================================================

const Baoshu = (function () {
  const theme = SOLDIER_THEME.player;
  const COUNT = 5;      // 一组 5 人报数
  const MY = 3;         // 你是 3 号（0-based 第 3 拍）
  const rh = makeRhythm({
    id: 'baoshu', index: 6,
    title: '军训节奏 · 报数',
    subtitle: ['队列报数，轮到 3 号（你）才点', '乱点或漏报都会断连扣分，稳住别慌'],
    bpm: 80, maxBpm: 116,
    sliderMin: 65, sliderMax: 95, sliderStep: 5,
    total: 40, readySec: 4,
    perfectWin: 0.06, goodWin: 0.13, missReach: 0.36,
    comboPerSpeed: 8, bpmStep: 6,
    playerAnim: 'Idle_Neutral', hitAnim: 'Wave',
  });

  rh.O.bgDraw = function (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0f1c12'); g.addColorStop(0.82, '#1a2a1a'); g.addColorStop(1, '#0c140c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const gy = Math.round(H * 0.82);
    ctx.strokeStyle = 'rgba(140,190,90,0.30)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
  };

  rh.O.onStart = function (st) {
    st.runtime = { tap: 0, shake: 0, last: -1 };
    st.runtime.names = ['一', '二', '三', '四', '五'];
    // 只有轮到"自己"的拍参与评级
    let valid = 0;
    for (let i = 0; i < rh.O.total; i++) if (i % COUNT === MY) valid++;
    st.judgedCount = valid;
  };
  rh.O.onUpdate = function (dt) {
    const r = rh.S.runtime;
    if (r.shake > 0) r.shake -= dt;
  };

  rh.O.isTappable = function (b) { return (b.index % COUNT) === MY; };

  rh.O.onBeat = function (b) {
    const mine = (b.index % COUNT) === MY;
    rh.S.runtime.last = b.index % COUNT;
    playSfx(mine ? 'shout1' : 'shout2');
  };

  rh.O.onInput = function (p, lane, t, st) {
    // 找最近的有效拍
    let target = null, minDist = Infinity;
    for (const b of st.queue) {
      if (b.isReady || b.judged) continue;
      const d = Math.abs(b.time - t);
      if (d < minDist) { minDist = d; target = b; }
    }
    if (!target || minDist > rh.O.missReach) return;

    const mine = (target.index % COUNT) === MY;
    if (!mine) {
      // 在别人的编号上乱点
      st.stats.miss++; st.combo = 0; st.runtime.shake = 0.5;
      rh.showJudge('不是你的号！', '#ff5555');
      return;
    }
    const g = rh.judgeAnchor(t, target);
    if (g === 'perfect') {
      target.judged = 'perfect'; st.stats.perfect++;
      rh.comboUp(); rh.showJudge('三！PERFECT', '#ffe066');
    } else if (g === 'good') {
      target.judged = 'good'; st.stats.good++;
      rh.comboUp(); rh.showJudge('三！GOOD', '#9acd32');
    } else {
      target.judged = 'miss'; st.stats.miss++;
      rh.resetCombo(); rh.showJudge('MISS', '#ff5555');
    }
  };

  rh.O.onMissBeat = function (b) { st0(); };
  function st0() { rh.S.runtime.shake = 0.5; }

  rh.O.onDraw = function (ctx) {
    const r = rh.S.runtime;
    const x = W * 0.42, gy = Math.round(H * 0.82);
    const myTurn = (r.last !== undefined && (r.last % COUNT) === MY);
    const hipY = gy - 52, shY = gy - 94, headCY = gy - 120, headR = 15;
    const shakeX = r.shake > 0 ? Math.sin(r.shake * 30) * 6 : 0;
    const bx = x + shakeX;

    if (!rh.stage3D()) {
    Soldier.shadow(bx, gy, 22);
    // 轮到就抬手报数，否则手贴衣缝
    Soldier.leg(bx, hipY, 0, 52, theme);
    Soldier.leg(bx, hipY, 0.03, 52, theme);
    Soldier.torso(bx, hipY, shY, theme);
    if (myTurn && r.shake <= 0) {
      Soldier.arm(bx + 4, shY, -1.3, 38, theme.dark);   // 抬手
      Soldier.arm(bx - 10, shY, 0.1, 38, theme.body);
    } else {
      Soldier.arm(bx - 10, shY, 0.12, 38, theme.dark);
      Soldier.arm(bx + 10, shY, 0.12, 38, theme.body);
    }
    Soldier.head(bx, headCY, headR, theme, r.shake > 0 ? '😲' : (myTurn ? '😆' : '🙂'));
    Soldier.marker(bx, headCY - headR * 2.5);
    }

    // 报数显示
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const names = ['一', '二', '三', '四', '五'];
    const cur = r.last !== undefined ? r.last % COUNT : 0;
    ctx.font = `bold ${Math.max(16, Math.round(H * 0.045))}px sans-serif`;
    for (let i = 0; i < COUNT; i++) {
      const bx2 = W * 0.30 + i * (W * 0.08);
      const isMe = i === MY;
      const isCur = i === cur;
      ctx.fillStyle = isMe ? (isCur ? '#ffe066' : 'rgba(255,224,102,.5)')
        : (isCur ? 'rgba(200,224,138,.8)' : 'rgba(200,224,138,.25)');
      ctx.font = `bold ${Math.max(14, Math.round(H * (isMe ? 0.05 : 0.038)))}px sans-serif`;
      ctx.fillText(names[i] + (isMe ? '号(你)' : '号'), bx2, H * 0.20);
    }
  };

  return {
    onEnter() {
      rh.S.phase = 'idle'; rh.S.result = null; rh.S.queue = []; rh.S.runtime = { last: -1, shake: 0 };
      rh.stage({ count: 5, playerAnim: 'Idle_Neutral', npcAnim: 'Walk',
        camera: { side: [3.0, 0.8, -1.0], front: [0, 0.72, 3.4], look: [0, 0.55, -1.3] } });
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
  const lv = getLevel('baoshu');
  if (lv) lv.impl = Baoshu;
})();
