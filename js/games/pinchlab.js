//  2-4 捏捏研究室 Pop, Don't Drop
//  本生灯烧着的烧瓶里气泡膨胀的声音就是节奏示范：博士先示范一句，
//  紧接着在同样的拍位用白手套把升上来的气泡捏爆；长 pop 按住再松手，
//  蓝泡忍住别捏。手套从右下方伸来。
const KitPinchlab = (function () {
  const BPM = 108, BS = 60 / BPM;
  const PRE = 1.2 * BS;
  // 4 句节奏型：offset 为句内拍位（0~4），type: tap / hold(长 pop) / blue(蓝泡 dont)
  const PHRASES = [
    [[0, 'tap'], [1, 'tap'], [2.5, 'tap']],
    [[0, 'tap'], [0.5, 'tap'], [2, 'tap'], [3, 'hold']],
    [[0, 'tap'], [0.5, 'tap'], [1, 'tap'], [2.5, 'tap']],
    [[0, 'tap'], [1.5, 'tap'], [3, 'blue']],
    [[0, 'tap'], [0.5, 'tap'], [2, 'tap'], [3, 'hold']],
  ];
  const STARTS = [0, 8, 16, 24, 32];
  const P = [], DEMO = [];
  STARTS.forEach((b, gi) => {
    const ph = PHRASES[gi];
    ph.forEach(([off, ty]) => {
      DEMO.push({ b: b + off, s: ty === 'hold' ? 'popL' : (ty === 'blue' ? 'bub' : 'popS') });
    });
    ph.forEach(([off, ty]) => {
      const beat = b + 4 + off;
      if (ty === 'hold') P.push({ beat, kind: 'hold', dur: 1, pre: PRE, tag: 'hold' });
      else if (ty === 'blue') P.push({ beat, kind: 'dont', pre: PRE, tag: 'blue' });
      else P.push({ beat, kind: 'tap', pre: PRE, tag: 'pop' });
    });
  });

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 4], [1, 5], [2, 4], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;
  const DESK = () => GY() - H * 0.005;
  const FX = () => W * 0.50;
  const PINCHY = () => H * 0.40;

  // 大白手套：从右下方伸来，食指与拇指在 (px,py) 捏合。close 0~1
  function gloveHand(px, py, close, ouch, t) {
    const HND = H;
    const palmX = px + HND * (0.155 - ouch * 0.02), palmY = py + HND * 0.115;
    const jitter = ouch ? Math.sin(t * 40) * 2.4 : 0;
    ctx.save();
    ctx.translate(jitter, 0);
    // 手臂（右下角伸来的粗管）
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#23212b'; ctx.lineWidth = HND * 0.105;
    ctx.beginPath(); ctx.moveTo(W * 1.08, H * 1.10); ctx.quadraticCurveTo(W * 0.86, H * 0.72, palmX + HND * 0.04, palmY + HND * 0.06); ctx.stroke();
    ctx.strokeStyle = '#f4f6f9'; ctx.lineWidth = HND * 0.092;
    ctx.beginPath(); ctx.moveTo(W * 1.08, H * 1.10); ctx.quadraticCurveTo(W * 0.86, H * 0.72, palmX + HND * 0.04, palmY + HND * 0.06); ctx.stroke();
    // 袖口（蓝色松紧带）
    ctx.save();
    const ca = Math.atan2(palmY + HND * 0.06 - H * 0.72, palmX + HND * 0.04 - W * 0.86);
    ctx.translate(W * 0.86 + (palmX + HND * 0.04 - W * 0.86) * 0.72, H * 0.72 + (palmY + HND * 0.06 - H * 0.72) * 0.72);
    ctx.rotate(ca);
    ctx.fillStyle = '#4a7fd9';
    ctx.fillRect(-HND * 0.012, -HND * 0.052, HND * 0.040, HND * 0.104);
    ctx.strokeStyle = '#23212b'; ctx.lineWidth = 2.2;
    ctx.strokeRect(-HND * 0.012, -HND * 0.052, HND * 0.040, HND * 0.104);
    ctx.restore();
    // 手掌
    ctx.beginPath();
    ctx.ellipse(palmX, palmY, HND * 0.075, HND * 0.062, -0.55, 0, _TAU);
    ctx.fillStyle = '#f4f6f9'; ctx.fill();
    ctx.strokeStyle = '#23212b'; ctx.lineWidth = 2.6; ctx.stroke();
    // 两根手指（捏合时尖端靠拢）
    const tipY1 = py - HND * 0.012 + close * HND * 0.016;
    const tipY2 = py + HND * 0.030 - close * HND * 0.024;
    const drawFinger = (x1, y1, x2, y2, w) => {
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#23212b'; ctx.lineWidth = w + 4.4;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = '#f4f6f9'; ctx.lineWidth = w;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    };
    drawFinger(palmX - HND * 0.02, palmY - HND * 0.030, px, tipY1, HND * 0.034);
    drawFinger(palmX - HND * 0.03, palmY + HND * 0.040, px, tipY2, HND * 0.034);
    // 指关节褶皱
    ctx.strokeStyle = 'rgba(35,33,43,.25)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(palmX - HND * 0.01, palmY + HND * 0.005, HND * 0.030, 0.6, 2.2); ctx.stroke();
    ctx.restore();
  }

  // 博士（自制造型：白大褂 + 圆眼镜 + 灰白乱发 + 小胡子）
  function prof(x, gy, s, singing, flash) {
    Art.shadow(x, gy + 2, s * 0.28, 0.11);
    // 白大褂（只画上半身，站在台后）
    ctx.beginPath();
    ctx.moveTo(x - s * 0.30, gy);
    ctx.lineTo(x - s * 0.27, gy - s * 0.50);
    ctx.quadraticCurveTo(x - s * 0.25, gy - s * 0.60, x - s * 0.10, gy - s * 0.60);
    ctx.lineTo(x + s * 0.10, gy - s * 0.60);
    ctx.quadraticCurveTo(x + s * 0.25, gy - s * 0.60, x + s * 0.27, gy - s * 0.50);
    ctx.lineTo(x + s * 0.30, gy);
    ctx.closePath();
    ctx.fillStyle = '#f6f7f4'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    // 衣襟 + 口袋
    ctx.strokeStyle = '#c3c9d2'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x - s * 0.02, gy - s * 0.60); ctx.lineTo(x - s * 0.06, gy - s * 0.02); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.strokeRect(x + s * 0.10, gy - s * 0.30, s * 0.11, s * 0.10);
    // 听诊器
    ctx.strokeStyle = '#4a6580'; ctx.lineWidth = Math.max(2, s * 0.02);
    ctx.beginPath(); ctx.arc(x, gy - s * 0.55, s * 0.10, 0.15, Math.PI - 0.15); ctx.stroke();
    // 头
    const hy = gy - s * 0.78, hr = s * 0.185;
    // 乱发（灰白泡泡）
    ctx.fillStyle = '#eceef0';
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (0.92 + i * 0.145);
      Art.circle(x + Math.cos(a) * hr * 0.88, hy + Math.sin(a) * hr * 0.88, hr * 0.36, '#eceef0');
    }
    // 两侧鬓角
    Art.circle(x - hr * 0.95, hy + hr * 0.28, hr * 0.30, '#eceef0');
    Art.circle(x + hr * 0.95, hy + hr * 0.28, hr * 0.30, '#eceef0');
    Art.circle(x, hy, hr, '#ffd9b0');
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, hr * 0.10);
    ctx.beginPath(); ctx.arc(x, hy, hr, 0, _TAU); ctx.stroke();
    // 圆眼镜
    for (const sd of [-1, 1]) {
      const ex = x + sd * hr * 0.40, ey = hy + hr * 0.02;
      ctx.beginPath(); ctx.arc(ex, ey, hr * 0.30, 0, _TAU);
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, hr * 0.09); ctx.stroke();
      Art.circle(ex + sd * hr * 0.02, ey + hr * 0.02, hr * 0.075, INK);
    }
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, hr * 0.07);
    ctx.beginPath(); ctx.moveTo(x - hr * 0.10, hy + hr * 0.02); ctx.lineTo(x + hr * 0.10, hy + hr * 0.02); ctx.stroke();
    // 小胡子
    ctx.fillStyle = '#e4e6e8';
    ctx.beginPath(); ctx.ellipse(x - hr * 0.17, hy + hr * 0.50, hr * 0.20, hr * 0.09, 0.28, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + hr * 0.17, hy + hr * 0.50, hr * 0.20, hr * 0.09, -0.28, 0, _TAU); ctx.fill();
    // 嘴
    if (singing) {
      ctx.beginPath(); ctx.ellipse(x, hy + hr * 0.70, hr * 0.13, hr * 0.10, 0, 0, _TAU);
      ctx.fillStyle = '#b3403f'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    } else {
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, hr * 0.07);
      ctx.beginPath(); ctx.arc(x, hy + hr * 0.62, hr * 0.12, 0.2, Math.PI - 0.2); ctx.stroke();
    }
    // 举起的手 + 试管（示范时上下点）
    const armY = gy - s * 0.42 - (flash ? s * 0.10 : 0);
    ctx.strokeStyle = '#f6f7f4'; ctx.lineWidth = Math.max(4, s * 0.055); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + s * 0.20, gy - s * 0.44); ctx.lineTo(x + s * 0.34, armY); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.lineCap = 'butt';
    // 试管
    ctx.save();
    ctx.translate(x + s * 0.36, armY - s * 0.02);
    ctx.rotate(-0.25);
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    ctx.fillRect(-s * 0.022, -s * 0.09, s * 0.044, s * 0.13);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(-s * 0.022, -s * 0.09, s * 0.044, s * 0.13);
    ctx.fillStyle = '#8fe0a8';
    ctx.fillRect(-s * 0.018, s * 0.005, s * 0.036, s * 0.033);
    ctx.restore();
  }

  return {
    id: 'pinchlab', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '捏捏研究室', subtitle: ['烧瓶里的气泡声就是博士给的节奏示范', '照同样的拍位捏爆气泡，蓝泡忍住别捏'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const demoDefs = (st.O && st.O.demos) || DEMO;
      const demo = demoDefs.filter(d => !rng || (d.b >= rng[0] - 1e-6 && d.b < rng[1] - 1e-6));
      st.runtime = {
        demo: demo.map(d => ({ t: st.playStart + (d.b - shift) * st.beatSec, s: d.s, fired: false })),
        ouch: 0, pop: 0, popT: -9, demoFlash: 0, bits: [], holding: false, close: 0,
      };
    },

    onCue(c, t, st) { playSfx('bub'); st.runtime.demoFlash = 0.2; },
    onHoldStart(c, g, t, st) { playSfx('bub'); st.runtime.holding = true; },
    onHoldEnd(c, g, t, st) {
      st.runtime.holding = false;
      if (g === 'miss') { st.runtime.ouch = 0.6; playSfx('flag'); }
      else {
        st.runtime.popT = t; st.runtime.close = 1; playSfx('popL');
        if (g === 'perfect') playSfx('ding');
        st.runtime.bits.push({ t, x: FX(), y: PINCHY(), col: '#6fa8ff' });
      }
    },
    onHit(c, g, t, st) {
      if (c.kind === 'dont') { return; }
      st.runtime.popT = t; st.runtime.close = 1;
      playSfx('popS'); if (g === 'perfect') playSfx('ding');
      st.runtime.bits.push({ t, x: FX(), y: PINCHY(), col: PAL.red });
    },
    onWrong(c, t, st) { st.runtime.ouch = 0.6; st.runtime.bits.push({ t, x: FX(), y: PINCHY(), col: PAL.blue }); playSfx('flag'); },
    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.demoFlash > 0) r.demoFlash -= dt;
      r.close = Math.max(0, r.close - dt * 5);
      r.bits = r.bits.filter(f => t - f.t < 0.4);
      if (st.phase === 'playing') {
        for (const ev of r.demo) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); r.demoFlash = 0.18; }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY(), deskY = DESK(), fx = FX(), pinchY = PINCHY();
      const r = st.runtime;
      Art.backdrop('#eef6ff', '#c9dcf2', gy, '#5d7090');

      // —— 实验台（透视台面）——
      ctx.beginPath();
      ctx.moveTo(W * 0.02, deskY); ctx.lineTo(W * 0.98, deskY);
      ctx.lineTo(W, H); ctx.lineTo(0, H);
      ctx.closePath();
      const dg = ctx.createLinearGradient(0, deskY, 0, H);
      dg.addColorStop(0, '#cfdff0'); dg.addColorStop(0.28, '#5d7090'); dg.addColorStop(1, '#465873');
      ctx.fillStyle = dg; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
      // 台面前缘亮线 + 柜门
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fillRect(W * 0.02, deskY, W * 0.96, Math.max(2, H * 0.006));
      ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        const x = W * (0.25 * i);
        ctx.beginPath(); ctx.moveTo(x, deskY + H * 0.05); ctx.lineTo(x - W * 0.01, H); ctx.stroke();
      }

      // —— 本生灯 + 烧瓶 ——
      const fBase = deskY + H * 0.015, fH = H * 0.185;
      // 灯架
      Art.rrect(fx - H * 0.045, fBase - H * 0.006, H * 0.09, H * 0.018, 4, '#3a4f66');
      // 火焰
      const bs = st.beatSec;
      const ph = st.phase === 'playing' ? ((t - st.playStart) / bs) % 1 : (t * 1.2) % 1;
      const fl = 1 + Math.sin(ph * Math.PI * 2) * 0.22;
      ctx.beginPath();
      ctx.moveTo(fx, fBase - H * 0.012);
      ctx.quadraticCurveTo(fx - H * 0.035, fBase - H * 0.03, fx, fBase - H * 0.052 * fl);
      ctx.quadraticCurveTo(fx + H * 0.035, fBase - H * 0.03, fx, fBase - H * 0.012);
      ctx.fillStyle = '#ff9b3d'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(fx, fBase - H * 0.014);
      ctx.quadraticCurveTo(fx - H * 0.02, fBase - H * 0.028, fx, fBase - H * 0.040 * fl);
      ctx.quadraticCurveTo(fx + H * 0.02, fBase - H * 0.028, fx, fBase - H * 0.014);
      ctx.fillStyle = '#ffe066'; ctx.fill();
      // 烧瓶（锥形玻璃）
      const neckY = fBase - fH;
      const wob = r.ouch > 0 ? Math.sin(t * 30) * 3 : 0;
      ctx.save();
      ctx.translate(wob, 0);
      ctx.beginPath();
      ctx.moveTo(fx - H * 0.020, neckY);
      ctx.lineTo(fx + H * 0.020, neckY);
      ctx.lineTo(fx + H * 0.110, fBase - H * 0.010);
      ctx.quadraticCurveTo(fx + H * 0.118, fBase, fx + H * 0.095, fBase);
      ctx.lineTo(fx - H * 0.095, fBase);
      ctx.quadraticCurveTo(fx - H * 0.118, fBase, fx - H * 0.110, fBase - H * 0.010);
      ctx.closePath();
      ctx.fillStyle = 'rgba(214,238,250,.50)'; ctx.fill();
      // 粉色药液（带波纹）
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(fx - H * 0.020, neckY);
      ctx.lineTo(fx + H * 0.020, neckY);
      ctx.lineTo(fx + H * 0.110, fBase - H * 0.010);
      ctx.quadraticCurveTo(fx + H * 0.118, fBase, fx + H * 0.095, fBase);
      ctx.lineTo(fx - H * 0.095, fBase);
      ctx.quadraticCurveTo(fx - H * 0.118, fBase, fx - H * 0.110, fBase - H * 0.010);
      ctx.closePath(); ctx.clip();
      const liqY = fBase - H * 0.070;
      const lg = ctx.createLinearGradient(0, liqY, 0, fBase);
      lg.addColorStop(0, '#ffb2cc'); lg.addColorStop(1, '#ff7fa8');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(fx - H * 0.12, liqY);
      for (let x = fx - H * 0.12; x <= fx + H * 0.12; x += H * 0.02) {
        ctx.lineTo(x, liqY + Math.sin(x * 0.11 + t * 5) * 2.5);
      }
      ctx.lineTo(fx + H * 0.12, fBase + 4); ctx.lineTo(fx - H * 0.12, fBase + 4);
      ctx.closePath(); ctx.fill();
      // 液体里的沸腾小泡
      ctx.fillStyle = 'rgba(255,255,255,.65)';
      for (let i = 0; i < 5; i++) {
        const bx2 = fx + Math.sin(t * 2 + i * 2.4) * H * 0.045;
        const by2 = fBase - ((t * 26 + i * 41) % (H * 0.062));
        ctx.beginPath(); ctx.arc(bx2, by2, 1.6 + (i % 3), 0, _TAU); ctx.fill();
      }
      ctx.restore();
      // 玻璃轮廓再描一层（覆盖液体边缘）
      ctx.beginPath();
      ctx.moveTo(fx - H * 0.020, neckY);
      ctx.lineTo(fx + H * 0.020, neckY);
      ctx.lineTo(fx + H * 0.110, fBase - H * 0.010);
      ctx.quadraticCurveTo(fx + H * 0.118, fBase, fx + H * 0.095, fBase);
      ctx.lineTo(fx - H * 0.095, fBase);
      ctx.quadraticCurveTo(fx - H * 0.118, fBase, fx - H * 0.110, fBase - H * 0.010);
      ctx.closePath();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
      // 高光 + 瓶口
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(fx - H * 0.055, fBase - H * 0.050); ctx.lineTo(fx - H * 0.030, neckY + H * 0.02); ctx.stroke();
      Art.rrect(fx - H * 0.027, neckY - H * 0.014, H * 0.054, H * 0.022, 5, '#e6f3fb');
      ctx.restore();

      // —— 博士（左边示范）——
      prof(W * 0.16, deskY + H * 0.035, H * 0.46, r.demoFlash > 0, r.demoFlash > 0);
      const label = (txt, x, y, fs, col) => {
        ctx.font = `bold ${fs}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, fs * 0.22); ctx.strokeStyle = 'rgba(35,33,43,.55)';
        ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y);
      };
      label('博士', W * 0.16, deskY - H * 0.42, Math.round(H * 0.03), '#fff');
      // 示范中的小气泡
      if (r.demoFlash > 0) {
        ctx.globalAlpha = r.demoFlash / 0.18;
        for (let i = 0; i < 3; i++) {
          Art.circle(W * 0.16 + H * (0.36 + i * 0.03), deskY - H * (0.52 + i * 0.05), H * (0.012 + i * 0.004), 'rgba(180,240,255,.85)');
        }
        ctx.globalAlpha = 1;
      }

      // —— 升上来的气泡 ——
      const neckTop = neckY - H * 0.02;
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;   // 1→0
          if (k > 1.15 || k < -0.6) continue;
          const p = Math.min(1.15, 1 - k); // 0→1.15
          const y = neckTop + (pinchY - neckTop) * Math.min(1, p);
          const rr = H * (0.022 + Math.min(1, p) * 0.030);
          const blue = c.tag === 'blue';
          const col = blue ? '#6fa8ff' : '#ff7a8a';
          const swell = c.kind === 'hold' && r.holding ? 1.45 : 1;
          const x = fx + Math.sin(p * 5 + t * 2) * H * 0.014 * Math.min(1, p);
          // 玻璃泡体
          ctx.beginPath(); ctx.arc(x, y, rr * swell, 0, _TAU);
          ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fill();
          ctx.strokeStyle = col; ctx.lineWidth = Math.max(3, H * 0.011); ctx.stroke();
          ctx.beginPath(); ctx.arc(x - rr * 0.3, y - rr * 0.3, rr * 0.22 * swell, 0, _TAU);
          ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
          if (blue) {
            ctx.fillStyle = '#3d6fc4';
            ctx.font = `bold ${Math.round(H * 0.028)}px sans-serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('忍住！', x, y + rr + H * 0.035);
          }
          if (c.kind === 'hold' && r.holding) {
            Art.ring(x, y, rr * swell + H * 0.012, 'rgba(255,255,255,.7)', 3);
          }
        }
      }

      // —— 白手套 ——
      gloveHand(fx, pinchY, Math.max(r.close, r.holding ? 0.35 : 0), r.ouch > 0, t);

      // —— 捏爆粒子 ——
      for (const f of r.bits) {
        const p = (t - f.t) / 0.4;
        ctx.globalAlpha = 1 - p;
        for (let i = 0; i < 8; i++) {
          const a = i * 0.785;
          Art.circle(f.x + Math.cos(a) * p * H * 0.12, f.y + Math.sin(a) * p * H * 0.12, H * 0.013, i % 2 ? f.col : '#ffffff');
        }
        ctx.globalAlpha = 1;
      }
      ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(3, H * 0.006); ctx.strokeStyle = 'rgba(35,33,43,.6)';
      ctx.strokeText('你', fx + H * 0.045, pinchY - H * 0.115);
      ctx.fillStyle = '#fff'; ctx.fillText('你', fx + H * 0.045, pinchY - H * 0.115);

      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.042)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(255,255,255,.85)';
        ctx.strokeText('啊…', W * 0.5, H * 0.16);
        ctx.fillText('啊…', W * 0.5, H * 0.16);
      }
    },
  };
})();

(function () {
  const lv = getLevel('pinchlab');
  if (lv) lv.impl = makeRH(KitPinchlab);
  globalThis.KitPinchlab = KitPinchlab;
})();
