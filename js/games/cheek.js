//  4-1 苹果肌 Fruit Flex
//  举重者用二头肌弹走飞来的水果：苹果在拍点，柠檬提前半拍到，
//  别被带乱；海鸥和肩膀按拍起伏帮你找拍。
const KitCheek = (function () {
  const BPM = 116, BS = 60 / BPM;
  const PRE = 1 * BS;
  const P = [];
  for (let i = 0; i < 20; i++) {
    const b = 2 + i * 2;
    if (i % 4 === 3) P.push({ beat: b - 0.5, kind: 'tap', pre: PRE, tag: 'lemon' });
    else P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'apple' });
  }

  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;
  const PX = () => W * 0.50;

  function fruit(x, y, r, type) {
    if (type === 'lemon') {
      ctx.beginPath(); ctx.ellipse(x, y, r * 1.15, r * 0.78, 0.3, 0, Math.PI * 2);
      ctx.fillStyle = '#ffd93f'; ctx.fill();
      Art.circle(x - r * 0.3, y - r * 0.2, r * 0.16, 'rgba(255,255,255,.55)');
    } else {
      Art.circle(x, y, r, '#e8503a');
      Art.rrect(x - r * 0.1, y - r * 1.25, r * 0.16, r * 0.35, r * 0.06, '#6a4a2b');
      Art.circle(x - r * 0.3, y - r * 0.3, r * 0.18, 'rgba(255,255,255,.45)');
      Art.limb(x + r * 0.1, y - r * 1.05, -0.6, r * 0.4, r * 0.16, '#5cb85c');
    }
  }

  return {
    id: 'cheek', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '苹果肌', subtitle: ['水果飞到肩膀时点击绷肌弹走', '柠檬会提前半拍到，别被带乱'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) { st.runtime = { flexT: -9, ouch: 0, bits: [], fly: [] }; },

    onCue(c, t, st) { playSfx(c.tag === 'lemon' ? 'pop' : 'whoosh'); },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.flexT = t;
      playSfx('flex'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: PX(), y: GY() - H * 0.46, col: c.tag === 'lemon' ? '#ffd93f' : '#e8503a', type: c.tag });
      r.fly.push({ t, type: c.tag });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.5);
      r.fly = r.fly.filter(f => t - f.t < 0.55);
    },

    draw(ctx, st, t) {
      const gy = GY(), px = PX();
      const r = st.runtime;
      Art.backdrop('#c9ecff', '#7fc9ee', gy, '#f0d9a0');
      // 海
      ctx.fillStyle = 'rgba(50,130,200,.45)'; ctx.fillRect(0, gy - H * 0.10, W, H * 0.10);
      // 海鸥按拍起伏
      const bs = st.beatSec;
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / bs : t * 0.9;
      for (let i = 0; i < 3; i++) {
        const gx = W * (0.16 + i * 0.3), gy2 = H * (0.14 + (i % 2) * 0.06) + Math.sin(beatPh * Math.PI * 2 + i) * H * 0.012;
        const flap = Math.sin(beatPh * Math.PI * 2 + i) * 0.25;
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(3, H * 0.008); ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(gx - H * 0.05, gy2 - flap * H * 0.03);
        ctx.quadraticCurveTo(gx - H * 0.02, gy2 - H * 0.02, gx, gy2);
        ctx.quadraticCurveTo(gx + H * 0.02, gy2 - H * 0.02, gx + H * 0.05, gy2 - flap * H * 0.03);
        ctx.stroke(); ctx.lineCap = 'butt';
      }
      // 垫子
      Art.rrect(px - W * 0.16, gy - H * 0.04, W * 0.32, H * 0.06, 10, '#e8503a');
      Art.rrect(px - W * 0.14, gy - H * 0.05, W * 0.28, H * 0.02, 8, '#ff8f7a');
      // 举重者
      const ps = H * 0.42;
      const fp = (t - r.flexT) / 0.28;
      const flex = (fp >= 0 && fp <= 1) ? Math.sin(fp * Math.PI) : 0;
      const ouch = r.ouch > 0;
      const armR = -1.0 - flex * 0.9 - (ouch ? -0.5 : 0);
      Art.person(px, gy, ps, {
        body: PAL.skin, head: PAL.skin,
        mood: ouch ? 'ouch' : (flex > 0 ? 'happy' : 'flat'),
        armL: 2.1, armR,
        legL: 1.75, legR: 1.35,
        lean: ouch ? -0.12 : 0,
        outfit: 'tank', hat: 'headband', hatColor: PAL.red, pants: '#3d7bf7', shoe: '#ffffff',
      });
      // 二头肌 / 背心
      Art.rrect(px - ps * 0.13, gy - ps * 0.70, ps * 0.26, ps * 0.24, ps * 0.06, PAL.blue);
      const shX = px + ps * 0.10, shY = gy - ps * 0.68;
      const handX = shX + Math.cos(armR) * ps * 0.32, handY = shY + Math.sin(armR) * ps * 0.32;
      if (flex > 0) {
        Art.circle(px + ps * 0.17, gy - ps * 0.80, ps * (0.10 + flex * 0.05), PAL.skin);
        ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(px + ps * 0.17, gy - ps * 0.80, ps * 0.14, -1.2, -0.2); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('你', px, gy - ps * 1.16);
      // 落下的水果（目标：肩/臂位置 handX,handY）
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;
          if (k > 1 || k < 0) continue;
          const p = 1 - k;
          const tx = px + ps * 0.24, ty = gy - ps * 0.78;
          const x = tx + Math.sin(p * 3 + c.beat) * W * 0.01;
          const y = ty - (1 - p) * H * 0.38;
          fruit(x, y, H * 0.035, c.tag);
        }
      }
      // 被弹飞的水果
      for (const f of r.fly) {
        const p = (t - f.t) / 0.55;
        fruit(px + ps * 0.24 + p * W * 0.28, gy - ps * 0.78 - p * H * 0.30 + p * p * H * 0.30, H * 0.035 * (1 - p * 0.3), f.type);
      }
      for (const f of r.bits) {
        const p = (t - f.t) / 0.5;
        ctx.globalAlpha = 1 - p;
        for (let i = 0; i < 6; i++) {
          const a = i * 1.047;
          Art.circle(f.x + Math.cos(a) * p * H * 0.10, f.y + Math.sin(a) * p * H * 0.10, H * 0.012, i % 2 ? f.col : '#fff');
        }
        ctx.globalAlpha = 1;
      }
      if (ouch) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.fillText('哎呀！', px, gy - ps * 1.30);
      }
    },
  };
})();

(function () {
  const lv = getLevel('cheek');
  if (lv) lv.impl = makeRH(KitCheek);
  globalThis.KitCheek = KitCheek;
})();
