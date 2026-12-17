//  4-2 对话 Alien Alphabet
//  与外星人节奏对话：先听它呼叫 3 音节奏型（示范），
//  隔两拍后在同样的拍位按拍复述。三种模式：等间隔 / 前密后疏 / 末音长按。
const KitDialogue = (function () {
  const BPM = 100, BS = 60 / BPM;
  const PRE = 1 * BS;
  // 模式：each [offset, kind]（相对句首；呼叫在 0~2，复述在 4~6）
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

  function alien(x, y, s, col, o) {
    o = o || {};
    // 触角
    Art.limb(x - s * 0.25, y - s * 0.85, -1.9, s * 0.38, s * 0.06, col);
    Art.limb(x + s * 0.25, y - s * 0.85, -1.2, s * 0.38, s * 0.06, col);
    Art.circle(x - s * 0.45, y - s * 1.20, s * 0.09, o.blink ? '#ffe066' : col);
    Art.circle(x + s * 0.45, y - s * 1.20, s * 0.09, o.blink ? '#ffe066' : col);
    // 身
    Art.rrect(x - s * 0.20, y - s * 0.52, s * 0.40, s * 0.52, s * 0.14, col);
    // 头（大椭圆）
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.85, s * 0.42, s * 0.33, 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    // 大眼
    ctx.beginPath(); ctx.ellipse(x - s * 0.16, y - s * 0.86, s * 0.11, s * 0.15, 0.2, 0, Math.PI * 2);
    ctx.fillStyle = '#111'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + s * 0.16, y - s * 0.86, s * 0.11, s * 0.15, -0.2, 0, Math.PI * 2);
    ctx.fill();
    Art.circle(x - s * 0.14, y - s * 0.91, s * 0.035, '#fff');
    Art.circle(x + s * 0.18, y - s * 0.91, s * 0.035, '#fff');
    // 嘴
    Art.rrect(x - s * 0.10, y - s * 0.70, s * 0.20, o.speak ? s * 0.09 : s * 0.03, s * 0.03, '#2b2b33');
  }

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
      const gy = GY(), s = H * 0.28;
      const r = st.runtime;
      Art.backdrop('#1f2a55', '#4a4f8a', gy, '#2c3352');
      // 草地 / 星星
      for (let i = 0; i < 14; i++) {
        const x = (i * 173 + 40) % W, y = (i * 53) % (H * 0.45);
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + i);
        Art.circle(x, y, Math.max(1.5, H * 0.005), `rgba(255,255,255,${0.3 + tw * 0.5})`);
      }
      Art.circle(W * 0.82, H * 0.16, H * 0.07, '#fff2b0');
      // 两人
      const ax = W * 0.22, px = W * 0.78;
      const speaking = r.callFlash > 0;
      const reply = (t - r.speakT) >= 0 && (t - r.speakT) < 0.25;
      if (r.glow > 0) {
        ctx.strokeStyle = `rgba(255,224,102,${Math.min(1, r.glow * 2)})`;
        ctx.lineWidth = 6; ctx.setLineDash([10, 8]);
        ctx.beginPath(); ctx.moveTo(ax + s * 0.4, gy - s * 0.9);
        ctx.quadraticCurveTo(W * 0.5, gy - s * 1.5, px - s * 0.4, gy - s * 0.9); ctx.stroke();
        ctx.setLineDash([]);
      }
      alien(ax, gy, s, '#7ccf8f', { speak: speaking, blink: speaking });
      Art.person(px, gy, s * 1.05, {
        body: PAL.blue, mood: r.ouch > 0 ? 'ouch' : (reply ? 'sing' : 'happy'),
        armL: 1.9, armR: reply ? -1.2 : 1.2,
        outfit: 'coat', hat: 'antenna', shoe: '#cfd8e3',
      });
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
      bubble(ax, gy - s * 1.45, '♪', speaking ? 1 : 0.15);
      bubble(px, gy - s * 1.45, '♫', reply ? 1 : 0.15);
      ctx.fillStyle = 'rgba(255,255,255,.8)';
      ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('外星人', ax, gy + H * 0.045);
      ctx.fillText('你', px, gy + H * 0.045);
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.04)}px sans-serif`;
        ctx.fillText('错拍！', px, gy - s * 1.8);
      }
    },
  };
})();

(function () {
  const lv = getLevel('dialogue');
  if (lv) lv.impl = makeRH(KitDialogue);
  globalThis.KitDialogue = KitDialogue;
})();
