//  5-1 捕虫 Flutter Speed
//  挥网捕虫：粉蝶在第 3 声「meep」/第 3 次振翅顶点挥网；
//  蚱蜢在跃过头顶的那一拍挥网。注意看虫子轨迹，网放在头侧不挡脸。
const KitBugcatch = (function () {
  const BPM = 112, BS = 60 / BPM;
  const P = [], MEEP = [];
  for (let i = 0; i < 10; i++) {
    const b = i * 4;
    if (i % 2 === 0) {
      // 粉蝶：meep 在 b,b+1,b+2，第 3 声挥网
      [0, 1, 2].forEach(o => MEEP.push({ b: b + o }));
      P.push({ beat: b + 2, kind: 'tap', pre: 2 * BS, tag: 'butterfly' });
    } else {
      // 蚱蜢：第 4 拍跃过头顶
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
    ctx.fillStyle = '#ff8fb1';
    ctx.beginPath(); ctx.ellipse(x - r * 0.55, y, r * 0.55, wy, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + r * 0.55, y, r * 0.55, wy, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd0e0';
    ctx.beginPath(); ctx.ellipse(x - r * 0.55, y, r * 0.28, wy * 0.55, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + r * 0.55, y, r * 0.28, wy * 0.55, 0.5, 0, Math.PI * 2); ctx.fill();
    Art.limb(x, y - r * 0.45, 1.57, r * 0.9, r * 0.18, '#5a3c40');
    Art.limb(x, y - r * 0.5, -2.2, r * 0.4, r * 0.06, '#5a3c40');
    Art.limb(x, y - r * 0.5, -0.95, r * 0.4, r * 0.06, '#5a3c40');
  }

  function grasshopper(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * 0.45, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#8ed07a'; ctx.fill();
    Art.circle(r * 1.05, -r * 0.12, r * 0.34, '#7ccf68');
    Art.circle(r * 1.2, -r * 0.2, r * 0.07, PAL.ink);
    Art.limb(-r * 0.3, 0, 0.7, r * 0.95, r * 0.14, '#6bbf59');
    Art.limb(-r * 0.5, 0, 2.4, r * 0.7, r * 0.12, '#6bbf59');
    Art.limb(r * 0.5, r * 0.1, 1.5, r * 0.45, r * 0.08, '#6bbf59');
    ctx.restore();
  }

  function dragonfly(x, y, r, hover) {
    const wf = 0.55 + Math.sin(hover * 30) * 0.12;
    ctx.fillStyle = 'rgba(190,235,255,.65)';
    for (const dy of [-r * 0.5, r * 0.1]) {
      ctx.beginPath(); ctx.ellipse(x - r * 0.5, y + dy, r * 1.1, r * 0.24 * wf, -0.25, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + r * 0.5, y + dy, r * 1.1, r * 0.24 * wf, 0.25, 0, Math.PI * 2); ctx.fill();
    }
    Art.rrect(x - r * 1.2, y - r * 0.14, r * 2.2, r * 0.28, r * 0.14, '#4a90d9');
    Art.circle(x + r * 1.05, y, r * 0.34, '#4a90d9');
    Art.circle(x + r * 1.25, y - r * 0.08, r * 0.26, '#7ab8f0');
    Art.circle(x + r * 1.3, y - r * 0.1, r * 0.08, PAL.ink);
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
      Art.backdrop('#e3f7d8', '#a9df9a', gy, '#78bd63');
      // 草丛和花
      for (let i = 0; i < 8; i++) {
        const x = W * (0.05 + i * 0.13), h = H * (0.10 + (i % 3) * 0.04);
        ctx.fillStyle = i % 2 ? '#5fae52' : '#4f9e4a';
        ctx.beginPath();
        ctx.moveTo(x - W * 0.03, gy); ctx.quadraticCurveTo(x, gy - h * 1.4, x + W * 0.01, gy - h);
        ctx.quadraticCurveTo(x + W * 0.02, gy - h * 0.4, x + W * 0.04, gy); ctx.closePath(); ctx.fill();
      }
      // 玩家（右）持网
      const ps = H * 0.38;
      const sp = (t - r.swingT) / 0.28;
      const swing = (sp >= 0 && sp <= 1) ? Math.sin(sp * Math.PI) : 0;
      Art.person(px, gy, ps, {
        body: PAL.yellow, mood: r.ouch > 0 ? 'ouch' : (swing > 0 ? 'happy' : 'flat'),
        armL: 1.9, armR: -1.0 - swing * 0.7,
        lean: r.ouch > 0 ? 0.15 : -swing * 0.08,
        hat: 'straw', outfit: 'overalls', shoe: '#7a5231', pants: '#5a7aa8',
      });
      // 网：握在头侧，不遮脸
      const handX = px + ps * 0.26, handY = gy - ps * 0.98;
      const ang = -1.15 - swing * 0.9;
      const nx = handX + Math.cos(ang) * ps * 0.95, ny = handY + Math.sin(ang) * ps * 0.95;
      Art.limb(handX, handY, ang, ps * 0.62, ps * 0.045, '#8a5a2b');
      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(ang + Math.PI / 2);
      ctx.strokeStyle = '#d8dde6'; ctx.lineWidth = ps * 0.03;
      ctx.beginPath(); ctx.ellipse(0, -ps * 0.10, ps * 0.19, ps * 0.22, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.25)';
      ctx.beginPath(); ctx.ellipse(0, -ps * 0.10, ps * 0.18, ps * 0.21, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('你', px, gy - ps * 1.12);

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
            butterfly(x, y, H * 0.045, Math.sin(p * Math.PI * 3));
            if (p > 0.7) {
              ctx.fillStyle = 'rgba(232,80,58,.85)';
              ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
              ctx.fillText('meep!', x, y - H * 0.07);
            }
          } else if (c.tag === 'grass') {
            const x = W * 0.98 + (tx - W * 0.98) * p;
            const y = gy - H * 0.10 - Math.sin(p * Math.PI) * H * 0.42;
            grasshopper(x, y, H * 0.045, -0.4 + p * 1.2);
          } else {
            // 蜻蜓：冲到面前停住，数 4 拍再挥网
            const rush = Math.min(1, p / 0.25);
            const hx = W * 1.05 + (W * 0.60 - W * 1.05) * rush;
            const hy = H * 0.34 + Math.sin(t * 9) * H * 0.012;
            dragonfly(hx, hy, H * 0.04, t);
            if (rush >= 1) {
              ctx.fillStyle = 'rgba(255,255,255,.9)';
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
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.fillText('没抓到！', px - W * 0.08, H * 0.14);
      }
    },
  };
})();

(function () {
  const lv = getLevel('bugcatch');
  if (lv) lv.impl = makeRH(KitBugcatch);
  globalThis.KitBugcatch = KitBugcatch;
})();
