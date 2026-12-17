//  9-4 抓住木棍 Quick Hands
//  原版构图：黑白水墨道场——淡墨白墙 + 左侧障子格栅 + 右侧「道」字挂轴 + 透视木地板；
//  白道服黑带头少年（光头三撮呆毛、粗眉大鼻、赤脚）竖掌戒备，按拍合掌接住抛来的木棍。
//  音频 cue 告知这一组抛来 1 根还是多根，左上角挂牌显示要连按的次数。
const KitGrabstick = (function () {
  const BPM = 112, BS = 60 / BPM;
  const GROUPS = [];
  const NS = [1, 2, 3, 4, 1, 3, 2, 4];
  let s = 0, gi = 0;
  NS.forEach(n => {
    GROUPS.push({ s, n });
    gi++;
    if (gi === 4) s += 6; else s += n + 2;
  });
  const P = [];
  GROUPS.forEach((g, gi2) => {
    for (let k = 0; k < g.n; k++) {
      // pre 轻微 ±0.05 秒抖动（目标拍仍在正拍），模拟抛来的木棍节奏不齐
      const jit = (((gi2 * 7 + k * 5) % 11) - 5) * 0.01;
      const pre = Math.max(0.12, (k === 0 ? 1.0 : 0.5) * BS + jit);
      P.push({ beat: g.s + k, kind: 'tap', pre, tag: k === 0 ? 'first' : 'more' });
    }
  });

  const SONG = [];
  for (let bar = 0; bar < 9; bar++) {
    [[0, 5], [1, 7], [2, 5], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'clack' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;
  const PX = () => W * 0.60;
  const HANDX = () => W * 0.64, HANDY = () => H * 0.44;

  function bone(x1, y1, x2, y2, w, col, ink, lw) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink; ctx.lineWidth = w + lw * 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.lineCap = 'butt';
  }
  function lerp(a, b, q) { return a + (b - a) * q; }

  // —— 水墨道场背景 ——
  function dojoBg(gy) {
    // 淡墨白墙
    const g = ctx.createLinearGradient(0, 0, 0, gy);
    g.addColorStop(0, '#f2efe7'); g.addColorStop(0.55, '#e9e5da'); g.addColorStop(1, '#dcd7ca');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, gy);
    // 淡墨晕染
    for (const [wx, wy, wr, wa] of [[0.72, 0.22, 0.30, 0.045], [0.45, 0.10, 0.26, 0.04], [0.86, 0.62, 0.22, 0.05], [0.30, 0.64, 0.28, 0.04]]) {
      const wg = ctx.createRadialGradient(W * wx, H * wy, 4, W * wx, H * wy, W * wr);
      wg.addColorStop(0, `rgba(60,52,40,${wa})`); wg.addColorStop(1, 'rgba(60,52,40,0)');
      ctx.fillStyle = wg; ctx.beginPath(); ctx.arc(W * wx, H * wy, W * wr, 0, _TAU); ctx.fill();
    }
    // 横梁
    ctx.fillStyle = '#332d26'; ctx.fillRect(0, H * 0.105, W, H * 0.018);
    ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(0, H * 0.105, W, 2);
    // 左侧障子屏风（格栅）
    const sx = W * 0.02, sy = H * 0.123, sw = W * 0.35, sh = gy - sy - 1;
    roundRect(sx, sy, sw, sh, 3);
    ctx.fillStyle = '#f8f5ee'; ctx.fill();
    ctx.strokeStyle = '#38322a'; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(56,50,42,.72)'; ctx.lineWidth = 1.8;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(sx + sw * i / 4, sy); ctx.lineTo(sx + sw * i / 4, sy + sh); ctx.stroke();
    }
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(sx, sy + sh * i / 4); ctx.lineTo(sx + sw, sy + sh * i / 4); ctx.stroke();
    }
    // 木柱
    ctx.fillStyle = '#3a332b'; ctx.fillRect(W * 0.375, H * 0.105, W * 0.012, gy - H * 0.105);
    ctx.fillRect(W * 0.955, H * 0.105, W * 0.012, gy - H * 0.105);
    // 右侧挂轴（墨圈 + 道）
    const rx = W * 0.80, ry = H * 0.15, rw = W * 0.125, rh = H * 0.28;
    ctx.fillStyle = '#2c2620'; ctx.fillRect(rx - W * 0.012, ry - H * 0.012, rw + W * 0.024, H * 0.022);
    ctx.fillRect(rx - W * 0.016, ry + rh - H * 0.010, rw + W * 0.032, H * 0.025);
    roundRect(rx, ry, rw, rh, 2);
    const pg = ctx.createLinearGradient(rx, 0, rx + rw, 0);
    pg.addColorStop(0, '#f5f1e4'); pg.addColorStop(0.5, '#fdfbf4'); pg.addColorStop(1, '#efeade');
    ctx.fillStyle = pg; ctx.fill();
    ctx.strokeStyle = '#3a332b'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.save();
    ctx.strokeStyle = 'rgba(36,32,26,.82)'; ctx.lineWidth = Math.max(4, H * 0.014); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(rx + rw / 2, ry + rh * 0.50, rw * 0.36, -0.4, Math.PI * 1.72); ctx.stroke();
    ctx.font = `bold ${Math.round(H * 0.135)}px serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#221f1a';
    ctx.fillText('道', rx + rw / 2, ry + rh * 0.515);
    ctx.restore();
    // 地板
    const fg = ctx.createLinearGradient(0, gy, 0, H);
    fg.addColorStop(0, '#d9d4ca'); fg.addColorStop(0.5, '#c2bcb0'); fg.addColorStop(1, '#a49d90');
    ctx.fillStyle = fg; ctx.fillRect(0, gy, W, H - gy);
    ctx.strokeStyle = '#3a332b'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,62,50,.35)'; ctx.lineWidth = 1.6;
    for (const [fy2, al] of [[0.05, 0.9], [0.11, 0.7], [0.185, 0.5]]) {
      ctx.globalAlpha = al;
      ctx.beginPath(); ctx.moveTo(0, gy + H * fy2); ctx.lineTo(W, gy + H * fy2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(70,62,50,.28)'; ctx.lineWidth = 1.4;
    for (let i = 0; i <= 8; i++) {
      const xb = W * (i / 8), xt = W * (0.5 + (i / 8 - 0.5) * 0.86);
      ctx.beginPath(); ctx.moveTo(xt, gy); ctx.lineTo(xb, H); ctx.stroke();
    }
  }

  // —— 木棍（墨线描边 + 木纹高光 + 端面年轮）——
  function stick(x, y, ang, len, th, alpha) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(ang);
    if (alpha != null) ctx.globalAlpha = alpha;
    roundRect(-len / 2, -th / 2, len, th, th * 0.45);
    const g = ctx.createLinearGradient(0, -th / 2, 0, th / 2);
    g.addColorStop(0, '#f0d8a8'); g.addColorStop(0.5, '#d9b378'); g.addColorStop(1, '#a97a44');
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#2a2018'; ctx.lineWidth = Math.max(2, th * 0.16); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,245,220,.55)'; ctx.lineWidth = Math.max(1.2, th * 0.12);
    ctx.beginPath(); ctx.moveTo(-len * 0.36, -th * 0.18); ctx.lineTo(len * 0.36, -th * 0.18); ctx.stroke();
    ctx.fillStyle = '#8a5f34';
    ctx.beginPath(); ctx.ellipse(len * 0.5 - th * 0.35, 0, th * 0.24, th * 0.34, 0, 0, _TAU); ctx.fill();
    ctx.restore();
  }

  // —— 空手道少年（白道服黑带，竖掌戒备，接棍时双掌合拢）——
  function karate(px, gy, u, o) {
    const ink = '#1b1a18', lw = Math.max(2, u * 0.013);
    const skin = '#fbf9f3', giC = '#fdfdfb';
    const clasp = o.clasp || 0, ouch = !!o.ouch;
    // 手位（本地 u 单位）：前手开掌 / 后手拳
    const hfx = lerp(0.115, 0.152, clasp), hfy = lerp(-0.775, -0.940, clasp);
    const hbx = lerp(0.005, 0.210, clasp), hby = lerp(-0.615, -0.925, clasp);
    ctx.save();
    ctx.translate(px, gy);
    // 地面影
    ctx.fillStyle = 'rgba(30,24,16,.16)';
    ctx.beginPath(); ctx.ellipse(0, u * 0.018, u * 0.30, u * 0.045, 0, 0, _TAU); ctx.fill();

    // 双脚（赤脚）
    for (const [fx, fy, rot] of [[-0.135, -0.028, -0.04], [0.165, -0.030, 0.04]]) {
      ctx.beginPath(); ctx.ellipse(fx * u, fy * u, 0.075 * u, 0.034 * u, rot, 0, _TAU);
      ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.55;
      for (const k of [0.030, 0.052]) {
        ctx.beginPath(); ctx.moveTo((fx + k) * u, (fy - 0.020) * u); ctx.lineTo((fx + k) * u, (fy + 0.010) * u); ctx.stroke();
      }
    }
    // 双腿（宽道裤）
    bone(-0.065 * u, -0.34 * u, -0.125 * u, -0.10 * u, 0.125 * u, '#f1eee7', ink, lw);
    bone(0.055 * u, -0.34 * u, 0.150 * u, -0.10 * u, 0.125 * u, giC, ink, lw);
    ctx.strokeStyle = 'rgba(27,26,24,.5)'; ctx.lineWidth = lw * 0.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0.095 * u, -0.30 * u); ctx.lineTo(0.115 * u, -0.20 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.085 * u, -0.29 * u); ctx.lineTo(-0.10 * u, -0.19 * u); ctx.stroke();
    ctx.lineCap = 'butt';
    // 裤腰
    roundRect(-0.125 * u, -0.415 * u, 0.265 * u, 0.14 * u, 0.035 * u);
    ctx.fillStyle = giC; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();

    // 后臂（拳）
    const bsx = -0.115, bsy = -0.60;
    const bex = (bsx + hbx) / 2 + 0.075, bey = (bsy + hby) / 2 + 0.075;
    bone(bsx * u, bsy * u, bex * u, bey * u, 0.105 * u, '#f4f1ea', ink, lw);
    bone(bex * u, bey * u, hbx * u, hby * u, 0.090 * u, '#f4f1ea', ink, lw);
    ctx.beginPath(); ctx.arc(hbx * u, hby * u, 0.052 * u, 0, _TAU);
    ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.55;
    ctx.beginPath(); ctx.arc(hbx * u, hby * u, 0.028 * u, -0.3, Math.PI * 1.1); ctx.stroke();

    // 上身（随接棍前倾）
    ctx.save();
    ctx.translate(0, -0.38 * u); ctx.rotate(0.05 * clasp + (ouch ? -0.06 : 0)); ctx.translate(0, 0.38 * u);
    // 道服上衣
    ctx.beginPath();
    ctx.moveTo(-0.140 * u, -0.665 * u);
    ctx.quadraticCurveTo(-0.168 * u, -0.55 * u, -0.135 * u, -0.395 * u);
    ctx.lineTo(0.145 * u, -0.395 * u);
    ctx.quadraticCurveTo(0.175 * u, -0.55 * u, 0.140 * u, -0.66 * u);
    ctx.quadraticCurveTo(0.04 * u, -0.70 * u, -0.02 * u, -0.70 * u);
    ctx.quadraticCurveTo(-0.08 * u, -0.70 * u, -0.140 * u, -0.665 * u);
    ctx.closePath();
    const tg = ctx.createLinearGradient(0, -0.70 * u, 0, -0.40 * u);
    tg.addColorStop(0, giC); tg.addColorStop(1, '#ece9e1');
    ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 衣领（交叠 V）
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.85; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-0.048 * u, -0.688 * u); ctx.quadraticCurveTo(0.0 * u, -0.60 * u, 0.036 * u, -0.50 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.078 * u, -0.682 * u); ctx.quadraticCurveTo(0.03 * u, -0.60 * u, -0.032 * u, -0.525 * u); ctx.stroke();
    // 肩线褶皱
    ctx.lineWidth = lw * 0.55; ctx.strokeStyle = 'rgba(27,26,24,.55)';
    ctx.beginPath(); ctx.moveTo(-0.10 * u, -0.60 * u); ctx.lineTo(-0.06 * u, -0.565 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.115 * u, -0.585 * u); ctx.lineTo(0.075 * u, -0.56 * u); ctx.stroke();
    ctx.lineCap = 'butt';
    // 黑带 + 结 + 垂带
    roundRect(-0.142 * u, -0.428 * u, 0.292 * u, 0.058 * u, 0.016 * u);
    ctx.fillStyle = '#1f1d1a'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.stroke();
    bone(-0.018 * u, -0.395 * u, -0.060 * u, -0.295 * u, 0.030 * u, '#1f1d1a', ink, lw * 0.7);
    bone(-0.010 * u, -0.395 * u, 0.036 * u, -0.285 * u, 0.030 * u, '#1f1d1a', ink, lw * 0.7);
    ctx.beginPath(); ctx.arc(-0.016 * u, -0.400 * u, 0.034 * u, 0, _TAU);
    ctx.fillStyle = '#1f1d1a'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();

    // 脖子
    ctx.fillStyle = skin;
    roundRect(-0.034 * u, -0.735 * u, 0.075 * u, 0.06 * u, 0.012 * u);
    ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();

    // 头（本地坐标均以 u 为单位，地面为原点）
    // 耳
    ctx.beginPath(); ctx.ellipse(-0.145 * u, -0.800 * u, 0.028 * u, 0.042 * u, 0, 0, _TAU);
    ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.55;
    ctx.beginPath(); ctx.arc(-0.145 * u, -0.800 * u, 0.014 * u, 0.6, 2.4); ctx.stroke();
    // 大鼻子（右侧鼓包）：先椭圆，后脸覆盖，最后补右半轮廓
    ctx.beginPath(); ctx.ellipse(0.155 * u, -0.775 * u, 0.052 * u, 0.062 * u, 0, 0, _TAU);
    ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 脸
    ctx.beginPath(); ctx.ellipse(0.012 * u, -0.805 * u, 0.150 * u, 0.155 * u, 0, 0, _TAU);
    ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0.155 * u, -0.775 * u, 0.052 * u, 0.062 * u, 0, -1.35, 1.45); ctx.stroke();
    // 鼻孔
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.ellipse(0.152 * u, -0.722 * u, 0.010 * u, 0.006 * u, 0.3, 0, _TAU); ctx.fill();
    // 呆毛（三撮 + 两侧小撮）
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.1; ctx.lineCap = 'round';
    const hairStrokes = [
      [-0.070, -0.930, -0.086, -1.005, -0.070, -1.030],
      [-0.024, -0.945, -0.028, -1.020, -0.014, -1.040],
      [0.028, -0.945, 0.042, -1.012, 0.058, -1.028],
      [0.078, -0.925, 0.104, -0.978, 0.116, -0.985],
      [-0.108, -0.885, -0.132, -0.935, -0.130, -0.958],
    ];
    for (const [x0, y0, x1, y1, x2, y2] of hairStrokes) {
      ctx.beginPath();
      ctx.moveTo(x0 * u, y0 * u);
      ctx.quadraticCurveTo(x1 * u, y1 * u, x2 * u, y2 * u);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    // 眼
    if (ouch) {
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.15; ctx.lineCap = 'round';
      for (const [ex, ey] of [[-0.010, -0.845], [0.088, -0.850]]) {
        const r = 0.022;
        ctx.beginPath();
        ctx.moveTo((ex - r) * u, (ey - r) * u); ctx.lineTo((ex + r) * u, (ey + r) * u);
        ctx.moveTo((ex + r) * u, (ey - r) * u); ctx.lineTo((ex - r) * u, (ey + r) * u);
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
    } else {
      for (const [ex, ey] of [[-0.010, -0.845], [0.088, -0.850]]) {
        ctx.beginPath(); ctx.ellipse(ex * u, ey * u, 0.034 * u, 0.042 * u, 0, 0, _TAU);
        ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.85; ctx.stroke();
        ctx.beginPath(); ctx.ellipse((ex + 0.010) * u, (ey + 0.004) * u, 0.016 * u, 0.020 * u, 0, 0, _TAU);
        ctx.fillStyle = ink; ctx.fill();
      }
    }
    // 粗眉
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.7; ctx.lineCap = 'round';
    const bdrop = (0.010 + 0.008 * clasp) * u;
    ctx.beginPath(); ctx.moveTo(-0.072 * u, -0.900 * u + bdrop); ctx.quadraticCurveTo(-0.022 * u, -0.922 * u + bdrop, 0.020 * u, -0.905 * u + bdrop); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0.056 * u, -0.905 * u + bdrop); ctx.quadraticCurveTo(0.096 * u, -0.922 * u + bdrop, 0.128 * u, -0.896 * u + bdrop); ctx.stroke();
    ctx.lineCap = 'butt';
    // 嘴
    if (ouch) {
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0.062 * u, -0.715 * u, 0.026 * u, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.lineCap = 'butt';
      // 汗滴
      ctx.beginPath();
      ctx.moveTo(-0.092 * u, -0.910 * u);
      ctx.quadraticCurveTo(-0.064 * u, -0.860 * u, -0.092 * u, -0.848 * u);
      ctx.quadraticCurveTo(-0.120 * u, -0.860 * u, -0.092 * u, -0.910 * u);
      ctx.closePath(); ctx.fillStyle = '#bfe2f2'; ctx.fill(); ctx.strokeStyle = '#3f6f8a'; ctx.lineWidth = lw * 0.6; ctx.stroke();
    } else if (clasp > 0.05) {
      ctx.beginPath(); ctx.ellipse(0.062 * u, -0.712 * u, 0.030 * u, 0.027 * u, 0, 0, _TAU);
      ctx.fillStyle = '#3a2018'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0.062 * u, -0.702 * u, 0.018 * u, 0.011 * u, 0, 0, _TAU);
      ctx.fillStyle = '#c05a58'; ctx.fill();
    } else {
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0.032 * u, -0.715 * u); ctx.quadraticCurveTo(0.058 * u, -0.706 * u, 0.084 * u, -0.718 * u); ctx.stroke();
      ctx.lineCap = 'butt';
    }
    ctx.restore(); // lean

    // 前臂 + 开掌（最后画，位于最前）
    const fsx = 0.105, fsy = -0.615;
    const fex = (fsx + hfx) / 2 + 0.055, fey = (fsy + hfy) / 2 + 0.085;
    bone(fsx * u, fsy * u, fex * u, fey * u, 0.108 * u, giC, ink, lw);
    bone(fex * u, fey * u, (hfx - 0.012) * u, (hfy + 0.022) * u, 0.092 * u, giC, ink, lw);
    ctx.save();
    ctx.translate(hfx * u, hfy * u);
    ctx.rotate(-0.15 + 0.20 * clasp);
    // 手指
    ctx.fillStyle = skin; ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
    for (const [fx2, fl] of [[-0.028, 0.052], [-0.008, 0.060], [0.012, 0.058], [0.031, 0.048]]) {
      roundRect(fx2 * u - 0.011 * u, (-0.055 - fl * 0.55) * u, 0.022 * u, (fl + 0.045) * u, 0.011 * u);
      ctx.fill(); ctx.stroke();
    }
    ctx.save(); ctx.translate(-0.043 * u, 0.008 * u); ctx.rotate(-0.7);
    roundRect(-0.011 * u, -0.035 * u, 0.022 * u, 0.06 * u, 0.011 * u); ctx.fill(); ctx.stroke();
    ctx.restore();
    // 掌心
    ctx.beginPath(); ctx.ellipse(0, 0.005 * u, 0.043 * u, 0.050 * u, 0, 0, _TAU);
    ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.5;
    ctx.beginPath(); ctx.arc(0, 0.006 * u, 0.022 * u, 0.3, Math.PI * 0.9); ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  return {
    id: 'grabstick', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '抓住木棍', subtitle: ['看左上角数字：这一组有几根木棍', '木棍抛来时按拍连按对应次数接住'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const inRng = b => !rng || (b >= rng[0] - 1e-6 && b < rng[1] - 1e-6);
      const defs = (st.O && st.O.groupDefs) || GROUPS;
      const marks = [], nums = [];
      defs.forEach(g => {
        if (!inRng(g.s)) return;
        const step = g.step || 1;
        const cueIn = [];
        for (let k = 0; k < g.n; k++) {
          const b = g.s + k * step;
          if (inRng(b)) {
            cueIn.push(b);
            marks.push({ t: st.playStart + (b - shift) * st.beatSec, s: g.sfx || 'clack', fired: false });
          }
        }
        if (!cueIn.length) return;
        marks.push({ t: st.playStart + (g.s - 0.5 - shift) * st.beatSec, s: 'throwS', fired: false });
        nums.push({
          n: g.n,
          startT: st.playStart + (cueIn[0] - shift - 0.7) * st.beatSec,
          endT: st.playStart + (cueIn[cueIn.length - 1] - shift) * st.beatSec + 0.5,
        });
      });
      st.runtime = { marks, nums, caught: 0, lastHitT: -9, ouch: 0, bits: [], fly: [] };
    },

    onCue(c, t, st) {},

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.caught++;
      r.lastHitT = t;
      playSfx('catch');
      if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: HANDX(), y: HANDY() });
      r.fly.push({ t });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.4);
      r.fly = r.fly.filter(f => t - f.t < 0.35);
      if (st.phase === 'playing') {
        for (const m of r.marks) {
          if (!m.fired && t >= m.t) { m.fired = true; playSfx(m.s); }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY(), px = PX(), hx = HANDX(), hy = HANDY();
      const r = st.runtime;
      const hp = (t - r.lastHitT) / 0.25;
      const clasp = hp >= 0 && hp <= 1 ? Math.sin(hp * Math.PI) : 0;
      const zoom = 1 + 0.022 * clasp + 0.004 * Math.sin(t * 2.0);

      Art.camera(zoom, px + W * 0.06, H * 0.52, () => {
        dojoBg(gy);

        // 已接住的木棍（立在左侧，最多 6 根）
        const nShow = Math.min(6, r.caught);
        const sl = H * 0.36;
        for (let i = 0; i < nShow; i++) {
          const bx = px - 0.105 * W - i * 0.032 * W;
          const tilt = i % 2 ? 0.07 : -0.06;
          ctx.fillStyle = 'rgba(30,24,16,.16)';
          ctx.beginPath(); ctx.ellipse(bx, gy + H * 0.012, H * 0.032, H * 0.009, 0, 0, _TAU); ctx.fill();
          stick(bx, gy - sl * 0.5, -1.57 + tilt, sl, H * 0.022, 1);
        }

        // 空手道少年
        karate(px, gy, H * 0.40, { clasp, ouch: r.ouch > 0, t, hx, hy });

        // 抛来的木棍（按 cue 的 pre 飞行，带拖影）
        if (st.phase === 'playing') {
          for (const c of st.cues) {
            if (c.judged) continue;
            const t0 = c.t - c.pre;
            if (t < t0 || t > c.t + 0.05) continue;
            const p = Math.max(0, Math.min(1, (t - t0) / c.pre));
            const sx = c.tag === 'first' ? W * 1.02 : W * 0.86;
            const sy = c.tag === 'first' ? H * 0.30 : H * 0.30 + (c.beat % 2) * H * 0.08;
            for (const [dp, da] of [[0.09, 0.20], [0.045, 0.36]]) {
              const pp = Math.max(0, p - dp);
              const gx0 = sx + (hx - sx) * pp;
              const gy0 = sy + (hy - sy) * pp - Math.sin(pp * Math.PI) * H * 0.10;
              stick(gx0, gy0, -0.5 + pp * 1.4, H * 0.11, H * 0.022, da);
            }
            const x = sx + (hx - sx) * p;
            const y = sy + (hy - sy) * p - Math.sin(p * Math.PI) * H * 0.10;
            const ang = -0.5 + p * 1.4;
            ctx.fillStyle = 'rgba(0,0,0,.10)';
            ctx.beginPath(); ctx.ellipse(x, gy + H * 0.012, H * 0.03 * (1 - p * 0.4), H * 0.008, 0, 0, _TAU); ctx.fill();
            stick(x, y, ang, H * 0.11, H * 0.022, 1);
          }
        }
        // 接住瞬间的竖棍与粒子
        for (const f of r.fly) {
          const p = (t - f.t) / 0.35;
          stick(hx, hy - p * H * 0.05, -1.57, H * (0.16 - p * 0.10), H * 0.022, 1 - p);
        }
        for (const f of r.bits) {
          const p = (t - f.t) / 0.4;
          ctx.save();
          ctx.globalAlpha = 1 - p;
          Art.ring(f.x, f.y, H * 0.045 + p * H * 0.09, '#ffd23f', 4);
          Art.ring(f.x, f.y, H * 0.022 + p * H * 0.05, '#ffffff', 2);
          ctx.restore();
        }
        // 左上挂牌：当前组要连按几次
        if (st.phase === 'playing') {
          const cur = r.nums.find(g => t >= g.startT && t <= g.endT);
          if (cur) {
            const bx = W * 0.035, by = H * 0.155, bw = H * 0.20, bh = H * 0.16;
            roundRect(bx - 5, by - 5, bw + 10, bh + 10, 16);
            ctx.fillStyle = '#f2e8d0'; ctx.fill();
            ctx.strokeStyle = '#2b2620'; ctx.lineWidth = 3; ctx.stroke();
            roundRect(bx, by, bw, bh, 12);
            ctx.fillStyle = '#2b2620'; ctx.fill();
            Art.text('×' + cur.n, bx + bw / 2, by + bh / 2 + 1, Math.round(H * 0.115), '#ffe066', {});
          }
        }
        if (r.ouch > 0) {
          Art.text('没接住！', W * 0.55, H * 0.14, Math.round(H * 0.05), '#e04848',
            { lw: Math.round(H * 0.014), stroke: '#fffdf6' });
        }
        // 脚下名牌
        if (st.phase === 'playing') {
          Art.text('你', px, gy + H * 0.055, Math.max(12, Math.round(H * 0.032)), '#2a2620',
            { lw: Math.round(H * 0.010), stroke: 'rgba(250,246,236,.88)' });
        }
      });
    },
  };
})();

(function () {
  const lv = getLevel('grabstick');
  if (lv) lv.impl = makeRH(KitGrabstick);
  globalThis.KitGrabstick = KitGrabstick;
})();
