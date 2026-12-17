//  5-4 雨刷 Wiper Boss
//  原版《ワイパー》构图：雨灰街景前从车头正面看挡风玻璃——青蓝玻璃 + 粉/青两只圆球小人
//  （带镜下倒影）+ 底部停靠的双雨刷 + 黑引擎盖与后视镜闪灯。
//  先听指示灯节奏（后视镜闪灯示范），几拍后雨刷扫来时照该节奏点击跳过。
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
  const GL = { x0: W * 0.075, x1: W * 0.925, y0: H * 0.115, y1: H * 0.80 }; // 挡风玻璃外沿（梯形）

  function bone(x1, y1, x2, y2, w, col, ink, lw) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink; ctx.lineWidth = w + lw * 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.lineCap = 'butt';
  }

  function glassPath() {
    const r = W * 0.035;
    const tl = { x: W * 0.175, y: GL.y0 }, tr = { x: W * 0.825, y: GL.y0 };
    const br = { x: GL.x1, y: GL.y1 }, bl = { x: GL.x0, y: GL.y1 };
    ctx.beginPath();
    ctx.moveTo(tl.x + r, tl.y);
    ctx.lineTo(tr.x - r, tl.y);
    ctx.quadraticCurveTo(tr.x, tl.y, tr.x + (br.x - tr.x) * 0.09, tl.y + r);
    ctx.lineTo(br.x - r * 0.3, br.y - r * 0.7);
    ctx.quadraticCurveTo(br.x + r * 0.2, br.y, br.x - r, br.y);
    ctx.lineTo(bl.x + r, bl.y);
    ctx.quadraticCurveTo(bl.x - r * 0.2, bl.y, bl.x + r * 0.3, bl.y - r * 0.7);
    ctx.lineTo(tl.x - (tl.x - bl.x) * 0.09, tl.y + r);
    ctx.quadraticCurveTo(tl.x, tl.y, tl.x + r, tl.y);
    ctx.closePath();
  }

  // —— 圆球小人（粉=玩家 / 青=同伴；黑眼罩 + 圆头 + 短腿）——
  function mascot(x, feetY, s, o) {
    o = o || {};
    const C = o.cyan
      ? { hi: '#ccf9f1', mid: '#8ee8db', lo: '#5cc9bb', ink: '#1b3a3c' }
      : { hi: '#ffc2dd', mid: '#ff96c4', lo: '#ef66a2', ink: '#3d1c2d' };
    const ink = C.ink, lw = Math.max(1.8, s * 0.024);
    ctx.save();
    ctx.translate(x, feetY);
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    if (o.sq) ctx.scale(1 / o.sq, o.sq);
    if (!o.ghost) Art.shadow(0, s * 0.015, s * 0.23, 0.24);
    // 腿 + 小脚
    for (const sd of [-1, 1]) {
      bone(sd * s * 0.072, -s * 0.20, sd * s * 0.082, -s * 0.035, s * 0.068, C.lo, ink, lw);
      ctx.beginPath(); ctx.ellipse(sd * s * 0.105, -s * 0.022, s * 0.058, s * 0.026, sd * 0.2, 0, _TAU);
      ctx.fillStyle = C.mid; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    }
    // 手臂（普通：斜下张开；跳起：高举；被扫：乱挥）
    for (const sd of [-1, 1]) {
      let hx, hy;
      if (o.ouch) { hx = sd * s * 0.30; hy = -s * 0.60; }
      else if (o.armUp) { hx = sd * s * 0.30; hy = -s * 0.545; }
      else { hx = sd * s * 0.265; hy = -s * 0.375; }
      bone(sd * s * 0.125, -s * 0.475, hx, hy, s * 0.056, C.mid, ink, lw);
      ctx.beginPath(); ctx.arc(hx, hy, s * 0.043, 0, _TAU);
      ctx.fillStyle = C.hi; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    }
    // 身子（梨形）
    ctx.beginPath();
    ctx.moveTo(-s * 0.105, -s * 0.56);
    ctx.bezierCurveTo(-s * 0.195, -s * 0.44, -s * 0.175, -s * 0.20, -s * 0.055, -s * 0.165);
    ctx.quadraticCurveTo(0, -s * 0.145, s * 0.055, -s * 0.165);
    ctx.bezierCurveTo(s * 0.175, -s * 0.20, s * 0.195, -s * 0.44, s * 0.105, -s * 0.56);
    ctx.closePath();
    const bg = ctx.createLinearGradient(0, -s * 0.56, 0, -s * 0.15);
    bg.addColorStop(0, C.mid); bg.addColorStop(1, C.lo);
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 肚皮亮斑
    ctx.beginPath(); ctx.ellipse(-s * 0.03, -s * 0.35, s * 0.07, s * 0.10, -0.2, 0, _TAU);
    ctx.fillStyle = 'rgba(255,255,255,.30)'; ctx.fill();

    // 圆头
    const hy = -s * 0.69, hr = s * 0.295;
    const hg = ctx.createLinearGradient(0, hy - hr, 0, hy + hr);
    hg.addColorStop(0, C.hi); hg.addColorStop(0.55, C.mid); hg.addColorStop(1, C.lo);
    ctx.beginPath(); ctx.arc(0, hy, hr, 0, _TAU);
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 头顶高光
    ctx.beginPath(); ctx.ellipse(-hr * 0.34, hy - hr * 0.55, hr * 0.34, hr * 0.16, -0.4, 0, _TAU);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();

    // 黑色眼罩（墨镜式）
    ctx.save();
    ctx.translate(0, hy - hr * 0.02); ctx.rotate(-0.05);
    roundRect(-hr * 0.80, -hr * 0.36, hr * 1.60, hr * 0.64, hr * 0.30);
    ctx.fillStyle = '#23212c'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.stroke();
    // 镜面反光
    ctx.strokeStyle = 'rgba(255,255,255,.40)'; ctx.lineWidth = lw * 0.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-hr * 0.58, -hr * 0.20); ctx.lineTo(-hr * 0.28, -hr * 0.24); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hr * 0.14, -hr * 0.24); ctx.lineTo(hr * 0.44, -hr * 0.26); ctx.stroke();
    ctx.lineCap = 'butt';
    // 镜片里的眼睛
    if (o.ouch) {
      ctx.strokeStyle = '#fff'; ctx.lineWidth = lw * 1.1; ctx.lineCap = 'round';
      for (const sd of [-1, 1]) {
        const ex = sd * hr * 0.38, ey = hr * 0.02, er = hr * 0.13;
        ctx.beginPath();
        ctx.moveTo(ex - er, ey - er); ctx.lineTo(ex + er, ey + er);
        ctx.moveTo(ex + er, ey - er); ctx.lineTo(ex - er, ey + er);
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
    } else {
      const look = o.lookX || 0;
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.ellipse(sd * hr * 0.38 + look * hr * 0.06, hr * 0.02, hr * 0.15, hr * 0.20, 0, 0, _TAU);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.beginPath(); ctx.arc(sd * hr * 0.38 + look * hr * 0.12, hr * 0.03, hr * 0.075, 0, _TAU);
        ctx.fillStyle = '#16141c'; ctx.fill();
      }
    }
    ctx.restore();

    // 嘴
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineCap = 'round';
    if (o.ouch) {
      ctx.beginPath(); ctx.ellipse(0, hy + hr * 0.52, hr * 0.16, hr * 0.20, 0, 0, _TAU);
      ctx.fillStyle = '#3a1c2a'; ctx.fill(); ctx.stroke();
    } else if (o.armUp) {
      ctx.beginPath(); ctx.ellipse(0, hy + hr * 0.50, hr * 0.13, hr * 0.17, 0, 0, _TAU);
      ctx.fillStyle = '#3a1c2a'; ctx.fill(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(0, hy + hr * 0.42, hr * 0.20, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ctx.restore();
  }

  // —— 雨天街景（车外）——
  function street(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#d6d9dd'); g.addColorStop(0.45, '#b4b8be'); g.addColorStop(0.78, '#83878f'); g.addColorStop(1, '#55585f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 远处楼房剪影（地平线附近）
    const hz = H * 0.78;
    ctx.fillStyle = '#7b7f88';
    for (let i = 0; i < 8; i++) {
      const bx = W * (0.02 + i * 0.125), bw = W * (0.075 + (i * 5 % 3) * 0.02);
      const bh = H * (0.07 + (i * 3 % 4) * 0.035);
      ctx.fillRect(bx, hz - bh, bw, bh);
    }
    // 远处车灯光晕
    for (const [lx, ly, lr] of [[W * 0.16, hz + H * 0.02, H * 0.07], [W * 0.86, hz + H * 0.015, H * 0.06]]) {
      const lg = ctx.createRadialGradient(lx, ly, 2, lx, ly, lr);
      lg.addColorStop(0, 'rgba(255,236,180,.55)'); lg.addColorStop(1, 'rgba(255,236,180,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, _TAU); ctx.fill();
    }
    // 路面
    ctx.fillStyle = '#4c4f56'; ctx.fillRect(0, hz, W, H - hz);
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    for (let i = 0; i < 5; i++) ctx.fillRect(W * (0.04 + i * 0.21), hz + H * 0.03, W * 0.07, H * 0.012);
    // 雨丝（车外，斜落）
    ctx.strokeStyle = 'rgba(245,250,255,.42)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 34; i++) {
      const x = (i * 149 + 37) % (W + 80) - 40;
      const y = ((t * H * 1.9 + i * 71) % (H + 60)) - 30;
      const len = H * (0.05 + (i % 3) * 0.018);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len * 0.14, y + len); ctx.stroke();
    }
    // 雨雾
    const fg = ctx.createLinearGradient(0, H * 0.25, 0, H);
    fg.addColorStop(0, 'rgba(220,224,230,0)'); fg.addColorStop(1, 'rgba(40,42,48,.35)');
    ctx.fillStyle = fg; ctx.fillRect(0, 0, W, H);
  }

  // —— 雨刷（pivot 在玻璃下沿，swish 0..1 摆动）——
  function wiper(pivotX, dir, swish, y0) {
    // dir=-1 左雨刷（静止指向右下，扫时逆时针抬起）；dir=1 右雨刷镜像
    const L = H * 0.30;
    const rest = dir < 0 ? -0.17 : Math.PI + 0.17;
    const ang = rest - swish * 1.02;
    const ex = pivotX + Math.cos(ang) * L, ey = y0 + Math.sin(ang) * L;
    // 扫过的扇面残影
    if (swish > 0.02) {
      ctx.save();
      ctx.fillStyle = 'rgba(255,255,255,.09)';
      ctx.beginPath();
      ctx.moveTo(pivotX, y0);
      ctx.arc(pivotX, y0, L, Math.min(rest, ang), Math.max(rest, ang));
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    // 雨刮臂
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#101216'; ctx.lineWidth = H * 0.018;
    ctx.beginPath(); ctx.moveTo(pivotX, y0); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = H * 0.008;
    ctx.beginPath(); ctx.moveTo(pivotX, y0); ctx.lineTo(ex, ey); ctx.stroke();
    // 胶条（外侧 62%）
    const bx1 = pivotX + Math.cos(ang) * L * 0.34, by1 = y0 + Math.sin(ang) * L * 0.34;
    const bx2 = pivotX + Math.cos(ang) * L * 0.98, by2 = y0 + Math.sin(ang) * L * 0.98;
    ctx.strokeStyle = '#0c0e13'; ctx.lineWidth = H * 0.030;
    ctx.beginPath(); ctx.moveTo(bx1, by1); ctx.lineTo(bx2, by2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = H * 0.007;
    ctx.beginPath(); ctx.moveTo(bx1, by1 - H * 0.008); ctx.lineTo(bx2, by2 - H * 0.008); ctx.stroke();
    ctx.lineCap = 'butt';
    // 转轴帽
    ctx.beginPath(); ctx.arc(pivotX, y0, H * 0.024, 0, _TAU);
    ctx.fillStyle = '#1b1e25'; ctx.fill(); ctx.strokeStyle = '#090b0f'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(pivotX, y0, H * 0.008, 0, _TAU); ctx.fillStyle = '#4a4f5a'; ctx.fill();
  }

  // —— 后视镜（带转向闪灯）——
  function mirror(side, flash) {
    const mx = side < 0 ? W * 0.045 : W * 0.955;
    const my = H * 0.565;
    ctx.save();
    ctx.translate(mx, my); ctx.scale(side < 0 ? 1 : -1, 1);
    // 支臂
    ctx.fillStyle = '#17191f';
    ctx.beginPath(); ctx.moveTo(W * 0.035, -H * 0.01); ctx.lineTo(W * 0.012, -H * 0.015);
    ctx.lineTo(W * 0.012, H * 0.02); ctx.lineTo(W * 0.035, H * 0.03); ctx.closePath(); ctx.fill();
    // 镜壳
    roundRect(-W * 0.048, -H * 0.075, W * 0.080, H * 0.15, W * 0.022);
    const g = ctx.createLinearGradient(0, -H * 0.075, 0, H * 0.075);
    g.addColorStop(0, '#454a54'); g.addColorStop(0.45, '#2b2f37'); g.addColorStop(1, '#16181d');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = '#06070a'; ctx.lineWidth = 3; ctx.stroke();
    // 镜面上缘高光
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-W * 0.008, H * 0.005, W * 0.030, Math.PI * 1.12, Math.PI * 1.45); ctx.stroke();
    ctx.lineCap = 'butt';
    // 闪灯条
    const lampOn = flash > 0;
    if (lampOn) {
      ctx.save(); ctx.shadowColor = '#ffd24a'; ctx.shadowBlur = 18;
      ctx.fillStyle = '#ffe066';
      roundRect(-W * 0.044, -H * 0.018, W * 0.034, H * 0.036, 5); ctx.fill();
      ctx.restore();
    } else {
      ctx.fillStyle = '#574f42';
      roundRect(-W * 0.044, -H * 0.018, W * 0.034, H * 0.036, 5); ctx.fill();
    }
    ctx.restore();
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
      const sp = (t - r.sweepT) / 0.3;
      const swish = (sp >= 0 && sp <= 1) ? Math.sin(sp * Math.PI) : 0;
      const jp = (t - r.jumpT) / 0.42;
      const jpIn = (jp >= 0 && jp <= 1) ? jp : -1;
      const jh = jpIn >= 0 ? Math.sin(jpIn * Math.PI) * H * 0.10 : 0;
      const hk = jpIn >= 0 ? Math.sin(jpIn * Math.PI) : 0;
      const hopX = W * 0.5 + r.jumpDir * W * 0.07 * hk;
      const hopX2 = W * 0.70 - r.jumpDir * W * 0.045 * hk;
      const zoom = 1 + swish * 0.022 + hk * 0.012;

      Art.camera(zoom, W * 0.5, H * 0.52, () => {
        street(t);
        // 车身外轮廓（车顶 + A 柱 + 引擎盖）
        ctx.beginPath();
        ctx.moveTo(W * 0.145, -4);
        ctx.lineTo(W * 0.855, -4);
        ctx.lineTo(W * 0.975, H * 0.80);
        ctx.lineTo(W * 0.025, H * 0.80);
        ctx.closePath();
        const bg = ctx.createLinearGradient(0, 0, 0, H * 0.80);
        bg.addColorStop(0, '#262a32'); bg.addColorStop(0.5, '#1d2027'); bg.addColorStop(1, '#121419');
        ctx.fillStyle = bg; ctx.fill();
        // 车顶高光
        ctx.strokeStyle = 'rgba(255,255,255,.16)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(W * 0.18, H * 0.018); ctx.lineTo(W * 0.82, H * 0.018); ctx.stroke();

        // —— 挡风玻璃 ——
        ctx.save();
        glassPath();
        const gg = ctx.createLinearGradient(0, GL.y0, 0, GL.y1);
        gg.addColorStop(0, '#6fb0c6'); gg.addColorStop(0.28, '#4f93ab'); gg.addColorStop(0.72, '#3b7c94'); gg.addColorStop(1, '#2c6279');
        ctx.fillStyle = gg; ctx.fill();
        ctx.clip();
        // 玻璃内柔光
        const lg = ctx.createRadialGradient(W * 0.5, H * 0.34, H * 0.05, W * 0.5, H * 0.42, W * 0.46);
        lg.addColorStop(0, 'rgba(210,240,250,.30)'); lg.addColorStop(1, 'rgba(20,60,80,0)');
        ctx.fillStyle = lg; ctx.fillRect(0, GL.y0, W, GL.y1 - GL.y0);
        // 边缘霜雾
        glassPath();
        ctx.strokeStyle = 'rgba(235,248,252,.28)'; ctx.lineWidth = W * 0.03; ctx.stroke();
        ctx.strokeStyle = 'rgba(235,248,252,.22)'; ctx.lineWidth = W * 0.012; ctx.stroke();
        // 玻璃上的水珠
        for (let i = 0; i < 16; i++) {
          const dx = GL.x0 + W * 0.05 + ((i * 197 + 61) % Math.floor(W * 0.82));
          const dy = GL.y0 + H * 0.06 + ((i * 113 + 29) % Math.floor(H * 0.56));
          ctx.beginPath(); ctx.ellipse(dx, dy, H * 0.008, H * 0.010, 0, 0, _TAU);
          ctx.fillStyle = 'rgba(18,48,64,.55)'; ctx.fill();
          ctx.beginPath(); ctx.arc(dx - H * 0.0025, dy - H * 0.003, H * 0.0028, 0, _TAU);
          ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill();
        }
        // 玻璃上滑落的水痕
        ctx.strokeStyle = 'rgba(215,238,246,.30)'; ctx.lineWidth = 2;
        for (let i = 0; i < 4; i++) {
          const dx = W * (0.26 + i * 0.16);
          const y = GL.y0 + ((t * H * 0.10 + i * H * 0.17) % (GL.y1 - GL.y0 - H * 0.06));
          ctx.beginPath(); ctx.moveTo(dx, y); ctx.lineTo(dx + 3, y + H * 0.045); ctx.stroke();
        }
        // 小人倒影（在玻璃上，先于雨刷）
        const feetY = H * 0.615;
        const sM = H * 0.205;
        const drawRef = (x) => {
          ctx.save();
          ctx.translate(x, feetY + 2); ctx.scale(1, -0.68);
          mascot(0, 0, sM, { cyan: x > W * 0.6, ghost: true, alpha: 0.26 });
          ctx.restore();
        };
        drawRef(hopX);
        drawRef(hopX2);
        ctx.restore(); // 结束玻璃裁剪

        // 玻璃外框
        glassPath();
        ctx.strokeStyle = '#0c0e13'; ctx.lineWidth = Math.max(6, W * 0.011); ctx.stroke();

        // —— 雨刷（停在玻璃下沿，扫时抬上来）——
        wiper(W * 0.30, -1, swish, H * 0.795);
        wiper(W * 0.70, 1, swish, H * 0.795);

        // —— 引擎盖（挡在玻璃下沿前面）——
        ctx.beginPath();
        ctx.moveTo(0, H * 0.805);
        ctx.lineTo(W, H * 0.805);
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
        const hg = ctx.createLinearGradient(0, H * 0.805, 0, H);
        hg.addColorStop(0, '#2c3038'); hg.addColorStop(0.35, '#1b1e25'); hg.addColorStop(1, '#0d0f13');
        ctx.fillStyle = hg; ctx.fill();
        // 引擎盖高光弧线
        ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(W * 0.06, H * 0.84); ctx.quadraticCurveTo(W * 0.5, H * 0.815, W * 0.94, H * 0.84); ctx.stroke();
        // 雨刮槽
        ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(W * 0.14, H * 0.803, W * 0.72, H * 0.014);

        // —— 后视镜（随示范节奏闪灯）——
        mirror(-1, r.demoFlash);
        mirror(1, r.demoFlash);

        // —— 两只圆球小人 ——
        const jumpPose = jh > 2;
        mascot(hopX, feetY - jh, sM, { armUp: jumpPose, ouch: r.ouch > 0, lookX: r.ouch > 0 ? 0 : 0 });
        mascot(hopX2, feetY - jh * 0.55, sM * 0.96, { cyan: true, armUp: jumpPose, ouch: r.ouch > 0 });
        // 名牌
        Art.text('你', hopX, feetY + H * 0.165, Math.max(11, Math.round(H * 0.032)), '#fff',
          { lw: Math.round(H * 0.012), stroke: 'rgba(12,34,48,.9)' });

        // 节拍命中的黄色扩散环
        for (const f of r.bits) {
          const p = (t - f.t) / 0.35;
          ctx.globalAlpha = Math.max(0, 1 - p);
          Art.ring(f.x, f.y, H * 0.04 + p * H * 0.08, '#ffe066', 3);
          ctx.globalAlpha = 1;
        }
        // 顶部提示
        if (st.phase === 'playing') {
          const inResp = st.cues.some(c => !c.judged && t >= c.t - c.pre - 0.1 && t <= c.t + 0.3);
          Art.text(inResp ? '复述！' : '听指示灯…', W * 0.5, H * 0.10, Math.round(H * 0.038), '#fff',
            { lw: Math.round(H * 0.012), stroke: 'rgba(14,17,24,.85)' });
        }
        if (r.ouch > 0) {
          Art.text('被雨刷扫到了！', W * 0.5, H * 0.70, Math.round(H * 0.05), '#ff6a6a',
            { lw: Math.round(H * 0.016), stroke: INK });
        }
      });
    },
  };
})();
(function () {
  const lv = getLevel('wiper');
  if (lv) lv.impl = makeRH(KitWiper);
  globalThis.KitWiper = KitWiper;
})();
