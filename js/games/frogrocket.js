//  2-1 呱呱火箭 Ribbit Rocket
//  青蛙从上方落到你的荷叶上，落定那一拍点击把它弹上天。
//  背景的芦苇 / 星星按拍点头帮你找拍。
const KitFrogrocket = (function () {
  const BPM = 112, BS = 60 / BPM;
  const PRE = 1.5 * BS;
  const P = [];
  for (let b = 2; b <= 28; b += 2) P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'frog' });
  for (let b = 30; b <= 37; b += 1) P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'frog' });

  const SONG = [];
  [[0, 4], [1, 7], [2, 9], [3, 7], [4, 5], [5, 4], [6, 2], [7, 4],
   [8, 4], [9, 7], [10, 9], [11, 12], [12, 9], [13, 7], [14, 5], [15, 7],
   [16, 4], [17, 7], [18, 9], [19, 7], [20, 5], [21, 4], [22, 2], [23, 4],
   [24, 7], [25, 9], [26, 12], [27, 9], [28, 7], [29, 9], [30, 7], [31, 5],
   [32, 4], [33, 5], [34, 7], [35, 9], [36, 7], [37, 4], [38, 2], [39, 0]]
    .forEach(([b, n]) => SONG.push({ b, n }));
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;
  const PADX = () => W * 0.50, PADY = () => H * 0.80;

  function frog(x, y, s, o) {
    o = o || {};
    const col = o.col || '#5cb85c';
    // 后腿
    Art.limb(x - s * 0.45, y - s * 0.18, 2.2, s * 0.42, s * 0.18, col);
    Art.limb(x + s * 0.45, y - s * 0.18, 0.9, s * 0.42, s * 0.18, col);
    // 身
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.38, s * 0.55, s * 0.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    // 肚皮
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.28, s * 0.30, s * 0.20, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#d8f0b8'; ctx.fill();
    // 眼包
    Art.circle(x - s * 0.26, y - s * 0.68, s * 0.17, col);
    Art.circle(x + s * 0.26, y - s * 0.68, s * 0.17, col);
    if (o.mood === 'ouch') {
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = s * 0.06;
      const ey = y - s * 0.70;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.33, ey - s * 0.05); ctx.lineTo(x - s * 0.19, ey + s * 0.05);
      ctx.moveTo(x - s * 0.19, ey - s * 0.05); ctx.lineTo(x - s * 0.33, ey + s * 0.05);
      ctx.moveTo(x + s * 0.19, ey - s * 0.05); ctx.lineTo(x + s * 0.33, ey + s * 0.05);
      ctx.moveTo(x + s * 0.33, ey - s * 0.05); ctx.lineTo(x + s * 0.19, ey + s * 0.05);
      ctx.stroke();
    } else {
      Art.circle(x - s * 0.26, y - s * 0.68, s * 0.08, '#fff');
      Art.circle(x + s * 0.26, y - s * 0.68, s * 0.08, '#fff');
      Art.circle(x - s * 0.24, y - s * 0.68, s * 0.045, PAL.ink);
      Art.circle(x + s * 0.28, y - s * 0.68, s * 0.045, PAL.ink);
    }
    // 嘴
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    if (o.open) ctx.arc(x, y - s * 0.46, s * 0.16, 0.1 * Math.PI, 0.9 * Math.PI);
    else { ctx.moveTo(x - s * 0.14, y - s * 0.44); ctx.lineTo(x + s * 0.14, y - s * 0.44); }
    ctx.stroke();
  }

  function lotusPad(x, y, r, wob) {
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.30, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#4f9e4a'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.03, r * 0.86, r * 0.24, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#6bbf59'; ctx.fill();
    ctx.strokeStyle = '#3f8a3c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + r * 0.55, y); ctx.lineTo(x + r, y + r * 0.12); ctx.stroke();
    if (wob) Art.ring(x, y, r * (1 + wob * 0.3), 'rgba(255,255,255,.65)', 3);
  }

  return {
    id: 'frogrocket', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '呱呱火箭', subtitle: ['青蛙落到你的荷叶上', '落定那一拍点击把它弹上天'],
    perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,

    onStart(st) { st.runtime = { ouch: 0, launch: [], splash: [], bits: [] }; },

    onCue(c, t, st) { playSfx('whoosh'); },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.launch.push({ t, tad: c.tag === 'tad' });
      playSfx('boing'); playSfx('zip');
      if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: PADX(), y: PADY() - H * 0.06 });
    },

    onMiss(c, t, st) {
      st.runtime.ouch = 0.6;
      st.runtime.splash.push({ t });
      playSfx('splash'); playSfx('flag');
    },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.launch = r.launch.filter(f => t - f.t < 0.55);
      r.splash = r.splash.filter(f => t - f.t < 0.6);
      r.bits = r.bits.filter(f => t - f.t < 0.4);
    },

    draw(ctx, st, t) {
      const gy = GY(), px = PADX(), py = PADY();
      Art.backdrop('#e6f7ff', '#a8dcf2', gy, '#8fcde8');
      const r = st.runtime;
      const bs = st.beatSec;
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / bs : t * 0.8;
      const bob = Math.sin(beatPh * Math.PI * 2) * H * 0.006;
      // 涟漪
      for (let i = 0; i < 3; i++) {
        const y = gy + H * 0.06 + i * H * 0.05;
        ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(W * 0.15 + i * W * 0.3, y, W * 0.12, H * 0.015, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      // 芦苇按拍点头
      const reedNod = Math.sin(beatPh * Math.PI * 2) * 0.12;
      for (const fx of [0.08, 0.22, 0.80, 0.93]) {
        const x = W * fx;
        ctx.strokeStyle = '#4e9a52'; ctx.lineWidth = Math.max(4, H * 0.012); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, gy + H * 0.05);
        ctx.quadraticCurveTo(x + Math.sin(reedNod) * H * 0.1, gy - H * 0.14, x + Math.sin(reedNod) * H * 0.2, gy - H * 0.28);
        ctx.stroke(); ctx.lineCap = 'butt';
        Art.rrect(x + Math.sin(reedNod) * H * 0.2 - H * 0.012, gy - H * 0.36, H * 0.024, H * 0.10, H * 0.012, '#8a6a3a');
      }
      // 星星按拍闪烁
      for (let i = 0; i < 5; i++) {
        const sx = W * (0.12 + i * 0.19), sy = H * (0.10 + (i % 2) * 0.07);
        const tw = 0.5 + 0.5 * Math.sin(beatPh * Math.PI * 2 + i);
        Art.star(sx, sy, H * 0.022 * (0.7 + tw * 0.5), `rgba(255,255,255,${0.45 + tw * 0.45})`);
      }
      // 荷叶
      lotusPad(px, py + bob, H * 0.13, r.splash.length ? 1 : 0);
      // 落下的青蛙
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          if (t < c.t - c.pre || t > c.t + 0.08) continue;
          const p = Math.max(0, Math.min(1, (t - (c.t - c.pre)) / c.pre));
          const s = (c.tag === 'tad' ? H * 0.10 : H * 0.16);
          const x = px + Math.sin(p * 6 + c.beat) * W * 0.03 * (1 - p);
          const y = py - H * 0.05 - (1 - p) * H * 0.62 + Math.sin(p * Math.PI) * H * 0.04;
          frog(x, y, s, { open: p > 0.9, col: c.tag === 'tad' ? '#7ccf68' : '#5cb85c' });
        }
      }
      // 弹飞的青蛙
      for (const f of r.launch) {
        const p = (t - f.t) / 0.55;
        if (p < 0 || p > 1) continue;
        const s = (f.tad ? H * 0.10 : H * 0.16);
        const y = py - H * 0.05 - p * H * 0.95;
        frog(px, y, s, { open: true, mood: 'happy' });
        ctx.globalAlpha = 1 - p;
        for (let i = 0; i < 3; i++) {
          Art.limb(px + (i - 1) * s * 0.3, y + H * 0.05, 1.57, H * 0.10 * (1 - p * 0.5), s * 0.08, 'rgba(255,255,255,.7)');
        }
        ctx.globalAlpha = 1;
      }
      // 落水
      for (const f of r.splash) {
        const p = (t - f.t) / 0.6;
        ctx.globalAlpha = 1 - p;
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + (i - 2) * 0.45;
          Art.circle(px + Math.cos(a) * p * H * 0.16, py - H * 0.02 + Math.sin(a) * p * H * 0.18, H * 0.014, '#bfe9ff');
        }
        ctx.globalAlpha = 1;
      }
      // 命中光圈
      for (const f of r.bits) {
        const p = (t - f.t) / 0.4;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, f.y, H * 0.05 + p * H * 0.10, '#ffe066', 4);
        ctx.globalAlpha = 1;
      }
      // idle：一只青蛙停在荷叶上
      if (st.phase !== 'playing' && !r.launch.length) {
        frog(px, py + bob - H * 0.04, H * 0.16, {});
      }
    },
  };
})();

(function () {
  const lv = getLevel('frogrocket');
  if (lv) lv.impl = makeRH(KitFrogrocket);
  globalThis.KitFrogrocket = KitFrogrocket;
})();
