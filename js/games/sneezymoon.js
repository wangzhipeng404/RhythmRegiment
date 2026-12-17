//  3-2 哈湫月亮 Sneezy Moon
//  月亮过敏打喷嚏，趁喷嚏冲刺穿过。长「へーーっくしょん！」与
//  短「へっくしょん！」时机不同：长喷嚏在第 3 拍，短喷嚏在第 2 拍冲刺。
const KitSneezymoon = (function () {
  const BPM = 104, BS = 60 / BPM;
  const P = [];
  const STARTS = [0, 4, 8, 12, 16, 20, 24, 28];
  STARTS.forEach((b, i) => {
    if (i % 2 === 0) P.push({ beat: b + 2, kind: 'tap', pre: 2 * BS, tag: 'long' });
    else P.push({ beat: b + 1, kind: 'tap', pre: 1 * BS, tag: 'short' });
  });

  const SONG = [];
  for (let bar = 0; bar < 9; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.84;

  return {
    id: 'sneezymoon', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '哈湫月亮', subtitle: ['月亮打喷嚏时冲刺穿过', '长喷嚏在第 3 拍，短喷嚏在第 2 拍'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) { st.runtime = { sneezeT: -9, sneezeKind: null, dashT: -9, ouch: 0, stars: [] }; },

    onCue(c, t, st) {
      const r = st.runtime;
      r.sneezeT = t; r.sneezeKind = c.tag;
      playSfx(c.tag === 'long' ? 'sneezeL' : 'sneezeS');
      r.stars.push({ t });
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.dashT = t;
      playSfx('whoosh'); if (g === 'perfect') playSfx('ding');
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.65; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.stars = r.stars.filter(f => t - f.t < 0.7);
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      const bs = st.beatSec;
      Art.backdrop('#1c2450', '#3a3f7a', null);
      // 星星
      for (let i = 0; i < 18; i++) {
        const x = (i * 151 + 30) % W, y = (i * 67) % (H * 0.55);
        const tw = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7);
        Art.circle(x, y, Math.max(1.5, H * 0.005 * (0.6 + tw)), `rgba(255,240,190,${0.35 + tw * 0.55})`);
      }
      // 地面（云层）
      ctx.fillStyle = 'rgba(120,130,200,.45)';
      ctx.fillRect(0, gy, W, H - gy);
      // 月亮
      const mx = W * 0.74, my = H * 0.30, mr = H * 0.20;
      const sn = (t - r.sneezeT);
      const sneezing = sn >= 0 && sn < (r.sneezeKind === 'long' ? 0.9 : 0.5);
      const squash = sneezing ? Math.sin(Math.min(1, sn / (r.sneezeKind === 'long' ? 0.9 : 0.5)) * Math.PI) : 0;
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(1 - squash * 0.10, 1 - squash * 0.18);
      ctx.translate(-mx, -my + squash * H * 0.02);
      Art.circle(mx, my, mr, '#fff2b0');
      Art.circle(mx - mr * 0.36, my - mr * 0.24, mr * 0.16, 'rgba(230,200,120,.55)');
      Art.circle(mx + mr * 0.28, my + mr * 0.30, mr * 0.12, 'rgba(230,200,120,.5)');
      Art.circle(mx - mr * 0.10, my + mr * 0.42, mr * 0.09, 'rgba(230,200,120,.5)');
      // 月脸
      const mood = sneezing ? 'ouch' : (r.ouch > 0 ? 'ouch' : 'flat');
      // 眯眼 / 张嘴
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = mr * 0.06; ctx.lineCap = 'round';
      ctx.beginPath();
      if (sneezing) {
        ctx.moveTo(mx - mr * 0.34, my - mr * 0.10); ctx.lineTo(mx - mr * 0.18, my - mr * 0.02);
        ctx.moveTo(mx + mr * 0.14, my - mr * 0.02); ctx.lineTo(mx + mr * 0.30, my - mr * 0.10);
      } else {
        ctx.arc(mx - mr * 0.26, my - mr * 0.10, mr * 0.06, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.moveTo(mx + mr * 0.26 - mr * 0.06, my - mr * 0.08);
        ctx.arc(mx + mr * 0.26, my - mr * 0.10, mr * 0.06, 0.1 * Math.PI, 0.9 * Math.PI);
      }
      ctx.stroke();
      Art.circle(mx, my + mr * 0.20, mr * (sneezing ? 0.17 : 0.07), sneezing ? '#c04a5a' : PAL.ink);
      ctx.restore();
      // 喷嚏气流
      if (sneezing) {
        const k = Math.min(1, sn / (r.sneezeKind === 'long' ? 0.9 : 0.5));
        ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = Math.max(3, H * 0.01); ctx.lineCap = 'round';
        for (let i = 0; i < 4; i++) {
          const a = Math.PI * 0.85 + i * 0.13;
          const r0 = mr * 1.05 + k * H * 0.10;
          ctx.beginPath();
          ctx.moveTo(mx + Math.cos(a) * r0, my + Math.sin(a) * r0);
          ctx.lineTo(mx + Math.cos(a) * (r0 + H * 0.08), my + Math.sin(a) * (r0 + H * 0.08));
          ctx.stroke();
        }
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.font = `bold ${Math.round(H * 0.05)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(r.sneezeKind === 'long' ? 'へーーっくしょん！' : 'へっくしょん！', mx - mr * 1.35, my - mr * 0.85);
      }
      // 冲刺小人
      const dp = (t - r.dashT) / 0.5;
      let px = W * 0.20, py = gy;
      if (dp >= 0 && dp <= 1) {
        px = W * 0.20 + Math.sin(dp * Math.PI) * W * 0.34;
        py = gy - Math.abs(Math.sin(dp * Math.PI)) * H * 0.06;
      }
      if (r.ouch > 0) px = W * 0.20 - Math.sin(r.ouch * 8) * W * 0.03;
      Art.person(px, py, H * 0.34, {
        body: PAL.red, mood: r.ouch > 0 ? 'ouch' : (dp > 0 && dp < 1 ? 'happy' : 'flat'),
        armL: 1.9, armR: dp > 0 && dp < 1 ? 0.4 : 1.2,
        legL: dp > 0 && dp < 1 ? 0.9 : 1.75, legR: 1.35,
        lean: r.ouch > 0 ? -0.4 : 0,
        hat: 'nightcap', hatColor: '#e8503a', pants: '#5a6a9a', shoe: '#fff0c8',
        eyes: r.ouch > 0 ? 'x' : undefined,
      });
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.font = `bold ${Math.round(H * 0.032)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('你', px, gy - H * 0.44);
    },
  };
})();

(function () {
  const lv = getLevel('sneezymoon');
  if (lv) lv.impl = makeRH(KitSneezymoon);
  globalThis.KitSneezymoon = KitSneezymoon;
})();
