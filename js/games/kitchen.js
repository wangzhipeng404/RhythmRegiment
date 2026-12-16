//  3-1 食材准备 Slice N Dice Kitchen
//  接住飞来的蔬菜切掉；厨师按拍点头帮你找拍。
//  黄菜（西兰花三连）后面要接快速「パパパン」双点。
const KitKitchen = (function () {
  const BPM = 118, BS = 60 / BPM;
  const PRE = 1 * BS;
  const P = [];
  const YELLOW = new Set([6, 14, 22, 30]);
  for (let b = 0; b <= 30; b += 2) {
    if (YELLOW.has(b)) {
      P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'yellow' });
      P.push({ beat: b + 0.5, kind: 'tap', pre: 0.75 * BS, tag: 'trio' });
      P.push({ beat: b + 1, kind: 'tap', pre: 1 * BS, tag: 'trio' });
    } else {
      P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'veg' });
    }
  }

  const SONG = [];
  for (let bar = 0; bar < 9; bar++) {
    [[0, 7], [1, 5], [2, 4], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;
  const CUTX = () => W * 0.55;
  const VEG_COL = ['#e8503a', '#5cb85c', '#ffcf3f', '#9b6bd9', '#ff8f6b', '#4a90d9'];

  function veg(x, y, r, col, yellow) {
    if (yellow) {
      // 西兰花：三小球
      Art.rrect(x - r * 0.15, y - r * 0.1, r * 0.3, r * 0.9, r * 0.1, '#7ccf68');
      Art.circle(x - r * 0.42, y - r * 0.35, r * 0.42, '#ffd23f');
      Art.circle(x + r * 0.42, y - r * 0.35, r * 0.42, '#ffd23f');
      Art.circle(x, y - r * 0.68, r * 0.46, '#ffe066');
    } else {
      Art.circle(x, y, r, col);
      Art.rrect(x - r * 0.14, y - r * 1.15, r * 0.28, r * 0.35, r * 0.1, '#5f9e52');
      Art.circle(x - r * 0.3, y - r * 0.25, r * 0.18, 'rgba(255,255,255,.4)');
    }
  }

  return {
    id: 'kitchen', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '食材准备', subtitle: ['蔬菜飞到刀位时点击切掉', '黄菜后面接快速两连点'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) { st.runtime = { slices: [], ouch: 0, slashT: -9, chefMood: 'flat' }; },

    onCue(c, t, st) { playSfx('throwV'); },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.slashT = t;
      r.chefMood = 'happy';
      playSfx('chop'); if (g === 'perfect') playSfx('ding');
      const n = c.tag === 'trio' ? 3 : 2;
      for (let i = 0; i < n; i++) r.slices.push({ t, x: CUTX(), y: GY() - H * 0.30, vx: (i - (n - 1) / 2) * W * 0.25, vy: -H * 0.35, col: VEG_COL[(Math.floor(c.beat) + i) % VEG_COL.length] });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; st.runtime.chefMood = 'ouch'; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.slices = r.slices.filter(f => t - f.t < 0.55);
    },

    draw(ctx, st, t) {
      const gy = GY(), cx = CUTX();
      const r = st.runtime;
      Art.backdrop('#fff2df', '#ffd9b0', gy, '#d9a06b');
      // 墙砖
      ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(0, H * (0.08 + i * 0.1)); ctx.lineTo(W, H * (0.08 + i * 0.1)); ctx.stroke(); }
      // 料理台
      Art.rrect(W * 0.06, gy - H * 0.05, W * 0.88, H * 0.07, 8, '#b0b8c4');
      Art.rrect(cx - W * 0.12, gy - H * 0.065, W * 0.24, H * 0.03, 8, '#e8e2d2');
      // 厨师（左，按拍点头）
      const bs = st.beatSec;
      const beatPh = st.phase === 'playing' ? ((t - st.playStart) / bs) % 1 : (t * 1.1) % 1;
      const nod = Math.sin(beatPh * Math.PI * 2) * Math.max(0, Math.sin(beatPh * Math.PI * 2)) * 0.12;
      const chx = W * 0.18;
      ctx.save();
      ctx.translate(chx, gy); ctx.rotate(nod); ctx.translate(-chx, -gy);
      Art.person(chx, gy, H * 0.42, {
        body: '#ffffff', mood: r.ouch > 0 ? 'ouch' : (beatPh < 0.5 ? 'happy' : 'flat'),
        armL: 1.9, armR: 1.2,
      });
      // 厨师帽
      Art.rrect(chx - H * 0.075, gy - H * 0.48, H * 0.15, H * 0.06, 4, '#ffffff');
      Art.circle(chx, gy - H * 0.50, H * 0.05, '#ffffff');
      ctx.restore();
      ctx.fillStyle = PAL.ink;
      ctx.font = `bold ${Math.round(H * 0.032)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('厨师', chx, gy + H * 0.05);

      // 飞来的菜
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;
          if (k > 1 || k < 0) continue;
          const p = 1 - k;
          const sx = W * 1.04, sy = H * 0.18;
          const x = sx + (cx - sx) * p;
          const y = sy + (gy - H * 0.30 - sy) * p - Math.sin(p * Math.PI) * H * 0.16;
          const yr = c.tag === 'yellow' || c.tag === 'trio';
          veg(x, y, H * (yr ? 0.055 : 0.05), VEG_COL[Math.floor(c.beat) % VEG_COL.length], yr);
        }
      }
      // 刀光
      const sp = (t - r.slashT) / 0.28;
      if (sp >= 0 && sp <= 1) {
        ctx.save();
        ctx.globalAlpha = 1 - sp;
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = H * 0.025;
        ctx.beginPath();
        ctx.arc(cx, gy - H * 0.30, H * 0.16, -0.2 + sp * 1.4, 1.0 + sp * 1.4);
        ctx.stroke();
        ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = H * 0.01;
        ctx.beginPath();
        ctx.arc(cx, gy - H * 0.30, H * 0.18, -0.1 + sp * 1.4, 1.1 + sp * 1.4);
        ctx.stroke();
        ctx.restore();
      }
      // 切片飞散
      for (const f of r.slices) {
        const p = (t - f.t) / 0.55;
        ctx.globalAlpha = 1 - p;
        Art.circle(f.x + f.vx * p * 0.55, f.y + f.vy * p * 0.55 + H * 0.55 * p * p, H * 0.028, f.col);
        ctx.globalAlpha = 1;
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.fillText('切空了…', chx, gy - H * 0.62);
      }
    },
  };
})();

(function () {
  const lv = getLevel('kitchen');
  if (lv) lv.impl = makeRH(KitKitchen);
  globalThis.KitKitchen = KitKitchen;
})();
