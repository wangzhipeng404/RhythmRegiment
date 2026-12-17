//  4-4 舞者 Backup Spotlight
//  偶像伴舞：每拍基础舞步；听到人声 cue（挂声）那一拍换方向 + 耸肩。
const KitDancer = (function () {
  const BPM = 122, BS = 60 / BPM;
  const PRE = 0.5 * BS;
  const P = [];
  for (let b = 0; b < 40; b++) {
    const turn = b % 8 === 4;
    P.push({ beat: b, kind: 'tap', pre: PRE, tag: turn ? 'turn' : 'step' });
  }

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 9], [2, 10], [3, 9], [4, 7], [5, 5], [6, 7], [7, 4]].forEach(([b, n]) => SONG.push({ b: bar * 8 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  return {
    id: 'dancer', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '舞者', subtitle: ['每拍跟着打基础舞步', '听到人声 cue 那一拍换方向并耸肩'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) { st.runtime = { dir: 1, turnT: -9, stepT: -9, poseHold: false, poseT: -9, ouch: 0, bits: [] }; },

    onCue(c, t, st) {
      if (c.tag === 'turn') playSfx('call');
      else if (c.tag === 'pose') playSfx('ding2');
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      if (c.tag === 'pose') { r.poseT = t; r.poseHold = false; if (g === 'perfect') playSfx('ding'); }
      else if (c.tag === 'turn') { r.dir *= -1; r.turnT = t; playSfx('zip'); if (g === 'perfect') playSfx('ding'); }
      else { r.stepT = t; playSfx('hat'); }
      r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.42 });
    },

    onHoldStart(c, g, t, st) { st.runtime.poseHold = true; },
    onHoldEnd(c, g, t, st) {
      st.runtime.poseHold = false;
      if (g === 'miss') { st.runtime.ouch = 0.6; playSfx('flag'); }
    },
    onMiss(c, t, st) { st.runtime.ouch = 0.55; st.runtime.poseHold = false; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.35);
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      Art.backdrop('#3a2455', '#7a3f8f', gy, '#4a2a55');
      // 灯光锥
      const cx = W * 0.5;
      for (let i = 0; i < 3; i++) {
        const grad = ctx.createLinearGradient(cx, 0, W * (0.2 + i * 0.3), gy);
        grad.addColorStop(0, i % 2 ? 'rgba(255,224,102,.35)' : 'rgba(255,143,177,.30)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.moveTo(cx + (i - 1) * W * 0.08, 0);
        ctx.lineTo(W * (0.12 + i * 0.38), gy); ctx.lineTo(W * (0.32 + i * 0.38), gy); ctx.closePath(); ctx.fill();
      }
      // 舞台地板
      Art.rrect(0, gy - H * 0.02, W, H * 0.05, 4, 'rgba(255,255,255,.14)');
      const s = H * 0.36;
      const bs = st.beatSec;
      const stepPh = st.phase === 'playing' ? ((t - st.playStart) / bs) % 1 : 0;
      const bob = r.poseHold ? 0 : Math.abs(Math.sin(stepPh * Math.PI)) * H * 0.025;
      const turnP = (t - r.turnT) / 0.35;
      const shrug = (turnP >= 0 && turnP <= 1) ? Math.sin(turnP * Math.PI) : 0;
      const dir = r.dir;
      const poseActive = r.poseHold || (t - r.poseT >= 0 && t - r.poseT < 0.45);
      const poseFlash = poseActive && Math.sin(t * 18) > 0;
      // 后排伴舞
      const dancers = [
        { x: W * 0.28, col: '#8fc8f2' }, { x: W * 0.50, col: PAL.red }, { x: W * 0.72, col: '#8fd18f' },
      ];
      dancers.forEach((d, i) => {
        const isPlayer = i === 1;
        const armR = shrug > 0 ? -0.4 : (dir > 0 ? 1.0 : 0.7);
        const armL = shrug > 0 ? 3.5 : 2.1;
        Art.person(d.x, gy - bob, s * (isPlayer ? 1 : 0.92), {
          body: d.col,
          mood: r.ouch > 0 && isPlayer ? 'ouch' : (poseFlash && isPlayer ? 'happy' : 'flat'),
          armL, armR,
          legL: dir > 0 ? 1.9 : 1.6, legR: dir > 0 ? 1.3 : 1.5,
          lean: shrug > 0 ? dir * 0.08 : 0,
          headR: isPlayer ? 0.16 : 0.15,
          outfit: 'tee', pants: '#3a3a52', shoe: '#ffffff',
          hat: 'headband', hatColor: isPlayer ? '#ff87b5' : d.col,
        });
        if (isPlayer) {
          ctx.fillStyle = 'rgba(255,255,255,.9)';
          ctx.font = `bold ${Math.round(H * 0.032)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('你', d.x, gy - s * 1.15 - bob);
        }
      });
      // 偶像（最前）
      const ix = W * 0.5;
      const idolBob = Math.abs(Math.sin(stepPh * Math.PI)) * H * 0.035;
      Art.person(ix, gy + H * 0.02 - idolBob, s * 1.12, {
        body: '#ffcf3f', mood: 'sing',
        armL: shrug > 0 ? 3.6 : 2.3, armR: shrug > 0 ? -0.5 : 0.9,
        legL: 1.85, legR: 1.25,
        headR: 0.17,
        outfit: 'dress', hat: 'headband', hatColor: '#ff87b5', shoe: '#ffffff',
      });
      // 偶像头顶星星
      Art.star(ix, gy - s * 1.38 - idolBob, H * 0.03, '#ffe066');
      // 换方向箭头提示
      if (r.turnT >= 0 && t - r.turnT < 0.5) {
        ctx.fillStyle = '#ffe066';
        ctx.font = `bold ${Math.round(H * 0.06)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(dir > 0 ? '→' : '←', cx, H * 0.16);
      }
      // pose 闪光
      if (poseActive) {
        ctx.strokeStyle = poseFlash ? '#fff' : '#ffe066'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(cx, gy - s * 0.55, s * 0.8, s * 1.1, 0, 0, Math.PI * 2); ctx.stroke();
      }
      for (const f of r.bits) {
        const p = (t - f.t) / 0.35;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, f.y, H * 0.05 + p * H * 0.08, '#ffe066', 3);
        ctx.globalAlpha = 1;
      }
    },
  };
})();

(function () {
  const lv = getLevel('dancer');
  if (lv) lv.impl = makeRH(KitDancer);
  globalThis.KitDancer = KitDancer;
})();
