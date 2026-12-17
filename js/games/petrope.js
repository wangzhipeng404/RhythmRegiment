// 10-4 PET 瓶教练跳长绳 PET Bottle Jump Rope
//  每拍跳一下长绳；遇到双跳拍会连着快速跳两次（0.5 拍间隔）。
const KitPetrope = (function () {
  const BPM = 132, BS = 60 / BPM;
  const DOUBLE_BEATS = [7, 15, 23, 31, 39];
  const P = [];
  for (let b = 0; b < 40; b++) {
    if (DOUBLE_BEATS.includes(b)) {
      P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'double' });
      P.push({ beat: b + 0.5, kind: 'tap', pre: 0.5 * BS, tag: 'double' });
    } else {
      P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'rope' });
    }
  }
  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 8], [2, 7], [3, 9]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'kick' }, { b: 2, s: 'kick' }, { b: 3, s: 'kick' }];

  const GY = () => H * 0.82;

  // ---------------- 美术辅助 ----------------
  const INKC = '#2a1a12';
  const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const rrectP = (x, y, w, h, r) => { ctx.beginPath(); roundRect(x, y, w, h, r); };
  const bone = (x1, y1, x2, y2, w, col, ink, lw) => {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (ink && lw) {
      ctx.strokeStyle = ink; ctx.lineWidth = w + lw * 2;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.lineCap = 'butt';
  };

  // ---------------- 砖墙 + 街头涂鸦壁画 ----------------
  const drawWall = (fw) => {
    let g = ctx.createLinearGradient(0, 0, 0, fw);
    g.addColorStop(0, '#d7ba81'); g.addColorStop(0.45, '#d1ad6e'); g.addColorStop(1, '#c39a5c');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, fw);
    let rg = ctx.createRadialGradient(W * 0.30, fw * 0.50, 0, W * 0.30, fw * 0.50, W * 0.55);
    rg.addColorStop(0, 'rgba(255,242,204,.34)'); rg.addColorStop(1, 'rgba(255,242,204,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, fw);

    const band = (pts, w, col, alpha) => {
      ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
        ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
      }
      const L = pts[pts.length - 1]; ctx.lineTo(L[0], L[1]); ctx.stroke(); ctx.restore();
    };

    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, fw); ctx.clip();

    // 大奶油黄飘带
    band([[-0.02 * W, 0.20 * H], [0.14 * W, 0.13 * H], [0.34 * W, 0.26 * H], [0.50 * W, 0.22 * H], [0.66 * W, 0.09 * H], [0.84 * W, 0.05 * H], [1.02 * W, 0.01 * H]], H * 0.085, '#eedf9e', 0.85);
    // 主绿色大弧带（深边 + 亮面）
    const S1 = [[-0.02 * W, 0.40 * H], [0.10 * W, 0.43 * H], [0.24 * W, 0.52 * H], [0.40 * W, 0.58 * H], [0.56 * W, 0.50 * H], [0.70 * W, 0.36 * H], [0.82 * W, 0.24 * H], [0.94 * W, 0.12 * H], [1.02 * W, 0.05 * H]];
    band(S1, H * 0.105, '#4d8a3e', 0.95);
    band(S1, H * 0.068, '#83b83e', 0.96);
    band(S1, H * 0.022, '#a8d258', 0.55);
    // 白色描边曲线
    band([[-0.02 * W, 0.315 * H], [0.12 * W, 0.325 * H], [0.26 * W, 0.42 * H], [0.40 * W, 0.47 * H], [0.55 * W, 0.395 * H], [0.70 * W, 0.255 * H], [0.83 * W, 0.145 * H], [0.97 * W, 0.02 * H], [1.02 * W, -0.01 * H]], H * 0.015, '#f8f3de', 0.9);
    band([[-0.02 * W, 0.50 * H], [0.10 * W, 0.52 * H], [0.22 * W, 0.60 * H], [0.36 * W, 0.645 * H], [0.50 * W, 0.60 * H], [0.62 * W, 0.50 * H]], H * 0.014, '#f8f3de', 0.75);

    // 左下青蓝水波区
    {
      const tg = ctx.createLinearGradient(0, 0.50 * H, 0, fw);
      tg.addColorStop(0, '#4f9aa8'); tg.addColorStop(1, '#3a8196');
      ctx.fillStyle = tg;
      ctx.beginPath(); ctx.moveTo(0, 0.515 * H);
      ctx.bezierCurveTo(0.07 * W, 0.49 * H, 0.14 * W, 0.545 * H, 0.215 * W, 0.59 * H);
      ctx.bezierCurveTo(0.275 * W, 0.625 * H, 0.30 * W, 0.68 * H, 0.285 * W, fw);
      ctx.lineTo(0, fw); ctx.closePath(); ctx.fill();
      band([[0.01 * W, 0.585 * H], [0.085 * W, 0.60 * H], [0.15 * W, 0.655 * H], [0.235 * W, 0.685 * H], [0.27 * W, 0.72 * H]], H * 0.045, '#7ab24c', 0.92);
      band([[0.015 * W, 0.545 * H], [0.07 * W, 0.565 * H], [0.115 * W, 0.605 * H], [0.175 * W, 0.625 * H]], H * 0.014, '#eef6ee', 0.8);
      band([[0.03 * W, 0.665 * H], [0.09 * W, 0.675 * H], [0.135 * W, 0.71 * H], [0.20 * W, 0.725 * H]], H * 0.014, '#bfe2e2', 0.7);
    }
    // 左上花环徽章
    {
      const ex = W * 0.048, ey = H * 0.152, er = H * 0.058;
      ctx.fillStyle = '#5e9a3c';
      for (let i = 0; i < 10; i++) { const a = i / 10 * _TAU; ctx.beginPath(); ctx.arc(ex + Math.cos(a) * er * 1.12, ey + Math.sin(a) * er * 1.12, er * 0.36, 0, _TAU); ctx.fill(); }
      ctx.fillStyle = '#e08a2c'; ctx.beginPath(); ctx.arc(ex, ey, er, 0, _TAU); ctx.fill();
      ctx.fillStyle = '#f4c74f'; ctx.beginPath(); ctx.arc(ex, ey, er * 0.74, 0, _TAU); ctx.fill();
      ctx.fillStyle = '#6ea83e';
      for (let i = 0; i < 5; i++) { const a = i / 5 * _TAU + 0.4; ctx.beginPath(); ctx.arc(ex + Math.cos(a) * er * 0.36, ey + Math.sin(a) * er * 0.36, er * 0.24, 0, _TAU); ctx.fill(); }
      ctx.fillStyle = '#e08a2c'; ctx.beginPath(); ctx.arc(ex, ey, er * 0.18, 0, _TAU); ctx.fill();
    }
    // 中上蓝灰鲸鸟
    {
      ctx.save(); ctx.translate(W * 0.505, H * 0.115); ctx.rotate(-0.10);
      ctx.fillStyle = '#6e9fb4';
      ctx.beginPath(); ctx.ellipse(0, 0, W * 0.078, H * 0.050, 0, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W * 0.058, 0);
      ctx.quadraticCurveTo(W * 0.10, -H * 0.055, W * 0.118, -H * 0.036);
      ctx.quadraticCurveTo(W * 0.096, -H * 0.012, W * 0.104, H * 0.02);
      ctx.quadraticCurveTo(W * 0.082, H * 0.032, W * 0.058, H * 0.012); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#e08a2c';
      ctx.beginPath(); ctx.moveTo(-W * 0.062, H * 0.002);
      ctx.quadraticCurveTo(-W * 0.104, H * 0.004, -W * 0.112, H * 0.032);
      ctx.quadraticCurveTo(-W * 0.084, H * 0.048, -W * 0.058, H * 0.030); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(240,248,250,.75)'; ctx.lineWidth = H * 0.013; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-W * 0.036, -H * 0.020); ctx.quadraticCurveTo(0, -H * 0.036, W * 0.036, -H * 0.020); ctx.stroke();
      ctx.fillStyle = '#3f8f9e';
      ctx.beginPath(); ctx.ellipse(-W * 0.018, H * 0.045, W * 0.02, H * 0.012, 0, 0, _TAU); ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#6e9fb4';
      ctx.beginPath(); ctx.ellipse(W * 0.435, H * 0.075, W * 0.018, H * 0.018, 0.4, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(W * 0.60, H * 0.185, W * 0.022, H * 0.016, -0.3, 0, _TAU); ctx.fill();
      ctx.fillStyle = '#e08a2c';
      ctx.beginPath(); ctx.ellipse(W * 0.575, H * 0.06, W * 0.014, H * 0.014, 0, 0, _TAU); ctx.fill();
    }
    // 右侧青蓝云团
    {
      ctx.fillStyle = '#3f8f9e';
      [[0.845, 0.305, 0.045], [0.90, 0.265, 0.062], [0.965, 0.30, 0.058], [0.93, 0.36, 0.050], [0.86, 0.37, 0.040]].forEach(([fx, fy2, r]) => {
        ctx.beginPath(); ctx.arc(W * fx, H * fy2, H * r, 0, _TAU); ctx.fill();
      });
      ctx.fillStyle = 'rgba(130,196,210,.55)';
      [[0.885, 0.27, 0.032], [0.945, 0.29, 0.030], [0.915, 0.345, 0.028]].forEach(([fx, fy2, r]) => {
        ctx.beginPath(); ctx.arc(W * fx, H * fy2, H * r, 0, _TAU); ctx.fill();
      });
    }
    // 右侧橙色扇形花
    {
      const fx = W * 0.79, fy2 = H * 0.40;
      ctx.fillStyle = '#e08a2c';
      for (let i = 0; i < 5; i++) {
        const a = -0.35 + i * 0.36;
        ctx.save(); ctx.translate(fx, fy2); ctx.rotate(a);
        ctx.beginPath(); ctx.ellipse(W * 0.045, 0, W * 0.045, H * 0.024, 0, 0, _TAU); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#f4c74f'; ctx.beginPath(); ctx.arc(fx, fy2, H * 0.030, 0, _TAU); ctx.fill();
      ctx.fillStyle = '#6ea83e'; ctx.beginPath(); ctx.ellipse(fx - W * 0.008, fy2 + H * 0.055, W * 0.045, H * 0.022, 0.15, 0, _TAU); ctx.fill();
    }
    // 其它色块
    ctx.fillStyle = '#7fae3a'; ctx.beginPath(); ctx.ellipse(W * 0.71, H * 0.535, W * 0.03, H * 0.036, 0.3, 0, _TAU); ctx.fill();
    ctx.fillStyle = '#f0b03a'; ctx.beginPath(); ctx.ellipse(W * 0.90, H * 0.50, W * 0.042, H * 0.03, -0.2, 0, _TAU); ctx.fill();
    ctx.fillStyle = '#e08a2c'; ctx.beginPath(); ctx.ellipse(W * 0.955, H * 0.47, W * 0.022, H * 0.02, 0, 0, _TAU); ctx.fill();
    // 白色小波浪涂鸦
    const squig = (x0, y0, len, amp, n, col, lw) => {
      ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x0, y0);
      for (let i = 1; i <= n; i++) ctx.lineTo(x0 + len * i / n, y0 + Math.sin(i * 1.9) * amp);
      ctx.stroke();
    };
    squig(W * 0.30, H * 0.07, W * 0.08, H * 0.022, 5, 'rgba(248,243,222,.8)', H * 0.013);
    squig(W * 0.63, H * 0.565, W * 0.07, H * 0.02, 5, 'rgba(248,243,222,.75)', H * 0.013);
    squig(W * 0.36, H * 0.30, W * 0.06, H * 0.018, 5, 'rgba(248,243,222,.65)', H * 0.011);
    squig(W * 0.92, H * 0.09, W * 0.06, H * 0.018, 4, 'rgba(248,243,222,.7)', H * 0.011);
    ctx.restore();

    // ---------- 砖缝 ----------
    const bh = H * 0.086, bw = W * 0.105;
    let row = 0;
    for (let y = H * 0.010; y < fw; y += bh, row++) {
      const off = (row % 2) * bw * 0.5;
      for (let k = -1, x = -off; x < W; x += bw, k++) {
        const v = rnd(row * 41 + k * 7);
        if (v > 0.62) { ctx.fillStyle = 'rgba(255,236,190,.075)'; ctx.fillRect(Math.max(0, x), y, bw, Math.min(bh, fw - y)); }
        else if (v < 0.28) { ctx.fillStyle = 'rgba(106,66,18,.065)'; ctx.fillRect(Math.max(0, x), y, bw, Math.min(bh, fw - y)); }
      }
      ctx.strokeStyle = 'rgba(146,98,38,.55)'; ctx.lineWidth = Math.max(1.6, H * 0.0034); ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      for (let x = off; x < W; x += bw) {
        if (x < 0.5) continue;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, Math.min(y + bh, fw)); ctx.stroke();
      }
    }
    // 墙脚阴影带
    const bg = ctx.createLinearGradient(0, fw - H * 0.05, 0, fw);
    bg.addColorStop(0, 'rgba(90,56,16,0)'); bg.addColorStop(1, 'rgba(90,56,16,.22)');
    ctx.fillStyle = bg; ctx.fillRect(0, fw - H * 0.05, W, H * 0.05);
    // 顶部暗角
    const tg2 = ctx.createLinearGradient(0, 0, 0, H * 0.09);
    tg2.addColorStop(0, 'rgba(70,40,10,.20)'); tg2.addColorStop(1, 'rgba(70,40,10,0)');
    ctx.fillStyle = tg2; ctx.fillRect(0, 0, W, H * 0.09);
  };

  // ---------------- 黄色地砖人行道 ----------------
  const drawFloor = (fw, gy) => {
    let g = ctx.createLinearGradient(0, fw, 0, H);
    g.addColorStop(0, '#ecd174'); g.addColorStop(0.28, '#e3bf5c'); g.addColorStop(0.7, '#d3a344'); g.addColorStop(1, '#b98632');
    ctx.fillStyle = g; ctx.fillRect(0, fw, W, H - fw);
    // 地砖透视
    const vx = W * 0.44, vy = fw - H * 0.26;
    const rows = [fw, fw + H * 0.030, fw + H * 0.067, fw + H * 0.112, fw + H * 0.168, fw + H * 0.238, H + 2];
    const proj = (xb, y) => vx + (xb - vx) * (y - vy) / (fw - vy);
    for (let i = 0; i < rows.length - 1; i++) {
      const y0 = rows[i], y1 = Math.min(rows[i + 1], H);
      for (let k = -16; k < 16; k++) {
        const xb0 = vx + k * W * 0.079, xb1 = xb0 + W * 0.079;
        const a0 = proj(xb0, y0), a1 = proj(xb1, y0), b0 = proj(xb0, y1), b1 = proj(xb1, y1);
        if (a1 < 0 || a0 > W) continue;
        ctx.fillStyle = (i + k) % 2 === 0 ? 'rgba(255,240,178,.20)' : 'rgba(140,92,26,.10)';
        ctx.beginPath(); ctx.moveTo(a0, y0); ctx.lineTo(a1, y0); ctx.lineTo(b1, y1); ctx.lineTo(b0, y1); ctx.closePath(); ctx.fill();
      }
    }
    // 砖缝
    ctx.strokeStyle = 'rgba(140,92,28,.5)'; ctx.lineWidth = Math.max(1.6, H * 0.0034);
    for (let i = 1; i < rows.length - 1; i++) {
      const y = rows[i];
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    for (let k = -16; k <= 16; k++) {
      const xb = vx + k * W * 0.079;
      ctx.beginPath(); ctx.moveTo(proj(xb, fw), fw); ctx.lineTo(proj(xb, H), H); ctx.stroke();
    }
    // 墙根高光 / 边缘线
    ctx.fillStyle = 'rgba(255,244,196,.35)'; ctx.fillRect(0, fw, W, H * 0.008);
    ctx.strokeStyle = 'rgba(112,74,24,.8)'; ctx.lineWidth = Math.max(2.4, H * 0.005);
    ctx.beginPath(); ctx.moveTo(0, fw); ctx.lineTo(W, fw); ctx.stroke();
    // 女孩脚下暖光
    const lg = ctx.createRadialGradient(W * 0.30, gy, 0, W * 0.30, gy, W * 0.24);
    lg.addColorStop(0, 'rgba(255,244,206,.30)'); lg.addColorStop(1, 'rgba(255,244,206,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, fw, W * 0.6, H - fw);
    // 前景暗角
    const vg = ctx.createLinearGradient(0, H * 0.86, 0, H);
    vg.addColorStop(0, 'rgba(70,40,10,0)'); vg.addColorStop(1, 'rgba(70,40,10,.28)');
    ctx.fillStyle = vg; ctx.fillRect(0, H * 0.86, W, H * 0.14);
  };

  // ---------------- 前景红色轿车（景深前景，固定镜头） ----------------
  const heartP = (x, y, s, fill, ink, lw) => {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.92);
    ctx.bezierCurveTo(x - s * 1.28, y + s * 0.12, x - s * 0.98, y - s * 0.86, x, y - s * 0.26);
    ctx.bezierCurveTo(x + s * 0.98, y - s * 0.86, x + s * 1.28, y + s * 0.12, x, y + s * 0.92);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  };

  const fgCar = () => {
    const X = f => W * f, Y = f => H * f;
    ctx.save();
    // 地面接触阴影
    const sh = ctx.createLinearGradient(0, Y(0.9), 0, H);
    sh.addColorStop(0, 'rgba(46,22,8,0)'); sh.addColorStop(1, 'rgba(46,22,8,.42)');
    ctx.fillStyle = sh; ctx.fillRect(X(0.5), Y(0.9), W * 0.5, H * 0.1);
    // 车身
    const bg = ctx.createLinearGradient(X(0.55), Y(0.6), X(0.85), H);
    bg.addColorStop(0, '#b3143c'); bg.addColorStop(0.45, '#960a2c'); bg.addColorStop(1, '#6a0420');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(X(0.548), H + 2);
    ctx.bezierCurveTo(X(0.522), Y(0.955), X(0.520), Y(0.895), X(0.545), Y(0.868));
    ctx.quadraticCurveTo(X(0.562), Y(0.846), X(0.60), Y(0.838));
    ctx.quadraticCurveTo(X(0.70), Y(0.822), X(0.80), Y(0.778));
    ctx.lineTo(X(0.872), Y(0.585));
    ctx.quadraticCurveTo(X(0.885), Y(0.548), X(0.94), Y(0.535));
    ctx.quadraticCurveTo(X(0.98), Y(0.525), X(1.03), Y(0.528));
    ctx.lineTo(X(1.03), H + 2); ctx.closePath(); ctx.fill();
    // 引擎盖 / 车顶高光
    ctx.strokeStyle = 'rgba(255,140,160,.55)'; ctx.lineWidth = H * 0.016; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(X(0.60), Y(0.850)); ctx.quadraticCurveTo(X(0.70), Y(0.836), X(0.785), Y(0.794)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(X(0.895), Y(0.556)); ctx.quadraticCurveTo(X(0.95), Y(0.542), X(1.0), Y(0.540)); ctx.stroke();
    // 引擎盖折线
    ctx.strokeStyle = 'rgba(70,0,20,.45)'; ctx.lineWidth = Math.max(2, H * 0.005);
    ctx.beginPath(); ctx.moveTo(X(0.60), Y(0.905)); ctx.quadraticCurveTo(X(0.72), Y(0.885), X(0.86), Y(0.845)); ctx.stroke();
    // 车窗玻璃
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(X(0.825), Y(0.800));
    ctx.lineTo(X(0.888), Y(0.604));
    ctx.quadraticCurveTo(X(0.892), Y(0.594), X(0.905), Y(0.593));
    ctx.lineTo(X(1.02), Y(0.593));
    ctx.lineTo(X(1.02), Y(0.802));
    ctx.closePath();
    const gg = ctx.createLinearGradient(X(0.82), Y(0.6), X(0.95), Y(0.8));
    gg.addColorStop(0, '#93b3b8'); gg.addColorStop(0.5, '#77999f'); gg.addColorStop(1, '#5d8089');
    ctx.fillStyle = gg; ctx.fill();
    ctx.strokeStyle = '#3a0518'; ctx.lineWidth = Math.max(2.6, H * 0.006); ctx.lineJoin = 'round'; ctx.stroke();
    ctx.clip();
    // 玻璃上的斜向反光
    ctx.strokeStyle = 'rgba(236,242,238,.72)'; ctx.lineWidth = H * 0.042; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(X(0.843), Y(0.795)); ctx.lineTo(X(0.892), Y(0.632)); ctx.stroke();
    ctx.strokeStyle = 'rgba(236,242,238,.4)'; ctx.lineWidth = H * 0.014;
    ctx.beginPath(); ctx.moveTo(X(0.874), Y(0.800)); ctx.lineTo(X(0.925), Y(0.630)); ctx.stroke();
    ctx.restore();
    // 侧后视镜
    ctx.fillStyle = '#8a0a28';
    ctx.beginPath(); ctx.ellipse(X(0.828), Y(0.834), W * 0.017, H * 0.027, -0.1, 0, _TAU); ctx.fill();
    ctx.strokeStyle = '#3a0518'; ctx.lineWidth = Math.max(2.2, H * 0.005); ctx.stroke();
    ctx.fillStyle = 'rgba(255,150,170,.5)';
    ctx.beginPath(); ctx.ellipse(X(0.823), Y(0.824), W * 0.007, H * 0.010, -0.1, 0, _TAU); ctx.fill();
    // 车门缝
    ctx.strokeStyle = 'rgba(60,0,20,.5)'; ctx.lineWidth = Math.max(2, H * 0.0045); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(X(0.862), Y(0.862)); ctx.quadraticCurveTo(X(0.868), Y(0.93), X(0.855), H); ctx.stroke();
    // 前大灯
    ctx.fillStyle = '#dbe6ea';
    ctx.beginPath(); ctx.ellipse(X(0.553), Y(0.902), W * 0.013, H * 0.034, -0.14, 0, _TAU); ctx.fill();
    ctx.strokeStyle = '#3a0518'; ctx.lineWidth = Math.max(2, H * 0.0045); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.beginPath(); ctx.ellipse(X(0.548), Y(0.888), W * 0.005, H * 0.013, -0.14, 0, _TAU); ctx.fill();
    // 引擎盖上的三颗灰心（原版提示）
    const hs = H * 0.032;
    heartP(X(0.632), Y(0.878), hs, '#77757c', '#1c1818', Math.max(2.2, H * 0.0055));
    heartP(X(0.676), Y(0.870), hs, '#77757c', '#1c1818', Math.max(2.2, H * 0.0055));
    heartP(X(0.720), Y(0.861), hs, '#77757c', '#1c1818', Math.max(2.2, H * 0.0055));
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    ctx.beginPath(); ctx.ellipse(X(0.625), Y(0.870), hs * 0.36, hs * 0.22, -0.4, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(X(0.669), Y(0.862), hs * 0.36, hs * 0.22, -0.4, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(X(0.713), Y(0.853), hs * 0.36, hs * 0.22, -0.4, 0, _TAU); ctx.fill();
    ctx.restore();
  };

  // ---------------- 长绳 ----------------
  const drawRope = (px, gy, dbl, ringRot, playing, front) => {
    const lw = Math.max(3, H * 0.0115);
    ctx.save();
    ctx.lineCap = 'round';
    if (playing) {
      const rcY = gy - H * 0.175;
      const rx = H * 0.19, ry = H * 0.305;
      const ell = (rot, alpha, wMul) => {
        ctx.globalAlpha = alpha;
        const delta = front ? Math.atan2(rx * Math.sin(rot), ry * Math.cos(rot)) : 0;
        const a0 = front ? -delta : 0, a1 = front ? Math.PI - delta : _TAU;
        for (let pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass === 0 ? '#241c16' : 'rgba(150,116,80,.5)';
          ctx.lineWidth = pass === 0 ? lw * wMul : Math.max(1.2, lw * wMul * 0.28);
          ctx.beginPath(); ctx.ellipse(px, rcY, rx, ry, rot, a0, a1); ctx.stroke();
        }
      };
      if (dbl && !front) { ell(ringRot - 0.85, 0.26, 0.8); ell(ringRot - 0.42, 0.42, 0.9); }
      ell(ringRot, 1, 1);
      ctx.globalAlpha = 1;
    } else if (!front) {
      // 待机：长绳从双手垂落，在脚边拖成 U 形
      const uPath = () => {
        ctx.beginPath();
        ctx.moveTo(px - 0.184 * H, gy - 0.362 * H);
        ctx.bezierCurveTo(px - 0.222 * H, gy - 0.17 * H, px - 0.205 * H, gy + 0.052 * H, px - 0.10 * H, gy + 0.076 * H);
        ctx.quadraticCurveTo(px + 0.02 * H, gy + 0.098 * H, px + 0.12 * H, gy + 0.072 * H);
        ctx.bezierCurveTo(px + 0.23 * H, gy + 0.045 * H, px + 0.232 * H, gy - 0.16 * H, px + 0.189 * H, gy - 0.350 * H);
      };
      ctx.strokeStyle = '#241c16'; ctx.lineWidth = lw; uPath(); ctx.stroke();
      ctx.strokeStyle = 'rgba(150,116,80,.5)'; ctx.lineWidth = Math.max(1.2, lw * 0.28); uPath(); ctx.stroke();
    }
    ctx.restore();
  };

  // ---------------- 跳绳女孩（自绘主角） ----------------
  const ropeGirl = (px, gy, u, o) => {
    const lw = Math.max(2.4, H * 0.0085);
    const ink = INKC;
    const ouch = !!o.ouch;
    const liftY = -(o.lift || 0) * 0.055;
    ctx.save();
    ctx.translate(px, gy);

    // ---- 腿 / 紫色打底裤 ----
    for (const sgn of [-1, 1]) {
      const lx = sgn * 0.090 * u;
      const lg = ctx.createLinearGradient(lx - 0.05 * u, 0, lx + 0.05 * u, 0);
      lg.addColorStop(0, '#4c24b8'); lg.addColorStop(0.55, '#381794'); lg.addColorStop(1, '#270e70');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(lx - 0.047 * u, -0.46 * u); ctx.lineTo(lx + 0.047 * u, -0.46 * u);
      ctx.lineTo(lx + 0.036 * u, -0.135 * u); ctx.lineTo(lx - 0.036 * u, -0.135 * u);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#150736'; ctx.lineWidth = lw * 0.8; ctx.lineJoin = 'round'; ctx.stroke();
      // 脚踝皮肤
      ctx.fillStyle = '#f3cfa4';
      ctx.beginPath();
      ctx.moveTo(lx - 0.032 * u, -0.142 * u); ctx.lineTo(lx + 0.032 * u, -0.142 * u);
      ctx.lineTo(lx + 0.034 * u, -0.058 * u); ctx.lineTo(lx - 0.034 * u, -0.058 * u);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    }
    // ---- 紫色运动鞋 ----
    const shoe = (sgn) => {
      const sx = sgn * 0.098 * u;
      ctx.save(); ctx.translate(sx, -0.040 * u); ctx.scale(sgn, 1);
      // 白色鞋底
      ctx.fillStyle = '#f7f4ee';
      ctx.beginPath();
      ctx.moveTo(-0.078 * u, 0.040 * u); ctx.lineTo(0.098 * u, 0.040 * u);
      ctx.quadraticCurveTo(0.128 * u, 0.038 * u, 0.130 * u, 0.012 * u);
      ctx.lineTo(-0.078 * u, 0.012 * u); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.lineJoin = 'round'; ctx.stroke();
      // 紫色鞋面
      const sg = ctx.createLinearGradient(0, -0.078 * u, 0, 0.02 * u);
      sg.addColorStop(0, '#9a6cf2'); sg.addColorStop(0.5, '#6c3ed8'); sg.addColorStop(1, '#4a23a8');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(-0.074 * u, 0.016 * u);
      ctx.quadraticCurveTo(-0.086 * u, -0.054 * u, -0.044 * u, -0.062 * u);
      ctx.quadraticCurveTo(-0.012 * u, -0.068 * u, 0.0, -0.030 * u);
      ctx.quadraticCurveTo(0.022 * u, -0.022 * u, 0.064 * u, -0.018 * u);
      ctx.quadraticCurveTo(0.114 * u, -0.012 * u, 0.124 * u, 0.014 * u);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#1e0f4a'; ctx.lineWidth = lw * 0.85; ctx.lineJoin = 'round'; ctx.stroke();
      // 鞋头高光
      ctx.fillStyle = 'rgba(235,220,255,.35)';
      ctx.beginPath(); ctx.ellipse(0.088 * u, -0.004 * u, 0.032 * u, 0.013 * u, 0.1, 0, _TAU); ctx.fill();
      // 鞋带
      ctx.strokeStyle = '#f6f2ff'; ctx.lineWidth = Math.max(1.6, lw * 0.55); ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        const lx0 = 0.004 * u + i * 0.022 * u, ly0 = -0.044 * u + i * 0.012 * u;
        ctx.beginPath(); ctx.moveTo(lx0 - 0.012 * u, ly0); ctx.lineTo(lx0 + 0.014 * u, ly0 + 0.004 * u); ctx.stroke();
      }
      // 侧面白条
      ctx.beginPath(); ctx.moveTo(-0.032 * u, -0.008 * u); ctx.quadraticCurveTo(0.02 * u, 0.004 * u, 0.072 * u, 0.0); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.restore();
    };
    shoe(-1); shoe(1);

    // ---- 蓝紫短裤 ----
    const shg = ctx.createLinearGradient(-0.17 * u, -0.68 * u, 0.17 * u, -0.43 * u);
    shg.addColorStop(0, '#4c24f0'); shg.addColorStop(0.5, '#3a10d2'); shg.addColorStop(1, '#2808a2');
    ctx.fillStyle = shg;
    ctx.beginPath();
    ctx.moveTo(-0.165 * u, -0.665 * u); ctx.lineTo(0.165 * u, -0.665 * u);
    ctx.lineTo(0.183 * u, -0.52 * u);
    ctx.lineTo(0.178 * u, -0.430 * u); ctx.lineTo(0.014 * u, -0.430 * u);
    ctx.lineTo(0.007 * u, -0.500 * u); ctx.lineTo(0.0, -0.506 * u); ctx.lineTo(-0.007 * u, -0.500 * u);
    ctx.lineTo(-0.014 * u, -0.430 * u); ctx.lineTo(-0.178 * u, -0.430 * u);
    ctx.lineTo(-0.183 * u, -0.52 * u);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#150a5a'; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = 'rgba(160,140,255,.5)'; ctx.lineWidth = Math.max(1.8, lw * 0.5); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.152 * u, -0.640 * u); ctx.quadraticCurveTo(-0.164 * u, -0.55 * u, -0.150 * u, -0.460 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.060 * u, -0.60 * u); ctx.quadraticCurveTo(-0.075 * u, -0.52 * u, -0.068 * u, -0.452 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.0, -0.62 * u); ctx.lineTo(0.0, -0.515 * u); ctx.stroke();
    ctx.lineCap = 'butt';

    // ---- 紫色 T 恤 ----
    const tg = ctx.createLinearGradient(0, -1.03 * u, 0, -0.64 * u);
    tg.addColorStop(0, '#dc95f4'); tg.addColorStop(0.45, '#c473e4'); tg.addColorStop(1, '#a656d2');
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(-0.150 * u, -1.015 * u);
    ctx.quadraticCurveTo(-0.176 * u, -1.020 * u, -0.178 * u, -0.970 * u);
    ctx.quadraticCurveTo(-0.184 * u, -0.820 * u, -0.194 * u, -0.678 * u);
    ctx.quadraticCurveTo(-0.194 * u, -0.648 * u, -0.152 * u, -0.652 * u);
    ctx.quadraticCurveTo(0.0, -0.632 * u, 0.154 * u, -0.652 * u);
    ctx.quadraticCurveTo(0.196 * u, -0.652 * u, 0.196 * u, -0.682 * u);
    ctx.quadraticCurveTo(0.186 * u, -0.820 * u, 0.180 * u, -0.970 * u);
    ctx.quadraticCurveTo(0.178 * u, -1.020 * u, 0.150 * u, -1.015 * u);
    ctx.quadraticCurveTo(0.0, -0.945 * u, -0.150 * u, -1.015 * u);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3b1566'; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
    // 衣服褶皱
    ctx.strokeStyle = 'rgba(92,32,140,.45)'; ctx.lineWidth = Math.max(1.8, lw * 0.5); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.128 * u, -0.80 * u); ctx.quadraticCurveTo(-0.10 * u, -0.74 * u, -0.12 * u, -0.68 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.126 * u, -0.76 * u); ctx.quadraticCurveTo(0.10 * u, -0.71 * u, 0.118 * u, -0.672 * u); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,224,255,.5)';
    ctx.beginPath(); ctx.moveTo(-0.108 * u, -0.96 * u); ctx.quadraticCurveTo(-0.13 * u, -0.84 * u, -0.14 * u, -0.72 * u); ctx.stroke();
    ctx.lineCap = 'butt';

    // ---- 脖子 + 领口 ----
    ctx.fillStyle = '#efc79b';
    ctx.beginPath();
    ctx.moveTo(-0.040 * u, -1.075 * u); ctx.lineTo(0.040 * u, -1.075 * u);
    ctx.lineTo(0.046 * u, -0.965 * u); ctx.lineTo(-0.046 * u, -0.965 * u);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    ctx.strokeStyle = '#9c4cc8'; ctx.lineWidth = 0.022 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.062 * u, -0.998 * u); ctx.quadraticCurveTo(0.0, -0.952 * u, 0.062 * u, -0.998 * u); ctx.stroke();
    ctx.lineCap = 'butt';

    // ---- 马尾（画面左侧，在脸后面） ----
    {
      const pg = ctx.createLinearGradient(-0.32 * u, -1.33 * u, -0.18 * u, -1.04 * u);
      pg.addColorStop(0, '#f2a35c'); pg.addColorStop(0.55, '#e2813b'); pg.addColorStop(1, '#c66428');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.moveTo(-0.135 * u, -1.325 * u);
      ctx.bezierCurveTo(-0.225 * u, -1.360 * u, -0.305 * u, -1.290 * u, -0.326 * u, -1.205 * u);
      ctx.bezierCurveTo(-0.342 * u, -1.145 * u, -0.318 * u, -1.085 * u, -0.272 * u, -1.040 * u);
      ctx.quadraticCurveTo(-0.268 * u, -1.085 * u, -0.244 * u, -1.105 * u);
      ctx.quadraticCurveTo(-0.258 * u, -1.140 * u, -0.228 * u, -1.165 * u);
      ctx.quadraticCurveTo(-0.238 * u, -1.200 * u, -0.196 * u, -1.228 * u);
      ctx.quadraticCurveTo(-0.165 * u, -1.255 * u, -0.135 * u, -1.325 * u);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6a3412'; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.strokeStyle = 'rgba(255,204,132,.8)'; ctx.lineWidth = Math.max(2, lw * 0.55); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.185 * u, -1.305 * u); ctx.quadraticCurveTo(-0.262 * u, -1.292 * u, -0.298 * u, -1.212 * u); ctx.stroke();
      ctx.strokeStyle = 'rgba(160,78,28,.6)'; ctx.lineWidth = Math.max(1.6, lw * 0.42);
      ctx.beginPath(); ctx.moveTo(-0.205 * u, -1.255 * u); ctx.quadraticCurveTo(-0.262 * u, -1.212 * u, -0.262 * u, -1.135 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.172 * u, -1.275 * u); ctx.quadraticCurveTo(-0.205 * u, -1.225 * u, -0.198 * u, -1.165 * u); ctx.stroke();
      ctx.lineCap = 'butt';
    }

    // ---- 脸 ----
    const hcx = 0.012 * u, hcy = -1.185 * u;
    ctx.fillStyle = '#f0c79c';
    ctx.beginPath(); ctx.ellipse(0.148 * u, -1.160 * u, 0.026 * u, 0.040 * u, 0, 0, _TAU); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    const fg = ctx.createRadialGradient(hcx - 0.035 * u, hcy - 0.05 * u, 0.02 * u, hcx, hcy, 0.19 * u);
    fg.addColorStop(0, '#fce4c4'); fg.addColorStop(0.6, '#f5d1a8'); fg.addColorStop(1, '#e3b286');
    ctx.fillStyle = fg;
    ctx.beginPath(); ctx.ellipse(hcx, hcy, 0.136 * u, 0.152 * u, 0, 0, _TAU); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 腮红
    ctx.fillStyle = 'rgba(244,128,108,.40)';
    ctx.beginPath(); ctx.ellipse(hcx - 0.078 * u, -1.116 * u, 0.030 * u, 0.016 * u, 0, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hcx + 0.094 * u, -1.114 * u, 0.030 * u, 0.016 * u, 0, 0, _TAU); ctx.fill();
    // 眼睛
    const eye = (ex, ey) => {
      if (ouch) {
        ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.95; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo((ex - 0.028) * u, (ey - 0.022) * u); ctx.lineTo((ex + 0.028) * u, (ey + 0.022) * u);
        ctx.moveTo((ex + 0.028) * u, (ey - 0.022) * u); ctx.lineTo((ex - 0.028) * u, (ey + 0.022) * u);
        ctx.stroke(); ctx.lineCap = 'butt';
        return;
      }
      ctx.save();
      ctx.beginPath(); ctx.ellipse(ex * u, ey * u, 0.038 * u, 0.052 * u, 0, 0, _TAU);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.75; ctx.stroke();
      ctx.clip();
      const ig = ctx.createLinearGradient(0, (ey - 0.045) * u, 0, (ey + 0.045) * u);
      ig.addColorStop(0, '#8a5222'); ig.addColorStop(1, '#4a2810');
      ctx.fillStyle = ig;
      ctx.beginPath(); ctx.ellipse((ex + 0.012) * u, (ey + 0.010) * u, 0.025 * u, 0.036 * u, 0, 0, _TAU); ctx.fill();
      ctx.fillStyle = '#241206';
      ctx.beginPath(); ctx.ellipse((ex + 0.013) * u, (ey + 0.012) * u, 0.012 * u, 0.018 * u, 0, 0, _TAU); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc((ex + 0.003) * u, (ey - 0.008) * u, 0.0085 * u, 0, _TAU); ctx.fill();
      ctx.restore();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.15; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(ex * u, ey * u, 0.039 * u, 0.053 * u, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.stroke();
      ctx.lineCap = 'butt';
    };
    eye(-0.024, -1.170); eye(0.082, -1.166);
    // 眉毛
    ctx.strokeStyle = '#8a4a1e'; ctx.lineWidth = Math.max(1.8, lw * 0.5); ctx.lineCap = 'round';
    if (ouch) {
      ctx.beginPath(); ctx.moveTo(-0.052 * u, -1.242 * u); ctx.lineTo(-0.010 * u, -1.226 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.056 * u, -1.226 * u); ctx.lineTo(0.098 * u, -1.242 * u); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-0.054 * u, -1.238 * u); ctx.quadraticCurveTo(-0.028 * u, -1.252 * u, -0.002 * u, -1.244 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.056 * u, -1.240 * u); ctx.quadraticCurveTo(0.082 * u, -1.250 * u, 0.108 * u, -1.236 * u); ctx.stroke();
    }
    // 鼻子
    ctx.strokeStyle = 'rgba(150,88,46,.85)'; ctx.lineWidth = Math.max(1.6, lw * 0.45);
    ctx.beginPath(); ctx.arc(0.040 * u, -1.124 * u, 0.014 * u, 0.25 * Math.PI, 0.95 * Math.PI); ctx.stroke();
    // 嘴
    if (ouch) {
      ctx.fillStyle = '#5a2216';
      ctx.beginPath(); ctx.ellipse(0.036 * u, -1.078 * u, 0.024 * u, 0.020 * u, 0, 0, _TAU); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7; ctx.stroke();
      ctx.fillStyle = '#8fd0f0';
      ctx.beginPath(); ctx.moveTo(0.132 * u, -1.30 * u);
      ctx.quadraticCurveTo(0.156 * u, -1.255 * u, 0.132 * u, -1.238 * u);
      ctx.quadraticCurveTo(0.108 * u, -1.255 * u, 0.132 * u, -1.30 * u); ctx.fill();
      ctx.strokeStyle = '#2f6a8a'; ctx.lineWidth = Math.max(1.4, lw * 0.35); ctx.stroke();
    } else {
      ctx.fillStyle = '#7a2e22';
      ctx.beginPath(); ctx.moveTo(0.008 * u, -1.094 * u);
      ctx.quadraticCurveTo(0.038 * u, -1.058 * u, 0.072 * u, -1.092 * u);
      ctx.quadraticCurveTo(0.040 * u, -1.082 * u, 0.008 * u, -1.094 * u); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.fillStyle = '#e0746a';
      ctx.beginPath(); ctx.ellipse(0.040 * u, -1.078 * u, 0.014 * u, 0.007 * u, 0, 0, _TAU); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(120,62,28,.55)'; ctx.lineWidth = Math.max(1.6, lw * 0.45); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0.086 * u, -1.094 * u); ctx.quadraticCurveTo(0.094 * u, -1.086 * u, 0.088 * u, -1.076 * u); ctx.stroke();
    ctx.lineCap = 'butt';

    // ---- 橙色头发（斜刘海） ----
    {
      const hg = ctx.createLinearGradient(0, -1.41 * u, 0, -1.06 * u);
      hg.addColorStop(0, '#f6a860'); hg.addColorStop(0.5, '#e6853e'); hg.addColorStop(1, '#ca672a');
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(-0.160 * u, -1.162 * u);
      ctx.bezierCurveTo(-0.198 * u, -1.262 * u, -0.160 * u, -1.398 * u, -0.010 * u, -1.404 * u);
      ctx.bezierCurveTo(0.118 * u, -1.408 * u, 0.190 * u, -1.315 * u, 0.182 * u, -1.205 * u);
      ctx.quadraticCurveTo(0.180 * u, -1.135 * u, 0.150 * u, -1.082 * u);
      ctx.quadraticCurveTo(0.142 * u, -1.140 * u, 0.132 * u, -1.182 * u);
      ctx.quadraticCurveTo(0.132 * u, -1.212 * u, 0.114 * u, -1.236 * u);
      ctx.quadraticCurveTo(0.030 * u, -1.338 * u, -0.070 * u, -1.298 * u);
      ctx.quadraticCurveTo(-0.126 * u, -1.280 * u, -0.150 * u, -1.210 * u);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#6a3412'; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
      // 发丝高光
      ctx.strokeStyle = 'rgba(255,210,146,.85)'; ctx.lineWidth = Math.max(2.4, lw * 0.7); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.090 * u, -1.352 * u); ctx.quadraticCurveTo(-0.030 * u, -1.388 * u, 0.048 * u, -1.376 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.090 * u, -1.348 * u); ctx.quadraticCurveTo(0.126 * u, -1.322 * u, 0.142 * u, -1.285 * u); ctx.stroke();
      ctx.strokeStyle = 'rgba(170,84,32,.55)'; ctx.lineWidth = Math.max(1.8, lw * 0.45);
      ctx.beginPath(); ctx.moveTo(-0.060 * u, -1.300 * u); ctx.quadraticCurveTo(-0.100 * u, -1.268 * u, -0.126 * u, -1.232 * u); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0.030 * u, -1.300 * u); ctx.quadraticCurveTo(0.02 * u, -1.26 * u, 0.042 * u, -1.235 * u); ctx.stroke();
      ctx.lineCap = 'butt';
      // 紫色发圈
      ctx.save(); ctx.translate(-0.152 * u, -1.305 * u); ctx.rotate(-0.5);
      ctx.fillStyle = '#9a5be8';
      ctx.beginPath(); ctx.ellipse(0, 0, 0.026 * u, 0.044 * u, 0, 0, _TAU); ctx.fill();
      ctx.strokeStyle = '#3d1a6a'; ctx.lineWidth = lw * 0.8; ctx.stroke();
      ctx.fillStyle = 'rgba(230,206,255,.55)';
      ctx.beginPath(); ctx.ellipse(-0.006 * u, -0.014 * u, 0.008 * u, 0.016 * u, 0, 0, _TAU); ctx.fill();
      ctx.restore();
    }

    // ---- 手臂（短袖 + 小臂 + 绿色握把 + 手） ----
    const armDefs = [
      { s: [-0.150, -0.975], e: [-0.290, -0.856], h: [-0.368, -0.728] },
      { s: [0.150, -0.975], e: [0.292, -0.846], h: [0.378, -0.702] },
    ];
    for (const a of armDefs) {
      const sx = a.s[0], sy = a.s[1], ex = a.e[0], ey = a.e[1] + liftY * 0.4, hx = a.h[0], hy = a.h[1] + liftY;
      const dxh = hx - ex, dyh = hy - ey, dl = Math.hypot(dxh, dyh) || 1;
      const ang = Math.atan2(dyh, dxh);
      // 小臂
      bone(ex * u, ey * u, hx * u, hy * u, 0.062 * u, '#f5d2aa', ink, lw * 0.8);
      // 短袖
      const mx = sx + (ex - sx) * 0.70, my = sy + (ey - sy) * 0.70;
      bone(sx * u, sy * u, mx * u, my * u, 0.090 * u, '#c473e4', '#3b1566', lw * 0.8);
      ctx.strokeStyle = 'rgba(80,26,128,.5)'; ctx.lineWidth = Math.max(1.8, lw * 0.5);
      ctx.beginPath();
      ctx.moveTo((mx - Math.sin(ang) * 0.040) * u, (my + Math.cos(ang) * 0.040) * u);
      ctx.lineTo((mx + Math.sin(ang) * 0.040) * u, (my - Math.cos(ang) * 0.040) * u);
      ctx.stroke();
      // 绿色握把
      const gx = hx + dxh / dl * 0.020, gy2 = hy + dyh / dl * 0.020;
      ctx.save(); ctx.translate(gx * u, gy2 * u); ctx.rotate(ang);
      ctx.fillStyle = ink; rrectP(-0.086 * u - lw * 0.55, -0.031 * u - lw * 0.55, 0.172 * u + lw * 1.1, 0.062 * u + lw * 1.1, 0.036 * u); ctx.fill();
      const hg2 = ctx.createLinearGradient(0, -0.03 * u, 0, 0.03 * u);
      hg2.addColorStop(0, '#7ee88a'); hg2.addColorStop(0.45, '#35bd50'); hg2.addColorStop(1, '#1b8a36');
      ctx.fillStyle = hg2; rrectP(-0.086 * u, -0.031 * u, 0.172 * u, 0.062 * u, 0.031 * u); ctx.fill();
      ctx.fillStyle = 'rgba(235,255,235,.6)'; rrectP(-0.062 * u, -0.022 * u, 0.07 * u, 0.011 * u, 0.006 * u); ctx.fill();
      ctx.restore();
      // 手
      ctx.beginPath(); ctx.arc(hx * u, hy * u, 0.047 * u, 0, _TAU);
      ctx.fillStyle = '#f5d2aa'; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
      ctx.strokeStyle = 'rgba(130,76,34,.6)'; ctx.lineWidth = Math.max(1.4, lw * 0.4); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(hx * u, hy * u, 0.028 * u, ang - 0.9, ang + 0.7); ctx.stroke();
      ctx.lineCap = 'butt';
    }
    ctx.restore();
  };

  // ---------------- PET 瓶教练 ----------------
  const petBottle = (x, gy, u, o) => {
    const lw = Math.max(2.0, H * 0.0072);
    const ink = '#221a14';
    const ouch = !!o.ouch, dbl = !!o.dbl;
    const sw = Math.sin((o.beatPh || 0) * Math.PI * 2);
    ctx.save();
    ctx.translate(x, gy);

    // 小短腿 + 鞋
    for (const sgn of [-1, 1]) {
      const lx = sgn * 0.040 * u;
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2.2, 0.022 * u); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(lx, -0.062 * u); ctx.lineTo(lx, -0.018 * u); ctx.stroke();
      ctx.lineCap = 'butt';
      const sg = ctx.createLinearGradient(0, -0.024 * u, 0, 0.008 * u);
      sg.addColorStop(0, '#4a4038'); sg.addColorStop(1, '#1e1812');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.ellipse(lx + sgn * 0.012 * u, -0.004 * u, 0.040 * u, 0.020 * u, 0, 0, _TAU); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.75; ctx.stroke();
      ctx.fillStyle = 'rgba(250,248,240,.9)';
      ctx.beginPath(); ctx.ellipse(lx + sgn * 0.034 * u, -0.006 * u, 0.012 * u, 0.008 * u, 0, 0, _TAU); ctx.fill();
    }

    // 手臂（黑线 + 白手套球）
    const arm = (sx, ang) => {
      const hx = sx + Math.cos(ang) * 0.105, hy = -0.222 + Math.sin(ang) * 0.105;
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2.2, 0.020 * u); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx * u, -0.222 * u); ctx.lineTo(hx * u, hy * u); ctx.stroke();
      ctx.beginPath(); ctx.arc(hx * u, hy * u, 0.034 * u, 0, _TAU);
      ctx.fillStyle = '#fafaf6'; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.stroke();
      ctx.lineCap = 'butt';
    };
    const al = ouch ? 3.32 : (dbl ? 2.98 + sw * 0.16 : 2.62 + sw * 0.40);
    const ar = ouch ? -0.18 : (dbl ? 0.16 - sw * 0.16 : 0.52 - sw * 0.40);
    arm(-0.082, al); arm(0.082, ar);

    // 瓶身下半（半透明）
    const lbg = ctx.createLinearGradient(0, -0.16 * u, 0, -0.045 * u);
    lbg.addColorStop(0, '#f1f5f5'); lbg.addColorStop(1, '#c5d1d4');
    ctx.fillStyle = lbg; rrectP(-0.086 * u, -0.164 * u, 0.172 * u, 0.122 * u, 0.030 * u); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.lineJoin = 'round'; ctx.stroke();
    // 瓶底纹路
    ctx.strokeStyle = 'rgba(108,130,138,.55)'; ctx.lineWidth = Math.max(1.6, lw * 0.55); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.055 * u, -0.060 * u); ctx.quadraticCurveTo(0, -0.050 * u, 0.055 * u, -0.060 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.048 * u, -0.080 * u); ctx.quadraticCurveTo(0, -0.072 * u, 0.048 * u, -0.080 * u); ctx.stroke();
    ctx.lineCap = 'butt';
    Art.text('PET', 0, -0.112 * u, Math.round(0.048 * u), '#7f918e');

    // 瓶肩（半透明）
    const sbg = ctx.createLinearGradient(0, -0.36 * u, 0, -0.29 * u);
    sbg.addColorStop(0, '#f4f7f6'); sbg.addColorStop(1, '#cfdbdd');
    ctx.fillStyle = sbg;
    ctx.beginPath();
    ctx.moveTo(-0.090 * u, -0.292 * u);
    ctx.quadraticCurveTo(-0.090 * u, -0.334 * u, -0.050 * u, -0.350 * u);
    ctx.lineTo(-0.036 * u, -0.356 * u); ctx.lineTo(-0.036 * u, -0.362 * u);
    ctx.lineTo(0.036 * u, -0.362 * u); ctx.lineTo(0.036 * u, -0.356 * u);
    ctx.lineTo(0.050 * u, -0.350 * u);
    ctx.quadraticCurveTo(0.090 * u, -0.334 * u, 0.090 * u, -0.292 * u);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = Math.max(1.8, lw * 0.6); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.062 * u, -0.316 * u); ctx.quadraticCurveTo(-0.054 * u, -0.336 * u, -0.032 * u, -0.348 * u); ctx.stroke();
    // 瓶颈
    ctx.lineCap = 'butt';
    ctx.fillStyle = '#e6eded'; rrectP(-0.038 * u, -0.392 * u, 0.076 * u, 0.040 * u, 0.006 * u); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.85; ctx.stroke();
    // 绿色瓶盖
    const cg = ctx.createLinearGradient(0, -0.444 * u, 0, -0.386 * u);
    cg.addColorStop(0, '#6fe478'); cg.addColorStop(0.5, '#35b64c'); cg.addColorStop(1, '#1f8f38');
    ctx.fillStyle = cg; rrectP(-0.054 * u, -0.444 * u, 0.108 * u, 0.060 * u, 0.014 * u); ctx.fill();
    ctx.strokeStyle = '#123c1c'; ctx.lineWidth = lw * 0.9; ctx.stroke();
    ctx.strokeStyle = 'rgba(16,86,32,.55)'; ctx.lineWidth = Math.max(1.4, lw * 0.45);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(i * 0.026 * u, -0.438 * u); ctx.lineTo(i * 0.026 * u, -0.392 * u); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(230,255,230,.55)'; rrectP(-0.042 * u, -0.436 * u, 0.036 * u, 0.010 * u, 0.005 * u); ctx.fill();

    // 黄色标签 + 脸
    const yg = ctx.createLinearGradient(0, -0.298 * u, 0, -0.156 * u);
    yg.addColorStop(0, '#ffec62'); yg.addColorStop(0.55, '#f8ce36'); yg.addColorStop(1, '#eeb426');
    ctx.fillStyle = yg; rrectP(-0.090 * u, -0.298 * u, 0.180 * u, 0.146 * u, 0.016 * u); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.lineJoin = 'round'; ctx.stroke();
    // 脸部
    const ey = -0.246 * u;
    if (ouch) {
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.lineCap = 'round';
      for (const sgn of [-1, 1]) {
        const exx = sgn * 0.030 * u;
        ctx.beginPath();
        ctx.moveTo(exx - 0.011 * u, ey - 0.011 * u); ctx.lineTo(exx + 0.011 * u, ey + 0.011 * u);
        ctx.moveTo(exx + 0.011 * u, ey - 0.011 * u); ctx.lineTo(exx - 0.011 * u, ey + 0.011 * u);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, -0.190 * u, 0.022 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.lineCap = 'butt';
    } else if (dbl) {
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.85; ctx.lineCap = 'round';
      for (const sgn of [-1, 1]) {
        ctx.beginPath(); ctx.arc(sgn * 0.030 * u, ey + 0.006 * u, 0.013 * u, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      }
      ctx.fillStyle = '#5a2216';
      ctx.beginPath(); ctx.ellipse(0, -0.196 * u, 0.022 * u, 0.017 * u, 0, 0, _TAU); ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7; ctx.stroke();
      ctx.lineCap = 'butt';
    } else {
      for (const sgn of [-1, 1]) {
        ctx.fillStyle = '#2a2016';
        ctx.beginPath(); ctx.arc(sgn * 0.030 * u, ey, 0.0125 * u, 0, _TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.beginPath(); ctx.arc(sgn * 0.030 * u - 0.004 * u, ey - 0.004 * u, 0.004 * u, 0, _TAU); ctx.fill();
      }
      ctx.strokeStyle = '#2a2016'; ctx.lineWidth = Math.max(2.0, lw * 0.8); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.022 * u, -0.208 * u); ctx.quadraticCurveTo(0, -0.186 * u, 0.022 * u, -0.208 * u); ctx.stroke();
      ctx.lineCap = 'butt';
    }
    // 标签上的小字行
    ctx.strokeStyle = 'rgba(96,84,24,.6)'; ctx.lineWidth = Math.max(1.4, lw * 0.42); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.040 * u, -0.170 * u); ctx.lineTo(0.040 * u, -0.170 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.028 * u, -0.161 * u); ctx.lineTo(0.028 * u, -0.161 * u); ctx.stroke();
    ctx.lineCap = 'butt';
    if (ouch) {
      ctx.fillStyle = '#8fd0f0';
      ctx.beginPath(); ctx.moveTo(0.066 * u, -0.312 * u);
      ctx.quadraticCurveTo(0.086 * u, -0.278 * u, 0.066 * u, -0.262 * u);
      ctx.quadraticCurveTo(0.046 * u, -0.278 * u, 0.066 * u, -0.312 * u); ctx.fill();
      ctx.strokeStyle = '#2f6a8a'; ctx.lineWidth = Math.max(1.3, lw * 0.35); ctx.stroke();
    }
    ctx.restore();
  };

  return {
    id: 'petrope', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '与PET跳绳', subtitle: ['PET 瓶教练摇绳，每拍跳一下', '双跳拍会快速连跳两次，别被带乱'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) {
      st.runtime = { jumpT: -9, ouch: 0, coachT: -9, bits: [], _lastBeat: -1 };
    },

    onCue(c, t, st) {
      playSfx(c.tag === 'double' ? 'double' : 'rope');
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.jumpT = t;
      playSfx('hop'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.62, y: GY() - H * 0.06 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.4);
      if (st.phase === 'playing') {
        // 教练每拍轻跳一下
        const bp = (t - st.playStart) / st.beatSec;
        const bi = Math.floor(bp);
        if (r._lastBeat !== bi) { r._lastBeat = bi; r.coachT = t; }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      const playing = st.phase === 'playing';
      const beatPh = playing ? (t - st.playStart) / st.beatSec : t * 0.5;
      const fy = H * 0.745;

      // 是否正在双跳
      let dbl = false;
      if (playing) {
        dbl = st.cues.some(c => !c.judged && c.tag === 'double' && Math.abs(c.t - t) < 0.3);
      }
      const ouch = r.ouch > 0;

      const px = W * 0.30, u = H * 0.50;
      const cp = (t - r.coachT) / 0.3;
      const cj = (cp >= 0 && cp <= 1) ? Math.sin(cp * Math.PI) * H * 0.03 : 0;
      const coachX = W * 0.392;
      const jp = (t - r.jumpT) / 0.34;
      const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.11 : 0;
      const jumpN = jh / (H * 0.11);
      const zoom = 1 + 0.020 * jumpN + (dbl ? 0.010 : 0) + 0.003 * Math.sin(t * 2.1);

      Art.camera(zoom, W * 0.33, H * 0.54, () => {
        drawWall(fy);
        drawFloor(fy, gy);
        // 影子
        Art.shadow(px, gy + H * 0.012, H * 0.185 * (1 - 0.28 * jumpN), 0.30 - 0.12 * jumpN);
        Art.shadow(coachX, gy + H * 0.006 + cj * 0.5, H * 0.062, 0.22 - 0.08 * (cj / (H * 0.03)));
        // 长绳
        drawRope(px, gy, dbl, beatPh * Math.PI * (dbl ? 2 : 1), playing);
        // PET 瓶教练
        petBottle(coachX, gy - cj, u, { beatPh, ouch, dbl });
        // 跳绳女孩
        ropeGirl(px, gy - jh, u, { lift: jumpN, ouch, dbl });
        // 长绳前半圈（从女孩身前划过）
        drawRope(px, gy, dbl, beatPh * Math.PI * (dbl ? 2 : 1), playing, true);
        // 起跳尘土
        for (const f of r.bits) {
          const p = (t - f.t) / 0.4;
          if (p < 0 || p > 1) continue;
          ctx.globalAlpha = 1 - p;
          Art.ring(px, gy, H * 0.045 + p * H * 0.085, 'rgba(255,255,255,.95)', 3.5);
          Art.ring(px, gy, H * 0.020 + p * H * 0.050, '#ffe9a8', 3);
          for (let k = 0; k < 5; k++) {
            const ang = -Math.PI * (0.12 + 0.76 * k / 4);
            const rad = H * (0.05 + 0.11 * p);
            ctx.fillStyle = 'rgba(255,255,255,.9)';
            ctx.beginPath(); ctx.arc(px + Math.cos(ang) * rad * 1.6, gy + Math.sin(ang) * rad * 0.55, H * 0.011 * (1 - p * 0.5), 0, _TAU); ctx.fill();
          }
          ctx.globalAlpha = 1;
        }
        // 脚下标签
        Art.text('你', px, gy + H * 0.082, Math.round(H * 0.045), '#3a2a1a', { stroke: 'rgba(255,246,224,.95)', lw: 5 });
        Art.text('教练', coachX, gy + H * 0.052, Math.round(H * 0.036), '#2f2418', { stroke: 'rgba(255,246,224,.95)', lw: 4.5 });
      });

      // 前景红车（景深前景，固定镜头）
      fgCar();

      // 双跳提示
      if (dbl) {
        const bob = Math.sin(t * 16) * H * 0.006;
        const bx = W * 0.745, by = H * 0.195 + bob;
        Art.sticker(bx - H * 0.125, by - H * 0.052, H * 0.25, H * 0.104, 14, '#e83a3a', { rim: 4.5, lw: 2.8, shadow: 'rgba(40,10,10,.35)' });
        Art.text('双跳！', bx, by + 1, Math.round(H * 0.070), '#fff7d6', { stroke: '#7a1010', lw: 6 });
      }
      if (ouch) {
        Art.text('被绳子绊到了！', W * 0.5, H * 0.265, Math.round(H * 0.05), '#ff4d4d', { stroke: '#fff8ec', lw: 6 });
      }
    },
  };
})();

(function () {
  const lv = getLevel('petrope');
  if (lv) lv.impl = makeRH(KitPetrope);
  globalThis.KitPetrope = KitPetrope;
})();
