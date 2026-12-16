//  3-3 三只螃蟹 Crab Snacks
//  三蟹传食物埋沙：先听同伴传递的节奏（示范），再在同样的拍位照抄。
//  原作左右两键同按＝双钳，单键端一次点击让两只钳子同时合拢。
const KitCrabs = (function () {
  const BPM = 112, BS = 60 / BPM;
  const PRE = 0.4 * BS;
  const P = [], DEMO = [];
  const GROUPS = [
    [[0, 1]],
    [[0, 0.5]],
    [[0, 1]],
    [[0, 0.5, 1]],
    [[0, 1]],
    [[0, 0.5]],
    [[0, 0.5, 1]],
    [[0, 1]],
  ];
  GROUPS.forEach((g, gi) => {
    const b = gi * 5;
    g[0].forEach(off => DEMO.push({ b: b + off, s: 'bounce' }));
    g[0].forEach(off => P.push({ beat: b + 2 + off, kind: 'tap', pre: PRE, tag: 'both' }));
  });

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 7], [2, 4], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  function crab(x, y, s, col, o) {
    o = o || {};
    const claw = o.claw || 0;      // 0 张 ~ 1 合
    const single = o.single;
    // 腿
    for (let i = -1; i <= 1; i++) {
      Art.limb(x - s * 0.45, y - s * 0.35 + i * s * 0.05, 2.4 + i * 0.3, s * 0.35, s * 0.07, col);
      Art.limb(x + s * 0.45, y - s * 0.35 + i * s * 0.05, 0.74 - i * 0.3, s * 0.35, s * 0.07, col);
    }
    // 身
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.42, s * 0.55, s * 0.36, 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    // 眼柄
    Art.limb(x - s * 0.18, y - s * 0.72, -1.57, s * 0.18, s * 0.06, col);
    Art.limb(x + s * 0.18, y - s * 0.72, -1.57, s * 0.18, s * 0.06, col);
    Art.circle(x - s * 0.18, y - s * 0.94, s * 0.09, '#fff');
    Art.circle(x + s * 0.18, y - s * 0.94, s * 0.09, '#fff');
    if (o.mood === 'ouch') {
      Art.circle(x - s * 0.18, y - s * 0.94, s * 0.03, PAL.ink);
      Art.circle(x + s * 0.18, y - s * 0.94, s * 0.03, PAL.ink);
    } else {
      Art.circle(x - s * 0.16, y - s * 0.94, s * 0.045, PAL.ink);
      Art.circle(x + s * 0.20, y - s * 0.94, s * 0.045, PAL.ink);
    }
    // 钳
    const openA = 0.55 - claw * 0.45;
    const drawClaw = (side, active) => {
      if (single && !active) {
        Art.limb(x + side * s * 0.55, y - s * 0.45, side > 0 ? 0.3 : 2.8, s * 0.25, s * 0.09, col);
        return;
      }
      const bx = x + side * s * 0.52, by = y - s * 0.50;
      Art.limb(bx, by, side > 0 ? 0.45 : 2.7, s * 0.34, s * 0.11, col);
      const cx = bx + side * s * 0.30, cy = by - s * 0.12;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(side, 1);
      Art.circle(s * 0.06, 0, s * 0.18, col);
      // 上下两片钳
      Art.limb(s * 0.06, 0, -openA, s * 0.24, s * 0.09, col);
      Art.limb(s * 0.06, 0, openA, s * 0.24, s * 0.09, col);
      ctx.restore();
    };
    drawClaw(-1, o.clawL !== false);
    drawClaw(1, o.clawR !== false);
  }

  return {
    id: 'crabs', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '三只螃蟹', subtitle: ['先听同伴传食物的节奏', '在接下来的两拍照抄：点击＝双钳同合'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const demoDefs = (st.O && st.O.demos) || DEMO;
      const demo = demoDefs.filter(d => !rng || (d.b >= rng[0] - 1e-6 && d.b < rng[1] - 1e-6));
      const br = (st.O && st.O.blockBeatRanges) || [];
      st.runtime = {
        demo: demo.map(d => ({ t: st.playStart + (d.b - shift) * st.beatSec, fired: false })),
        demoFlash: 0, clawT: -9, ouch: 0, pile: 0, bits: [], passT: -9,
        blocked: false,
        blockRanges: br.map(x => [x[0] - shift, x[1] - shift]),
      };
    },

    onCue(c, t, st) { playSfx('bounce'); st.runtime.passT = t; },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.clawT = t;
      r.pile = Math.min(5, r.pile + 1);
      playSfx('bounce'); playSfx('dig');
      if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.76, y: GY() - H * 0.08 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.demoFlash > 0) r.demoFlash -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.45);
      if (st.phase === 'playing') {
        if (r.blockRanges && r.blockRanges.length) {
          const bp = (t - st.playStart) / st.beatSec;
          r.blocked = r.blockRanges.some(x => bp >= x[0] && bp < x[1]);
        } else {
          r.blocked = false;
        }
        for (const ev of r.demo) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); r.demoFlash = 0.18; r.passT = t; }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY(), s = H * 0.22;
      const r = st.runtime;
      Art.backdrop('#dff3ff', '#ffe7b8', gy, '#f2cf8a');
      // 海与太阳
      Art.circle(W * 0.9, H * 0.14, H * 0.08, '#ffe066');
      ctx.fillStyle = 'rgba(74,144,217,.35)'; ctx.fillRect(0, gy - H * 0.14, W, H * 0.14);
      for (let i = 0; i < 4; i++) {
        ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(W * (0.08 + i * 0.25), gy - H * 0.10); ctx.lineTo(W * (0.16 + i * 0.25), gy - H * 0.10); ctx.stroke();
      }
      const xs = [W * 0.20, W * 0.47, W * 0.76];
      const cols = ['#e8503a', '#f0a030', '#d94a6a'];
      const cp = (t - r.clawT) / 0.22;
      const claw = (cp >= 0 && cp <= 1) ? Math.sin(cp * Math.PI) : 0;
      const bob = r.demoFlash > 0 ? -H * 0.015 : 0;
      // 沙堆
      ctx.beginPath();
      ctx.ellipse(xs[2], gy, s * (0.8 + r.pile * 0.06), s * (0.12 + r.pile * 0.05), 0, Math.PI, 0);
      ctx.fillStyle = '#e3b56a'; ctx.fill();
      // 中蟹被挡（crabs2 用 opts.blockMid / blockBeatRanges 开启）
      const block = !!st.O.blockMid || r.blocked;
      // 左 NPC / 中 NPC / 玩家
      crab(xs[0], gy + bob, s, cols[0], { claw: r.demoFlash > 0 ? 1 : 0, mood: 'flat' });
      if (!block) crab(xs[1], gy + bob, s, cols[1], { claw: r.demoFlash > 0 ? 1 : 0, mood: 'flat' });
      else {
        // 岩石挡住中蟹
        ctx.beginPath();
        ctx.moveTo(xs[1] - s * 0.85, gy);
        ctx.quadraticCurveTo(xs[1] - s * 0.55, gy - s * 1.35, xs[1], gy - s * 1.42);
        ctx.quadraticCurveTo(xs[1] + s * 0.6, gy - s * 1.25, xs[1] + s * 0.85, gy);
        ctx.closePath(); ctx.fillStyle = '#8b96a8'; ctx.fill();
        Art.circle(xs[1] - s * 0.25, gy - s * 0.85, s * 0.18, 'rgba(255,255,255,.25)');
      }
      // 玩家蟹：根据当前 cue 的 tag 决定单/双钳
      const cur = st.phase === 'playing' ? st.cues.find(c => !c.judged && t >= c.t - c.pre && t <= c.t + 0.35) : null;
      const single = cur && cur.tag === 'single';
      crab(xs[2], gy, s, cols[2], {
        claw: claw * (single ? 0.8 : 1), single,
        clawL: true, clawR: true, mood: r.ouch > 0 ? 'ouch' : 'happy',
      });
      // 食物球在蟹间传递
      if (cur) {
        const k = Math.max(0, Math.min(1, (t - (cur.t - cur.pre)) / Math.max(0.08, cur.pre)));
        const fromX = block ? xs[0] : xs[1];
        const bx = fromX + (xs[2] - fromX) * k;
        const arcUp = block ? s * 0.85 : s * 0.45;
        const by = gy - s * 0.95 - Math.sin(k * Math.PI) * arcUp;
        Art.circle(bx, by, s * 0.20, single ? '#8ed07a' : '#ffcf3f');
        Art.ring(bx, by, s * 0.20, 'rgba(0,0,0,.2)', 2);
      } else if (r.demoFlash > 0) {
        Art.circle((block ? xs[0] : xs[1]) - s * 0.6, gy - s * 1.05, s * 0.18, '#ffcf3f');
      }
      // 玩家标签
      ctx.fillStyle = PAL.ink;
      ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('你', xs[2], gy - s * 1.45);
      // 粒子
      for (const f of r.bits) {
        const p = (t - f.t) / 0.45;
        ctx.globalAlpha = 1 - p;
        for (let i = 0; i < 5; i++) {
          const a = i * 1.256;
          Art.circle(f.x + Math.cos(a) * p * s * 0.5, f.y + Math.sin(a) * p * s * 0.35, s * 0.06, '#ffe08a');
        }
        ctx.globalAlpha = 1;
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.04)}px sans-serif`;
        ctx.fillText('掉了！', xs[2], gy - s * 1.75);
      }
    },
  };
})();

(function () {
  const lv = getLevel('crabs');
  if (lv) lv.impl = makeRH(KitCrabs);
  globalThis.KitCrabs = KitCrabs;
})();
