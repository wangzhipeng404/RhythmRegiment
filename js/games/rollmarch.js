//  3-4 滚滚行进 Hop, Stop N Roll
//  达摩猫偶队伍默认每拍前跳；头猫提前一拍发特殊信号，改做前滚翻（同样占 1 拍）。
//  判定严、窗口窄，40 拍连续推进。
const KitRollmarch = (function () {
  const BPM = 124, BS = 60 / BPM;
  const P = [];
  for (let b = 0; b < 40; b++) {
    P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: b % 4 === 3 ? 'roll' : 'hop' });
  }

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 5], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'kick' }, { b: 2, s: 'kick' }, { b: 3, s: 'kick' }];

  const GY = () => H * 0.80;

  // 达摩猫偶：圆身 + 猫耳 + 脸
  function doll(x, y, s, col, o) {
    o = o || {};
    const rot = o.rot || 0;
    ctx.save();
    ctx.translate(x, y - s * 0.5);
    ctx.rotate(rot);
    ctx.translate(-x, -(y - s * 0.5));
    // 身
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.48, s * 0.42, s * 0.48, 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    // 猫耳
    ctx.beginPath();
    ctx.moveTo(x - s * 0.34, y - s * 0.78); ctx.lineTo(x - s * 0.42, y - s * 1.06); ctx.lineTo(x - s * 0.10, y - s * 0.88);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + s * 0.34, y - s * 0.78); ctx.lineTo(x + s * 0.42, y - s * 1.06); ctx.lineTo(x + s * 0.10, y - s * 0.88);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    // 白肚
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.38, s * 0.25, s * 0.28, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fill();
    // 脸
    Art.circle(x - s * 0.14, y - s * 0.60, s * 0.045, PAL.ink);
    Art.circle(x + s * 0.14, y - s * 0.60, s * 0.045, PAL.ink);
    Art.circle(x, y - s * 0.50, s * 0.04, '#e8503a');
    ctx.restore();
  }

  return {
    id: 'rollmarch', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '滚滚行进', subtitle: ['每拍前跳前进', '头猫提前一拍举旗 → 那一拍改前滚翻'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.22,

    onStart(st) {
      // 头猫信号：凡是 tag 为 roll 的拍，都在其前一拍提前举旗（兼容 beatRange 片段与变奏）
      const rolls = st.cues.filter(c => c.tag === 'roll');
      st.runtime = {
        bossMarks: rolls.map(c => ({ t: st.playStart + (c.beat - 1) * st.beatSec, fired: false })),
        lastHopT: -9, lastRollT: -9, ouch: 0, signal: 0, bits: [],
      };
    },

    onCue(c, t, st) {
      const tag = c.tag;
      playSfx(tag === 'roll' ? 'whoosh' : 'stomp');
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      if (c.tag === 'roll') r.lastRollT = t; else r.lastHopT = t;
      playSfx('zip'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.42 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.5; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.signal > 0) r.signal -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.35);
      if (st.phase === 'playing') {
        for (const m of r.bossMarks) {
          if (!m.fired && t >= m.t) { m.fired = true; r.signal = st.beatSec * 1.1; playSfx('boss'); }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY(), s = H * 0.26;
      const r = st.runtime;
      Art.backdrop('#fff0d4', '#ffd0a0', gy, '#c98f5a');
      // 地面流线
      const bs = st.beatSec;
      const ph = st.phase === 'playing' ? ((t - st.playStart) / bs) % 1 : 0;
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      for (let i = 0; i < 8; i++) {
        const lx = ((i * W * 0.16 + ph * W * 0.08) % W);
        ctx.fillRect(lx, gy + H * (0.04 + (i % 2) * 0.05), W * 0.07, H * 0.012);
      }
      // 队伍（后方 NPC 2 个 + 玩家 + 前方头猫）
      const jp = (t - r.lastHopT) / 0.35;
      const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.07 : 0;
      const rp = (t - r.lastRollT) / 0.5;
      const roll = rp >= 0 && rp <= 1 ? rp * Math.PI * 2 : 0;
      const rolling = rp >= 0 && rp <= 1;
      const rowY = gy;
      // 后排
      doll(W * 0.74, rowY - jh, s * 0.85, '#f2a0c0', {});
      doll(W * 0.62, rowY - jh, s * 0.85, '#8fd18f', {});
      doll(W * 0.88, rowY - jh, s * 0.85, '#8fc8f2', {});
      // 玩家：跳跃或滚翻
      const px = W * 0.46;
      if (rolling) {
        doll(px, rowY - s * 0.28, s, PAL.red, { rot: roll });
      } else {
        doll(px, rowY - jh, s, PAL.red, {});
      }
      if (r.ouch > 0) {
        ctx.fillStyle = 'rgba(255,60,60,.25)';
        ctx.beginPath(); ctx.ellipse(px, rowY - s * 0.5, s * 0.7, s * 0.8, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = PAL.ink;
      ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('你', px, rowY - s * 1.22 - jh);
      // 头猫（最前）
      const hx = W * 0.18;
      doll(hx, rowY - (r.signal > 0 ? H * 0.02 : 0), s, '#ffcf3f', {});
      // 信号旗
      if (r.signal > 0) {
        Art.limb(hx + s * 0.45, rowY - s * 0.7, -1.1, s * 0.6, s * 0.07, '#8a5a2b');
        ctx.beginPath();
        ctx.moveTo(hx + s * 0.68, rowY - s * 1.36);
        ctx.lineTo(hx + s * 1.30, rowY - s * 1.22);
        ctx.lineTo(hx + s * 0.68, rowY - s * 0.98);
        ctx.closePath(); ctx.fillStyle = PAL.red; ctx.fill();
        ctx.fillStyle = PAL.red;
        ctx.font = `bold ${Math.round(H * 0.04)}px sans-serif`;
        ctx.fillText('滚！', hx + s * 0.7, rowY - s * 1.55);
      }
      // 滚动旋风
      if (rolling) {
        ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(px, rowY - s * 0.42, s * (0.6 + rp * 0.35), rp * 5, rp * 5 + Math.PI * 1.2); ctx.stroke();
      }
      for (const f of r.bits) {
        const p = (t - f.t) / 0.35;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, f.y, s * (0.2 + p * 0.4), '#ffe066', 3);
        ctx.globalAlpha = 1;
      }
    },
  };
})();

(function () {
  const lv = getLevel('rollmarch');
  if (lv) lv.impl = makeRH(KitRollmarch);
  globalThis.KitRollmarch = KitRollmarch;
})();
