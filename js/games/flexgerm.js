// 13-4 屈伸菌 Germ Aerobics
//  细菌屈伸体操：听人声判断快/慢模式。
//  快模式：每拍按住 0.5 拍再起身；慢模式：按住 1 拍，中间空一拍呼吸。
//  画面 flashy 全是干扰，只听音频。
const KitFlexgerm = (function () {
  const BPM = 112, BS = 60 / BPM;
  // 8 组快慢交替，每组 4 拍
  const DEFS = [];
  for (let i = 0; i < 8; i++) {
    DEFS.push({ b: i * 4, mode: i % 2 === 0 ? 'fast' : 'slow' });
  }
  const P = [];
  DEFS.forEach(g => {
    if (g.mode === 'fast') {
      for (let k = 0; k < 4; k++) {
        P.push({ beat: g.b + k, kind: 'hold', dur: 0.5, pre: 0.5 * BS, tag: 'fast' });
      }
    } else {
      P.push({ beat: g.b, kind: 'hold', dur: 1, pre: 0.5 * BS, tag: 'slow' });
      P.push({ beat: g.b + 1, kind: 'dont', pre: 0.5 * BS, tag: 'breath' });
      P.push({ beat: g.b + 2, kind: 'hold', dur: 1, pre: 0.5 * BS, tag: 'slow' });
      P.push({ beat: g.b + 3, kind: 'dont', pre: 0.5 * BS, tag: 'breath' });
    }
  });
  const SONG = [];
  for (let bar = 0; bar < 9; bar++) {
    [[0, 5], [1, 7], [2, 5], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  function germ(x, y, r, col, sq, mood, wob) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1 + sq * 0.25, 1 - sq * 0.3);
    // 鞭毛
    for (const a of [-0.6, 0, 0.6]) {
      Art.limb(r * 0.7, 0, a + wob, r * 0.55, r * 0.12, col);
    }
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.82, 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2; ctx.stroke();
    Art.circle(-r * 0.32, -r * 0.15, r * 0.14, '#fff');
    Art.circle(r * 0.32, -r * 0.15, r * 0.14, '#fff');
    if (mood === 'ouch') {
      Art.circle(-r * 0.32, -r * 0.15, r * 0.05, PAL.ink);
      Art.circle(r * 0.32, -r * 0.15, r * 0.05, PAL.ink);
    } else {
      Art.circle(-r * 0.28, -r * 0.15, r * 0.065, PAL.ink);
      Art.circle(r * 0.36, -r * 0.15, r * 0.065, PAL.ink);
    }
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = Math.max(2, r * 0.08);
    ctx.beginPath();
    if (mood === 'happy') ctx.arc(0, r * 0.15, r * 0.26, 0.1 * Math.PI, 0.9 * Math.PI);
    else { ctx.moveTo(-r * 0.18, r * 0.28); ctx.lineTo(r * 0.18, r * 0.28); }
    ctx.stroke();
    ctx.restore();
  }

  return {
    id: 'flexgerm', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '屈伸菌', subtitle: ['快模式：每拍按住 0.5 拍再起身', '慢模式：按住 1 拍，中间空一拍呼吸；只听音频'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const inRng = b => !rng || (b >= rng[0] - 1e-6 && b < rng[1] - 1e-6);
      const defs = (st.O && st.O.groupDefs) || DEFS;
      const groups = [], marks = [];
      defs.forEach(g => {
        if (!inRng(g.b)) return;
        groups.push({
          mode: g.mode,
          startT: st.playStart + (g.b - shift) * st.beatSec,
          endT: st.playStart + (g.b + 4 - shift) * st.beatSec,
        });
        if (g.mode === 'fast') {
          marks.push({ b: g.b, s: 'germFast' });
        } else {
          marks.push({ b: g.b, s: 'germSlow' });
          marks.push({ b: g.b + 1, s: 'breath' });
          marks.push({ b: g.b + 3, s: 'breath' });
        }
      });
      st.runtime = {
        groups,
        marks: marks.filter(m => inRng(m.b)).map(m => ({ t: st.playStart + (m.b - shift) * st.beatSec, s: m.s, fired: false })),
        down: false, popT: -9, ouch: 0, bits: [],
      };
    },

    onCue(c, t, st) {},

    onHoldStart(c, g, t, st) {
      st.runtime.down = true;
      if (g === 'miss') { st.runtime.ouch = 0.5; playSfx('flag'); }
    },

    onHoldEnd(c, g, t, st) {
      const r = st.runtime;
      r.down = false;
      if (g === 'miss') { r.ouch = 0.6; playSfx('flag'); }
      else {
        r.popT = t;
        playSfx('zip'); if (g === 'perfect') playSfx('ding');
        r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.22 });
      }
    },

    onMiss(c, t, st) { st.runtime.down = false; st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.4);
      if (st.phase === 'playing') {
        for (const m of r.marks) {
          if (!m.fired && t >= m.t) { m.fired = true; playSfx(m.s); }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : t;
      // 当前模式
      let curGroup = null;
      if (st.phase === 'playing') {
        curGroup = r.groups.find(g => t >= g.startT - 0.05 && t < g.endT - 0.02) || null;
      }
      const fastMode = !curGroup || curGroup.mode === 'fast';
      // 培养皿 / 显微背景
      Art.backdrop('#e8f7e4', '#bfe8c8', gy, '#7fbf8f');
      // 大的圆形培养皿轮廓
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.48, H * 0.40, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.48, H * 0.44, 0, Math.PI * 2); ctx.stroke();

      // 呼吸拍检测
      let breathActive = false;
      if (st.phase === 'playing') {
        breathActive = st.cues.some(c => c.kind === 'dont' && t >= c.t - c.pre && t <= c.t + 0.22);
      }
      const amp = breathActive ? 0.12 : 1;

      // flashy 干扰：旋转色块与闪光
      const cols = ['rgba(255,120,150,.22)', 'rgba(120,180,255,.22)', 'rgba(255,220,100,.22)', 'rgba(160,240,160,.22)'];
      for (let i = 0; i < 8; i++) {
        const a = t * (0.6 + (i % 3) * 0.25) + i * 0.9;
        const rx = W * 0.5 + Math.cos(a) * W * 0.36;
        const ry = H * 0.48 + Math.sin(a * 1.3) * H * 0.32;
        ctx.fillStyle = cols[i % 4];
        ctx.save(); ctx.translate(rx, ry); ctx.rotate(a);
        ctx.fillRect(-H * 0.07, -H * 0.025, H * 0.14, H * 0.05);
        ctx.restore();
      }
      for (let i = 0; i < 5; i++) {
        const fx = W * (0.12 + i * 0.19), fy = H * (0.14 + (i % 2) * 0.06);
        const fl = 0.4 + 0.4 * Math.sin(t * 6 + i * 1.4);
        ctx.fillStyle = `rgba(255,255,255,${fl * 0.35})`;
        Art.star(fx, fy, H * 0.035, `rgba(255,250,210,${fl})`);
      }

      // 群体细菌（屈伸按拍，呼吸拍几乎静止）
      const crowd = [
        [W * 0.20, gy - H * 0.10, '#7fd08a'], [W * 0.82, gy - H * 0.12, '#8fc8f0'],
        [W * 0.22, gy - H * 0.30, '#f0b8d0'], [W * 0.80, gy - H * 0.34, '#f0d080'],
      ];
      crowd.forEach(([cx, cy, col], i) => {
        const sq = Math.max(0, Math.sin((beatPh * 2 + i * 0.5) * Math.PI)) * 0.35 * amp;
        germ(cx, cy + Math.sin(beatPh * Math.PI + i) * H * 0.015 * amp, H * 0.065, col, sq, 'flat', Math.sin(t * 3 + i) * 0.4 * amp);
      });

      // 模式色调
      if (st.phase === 'playing') {
        ctx.fillStyle = fastMode ? 'rgba(255,150,80,.10)' : 'rgba(100,180,255,.13)';
        ctx.fillRect(0, 0, W, H);
      }

      // 玩家菌
      const px = W * 0.5, py = gy - H * 0.24, pr = H * 0.13;
      const sq = r.down ? 0.9 : Math.max(0, Math.sin((r.popT > 0 ? (t - r.popT) : 0) * 10)) * 0.15;
      germ(px, py + (r.down ? H * 0.03 : 0), pr, fastMode ? '#ffd24a' : '#7fe0c0', sq, r.ouch > 0 ? 'ouch' : (r.down ? 'flat' : 'happy'), Math.sin(t * 4) * 0.3);

      // 呼吸气泡
      if (breathActive) {
        for (let i = 0; i < 6; i++) {
          const ph = ((t * 0.7 + i * 0.17) % 1);
          const bx = px + Math.sin(i * 2.1) * pr * 1.2;
          const by = py - pr * 0.6 - ph * H * 0.18;
          ctx.globalAlpha = (1 - ph) * 0.8;
          Art.circle(bx, by, pr * (0.10 + (i % 3) * 0.03), 'rgba(255,255,255,.85)');
          Art.ring(bx, by, pr * (0.10 + (i % 3) * 0.03), 'rgba(140,200,255,.8)', 2);
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = 'rgba(90,150,200,.9)';
        ctx.font = `bold ${Math.round(H * 0.055)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('呼——', W * 0.5, H * 0.16);
      } else if (st.phase === 'playing') {
        ctx.fillStyle = fastMode ? '#e8702a' : '#2a7fc0';
        ctx.font = `bold ${Math.round(H * 0.065)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 6;
        const label = fastMode ? '快！' : '慢！';
        ctx.strokeText(label, W * 0.5, H * 0.11);
        ctx.fillText(label, W * 0.5, H * 0.11);
      }

      // 释放粒子
      for (const f of r.bits) {
        const p = (t - f.t) / 0.4;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, f.y, H * 0.03 + p * H * 0.08, '#7fe0c0', 3);
        ctx.globalAlpha = 1;
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('屈伸乱了！', W * 0.5, H * 0.30);
      }
    },
  };
})();

(function () {
  const lv = getLevel('flexgerm');
  if (lv) lv.impl = makeRH(KitFlexgerm);
  globalThis.KitFlexgerm = KitFlexgerm;
})();
