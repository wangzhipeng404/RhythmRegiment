//  4-3 回收 Can Do
//  巨锤压罐：红罐 beep,beep 后第 3 拍起按住（约 1 秒）；
//  蓝罐 beep,休,beep,休 —— 等第二个空拍结束再按住。延迟感很怪，练熟就简单。
const KitRecycle = (function () {
  const BPM = 110, BS = 60 / BPM;
  const P = [];
  const GROUPS = 8;
  for (let i = 0; i < GROUPS; i++) {
    const b = i * 8;
    if (i % 2 === 0) {
      // 红罐：beep(b), beep(b+1) → 按住于 b+2，持续 2 拍
      P.push({ beat: b + 2, kind: 'hold', dur: 2, pre: 2 * BS, tag: 'red' });
    } else {
      // 蓝罐：beep(b), 休(b+1), beep(b+2), 休(b+3) → 按住于 b+4，持续 2 拍
      P.push({ beat: b + 4, kind: 'hold', dur: 2, pre: 4 * BS, tag: 'blue' });
    }
  }

  const SONG = [];
  for (let bar = 0; bar < 17; bar++) {
    [[0, 5], [1, 4], [2, 2], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  return {
    id: 'recycle', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '回收', subtitle: ['红罐：beep beep 后第 3 拍按住压扁', '蓝罐：beep 休 beep 休，等第二个休结束再按住'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) { st.runtime = { marks: [], hammer: 0, hammerDown: false, ouch: 0, crushedT: -9, crushedTag: null, sparks: [] }; },

    onCue(c, t, st) {
      const r = st.runtime, bs = st.beatSec;
      if (c.tag === 'red') {
        r.marks.push({ at: t, s: 'beep' });
        r.marks.push({ at: t + bs, s: 'beep' });
      } else {
        const base = c.t - 4 * bs;
        r.marks.push({ at: base, s: 'beep' });
        r.marks.push({ at: base + 2 * bs, s: 'beep' });
      }
    },

    onHoldStart(c, g, t, st) {
      const r = st.runtime;
      r.hammerDown = true;
      r.hammer = 0;
      if (g === 'miss') { r.ouch = 0.5; }
    },

    onHoldEnd(c, g, t, st) {
      const r = st.runtime;
      r.hammerDown = false;
      if (g === 'miss') { r.ouch = 0.65; playSfx('flag'); }
      else {
        r.crushedT = t; r.crushedTag = c.tag;
        playSfx('crush');
        if (g === 'perfect') playSfx('ding');
        for (let i = 0; i < 6; i++) r.sparks.push({ t, x: W * 0.5, y: GY() - H * 0.14, a: i * 1.05 });
      }
    },

    onMiss(c, t, st) {
      const r = st.runtime;
      r.hammerDown = false; r.ouch = 0.65; playSfx('flag');
    },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.hammerDown) r.hammer = Math.min(1, r.hammer + dt * 6);
      else r.hammer = Math.max(0, r.hammer - dt * 5);
      r.sparks = r.sparks.filter(f => t - f.t < 0.45);
      if (st.phase === 'playing') {
        for (let i = r.marks.length - 1; i >= 0; i--) {
          if (t >= r.marks[i].at) { playSfx(r.marks[i].s); r.marks.splice(i, 1); }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      Art.backdrop('#e3f0ff', '#b8d4f0', gy, '#7d93ad');
      // 厂房后墙
      for (let i = 0; i < 5; i++) Art.rect(W * (0.08 + i * 0.19), H * 0.10, W * 0.12, H * 0.2, 'rgba(255,255,255,.22)');
      // 传送带
      Art.rrect(W * 0.05, gy - H * 0.02, W * 0.9, H * 0.06, 12, '#4a5568');
      for (let i = 0; i < 12; i++) Art.circle(W * (0.09 + i * 0.075), gy + H * 0.01, H * 0.018, '#7d8ca0');
      // 罐子队列（当前 cue 对应的罐子在最前）
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;
          if (k > 1 || k < 0) continue;
          const p = 1 - k;
          const cx = W * 0.95 - p * W * 0.45;
          const crushed = (t - r.crushedT >= 0 && t - r.crushedT < 0.9 && r.crushedTag === c.tag);
          const col = c.tag === 'red' ? '#e8503a' : '#4a90d9';
          if (crushed) {
            Art.rrect(cx - W * 0.06, gy - H * 0.11, W * 0.12, H * 0.09, 6, col);
          } else {
            Art.rrect(cx - W * 0.035, gy - H * 0.17, W * 0.07, H * 0.15, 8, col);
            Art.rrect(cx - W * 0.035, gy - H * 0.19, W * 0.07, H * 0.03, 6, '#cfd8e3');
            Art.rrect(cx - W * 0.02, gy - H * 0.115, W * 0.04, H * 0.05, 2, 'rgba(255,255,255,.5)');
            if (c.tag === 'blue') {
              // 休拍指示：灰显两个休止点
              const bs = st.beatSec;
              const u = Math.max(0, Math.min(1, (t - (c.t - c.pre)) / c.pre));
              for (let i = 0; i < 2; i++) {
                const done = u > (0.25 + i * 0.5);
                ctx.fillStyle = done ? 'rgba(120,140,170,.75)' : 'rgba(255,255,255,.25)';
                ctx.font = `bold ${Math.round(H * 0.035)}px sans-serif`;
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                ctx.fillText('休', cx, gy - H * 0.24 - i * H * 0.07);
              }
            }
          }
        }
      }
      // 巨锤
      const hammerX = W * 0.5;
      const restY = gy - H * 0.52;
      const hy = restY + r.hammer * H * 0.28;
      Art.rrect(hammerX - W * 0.012, H * 0.02, W * 0.024, hy - H * 0.05, 4, '#8a5a2b');
      Art.rrect(hammerX - W * 0.10, hy - H * 0.07, W * 0.20, H * 0.14, 12, '#8b96a8');
      Art.rrect(hammerX - W * 0.09, hy - H * 0.055, W * 0.18, H * 0.03, 8, '#b8c2d2');
      // 火花
      for (const f of r.sparks) {
        const p = (t - f.t) / 0.45;
        ctx.globalAlpha = 1 - p;
        Art.circle(f.x + Math.cos(f.a) * p * H * 0.14, f.y + Math.sin(f.a) * p * H * 0.10, H * 0.014, '#ffe066');
        ctx.globalAlpha = 1;
      }
      // 提示
      if (st.phase === 'playing') {
        const c = st.cues.find(c => !c.judged && c.fired && t <= c.endT + 0.2);
        if (c) {
          const hold = st.hold && st.hold.cue === c;
          const txt = hold ? '到拍点松手！' : (c.tag === 'red' ? '红罐：听 beep beep' : '蓝罐：beep 休 beep 休');
          ctx.fillStyle = 'rgba(255,255,255,.9)';
          ctx.font = `bold ${Math.round(H * 0.036)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(txt, W * 0.5, H * 0.09);
        }
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.055)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('压歪了！', W * 0.5, H * 0.20);
      }
    },
  };
})();

(function () {
  const lv = getLevel('recycle');
  if (lv) lv.impl = makeRH(KitRecycle);
  globalThis.KitRecycle = KitRecycle;
})();
