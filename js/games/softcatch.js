//  5-3 轻轻接住 Yum-Bot Simulator
//  机器人分拣布丁：好布丁（yum）后两声 beep → 约 2 拍后轻放传送带；
//  坏家伙（nasty）后两声 beep → 1 拍后用激光眼击落。靠耳朵分辨好坏。
const KitSoftcatch = (function () {
  const BPM = 108, BS = 60 / BPM;
  const P = [], SOUNDS = [];
  const TYPES = ['good', 'bad', 'good', 'good', 'bad', 'good', 'bad', 'good'];
  TYPES.forEach((ty, i) => {
    const s = i * 5;
    if (ty === 'good') {
      SOUNDS.push({ b: s, s: 'yum' }, { b: s + 1, s: 'beep2' }, { b: s + 2, s: 'beep2' });
      P.push({ beat: s + 3, kind: 'tap', pre: 3 * BS, tag: 'good' });
    } else {
      SOUNDS.push({ b: s, s: 'nasty' }, { b: s + 1, s: 'beep2' });
      P.push({ beat: s + 2, kind: 'tap', pre: 2 * BS, tag: 'bad' });
    }
  });

  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 5], [1, 7], [2, 5], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  function pudding(x, y, r, good) {
    if (good) {
      Art.circle(x, y, r * 0.8, '#ff9fc2');
      Art.rrect(x - r * 0.55, y + r * 0.15, r * 1.1, r * 0.55, r * 0.2, '#e88ab0');
      Art.rrect(x - r * 0.3, y - r * 0.9, r * 0.6, r * 0.3, r * 0.12, '#fff3c4');
      Art.circle(x - r * 0.2, y - r * 0.15, r * 0.08, PAL.ink);
      Art.circle(x + r * 0.2, y - r * 0.15, r * 0.08, PAL.ink);
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = r * 0.1;
      ctx.beginPath(); ctx.arc(x, y + r * 0.05, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else {
      Art.circle(x, y, r * 0.85, '#9b6bd9');
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3;
        Art.limb(x + Math.cos(a) * r * 0.7, y + Math.sin(a) * r * 0.7, a, r * 0.35, r * 0.16, '#6b3fb0');
      }
      ctx.strokeStyle = '#ffe066'; ctx.lineWidth = r * 0.1;
      ctx.beginPath();
      ctx.moveTo(x - r * 0.35, y - r * 0.15); ctx.lineTo(x - r * 0.1, y - r * 0.02);
      ctx.moveTo(x + r * 0.35, y - r * 0.15); ctx.lineTo(x + r * 0.1, y - r * 0.02);
      ctx.stroke();
    }
  }

  return {
    id: 'softcatch', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '轻轻接住', subtitle: ['好布丁：yum 后两声 beep，数两拍轻放', '坏家伙：nasty 后一声 beep，一拍后激光击落'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const defs = (st.O && st.O.sounds) || SOUNDS;
      const sounds = defs.filter(s => !rng || (s.b >= rng[0] - 1e-6 && s.b < rng[1] - 1e-6));
      st.runtime = {
        sounds: sounds.map(ev => ({ t: st.playStart + (ev.b - shift) * st.beatSec, s: ev.s, fired: false })),
        laserT: -9, dropT: -9, ouch: 0, bits: [], lastSound: '',
      };
    },

    onCue(c, t, st) {},

    onHit(c, g, t, st) {
      const r = st.runtime;
      if (c.tag === 'good') {
        r.dropT = t;
        playSfx('zip'); if (g === 'perfect') playSfx('ding');
        r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.12, col: '#ff9fc2' });
      } else {
        r.laserT = t;
        playSfx('laser'); playSfx('boom'); if (g === 'perfect') playSfx('ding');
        r.bits.push({ t, x: W * 0.72, y: H * 0.46, col: '#ffe066' });
      }
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.55);
      if (st.phase === 'playing') {
        for (const ev of r.sounds) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); r.lastSound = ev.s; }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      Art.backdrop('#e6eef8', '#c2d2e6', gy, '#8c9bb0');
      // 工厂管道 / 窗
      for (let i = 0; i < 4; i++) Art.rrect(W * (0.08 + i * 0.23), H * 0.08, W * 0.16, H * 0.14, 8, 'rgba(255,255,255,.35)');
      // 传送带
      Art.rrect(W * 0.04, gy - H * 0.03, W * 0.92, H * 0.05, 10, '#5a6678');
      for (let i = 0; i < 11; i++) Art.circle(W * (0.09 + i * 0.08), gy, H * 0.022, '#8593a8');
      // 机器人（居中）
      const rx = W * 0.42, rs = H * 0.34;
      Art.rrect(rx - rs * 0.32, gy - rs * 0.72, rs * 0.64, rs * 0.62, rs * 0.12, '#b8c2d2');
      Art.rrect(rx - rs * 0.14, gy - rs * 0.16, rs * 0.28, rs * 0.14, 6, '#8593a8');
      Art.rrect(rx - rs * 0.30, gy - rs * 1.32, rs * 0.60, rs * 0.52, rs * 0.14, '#d8e0ea');
      // 眼
      const lp = (t - r.laserT);
      const firing = lp >= 0 && lp < 0.25;
      Art.circle(rx - rs * 0.14, gy - rs * 1.10, rs * 0.09, firing ? '#ff4a3a' : '#4a90d9');
      Art.circle(rx + rs * 0.14, gy - rs * 1.10, rs * 0.09, firing ? '#ff4a3a' : '#4a90d9');
      Art.limb(rx, gy - rs * 1.30, -1.57, rs * 0.25, rs * 0.05, '#8593a8');
      Art.circle(rx, gy - rs * 1.58, rs * 0.07, '#ffe066');
      // 激光束
      if (firing) {
        const k = Math.min(1, lp / 0.2);
        ctx.strokeStyle = '#ff4a3a'; ctx.lineWidth = Math.max(5, rs * 0.08);
        ctx.beginPath(); ctx.moveTo(rx + rs * 0.28, gy - rs * 1.10);
        ctx.lineTo(W * 0.72, H * 0.46); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(rx + rs * 0.28, gy - rs * 1.10);
        ctx.lineTo(W * 0.72, H * 0.46); ctx.stroke();
      }
      // 托盘 / 好布丁轻放
      const dp = (t - r.dropT);
      const trayY = (dp >= 0 && dp < 0.8) ? (H * 0.34 + (gy - H * 0.10 - H * 0.34) * Math.min(1, dp / 0.6)) : H * 0.34;
      Art.rrect(rx + rs * 0.35, trayY, rs * 0.75, rs * 0.10, 6, '#d8dde6');
      // 飞来的布丁
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;
          if (k > 1 || k < 0) continue;
          const p = 1 - k;
          const good = c.tag === 'good';
          const tx = good ? W * 0.56 : W * 0.72;
          const ty = good ? H * 0.30 : H * 0.46;
          const x = W * 1.04 + (tx - W * 1.04) * p;
          const y = H * 0.20 + (ty - H * 0.20) * p + Math.sin(p * Math.PI * 2) * H * 0.02;
          pudding(x, y, H * 0.07, good);
          const bob = good ? Math.sin(t * 30) * 2 : 0;
          if (good) Art.circle(x, y + bob, H * 0.08, 'rgba(255,159,194,.25)');
        }
      }
      // 粒子
      for (const f of r.bits) {
        const p = (t - f.t) / 0.55;
        ctx.globalAlpha = 1 - p;
        for (let i = 0; i < 6; i++) {
          const a = i * 1.047;
          Art.circle(f.x + Math.cos(a) * p * H * 0.12, f.y + Math.sin(a) * p * H * 0.09, H * 0.013, i % 2 ? f.col : '#fff');
        }
        ctx.globalAlpha = 1;
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('分错了！', W * 0.5, H * 0.10);
      }
    },
  };
})();

(function () {
  const lv = getLevel('softcatch');
  if (lv) lv.impl = makeRH(KitSoftcatch);
  globalThis.KitSoftcatch = KitSoftcatch;
})();
