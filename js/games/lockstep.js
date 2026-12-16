//  反拍踏步 Lockstep：在反拍（后半拍）踏步，听到"立定"就停住别踩
const Lockstep = (function () {
  const P = [];
  const groups = [[0, 3], [6, 9], [12, 15], [18, 21]];
  for (const [a, b] of groups) for (let x = a; x <= b; x++) P.push({ beat: x + 0.5, kind: 'tap', pre: 0.4 });
  [5, 11, 17, 23].forEach(b => P.push({ beat: b, kind: 'dont', pre: 0.4 }));
  P.sort((a, b) => a.beat - b.beat);

  const rh = makeRH({
    id: 'lockstep', index: 7,
    title: '反拍踏步', subtitle: ['跟着口令在后半拍踏步', '喊"立定"时千万别踩'],
    bpm: 110, perfectWin: 0.08, goodWin: 0.16, missReach: 0.26,
    pattern: P,
  });

  rh.O.onStart = st => { st.runtime = { step: 0, stop: 0 }; };
  rh.O.onCue = c => playSfx(c.kind === 'dont' ? 'whistle' : 'tick');
  rh.O.onHit = (c, g, t, st) => { playSfx('stomp'); st.runtime.step = 0.25; };
  rh.O.onMiss = (c, t, st) => { playSfx('flag'); st.runtime.stop = 0.4; };
  rh.O.onWrong = (c, t, st) => { playSfx('flag'); st.runtime.stop = 0.4; };
  rh.O.onUpdate = (dt, t, st) => { st.runtime.step = Math.max(0, st.runtime.step - dt); st.runtime.stop = Math.max(0, st.runtime.stop - dt); };

  rh.O.draw = function (ctx, st, t) {
    Art.backdrop('#f0e8d8', '#e0c8a8', H * 0.8, '#c8a888');
    const r = st.runtime;
    const groundY = H * 0.8, ps = H * 0.40;
    const lift = r.step > 0 ? 0.4 : 1.5;
    // 口令兵（左）
    Art.person(W * 0.30, groundY, ps, { body: PAL.green, mood: 'flat', armL: 2.2, armR: 0.6 });
    // 玩家（右）
    Art.person(W * 0.62, groundY, ps, { body: PAL.yellow, mood: r.stop > 0 ? 'ouch' : 'happy', legL: lift, legR: 1.75 });
    ctx.fillStyle = PAL.ink; ctx.font = `bold ${Math.round(H * 0.032)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('你', W * 0.62, groundY - ps * 1.10);
    if (r.stop > 0) {
      ctx.fillStyle = PAL.red; ctx.font = `bold ${Math.round(H * 0.06)}px sans-serif`;
      ctx.fillText('立定！', W * 0.5, H * 0.2);
    }
  };

  return { onEnter: rh.onEnter, onInput: rh.onInput, onHoldEnd: rh.onHoldEnd, update: rh.update, render: rh.render, S: rh.S };
})();
(function () { const l = getLevel('lockstep'); if (l) l.impl = Lockstep; })();