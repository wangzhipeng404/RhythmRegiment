//  5-3 轻轻接住 Yum-Bot Simulator
//  原版《プリン》构图：暗色厂房 + 吊顶压头 + 白瓷砖传送带；左侧白色分拣机，
//  右侧青绿大机器人伸出白手掌接布丁，坏家伙用激光眼击落。
//  好布丁 yum 后两声 beep 数两拍轻放；坏家伙 nasty 后一声 beep 一拍后击落。
const KitSoftcatch = (function () {
  const BPM = 108, BS = 60 / BPM;
  const P = [], SOUNDS = [];
  const TYPES = ['good', 'bad', 'good', 'good', 'bad', 'good', 'bad', 'good'];
  TYPES.forEach((ty, i) => {
    const s = i * 5;
    if (ty === 'good') {
      SOUNDS.push({ b: s, s: 'yum' }, { b: s + 1, s: 'beep2' }, { b: s + 2, s: 'beep2' });
      P.push({ beat: s + 3, kind: 'tap', pre: 3 * BS, tag: 'good' });
    } else {
      SOUNDS.push({ b: s, s: 'nasty' }, { b: s + 1, s: 'beep2' });
      P.push({ beat: s + 2, kind: 'tap', pre: 2 * BS, tag: 'bad' });
    }
  });
  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 5], [1, 7], [2, 5], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];
  const GY = () => H * 0.82;
  const RX = () => W * 0.775;                 // 机器人中轴
  const PALM = () => ({ x: W * 0.475, y: H * 0.482 });   // 左手掌中心
  const GOOD_T = () => ({ x: W * 0.475, y: H * 0.405 }); // 好布丁落点（掌心上方）
  const BAD_T = () => ({ x: W * 0.66, y: H * 0.42 });    // 坏家伙被激光击落的点

  // —— 胶囊（带墨线描边）——
  function bone(x1, y1, x2, y2, w, col, ink, lw) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink; ctx.lineWidth = w + lw * 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.lineCap = 'butt';
  }

  // —— 好布丁：紫盖→青柠渐变的布丁杯，大白眼里全是期待 ——
  function puddingGood(x, y, r, o) {
    o = o || {};
    const ink = '#2a2030', lw = Math.max(1.6, r * 0.055);
    ctx.save();
    ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
    const top = -r * 0.52, bot = r * 0.68, tw = r * 0.64, bw = r * 0.86;
    ctx.beginPath();
    ctx.moveTo(-tw, top + r * 0.14);
    ctx.quadraticCurveTo(-tw, top, -tw + r * 0.16, top);
    ctx.lineTo(tw - r * 0.16, top);
    ctx.quadraticCurveTo(tw, top, tw, top + r * 0.14);
    ctx.lineTo(bw, bot - r * 0.18);
    ctx.quadraticCurveTo(bw, bot, bw - r * 0.20, bot);
    ctx.lineTo(-bw + r * 0.20, bot);
    ctx.quadraticCurveTo(-bw, bot, -bw, bot - r * 0.18);
    ctx.closePath();
    const g = ctx.createLinearGradient(0, top, 0, bot);
    g.addColorStop(0, '#8a34cc'); g.addColorStop(0.22, '#b03ad6');
    g.addColorStop(0.33, '#d24fd0'); g.addColorStop(0.40, '#c4e24e');
    g.addColorStop(0.72, '#c9ee5c'); g.addColorStop(1, '#eaf87c');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 高光条（裁在杯形里）
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.30)';
    ctx.beginPath(); ctx.ellipse(-r * 0.46, r * 0.08, r * 0.13, r * 0.56, 0.06, 0, _TAU); ctx.fill();
    ctx.fillStyle = 'rgba(40,20,60,.14)';
    ctx.beginPath(); ctx.ellipse(r * 0.62, r * 0.26, r * 0.16, r * 0.62, 0.05, 0, _TAU); ctx.fill();
    ctx.restore();
    // 大白眼（看向右边机器人）
    const ey = r * 0.02;
    for (const sd of [-1, 1]) {
      const ex = sd * r * 0.33;
      ctx.beginPath(); ctx.ellipse(ex, ey, r * 0.24, r * 0.27, 0, 0, _TAU);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(ex + r * 0.07, ey - r * 0.03, r * 0.085, r * 0.12, 0, 0, _TAU);
      ctx.fillStyle = '#1a1420'; ctx.fill();
      ctx.beginPath(); ctx.arc(ex + r * 0.045, ey - r * 0.08, r * 0.032, 0, _TAU);
      ctx.fillStyle = '#fff'; ctx.fill();
    }
    // 小嘴 + 腮红
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, r * 0.25, r * 0.105, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.fillStyle = 'rgba(255,120,170,.35)';
    ctx.beginPath(); ctx.ellipse(-r * 0.60, r * 0.24, r * 0.085, r * 0.05, 0, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(r * 0.60, r * 0.24, r * 0.085, r * 0.05, 0, 0, _TAU); ctx.fill();
    ctx.restore();
  }

  // —— 坏家伙：紫刺球，黄底凶眼 + 倒八眉 + 锯齿嘴 ——
  function puddingBad(x, y, r, o) {
    o = o || {};
    const ink = '#1c1330', lw = Math.max(1.6, r * 0.055);
    ctx.save();
    ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot);
    // 锥形尖刺
    for (let i = 0; i < 10; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 5 + 0.31);
      ctx.beginPath();
      ctx.moveTo(r * 0.58, -r * 0.16); ctx.lineTo(r * 1.20, 0); ctx.lineTo(r * 0.58, r * 0.16);
      ctx.closePath();
      ctx.fillStyle = '#5a3290'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
      ctx.restore();
    }
    // 球体
    const g = ctx.createRadialGradient(-r * 0.22, -r * 0.24, r * 0.08, 0, 0, r * 0.85);
    g.addColorStop(0, '#d4aaf8'); g.addColorStop(0.55, '#9658dc'); g.addColorStop(1, '#5f339f');
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.74, r * 0.72, 0, 0, _TAU);
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-r * 0.30, -r * 0.34, r * 0.20, r * 0.10, -0.5, 0, _TAU);
    ctx.fillStyle = 'rgba(255,255,255,.34)'; ctx.fill();
    // 凶眼
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(sd * r * 0.27, -r * 0.06, r * 0.17, r * 0.15, 0, 0, _TAU);
      ctx.fillStyle = '#ffe066'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(sd * r * 0.23, -r * 0.04, r * 0.06, 0, _TAU); ctx.fillStyle = ink; ctx.fill();
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sd * r * 0.46, -r * 0.36); ctx.lineTo(sd * r * 0.10, -r * 0.22);
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.15; ctx.stroke(); ctx.lineCap = 'butt';
    }
    // 锯齿嘴
    ctx.beginPath();
    ctx.moveTo(-r * 0.30, r * 0.24);
    ctx.lineTo(-r * 0.17, r * 0.37); ctx.lineTo(-r * 0.05, r * 0.26); ctx.lineTo(r * 0.09, r * 0.39);
    ctx.lineTo(r * 0.19, r * 0.27); ctx.lineTo(r * 0.31, r * 0.34);
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }

  // —— 吊顶压头（截锥 + 正面锯齿裂纹）——
  function pressHead(x, w, h, colA, colB, crack, handle) {
    if (handle) {
      // 顶部吊环/把手
      ctx.fillStyle = '#20242c';
      ctx.beginPath(); ctx.ellipse(x, 4, w * 0.30, h * 0.085, 0, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, 2, w * 0.16, h * 0.05, 0, Math.PI, _TAU); ctx.fillStyle = '#0c0f15'; ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(x - w * 0.30, -6);
    ctx.lineTo(x + w * 0.30, -6);
    ctx.lineTo(x + w * 0.50, h - 12);
    ctx.quadraticCurveTo(x + w * 0.50, h, x + w * 0.36, h);
    ctx.lineTo(x - w * 0.36, h);
    ctx.quadraticCurveTo(x - w * 0.50, h, x - w * 0.50, h - 12);
    ctx.closePath();
    const g = ctx.createLinearGradient(x - w * 0.5, 0, x + w * 0.5, 0);
    g.addColorStop(0, colA); g.addColorStop(0.5, colB); g.addColorStop(1, colA);
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = 'rgba(6,8,14,.85)'; ctx.lineWidth = 2.6; ctx.stroke();
    if (crack) {
      ctx.strokeStyle = 'rgba(44,50,64,.72)'; ctx.lineWidth = Math.max(2.5, w * 0.06); ctx.lineJoin = 'miter';
      const y0 = h * 0.16, y1 = h * 0.92, amp = w * 0.085;
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x + amp, y0 + (y1 - y0) * 0.22);
      ctx.lineTo(x - amp, y0 + (y1 - y0) * 0.44);
      ctx.lineTo(x + amp, y0 + (y1 - y0) * 0.66);
      ctx.lineTo(x - amp, y0 + (y1 - y0) * 0.86);
      ctx.lineTo(x, y1);
      ctx.stroke();
    }
  }

  // —— 厂房后墙 + 远处机械剪影 + 吊顶压头排 ——
  function factoryBack(t) {
    // 背墙：深蓝灰
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.84);
    g.addColorStop(0, '#131824');
    g.addColorStop(0.34, '#1c2334');
    g.addColorStop(0.62, '#111622');
    g.addColorStop(1, '#0a0e16');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 远处机械剪影（一条暗色机器带）
    const ledge = H * 0.312;
    ctx.fillStyle = '#0a0e16';
    for (let i = 0; i < 11; i++) {
      const bx = W * (0.015 + i * 0.093) + (i % 3) * W * 0.012;
      const bw = W * (0.048 + (i * 7 % 4) * 0.012);
      const bh = H * (0.045 + (i * 5 % 4) * 0.02);
      ctx.fillRect(bx, ledge - bh, bw, bh);
      if (i % 2 === 0) { ctx.beginPath(); ctx.arc(bx + bw / 2, ledge - bh, bw * 0.42, Math.PI, _TAU); ctx.fill(); }
    }
    ctx.fillRect(0, ledge, W, H * 0.012);
    // 左后方管道
    ctx.fillStyle = '#0c111a';
    ctx.fillRect(W * 0.03, ledge - H * 0.26, W * 0.018, H * 0.26 * 0.82);
    ctx.fillRect(W * 0.115, ledge - H * 0.20, W * 0.012, H * 0.20 * 0.8);
    ctx.fillRect(W * 0.225, ledge - H * 0.24, W * 0.016, H * 0.24 * 0.86);
    // 顶梁
    ctx.fillStyle = '#0a0d14';
    ctx.fillRect(0, 0, W, H * 0.05);
    // 后排小压头剪影
    for (let i = 0; i < 14; i++) {
      const x = W * (0.035 + i * 0.072) + (i % 2) * W * 0.018;
      pressHead(x, W * 0.046, H * (0.085 + (i % 3) * 0.02), '#1f2530', '#151a23', false, false);
    }
    // 前排亮灰压头（近大远小，中间偏左的一只带吊环）
    pressHead(W * 0.455, W * 0.094, H * 0.165, '#979ca6', '#c9ced6', true, true);
    // 吊着它的链条/暗块
    ctx.fillStyle = '#0c0f16';
    ctx.fillRect(W * 0.455 - W * 0.012, H * 0.145, W * 0.024, H * 0.055);
    pressHead(W * 0.625, W * 0.082, H * 0.150, '#8d939e', '#c2c7d0', true, false);
    pressHead(W * 0.745, W * 0.078, H * 0.142, '#858b96', '#b8bdc6', true, false);
    pressHead(W * 0.855, W * 0.074, H * 0.136, '#7e848f', '#aeb3bc', true, false);
    pressHead(W * 0.955, W * 0.070, H * 0.130, '#787e89', '#a6abb4', true, false);
    // 吊顶下的阴影
    const sg = ctx.createLinearGradient(0, 0, 0, H * 0.16);
    sg.addColorStop(0, 'rgba(0,0,0,.42)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.fillRect(0, 0, W, H * 0.16);
  }

  // —— 白色分拣机（左侧：圆角白罩 + 大黑屏 + 立杆）——
  function sorter(x, beltY, s, t, pulse) {
    const ink = '#0b0e15', lw = Math.max(2.2, s * 0.018);
    // 立杆
    const pg = ctx.createLinearGradient(x - s * 0.1, 0, x + s * 0.1, 0);
    pg.addColorStop(0, '#e3e6ec'); pg.addColorStop(0.55, '#b9bfca'); pg.addColorStop(1, '#7f8794');
    ctx.fillStyle = pg;
    ctx.fillRect(x - s * 0.095, H * 0.66, s * 0.19, beltY - H * 0.66 + 2);
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
    ctx.strokeRect(x - s * 0.095, H * 0.66, s * 0.19, beltY - H * 0.66 + 2);
    // 机罩（圆角方壳，面向右前）
    const hy = H * 0.585;
    roundRect(x - s * 0.48, hy - s * 0.50, s * 0.94, s * 0.92, s * 0.34);
    const hg = ctx.createLinearGradient(x - s * 0.48, 0, x + s * 0.46, 0);
    hg.addColorStop(0, '#fbfcfd'); hg.addColorStop(0.55, '#dfe3e9'); hg.addColorStop(1, '#aab1bd');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 罩面高光
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = lw * 1.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x - s * 0.06, hy - s * 0.06, s * 0.36, Math.PI * 1.08, Math.PI * 1.42); ctx.stroke();
    ctx.lineCap = 'butt';
    // 大黑屏（朝右的椭圆脸）
    const sx = x + s * 0.05, sy = hy - s * 0.07;
    ctx.beginPath(); ctx.ellipse(sx, sy, s * 0.305, s * 0.36, 0.06, 0, _TAU);
    ctx.fillStyle = '#11151d'; ctx.fill();
    ctx.strokeStyle = '#05070b'; ctx.lineWidth = lw * 1.1; ctx.stroke();
    // 屏内反光
    ctx.beginPath(); ctx.ellipse(sx - s * 0.08, sy - s * 0.16, s * 0.10, s * 0.14, 0.4, 0, _TAU);
    ctx.fillStyle = 'rgba(255,255,255,.07)'; ctx.fill();
    // 发声脉冲环
    if (pulse > 0) {
      ctx.save();
      ctx.globalAlpha = pulse * 0.8;
      ctx.strokeStyle = '#9be8ff'; ctx.lineWidth = lw * 1.4;
      ctx.beginPath(); ctx.ellipse(sx, sy, s * (0.31 + (1 - pulse) * 0.14), s * (0.365 + (1 - pulse) * 0.15), 0.06, 0, _TAU); ctx.stroke();
      ctx.restore();
    }
    // 右下小标（L 形角标）
    ctx.strokeStyle = '#9aa1ad'; ctx.lineWidth = lw * 0.9; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x + s * 0.10, hy + s * 0.24); ctx.lineTo(x + s * 0.10, hy + s * 0.33); ctx.lineTo(x + s * 0.20, hy + s * 0.33);
    ctx.stroke();
  }

  // —— 传送带（白瓷砖，透视，随拍向镜头滚动）——
  function belt(gy, t) {
    const by = gy - H * 0.02;
    const g = ctx.createLinearGradient(0, by, 0, H);
    g.addColorStop(0, '#f3f5f8'); g.addColorStop(0.55, '#dde1e8'); g.addColorStop(1, '#bcc2cd');
    ctx.fillStyle = g; ctx.fillRect(0, by, W, H - by);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, by, W, H - by); ctx.clip();
    // 纵向砖缝（向远处收）
    ctx.strokeStyle = 'rgba(118,128,146,.5)'; ctx.lineWidth = 2.2;
    for (let i = 0; i <= 8; i++) {
      const xn = i / 8, xt = 0.5 + (xn - 0.5) * 0.74;
      ctx.beginPath(); ctx.moveTo(W * xt, by); ctx.lineTo(W * xn, H); ctx.stroke();
    }
    // 横向砖缝（随时间向近处滚动）
    const scroll = (t * 0.22) % 1;
    for (let i = -1; i < 6; i++) {
      const q = (i + scroll) / 5;
      if (q < 0.02) continue;
      const y = by + (H - by) * q * q;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.restore();
    // 带子前缘暗影 + 顶边墨线
    ctx.strokeStyle = '#0b0e15'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, by); ctx.lineTo(W, by); ctx.stroke();
    // 带上的碎布丁装饰
    ctx.fillStyle = '#b57a3c';
    ctx.beginPath(); ctx.ellipse(W * 0.085, H * 0.875, W * 0.028, H * 0.016, 0.1, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(W * 0.105, H * 0.892, W * 0.014, H * 0.009, 0, 0, _TAU); ctx.fill();
    ctx.fillStyle = 'rgba(90,50,160,.55)';
    ctx.beginPath(); ctx.ellipse(W * 0.012, H * 0.845, W * 0.022, H * 0.012, 0, 0, _TAU); ctx.fill();
  }

  // —— 接住布丁的大机器人（玩家：青绿躯干 + 棕顶白脸 + 伸出的白手掌）——
  function robot(t, o) {
    o = o || {};
    const ink = INK, lw = Math.max(2.4, H * 0.0062);
    const rx = RX();
    const shY = H * 0.478;
    const dip = o.dip || 0;
    const firing = o.firing;
    const p = PALM();
    const px = p.x, py = p.y - dip;

    // —— 右臂（画面右，垂向控制台）——
    bone(rx + W * 0.118, shY, rx + W * 0.178, shY + H * 0.085, H * 0.048, '#e6e2da', ink, lw);
    bone(rx + W * 0.178, shY + H * 0.085, rx + W * 0.172, shY + H * 0.175, H * 0.044, '#d9d5cc', ink, lw);
    ctx.beginPath(); ctx.arc(rx + W * 0.178, shY + H * 0.085, H * 0.030, 0, _TAU);
    ctx.fillStyle = '#c2beb4'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    ctx.beginPath(); ctx.arc(rx + W * 0.172, shY + H * 0.175, H * 0.034, 0, _TAU);
    ctx.fillStyle = '#b5b1a7'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();

    // —— 躯干 ——
    ctx.beginPath();
    ctx.moveTo(rx - W * 0.094, shY - H * 0.004);
    ctx.quadraticCurveTo(rx - W * 0.118, shY + H * 0.10, rx - W * 0.100, H * 0.82);
    ctx.lineTo(rx + W * 0.100, H * 0.82);
    ctx.quadraticCurveTo(rx + W * 0.112, shY + H * 0.10, rx + W * 0.094, shY - H * 0.004);
    ctx.quadraticCurveTo(rx, shY - H * 0.030, rx - W * 0.094, shY - H * 0.004);
    ctx.closePath();
    const tg = ctx.createLinearGradient(rx - W * 0.11, 0, rx + W * 0.11, 0);
    tg.addColorStop(0, '#52c2b1'); tg.addColorStop(0.45, '#3ba89a'); tg.addColorStop(1, '#2a8578');
    ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 胸口亮面与暗面
    ctx.save();
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,.10)';
    ctx.beginPath(); ctx.ellipse(rx - W * 0.035, H * 0.56, W * 0.045, H * 0.075, 0.1, 0, _TAU); ctx.fill();
    ctx.fillStyle = 'rgba(8,40,36,.26)';
    ctx.beginPath(); ctx.ellipse(rx + W * 0.06, H * 0.66, W * 0.05, H * 0.14, 0.08, 0, _TAU); ctx.fill();
    ctx.restore();
    // 领口阴影 + 脖子
    ctx.fillStyle = '#1f5c54';
    ctx.beginPath(); ctx.ellipse(rx, shY + H * 0.012, W * 0.040, H * 0.034, 0, 0, _TAU); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 腰腹装甲线
    ctx.strokeStyle = 'rgba(10,50,46,.55)'; ctx.lineWidth = lw * 0.9;
    ctx.beginPath(); ctx.moveTo(rx - W * 0.088, H * 0.615); ctx.quadraticCurveTo(rx, H * 0.64, rx + W * 0.088, H * 0.615); ctx.stroke();

    // —— 肩球（带轮毂盖）——
    for (const sd of [-1, 1]) {
      const sx = rx + sd * W * 0.116, sy = shY;
      const sg = ctx.createRadialGradient(sx - W * 0.012, sy - H * 0.022, W * 0.004, sx, sy, W * 0.048);
      sg.addColorStop(0, '#6ad6c4'); sg.addColorStop(0.6, '#3fa89a'); sg.addColorStop(1, '#267d71');
      ctx.beginPath(); ctx.arc(sx, sy, W * 0.043, 0, _TAU);
      ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.beginPath(); ctx.arc(sx, sy, W * 0.023, 0, _TAU);
      ctx.fillStyle = '#1c6d62'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.75; ctx.stroke();
      ctx.fillStyle = '#0e4a42';
      for (let k = 0; k < 3; k++) {
        const a = -Math.PI / 2 + k * (_TAU / 3);
        ctx.beginPath(); ctx.arc(sx + Math.cos(a) * W * 0.011, sy + Math.sin(a) * W * 0.011, W * 0.0038, 0, _TAU); ctx.fill();
      }
    }

    // —— 头部 ——
    const hy0 = H * 0.208, hh = H * 0.204, hhw = W * 0.110;
    // 头壳（奶白蛋形）
    roundRect(rx - hhw / 2, hy0, hhw, hh, hhw * 0.44);
    const hg = ctx.createLinearGradient(rx - hhw / 2, 0, rx + hhw / 2, 0);
    hg.addColorStop(0, '#f7f3ea'); hg.addColorStop(0.55, '#e9e4da'); hg.addColorStop(1, '#c6c1b6');
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 棕色顶盖（裁在头壳里）
    ctx.save();
    roundRect(rx - hhw / 2, hy0, hhw, hh, hhw * 0.44); ctx.clip();
    ctx.beginPath(); ctx.ellipse(rx, H * 0.262, W * 0.066, H * 0.086, 0, 0, _TAU);
    const dg = ctx.createLinearGradient(0, H * 0.18, 0, H * 0.35);
    dg.addColorStop(0, '#7d6852'); dg.addColorStop(0.55, '#6b5844'); dg.addColorStop(1, '#4f4032');
    ctx.fillStyle = dg; ctx.fill();
    // 顶盖高光
    ctx.beginPath(); ctx.ellipse(rx - W * 0.018, H * 0.235, W * 0.024, H * 0.013, -0.45, 0, _TAU);
    ctx.fillStyle = 'rgba(255,240,220,.30)'; ctx.fill();
    ctx.restore();
    // 白色脸盘（盖在棕盖前面）
    ctx.beginPath(); ctx.ellipse(rx, H * 0.345, W * 0.048, H * 0.064, 0, 0, _TAU);
    const fg = ctx.createLinearGradient(0, H * 0.28, 0, H * 0.41);
    fg.addColorStop(0, '#f4f0e7'); fg.addColorStop(1, '#ddd8cd');
    ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.85; ctx.stroke();
    // 大眼睛（往左看布丁）
    for (const sd of [-1, 1]) {
      const ex = rx + sd * W * 0.024, ey = H * 0.323;
      ctx.beginPath(); ctx.arc(ex, ey, W * 0.0255, 0, _TAU);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex - W * 0.007, ey + H * 0.002, W * 0.0095, 0, _TAU);
      ctx.fillStyle = firing ? '#ff3a2a' : '#14141c'; ctx.fill();
      if (!firing) { ctx.beginPath(); ctx.arc(ex - W * 0.010, ey - H * 0.004, W * 0.0034, 0, _TAU); ctx.fillStyle = '#fff'; ctx.fill(); }
    }
    if (firing) {
      ctx.save();
      ctx.globalAlpha = 0.55; ctx.fillStyle = '#ff5a3a';
      ctx.beginPath(); ctx.arc(rx - W * 0.031, H * 0.323, W * 0.032, 0, _TAU); ctx.fill();
      ctx.restore();
    }
    // 小微笑
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(rx, H * 0.366, W * 0.015, 0.14 * Math.PI, 0.86 * Math.PI); ctx.stroke();
    ctx.lineCap = 'butt';

    // —— 左臂（伸向画面左，张开手掌接布丁）——
    const sxL = rx - W * 0.116, syL = shY;
    const elX = W * 0.555, elY = H * 0.525;
    const wrX = W * 0.512, wrY = H * 0.494 - dip * 0.55;
    bone(sxL, syL, elX, elY, H * 0.050, '#ebe7df', ink, lw);
    bone(elX, elY, wrX, wrY, H * 0.046, '#e0dcd3', ink, lw);
    // 关节
    ctx.beginPath(); ctx.arc(elX, elY, H * 0.031, 0, _TAU);
    ctx.fillStyle = '#c7c3b9'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.85; ctx.stroke();
    ctx.beginPath(); ctx.arc(elX, elY, H * 0.012, 0, _TAU); ctx.fillStyle = '#8f8b82'; ctx.fill();
    ctx.beginPath(); ctx.arc(wrX, wrY, H * 0.026, 0, _TAU);
    ctx.fillStyle = '#c7c3b9'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.85; ctx.stroke();

    // 手指（先画，根部被手掌盖住）
    const fcol = '#f2eee6';
    const fingers = [
      [px - W * 0.026, py - H * 0.008, px - W * 0.044, py - H * 0.062, H * 0.024],
      [px - W * 0.011, py - H * 0.016, px - W * 0.016, py - H * 0.082, H * 0.026],
      [px + W * 0.005, py - H * 0.016, px + W * 0.012, py - H * 0.084, H * 0.026],
      [px + W * 0.020, py - H * 0.010, px + W * 0.036, py - H * 0.066, H * 0.024],
    ];
    for (const [bx, by2, tx, ty, fw] of fingers) {
      bone(bx, by2, tx, ty + dip * 0.15, fw, fcol, ink, lw * 0.85);
      // 指端暗面
      ctx.beginPath(); ctx.arc(tx, ty + dip * 0.15, fw * 0.42, 0, _TAU);
      ctx.fillStyle = 'rgba(120,112,98,.20)'; ctx.fill();
    }
    // 拇指（右侧）
    bone(px + W * 0.026, py - H * 0.006, px + W * 0.052, py - H * 0.036, H * 0.026, fcol, ink, lw * 0.85);

    // 手掌
    ctx.save();
    ctx.translate(px, py); ctx.rotate(-0.14);
    ctx.beginPath(); ctx.ellipse(0, 0, W * 0.042, H * 0.030, 0, 0, _TAU);
    const pg = ctx.createLinearGradient(0, -H * 0.03, 0, H * 0.03);
    pg.addColorStop(0, '#f8f5ee'); pg.addColorStop(0.6, '#ebe7df'); pg.addColorStop(1, '#c9c5bb');
    ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.95; ctx.stroke();
    // 掌心弧线
    ctx.strokeStyle = 'rgba(110,102,90,.35)'; ctx.lineWidth = lw * 0.7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-W * 0.004, H * 0.008, W * 0.022, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.lineCap = 'butt';
    ctx.restore();
    // 掌下软影
    ctx.fillStyle = 'rgba(110,102,90,.16)';
    ctx.beginPath(); ctx.ellipse(px - W * 0.004, py + H * 0.026, W * 0.036, H * 0.008, -0.12, 0, _TAU); ctx.fill();
  }

  return {
    id: 'softcatch', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '轻轻接住', subtitle: ['好布丁：yum 后两声 beep，数两拍轻放', '坏家伙：nasty 后一声 beep，一拍后激光击落'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const defs = (st.O && st.O.sounds) || SOUNDS;
      const sounds = defs.filter(s => !rng || (s.b >= rng[0] - 1e-6 && s.b < rng[1] - 1e-6));
      st.runtime = {
        sounds: sounds.map(ev => ({ t: st.playStart + (ev.b - shift) * st.beatSec, s: ev.s, fired: false })),
        laserT: -9, dropT: -9, ouch: 0, bits: [], lastSound: '',
      };
    },

    onCue(c, t, st) {},

    onHit(c, g, t, st) {
      const r = st.runtime;
      if (c.tag === 'good') {
        r.dropT = t;
        playSfx('zip'); if (g === 'perfect') playSfx('ding');
        r.bits.push({ t, x: GOOD_T().x, y: GOOD_T().y - H * 0.03, col: '#ff9fc2' });
      } else {
        r.laserT = t;
        playSfx('laser'); playSfx('boom'); if (g === 'perfect') playSfx('ding');
        r.bits.push({ t, x: BAD_T().x, y: BAD_T().y, col: '#ffe066' });
      }
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.55);
      if (st.phase === 'playing') {
        for (const ev of r.sounds) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); r.lastSound = ev.s; }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      const bp = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : 0;
      const lp = t - r.laserT;
      const dp = t - r.dropT;
      const firing = lp >= 0 && lp < 0.25;
      const zoom = 1 + Math.min(0.026, Math.max(0, bp) * 0.0007) + (firing ? 0.018 * (1 - lp / 0.25) : 0);
      Art.camera(zoom, W * 0.52, H * 0.46, () => {
        factoryBack(t);
        belt(gy, t);
        // 分拣机：最近一次发声时黑屏泛脉冲
        let pulse = 0;
        for (const ev of r.sounds) {
          if (ev.fired && t >= ev.t) { const d = t - ev.t; if (d < 0.28) pulse = Math.max(pulse, 1 - d / 0.28); }
        }
        sorter(W * 0.185, gy - H * 0.02, H * 0.30, t, pulse);
        // 机器人（玩家，右侧）
        const dip = (dp >= 0 && dp < 0.42) ? Math.sin(Math.min(1, dp / 0.42) * Math.PI) * H * 0.022 : 0;
        robot(t, { dip, firing });
        // 飞行中的布丁（从分拣机口抛向机器人，画在机器人前面）
        if (st.phase === 'playing') {
          const smx = W * 0.262, smy = H * 0.575;
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            const k = (c.t - t) / c.pre;
            if (k > 1 || k < 0) continue;
            const p = 1 - k;
            const good = c.tag === 'good';
            const tg = good ? GOOD_T() : BAD_T();
            const x = smx + (tg.x - smx) * p;
            const y = smy + (tg.y - smy) * p - Math.sin(p * Math.PI) * H * (good ? 0.085 : 0.125);
            const rr = H * 0.07 * (good ? 1 : 0.95);
            if (good) {
              ctx.fillStyle = 'rgba(255,170,210,.16)';
              ctx.beginPath(); ctx.arc(x, y, rr * 1.5, 0, _TAU); ctx.fill();
              puddingGood(x, y, rr, { rot: Math.sin(p * 9) * 0.10 });
            } else {
              ctx.fillStyle = 'rgba(170,110,255,.15)';
              ctx.beginPath(); ctx.arc(x, y, rr * 1.45, 0, _TAU); ctx.fill();
              puddingBad(x, y, rr, { rot: Math.sin(p * 9) * 0.14 });
            }
          }
        }
        // 激光束（左眼 → 坏家伙）
        if (firing) {
          const k = Math.min(1, lp / 0.2);
          const ex = RX() - W * 0.031, ey = H * 0.323;
          const bt = BAD_T();
          ctx.save();
          ctx.lineCap = 'round';
          ctx.strokeStyle = '#ff4a3a'; ctx.lineWidth = Math.max(6, H * 0.024) * (0.7 + 0.3 * (1 - k));
          ctx.shadowColor = '#ff4a3a'; ctx.shadowBlur = 18;
          ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(bt.x, bt.y); ctx.stroke();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, H * 0.008);
          ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(bt.x, bt.y); ctx.stroke();
          ctx.restore();
          // 命中光球
          ctx.save();
          ctx.globalAlpha = 1 - k * 0.55;
          ctx.fillStyle = 'rgba(255,236,160,.9)';
          ctx.beginPath(); ctx.arc(bt.x, bt.y, H * (0.028 + 0.055 * k), 0, _TAU); ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(bt.x, bt.y, H * (0.014 + 0.022 * k), 0, _TAU); ctx.fill();
          ctx.restore();
        }
        // 粒子
        for (const f of r.bits) {
          const p = (t - f.t) / 0.55;
          ctx.globalAlpha = Math.max(0, 1 - p);
          for (let i = 0; i < 6; i++) {
            const a = i * 1.047;
            Art.circle(f.x + Math.cos(a) * p * H * 0.12, f.y + Math.sin(a) * p * H * 0.09, H * 0.013, i % 2 ? f.col : '#fff');
          }
          ctx.globalAlpha = 1;
        }
        // 玩家名牌
        Art.text('你', W * 0.965, H * 0.235, Math.max(12, Math.round(H * 0.032)), '#fff',
          { align: 'right', lw: Math.round(H * 0.012), stroke: 'rgba(8,10,18,.9)' });
        if (r.ouch > 0) {
          Art.text('分错了！', W * 0.5, H * 0.115, Math.round(H * 0.05), '#ff6a6a',
            { lw: Math.round(H * 0.016), stroke: INK });
        }
      });
    },
  };
})();
(function () {
  const lv = getLevel('softcatch');
  if (lv) lv.impl = makeRH(KitSoftcatch);
  globalThis.KitSoftcatch = KitSoftcatch;
})();
