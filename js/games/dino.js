//  1-4 那个的饵食 That One's Food
//  长颈龙「那个」等着吃花。这关配的是人声流行曲，拍点带反拍，
//  花飞过来的时机不在正拍上，别被鼓的正拍骗了。
const KitDino = (function () {
  const BPM = 104, PRE_BEATS = 1.5;
  const PRE = PRE_BEATS * 60 / BPM;
  const P = [];
  [0, 1.5, 2, 3.5, 4, 6, 7.5, 8, 9.5, 10, 12, 13.5, 14, 15.5, 16,
   18, 19.5, 20, 21.5, 22, 24, 25.5, 26, 27.5, 28]
    .forEach(b => P.push({ beat: b, kind: 'tap', pre: PRE }));

  const SONG = [];
  [[0, 7], [0.5, 7], [1.5, 9], [2, 7], [3, 4],
   [4, 5], [5, 4], [6, 2], [7, 4],
   [8, 7], [8.5, 7], [9.5, 9], [10, 11], [11, 9],
   [12, 7], [13, 5], [14, 4], [15, 2],
   [16, 4], [16.5, 5], [17.5, 7], [18, 9], [19, 7],
   [20, 5], [21, 4], [22, 2], [23, 4],
   [24, 7], [24.5, 9], [25.5, 11], [26, 12], [27, 11],
   [28, 9], [29, 7], [30, 5], [31, 4]].forEach(([b, n]) => SONG.push({ b, n }));
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 1.5, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }, { b: 3.5, s: 'hat' }];

  const GY = () => H * 0.82;
  const MX = () => W * 0.46, MY = () => H * 0.44;
  const SX = () => W * 1.02, SY = () => H * 0.28;
  const PETAL = ['#ff8fb1', '#ffcf3f', '#9b6bd9', '#ff8f6b'];

  function flower(x, y, r, col, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    for (let i = 0; i < 5; i++) {
      const a = i * Math.PI * 2 / 5;
      Art.circle(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.46, col);
    }
    Art.circle(0, 0, r * 0.34, '#fff3c4');
    ctx.restore();
  }

  return {
    id: 'dino', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '那个的饵食', subtitle: ['长颈龙「那个」等着吃花', '曲子带反拍：花到嘴边的那一刻点击'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) { st.runtime = { snap: 0, ouch: 0, chew: 0, bits: [] }; },

    onCue(c, t, st) { playSfx('whoosh'); },

    onHit(c, g, t, st) {
      st.runtime.snap = 0.22; st.runtime.chew = 0.3;
      playSfx('chomp'); if (g === 'perfect') playSfx('ding');
      st.runtime.bits.push({ t, x: MX(), y: MY(), col: PETAL[Math.floor(c.beat) % PETAL.length] });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.snap > 0) r.snap -= dt;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.chew > 0) r.chew -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.45);
    },

    draw(ctx, st, t) {
      const gy = GY(), mx = MX(), my = MY();
      Art.backdrop('#ffe9f2', '#ffc2d4', gy, '#e0a0b4');
      // 背景音符装饰
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.font = `${Math.round(H * 0.06)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 0; i < 5; i++) {
        const x = (i * 173 + 80) % W, y = H * 0.10 + Math.sin(t * 1.2 + i) * H * 0.02;
        ctx.fillText(i % 2 ? '♪' : '♫', x, y);
      }
      const r = st.runtime;
      const snapP = r.snap > 0 ? Math.sin((1 - r.snap / 0.22) * Math.PI) : 0;
      const hx = mx + snapP * H * 0.05, hy = my - snapP * H * 0.02;
      const bodyX = W * 0.16, bodyY = gy - H * 0.16;

      // 尾 / 腿 / 身
      Art.limb(bodyX - H * 0.12, bodyY, 2.9, H * 0.14, H * 0.05, '#6bbf59');
      Art.rrect(bodyX - H * 0.07, gy - H * 0.08, H * 0.045, H * 0.08, 4, '#5aa84a');
      Art.rrect(bodyX + H * 0.03, gy - H * 0.08, H * 0.045, H * 0.08, 4, '#5aa84a');
      ctx.beginPath(); ctx.ellipse(bodyX, bodyY, H * 0.14, H * 0.10, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#6bbf59'; ctx.fill();
      // 脖子
      ctx.strokeStyle = '#6bbf59'; ctx.lineWidth = H * 0.055; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bodyX + H * 0.06, bodyY - H * 0.05);
      ctx.quadraticCurveTo(W * 0.34, H * 0.30, hx, hy);
      ctx.stroke(); ctx.lineCap = 'butt';
      // 头
      Art.circle(hx, hy, H * 0.055, '#7ccf68');
      Art.rrect(hx + H * 0.02, hy - H * 0.012, H * 0.075, H * 0.042, H * 0.018, '#7ccf68');
      const open = r.snap > 0 || r.chew > 0;
      if (open) {
        ctx.beginPath();
        ctx.moveTo(hx + H * 0.03, hy + H * 0.005);
        ctx.lineTo(hx + H * 0.10, hy + H * 0.03);
        ctx.lineTo(hx + H * 0.03, hy + H * 0.045);
        ctx.closePath(); ctx.fillStyle = '#c04a5a'; ctx.fill();
      }
      if (r.ouch > 0) {
        ctx.strokeStyle = PAL.ink; ctx.lineWidth = H * 0.008;
        ctx.beginPath();
        ctx.moveTo(hx - H * 0.01, hy - H * 0.03); ctx.lineTo(hx + H * 0.015, hy - H * 0.012);
        ctx.moveTo(hx + H * 0.015, hy - H * 0.03); ctx.lineTo(hx - H * 0.01, hy - H * 0.012);
        ctx.stroke();
      } else {
        Art.circle(hx + H * 0.005, hy - H * 0.022, H * 0.011, PAL.ink);
      }
      ctx.fillStyle = PAL.ink;
      ctx.font = `bold ${Math.round(H * 0.038)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('那个', bodyX, gy - H * 0.32);

      // 飞来的花
      for (const c of st.cues) {
        if (!c.fired || c.judged) continue;
        const k = (c.t - t) / c.pre;
        if (k > 1 || k < 0) continue;
        const p = 1 - k;
        const hi = c.tag === 'high';
        const x = SX() + (mx - SX()) * p;
        const y = SY() + (my - SY()) * p - Math.sin(p * Math.PI) * H * (hi ? 0.20 : 0.07);
        const fr = H * (hi ? 0.040 : 0.035);
        flower(x, y, fr, PETAL[Math.floor(c.beat) % PETAL.length], p * 5);
        if (hi) {
          ctx.globalAlpha = 0.55;
          Art.ring(x, y, fr * 1.55, '#ffffff', 3);
          ctx.globalAlpha = 1;
        }
      }
      // 花瓣爆开
      for (const f of r.bits) {
        const p = (t - f.t) / 0.45;
        ctx.globalAlpha = 1 - p;
        for (let i = 0; i < 6; i++) {
          const a = i * 1.047;
          Art.circle(f.x + Math.cos(a) * p * H * 0.10, f.y + Math.sin(a) * p * H * 0.10 + p * H * 0.04, H * 0.012, f.col);
        }
        ctx.globalAlpha = 1;
      }
    },
  };
})();

(function () {
  const lv = getLevel('dino');
  if (lv) lv.impl = makeRH(KitDino);
  globalThis.KitDino = KitDino;
})();