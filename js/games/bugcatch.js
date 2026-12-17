//  5-1 捕虫 Flutter Speed
//  原版《虫取り》构图：灰绿雾霭远山 + 深草前景；背着网的狩猎人与吃糖小女孩。
//  粉蝶第 3 声 meep 振翅顶点挥网；蚱蜢跃过头顶那拍挥网；
//  蜻蜓（2 代）冲到面前停住，数四拍再挥网。网放在头侧不挡脸。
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

  const GY = () => H * 0.86;
  const PX = () => W * 0.46;
  const TX = () => W * 0.62, TY = () => GY() - H * 0.43;
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.7) * 43758.5453; return v - Math.floor(v); };

  // —— 粉蝶 ——
  function butterfly(x, y, r, wf, tilt) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(tilt || 0);
    const f = 0.30 + 0.70 * wf;
    for (const sd of [-1, 1]) {
      // 下翅
      ctx.beginPath();
      ctx.ellipse(sd * r * 0.36 * f, r * 0.36, r * 0.44 * f, r * 0.36, sd * 0.5, 0, _TAU);
      ctx.fillStyle = '#ff86ae'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, r * 0.07); ctx.stroke();
      // 上翅
      ctx.beginPath();
      ctx.ellipse(sd * r * 0.52 * f, -r * 0.14, r * 0.64 * f, r * 0.54, sd * 0.32, 0, _TAU);
      const g = ctx.createLinearGradient(0, -r * 0.65, 0, r * 0.4);
      g.addColorStop(0, '#ffd0e2'); g.addColorStop(1, '#ff6f9f');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, r * 0.075); ctx.stroke();
      ctx.beginPath(); ctx.arc(sd * r * 0.70 * f, -r * 0.22, r * 0.15, 0, _TAU);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
      ctx.beginPath(); ctx.arc(sd * r * 0.36 * f, r * 0.36, r * 0.10, 0, _TAU);
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
    }
    // 身体与触角
    ctx.beginPath(); ctx.ellipse(0, r * 0.06, r * 0.15, r * 0.62, 0, 0, _TAU);
    ctx.fillStyle = '#4a3038'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, r * 0.05); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, r * 0.06); ctx.lineCap = 'round';
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sd * r * 0.06, -r * 0.48);
      ctx.quadraticCurveTo(sd * r * 0.26, -r * 0.98, sd * r * 0.52, -r * 0.90);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ctx.restore();
  }

  // —— 蚱蜢 ——
  function grasshopper(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    const lw = Math.max(1.6, r * 0.08);
    // 后跳腿（折线大长腿）
    for (const k of [0, 1]) {
      ctx.save(); ctx.translate(-r * (0.05 + k * 0.38), r * (0.06 + k * 0.10));
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, -r * 0.22);
      ctx.lineTo(-r * 0.92, -r * 0.62);
      ctx.lineTo(-r * 1.06, r * 0.40);
      ctx.lineTo(-r * 0.76, r * 0.44);
      ctx.lineTo(-r * 0.68, -r * 0.30);
      ctx.lineTo(-r * 0.30, -r * 0.02);
      ctx.closePath();
      ctx.fillStyle = k ? '#5aa844' : '#6fbd52'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineJoin = 'miter';
      ctx.restore();
    }
    // 身体
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.12, r * 0.48, 0, 0, _TAU);
    const g = ctx.createLinearGradient(0, -r * 0.45, 0, r * 0.45);
    g.addColorStop(0, '#bcec7e'); g.addColorStop(1, '#62b248');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke();
    // 翅膀
    ctx.beginPath(); ctx.ellipse(-r * 0.28, -r * 0.3, r * 0.76, r * 0.2, -0.08, 0, _TAU);
    ctx.fillStyle = 'rgba(232,250,184,.88)'; ctx.fill(); ctx.stroke();
    // 头
    ctx.beginPath(); ctx.ellipse(r * 1.02, -r * 0.10, r * 0.42, r * 0.36, 0.12, 0, _TAU);
    ctx.fillStyle = '#8fd45f'; ctx.fill(); ctx.stroke();
    // 眼 + 触角
    ctx.beginPath(); ctx.arc(r * 1.16, -r * 0.18, r * 0.11, 0, _TAU); ctx.fillStyle = INK; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.3, r * 0.055); ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 1.2, -r * 0.4); ctx.lineTo(r * 1.62, -r * 0.8);
    ctx.moveTo(r * 1.5, -r * 0.5); ctx.lineTo(r * 1.86, -r * 0.5);
    ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.restore();
  }

  // —— 蜻蜓 ——
  function dragonfly(x, y, r, t, moving) {
    ctx.save(); ctx.translate(x, y);
    const fl = moving ? 0.5 + 0.4 * Math.sin(t * 68) : 0.92 + 0.08 * Math.sin(t * 40);
    for (const [sd, dy, ang] of [[-1, -0.36, -0.42], [1, -0.36, 0.42], [-1, 0.02, -0.14], [1, 0.02, 0.14]]) {
      ctx.save(); ctx.translate(sd * r * 0.12, dy * r); ctx.rotate(ang);
      ctx.beginPath(); ctx.ellipse(sd * r * 0.98, 0, r * 1.06, r * 0.21 * fl, 0, 0, _TAU);
      ctx.fillStyle = 'rgba(226,244,255,.72)'; ctx.fill();
      ctx.strokeStyle = 'rgba(50,80,112,.6)'; ctx.lineWidth = Math.max(1, r * 0.05); ctx.stroke();
      ctx.restore();
    }
    // 分节尾巴
    for (let i = 4; i >= 1; i--) {
      ctx.beginPath(); ctx.ellipse(-r * (0.34 + i * 0.34), r * 0.05 + i * r * 0.025, r * 0.27, r * 0.17, 0.1, 0, _TAU);
      ctx.fillStyle = i % 2 ? '#3f86d6' : '#62aef2'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.3, r * 0.055); ctx.stroke();
    }
    // 胸 + 头
    ctx.beginPath(); ctx.ellipse(0, r * 0.04, r * 0.52, r * 0.31, 0, 0, _TAU);
    ctx.fillStyle = '#4a9ae8'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, r * 0.06); ctx.stroke();
    ctx.beginPath(); ctx.arc(r * 0.52, -r * 0.04, r * 0.34, 0, _TAU);
    ctx.fillStyle = '#66b6f6'; ctx.fill(); ctx.stroke();
    // 复眼
    ctx.beginPath(); ctx.arc(r * 0.68, -r * 0.14, r * 0.18, 0, _TAU); ctx.fillStyle = '#27466f'; ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.60, -r * 0.22, r * 0.055, 0, _TAU); ctx.fillStyle = '#fff'; ctx.fill();
    ctx.restore();
  }

  // —— 狩猎人（木髓盔 + 卡其狩猎装 + 背网，3/4 侧面朝右）——
  function hunter(x, gy, s, o) {
    o = o || {};
    const swing = Math.max(0, Math.min(1, o.swing || 0));
    const ouch = !!o.ouch;
    const ink = INK, lw = Math.max(2, s * 0.016);
    Art.shadow(x, gy + s * 0.005, s * 0.27, 0.24);
    ctx.save();
    ctx.translate(x, gy);
    if (ouch) ctx.rotate(-0.055);

    // ---- 网（在身体后层：长杆 + 白网兜）----
    const sx = s * 0.075, sy = -s * 0.655;
    const pa = -2.30 + swing * 1.85;
    const Lp = s * 0.46;
    const hx = sx + Math.cos(pa) * Lp, hy = sy + Math.sin(pa) * Lp;
    // 杆
    Art.limb(sx, sy, pa, Lp, Math.max(6, s * 0.022), '#8a6a3c');
    // 网兜（挂在圈下垂落）
    ctx.save();
    ctx.translate(hx, hy); ctx.rotate(pa + Math.PI / 2 + swing * 0.25);
    ctx.beginPath();
    ctx.moveTo(-s * 0.105, 0);
    ctx.quadraticCurveTo(-s * 0.15, s * 0.19, -s * 0.04, s * 0.25);
    ctx.quadraticCurveTo(0, s * 0.275, s * 0.04, s * 0.25);
    ctx.quadraticCurveTo(s * 0.15, s * 0.19, s * 0.105, 0);
    ctx.closePath();
    const ng = ctx.createLinearGradient(-s * 0.12, 0, s * 0.12, s * 0.24);
    ng.addColorStop(0, '#fbfaf4'); ng.addColorStop(1, '#d6d4c8');
    ctx.fillStyle = ng; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 网格线
    ctx.strokeStyle = 'rgba(110,112,104,.5)'; ctx.lineWidth = Math.max(1.1, s * 0.007);
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(i * s * 0.05, s * 0.02); ctx.quadraticCurveTo(i * s * 0.075, s * 0.14, i * s * 0.045, s * 0.235); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-s * 0.09, s * 0.09); ctx.quadraticCurveTo(0, s * 0.135, s * 0.09, s * 0.09); ctx.stroke();
    ctx.restore();
    // 网圈
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(pa + Math.PI / 2);
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.11, s * 0.036, 0, 0, _TAU);
    ctx.strokeStyle = ink; ctx.lineWidth = s * 0.028; ctx.stroke();
    ctx.strokeStyle = '#ece8da'; ctx.lineWidth = s * 0.016; ctx.stroke();
    ctx.restore();

    // ---- 腿（卡其裤 + 棕靴）----
    for (const [sd, a] of [[-1, 1.76], [1, 1.58]]) {
      const hx0 = sd * s * 0.072, hy0 = -s * 0.40;
      const kx = hx0 + Math.cos(a) * s * 0.20, ky = hy0 + Math.sin(a) * s * 0.20;
      const a2 = a + (sd > 0 ? -0.14 : 0.14);
      const ax = kx + Math.cos(a2) * s * 0.185, ay = ky + Math.sin(a2) * s * 0.185;
      Art.limb(hx0, hy0, a, s * 0.20, s * 0.105, '#cdb68a');
      Art.limb(kx, ky, a2, s * 0.185, s * 0.095, '#c2aa7c');
      // 靴
      ctx.beginPath(); ctx.ellipse(ax + s * 0.032, ay + s * 0.014, s * 0.078, s * 0.042, 0.06, 0, _TAU);
      ctx.fillStyle = '#4a3a2c'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      // 裤脚折边
      ctx.strokeStyle = 'rgba(90,70,40,.5)'; ctx.lineWidth = Math.max(1.2, s * 0.008);
      ctx.beginPath(); ctx.moveTo(kx - s * 0.04, ky + s * 0.16); ctx.lineTo(kx + s * 0.04, ky + s * 0.16); ctx.stroke();
    }

    // ---- 躯干（卡其狩猎装）----
    ctx.beginPath();
    ctx.moveTo(-s * 0.125, -s * 0.705);
    ctx.quadraticCurveTo(-s * 0.175, -s * 0.56, -s * 0.148, -s * 0.40);
    ctx.lineTo(s * 0.142, -s * 0.40);
    ctx.quadraticCurveTo(s * 0.16, -s * 0.55, s * 0.115, -s * 0.705);
    ctx.closePath();
    const tg = ctx.createLinearGradient(-s * 0.16, 0, s * 0.16, 0);
    tg.addColorStop(0, '#e6d4aa'); tg.addColorStop(1, '#c9b384');
    ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 门襟 & 胸袋
    ctx.strokeStyle = 'rgba(92,72,42,.55)'; ctx.lineWidth = Math.max(1.4, s * 0.010);
    ctx.beginPath(); ctx.moveTo(s * 0.028, -s * 0.69); ctx.lineTo(s * 0.032, -s * 0.44); ctx.stroke();
    ctx.strokeRect(s * 0.042, -s * 0.615, s * 0.062, s * 0.055);
    // 皮带 + 扣 + 腰包
    ctx.fillStyle = '#5a4128'; ctx.fillRect(-s * 0.152, -s * 0.452, s * 0.30, s * 0.048);
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.strokeRect(-s * 0.152, -s * 0.452, s * 0.30, s * 0.048);
    ctx.fillStyle = '#d9b24a'; ctx.fillRect(-s * 0.018, -s * 0.443, s * 0.046, s * 0.031);
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.6; ctx.strokeRect(-s * 0.018, -s * 0.443, s * 0.046, s * 0.031);
    Art.rrect(-s * 0.19, -s * 0.425, s * 0.085, s * 0.095, s * 0.022, '#7a5a34');
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; roundRect(-s * 0.19, -s * 0.425, s * 0.085, s * 0.095, s * 0.022); ctx.stroke();

    // ---- 头（大鼻子、小眼睛、木髓盔）----
    const hcx = s * 0.03, hcy = -s * 0.845, hr = s * 0.115;
    // 脖子
    ctx.fillStyle = '#dba878'; ctx.fillRect(-s * 0.025, -s * 0.755, s * 0.085, s * 0.06);
    // 后脑头发
    ctx.beginPath(); ctx.arc(hcx - hr * 0.22, hcy + hr * 0.06, hr * 0.88, Math.PI * 0.5, Math.PI * 1.55);
    ctx.fillStyle = '#4a3626'; ctx.fill();
    // 脸
    ctx.beginPath(); ctx.arc(hcx, hcy, hr, 0, _TAU);
    ctx.fillStyle = '#e9b98a'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 耳
    ctx.beginPath(); ctx.ellipse(hcx - hr * 0.86, hcy + hr * 0.14, hr * 0.20, hr * 0.28, 0, 0, _TAU);
    ctx.fillStyle = '#e2b080'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.85; ctx.stroke();
    // 大鼻子
    ctx.beginPath();
    ctx.moveTo(hcx + hr * 0.72, hcy - hr * 0.08);
    ctx.quadraticCurveTo(hcx + hr * 1.62, hcy + hr * 0.08, hcx + hr * 1.10, hcy + hr * 0.36);
    ctx.quadraticCurveTo(hcx + hr * 0.88, hcy + hr * 0.46, hcx + hr * 0.62, hcy + hr * 0.36);
    ctx.closePath(); ctx.fillStyle = '#e2ac7a'; ctx.fill(); ctx.stroke();
    // 眼、眉、嘴
    if (ouch) {
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.8, hr * 0.11); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(hcx + hr * 0.20, hcy - hr * 0.16); ctx.lineTo(hcx + hr * 0.50, hcy - hr * 0.04); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(hcx + hr * 0.40, hcy - hr * 0.08, hr * 0.10, hr * 0.16, 0, 0, _TAU);
      ctx.fillStyle = ink; ctx.fill();
    }
    ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = Math.max(2, hr * 0.13); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hcx + hr * 0.16, hcy - hr * 0.34); ctx.lineTo(hcx + hr * 0.64, hcy - hr * 0.30); ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.6, hr * 0.09);
    ctx.beginPath(); ctx.moveTo(hcx + hr * 0.46, hcy + hr * 0.52); ctx.lineTo(hcx + hr * 0.78, hcy + hr * 0.46); ctx.stroke();
    ctx.lineCap = 'butt';
    // 探险头盔（木髓帽）
    ctx.beginPath();
    ctx.moveTo(hcx - hr * 1.18, hcy - hr * 0.50);
    ctx.quadraticCurveTo(hcx - hr * 1.30, hcy - hr * 1.42, hcx - hr * 0.05, hcy - hr * 1.48);
    ctx.quadraticCurveTo(hcx + hr * 1.24, hcy - hr * 1.42, hcx + hr * 1.22, hcy - hr * 0.52);
    ctx.closePath();
    const hg = ctx.createLinearGradient(0, hcy - hr * 1.45, 0, hcy - hr * 0.5);
    hg.addColorStop(0, '#efe2c0'); hg.addColorStop(1, '#cfba8e');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 帽带
    ctx.strokeStyle = '#6a7650'; ctx.lineWidth = hr * 0.22;
    ctx.beginPath(); ctx.moveTo(hcx - hr * 1.16, hcy - hr * 0.72); ctx.quadraticCurveTo(hcx, hcy - hr * 0.56, hcx + hr * 1.20, hcy - hr * 0.74); ctx.stroke();
    // 帽檐
    ctx.beginPath(); ctx.ellipse(hcx + hr * 0.06, hcy - hr * 0.56, hr * 1.66, hr * 0.30, -0.03, 0, _TAU);
    ctx.fillStyle = '#ddca9e'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();

    // ---- 右臂（近侧，握杆随挥动）----
    const hxHand = sx + Math.cos(pa) * Lp * 0.40, hyHand = sy + Math.sin(pa) * Lp * 0.40;
    const shx = s * 0.085, shy = -s * 0.655;
    const ex = (shx + hxHand) / 2 + s * 0.03, ey = (shy + hyHand) / 2 + s * 0.065;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = ink; ctx.lineWidth = s * 0.092 + Math.max(3, s * 0.03);
    ctx.beginPath(); ctx.moveTo(shx, shy); ctx.lineTo(ex, ey); ctx.lineTo(hxHand, hyHand); ctx.stroke();
    ctx.strokeStyle = '#d3bd90'; ctx.lineWidth = s * 0.092;
    ctx.beginPath(); ctx.moveTo(shx, shy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = '#e6b989'; ctx.lineWidth = s * 0.070;
    ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(hxHand, hyHand); ctx.stroke();
    ctx.lineCap = 'butt'; ctx.lineJoin = 'miter';
    // 握杆的手
    ctx.beginPath(); ctx.arc(hxHand, hyHand, s * 0.046, 0, _TAU);
    ctx.fillStyle = '#e8b888'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.restore();
  }

  // —— 吃棒棒糖的小女孩（黄帽黄裙）——
  function girl(x, gy, s, o) {
    o = o || {};
    const bob = o.bob || 0;
    const ink = INK, lw = Math.max(2, s * 0.018);
    Art.shadow(x, gy + s * 0.01, s * 0.20, 0.22);
    ctx.save();
    ctx.translate(x, gy - bob * s * 0.02);
    // 腿 + 鞋
    for (const sd of [-1, 1]) {
      Art.limb(sd * s * 0.06, -s * 0.30, 1.62, s * 0.14, s * 0.058, '#f2bd90');
      ctx.beginPath(); ctx.ellipse(sd * s * 0.065 + s * 0.015, -s * 0.016, s * 0.058, s * 0.032, 0.05, 0, _TAU);
      ctx.fillStyle = '#6b4a2c'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    }
    // 裙子
    ctx.beginPath();
    ctx.moveTo(-s * 0.088, -s * 0.56);
    ctx.quadraticCurveTo(-s * 0.10, -s * 0.42, -s * 0.16, -s * 0.245);
    ctx.quadraticCurveTo(0, -s * 0.195, s * 0.16, -s * 0.245);
    ctx.quadraticCurveTo(s * 0.10, -s * 0.42, s * 0.088, -s * 0.56);
    ctx.closePath();
    const dg = ctx.createLinearGradient(0, -s * 0.56, 0, -s * 0.22);
    dg.addColorStop(0, '#ffd54e'); dg.addColorStop(0.6, '#f6b52e'); dg.addColorStop(1, '#e3941c');
    ctx.fillStyle = dg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.72)'; ctx.lineWidth = s * 0.022;
    ctx.beginPath(); ctx.moveTo(-s * 0.138, -s * 0.285); ctx.quadraticCurveTo(0, -s * 0.245, s * 0.138, -s * 0.285); ctx.stroke();
    // 左臂（背在身后侧）
    Art.limb(-s * 0.075, -s * 0.555, 2.1, s * 0.13, s * 0.05, '#f2bd90');
    // 头
    const hcy = -s * 0.72, hr = s * 0.11;
    // 头发（蘑菇头）
    ctx.beginPath(); ctx.arc(0, hcy + hr * 0.06, hr * 1.14, Math.PI * 0.86, Math.PI * 2.14);
    ctx.quadraticCurveTo(hr * 0.92, hcy + hr * 1.28, hr * 0.22, hcy + hr * 0.96);
    ctx.lineTo(-hr * 0.26, hcy + hr * 0.96);
    ctx.quadraticCurveTo(-hr * 0.94, hcy + hr * 1.26, -hr * 1.10, hcy + hr * 0.30);
    ctx.closePath(); ctx.fillStyle = '#5c3c26'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 脸
    ctx.beginPath(); ctx.arc(0, hcy, hr, 0, _TAU);
    ctx.fillStyle = '#f8cba2'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 五官（朝右看）
    for (const ex of [-hr * 0.05, hr * 0.46]) {
      ctx.beginPath(); ctx.ellipse(ex, hcy + hr * 0.06, hr * 0.09, hr * 0.15, 0, 0, _TAU);
      ctx.fillStyle = ink; ctx.fill();
    }
    ctx.fillStyle = 'rgba(255,120,120,.38)';
    ctx.beginPath(); ctx.ellipse(hr * 0.02, hcy + hr * 0.42, hr * 0.2, hr * 0.11, 0, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hr * 0.6, hcy + hr * 0.4, hr * 0.18, hr * 0.1, 0, 0, _TAU); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.6, hr * 0.09); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(hr * 0.24, hcy + hr * 0.34, hr * 0.18, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.lineCap = 'butt';
    // 黄色渔夫帽
    ctx.beginPath();
    ctx.moveTo(-hr * 0.98, hcy - hr * 0.24);
    ctx.quadraticCurveTo(-hr * 1.02, hcy - hr * 1.26, 0, hcy - hr * 1.30);
    ctx.quadraticCurveTo(hr * 1.02, hcy - hr * 1.26, hr * 0.98, hcy - hr * 0.24);
    ctx.closePath();
    const hg = ctx.createLinearGradient(0, hcy - hr * 1.3, 0, hcy - hr * 0.2);
    hg.addColorStop(0, '#ffd95c'); hg.addColorStop(1, '#e2a524');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, hcy - hr * 0.22, hr * 1.62, hr * 0.34, 0, 0, _TAU);
    ctx.fillStyle = '#f6c236'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 棒棒糖（右手举在身前）
    const lx = s * 0.115, ly = -s * 0.505, lr = s * 0.088;
    ctx.strokeStyle = '#f4f0e6'; ctx.lineWidth = Math.max(3, s * 0.024); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(s * 0.04, -s * 0.40); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.2, s * 0.008);
    ctx.beginPath(); ctx.moveTo(s * 0.04, -s * 0.40); ctx.lineTo(lx, ly); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.arc(lx, ly, lr, 0, _TAU);
    ctx.fillStyle = '#ff7fb0'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 糖面旋纹
    ctx.strokeStyle = '#fff3f8'; ctx.lineWidth = Math.max(2, s * 0.018); ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 26; i++) {
      const a = i * 0.42, rr = lr * 0.82 * (1 - i / 30);
      const px = lx + Math.cos(a) * rr, py = ly + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.lineCap = 'butt';
    // 握糖的手
    ctx.beginPath(); ctx.arc(s * 0.055, -s * 0.42, s * 0.042, 0, _TAU);
    ctx.fillStyle = '#f8cba2'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    ctx.restore();
  }

  function blade(x, baseY, h, lean, w, col) {
    ctx.beginPath();
    ctx.moveTo(x - w / 2, baseY);
    ctx.quadraticCurveTo(x - w * 0.2 + lean * 0.4, baseY - h * 0.6, x + lean, baseY - h);
    ctx.quadraticCurveTo(x + w * 0.7 + lean * 0.5, baseY - h * 0.5, x + w / 2, baseY);
    ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
  }

  function scenery(t, gy) {
    // 雾霭天空
    const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
    sky.addColorStop(0, '#b4c8bb'); sky.addColorStop(0.55, '#a3baa8'); sky.addColorStop(1, '#93ad9a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.62);
    const sun = ctx.createRadialGradient(W * 0.24, H * 0.10, 10, W * 0.24, H * 0.10, W * 0.45);
    sun.addColorStop(0, 'rgba(255,255,240,.42)'); sun.addColorStop(1, 'rgba(255,255,240,0)');
    ctx.fillStyle = sun; ctx.fillRect(0, 0, W, H * 0.6);

    // 远山（三层，越近越深）
    const hill = (baseY, amp, f1, f2, off, col) => {
      ctx.beginPath(); ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 12) {
        const q = x / W;
        const y = baseY + Math.sin(q * f1 + off) * amp + Math.sin(q * f2 + off * 1.7) * amp * 0.45;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    };
    hill(H * 0.505, H * 0.022, 2.6, 7.3, 0.4, '#9cb3a0');
    hill(H * 0.54, H * 0.026, 3.4, 5.9, 2.1, '#8aa691');
    hill(H * 0.585, H * 0.030, 2.2, 6.4, 4.2, '#75957e');

    // 中景草甸
    const mg = ctx.createLinearGradient(0, H * 0.60, 0, H);
    mg.addColorStop(0, '#5c8a63'); mg.addColorStop(0.45, '#43705a'); mg.addColorStop(1, '#223f2f');
    ctx.fillStyle = mg; ctx.fillRect(0, H * 0.59, W, H * 0.41);

    // 中景起伏草带
    ctx.fillStyle = '#3c6650';
    ctx.beginPath(); ctx.moveTo(0, H * 0.72);
    for (let x = 0; x <= W; x += 10) {
      const q = x / W;
      ctx.lineTo(x, H * 0.705 + Math.sin(q * 9 + 1.3) * H * 0.012 + Math.sin(q * 23 + 0.4) * H * 0.006);
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

    // 远处草丛（小剪影，随风轻摆）
    for (let i = 0; i < 46; i++) {
      const bx = rnd(i) * W;
      const by = H * (0.70 + rnd(i + 50) * 0.07);
      const bh = H * (0.022 + rnd(i + 99) * 0.03);
      const sway = Math.sin(t * 1.5 + i) * H * 0.004;
      ctx.fillStyle = i % 3 === 0 ? '#2f5544' : '#355e49';
      blade(bx, by + bh * 0.3, bh, sway + (i % 2 ? 1 : -1) * bh * 0.18, H * 0.012, ctx.fillStyle);
    }

    // 角色脚下的浅色空地
    const clear = ctx.createRadialGradient(W * 0.42, gy + H * 0.01, 10, W * 0.42, gy + H * 0.01, W * 0.34);
    clear.addColorStop(0, 'rgba(46,82,56,.0)');
    ctx.fillStyle = 'rgba(52,92,62,.55)';
    ctx.beginPath(); ctx.ellipse(W * 0.43, gy + H * 0.025, W * 0.30, H * 0.05, 0, 0, _TAU); ctx.fill();

    // 中前景深草带（在角色身后的高草）
    for (let i = 0; i < 64; i++) {
      const bx = (i / 64) * W + (rnd(i + 300) - 0.5) * W * 0.02;
      const edge = Math.abs(bx / W - 0.44) * 1.6;
      const bh = H * (0.045 + rnd(i + 200) * 0.06) * (0.7 + Math.min(1.1, edge));
      const by = H * 0.90 + rnd(i + 400) * H * 0.05;
      const sway = Math.sin(t * 1.7 + i * 0.7) * H * 0.006;
      const col = i % 4 === 0 ? '#3a6a4c' : (i % 4 === 1 ? '#2a5140' : '#214434');
      blade(bx, by, bh, sway + (rnd(i + 500) - 0.5) * bh * 0.4, H * 0.016, col);
    }
  }

  function frontGrass(t) {
    // 最前景草叶（左右两角更高，中间压低不挡脚）
    for (let i = 0; i < 44; i++) {
      const bx = (i / 43) * W + (rnd(i + 700) - 0.5) * W * 0.03;
      const dc = Math.min(1, Math.abs(bx / W - 0.46) * 1.5);
      const bh = H * (0.045 + rnd(i + 730) * 0.05) * (0.5 + dc * 1.15);
      const by = H + H * 0.01;
      const sway = Math.sin(t * 1.9 + i * 0.6) * H * 0.008 * (0.5 + dc);
      const col = i % 5 === 0 ? '#497a52' : (i % 3 === 0 ? '#1e3c2c' : '#162f24');
      blade(bx, by, bh, sway + (rnd(i + 760) - 0.5) * bh * 0.5, H * 0.020, col);
    }
    // 左下角浅色长草（对应原版左下亮草叶）
    for (let i = 0; i < 7; i++) {
      const bx = W * (0.02 + i * 0.022);
      const bh = H * (0.15 + rnd(i + 800) * 0.06);
      const sway = Math.sin(t * 1.6 + i * 1.1) * H * 0.012;
      blade(bx, H + 4, bh, sway + H * 0.03, H * 0.022, i % 2 ? '#5a8c5c' : '#4a7c52');
    }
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
      const gy = GY(), px = PX(), tx = TX(), ty = TY();
      const r = st.runtime;
      const bp = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : 0;
      const zoom = bp >= 20 ? 1 + Math.min(0.07, (bp - 20) * 0.018) : 1;
      const bs = st.beatSec || BS;
      const beatBob = Math.sin(bp * Math.PI * 2);

      Art.camera(zoom, tx - W * 0.04, ty + H * 0.08, () => {
        scenery(t, gy);

        // —— 玩家：狩猎人 ——
        const ps = H * 0.41;
        const sp = (t - r.swingT) / 0.30;
        const swing = (sp >= 0 && sp <= 1) ? Math.sin(sp * Math.PI) : 0;
        const hunterX = px - swing * W * 0.012;
        hunter(hunterX, gy, ps, { swing, ouch: r.ouch > 0 });
        // 标签（原版「あなた」位置）
        ctx.font = `bold ${Math.round(H * 0.040)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(4, H * 0.008); ctx.strokeStyle = 'rgba(20,40,26,.72)';
        ctx.lineJoin = 'round';
        ctx.strokeText('你', px, gy + H * 0.058); ctx.fillStyle = '#ffffff';
        ctx.fillText('你', px, gy + H * 0.058);
        ctx.lineJoin = 'miter';

        // —— 吃糖的小女孩（站在左侧，悠闲晃悠）——
        girl(px - W * 0.165, gy + H * 0.036, H * 0.315, { bob: beatBob });

        // —— 挥网弧光 ——
        if (sp >= 0 && sp <= 1) {
          ctx.save();
          ctx.globalAlpha = 1 - sp;
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = H * 0.018; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.arc(px + ps * 0.04, gy - ps * 0.60, ps * (0.40 + sp * 0.22), -1.9 + sp * 1.1, -0.35 + sp * 1.1);
          ctx.stroke();
          ctx.globalAlpha = (1 - sp) * 0.5;
          ctx.lineWidth = H * 0.008;
          ctx.beginPath();
          ctx.arc(px + ps * 0.04, gy - ps * 0.60, ps * (0.48 + sp * 0.22), -1.8 + sp * 1.1, -0.45 + sp * 1.1);
          ctx.stroke();
          ctx.restore();
          ctx.lineCap = 'butt';
        }

        // —— 飞来的虫子 ——
        if (st.phase === 'playing') {
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            const k = (c.t - t) / c.pre;
            if (k > 1 || k < 0) continue;
            const p = 1 - k;
            if (c.tag === 'butterfly') {
              const x = W * 1.04 + (tx - W * 1.04) * p;
              const y = H * 0.17 + (ty - H * 0.17) * p + Math.sin(p * Math.PI * 3) * H * 0.06;
              const beatsLeft = (c.t - t) / bs;
              const wf = 0.28 + 0.72 * Math.abs(Math.cos(Math.PI * beatsLeft));
              butterfly(x, y, H * 0.052, wf, Math.cos(p * Math.PI * 3) * 0.22);
              // meep 声波提示（整数拍时）
              const frac = Math.abs(beatsLeft - Math.round(beatsLeft));
              if (beatsLeft >= -0.1 && frac < 0.18) {
                const a = 1 - frac / 0.18;
                ctx.save(); ctx.globalAlpha = a * 0.9;
                ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(x, y, H * 0.07 + (1 - a) * H * 0.04, -0.9, 0.5); ctx.stroke();
                ctx.beginPath(); ctx.arc(x, y, H * 0.09 + (1 - a) * H * 0.04, -0.8, 0.4); ctx.stroke();
                ctx.font = `bold ${Math.round(H * 0.034)}px sans-serif`;
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(70,30,50,.75)';
                ctx.strokeText('meep!', x, y - H * 0.085); ctx.fillStyle = '#fff3a8';
                ctx.fillText('meep!', x, y - H * 0.085);
                ctx.restore();
              }
            } else if (c.tag === 'grass') {
              const x = W * 1.04 + (tx - W * 1.04) * p;
              const yy = (gy - H * 0.06) + (ty - (gy - H * 0.06)) * p - Math.sin(p * Math.PI) * H * 0.42;
              grasshopper(x, yy, H * 0.055, -0.55 + p * 1.35);
            } else {
              // 蜻蜓：直线冲刺 → 急停悬停 → 数 4 拍
              const rush = Math.min(1, p / 0.30);
              const hoverX = tx + W * 0.01, hoverY = ty - H * 0.02;
              const hx = W * 1.06 + (hoverX - W * 1.06) * (1 - Math.pow(1 - rush, 2));
              const hy = H * 0.24 + (hoverY - H * 0.24) * rush + (rush >= 1 ? Math.sin(t * 7) * H * 0.010 : 0);
              dragonfly(hx, hy, H * 0.046, t, rush < 1);
              if (rush >= 1) {
                // 弱计数：4 个半透明小点，每过一拍亮一个
                const stopT = c.t - c.pre * 0.70;
                const cnt = Math.max(0, Math.min(4, Math.floor((t - stopT) / bs) + 1));
                for (let i = 0; i < 4; i++) {
                  const dx = hx + (i - 1.5) * H * 0.042;
                  ctx.beginPath(); ctx.arc(dx, hy + H * 0.095, H * 0.012, 0, _TAU);
                  ctx.fillStyle = i < cnt ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.28)';
                  ctx.fill();
                  ctx.strokeStyle = 'rgba(20,50,80,.45)'; ctx.lineWidth = 2; ctx.stroke();
                }
              }
            }
          }
        }

        // 捕获反馈
        for (const f of r.bits) {
          const p = (t - f.t) / 0.45;
          ctx.globalAlpha = 1 - p;
          Art.ring(tx, ty, H * 0.045 + p * H * 0.09, '#ffe066', 4);
          for (let i = 0; i < 5; i++) {
            const a = i * 1.2566 + 0.4;
            Art.circle(tx + Math.cos(a) * p * H * 0.10, ty + Math.sin(a) * p * H * 0.10, H * 0.012 * (1 - p * 0.5), '#fff6c0');
          }
          ctx.globalAlpha = 1;
        }

        frontGrass(t);

        if (r.ouch > 0) {
          ctx.font = `bold ${Math.round(H * 0.050)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(4, H * 0.009); ctx.strokeStyle = 'rgba(255,255,255,.9)';
          ctx.strokeText('没抓到！', px, H * 0.14);
          ctx.fillStyle = '#ff5555';
          ctx.fillText('没抓到！', px, H * 0.14);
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
