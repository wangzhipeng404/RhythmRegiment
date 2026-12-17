//  5-4 雨刷 Wiper Boss
//  车内视角：挡风玻璃外是雨夜街景（向消失点收的湿滑街道 + 路灯）。
//  先听指示灯节奏（示范），几拍后雨刷扫来时照该节奏点击跳过去。
const KitWiper = (function () {
  const BPM = 116, BS = 60 / BPM;
  const PRE = 0.4 * BS;
  const OFFS = [0, 1, 3];
  const P = [], DEMO = [];
  for (let g = 0; g < 5; g++) {
    const b = g * 8;
    OFFS.forEach(o => DEMO.push({ b: b + o }));
    OFFS.forEach((o, i) => P.push({ beat: b + 4 + o, kind: 'tap', pre: PRE, tag: g >= 2 && i % 2 === 1 ? 'L' : (g >= 2 && i % 2 === 0 ? 'R' : 'both') }));
  }
  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 7], [1, 5], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];
  const GY = () => H * 0.82;
  // 仪表台上的小司机（红色雨衣 + 雨帽）
  function driver(x, gy, s, o) {
    o = o || {};
    const ink = INK, lw = Math.max(2, s * 0.02);
    const jh = o.jh || 0;
    const y = gy - jh;
    Art.shadow(x, gy + s * 0.01, s * 0.22 * (1 - jh / (H * 0.1)), 0.2);
    for (const sd of [-1, 1]) {
      const a = sd > 0 ? 1.62 : 1.9;
      const kx = x + sd * s * 0.1 + Math.cos(a) * s * 0.19, ky = y - s * 0.36 + Math.sin(a) * s * 0.19;
      Art.limb(x + sd * s * 0.1, y - s * 0.36, a, s * 0.19, s * 0.08, '#5a7aa8');
      Art.limb(kx, ky, a + 0.3, s * 0.18, s * 0.07, '#5a7aa8');
      Art.circle(kx + Math.cos(a + 0.3) * s * 0.18, ky + Math.sin(a + 0.3) * s * 0.18, s * 0.04, '#e8cf4a');
    }
    // 雨衣身
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.5, s * 0.19, s * 0.2, 0, 0, _TAU);
    const bg = ctx.createLinearGradient(x - s * 0.19, 0, x + s * 0.19, 0);
    bg.addColorStop(0, '#ff6a55'); bg.addColorStop(1, '#d0382a');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 头
    const hy = y - s * 0.72;
    Art.circle(x, hy, s * 0.13, '#ffd9b0');
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.arc(x, hy, s * 0.13, 0, _TAU); ctx.stroke();
    // 脸
    if (o.ouch) {
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sd * s * 0.04 - s * 0.025, hy - s * 0.01); ctx.lineTo(x + sd * s * 0.04 + s * 0.025, hy + s * 0.02); ctx.stroke(); }
    } else {
      for (const sd of [-1, 1]) { Art.circle(x + sd * s * 0.05, hy, s * 0.016, ink); }
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7;
      ctx.beginPath(); ctx.arc(x, hy + s * 0.04, s * 0.03, 0.2, Math.PI - 0.2); ctx.stroke();
    }
    // 雨帽
    ctx.fillStyle = '#e8503a';
    ctx.beginPath(); ctx.arc(x, hy - s * 0.03, s * 0.14, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, hy - s * 0.05, s * 0.2, s * 0.04, 0, 0, _TAU); ctx.fill(); ctx.stroke();
    // 手臂（跳时举起）
    for (const [sd, a] of [[-1, o.ouch ? 2.9 : 2.1], [1, o.ouch ? -1.0 : (o.up ? -0.5 : 1.1)]]) {
      Art.limb(x + sd * s * 0.16, y - s * 0.58, a, s * 0.2, s * 0.055, '#e8503a');
      Art.circle(x + sd * s * 0.16 + Math.cos(a) * s * 0.2, y - s * 0.58 + Math.sin(a) * s * 0.2, s * 0.04, '#ffd9b0');
    }
  }
  return {
    id: 'wiper', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '雨刷', subtitle: ['先听指示灯闪的节奏', '几拍后照该节奏点击跳过扫来的雨刷'],
    perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const demoDefs = (st.O && st.O.demos) || DEMO;
      const demo = demoDefs.filter(d => !rng || (d.b >= rng[0] - 1e-6 && d.b < rng[1] - 1e-6));
      st.runtime = {
        demo: demo.map(d => ({ t: st.playStart + (d.b - shift) * st.beatSec, fired: false })),
        demoFlash: 0, jumpT: -9, jumpDir: 0, ouch: 0, sweepT: -9, bits: [],
      };
    },

    onCue(c, t, st) { st.runtime.sweepT = t; },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.jumpT = t;
      r.jumpDir = c.tag === 'L' ? -1 : (c.tag === 'R' ? 1 : (r.jumpDir === 0 ? -1 : -r.jumpDir));
      playSfx('zip'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.10 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.demoFlash > 0) r.demoFlash -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.35);
      if (st.phase === 'playing') {
        for (const ev of r.demo) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx('indicator'); r.demoFlash = 0.14; }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : t;
      const spread = Math.sin(beatPh * Math.PI * 0.5);
      const sp = (t - r.sweepT) / 0.3;
      const swish = (sp >= 0 && sp <= 1) ? Math.sin(sp * Math.PI) : 0;
      const jp = (t - r.jumpT) / 0.42;
      const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.10 : 0;
      const baseX = W * 0.5;
      const hopX = baseX + r.jumpDir * W * 0.07 * ((jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) : 0);

      // 雨夜街景（透过挡风玻璃）
      const hz = gy - H * 0.14;
      const skyG = ctx.createLinearGradient(0, 0, 0, hz);
      skyG.addColorStop(0, '#1a2540'); skyG.addColorStop(0.7, '#2a3a5c'); skyG.addColorStop(1, '#3d4d63');
      ctx.fillStyle = skyG; ctx.fillRect(0, 0, W, hz);
      // 远处路灯 + 建筑
      for (let i = 0; i < 5; i++) {
        const bx = W * (0.08 + i * 0.2), bw = W * (0.08 + ((i * 7) % 3) * 0.02);
        const bh = H * (0.12 + ((i * 11) % 4) * 0.03);
        ctx.fillStyle = '#1e2a44';
        ctx.fillRect(bx, hz - bh, bw, bh);
        for (let wy = 0; wy < 3; wy++) {
          for (let wx = 0; wx < 2; wx++) {
            if ((i + wy + wx) % 3 !== 0) {
              ctx.fillStyle = `rgba(255,220,140,${0.3 + 0.3 * Math.sin(t + i + wy)})`;
              ctx.fillRect(bx + bw * 0.2 + wx * bw * 0.35, hz - bh + H * 0.015 + wy * H * 0.028, bw * 0.18, H * 0.012);
            }
          }
        }
      }
      // 湿滑街道（透视 + 反光）
      const rg = ctx.createLinearGradient(0, hz, 0, gy);
      rg.addColorStop(0, '#2a3550'); rg.addColorStop(1, '#151b2c');
      ctx.fillStyle = rg; ctx.fillRect(0, hz, W, gy - hz);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, hz, W, gy - hz); ctx.clip();
      // 车道线（向消失点）
      ctx.strokeStyle = 'rgba(255,220,120,.5)';
      for (const off of [-0.18, 0.18]) {
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(W * (0.5 + off * 0.4), hz); ctx.lineTo(W * (0.5 + off * 3), gy); ctx.stroke();
      }
      // 路灯反光光斑
      for (let i = 0; i < 4; i++) {
        const lx = W * (0.2 + i * 0.2);
        const lg2 = ctx.createRadialGradient(lx, hz + H * 0.02, 2, lx, hz + H * 0.02, H * 0.06);
        lg2.addColorStop(0, 'rgba(255,220,140,.5)'); lg2.addColorStop(1, 'rgba(255,220,140,0)');
        ctx.fillStyle = lg2; ctx.beginPath(); ctx.arc(lx, hz + H * 0.02, H * 0.06, 0, _TAU); ctx.fill();
      }
      ctx.restore();
      // 雨
      ctx.strokeStyle = 'rgba(200,225,245,.5)'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 26; i++) {
        const x = (i * 97) % W;
        const y = ((t * H * 1.5 + i * 53) % (gy));
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + H * 0.035); ctx.stroke();
      }
      // 雨刷（两支，从下沿摆）
      const pivotY = H * 0.92;
      for (const side of [-1, 1]) {
        const wx = W * 0.5 + side * W * 0.16;
        const ang = -Math.PI / 2 + side * (0.35 + spread * 0.25) + side * swish * 0.5;
        ctx.strokeStyle = '#1c222e'; ctx.lineWidth = H * 0.024; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(wx, pivotY); ctx.lineTo(wx + Math.cos(ang) * H * 0.52, pivotY + Math.sin(ang) * H * 0.52); ctx.stroke();
        ctx.strokeStyle = '#2a3242'; ctx.lineWidth = H * 0.045;
        ctx.beginPath();
        const bax = wx + Math.cos(ang) * H * 0.28, bay = pivotY + Math.sin(ang) * H * 0.28;
        ctx.moveTo(bax, bay); ctx.lineTo(wx + Math.cos(ang) * H * 0.5, pivotY + Math.sin(ang) * H * 0.5);
        ctx.stroke(); ctx.lineCap = 'butt';
      }
      // 仪表台
      const dashG = ctx.createLinearGradient(0, gy, 0, H);
      dashG.addColorStop(0, '#2a3346'); dashG.addColorStop(1, '#141a28');
      ctx.fillStyle = dashG;
      ctx.beginPath();
      ctx.moveTo(0, H); ctx.lineTo(0, gy + H * 0.02);
      ctx.quadraticCurveTo(W * 0.3, gy - H * 0.02, W * 0.5, gy + H * 0.01);
      ctx.quadraticCurveTo(W * 0.7, gy - H * 0.02, W, gy + H * 0.02);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, gy + H * 0.02); ctx.quadraticCurveTo(W * 0.5, gy - H * 0.01, W, gy + H * 0.02); ctx.stroke();
      // 方向盘（左）
      const sx = W * 0.24, sy = gy + H * 0.05;
      ctx.strokeStyle = '#0e1420'; ctx.lineWidth = H * 0.03;
      ctx.beginPath(); ctx.arc(sx, sy, H * 0.07, 0, _TAU); ctx.stroke();
      ctx.lineWidth = H * 0.014;
      for (let a = 0; a < 3; a++) {
        const aa = a * Math.PI * 2 / 3 - Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(aa) * H * 0.07, sy + Math.sin(aa) * H * 0.07); ctx.stroke();
      }
      // 司机（仪表台上）
      driver(hopX, gy - H * 0.01, H * 0.30, { jh, up: jh > 0, ouch: r.ouch > 0 });
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      ctx.font = `bold ${Math.round(H * 0.028)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(2, H * 0.005); ctx.strokeStyle = 'rgba(20,25,40,.7)';
      ctx.strokeText('你', hopX, gy - H * 0.40 - jh);
      ctx.fillText('你', hopX, gy - H * 0.40 - jh);
      // 左上指示灯
      const lx = W * 0.11, ly = H * 0.14;
      Art.rrect(lx - H * 0.05, ly - H * 0.035, H * 0.10, H * 0.07, 8, '#2a3140');
      Art.circle(lx, ly, H * 0.022, r.demoFlash > 0 ? '#ffe066' : '#6a7280');
      if (r.demoFlash > 0) {
        ctx.fillStyle = 'rgba(255,224,102,.3)';
        ctx.beginPath(); ctx.arc(lx, ly, H * 0.055, 0, _TAU); ctx.fill();
      }
      // 提示
      if (st.phase === 'playing') {
        const inResp = st.cues.some(c => !c.judged && t >= c.t - c.pre - 0.1 && t <= c.t + 0.3);
        ctx.font = `bold ${Math.round(H * 0.034)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(2, H * 0.006); ctx.strokeStyle = 'rgba(20,25,40,.7)';
        ctx.strokeText(inResp ? '复述！' : '听指示灯…', W * 0.5, H * 0.11);
        ctx.fillStyle = 'rgba(255,255,255,.9)';
        ctx.fillText(inResp ? '复述！' : '听指示灯…', W * 0.5, H * 0.11);
      }
      for (const f of r.bits) {
        const p = (t - f.t) / 0.35;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, f.y, H * 0.04 + p * H * 0.08, '#ffe066', 3);
        ctx.globalAlpha = 1;
      }
      if (r.ouch > 0) {
        ctx.font = `bold ${Math.round(H * 0.05)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, H * 0.009); ctx.strokeStyle = 'rgba(255,255,255,.85)';
        ctx.strokeText('被雨刷扫到了！', W * 0.5, H * 0.68);
        ctx.fillStyle = '#ff5555';
        ctx.fillText('被雨刷扫到了！', W * 0.5, H * 0.68);
      }
    },
  };
})();
(function () {
  const lv = getLevel('wiper');
  if (lv) lv.impl = makeRH(KitWiper);
  globalThis.KitWiper = KitWiper;
})();
