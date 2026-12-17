//  3-3 三只螃蟹 Crab Snacks
//  立体沙滩：海平线、浪花、湿沙反光三层向前展开，三只螃蟹在沙脊上传零食。
//  先听同伴传递的节奏（示范），再在同样的拍位照抄：点击＝双钳同合。
//  原作左右两键同按＝双钳，单键端一次点击让两只钳子同时合拢。
const KitCrabs = (function () {
  const BPM = 112, BS = 60 / BPM;
  const PRE = 0.4 * BS;
  const P = [], DEMO = [];
  const GROUPS = [
    [[0, 1]],
    [[0, 0.5]],
    [[0, 1]],
    [[0, 0.5, 1]],
    [[0, 1]],
    [[0, 0.5]],
    [[0, 0.5, 1]],
    [[0, 1]],
  ];
  GROUPS.forEach((g, gi) => {
    const b = gi * 5;
    g[0].forEach(off => DEMO.push({ b: b + off, s: 'bounce' }));
    g[0].forEach(off => P.push({ beat: b + 2 + off, kind: 'tap', pre: PRE, tag: 'both' }));
  });

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 7], [2, 4], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;
  const XS = () => [W * 0.20, W * 0.47, W * 0.76];

  // —— 螃蟹：壳渐变 + 花纹 + 两节腿 + 大钳 ——
  function crab(x, y, s, col, o) {
    o = o || {};
    const claw = Math.max(0, Math.min(1, o.claw || 0));
    const dark = Art.shade(col, -0.22), light = Art.shade(col, 0.12);
    // 影子
    Art.shadow(x, y + s * 0.02, s * 0.60, 0.20);
    // 腿（两侧各三根，两节 + 尖）
    for (const sd of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        const hipX = x + sd * s * 0.38, hipY = y - s * 0.26 + i * s * 0.02;
        const spread = sd * (0.30 + i * 0.10);
        const kneeX = hipX + sd * s * 0.20, kneeY = hipY - s * 0.10 + i * s * 0.03;
        const tipX = kneeX + sd * s * 0.16, tipY = y + s * 0.005;
        ctx.strokeStyle = dark; ctx.lineWidth = Math.max(2.4, s * 0.055); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.quadraticCurveTo(hipX + sd * s * 0.10, hipY - s * 0.16, kneeX, kneeY); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(kneeX, kneeY); ctx.quadraticCurveTo(kneeX + sd * s * 0.12, kneeY + s * 0.10 + spread * 0.02, tipX, tipY); ctx.stroke();
        ctx.lineCap = 'butt';
      }
    }
    // 钳（在身后侧先画一只，前面画另一只）
    const drawClaw = (sd) => {
      const bx = x + sd * s * 0.44, by = y - s * 0.42;
      const ang = sd > 0 ? -0.62 : Math.PI + 0.62;
      // 臂
      ctx.strokeStyle = dark; ctx.lineWidth = Math.max(3, s * 0.10); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(ang) * s * 0.26, by + Math.sin(ang) * s * 0.26); ctx.stroke();
      ctx.lineCap = 'butt';
      const px = bx + Math.cos(ang) * s * 0.26, py = by + Math.sin(ang) * s * 0.26;
      // 钳基
      ctx.beginPath(); ctx.arc(px, py, s * 0.15, 0, _TAU);
      ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, s * 0.035); ctx.stroke();
      // 上下两片钳（张开角随 claw 变小）
      const op = 0.55 - claw * 0.42;
      for (const dir of [-1, 1]) {
        const a0 = ang + dir * op;
        const tx = px + Math.cos(a0) * s * 0.30, ty = py + Math.sin(a0) * s * 0.30;
        ctx.strokeStyle = INK; ctx.lineWidth = s * 0.115 + 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.strokeStyle = col; ctx.lineWidth = s * 0.115;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(tx, ty); ctx.stroke();
        ctx.lineCap = 'butt';
        // 钳尖内侧亮
        ctx.strokeStyle = light; ctx.lineWidth = Math.max(1.4, s * 0.03);
        ctx.beginPath(); ctx.moveTo(px + Math.cos(a0 + dir * 0.22) * s * 0.10, py + Math.sin(a0 + dir * 0.22) * s * 0.10);
        ctx.lineTo(tx - Math.cos(a0) * s * 0.03, ty - Math.sin(a0) * s * 0.03); ctx.stroke();
      }
    };
    drawClaw(-1);
    // 壳
    const shellCY = y - s * 0.50;
    ctx.beginPath(); ctx.ellipse(x, shellCY, s * 0.55, s * 0.40, 0, 0, _TAU);
    const sg = ctx.createRadialGradient(x - s * 0.18, shellCY - s * 0.20, s * 0.05, x, shellCY, s * 0.62);
    sg.addColorStop(0, light); sg.addColorStop(0.55, col); sg.addColorStop(1, dark);
    ctx.fillStyle = sg; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, s * 0.035); ctx.stroke();
    // 花纹
    ctx.save();
    ctx.beginPath(); ctx.ellipse(x, shellCY, s * 0.55, s * 0.40, 0, 0, _TAU); ctx.clip();
    if (o.pat === 'stripes') {
      ctx.fillStyle = 'rgba(255,255,255,.30)';
      for (let i = -2; i <= 2; i++) ctx.fillRect(x - s * 0.6 + i * s * 0.22, shellCY - s * 0.5, s * 0.09, s);
    } else if (o.pat === 'heart') {
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath();
      ctx.arc(x - s * 0.06, shellCY - s * 0.10, s * 0.10, 0, _TAU);
      ctx.arc(x + s * 0.06, shellCY - s * 0.10, s * 0.10, 0, _TAU);
      ctx.moveTo(x - s * 0.16, shellCY - s * 0.04);
      ctx.lineTo(x, shellCY + s * 0.18); ctx.lineTo(x + s * 0.16, shellCY - s * 0.04);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.arc(x + Math.cos(i * 2.4) * s * 0.30, shellCY + Math.sin(i * 2.4) * s * 0.20, s * 0.035, 0, _TAU); ctx.fill();
      }
    }
    // 壳顶高光
    ctx.fillStyle = 'rgba(255,255,255,.30)';
    ctx.beginPath(); ctx.ellipse(x - s * 0.16, shellCY - s * 0.20, s * 0.24, s * 0.10, -0.35, 0, _TAU); ctx.fill();
    ctx.restore();
    // 壳缘（浅色边）
    ctx.strokeStyle = light; ctx.lineWidth = Math.max(1.4, s * 0.030);
    ctx.beginPath(); ctx.ellipse(x, shellCY, s * 0.50, s * 0.355, 0, 0.25, Math.PI - 0.25); ctx.stroke();
    // 眼柄 + 眼
    const eyeLook = (o.look || 0) * 1e0;
    for (const sd of [-1, 1]) {
      const ex = x + sd * s * 0.17, ey = shellCY - s * 0.62;
      ctx.strokeStyle = INK; ctx.lineWidth = s * 0.075 + 3.4;
      ctx.beginPath(); ctx.moveTo(x + sd * s * 0.16, shellCY - s * 0.30); ctx.lineTo(ex, ey + s * 0.05); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = s * 0.075;
      ctx.beginPath(); ctx.moveTo(x + sd * s * 0.16, shellCY - s * 0.30); ctx.lineTo(ex, ey + s * 0.05); ctx.stroke();
      Art.circle(ex, ey, s * 0.095, '#ffffff');
      if (o.mood === 'ouch') {
        ctx.strokeStyle = PAL.ink; ctx.lineWidth = Math.max(1.6, s * 0.028);
        ctx.beginPath(); ctx.moveTo(ex - s * 0.04, ey - s * 0.04); ctx.lineTo(ex + s * 0.04, ey + s * 0.04); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(ex + s * 0.04, ey - s * 0.04); ctx.lineTo(ex - s * 0.04, ey + s * 0.04); ctx.stroke();
      } else {
        Art.circle(ex + eyeLook * s * 0.03, ey + s * 0.01, s * 0.045, PAL.ink);
        Art.circle(ex + eyeLook * s * 0.03 - s * 0.012, ey - s * 0.005, s * 0.014, '#fff');
      }
    }
    // 嘴
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = Math.max(1.4, s * 0.032);
    if (o.mood === 'happy') {
      ctx.beginPath(); ctx.arc(x, shellCY + s * 0.10, s * 0.09, 0.2, Math.PI - 0.2); ctx.stroke();
    } else if (o.mood === 'ouch') {
      ctx.beginPath(); ctx.arc(x, shellCY + s * 0.22, s * 0.07, Math.PI + 0.3, _TAU - 0.3); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(x - s * 0.06, shellCY + s * 0.16); ctx.lineTo(x + s * 0.06, shellCY + s * 0.16); ctx.stroke();
    }
    drawClaw(1);
    // 纹理小点（壳上的细粒）
    ctx.fillStyle = 'rgba(0,0,0,.10)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(x + Math.cos(i * 1.7 + 1) * s * 0.34, shellCY + Math.sin(i * 1.7 + 1) * s * 0.22, s * 0.014, 0, _TAU); ctx.fill();
    }
  }

  return {
    id: 'crabs', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '三只螃蟹', subtitle: ['先听同伴传零食的节奏', '在接下来的两拍照抄：点击＝双钳同合'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const demoDefs = (st.O && st.O.demos) || DEMO;
      const demo = demoDefs.filter(d => !rng || (d.b >= rng[0] - 1e-6 && d.b < rng[1] - 1e-6));
      const br = (st.O && st.O.blockBeatRanges) || [];
      st.runtime = {
        demo: demo.map(d => ({ t: st.playStart + (d.b - shift) * st.beatSec, fired: false })),
        demoFlash: 0, clawT: -9, ouch: 0, pile: 0, bits: [], passT: -9,
        blocked: false,
        blockRanges: br.map(x => [x[0] - shift, x[1] - shift]),
      };
    },

    onCue(c, t, st) { playSfx('bounce'); st.runtime.passT = t; },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.clawT = t;
      r.pile = Math.min(5, r.pile + 1);
      playSfx('bounce'); playSfx('dig');
      if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.76, y: GY() - H * 0.08 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.demoFlash > 0) r.demoFlash -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.45);
      if (st.phase === 'playing') {
        if (r.blockRanges && r.blockRanges.length) {
          const bp = (t - st.playStart) / st.beatSec;
          r.blocked = r.blockRanges.some(x => bp >= x[0] && bp < x[1]);
        } else {
          r.blocked = false;
        }
        for (const ev of r.demo) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); r.demoFlash = 0.18; r.passT = t; }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY(), s = H * 0.22;
      const r = st.runtime;
      const xs = XS();
      const bp = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : 0;
      const zoom = bp >= 16 ? 1 + Math.min(0.05, (bp - 16) * 0.01) : 1;

      Art.backdrop('#a8e2ff', '#ffe7b8', gy, '#e8c07f');

      Art.camera(zoom, W * 0.5, H * 0.6, () => {
        // —— 天空 / 太阳 ——
        const seaY = gy - H * 0.16;
        const skyG = ctx.createLinearGradient(0, 0, 0, seaY);
        skyG.addColorStop(0, '#8fd4ff'); skyG.addColorStop(0.62, '#cfeeff'); skyG.addColorStop(0.78, '#fdf0d0');
        ctx.fillStyle = skyG; ctx.fillRect(0, 0, W, seaY);
        // 太阳 + 光晕 + 旋转光芒
        const sunX = W * 0.87, sunY = H * 0.135, sunR = H * 0.065;
        const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.5, sunX, sunY, sunR * 3);
        sunGlow.addColorStop(0, 'rgba(255,244,180,.55)'); sunGlow.addColorStop(1, 'rgba(255,244,180,0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath(); ctx.arc(sunX, sunY, sunR * 3, 0, _TAU); ctx.fill();
        ctx.save(); ctx.translate(sunX, sunY); ctx.rotate(t * 0.12);
        ctx.fillStyle = 'rgba(255,238,150,.55)';
        for (let i = 0; i < 12; i++) {
          ctx.rotate(_TAU / 12);
          ctx.beginPath(); ctx.moveTo(sunR * 1.2, 0); ctx.lineTo(sunR * 1.9, -sunR * 0.10); ctx.lineTo(sunR * 1.9, sunR * 0.10); ctx.closePath(); ctx.fill();
        }
        ctx.restore();
        Art.circle(sunX, sunY, sunR, '#ffe066');
        // 云
        const puff = (x, y, w, a) => {
          ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(x, y, w * 0.42, 0, _TAU);
          ctx.arc(x + w * 0.36, y - w * 0.10, w * 0.34, 0, _TAU);
          ctx.arc(x - w * 0.36, y - w * 0.05, w * 0.30, 0, _TAU);
          ctx.arc(x + w * 0.10, y + w * 0.10, w * 0.30, 0, _TAU);
          ctx.arc(x - w * 0.10, y + w * 0.14, w * 0.28, 0, _TAU);
          ctx.fill();
          ctx.restore();
        };
        puff(((t * 7) % (W + 200)) - 100, H * 0.10, W * 0.11, 0.92);
        puff(W * 0.42 + Math.sin(t * 0.3) * 10, H * 0.07, W * 0.08, 0.70);
        // 海鸥
        ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
        for (const [gx, gyy] of [[0.30, 0.17], [0.38, 0.13]]) {
          const x = W * gx + Math.sin(t + gx * 9) * 8, y = H * gyy;
          ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.quadraticCurveTo(x - 3, y - 5, x, y); ctx.quadraticCurveTo(x + 3, y - 5, x + 7, y); ctx.stroke();
        }

        // —— 海（分段色带 + 波光）——
        const seaG = ctx.createLinearGradient(0, seaY, 0, gy - H * 0.02);
        seaG.addColorStop(0, '#2fa7cf'); seaG.addColorStop(0.55, '#43c0e0'); seaG.addColorStop(1, '#79e0ee');
        ctx.fillStyle = seaG; ctx.fillRect(0, seaY, W, gy - H * 0.02 - seaY);
        // 波纹（越近越粗）
        for (let i = 0; i < 7; i++) {
          const y = seaY + (gy - H * 0.02 - seaY) * (i / 7) * (i / 7) + 2;
          ctx.strokeStyle = `rgba(255,255,255,${0.16 + i * 0.045})`;
          ctx.lineWidth = 1.2 + i * 0.5;
          ctx.beginPath();
          for (let x = 0; x <= W; x += 24) {
            const yy = y + Math.sin(x * 0.03 + t * 1.8 + i * 1.3) * (1 + i * 0.5);
            x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
          }
          ctx.stroke();
        }
        // 太阳倒影
        ctx.fillStyle = 'rgba(255,235,150,.35)';
        for (let i = 0; i < 6; i++) {
          const yy = seaY + 3 + i * H * 0.011;
          const ww = W * (0.05 + i * 0.012) * (0.8 + 0.2 * Math.sin(t * 2 + i));
          ctx.fillRect(sunX - ww / 2, yy, ww, 2);
        }
        // 帆船
        const bx = W * 0.16 + Math.sin(t * 0.8) * 5, by = seaY + H * 0.02;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.moveTo(bx, by - H * 0.055); ctx.lineTo(bx + W * 0.024, by - 2); ctx.lineTo(bx, by - 2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillStyle = '#e8503a';
        ctx.beginPath(); ctx.moveTo(bx - 15, by - 1); ctx.lineTo(bx + 16, by - 1); ctx.lineTo(bx + 10, by + 5); ctx.lineTo(bx - 10, by + 5); ctx.closePath(); ctx.fill(); ctx.stroke();

        // —— 沙滩（近大远小的透视沙纹）——
        const shoreY = gy - H * 0.015;
        const sandG = ctx.createLinearGradient(0, shoreY, 0, H);
        sandG.addColorStop(0, '#ffe9b8'); sandG.addColorStop(0.35, '#f6d795'); sandG.addColorStop(1, '#d9a967');
        ctx.fillStyle = sandG; ctx.fillRect(0, shoreY, W, H - shoreY);
        // 浪缘泡沫
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 16) {
          const yy = shoreY + Math.sin(x * 0.045 + t * 2.2) * 2.4;
          x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
        }
        ctx.stroke();
        // 湿沙反光条
        ctx.fillStyle = 'rgba(255,255,255,.22)';
        ctx.fillRect(0, shoreY, W, H * 0.012);
        // 透视沙纹（向下散开）
        ctx.save();
        ctx.beginPath(); ctx.rect(0, shoreY, W, H - shoreY); ctx.clip();
        ctx.strokeStyle = 'rgba(190,140,70,.28)'; ctx.lineWidth = 1.6;
        for (let i = 0; i < 9; i++) {
          const q = (i + 0.5) / 9;
          ctx.beginPath();
          ctx.moveTo(W * q, shoreY);
          ctx.lineTo(W * (q - 0.24), H);
          ctx.stroke();
        }
        for (let i = 1; i < 4; i++) {
          const q = i / 4;
          const yy = shoreY + (H - shoreY) * q * q;
          ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
        }
        ctx.restore();
        // 沙粒小点
        ctx.fillStyle = 'rgba(160,110,50,.30)';
        for (let i = 0; i < 40; i++) {
          const px2 = (i * 149 + 23) % W;
          const q = (i % 7) / 7;
          const py2 = shoreY + (H - shoreY) * q * q + 6;
          ctx.fillRect(px2, py2, 2, 2);
        }
        // 小沙堡（远）
        const cax = W * 0.08, cay = gy - H * 0.045, caw = W * 0.05;
        ctx.fillStyle = '#e8c78a';
        ctx.beginPath(); ctx.rect(cax - caw / 2, cay - H * 0.045, caw, H * 0.045); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.fillRect(cax - caw / 2 - 4, cay - H * 0.055, caw + 8, H * 0.012);
        ctx.beginPath(); ctx.moveTo(cax - caw / 2, cay - H * 0.055); ctx.lineTo(cax, cay - H * 0.075); ctx.lineTo(cax + caw / 2, cay - H * 0.055); ctx.closePath(); ctx.fill();
        // 海星
        const starX = W * 0.90, starY = gy + H * 0.05;
        ctx.save(); ctx.translate(starX, starY); ctx.rotate(0.4);
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rr = i % 2 === 0 ? H * 0.022 : H * 0.009;
          const a = i * Math.PI / 5;
          i === 0 ? ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr) : ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath(); ctx.fillStyle = '#ff9a6b'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
        ctx.restore();
        // 贝壳
        for (let i = 0; i < 3; i++) {
          const shx = W * (0.33 + i * 0.10), shy = gy + H * (0.06 + i * 0.03);
          ctx.beginPath(); ctx.ellipse(shx, shy, H * 0.012, H * 0.009, 0.3 * i, Math.PI, _TAU); ctx.fillStyle = i % 2 ? '#ffd0d8' : '#ffe9c0'; ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke();
        }
        // 遮阳伞（右后景）
        const ux = W * 0.955, uy = gy - H * 0.15;
        ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(ux, uy + H * 0.02); ctx.lineTo(ux - 5, gy - H * 0.01); ctx.stroke();
        for (let i = 0; i < 4; i++) {
          const a0 = Math.PI + i * Math.PI / 4, a1 = a0 + Math.PI / 4;
          ctx.beginPath(); ctx.moveTo(ux, uy);
          ctx.arc(ux, uy, H * 0.085, a0, a1); ctx.closePath();
          ctx.fillStyle = i % 2 ? '#ff8fb1' : '#fff7e0'; ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
        }
        // 前景棕榈叶阴影（左上角）
        ctx.save();
        ctx.globalAlpha = 0.10;
        ctx.translate(-W * 0.06, -H * 0.08); ctx.rotate(0.5);
        ctx.fillStyle = '#2a5a3a';
        for (let i = 0; i < 5; i++) {
          ctx.save(); ctx.rotate(-0.45 + i * 0.22);
          ctx.beginPath(); ctx.ellipse(W * 0.12, 0, W * 0.12, H * 0.026, 0, 0, _TAU); ctx.fill();
          ctx.restore();
        }
        ctx.restore();

        // —— 沙堆（玩家岸边，命中长高）——
        ctx.beginPath();
        ctx.ellipse(xs[2] + s * 0.30, gy + s * 0.10, s * (0.55 + r.pile * 0.05), s * (0.10 + r.pile * 0.04), 0, Math.PI, 0);
        ctx.fillStyle = '#e3b56a'; ctx.fill();
        ctx.strokeStyle = 'rgba(150,100,40,.4)'; ctx.lineWidth = 1.6; ctx.stroke();
        // 中蟹被挡（crabs2 用 opts.blockMid / blockBeatRanges 开启）
        const block = !!st.O.blockMid || r.blocked;
        const cp = (t - r.clawT) / 0.22;
        const clawNow = (cp >= 0 && cp <= 1) ? Math.sin(cp * Math.PI) : 0;
        const bob = r.demoFlash > 0 ? -H * 0.015 : 0;
        const demoClaw = r.demoFlash > 0 ? 1 : 0;
        // 左 NPC
        crab(xs[0], gy + bob, s, '#e8503a', { claw: demoClaw, mood: demoClaw ? 'happy' : 'flat', pat: 'dots' });
        // 中 NPC / 岩石
        if (!block) crab(xs[1], gy + bob, s * 0.94, '#f0a030', { claw: demoClaw, mood: demoClaw ? 'happy' : 'flat', pat: 'stripes' });
        else {
          ctx.beginPath();
          ctx.moveTo(xs[1] - s * 0.85, gy);
          ctx.quadraticCurveTo(xs[1] - s * 0.55, gy - s * 1.35, xs[1], gy - s * 1.42);
          ctx.quadraticCurveTo(xs[1] + s * 0.6, gy - s * 1.25, xs[1] + s * 0.85, gy);
          ctx.closePath(); ctx.fillStyle = '#8b96a8'; ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
          Art.circle(xs[1] - s * 0.25, gy - s * 0.85, s * 0.18, 'rgba(255,255,255,.25)');
          // 露出眼柄
          crab(xs[1], gy + s * 0.18, s * 0.5, '#f0a030', { claw: 0, mood: 'ouch', pat: 'stripes', look: -1 });
        }
        // 玩家蟹
        const cur = st.phase === 'playing' ? st.cues.find(c => !c.judged && t >= c.t - c.pre && t <= c.t + 0.35) : null;
        const single = cur && cur.tag === 'single';
        crab(xs[2], gy, s, '#d94a6a', {
          claw: clawNow * (single ? 0.8 : 1), mood: r.ouch > 0 ? 'ouch' : 'happy', pat: 'heart',
          look: cur ? 1 : 0,
        });
        // 零食球在蟹间传递
        if (cur) {
          const k = Math.max(0, Math.min(1, (t - (cur.t - cur.pre)) / Math.max(0.08, cur.pre)));
          const fromX = block ? xs[0] : xs[1];
          const bx3 = fromX + (xs[2] - fromX) * k;
          const arcUp = block ? s * 0.85 : s * 0.45;
          const by3 = gy - s * 0.95 - Math.sin(k * Math.PI) * arcUp;
          // 球影
          ctx.fillStyle = 'rgba(0,0,0,.16)';
          ctx.beginPath(); ctx.ellipse(bx3, gy - s * 0.06, s * 0.14, s * 0.04, 0, 0, _TAU); ctx.fill();
          // 零食（圆饼干 + 高光）
          Art.circle(bx3, by3, s * 0.20, single ? '#8ed07a' : '#ffcf3f');
          ctx.strokeStyle = 'rgba(140,90,20,.5)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(bx3, by3, s * 0.10, 0.3, 2.4); ctx.stroke();
          Art.circle(bx3 - s * 0.06, by3 - s * 0.07, s * 0.045, 'rgba(255,255,255,.7)');
        } else if (r.demoFlash > 0) {
          Art.circle((block ? xs[0] : xs[1]) - s * 0.6, gy - s * 1.05, s * 0.18, '#ffcf3f');
        }
        // 玩家标签
        ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, H * 0.006); ctx.strokeStyle = 'rgba(35,33,43,.55)';
        ctx.strokeText('你', xs[2], gy - s * 1.52); ctx.fillStyle = '#fff';
        ctx.fillText('你', xs[2], gy - s * 1.52);
        // 粒子
        for (const f of r.bits) {
          const p = (t - f.t) / 0.45;
          ctx.globalAlpha = 1 - p;
          for (let i = 0; i < 5; i++) {
            const a = i * 1.256;
            Art.circle(f.x + Math.cos(a) * p * s * 0.5, f.y + Math.sin(a) * p * s * 0.35, s * 0.06, '#ffe08a');
          }
          ctx.globalAlpha = 1;
        }
        if (r.ouch > 0) {
          ctx.font = `bold ${Math.round(H * 0.04)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, H * 0.007); ctx.strokeStyle = 'rgba(255,255,255,.85)';
          ctx.strokeText('掉了！', xs[2], gy - s * 1.85);
          ctx.fillStyle = '#ff5555';
          ctx.fillText('掉了！', xs[2], gy - s * 1.85);
        }
      });
    },
  };
})();

(function () {
  const lv = getLevel('crabs');
  if (lv) lv.impl = makeRH(KitCrabs);
  globalThis.KitCrabs = KitCrabs;
})();
