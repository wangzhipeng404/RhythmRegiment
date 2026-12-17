// 12-4 打拍子 High-Five Fever
//  每拍双手击掌；听到「停」下一拍叉腰定格不动；
//  听到「1,2,3」或「3,2,1」就在 1 拍内连拍 3 下再恢复。
const KitBeatkeep = (function () {
  const BPM = 128, BS = 60 / BPM;
  const STOP_BEATS = [8, 17, 28, 37];
  const TRIPLES = [
    { b: 4, mode: '123' },
    { b: 12, mode: '321' },
    { b: 23, mode: '123' },
    { b: 33, mode: '321' },
  ];
  const P = [];
  for (let b = 0; b < 40; b++) {
    if (STOP_BEATS.includes(b)) {
      P.push({ beat: b, kind: 'dont', pre: 0.5 * BS, tag: 'stop' });
      continue;
    }
    const tp = TRIPLES.find(t => t.b === b);
    if (tp) {
      for (let k = 0; k < 3; k++) {
        P.push({ beat: b + k / 3, kind: 'tap', pre: 0.5 * BS, tag: k === 0 ? 'triple' : 'clap2' });
      }
      continue;
    }
    P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'clap' });
  }
  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 8]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  // ---------------- 美术辅助 ----------------
  const INKC = '#1b1026';
  const SUIT_HI = '#cb8dee', SUIT_MID = '#b061dc', SUIT_LO = '#9344c2';
  const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const rrectP = (x, y, w, h, r) => { ctx.beginPath(); roundRect(x, y, w, h, r); };

  // 紫色摄影棚：粉紫渐变 + 柔光波点 + 暗角
  const drawStudio = (t) => {
    const g = ctx.createLinearGradient(0, 0, W * 0.25, H);
    g.addColorStop(0, '#de78d2'); g.addColorStop(0.34, '#c768ca'); g.addColorStop(0.62, '#8a53ae'); g.addColorStop(0.84, '#64509f'); g.addColorStop(1, '#4b3d8a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 右上光源泛光
    const lg = ctx.createLinearGradient(W, 0, W * 0.25, H * 0.75);
    lg.addColorStop(0, 'rgba(255,214,246,.42)'); lg.addColorStop(0.5, 'rgba(255,200,244,.14)'); lg.addColorStop(1, 'rgba(255,200,244,0)');
    ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    // 柔光波点
    const bokeh = [
      [0.055, 0.33, 0.30, '236,166,234', 0.42],
      [0.91, 0.25, 0.34, '248,204,246', 0.46],
      [0.53, 0.02, 0.24, '246,196,244', 0.30],
      [0.30, 0.58, 0.26, '228,150,230', 0.26],
      [0.66, 0.50, 0.22, '236,172,238', 0.22],
      [0.14, 0.78, 0.24, '96,64,150', 0.34],
      [0.97, 0.70, 0.26, '170,120,214', 0.30],
      [0.80, 0.12, 0.13, '252,222,248', 0.34],
      [0.43, 0.28, 0.11, '244,196,242', 0.22],
      [0.72, 0.90, 0.26, '62,52,128', 0.36],
      [0.30, 0.95, 0.22, '58,40,110', 0.32],
    ];
    for (let i = 0; i < bokeh.length; i++) {
      const [bx, by, br, col, al] = bokeh[i];
      const rad = br * H * (1 + 0.03 * Math.sin(t * 0.5 + i * 1.7));
      const a = al * (0.85 + 0.15 * Math.sin(t * 0.7 + i * 2.3));
      const rg = ctx.createRadialGradient(bx * W, by * H, rad * 0.15, bx * W, by * H, rad);
      rg.addColorStop(0, `rgba(${col},${a})`); rg.addColorStop(0.72, `rgba(${col},${a * 0.72})`); rg.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(bx * W, by * H, rad, 0, _TAU); ctx.fill();
    }
  };

  // 白色手套（手指朝 -y 方向，本地坐标按 s 缩放）
  const drawGlove = (hx, hy, s, ang, lw) => {
    ctx.save();
    ctx.translate(hx, hy); ctx.rotate(ang);
    const ph = 0.042 * s, pw = 0.037 * s;
    const fingers = [[-0.46, 0.058, 0.019], [-0.16, 0.072, 0.021], [0.15, 0.068, 0.021], [0.44, 0.052, 0.018]];
    const thumb = [-1.22, 0.048, 0.020];
    ctx.lineCap = 'round';
    const pass = (ink) => {
      // 手腕袖口
      rrectP(-0.030 * s, -0.008 * s, 0.060 * s, 0.034 * s, 0.012 * s);
      if (ink) { ctx.fillStyle = INKC; ctx.fill(); } else { ctx.fillStyle = '#f8f6f1'; ctx.fill(); ctx.strokeStyle = 'rgba(120,110,140,.45)'; ctx.lineWidth = Math.max(1.4, lw * 0.4); ctx.stroke(); }
      // 手指
      const drawF = (a, len, w) => {
        const tx = Math.sin(a) * len * s * 0.95, ty = -ph * 0.5 - Math.cos(a) * len * s * 0.98;
        ctx.beginPath(); ctx.moveTo(Math.sin(a) * 0.014 * s, -ph * 0.45); ctx.lineTo(tx, ty);
        ctx.lineWidth = w * s + (ink ? lw * 1.45 : 0);
        ctx.strokeStyle = ink ? INKC : '#f8f6f1';
        ctx.stroke();
      };
      for (const [a, len, w] of fingers) drawF(a, len, w);
      drawF(thumb[0], thumb[1], thumb[2]);
      // 手掌
      ctx.beginPath(); ctx.ellipse(0, -0.010 * s, pw + (ink ? lw * 0.8 : 0), ph + (ink ? lw * 0.8 : 0), 0, 0, _TAU);
      ctx.fillStyle = ink ? INKC : '#faf8f4'; ctx.fill();
    };
    pass(true); pass(false);
    // 掌心阴影
    ctx.fillStyle = 'rgba(150,138,160,.28)';
    ctx.beginPath(); ctx.ellipse(0, 0.012 * s, pw * 0.72, ph * 0.30, 0, 0, _TAU); ctx.fill();
    ctx.restore();
  };

  // 紫色连体服击掌人（The Clappers）
  // o: { mood:'happy'|'flat'|'frown'|'closed'|'ouch', arms:'up'|'akimbo'|'pose', clap:0..1, bob, tilt }
  const clapper = (x, gY, s, o) => {
    const lw = Math.max(2.2, s * 0.024);
    const mood = o.mood || 'happy';
    const arms = o.arms || 'up';
    const c = o.clap || 0;
    ctx.save();
    ctx.translate(x, gY + (o.bob || 0));
    ctx.rotate(o.tilt || 0);
    ctx.lineJoin = 'round';

    // 手臂目标位置（局部 s 单位）
    const armDef = (sg) => {
      if (arms === 'akimbo') {
        return { E: [sg * 0.190 * s, -0.565 * s], H: [sg * 0.080 * s, -0.472 * s], ang: Math.PI / 2 + sg * 0.85 };
      }
      if (arms === 'pose') {
        return sg < 0
          ? { E: [-0.238 * s, -0.842 * s], H: [-0.252 * s, -1.040 * s], ang: -Math.PI / 2 + 0.30 }
          : { E: [0.208 * s, -0.618 * s], H: [0.262 * s, -0.458 * s], ang: 0.98 };
      }
      return {
        E: [sg * (0.200 + 0.01 * c) * s, (-0.640 - 0.01 * c) * s],
        H: [sg * (0.165 - 0.115 * c) * s, (-0.885 + 0.115 * c) * s],
        ang: -Math.PI / 2 - sg * 0.26 * (1 - 0.55 * c),
      };
    };
    const drawArm = (sg) => {
      const a = armDef(sg);
      const S = [sg * 0.088 * s, -0.735 * s];
      ctx.lineCap = 'round';
      // 墨线底
      ctx.strokeStyle = INKC;
      ctx.lineWidth = 0.052 * s + lw * 1.5;
      ctx.beginPath(); ctx.moveTo(S[0], S[1]); ctx.lineTo(a.E[0], a.E[1]); ctx.stroke();
      ctx.lineWidth = 0.046 * s + lw * 1.5;
      ctx.beginPath(); ctx.moveTo(a.E[0], a.E[1]); ctx.lineTo(a.H[0], a.H[1]); ctx.stroke();
      // 紫色衣袖
      const ag = ctx.createLinearGradient(S[0], S[1], a.H[0], a.H[1]);
      ag.addColorStop(0, SUIT_MID); ag.addColorStop(1, SUIT_LO);
      ctx.strokeStyle = ag;
      ctx.lineWidth = 0.052 * s;
      ctx.beginPath(); ctx.moveTo(S[0], S[1]); ctx.lineTo(a.E[0], a.E[1]); ctx.stroke();
      ctx.lineWidth = 0.046 * s;
      ctx.beginPath(); ctx.moveTo(a.E[0], a.E[1]); ctx.lineTo(a.H[0], a.H[1]); ctx.stroke();
      drawGlove(a.H[0], a.H[1], s, a.ang, lw);
    };

    // ---- 身体（连体服，一体剪影） ----
    const body = () => {
      ctx.beginPath();
      ctx.moveTo(-0.090 * s, -0.782 * s);
      ctx.quadraticCurveTo(-0.126 * s, -0.770 * s, -0.104 * s, -0.714 * s);
      ctx.quadraticCurveTo(-0.068 * s, -0.575 * s, -0.064 * s, -0.505 * s);
      ctx.quadraticCurveTo(-0.071 * s, -0.468 * s, -0.068 * s, -0.428 * s);
      ctx.lineTo(-0.064 * s, -0.130 * s);
      ctx.quadraticCurveTo(-0.064 * s, -0.036 * s, -0.092 * s, -0.030 * s);
      ctx.quadraticCurveTo(-0.116 * s, -0.022 * s, -0.098 * s, -0.002 * s);
      ctx.lineTo(-0.022 * s, 0);
      ctx.quadraticCurveTo(-0.006 * s, -0.004 * s, -0.008 * s, -0.040 * s);
      ctx.lineTo(-0.008 * s, -0.330 * s);
      ctx.quadraticCurveTo(-0.008 * s, -0.422 * s, 0, -0.444 * s);
      ctx.quadraticCurveTo(0.008 * s, -0.422 * s, 0.008 * s, -0.330 * s);
      ctx.lineTo(0.008 * s, -0.040 * s);
      ctx.quadraticCurveTo(0.006 * s, -0.004 * s, 0.022 * s, 0);
      ctx.lineTo(0.098 * s, -0.002 * s);
      ctx.quadraticCurveTo(0.116 * s, -0.022 * s, 0.092 * s, -0.030 * s);
      ctx.quadraticCurveTo(0.064 * s, -0.036 * s, 0.064 * s, -0.130 * s);
      ctx.lineTo(0.068 * s, -0.428 * s);
      ctx.quadraticCurveTo(0.071 * s, -0.468 * s, 0.064 * s, -0.505 * s);
      ctx.quadraticCurveTo(0.068 * s, -0.575 * s, 0.104 * s, -0.714 * s);
      ctx.quadraticCurveTo(0.126 * s, -0.770 * s, 0.090 * s, -0.782 * s);
      ctx.quadraticCurveTo(0, -0.800 * s, -0.090 * s, -0.782 * s);
      ctx.closePath();
      const bg = ctx.createLinearGradient(-0.09 * s, -0.8 * s, 0.09 * s, 0);
      bg.addColorStop(0, SUIT_HI); bg.addColorStop(0.45, SUIT_MID); bg.addColorStop(1, SUIT_LO);
      ctx.fillStyle = bg; ctx.fill();
      ctx.strokeStyle = INKC; ctx.lineWidth = lw; ctx.stroke();
      // 左侧受光高光
      ctx.strokeStyle = 'rgba(242,210,255,.45)'; ctx.lineWidth = lw * 0.75; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-0.066 * s, -0.60 * s); ctx.quadraticCurveTo(-0.058 * s, -0.52 * s, -0.060 * s, -0.44 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-0.054 * s, -0.24 * s); ctx.lineTo(-0.054 * s, -0.10 * s); ctx.stroke();
      ctx.lineCap = 'butt';
    };

    // ---- 头 + 脸 + 帽子 + 领结 ----
    const head = () => {
      const hcY = -0.885 * s, hr = 0.104 * s;
      // 脖子
      rrectP(-0.030 * s, -0.845 * s, 0.060 * s, 0.070 * s, 0.012 * s);
      ctx.fillStyle = 'rgba(150,72,196,.9)'; ctx.fill();
      // 领结
      const by0 = -0.772 * s;
      ctx.fillStyle = '#5fe6bc';
      ctx.strokeStyle = INKC; ctx.lineWidth = lw * 0.62;
      for (const sg of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sg * 0.010 * s, by0);
        ctx.lineTo(sg * 0.056 * s, by0 - 0.026 * s);
        ctx.lineTo(sg * 0.056 * s, by0 + 0.024 * s);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, by0, 0.014 * s, 0, _TAU); ctx.fillStyle = '#7defcd'; ctx.fill(); ctx.stroke();
      // 头球
      const hg = ctx.createRadialGradient(-hr * 0.35, hcY - hr * 0.35, hr * 0.15, 0, hcY, hr * 1.05);
      hg.addColorStop(0, '#d49cf2'); hg.addColorStop(0.55, '#b264de'); hg.addColorStop(1, '#8d3fbe');
      ctx.beginPath(); ctx.arc(0, hcY, hr, 0, _TAU); ctx.fillStyle = hg; ctx.fill();
      ctx.strokeStyle = INKC; ctx.lineWidth = lw; ctx.stroke();
      // 白色面罩脸
      ctx.beginPath(); ctx.ellipse(0, hcY + 0.010 * s, 0.070 * s, 0.074 * s, 0, 0, _TAU);
      ctx.fillStyle = '#fbf8f5'; ctx.fill();
      // 五官
      ctx.fillStyle = '#18121e'; ctx.strokeStyle = '#18121e'; ctx.lineCap = 'round';
      const ey = hcY + 0.004 * s, ex = 0.026 * s;
      if (mood === 'ouch') {
        ctx.lineWidth = lw * 0.8;
        for (const sg of [-1, 1]) {
          ctx.beginPath(); ctx.moveTo(sg * ex - 0.012 * s, ey - 0.014 * s); ctx.lineTo(sg * ex + 0.010 * s, ey + 0.012 * s);
          ctx.moveTo(sg * ex + 0.012 * s, ey - 0.014 * s); ctx.lineTo(sg * ex - 0.010 * s, ey + 0.012 * s); ctx.stroke();
        }
        ctx.beginPath(); ctx.ellipse(0, ey + 0.036 * s, 0.014 * s, 0.011 * s, 0, 0, _TAU); ctx.fillStyle = '#3a1f4e'; ctx.fill();
      } else if (mood === 'closed') {
        ctx.lineWidth = lw * 0.85;
        for (const sg of [-1, 1]) {
          ctx.beginPath(); ctx.arc(sg * ex, ey + 0.006 * s, 0.016 * s, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
        }
        ctx.beginPath(); ctx.moveTo(-0.018 * s, ey + 0.030 * s); ctx.quadraticCurveTo(0, ey + 0.046 * s, 0.018 * s, ey + 0.030 * s); ctx.stroke();
      } else {
        for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sg * ex, ey, 0.0105 * s, 0.0165 * s, 0, 0, _TAU); ctx.fill(); }
        ctx.lineWidth = lw * 0.8;
        if (mood === 'frown') {
          ctx.beginPath(); ctx.moveTo(-0.040 * s, ey - 0.030 * s); ctx.lineTo(-0.013 * s, ey - 0.019 * s); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0.040 * s, ey - 0.030 * s); ctx.lineTo(0.013 * s, ey - 0.019 * s); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(-0.020 * s, ey + 0.040 * s); ctx.quadraticCurveTo(0, ey + 0.020 * s, 0.020 * s, ey + 0.040 * s); ctx.stroke();
        } else if (mood === 'flat') {
          ctx.beginPath(); ctx.moveTo(-0.014 * s, ey + 0.036 * s); ctx.lineTo(0.014 * s, ey + 0.036 * s); ctx.stroke();
        } else {
          ctx.beginPath(); ctx.moveTo(-0.020 * s, ey + 0.028 * s); ctx.quadraticCurveTo(0, ey + 0.048 * s, 0.020 * s, ey + 0.028 * s); ctx.stroke();
        }
      }
      // 绿帽 + 黑帽檐
      ctx.save();
      ctx.translate(-0.032 * s, hcY - hr * 0.92);
      ctx.rotate(-0.42);
      ctx.beginPath(); ctx.ellipse(0, 0, 0.058 * s, 0.040 * s, 0, 0, _TAU);
      const cg = ctx.createLinearGradient(-0.05 * s, -0.04 * s, 0.05 * s, 0.03 * s);
      cg.addColorStop(0, '#8ff2d4'); cg.addColorStop(0.6, '#5fe6bc'); cg.addColorStop(1, '#3fc49c');
      ctx.fillStyle = cg; ctx.fill(); ctx.strokeStyle = INKC; ctx.lineWidth = lw * 0.85; ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.translate(0.048 * s, hcY - hr * 0.94);
      ctx.rotate(-0.52);
      ctx.beginPath(); ctx.ellipse(0, 0, 0.052 * s, 0.021 * s, 0, 0, _TAU);
      ctx.fillStyle = '#17131f'; ctx.fill(); ctx.strokeStyle = '#17131f'; ctx.lineWidth = lw * 0.4; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.18)';
      ctx.beginPath(); ctx.ellipse(-0.012 * s, -0.005 * s, 0.020 * s, 0.006 * s, 0, 0, _TAU); ctx.fill();
      ctx.restore();
    };

    if (arms === 'pose') {
      // 摆造型：后手（画面右下）在身后，前手高举
      // 简化为：先画身体 → 头 → 两臂
    }
    body();
    head();
    drawArm(-1);
    drawArm(1);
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

  // 复古电视（THE CLAPPERS TV CHANNEL）
  const drawTV = () => {
    const tx0 = W * 0.075, ty0 = H * 0.552, tw = W * 0.30, th = H * 0.29;
    const rr = H * 0.026;
    const cxT = tx0 + tw * 0.5;
    // 底座与支架
    const bg2 = ctx.createLinearGradient(cxT - W * 0.06, 0, cxT + W * 0.06, 0);
    bg2.addColorStop(0, '#eae3b6'); bg2.addColorStop(0.5, '#d2c996'); bg2.addColorStop(1, '#a2986a');
    ctx.fillStyle = bg2;
    ctx.beginPath(); ctx.ellipse(cxT, H * 0.972, W * 0.062, H * 0.026, 0, 0, _TAU); ctx.fill();
    ctx.strokeStyle = '#2a2418'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#c6bd8a';
    rrectP(cxT - W * 0.020, ty0 + th - H * 0.012, W * 0.040, H * 0.105, 6); ctx.fill(); ctx.stroke();
    ctx.save();
    ctx.translate(cxT, ty0 + th / 2); ctx.rotate(-0.018); ctx.translate(-cxT, -(ty0 + th / 2));
    const fg = ctx.createLinearGradient(tx0, ty0, tx0 + tw, ty0 + th);
    fg.addColorStop(0, '#f2ecc0'); fg.addColorStop(0.45, '#dcd4a3'); fg.addColorStop(1, '#b5ab76');
    rrectP(tx0, ty0, tw, th, rr); ctx.fillStyle = fg; ctx.fill();
    ctx.strokeStyle = '#262013'; ctx.lineWidth = Math.max(3, H * 0.008); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,252,230,.65)'; ctx.lineWidth = H * 0.006; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tx0 + rr, ty0 + H * 0.011); ctx.lineTo(tx0 + tw - rr, ty0 + H * 0.011); ctx.stroke();
    ctx.lineCap = 'butt';
    const sx = tx0 + W * 0.022, sy = ty0 + H * 0.024, sw = tw - W * 0.044, sh = th - H * 0.050;
    const sg2 = ctx.createLinearGradient(0, sy, 0, sy + sh);
    sg2.addColorStop(0, '#2d709c'); sg2.addColorStop(0.5, '#215a86'); sg2.addColorStop(1, '#184568');
    rrectP(sx, sy, sw, sh, H * 0.012); ctx.fillStyle = sg2; ctx.fill();
    ctx.save(); rrectP(sx, sy, sw, sh, H * 0.012); ctx.clip();
    ctx.fillStyle = 'rgba(8,26,48,.16)';
    for (let yy = sy + 2; yy < sy + sh; yy += Math.max(4, H * 0.012)) ctx.fillRect(sx, yy, sw, 2);
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    ctx.beginPath(); ctx.moveTo(sx + sw * 0.08, sy); ctx.lineTo(sx + sw * 0.30, sy); ctx.lineTo(sx + sw * 0.06, sy + sh); ctx.lineTo(sx - sw * 0.16, sy + sh); ctx.closePath(); ctx.fill();
    Art.text('THE CLAPPERS', sx + sw / 2, sy + sh * 0.37, Math.round(H * 0.042), '#f4f8fb', {});
    Art.text('TV CHANNEL', sx + sw / 2, sy + sh * 0.57, Math.round(H * 0.042), '#f4f8fb', {});
    ctx.restore();
    rrectP(sx, sy, sw, sh, H * 0.012); ctx.strokeStyle = 'rgba(16,30,48,.7)'; ctx.lineWidth = 2.5; ctx.stroke();
    // 喇叭格栅与指示灯
    ctx.strokeStyle = 'rgba(96,88,54,.65)'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const yy = ty0 + th - H * 0.014 - i * 3.2;
      ctx.beginPath(); ctx.moveTo(tx0 + W * 0.028, yy); ctx.lineTo(tx0 + W * 0.050, yy); ctx.stroke();
    }
    ctx.fillStyle = '#e8c23a';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(tx0 + tw - W * 0.030 - i * W * 0.011, ty0 + th - H * 0.016, H * 0.005, 0, _TAU); ctx.fill(); }
    ctx.restore();
  };

  return {
    id: 'beatkeep', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '打拍子', subtitle: ['每拍双手击掌；听「停」下一拍叉腰定格', '听「1,2,3」或「3,2,1」在 1 拍内连拍 3 下'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const inRng = b => !rng || (b >= rng[0] - 1e-6 && b < rng[1] - 1e-6);
      const marks = [];
      const stopBeats = (st.O && st.O.stopBeats) || STOP_BEATS;
      const triples = (st.O && st.O.triples) || TRIPLES;
      stopBeats.forEach(b => {
        if (inRng(b - 1)) marks.push({ b: b - 1, s: 'stop', text: '停！' });
      });
      triples.forEach(tp => {
        const seq = tp.mode === '123' ? ['n7', 'n9', 'n11'] : ['n11', 'n9', 'n7'];
        const text = tp.mode === '123' ? '1,2,3' : '3,2,1';
        for (let i = 0; i < 3; i++) {
          const b = tp.b - 1 + i / 3;
          if (inRng(b)) marks.push({ b, s: seq[i], text });
        }
      });
      marks.sort((a, b) => a.b - b.b);
      st.runtime = {
        marks: marks.map(m => ({ t: st.playStart + (m.b - shift) * st.beatSec, s: m.s, text: m.text, fired: false })),
        clapT: -9, stopT: -9, poseHold: false, poseT: -9, ouch: 0, bits: [], trails: [],
        callText: '', callT: -9,
      };
    },

    onCue(c, t, st) {},

    onHoldStart(c, g, t, st) {
      st.runtime.poseHold = true;
      if (g === 'miss') { st.runtime.ouch = 0.5; playSfx('flag'); }
    },
    onHoldEnd(c, g, t, st) {
      const r = st.runtime;
      r.poseHold = false;
      if (g === 'miss') { r.ouch = 0.6; playSfx('flag'); return; }
      r.poseT = t;
      playSfx('zip'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.34 });
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.clapT = t;
      playSfx('clap'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.34 });
      if (c.tag === 'triple') r.trails.push({ t });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },
    onWrong(c, t, st) { st.runtime.ouch = 0.5; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.35);
      r.trails = r.trails.filter(f => t - f.t < 0.32);
      if (st.phase === 'playing') {
        for (const m of r.marks) {
          if (!m.fired && t >= m.t) {
            m.fired = true; playSfx(m.s);
            r.callText = m.text; r.callT = t;
          }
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
      const r = st.runtime;
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : t;
      const beatSin = Math.sin(beatPh * Math.PI);
      // 动作进度
      const cp = (t - r.clapT) / 0.2;
      const clapping = cp >= 0 && cp <= 1 ? Math.sin(cp * Math.PI) : 0;
      const stopAct = t - r.stopT >= 0 && t - r.stopT < 0.55;
      const posing = r.poseHold || (t - r.poseT >= 0 && t - r.poseT < 0.28);
      // 舞台布局（原版构图）
      const baseY = H * 0.905;
      const ps = H * 0.485;
      const plx = W * 0.41;
      const ax = W * 0.283;
      const compX = [W * 0.57, W * 0.73, W * 0.89];
      const zoom = 1 + 0.010 * Math.max(0, beatSin) + 0.012 * clapping;
      const clapY = baseY - ps * 0.80;

      Art.camera(zoom, W * 0.5, H * 0.56, () => {
        drawStudio(t);
        // 脚下阴影
        const sh = (sx, sw) => {
          const sg2 = ctx.createRadialGradient(sx, baseY + H * 0.008, 1, sx, baseY + H * 0.008, sw);
          sg2.addColorStop(0, 'rgba(22,8,44,.42)'); sg2.addColorStop(1, 'rgba(22,8,44,0)');
          ctx.fillStyle = sg2;
          ctx.beginPath(); ctx.ellipse(sx, baseY + H * 0.006, sw, sw * 0.26, 0, 0, _TAU); ctx.fill();
        };
        sh(ax, H * 0.085);
        compX.forEach(cx => sh(cx, H * 0.075));
        sh(plx, H * 0.080);

        // 电视后的主持人（皱眉喊口令）
        clapper(ax, baseY, ps * 0.98, {
          mood: 'frown', arms: 'up', clap: clapping,
          bob: -Math.abs(Math.sin(beatPh * Math.PI)) * H * 0.006, tilt: 0.02,
        });
        drawTV();

        // 右侧 3 名击掌伙伴
        const compMoods = ['happy', 'closed', 'happy'];
        compX.forEach((cx, i) => {
          const cpi = (t - r.clapT - i * 0.035) / 0.2;
          const cl = cpi >= 0 && cpi <= 1 ? Math.sin(cpi * Math.PI) : 0;
          clapper(cx, baseY, ps, {
            mood: compMoods[i], arms: 'up', clap: cl,
            bob: -Math.abs(Math.sin(beatPh * Math.PI + i * 0.5)) * H * 0.009,
            tilt: Math.sin(beatPh * Math.PI + i * 0.8) * 0.018,
          });
        });

        // 三连拍残影弧光
        if (r.trails.length) {
          const p = Math.min(1, (t - r.trails[r.trails.length - 1].t) / 0.32);
          ctx.save();
          ctx.lineCap = 'round';
          for (let j = 1; j <= 3; j++) {
            ctx.globalAlpha = (1 - p) * 0.55 / j;
            ctx.strokeStyle = '#c8f4ff'; ctx.lineWidth = H * 0.016 * (1 - p * 0.5);
            ctx.beginPath(); ctx.arc(plx, clapY, H * (0.05 + 0.045 * j) * (1 + p * 0.3), -2.5, 0.4); ctx.stroke();
            ctx.beginPath(); ctx.arc(plx, clapY, H * (0.05 + 0.045 * j) * (1 + p * 0.3), 0.65, 3.55); ctx.stroke();
          }
          ctx.restore();
        }

        // 玩家（你）
        const pMood = r.ouch > 0 ? 'ouch' : 'happy';
        if (posing) {
          clapper(plx, baseY - H * 0.035, ps, {
            mood: pMood, arms: 'pose', clap: 0,
            bob: -Math.abs(Math.sin(t * 6)) * H * 0.006, tilt: -0.09,
          });
          // 造型闪光
          const sp = 0.5 + 0.5 * Math.sin(t * 9);
          for (const [dx, dy, sr] of [[-0.29, 1.06, 0.030], [0.31, 0.52, 0.022], [-0.36, 0.86, 0.018]]) {
            const sx = plx + dx * ps, sy = baseY - dy * ps;
            ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * 2 + dx * 9); ctx.globalAlpha = 0.55 + 0.45 * sp;
            ctx.fillStyle = '#fff6a8';
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
              const aa = i / 8 * _TAU, rr2 = i % 2 ? sr * ps * 0.34 : sr * ps;
              const px2 = Math.cos(aa) * rr2, py2 = Math.sin(aa) * rr2;
              i ? ctx.lineTo(px2, py2) : ctx.moveTo(px2, py2);
            }
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#e8a020'; ctx.lineWidth = 2; ctx.stroke();
            ctx.restore();
          }
        } else if (stopAct) {
          clapper(plx, baseY, ps, {
            mood: r.ouch > 0 ? 'ouch' : 'happy', arms: 'akimbo', clap: 0,
            bob: -H * 0.004 * Math.max(0, 1 - (t - r.stopT) / 0.55), tilt: 0,
          });
        } else {
          clapper(plx, baseY, ps, {
            mood: r.ouch > 0 ? 'ouch' : 'happy', arms: 'up', clap: clapping,
            bob: -Math.abs(Math.sin(beatPh * Math.PI)) * H * 0.010,
            tilt: Math.sin(beatPh * Math.PI) * 0.014,
          });
        }

        // 击掌星花
        for (const f of r.bits) {
          const p = (t - f.t) / 0.35;
          if (p < 0 || p > 1) continue;
          ctx.save();
          ctx.globalAlpha = 1 - p;
          Art.ring(plx, clapY, H * 0.04 + p * H * 0.10, '#ffffff', 3.5);
          Art.ring(plx, clapY, H * 0.025 + p * H * 0.06, '#ffe9a8', 2.5);
          Art.star(plx, clapY - p * H * 0.04, H * (0.040 - p * 0.012), '#ffe066');
          ctx.strokeStyle = '#fff6c8'; ctx.lineWidth = 4; ctx.lineCap = 'round';
          for (let i = 0; i < 6; i++) {
            const aa = i / 6 * _TAU + 0.5;
            const r0 = H * (0.05 + p * 0.09), r1 = r0 + H * 0.035 * (1 - p);
            ctx.beginPath(); ctx.moveTo(plx + Math.cos(aa) * r0, clapY + Math.sin(aa) * r0); ctx.lineTo(plx + Math.cos(aa) * r1, clapY + Math.sin(aa) * r1); ctx.stroke();
          }
          ctx.restore();
        }

        // 四颗灰心（原版 UI 装饰）
        {
          const hy2 = H * 0.790, hs = H * 0.034;
          const hxs = [0.578, 0.638, 0.698, 0.757];
          for (const fx of hxs) {
            const hxx = W * fx;
            heartP(hxx, hy2, hs, '#54544c', '#100d16', Math.max(2.6, H * 0.0085));
            ctx.fillStyle = 'rgba(255,255,255,.14)';
            ctx.beginPath(); ctx.ellipse(hxx - hs * 0.36, hy2 - hs * 0.28, hs * 0.26, hs * 0.15, -0.5, 0, _TAU); ctx.fill();
          }
        }

        // 你的标签
        Art.text('你', plx, H * 0.345, Math.round(H * 0.044), '#ffffff', { stroke: 'rgba(42,14,66,.92)', lw: 5.5 });
      });

      // 呼叫气泡：停！ / 1,2,3 / 3,2,1 / 摆造型！
      if (r.callText && t - r.callT < 0.85) {
        const p = (t - r.callT) / 0.85;
        const pin = Math.min(1, (t - r.callT) / 0.14);
        const scale = 0.72 + 0.28 * Math.sin(pin * Math.PI * 0.5) + 0.05 * Math.sin(pin * Math.PI);
        const isStop = r.callText === '停！';
        const isPose = r.callText === '摆造型！';
        const main = isStop ? '#ffe066' : (isPose ? '#ffb0ec' : '#ffffff');
        const rim = isStop ? '#ffe066' : (isPose ? '#ff8fe0' : '#7ff0ff');
        const bgc = isStop ? 'rgba(30,20,40,.92)' : (isPose ? 'rgba(60,16,86,.92)' : 'rgba(28,24,74,.92)');
        const capMap = { '停！': '下一拍叉腰定格', '1,2,3': '1 拍内连拍 3 下！', '3,2,1': '1 拍内连拍 3 下！', '摆造型！': '按住 1 拍摆造型' };
        const cap = capMap[r.callText] || '';
        ctx.save();
        ctx.globalAlpha = p > 0.7 ? Math.max(0, 1 - (p - 0.7) / 0.3) : 1;
        ctx.translate(W * 0.5, H * 0.115);
        ctx.scale(scale, scale);
        const bw = Math.max(H * 0.40, r.callText.length * H * 0.075 + H * 0.14), bh = H * 0.125;
        Art.sticker(-bw / 2, -bh / 2 - H * 0.018, bw, bh, 18, bgc, { rim: 4, lw: 2.6, shadow: 'rgba(16,4,36,.4)' });
        // 气泡小尾巴
        ctx.fillStyle = bgc;
        ctx.beginPath(); ctx.moveTo(-H * 0.02, bh / 2 - H * 0.02); ctx.lineTo(0, bh / 2 + H * 0.012); ctx.lineTo(H * 0.02, bh / 2 - H * 0.02); ctx.closePath(); ctx.fill();
        Art.text(r.callText, 0, 1, Math.round(H * 0.070), main, { stroke: isStop ? '#4a3408' : (isPose ? '#5a1450' : '#16245a'), lw: 5 });
        if (cap) Art.text(cap, 0, bh / 2 + H * 0.046, Math.round(H * 0.036), '#ffedb0', { stroke: 'rgba(20,10,40,.92)', lw: 5 });
        ctx.restore();
      }

      if (r.ouch > 0) {
        Art.text('拍错了！', W * 0.5, H * 0.245, Math.round(H * 0.050), '#ff5555', { stroke: '#fff8ec', lw: 6 });
      }
    },
  };
})();

(function () {
  const lv = getLevel('beatkeep');
  if (lv) lv.impl = makeRH(KitBeatkeep);
  globalThis.KitBeatkeep = KitBeatkeep;
})();
