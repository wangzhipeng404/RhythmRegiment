//  6-4 武士 Spirit Slasher
//  原版《ゾンビ?》构图：暮色群山舞台——靛蓝夜空 + 地平线雾带 + 层叠蓝灰远山 +
//  前景高草剪影与野花；白袍剑客居中竖持长刀，粉/蓝幽灵从两侧飘来，按拍挥斩。
//  粉鬼单斩一跳；粉鬼+蓝鬼双鬼另一种斩法（0.5 拍内两连斩）。
//  靠音频 cue 分辨单/双，不要用眼睛追。
const KitSamurai = (function () {
  const BPM = 128, BS = 60 / BPM;
  const TYPES = ['single', 'dual', 'single', 'single', 'dual', 'single', 'dual', 'single', 'single', 'dual'];
  const P = [];
  TYPES.forEach((ty, i) => {
    const s = i * 4;
    if (ty === 'single') {
      P.push({ beat: s, kind: 'tap', pre: 1.5 * BS, tag: 'single' });
    } else {
      P.push({ beat: s, kind: 'tap', pre: 1.5 * BS, tag: 'dual1' });
      P.push({ beat: s + 0.5, kind: 'tap', pre: 1.5 * BS, tag: 'dual2' });
    }
  });

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 2], [1, 4], [2, 2], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;

  function tagInfo(tag) {
    const tg = tag && tag[0] === 'm' ? tag.slice(1) : (tag || 'single');
    const m = tg.match(/\d+$/);
    const idx = m ? parseInt(m[0], 10) : 1;
    const type = m ? tg.slice(0, -m[0].length) : tg;
    return { tg, type, idx, mirror: !!(tag && tag[0] === 'm') };
  }

  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

  function bone(x1, y1, x2, y2, w, col, ink, lw) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink; ctx.lineWidth = w + lw * 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.lineCap = 'butt';
  }

  // —— 暮色天空：靛蓝 → 地平线亮雾 ——
  function sky(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.52);
    g.addColorStop(0, '#171b62');
    g.addColorStop(0.30, '#1f2a6c');
    g.addColorStop(0.62, '#31446f');
    g.addColorStop(0.80, '#5d7d92');
    g.addColorStop(0.93, '#93a7b4');
    g.addColorStop(1, '#c2ccd6');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.52);
    // 顶部紫霞
    const ag = ctx.createRadialGradient(W * 0.08, 0, H * 0.02, W * 0.08, 0, W * 0.42);
    ag.addColorStop(0, 'rgba(140,116,196,.38)'); ag.addColorStop(1, 'rgba(140,116,196,0)');
    ctx.fillStyle = ag; ctx.fillRect(0, 0, W, H * 0.5);
    const ag2 = ctx.createRadialGradient(W * 0.92, H * 0.04, H * 0.01, W * 0.92, H * 0.04, W * 0.3);
    ag2.addColorStop(0, 'rgba(120,120,190,.20)'); ag2.addColorStop(1, 'rgba(120,120,190,0)');
    ctx.fillStyle = ag2; ctx.fillRect(0, 0, W, H * 0.5);
    // 星
    for (let i = 0; i < 26; i++) {
      const x = rnd(i + 41) * W, y = rnd(i + 83) * H * 0.34;
      const tw = 0.45 + 0.4 * Math.sin(t * (1.2 + rnd(i + 7)) + i * 2.1);
      ctx.fillStyle = `rgba(230,232,255,${Math.max(0, tw) * 0.7})`;
      ctx.beginPath(); ctx.arc(x, y, 1 + rnd(i + 13) * 1.4, 0, _TAU); ctx.fill();
    }
    // 地平线雾带
    const hg = ctx.createLinearGradient(0, H * 0.39, 0, H * 0.50);
    hg.addColorStop(0, 'rgba(208,216,226,0)'); hg.addColorStop(0.72, 'rgba(208,216,226,.75)'); hg.addColorStop(1, 'rgba(208,216,226,.9)');
    ctx.fillStyle = hg; ctx.fillRect(0, H * 0.39, W, H * 0.13);
  }

  // —— 层叠远山（远浅近深，山脊亮边 + 山谷雾）——
  const RANGES = [
    { y: 0.485, amp: 0.040, f1: 2.1, f2: 5.3, p1: 0.4, p2: 1.9, c0: '#c2ccda', c1: '#a4b0c4', c2: '#8c98b4' },
    { y: 0.530, amp: 0.050, f1: 1.7, f2: 4.1, p1: 2.2, p2: 0.6, c0: '#a6b2c8', c1: '#8a96b2', c2: '#7884a4' },
    { y: 0.585, amp: 0.058, f1: 1.3, f2: 3.3, p1: 4.0, p2: 2.8, c0: '#8894b2', c1: '#6e7aa0', c2: '#5c688e' },
    { y: 0.650, amp: 0.062, f1: 1.1, f2: 2.6, p1: 1.1, p2: 4.6, c0: '#6a76a0', c1: '#525e88', c2: '#434e78' },
    { y: 0.720, amp: 0.055, f1: 0.9, f2: 2.2, p1: 3.2, p2: 0.2, c0: '#4c5882', c1: '#3a4670', c2: '#2b355e' },
  ];
  function ridgeY(r, x) {
    const q = x / W * Math.PI * 2;
    return H * r.y - H * r.amp * (0.52 * Math.sin(q * r.f1 + r.p1) + 0.30 * Math.sin(q * r.f2 + r.p2) + 0.18 * Math.sin(q * (r.f2 + 2.4) + r.p1 * 2.1));
  }
  function mountains() {
    RANGES.forEach((r, idx) => {
      ctx.beginPath();
      ctx.moveTo(0, H);
      const n = 48;
      for (let i = 0; i <= n; i++) ctx.lineTo(W * i / n, ridgeY(r, W * i / n));
      ctx.lineTo(W, H); ctx.closePath();
      const g = ctx.createLinearGradient(0, H * (r.y - r.amp), 0, H * (r.y + 0.16));
      g.addColorStop(0, r.c0); g.addColorStop(0.30, r.c1); g.addColorStop(1, r.c2);
      ctx.fillStyle = g; ctx.fill();
      // 山脊亮边
      ctx.strokeStyle = 'rgba(228,236,246,.45)'; ctx.lineWidth = idx === 0 ? 2.5 : 1.8;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const x = W * i / n, y = ridgeY(r, x) + 1;
        if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
      }
      ctx.stroke();
      // 山谷雾
      if (idx < 3) {
        const my = H * (r.y + 0.012);
        const mg = ctx.createLinearGradient(0, my - H * 0.03, 0, my + H * 0.06);
        mg.addColorStop(0, 'rgba(214,222,234,0)'); mg.addColorStop(0.5, 'rgba(214,222,234,.22)'); mg.addColorStop(1, 'rgba(214,222,234,0)');
        ctx.fillStyle = mg; ctx.fillRect(0, my - H * 0.03, W, H * 0.09);
      }
    });
  }

  // —— 萤火 ——
  function fireflies(t, front) {
    const n = front ? 5 : 6;
    for (let i = 0; i < n; i++) {
      const k = i + (front ? 50 : 20);
      const bx = W * (0.06 + rnd(k) * 0.88) + Math.sin(t * 0.5 + i * 1.7) * W * 0.02;
      const by = H * (0.42 + rnd(k + 9) * 0.38) + Math.cos(t * 0.6 + i * 2.3) * H * 0.025;
      const gl = 0.35 + 0.4 * (0.5 + 0.5 * Math.sin(t * 2.1 + i * 1.9));
      const a = (front ? 0.85 : 0.55) * gl;
      const rr = H * (0.012 + rnd(k + 5) * 0.008);
      const g = ctx.createRadialGradient(bx, by, 0.5, bx, by, rr * 2.2);
      g.addColorStop(0, `rgba(255,240,170,${a})`); g.addColorStop(1, 'rgba(255,240,170,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, rr * 2.2, 0, _TAU); ctx.fill();
      ctx.fillStyle = `rgba(255,250,210,${Math.min(1, a * 1.4)})`;
      ctx.beginPath(); ctx.arc(bx, by, rr * 0.45, 0, _TAU); ctx.fill();
    }
  }

  // —— 前景高草剪影（后层浅、前层深，随风摇曳）——
  function grassLayer(t, count, seed, minH, maxH, wMul, cols, alpha) {
    for (let i = 0; i < count; i++) {
      const bx = W * rnd(i + seed);
      let hgt = H * (minH + rnd(i + seed + 100) * (maxH - minH));
      if (seed > 200 && (bx < W * 0.05 || bx > W * 0.95)) hgt *= 1.15;
      const tipX = bx + ((rnd(i + seed + 200) - 0.5) * 0.22 * H) + Math.sin(t * 1.15 + i * 0.7 + seed) * H * 0.012;
      const tipY = H + 2 - hgt;
      const w = H * 0.011 * wMul * (0.7 + rnd(i + seed + 300));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = cols[i % cols.length];
      ctx.beginPath();
      ctx.moveTo(bx - w, H + 2);
      ctx.quadraticCurveTo(bx - w * 0.4 + (tipX - bx) * 0.45, H + 2 - hgt * 0.58, tipX, tipY);
      ctx.quadraticCurveTo(bx + w * 0.9 + (tipX - bx) * 0.42, H + 2 - hgt * 0.52, bx + w, H + 2);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
  function grass(t) {
    grassLayer(t, 46, 101, 0.13, 0.27, 0.9, ['#1d2854', '#232f5e', '#1a2450'], 0.96);
    grassLayer(t, 40, 301, 0.12, 0.31, 1.1, ['#0f1638', '#0b112e', '#121a40'], 1);
  }

  // —— 野花：左侧浅色花簇 + 右侧垂头深色花 ——
  function flowers(t) {
    const sway1 = Math.sin(t * 1.3) * W * 0.006;
    let fx = W * 0.155, fy = H * 0.735;
    ctx.strokeStyle = '#2a3560'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(fx, H * 0.97); ctx.quadraticCurveTo(fx - W * 0.004, H * 0.84, fx + sway1, fy); ctx.stroke();
    for (const [dx, dy, r] of [[0, 0, 0.015], [-0.013, 0.012, 0.012], [0.015, 0.014, 0.012], [0.004, 0.024, 0.011]]) {
      const cx0 = fx + sway1 + dx * W, cy0 = fy + dy * H;
      for (let k = 0; k < 5; k++) {
        const a = k * _TAU / 5 + 0.3;
        ctx.beginPath();
        ctx.ellipse(cx0 + Math.cos(a) * r * W * 0.55, cy0 + Math.sin(a) * r * H * 1.0, r * W * 0.42, r * H * 0.46, a, 0, _TAU);
        ctx.fillStyle = 'rgba(206,204,236,.9)'; ctx.fill();
      }
      ctx.beginPath(); ctx.arc(cx0, cy0, r * H * 0.34, 0, _TAU);
      ctx.fillStyle = '#e8dca8'; ctx.fill();
    }
    ctx.lineCap = 'butt';
    const sway2 = Math.sin(t * 1.1 + 1.3) * W * 0.008;
    const dx2 = W * 0.665, dy2 = H * 0.700;
    ctx.strokeStyle = '#182048'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(dx2, H * 0.985); ctx.quadraticCurveTo(dx2 + W * 0.01, H * 0.83, dx2 + sway2, dy2); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.save(); ctx.translate(dx2 + sway2, dy2); ctx.rotate(0.5 + Math.sin(t * 1.1 + 2) * 0.06);
    ctx.fillStyle = '#161d46';
    for (const a of [-0.7, -0.25, 0.2, 0.65, 1.1]) {
      ctx.save(); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(0, H * 0.022, H * 0.011, H * 0.026, 0, 0, _TAU); ctx.fill();
      ctx.restore();
    }
    ctx.beginPath(); ctx.arc(0, 0, H * 0.012, 0, _TAU); ctx.fillStyle = '#232c5c'; ctx.fill();
    ctx.restore();
  }

  // —— 幽灵（圆身 + 顶部尖角小焰 + 大眼 + 拖尾魂影；粉/蓝两色）——
  function spirit(x, y, r, isBlue, a, t, k, tdx, tdy) {
    const pal = isBlue
      ? { hi: '#e4f4ff', mid: '#8fd0ff', lo: '#4a94d8', ink: '#1c3f66', glow: '140,200,255', pupil: '#12304e' }
      : { hi: '#ffe2ef', mid: '#ff9cc6', lo: '#e06aa8', ink: '#6b2350', glow: '255,150,200', pupil: '#4e1a3a' };
    const bob = Math.sin(t * 4 + x * 0.01) * r * 0.12;
    const cx = x, cy = y + bob;
    ctx.save();
    // 光晕
    const g = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r * 2.4);
    g.addColorStop(0, `rgba(${pal.glow},${0.35 * a})`); g.addColorStop(1, `rgba(${pal.glow},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r * 2.4, 0, _TAU); ctx.fill();
    // 拖尾魂影
    for (const [q, al] of [[1.25, 0.28], [2.05, 0.14]]) {
      ctx.globalAlpha = a * al;
      ctx.fillStyle = pal.mid;
      ctx.beginPath(); ctx.arc(cx + tdx * r * q * 0.85, cy + tdy * r * q * 0.85 + Math.sin(t * 5 + q) * r * 0.12, r * (1 - q * 0.14), 0, _TAU); ctx.fill();
    }
    ctx.globalAlpha = a;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.sin(t * 3 + x * 0.02) * 0.07);
    // 魂体（圆身 + 顶部尖角小焰）
    ctx.beginPath();
    ctx.moveTo(-r * 0.94, r * 0.10);
    ctx.bezierCurveTo(-r * 1.02, -r * 0.62, -r * 0.42, -r * 0.92, -r * 0.10, -r * 0.86);
    ctx.quadraticCurveTo(-r * 0.02, -r * 1.30, r * 0.30, -r * 1.38);
    ctx.quadraticCurveTo(r * 0.24, -r * 1.03, r * 0.46, -r * 0.80);
    ctx.bezierCurveTo(r * 0.98, -r * 0.54, r * 1.00, r * 0.02, r * 0.86, r * 0.28);
    ctx.bezierCurveTo(r * 0.70, r * 0.80, r * 0.30, r * 1.00, 0, r * 0.98);
    ctx.bezierCurveTo(-r * 0.55, r * 1.00, -r * 0.92, r * 0.66, -r * 0.94, r * 0.10);
    ctx.closePath();
    const bg = ctx.createRadialGradient(-r * 0.26, -r * 0.22, r * 0.10, 0, r * 0.06, r * 1.15);
    bg.addColorStop(0, pal.hi); bg.addColorStop(0.55, pal.mid); bg.addColorStop(1, pal.lo);
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = pal.ink; ctx.lineWidth = Math.max(2, r * 0.085); ctx.stroke();
    // 高光
    ctx.beginPath(); ctx.ellipse(-r * 0.36, -r * 0.44, r * 0.22, r * 0.12, -0.5, 0, _TAU);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
    // 大眼（望向屏幕中央）
    const look = Math.max(-1, Math.min(1, (W * 0.5 - cx) / (W * 0.3)));
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.arc(sd * r * 0.34, -r * 0.06, r * 0.27, 0, _TAU);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.strokeStyle = pal.ink; ctx.lineWidth = Math.max(1.5, r * 0.055); ctx.stroke();
      ctx.beginPath(); ctx.arc(sd * r * 0.34 + look * r * 0.10, -r * 0.05, r * 0.14, 0, _TAU);
      ctx.fillStyle = pal.pupil; ctx.fill();
      ctx.beginPath(); ctx.arc(sd * r * 0.34 + look * r * 0.10 - r * 0.05, -r * 0.10, r * 0.05, 0, _TAU);
      ctx.fillStyle = '#ffffff'; ctx.fill();
    }
    // 小嘴
    ctx.beginPath(); ctx.ellipse(0, r * 0.36, r * 0.13, r * 0.16, 0, 0, _TAU);
    ctx.fillStyle = pal.pupil; ctx.fill();
    // 腮红
    ctx.fillStyle = isBlue ? 'rgba(255,255,255,.28)' : 'rgba(255,255,255,.34)';
    ctx.beginPath(); ctx.ellipse(-r * 0.62, r * 0.26, r * 0.13, r * 0.08, 0, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.62, r * 0.26, r * 0.13, r * 0.08, 0, 0, _TAU); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  // —— 白袍剑客（竖持长刀，挥斩时手臂+刀整体快速划过并前倾）——
  function samuraiBody(x, y, u, o) {
    const ink = '#232744', lw = Math.max(1.8, u * 0.014);
    const active = o.active || 0, adir = o.adir || 1;
    const sweep = 2.05 * active * adir;
    const lean = -0.10 * active * adir;
    ctx.save();
    ctx.translate(x, y);
    Art.shadow(0, u * 0.012, u * 0.30, 0.38);

    // 刀光残影（沿挥斩路径的中间角度）
    if (active > 0.12) {
      for (const g of [0.45, 0.72]) {
        ctx.save();
        ctx.translate(0, -0.45 * u);
        ctx.rotate(sweep * g);
        ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(214,232,255,${0.34 * active})`;
        ctx.lineWidth = u * 0.05;
        ctx.beginPath(); ctx.moveTo(0.045 * u, 0.02 * u); ctx.lineTo(0.05 * u, -0.66 * u); ctx.stroke();
        ctx.lineCap = 'butt';
        ctx.restore();
      }
    }

    // 身体整体前倾
    ctx.save();
    ctx.translate(0, -0.02 * u); ctx.rotate(lean); ctx.translate(0, 0.02 * u);

    // 脚（草鞋 + 白袜）
    for (const sd of [-1, 1]) {
      roundRect(sd * 0.085 * u - 0.038 * u, -0.078 * u, 0.076 * u, 0.055 * u, 0.016 * u);
      ctx.fillStyle = '#e6e8f2'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(sd * 0.085 * u, -0.018 * u, 0.058 * u, 0.028 * u, 0, 0, _TAU);
      ctx.fillStyle = '#23253f'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    }
    // 长袍下摆
    ctx.beginPath();
    ctx.moveTo(-0.155 * u, -0.34 * u);
    ctx.quadraticCurveTo(-0.20 * u, -0.20 * u, -0.225 * u, -0.06 * u);
    ctx.quadraticCurveTo(-0.13 * u, -0.028 * u, 0, -0.034 * u);
    ctx.quadraticCurveTo(0.13 * u, -0.028 * u, 0.225 * u, -0.06 * u);
    ctx.quadraticCurveTo(0.20 * u, -0.20 * u, 0.155 * u, -0.34 * u);
    ctx.closePath();
    const sg = ctx.createLinearGradient(0, -0.34 * u, 0, -0.03 * u);
    sg.addColorStop(0, '#d2d5ea'); sg.addColorStop(0.55, '#bfc3dc'); sg.addColorStop(1, '#989dbe');
    ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 袍褶
    ctx.strokeStyle = 'rgba(110,116,158,.65)'; ctx.lineWidth = lw * 0.9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.075 * u, -0.30 * u); ctx.quadraticCurveTo(-0.10 * u, -0.18 * u, -0.108 * u, -0.065 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.01 * u, -0.30 * u); ctx.quadraticCurveTo(0.018 * u, -0.17 * u, 0.02 * u, -0.05 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.088 * u, -0.30 * u); ctx.quadraticCurveTo(0.108 * u, -0.18 * u, 0.118 * u, -0.068 * u); ctx.stroke();
    // 摆边暗条
    ctx.strokeStyle = 'rgba(52,58,98,.55)'; ctx.lineWidth = lw * 1.4;
    ctx.beginPath(); ctx.moveTo(-0.21 * u, -0.075 * u); ctx.quadraticCurveTo(-0.12 * u, -0.045 * u, 0, -0.05 * u); ctx.quadraticCurveTo(0.12 * u, -0.045 * u, 0.21 * u, -0.075 * u); ctx.stroke();
    ctx.lineCap = 'butt';

    // 腰带（obi）
    roundRect(-0.162 * u, -0.372 * u, 0.324 * u, 0.062 * u, 0.018 * u);
    const og = ctx.createLinearGradient(0, -0.372 * u, 0, -0.31 * u);
    og.addColorStop(0, '#4c4484'); og.addColorStop(1, '#2f2a5c');
    ctx.fillStyle = og; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    roundRect(-0.135 * u, -0.378 * u, 0.07 * u, 0.074 * u, 0.016 * u);
    ctx.fillStyle = '#5a519a'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();

    // 脖子
    roundRect(-0.038 * u, -0.585 * u, 0.076 * u, 0.05 * u, 0.01 * u);
    ctx.fillStyle = '#e4c8b6'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();

    // 上身（和服）
    ctx.beginPath();
    ctx.moveTo(-0.150 * u, -0.515 * u);
    ctx.quadraticCurveTo(-0.175 * u, -0.44 * u, -0.162 * u, -0.362 * u);
    ctx.lineTo(0.162 * u, -0.362 * u);
    ctx.quadraticCurveTo(0.175 * u, -0.44 * u, 0.150 * u, -0.515 * u);
    ctx.quadraticCurveTo(0.06 * u, -0.55 * u, 0, -0.552 * u);
    ctx.quadraticCurveTo(-0.06 * u, -0.55 * u, -0.150 * u, -0.515 * u);
    ctx.closePath();
    const tg = ctx.createLinearGradient(0, -0.55 * u, 0, -0.36 * u);
    tg.addColorStop(0, '#dcdfef'); tg.addColorStop(1, '#c2c7de');
    ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 领口露肤 + 交叠衣领（左衽压上）
    ctx.beginPath();
    ctx.moveTo(-0.062 * u, -0.548 * u); ctx.lineTo(0.062 * u, -0.548 * u); ctx.lineTo(0, -0.425 * u);
    ctx.closePath(); ctx.fillStyle = '#e6cbb6'; ctx.fill();
    bone(-0.068 * u, -0.543 * u, 0.014 * u, -0.408 * u, 0.030 * u, '#eef0f9', ink, lw * 0.7);
    bone(0.068 * u, -0.543 * u, -0.020 * u, -0.395 * u, 0.030 * u, '#f8f9ff', ink, lw * 0.7);

    // 头
    const HY = -0.665 * u;
    ctx.beginPath(); ctx.ellipse(0, HY, 0.096 * u, 0.108 * u, 0, 0, _TAU);
    const fg = ctx.createLinearGradient(0, HY - 0.108 * u, 0, HY + 0.108 * u);
    fg.addColorStop(0, '#f7e4d2'); fg.addColorStop(1, '#e3c4b0');
    ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 发髻（头顶后）+ 发带
    ctx.beginPath(); ctx.arc(0.028 * u, HY - 0.132 * u, 0.05 * u, 0, _TAU);
    ctx.fillStyle = '#262544'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = '#6a5aa8'; ctx.lineWidth = lw * 1.6;
    ctx.beginPath(); ctx.moveTo(0.002 * u, HY - 0.108 * u); ctx.lineTo(0.052 * u, HY - 0.100 * u); ctx.stroke();
    // 顶盖 + 尖刘海 + 鬓发
    ctx.beginPath();
    ctx.moveTo(-0.102 * u, HY - 0.010 * u);
    ctx.quadraticCurveTo(-0.118 * u, HY - 0.085 * u, -0.055 * u, HY - 0.115 * u);
    ctx.quadraticCurveTo(0.0 * u, HY - 0.135 * u, 0.058 * u, HY - 0.112 * u);
    ctx.quadraticCurveTo(0.112 * u, HY - 0.082 * u, 0.100 * u, HY - 0.005 * u);
    ctx.lineTo(0.088 * u, HY + 0.045 * u);
    ctx.lineTo(0.070 * u, HY - 0.020 * u);
    ctx.lineTo(0.045 * u, HY - 0.070 * u);
    ctx.lineTo(0.020 * u, HY - 0.030 * u);
    ctx.lineTo(-0.006 * u, HY - 0.078 * u);
    ctx.lineTo(-0.040 * u, HY - 0.028 * u);
    ctx.lineTo(-0.060 * u, HY - 0.072 * u);
    ctx.lineTo(-0.085 * u, HY - 0.020 * u);
    ctx.lineTo(-0.090 * u, HY + 0.050 * u);
    ctx.closePath();
    const hgrad = ctx.createLinearGradient(0, HY - 0.12 * u, 0, HY + 0.05 * u);
    hgrad.addColorStop(0, '#34335c'); hgrad.addColorStop(1, '#1e1d36');
    ctx.fillStyle = hgrad; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = 'rgba(140,140,200,.55)'; ctx.lineWidth = lw * 1.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.052 * u, HY - 0.088 * u); ctx.quadraticCurveTo(-0.01 * u, HY - 0.108 * u, 0.028 * u, HY - 0.102 * u); ctx.stroke();
    ctx.lineCap = 'butt';

    // 五官
    if (o.ouch) {
      ctx.strokeStyle = '#2a2238'; ctx.lineWidth = lw * 1.25; ctx.lineCap = 'round';
      for (const sd of [-1, 1]) {
        const ex = sd * 0.040 * u, ey = HY + 0.022 * u, er = 0.020 * u;
        ctx.beginPath(); ctx.moveTo(ex - er, ey - er); ctx.lineTo(ex + er, ey + er);
        ctx.moveTo(ex + er, ey - er); ctx.lineTo(ex - er, ey + er); ctx.stroke();
      }
      ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.ellipse(0, HY + 0.070 * u, 0.020 * u, 0.026 * u, 0, 0, _TAU);
      ctx.fillStyle = '#4a2430'; ctx.fill();
    } else if (active > 0.05) {
      ctx.strokeStyle = '#2a2238'; ctx.lineWidth = lw * 1.25; ctx.lineCap = 'round';
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.arc(sd * 0.040 * u, HY + 0.032 * u, 0.020 * u, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, HY + 0.048 * u, 0.030 * u, 0.12 * Math.PI, 0.88 * Math.PI); ctx.stroke();
      ctx.lineCap = 'butt';
    } else {
      ctx.strokeStyle = '#2a2238'; ctx.lineWidth = lw * 1.2; ctx.lineCap = 'round';
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(sd * 0.022 * u, HY + 0.020 * u); ctx.lineTo(sd * 0.058 * u, HY + 0.024 * u); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sd * 0.024 * u, HY - 0.008 * u); ctx.lineTo(sd * 0.060 * u, HY - 0.018 * u); ctx.stroke();
      }
      ctx.fillStyle = '#2a2238';
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 0.040 * u, HY + 0.030 * u, 0.010 * u, 0, _TAU); ctx.fill(); }
      ctx.beginPath(); ctx.moveTo(-0.018 * u, HY + 0.070 * u); ctx.lineTo(0.018 * u, HY + 0.070 * u); ctx.stroke();
      ctx.lineCap = 'butt';
    }
    // 腮红
    ctx.fillStyle = 'rgba(220,130,150,.22)';
    ctx.beginPath(); ctx.ellipse(-0.058 * u, HY + 0.050 * u, 0.018 * u, 0.010 * u, 0, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.058 * u, HY + 0.050 * u, 0.018 * u, 0.010 * u, 0, 0, _TAU); ctx.fill();

    // —— 手臂 + 刀（整体绕胸口旋转挥斩）——
    const hx = 0.045 * u;
    ctx.save();
    ctx.translate(0, -0.45 * u); ctx.rotate(sweep); ctx.translate(0, 0.45 * u);
    const drawSleeve = (sd) => {
      ctx.beginPath();
      ctx.moveTo(sd * 0.135 * u, -0.515 * u);
      ctx.quadraticCurveTo(sd * 0.238 * u, -0.505 * u, sd * 0.238 * u, -0.365 * u);
      ctx.quadraticCurveTo(sd * 0.236 * u, -0.268 * u, sd * 0.142 * u, -0.278 * u);
      ctx.quadraticCurveTo(sd * 0.080 * u, -0.286 * u, sd * 0.086 * u, -0.385 * u);
      ctx.closePath();
      const slg = ctx.createLinearGradient(0, -0.52 * u, 0, -0.27 * u);
      slg.addColorStop(0, '#dcdfef'); slg.addColorStop(1, '#b6bbd6');
      ctx.fillStyle = slg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.strokeStyle = 'rgba(52,58,98,.65)'; ctx.lineWidth = lw * 1.3;
      ctx.beginPath(); ctx.ellipse(sd * 0.152 * u, -0.283 * u, 0.062 * u, 0.016 * u, 0, 0, _TAU); ctx.stroke();
    };
    drawSleeve(-1); drawSleeve(1);
    // 前臂
    bone(-0.135 * u, -0.405 * u, hx - 0.010 * u, -0.420 * u, 0.062 * u, '#d2d6ea', ink, lw);
    bone(0.135 * u, -0.418 * u, hx + 0.055 * u, -0.405 * u, 0.062 * u, '#d2d6ea', ink, lw);
    // 腕口深色
    ctx.strokeStyle = '#3c416a'; ctx.lineWidth = lw * 1.6;
    ctx.beginPath(); ctx.moveTo(hx - 0.035 * u, -0.437 * u); ctx.lineTo(hx - 0.030 * u, -0.402 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx + 0.077 * u, -0.420 * u); ctx.lineTo(hx + 0.075 * u, -0.386 * u); ctx.stroke();

    // 刀身（略带弧度）
    ctx.beginPath();
    ctx.moveTo(hx - 0.020 * u, -0.470 * u);
    ctx.quadraticCurveTo(hx - 0.026 * u, -0.86 * u, hx - 0.040 * u, -1.115 * u);
    ctx.quadraticCurveTo(hx + 0.022 * u, -0.82 * u, hx + 0.021 * u, -0.470 * u);
    ctx.closePath();
    const blg = ctx.createLinearGradient(hx - 0.028 * u, 0, hx + 0.026 * u, 0);
    blg.addColorStop(0, '#fbfdff'); blg.addColorStop(0.45, '#dde6f6'); blg.addColorStop(1, '#9fb0d2');
    ctx.fillStyle = blg; ctx.fill(); ctx.strokeStyle = '#242a48'; ctx.lineWidth = lw * 0.85; ctx.stroke();
    // 刃口亮线
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = lw * 1.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx - 0.012 * u, -0.49 * u); ctx.quadraticCurveTo(hx - 0.017 * u, -0.86 * u, hx - 0.036 * u, -1.10 * u); ctx.stroke();
    ctx.lineCap = 'butt';
    // 刀镡（护手）
    ctx.beginPath(); ctx.ellipse(hx, -0.472 * u, 0.047 * u, 0.018 * u, 0, 0, _TAU);
    ctx.fillStyle = '#8a744a'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 刀柄
    roundRect(hx - 0.022 * u, -0.462 * u, 0.044 * u, 0.186 * u, 0.014 * u);
    const hlg = ctx.createLinearGradient(hx - 0.022 * u, 0, hx + 0.022 * u, 0);
    hlg.addColorStop(0, '#3c3c58'); hlg.addColorStop(1, '#1f1f34');
    ctx.fillStyle = hlg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 柄绳菱形
    ctx.fillStyle = '#6a6a98';
    for (const dy of [-0.435, -0.39, -0.345, -0.30]) {
      ctx.save(); ctx.translate(hx, dy * u); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-0.010 * u, -0.010 * u, 0.020 * u, 0.020 * u);
      ctx.restore();
    }
    // 柄头
    roundRect(hx - 0.025 * u, -0.290 * u, 0.050 * u, 0.024 * u, 0.008 * u);
    ctx.fillStyle = '#8a744a'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    // 双手握柄
    for (const [gxp, gyp] of [[hx - 0.010, -0.415], [hx + 0.050, -0.400]]) {
      ctx.beginPath(); ctx.arc(gxp * u, gyp * u, 0.037 * u, 0, _TAU);
      ctx.fillStyle = '#f2d8c4'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    }
    ctx.restore(); // arms
    ctx.restore(); // lean
    ctx.restore(); // translate
  }

  return {
    id: 'samurai', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '武士', subtitle: ['粉鬼单斩：一拍挥刀', '粉+蓝双鬼：半拍内连斩两刀，听声音分辨'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) {
      st.runtime = { slashes: [], bits: [], ouch: 0, tilt: 0 };
    },

    onCue(c, t, st) {
      const ti = tagInfo(c.tag);
      if (ti.idx === 1) playSfx('ghost');
      else playSfx('alien3');
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      const ti = tagInfo(c.tag);
      const isBlue = ti.idx % 2 === 0;
      const dir = isBlue ? -1 : 1;
      r.slashes.push({ t, dir, big: ti.idx === 1 });
      playSfx('slash'); if (g === 'perfect') playSfx('ding');
      const gy = GY();
      const gx = isBlue ? W * 0.30 : W * 0.68, gy2 = gy - H * 0.30;
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566 + t;
        r.bits.push({ t, x: gx, y: gy2, vx: Math.cos(a) * W * 0.14, vy: Math.sin(a) * H * 0.12, col: isBlue ? '#8fd3ff' : '#ff9fc2' });
      }
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.slashes = r.slashes.filter(f => t - f.t < 0.28);
      r.bits = r.bits.filter(f => t - f.t < 0.45);
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      const px = W * 0.5, ps = H * 0.40;
      // 镜像段：整幅画面左右翻转（2 代用，tag 以 m 开头）
      let mirror = false;
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (c.fired && !c.judged && c.tag && c.tag[0] === 'm') { mirror = true; break; }
        }
      }
      let active = 0, adir = 1;
      for (const s of r.slashes) {
        const p = (t - s.t) / 0.28;
        if (p >= 0 && p <= 1) { active = Math.sin(p * Math.PI); adir = s.dir; break; }
      }
      const zoom = 1 + 0.006 * Math.sin(t * 1.6) + 0.035 * active;
      if (mirror) { ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); }
      Art.camera(zoom, px, H * 0.56, () => {
        sky(t);
        mountains();
        fireflies(t, false);

        // 武士（居中，持刀）
        samuraiBody(px, gy, ps, { active, adir, ouch: r.ouch > 0, t });

        // 幽灵（由未判定的 cue 驱动）
        if (st.phase === 'playing') {
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            const k = (c.t - t) / c.pre;
            if (k > 1 || k < 0) continue;
            const p = 1 - k;
            const ti = tagInfo(c.tag);
            const isBlue = ti.idx % 2 === 0;
            let sx, sy, tx, ty;
            if (!isBlue) { sx = W * 1.06; sy = H * 0.24; tx = W * 0.66; ty = gy - H * 0.30; }
            else { sx = -W * 0.06; sy = H * 0.34; tx = W * 0.34; ty = gy - H * 0.30; }
            const x = sx + (tx - sx) * p, y = sy + (ty - sy) * p;
            // 临近落点的收束提示环
            if (k < 0.42) {
              const ra = (0.42 - k) / 0.42;
              ctx.save();
              ctx.globalAlpha = ra * 0.6;
              Art.ring(tx, ty, H * 0.075 * (1.45 + k * 3.4), isBlue ? '#bfe8ff' : '#ffc2dd', 3);
              ctx.restore();
            }
            spirit(x, y, H * 0.075, isBlue, 0.9, t, k, sx > tx ? 1 : -1, -0.55);
          }
        }

        // 前景高草 + 野花（盖住武士下摆）
        grass(t);
        flowers(t);
        fireflies(t, true);

        // 刀光弧
        for (const s of r.slashes) {
          const p = (t - s.t) / 0.28;
          if (p < 0 || p > 1) continue;
          ctx.save();
          ctx.lineCap = 'round';
          const cx = px, cy = gy - ps * 0.5, rad = ps * (0.85 + p * 0.45);
          const a0 = s.dir > 0 ? (-2.3 + p * 0.8) : (Math.PI - 0.4 - p * 0.8);
          const a1 = s.dir > 0 ? (0.4 + p * 0.8) : (Math.PI + 2.3 - p * 0.8);
          ctx.globalAlpha = (1 - p) * 0.55;
          ctx.strokeStyle = s.dir > 0 ? '#ffcfe4' : '#c2e6ff';
          ctx.lineWidth = H * (s.big ? 0.040 : 0.030);
          ctx.beginPath(); ctx.arc(cx, cy, rad, a0, a1); ctx.stroke();
          ctx.globalAlpha = 1 - p;
          ctx.strokeStyle = s.dir > 0 ? '#ffffff' : '#e2f4ff';
          ctx.lineWidth = H * (s.big ? 0.022 : 0.016);
          ctx.beginPath(); ctx.arc(cx, cy, rad, a0, a1); ctx.stroke();
          ctx.restore();
        }
        // 幽灵碎片（发光魂屑）
        for (const f of r.bits) {
          const p = (t - f.t) / 0.45;
          const bx = f.x + f.vx * p, by = f.y + f.vy * p;
          ctx.globalAlpha = (1 - p) * 0.9;
          ctx.fillStyle = f.col;
          ctx.beginPath(); ctx.arc(bx, by, H * 0.018 * (1 - p * 0.4), 0, _TAU); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,.7)';
          ctx.beginPath(); ctx.arc(bx - H * 0.005, by - H * 0.005, H * 0.006 * (1 - p * 0.4), 0, _TAU); ctx.fill();
          ctx.globalAlpha = 1;
        }
      });
      if (mirror) ctx.restore();
      if (st.phase === 'playing') {
        Art.text('你', W * 0.5, gy + H * 0.06, Math.max(12, Math.round(H * 0.032)), '#fff',
          { lw: Math.round(H * 0.012), stroke: 'rgba(12,16,44,.9)' });
      }
      if (r.ouch > 0) {
        Art.text('被幽灵碰到了！', W * 0.5, H * 0.12, Math.round(H * 0.05), '#ff6666',
          { lw: Math.round(H * 0.016), stroke: INK });
      }
    },
  };
})();

(function () {
  const lv = getLevel('samurai');
  if (lv) lv.impl = makeRH(KitSamurai);
  globalThis.KitSamurai = KitSamurai;
})();
