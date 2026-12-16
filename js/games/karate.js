//  空手道 Karate Man：物件飞到拳前的一瞬间出拳；三连击要快而稳
const Karate = (function () {
  const P = [];
  const add = (b, tag) => P.push({ beat: b, kind: 'tap', tag: tag || null, pre: 0.9 });
  [0, 2, 4, 6].forEach(b => add(b));
  [8, 8.5, 9].forEach(b => add(b, 'triple'));
  [11, 13].forEach(b => add(b));
  [15, 15.5, 16].forEach(b => add(b, 'triple'));
  [18, 20, 22].forEach(b => add(b));
  [24, 24.5, 25].forEach(b => add(b, 'triple'));
  [27, 29, 31, 33].forEach(b => add(b));
  [35, 35.5, 36].forEach(b => add(b, 'triple'));
  add(38);

  const rh = makeRH({
    id: 'karate', index: 1,
    title: '空手道', subtitle: ['物件飞到拳前的一瞬间点击出拳', '遇到三连击要连续快而稳地出拳'],
    bpm: 100, perfectWin: 0.09, goodWin: 0.18, missReach: 0.30,
    pattern: P,
  });

  const FIST = () => W * 0.42, SPAWN = () => W * 0.96, OY = () => H * 0.55;

  rh.O.onStart = st => { st.runtime = { punch: 0, ouch: 0, frags: [] }; };
  rh.O.onCue = () => playSfx('whoosh');
  rh.O.onHit = (c, g, t, st) => {
    st.runtime.punch = 0.22;
    playSfx('zip'); if (g === 'perfect') playSfx('ding');
    st.runtime.frags.push({ t, x: FIST(), y: OY() });
  };
  rh.O.onMiss = (c, t, st) => { st.runtime.ouch = 0.5; playSfx('flag'); };
  rh.O.onUpdate = (dt, t, st) => {
    const r = st.runtime;
    if (r.punch > 0) r.punch -= dt;
    if (r.ouch > 0) r.ouch -= dt;
    r.frags = r.frags.filter(f => t - f.t < 0.4);
  };

  rh.O.draw = function (ctx, st, t) {
    Art.backdrop('#ffe3b0', '#ffb066', H * 0.8, '#c9762f');
    // 道场横幅
    Art.rrect(W * 0.06, H * 0.10, W * 0.20, H * 0.10, 8, 'rgba(255,255,255,.75)');
    ctx.fillStyle = PAL.ink; ctx.font = `bold ${Math.round(H * 0.05)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('空手', W * 0.16, H * 0.15);
    const r = st.runtime;
    const px = W * 0.30, gy = H * 0.8;
    const punchP = r.punch > 0 ? Math.sin((1 - r.punch / 0.22) * Math.PI) : 0;
    const lean = r.ouch > 0 ? -0.2 : punchP * 0.1;
    // 玩家（白色道服）
    Art.person(px, gy, H * 0.42, {
      body: PAL.gi, head: PAL.skin, mood: r.ouch > 0 ? 'ouch' : 'happy', lean,
      armL: 2.4, armR: punchP > 0 ? 0.0 : 1.2, legL: 1.9, legR: 1.2,
    });
    // 腰带
    Art.rect(px - H * 0.06, gy - H * 0.42 * 0.45, H * 0.12, H * 0.02, PAL.belt);
    // 出拳的手臂延长
    if (punchP > 0) Art.limb(px + H * 0.05, gy - H * 0.30, 0, H * 0.16 * punchP + H * 0.05, H * 0.045, PAL.gi);
    // 飞行物件
    for (const c of st.cues) {
      if (!c.fired) continue;
      const dt = c.t - t;
      if (c.judged && c.judged !== 'miss') continue;
      if (dt > c.pre || dt < -0.35) continue;
      const k = Math.max(0, Math.min(1, dt / c.pre));
      const x = FIST() + (SPAWN() - FIST()) * k;
      const y = OY() - Math.sin((1 - k) * Math.PI) * H * 0.06;
      const kind = (c.beat * 2) % 3;
      if (c.judged === 'miss') {
        Art.circle(FIST(), OY(), H * 0.05, PAL.red);
      } else if (kind === 0) { Art.circle(x, y, H * 0.045, '#b8622f'); Art.ring(x, y, H * 0.045, '#8a4520', 3); }
      else if (kind === 1) { Art.rrect(x - H * 0.04, y - H * 0.05, H * 0.08, H * 0.10, 4, '#8a5a2b'); }
      else { Art.circle(x, y, H * 0.04, '#9aa0a6'); }
    }
    // 碎片
    for (const f of r.frags) {
      const p = (t - f.t) / 0.4;
      ctx.globalAlpha = 1 - p;
      for (let i = 0; i < 5; i++) {
        const a = i * 1.256;
        Art.circle(f.x + Math.cos(a) * p * H * 0.12, f.y + Math.sin(a) * p * H * 0.12 - p * H * 0.05, H * 0.015, PAL.yellow);
      }
      ctx.globalAlpha = 1;
    }
  };

  return { onEnter: rh.onEnter, onInput: rh.onInput, onHoldEnd: rh.onHoldEnd, update: rh.update, render: rh.render, S: rh.S };
})();
(function () { const l = getLevel('karate'); if (l) l.impl = Karate; })();