//  2-4 捏捏研究室 Pop, Don't Drop
//  本生灯烧着的烧瓶里气泡膨胀的声音就是节奏示范：博士先示范一句，
//  紧接着在同样的拍位用白手套把升上来的气泡捏爆；长 pop 按住再松手，
//  蓝泡忍住别捏。手套从右下方伸来。
//  美术：原版素材（assets/scenes/pinchlab/）——牛皮纸实验室底图（bg.jpg）、
//  左侧货架速写（shelf）、本生灯两帧（burner/burner_wob）+ 蓝焰（flame）、
//  光泽粉泡/蓝泡（bubble_pink/bubble_blue）、捏合手两帧（hand_open/hand_closed）、
//  右下博士背影（prof_body）+ 示范抬臂（prof_fist）、红色感叹号（exclaim）、黄色光滴（glow_yellow）。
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
  const IMG = (n) => Art.image('assets/scenes/pinchlab/' + n);
  const BURN_BASE = () => H * 0.925;
  const BURN_H = () => H * 0.26;
  const FLAME_H = () => H * 0.14;

  // 光泽气泡：有原版球贴图用球贴图，缺失时画圆兜底；蓝泡外圈脉动提示「别捏」
  function drawBubble(x, y, rr, blue, t) {
    const im = IMG(blue ? 'bubble_blue.png' : 'bubble_pink.png');
    if (im) {
      const d = rr * 2 * 1.08;
      ctx.drawImage(im, x - d / 2, y - d / 2, d, d);
    } else {
      ctx.beginPath(); ctx.arc(x, y, rr, 0, _TAU);
      ctx.fillStyle = blue ? 'rgba(111,168,255,.78)' : 'rgba(255,122,138,.82)'; ctx.fill();
      ctx.lineWidth = Math.max(2, rr * 0.12); ctx.strokeStyle = blue ? '#3d6fc4' : '#e0566a'; ctx.stroke();
    }
    if (blue) {
      const pr = 1 + Math.sin(t * 7) * 0.06;
      Art.ring(x, y, rr * 1.28 * pr, 'rgba(61,111,196,.55)', Math.max(2, H * 0.004));
    }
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
      const fx = FX(), pinchY = PINCHY();
      const r = st.runtime;
      const bs = st.beatSec;
      const beatPh = st.phase === 'playing' ? ((t - st.playStart) / bs) % 1 : (t * 1.2) % 1;
      const ouch = r.ouch > 0;
      const ouchK = Math.min(1, Math.max(0, r.ouch) * 3);

      // —— 牛皮纸实验室底图（右上白圆为原版画面自带）——
      const bgIm = IMG('bg.jpg');
      if (bgIm) {
        const s = Math.max(W / bgIm.width, H / bgIm.height);
        const dw = bgIm.width * s, dh = bgIm.height * s;
        ctx.drawImage(bgIm, (W - dw) / 2, (H - dh) / 2, dw, dh);
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, H);
        bg.addColorStop(0, '#ece5d2'); bg.addColorStop(1, '#ddd4bd');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      }

      // —— 左侧货架速写 ——
      const shelfIm = IMG('shelf.png');
      if (shelfIm) {
        const sh = H * 0.72, sw = sh * shelfIm.width / shelfIm.height;
        ctx.save(); ctx.globalAlpha = 0.9;
        ctx.drawImage(shelfIm, W * 0.004, H * 0.985 - sh, sw, sh);
        ctx.restore();
      }

      // —— 本生灯（失误时换抖动帧）+ 蓝色火焰（随拍摇曳）——
      const baseY = BURN_BASE(), burnerH = BURN_H(), burnerTop = baseY - burnerH;
      const wobX = ouch ? Math.sin(t * 44) * H * 0.006 * ouchK : 0;
      const wobIm = ouch && (Math.floor(t * 14) % 2) ? IMG('burner_wob.png') : IMG('burner.png');
      if (wobIm) {
        const bw = burnerH * wobIm.width / wobIm.height;
        ctx.drawImage(wobIm, fx + wobX - bw / 2, burnerTop, bw, burnerH);
      } else {
        ctx.fillStyle = '#c9c1ae'; ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(fx - H * 0.075, baseY); ctx.lineTo(fx - H * 0.014, baseY - H * 0.05);
        ctx.lineTo(fx - H * 0.010, burnerTop); ctx.lineTo(fx + H * 0.010, burnerTop);
        ctx.lineTo(fx + H * 0.014, baseY - H * 0.05); ctx.lineTo(fx + H * 0.075, baseY);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      const fl = 1 + Math.sin(beatPh * Math.PI * 2) * 0.08;
      const flameH = FLAME_H() * (ouch ? 1.15 : 1) * fl;
      const flameTop = burnerTop + H * 0.012 - flameH;
      const flameIm = IMG('flame.png');
      if (flameIm) {
        const fw = flameH * flameIm.width / flameIm.height;
        ctx.drawImage(flameIm, fx + wobX - fw / 2, flameTop, fw, flameH);
      } else {
        const g = ctx.createRadialGradient(fx, flameTop + flameH * 0.6, 2, fx, flameTop + flameH * 0.6, flameH * 0.6);
        g.addColorStop(0, '#bff3ff'); g.addColorStop(0.5, '#3fb4ff'); g.addColorStop(1, 'rgba(63,180,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(fx, flameTop + flameH * 0.55, flameH * 0.32, flameH * 0.55, 0, 0, _TAU); ctx.fill();
      }

      // —— 捏合的手：张开（待捏/捏住）↔ 捏闭（刚捏爆）——
      const closed = r.close > 0.35 && !r.holding;
      const handIm = IMG(closed ? 'hand_closed.png' : 'hand_open.png');
      const handH = H * (closed ? 0.215 : 0.205);
      const anchorX = closed ? 0.63 : 0.70, anchorY = closed ? 0.66 : 0.65;
      const jit = ouch ? Math.sin(t * 40) * H * 0.008 * ouchK : 0;
      const bobY = Math.sin(beatPh * Math.PI * 2) * H * 0.005 + (r.holding ? Math.sin(t * 24) * H * 0.0025 : 0);
      if (handIm) {
        const hw = handH * handIm.width / handIm.height;
        ctx.drawImage(handIm, fx + jit - hw * anchorX, pinchY + bobY - handH * anchorY, hw, handH);
      } else {
        ctx.beginPath(); ctx.arc(fx + jit + H * 0.07, pinchY + H * 0.04, H * 0.065, 0, _TAU);
        ctx.fillStyle = '#cfc7b5'; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
      }

      // —— 升上来的气泡（叠在手前，从火焰尖端升到捏合点）——
      const bubbleTop = flameTop + flameH * 0.25;
      let held = null;
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;   // 1→0
          if (k > 1.15 || k < -0.6) continue;
          const p = Math.min(1.15, 1 - k); // 0→1.15
          const pm = Math.min(1, p);
          const y = bubbleTop + (pinchY - bubbleTop) * pm;
          const rr = H * (0.026 + pm * 0.032);
          const blue = c.tag === 'blue';
          const swell = c.kind === 'hold' && r.holding ? 1.45 : 1;
          const x = fx + Math.sin(p * 5 + t * 2) * H * 0.014 * pm;
          if (c.kind === 'hold' && r.holding) { held = { x, y, rr, blue, swell }; continue; }
          drawBubble(x, y, rr * swell, blue, t);
        }
      }

      // —— 正被按住的长泡：越鼓越大 + 高亮圈 ——
      if (held) {
        const hy = held.y + bobY * 0.5;
        drawBubble(held.x, hy, held.rr * held.swell, held.blue, t);
        Art.ring(held.x, hy, held.rr * held.swell + H * 0.014, 'rgba(255,255,255,.72)', 3);
      }

      // —— 博士背影（右下角，面朝实验台）+ 示范时抬起手臂 ——
      const profIm = IMG('prof_body.png');
      if (profIm) {
        const profH = H * 0.98, unit = profH / profIm.height;
        const profW = profIm.width * unit;
        const profX = W * 0.845 - profW / 2, profY = H * 1.005 - profH;
        ctx.drawImage(profIm, profX, profY, profW, profH);
        const fistIm = IMG('prof_fist.png');
        const demoK = Math.max(0, Math.min(1, r.demoFlash / 0.18));
        if (fistIm) {
          // prof_fist 在合成图里的位置：相对躯干左上 (-168, +243)，高 348（均以 prof_body 精灵像素计）
          const px = profX - 168 * unit, py = profY + (243 - Math.sin(t * 2.2) * 3) * unit - demoK * H * 0.05;
          const fh = 348 * unit, fw = 223 * unit;
          const pivX = px + fw * 0.35, pivY = py + fh * 0.9;
          ctx.save();
          ctx.translate(pivX, pivY);
          ctx.rotate(-demoK * 0.10 - Math.sin(t * 2.2) * 0.012);
          ctx.translate(-pivX, -pivY);
          ctx.drawImage(fistIm, px, py, fw, fh);
          ctx.restore();
          // 示范：拳头上方冒一颗小粉泡
          if (demoK > 0) {
            ctx.save(); ctx.globalAlpha = demoK;
            drawBubble(px + fw * 0.15, py - H * (0.035 + (1 - demoK) * 0.03), H * 0.024, false, t);
            ctx.restore();
          }
        }
      } else {
        const px = W * 0.83, ph = H * 0.62;
        ctx.beginPath(); ctx.ellipse(px, H * 0.98, ph * 0.24, ph * 0.42, 0, 0, _TAU);
        ctx.fillStyle = '#f3efe2'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        Art.circle(px - ph * 0.02, H * 0.98 - ph * 0.50, ph * 0.17, '#e8e4d8');
      }

      // —— 捏爆粒子（白圈 + 双色点）——
      for (const f of r.bits) {
        const p = (t - f.t) / 0.4;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, f.y, H * 0.03 + p * H * 0.11, 'rgba(255,255,255,.9)', 3);
        for (let i = 0; i < 8; i++) {
          const a = i * 0.785;
          Art.circle(f.x + Math.cos(a) * p * H * 0.12, f.y + Math.sin(a) * p * H * 0.12, H * 0.013, i % 2 ? f.col : '#ffffff');
        }
        ctx.globalAlpha = 1;
      }

      // —— 失误：红色感叹号 + 抖 ——
      if (ouch) {
        const exIm = IMG('exclaim.png');
        const pop = 0.85 + 0.15 * ouchK + Math.sin(t * 26) * 0.05;
        const eh = H * 0.19 * pop;
        const ex = fx + H * 0.02, ey = H * 0.15 + Math.sin(t * 18) * H * 0.008;
        if (exIm) {
          const ew = eh * exIm.width / exIm.height;
          ctx.drawImage(exIm, ex - ew / 2, ey - eh / 2, ew, eh);
        } else {
          ctx.fillStyle = '#ff3b30';
          ctx.font = `bold ${Math.round(H * 0.14)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('!', ex, ey);
        }
      }
    },
  };
})();

(function () {
  const lv = getLevel('pinchlab');
  if (lv) lv.impl = makeRH(KitPinchlab);
  globalThis.KitPinchlab = KitPinchlab;
})();
