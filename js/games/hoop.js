//  1-1 跳圈圈 Hoop Trundling
//  一排小人轮流喊「ぱ・ぴ・ぷ・ぺ」，轮到你喊「ぽ」时跳起来钻过滚来的圈。
//  圈从右往左滚，经过每个小人正好是一拍；判定严，靠听不靠看。
const KitHoop = (function () {
  const BPM = 120, CYCLE = 5;
  const P = [], SONG = [];
  for (let k = 0; k < 8; k++) {
    const b = k * CYCLE + 4;
    P.push({ beat: b, kind: 'tap', pre: 0.5 });
    // 旋律跟着 ぱぴぷぺぽ 上行
    [0, 2, 4, 5, 7].forEach((n, i) => SONG.push({ b: k * CYCLE + i, n }));
  }

  const PX = () => W * 0.33, SP = () => W * 0.088;
  const SYL = ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'];
  const SFX_SYL = ['pa', 'pi', 'pu', 'pe'];

  function activeCue(st, t) {
    const bs = st.beatSec;
    for (const c of st.cues) {
      if (t >= c.t - (CYCLE - 0.6) * bs && t <= c.t + 0.45 * bs) return c;
    }
    return null;
  }

  return {
    id: 'hoop', bpm: BPM, pattern: P, song: SONG,
    title: '跳圈圈', subtitle: ['听别人喊 ぱ・ぴ・ぷ・ぺ', '轮到你喊 ぽ 的那一拍点击跳起钻圈'],
    perfectWin: 0.075, goodWin: 0.15, missReach: 0.26,

    onStart(st) { st.runtime = { jumpT: -9, ouch: 0, lastBi: -1, ring: [] }; },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.ring = r.ring.filter(f => t - f.t < 0.45);
      if (st.phase !== 'playing' || t < st.playStart) return;
      const bi = Math.floor((t - st.playStart) / st.beatSec);
      if (bi !== r.lastBi) {
        r.lastBi = bi;
        const syl = bi % CYCLE;
        if (syl < 4 && !(st.O && st.O.muteNpc)) playSfx(SFX_SYL[syl]);
      }
    },

    onHit(c, g, t, st) {
      st.runtime.jumpT = t;
      playSfx('po');
      if (g === 'perfect') playSfx('ding');
      st.runtime.ring.push({ t, x: PX(), y: H * 0.44 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.7; playSfx('flag'); },

    draw(ctx, st, t) {
      const r = st.runtime;
      const px = PX(), sp = SP();
      const c = activeCue(st, t);
      const phase = c ? (t - (c.t - (CYCLE - 1) * st.beatSec)) / st.beatSec : -1;
      const beatPh = (t - (st.playStart || 0)) / st.beatSec;
      // —— 原版舞台：薄荷绿墙 + 透视白格地板 ——
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#6dbc9e'); bg.addColorStop(1, '#a7e0c6');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      const hor = H * 0.64;
      ctx.fillStyle = '#84cfae'; ctx.fillRect(0, hor, W, H - hor);
      ctx.save();
      ctx.globalAlpha = 0.20; ctx.fillStyle = '#ffffff';
      const ROWS = 9, COLS = 9;
      for (let i = 0; i < ROWS; i++) {
        const q0 = i / ROWS, q1 = (i + 1) / ROWS;
        const y0 = hor + (H - hor) * q0 * q0, y1 = hor + (H - hor) * q1 * q1;
        const k0 = 0.30 + q0 * 0.70, k1 = 0.30 + q1 * 0.70;
        for (let j = 0; j < COLS; j++) {
          if ((i + j) % 2) continue;
          const xa0 = W * 0.5 + (j / COLS - 0.5) * W * k0;
          const xb0 = W * 0.5 + ((j + 1) / COLS - 0.5) * W * k0;
          const xa1 = W * 0.5 + (j / COLS - 0.5) * W * k1;
          const xb1 = W * 0.5 + ((j + 1) / COLS - 0.5) * W * k1;
          ctx.beginPath();
          ctx.moveTo(xa0, y0); ctx.lineTo(xb0, y0); ctx.lineTo(xb1, y1); ctx.lineTo(xa1, y1);
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.28)';
      ctx.fillRect(0, hor - H * 0.006, W, H * 0.006);

      // 透视：越靠右离镜头越近
      const geo = (x) => {
        const k = Math.max(0, Math.min(1, (x / W - 0.22) / 0.48));
        return { feet: H * (0.715 + 0.115 * k), r: H * (0.070 + 0.062 * k) };
      };
      const npcJump = (i) => {
        const at = 3 - i;
        if (phase >= at && phase <= at + 1) return Math.sin((phase - at) * Math.PI);
        return 0;
      };
      const jp = (t - r.jumpT) / 0.5;
      const pJump = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) : 0;
      const hurt = r.ouch > 0;
      const label = (txt, x, y, col) => {
        ctx.fillStyle = col;
        ctx.font = `bold ${Math.round(H * 0.038)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, x, y);
      };

      const drawBlobAt = (i, x, j, speaking) => {
        const g0 = geo(x);
        Art.blob(x, g0.feet - j * g0.r * 1.40, g0.r, {
          body: '#ffffff', dir: -1,
          pose: j > 0.04 ? 'jump' : 'run',
          phase: beatPh * 2 + i * 0.35,
          mood: hurt && i < 0 ? 'ouch' : 'flat',
        });
        if (speaking) {
          const sx = x, sy = g0.feet - g0.r * (2.36 + 0.9 * j);
          const tw2 = H * 0.052;
          Art.rrect(sx - tw2 * 0.82, sy - tw2 * 0.78, tw2 * 1.64, tw2 * 1.56, tw2 * 0.78, '#fffdf2');
          ctx.fillStyle = PAL.ink;
          ctx.font = `bold ${Math.round(H * 0.052)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(SYL[3 - i], sx, sy + H * 0.002);
        }
      };

      // 同伴团子（右侧跑向左侧；圈滚到谁面前谁跳）
      for (let i = 0; i < 4; i++) {
        const x = px + (i + 1) * sp;
        const g0 = geo(x);
        if (st.O && st.O.bubbles) {
          const r0 = g0.r * 0.94;
          const by = g0.feet - r0 - npcJump(i) * g0.r * 1.4;
          ctx.save();
          Art.circle(x, by, r0, 'rgba(180,225,255,.30)');
          ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.arc(x, by, r0, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(x, by, r0 * 0.68, -2.4, -1.5); ctx.stroke();
          Art.circle(x - r0 * 0.3, by - r0 * 0.25, r0 * 0.14, 'rgba(255,255,255,.85)');
          ctx.restore();
          continue;
        }
        drawBlobAt(i, x, npcJump(i), phase >= 3 - i && phase < 3 - i + 0.55);
      }
      // 玩家：站在最左，轮到自己时起跳
      drawBlobAt(0, px, pJump, false);
      label(hurt ? '咳…' : '你', px, geo(px).feet + H * 0.045, hurt ? PAL.red : 'rgba(30,70,55,.75)');

      // 滚来的彩圈（分节彩虹环）
      let hoopX = null;
      if (c) {
        const k = (c.t - t) / st.beatSec;
        hoopX = px + k * sp;
        if (hoopX > -W * 0.12 && hoopX < W * 1.12) {
          const g0 = geo(hoopX);
          const hr = g0.r * 2.05;
          const hy = g0.feet - hr * 0.97;
          const roll = -(hoopX / Math.max(1, hr)) * 0.8;
          const COL = ['#f29abd', '#b7e878', '#a9dcf2', '#c9b8ea', '#f6e97b', '#8fe3c8', '#f2b08a', '#9fc7f0'];
          ctx.save();
          ctx.translate(hoopX, hy);
          ctx.scale(0.92, 1);
          if (hurt && Math.abs(k) < 0.4) ctx.rotate(0.35);
          const N = 8, lw = Math.max(6, hr * 0.22);
          for (let i = 0; i < N; i++) {
            const a0 = roll + i * (_TAU / N), a1 = a0 + _TAU / N + 0.012;
            ctx.beginPath(); ctx.strokeStyle = COL[i % COL.length]; ctx.lineWidth = lw;
            ctx.arc(0, 0, hr * 0.88, a0, a1); ctx.stroke();
          }
          ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, hr * 0.035);
          ctx.beginPath(); ctx.arc(0, 0, hr * 1.0, 0, _TAU); ctx.stroke();
          ctx.beginPath(); ctx.arc(0, 0, hr * 0.76, 0, _TAU); ctx.stroke();
          ctx.restore();
        }
      }
      // 正在钻圈的人画在圈前
      if (!(st.O && st.O.bubbles)) {
        for (let i = 0; i < 4; i++) {
          const j = npcJump(i);
          if (j > 0.05) drawBlobAt(i, px + (i + 1) * sp, j, false);
        }
      }
      if (pJump > 0.05) drawBlobAt(0, px, pJump, false);

      // 成功光圈
      for (const f of r.ring) {
        const p = (t - f.t) / 0.45;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, f.y, H * 0.06 + p * H * 0.10, '#ffe066', 4);
        ctx.globalAlpha = 1;
      }
    },
  };
})();

(function () {
  const lv = getLevel('hoop');
  if (lv) lv.impl = makeRH(KitHoop);
  globalThis.KitHoop = KitHoop;
})();