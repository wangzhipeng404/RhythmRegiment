//  6-2 洗地刷 Sweeper Star
//  原版《ふきそうじ》构图：灰调摄影棚 + 白色大瓷砖地面，一队穿彩色背带裤的清洁工
//  手持长柄蓝毛地刷排成一排齐刷刷刷地（粉发绿背带裤的第三位=你）。
//  乐队 MV 里每拍刷地：听「GO」→ 停一拍（忍住不按）；
//  听「SPIN」→ 旋转定格一拍（按住），下一拍恢复刷地。
const KitScrub = (function () {
  const BPM = 124, BS = 60 / BPM;
  const GO_BEATS = [6, 13, 20, 27, 34];
  const SPIN_BEATS = [9, 16, 23, 30, 37];
  const P = [], CALLS = [];
  for (let b = 0; b < 40; b++) {
    if (SPIN_BEATS.includes(b - 1)) continue; // 前一拍 SPIN 长按还没松手
    if (GO_BEATS.includes(b)) {
      P.push({ beat: b, kind: 'dont', pre: 0.5 * BS, tag: 'go' });
      CALLS.push({ b: b - 1, s: 'go' });
    } else if (SPIN_BEATS.includes(b)) {
      P.push({ beat: b, kind: 'hold', dur: 1, pre: 0.5 * BS, tag: 'spin' });
      CALLS.push({ b: b - 1, s: 'spin' });
    } else {
      P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'sweep' });
    }
  }

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 10]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  // 清洁工小队（中间第三位粉发绿背带裤 = 你）
  const CREW = [
    { fx: 0.170, hair: '#86d2b8', hairD: '#63b79c', suit: '#4a9be0', suitD: '#3a7fc4' },
    { fx: 0.335, hair: '#cbc47e', hairD: '#a9a25d', suit: '#cfe04a', suitD: '#a8bc35' },
    { fx: 0.500, hair: '#e96cc2', hairD: '#c74ea1', suit: '#54a854', suitD: '#3f8a43', you: true },
    { fx: 0.665, hair: '#c6c6cf', hairD: '#a2a3ae', suit: '#d8579f', suitD: '#b53f83' },
    { fx: 0.830, hair: '#f0a45a', hairD: '#cf8440', suit: '#8d7fe0', suitD: '#6f61c4' },
  ];

  function bone(x1, y1, x2, y2, w, col, ink, lw) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink; ctx.lineWidth = w + lw * 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.lineCap = 'butt';
  }

  // —— 灰调摄影棚 + 白色瓷砖地台 ——
  function studioFloor(t) {
    // 背墙
    const g = ctx.createLinearGradient(0, 0, 0, H * 0.72);
    g.addColorStop(0, '#d2d3d9'); g.addColorStop(0.55, '#c4c5cd'); g.addColorStop(1, '#b3b4be');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const lg = ctx.createRadialGradient(W * 0.5, H * 0.40, H * 0.06, W * 0.5, H * 0.46, W * 0.62);
    lg.addColorStop(0, 'rgba(255,255,255,.30)'); lg.addColorStop(1, 'rgba(90,92,104,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H * 0.74);
    // 柔光柱（很淡）
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = 'rgba(255,255,255,.10)';
      ctx.beginPath();
      ctx.moveTo(W * (0.26 + i * 0.24), 0);
      ctx.lineTo(W * (0.12 + i * 0.30), H * 0.70);
      ctx.lineTo(W * (0.20 + i * 0.30), H * 0.70);
      ctx.closePath(); ctx.fill();
    }
    // 背墙暗角
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.45, H * 0.30, W * 0.5, H * 0.50, W * 0.66);
    vg.addColorStop(0, 'rgba(40,42,54,0)'); vg.addColorStop(1, 'rgba(40,42,54,.30)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);

    // 瓷砖地面：后沿 yB → 前沿 yF（顶面），再往前是瓷砖立面直到画面底
    const yB = H * 0.705, yF = H * 0.862;
    const NB = 7, NF = 7;
    const bx = [], fx = [];
    for (let i = 0; i < NB; i++) bx.push(W * (0.14 + 0.72 * i / (NB - 1)));
    for (let i = 0; i < NF; i++) fx.push(W * (-0.06 + 1.12 * i / (NF - 1)));
    if (t != null) { /* 保持签名 */ }
    // 台后地面投影
    ctx.fillStyle = '#8f909b';
    ctx.fillRect(0, H * 0.69, W, yB - H * 0.69 + 2);
    // 顶面
    for (let i = 0; i < NB - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(bx[i], yB); ctx.lineTo(bx[i + 1], yB);
      ctx.lineTo(fx[i + 1], yF); ctx.lineTo(fx[i], yF);
      ctx.closePath();
      const tg = ctx.createLinearGradient(0, yB, 0, yF);
      tg.addColorStop(0, '#f6f6f9'); tg.addColorStop(1, '#e4e5ec');
      ctx.fillStyle = tg; ctx.fill();
      ctx.strokeStyle = '#22242b'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
      // 砖面高光条
      ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx[i] + 6, yB + 4); ctx.lineTo(fx[i] + 10, yF - 4); ctx.stroke();
    }
    // 立面
    for (let i = 0; i < NF - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(fx[i], yF); ctx.lineTo(fx[i + 1], yF);
      ctx.lineTo(fx[i + 1], H + 2); ctx.lineTo(fx[i], H + 2);
      ctx.closePath();
      const fg2 = ctx.createLinearGradient(0, yF, 0, H);
      fg2.addColorStop(0, '#cfd0d8'); fg2.addColorStop(0.35, '#b6b7c1'); fg2.addColorStop(1, '#8f909c');
      ctx.fillStyle = fg2; ctx.fill();
      ctx.strokeStyle = '#1c1e25'; ctx.lineWidth = 3; ctx.stroke();
      // 砖沿亮边
      ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(fx[i] + 5, yF + 4); ctx.lineTo(fx[i + 1] - 5, yF + 4); ctx.stroke();
    }
    ctx.lineJoin = 'miter';
  }

  // —— 清洁工（3/4 侧身朝左，踩弓步持长柄地刷）——
  function scrubber(x, gy, s, o) {
    const ink = '#20222a', lw = Math.max(1.6, s * 0.016);
    const skin = '#f0c497', skinD = '#dba97c', tee = '#f7f8fb';
    const suit = o.suit, suitD = o.suitD, hair = o.hair, hairD = o.hairD;
    const mode = o.mode || 'brush', sw = o.sw || 0, nod = o.nod || 0;
    ctx.save();
    ctx.translate(x, gy);
    Art.shadow(0, s * 0.015, s * 0.30, o.sh != null ? o.sh : 0.22);

    // 姿态参数
    let fFoot, fKnee, bFoot, bKnee, hipX, shX, shY, headX, headY, Hnd, Bnd, lean;
    if (mode === 'stop' || mode === 'spin') {
      fFoot = [-0.10, -0.020]; fKnee = [-0.085, -0.230];
      bFoot = [0.085, -0.020]; bKnee = [0.070, -0.230];
      hipX = 0; shX = 0; shY = -0.635; headX = -0.01; headY = -0.755; lean = 0;
      Hnd = [0.205, -0.24]; Bnd = [0.165, -1.00]; // 竖举地刷当旗杆
    } else if (mode === 'jump') {
      fFoot = [-0.115, -0.150]; fKnee = [-0.135, -0.310];
      bFoot = [0.150, -0.190]; bKnee = [0.105, -0.310];
      hipX = 0.015; shX = -0.02; shY = -0.635; headX = -0.05; headY = -0.745; lean = 0;
      Hnd = [0.10, -0.68]; Bnd = [-0.34, -0.92]; // 高举过顶
    } else {
      fFoot = [-0.155, -0.020]; fKnee = [-0.115, -0.235];
      bFoot = [0.205, -0.020]; bKnee = [0.115, -0.235];
      hipX = 0.015; shX = -0.030; shY = -0.630; headX = -0.060; headY = -0.735;
      lean = -0.02 + nod * 0.02;
      Hnd = [0.150, -0.615]; Bnd = [-0.515 - 0.105 * sw, -0.035]; // 刷头推地
    }
    const bob = mode === 'brush' ? -s * 0.006 * Math.max(0, nod) : 0;
    ctx.translate(0, bob);

    // 腿（背带裤同色，后腿稍暗）
    const leg = (hipPt, kneePt, footPt, col, dark) => {
      bone(hipPt[0] * s, hipPt[1] * s, kneePt[0] * s, kneePt[1] * s, s * 0.105, col, ink, lw);
      bone(kneePt[0] * s, kneePt[1] * s, footPt[0] * s, footPt[1] * s, s * 0.086, col, ink, lw);
      // 白球鞋
      ctx.save(); ctx.translate(footPt[0] * s, footPt[1] * s);
      ctx.beginPath(); ctx.ellipse(-s * 0.028, s * 0.002, s * 0.080, s * 0.036, 0, 0, _TAU);
      ctx.fillStyle = dark ? '#e7e3d6' : '#f6f3e8'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.restore();
    };
    leg([hipX + 0.035, -0.43], bKnee, bFoot, suitD, true);
    leg([hipX - 0.010, -0.43], fKnee, fFoot, suit, false);

    // 躯干：白 T 恤肩部
    ctx.beginPath();
    ctx.moveTo((shX - 0.105) * s, (shY + 0.075) * s);
    ctx.quadraticCurveTo((shX - 0.075) * s, (shY - 0.025) * s, (shX + 0.005) * s, (shY - 0.020) * s);
    ctx.quadraticCurveTo((shX + 0.085) * s, (shY - 0.015) * s, (shX + 0.115) * s, (shY + 0.075) * s);
    ctx.lineTo((shX + 0.105) * s, (shY + 0.130) * s);
    ctx.lineTo((shX - 0.100) * s, (shY + 0.130) * s);
    ctx.closePath();
    ctx.fillStyle = tee; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 背带裤前片（胸兜 → 髋）
    ctx.beginPath();
    ctx.moveTo((shX - 0.085) * s, (shY + 0.045) * s);
    ctx.lineTo((shX + 0.060) * s, (shY + 0.045) * s);
    ctx.quadraticCurveTo((hipX + 0.090) * s, (shY + 0.120) * s, (hipX + 0.100) * s, -0.415 * s);
    ctx.lineTo((hipX - 0.095) * s, -0.415 * s);
    ctx.quadraticCurveTo((shX - 0.100) * s, (shY + 0.115) * s, (shX - 0.085) * s, (shY + 0.045) * s);
    ctx.closePath();
    const bg = ctx.createLinearGradient(0, (shY + 0.04) * s, 0, -0.40 * s);
    bg.addColorStop(0, suit); bg.addColorStop(1, suitD);
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 背带（两根带子搭过肩）
    bone((shX - 0.075) * s, (shY + 0.050) * s, (shX - 0.085) * s, (shY - 0.018) * s, s * 0.034, suit, ink, lw);
    bone((shX + 0.052) * s, (shY + 0.050) * s, (shX + 0.062) * s, (shY - 0.018) * s, s * 0.034, suit, ink, lw);
    // 胸兜高光 & 口袋线
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    ctx.beginPath(); ctx.ellipse((shX - 0.020) * s, (shY + 0.105) * s, s * 0.055, s * 0.030, -0.2, 0, _TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(15,20,30,.35)'; ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.moveTo((shX - 0.035) * s, (shY + 0.105) * s); ctx.lineTo((shX + 0.035) * s, (shY + 0.105) * s); ctx.stroke();

    // 地刷
    const hx = Hnd[0] * s, hy = Hnd[1] * s, bx = Bnd[0] * s, by = Bnd[1] * s;
    bone(hx, hy, bx, by, s * 0.030, '#8f9099', ink, lw);
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = lw * 0.55; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(hx + (bx - hx) * 0.12, hy + (by - hy) * 0.12 - s * 0.006); ctx.lineTo(hx + (bx - hx) * 0.9, hy + (by - hy) * 0.9 - s * 0.006); ctx.stroke();
    ctx.lineCap = 'butt';
    {
      const ang = Math.atan2(by - hy, bx - hx);
      ctx.save(); ctx.translate(bx, by); ctx.rotate(ang);
      // 刷毛（+x 方向，沿柄向前的延长线）
      roundRect(s * 0.034, -s * 0.086, s * 0.098, s * 0.172, s * 0.024);
      ctx.fillStyle = '#2f6fc0'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.strokeStyle = '#5c9ce4'; ctx.lineWidth = lw * 1.1;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(s * 0.048, i * s * 0.028); ctx.lineTo(s * 0.124, i * s * 0.028); ctx.stroke();
      }
      // 棕木刷座（横跨柄端）
      roundRect(-s * 0.038, -s * 0.120, s * 0.072, s * 0.240, s * 0.028);
      const wg = ctx.createLinearGradient(-s * 0.038, 0, s * 0.034, 0);
      wg.addColorStop(0, '#c07a38'); wg.addColorStop(1, '#9a5a24');
      ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.fillStyle = 'rgba(255,225,170,.35)';
      roundRect(-s * 0.026, -s * 0.100, s * 0.018, s * 0.200, s * 0.010); ctx.fill();
      ctx.restore();
    }

    // 手臂（两只手都在柄上：上握点靠近柄尾，下握点靠近中段）
    const armTo = (sx2, sy2, gx, gy2, dark) => {
      const ex = (sx2 + gx) / 2 + s * 0.058, ey = (sy2 + gy2) / 2 + s * 0.045;
      bone(sx2, sy2, ex, ey, s * 0.070, dark ? '#e9eaf0' : tee, ink, lw);
      bone(ex, ey, gx, gy2, s * 0.052, dark ? skinD : skin, ink, lw);
      ctx.beginPath(); ctx.arc(gx, gy2, s * 0.044, 0, _TAU);
      ctx.fillStyle = dark ? skinD : skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7;
      ctx.beginPath(); ctx.arc(gx, gy2, s * 0.026, -0.5, 0.9); ctx.stroke();
    };
    const g1x = hx + (bx - hx) * 0.20, g1y = hy + (by - hy) * 0.20;
    const g2x = hx + (bx - hx) * 0.52, g2y = hy + (by - hy) * 0.52;
    armTo((shX + 0.075) * s, (shY + 0.035) * s, g1x, g1y, true);
    armTo((shX - 0.045) * s, (shY + 0.045) * s, g2x, g2y, false);

    // 头
    const HX = headX * s, HY = headY * s, hr = s * 0.118;
    ctx.save();
    ctx.rotate(lean * 0.5);
    // 耳
    ctx.beginPath(); ctx.arc(HX + hr * 0.86, HY + hr * 0.16, hr * 0.26, 0, _TAU);
    ctx.fillStyle = skin; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 脸
    ctx.beginPath(); ctx.arc(HX, HY, hr, 0, _TAU);
    const fgr = ctx.createLinearGradient(0, HY - hr, 0, HY + hr);
    fgr.addColorStop(0, '#f6cda0'); fgr.addColorStop(1, skin);
    ctx.fillStyle = fgr; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 蓬松乱发（多撮翘发盖住头顶与后脑）
    ctx.beginPath();
    ctx.moveTo(HX - hr * 1.02, HY - hr * 0.10);
    ctx.quadraticCurveTo(HX - hr * 1.30, HY - hr * 0.62, HX - hr * 1.30, HY - hr * 0.96); // 左翘尖
    ctx.quadraticCurveTo(HX - hr * 0.96, HY - hr * 0.92, HX - hr * 0.86, HY - hr * 1.16);
    ctx.quadraticCurveTo(HX - hr * 0.70, HY - hr * 1.02, HX - hr * 0.44, HY - hr * 1.38); // 顶尖
    ctx.quadraticCurveTo(HX - hr * 0.20, HY - hr * 1.14, HX + hr * 0.10, HY - hr * 1.30);
    ctx.quadraticCurveTo(HX + hr * 0.34, HY - hr * 1.10, HX + hr * 0.62, HY - hr * 1.20);
    ctx.quadraticCurveTo(HX + hr * 0.72, HY - hr * 0.94, HX + hr * 1.04, HY - hr * 0.86);
    ctx.quadraticCurveTo(HX + hr * 0.96, HY - hr * 0.56, HX + hr * 1.22, HY - hr * 0.30); // 右翘尖
    ctx.quadraticCurveTo(HX + hr * 0.94, HY - hr * 0.22, HX + hr * 0.86, HY + hr * 0.06);
    ctx.quadraticCurveTo(HX + hr * 0.50, HY - hr * 0.62, HX + hr * 0.10, HY - hr * 0.48);
    ctx.quadraticCurveTo(HX - hr * 0.30, HY - hr * 0.66, HX - hr * 0.62, HY - hr * 0.40);
    ctx.quadraticCurveTo(HX - hr * 0.84, HY - hr * 0.44, HX - hr * 1.02, HY - hr * 0.10);
    ctx.closePath();
    const hgr = ctx.createLinearGradient(0, HY - hr * 1.3, 0, HY);
    hgr.addColorStop(0, hair); hgr.addColorStop(1, hairD);
    ctx.fillStyle = hgr; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 发丝高光
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = lw * 1.1; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(HX, HY - hr * 0.12, hr * 0.82, Math.PI * 1.14, Math.PI * 1.40); ctx.stroke();
    ctx.lineCap = 'butt';
    // 五官（3/4 侧脸朝左）
    const eyeL = [HX - hr * 0.52, HY + hr * 0.05], eyeR = [HX + hr * 0.10, HY + hr * 0.03];
    if (o.ouch) {
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.3; ctx.lineCap = 'round';
      for (const [ex, ey] of [eyeL, eyeR]) {
        ctx.beginPath();
        ctx.moveTo(ex - hr * 0.12, ey - hr * 0.12); ctx.lineTo(ex + hr * 0.12, ey + hr * 0.12);
        ctx.moveTo(ex + hr * 0.12, ey - hr * 0.12); ctx.lineTo(ex - hr * 0.12, ey + hr * 0.12);
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.ellipse(HX - hr * 0.26, HY + hr * 0.46, hr * 0.15, hr * 0.19, 0, 0, _TAU);
      ctx.fillStyle = '#5a2a36'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.stroke();
    } else if (mode === 'stop' || mode === 'spin') {
      // 睁大眼（定格）
      for (const [ex, ey] of [eyeL, eyeR]) {
        ctx.beginPath(); ctx.arc(ex, ey, hr * 0.17, 0, _TAU); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.9; ctx.stroke();
        ctx.beginPath(); ctx.arc(ex - hr * 0.04, ey + hr * 0.02, hr * 0.07, 0, _TAU); ctx.fillStyle = '#22242c'; ctx.fill();
      }
      ctx.beginPath(); ctx.ellipse(HX - hr * 0.28, HY + hr * 0.46, hr * 0.11, hr * 0.14, 0, 0, _TAU);
      ctx.fillStyle = '#5a2a36'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    } else {
      for (const [ex, ey] of [eyeL, eyeR]) {
        ctx.beginPath(); ctx.ellipse(ex, ey, hr * 0.115, hr * 0.155, 0, 0, _TAU); ctx.fillStyle = '#22242c'; ctx.fill();
        ctx.beginPath(); ctx.arc(ex - hr * 0.035, ey - hr * 0.055, hr * 0.042, 0, _TAU); ctx.fillStyle = '#fff'; ctx.fill();
      }
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.0; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(eyeL[0] - hr * 0.20, eyeL[1] - hr * 0.30); ctx.lineTo(eyeL[0] + hr * 0.12, eyeL[1] - hr * 0.36); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(eyeR[0] - hr * 0.14, eyeR[1] - hr * 0.36); ctx.lineTo(eyeR[0] + hr * 0.18, eyeR[1] - hr * 0.32); ctx.stroke();
      ctx.beginPath(); ctx.arc(HX - hr * 0.26, HY + hr * 0.38, hr * 0.26, 0.14 * Math.PI, 0.80 * Math.PI); ctx.stroke();
      ctx.lineCap = 'butt';
    }
    // 腮红
    ctx.fillStyle = 'rgba(255,130,150,.30)';
    ctx.beginPath(); ctx.ellipse(HX - hr * 0.60, HY + hr * 0.36, hr * 0.20, hr * 0.11, 0, 0, _TAU); ctx.fill();
    if (o.ouch) {
      // 汗滴
      ctx.beginPath();
      ctx.moveTo(HX + hr * 0.76, HY - hr * 0.62);
      ctx.quadraticCurveTo(HX + hr * 0.98, HY - hr * 0.26, HX + hr * 0.76, HY - hr * 0.18);
      ctx.quadraticCurveTo(HX + hr * 0.54, HY - hr * 0.26, HX + hr * 0.76, HY - hr * 0.62);
      ctx.closePath(); ctx.fillStyle = '#9fdcf6'; ctx.fill(); ctx.strokeStyle = '#3f7fa8'; ctx.lineWidth = lw * 0.7; ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  return {
    id: 'scrub', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '洗地刷', subtitle: ['跟着节拍每拍刷地', 'GO 停一拍忍住不按 · SPIN 按住转圈定格一拍'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const callDefs = (st.O && st.O.calls) || CALLS;
      const calls = callDefs.filter(c => !rng || (c.b >= rng[0] - 1e-6 && c.b < rng[1] - 1e-6));
      st.runtime = {
        calls: calls.map(c => ({ t: st.playStart + (c.b - shift) * st.beatSec, s: c.s, fired: false })),
        brushT: -9, stopT: -9, spinStart: -9, spinEnd: -9, spinHolding: false, jumpT: -9,
        ouch: 0, bits: [], callText: '', callT: -9,
      };
    },

    onCue(c, t, st) {
      const r = st.runtime;
      if (c.kind === 'dont') { r.callText = 'GO!'; r.callT = t; }
      else if (c.kind === 'hold') { r.callText = 'SPIN!'; r.callT = t; }
      else if (c.tag === 'jump') { r.callText = 'JUMP!'; r.callT = t; }
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      if (c.kind === 'hold') { r.spinHolding = true; r.spinStart = t; playSfx('zip'); }
      else if (c.tag === 'jump') { r.jumpT = t; playSfx('boing'); if (g === 'perfect') playSfx('ding'); }
      else { r.brushT = t; playSfx('wiper'); if (g === 'perfect') playSfx('ding'); }
      const bx = W * 0.48, by = GY() - H * 0.06;
      for (let i = 0; i < 3; i++) r.bits.push({ t, x: bx + (i - 1) * W * 0.05, y: by - i * H * 0.02, r: H * (0.025 + i * 0.01) });
    },

    onWrong(c, t, st) { st.runtime.ouch = 0.5; playSfx('flag'); },

    onHoldStart(c, g, t, st) {
      if (c && c.tag === 'spin') { st.runtime.spinHolding = true; st.runtime.spinStart = t; }
    },

    onHoldEnd(c, g, t, st) {
      const r = st.runtime;
      if (c && c.tag === 'spin') {
        r.spinHolding = false; r.spinEnd = t;
        if (g === 'miss') { r.ouch = 0.5; playSfx('flag'); }
        else { playSfx('ding'); r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.28, r: H * 0.05 }); }
      }
    },

    onMiss(c, t, st) {
      const r = st.runtime;
      if (c.kind === 'hold') r.spinHolding = false;
      r.ouch = 0.55; playSfx('flag');
    },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.45);
      if (st.phase === 'playing') {
        for (const ev of r.calls) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); r.callT = ev.t; r.callText = ev.s === 'go' ? 'GO!' : 'SPIN!'; }
        }
        for (const c of st.cues) {
          if (c.kind === 'dont' && c.judged && !c._seen) {
            c._seen = true;
            if (!c.wrong) { r.stopT = t; playSfx('ding'); }
          }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : t;
      const nod = Math.sin(beatPh * Math.PI);
      const jp = (t - r.jumpT) / 0.42;
      const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.13 : 0;
      const sp = (t - r.brushT) / 0.24;
      const sw = sp >= 0 && sp <= 1 ? Math.sin(sp * Math.PI) : 0;
      const stopAct = t - r.stopT >= 0 && t - r.stopT < 0.55;
      let spinRot = 0, spinning = r.spinHolding;
      if (r.spinStart > 0) {
        const dur = Math.max(0.1, (r.spinEnd > r.spinStart ? r.spinEnd : t) - r.spinStart);
        const prog = Math.min(1, (t - r.spinStart) / Math.max(0.25, dur));
        if (t - r.spinStart < dur + 0.35) spinRot = Math.min(1, (t - r.spinStart) / dur) * Math.PI * 2;
        if (prog >= 1 && !r.spinHolding) spinRot = 0;
      }
      if (spinning) spinRot = ((t - r.spinStart) / (st.beatSec)) % 1 * Math.PI * 2;

      const zoom = 1 + 0.018 * sw + 0.05 * (jh / (H * 0.13)) + (spinning ? 0.03 : 0) + (stopAct ? 0.02 : 0);
      const ps = H * 0.375;

      Art.camera(zoom, W * 0.5, H * 0.64, () => {
        studioFloor(t);

        // 全队动作同步：转圈时整排一起转
        CREW.forEach((c, i) => {
          const x = W * c.fx;
          const mode = spinning ? 'spin' : (jh > 0 ? 'jump' : (stopAct ? 'stop' : 'brush'));
          ctx.save();
          if (spinRot) {
            ctx.translate(x, gy - jh - ps * 0.45);
            ctx.rotate(spinRot);
            ctx.translate(-x, -(gy - jh - ps * 0.45));
          }
          scrubber(x, gy - jh, ps, {
            hair: c.hair, hairD: c.hairD, suit: c.suit, suitD: c.suitD,
            sw, nod, mode, ouch: !!c.you && r.ouch > 0,
            sh: 0.22 * (1 - 0.5 * jh / (H * 0.13)),
          });
          ctx.restore();
          // 转圈残影环
          if (spinRot || spinning) {
            ctx.save();
            ctx.globalAlpha = 0.35;
            ctx.strokeStyle = '#ffe066'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.ellipse(x, gy - ps * 0.45, ps * 0.34, ps * 0.10, 0, 0, _TAU); ctx.stroke();
            ctx.restore();
          }
        });

        // 玩家脚下名牌
        if (st.phase === 'playing') {
          Art.text('你', W * 0.5, gy + H * 0.052, Math.max(11, Math.round(H * 0.032)), '#fff',
            { lw: Math.round(H * 0.012), stroke: 'rgba(26,28,38,.9)' });
        }

        // 刷地泡沫
        for (const f of r.bits) {
          const p = (t - f.t) / 0.45;
          ctx.globalAlpha = 1 - p;
          const rr = f.r * (1 + p * 0.4);
          const by = f.y - p * H * 0.05;
          ctx.beginPath(); ctx.arc(f.x, by, rr, 0, _TAU);
          ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
          ctx.strokeStyle = 'rgba(120,170,230,.75)'; ctx.lineWidth = 2; ctx.stroke();
          ctx.beginPath(); ctx.arc(f.x - rr * 0.3, by - rr * 0.3, rr * 0.22, 0, _TAU);
          ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.fill();
          ctx.globalAlpha = 1;
        }

        // 口号大字（GO! / SPIN! / JUMP!）
        if (r.callText && t - r.callT < 0.55) {
          const p = (t - r.callT) / 0.55;
          ctx.save();
          ctx.globalAlpha = 1 - p * 0.7;
          Art.text(r.callText, W * 0.5, H * 0.14, Math.round(H * (0.08 + p * 0.02)),
            r.callText === 'GO!' ? '#ffffff' : '#ffe066',
            { lw: Math.round(H * 0.022), stroke: '#3c1e5a' });
          ctx.restore();
        }
        if (r.ouch > 0) {
          Art.text('节奏乱了！', W * 0.5, H * 0.26, Math.round(H * 0.045), '#ff5555',
            { lw: Math.round(H * 0.014), stroke: INK });
        }
      });
    },
  };
})();

(function () {
  const lv = getLevel('scrub');
  if (lv) lv.impl = makeRH(KitScrub);
  globalThis.KitScrub = KitScrub;
})();
