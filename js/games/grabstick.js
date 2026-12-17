//  9-4 抓住木棍 Quick Hands
//  道场接木棍：音频 cue 告知这一组抛来 1 根还是多根，
//  画面左上角的大数字 = 要按拍连按的次数；木棍从右侧抛来，按拍合手接住。
const KitGrabstick = (function () {
  const BPM = 112, BS = 60 / BPM;
  const GROUPS = [];
  const NS = [1, 2, 3, 4, 1, 3, 2, 4];
  let s = 0, gi = 0;
  NS.forEach(n => {
    GROUPS.push({ s, n });
    gi++;
    if (gi === 4) s += 6; else s += n + 2;
  });
  const P = [];
  GROUPS.forEach((g, gi2) => {
    for (let k = 0; k < g.n; k++) {
      // pre 轻微 ±0.05 秒抖动（目标拍仍在正拍），模拟抛来的木棍节奏不齐
      const jit = (((gi2 * 7 + k * 5) % 11) - 5) * 0.01;
      const pre = Math.max(0.12, (k === 0 ? 1.0 : 0.5) * BS + jit);
      P.push({ beat: g.s + k, kind: 'tap', pre, tag: k === 0 ? 'first' : 'more' });
    }
  });

  const SONG = [];
  for (let bar = 0; bar < 9; bar++) {
    [[0, 5], [1, 7], [2, 5], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'clack' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;
  const PX = () => W * 0.60;
  const HANDX = () => W * 0.64, HANDY = () => H * 0.44;

  return {
    id: 'grabstick', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '抓住木棍', subtitle: ['看左上角数字：这一组有几根木棍', '木棍抛来时按拍连按对应次数接住'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const inRng = b => !rng || (b >= rng[0] - 1e-6 && b < rng[1] - 1e-6);
      const defs = (st.O && st.O.groupDefs) || GROUPS;
      const marks = [], nums = [];
      defs.forEach(g => {
        if (!inRng(g.s)) return;
        const step = g.step || 1;
        const cueIn = [];
        for (let k = 0; k < g.n; k++) {
          const b = g.s + k * step;
          if (inRng(b)) {
            cueIn.push(b);
            marks.push({ t: st.playStart + (b - shift) * st.beatSec, s: g.sfx || 'clack', fired: false });
          }
        }
        if (!cueIn.length) return;
        marks.push({ t: st.playStart + (g.s - 0.5 - shift) * st.beatSec, s: 'throwS', fired: false });
        nums.push({
          n: g.n,
          startT: st.playStart + (cueIn[0] - shift - 0.7) * st.beatSec,
          endT: st.playStart + (cueIn[cueIn.length - 1] - shift) * st.beatSec + 0.5,
        });
      });
      st.runtime = { marks, nums, caught: 0, lastHitT: -9, ouch: 0, bits: [], fly: [] };
    },

    onCue(c, t, st) {},

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.caught++;
      r.lastHitT = t;
      playSfx('catch');
      if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: HANDX(), y: HANDY() });
      r.fly.push({ t });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.4);
      r.fly = r.fly.filter(f => t - f.t < 0.35);
      if (st.phase === 'playing') {
        for (const m of r.marks) {
          if (!m.fired && t >= m.t) { m.fired = true; playSfx(m.s); }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY(), px = PX(), hx = HANDX(), hy = HANDY();
      const r = st.runtime;
      // 道场
      Art.backdrop('#f7e7c6', '#e2c391', gy, '#8a6a45');
      // 木墙与卷轴
      Art.rrect(W * 0.06, H * 0.16, W * 0.16, H * 0.34, 6, '#fff6df');
      Art.rrect(W * 0.06, H * 0.14, W * 0.16, H * 0.04, 6, '#6a4a2b');
      Art.rrect(W * 0.06, H * 0.49, W * 0.16, H * 0.04, 6, '#6a4a2b');
      ctx.fillStyle = '#6a4a2b';
      ctx.font = `bold ${Math.round(H * 0.11)}px serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('道', W * 0.14, H * 0.33);
      // 地板线
      ctx.fillStyle = 'rgba(90,60,30,.2)'; ctx.fillRect(0, gy, W, H * 0.01);

      // 玩家（道服 + 腰带，双手前伸）
      const ps = H * 0.40;
      const hp = (t - r.lastHitT) / 0.25;
      const clasp = hp >= 0 && hp <= 1 ? Math.sin(hp * Math.PI) : 0;
      Art.person(px, gy, ps, {
        body: '#f2f2f2', mood: r.ouch > 0 ? 'ouch' : (clasp > 0 ? 'happy' : 'flat'),
        armL: 2.4 + clasp * 0.4, armR: -0.6 - clasp * 0.4,
        legL: 1.95, legR: 1.25,
        lean: clasp * 0.06,
        outfit: 'gi', hat: 'headband', hatColor: '#e8503a', shoe: '#2b2b33',
      });
      // 腰带
      Art.rrect(px - ps * 0.15, gy - ps * 0.45, ps * 0.30, ps * 0.07, 4, '#2b2b33');
      // 双手合拢点
      Art.circle(hx, hy, ps * 0.085 + clasp * ps * 0.03, PAL.skin);
      // 已接住的木棍（立在一旁，最多画 6 根）
      const nShow = Math.min(6, r.caught);
      for (let i = 0; i < nShow; i++) {
        const bx = px - ps * 0.55 - i * ps * 0.16;
        Art.limb(bx, gy, -1.57, ps * 0.95, ps * 0.055, i % 2 ? '#c98f5a' : '#b07a45');
      }

      // 抛来的木棍（按 cue 的 pre 飞行）
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (c.judged) continue;
          const t0 = c.t - c.pre;
          if (t < t0 || t > c.t + 0.05) continue;
          const p = Math.max(0, Math.min(1, (t - t0) / c.pre));
          const sx = c.tag === 'first' ? W * 1.02 : W * 0.86;
          const sy = c.tag === 'first' ? H * 0.30 : H * 0.30 + (c.beat % 2) * H * 0.08;
          const x = sx + (hx - sx) * p;
          const y = sy + (hy - sy) * p - Math.sin(p * Math.PI) * H * 0.10;
          const ang = -0.5 + p * 1.4;
          Art.limb(x, y, ang, H * 0.11, H * 0.022, '#c98f5a');
          ctx.fillStyle = 'rgba(0,0,0,.12)';
          ctx.beginPath(); ctx.ellipse(x, gy + H * 0.01, H * 0.03 * (1 - p * 0.4), H * 0.008, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
      // 接住瞬间的竖棍与粒子
      for (const f of r.fly) {
        const p = (t - f.t) / 0.35;
        ctx.globalAlpha = 1 - p;
        Art.limb(hx, hy, -1.57, H * (0.16 - p * 0.1), H * 0.022, '#c98f5a');
        ctx.globalAlpha = 1;
      }
      for (const f of r.bits) {
        const p = (t - f.t) / 0.4;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, f.y, H * 0.04 + p * H * 0.08, '#ffe066', 3);
        ctx.globalAlpha = 1;
      }
      // 左上大数字：当前组要连按几次
      if (st.phase === 'playing') {
        const cur = r.nums.find(g => t >= g.startT && t <= g.endT);
        if (cur) {
          Art.rrect(W * 0.03, H * 0.04, H * 0.20, H * 0.16, 12, '#2b2b33');
          ctx.fillStyle = '#ffe066';
          ctx.font = `bold ${Math.round(H * 0.12)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('×' + cur.n, W * 0.03 + H * 0.10, H * 0.04 + H * 0.08);
        }
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('没接住！', W * 0.5, H * 0.12);
      }
    },
  };
})();

(function () {
  const lv = getLevel('grabstick');
  if (lv) lv.impl = makeRH(KitGrabstick);
  globalThis.KitGrabstick = KitGrabstick;
})();
