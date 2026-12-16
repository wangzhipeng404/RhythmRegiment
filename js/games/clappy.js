//  拍手三人组 Clappy Trio：前两人拍完轮到你才拍；三连拍别抢拍；空组忍住
const Clappy = (function () {
  const P = [];
  const tap = (b, triple) => P.push({ beat: b, kind: 'tap', tag: triple ? 'triple' : null });
  const dont = b => P.push({ beat: b, kind: 'dont' });
  tap(2); tap(5);
  tap(8, 1); tap(9, 1); tap(10, 1);
  tap(13); dont(16); tap(19);
  tap(22, 1); tap(23, 1); tap(24, 1);
  tap(27); dont(30); tap(33);
  tap(36, 1); tap(37, 1); tap(38, 1);

  const rh = makeRH({
    id: 'clappy', index: 2,
    title: '拍手三人组', subtitle: ['左边两人拍完，轮到你（右）才拍手', '三连拍要连拍三下；没人轮到你时忍住别拍'],
    bpm: 100, perfectWin: 0.09, goodWin: 0.18, missReach: 0.30,
    pattern: P,
  });

  const XS = [0.30, 0.45, 0.60];
  rh.O.onStart = st => { st.runtime = { clap: 0, ouch: 0 }; };
  rh.O.onHit = (c, g, t, st) => { st.runtime.clap = 0.2; playSfx('zip'); if (g === 'perfect') playSfx('ding'); };
  rh.O.onMiss = (c, t, st) => { st.runtime.ouch = 0.5; playSfx('flag'); };
  rh.O.onWrong = (c, t, st) => { st.runtime.ouch = 0.5; playSfx('flag'); };
  rh.O.onUpdate = (dt, t, st) => {
    const r = st.runtime;
    if (r.clap > 0) r.clap -= dt;
    if (r.ouch > 0) r.ouch -= dt;
    const bs = 60 / st.bpm;
    for (const c of st.cues) {
      if (c.tag === 'triple') continue;
      if (!c._n1 && t >= c.t - 2 * bs) { c._n1 = true; playSfx('zip'); }
      if (!c._n2 && t >= c.t - 1 * bs) { c._n2 = true; playSfx('zip'); }
    }
  };

  function clapP(t, target) { const d = Math.abs(t - target); return d < 0.18 ? 1 - d / 0.18 : 0; }

  rh.O.draw = function (ctx, st, t) {
    Art.backdrop('#bfe3ff', '#7fb8e8', H * 0.8, '#3f7fae');
    const r = st.runtime;
    const bs = 60 / st.bpm;
    const gy = H * 0.8;
    for (let i = 0; i < 3; i++) {
      const x = W * XS[i];
      const isPlayer = i === 2;
      let cp = 0;
      if (isPlayer) cp = r.clap > 0 ? Math.sin((1 - r.clap / 0.2) * Math.PI) : 0;
      else {
        for (const c of st.cues) {
          if (c.tag === 'triple') continue;
          const nt = c.t - (i === 0 ? 2 : 1) * bs;
          cp = Math.max(cp, clapP(t, nt));
        }
      }
      const mood = isPlayer && r.ouch > 0 ? 'ouch' : 'happy';
      const body = isPlayer ? PAL.yellow : (i === 0 ? PAL.red : PAL.green);
      Art.person(x, gy, H * 0.40, {
        body, mood,
        armL: cp > 0 ? -1.2 : 1.9, armR: cp > 0 ? -1.9 : 1.2,
        legL: 1.75, legR: 1.35,
      });
      if (cp > 0.4) { Art.circle(x, gy - H * 0.40 * 0.62, H * 0.03, PAL.white); }
      if (isPlayer) {
        ctx.fillStyle = PAL.yellow;
        ctx.beginPath(); ctx.moveTo(x - 10, gy - H * 0.40 - 26); ctx.lineTo(x + 10, gy - H * 0.40 - 26); ctx.lineTo(x, gy - H * 0.40 - 8); ctx.closePath(); ctx.fill();
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.font = `bold ${Math.round(H * 0.035)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('你', W * XS[2], H * 0.86);
  };

  return { onEnter: rh.onEnter, onInput: rh.onInput, onHoldEnd: rh.onHoldEnd, update: rh.update, render: rh.render, S: rh.S };
})();
(function () { const l = getLevel('clappy'); if (l) l.impl = Clappy; })();