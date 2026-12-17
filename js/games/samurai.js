//  6-4 武士 Spirit Slasher
//  夜庭院斩幽灵：粉鬼单斩一跳；粉鬼+蓝鬼双鬼另一种斩法（0.5 拍内两连斩）。
//  靠音频 cue 分辨单/双，不要用眼睛追。
const KitSamurai = (function () {
  const BPM = 128, BS = 60 / BPM;
  const TYPES = ['single', 'dual', 'single', 'single', 'dual', 'single', 'dual', 'single', 'single', 'dual'];
  const P = [];
  TYPES.forEach((ty, i) => {
    const s = i * 4;
    if (ty === 'single') {
      P.push({ beat: s, kind: 'tap', pre: 1.5 * BS, tag: 'single' });
    } else {
      P.push({ beat: s, kind: 'tap', pre: 1.5 * BS, tag: 'dual1' });
      P.push({ beat: s + 0.5, kind: 'tap', pre: 1.5 * BS, tag: 'dual2' });
    }
  });

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 2], [1, 4], [2, 2], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;

  function tagInfo(tag) {
    const tg = tag && tag[0] === 'm' ? tag.slice(1) : (tag || 'single');
    const m = tg.match(/\d+$/);
    const idx = m ? parseInt(m[0], 10) : 1;
    const type = m ? tg.slice(0, -m[0].length) : tg;
    return { tg, type, idx, mirror: !!(tag && tag[0] === 'm') };
  }

  function ghost(x, y, r, col, a, ph) {
    ctx.save();
    ctx.globalAlpha = a;
    const bob = Math.sin(ph * 4 + x * 0.01) * r * 0.12;
    Art.circle(x, y + bob, r, col);
    // 飘尾
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.85, y + bob + r * 0.2);
    ctx.quadraticCurveTo(x - r * 0.6, y + r * 1.5, x - r * 0.2, y + r * 1.1);
    ctx.quadraticCurveTo(x + r * 0.1, y + r * 1.7, x + r * 0.35, y + r * 1.05);
    ctx.quadraticCurveTo(x + r * 0.75, y + r * 1.4, x + r * 0.85, y + bob + r * 0.2);
    ctx.closePath(); ctx.fill();
    // 眼与嘴
    Art.circle(x - r * 0.32, y + bob - r * 0.12, r * 0.14, '#1a1a2e');
    Art.circle(x + r * 0.32, y + bob - r * 0.12, r * 0.14, '#1a1a2e');
    ctx.strokeStyle = '#1a1a2e'; ctx.lineWidth = Math.max(2, r * 0.12);
    ctx.beginPath(); ctx.arc(x, y + bob + r * 0.18, r * 0.26, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.restore();
  }

  return {
    id: 'samurai', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '武士', subtitle: ['粉鬼单斩：一拍挥刀', '粉+蓝双鬼：半拍内连斩两刀，听声音分辨'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) {
      st.runtime = { slashes: [], bits: [], ouch: 0, tilt: 0 };
    },

    onCue(c, t, st) {
      const ti = tagInfo(c.tag);
      if (ti.idx === 1) playSfx('ghost');
      else playSfx('alien3');
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      const ti = tagInfo(c.tag);
      const isBlue = ti.idx % 2 === 0;
      const dir = isBlue ? -1 : 1;
      r.slashes.push({ t, dir, big: ti.idx === 1 });
      playSfx('slash'); if (g === 'perfect') playSfx('ding');
      const gy = GY();
      const gx = isBlue ? W * 0.30 : W * 0.68, gy2 = gy - H * 0.30;
      for (let i = 0; i < 5; i++) {
        const a = i * 1.2566 + t;
        r.bits.push({ t, x: gx, y: gy2, vx: Math.cos(a) * W * 0.14, vy: Math.sin(a) * H * 0.12, col: isBlue ? '#8fd3ff' : '#ff9fc2' });
      }
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.slashes = r.slashes.filter(f => t - f.t < 0.28);
      r.bits = r.bits.filter(f => t - f.t < 0.45);
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      // 镜像段：整幅画面左右翻转（2 代用，tag 以 m 开头）
      let mirror = false;
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (c.fired && !c.judged && c.tag && c.tag[0] === 'm') { mirror = true; break; }
        }
      }
      if (mirror) { ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); }
      Art.backdrop('#101a33', '#24335c', gy, '#141b2e');
      // 月
      Art.circle(W * 0.80, H * 0.16, H * 0.09, 'rgba(255,245,210,.85)');
      // 庭院竹篱
      for (let i = 0; i < 12; i++) {
        Art.limb(W * (0.04 + i * 0.085), gy, -1.57, H * 0.16, 5, i % 2 ? '#2f4a5a' : '#24384a');
      }
      Art.limb(0, gy - H * 0.13, 0, W, 6, '#2f4a5a');
      // 地面
      ctx.fillStyle = 'rgba(255,255,255,.05)';
      ctx.beginPath(); ctx.ellipse(W * 0.5, gy + H * 0.01, W * 0.34, H * 0.02, 0, 0, Math.PI * 2); ctx.fill();

      // 幽灵（由未判定的 cue 驱动）
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;
          if (k > 1 || k < 0) continue;
          const p = 1 - k;
          const ti = tagInfo(c.tag);
          if (ti.idx % 2 === 1) {
            const sx = W * 1.06, sy = H * 0.24;
            const tx = W * 0.66, ty = gy - H * 0.30;
            const x = sx + (tx - sx) * p, y = sy + (ty - sy) * p;
            ghost(x, y, H * 0.075, '#ff8fb8', 0.82, t);
          } else {
            const sx = -W * 0.06, sy = H * 0.34;
            const tx = W * 0.34, ty = gy - H * 0.30;
            const x = sx + (tx - sx) * p, y = sy + (ty - sy) * p;
            ghost(x, y, H * 0.075, '#7ec8ff', 0.82, t);
          }
        }
      }

      // 武士（居中，持刀）
      const px = W * 0.5, ps = H * 0.40;
      let blade = -1.0;
      let active = 0, adir = 1;
      for (const s of r.slashes) {
        const p = (t - s.t) / 0.28;
        if (p >= 0 && p <= 1) { active = Math.sin(p * Math.PI); adir = s.dir; break; }
      }
      Art.person(px, gy, ps, {
        body: PAL.purple, mood: r.ouch > 0 ? 'ouch' : (active > 0 ? 'happy' : 'flat'),
        armL: 1.9, armR: active > 0 ? 0.4 - active * 0.5 : 1.1, legL: 1.75, legR: 1.35,
        lean: active > 0 ? -0.12 * active * adir : 0,
        outfit: 'gi', hairStyle: 'pony', shoe: '#2b2b33',
        hat: 'headband', hatColor: '#e8503a',
      });
      // 刀
      const hx = px + ps * 0.16, hy = gy - ps * 0.66;
      blade = active > 0 ? (-2.3 + active * 1.9 * adir) : -1.05;
      Art.limb(hx, hy, blade, ps * 0.72, ps * 0.035, '#dfe7f2');

      // 刀光弧
      for (const s of r.slashes) {
        const p = (t - s.t) / 0.28;
        if (p < 0 || p > 1) continue;
        ctx.save();
        ctx.globalAlpha = 1 - p;
        ctx.strokeStyle = s.dir > 0 ? '#ffffff' : '#bfe8ff';
        ctx.lineWidth = H * (s.big ? 0.022 : 0.016);
        const cx = px, cy = gy - ps * 0.5, rad = ps * (0.85 + p * 0.45);
        if (s.dir > 0) ctx.arc(cx, cy, rad, -2.3 + p * 0.8, 0.4 + p * 0.8);
        else ctx.arc(cx, cy, rad, Math.PI - 0.4 - p * 0.8, Math.PI + 2.3 - p * 0.8);
        ctx.stroke();
        ctx.restore();
      }
      // 幽灵碎片
      for (const f of r.bits) {
        const p = (t - f.t) / 0.45;
        ctx.globalAlpha = 1 - p;
        Art.circle(f.x + f.vx * p, f.y + f.vy * p, H * 0.016, f.col);
        ctx.globalAlpha = 1;
      }
      if (mirror) ctx.restore();
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('被幽灵碰到了！', W * 0.5, H * 0.12);
      }
    },
  };
})();

(function () {
  const lv = getLevel('samurai');
  if (lv) lv.impl = makeRH(KitSamurai);
  globalThis.KitSamurai = KitSamurai;
})();
