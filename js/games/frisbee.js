//  1-3 飞盘 Frisbee
//  你是一只狗。主人把飞盘扔出去，飞盘在空中飞七拍，
//  到拍点时点击跳起接住；扔盘声就是起算的 cue。
const KitFrisbee = (function () {
  const BPM = 112, PRE_BEATS = 7;
  const PRE = PRE_BEATS * 60 / BPM;
  const P = [];
  // 每 8 拍扔一盘（第 0 拍扔出），第 7 拍接住
  [7, 15, 23, 31, 39].forEach(b => P.push({ beat: b, kind: 'tap', pre: PRE }));

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 2.5, s: 'hat' }, { b: 3, s: 'hat' }];

  const DX = () => W * 0.28, GY = () => H * 0.80, DS = () => H * 0.24;
  const SX = () => W * 0.80, SY = () => H * 0.50;
  const MX = () => DX() + DS() * 0.78, MY = () => GY() - DS() * 0.72;

  function dog(x, y, s, o) {
    const col = o.col || '#d9a05b';
    // 尾
    Art.limb(x - s * 0.48, y - s * 0.55, o.wag ? -2.0 : -2.5, s * 0.34, s * 0.10, col);
    // 腿
    const lift = o.jump ? 0.9 : 1.57;
    Art.limb(x - s * 0.30, y - s * 0.28, lift + 0.25, s * 0.30, s * 0.11, col);
    Art.limb(x - s * 0.10, y - s * 0.28, lift - 0.15, s * 0.30, s * 0.11, col);
    Art.limb(x + s * 0.20, y - s * 0.28, lift + 0.2, s * 0.30, s * 0.11, col);
    Art.limb(x + s * 0.38, y - s * 0.28, lift - 0.2, s * 0.30, s * 0.11, col);
    // 身
    Art.rrect(x - s * 0.50, y - s * 0.66, s * 1.0, s * 0.44, s * 0.20, col);
    // 头
    const hx = x + s * 0.56, hy = y - s * 0.74;
    Art.circle(hx, hy, s * 0.27, col);
    Art.rrect(hx + s * 0.10, hy - s * 0.02, s * 0.30, s * 0.18, s * 0.08, '#f0d3a8');
    Art.circle(hx + s * 0.38, hy + s * 0.04, s * 0.055, PAL.ink);
    // 耳
    ctx.beginPath();
    ctx.moveTo(hx - s * 0.10, hy - s * 0.20);
    ctx.lineTo(hx - s * 0.30, hy - s * 0.42);
    ctx.lineTo(hx - s * 0.02, hy - s * 0.30);
    ctx.closePath(); ctx.fillStyle = '#b8813f'; ctx.fill();
    // 眼
    if (o.mood === 'ouch') {
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = s * 0.05;
      ctx.beginPath();
      ctx.moveTo(hx + s * 0.02, hy - s * 0.12); ctx.lineTo(hx + s * 0.14, hy - s * 0.02);
      ctx.moveTo(hx + s * 0.14, hy - s * 0.12); ctx.lineTo(hx + s * 0.02, hy - s * 0.02);
      ctx.stroke();
    } else {
      Art.circle(hx + s * 0.08, hy - s * 0.07, s * 0.05, PAL.ink);
    }
    if (o.mood === 'happy') {
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = s * 0.045;
      ctx.beginPath(); ctx.arc(hx + s * 0.20, hy + s * 0.10, s * 0.09, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    }
  }

  return {
    id: 'frisbee', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '飞盘', subtitle: ['你是狗：主人扔出飞盘后飞七拍', '数好拍点跳起接住，每 8 拍扔来一盘'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const br = (st.O && st.O.blindRanges) || [];
      st.runtime = {
        jumpT: -9, ouch: 0, hold: 0, throwArm: 0, bits: [],
        blind: false,
        blindRanges: br.map(x => [x[0] - shift, x[1] - shift]),
      };
    },

    onCue(c, t, st) { st.runtime.throwArm = 0.35; playSfx('whoosh'); },

    onHit(c, g, t, st) {
      st.runtime.jumpT = t; st.runtime.hold = 0.4;
      playSfx('bark'); if (g === 'perfect') playSfx('ding');
      st.runtime.bits.push({ t, x: MX(), y: MY() });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.hold > 0) r.hold -= dt;
      if (r.throwArm > 0) r.throwArm -= dt;
      if (st.phase === 'playing' && r.blindRanges && r.blindRanges.length) {
        const bp = (t - st.playStart) / st.beatSec;
        r.blind = r.blindRanges.some(x => bp >= x[0] && bp < x[1]);
      } else {
        r.blind = false;
      }
      r.bits = r.bits.filter(f => t - f.t < 0.4);
    },

    draw(ctx, st, t) {
      const gy = GY(), dx = DX(), s = DS();
      Art.backdrop('#dff0d8', '#a9d6a0', gy, '#7cb86a');
      // 公园树
      for (const f of [0.07, 0.52, 0.70]) {
        const x = W * f, y = gy - H * 0.02;
        Art.rect(x - H * 0.015, y - H * 0.16, H * 0.03, H * 0.16, '#8a5a2b');
        Art.circle(x, y - H * 0.20, H * 0.075, '#5f9e52');
      }
      const r = st.runtime;
      // 主人（侧面朝左，与狗同镜头）
      const ox = W * 0.86;
      const throwing = r.throwArm > 0;
      Art.personSide(ox, gy, H * 0.42, {
        dir: -1, body: PAL.blue, mood: 'happy',
        pose: throwing ? 'throw' : 'stand', lean: throwing ? -0.10 : 0,
        outfit: 'tee', pants: '#3f62c8', shoe: '#ffffff', cap: '#3d7bf7',
      });
      ctx.fillStyle = PAL.ink;
      ctx.font = `bold ${Math.round(H * 0.035)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('主人', ox, gy - H * 0.48);

      // 狗
      const jp = (t - r.jumpT) / 0.45;
      const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.13 : 0;
      dog(dx, gy - jh, s, { jump: jh > 0, wag: r.hold > 0, mood: r.ouch > 0 ? 'ouch' : 'happy' });
      ctx.fillStyle = r.ouch > 0 ? PAL.red : PAL.ink;
      ctx.font = `bold ${Math.round(H * 0.038)}px sans-serif`;
      ctx.fillText('你', dx, gy - s * 1.30 - jh);
      if (r.hold > 0) {
        Art.circle(MX(), MY() - jh, s * 0.16, PAL.red);
        Art.ring(MX(), MY() - jh, s * 0.16, '#b8382a', 3);
      }

      // 飞行中的飞盘（盲段隐藏，靠数拍）
      if (!r.blind) {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;
          if (k > 1 || k < 0) continue;
          const p = 1 - k;
          const x = SX() + (MX() - SX()) * p;
          const y = SY() + (MY() - SY()) * p - Math.sin(p * Math.PI) * H * 0.16;
          ctx.save();
          ctx.translate(x, y); ctx.rotate(Math.sin(p * Math.PI * 2) * 0.35);
          ctx.beginPath(); ctx.ellipse(0, 0, s * 0.26, s * 0.09, 0, 0, Math.PI * 2);
          ctx.fillStyle = PAL.red; ctx.fill();
          ctx.strokeStyle = '#b8382a'; ctx.lineWidth = 2; ctx.stroke();
          ctx.beginPath(); ctx.ellipse(0, -s * 0.02, s * 0.16, s * 0.045, 0, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
          ctx.restore();
        }
      } else {
        ctx.fillStyle = 'rgba(30,40,60,.75)';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('看不见盘！靠数拍接住', W * 0.5, H * 0.12);
        // 模糊的云团遮住飞行路线
        Art.circle(W * 0.48, H * 0.40, H * 0.11, 'rgba(190,205,220,.55)');
        Art.circle(W * 0.57, H * 0.44, H * 0.09, 'rgba(190,205,220,.45)');
      }
      // 接住的光点
      for (const f of r.bits) {
        const p = (t - f.t) / 0.4;
        ctx.globalAlpha = 1 - p;
        for (let i = 0; i < 5; i++) {
          const a = i * 1.256;
          Art.circle(f.x + Math.cos(a) * p * H * 0.09, f.y + Math.sin(a) * p * H * 0.09, H * 0.012, PAL.yellow);
        }
        ctx.globalAlpha = 1;
      }
    },
  };
})();

(function () {
  const lv = getLevel('frisbee');
  if (lv) lv.impl = makeRH(KitFrisbee);
  globalThis.KitFrisbee = KitFrisbee;
})();