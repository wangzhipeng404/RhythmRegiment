//  6-3 THE A · A for Effort
//  字母从右滑向判定线，A 到达判定线时点击。TEA 慢（每字母 1 拍）、
//  SODA 中（每字母 0.5 拍）、COCOA 快（每字母 1/3 拍）。
const KitThea = (function () {
  const BPM = 100, BS = 60 / BPM;
  const STEP = { TEA: 1, SODA: 0.5, COCOA: 1 / 3 };
  const LIST = ['TEA', 'SODA', 'COCOA', 'SODA', 'TEA', 'COCOA', 'SODA', 'COCOA'];
  const RUNS = [], P = [];
  LIST.forEach((w, i) => {
    const step = STEP[w];
    const s = i * 5;
    const cueBeat = s + (w.length - 1) * step;
    RUNS.push({ w, step, s, cueBeat });
    P.push({ beat: cueBeat, kind: 'tap', pre: (w.length - 1) * step * BS, tag: 'A' });
  });

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 4], [1, 5], [2, 7], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const JX = W * 0.30;
  const JY = H * 0.56;

  return {
    id: 'thea', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: 'THE A', subtitle: ['字母划到判定线时点击', '只在字母 A 到达时按，注意词的速度'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      let defs = RUNS;
      if (st.O && st.O.wordList) {
        const stepMap = st.O.stepMap || STEP;
        defs = st.O.wordList.map((w, i) => {
          const step = stepMap[w];
          const s = i * 5;
          return { w, step, s, cueBeat: s + (w.length - 1) * step };
        });
      }
      const runs = defs.filter(r => !rng || (r.cueBeat >= rng[0] - 1e-6 && r.cueBeat < rng[1] - 1e-6));
      const notes = [];
      const words = runs.map(r => {
        r.w.split('').forEach((ch, i) => {
          notes.push({ t: st.playStart + (r.s + i * r.step - shift) * st.beatSec, s: 'n' + (2 + i), fired: false });
        });
        return {
          w: r.w, step: r.step,
          startT: st.playStart + (r.s - shift) * st.beatSec,
          cueT: st.playStart + (r.cueBeat - shift) * st.beatSec,
        };
      });
      st.runtime = { notes, words, hitT: -9, ouch: 0, bits: [] };
    },

    onCue(c, t, st) {},

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.hitT = t;
      playSfx('ding');
      r.bits.push({ t, x: JX, y: JY });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.5);
      if (st.phase === 'playing') {
        for (const ev of r.notes) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); }
        }
      }
    },

    draw(ctx, st, t) {
      const r = st.runtime;
      Art.backdrop('#2b8cbe', '#63c5da', JY - H * 0.14, 'rgba(255,255,255,.10)');
      // 底部色带
      ctx.fillStyle = '#1b6f9a'; ctx.fillRect(0, H * 0.82, W, H * 0.18);
      // 判定线
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(JX, H * 0.20); ctx.lineTo(JX, H * 0.80); ctx.stroke();
      // 判定线顶部的「A」标志
      Art.rrect(JX - H * 0.06, H * 0.12, H * 0.12, H * 0.11, 12, '#ffd23f');
      ctx.fillStyle = '#2b3a55';
      ctx.font = `bold ${Math.round(H * 0.075)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('A', JX, H * 0.178);

      const fs = Math.round(H * 0.14);
      // 滑动的词
      for (const wd of r.words) {
        if (t < wd.startT - 0.2 || t > wd.cueT + 0.32) continue;
        const len = wd.w.length;
        const Ttot = (len - 1) * wd.step * st.beatSec;
        const speed = (W * 0.98 - JX) / Math.max(0.05, Ttot);
        for (let i = 0; i < len; i++) {
          const Ti = wd.startT + i * wd.step * st.beatSec;
          const x = JX + (Ti - t) * speed;
          if (x > W + fs || x < -fs) continue;
          const ch = wd.w[i];
          const near = Math.max(0, 1 - Math.abs(Ti - t) / 0.14);
          const passed = t > Ti + 0.14;
          ctx.save();
          ctx.translate(x, JY + Math.sin(i * 1.7) * H * 0.04);
          const sc = 1 + near * 0.18 + (ch === 'A' && passed ? Math.min(0.6, (t - Ti) * 0.8) : 0);
          ctx.scale(sc, sc);
          ctx.fillStyle = ch === 'A' ? '#ffd23f' : 'rgba(255,255,255,.92)';
          ctx.font = `bold ${fs}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.strokeStyle = ch === 'A' ? 'rgba(120,70,0,.75)' : 'rgba(20,60,90,.65)';
          ctx.lineWidth = 8;
          ctx.strokeText(ch, 0, 0);
          ctx.fillText(ch, 0, 0);
          ctx.restore();
          if (ch === 'A' && near > 0.2) {
            ctx.globalAlpha = near * 0.6;
            Art.ring(x, JY, fs * 0.72, '#ffe066', 4);
            ctx.globalAlpha = 1;
          }
        }
      }
      // 命中反馈：放大的金色 A + 星星 + 搞笑表情
      const hp = (t - r.hitT);
      if (hp >= 0 && hp < 0.45) {
        const p = hp / 0.45;
        ctx.save();
        ctx.globalAlpha = 1 - p;
        ctx.translate(JX, JY);
        ctx.scale(1 + p * 0.8, 1 + p * 0.8);
        ctx.fillStyle = '#ffd23f';
        ctx.font = `bold ${fs}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('A', 0, 0);
        ctx.restore();
        const sx = W * 0.62, sy = H * 0.30;
        Art.star(sx, sy, H * (0.06 + p * 0.04), '#ffe066');
        Art.circle(sx, sy, H * 0.075, '#fff3c4');
        Art.circle(sx - H * 0.025, sy - H * 0.012, H * 0.010, PAL.ink);
        Art.circle(sx + H * 0.025, sy - H * 0.012, H * 0.010, PAL.ink);
        ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(sx, sy + H * 0.01, H * 0.035, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      }
      for (const f of r.bits) {
        const p = (t - f.t) / 0.5;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, f.y, H * 0.05 + p * H * 0.10, '#ffe066', 4);
        ctx.globalAlpha = 1;
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.05)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('不是 A！', W * 0.55, H * 0.26);
      }
    },
  };
})();

(function () {
  const lv = getLevel('thea');
  if (lv) lv.impl = makeRH(KitThea);
  globalThis.KitThea = KitThea;
})();
