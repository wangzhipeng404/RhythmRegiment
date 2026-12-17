//  4-2 对话 Alien Alphabet
//  夜空平台：向消失点收的透视地板 + 远处星球。绿色外星人和戴天线头盔的小宇航
//  面对面节奏对话：先听它呼叫 3 音节奏型（示范），隔两拍后在同样的拍位按拍复述。
const KitDialogue = (function () {
  const BPM = 100, BS = 60 / BPM;
  const PRE = 1 * BS;
  const MODES = {
    m0: [[0, 'tap'], [1, 'tap'], [2, 'tap']],
    m1: [[0, 'tap'], [0.5, 'tap'], [2, 'tap']],
    m2: [[0, 'tap'], [1, 'tap'], [2, 'hold']],
    m4: [[0, 'tap'], [0.5, 'tap'], [2, 'hold']],
  };
  const P = [], CALL = [];
  const PHRASES = [
    { b: 0, m: 'm0' }, { b: 8, m: 'm1' }, { b: 16, m: 'm2' },
    { b: 24, m: 'm0' }, { b: 32, m: 'm1' },
  ];
  PHRASES.forEach(({ b, m }) => {
    const mode = MODES[m];
    mode.forEach(([off], i) => CALL.push({ b: b + off, s: 'alien' + (i + 1) }));
    mode.forEach(([off, kind]) => {
      if (kind === 'hold') P.push({ beat: b + 4 + off, kind: 'hold', dur: 1, pre: PRE, tag: m });
      else P.push({ beat: b + 4 + off, kind: 'tap', pre: PRE, tag: m });
    });
  });

  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  // —— 外星人：大椭圆头 + 双触角 + 大眼睛 + 小身体 ——
  function alien(x, y, s, col, o) {
    o = o || {};
    const bob = o.bob || 0;
    const cy = y - s * 0.60 + bob;
    const ink = INK, lw = Math.max(2, s * 0.020);
    Art.shadow(x, y + s * 0.01, s * 0.34, 0.20);
    // 小脚
    for (const sd of [-1, 1]) {
      Art.circle(x + sd * s * 0.16, y - s * 0.03, s * 0.07, col);
    }
    // 身
    ctx.beginPath(); ctx.ellipse(x, cy + s * 0.28, s * 0.22, s * 0.30, 0, 0, _TAU);
    const bg = ctx.createRadialGradient(x - s * 0.08, cy + s * 0.2, s * 0.02, x, cy + s * 0.28, s * 0.34);
    bg.addColorStop(0, Art.shade(col, 0.14)); bg.addColorStop(1, Art.shade(col, -0.14));
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 小手
    for (const sd of [-1, 1]) {
      const sway = Math.sin(t0 * 3 + sd) * 0.08;
      Art.limb(x + sd * s * 0.20, cy + s * 0.24, sd > 0 ? 0.9 + sway : 2.2 + sway, s * 0.20, s * 0.05, col);
      Art.circle(x + sd * s * 0.20 + Math.cos(sd > 0 ? 0.9 : 2.2) * s * 0.20, cy + s * 0.24 + Math.sin(sd > 0 ? 0.9 : 2.2) * s * 0.20, s * 0.045, col);
    }
    // 触角
    const wob = Math.sin(t0 * 2) * 0.06;
    for (const [sd, tilt] of [[-1, -1.9 + wob], [1, -1.2 + wob]]) {
      const ax = x + sd * s * 0.22, ay = y - s * 0.90 + bob;
      const tx = ax + Math.cos(tilt) * s * 0.34, ty = ay + Math.sin(tilt) * s * 0.34;
      Art.limb(ax, ay, tilt, s * 0.34, s * 0.05, col);
      Art.circle(tx, ty, s * (0.075 + (o.blink ? 0.02 : 0)), o.blink ? '#fff2b0' : Art.shade(col, -0.1));
      if (o.blink) Art.circle(tx, ty, s * 0.16, 'rgba(255,240,150,.4)');
    }
    // 头
    const hy = y - s * 0.80 + bob;
    ctx.beginPath(); ctx.ellipse(x, hy, s * 0.36, s * 0.27, 0, 0, _TAU);
    const hg = ctx.createRadialGradient(x - s * 0.12, hy - s * 0.10, s * 0.03, x, hy, s * 0.42);
    hg.addColorStop(0, Art.shade(col, 0.16)); hg.addColorStop(1, Art.shade(col, -0.06));
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 大眼
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(x + sd * s * 0.14, hy - s * 0.02, s * 0.09, s * 0.13, sd * 0.18, 0, _TAU);
      ctx.fillStyle = '#1a1a24'; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.stroke();
      Art.circle(x + sd * s * 0.12, hy - s * 0.06, s * 0.03, '#fff');
    }
    // 嘴
    if (o.speak) {
      ctx.beginPath(); ctx.ellipse(x, hy + s * 0.12, s * 0.075, s * 0.06 + Math.abs(Math.sin(t0 * 18)) * s * 0.03, 0, 0, _TAU);
      ctx.fillStyle = '#2b2b33'; ctx.fill();
    } else {
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.6, s * 0.02);
      ctx.beginPath(); ctx.arc(x, hy + s * 0.10, s * 0.06, 0.2, Math.PI - 0.2); ctx.stroke();
    }
    // 脸颊
    ctx.fillStyle = 'rgba(255,140,180,.35)';
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(x + sd * s * 0.26, hy + s * 0.08, s * 0.04, s * 0.024, 0, 0, _TAU); ctx.fill();
    }
  }

  // —— 小宇航：白宇航服 + 天线头盔 ——
  function astro(x, y, s, o) {
    o = o || {};
    const bob = o.bob || 0;
    const ink = INK, lw = Math.max(2, s * 0.020);
    Art.shadow(x, y + s * 0.01, s * 0.30, 0.20);
    const hipY = y - s * 0.42 + bob, shY = y - s * 0.68 + bob;
    // 腿
    for (const sd of [-1, 1]) {
      Art.limb(x + sd * s * 0.12, hipY, sd > 0 ? 1.6 : 1.9, s * 0.42, s * 0.09, '#dfe6f0');
      Art.circle(x + sd * s * 0.12 + Math.cos(sd > 0 ? 1.6 : 1.9) * s * 0.42, hipY + Math.sin(sd > 0 ? 1.6 : 1.9) * s * 0.42, s * 0.05, '#aebccf');
    }
    // 身（宇航服）
    ctx.beginPath(); ctx.ellipse(x, hipY - s * 0.08, s * 0.24, s * 0.26, 0, 0, _TAU);
    const bg = ctx.createLinearGradient(x - s * 0.24, 0, x + s * 0.24, 0);
    bg.addColorStop(0, '#eef3fa'); bg.addColorStop(0.6, '#dfe6f0'); bg.addColorStop(1, '#b6c2d4');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 胸前控制面板
    ctx.fillStyle = '#5a6a80';
    ctx.fillRect(x - s * 0.14, shY + s * 0.02, s * 0.28, s * 0.14);
    ctx.fillStyle = Math.sin(t0 * 6) > 0 ? '#ffe066' : '#e8503a';
    ctx.fillRect(x - s * 0.10, shY + s * 0.05, s * 0.05, s * 0.05);
    ctx.fillStyle = '#8fd18f';
    ctx.fillRect(x + s * 0.04, shY + s * 0.05, s * 0.05, s * 0.05);
    // 手臂
    for (const [sd, a] of [[-1, 2.1], [1, o.sing ? -1.2 : 1.2]]) {
      const ax = x + sd * s * 0.20, ay = shY + s * 0.02;
      Art.limb(ax, ay, a, s * 0.24, s * 0.075, '#dfe6f0');
      Art.circle(ax + Math.cos(a) * s * 0.24, ay + Math.sin(a) * s * 0.24, s * 0.05, '#e8503a');
    }
    // 头（宇航头盔）
    const hy = y - s * 0.86 + bob;
    Art.circle(x, hy, s * 0.20, '#f6f8fc');
    ctx.strokeStyle = ink; ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(x, hy, s * 0.20, 0, _TAU); ctx.stroke();
    // 面罩（深蓝玻璃）
    ctx.beginPath(); ctx.ellipse(x + s * 0.02, hy, s * 0.15, s * 0.13, 0, -1.2, 1.2);
    ctx.fillStyle = 'rgba(40,80,140,.9)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(x - s * 0.02, hy - s * 0.04, s * 0.08, 0.5, 1.5); ctx.stroke();
    // 天线
    const tilt = -1.2 + Math.sin(t0 * 2.4) * 0.08;
    const atx = x + s * 0.02 + Math.cos(tilt) * s * 0.24, aty = hy - s * 0.20 + Math.sin(tilt) * s * 0.24;
    Art.limb(x + s * 0.02, hy - s * 0.20, tilt, s * 0.24, s * 0.03, '#aebccf');
    Art.circle(atx, aty, s * 0.05, o.sing ? '#ffe066' : '#e8503a');
    if (o.sing) Art.circle(atx, aty, s * 0.14, 'rgba(255,224,102,.5)');
  }

  let t0 = 0;
  return {
    id: 'dialogue', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '对话', subtitle: ['先听外星人的呼叫节奏型', '隔两拍后照同样的拍位点击复述'],
    perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const callDefs = (st.O && st.O.calls) || CALL;
      const calls = callDefs.filter(c => !rng || (c.b >= rng[0] - 1e-6 && c.b < rng[1] - 1e-6));
      st.runtime = {
        calls: calls.map((c, i) => ({ t: st.playStart + (c.b - shift) * st.beatSec, s: c.s, fired: false })),
        callFlash: 0, speakT: -9, ouch: 0, glow: 0,
      };
    },

    onCue(c, t, st) { st.runtime.speakT = t; },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.speakT = t; r.glow = 0.5;
      playSfx('alien' + (1 + (Math.floor(c.beat) % 3)));
      if (g === 'perfect') playSfx('ding');
    },
    onHoldEnd(c, g, t, st) {
      if (g === 'miss') { st.runtime.ouch = 0.6; playSfx('flag'); }
      else { playSfx('alien3'); if (g === 'perfect') playSfx('ding'); }
    },
    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.callFlash > 0) r.callFlash -= dt;
      if (r.glow > 0) r.glow -= dt;
      if (st.phase === 'playing') {
        for (const ev of r.calls) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); r.callFlash = 0.16; }
        }
      }
    },

    draw(ctx, st, t) {
      t0 = t;
      const gy = GY(), s = H * 0.28;
      const r = st.runtime;
      Art.backdrop('#1f2a55', '#4a4f8a', gy, '#2c3352');
      const speaking = r.callFlash > 0;
      const reply = (t - r.speakT) >= 0 && (t - r.speakT) < 0.25;
      const bp = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : 0;
      const zoom = 1 + (speaking || reply ? 0.03 : 0);

      Art.camera(zoom, W * 0.5, H * 0.55, () => {
        // —— 星空 ——
        for (let i = 0; i < 22; i++) {
          const x = (i * 173 + 40) % W, y = (i * 53) % (H * 0.55);
          const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
          Art.circle(x, y, Math.max(1.2, H * 0.0045 * (0.6 + tw)), `rgba(255,255,255,${0.28 + tw * 0.5})`);
        }
        // 银河
        ctx.save(); ctx.globalAlpha = 0.08;
        ctx.fillStyle = '#cfe0ff';
        ctx.beginPath();
        ctx.moveTo(0, H * 0.20); ctx.quadraticCurveTo(W * 0.5, -H * 0.05, W, H * 0.15);
        ctx.lineTo(W, H * 0.26); ctx.quadraticCurveTo(W * 0.5, 0, 0, H * 0.32);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        // 远处星球（带环）
        const plx = W * 0.5, ply = H * 0.28, plr = H * 0.09;
        const plg = ctx.createRadialGradient(plx - plr * 0.4, ply - plr * 0.4, plr * 0.1, plx, ply, plr);
        plg.addColorStop(0, '#ffcf8a'); plg.addColorStop(0.6, '#e88a4a'); plg.addColorStop(1, '#a8542a');
        ctx.beginPath(); ctx.arc(plx, ply, plr, 0, _TAU); ctx.fillStyle = plg; ctx.fill();
        ctx.save();
        ctx.beginPath(); ctx.arc(plx, ply, plr, 0, _TAU); ctx.clip();
        ctx.fillStyle = 'rgba(180,90,40,.4)';
        for (let i = 0; i < 3; i++) ctx.fillRect(plx - plr, ply - plr * 0.4 + i * plr * 0.45, plr * 2, plr * 0.16);
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,220,150,.6)'; ctx.lineWidth = Math.max(2, H * 0.008);
        ctx.beginPath(); ctx.ellipse(plx, ply, plr * 1.7, plr * 0.35, -0.2, 0, _TAU); ctx.stroke();
        // 小月亮
        Art.circle(W * 0.82, H * 0.14, H * 0.045, '#e8e8f0');
        ctx.fillStyle = 'rgba(150,150,180,.4)';
        ctx.beginPath(); ctx.arc(W * 0.80, H * 0.13, H * 0.014, 0, _TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(W * 0.84, H * 0.15, H * 0.010, 0, _TAU); ctx.fill();
        // 远山（外星地形）
        ctx.fillStyle = '#3a3f7a';
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.quadraticCurveTo(W * 0.2, gy - H * 0.10, W * 0.42, gy - H * 0.02);
        ctx.quadraticCurveTo(W * 0.60, gy - H * 0.12, W * 0.82, gy - H * 0.04);
        ctx.quadraticCurveTo(W * 0.94, gy - H * 0.08, W, gy - H * 0.02);
        ctx.lineTo(W, gy + 4); ctx.lineTo(0, gy + 4); ctx.closePath(); ctx.fill();
        // 小陨石
        for (const [mx, mr] of [[0.12, 0.018], [0.90, 0.012]]) {
          ctx.beginPath(); ctx.ellipse(W * mx, gy - H * 0.01, W * mr, W * mr * 0.6, 0, 0, _TAU);
          ctx.fillStyle = '#5a5a80'; ctx.fill(); ctx.strokeStyle = 'rgba(20,16,40,.5)'; ctx.lineWidth = 1.4; ctx.stroke();
        }

        // —— 平台（透视地板）——
        const py0 = gy + H * 0.01;
        const fg = ctx.createLinearGradient(0, py0, 0, H);
        fg.addColorStop(0, '#4a4f8a'); fg.addColorStop(1, '#2c3352');
        ctx.fillStyle = fg; ctx.fillRect(0, py0, W, H - py0);
        // 地板格纹
        ctx.save();
        ctx.beginPath(); ctx.rect(0, py0, W, H - py0); ctx.clip();
        ctx.strokeStyle = 'rgba(255,255,255,.10)'; ctx.lineWidth = 1.6;
        for (let i = 0; i < 6; i++) {
          const q = (i + 0.5) / 6;
          ctx.beginPath();
          ctx.moveTo(W * (0.5 + (q - 0.5) * 0.4), py0);
          ctx.lineTo(W * (0.5 + (q - 0.5) * 2.2), H);
          ctx.stroke();
        }
        for (let i = 1; i < 5; i++) {
          const q = i / 5;
          const yy = py0 + (H - py0) * q * q;
          ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
        }
        ctx.restore();
        // 平台前缘亮线
        ctx.fillStyle = 'rgba(255,255,255,.25)';
        ctx.fillRect(0, py0, W, 2.5);

        // 发光连线（复述时）
        const ax = W * 0.24, pxx = W * 0.76;
        if (r.glow > 0) {
          ctx.strokeStyle = `rgba(255,224,102,${Math.min(1, r.glow * 2)})`;
          ctx.lineWidth = 6; ctx.setLineDash([12, 10]);
          ctx.beginPath(); ctx.moveTo(ax + s * 0.4, gy - s * 0.9);
          ctx.quadraticCurveTo(W * 0.5, gy - s * 1.55, pxx - s * 0.4, gy - s * 0.9); ctx.stroke();
          ctx.setLineDash([]);
        }

        // 角色
        const ab = speaking ? -H * 0.012 : 0;
        alien(ax, gy + H * 0.005, s, '#7ccf8f', { speak: speaking, blink: speaking, bob: ab });
        astro(pxx, gy + H * 0.005, s * 1.02, { sing: reply });

        // 音符气泡
        const bubble = (x, y, txt, alpha) => {
          if (alpha <= 0) return;
          ctx.save(); ctx.globalAlpha = alpha;
          Art.rrect(x - H * 0.13, y - H * 0.07, H * 0.26, H * 0.11, H * 0.04, 'rgba(255,255,255,.92)');
          ctx.fillStyle = PAL.purple;
          ctx.font = `bold ${Math.round(H * 0.055)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(txt, x, y - H * 0.01);
          ctx.restore();
        };
        bubble(ax, gy - s * 1.42, '♪', speaking ? 1 : 0.12);
        bubble(pxx, gy - s * 1.42, '♫', reply ? 1 : 0.12);

        // 标签
        ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, H * 0.006); ctx.strokeStyle = 'rgba(15,12,30,.6)';
        ctx.strokeText('外星人', ax, gy + H * 0.05); ctx.fillStyle = '#d8ffd8';
        ctx.fillText('外星人', ax, gy + H * 0.05);
        ctx.strokeText('你', pxx, gy + H * 0.05); ctx.fillStyle = '#fff';
        ctx.fillText('你', pxx, gy + H * 0.05);
        if (r.ouch > 0) {
          ctx.font = `bold ${Math.round(H * 0.042)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(255,255,255,.85)';
          ctx.strokeText('错拍！', pxx, gy - s * 1.72);
          ctx.fillStyle = '#ff5555';
          ctx.fillText('错拍！', pxx, gy - s * 1.72);
        }
      });
    },
  };
})();

(function () {
  const lv = getLevel('dialogue');
  if (lv) lv.impl = makeRH(KitDialogue);
  globalThis.KitDialogue = KitDialogue;
})();
