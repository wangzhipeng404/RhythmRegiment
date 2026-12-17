//  6-3 THE A · A for Effort
//  原版《THE A》构图：靛紫→品红演唱会舞台 + 中央半透明巨大「A」背景 + 左侧音箱 +
//  右下角黑夹克摇滚吉他手（日落色电吉他）；霓虹判定光柱顶端挂着黄色 A 徽章。
//  字母从右滑向判定线，A 到达判定线时点击。TEA 慢（每字母 1 拍）、
//  SODA 中（每字母 0.5 拍）、COCOA 快（每字母 1/3 拍）。
const KitThea = (function () {
  const BPM = 100, BS = 60 / BPM;
  const STEP = { TEA: 1, SODA: 0.5, COCOA: 1 / 3 };
  const LIST = ['TEA', 'SODA', 'COCOA', 'SODA', 'TEA', 'COCOA', 'SODA', 'COCOA'];
  const RUNS = [], P = [];
  LIST.forEach((w, i) => {
    const step = STEP[w];
    const s = i * 5;
    const cueBeat = s + (w.length - 1) * step;
    RUNS.push({ w, step, s, cueBeat });
    P.push({ beat: cueBeat, kind: 'tap', pre: (w.length - 1) * step * BS, tag: 'A' });
  });

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 4], [1, 5], [2, 7], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const JX = W * 0.30;
  const JY = H * 0.56;

  function rnd(i) { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); }

  function bone(x1, y1, x2, y2, w, col, ink, lw) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink; ctx.lineWidth = w + lw * 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.lineCap = 'butt';
  }

  // —— 演唱会舞台背景 ——
  function stageBg(t, beatPh) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1600aa');
    g.addColorStop(0.15, '#2704a9');
    g.addColorStop(0.30, '#4413ad');
    g.addColorStop(0.45, '#6323ab');
    g.addColorStop(0.60, '#8733ac');
    g.addColorStop(0.75, '#a744b1');
    g.addColorStop(0.90, '#c754b4');
    g.addColorStop(1, '#d660ba');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 顶部灯架桁条 + 射灯光锥
    ctx.fillStyle = '#150d38'; ctx.fillRect(0, 0, W, H * 0.045);
    ctx.strokeStyle = '#2e2260'; ctx.lineWidth = 2;
    for (let i = 0; i < 14; i++) {
      ctx.beginPath(); ctx.moveTo(W * i / 14, H * 0.045); ctx.lineTo(W * (i + 0.5) / 14, 0); ctx.stroke();
    }
    for (const [fx, col, wd] of [[0.30, 'rgba(255,150,235,.13)', 0.13], [0.55, 'rgba(255,235,170,.14)', 0.15], [0.78, 'rgba(150,190,255,.12)', 0.12]]) {
      const sx = W * fx, ex = W * fx;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(sx - W * 0.02, H * 0.05);
      ctx.lineTo(ex - W * wd, H * 0.95);
      ctx.lineTo(ex + W * wd, H * 0.95);
      ctx.lineTo(sx + W * 0.02, H * 0.05);
      ctx.closePath(); ctx.fill();
      // 灯具
      ctx.fillStyle = '#2a2050';
      roundRect(sx - W * 0.022, H * 0.038, W * 0.044, H * 0.032, 5); ctx.fill();
      const pulse = 0.5 + 0.5 * Math.sin(beatPh * Math.PI);
      ctx.fillStyle = `rgba(255,240,200,${0.55 + pulse * 0.4})`;
      roundRect(sx - W * 0.014, H * 0.062, W * 0.028, H * 0.010, 3); ctx.fill();
    }
    // 中央巨大半透明「A」
    const ay = H * 0.45 + Math.sin(t * 0.8) * 3;
    ctx.save();
    ctx.globalAlpha = 0.22 + 0.04 * Math.sin(beatPh * Math.PI);
    ctx.font = `bold ${Math.round(H * 0.66)}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#cfc0ff';
    ctx.fillText('A', W * 0.47, ay);
    ctx.restore();
    // 漂浮光斑
    for (let i = 0; i < 9; i++) {
      const bx = ((rnd(i + 11) + t * 0.006 * (0.5 + rnd(i + 5))) % 1) * W;
      const by = H * (0.12 + rnd(i + 31) * 0.70) + Math.sin(t * 0.7 + i) * 6;
      ctx.fillStyle = `rgba(255,220,250,${0.05 + rnd(i + 17) * 0.05})`;
      ctx.beginPath(); ctx.arc(bx, by, H * (0.012 + rnd(i + 23) * 0.020), 0, _TAU); ctx.fill();
    }
    // 舞台底沿 + 脚灯
    ctx.fillStyle = '#231b48'; ctx.fillRect(0, H * 0.935, W, H * 0.065);
    ctx.fillStyle = '#5f509c'; ctx.fillRect(0, H * 0.935, W, 3);
    for (let i = 0; i < 7; i++) {
      const lx = W * (0.08 + i * 0.14);
      const glow = 0.55 + 0.45 * Math.sin(beatPh * Math.PI + i * 0.9);
      const lg = ctx.createRadialGradient(lx, H * 0.955, 1, lx, H * 0.955, H * 0.035);
      lg.addColorStop(0, `rgba(255,150,225,${0.8 * glow})`); lg.addColorStop(1, 'rgba(255,150,225,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, H * 0.955, H * 0.035, 0, _TAU); ctx.fill();
      ctx.fillStyle = '#ffe0f4'; ctx.beginPath(); ctx.arc(lx, H * 0.955, 3, 0, _TAU); ctx.fill();
    }
  }

  // —— 叠放音箱（左）——
  function speakerStack(x, yb, w, h, nod) {
    for (let k = 0; k < 2; k++) {
      const cy = yb - h * 0.25 - k * h * 0.5;
      roundRect(x - w / 2, cy - h * 0.24, w, h * 0.48, 8);
      ctx.fillStyle = '#1d1638'; ctx.fill();
      ctx.strokeStyle = '#0e0a20'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#2a2252'; roundRect(x - w / 2 + 4, cy - h * 0.24 + 4, w - 8, h * 0.06, 4); ctx.fill();
      // 喇叭锥
      const cr = w * 0.34;
      const sc = 1 + 0.05 * nod;
      ctx.save(); ctx.translate(x, cy + h * 0.01); ctx.scale(sc, sc);
      ctx.beginPath(); ctx.arc(0, 0, cr, 0, _TAU); ctx.fillStyle = '#33295e'; ctx.fill();
      ctx.strokeStyle = '#0e0a20'; ctx.lineWidth = 3; ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, cr * 0.72, 0, _TAU); ctx.fillStyle = '#41367a'; ctx.fill();
      ctx.beginPath(); ctx.arc(0, 0, cr * 0.42, 0, _TAU); ctx.fillStyle = '#1a1436'; ctx.fill();
      ctx.beginPath(); ctx.arc(-cr * 0.14, -cr * 0.16, cr * 0.16, 0, _TAU); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill();
      ctx.restore();
    }
  }

  // —— 摇滚吉他手（黑夹克 + 刺猬棕发 + 八字胡 + 日落色电吉他）——
  function rockGuitar(x, yb, u, o) {
    const nod = o.nod || 0, ouch = !!o.ouch;
    const ink = '#15121a', lw = Math.max(1.8, u * 0.014);
    const skin = '#eab97a', skinD = '#d29c5e';
    ctx.save();
    ctx.translate(x, yb);
    ctx.rotate(0.022 * nod);
    ctx.translate(0, -0.016 * u * Math.abs(nod));

    // 夹克躯干
    ctx.beginPath();
    ctx.moveTo(-0.215 * u, -0.01 * u);
    ctx.quadraticCurveTo(-0.240 * u, -0.40 * u, -0.178 * u, -0.575 * u);
    ctx.quadraticCurveTo(-0.05 * u, -0.615 * u, 0.0 * u, -0.595 * u);
    ctx.quadraticCurveTo(0.09 * u, -0.615 * u, 0.185 * u, -0.565 * u);
    ctx.quadraticCurveTo(0.240 * u, -0.40 * u, 0.215 * u, -0.01 * u);
    ctx.closePath();
    const jg = ctx.createLinearGradient(0, -0.6 * u, 0, 0);
    jg.addColorStop(0, '#2a2530'); jg.addColorStop(1, '#191620');
    ctx.fillStyle = jg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 白衬衫 V + 黑领带
    ctx.beginPath();
    ctx.moveTo(-0.092 * u, -0.585 * u); ctx.lineTo(0.0 * u, -0.30 * u); ctx.lineTo(0.092 * u, -0.585 * u);
    ctx.closePath(); ctx.fillStyle = '#f2f2f5'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-0.024 * u, -0.575 * u); ctx.lineTo(0.024 * u, -0.575 * u); ctx.lineTo(0.0 * u, -0.345 * u);
    ctx.closePath(); ctx.fillStyle = '#17151c'; ctx.fill();
    // 立起的大领子
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sd * 0.165 * u, -0.575 * u);
      ctx.lineTo(sd * 0.225 * u, -0.655 * u);
      ctx.lineTo(sd * 0.065 * u, -0.615 * u);
      ctx.closePath(); ctx.fillStyle = '#221e29'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    }

    // 脖子 + 头
    ctx.fillStyle = skinD; ctx.fillRect(-0.048 * u, -0.65 * u, 0.096 * u, 0.07 * u);
    const HY = -0.74 * u, HRX = 0.138 * u, HRY = 0.168 * u;
    // 耳
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(sd * 0.142 * u, HY + 0.02 * u, 0.030 * u, 0.055 * u, 0, 0, _TAU);
      ctx.fillStyle = skinD; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    }
    // 脸（长椭圆）
    ctx.beginPath(); ctx.ellipse(0, HY, HRX, HRY, 0, 0, _TAU);
    const fg = ctx.createLinearGradient(0, HY - HRY, 0, HY + HRY);
    fg.addColorStop(0, '#f2c286'); fg.addColorStop(1, skin);
    ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 鬓角
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sd * 0.112 * u, HY - 0.075 * u);
      ctx.lineTo(sd * 0.132 * u, HY + 0.035 * u);
      ctx.lineTo(sd * 0.078 * u, HY - 0.020 * u);
      ctx.closePath(); ctx.fillStyle = '#4a3218'; ctx.fill();
    }
    // 刺猬棕发（几撮冲天翘发）
    ctx.beginPath();
    ctx.moveTo(-0.132 * u, HY - 0.055 * u);
    ctx.lineTo(-0.178 * u, HY - 0.185 * u);
    ctx.lineTo(-0.082 * u, HY - 0.140 * u);
    ctx.lineTo(-0.040 * u, HY - 0.290 * u);
    ctx.lineTo(0.020 * u, HY - 0.170 * u);
    ctx.lineTo(0.130 * u, HY - 0.265 * u);
    ctx.lineTo(0.105 * u, HY - 0.150 * u);
    ctx.lineTo(0.225 * u, HY - 0.215 * u);
    ctx.lineTo(0.140 * u, HY - 0.080 * u);
    ctx.lineTo(0.132 * u, HY - 0.035 * u);
    ctx.quadraticCurveTo(0.075 * u, HY - 0.125 * u, 0.0 * u, HY - 0.112 * u);
    ctx.quadraticCurveTo(-0.085 * u, HY - 0.125 * u, -0.132 * u, HY - 0.055 * u);
    ctx.closePath();
    const hg = ctx.createLinearGradient(0, HY - 0.29 * u, 0, HY - 0.05 * u);
    hg.addColorStop(0, '#75511f'); hg.addColorStop(1, '#4b3316');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 发丝高光
    ctx.strokeStyle = 'rgba(210,160,90,.5)'; ctx.lineWidth = lw * 1.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.055 * u, HY - 0.235 * u); ctx.lineTo(-0.020 * u, HY - 0.160 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.078 * u, HY - 0.215 * u); ctx.lineTo(0.060 * u, HY - 0.140 * u); ctx.stroke();
    ctx.lineCap = 'butt';
    // 浓眉
    for (const sd of [-1, 1]) {
      ctx.save();
      ctx.translate(sd * 0.062 * u, HY - 0.052 * u);
      ctx.rotate(sd * (ouch ? -0.35 : 0.12) + (ouch ? 0 : sd * Math.sin(o.t * 5) * 0.03));
      roundRect(-0.048 * u, -0.015 * u, 0.096 * u, 0.030 * u, 0.014 * u);
      ctx.fillStyle = '#3a2a18'; ctx.fill();
      ctx.restore();
    }
    // 眼睛
    ctx.fillStyle = '#1a1410';
    ctx.beginPath(); ctx.ellipse(-0.060 * u, HY + 0.012 * u, 0.016 * u, 0.032 * u, 0, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0.060 * u, HY + 0.012 * u, 0.016 * u, 0.032 * u, 0, 0, _TAU); ctx.fill();
    // 长鼻
    ctx.strokeStyle = '#6b4520'; ctx.lineWidth = lw * 1.3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.012 * u, HY - 0.01 * u); ctx.lineTo(-0.012 * u, HY + 0.090 * u); ctx.lineTo(-0.034 * u, HY + 0.098 * u); ctx.stroke();
    ctx.lineCap = 'butt';
    // 八字胡 + 嘴 + 下巴胡
    ctx.strokeStyle = '#35260f'; ctx.lineWidth = 0.020 * u; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.060 * u, HY + 0.118 * u); ctx.quadraticCurveTo(0, HY + 0.100 * u, 0.060 * u, HY + 0.118 * u); ctx.stroke();
    ctx.lineCap = 'butt';
    if (ouch) {
      ctx.strokeStyle = '#35260f'; ctx.lineWidth = lw;
      ctx.beginPath(); ctx.arc(0, HY + 0.185 * u, 0.030 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else {
      // 张嘴摇滚
      ctx.beginPath(); ctx.ellipse(0, HY + 0.152 * u, 0.032 * u, 0.026 * u, 0, 0, _TAU);
      ctx.fillStyle = '#3a1a1c'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    }
    roundRect(-0.024 * u, HY + 0.178 * u, 0.048 * u, 0.030 * u, 0.013 * u);
    ctx.fillStyle = '#3a2a18'; ctx.fill();
    if (ouch) {
      // 汗滴
      ctx.beginPath();
      ctx.moveTo(0.160 * u, HY - 0.150 * u);
      ctx.quadraticCurveTo(0.185 * u, HY - 0.105 * u, 0.160 * u, HY - 0.095 * u);
      ctx.quadraticCurveTo(0.135 * u, HY - 0.105 * u, 0.160 * u, HY - 0.150 * u);
      ctx.closePath(); ctx.fillStyle = '#a9e2f8'; ctx.fill(); ctx.strokeStyle = '#3f7fa8'; ctx.lineWidth = lw * 0.7; ctx.stroke();
    }

    // —— 电吉他（绕琴颈接合处旋转 -0.55 rad：琴体在左腰，琴头伸向右上）——
    ctx.save();
    ctx.translate(0, -0.30 * u);
    ctx.rotate(-0.55);
    const strum = Math.sin((o.t || 0) * 9.5) * 0.012 * (0.4 + Math.abs(nod));
    // 琴颈
    roundRect(0.02 * u, -0.030 * u, 0.47 * u, 0.060 * u, 0.008 * u);
    ctx.fillStyle = '#3b2817'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = '#c9b88e'; ctx.lineWidth = Math.max(1.2, lw * 0.55);
    for (let i = 1; i <= 9; i++) {
      const fx = 0.02 * u + i * 0.048 * u;
      ctx.beginPath(); ctx.moveTo(fx, -0.030 * u); ctx.lineTo(fx, 0.030 * u); ctx.stroke();
    }
    ctx.fillStyle = '#f2ead2';
    for (const fx of [0.10, 0.19, 0.30, 0.40]) {
      ctx.beginPath(); ctx.arc(fx * u + 0.02 * u, 0, 0.011 * u, 0, _TAU); ctx.fill();
    }
    // 琴头 + 弦钮
    roundRect(0.47 * u, -0.052 * u, 0.135 * u, 0.104 * u, 0.030 * u);
    const hd = ctx.createLinearGradient(0, -0.05 * u, 0, 0.05 * u);
    hd.addColorStop(0, '#3d2a18'); hd.addColorStop(1, '#241608');
    ctx.fillStyle = hd; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.fillStyle = '#f2ead8'; ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1, lw * 0.5);
    for (let i = 0; i < 3; i++) {
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.arc((0.50 + i * 0.042) * u, sd * 0.064 * u, 0.014 * u, 0, _TAU);
        ctx.fill(); ctx.stroke();
      }
    }
    // 琴体（Les Paul 葫芦形：上下两段椭圆并合）
    ctx.beginPath();
    ctx.ellipse(-0.045 * u, -0.005 * u, 0.145 * u, 0.120 * u, -0.05, 0, _TAU);
    ctx.ellipse(-0.205 * u, 0.030 * u, 0.205 * u, 0.160 * u, 0.08, 0, _TAU);
    const gb = ctx.createRadialGradient(-0.15 * u, -0.02 * u, 0.02 * u, -0.15 * u, 0.02 * u, 0.30 * u);
    gb.addColorStop(0, '#ffc668'); gb.addColorStop(0.45, '#ee8a30'); gb.addColorStop(0.80, '#b04e1c'); gb.addColorStop(1, '#6e2a12');
    ctx.fillStyle = gb; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 护板 + 拾音器 + 琴桥 + 旋钮
    ctx.beginPath(); ctx.ellipse(-0.055 * u, 0.062 * u, 0.068 * u, 0.040 * u, 0.25, 0, _TAU);
    ctx.fillStyle = '#f2e4c2'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.6; ctx.stroke();
    for (const px of [-0.105, -0.01]) {
      roundRect(px * u - 0.016 * u, -0.048 * u, 0.032 * u, 0.096 * u, 0.008 * u);
      ctx.fillStyle = '#8f8f99'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.6; ctx.stroke();
      ctx.fillStyle = '#c8c8d0';
      for (const dy of [-0.02, 0, 0.02]) { ctx.beginPath(); ctx.arc(px * u, dy * u, 0.006 * u, 0, _TAU); ctx.fill(); }
    }
    roundRect(-0.222 * u, -0.040 * u, 0.026 * u, 0.080 * u, 0.006 * u);
    ctx.fillStyle = '#9a9aa6'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.6; ctx.stroke();
    for (const [kx, ky] of [[-0.305, 0.085], [-0.265, 0.125]]) {
      ctx.beginPath(); ctx.arc(kx * u, ky * u, 0.017 * u, 0, _TAU);
      ctx.fillStyle = '#f0d890'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.6; ctx.stroke();
    }
    // 琴弦
    ctx.strokeStyle = 'rgba(235,230,215,.75)'; ctx.lineWidth = Math.max(1, lw * 0.45);
    for (const dy of [-0.012, 0, 0.012]) {
      ctx.beginPath(); ctx.moveTo(-0.20 * u, dy * u + strum * 0.3); ctx.lineTo(0.56 * u, dy * u * 0.7); ctx.stroke();
    }
    ctx.restore();

    // 弹扫臂（左，黑袖）→ 手在琴体上方
    bone(-0.180 * u, -0.520 * u, -0.250 * u, -0.330 * u, 0.068 * u, '#221e29', ink, lw);
    bone(-0.250 * u, -0.330 * u, -0.145 * u, -0.195 * u + strum * u * 1.6, 0.058 * u, '#221e29', ink, lw);
    {
      const hx = -0.135 * u, hy = -0.180 * u + strum * u * 1.6;
      ctx.beginPath(); ctx.arc(hx, hy, 0.042 * u, 0, _TAU);
      ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7;
      ctx.beginPath(); ctx.arc(hx, hy, 0.024 * u, -0.5, 0.9); ctx.stroke();
    }
    // 按弦臂（右，黑袖）→ 手搭在琴颈上
    bone(0.170 * u, -0.520 * u, 0.265 * u, -0.375 * u, 0.068 * u, '#221e29', ink, lw);
    bone(0.265 * u, -0.375 * u, 0.225 * u, -0.445 * u, 0.056 * u, '#221e29', ink, lw);
    {
      const hx = 0.222 * u, hy = -0.448 * u;
      ctx.beginPath(); ctx.arc(hx, hy, 0.040 * u, 0, _TAU);
      ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7; ctx.lineCap = 'round';
      for (const k of [-0.016, 0, 0.016]) {
        ctx.beginPath(); ctx.moveTo(hx + k * u, hy - 0.030 * u); ctx.lineTo(hx + k * u - 0.008 * u, hy - 0.008 * u); ctx.stroke();
      }
      ctx.lineCap = 'butt';
    }
    ctx.restore();
  }

  return {
    id: 'thea', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: 'THE A', subtitle: ['字母划到判定线时点击', '只在字母 A 到达时按，注意词的速度'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      let defs = RUNS;
      if (st.O && st.O.wordList) {
        const stepMap = st.O.stepMap || STEP;
        defs = st.O.wordList.map((w, i) => {
          const step = stepMap[w];
          const s = i * 5;
          return { w, step, s, cueBeat: s + (w.length - 1) * step };
        });
      }
      const runs = defs.filter(r => !rng || (r.cueBeat >= rng[0] - 1e-6 && r.cueBeat < rng[1] - 1e-6));
      const notes = [];
      const words = runs.map(r => {
        r.w.split('').forEach((ch, i) => {
          notes.push({ t: st.playStart + (r.s + i * r.step - shift) * st.beatSec, s: 'n' + (2 + i), fired: false });
        });
        return {
          w: r.w, step: r.step,
          startT: st.playStart + (r.s - shift) * st.beatSec,
          cueT: st.playStart + (r.cueBeat - shift) * st.beatSec,
        };
      });
      st.runtime = { notes, words, hitT: -9, ouch: 0, bits: [] };
    },

    onCue(c, t, st) {},

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.hitT = t;
      playSfx('ding');
      r.bits.push({ t, x: JX, y: JY });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.5);
      if (st.phase === 'playing') {
        for (const ev of r.notes) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); }
        }
      }
    },

    draw(ctx, st, t) {
      const r = st.runtime;
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : t;
      const nod = Math.sin(beatPh * Math.PI);
      const hp = t - r.hitT;
      const hitPulse = (hp >= 0 && hp < 0.45) ? 1 - hp / 0.45 : 0;
      const zoom = 1 + 0.008 * Math.abs(nod) + 0.026 * hitPulse;

      Art.camera(zoom, W * 0.42, H * 0.54, () => {
        stageBg(t, beatPh);
        speakerStack(W * 0.085, H * 0.935, W * 0.115, H * 0.52, nod);

        // 吉他手（右下）
        rockGuitar(W * 0.80, H + 2, H * 0.50, { nod, ouch: r.ouch > 0, t });
        if (st.phase === 'playing') {
          Art.text('你', W * 0.80, H * 0.455, Math.max(11, Math.round(H * 0.032)), '#fff',
            { lw: Math.round(H * 0.012), stroke: 'rgba(20,10,44,.9)' });
        }

        // 判定光柱（霓虹束）
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(255,150,235,.22)'; ctx.lineWidth = 22;
        ctx.beginPath(); ctx.moveTo(JX, H * 0.20); ctx.lineTo(JX, H * 0.80); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,214,246,.55)'; ctx.lineWidth = 9;
        ctx.beginPath(); ctx.moveTo(JX, H * 0.20); ctx.lineTo(JX, H * 0.80); ctx.stroke();
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(JX, H * 0.20); ctx.lineTo(JX, H * 0.80); ctx.stroke();
        ctx.lineCap = 'butt';
        // 光柱底部菱形落点
        ctx.save(); ctx.translate(JX, H * 0.80); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = '#ff7ad9'; ctx.fillRect(-7, -7, 14, 14);
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.5; ctx.strokeRect(-7, -7, 14, 14);
        ctx.restore();
        // 判定线顶部的「A」徽章
        Art.sticker(JX - H * 0.062, H * 0.118, H * 0.124, H * 0.112, 14, '#ffd23f',
          { rim: 4, lw: 2.6, shadow: 'rgba(20,6,50,.4)' });
        Art.text('A', JX, H * 0.176, Math.round(H * 0.078), '#2b3a55', {});

        const fs = Math.round(H * 0.14);
        // 滑动的词
        for (const wd of r.words) {
          if (t < wd.startT - 0.2 || t > wd.cueT + 0.32) continue;
          const len = wd.w.length;
          const Ttot = (len - 1) * wd.step * st.beatSec;
          const speed = (W * 0.98 - JX) / Math.max(0.05, Ttot);
          for (let i = 0; i < len; i++) {
            const Ti = wd.startT + i * wd.step * st.beatSec;
            const x = JX + (Ti - t) * speed;
            if (x > W + fs || x < JX - H * 0.52) continue;
            const ch = wd.w[i];
            const near = Math.max(0, 1 - Math.abs(Ti - t) / 0.14);
            const passed = t > Ti + 0.14;
            ctx.save();
            ctx.translate(x, JY + Math.sin(i * 1.7) * H * 0.04);
            if (x < JX - H * 0.16) ctx.globalAlpha = Math.max(0, (x - (JX - H * 0.52)) / (H * 0.36));
            const sc = 1 + near * 0.18 + (ch === 'A' && passed ? Math.min(0.6, (t - Ti) * 0.8) : 0);
            ctx.scale(sc, sc);
            if (ch === 'A') {
              ctx.shadowColor = 'rgba(255,215,90,.95)'; ctx.shadowBlur = 14 + near * 16;
              Art.text(ch, 0, 0, fs, '#ffd23f', { stroke: '#4a2200', lw: Math.max(7, Math.round(H * 0.022)) });
            } else {
              ctx.shadowColor = 'rgba(30,10,70,.6)'; ctx.shadowBlur = 8;
              Art.text(ch, 0, 0, fs, '#ffffff', { stroke: '#2a1a5c', lw: Math.max(6, Math.round(H * 0.018)) });
            }
            ctx.restore();
            if (ch === 'A' && near > 0.2) {
              ctx.globalAlpha = near * 0.6;
              Art.ring(x, JY, fs * 0.72, '#ffe066', 4);
              ctx.globalAlpha = 1;
            }
          }
        }
        // 命中反馈：放大的金色 A + 星星 + 搞笑表情
        if (hp >= 0 && hp < 0.45) {
          const p = hp / 0.45;
          ctx.save();
          ctx.globalAlpha = 1 - p;
          ctx.translate(JX, JY);
          ctx.scale(1 + p * 0.8, 1 + p * 0.8);
          ctx.shadowColor = 'rgba(255,220,100,.9)'; ctx.shadowBlur = 20;
          Art.text('A', 0, 0, fs, '#ffd23f', { stroke: '#4a2200', lw: Math.max(7, Math.round(H * 0.022)) });
          ctx.restore();
          const sx = W * 0.61, sy = H * 0.29;
          Art.star(sx, sy, H * (0.065 + p * 0.04), '#ffe066');
          Art.circle(sx, sy, H * 0.078, '#fff3c4');
          ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(sx, sy, H * 0.078, 0, _TAU); ctx.stroke();
          Art.circle(sx - H * 0.026, sy - H * 0.014, H * 0.011, '#2a1a0a');
          Art.circle(sx + H * 0.026, sy - H * 0.014, H * 0.011, '#2a1a0a');
          ctx.strokeStyle = '#2a1a0a'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(sx, sy + H * 0.012, H * 0.036, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
          ctx.lineCap = 'butt';
        }
        for (const f of r.bits) {
          const p = (t - f.t) / 0.5;
          ctx.globalAlpha = 1 - p;
          Art.ring(f.x, f.y, H * 0.05 + p * H * 0.10, '#ffe066', 4);
          ctx.globalAlpha = 1;
        }
        if (r.ouch > 0) {
          Art.text('不是 A！', W * 0.55, H * 0.26, Math.round(H * 0.05), '#ff5555',
            { lw: Math.round(H * 0.016), stroke: '#2a0a2a' });
        }
      });
    },
  };
})();

(function () {
  const lv = getLevel('thea');
  if (lv) lv.impl = makeRH(KitThea);
  globalThis.KitThea = KitThea;
})();
