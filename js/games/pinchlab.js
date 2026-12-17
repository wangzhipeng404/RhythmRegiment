//  2-4 捏捏研究室 Pop, Don't Drop
//  本生灯上气泡膨胀的声音就是要复制的节奏：先听 NPC 示范（示范拍），
//  紧接着在同样的拍位捏爆落下的气泡；长 pop 要按住再松手。
//  【需确认】蓝泡暂按「dont 忍住别按」实现，核实后校正。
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
    // 示范（无 cue，仅 NPC 发音）
    ph.forEach(([off, ty]) => {
      DEMO.push({ b: b + off, s: ty === 'hold' ? 'popL' : (ty === 'blue' ? 'bub' : 'popS') });
    });
    // 玩家照拍复述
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

  return {
    id: 'pinchlab', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '捏捏研究室', subtitle: ['本生灯上气泡膨胀的声音就是节奏示范', '紧接着照同样的拍位捏爆气泡，蓝泡忍住别按'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const demoDefs = (st.O && st.O.demos) || DEMO;
      const demo = demoDefs.filter(d => !rng || (d.b >= rng[0] - 1e-6 && d.b < rng[1] - 1e-6));
      st.runtime = {
        demo: demo.map(d => ({ t: st.playStart + (d.b - shift) * st.beatSec, s: d.s, fired: false })),
        ouch: 0, pop: 0, popT: -9, demoFlash: 0, bits: [], holding: false,
      };
    },

    onCue(c, t, st) { playSfx('bub'); st.runtime.demoFlash = 0.2; },
    onHoldStart(c, g, t, st) { playSfx('bub'); st.runtime.holding = true; },
    onHoldEnd(c, g, t, st) {
      st.runtime.holding = false;
      if (g === 'miss') { st.runtime.ouch = 0.6; playSfx('flag'); }
      else { st.runtime.popT = t; playSfx('popL'); if (g === 'perfect') playSfx('ding'); st.runtime.bits.push({ t, x: W * 0.5, y: GY() - H * 0.30, col: PAL.blue }); }
    },
    onHit(c, g, t, st) {
      if (c.kind === 'dont') { return; }
      st.runtime.popT = t;
      playSfx('popS'); if (g === 'perfect') playSfx('ding');
      st.runtime.bits.push({ t, x: W * 0.5, y: GY() - H * 0.34, col: PAL.red });
    },
    onWrong(c, t, st) { st.runtime.ouch = 0.6; st.runtime.bits.push({ t, x: W * 0.5, y: GY() - H * 0.30, col: PAL.blue }); playSfx('flag'); },
    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.demoFlash > 0) r.demoFlash -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.4);
      if (st.phase === 'playing') {
        for (const ev of r.demo) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); r.demoFlash = 0.18; }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      Art.backdrop('#e8f1ff', '#c4d8ff', gy, '#8fa6c8');
      // 实验台
      Art.rrect(W * 0.08, gy - H * 0.03, W * 0.84, H * 0.05, 8, '#6b7a94');
      // 本生灯
      const bx = W * 0.5, by = gy - H * 0.02;
      Art.rrect(bx - W * 0.028, by - H * 0.16, W * 0.056, H * 0.15, 6, '#4a6580');
      Art.rrect(bx - W * 0.05, by - H * 0.02, W * 0.10, H * 0.035, 4, '#3a4f66');
      const bs = st.beatSec;
      const ph = st.phase === 'playing' ? ((t - st.playStart) / bs) % 1 : (t * 1.2) % 1;
      const fl = 1 + Math.sin(ph * Math.PI * 2) * 0.25;
      ctx.beginPath();
      ctx.moveTo(bx, by - H * 0.16);
      ctx.quadraticCurveTo(bx - H * 0.05, by - H * 0.22, bx, by - H * 0.24 * fl - H * 0.04);
      ctx.quadraticCurveTo(bx + H * 0.05, by - H * 0.22, bx, by - H * 0.16);
      ctx.fillStyle = '#ff9b3d'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(bx, by - H * 0.17);
      ctx.quadraticCurveTo(bx - H * 0.03, by - H * 0.21, bx, by - H * 0.22 * fl - H * 0.04);
      ctx.quadraticCurveTo(bx + H * 0.03, by - H * 0.21, bx, by - H * 0.17);
      ctx.fillStyle = '#ffe066'; ctx.fill();

      // 助手（左侧，示范时张嘴）
      const nx = W * 0.18;
      Art.person(nx, gy, H * 0.34, {
        body: '#f4f4f0', mood: r.demoFlash > 0 ? 'sing' : 'flat',
        armL: 1.9, armR: 1.2,
        outfit: 'coat', glasses: true, hairStyle: 'side', shoe: '#5a6a7a',
      });
      ctx.fillStyle = PAL.ink;
      ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('研究员', nx, gy - H * 0.42);

      // 气泡串（红/蓝）
      const bubX = W * 0.5, bubBase = by - H * 0.30;
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;
          if (k > 1 || k < 0) continue;
          const p = 1 - k;
          const y = bubBase - H * 0.12 - p * H * 0.10;
          const rr = H * (0.035 + p * 0.025);
          const blue = c.tag === 'blue';
          const col = blue ? '#6fa8ff' : '#ff7a8a';
          const grow = c.kind === 'hold' ? (r.holding ? 1.55 : 1 + p * 0.3) : 1;
          Art.circle(bubX, y, rr * grow, 'rgba(255,255,255,.35)');
          Art.ring(bubX, y, rr * grow, col, Math.max(3, H * 0.012));
          Art.circle(bubX - rr * 0.3, y - rr * 0.3, rr * 0.2, 'rgba(255,255,255,.8)');
          if (blue) {
            ctx.fillStyle = '#4a7fd9';
            ctx.font = `bold ${Math.round(H * 0.028)}px sans-serif`;
            ctx.fillText('忍住', bubX, y + rr + H * 0.03);
          }
        }
      }
      // 捏爆粒子
      for (const f of r.bits) {
        const p = (t - f.t) / 0.4;
        ctx.globalAlpha = 1 - p;
        for (let i = 0; i < 7; i++) {
          const a = i * 0.9;
          Art.circle(f.x + Math.cos(a) * p * H * 0.11, f.y + Math.sin(a) * p * H * 0.11, H * 0.013, i % 2 ? f.col : '#fff');
        }
        ctx.globalAlpha = 1;
      }
      // 捏夹的手（下方）
      const handY = gy - H * 0.04;
      Art.rrect(W * 0.5 - H * 0.05, handY, H * 0.10, H * 0.09, H * 0.02, PAL.skin);
      Art.limb(W * 0.5 - H * 0.01, handY, -1.2, H * 0.10, H * 0.025, '#9aa1ad');
      Art.limb(W * 0.5 + H * 0.01, handY, -1.95, H * 0.10, H * 0.025, '#9aa1ad');
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.04)}px sans-serif`;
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
