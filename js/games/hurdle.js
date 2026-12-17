//  2-3 跨栏 Hop N Slide
//  原版是 8-bit 像素田径游戏：像素小人「跨栏君」在 FC 风格的跑道上，
//  听「hop, step, JUMP」→ 第三音跳；「sli-ding-GOO」→ GOO 滑铲。
//  中段会出现老游戏卡带式的横向拉伸故障（glitch），只能靠耳朵。
const KitHurdle = (function () {
  const BPM = 116, BS = 60 / BPM;
  const P = [];
  // 起音点：正常段 5 拍一组；glitch 段把间隔压到 0.75 倍（3.75 拍）
  const STARTS = [0, 5, 10, 15, 20, 25, 30, 33.75, 37.5, 41.25];
  STARTS.forEach((s, i) => {
    const glitch = i >= 6 && i <= 8;
    const k = glitch ? 0.75 : 1;
    const target = s + 2 * k;
    if (i % 2 === 0) P.push({ beat: target, kind: 'tap', pre: 2 * k * BS, tag: 'jump' });
    else P.push({ beat: target, kind: 'hold', dur: 1 * k, pre: 2 * k * BS, tag: 'slide' });
  });

  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 7], [1, 5], [2, 4], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;
  const PX = () => W * 0.26;

  // 像素单位
  const G = () => Math.max(4, Math.round(H / 76));
  // FC 调色板风
  const C = {
    sky: '#5c94fc', cloud: '#fcfcfc', mount: '#10a070', bush: '#3cc848',
    track: '#c84c0c', lane: '#fcfcfc', grass: '#48b048',
    fence: '#e8e8e8', post: '#3050f8',
    skin: '#f8b070', hair: '#1c1c2c', band: '#fcfcfc', tank: '#fcfcfc',
    shorts: '#3050f8', shoe: '#fcfcfc', eye: '#1c1c2c',
    red: '#f83800', white: '#fcfcfc', bar: '#f8d878',
  };

  // 像素矩形（x/y/w/h 以「像素格」为单位）
  function px(x, y, w, h, col) {
    const g = G();
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x * g), Math.round(y * g), Math.ceil(w * g), Math.ceil(h * g));
  }

  // 像素跨栏君：cx 为脚底中心（格），pose: run|jump|slide|ouch，ph 跑动相位
  function pixMan(cx, feetY, pose, ph, g2) {
    const g = g2;
    const P2 = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(Math.round(x * g), Math.round(y * g), Math.ceil(w * g), Math.ceil(h * g)); };
    const x0 = cx - 4; // 左缘
    const FX = v => x0 + v;
    const FY = v => feetY - v;
    if (pose === 'slide') {
      // 横躺滑铲：身体压低前倾
      P2(FX(0), FY(3), 3, 2, C.skin);            // 腿
      P2(FX(3), FY(2), 3, 2, C.skin);
      P2(FX(5), FY(2.6), 2, 1, C.shoe);          // 鞋
      P2(FX(2), FY(4), 4, 2, C.shorts);          // 短裤
      P2(FX(5), FY(4), 3, 3, C.tank);            // 上身
      P2(FX(8), FY(5.4), 2, 2, C.skin);          // 手臂前伸
      P2(FX(7.6), FY(7.2), 3, 3, C.skin);        // 头
      P2(FX(7.6), FY(10.2), 3, 1, C.hair);       // 头发
      P2(FX(7.6), FY(9.4), 3, 0.8, C.band);      // 头带
      P2(FX(10), FY(8.4), 0.8, 0.8, C.eye);      // 眼
      return;
    }
    const airborne = pose === 'jump';
    const stride = airborne ? 0 : Math.sin(ph * Math.PI * 2);
    // 腿（两侧交替）
    const l1 = airborne ? 2.6 : (stride > 0 ? 1.2 : 3.0);
    const l2 = airborne ? 1.0 : (stride > 0 ? 3.0 : 1.4);
    P2(FX(1.2), FY(l1), 1.4, l1 - 0.8, C.skin);
    P2(FX(4.2), FY(l2), 1.4, l2 - 0.8, C.skin);
    P2(FX(0.9), FY(0.8), 2, 0.8, C.shoe);
    P2(FX(3.9), FY(0.8), 2, 0.8, C.shoe);
    // 短裤
    P2(FX(1.4), FY(4), 4.4, 1.8, C.shorts);
    // 上身（白背心）
    P2(FX(1.8), FY(7.4), 3.8, 3.5, C.tank);
    // 手臂（摆动）
    const sw = airborne ? 2.4 : stride * 1.1;
    P2(FX(0.6), FY(6.6 + sw), 1.3, 2.4, C.skin);
    P2(FX(5.6), FY(6.6 - sw), 1.3, 2.4, C.skin);
    // 头
    P2(FX(2.2), FY(10.8), 3.2, 3.2, C.skin);
    P2(FX(2.2), FY(13.6), 3.2, 1.1, C.hair);
    P2(FX(2.0), FY(12.6), 3.6, 0.9, C.band);
    P2(FX(4.6), FY(11.4), 0.9, 0.9, C.eye);
    if (pose === 'ouch') {
      // 头上冒汗 + X 眼
      P2(FX(4.4), FY(11.6), 0.9, 0.9, C.shoe);
      P2(FX(5.8), FY(10.2), 0.8, 1.4, '#58c8f8');
    }
  }

  return {
    id: 'hurdle', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '跨栏', subtitle: ['hop・step・JUMP → 第三音跳起', 'sli・ding・GOO → GOO 滑铲，中段会画面故障'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) { st.runtime = { marks: [], jumpT: -9, slideT: -9, slideOn: false, ouch: 0, glitch: 0, dist: 0, call: null }; },

    onCue(c, t, st) {
      const r = st.runtime, bs = st.beatSec;
      // onCue 在 c.t - pre 触发＝第一声起
      const gap = c.pre / 2;
      const seq = c.tag === 'jump' ? ['hop', 'step', 'jump'] : ['sli', 'ding2', 'goo'];
      const txt = c.tag === 'jump' ? ['hop', 'step', 'JUMP!'] : ['sli-', 'ding-', 'GOO!'];
      r.marks.push({ at: t, s: seq[0], txt: txt[0] });
      r.marks.push({ at: t + gap, s: seq[1], txt: txt[1] });
      r.marks.push({ at: c.t, s: seq[2], txt: txt[2] });
      if (c.tag === 'slide') playSfx('whoosh');
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      if (c.kind === 'hold' && c.tag === 'slide') r.slideT = t;
      else r.jumpT = t;
      playSfx('zip'); if (g === 'perfect') playSfx('ding');
    },

    onHoldStart(c, g, t, st) { st.runtime.slideOn = true; },
    onHoldEnd(c, g, t, st) {
      st.runtime.slideOn = false;
      if (g === 'miss') { st.runtime.ouch = 0.6; playSfx('flag'); }
      else playSfx('zip');
    },
    onMiss(c, t, st) { st.runtime.slideOn = false; st.runtime.ouch = 0.65; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.glitch > 0) r.glitch -= dt;
      if (r.call && t - r.call.t > 0.4) r.call = null;
      if (st.phase === 'playing') {
        r.dist += dt * (r.glitch > 0 ? 1.6 : 1);
        for (let i = r.marks.length - 1; i >= 0; i--) {
          const m = r.marks[i];
          if (t >= m.at) {
            playSfx(m.s);
            if (m.txt) r.call = { txt: m.txt, t };
            if (m.s === 'ding2' || m.s === 'goo') r.glitch = 0.25;
            r.marks.splice(i, 1);
          }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY(), pxm = PX(), g = G();
      const r = st.runtime;
      const bs = st.beatSec;

      // —— FC 像素舞台 ——
      ctx.fillStyle = C.sky; ctx.fillRect(0, 0, W, gy);
      // 像素云（两块，缓慢漂）
      const cl = [[0.16, 0.12, 1], [0.68, 0.20, 0.8]];
      for (const [cu, cv, cs] of cl) {
        const cx2 = ((cu * W + t * 8 * cs) % (W + 200)) - 100;
        const cy2 = H * cv;
        const gw = g * 4 * cs;
        ctx.fillStyle = C.cloud;
        ctx.fillRect(cx2 - gw * 3, cy2, gw * 6, gw * 2);
        ctx.fillRect(cx2 - gw * 4, cy2 + gw, gw * 8, gw * 2);
        ctx.fillRect(cx2 - gw * 2, cy2 - gw, gw * 4, gw * 2);
      }
      // 像素山
      for (let i = 0; i < 4; i++) {
        const mx = ((i * W * 0.32 - r.dist * W * 0.03) % (W * 1.3)) - W * 0.1;
        ctx.fillStyle = C.mount;
        for (let s = 0; s < 6; s++) {
          ctx.fillRect(mx + s * g * 4, gy - (6 - s) * g * 2 - g * 2, g * 4, (6 - s) * g * 2 + g * 2);
          ctx.fillRect(mx - s * g * 4 - g * 4, gy - (6 - s) * g * 2 - g * 2, g * 4, (6 - s) * g * 2 + g * 2);
        }
      }
      // 草皮条
      ctx.fillStyle = C.bush; ctx.fillRect(0, gy - g * 3, W, g * 3);
      ctx.fillStyle = C.grass; ctx.fillRect(0, gy - g * 1.5, W, g * 1.5);
      // 像素灌木
      for (let i = 0; i < 8; i++) {
        const bx = ((i * W * 0.17 - r.dist * W * 0.06) % (W * 1.2)) - W * 0.1;
        ctx.fillStyle = C.bush;
        ctx.fillRect(bx, gy - g * 5, g * 6, g * 3);
        ctx.fillRect(bx + g, gy - g * 6, g * 4, g * 2);
      }
      // 跑道（砖红 + 白线）
      ctx.fillStyle = C.track; ctx.fillRect(0, gy, W, H - gy);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = 'rgba(252,252,252,.75)';
        ctx.fillRect(0, gy + g * (2 + i * 4), W, Math.max(2, g * 0.7));
      }
      // 跑道纹（横向像素点）
      for (let i = 0; i < 14; i++) {
        const lx = ((i * W * 0.14 - r.dist * W * 0.55) % (W * 1.4)) - W * 0.2;
        ctx.fillStyle = 'rgba(0,0,0,.10)';
        ctx.fillRect(lx, gy + g * 6, g * 3, g * 1);
      }

      // —— 栏架（从右滚来）——
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          if (t < c.t - c.pre || t > c.t + 0.35) continue;
          const isSlide = c.tag === 'slide';
          const x = W * 0.74 + (c.t - t) * W * 0.46;
          if (x < -W * 0.12 || x > W * 1.12) continue;
          const hx = x - (g * 6), hw = g * 12;
          if (isSlide) {
            // 头顶横杆（要滑过去）
            ctx.fillStyle = C.post;
            ctx.fillRect(hx - g * 5, gy - g * 16, g * 2, g * 16);
            ctx.fillRect(hx + hw + g * 3, gy - g * 16, g * 2, g * 16);
            for (let s = 0; s < 6; s++) {
              ctx.fillStyle = s % 2 ? C.red : C.white;
              ctx.fillRect(hx + s * g * 2, gy - g * 17, g * 2, g * 2.4);
            }
          } else {
            // 栏架（要跳过）
            ctx.fillStyle = C.post;
            ctx.fillRect(hx - g * 2, gy - g * 9, g * 2, g * 9);
            ctx.fillRect(hx + hw, gy - g * 9, g * 2, g * 9);
            for (let s = 0; s < 6; s++) {
              ctx.fillStyle = s % 2 ? C.red : C.white;
              ctx.fillRect(hx + s * g * 2, gy - g * 10, g * 2, g * 2.2);
            }
            ctx.fillStyle = C.white;
            ctx.fillRect(hx + g * 2, gy - g * 8, hw - g * 4, g * 0.8);
          }
        }
      }

      // —— 跨栏君 ——
      const feet = gy + g * 3.2;
      const jp = (t - r.jumpT) / 0.55;
      const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.16 : 0;
      const sliding = r.slideOn || (t - r.slideT >= 0 && t - r.slideT < 0.45);
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / bs : t * 1.8;
      const pose = sliding ? 'slide' : (jh > 0 ? 'jump' : (r.ouch > 0 ? 'ouch' : 'run'));
      ctx.save();
      if (r.glitch > 0) ctx.translate(Math.round(Math.sin(t * 90) * g * 2), 0);
      pixMan(pxm / g, (feet - jh) / g, pose, beatPh * 2, g);
      ctx.restore();
      // 影子
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ctx.beginPath(); ctx.ellipse(pxm + g * 1, gy + g * 4, g * 6 * (1 - jh / (H * 0.4)), g * 1.2, 0, 0, _TAU); ctx.fill();

      // 口令弹出（hop/step/JUMP…）
      if (r.call) {
        const cp = Math.min(1, (t - r.call.t) / 0.4);
        ctx.font = `bold ${Math.round(H * 0.045)}px monospace`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.globalAlpha = 1 - cp * 0.85;
        ctx.lineWidth = Math.max(3, H * 0.009); ctx.strokeStyle = 'rgba(28,28,44,.8)';
        ctx.strokeText(r.call.txt, pxm + g * 2, gy - H * 0.32 - cp * H * 0.04);
        ctx.fillStyle = '#ffe066';
        ctx.fillText(r.call.txt, pxm + g * 2, gy - H * 0.32 - cp * H * 0.04);
        ctx.globalAlpha = 1;
      }

      // glitch：老卡带式横向拉伸 + 撕裂线
      if (r.glitch > 0) {
        const strength = Math.min(1, r.glitch / 0.25);
        const cv = ctx.canvas;
        if (cv && cv.width > 0) {
          ctx.save();
          for (let i = 0; i < 5; i++) {
            const sy = (i * H / 5 + ((t * 60) % 9)) | 0;
            const sh = H / 5 * 0.55;
            const dx = Math.sin(i * 2.1 + t * 24) * W * 0.05 * strength;
            try { ctx.drawImage(cv, 0, sy, W, sh, dx, sy, W * (1 + strength * 0.08), sh); } catch (e) {}
          }
          ctx.restore();
        }
        for (let i = 0; i < 6; i++) {
          const y = H * (0.15 + i * 0.13);
          ctx.fillStyle = i % 2 ? 'rgba(48,80,248,.28)' : 'rgba(248,56,0,.24)';
          ctx.fillRect(((Math.sin(t * 60 + i) + 1) / 2) * W * 0.2, y, W * 0.7, Math.max(2, H * 0.010));
        }
      }

      ctx.fillStyle = 'rgba(252,252,252,.9)';
      ctx.font = `bold ${Math.round(H * 0.032)}px monospace`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('你', pxm + g * 3, gy + H * 0.06);
    },
  };
})();

(function () {
  const lv = getLevel('hurdle');
  if (lv) lv.impl = makeRH(KitHurdle);
  globalThis.KitHurdle = KitHurdle;
})();
