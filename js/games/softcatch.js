//  5-3 轻轻接住 Yum-Bot Simulator
//  立体工厂：向消失点收的传送带。好布丁 yum 后两声 beep 数两拍轻放；
//  坏家伙 nasty 后一声 beep 一拍后用激光眼击落。靠耳朵分辨好坏。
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
    const ink = INK;
    if (good) {
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.2, r * 0.8, r * 0.7, 0, 0, _TAU);
      const g = ctx.createLinearGradient(x, y - r, x, y + r);
      g.addColorStop(0, '#ffb8d0'); g.addColorStop(1, '#f07ba8');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.6, r * 0.06); ctx.stroke();
      // 奶盖
      ctx.beginPath(); ctx.ellipse(x, y - r * 0.5, r * 0.72, r * 0.32, 0, 0, _TAU);
      ctx.fillStyle = '#fff3c4'; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.2, r * 0.04); ctx.stroke();
      // 樱桃
      Art.circle(x + r * 0.3, y - r * 0.72, r * 0.16, '#e8503a');
      // 脸
      Art.circle(x - r * 0.22, y + r * 0.05, r * 0.08, ink);
      Art.circle(x + r * 0.22, y + r * 0.05, r * 0.08, ink);
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.2, r * 0.06);
      ctx.beginPath(); ctx.arc(x, y + r * 0.22, r * 0.18, 0.15, Math.PI - 0.15); ctx.stroke();
      ctx.fillStyle = 'rgba(255,140,160,.4)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.4, y + r * 0.15, r * 0.1, r * 0.06, 0, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + r * 0.4, y + r * 0.15, r * 0.1, r * 0.06, 0, 0, _TAU); ctx.fill();
    } else {
      // 刺球坏家伙
      for (let i = 0; i < 10; i++) {
        const a = i * Math.PI / 5;
        Art.limb(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, a, r * 0.45, r * 0.14, '#5a3290');
      }
      ctx.beginPath(); ctx.ellipse(x, y, r * 0.8, r * 0.8, 0, 0, _TAU);
      const g = ctx.createRadialGradient(x - r * 0.2, y - r * 0.2, r * 0.1, x, y, r * 0.85);
      g.addColorStop(0, '#c49af0'); g.addColorStop(1, '#7a48c8');
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.6, r * 0.06); ctx.stroke();
      // 凶眼
      for (const sd of [-1, 1]) {
        ctx.fillStyle = '#ffe066';
        ctx.beginPath(); ctx.arc(x + sd * r * 0.3, y - r * 0.1, r * 0.14, 0, _TAU); ctx.fill();
        Art.circle(x + sd * r * 0.3, y - r * 0.08, r * 0.06, ink);
      }
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.4, r * 0.06);
      ctx.beginPath(); ctx.moveTo(x - r * 0.45, y - r * 0.32); ctx.lineTo(x - r * 0.12, y - r * 0.18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + r * 0.45, y - r * 0.32); ctx.lineTo(x + r * 0.12, y - r * 0.18); ctx.stroke();
    }
  }
  function sorter(x, gy, s, t, firing, mood) {
    const ink = INK, lw = Math.max(2, s * 0.02);
    Art.shadow(x, gy + s * 0.01, s * 0.28, 0.2);
    // 底座轮
    for (const sd of [-1, 1]) {
      Art.circle(x + sd * s * 0.14, gy - s * 0.05, s * 0.07, '#5a6678');
      Art.circle(x + sd * s * 0.14, gy - s * 0.05, s * 0.025, '#2a3346');
    }
    // 身
    ctx.beginPath(); ctx.roundRect && ctx.roundRect(x - s * 0.26, gy - s * 0.58, s * 0.52, s * 0.5, s * 0.1);
    if (!ctx.roundRect) ctx.rect(x - s * 0.26, gy - s * 0.58, s * 0.52, s * 0.5);
    const bg = ctx.createLinearGradient(x - s * 0.26, 0, x + s * 0.26, 0);
    bg.addColorStop(0, '#e8edf5'); bg.addColorStop(0.5, '#c2ccd9'); bg.addColorStop(1, '#8593a8');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 胸口面板 + 心
    ctx.fillStyle = '#2a3346';
    ctx.fillRect(x - s * 0.16, gy - s * 0.44, s * 0.32, s * 0.2);
    ctx.fillStyle = firing ? '#ff4a3a' : '#8fd18f';
    ctx.beginPath();
    ctx.arc(x - s * 0.04, gy - s * 0.37, s * 0.05, 0, _TAU);
    ctx.arc(x + s * 0.04, gy - s * 0.37, s * 0.05, 0, _TAU);
    ctx.moveTo(x - s * 0.08, gy - s * 0.33); ctx.lineTo(x, gy - s * 0.26); ctx.lineTo(x + s * 0.08, gy - s * 0.33);
    ctx.closePath(); ctx.fill();
    // 机械臂（托着）
    for (const sd of [-1, 1]) {
      const a = sd > 0 ? -0.6 : 3.74;
      Art.limb(x + sd * s * 0.24, gy - s * 0.5, a, s * 0.2, s * 0.05, '#aebccf');
      Art.circle(x + sd * s * 0.24 + Math.cos(a) * s * 0.2, gy - s * 0.5 + Math.sin(a) * s * 0.2, s * 0.05, '#5a6678');
    }
    // 头
    const hy = gy - s * 0.78;
    ctx.beginPath(); ctx.roundRect && ctx.roundRect(x - s * 0.2, hy - s * 0.2, s * 0.4, s * 0.34, s * 0.08);
    if (!ctx.roundRect) ctx.rect(x - s * 0.2, hy - s * 0.2, s * 0.4, s * 0.34);
    ctx.fillStyle = '#d8e0ea'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 眼（激光时变红）
    for (const sd of [-1, 1]) {
      Art.circle(x + sd * s * 0.09, hy - s * 0.04, s * 0.06, firing ? '#ff4a3a' : '#4a90d9');
      if (firing) {
        ctx.strokeStyle = '#ff4a3a'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(x + sd * s * 0.09, hy - s * 0.04, s * 0.1, 0, _TAU); ctx.stroke();
      }
    }
    // 天线
    ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, hy - s * 0.2); ctx.lineTo(x, hy - s * 0.3); ctx.stroke();
    Art.circle(x, hy - s * 0.32, s * 0.035, Math.sin(t * 6) > 0 ? '#ffe066' : '#e8503a');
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
      Art.backdrop('#eef4fc', '#c2d2e6', gy, '#8c9bb0');
      const bp = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : 0;
      const zoom = bp >= 22 ? 1 + Math.min(0.06, (bp - 22) * 0.015) : 1;
      Art.camera(zoom, W * 0.5, gy - H * 0.2, () => {
        // 后墙
        const wallY = gy - H * 0.02;
        const wg = ctx.createLinearGradient(0, 0, 0, wallY);
        wg.addColorStop(0, '#dce9f7'); wg.addColorStop(1, '#b8cbdf');
        ctx.fillStyle = wg; ctx.fillRect(0, 0, W, wallY);
        for (let i = 0; i < 4; i++) {
          const wx = W * (0.08 + i * 0.24), wy = H * 0.08, ww = W * 0.16, wh = H * 0.16;
          ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(wx, wy, ww, wh);
          ctx.strokeStyle = 'rgba(80,90,110,.5)'; ctx.lineWidth = 2; ctx.strokeRect(wx, wy, ww, wh);
          ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
        }
        // 侧墙暗角
        let lg = ctx.createLinearGradient(0, 0, W * 0.14, 0);
        lg.addColorStop(0, 'rgba(60,70,90,.28)'); lg.addColorStop(1, 'rgba(60,70,90,0)');
        ctx.fillStyle = lg; ctx.fillRect(0, 0, W * 0.14, wallY);
        lg = ctx.createLinearGradient(W, 0, W * 0.86, 0);
        lg.addColorStop(0, 'rgba(60,70,90,.22)'); lg.addColorStop(1, 'rgba(60,70,90,0)');
        ctx.fillStyle = lg; ctx.fillRect(W * 0.86, 0, W * 0.14, wallY);
        // 管道
        ctx.strokeStyle = 'rgba(120,130,150,.6)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(0, H * 0.04); ctx.lineTo(W, H * 0.04); ctx.stroke();
        // 地面（透视）
        const fg = ctx.createLinearGradient(0, wallY, 0, H);
        fg.addColorStop(0, '#8a98ac'); fg.addColorStop(1, '#4a5568');
        ctx.fillStyle = fg; ctx.fillRect(0, wallY, W, H - wallY);
        ctx.save();
        ctx.beginPath(); ctx.rect(0, wallY, W, H - wallY); ctx.clip();
        ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1.6;
        for (let i = 0; i < 6; i++) {
          const q = (i + 0.5) / 6;
          ctx.beginPath(); ctx.moveTo(W * (0.5 + (q - 0.5) * 0.5), wallY); ctx.lineTo(W * (0.5 + (q - 0.5) * 2.4), H); ctx.stroke();
        }
        ctx.restore();
        // 传送带
        const beltY = gy - H * 0.03;
        ctx.beginPath();
        ctx.moveTo(W * 0.04, beltY); ctx.lineTo(W * 0.96, beltY);
        ctx.lineTo(W * 0.92, H * 0.95); ctx.lineTo(W * 0.08, H * 0.95);
        ctx.closePath();
        const bgrad = ctx.createLinearGradient(0, beltY, 0, H * 0.95);
        bgrad.addColorStop(0, '#5a6678'); bgrad.addColorStop(1, '#2a3140');
        ctx.fillStyle = bgrad; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
        const scroll = (t * 0.35) % 1;
        for (let i = 0; i < 6; i++) {
          const q = ((i + scroll) % 6) / 6;
          const yy = beltY + (H * 0.95 - beltY) * q * q;
          ctx.fillStyle = '#8593a8';
          ctx.beginPath(); ctx.ellipse(W * 0.5, yy, W * (0.08 + q * 0.42), H * (0.008 + q * 0.014), 0, 0, _TAU); ctx.fill();
        }
        // 激光束
        const lp = t - r.laserT;
        const firing = lp >= 0 && lp < 0.25;
        const rx = W * 0.42, rs = H * 0.34;
        if (firing) {
          const k = Math.min(1, lp / 0.2);
          ctx.save();
          ctx.strokeStyle = '#ff4a3a'; ctx.lineWidth = Math.max(5, rs * 0.07); ctx.lineCap = 'round';
          ctx.shadowColor = '#ff4a3a'; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.moveTo(rx + rs * 0.15, gy - rs * 0.82); ctx.lineTo(W * 0.72, H * 0.46); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(rx + rs * 0.15, gy - rs * 0.82); ctx.lineTo(W * 0.72, H * 0.46); ctx.stroke();
          ctx.restore();
        }
        // 机器人
        sorter(W * 0.42, gy + H * 0.01, H * 0.36, t, firing, r.ouch > 0);
        // 托盘（轻放动画）
        const dp = t - r.dropT;
        const trayY = (dp >= 0 && dp < 0.8) ? (H * 0.34 + (gy - H * 0.10 - H * 0.34) * Math.min(1, dp / 0.6)) : H * 0.34;
        ctx.fillStyle = '#d8dde6';
        ctx.fillRect(rx + rs * 0.34, trayY, rs * 0.78, rs * 0.09);
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
        ctx.strokeRect(rx + rs * 0.34, trayY, rs * 0.78, rs * 0.09);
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
            if (good) Art.circle(x, y, H * 0.085, 'rgba(255,159,194,.25)');
            pudding(x, y, H * 0.07, good);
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
          ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(255,255,255,.85)';
          ctx.strokeText('分错了！', W * 0.5, H * 0.10);
          ctx.fillStyle = '#ff5555';
          ctx.fillText('分错了！', W * 0.5, H * 0.10);
        }
      });
    },
  };
})();
(function () {
  const lv = getLevel('softcatch');
  if (lv) lv.impl = makeRH(KitSoftcatch);
  globalThis.KitSoftcatch = KitSoftcatch;
})();
