//  打幽灵 Sneaky Spirits：幽灵探头才打；白旗幽灵（友好）忍住别打
const Spirits = (function () {
  const P = [];
  const tap = b => P.push({ beat: b, kind: 'tap', pre: 0.6 });
  const dont = b => P.push({ beat: b, kind: 'dont', pre: 0.6 });
  tap(0); tap(2); dont(4); tap(6); tap(7); tap(8); dont(10);
  tap(12); tap(14); dont(16); tap(18); tap(19); tap(20);
  tap(22); dont(24); tap(26); tap(28); tap(30);

  const rh = makeRH({
    id: 'spirits', index: 3,
    title: '打幽灵', subtitle: ['紫幽灵探头的一瞬间点击打它', '举白旗的友好幽灵忍住别打'],
    bpm: 110, perfectWin: 0.09, goodWin: 0.18, missReach: 0.30,
    pattern: P,
  });

  const DOOR = () => W * 0.62;
  rh.O.onStart = st => { st.runtime = { shoot: 0, ouch: 0, poof: [] }; };
  rh.O.onCue = () => playSfx('pop');
  rh.O.onHit = (c, g, t, st) => { st.runtime.shoot = 0.2; playSfx('gun'); if (g === 'perfect') playSfx('ding'); st.runtime.poof.push({ t, x: DOOR(), y: H * 0.45 }); };
  rh.O.onMiss = (c, t, st) => { st.runtime.ouch = 0.5; playSfx('flag'); };
  rh.O.onWrong = (c, t, st) => { st.runtime.ouch = 0.5; playSfx('flag'); };
  rh.O.onUpdate = (dt, t, st) => {
    const r = st.runtime;
    if (r.shoot > 0) r.shoot -= dt;
    if (r.ouch > 0) r.ouch -= dt;
    r.poof = r.poof.filter(p => t - p.t < 0.4);
  };

  rh.O.draw = function (ctx, st, t) {
    Art.backdrop('#2b2b4a', '#4a3a6a', H * 0.8, '#1a1a2e');
    // 月亮
    Art.circle(W * 0.85, H * 0.18, H * 0.07, '#f4f0d8');
    const r = st.runtime;
    const gy = H * 0.8;
    // 门
    Art.rrect(DOOR() - W * 0.07, H * 0.5, W * 0.14, H * 0.3, 8, '#5a4a3a');
    Art.rrect(DOOR() - W * 0.055, H * 0.53, W * 0.11, H * 0.27, 6, '#2e2418');
    // 幽灵
    for (const c of st.cues) {
      if (!c.fired) continue;
      const rise = Math.max(0, 1 - Math.abs(t - c.t) / 0.6);
      if (rise <= 0) continue;
      if (c.judged && c.judged !== 'miss') continue;
      const y = H * 0.53 - rise * H * 0.16;
      const friendly = c.kind === 'dont';
      const body = friendly ? '#f4f4f0' : '#b9a0e8';
      ctx.globalAlpha = 0.4 + rise * 0.6;
      Art.circle(DOOR(), y, H * 0.06, body);
      Art.rrect(DOOR() - H * 0.06, y, H * 0.12, H * 0.08, 4, body);
      Art.face(DOOR(), y, H * 0.06, friendly ? 'happy' : 'flat', PAL.ink);
      if (friendly) { // 白旗
        Art.limb(DOOR() + H * 0.06, y - H * 0.02, -1.2, H * 0.08, 3, '#8a6a4a');
        Art.rect(DOOR() + H * 0.06 + 2, y - H * 0.02 - H * 0.08, H * 0.06, H * 0.04, '#ffffff');
      }
      ctx.globalAlpha = 1;
    }
    // 玩家（打幽灵的人，拿皮搋子枪）
    const px = W * 0.28;
    const shootP = r.shoot > 0 ? Math.sin((1 - r.shoot / 0.2) * Math.PI) : 0;
    Art.person(px, gy, H * 0.40, { body: PAL.blue, mood: r.ouch > 0 ? 'ouch' : 'happy', armL: 2.2, armR: -0.3, legL: 1.8, legR: 1.3 });
    Art.limb(px + H * 0.05, gy - H * 0.26, -0.15, H * 0.14 + shootP * H * 0.03, H * 0.04, '#8a5a2b');
    Art.circle(px + H * 0.05 + H * 0.15, gy - H * 0.28, H * 0.03, PAL.red);
    //  poof
    for (const p of r.poof) {
      const q = (t - p.t) / 0.4;
      ctx.globalAlpha = 1 - q;
      Art.ring(p.x, p.y, H * 0.06 + q * H * 0.1, '#ffffff', 4);
      ctx.globalAlpha = 1;
    }
  };

  return { onEnter: rh.onEnter, onInput: rh.onInput, onHoldEnd: rh.onHoldEnd, update: rh.update, render: rh.render, S: rh.S };
})();
(function () { const l = getLevel('spirits'); if (l) l.impl = Spirits; })();