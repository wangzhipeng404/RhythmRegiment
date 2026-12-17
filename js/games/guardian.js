// 11-4 守护者 Space Sentry
//  太空里用回旋镖打陨石：听「オイ・オイ」或「オイ・オイ・エイ」呼叫，
//  在最后一声后的拍点掷出回旋镖；两种陨石造型对应两种呼叫。
const KitGuardian = (function () {
  const BPM = 116, BS = 60 / BPM;
  const LEN = { a: 2, b: 3, c: 4 };
  const CALLS = {
    a: ['oy', 'oy'],
    b: ['oy', 'oy', 'ay'],
    c: ['oy', 'ay', 'oy', 'ay'],
  };
  const GROUPS = [
    { b: 0, tag: 'a' }, { b: 6, tag: 'b' }, { b: 12, tag: 'a' },
    { b: 18, tag: 'b' }, { b: 24, tag: 'a' }, { b: 29, tag: 'a' },
    { b: 34, tag: 'b' }, { b: 39, tag: 'a' },
  ];
  const P = [];
  GROUPS.forEach(g => {
    const len = LEN[g.tag];
    P.push({ beat: g.b + len, kind: 'tap', pre: len * BS, tag: g.tag });
  });

  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 7], [1, 5], [2, 9], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;
  const PX = () => W * 0.32;
  const TX = () => W * 0.64, TY = () => H * 0.42;

  // ---------------- 美术辅助 ----------------
  const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const rrectP = (x, y, w, h, r) => { ctx.beginPath(); roundRect(x, y, w, h, r); };
  const blobP = (pts) => {
    ctx.beginPath();
    const n = pts.length;
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const m0 = mid(pts[n - 1], pts[0]);
    ctx.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) {
      const p = pts[i], m = mid(p, pts[(i + 1) % n]);
      ctx.quadraticCurveTo(p[0], p[1], m[0], m[1]);
    }
    ctx.closePath();
  };
  const block = (x1, y1, x2, y2, w, col, edge) => {
    const ang = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1);
    ctx.save(); ctx.translate(x1, y1); ctx.rotate(ang);
    const r = Math.min(w * 0.26, len * 0.3);
    rrectP(-r * 0.4, -w / 2, len + r * 0.8, w, r);
    ctx.fillStyle = col; ctx.fill();
    if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = Math.max(2, w * 0.06); ctx.lineJoin = 'round'; ctx.stroke(); }
    ctx.restore();
  };
  const heartP = (x, y, s, fill, ink, lw) => {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.92);
    ctx.bezierCurveTo(x - s * 1.28, y + s * 0.12, x - s * 0.98, y - s * 0.86, x, y - s * 0.26);
    ctx.bezierCurveTo(x + s * 0.98, y - s * 0.86, x + s * 1.28, y + s * 0.12, x, y + s * 0.92);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  };

  // ---------------- 深空 + 大星球 ----------------
  const drawSpace = (t, cx, cy, R) => {
    let g = ctx.createLinearGradient(0, 0, W * 0.9, H);
    g.addColorStop(0, '#0c1513'); g.addColorStop(0.35, '#154244'); g.addColorStop(0.68, '#123647'); g.addColorStop(1, '#101d44');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    let rg = ctx.createRadialGradient(cx, cy, R * 0.6, cx, cy, R * 2.1);
    rg.addColorStop(0, 'rgba(60,190,180,.34)'); rg.addColorStop(0.45, 'rgba(30,110,130,.16)'); rg.addColorStop(1, 'rgba(10,30,60,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    // 星星
    for (let i = 0; i < 84; i++) {
      const x = rnd(i * 3.1 + 1) * W, y = rnd(i * 7.7 + 5) * H;
      const tw = 0.25 + 0.55 * Math.abs(Math.sin(t * (0.8 + rnd(i) * 1.6) + i));
      const col = i % 7 === 0 ? '255,150,200' : (i % 5 === 0 ? '255,236,170' : '225,244,255');
      const sr = i % 9 === 0 ? H * 0.0042 : H * 0.0022;
      ctx.fillStyle = `rgba(${col},${tw})`;
      ctx.beginPath(); ctx.arc(x, y, sr, 0, _TAU); ctx.fill();
      if (i % 13 === 0) {
        ctx.strokeStyle = `rgba(${col},${tw * 0.8})`; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(x - sr * 3, y); ctx.lineTo(x + sr * 3, y); ctx.moveTo(x, y - sr * 3); ctx.lineTo(x, y + sr * 3); ctx.stroke();
      }
    }
    // 大气光晕
    let ag = ctx.createRadialGradient(cx, cy, R * 0.86, cx, cy, R * 1.24);
    ag.addColorStop(0, 'rgba(80,220,200,.32)'); ag.addColorStop(0.5, 'rgba(50,170,170,.12)'); ag.addColorStop(1, 'rgba(30,120,140,0)');
    ctx.fillStyle = ag; ctx.beginPath(); ctx.arc(cx, cy, R * 1.24, 0, _TAU); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, _TAU); ctx.clip();
    // 海洋球面
    const sg = ctx.createRadialGradient(cx - R * 0.34, cy - R * 0.32, R * 0.06, cx, cy, R * 1.06);
    sg.addColorStop(0, '#a2f8e2'); sg.addColorStop(0.28, '#54e2c0'); sg.addColorStop(0.55, '#2cc6aa'); sg.addColorStop(0.82, '#1ba295'); sg.addColorStop(1, '#117a86');
    ctx.fillStyle = sg; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    // 海洋高光泛光
    ctx.fillStyle = 'rgba(220,255,244,.22)';
    ctx.beginPath(); ctx.ellipse(cx - R * 0.30, cy - R * 0.36, R * 0.42, R * 0.26, -0.5, 0, _TAU); ctx.fill();

    const P = (u, v) => [cx + u * R, cy + v * R];
    const land = (pts, c0, c1, c2) => {
      blobP(pts.map(p => P(p[0], p[1])));
      const lg = ctx.createLinearGradient(cx - R * 0.7, cy - R * 0.9, cx + R * 0.6, cy + R * 0.9);
      lg.addColorStop(0, c0); lg.addColorStop(0.55, c1); lg.addColorStop(1, c2);
      ctx.fillStyle = lg; ctx.fill();
    };
    const greens = (list, col) => {
      ctx.fillStyle = col;
      for (const [u, v, r] of list) { ctx.beginPath(); ctx.arc(cx + u * R, cy + v * R, r * R, 0, _TAU); ctx.fill(); }
    };
    // 顶部大陆
    land([[-0.96, -0.22], [-0.76, -0.58], [-0.38, -0.86], [0.10, -0.84], [0.44, -0.62], [0.42, -0.40], [0.12, -0.45], [-0.14, -0.35], [-0.46, -0.39], [-0.68, -0.22], [-0.88, -0.10]], '#e2b476', '#c2925c', '#9a7040');
    // 右侧大陆
    land([[0.72, -0.52], [0.95, -0.22], [0.92, 0.14], [0.77, 0.42], [0.60, 0.34], [0.64, 0.10], [0.59, -0.20], [0.64, -0.38]], '#d6a66a', '#b98a54', '#96703f');
    // 底部大陆
    land([[-0.52, 0.52], [-0.16, 0.42], [0.20, 0.48], [0.42, 0.66], [0.34, 0.86], [0.0, 0.93], [-0.32, 0.83], [-0.56, 0.66]], '#dcae70', '#bd8e57', '#97703f');
    // 大陆暗部 / 绿地
    ctx.fillStyle = 'rgba(110,70,34,.32)';
    ctx.beginPath(); ctx.ellipse(cx - 0.52 * R, cy - 0.62 * R, 0.16 * R, 0.09 * R, -0.6, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 0.80 * R, cy + 0.05 * R, 0.09 * R, 0.18 * R, 0.2, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - 0.12 * R, cy + 0.72 * R, 0.22 * R, 0.10 * R, 0.1, 0, _TAU); ctx.fill();
    greens([[-0.30, -0.76, 0.045], [0.12, -0.73, 0.05], [0.30, -0.54, 0.04], [-0.02, -0.66, 0.035]], '#63c83e');
    greens([[0.80, -0.06, 0.045], [0.79, 0.15, 0.04], [0.87, -0.26, 0.032], [0.71, 0.27, 0.04]], '#74d648');
    greens([[0.84, 0.02, 0.02], [0.76, 0.20, 0.02]], '#9bea68');
    greens([[-0.30, 0.55, 0.05], [-0.12, 0.50, 0.045], [0.10, 0.56, 0.05], [0.24, 0.68, 0.04], [-0.38, 0.66, 0.04]], '#6fd046');
    greens([[-0.20, 0.58, 0.022], [0.02, 0.62, 0.022]], '#9bea68');
    // 云团
    const cloud = (puffs) => {
      ctx.fillStyle = 'rgba(18,66,84,.32)';
      for (const [u, v, r] of puffs) { ctx.beginPath(); ctx.arc(cx + (u + 0.02) * R, cy + (v + 0.036) * R, r * R, 0, _TAU); ctx.fill(); }
      for (const [u, v, r] of puffs) {
        const cg = ctx.createRadialGradient(cx + (u - 0.28 * r) * R, cy + (v - 0.32 * r) * R, r * R * 0.1, cx + u * R, cy + v * R, r * R);
        cg.addColorStop(0, '#ffffff'); cg.addColorStop(0.7, '#f8fbfb'); cg.addColorStop(1, '#d6e4e8');
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(cx + u * R, cy + v * R, r * R, 0, _TAU); ctx.fill();
      }
    };
    cloud([[-0.16, -0.50, 0.085], [0.00, -0.56, 0.115], [0.15, -0.50, 0.10], [0.28, -0.42, 0.085], [0.06, -0.41, 0.10], [0.38, -0.33, 0.075], [0.21, -0.31, 0.085], [0.50, -0.25, 0.055], [-0.04, -0.33, 0.065], [0.60, -0.16, 0.045], [0.34, -0.22, 0.06]]);
    cloud([[-0.56, -0.64, 0.075], [-0.44, -0.70, 0.09], [-0.66, -0.52, 0.07]]);
    cloud([[-0.80, -0.22, 0.085], [-0.88, -0.04, 0.08], [-0.82, 0.14, 0.09], [-0.72, 0.30, 0.075], [-0.90, 0.28, 0.055], [-0.62, 0.42, 0.06]]);
    cloud([[0.84, -0.42, 0.085], [0.92, -0.24, 0.09], [0.90, -0.04, 0.095], [0.82, 0.14, 0.075], [0.94, -0.60, 0.05], [0.74, 0.28, 0.06]]);
    cloud([[-0.18, 0.60, 0.05], [-0.06, 0.68, 0.045], [0.55, 0.52, 0.05]]);
    // 晨昏线暗部（右下，斜向压暗）
    const dg = ctx.createLinearGradient(cx - R * 0.7, cy - R * 0.7, cx + R * 0.72, cy + R * 0.72);
    dg.addColorStop(0, 'rgba(8,22,64,0)'); dg.addColorStop(0.5, 'rgba(8,22,64,0)'); dg.addColorStop(1, 'rgba(6,16,52,.46)');
    ctx.fillStyle = dg; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    // 球体边缘暗角
    const eg = ctx.createRadialGradient(cx, cy, R * 0.74, cx, cy, R);
    eg.addColorStop(0, 'rgba(6,26,60,0)'); eg.addColorStop(1, 'rgba(6,26,60,.36)');
    ctx.fillStyle = eg; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    // 左上亮边
    ctx.strokeStyle = 'rgba(200,255,244,.5)'; ctx.lineWidth = R * 0.035;
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.975, Math.PI * 0.86, Math.PI * 1.62); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(140,240,225,.3)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, _TAU); ctx.stroke();
  };

  // ---------------- 家园穹顶（左下） ----------------
  const drawDome = (ddx, ddy, dr, t) => {
    ctx.save();
    ctx.beginPath(); ctx.arc(ddx, ddy, dr, 0, _TAU); ctx.clip();
    let sky = ctx.createLinearGradient(0, ddy - dr, 0, ddy);
    sky.addColorStop(0, '#aee3f0'); sky.addColorStop(0.55, '#dcf3f4'); sky.addColorStop(1, '#eef8ee');
    ctx.fillStyle = sky; ctx.fillRect(ddx - dr, ddy - dr, dr * 2, dr * 2);
    ctx.fillStyle = 'rgba(255,255,255,.72)';
    ctx.beginPath(); ctx.ellipse(ddx + dr * 0.22, ddy - dr * 0.64, dr * 0.22, dr * 0.07, 0, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(ddx - dr * 0.34, ddy - dr * 0.50, dr * 0.18, dr * 0.06, 0, 0, _TAU); ctx.fill();
    // 沙地
    const gndY = ddy - dr * 0.50;
    let gg2 = ctx.createLinearGradient(0, gndY, 0, ddy);
    gg2.addColorStop(0, '#ecd39c'); gg2.addColorStop(1, '#d2ae6e');
    ctx.fillStyle = gg2;
    ctx.beginPath(); ctx.moveTo(ddx - dr, gndY + dr * 0.04);
    ctx.quadraticCurveTo(ddx, gndY - dr * 0.03, ddx + dr, gndY + dr * 0.04);
    ctx.lineTo(ddx + dr, ddy); ctx.lineTo(ddx - dr, ddy); ctx.closePath(); ctx.fill();
    // 棕榈树
    ctx.strokeStyle = '#8a6a42'; ctx.lineWidth = dr * 0.05; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(ddx - dr * 0.66, gndY + dr * 0.03); ctx.quadraticCurveTo(ddx - dr * 0.74, gndY - dr * 0.28, ddx - dr * 0.58, gndY - dr * 0.46); ctx.stroke();
    ctx.fillStyle = '#4fa85a';
    for (let i = 0; i < 5; i++) {
      const a = -2.7 + i * 0.5;
      ctx.save(); ctx.translate(ddx - dr * 0.58, gndY - dr * 0.46); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(dr * 0.17, 0, dr * 0.18, dr * 0.055, 0, 0, _TAU); ctx.fill();
      ctx.restore();
    }
    // 方块楼群（右）
    const blds = [[0.44, 0.26, 0.15], [0.58, 0.38, 0.17], [0.75, 0.22, 0.13]];
    for (const [bx2, bh2, bw2] of blds) {
      const x2 = ddx + dr * bx2, w2 = dr * bw2, h2 = dr * bh2, yb2 = gndY + dr * 0.06;
      const bgr = ctx.createLinearGradient(0, yb2 - h2, 0, yb2);
      bgr.addColorStop(0, '#d6e2e4'); bgr.addColorStop(1, '#a9bcc2');
      ctx.fillStyle = bgr; ctx.fillRect(x2, yb2 - h2, w2, h2);
      ctx.strokeStyle = 'rgba(88,110,120,.6)'; ctx.lineWidth = Math.max(1.6, dr * 0.008); ctx.strokeRect(x2, yb2 - h2, w2, h2);
      ctx.fillStyle = 'rgba(96,140,156,.75)';
      for (let r2 = 0; r2 < 3; r2++) for (let c2 = 0; c2 < 2; c2++) {
        ctx.fillRect(x2 + w2 * (0.16 + c2 * 0.42), yb2 - h2 + h2 * (0.12 + r2 * 0.24), w2 * 0.26, h2 * 0.12);
      }
    }
    ctx.restore();
    // 紫色球界光环保
    ctx.strokeStyle = 'rgba(170,100,240,.35)'; ctx.lineWidth = H * 0.032;
    ctx.beginPath(); ctx.arc(ddx, ddy, dr, Math.PI * 1.05, Math.PI * 1.96); ctx.stroke();
    ctx.strokeStyle = '#8f45cf'; ctx.lineWidth = H * 0.015;
    ctx.beginPath(); ctx.arc(ddx, ddy, dr, Math.PI * 1.03, Math.PI * 1.98); ctx.stroke();
    ctx.strokeStyle = 'rgba(226,178,255,.6)'; ctx.lineWidth = H * 0.004;
    ctx.beginPath(); ctx.arc(ddx, ddy, dr - H * 0.014, Math.PI * 1.05, Math.PI * 1.96); ctx.stroke();
  };

  // ---------------- 岩石基座 ----------------
  const drawRock = () => {
    const rg2 = ctx.createLinearGradient(0, H * 0.78, 0, H);
    rg2.addColorStop(0, '#3f5560'); rg2.addColorStop(0.4, '#2c404e'); rg2.addColorStop(1, '#182632');
    ctx.fillStyle = rg2;
    ctx.beginPath();
    ctx.moveTo(W * 0.015, H + 2);
    ctx.quadraticCurveTo(W * 0.035, H * 0.90, W * 0.075, H * 0.845);
    ctx.quadraticCurveTo(W * 0.11, H * 0.812, W * 0.15, H * 0.806);
    ctx.lineTo(W * 0.26, H * 0.800);
    ctx.quadraticCurveTo(W * 0.31, H * 0.808, W * 0.335, H * 0.86);
    ctx.quadraticCurveTo(W * 0.35, H * 0.92, W * 0.36, H + 2);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(140,190,200,.55)'; ctx.lineWidth = H * 0.008; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(W * 0.08, H * 0.842); ctx.quadraticCurveTo(W * 0.12, H * 0.812, W * 0.155, H * 0.806); ctx.lineTo(W * 0.255, H * 0.801); ctx.stroke();
    ctx.strokeStyle = 'rgba(12,22,32,.55)'; ctx.lineWidth = H * 0.005;
    ctx.beginPath(); ctx.moveTo(W * 0.07, H * 0.9); ctx.lineTo(W * 0.10, H * 0.86); ctx.lineTo(W * 0.14, H * 0.875); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.28, H * 0.86); ctx.lineTo(W * 0.31, H * 0.90); ctx.lineTo(W * 0.295, H * 0.95); ctx.stroke();
    ctx.strokeStyle = '#4fb05e'; ctx.lineWidth = H * 0.007; ctx.lineCap = 'round';
    for (const [gx2, gy2] of [[0.095, 0.838], [0.318, 0.826], [0.05, 0.874]]) {
      for (let k = -1; k <= 1; k++) {
        ctx.beginPath(); ctx.moveTo(W * gx2, H * gy2); ctx.quadraticCurveTo(W * gx2 + k * H * 0.01, H * (gy2 - 0.02), W * gx2 + k * H * 0.016, H * (gy2 - 0.028)); ctx.stroke();
      }
    }
    ctx.lineCap = 'butt';
  };

  // ---------------- 守护者石像 ----------------
  const drawStatue = (bx, by, su, o) => {
    const ink = '#3a342d';
    const ouch = !!o.ouch;
    const ta = o.throwAct || 0;
    const lw = Math.max(2.2, su * 0.02);
    ctx.save();
    ctx.translate(bx, by);

    // 右臂（画面右，屈肘握拳）
    block(0.19 * su, -0.585 * su, 0.33 * su, -0.50 * su, 0.10 * su, '#9a9289', ink);
    block(0.33 * su, -0.50 * su, 0.285 * su, -0.645 * su, 0.092 * su, '#a8a097', ink);
    rrectP(0.245 * su, -0.705 * su, 0.115 * su, 0.105 * su, 0.03 * su);
    const fg = ctx.createLinearGradient(0.24 * su, -0.70 * su, 0.36 * su, -0.60 * su);
    fg.addColorStop(0, '#c2bbb2'); fg.addColorStop(1, '#8b837b');
    ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.85; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = 'rgba(60,52,44,.6)'; ctx.lineWidth = lw * 0.5;
    for (let i = 1; i <= 2; i++) { ctx.beginPath(); ctx.moveTo((0.245 + i * 0.036) * su, -0.698 * su); ctx.lineTo((0.245 + i * 0.036) * su, -0.63 * su); ctx.stroke(); }

    // 左臂（画面左，高举，投掷时绕肩挥下）
    ctx.save();
    ctx.translate(-0.20 * su, -0.60 * su);
    ctx.rotate(ta * 1.55);
    block(0, 0, -0.13 * su, -0.10 * su, 0.118 * su, '#a29a91', ink);
    block(-0.13 * su, -0.10 * su, -0.155 * su, -0.32 * su, 0.102 * su, '#b1a9a0', ink);
    rrectP(-0.232 * su, -0.44 * su, 0.148 * su, 0.128 * su, 0.032 * su);
    const hg = ctx.createLinearGradient(-0.23 * su, -0.44 * su, -0.09 * su, -0.31 * su);
    hg.addColorStop(0, '#c8c1b8'); hg.addColorStop(1, '#8f877f');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.85; ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const fx0 = -0.228 * su + i * 0.037 * su;
      rrectP(fx0, -0.528 * su, 0.030 * su, 0.088 * su, 0.013 * su);
      ctx.fillStyle = '#bab2a9'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7; ctx.stroke();
    }
    ctx.save(); ctx.translate(-0.228 * su, -0.372 * su); ctx.rotate(-0.65);
    rrectP(-0.065 * su, -0.017 * su, 0.075 * su, 0.034 * su, 0.014 * su);
    ctx.fillStyle = '#c2bbb2'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7; ctx.stroke();
    ctx.restore();
    ctx.restore();

    // 躯干（梯形石座）
    const bg = ctx.createLinearGradient(-0.3 * su, -0.7 * su, 0.32 * su, 0);
    bg.addColorStop(0, '#b9b2a9'); bg.addColorStop(0.45, '#9a9289'); bg.addColorStop(1, '#746c64');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(-0.205 * su, -0.67 * su);
    ctx.lineTo(0.205 * su, -0.67 * su);
    ctx.quadraticCurveTo(0.245 * su, -0.42 * su, 0.295 * su, -0.085 * su);
    ctx.lineTo(0.36 * su, -0.085 * su); ctx.lineTo(0.36 * su, 0); ctx.lineTo(-0.36 * su, 0); ctx.lineTo(-0.36 * su, -0.085 * su); ctx.lineTo(-0.295 * su, -0.085 * su);
    ctx.quadraticCurveTo(-0.245 * su, -0.42 * su, -0.205 * su, -0.67 * su);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
    // 底座接缝
    ctx.strokeStyle = 'rgba(54,47,40,.65)'; ctx.lineWidth = lw * 0.6;
    ctx.beginPath(); ctx.moveTo(-0.30 * su, -0.14 * su); ctx.quadraticCurveTo(0, -0.125 * su, 0.30 * su, -0.14 * su); ctx.stroke();
    ctx.strokeStyle = 'rgba(235,230,224,.35)';
    ctx.beginPath(); ctx.moveTo(-0.295 * su, -0.115 * su); ctx.quadraticCurveTo(0, -0.10 * su, 0.295 * su, -0.115 * su); ctx.stroke();
    // 左侧受光边
    ctx.strokeStyle = 'rgba(242,238,232,.5)'; ctx.lineWidth = lw * 0.7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.205 * su, -0.64 * su); ctx.quadraticCurveTo(-0.24 * su, -0.42 * su, -0.285 * su, -0.16 * su); ctx.stroke();
    ctx.lineCap = 'butt';
    // 胸口圆环徽章
    ctx.beginPath(); ctx.arc(0, -0.46 * su, 0.150 * su, 0, _TAU);
    const rg = ctx.createRadialGradient(-0.05 * su, -0.52 * su, 0.02 * su, 0, -0.46 * su, 0.15 * su);
    rg.addColorStop(0, '#a59d94'); rg.addColorStop(1, '#7c746c');
    ctx.fillStyle = rg; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -0.46 * su, 0.108 * su, 0, _TAU);
    ctx.strokeStyle = '#cdc7bf'; ctx.lineWidth = 0.045 * su; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -0.46 * su, 0.130 * su, 0.25 * Math.PI, 0.85 * Math.PI);
    ctx.strokeStyle = 'rgba(50,44,38,.55)'; ctx.lineWidth = 0.014 * su; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -0.46 * su, 0.108 * su, 1.15 * Math.PI, 1.75 * Math.PI);
    ctx.strokeStyle = 'rgba(255,252,246,.6)'; ctx.lineWidth = 0.010 * su; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -0.46 * su, 0.045 * su, 0, _TAU);
    ctx.fillStyle = '#90887f'; ctx.fill(); ctx.strokeStyle = 'rgba(54,47,40,.7)'; ctx.lineWidth = lw * 0.5; ctx.stroke();

    // 头（圆顶石盔）
    const hg2 = ctx.createLinearGradient(-0.14 * su, -1.0 * su, 0.14 * su, -0.68 * su);
    hg2.addColorStop(0, '#c6bfb6'); hg2.addColorStop(0.5, '#a09990'); hg2.addColorStop(1, '#7c746c');
    ctx.fillStyle = hg2;
    ctx.beginPath();
    ctx.moveTo(-0.14 * su, -0.675 * su);
    ctx.lineTo(-0.14 * su, -0.86 * su);
    ctx.bezierCurveTo(-0.14 * su, -0.965 * su, -0.07 * su, -1.005 * su, 0, -1.005 * su);
    ctx.bezierCurveTo(0.07 * su, -1.005 * su, 0.14 * su, -0.965 * su, 0.14 * su, -0.86 * su);
    ctx.lineTo(0.14 * su, -0.675 * su);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.strokeStyle = 'rgba(244,240,234,.55)'; ctx.lineWidth = lw * 0.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-0.01 * su, -0.845 * su, 0.115 * su, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
    ctx.lineCap = 'butt';
    // 护目镜
    rrectP(-0.098 * su, -0.940 * su, 0.196 * su, 0.066 * su, 0.024 * su);
    ctx.fillStyle = '#1b1917'; ctx.fill();
    for (const sgn of [-1, 1]) {
      const ex = sgn * 0.046 * su + 0.006 * su, ey = -0.907 * su;
      if (ouch) {
        ctx.strokeStyle = '#f4f2ea'; ctx.lineWidth = lw * 0.9; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ex - 0.02 * su, ey - 0.014 * su); ctx.lineTo(ex + 0.02 * su, ey + 0.014 * su);
        ctx.moveTo(ex + 0.02 * su, ey - 0.014 * su); ctx.lineTo(ex - 0.02 * su, ey + 0.014 * su);
        ctx.stroke(); ctx.lineCap = 'butt';
      } else {
        ctx.fillStyle = '#f6f5ee';
        ctx.beginPath(); ctx.ellipse(ex, ey, 0.023 * su, 0.019 * su, 0, 0, _TAU); ctx.fill();
        ctx.fillStyle = '#2a2724';
        ctx.beginPath(); ctx.arc(ex + 0.007 * su, ey - 0.001 * su, 0.008 * su, 0, _TAU); ctx.fill();
      }
    }
    ctx.restore();
  };

  // ---------------- 陨石（三种造型） ----------------
  const meteorArt = (x, y, r, tag, rot, t) => {
    ctx.save();
    ctx.translate(x, y);
    // 拖尾火焰（来向：右上）
    const tr = tag === 'b' ? ['rgba(130,160,255,.55)', 'rgba(90,110,240,.32)'] : (tag === 'c' ? ['rgba(255,224,120,.55)', 'rgba(255,180,60,.30)'] : ['rgba(255,170,90,.6)', 'rgba(255,110,50,.36)']);
    for (let i = 0; i < 3; i++) {
      const fl = r * (1.8 - i * 0.5) * (0.85 + 0.15 * Math.sin(t * 24 + i * 2 + x * 0.01));
      ctx.fillStyle = tr[i % 2];
      const off = r * 0.42 - i * r * 0.34;
      ctx.beginPath();
      ctx.moveTo(r * 0.45, off - r * 0.26);
      ctx.quadraticCurveTo(r * 0.6 + fl * 0.6, off - r * 0.34, r * 0.55 + fl, off - r * 0.12);
      ctx.quadraticCurveTo(r * 0.8, off + r * 0.04, r * 0.45, off + r * 0.2);
      ctx.closePath(); ctx.fill();
    }
    ctx.rotate(rot);
    if (tag === 'b') {
      // 蓝紫冰晶八角陨石
      const pts = [];
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * _TAU;
        const rr = i % 2 ? r * 0.70 : r * 1.10;
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
      }
      ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.closePath();
      const bg = ctx.createLinearGradient(-r, -r, r, r);
      bg.addColorStop(0, '#c3ccff'); bg.addColorStop(0.45, '#7b6ff0'); bg.addColorStop(1, '#3f34b4');
      ctx.fillStyle = bg; ctx.fill();
      ctx.strokeStyle = '#22196a'; ctx.lineWidth = Math.max(2.4, r * 0.09); ctx.lineJoin = 'round'; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.4)';
      ctx.beginPath(); ctx.moveTo(-r * 0.22, -r * 0.52); ctx.lineTo(r * 0.36, -r * 0.26); ctx.lineTo(0, r * 0.1); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, r * 0.1); ctx.lineTo(r * 0.36, -r * 0.26); ctx.lineTo(r * 0.2, r * 0.5); ctx.closePath(); ctx.fill();
    } else if (tag === 'c') {
      // 金色三角晶石
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.08); ctx.lineTo(r * 0.98, r * 0.76); ctx.lineTo(-r * 0.98, r * 0.76);
      ctx.closePath();
      const tg = ctx.createLinearGradient(-r, -r, r, r);
      tg.addColorStop(0, '#fff0a0'); tg.addColorStop(0.5, '#ffb93a'); tg.addColorStop(1, '#d67a14');
      ctx.fillStyle = tg; ctx.fill();
      ctx.strokeStyle = '#6a3606'; ctx.lineWidth = Math.max(2.4, r * 0.09); ctx.lineJoin = 'round'; ctx.stroke();
      ctx.fillStyle = '#fff4bc';
      ctx.beginPath(); ctx.moveTo(0, -r * 0.62); ctx.lineTo(r * 0.42, r * 0.36); ctx.lineTo(-r * 0.42, r * 0.36); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(150,80,10,.6)'; ctx.lineWidth = Math.max(1.6, r * 0.05);
      ctx.beginPath(); ctx.moveTo(0, -r * 1.02); ctx.lineTo(0, -r * 0.62); ctx.lineTo(r * 0.98, r * 0.76); ctx.stroke();
    } else {
      // 棕红岩石陨石
      const pts = [];
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * _TAU + 0.3;
        const rr = i % 2 ? r * 0.84 : r * 1.06;
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
      }
      ctx.beginPath();
      pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.closePath();
      const rg = ctx.createRadialGradient(-r * 0.32, -r * 0.36, r * 0.1, 0, 0, r * 1.1);
      rg.addColorStop(0, '#f0a070'); rg.addColorStop(0.5, '#c05c40'); rg.addColorStop(1, '#7a3024');
      ctx.fillStyle = rg; ctx.fill();
      ctx.strokeStyle = '#3a120c'; ctx.lineWidth = Math.max(2.4, r * 0.09); ctx.lineJoin = 'round'; ctx.stroke();
      ctx.fillStyle = '#8f4630';
      ctx.beginPath(); ctx.ellipse(-r * 0.26, -r * 0.26, r * 0.24, r * 0.20, 0.3, 0, _TAU); ctx.fill();
      ctx.fillStyle = '#6e2c20';
      ctx.beginPath(); ctx.ellipse(-r * 0.24, -r * 0.24, r * 0.15, r * 0.12, 0.3, 0, _TAU); ctx.fill();
      ctx.fillStyle = '#8f4630';
      ctx.beginPath(); ctx.arc(r * 0.32, r * 0.18, r * 0.16, 0, _TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,214,170,.5)';
      ctx.beginPath(); ctx.ellipse(r * 0.05, -r * 0.55, r * 0.28, r * 0.12, -0.3, 0, _TAU); ctx.fill();
    }
    ctx.restore();
    // 警示光圈
    const rc = tag === 'b' ? 'rgba(165,190,255,.5)' : (tag === 'c' ? 'rgba(255,232,148,.55)' : 'rgba(255,190,130,.5)');
    ctx.strokeStyle = rc; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, r * (1.22 + 0.06 * Math.sin(t * 9 + x * 0.02)), 0, _TAU); ctx.stroke();
  };

  // ---------------- 回旋镖 ----------------
  const boomerangArt = (x, y, r, rot, t) => {
    ctx.save(); ctx.translate(x, y);
    ctx.strokeStyle = 'rgba(255,224,102,.4)'; ctx.lineWidth = r * 0.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.62, rot - 1.6, rot - 0.2); ctx.stroke();
    ctx.rotate(rot);
    const arm = (a) => {
      ctx.save(); ctx.rotate(a);
      const g = ctx.createLinearGradient(0, 0, r, 0);
      g.addColorStop(0, '#fff3a8'); g.addColorStop(0.5, '#ffd23f'); g.addColorStop(1, '#e88a1e');
      rrectP(-r * 0.06, -r * 0.15, r * 1.04, r * 0.30, r * 0.14); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = '#7a3c08'; ctx.lineWidth = Math.max(2, r * 0.075); ctx.lineJoin = 'round'; ctx.stroke();
      ctx.restore();
    };
    arm(-0.58); arm(0.58);
    ctx.fillStyle = '#fff7c0';
    ctx.beginPath(); ctx.arc(0, 0, r * 0.20, 0, _TAU); ctx.fill();
    ctx.strokeStyle = '#7a3c08'; ctx.lineWidth = Math.max(2, r * 0.065); ctx.stroke();
    ctx.restore();
  };

  return {
    id: 'guardian', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '守护者', subtitle: ['听呼叫：オイ・オイ → 第 2 拍掷回旋镖', 'オイ・オイ・エイ → 第 3 拍掷；看陨石造型分辨'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const defs = (st.O && st.O.groupDefs) || GROUPS;
      const active = defs.filter(g => {
        const cb = g.b + LEN[g.tag];
        return !rng || (g.b >= rng[0] - 1e-6 && cb < rng[1] - 1e-6);
      });
      const marks = [], calls = [];
      active.forEach(g => {
        const len = LEN[g.tag];
        CALLS[g.tag].forEach((s, i) => {
          marks.push({ t: st.playStart + (g.b + i - shift) * st.beatSec, s, fired: false });
        });
        calls.push({
          tag: g.tag,
          startT: st.playStart + (g.b - shift) * st.beatSec,
          endT: st.playStart + (g.b + len - shift) * st.beatSec,
        });
      });
      st.runtime = { marks, calls, booms: [], callText: '', callT: -9, throwT: -9, ouch: 0, targetTag: '' };
    },

    onCue(c, t, st) {
      const r = st.runtime;
      r.callT = t;
      r.callText = c.tag === 'a' ? 'オイ・オイ' : (c.tag === 'b' ? 'オイ・オイ・エイ' : 'オイ・エイ・オイ・エイ');
      r.targetTag = c.tag;
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.throwT = t;
      playSfx('boomerang');
      playSfx('boom');
      if (g === 'perfect') playSfx('ding');
      r.booms.push({ t, x: TX(), y: TY(), tag: c.tag });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.booms = r.booms.filter(f => t - f.t < 0.65);
      if (st.phase === 'playing') {
        for (const m of r.marks) {
          if (!m.fired && t >= m.t) { m.fired = true; playSfx(m.s); }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const tx = TX(), ty = TY();
      const r = st.runtime;
      const playing = st.phase === 'playing';
      const ouch = r.ouch > 0;
      const thp = (t - r.throwT) / 0.32;
      const throwAct = thp >= 0 && thp <= 1 ? Math.sin(thp * Math.PI) : 0;

      const pcx = W * 0.52, pcy = H * 0.50, pR = H * 0.44;
      const sbx = W * 0.185, sby = H * 0.805, su = H * 0.40;
      const hx = sbx - 0.3575 * su, hy = sby - 0.975 * su;
      // 投掷时手掌随臂旋转后的位置（瞄准线起点）
      const aimAng = throwAct * 1.55;
      const adx = -0.1575 * su, ady = -0.375 * su;
      const alc = Math.cos(aimAng), als = Math.sin(aimAng);
      const lx0 = sbx - 0.20 * su + adx * alc - ady * als;
      const ly0 = sby - throwAct * H * 0.006 - 0.60 * su + adx * als + ady * alc;
      const zoom = 1 + 0.016 * throwAct + 0.004 * Math.sin(t * 1.3);

      Art.camera(zoom, W * 0.48, H * 0.46, () => {
        drawSpace(t, pcx, pcy, pR);

        // ---- 目标小岛（落点） ----
        {
          const pr = H * 0.046;
          const rg3 = ctx.createRadialGradient(tx, ty, pr * 0.6, tx, ty, pr * 2.6);
          rg3.addColorStop(0, 'rgba(200,140,255,.35)'); rg3.addColorStop(1, 'rgba(200,140,255,0)');
          ctx.fillStyle = rg3; ctx.beginPath(); ctx.arc(tx, ty, pr * 2.6, 0, _TAU); ctx.fill();
          const ig = ctx.createRadialGradient(tx - pr * 0.3, ty - pr * 0.3, pr * 0.1, tx, ty, pr);
          ig.addColorStop(0, '#f6e6bc'); ig.addColorStop(1, '#d9bd82');
          ctx.fillStyle = ig; ctx.beginPath(); ctx.arc(tx, ty, pr, 0, _TAU); ctx.fill();
          ctx.fillStyle = '#57b84a';
          for (let i = 0; i < 6; i++) { const a = -2.6 + i * 0.45; ctx.beginPath(); ctx.arc(tx + Math.cos(a) * pr * 0.62, ty + Math.sin(a) * pr * 0.55, pr * 0.20, 0, _TAU); ctx.fill(); }
          ctx.fillStyle = '#8a7452'; ctx.beginPath(); ctx.ellipse(tx, ty + pr * 0.05, pr * 0.30, pr * 0.22, -0.2, 0, _TAU); ctx.fill();
          ctx.fillStyle = '#5f4e36'; ctx.beginPath(); ctx.ellipse(tx - pr * 0.04, ty + pr * 0.05, pr * 0.16, pr * 0.11, -0.2, 0, _TAU); ctx.fill();
          const pu = (t * 0.9) % 1;
          ctx.strokeStyle = `rgba(214,158,255,${0.85 * (1 - pu)})`; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(tx, ty, pr * (1.15 + pu * 1.1), 0, _TAU); ctx.stroke();
        }

        // ---- 紫色瞄准线：石像举起的手 → 目标落点 ----
        {
          const lineW = H * (0.008 + 0.006 * throwAct);
          ctx.lineCap = 'round';
          ctx.strokeStyle = `rgba(150,80,240,${0.30 + 0.3 * throwAct})`; ctx.lineWidth = lineW * 3.2;
          ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.strokeStyle = '#8a3fe0'; ctx.lineWidth = lineW;
          ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.strokeStyle = 'rgba(230,190,255,.9)'; ctx.lineWidth = lineW * 0.35;
          ctx.beginPath(); ctx.moveTo(lx0, ly0); ctx.lineTo(tx, ty); ctx.stroke();
          for (let i = 0; i < 3; i++) {
            const pp = ((t * 0.55 + i / 3) % 1);
            const lx = lx0 + (tx - lx0) * pp, ly = ly0 + (ty - ly0) * pp;
            ctx.fillStyle = 'rgba(245,225,255,.95)';
            ctx.beginPath(); ctx.arc(lx, ly, H * 0.010, 0, _TAU); ctx.fill();
            ctx.strokeStyle = 'rgba(190,120,255,.8)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(lx, ly, H * 0.018, 0, _TAU); ctx.stroke();
          }
          ctx.lineCap = 'butt';
        }

        // ---- 家园穹顶 + 岩石 + 守护者石像 ----
        drawDome(W * 0.185, H * 1.03, H * 0.40, t);
        drawRock();
        drawStatue(sbx, sby - throwAct * H * 0.006, su, { throwAct, ouch });
        // 四颗心（原版 UI 装饰：1 粉 3 灰）
        {
          const hy2 = H * 0.648, hs = H * 0.035;
          for (let i = 0; i < 4; i++) {
            const hxx = W * 0.062 + i * W * 0.058;
            heartP(hxx, hy2, hs, i === 0 ? '#ff6fb4' : '#59616a', i === 0 ? '#5a1240' : '#10161c', Math.max(2.4, H * 0.006));
            ctx.fillStyle = 'rgba(255,255,255,.25)';
            ctx.beginPath(); ctx.ellipse(hxx - hs * 0.38, hy2 - hs * 0.30, hs * 0.26, hs * 0.16, -0.5, 0, _TAU); ctx.fill();
          }
        }
        // 脚下标签
        Art.text('你', sbx + 0.36 * su, sby - 0.24 * su, Math.round(H * 0.042), '#ffffff', { stroke: 'rgba(8,16,30,.9)', lw: 5 });

        // ---- 飞来的陨石（造型区分呼叫类型） ----
        if (playing) {
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            const k = (c.t - t) / c.pre;
            if (k > 1.05 || k < 0) continue;
            const p = Math.max(0, Math.min(1, 1 - k));
            const sx = W * 1.08, sy = H * 0.10;
            const x = sx + (tx - sx) * p;
            const y = sy + (ty - sy) * p - Math.sin(p * Math.PI) * H * 0.06;
            const rad = H * 0.075 * (0.65 + 0.35 * p);
            meteorArt(x, y, rad, c.tag, t * 1.2 + c.beat, t);
          }
        }

        // ---- 回旋镖：掷出 → 旋转 → 返回 ----
        if (r.throwT > 0) {
          const p = (t - r.throwT) / 0.48;
          if (p >= 0 && p <= 1) {
            const out = p < 0.5 ? p / 0.5 : (1 - p) / 0.5;
            const bx = hx + (tx - hx) * out;
            const by = hy + (ty - hy) * out - Math.sin(out * Math.PI) * H * 0.05;
            boomerangArt(bx, by, H * 0.052, t * 18, t);
          }
        }

        // ---- 爆炸与碎片 ----
        for (const f of r.booms) {
          const p = (t - f.t) / 0.65;
          if (p < 0 || p > 1) continue;
          const col = f.tag === 'b' ? '#9fd0ff' : (f.tag === 'c' ? '#ffe066' : '#ffb37a');
          if (p < 0.55) {
            const q = p / 0.55;
            ctx.globalAlpha = 1 - q;
            const fr = H * (0.10 + q * 0.34);
            const fg2 = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, fr);
            fg2.addColorStop(0, '#ffffff'); fg2.addColorStop(0.35, '#fff2b0'); fg2.addColorStop(1, 'rgba(255,200,120,0)');
            ctx.fillStyle = fg2;
            ctx.beginPath(); ctx.arc(f.x, f.y, fr, 0, _TAU); ctx.fill();
            ctx.strokeStyle = col; ctx.lineWidth = 6 * (1 - q * 0.5);
            ctx.beginPath(); ctx.arc(f.x, f.y, H * (0.09 + q * 0.40), 0, _TAU); ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2.5;
            ctx.beginPath(); ctx.arc(f.x, f.y, H * (0.06 + q * 0.28), 0, _TAU); ctx.stroke();
            ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round';
            for (let i = 0; i < 8; i++) {
              const a = i / 8 * _TAU + 0.3;
              const r0 = H * (0.10 + q * 0.30), r1 = r0 + H * 0.07 * (1 - q);
              ctx.beginPath(); ctx.moveTo(f.x + Math.cos(a) * r0, f.y + Math.sin(a) * r0); ctx.lineTo(f.x + Math.cos(a) * r1, f.y + Math.sin(a) * r1); ctx.stroke();
            }
            ctx.lineCap = 'butt';
            ctx.globalAlpha = 1;
          }
          for (let i = 0; i < 8; i++) {
            const a = i / 8 * _TAU + 0.4;
            const d = p * H * 0.28;
            ctx.globalAlpha = Math.max(0, 1 - p);
            const px3 = f.x + Math.cos(a) * d, py3 = f.y + Math.sin(a) * d + p * p * H * 0.08;
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.arc(px3, py3, H * 0.017 * (1 - p * 0.4), 0, _TAU); ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,.7)';
            ctx.beginPath(); ctx.arc(px3 - H * 0.004, py3 - H * 0.004, H * 0.006 * (1 - p * 0.4), 0, _TAU); ctx.fill();
            ctx.globalAlpha = 1;
          }
        }
      });

      // ---- 呼叫气泡（屏幕 UI：已喊出的音节亮起） ----
      const curCall = r.calls.find(c => t >= c.startT - 0.05 && t <= c.endT + 0.25);
      if (curCall) {
        const sylls = curCall.tag === 'a' ? ['オイ', 'オイ'] : (curCall.tag === 'b' ? ['オイ', 'オイ', 'エイ'] : ['オイ', 'エイ', 'オイ', 'エイ']);
        const speech = curCall.tag === 'a' ? 2 : (curCall.tag === 'b' ? 3 : 4);
        const spoken = r.marks.filter(m => m.fired && m.t >= curCall.startT - 0.05 && m.t <= curCall.endT + 0.05 && m.t <= t + 0.001).length;
        const lastAy = r.marks.filter(m => m.fired && m.s === 'ay' && m.t >= curCall.startT - 0.05 && m.t <= curCall.endT + 0.05 && m.t <= t + 0.001).pop();
        const ayPulse = lastAy ? Math.max(0, 1 - (t - lastAy.t) / 0.25) : 0;
        const chipH = H * 0.088, chipGap = H * 0.018;
        const widths = sylls.map(s => H * (s === 'エイ' ? 0.158 : 0.132));
        const totalW = widths.reduce((a, b) => a + b, 0) + chipGap * (sylls.length - 1);
        const bx0 = W * 0.5 - totalW / 2, by0 = H * 0.038;
        Art.sticker(bx0 - H * 0.036, by0 - H * 0.022, totalW + H * 0.072, chipH + H * 0.044, 16, 'rgba(14,22,46,.82)', { rim: 3.5, lw: 2.4, shadow: 'rgba(0,0,0,.35)' });
        let cx2 = bx0;
        sylls.forEach((s, i) => {
          const w2 = widths[i];
          const isAy = s === 'エイ';
          const lit = i < spoken;
          const pulse = lit && isAy ? 1 + 0.14 * ayPulse : 1;
          ctx.save();
          ctx.translate(cx2 + w2 / 2, by0 + H * 0.012 + chipH / 2);
          ctx.scale(pulse, pulse);
          rrectP(-w2 / 2, -chipH / 2, w2, chipH, H * 0.03);
          ctx.fillStyle = lit ? (isAy ? '#ff5a4a' : '#ffd23f') : 'rgba(255,255,255,.13)';
          ctx.fill();
          ctx.strokeStyle = lit ? (isAy ? '#7a1408' : '#7a4a08') : 'rgba(255,255,255,.35)';
          ctx.lineWidth = Math.max(2, H * 0.006); ctx.stroke();
          ctx.restore();
          Art.text(s, cx2 + w2 / 2, by0 + H * 0.012 + chipH / 2 + 1, Math.round(H * 0.052), lit ? (isAy ? '#fff2ec' : '#3a2208') : 'rgba(255,255,255,.5)', {});
          cx2 += w2 + chipGap;
        });
        const cap = curCall.tag === 'a' ? '第 2 拍掷！' : (curCall.tag === 'b' ? '第 3 拍掷！' : '第 4 拍掷！');
        Art.text(cap, W * 0.5, by0 + chipH + H * 0.062, Math.round(H * 0.036), '#ffe9a8', { stroke: 'rgba(10,14,34,.9)', lw: 5 });
      }

      if (ouch) {
        Art.text('没打中！', W * 0.5, H * 0.255, Math.round(H * 0.048), '#ff5555', { stroke: '#fff8ec', lw: 6 });
      }
    },
  };
})();

(function () {
  const lv = getLevel('guardian');
  if (lv) lv.impl = makeRH(KitGuardian);
  globalThis.KitGuardian = KitGuardian;
})();
