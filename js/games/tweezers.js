//  拔毛 Rhythm Tweezers：先按住夹住毛，到拍点再松手拔掉
const Tweezers = (function () {
  const P = [];
  for (let b = 0; b <= 22; b += 2) P.push({ beat: b, kind: 'hold', dur: 1, pre: 0.6 });

  const rh = makeRH({
    id: 'tweezers', index: 4,
    title: '拔毛', subtitle: ['毛长出来时按住夹住它', '到下一个拍点松手拔掉，松早松晚都算失误'],
    bpm: 90, perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,
    pattern: P,
  });

  const CX = () => W * 0.40, CY = () => H * 0.52, FR = () => H * 0.22;
  function hairPos(i) {
    const a = -Math.PI * 0.85 + (i % 12) * (Math.PI * 0.7 / 11);
    return { x: CX() + Math.cos(a) * FR(), y: CY() + Math.sin(a) * FR(), a };
  }

  rh.O.onStart = st => { st.runtime = { ouch: 0, pluck: [] }; };
  rh.O.onCue = () => playSfx('pop');
  rh.O.onHoldStart = (c, pg, t, st) => playSfx('zip');
  rh.O.onHoldEnd = (c, g, t, st) => {
    if (g === 'miss') { st.runtime.ouch = 0.5; playSfx('flag'); }
    else { playSfx('ding'); st.runtime.pluck.push({ t, i: c.beat / 2 }); }
  };
  rh.O.onMiss = (c, t, st) => { st.runtime.ouch = 0.5; playSfx('flag'); };
  rh.O.onUpdate = (dt, t, st) => { if (st.runtime.ouch > 0) st.runtime.ouch -= dt; st.runtime.pluck = st.runtime.pluck.filter(p => t - p.t < 0.5); };

  rh.O.draw = function (ctx, st, t) {
    Art.backdrop('#d8f0d8', '#a8d8a8', H * 0.85, '#7fb87f');
    const r = st.runtime;
    // 大脸
    Art.circle(CX(), CY(), FR(), PAL.skin);
    Art.face(CX(), CY() + FR() * 0.15, FR() * 0.6, r.ouch > 0 ? 'ouch' : 'flat');
    // 毛
    st.cues.forEach((c, i) => {
      const hp = hairPos(i);
      const grown = c.fired;
      if (!grown) return;
      const plucked = c.judged === 'perfect' || c.judged === 'good';
      if (plucked) { Art.circle(hp.x, hp.y, 3, '#c98a6a'); return; }
      const held = st.hold && st.hold.cue === c;
      const len = held ? H * 0.10 : H * 0.06;
      const pull = held ? (t - c.t) / (c.endT - c.t) : 0;
      Art.limb(hp.x, hp.y, hp.a, len + pull * H * 0.03, 3, '#5a3a2a');
      if (held) {
        // 镊子
        const tx = hp.x + Math.cos(hp.a) * (len + 8), ty = hp.y + Math.sin(hp.a) * (len + 8);
        Art.limb(tx, ty, hp.a + 0.4, H * 0.10, 4, '#9aa0a6');
        Art.limb(tx, ty, hp.a - 0.4, H * 0.10, 4, '#9aa0a6');
      }
    });
    // 拔掉的毛飞走
    for (const p of r.pluck) {
      const q = (t - p.t) / 0.5;
      const hp = hairPos(p.i);
      ctx.globalAlpha = 1 - q;
      Art.limb(hp.x + q * W * 0.1, hp.y - q * H * 0.15, hp.a, H * 0.05, 3, '#5a3a2a');
      ctx.globalAlpha = 1;
    }
    // 提示按住状态
    if (st.hold) {
      ctx.fillStyle = PAL.yellow; ctx.font = `bold ${Math.round(H * 0.04)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('夹住了…到拍点松手！', W * 0.5, H * 0.16);
    }
  };

  return { onEnter: rh.onEnter, onInput: rh.onInput, onHoldEnd: rh.onHoldEnd, update: rh.update, render: rh.render, S: rh.S };
})();
(function () { const l = getLevel('tweezers'); if (l) l.impl = Tweezers; })();