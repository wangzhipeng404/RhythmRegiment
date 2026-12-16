//  合唱 Glee Club：轮到你时按住张嘴唱，到拍点松手收尾
const Glee = (function () {
  const P = [];
  for (let b = 0; b <= 21; b += 3) P.push({ beat: b, kind: 'hold', dur: 2, pre: 0.6 });

  const rh = makeRH({
    id: 'glee', index: 5,
    title: '合唱', subtitle: ['轮到你时按住张嘴唱', '唱满两拍后在拍点松手收尾'],
    bpm: 100, perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,
    pattern: P,
  });

  const XS = [0.32, 0.50, 0.68];
  rh.O.onStart = st => { st.runtime = { ouch: 0, notes: [] }; };
  rh.O.onCue = () => playSfx('pop');
  rh.O.onHoldStart = (c, pg, t, st) => playSfx('sing');
  rh.O.onHoldEnd = (c, g, t, st) => {
    if (g === 'miss') { st.runtime.ouch = 0.5; playSfx('flag'); }
    else { playSfx('ding'); st.runtime.notes.push({ t }); }
  };
  rh.O.onMiss = (c, t, st) => { st.runtime.ouch = 0.5; playSfx('flag'); };
  rh.O.onUpdate = (dt, t, st) => { if (st.runtime.ouch > 0) st.runtime.ouch -= dt; st.runtime.notes = st.runtime.notes.filter(n => t - n.t < 0.7); };

  rh.O.draw = function (ctx, st, t) {
    Art.backdrop('#e8d8f0', '#c8a8e0', H * 0.78, '#a888c8');
    const r = st.runtime;
    const groundY = H * 0.78, ps = H * 0.40;
    const singing = !!st.hold;
    XS.forEach((xf, i) => {
      const me = i === 1;
      const mood = me ? (singing ? 'sing' : (r.ouch > 0 ? 'ouch' : 'flat')) : 'sing';
      const armL = me && singing ? 2.6 : 1.9;
      const armR = me && singing ? 0.5 : 1.2;
      Art.person(W * xf, groundY, ps, { body: me ? PAL.yellow : PAL.blue, mood, armL, armR });
      if (me) {
        ctx.fillStyle = PAL.red; ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.fillText('你', W * xf, groundY - ps * 1.10);
      }
    });
    for (const n of r.notes) {
      const q = (t - n.t) / 0.7;
      ctx.globalAlpha = 1 - q;
      ctx.fillStyle = PAL.white; ctx.font = `${Math.round(H * 0.06)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('♪', W * 0.5 + q * W * 0.06, H * 0.3 - q * H * 0.15);
      ctx.globalAlpha = 1;
    }
    if (singing) {
      ctx.fillStyle = PAL.yellow; ctx.font = `bold ${Math.round(H * 0.04)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('唱——到拍点松手', W * 0.5, H * 0.14);
    }
  };

  return { onEnter: rh.onEnter, onInput: rh.onInput, onHoldEnd: rh.onHoldEnd, update: rh.update, render: rh.render, S: rh.S };
})();
(function () { const l = getLevel('glee'); if (l) l.impl = Glee; })();