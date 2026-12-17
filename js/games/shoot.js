//  6-1 射门练习 Soccer Dreams
//  原版《サッカー》构图：薄荷晴天下的公园球场——远处蓝灰城市天际线、深浅绿树线、
//  草丘与三只举爱心旗的绿白小鸟观众；粉发蓝衣少女在左门前抽射。
//  黑白球=凌空直接抽射；粉黑球=先停胸再抽射；黄黑球（2 代）=头球→倒钩→抽射。
//  周围飞过的鸽子/纸屑纯装饰，不进谱面。
const KitShoot = (function () {
  const BPM = 120, BS = 60 / BPM;
  const STARTS = [0, 4, 8, 12, 16, 20, 24, 28, 32, 36];
  const TYPES = ['volley', 'chest', 'volley', 'volley', 'chest', 'volley', 'volley', 'chest', 'chest', 'volley'];
  const P = [];
  STARTS.forEach((s, i) => {
    const ty = TYPES[i];
    if (ty === 'volley') {
      P.push({ beat: s, kind: 'tap', pre: 1.5 * BS, tag: 'volley' });
    } else {
      P.push({ beat: s, kind: 'tap', pre: 2 * BS, tag: 'chest' });
      P.push({ beat: s + 1, kind: 'tap', pre: 1 * BS, tag: 'kick' });
    }
  });

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 5], [1, 7], [2, 9], [3, 7]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;
  const PX = () => W * 0.36;
  const NETX = W * 0.07;

  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

  function bone(x1, y1, x2, y2, w, col, ink, lw) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink; ctx.lineWidth = w + lw * 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.lineCap = 'butt';
  }

  function ball(x, y, r, col, rot, alpha) {
    const c2 = col === 'chest' ? '#e85a8a' : (col === 'yellow' || col === 'bicycle' ? '#ffcf33' : '#22262e');
    ctx.save();
    if (alpha != null) ctx.globalAlpha = alpha;
    ctx.translate(x, y);
    const bg = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.05, 0, 0, r);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(1, '#d5dce7');
    ctx.beginPath(); ctx.arc(0, 0, r, 0, _TAU); ctx.fillStyle = bg; ctx.fill();
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, _TAU); ctx.clip();
    ctx.rotate(rot || 0);
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566 + (col === 'chest' ? 0.6 : 0);
      ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.64, Math.sin(a) * r * 0.64, r * 0.33, 0, _TAU);
      ctx.fillStyle = c2; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.24, 0, _TAU); ctx.fillStyle = c2; ctx.fill();
    ctx.restore();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, _TAU);
    ctx.strokeStyle = '#1b212b'; ctx.lineWidth = Math.max(1.8, r * 0.09); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-r * 0.34, -r * 0.42, r * 0.25, r * 0.13, -0.6, 0, _TAU);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
    ctx.restore();
  }

  // —— 粉发蓝衣少女（侧面朝左）——
  function girl(x, feetY, s, o) {
    o = o || {};
    const ink = '#221f2b', lw = Math.max(1.6, s * 0.013);
    const skin = '#d9a678', skinD = '#c48f62', sockC = '#4f8fe0';
    const hairC = '#e04f9a', hairD = '#c23d84', tee = '#f7f8fc', shorts = '#4f8fe0';
    const pose = o.pose || 'stand', a = o.act || 0;
    let thF, shF, thB, shB, aF1, aF2, aB1, aB2, lean;
    if (pose === 'kick') {
      thF = 0.20 + 2.00 * a; shF = 0.20 + 2.12 * a; thB = -0.18 - 0.10 * a; shB = -0.04;
      aF1 = 0.18 - 1.10 * a; aF2 = 0.50 - 1.25 * a; aB1 = -0.12 + 1.25 * a; aB2 = 0.05 + 1.35 * a;
      lean = 0.12 * a;
    } else if (pose === 'cheer') {
      thF = 0.24; shF = 0.10; thB = -0.24; shB = -0.36;
      aF1 = 0.18 + 2.27 * a; aF2 = 0.50 + 2.25 * a; aB1 = -0.12 + 2.42 * a; aB2 = 0.05 + 2.65 * a;
      lean = 0.10 * a;
    } else if (pose === 'jump') {
      thF = 0.20 + 0.28 * a; shF = 0.06 + 0.08 * a; thB = -0.18 - 0.26 * a; shB = -0.02 - 0.48 * a;
      aF1 = 0.18 + 2.37 * a; aF2 = 0.50 + 2.35 * a; aB1 = -0.12 + 2.62 * a; aB2 = 0.05 + 2.75 * a;
      lean = 0.04 * a;
    } else {
      thF = 0.20; shF = 0.06; thB = -0.18; shB = -0.02;
      aF1 = 0.18; aF2 = 0.50; aB1 = -0.12; aB2 = 0.05;
      lean = 0;
    }
    ctx.save();
    ctx.translate(x, feetY - (o.lift || 0));
    Art.shadow(0, s * 0.012, s * 0.14, 0.24);

    const leg = (hx, hy, thA, shA, dark) => {
      const kx = hx - Math.sin(thA) * s * 0.215, ky = hy + Math.cos(thA) * s * 0.215;
      const ax = kx - Math.sin(shA) * s * 0.205, ay = ky + Math.cos(shA) * s * 0.205;
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(thA);
      ctx.lineCap = 'round';
      ctx.strokeStyle = ink; ctx.lineWidth = s * 0.088 + lw * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s * 0.215); ctx.stroke();
      ctx.strokeStyle = dark ? skinD : skin; ctx.lineWidth = s * 0.088;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s * 0.215); ctx.stroke();
      ctx.restore();
      ctx.save(); ctx.translate(kx, ky); ctx.rotate(shA);
      ctx.lineCap = 'round';
      ctx.strokeStyle = ink; ctx.lineWidth = s * 0.076 + lw * 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s * 0.205); ctx.stroke();
      ctx.strokeStyle = dark ? '#3f78c4' : sockC; ctx.lineWidth = s * 0.076;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, s * 0.205); ctx.stroke();
      ctx.lineCap = 'butt';
      // 膝盖
      ctx.beginPath(); ctx.arc(0, 0, s * 0.034, 0, _TAU);
      ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
      // 球鞋（鞋尖朝左）
      ctx.beginPath(); ctx.ellipse(-s * 0.034, s * 0.214, s * 0.078, s * 0.041, 0, 0, _TAU);
      ctx.fillStyle = dark ? '#dfe3ee' : '#f6f8fd'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.strokeStyle = dark ? '#3f78c4' : '#4f8fe0'; ctx.lineWidth = lw * 1.2;
      ctx.beginPath(); ctx.moveTo(-s * 0.055, s * 0.196); ctx.lineTo(-s * 0.02, s * 0.234);
      ctx.moveTo(-s * 0.085, s * 0.212); ctx.lineTo(-s * 0.05, s * 0.248); ctx.stroke();
      ctx.restore();
    };

    // 后腿 → 前腿（在髋部旋转组之外先画腿）
    leg(s * 0.035, -s * 0.44, thB, shB, true);
    leg(-s * 0.035, -s * 0.44, thF, shF, false);

    // 上半身（绕髋部倾斜）
    ctx.save();
    ctx.translate(0, -s * 0.44); ctx.rotate(lean);

    const arm = (sx, sy, a1, a2, dark) => {
      const ex = sx - Math.sin(a1) * s * 0.115, ey = sy + Math.cos(a1) * s * 0.115;
      const hx2 = ex - Math.sin(a2) * s * 0.105, hy2 = ey + Math.cos(a2) * s * 0.105;
      bone(sx, sy, ex, ey, s * 0.052, dark ? skinD : skin, ink, lw);
      bone(ex, ey, hx2, hy2, s * 0.048, dark ? skinD : skin, ink, lw);
      // 紫色护腕
      const wx = ex + (hx2 - ex) * 0.52, wy = ey + (hy2 - ey) * 0.52;
      ctx.lineCap = 'round'; ctx.strokeStyle = '#7d63b8'; ctx.lineWidth = s * 0.060;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + (hx2 - ex) * 0.16, wy + (hy2 - ey) * 0.16); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.arc(hx2, hy2, s * 0.040, 0, _TAU);
      ctx.fillStyle = dark ? skinD : skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    };

    // 后臂
    arm(s * 0.025, -s * 0.245, aB1, aB2, true);

    // 短裤
    roundRect(-s * 0.100, -s * 0.075, s * 0.200, s * 0.140, s * 0.035);
    ctx.fillStyle = shorts; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = 'rgba(20,30,60,.35)'; ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.moveTo(s * 0.005, -s * 0.06); ctx.lineTo(s * 0.005, s * 0.04); ctx.stroke();

    // 白 T 恤
    ctx.beginPath();
    ctx.moveTo(-s * 0.098, -s * 0.070);
    ctx.quadraticCurveTo(-s * 0.108, -s * 0.19, -s * 0.050, -s * 0.280);
    ctx.lineTo(s * 0.050, -s * 0.280);
    ctx.quadraticCurveTo(s * 0.108, -s * 0.19, s * 0.098, -s * 0.070);
    ctx.closePath();
    ctx.fillStyle = tee; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 下摆线
    ctx.strokeStyle = 'rgba(40,46,70,.25)'; ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.moveTo(-s * 0.092, -s * 0.095); ctx.lineTo(s * 0.092, -s * 0.095); ctx.stroke();
    // 蓝色短袖肩
    ctx.save(); ctx.translate(-s * 0.018, -s * 0.262); ctx.rotate(-0.3);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.078, s * 0.056, 0, 0, _TAU);
    ctx.fillStyle = '#4f8fe0'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.restore();

    // 脖子 + 头
    ctx.fillStyle = skinD; ctx.fillRect(-s * 0.028, -s * 0.305, s * 0.058, s * 0.045);
    const HX = -s * 0.008, HY = -s * 0.392, hr = s * 0.108;
    // 后发（波波头大轮廓 + 后摆锯齿）
    ctx.beginPath();
    ctx.arc(HX + 0.18 * hr, HY - 0.08 * hr, 1.34 * hr, Math.PI * 0.62, Math.PI * 2.06);
    ctx.lineTo(HX + 1.38 * hr, HY + 0.80 * hr);
    ctx.lineTo(HX + 1.02 * hr, HY + 0.62 * hr);
    ctx.lineTo(HX + 1.12 * hr, HY + 1.08 * hr);
    ctx.lineTo(HX + 0.72 * hr, HY + 0.74 * hr);
    ctx.lineTo(HX + 0.62 * hr, HY + 1.00 * hr);
    ctx.lineTo(HX + 0.30 * hr, HY + 0.58 * hr);
    ctx.closePath();
    ctx.fillStyle = hairD; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 头（脸）
    ctx.beginPath(); ctx.arc(HX, HY, hr, 0, _TAU);
    ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 前刘海
    ctx.beginPath();
    ctx.moveTo(HX - 1.00 * hr, HY - 0.12 * hr);
    ctx.quadraticCurveTo(HX - 1.08 * hr, HY - 1.10 * hr, HX - 0.10 * hr, HY - 1.24 * hr);
    ctx.quadraticCurveTo(HX + 0.92 * hr, HY - 1.26 * hr, HX + 1.16 * hr, HY - 0.34 * hr);
    ctx.lineTo(HX + 0.60 * hr, HY - 0.44 * hr);
    ctx.lineTo(HX + 0.22 * hr, HY - 0.10 * hr);
    ctx.lineTo(HX - 0.12 * hr, HY - 0.52 * hr);
    ctx.lineTo(HX - 0.44 * hr, HY - 0.02 * hr);
    ctx.lineTo(HX - 0.74 * hr, HY - 0.44 * hr);
    ctx.lineTo(HX - 1.00 * hr, HY - 0.12 * hr);
    ctx.closePath();
    ctx.fillStyle = hairC; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 发丝高光
    ctx.strokeStyle = 'rgba(255,150,205,.75)'; ctx.lineWidth = lw * 1.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(HX + 0.08 * hr, HY - 0.06 * hr, 1.02 * hr, Math.PI * 1.14, Math.PI * 1.42); ctx.stroke();
    ctx.lineCap = 'butt';
    // 蓝发夹
    ctx.save(); ctx.translate(HX - 0.34 * hr, HY - 0.82 * hr); ctx.rotate(-0.4);
    roundRect(-0.30 * hr, -0.11 * hr, 0.60 * hr, 0.22 * hr, 0.10 * hr);
    ctx.fillStyle = '#5b86d6'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    ctx.restore();
    // 脸（朝左）
    ctx.fillStyle = 'rgba(255,130,150,.35)';
    ctx.beginPath(); ctx.ellipse(HX - 0.52 * hr, HY + 0.34 * hr, 0.22 * hr, 0.12 * hr, 0, 0, _TAU); ctx.fill();
    if (o.ouch) {
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.2; ctx.lineCap = 'round';
      const ex = HX - 0.50 * hr, ey = HY + 0.08 * hr, er = 0.12 * hr;
      ctx.beginPath(); ctx.moveTo(ex - er, ey - er); ctx.lineTo(ex + er, ey + er);
      ctx.moveTo(ex + er, ey - er); ctx.lineTo(ex - er, ey + er); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.ellipse(HX - 0.46 * hr, HY + 0.50 * hr, 0.14 * hr, 0.18 * hr, 0, 0, _TAU);
      ctx.fillStyle = '#5a2a36'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.stroke();
    } else {
      ctx.fillStyle = '#231f2b';
      ctx.beginPath(); ctx.ellipse(HX - 0.50 * hr, HY + 0.08 * hr, 0.095 * hr, 0.150 * hr, 0, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(HX - 0.54 * hr, HY + 0.02 * hr, 0.035 * hr, 0, _TAU); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(HX - 0.68 * hr, HY - 0.20 * hr); ctx.lineTo(HX - 0.34 * hr, HY - 0.12 * hr); ctx.stroke();
      ctx.beginPath(); ctx.arc(HX - 0.48 * hr, HY + 0.42 * hr, 0.17 * hr, 0.14 * Math.PI, 0.78 * Math.PI); ctx.stroke();
      ctx.lineCap = 'butt';
    }

    // 前臂（在躯干前）
    arm(-s * 0.015, -s * 0.245, aF1, aF2, false);

    ctx.restore();
    ctx.restore();
  }

  // —— 公园背景：薄荷天空 + 城市天际线 + 树线 ——
  function park(t) {
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.72);
    g.addColorStop(0, '#c2f1e8'); g.addColorStop(0.5, '#a5e8d8'); g.addColorStop(1, '#e6f7e2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H * 0.75);
    // 云
    for (const [cx, cy, cw, ch] of [[0.24, 0.17, 0.15, 0.050], [0.52, 0.10, 0.18, 0.055], [0.78, 0.20, 0.13, 0.042], [0.08, 0.26, 0.11, 0.036]]) {
      ctx.fillStyle = 'rgba(255,255,255,.78)';
      const x = W * (cx + Math.sin(t * 0.12 + cx * 20) * 0.012), y = H * cy;
      ctx.beginPath();
      ctx.ellipse(x, y, W * cw * 0.5, H * ch, 0, 0, _TAU);
      ctx.ellipse(x - W * cw * 0.26, y + H * ch * 0.25, W * cw * 0.32, H * ch * 0.8, 0, 0, _TAU);
      ctx.ellipse(x + W * cw * 0.28, y + H * ch * 0.22, W * cw * 0.30, H * ch * 0.72, 0, 0, _TAU);
      ctx.fill();
    }
    // 城市天际线（蓝灰高楼 + 窗格）
    const base = H * 0.64;
    const BLD = [
      [0.00, 0.040, 0.30, '#7c92b4'], [0.042, 0.052, 0.36, '#8ea6c6'], [0.098, 0.032, 0.22, '#7e96ba'],
      [0.585, 0.050, 0.35, '#8aa2c4'], [0.638, 0.042, 0.43, '#7d95b8'], [0.682, 0.036, 0.29, '#93aacb'],
      [0.720, 0.052, 0.50, '#7f98bc'], [0.775, 0.040, 0.39, '#8fa7c8'], [0.818, 0.034, 0.45, '#7a92b4'],
      [0.855, 0.048, 0.33, '#8ea6c6'], [0.906, 0.040, 0.41, '#8199bb'], [0.948, 0.045, 0.28, '#93aacb'],
    ];
    BLD.forEach(([bx, bw, bh, bc], bi) => {
      const x = W * bx, y = base - H * bh, w = W * bw, h = H * bh + 6;
      ctx.fillStyle = bc; ctx.fillRect(x, y, w, h);
      // 顶缘亮线
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(x, y, w, 2.5);
      // 窗格
      ctx.fillStyle = 'rgba(52,84,140,.36)';
      const stepX = W * 0.011, stepY = H * 0.030;
      const cols = Math.max(1, Math.floor((w - 4) / stepX));
      for (let r = 0; r < 14; r++) {
        for (let c = 0; c < cols; c++) {
          if (rnd(bi * 31 + r * 7 + c * 13) < 0.22) continue;
          ctx.fillRect(x + 2 + c * stepX + stepX * 0.2, y + H * 0.028 + r * stepY, stepX * 0.55, stepY * 0.5);
        }
      }
    });
    // 后排深绿树线
    for (let i = 0; i < 18; i++) {
      const cx = (i + 0.5) / 18 * W + (rnd(i + 3) - 0.5) * W * 0.04;
      const cy = H * 0.615 - rnd(i + 40) * H * 0.025;
      const rr = H * (0.075 + rnd(i + 7) * 0.042);
      ctx.beginPath(); ctx.arc(cx, cy, rr, 0, _TAU);
      ctx.fillStyle = ['#2d8a4b', '#379552', '#27793f', '#409e58'][i % 4]; ctx.fill();
    }
    // 亮黄绿树（带树干）
    const LT = [[0.055, 0.555, 0.082], [0.165, 0.540, 0.095], [0.305, 0.560, 0.085], [0.45, 0.545, 0.100],
      [0.60, 0.560, 0.080], [0.72, 0.548, 0.092], [0.86, 0.556, 0.088], [0.965, 0.548, 0.085]];
    LT.forEach(([fx, fy, fr], i) => {
      const cx = W * fx, cy = H * fy, rr = H * fr;
      ctx.strokeStyle = '#8a5a2e'; ctx.lineWidth = Math.max(4, H * 0.014); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(cx, cy + rr * 0.5); ctx.lineTo(cx + rr * 0.06, H * 0.655); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + rr * 0.04, cy + rr * 0.8); ctx.lineTo(cx + rr * 0.42, cy + rr * 0.15); ctx.stroke();
      ctx.lineCap = 'butt';
      const col = ['#9ed250', '#b4e060', '#8cc744', '#a6d856'][i % 4];
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, _TAU);
      ctx.arc(cx - rr * 0.62, cy + rr * 0.26, rr * 0.62, 0, _TAU);
      ctx.arc(cx + rr * 0.60, cy + rr * 0.22, rr * 0.66, 0, _TAU);
      ctx.arc(cx + rr * 0.16, cy - rr * 0.56, rr * 0.62, 0, _TAU);
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = '#2f6f36'; ctx.lineWidth = 2.2; ctx.stroke();
      // 底部暗面
      ctx.beginPath(); ctx.arc(cx + rr * 0.1, cy + rr * 0.35, rr * 0.62, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.strokeStyle = 'rgba(30,80,40,.35)'; ctx.lineWidth = 3; ctx.stroke();
    });
  }

  // —— 草丘草地 ——
  function meadow(t) {
    // 中景深绿坡
    ctx.beginPath();
    ctx.moveTo(0, H * 0.64);
    ctx.quadraticCurveTo(W * 0.5, H * 0.615, W, H * 0.635);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    const mg = ctx.createLinearGradient(0, H * 0.62, 0, H * 0.80);
    mg.addColorStop(0, '#7dc65a'); mg.addColorStop(1, '#5aa844');
    ctx.fillStyle = mg; ctx.fill();
    // 前景亮草丘
    ctx.beginPath();
    ctx.moveTo(0, H * 0.725);
    ctx.quadraticCurveTo(W * 0.42, H * 0.665, W * 0.86, H * 0.690);
    ctx.quadraticCurveTo(W * 0.95, H * 0.695, W, H * 0.688);
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    const fg = ctx.createLinearGradient(0, H * 0.67, 0, H);
    fg.addColorStop(0, '#aadf6c'); fg.addColorStop(0.45, '#8bcb5a'); fg.addColorStop(1, '#65b04b');
    ctx.fillStyle = fg; ctx.fill();
    // 丘顶亮边
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, H * 0.725); ctx.quadraticCurveTo(W * 0.42, H * 0.665, W * 0.86, H * 0.690); ctx.quadraticCurveTo(W * 0.95, H * 0.695, W, H * 0.688); ctx.stroke();
    // 草叶簇
    ctx.strokeStyle = 'rgba(46,110,50,.55)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 22; i++) {
      const gx = rnd(i + 200) * W;
      const gyy = H * 0.735 + rnd(i + 300) * H * 0.235;
      const k = 5 + rnd(i + 400) * 3;
      ctx.beginPath();
      ctx.moveTo(gx - k, gyy); ctx.lineTo(gx - k * 1.5, gyy - k * 1.5);
      ctx.moveTo(gx, gyy); ctx.lineTo(gx, gyy - k * 2.1);
      ctx.moveTo(gx + k, gyy); ctx.lineTo(gx + k * 1.5, gyy - k * 1.5);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    // 小白花
    for (let i = 0; i < 7; i++) {
      const fx = rnd(i + 500) * W, fy = H * 0.76 + rnd(i + 600) * H * 0.12;
      ctx.fillStyle = 'rgba(255,252,235,.9)';
      ctx.beginPath(); ctx.arc(fx, fy, 3, 0, _TAU); ctx.fill();
      ctx.fillStyle = '#ffd24a';
      ctx.beginPath(); ctx.arc(fx, fy, 1.4, 0, _TAU); ctx.fill();
    }
  }

  // —— 左侧球门（透视球网 + 白框）——
  function goal(gy) {
    const netW = W * 0.11, netH = H * 0.30, netY = gy - netH;
    // 球门地面影
    Art.shadow(NETX + netW * 0.5, gy + 4, netW * 0.62, 0.22);
    // 网内淡底
    ctx.fillStyle = 'rgba(255,255,255,.16)';
    ctx.fillRect(NETX, netY, netW, netH);
    // 菱形网格
    ctx.save();
    ctx.beginPath(); ctx.rect(NETX, netY, netW, netH); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,.78)'; ctx.lineWidth = 1.4;
    const sp = H * 0.032;
    for (let d = -netH; d < netW + netH; d += sp) {
      ctx.beginPath(); ctx.moveTo(NETX + d, netY); ctx.lineTo(NETX + d - netH, netY + netH); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(NETX + d - netY * 0, netY); ctx.lineTo(NETX + d + netH, netY + netH); ctx.stroke();
    }
    ctx.restore();
    // 白框（先墨线再白芯）
    ctx.lineJoin = 'round';
    for (const [col, lw] of [['#26303e', 9], ['#f4f8fc', 5]]) {
      ctx.strokeStyle = col; ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(NETX, gy); ctx.lineTo(NETX, netY);
      ctx.lineTo(NETX + netW, netY); ctx.lineTo(NETX + netW, gy);
      ctx.stroke();
    }
    ctx.lineJoin = 'miter';
    // 前柱底脚
    ctx.fillStyle = '#26303e';
    ctx.fillRect(NETX + netW - 6, gy - 4, 12, 8);
    ctx.fillRect(NETX - 6, gy - 4, 12, 8);
  }

  // —— 举旗绿白小鸟观众 ——
  function chick(x, y, s, o) {
    o = o || {};
    const ink = '#1e331c', lw = Math.max(1.8, s * 0.055);
    const hop = o.hop || 0;
    ctx.save();
    ctx.translate(x, y - hop);
    Art.shadow(0, hop + s * 0.02, s * 0.36, 0.22);
    // 脚
    ctx.strokeStyle = '#e2913a'; ctx.lineWidth = Math.max(2, s * 0.06); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 0.03); ctx.lineTo(-s * 0.16, s * 0.04);
    ctx.moveTo(s * 0.12, -s * 0.03); ctx.lineTo(s * 0.16, s * 0.04); ctx.stroke();
    ctx.lineCap = 'butt';
    // 身体（绿蛋）
    ctx.beginPath(); ctx.ellipse(0, -s * 0.42, s * 0.42, s * 0.40, 0, 0, _TAU);
    const bg = ctx.createLinearGradient(0, -s * 0.82, 0, 0);
    bg.addColorStop(0, '#b4ea5c'); bg.addColorStop(1, '#84ca3c');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 白肚皮
    ctx.beginPath(); ctx.ellipse(-s * 0.08, -s * 0.28, s * 0.29, s * 0.22, -0.1, 0, _TAU);
    ctx.fillStyle = '#f6fbf2'; ctx.fill();
    // 翅膀（举旗时抬起）
    ctx.save();
    ctx.translate(s * 0.26, -s * 0.42); ctx.rotate(o.flag ? 0.9 : 0.45 + Math.sin((o.t || 0) * 6 + (o.ph || 0)) * 0.12);
    ctx.beginPath(); ctx.ellipse(s * 0.02, -s * 0.06, s * 0.15, s * 0.22, 0, 0, _TAU);
    ctx.fillStyle = '#9ada48'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.restore();
    // 眼睛
    ctx.fillStyle = '#1e2a14';
    ctx.beginPath(); ctx.arc(-s * 0.12, -s * 0.56, s * 0.045, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.06, -s * 0.58, s * 0.045, 0, _TAU); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-s * 0.135, -s * 0.575, s * 0.016, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.arc(s * 0.045, -s * 0.595, s * 0.016, 0, _TAU); ctx.fill();
    // 黄嘴
    ctx.beginPath();
    ctx.moveTo(-s * 0.13, -s * 0.44); ctx.lineTo(0, -s * 0.50); ctx.lineTo(-s * 0.02, -s * 0.36); ctx.closePath();
    ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7; ctx.stroke();
    // 爱心旗
    if (o.flag) {
      const wave = Math.sin((o.t || 0) * 5 + (o.ph || 0)) * 0.06;
      ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = Math.max(3, s * 0.075); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(s * 0.46, -s * 0.46); ctx.lineTo(s * 0.46, -s * 1.50); ctx.stroke();
      ctx.strokeStyle = '#9a744a'; ctx.lineWidth = Math.max(1.5, s * 0.03);
      ctx.beginPath(); ctx.moveTo(s * 0.46, -s * 0.50); ctx.lineTo(s * 0.46, -s * 1.48); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.save();
      ctx.translate(s * 0.46, -s * 1.48); ctx.rotate(wave);
      const fw = s * 0.92, fh = s * 0.60;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(fw, 0);
      ctx.quadraticCurveTo(fw * 0.94, fh * 0.5, fw, fh);
      ctx.lineTo(0, fh); ctx.closePath();
      ctx.fillStyle = '#fdfdff'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.85; ctx.stroke();
      // 粉心（跟随旗面微摆）
      const hx = fw * 0.5, hy = fh * 0.5, hS = fh * 0.24;
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(wave * 0.8);
      ctx.beginPath();
      ctx.moveTo(0, hS * 1.05);
      ctx.bezierCurveTo(-hS * 1.45, hS * 0.1, -hS * 0.85, -hS * 1.15, 0, -hS * 0.35);
      ctx.bezierCurveTo(hS * 0.85, -hS * 1.15, hS * 1.45, hS * 0.1, 0, hS * 1.05);
      ctx.closePath();
      ctx.fillStyle = '#e055a8'; ctx.fill(); ctx.strokeStyle = '#8a2a66'; ctx.lineWidth = lw * 0.6; ctx.stroke();
      ctx.restore();
      ctx.restore();
    }
    ctx.restore();
  }

  // —— 白鸽（纯装饰）——
  function pigeon(x, y, s, t, ph) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(-1, 1);
    const fl = Math.sin(t * 9 + ph) * 0.5;
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.55, s * 0.24, 0, 0, _TAU);
    ctx.fillStyle = '#f7f9fd'; ctx.fill(); ctx.strokeStyle = '#3a4250'; ctx.lineWidth = Math.max(1.5, s * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.05);
    ctx.quadraticCurveTo(s * 0.05, -s * (0.6 + fl), s * 0.5, -s * (0.25 + fl * 0.5));
    ctx.quadraticCurveTo(s * 0.2, 0, -s * 0.1, -s * 0.05);
    ctx.closePath(); ctx.fillStyle = '#e4e9f2'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-s * 0.5, -s * 0.12, s * 0.16, 0, _TAU);
    ctx.fillStyle = '#f7f9fd'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.64, -s * 0.10); ctx.lineTo(-s * 0.82, -s * 0.06); ctx.lineTo(-s * 0.64, -s * 0.02); ctx.closePath();
    ctx.fillStyle = '#ffb04a'; ctx.fill();
    ctx.beginPath(); ctx.arc(-s * 0.54, -s * 0.15, s * 0.03, 0, _TAU); ctx.fillStyle = '#20242c'; ctx.fill();
    ctx.restore();
  }

  return {
    id: 'shoot', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '射门练习', subtitle: ['黑白球：一拍凌空抽射', '粉黑球：先停胸、下一拍再射门'],
    perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,

    onStart(st) {
      st.runtime = { anim: { t: -9, tag: '' }, flies: [], ouch: 0, bits: [] };
    },

    onCue(c, t, st) {},

    onHit(c, g, t, st) {
      const r = st.runtime;
      const gy = GY(), px = PX();
      r.anim = { t, tag: c.tag };
      if (c.tag === 'volley') {
        playSfx('kick');
        r.flies.push({ t, x: W * 0.44, y: gy - H * 0.16, col: 'volley' });
      } else if (c.tag === 'chest') {
        playSfx('chest');
      } else if (c.tag === 'head') {
        playSfx('head');
        r.anim.y = gy - H * 0.33;
      } else if (c.tag === 'bicycle') {
        playSfx('whoosh');
      } else if (c.tag === 'kick') {
        playSfx('kick');
        const partner = st.cues.find(x => x !== c && Math.abs(x.beat - (c.beat - 1)) < 1e-6);
        const pcol = partner && partner.tag === 'chest' ? 'chest' : 'yellow';
        r.flies.push({ t, x: px - W * 0.02, y: gy - H * 0.14, col: pcol });
      }
      if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: px, y: gy - H * 0.18 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.flies = r.flies.filter(f => t - f.t < 0.4);
      r.bits = r.bits.filter(f => t - f.t < 0.35);
    },

    draw(ctx, st, t) {
      const gy = GY(), px = PX();
      const r = st.runtime;
      const ap = (t - r.anim.t) / 0.36;
      const act = ap >= 0 && ap <= 1 ? Math.sin(ap * Math.PI) : 0;
      const tag = r.anim.tag;
      let fz = 0;
      if (r.flies.length) { const fp = (t - r.flies[r.flies.length - 1].t) / 0.4; if (fp >= 0 && fp <= 1) fz = Math.sin(fp * Math.PI); }
      const zoom = 1 + 0.020 * act + 0.028 * fz;

      Art.camera(zoom, W * 0.32, H * 0.62, () => {
        park(t);
        meadow(t);
        goal(gy);

        // 观众小鸟（命中时齐跳）
        const cheer = act > 0 ? act : 0;
        const beatBob = Math.max(0, Math.sin(t * 5.2)) * H * 0.004;
        chick(W * 0.648, H * 0.718, H * 0.086, { flag: true, hop: Math.abs(Math.sin(Math.PI * 2 * (t * 2.0))) * H * 0.014 + cheer * H * 0.028 + beatBob, t, ph: 0 });
        chick(W * 0.726, H * 0.706, H * 0.096, { flag: true, hop: Math.abs(Math.sin(Math.PI * 2 * (t * 2.0) + 0.6)) * H * 0.014 + cheer * H * 0.034 + beatBob, t, ph: 1.3 });
        chick(W * 0.800, H * 0.716, H * 0.088, { flag: false, hop: Math.abs(Math.sin(Math.PI * 2 * (t * 2.0) + 1.3)) * H * 0.012 + cheer * H * 0.024 + beatBob, t, ph: 2.2 });

        // 纸屑与鸽子（纯装饰）
        for (let i = 0; i < 5; i++) {
          const x = ((i * 197 + t * 60) % (W + 80)) - 40;
          const y = H * (0.18 + (i % 3) * 0.06) + Math.sin(t * 2 + i) * H * 0.02;
          ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.4 + i);
          ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.75)' : 'rgba(150,165,185,.65)';
          ctx.fillRect(-H * 0.012, -H * 0.007, H * 0.024, H * 0.014);
          ctx.restore();
        }
        for (let i = 0; i < 2; i++) {
          const bx = W * 1.08 - ((t * W * 0.085 + i * W * 0.62) % (W * 1.30));
          const by = H * (0.135 + i * 0.07) + Math.sin(t * 2.2 + i * 2) * H * 0.018;
          if (bx > -60 && bx < W + 60) pigeon(bx, by, H * 0.062, t, i * 1.7);
        }

        // 球员
        let pose = 'stand', lift = 0;
        if (act > 0) {
          if (tag === 'chest') pose = 'cheer';
          else if (tag === 'head') { pose = 'jump'; lift = act * H * 0.05; }
          else pose = 'kick';
        }
        ctx.save();
        if (tag === 'bicycle' && act > 0) {
          ctx.translate(px, gy - H * 0.28);
          ctx.rotate(-act * Math.PI * 2);
          ctx.translate(-px, -(gy - H * 0.28));
          pose = 'kick';
        }
        girl(px, gy, H * 0.40, { pose, act, lift, ouch: r.ouch > 0 });
        ctx.restore();

        // 飞来的球
        if (st.phase === 'playing') {
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            const k = (c.t - t) / c.pre;
            if (k > 1 || k < 0) continue;
            let tx, ty, col, br = H * 0.045;
            if (c.tag === 'volley') { tx = px - W * 0.04; ty = gy - H * 0.15; col = 'volley'; }
            else if (c.tag === 'chest') { tx = px + W * 0.04; ty = gy - H * 0.24; col = 'chest'; }
            else if (c.tag === 'kick') {
              const partner = st.cues.find(x => x !== c && Math.abs(x.beat - (c.beat - 1)) < 1e-6);
              col = partner && partner.tag === 'chest' ? 'chest' : 'yellow';
              tx = px - W * 0.03; ty = gy - H * 0.13; br = H * 0.038;
            } else if (c.tag === 'head') { tx = px; ty = gy - H * 0.34; col = 'yellow'; }
            else { tx = px; ty = gy - H * 0.46; col = 'yellow'; }
            const sx = c.tag === 'kick' || c.tag === 'bicycle' ? px + W * 0.05 : W * 1.02;
            const sy = c.tag === 'kick' || c.tag === 'bicycle' ? gy - H * 0.26 : H * 0.18;
            const flight = (pp) => {
              return [
                sx + (tx - sx) * pp,
                sy + (ty - sy) * pp + Math.sin(pp * Math.PI) * H * 0.04,
              ];
            };
            // 拖尾
            for (let i = 3; i >= 1; i--) {
              const pp = 1 - (k + i * 0.05);
              if (pp > 0) {
                const [x2, y2] = flight(pp);
                ball(x2, y2, br * (1 - i * 0.10), col, t * 6, 0.30 - i * 0.08);
              }
            }
            const [x, y] = flight(1 - k);
            ball(x, y, br, col, t * 6);
          }
        }
        // 射出的球飞入球网
        const netW = W * 0.11;
        for (const f of r.flies) {
          const p = (t - f.t) / 0.4;
          if (p > 1) continue;
          const x = f.x + (NETX + netW * 0.5 - f.x) * p;
          const y = f.y + (gy - H * 0.14 - f.y) * p - Math.sin(p * Math.PI) * H * 0.05;
          ball(x, y, H * 0.04, f.col, t * 9);
          if (p > 0.6) {
            ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 3;
            for (let i = 0; i < 3; i++) {
              ctx.beginPath();
              ctx.arc(NETX + netW * 0.5, f.y, H * 0.05 + i * H * 0.025 + (p - 0.6) * H * 0.08, 0.2, Math.PI - 0.2);
              ctx.stroke();
            }
          }
        }
        for (const f of r.bits) {
          const p = (t - f.t) / 0.35;
          ctx.globalAlpha = 1 - p;
          Art.ring(f.x, f.y, H * 0.04 + p * H * 0.08, '#ffe066', 3);
          ctx.globalAlpha = 1;
        }
        if (r.ouch > 0) {
          Art.text('没射中！', W * 0.5, H * 0.13, Math.round(H * 0.045), '#ff5555',
            { lw: Math.round(H * 0.014), stroke: INK });
        }
      });

      // 前景树叶（顶角，随镜头外微摆）
      ctx.save();
      for (const sd of [-1, 1]) {
        ctx.save();
        ctx.translate(sd < 0 ? 0 : W, 0);
        ctx.scale(sd < 0 ? 1 : -1, 1);
        ctx.rotate(Math.sin(t * 0.7 + (sd > 0 ? 1 : 0)) * 0.015);
        const leaves = [[0.03, 0.03, 0.085, -0.5], [0.085, 0.02, 0.075, 0.2], [0.015, 0.10, 0.07, 0.9], [0.12, 0.065, 0.07, 0.5], [0.065, 0.115, 0.062, 1.2]];
        leaves.forEach(([lx, ly, lr, ro], i) => {
          ctx.save(); ctx.translate(W * lx, H * ly); ctx.rotate(ro);
          ctx.beginPath(); ctx.ellipse(0, 0, H * lr * 1.25, H * lr * 0.55, 0, 0, _TAU);
          ctx.fillStyle = ['#3f9a3e', '#4fae48', '#358a3a', '#5cbc52', '#469f41'][i]; ctx.fill();
          ctx.strokeStyle = 'rgba(20,70,30,.55)'; ctx.lineWidth = 2; ctx.stroke();
          ctx.strokeStyle = 'rgba(20,70,30,.4)'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(-H * lr * 1.05, 0); ctx.lineTo(H * lr * 1.05, 0); ctx.stroke();
          ctx.restore();
        });
        ctx.restore();
      }
      ctx.restore();
    },
  };
})();

(function () {
  const lv = getLevel('shoot');
  if (lv) lv.impl = makeRH(KitShoot);
  globalThis.KitShoot = KitShoot;
})();
