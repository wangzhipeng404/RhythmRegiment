// 14-4 候鸟纵队 Migratory Column
//  头鸟示范一套 4 拍飞行节奏（快振翅 / 慢振翅 / 停顿混合），
//  玩家在同一套节奏型上逐拍复述：快=tap，慢=hold(dur:1)，停=dont。
//  6 组动作，示范与复述严格一致；复述成功时队列发光。
const KitMigratory = (function () {
  const BPM = 108, BS = 60 / BPM;
  const PRE = 1.0 * BS;
  const PATTERNS = [
    ['F', 'F', 'F', 'F'],
    ['S', 'F', 'S', 'F'],
    ['F', 'X', 'F', 'F'],
    ['S', 'S', 'X', 'F'],
    ['F', 'F', 'X', 'S'],
    ['S', 'F', 'F', 'X'],
  ];
  const GROUPS = PATTERNS.map((pat, i) => ({ b: i * 8, pat }));
  const P = [];
  GROUPS.forEach(g => {
    g.pat.forEach((sym, k) => {
      const beat = g.b + 4 + k;
      if (sym === 'F') P.push({ beat, kind: 'tap', pre: PRE, tag: 'fast' });
      else if (sym === 'S') P.push({ beat, kind: 'hold', dur: 1, pre: PRE, tag: 'slow' });
      else P.push({ beat, kind: 'dont', pre: PRE, tag: 'stop' });
    });
  });
  const SONG = [];
  for (let bar = 0; bar < 13; bar++) {
    [[0, 4], [1, 7], [2, 5], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 2, s: 'hat' }];

  const SYM_COL = { F: '#ffb347', S: '#6fb7ff', X: '#b48bff' };
  const SYM_TXT = { F: '快', S: '慢', X: '停' };

  function bird(ctx, x, y, r, col, wing, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    Art.limb(x - r * 0.7, y + r * 0.1, -2.9, r * 1.1, r * 0.22, col);
    Art.limb(x - r * 0.15, y - r * 0.15, -Math.PI / 2 - 0.9 + wing * 0.7, r * 1.25, r * 0.30, '#dbe8ff');
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    Art.circle(x + r * 0.8, y - r * 0.35, r * 0.36, col);
    ctx.beginPath();
    ctx.moveTo(x + r * 1.05, y - r * 0.40);
    ctx.lineTo(x + r * 1.58, y - r * 0.24);
    ctx.lineTo(x + r * 1.05, y - r * 0.10);
    ctx.closePath(); ctx.fillStyle = '#ffb020'; ctx.fill();
    Art.circle(x + r * 0.9, y - r * 0.42, r * 0.07, '#203040');
    Art.limb(x + r * 0.1, y - r * 0.1, -Math.PI / 2 + 0.5 - wing * 0.7, r * 1.1, r * 0.26, col);
    ctx.restore();
  }

  return {
    id: 'migratory', bpm: BPM, pattern: P, song: SONG, drums: DRUMS, groupDefs: GROUPS,
    title: '候鸟', subtitle: ['头鸟先示范 4 拍：快振翅 / 慢振翅 / 停顿', '紧接着照同样节奏复述：快拍键、慢按住、停别按'],
    perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const defs = (st.O && st.O.groupDefs) || GROUPS;
      const groups = [], marks = [];
      defs.forEach(g => {
        if (rng && !(g.b >= rng[0] - 1e-6 && g.b + 8 <= rng[1] + 1e-6)) return;
        const gb = g.b - shift;
        groups.push({ b: gb, pat: g.pat });
        marks.push({ b: gb, s: 'lead' });
        g.pat.forEach((sym, k) => {
          if (sym === 'F') marks.push({ b: gb + k, s: 'flapF' });
          else if (sym === 'S') marks.push({ b: gb + k, s: 'flapS' });
        });
      });
      st.runtime = {
        groups,
        marks: marks.map(m => ({ t: st.playStart + m.b * st.beatSec, s: m.s, fired: false })),
        demo: [],
        holding: false, hitT: -9, glowT: -9, ouch: 0, bits: [], done: new Set(),
      };
    },

    onCue(c, t, st) {},
    onHoldStart(c, g, t, st) { st.runtime.holding = true; },
    onHoldEnd(c, g, t, st) {
      const r = st.runtime;
      r.holding = false;
      if (g === 'miss') { r.ouch = 0.55; playSfx('flag'); return; }
      r.hitT = t; r.glowT = t;
      playSfx('zip'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.70, y: H * 0.40, col: '#6fb7ff' });
    },
    onHit(c, g, t, st) {
      const r = st.runtime;
      r.hitT = t; r.glowT = t;
      playSfx('flapF'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.70, y: H * 0.40, col: '#ffb347' });
    },
    onWrong(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },
    onMiss(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.45);
      for (const ev of r.marks) {
        if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); }
      }
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (c.tag === 'stop' && c.judged && !r.done.has(c.beat)) {
            r.done.add(c.beat);
            r.glowT = t;
            playSfx('ding');
          }
        }
      }
    },

    draw(ctx, st, t) {
      const r = st.runtime;
      const gy = H * 0.86;
      // 天空背景
      const sky = ctx.createLinearGradient(0, 0, 0, gy);
      sky.addColorStop(0, '#5e8fd6'); sky.addColorStop(0.55, '#a9cdf0'); sky.addColorStop(1, '#ffe3b8');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, gy);
      // 太阳与云
      Art.circle(W * 0.84, H * 0.16, H * 0.07, 'rgba(255,245,200,.85)');
      for (let i = 0; i < 4; i++) {
        const cx = ((W * (0.1 + i * 0.27) - t * (8 + i * 3)) % (W + 200) + W + 200) % (W + 200) - 100;
        const cy = H * (0.16 + (i % 2) * 0.10);
        ctx.fillStyle = 'rgba(255,255,255,.55)';
        ArticCloud(cx, cy, H * (0.06 + (i % 2) * 0.02));
      }
      // 远山
      ctx.fillStyle = '#7ba6b8';
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(0, gy - H * 0.12);
      ctx.quadraticCurveTo(W * 0.18, gy - H * 0.24, W * 0.36, gy - H * 0.10);
      ctx.quadraticCurveTo(W * 0.55, gy - H * 0.20, W * 0.74, gy - H * 0.09);
      ctx.quadraticCurveTo(W * 0.9, gy - H * 0.16, W, gy - H * 0.08);
      ctx.lineTo(W, gy); ctx.closePath(); ctx.fill();

      // 当前组与节拍
      let active = null, local = -1;
      if (st.phase === 'playing') {
        const beat = Math.max(0, (t - st.playStart) / st.beatSec);
        for (const g of r.groups) {
          if (beat >= g.b - 0.001 && beat < g.b + 8) { active = g; local = beat - g.b; break; }
        }
      }
      const glow = (t - r.glowT < 0.55);
      const leadX = W * 0.24, leadY = H * 0.42;
      const plrX = W * 0.70, plrY = H * 0.44;

      // 远方迁移队列（V 字）
      const qCols = ['#4a6f9e', '#587aa8', '#6384b2', '#6f90bd', '#7c9bc7'];
      for (let i = 0; i < 6; i++) {
        const qx = W * (0.04 + i * 0.055) + Math.sin(t * 1.4 + i) * W * 0.008;
        const qy = H * (0.24 + (i % 3) * 0.055) + Math.cos(t * 1.8 + i * 0.8) * H * 0.006;
        const qw = Math.sin(t * 6 + i * 1.1) * 0.5;
        bird(ctx, qx, qy, H * 0.028, qCols[i % qCols.length], qw, 0.8);
      }
      // 复述成功队列发光
      if (glow) {
        const p = (t - r.glowT) / 0.55;
        ctx.save();
        ctx.globalAlpha = (1 - p) * 0.55;
        const gg = ctx.createRadialGradient(W * 0.30, H * 0.28, 10, W * 0.30, H * 0.28, W * 0.30);
        gg.addColorStop(0, 'rgba(255,225,130,.95)');
        gg.addColorStop(1, 'rgba(255,225,130,0)');
        ctx.fillStyle = gg; ctx.fillRect(0, 0, W, gy);
        ctx.restore();
      }

      // 头鸟（左，示范时振翅）
      let leadWing = Math.sin(t * 2.2) * 0.18;
      if (active && local >= 0 && local < 4) {
        const k = Math.min(3, Math.floor(local));
        const sym = active.pat[k];
        if (sym === 'F') leadWing = Math.sin(t * 22) * 0.85;
        else if (sym === 'S') leadWing = Math.sin(t * 5) * 0.95;
        else leadWing = -0.9;
      }
      bird(ctx, leadX + Math.sin(t * 1.7) * W * 0.008, leadY + Math.sin(t * 2.3) * H * 0.012, H * 0.075, '#3f6fb5', leadWing, 1);
      ctx.fillStyle = PAL.ink;
      ctx.font = `bold ${Math.round(H * 0.026)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('头鸟示范', leadX, leadY + H * 0.15);

      // 玩家鸟（右）
      let plrWing = Math.sin(t * 2.6) * 0.2;
      if (r.holding) plrWing = 0.55 + Math.sin(t * 5) * 0.35;
      else if (t - r.hitT < 0.30) plrWing = Math.sin(((t - r.hitT) / 0.30) * Math.PI) * 0.9;
      else if (r.ouch > 0) plrWing = -0.8;
      bird(ctx, plrX + Math.sin(t * 2.1 + 1) * W * 0.008, plrY + Math.sin(t * 2.5 + 0.5) * H * 0.012, H * 0.070, '#e0684f', plrWing, 1);
      ctx.fillStyle = PAL.ink;
      ctx.font = `bold ${Math.round(H * 0.026)}px sans-serif`;
      ctx.fillText('玩家复述', plrX, plrY + H * 0.15);

      // 节奏型提示气泡（当前组）
      if (active) {
        const bx = leadX + W * 0.02, by = H * 0.15;
        const curDemo = (local >= 0 && local < 4) ? Math.floor(local) : -1;
        const curPlay = (local >= 4) ? Math.floor(local - 4) : -1;
        for (let k = 0; k < 4; k++) {
          const sym = active.pat[k];
          const x = bx + k * W * 0.045, y = by;
          const lit = (curDemo === k) || (curPlay === k);
          Art.circle(x, y, H * 0.030 + (lit ? H * 0.006 : 0), lit ? SYM_COL[sym] : 'rgba(255,255,255,.55)');
          ctx.fillStyle = lit ? '#fff' : '#40506e';
          ctx.font = `bold ${Math.round(H * 0.024)}px sans-serif`;
          ctx.fillText(SYM_TXT[sym], x, y + 1);
        }
      }

      // 提示：当前是示范还是复述
      if (active && local >= 0) {
        const inDemo = local < 4;
        ctx.fillStyle = inDemo ? '#2f6fb0' : '#c0503a';
        ctx.font = `bold ${Math.round(H * 0.034)}px sans-serif`;
        ctx.fillText(inDemo ? '听示范…' : '跟着复述！', W * 0.5, H * 0.075);
      } else if (st.phase === 'playing') {
        ctx.fillStyle = '#40506e';
        ctx.font = `bold ${Math.round(H * 0.032)}px sans-serif`;
        ctx.fillText('准备…', W * 0.5, H * 0.075);
      }

      // 命中粒子
      for (const f of r.bits) {
        const p = (t - f.t) / 0.45;
        ctx.globalAlpha = 1 - p;
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05;
          Art.circle(f.x + Math.cos(a) * p * H * 0.09, f.y + Math.sin(a) * p * H * 0.09, H * 0.012, i % 2 ? f.col : '#fff');
        }
        ctx.globalAlpha = 1;
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.038)}px sans-serif`;
        ctx.fillText('啊…', plrX, plrY - H * 0.14);
      }
    },
  };

  function ArticCloud(x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.6, 0, Math.PI * 2);
    ctx.arc(x + r * 0.55, y + r * 0.1, r * 0.45, 0, Math.PI * 2);
    ctx.arc(x - r * 0.55, y + r * 0.12, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  }
})();

(function () {
  const lv = getLevel('migratory');
  if (lv) lv.impl = makeRH(KitMigratory);
  globalThis.KitMigratory = KitMigratory;
})();
