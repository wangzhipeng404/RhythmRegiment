//  贪吃小和尚 Munchy Monk：点心飞来时点按接住，"嚼——"时按住嚼满再松
const Munchy = (function () {
  const P = [];
  [0, 1, 2].forEach(b => P.push({ beat: b, kind: 'tap', pre: 0.7 }));
  P.push({ beat: 4, kind: 'hold', dur: 1, pre: 0.7 });
  [6, 7, 8].forEach(b => P.push({ beat: b, kind: 'tap', pre: 0.7 }));
  P.push({ beat: 10, kind: 'hold', dur: 1, pre: 0.7 });
  [12, 13, 14, 15].forEach(b => P.push({ beat: b, kind: 'tap', pre: 0.7 }));
  P.push({ beat: 17, kind: 'hold', dur: 1, pre: 0.7 });
  [19, 20, 21].forEach(b => P.push({ beat: b, kind: 'tap', pre: 0.7 }));
  P.push({ beat: 23, kind: 'hold', dur: 1, pre: 0.7 });

  const rh = makeRH({
    id: 'munchy', index: 8,
    title: '贪吃小和尚', subtitle: ['点心飞来时点按接住', '喊"嚼"时按住，嚼满一拍松手'],
    bpm: 100, perfectWin: 0.09, goodWin: 0.18, missReach: 0.28,
    pattern: P,
  });

  rh.O.onStart = st => { st.runtime = { munch: 0, foods: [] }; };
  rh.O.onCue = c => playSfx(c.kind === 'hold' ? 'sing' : 'pop');
  rh.O.onHit = (c, g, t, st) => { playSfx('zip'); st.runtime.munch = 0.3; };
  rh.O.onHoldStart = (c, pg, t, st) => playSfx('zip');
  rh.O.onHoldEnd = (c, g, t, st) => { if (g === 'miss') playSfx('flag'); else { playSfx('ding'); st.runtime.munch = 0.4; } };
  rh.O.onMiss = (c, t, st) => playSfx('flag');
  rh.O.onUpdate = (dt, t, st) => { st.runtime.munch = Math.max(0, st.runtime.munch - dt); };

  rh.O.draw = function (ctx, st, t) {
    Art.backdrop('#f0e0d0', '#e0c0a0', H * 0.8, '#c8a080');
    const r = st.runtime;
    const groundY = H * 0.8, ps = H * 0.42;
    const chewing = st.hold || r.munch > 0;
    Art.person(W * 0.5, groundY, ps, { body: '#e08030', head: '#f0c090', mood: chewing ? 'sing' : 'happy', armL: 2.2, armR: 0.9 });
    // 飞行点心（tap  cues）
    const SPAWN = W * 0.06, MOUTH = W * 0.46, FY = H * 0.5;
    for (const c of st.cues) {
      if (c.kind !== 'tap' || !c.fired || c.judged === 'perfect' || c.judged === 'good' || c.judged === 'miss') continue;
      const k = Math.min(1, Math.max(0, (c.t - t) / c.pre));
      const x = MOUTH + (SPAWN - MOUTH) * k;
      Art.circle(x, FY, H * 0.035, '#f8f0e0');
      Art.circle(x, FY - H * 0.01, H * 0.02, '#e8b0a0');
    }
    if (st.hold) {
      ctx.fillStyle = PAL.yellow; ctx.font = `bold ${Math.round(H * 0.04)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('嚼——到拍点松手', W * 0.5, H * 0.14);
    }
  };

  return { onEnter: rh.onEnter, onInput: rh.onInput, onHoldEnd: rh.onHoldEnd, update: rh.update, render: rh.render, S: rh.S };
})();
(function () { const l = getLevel('munchy'); if (l) l.impl = Munchy; })();