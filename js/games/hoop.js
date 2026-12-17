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

  const PX = () => W * 0.16, SP = () => W * 0.16, GY = () => H * 0.80;
  const SYL = ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'];
  const SFX_SYL = ['pa', 'pi', 'pu', 'pe'];
  const NPC_COL = ['#f2a0c0', '#8fd18f', '#8fc8f2', '#f2d08f'];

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
      st.runtime.ring.push({ t, x: PX(), y: GY() - H * 0.10 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.7; playSfx('flag'); },

    draw(ctx, st, t) {
      const gy = GY(), px = PX(), sp = SP();
      Art.backdrop('#e8f7ff', '#b6e2f7', gy, '#8ed07a');
      // 远景云
      for (let i = 0; i < 4; i++) {
        const cx = (i * 233 + 60) % W, cy = H * (0.12 + (i % 2) * 0.08);
        Art.circle(cx, cy, H * 0.045, 'rgba(255,255,255,.75)');
        Art.circle(cx + H * 0.05, cy + H * 0.01, H * 0.035, 'rgba(255,255,255,.75)');
      }
      const r = st.runtime;
      const c = activeCue(st, t);
      const phase = c ? (t - (c.t - (CYCLE - 1) * st.beatSec)) / st.beatSec : -1;
      const ps = H * 0.34;

      // 四个 NPC：圈滚到谁面前谁跳（hoop2 的同伴是肥皂泡，不喊口号）
      for (let i = 0; i < 4; i++) {
        const x = px + (i + 1) * sp;
        const at = 3 - i;                       // 该 NPC 被圈经过的 phase
        let h = 0;
        if (phase >= at && phase <= at + 1) h = Math.sin((phase - at) * Math.PI) * H * 0.10;
        if (st.O && st.O.bubbles) {
          const r0 = ps * 0.34;
          const by = gy - ps * 0.52 - h;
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
        const speaking = phase >= at && phase < at + 0.6;
        Art.person(x, gy - h, ps, {
          body: NPC_COL[i], mood: speaking ? 'sing' : 'happy',
          armL: speaking ? 2.5 : 1.9, armR: speaking ? 0.6 : 1.2,
          legL: h > 0 ? 1.1 : 1.75, legR: h > 0 ? 2.0 : 1.35,
          hat: 'cap', hatColor: NPC_COL[i], shoe: '#ffffff',
        });
        if (speaking) {
          ctx.fillStyle = PAL.ink;
          ctx.font = `bold ${Math.round(H * 0.05)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(SYL[3 - i], x, gy - ps - H * 0.06);
        }
      }

      // 玩家
      const jp = (t - r.jumpT) / 0.5;
      const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.14 : 0;
      const hurt = r.ouch > 0;
      Art.person(px, gy - jh, ps, {
        body: PAL.red, head: PAL.skin, mood: hurt ? 'ouch' : (jh > 0 ? 'sing' : 'happy'),
        lean: hurt ? -0.5 : 0,
        armL: jh > 0 ? 2.7 : 1.9, armR: jh > 0 ? 0.4 : 1.2,
        legL: jh > 0 ? 1.0 : 1.75, legR: jh > 0 ? 2.1 : 1.35,
        hat: 'cap', hatColor: PAL.yellow, shoe: '#ffffff',
      });
      ctx.fillStyle = hurt ? PAL.red : PAL.ink;
      ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(hurt ? '咳…' : '你', px, gy - ps - H * 0.06);

      // 滚来的圈
      if (c) {
        const k = (c.t - t) / st.beatSec;
        const hx = px + k * sp;
        if (hx > -W * 0.1 && hx < W * 1.1) {
          const hr = H * 0.10;
          const hy = gy - hr;
          ctx.save();
          ctx.translate(hx, hy);
          ctx.rotate(hurt && Math.abs(k) < 0.4 ? 0.5 : 0);
          ctx.strokeStyle = hurt && Math.abs(k) < 0.4 ? PAL.red : '#e8a020';
          ctx.lineWidth = H * 0.022;
          ctx.beginPath(); ctx.ellipse(0, 0, hr * 0.42, hr, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.restore();
        }
      }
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