//  5-4 雨刷 Wiper Boss
//  贴在挡风玻璃上跳雨刷：先听指示灯节奏（示范），
//  几拍后雨刷扫来时照同样的节奏跳过去。单键端一次点击代表左右两键同按。
const KitWiper = (function () {
  const BPM = 116, BS = 60 / BPM;
  const PRE = 0.4 * BS;
  const OFFS = [0, 1, 3];
  const P = [], DEMO = [];
  for (let g = 0; g < 5; g++) {
    const b = g * 8;
    OFFS.forEach(o => DEMO.push({ b: b + o }));
    OFFS.forEach((o, i) => P.push({ beat: b + 4 + o, kind: 'tap', pre: PRE, tag: g >= 2 && i % 2 === 1 ? 'L' : (g >= 2 && i % 2 === 0 ? 'R' : 'both') }));
  }

  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 7], [1, 5], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  return {
    id: 'wiper', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '雨刷', subtitle: ['先听指示灯闪的节奏', '几拍后照该节奏点击跳过扫来的雨刷'],
    perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const demoDefs = (st.O && st.O.demos) || DEMO;
      const demo = demoDefs.filter(d => !rng || (d.b >= rng[0] - 1e-6 && d.b < rng[1] - 1e-6));
      st.runtime = {
        demo: demo.map(d => ({ t: st.playStart + (d.b - shift) * st.beatSec, fired: false })),
        demoFlash: 0, jumpT: -9, jumpDir: 0, ouch: 0, sweepT: -9, bits: [],
      };
    },

    onCue(c, t, st) { st.runtime.sweepT = t; },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.jumpT = t;
      r.jumpDir = c.tag === 'L' ? -1 : (c.tag === 'R' ? 1 : (r.jumpDir === 0 ? -1 : -r.jumpDir));
      playSfx('zip'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.10 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.demoFlash > 0) r.demoFlash -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.35);
      if (st.phase === 'playing') {
        for (const ev of r.demo) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx('indicator'); r.demoFlash = 0.14; }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      // 车内视角：挡风玻璃外是雨天街景
      Art.backdrop('#6b7f96', '#3d4d63', gy, '#232b3a');
      // 雨线
      ctx.strokeStyle = 'rgba(200,225,245,.5)'; ctx.lineWidth = 2;
      for (let i = 0; i < 30; i++) {
        const x = (i * 89) % W;
        const y = ((t * H * 1.4 + i * 47) % (H * 0.9));
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + H * 0.04); ctx.stroke();
      }
      // 挡风玻璃框
      ctx.strokeStyle = '#1a1f2b'; ctx.lineWidth = Math.max(10, H * 0.035);
      roundRect(W * 0.03, H * 0.06, W * 0.94, H * 0.86, 30); ctx.stroke();
      // 左上指示灯
      const lx = W * 0.11, ly = H * 0.14;
      Art.rrect(lx - H * 0.05, ly - H * 0.035, H * 0.10, H * 0.07, 8, '#2a3140');
      Art.circle(lx, ly, H * 0.022, r.demoFlash > 0 ? '#ffe066' : '#6a7280');
      if (r.demoFlash > 0) {
        ctx.fillStyle = 'rgba(255,224,102,.25)';
        ctx.beginPath(); ctx.arc(lx, ly, H * 0.06, 0, Math.PI * 2); ctx.fill();
      }
      // 雨刷：两支摆动
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : t;
      const spread = Math.sin(beatPh * Math.PI * 0.5);
      const sp = (t - r.sweepT) / 0.3;
      const swish = (sp >= 0 && sp <= 1) ? Math.sin(sp * Math.PI) : 0;
      const pivotY = H * 0.90;
      for (const side of [-1, 1]) {
        const px = W * 0.5 + side * W * 0.16;
        const ang = -Math.PI / 2 + side * (0.35 + spread * 0.25) + side * swish * 0.5;
        Art.limb(px, pivotY, ang, H * 0.52, H * 0.024, '#1c222e');
        Art.limb(px, pivotY, ang, H * 0.24, H * 0.045, '#2a3242');
      }
      // 玩家小人在玻璃下沿左右跳
      const jp = (t - r.jumpT) / 0.42;
      const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.10 : 0;
      const baseX = W * 0.5;
      const hopX = baseX + r.jumpDir * W * 0.07 * ((jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) : 0);
      Art.person(hopX, gy - jh, H * 0.30, {
        body: PAL.red, mood: r.ouch > 0 ? 'ouch' : (jh > 0 ? 'happy' : 'flat'),
        armL: jh > 0 ? 2.7 : 1.9, armR: jh > 0 ? 0.5 : 1.2,
        legL: jh > 0 ? 1.0 : 1.75, legR: jh > 0 ? 2.1 : 1.35,
        outfit: 'coat', hat: 'rainhat', hatColor: '#e8503a', shoe: '#e8cf4a',
      });
      ctx.fillStyle = 'rgba(255,255,255,.9)';
      ctx.font = `bold ${Math.round(H * 0.028)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('你', hopX, gy - H * 0.36 - jh);
      // 提示
      if (st.phase === 'playing') {
        const inResp = st.cues.some(c => !c.judged && t >= c.t - c.pre - 0.1 && t <= c.t + 0.3);
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.font = `bold ${Math.round(H * 0.034)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(inResp ? '复述！' : '听指示灯…', W * 0.5, H * 0.11);
      }
      for (const f of r.bits) {
        const p = (t - f.t) / 0.35;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, f.y, H * 0.04 + p * H * 0.08, '#ffe066', 3);
        ctx.globalAlpha = 1;
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.05)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('被雨刷扫到了！', W * 0.5, H * 0.72);
      }
    },
  };
})();

(function () {
  const lv = getLevel('wiper');
  if (lv) lv.impl = makeRH(KitWiper);
  globalThis.KitWiper = KitWiper;
})();
