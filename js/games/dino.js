//  1-4 那个的饵食 Feeding the Beast
//  原版是橘色小霸王龙「那个」：白肚皮、背上一排小刺，站在糖果火山前等饭吃。
//  曲子是人声流行曲，拍点带反拍；花到嘴边的那一刻点击。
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
  const BX = () => W * 0.16;
  const GEO = () => {
    const s = H * 0.30, gy = GY(), bx = BX();
    return { s, gy, bx, hx: bx + s * 0.34, hy: gy - s * 1.02, hr: s * 0.42 };
  };
  const MX = () => { const g = GEO(); return g.hx + g.hr * 0.72; };
  const MY = () => { const g = GEO(); return g.hy + g.hr * 0.24; };
  const SX = () => W * 1.05, SY = () => H * 0.26;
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

  // 橘色小霸王龙（朝右）
  function trex(g, o) {
    const { s, gy, bx, hx, hy, hr } = g;
    const bob = o.bob || 0;
    const col = '#f2913c', dark = '#e07a2a', belly = '#ffe8c8';
    Art.shadow(bx + s * 0.06, gy + s * 0.02, s * 0.44, 0.16);
    // 尾巴
    ctx.beginPath();
    ctx.moveTo(bx - s * 0.26, gy - s * 0.72);
    ctx.quadraticCurveTo(bx - s * 0.80, gy - s * 0.60, bx - s * 1.02, gy - s * 0.20 + bob);
    ctx.quadraticCurveTo(bx - s * 0.86, gy - s * 0.26 + bob, bx - s * 0.70, gy - s * 0.30 + bob);
    ctx.quadraticCurveTo(bx - s * 0.48, gy - s * 0.22, bx - s * 0.20, gy - s * 0.38);
    ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    // 腿
    for (const [lx, k] of [[bx - s * 0.16, 0], [bx + s * 0.15, 1]]) {
      Art.limb(lx, gy - s * 0.34, 1.42 + k * 0.14, s * 0.32, s * 0.17, dark);
      ctx.beginPath();
      ctx.ellipse(lx + s * 0.05, gy - s * 0.02, s * 0.155, s * 0.075, 0, 0, _TAU);
      ctx.fillStyle = dark; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
    // 背刺（画在身体后）
    ctx.fillStyle = '#ffbf6a';
    for (let i = 0; i < 4; i++) {
      const sx2 = bx - s * 0.30 + i * s * 0.15;
      const sy2 = gy - s * (0.90 + Math.sin(i * 1.1) * 0.03) + bob;
      ctx.beginPath();
      ctx.moveTo(sx2 - s * 0.05, sy2);
      ctx.lineTo(sx2 + s * 0.005, sy2 - s * 0.10);
      ctx.lineTo(sx2 + s * 0.06, sy2);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.stroke();
    }
    // 身体
    ctx.beginPath(); ctx.ellipse(bx, gy - s * 0.54 + bob, s * 0.40, s * 0.45, -0.05, 0, _TAU);
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    // 白肚皮
    ctx.beginPath(); ctx.ellipse(bx + s * 0.13, gy - s * 0.47 + bob, s * 0.22, s * 0.31, -0.16, 0, _TAU);
    ctx.fillStyle = belly; ctx.fill();
    // 小短手
    Art.limb(bx + s * 0.24, gy - s * 0.62 + bob, 0.42, s * 0.17, s * 0.07, col);
    ctx.beginPath(); ctx.arc(bx + s * 0.395, gy - s * 0.55 + bob, s * 0.045, 0, _TAU);
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.stroke();
    // 头
    Art.circle(hx, hy + bob, hr, col);
    // 头顶小刺
    ctx.fillStyle = '#ffbf6a';
    for (const [dx2, dy2] of [[-0.70, -0.62], [-0.30, -0.94]]) {
      const px = hx + hr * dx2, py = hy + bob + hr * dy2;
      ctx.beginPath();
      ctx.moveTo(px - hr * 0.10, py + hr * 0.10);
      ctx.lineTo(px + hr * 0.01, py - hr * 0.10);
      ctx.lineTo(px + hr * 0.11, py + hr * 0.10);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    }
    // 口腔（张开时露出来）
    const open = o.open || 0;
    if (open > 0.08) {
      ctx.beginPath();
      ctx.moveTo(hx + hr * 0.16, hy + bob + hr * 0.34);
      ctx.lineTo(hx + hr * 1.02, hy + bob + hr * (0.22 - 0.10 * open));
      ctx.lineTo(hx + hr * 0.98, hy + bob + hr * (0.42 + 0.28 * open));
      ctx.closePath();
      ctx.fillStyle = '#9c3f46'; ctx.fill();
    }
    // 下颚（绕铰点向下开）
    ctx.save();
    ctx.translate(hx + hr * 0.16, hy + bob + hr * 0.34);
    ctx.rotate(open * 0.52);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(hr * 0.45, hr * 0.10, hr * 0.86, hr * 0.02);
    ctx.quadraticCurveTo(hr * 0.85, hr * 0.24, hr * 0.40, hr * 0.26);
    ctx.quadraticCurveTo(hr * 0.10, hr * 0.22, 0, hr * 0.10);
    ctx.closePath();
    ctx.fillStyle = '#f5a24e'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    // 下牙
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 3; i++) {
      const tx = hr * (0.28 + i * 0.19), ty = hr * (0.02 + i * 0.005);
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + hr * 0.035, ty - hr * 0.075); ctx.lineTo(tx + hr * 0.07, ty); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // 眼睛
    if (o.ouch) {
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, hr * 0.05);
      ctx.beginPath();
      ctx.moveTo(hx + hr * 0.22, hy + bob - hr * 0.26); ctx.lineTo(hx + hr * 0.50, hy + bob - hr * 0.14);
      ctx.moveTo(hx + hr * 0.50, hy + bob - hr * 0.28); ctx.lineTo(hx + hr * 0.22, hy + bob - hr * 0.12);
      ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(hx + hr * 0.38, hy + bob - hr * 0.20, hr * 0.20, hr * 0.24, 0, 0, _TAU);
      ctx.fillStyle = '#fff'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      Art.circle(hx + hr * 0.44, hy + bob - hr * 0.19, hr * 0.105, INK);
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(hx + hr * 0.475, hy + bob - hr * 0.235, hr * 0.035, 0, _TAU); ctx.fill();
    }
    // 鼻孔 + 眉毛
    Art.circle(hx + hr * 0.84, hy + bob + hr * 0.06, hr * 0.035, 'rgba(35,33,43,.5)');
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, hr * 0.05);
    ctx.beginPath();
    ctx.moveTo(hx + hr * 0.18, hy + bob - hr * 0.44); ctx.lineTo(hx + hr * 0.52, hy + bob - hr * 0.40);
    ctx.stroke();
    // 腮红
    if (!o.ouch) {
      ctx.fillStyle = 'rgba(255,120,120,.30)';
      ctx.beginPath(); ctx.ellipse(hx + hr * 0.12, hy + bob + hr * 0.12, hr * 0.10, hr * 0.06, 0, 0, _TAU); ctx.fill();
    }
  }

  return {
    id: 'dino', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '那个的饵食', subtitle: ['橘色小恐龙「那个」等着吃花', '曲子带反拍：花到嘴边的那一刻点击'],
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
      const g = GEO();
      Art.backdrop('#ffe9f2', '#ffc2d4', gy, '#e0a0b4');
      // 背景音符
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.font = `${Math.round(H * 0.06)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 0; i < 5; i++) {
        const x = (i * 173 + 80) % W, y = H * 0.10 + Math.sin(t * 1.2 + i) * H * 0.02;
        ctx.fillText(i % 2 ? '♪' : '♫', x, y);
      }
      const r = st.runtime;
      const snapP = r.snap > 0 ? Math.min(1, r.snap / 0.22) : 0;
      const chewWob = r.chew > 0 ? Math.sin((0.3 - r.chew) * 32) * 0.06 : 0;
      trex(g, { open: Math.max(snapP, chewWob > 0 ? 0.25 : 0), ouch: r.ouch > 0, bob: Math.sin(t * 2.2) * H * 0.004 });
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.round(H * 0.036)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(35,33,43,.6)';
      ctx.strokeText('那个', g.hx, g.hy - g.hr * 1.35);
      ctx.fillText('那个', g.hx, g.hy - g.hr * 1.35);

      // 飞来的花
      for (const c of st.cues) {
        if (!c.fired || c.judged) continue;
        const k = (c.t - t) / c.pre;
        if (k > 1 || k < 0) continue;
        const p = 1 - k;
        const hi = c.tag === 'high';
        const x = SX() + (mx - SX()) * p;
        const y = SY() + (my - SY()) * p - Math.sin(p * Math.PI) * H * (hi ? 0.22 : 0.10);
        const fr = H * (hi ? 0.044 : 0.038);
        flower(x, y, fr, PETAL[Math.floor(c.beat) % PETAL.length], p * 5);
        if (hi && p > 0.5) {
          ctx.globalAlpha = 0.55;
          Art.ring(x, y, fr * 1.7, '#ffffff', 3);
          ctx.globalAlpha = 1;
        } else if (p > 0.86) {
          ctx.globalAlpha = 0.55;
          Art.ring(x, y, fr * 1.7, '#ffffff', 3);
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
