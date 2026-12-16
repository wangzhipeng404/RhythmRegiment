//  加油机器人 Fillbots：按住给机器人充能，充到拍点松手
const Fillbots = (function () {
  const P = [];
  for (let b = 0; b <= 21; b += 3) P.push({ beat: b, kind: 'hold', dur: 2, pre: 0.6 });

  const rh = makeRH({
    id: 'fillbots', index: 6,
    title: '加油机器人', subtitle: ['机器人走到你面前时按住充能', '能量条满（两拍）时在拍点松手'],
    bpm: 100, perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,
    pattern: P,
  });

  rh.O.onStart = st => { st.runtime = { ouch: 0, hops: [] }; };
  rh.O.onCue = () => playSfx('pop');
  rh.O.onHoldStart = (c, pg, t, st) => playSfx('zip');
  rh.O.onHoldEnd = (c, g, t, st) => {
    if (g === 'miss') { st.runtime.ouch = 0.5; playSfx('flag'); }
    else { playSfx('ding'); st.runtime.hops.push({ t }); }
  };
  rh.O.onMiss = (c, t, st) => { st.runtime.ouch = 0.5; playSfx('flag'); };
  rh.O.onUpdate = (dt, t, st) => { if (st.runtime.ouch > 0) st.runtime.ouch -= dt; st.runtime.hops = st.runtime.hops.filter(h => t - h.t < 0.6); };

  rh.O.draw = function (ctx, st, t) {
    Art.backdrop('#d8e8f0', '#a8c8e0', H * 0.8, '#88a8c8');
    const r = st.runtime;
    const groundY = H * 0.8;
    const hop = r.hops.length ? Math.sin(Math.min(1, (t - r.hops[r.hops.length - 1].t) / 0.6) * Math.PI) * H * 0.08 : 0;
    const bx = W * 0.5, by = groundY - hop;
    const bw = W * 0.16, bh = H * 0.34;
    // 身体
    Art.rrect(bx - bw / 2, by - bh, bw, bh, 12, '#9aa0a6');
    // 眼
    const lit = st.hold || r.hops.length;
    Art.circle(bx - bw * 0.22, by - bh * 0.78, bw * 0.10, lit ? PAL.yellow : '#5a6066');
    Art.circle(bx + bw * 0.22, by - bh * 0.78, bw * 0.10, lit ? PAL.yellow : '#5a6066');
    // 能量条
    const gx = bx - bw * 0.3, gy = by - bh * 0.5, gw = bw * 0.6, gh = bh * 0.3;
    Art.rrect(gx, gy, gw, gh, 4, '#3a4046');
    let fill = 0;
    if (st.hold) fill = Math.min(1, (t - st.hold.cue.t) / (st.hold.cue.endT - st.hold.cue.t));
    else if (r.hops.length) fill = 1;
    Art.rect(gx + 2, gy + 2, (gw - 4) * fill, gh - 4, fill >= 1 ? PAL.green : PAL.yellow);
    // 加油管
    if (st.hold) Art.limb(bx + bw / 2, by - bh * 0.5, 0, W * 0.12, 6, PAL.red);
    if (r.ouch > 0) {
      ctx.fillStyle = PAL.red; ctx.font = `bold ${Math.round(H * 0.05)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('×', bx, by - bh - H * 0.05);
    }
  };

  return { onEnter: rh.onEnter, onInput: rh.onInput, onHoldEnd: rh.onHoldEnd, update: rh.update, render: rh.render, S: rh.S };
})();
(function () { const l = getLevel('fillbots'); if (l) l.impl = Fillbots; })();