//  4-1 苹果肌 Fruit Flex
//  立体海滩：海面向远收、沙滩向前展开。猛男举重者用二头肌把飞来的水果弹走：
//  苹果在拍点，柠檬提前半拍到。海鸥和浪按拍起伏帮你找拍。
const KitCheek = (function () {
  const BPM = 116, BS = 60 / BPM;
  const PRE = 1 * BS;
  const P = [];
  for (let i = 0; i < 20; i++) {
    const b = 2 + i * 2;
    if (i % 4 === 3) P.push({ beat: b - 0.5, kind: 'tap', pre: PRE, tag: 'lemon' });
    else P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'apple' });
  }

  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;
  const PX = () => W * 0.50;

  function fruit(x, y, r, type) {
    if (type === 'lemon') {
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.15, r * 0.78, 0.3, 0, _TAU);
      const g = ctx.createLinearGradient(x - r, y, x + r, y);
      g.addColorStop(0, '#ffe45a'); g.addColorStop(0.6, '#ffd21f'); g.addColorStop(1, '#e8b400');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, r * 0.06); ctx.stroke();
      Art.circle(x - r * 0.3, y - r * 0.2, r * 0.16, 'rgba(255,255,255,.55)');
      Art.circle(x + r * 1.15, y, r * 0.10, '#f4c000');
    } else {
      Art.circle(x, y, r, '#e8503a');
      Art.rrect(x - r * 0.1, y - r * 1.25, r * 0.16, r * 0.35, r * 0.06, '#6a4a2b');
      Art.circle(x - r * 0.3, y - r * 0.3, r * 0.18, 'rgba(255,255,255,.45)');
      Art.limb(x + r * 0.1, y - r * 1.05, -0.6, r * 0.4, r * 0.16, '#5cb85c');
    }
  }

  // —— 猛男举重者：大三角背 + 二头肌 + 头带 ——
  function lifter(x, gy, s, o) {
    o = o || {};
    const flex = Math.max(0, o.flex || 0);
    const ouch = !!o.ouch;
    const ink = INK, skin = '#ffcb9c', skinDk = '#f0a877';
    const lw = Math.max(2, s * 0.016);
    Art.shadow(x, gy + s * 0.01, s * 0.34, 0.20);
    // 腿
    for (const [lx, a] of [[-1, 1.72], [1, 1.38]]) {
      ctx.strokeStyle = ink; ctx.lineWidth = s * 0.13 + 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x + lx * s * 0.16, gy - s * 0.30); ctx.lineTo(x + lx * s * 0.24, gy - s * 0.02); ctx.stroke();
      ctx.strokeStyle = '#3d7bf7'; ctx.lineWidth = s * 0.13;
      ctx.beginPath(); ctx.moveTo(x + lx * s * 0.16, gy - s * 0.30); ctx.lineTo(x + lx * s * 0.24, gy - s * 0.02); ctx.stroke();
      ctx.lineCap = 'butt';
      Art.circle(x + lx * s * 0.28, gy - s * 0.01, s * 0.055, '#ffffff');
    }
    // 短裤
    ctx.beginPath();
    ctx.moveTo(x - s * 0.26, gy - s * 0.34);
    ctx.lineTo(x + s * 0.26, gy - s * 0.34);
    ctx.lineTo(x + s * 0.20, gy - s * 0.12);
    ctx.lineTo(x - s * 0.20, gy - s * 0.12);
    ctx.closePath();
    ctx.fillStyle = '#3d7bf7'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 三角背心身
    const shY = gy - s * 0.60;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.40, shY);
    ctx.quadraticCurveTo(x - s * 0.30, gy - s * 0.44, x - s * 0.24, gy - s * 0.30);
    ctx.lineTo(x + s * 0.24, gy - s * 0.30);
    ctx.quadraticCurveTo(x + s * 0.30, gy - s * 0.44, x + s * 0.40, shY);
    ctx.closePath();
    const tg = ctx.createLinearGradient(x - s * 0.4, 0, x + s * 0.4, 0);
    tg.addColorStop(0, skin); tg.addColorStop(0.55, skin); tg.addColorStop(1, skinDk);
    ctx.fillStyle = tg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 胸肌线 + 腹肌
    ctx.strokeStyle = 'rgba(180,110,70,.5)'; ctx.lineWidth = Math.max(1.4, s * 0.012);
    ctx.beginPath(); ctx.moveTo(x, shY + s * 0.02); ctx.lineTo(x, gy - s * 0.34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - s * 0.12, shY + s * 0.16); ctx.quadraticCurveTo(x, shY + s * 0.22, x + s * 0.12, shY + s * 0.16); ctx.stroke();
    // 左臂（下压撑）
    ctx.strokeStyle = ink; ctx.lineWidth = s * 0.11 + 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - s * 0.36, shY + s * 0.02); ctx.lineTo(x - s * 0.44, gy - s * 0.30); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = s * 0.11;
    ctx.beginPath(); ctx.moveTo(x - s * 0.36, shY + s * 0.02); ctx.lineTo(x - s * 0.44, gy - s * 0.30); ctx.stroke();
    ctx.lineCap = 'butt';
    Art.circle(x - s * 0.45, gy - s * 0.30, s * 0.06, skin);
    // 右臂：举起绷二头肌
    const up = -0.9 - flex * 0.75;
    const shX = x + s * 0.36, shY2 = shY + s * 0.02;
    const elX = shX + Math.cos(up) * s * 0.22, elY = shY2 + Math.sin(up) * s * 0.22;
    const handA = up - 1.7 + flex * 0.5;
    const hx = elX + Math.cos(handA) * s * 0.22, hy = elY + Math.sin(handA) * s * 0.22;
    ctx.strokeStyle = ink; ctx.lineWidth = s * 0.11 + 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(shX, shY2); ctx.lineTo(elX, elY); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = s * 0.11;
    ctx.beginPath(); ctx.moveTo(shX, shY2); ctx.lineTo(elX, elY); ctx.stroke();
    ctx.strokeStyle = ink; ctx.lineWidth = s * 0.10 + 3.5;
    ctx.beginPath(); ctx.moveTo(elX, elY); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = s * 0.10;
    ctx.beginPath(); ctx.moveTo(elX, elY); ctx.lineTo(hx, hy); ctx.stroke();
    ctx.lineCap = 'butt';
    Art.circle(hx, hy, s * 0.062, skin);
    // 二头肌（绷起时鼓胀）
    const bX = elX + s * 0.03, bY = elY - s * 0.02;
    Art.circle(bX, bY, s * (0.09 + flex * 0.06), skin);
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = Math.max(2, s * 0.016);
    ctx.beginPath(); ctx.arc(bX, bY, s * (0.10 + flex * 0.06), -1.5, -0.5); ctx.stroke();
    // 脖子
    ctx.fillStyle = skin; ctx.fillRect(x - s * 0.06, shY - s * 0.06, s * 0.12, s * 0.09);
    // 头
    const hy2 = shY - s * 0.16;
    Art.circle(x, hy2, s * 0.13, skin);
    // 头带
    ctx.fillStyle = '#e8503a';
    ctx.fillRect(x - s * 0.135, hy2 - s * 0.055, s * 0.27, s * 0.055);
    // 头发
    ctx.beginPath(); ctx.arc(x, hy2 - s * 0.02, s * 0.135, Math.PI, _TAU); ctx.fillStyle = '#4a3222'; ctx.fill();
    // 脸
    if (ouch) {
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.6, s * 0.02);
      ctx.beginPath(); ctx.moveTo(x + s * 0.05, hy2 - s * 0.02); ctx.lineTo(x + s * 0.10, hy2 + s * 0.03); ctx.stroke();
    } else {
      Art.circle(x + s * 0.06, hy2 - s * 0.01, s * 0.022, ink);
      // 咬牙/咧嘴
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.6, s * 0.016);
      if (flex > 0) {
        ctx.beginPath(); ctx.arc(x + s * 0.04, hy2 + s * 0.06, s * 0.05, 0.2, Math.PI - 0.2); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(x + s * 0.02, hy2 + s * 0.06); ctx.lineTo(x + s * 0.10, hy2 + s * 0.06); ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(255,140,120,.35)';
    ctx.beginPath(); ctx.ellipse(x + s * 0.11, hy2 + s * 0.03, s * 0.03, s * 0.018, 0, 0, _TAU); ctx.fill();
  }

  return {
    id: 'cheek', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '苹果肌', subtitle: ['水果飞到肩膀时点击绷肌弹走', '柠檬会提前半拍到，别被带乱'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) { st.runtime = { flexT: -9, ouch: 0, bits: [], fly: [] }; },

    onCue(c, t, st) { playSfx(c.tag === 'lemon' ? 'pop' : 'whoosh'); },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.flexT = t;
      playSfx('flex'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: PX() + H * 0.12, y: GY() - H * 0.46, col: c.tag === 'lemon' ? '#ffd93f' : '#e8503a', type: c.tag });
      r.fly.push({ t, type: c.tag });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.5);
      r.fly = r.fly.filter(f => t - f.t < 0.55);
    },

    draw(ctx, st, t) {
      const gy = GY(), px = PX();
      const r = st.runtime;
      const bs = st.beatSec;
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / bs : t * 0.9;
      const bp = st.phase === 'playing' ? (t - st.playStart) / bs : 0;
      const zoom = bp >= 22 ? 1 + Math.min(0.08, (bp - 22) * 0.02) : 1;

      Art.backdrop('#c9ecff', '#7fc9ee', gy, '#f0d9a0');

      Art.camera(zoom, px, GY() - H * 0.3, () => {
        // —— 天空 & 太阳 ——
        const seaY = gy - H * 0.14;
        const skyG = ctx.createLinearGradient(0, 0, 0, seaY);
        skyG.addColorStop(0, '#9fe0ff'); skyG.addColorStop(0.6, '#c8eeff'); skyG.addColorStop(1, '#eaf6ff');
        ctx.fillStyle = skyG; ctx.fillRect(0, 0, W, seaY);
        const sunX = W * 0.84, sunY = H * 0.13;
        const sg = ctx.createRadialGradient(sunX, sunY, H * 0.02, sunX, sunY, H * 0.12);
        sg.addColorStop(0, 'rgba(255,250,220,.85)'); sg.addColorStop(1, 'rgba(255,250,220,0)');
        ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sunX, sunY, H * 0.12, 0, _TAU); ctx.fill();
        Art.circle(sunX, sunY, H * 0.045, '#fff2a8');
        // 云
        const puff = (x, y, w, a) => {
          ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.arc(x, y, w * 0.42, 0, _TAU);
          ctx.arc(x + w * 0.36, y - w * 0.10, w * 0.32, 0, _TAU);
          ctx.arc(x - w * 0.36, y - w * 0.04, w * 0.28, 0, _TAU);
          ctx.fill(); ctx.restore();
        };
        puff(((t * 8) % (W + 200)) - 100, H * 0.09, W * 0.12, 0.9);
        puff(W * 0.34 + Math.sin(t * 0.3) * 10, H * 0.14, W * 0.08, 0.7);
        // 海鸥按拍起伏
        for (let i = 0; i < 3; i++) {
          const gx = W * (0.16 + i * 0.28), gy2 = H * (0.20 + (i % 2) * 0.07) + Math.sin(beatPh * _TAU + i) * H * 0.014;
          const flap = Math.sin(beatPh * _TAU + i) * 0.28;
          ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = Math.max(3, H * 0.009); ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(gx - H * 0.05, gy2 - flap * H * 0.03);
          ctx.quadraticCurveTo(gx - H * 0.02, gy2 - H * 0.02, gx, gy2);
          ctx.quadraticCurveTo(gx + H * 0.02, gy2 - H * 0.02, gx + H * 0.05, gy2 - flap * H * 0.03);
          ctx.stroke(); ctx.lineCap = 'butt';
        }
        // —— 海（透视波带）——
        const seaG = ctx.createLinearGradient(0, seaY, 0, gy - H * 0.01);
        seaG.addColorStop(0, '#2f9fd0'); seaG.addColorStop(0.5, '#43c0e0'); seaG.addColorStop(1, '#84e4f0');
        ctx.fillStyle = seaG; ctx.fillRect(0, seaY, W, gy - H * 0.01 - seaY);
        for (let i = 0; i < 6; i++) {
          const y = seaY + (gy - H * 0.01 - seaY) * (i / 6) * (i / 6) + 2;
          ctx.strokeStyle = `rgba(255,255,255,${0.16 + i * 0.05})`; ctx.lineWidth = 1.2 + i * 0.6;
          ctx.beginPath();
          for (let x = 0; x <= W; x += 26) {
            const yy = y + Math.sin(x * 0.03 + t * 1.8 + i * 1.2) * (1 + i * 0.5);
            x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
          }
          ctx.stroke();
        }
        // —— 沙滩（透视沙纹）——
        const shoreY = gy - H * 0.012;
        const sandG = ctx.createLinearGradient(0, shoreY, 0, H);
        sandG.addColorStop(0, '#ffe9b8'); sandG.addColorStop(0.4, '#f6d795'); sandG.addColorStop(1, '#dcae72');
        ctx.fillStyle = sandG; ctx.fillRect(0, shoreY, W, H - shoreY);
        ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3;
        ctx.beginPath();
        for (let x = 0; x <= W; x += 16) { const yy = shoreY + Math.sin(x * 0.045 + t * 2.2) * 2.2; x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); }
        ctx.stroke();
        ctx.save();
        ctx.beginPath(); ctx.rect(0, shoreY, W, H - shoreY); ctx.clip();
        ctx.strokeStyle = 'rgba(190,140,70,.26)'; ctx.lineWidth = 1.5;
        for (let i = 0; i < 8; i++) {
          const q = (i + 0.5) / 8;
          ctx.beginPath(); ctx.moveTo(W * q, shoreY); ctx.lineTo(W * (q - 0.22), H); ctx.stroke();
        }
        ctx.restore();
        // 沙滩球（左远）
        const bx2 = W * 0.10, by2 = gy + H * 0.02, br = H * 0.028;
        Art.circle(bx2, by2, br, '#ffffff');
        ctx.save(); ctx.beginPath(); ctx.arc(bx2, by2, br, 0, _TAU); ctx.clip();
        ctx.fillStyle = '#5cc8e8'; ctx.beginPath(); ctx.arc(bx2, by2, br, -0.6, 0.6); ctx.fill();
        ctx.fillStyle = '#ff8f6b'; ctx.beginPath(); ctx.arc(bx2, by2, br, Math.PI - 0.6, Math.PI + 0.6); ctx.fill();
        ctx.restore();

        // —— 举重垫子 ——
        Art.rrect(px - W * 0.16, gy - H * 0.045, W * 0.32, H * 0.07, 10, '#e8503a');
        Art.rrect(px - W * 0.16, gy - H * 0.045, W * 0.32, H * 0.018, 8, 'rgba(255,255,255,.3)');
        Art.rrect(px - W * 0.135, gy - H * 0.058, W * 0.27, H * 0.02, 8, '#ff8f7a');

        // —— 猛男 ——
        const ps = H * 0.46;
        const fp = (t - r.flexT) / 0.28;
        const flex = (fp >= 0 && fp <= 1) ? Math.sin(fp * Math.PI) : 0;
        lifter(px, gy - H * 0.02, ps, { flex, ouch: r.ouch > 0 });
        // 玩家标签
        ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, H * 0.006); ctx.strokeStyle = 'rgba(35,33,43,.55)';
        ctx.strokeText('你', px + H * 0.20, gy - ps * 0.98); ctx.fillStyle = '#fff';
        ctx.fillText('你', px + H * 0.20, gy - ps * 0.98);

        // 落下的水果（目标：肩/臂位置）
        if (st.phase === 'playing') {
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            const k = (c.t - t) / c.pre;
            if (k > 1 || k < 0) continue;
            const p = 1 - k;
            const tx = px + ps * 0.34, ty = gy - ps * 0.78;
            const x = tx + Math.sin(p * 3 + c.beat) * W * 0.01;
            const y = ty - (1 - p) * H * 0.38;
            ctx.fillStyle = 'rgba(0,0,0,.15)';
            ctx.beginPath(); ctx.ellipse(x, gy - ps * 0.78, H * 0.028, H * 0.008, 0, 0, _TAU); ctx.fill();
            fruit(x, y, H * 0.036, c.tag);
          }
        }
        // 被弹飞的水果
        for (const f of r.fly) {
          const p = (t - f.t) / 0.55;
          fruit(px + ps * 0.34 + p * W * 0.28, gy - ps * 0.78 - p * H * 0.30 + p * p * H * 0.30, H * 0.036 * (1 - p * 0.3), f.type);
        }
        for (const f of r.bits) {
          const p = (t - f.t) / 0.5;
          ctx.globalAlpha = 1 - p;
          for (let i = 0; i < 6; i++) {
            const a = i * 1.047;
            Art.circle(f.x + Math.cos(a) * p * H * 0.10, f.y + Math.sin(a) * p * H * 0.10, H * 0.012, i % 2 ? f.col : '#fff');
          }
          ctx.globalAlpha = 1;
        }
        if (r.ouch > 0) {
          ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(255,255,255,.85)';
          ctx.strokeText('哎呀！', px, gy - ps * 1.05);
          ctx.fillStyle = '#ff5555';
          ctx.fillText('哎呀！', px, gy - ps * 1.05);
        }
      });
    },
  };
})();

(function () {
  const lv = getLevel('cheek');
  if (lv) lv.impl = makeRH(KitCheek);
  globalThis.KitCheek = KitCheek;
})();
