//  2-3 跨栏 Hop N Slide
//  听「hop, step, JUMP」→ 第三音跳；听「sli-ding-GOO」→ GOO 滑铲。
//  中段 glitch 一切加速，靠耳朵不靠拍。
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
  const PX = () => W * 0.28;

  return {
    id: 'hurdle', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '跨栏', subtitle: ['hop・step・JUMP → 第三音跳起', 'sli・ding・GOO → GOO 滑铲，中段会加速'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) { st.runtime = { marks: [], jumpT: -9, slideT: -9, slideOn: false, ouch: 0, glitch: 0, dist: 0 }; },

    onCue(c, t, st) {
      const r = st.runtime, bs = st.beatSec;
      // onCue 在 c.t - pre 触发＝第一声起
      const gap = (c.tag === 'slide' ? (c.kind === 'hold' ? c.pre : c.pre) : c.pre) / 2;
      const seq = c.tag === 'jump' ? ['hop', 'step', 'jump'] : ['sli', 'ding2', 'goo'];
      r.marks.push({ at: t, s: seq[0] });
      r.marks.push({ at: t + gap, s: seq[1] });
      r.marks.push({ at: c.t, s: seq[2] });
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
      if (st.phase === 'playing') {
        r.dist += dt * (r.glitch > 0 ? 1.6 : 1);
        for (let i = r.marks.length - 1; i >= 0; i--) {
          const m = r.marks[i];
          if (t >= m.at) { playSfx(m.s); if (m.s === 'ding2' || m.s === 'goo') r.glitch = 0.25; r.marks.splice(i, 1); }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY(), px = PX();
      const r = st.runtime;
      Art.backdrop('#ffe9c9', '#ffc78a', gy, '#d98f5a');
      // 远山
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        const bx = (i * W * 0.3 - r.dist * W * 0.05) % (W * 1.2) + W * 0.1;
        ctx.moveTo(bx - W * 0.16, gy); ctx.lineTo(bx, gy - H * 0.18); ctx.lineTo(bx + W * 0.16, gy);
        ctx.closePath(); ctx.fillStyle = 'rgba(180,120,90,.35)'; ctx.fill();
      }
      // 跑道线
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      for (let i = 0; i < 10; i++) {
        const lx = ((i * W * 0.15 - r.dist * W * 0.5) % (W * 1.5) + W * 1.5) % (W * 1.5) - W * 0.1;
        ctx.fillRect(lx, gy + H * 0.05, W * 0.08, H * 0.014);
      }
      // 栏架 / 低杆
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          if (t < c.t - c.pre * 0.9 || t > c.t + 0.35) continue;
          const isSlide = c.tag === 'slide';
          const x = W * 0.72 + (c.t - t) * W * 0.42;
          if (x < -W * 0.1 || x > W * 1.1) continue;
          if (isSlide) {
            // 空中低杆（要滑过去）
            Art.rrect(x - W * 0.025, gy - H * 0.34, W * 0.05, H * 0.30, 6, '#8a5a2b');
            Art.rrect(x - W * 0.06, gy - H * 0.36, W * 0.12, H * 0.05, 6, PAL.red);
          } else {
            // 栏架（要跳过）
            Art.rrect(x - W * 0.03, gy - H * 0.22, W * 0.02, H * 0.22, 4, '#8a5a2b');
            Art.rrect(x + W * 0.01, gy - H * 0.22, W * 0.02, H * 0.22, 4, '#8a5a2b');
            Art.rrect(x - W * 0.05, gy - H * 0.24, W * 0.10, H * 0.045, 4, '#4a90d9');
            Art.rrect(x - W * 0.05, gy - H * 0.17, W * 0.10, H * 0.04, 4, '#ffffff');
          }
        }
      }
      const ps = H * 0.36;
      const jp = (t - r.jumpT) / 0.55;
      const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.16 : 0;
      const sliding = r.slideOn || (t - r.slideT >= 0 && t - r.slideT < 0.45);
      ctx.save();
      if (r.glitch > 0) ctx.translate((Math.sin(t * 90) * 4), 0);
      if (sliding) {
        // 滑铲：身体前倾贴地
        ctx.translate(px, gy); ctx.rotate(-0.85); ctx.translate(-px, -gy + H * 0.08);
      }
      Art.person(px, gy - jh, ps, {
        body: PAL.blue, mood: r.ouch > 0 ? 'ouch' : (jh > 0 ? 'happy' : 'flat'),
        armL: jh > 0 ? 2.8 : 1.9, armR: jh > 0 ? 0.3 : 1.2,
        legL: jh > 0 ? 1.0 : 1.75, legR: jh > 0 ? 2.1 : 1.35,
        lean: r.ouch > 0 ? -0.4 : 0,
        outfit: 'tank', hat: 'headband', hatColor: '#ffffff', pants: '#2b3a6a', shoe: '#ffffff',
      });
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.font = `bold ${Math.round(H * 0.036)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('你', px, gy - ps * 1.12 - jh);
      // glitch 撕裂线
      if (r.glitch > 0) {
        for (let i = 0; i < 6; i++) {
          const y = H * (0.15 + i * 0.13);
          ctx.fillStyle = i % 2 ? 'rgba(74,144,217,.35)' : 'rgba(232,80,58,.30)';
          ctx.fillRect(((Math.sin(t * 60 + i) + 1) / 2) * W * 0.2, y, W * 0.7, H * 0.012);
        }
      }
    },
  };
})();

(function () {
  const lv = getLevel('hurdle');
  if (lv) lv.impl = makeRH(KitHurdle);
  globalThis.KitHurdle = KitHurdle;
})();
