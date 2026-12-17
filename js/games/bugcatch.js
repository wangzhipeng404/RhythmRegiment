//  5-1 捕虫 Flutter Speed
//  立体花田：远山近草向消失点收，蝴蝶/蚱蜢/蜻蜓从右侧飞入。
//  草帽小牧童持网：粉蝶第 3 声 meep 振翅顶点挥网；蚱蜢跃过头顶那拍挥网；
//  蜻蜓冲到面前停住，数四拍再挥网。网放在头侧不挡脸。
const KitBugcatch = (function () {
  const BPM = 112, BS = 60 / BPM;
  const P = [], MEEP = [];
  for (let i = 0; i < 10; i++) {
    const b = i * 4;
    if (i % 2 === 0) {
      [0, 1, 2].forEach(o => MEEP.push({ b: b + o }));
      P.push({ beat: b + 2, kind: 'tap', pre: 2 * BS, tag: 'butterfly' });
    } else {
      P.push({ beat: b + 3, kind: 'tap', pre: 1.5 * BS, tag: 'grass' });
    }
  }

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 9], [2, 12], [3, 9]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;
  const PX = () => W * 0.72;

  function butterfly(x, y, r, flap) {
    const wy = r * (0.55 + flap * 0.35);
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(x + sd * r * 0.55, y, r * 0.55, wy, sd * 0.5, 0, _TAU);
      const g = ctx.createLinearGradient(x, y - wy, x, y + wy);
      g.addColorStop(0, '#ffb3cd'); g.addColorStop(1, '#ff6f9c');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, r * 0.06); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x + sd * r * 0.55, y, r * 0.28, wy * 0.55, sd * 0.5, 0, _TAU);
      ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.fill();
    }
    Art.limb(x, y - r * 0.45, 1.57, r * 0.9, r * 0.16, '#5a3c40');
    Art.limb(x, y - r * 0.5, -2.2, r * 0.4, r * 0.05, '#5a3c40');
    Art.limb(x, y - r * 0.5, -0.95, r * 0.4, r * 0.05, '#5a3c40');
    Art.circle(x + r * 0.05, y - r * 0.45, r * 0.12, '#5a3c40');
  }

  function grasshopper(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * 0.45, 0, 0, _TAU);
    const g = ctx.createLinearGradient(0, -r * 0.4, 0, r * 0.4);
    g.addColorStop(0, '#a4e088'); g.addColorStop(1, '#6bbf59');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, r * 0.06); ctx.stroke();
    Art.circle(r * 1.05, -r * 0.12, r * 0.34, '#7ccf68');
    Art.circle(r * 1.2, -r * 0.2, r * 0.07, PAL.ink);
    Art.limb(-r * 0.3, 0, 0.7, r * 0.95, r * 0.14, '#5aa84a');
    Art.limb(-r * 0.5, 0, 2.4, r * 0.7, r * 0.12, '#5aa84a');
    Art.limb(r * 0.5, r * 0.1, 1.5, r * 0.45, r * 0.08, '#5aa84a');
    ctx.restore();
  }

  function dragonfly(x, y, r, hover) {
    const wf = 0.55 + Math.sin(hover * 30) * 0.12;
    ctx.fillStyle = 'rgba(190,235,255,.65)';
    for (const dy of [-r * 0.5, r * 0.1]) {
      ctx.beginPath(); ctx.ellipse(x - r * 0.5, y + dy, r * 1.1, r * 0.24 * wf, -0.25, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + r * 0.5, y + dy, r * 1.1, r * 0.24 * wf, 0.25, 0, _TAU); ctx.fill();
    }
    Art.rrect(x - r * 1.2, y - r * 0.14, r * 2.2, r * 0.28, r * 0.14, '#4a90d9');
    Art.circle(x + r * 1.05, y, r * 0.34, '#4a90d9');
    Art.circle(x + r * 1.25, y - r * 0.08, r * 0.26, '#7ab8f0');
    Art.circle(x + r * 1.3, y - r * 0.1, r * 0.08, PAL.ink);
  }

  // —— 草帽小牧童 ——
  function kid(x, gy, s, o) {
    o = o || {};
    const swing = Math.max(0, o.swing || 0);
    const ink = INK, lw = Math.max(2, s * 0.016);
    const lean = o.ouch ? 0.15 : -swing * 0.08;
    Art.shadow(x, gy + s * 0.01, s * 0.24, 0.20);
    ctx.save();
    ctx.translate(x, gy); ctx.rotate(lean); ctx.translate(-x, -gy);
    // 腿
    for (const sd of [-1, 1]) {
      Art.limb(x + sd * s * 0.10, gy - s * 0.42, sd > 0 ? 1.62 : 1.9, s * 0.42, s * 0.09, '#5a7aa8');
      Art.circle(x + sd * s * 0.10 + Math.cos(sd > 0 ? 1.62 : 1.9) * s * 0.42, gy - s * 0.42 + Math.sin(sd > 0 ? 1.62 : 1.9) * s * 0.42, s * 0.05, '#7a5231');
    }
    // 背带裤身
    ctx.beginPath(); ctx.ellipse(x, gy - s * 0.55, s * 0.20, s * 0.20, 0, 0, _TAU);
    const bg = ctx.createLinearGradient(x - s * 0.2, 0, x + s * 0.2, 0);
    bg.addColorStop(0, '#ffd24a'); bg.addColorStop(1, '#f0a81e');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 背带
    ctx.strokeStyle = '#5a7aa8'; ctx.lineWidth = s * 0.05;
    ctx.beginPath(); ctx.moveTo(x - s * 0.12, gy - s * 0.40); ctx.lineTo(x - s * 0.08, gy - s * 0.68); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s * 0.12, gy - s * 0.40); ctx.lineTo(x + s * 0.08, gy - s * 0.68); ctx.stroke();
    // 左臂
    Art.limb(x - s * 0.18, gy - s * 0.66, 1.9, s * 0.24, s * 0.06, '#ffd9b0');
    Art.circle(x - s * 0.18 + Math.cos(1.9) * s * 0.24, gy - s * 0.66 + Math.sin(1.9) * s * 0.24, s * 0.04, '#ffd9b0');
    // 头
    const hy = gy - s * 0.82;
    Art.circle(x, hy, s * 0.14, '#ffd9b0');
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.arc(x, hy, s * 0.14, 0, _TAU); ctx.stroke();
    // 脸
    if (o.ouch) {
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
      ctx.beginPath(); ctx.moveTo(x + s * 0.02, hy - s * 0.02); ctx.lineTo(x + s * 0.07, hy + s * 0.03); ctx.stroke();
    } else {
      Art.circle(x + s * 0.06, hy - s * 0.01, s * 0.02, ink);
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7;
      ctx.beginPath(); ctx.arc(x + s * 0.04, hy + s * 0.05, s * 0.03, 0.2, Math.PI - 0.2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,140,120,.4)';
    ctx.beginPath(); ctx.ellipse(x + s * 0.10, hy + s * 0.03, s * 0.03, s * 0.018, 0, 0, _TAU); ctx.fill();
    // 草帽
    ctx.fillStyle = '#e8c060';
    ctx.beginPath(); ctx.ellipse(x, hy - s * 0.09, s * 0.26, s * 0.05, -0.1, 0, _TAU); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.14, hy - s * 0.09); ctx.quadraticCurveTo(x, hy - s * 0.28, x + s * 0.14, hy - s * 0.09); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e8503a'; ctx.fillRect(x - s * 0.14, hy - s * 0.12, s * 0.28, s * 0.03);
    // 右臂（持网，挥动）
    const handX = x + s * 0.18, handY = gy - s * 0.68;
    const ang = -1.15 - swing * 0.9;
    Art.limb(handX, handY, ang, s * 0.26, s * 0.06, '#ffd9b0');
    const hx = handX + Math.cos(ang) * s * 0.26, hy2 = handY + Math.sin(ang) * s * 0.26;
    Art.circle(hx, hy2, s * 0.04, '#ffd9b0');
    // 网
    const nx = hx + Math.cos(ang) * s * 0.55, ny = hy2 + Math.sin(ang) * s * 0.55;
    Art.limb(hx, hy2, ang, s * 0.55, s * 0.03, '#8a5a2b');
    ctx.save(); ctx.translate(nx, ny); ctx.rotate(ang + Math.PI / 2);
    ctx.strokeStyle = '#d8dde6'; ctx.lineWidth = s * 0.025;
    ctx.beginPath(); ctx.ellipse(0, -s * 0.10, s * 0.16, s * 0.18, 0, 0, _TAU); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.3)';
    ctx.beginPath(); ctx.ellipse(0, -s * 0.10, s * 0.15, s * 0.17, 0, 0, _TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(i * s * 0.05, -s * 0.27); ctx.lineTo(i * s * 0.05, s * 0.06); ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
    return { handX, handY };
  }

  return {
    id: 'bugcatch', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '捕虫', subtitle: ['粉蝶在第 3 声 meep 振翅顶点挥网', '蚱蜢在跃过头顶的那一拍挥网'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const defs = (st.O && st.O.meeps) || MEEP;
      const meeps = defs.filter(m => !rng || (m.b >= rng[0] - 1e-6 && m.b < rng[1] - 1e-6));
      st.runtime = {
        meeps: meeps.map(m => ({ t: st.playStart + (m.b - shift) * st.beatSec, fired: false })),
        swingT: -9, ouch: 0, bits: [], caught: [],
      };
    },

    onCue(c, t, st) { playSfx(c.tag === 'dragon' ? 'whoosh' : 'flit'); },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.swingT = t;
      playSfx('net'); playSfx('zip'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: PX() - W * 0.08, y: GY() - H * 0.36, tag: c.tag });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.45);
      if (st.phase === 'playing') {
        for (const ev of r.meeps) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx('meep'); }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY(), px = PX();
      const r = st.runtime;
      const bp = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : 0;
      const zoom = bp >= 20 ? 1 + Math.min(0.06, (bp - 20) * 0.015) : 1;
      Art.backdrop('#e3f7d8', '#a9df9a', gy, '#78bd63');

      Art.camera(zoom, px - W * 0.05, gy - H * 0.3, () => {
        // —— 天空 & 远山 ——
        const hz = gy - H * 0.10;
        const skyG = ctx.createLinearGradient(0, 0, 0, hz);
        skyG.addColorStop(0, '#a8e4ff'); skyG.addColorStop(0.7, '#d8f4ff'); skyG.addColorStop(1, '#eafbe8');
        ctx.fillStyle = skyG; ctx.fillRect(0, 0, W, hz);
        Art.circle(W * 0.14, H * 0.12, H * 0.04, '#fff2a8');
        const puff = (x, y, w, a) => {
          ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(x, y, w * 0.42, 0, _TAU);
          ctx.arc(x + w * 0.36, y - w * 0.10, w * 0.30, 0, _TAU);
          ctx.arc(x - w * 0.34, y - w * 0.04, w * 0.26, 0, _TAU);
          ctx.fill(); ctx.restore();
        };
        puff(((t * 8) % (W + 200)) - 100, H * 0.09, W * 0.12, 0.9);
        puff(W * 0.5, H * 0.14, W * 0.08, 0.7);
        // 远山
        ctx.fillStyle = '#8fce9a';
        ctx.beginPath();
        ctx.moveTo(0, hz);
        ctx.quadraticCurveTo(W * 0.2, hz - H * 0.08, W * 0.45, hz - H * 0.01);
        ctx.quadraticCurveTo(W * 0.7, hz - H * 0.09, W, hz - H * 0.02);
        ctx.lineTo(W, hz + 4); ctx.lineTo(0, hz + 4); ctx.closePath(); ctx.fill();
        // 中景花丛带
        const bandY = hz + H * 0.02;
        ctx.fillStyle = '#8ed07a'; ctx.fillRect(0, bandY, W, gy - bandY);
        // 透视花（远小近大）
        const flower = (fx, fy, fr, col) => {
          ctx.strokeStyle = '#4f9e4a'; ctx.lineWidth = Math.max(1.4, fr * 0.2);
          ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - fr * 2.2); ctx.stroke();
          for (let i = 0; i < 5; i++) {
            const a = i * _TAU / 5;
            Art.circle(fx + Math.cos(a) * fr, fy - fr * 2.2 + Math.sin(a) * fr, fr * 0.6, col);
          }
          Art.circle(fx, fy - fr * 2.2, fr * 0.5, '#ffe066');
        };
        for (let i = 0; i < 9; i++) {
          const q = (i + 0.5) / 9;
          const fx = W * (0.02 + q * 0.96) + (i % 2 ? 20 : -14);
          const fy = bandY + (gy - bandY) * q * q;
          flower(fx, fy, H * (0.008 + q * 0.02), i % 2 ? '#ff8fb1' : '#c99ae0');
        }
        // 前景大草丛（左下）
        ctx.save();
        for (let i = 0; i < 6; i++) {
          const gx = W * (0.02 + i * 0.03), gh = H * (0.10 + (i % 3) * 0.05);
          ctx.fillStyle = i % 2 ? '#5fae52' : '#4f9e4a';
          ctx.beginPath();
          ctx.moveTo(gx - W * 0.03, gy + H * 0.05);
          ctx.quadraticCurveTo(gx, gy + H * 0.05 - gh * 1.5, gx + W * 0.01, gy + H * 0.05 - gh);
          ctx.quadraticCurveTo(gx + W * 0.02, gy + H * 0.05 - gh * 0.4, gx + W * 0.04, gy + H * 0.05);
          ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        // 地面亮边
        ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(0, gy - H * 0.01, W, 3);

        // —— 玩家 ——
        const ps = H * 0.40;
        const sp = (t - r.swingT) / 0.28;
        const swing = (sp >= 0 && sp <= 1) ? Math.sin(sp * Math.PI) : 0;
        kid(px, gy - H * 0.02, ps, { swing, ouch: r.ouch > 0 });
        ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, H * 0.006); ctx.strokeStyle = 'rgba(35,50,30,.5)';
        ctx.strokeText('你', px, gy - ps * 1.08); ctx.fillStyle = '#fff';
        ctx.fillText('你', px, gy - ps * 1.08);

        // 虫子
        if (st.phase === 'playing') {
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            const k = (c.t - t) / c.pre;
            if (k > 1 || k < 0) continue;
            const p = 1 - k;
            const tx = px - W * 0.08, ty = gy - H * 0.36;
            if (c.tag === 'butterfly') {
              const x = W * 0.98 + (tx - W * 0.98) * p;
              const y = H * 0.20 + (ty - H * 0.20) * p + Math.sin(p * Math.PI * 3) * H * 0.05;
              butterfly(x, y, H * 0.048, Math.sin(p * Math.PI * 3));
              if (p > 0.7) {
                ctx.fillStyle = 'rgba(232,80,58,.9)';
                ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
                ctx.fillText('meep!', x, y - H * 0.07);
              }
            } else if (c.tag === 'grass') {
              const x = W * 0.98 + (tx - W * 0.98) * p;
              const y = gy - H * 0.10 - Math.sin(p * Math.PI) * H * 0.42;
              grasshopper(x, y, H * 0.048, -0.4 + p * 1.2);
            } else {
              const rush = Math.min(1, p / 0.25);
              const hx = W * 1.05 + (W * 0.60 - W * 1.05) * rush;
              const hy = H * 0.34 + Math.sin(t * 9) * H * 0.012;
              dragonfly(hx, hy, H * 0.04, t);
              if (rush >= 1) {
                ctx.fillStyle = 'rgba(255,255,255,.95)';
                ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
                ctx.fillText('…' + Math.ceil(c.t - t), hx, hy + H * 0.09);
              }
            }
          }
        }
        // 挥网弧光
        const sp2 = (t - r.swingT) / 0.28;
        if (sp2 >= 0 && sp2 <= 1) {
          ctx.save(); ctx.globalAlpha = 1 - sp2;
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = H * 0.02;
          ctx.beginPath(); ctx.arc(px + ps * 0.2, gy - ps * 0.9, ps * (0.6 + sp2 * 0.3), -2.4 + sp2, -0.6 + sp2); ctx.stroke();
          ctx.restore();
        }
        for (const f of r.bits) {
          const p = (t - f.t) / 0.45;
          ctx.globalAlpha = 1 - p;
          Art.ring(f.x, f.y, H * 0.04 + p * H * 0.09, '#ffe066', 3);
          ctx.globalAlpha = 1;
        }
        if (r.ouch > 0) {
          ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(255,255,255,.85)';
          ctx.strokeText('没抓到！', px - W * 0.08, H * 0.14);
          ctx.fillStyle = '#ff5555';
          ctx.fillText('没抓到！', px - W * 0.08, H * 0.14);
        }
      });
    },
  };
})();

(function () {
  const lv = getLevel('bugcatch');
  if (lv) lv.impl = makeRH(KitBugcatch);
  globalThis.KitBugcatch = KitBugcatch;
})();
