//  3-2 哈湫月亮 Sneezy Moon
//  夜景：三层山丘向远处收，大月亮悬在夜空打喷嚏。喷嚏掀起的风从左下扫过来，
//  小睡衣少年要趁喷嚏那一拍向前冲刺穿过。长喷嚏第 3 拍、短喷嚏第 2 拍。
const KitSneezymoon = (function () {
  const BPM = 104, BS = 60 / BPM;
  const P = [];
  const STARTS = [0, 4, 8, 12, 16, 20, 24, 28];
  STARTS.forEach((b, i) => {
    if (i % 2 === 0) P.push({ beat: b + 2, kind: 'tap', pre: 2 * BS, tag: 'long' });
    else P.push({ beat: b + 1, kind: 'tap', pre: 1 * BS, tag: 'short' });
  });

  const SONG = [];
  for (let bar = 0; bar < 9; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.84;
  const MOON = () => ({ x: W * 0.72, y: H * 0.27, r: H * 0.175 });
  const KIDX = () => W * 0.27;

  // —— 睡衣少年（侧脸朝右）：睡帽 + 黄围巾 + 条纹睡衣 + 兔拖鞋 ——
  function kid(x, gy, s, o) {
    o = o || {};
    const pose = o.pose || 'stand';
    const ph = o.phase || 0;
    const lean = pose === 'dash' ? 0.34 : (pose === 'ouch' ? -0.30 : 0);
    const ink = INK, lw = Math.max(2, s * 0.014);
    ctx.save();
    ctx.translate(x, gy); ctx.rotate(lean); ctx.translate(-x, -gy);
    Art.shadow(x, gy + s * 0.01, s * 0.20, 0.22);
    const hipY = gy - s * 0.34, shY = gy - s * 0.60, headR = s * 0.155, headCY = gy - s * 0.77;
    // 腿
    let thF = 1.45, shF = 1.45, thB = 1.55, shB = 1.55;
    if (pose === 'run') {
      const st = Math.sin(ph * _TAU);
      thF = Math.PI / 2 + st * 0.60; shF = thF + Math.max(0, -st) * 0.80;
      thB = Math.PI / 2 - st * 0.60; shB = thB + Math.max(0, st) * 0.80;
    } else if (pose === 'dash') {
      thF = 1.05; shF = 0.75; thB = 2.10; shB = 2.40;
    } else if (pose === 'ouch') {
      thF = 1.25; shF = 1.55; thB = 1.80; shB = 1.95;
    }
    const legW = s * 0.075;
    const leg = (hx, th, sh, tone) => {
      const kx = hx + Math.cos(th) * s * 0.17, ky = hipY + Math.sin(th) * s * 0.17;
      const ax = kx + Math.cos(sh) * s * 0.16, ay = ky + Math.sin(sh) * s * 0.16;
      Art.limb(hx, hipY, th, s * 0.17, legW, tone);
      Art.limb(kx, ky, sh, s * 0.16, legW * 0.9, tone);
      // 兔拖鞋
      ctx.beginPath(); ctx.ellipse(ax + s * 0.02, ay + s * 0.012, s * 0.062, s * 0.032, 0.1, 0, _TAU);
      ctx.fillStyle = '#f6f2ea'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.fillStyle = '#f6f2ea';
      ctx.beginPath(); ctx.ellipse(ax - s * 0.01, ay - s * 0.026, s * 0.014, s * 0.026, -0.3, 0, _TAU); ctx.fill(); ctx.stroke();
      Art.circle(ax + s * 0.025, ay + s * 0.012, s * 0.008, '#ff8fb1');
    };
    leg(x - s * 0.03, thB, shB, '#4a6aa8');
    // 后臂
    let armB = 1.9;
    if (pose === 'run') armB = Math.PI / 2 + Math.sin(ph * _TAU) * 0.55;
    if (pose === 'dash') armB = 2.5;
    if (pose === 'ouch') armB = -1.1;
    Art.limb(x - s * 0.02, shY + s * 0.05, armB, s * 0.24, s * 0.062, '#4a6aa8');
    ctx.beginPath(); ctx.arc(x - s * 0.02 + Math.cos(armB) * s * 0.24, shY + s * 0.05 + Math.sin(armB) * s * 0.24, s * 0.038, 0, _TAU);
    ctx.fillStyle = '#ffd9b0'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    leg(x + s * 0.02, thF, shF, '#5b7fc0');
    // 躯干（条纹睡衣）
    const tw = s * 0.155, rr = s * 0.05;
    const torsoPath = () => {
      const x0 = x - tw / 2, y0 = shY - s * 0.02, w0 = tw, h0 = hipY - shY + s * 0.05;
      ctx.beginPath();
      ctx.moveTo(x0 + rr, y0);
      ctx.lineTo(x0 + w0 - rr, y0);
      ctx.quadraticCurveTo(x0 + w0, y0, x0 + w0, y0 + rr);
      ctx.lineTo(x0 + w0, y0 + h0 - rr);
      ctx.quadraticCurveTo(x0 + w0, y0 + h0, x0 + w0 - rr, y0 + h0);
      ctx.lineTo(x0 + rr, y0 + h0);
      ctx.quadraticCurveTo(x0, y0 + h0, x0, y0 + h0 - rr);
      ctx.lineTo(x0, y0 + rr);
      ctx.quadraticCurveTo(x0, y0, x0 + rr, y0);
      ctx.closePath();
    };
    ctx.save();
    torsoPath(); ctx.clip();
    ctx.fillStyle = '#6f93d6'; ctx.fillRect(x - tw / 2, shY - s * 0.02, tw, hipY - shY + s * 0.05);
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 4; i++) ctx.fillRect(x - tw / 2, shY + s * 0.02 + i * s * 0.07, tw, s * 0.024);
    ctx.restore();
    torsoPath();
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 黄围巾（尾巴向后飘）
    ctx.fillStyle = '#ffcf3f';
    ctx.beginPath(); ctx.arc(x, shY + s * 0.005, headR * 0.52, 0.15, Math.PI - 0.15); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    const flap = Math.sin((o.t || 0) * 7 + (pose === 'dash' ? 2 : 0)) * s * 0.03;
    ctx.beginPath();
    ctx.moveTo(x - headR * 0.30, shY - s * 0.005);
    ctx.quadraticCurveTo(x - s * 0.24, shY - s * 0.05 + flap, x - s * 0.36, shY + s * 0.01 + flap);
    ctx.quadraticCurveTo(x - s * 0.22, shY + s * 0.05, x - headR * 0.30, shY + s * 0.03);
    ctx.closePath(); ctx.fillStyle = '#f5b91f'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    // 前臂
    let armF = 1.35;
    if (pose === 'run') armF = Math.PI / 2 - Math.sin(ph * _TAU) * 0.55;
    if (pose === 'dash') armF = -0.55;
    if (pose === 'ouch') armF = -1.5;
    Art.limb(x + s * 0.03, shY + s * 0.05, armF, s * 0.25, s * 0.066, '#6f93d6');
    ctx.beginPath(); ctx.arc(x + s * 0.03 + Math.cos(armF) * s * 0.25, shY + s * 0.05 + Math.sin(armF) * s * 0.25, s * 0.040, 0, _TAU);
    ctx.fillStyle = '#ffd9b0'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 头
    Art.circle(x, headCY, headR, '#ffd9b0');
    // 睡帽（向后拖，帽尖垂到后颈）
    ctx.beginPath();
    ctx.moveTo(x - headR * 1.02, headCY - headR * 0.18);
    ctx.quadraticCurveTo(x - headR * 0.5, headCY - headR * 1.38, x + headR * 0.55, headCY - headR * 0.95);
    ctx.quadraticCurveTo(x + headR * 1.0, headCY - headR * 0.55, x + headR * 0.92, headCY - headR * 0.18);
    ctx.quadraticCurveTo(x, headCY - headR * 0.62, x - headR * 1.02, headCY - headR * 0.18);
    ctx.closePath();
    ctx.fillStyle = '#e8503a'; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 帽尖软垂 + 绒球
    const droop = Math.sin((o.t || 0) * 5) * headR * 0.10;
    ctx.beginPath();
    ctx.moveTo(x - headR * 0.85, headCY - headR * 0.62);
    ctx.quadraticCurveTo(x - headR * 1.75, headCY - headR * 0.55 + droop, x - headR * 1.90, headCY + headR * 0.22 + droop);
    ctx.quadraticCurveTo(x - headR * 1.55, headCY - headR * 0.10, x - headR * 0.92, headCY - headR * 0.28);
    ctx.closePath(); ctx.fillStyle = '#e8503a'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    Art.circle(x - headR * 1.92, headCY + headR * 0.26 + droop, headR * 0.20, '#ffffff');
    // 帽箍
    ctx.fillStyle = '#f6f2ea';
    ctx.fillRect(x - headR * 1.0, headCY - headR * 0.30, headR * 1.9, headR * 0.18);
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7; ctx.strokeRect(x - headR * 1.0, headCY - headR * 0.30, headR * 1.9, headR * 0.18);
    // 脸：闭眼 + 微笑（睡着的样子）；ouch 时 X 眼
    if (pose === 'ouch') {
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2, headR * 0.09);
      ctx.beginPath(); ctx.moveTo(x + headR * 0.18, headCY - headR * 0.08); ctx.lineTo(x + headR * 0.44, headCY + headR * 0.10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + headR * 0.44, headCY - headR * 0.08); ctx.lineTo(x + headR * 0.18, headCY + headR * 0.10); ctx.stroke();
    } else {
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.6, headR * 0.08); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x + headR * 0.30, headCY + headR * 0.02, headR * 0.13, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.lineCap = 'butt';
    }
    // 腮红 + 嘴
    ctx.fillStyle = 'rgba(255,140,130,.45)';
    ctx.beginPath(); ctx.ellipse(x + headR * 0.55, headCY + headR * 0.34, headR * 0.18, headR * 0.10, 0, 0, _TAU); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.4, headR * 0.06);
    ctx.beginPath(); ctx.arc(x + headR * 0.36, headCY + headR * 0.42, headR * 0.14, 0.25, Math.PI - 0.25); ctx.stroke();
    ctx.restore();
  }

  return {
    id: 'sneezymoon', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '哈湫月亮', subtitle: ['月亮打喷嚏时冲刺穿过', '长喷嚏在第 3 拍，短喷嚏在第 2 拍'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) { st.runtime = { sneezeT: -9, sneezeKind: null, dashT: -9, ouch: 0, stars: [], puffs: [] }; },

    onCue(c, t, st) {
      const r = st.runtime;
      r.sneezeT = t; r.sneezeKind = c.tag;
      playSfx(c.tag === 'long' ? 'sneezeL' : 'sneezeS');
      r.stars.push({ t });
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.dashT = t;
      playSfx('whoosh'); if (g === 'perfect') playSfx('ding');
      for (let i = 0; i < 5; i++) r.puffs.push({ t, i });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.65; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.stars = r.stars.filter(f => t - f.t < 0.7);
      r.puffs = r.puffs.filter(f => t - f.t < 0.5);
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      const moon = MOON();
      Art.backdrop('#0e1734', '#39406e', null);
      const sn = t - r.sneezeT;
      const longK = r.sneezeKind === 'long' ? 0.95 : 0.55;
      const sneezing = sn >= 0 && sn < longK;

      // 相机：喷嚏时轻微推近月亮 + 抖动
      const zoom = 1 + (sneezing ? 0.03 : 0) + Math.sin(t * 0.5) * 0.004;
      const shakeX = sneezing ? Math.sin(t * 60) * H * 0.004 : 0;
      const shakeY = sneezing ? Math.cos(t * 53) * H * 0.003 : 0;
      ctx.save();
      ctx.translate(shakeX, shakeY);
      Art.camera(zoom, moon.x, moon.y, () => {
        // —— 星空 ——
        for (let i = 0; i < 26; i++) {
          const x = (i * 151 + 30) % W, y = (i * 67) % (H * 0.62);
          const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
          Art.circle(x, y, Math.max(1.2, H * 0.0045 * (0.6 + tw)), `rgba(255,240,190,${0.30 + tw * 0.55})`);
        }
        // 银河光带
        ctx.save();
        ctx.globalAlpha = 0.10;
        ctx.fillStyle = '#cfe0ff';
        ctx.beginPath();
        ctx.moveTo(0, H * 0.30); ctx.quadraticCurveTo(W * 0.5, H * 0.02, W, H * 0.18);
        ctx.lineTo(W, H * 0.30); ctx.quadraticCurveTo(W * 0.5, H * 0.12, 0, H * 0.40);
        ctx.closePath(); ctx.fill();
        ctx.restore();

        // —— 远山三层（越远越暗）——
        const hill = (baseY, amp, col, ph) => {
          ctx.beginPath();
          ctx.moveTo(-10, baseY + H * 0.30);
          for (let x = -10; x <= W + 10; x += 24) {
            const yy = baseY - Math.sin(x * 0.004 + ph) * amp - Math.sin(x * 0.0011 + ph * 2.1) * amp * 0.7;
            ctx.lineTo(x, yy);
          }
          ctx.lineTo(W + 10, baseY + H * 0.30);
          ctx.closePath(); ctx.fillStyle = col; ctx.fill();
        };
        hill(gy - H * 0.155, H * 0.035, '#1a2145', 0.6);
        // 远处小镇灯光（山脊上的小灯）
        for (let i = 0; i < 14; i++) {
          const lx = W * (0.06 + i * 0.068) + (i % 3) * 7;
          const ly = gy - H * 0.150 - Math.sin(lx * 0.0045 + 0.6) * H * 0.030;
          ctx.fillStyle = `rgba(255,214,120,${0.55 + 0.3 * Math.sin(t * 1.6 + i)})`;
          ctx.fillRect(lx, ly, 2.4, 3);
        }
        hill(gy - H * 0.085, H * 0.045, '#232b56', 2.3);
        hill(gy + H * 0.002, H * 0.055, '#2f386b', 4.1);

        // —— 前景山脊 ——
        ctx.beginPath();
        ctx.moveTo(-10, gy + H * 0.16);
        for (let x = -10; x <= W + 10; x += 18) {
          const yy = gy - Math.cos((x / W) * Math.PI * 0.9) * H * 0.012;
          ctx.lineTo(x, yy);
        }
        ctx.lineTo(W + 10, gy + H * 0.16);
        ctx.closePath();
        const fg = ctx.createLinearGradient(0, gy - H * 0.03, 0, gy + H * 0.16);
        fg.addColorStop(0, '#3a4378'); fg.addColorStop(1, '#242b52');
        ctx.fillStyle = fg; ctx.fill();
        // 草叶剪影
        ctx.strokeStyle = 'rgba(160,180,255,.30)'; ctx.lineWidth = 2;
        for (let i = 0; i < 20; i++) {
          const gx = (i * 97 + 13) % W;
          const gh = H * (0.012 + ((i * 7) % 5) * 0.004);
          ctx.beginPath(); ctx.moveTo(gx, gy + 2); ctx.quadraticCurveTo(gx + 4, gy - gh * 0.6, gx + 10, gy - gh); ctx.stroke();
        }
        // 萤火虫
        for (let i = 0; i < 6; i++) {
          const fx2 = (i * 173 + t * 9 + 40) % W;
          const fy2 = gy - H * 0.06 + Math.sin(t * 1.4 + i * 2.2) * H * 0.03;
          const gl = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
          Art.circle(fx2, fy2, H * 0.005, `rgba(220,255,160,${gl})`);
          Art.circle(fx2, fy2, H * 0.011, `rgba(220,255,160,${gl * 0.25})`);
        }

        // —— 月亮（带表情的大圆脸）——
        const squash = sneezing ? Math.sin(Math.min(1, sn / longK) * Math.PI) : 0;
        const breathe = 1 + Math.sin(t * 1.1) * 0.008;
        ctx.save();
        ctx.translate(moon.x, moon.y);
        ctx.scale(breathe * (1 - squash * 0.08), breathe * (1 - squash * 0.14));
        ctx.translate(0, squash * H * 0.02);
        // 月晕
        const halo = ctx.createRadialGradient(0, 0, moon.r * 0.9, 0, 0, moon.r * 2.0);
        halo.addColorStop(0, 'rgba(255,240,180,.35)'); halo.addColorStop(1, 'rgba(255,240,180,0)');
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(0, 0, moon.r * 2.0, 0, _TAU); ctx.fill();
        Art.circle(0, 0, moon.r, '#fff2b0');
        // 陨石坑
        ctx.fillStyle = 'rgba(230,196,110,.50)';
        ctx.beginPath(); ctx.arc(-moon.r * 0.40, -moon.r * 0.34, moon.r * 0.16, 0, _TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(moon.r * 0.34, moon.r * 0.42, moon.r * 0.12, 0, _TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(-moon.r * 0.20, moon.r * 0.52, moon.r * 0.09, 0, _TAU); ctx.fill();
        // 脸
        const mx = 0, my = 0;
        if (sneezing) {
          // 闭眼挤成 > < ，往下挤
          ctx.strokeStyle = INK; ctx.lineWidth = moon.r * 0.055; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(mx - moon.r * 0.44, my - moon.r * 0.16); ctx.lineTo(mx - moon.r * 0.22, my - moon.r * 0.05);
          ctx.moveTo(mx + moon.r * 0.22, my - moon.r * 0.05); ctx.lineTo(mx + moon.r * 0.44, my - moon.r * 0.16);
          ctx.stroke();
          // 大张嘴 + 舌头
          ctx.beginPath(); ctx.ellipse(mx, my + moon.r * 0.34, moon.r * 0.26, moon.r * 0.20, 0, 0, _TAU);
          ctx.fillStyle = '#b3403f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = moon.r * 0.03; ctx.stroke();
          ctx.beginPath(); ctx.ellipse(mx, my + moon.r * 0.44, moon.r * 0.14, moon.r * 0.08, 0, 0, Math.PI);
          ctx.fillStyle = '#ef8fa0'; ctx.fill();
          // 腮红鼓起来
          ctx.fillStyle = 'rgba(255,140,110,.55)';
          ctx.beginPath(); ctx.arc(mx - moon.r * 0.55, my + moon.r * 0.10, moon.r * 0.12, 0, _TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(mx + moon.r * 0.55, my + moon.r * 0.10, moon.r * 0.12, 0, _TAU); ctx.fill();
        } else {
          // 睡眼 + 微笑
          ctx.strokeStyle = INK; ctx.lineWidth = moon.r * 0.055; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(mx - moon.r * 0.30, my - moon.r * 0.10, moon.r * 0.09, 0.15, Math.PI - 0.15); ctx.stroke();
          ctx.beginPath(); ctx.arc(mx + moon.r * 0.30, my - moon.r * 0.10, moon.r * 0.09, 0.15, Math.PI - 0.15); ctx.stroke();
          ctx.beginPath(); ctx.arc(mx, my + moon.r * 0.22, moon.r * 0.16, 0.2, Math.PI - 0.2); ctx.stroke();
          ctx.fillStyle = 'rgba(255,150,120,.35)';
          ctx.beginPath(); ctx.arc(mx - moon.r * 0.52, my + moon.r * 0.14, moon.r * 0.10, 0, _TAU); ctx.fill();
          ctx.beginPath(); ctx.arc(mx + moon.r * 0.52, my + moon.r * 0.14, moon.r * 0.10, 0, _TAU); ctx.fill();
          // 鼻子
          Art.circle(mx, my + moon.r * 0.05, moon.r * 0.045, '#e0b25a');
        }
        ctx.restore();

        // —— 喷嚏气流（从月嘴向左下扫）——
        if (sneezing) {
          const k = Math.min(1, sn / longK);
          ctx.save();
          ctx.lineCap = 'round';
          for (let i = 0; i < 6; i++) {
            const a = Math.PI * 0.62 + i * 0.10;
            const r0 = moon.r * 0.9 + k * H * 0.14;
            const r1 = r0 + H * (0.07 + i * 0.012);
            ctx.strokeStyle = `rgba(255,255,255,${0.65 - i * 0.06})`;
            ctx.lineWidth = Math.max(2.5, H * 0.008);
            ctx.beginPath();
            ctx.moveTo(moon.x + Math.cos(a) * r0, moon.y + Math.sin(a) * r0);
            ctx.quadraticCurveTo(
              moon.x + Math.cos(a - 0.1) * (r0 + r1) * 0.60,
              moon.y + Math.sin(a - 0.1) * (r0 + r1) * 0.60,
              moon.x + Math.cos(a - 0.06) * r1, moon.y + Math.sin(a - 0.06) * r1);
            ctx.stroke();
          }
          // 被吹飞的叶子
          for (let i = 0; i < 4; i++) {
            const a = Math.PI * 0.68 + i * 0.13;
            const r0 = moon.r + k * H * (0.16 + i * 0.05);
            const lx = moon.x + Math.cos(a) * r0, ly = moon.y + Math.sin(a) * r0 + k * k * H * 0.05;
            ctx.save(); ctx.translate(lx, ly); ctx.rotate(t * 6 + i);
            ctx.beginPath(); ctx.ellipse(0, 0, H * 0.012, H * 0.005, 0, 0, _TAU);
            ctx.fillStyle = i % 2 ? '#c9a03a' : '#8fb85a'; ctx.fill();
            ctx.restore();
          }
          // 拟声词
          ctx.font = `bold ${Math.round(H * 0.046)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, H * 0.009); ctx.strokeStyle = 'rgba(35,33,43,.75)';
          const shout = r.sneezeKind === 'long' ? 'へーーっくしょん！' : 'へっくしょん！';
          ctx.strokeText(shout, moon.x - moon.r * 1.15, moon.y - moon.r * 0.95);
          ctx.fillStyle = '#fff2b0';
          ctx.fillText(shout, moon.x - moon.r * 1.15, moon.y - moon.r * 0.95);
          ctx.restore();
        }

        // —— 冲刺少年 ——
        const dp = (t - r.dashT) / 0.5;
        const dashing = dp >= 0 && dp <= 1;
        let px = KIDX(), py = gy;
        if (dashing) {
          px = KIDX() + Math.sin(dp * Math.PI) * W * 0.30;
          py = gy - Math.abs(Math.sin(dp * Math.PI)) * H * 0.05;
        }
        if (r.ouch > 0) px = KIDX() - Math.sin(r.ouch * 8) * W * 0.02;
        const bph = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : t * 1.6;
        // 冲刺速度线
        if (dashing) {
          ctx.strokeStyle = 'rgba(200,220,255,.55)'; ctx.lineWidth = 3;
          for (let i = 0; i < 4; i++) {
            const ly = py - H * (0.06 + i * 0.055);
            ctx.beginPath(); ctx.moveTo(px - W * 0.06 - i * 10, ly); ctx.lineTo(px - W * 0.16 - i * 14, ly); ctx.stroke();
          }
        }
        kid(px, py, H * 0.30, {
          pose: r.ouch > 0 ? 'ouch' : (dashing ? 'dash' : 'run'),
          phase: bph, t,
        });
        // 冲刺脚印烟
        for (const f of r.puffs) {
          const p = (t - f.t) / 0.5;
          const ax = KIDX() + W * (0.06 + f.i * 0.05);
          Art.circle(ax, gy - H * 0.01 - p * H * 0.01, H * (0.012 + p * 0.014), `rgba(220,230,255,${0.5 * (1 - p)})`);
        }
        // 玩家标签
        ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, H * 0.006); ctx.strokeStyle = 'rgba(20,18,40,.7)';
        ctx.strokeText('你', px, gy + H * 0.055); ctx.fillStyle = '#fff';
        ctx.fillText('你', px, gy + H * 0.055);

        if (r.ouch > 0) {
          ctx.font = `bold ${Math.round(H * 0.042)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(255,255,255,.85)';
          ctx.strokeText('被吹跑了…', W * 0.5, H * 0.16);
          ctx.fillStyle = '#ff7a7a';
          ctx.fillText('被吹跑了…', W * 0.5, H * 0.16);
        }
      });
      ctx.restore();
    },
  };
})();

(function () {
  const lv = getLevel('sneezymoon');
  if (lv) lv.impl = makeRH(KitSneezymoon);
  globalThis.KitSneezymoon = KitSneezymoon;
})();
