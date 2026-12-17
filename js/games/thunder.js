//  5-2 雷云 Lightning Bolting
//  按拍瞬移躲雷：云先蓄力示警并显示这次要连劈几下，
//  示警结束后每拍按一次瞬移躲开落雷。
const KitThunder = (function () {
  const BPM = 126, BS = 60 / BPM;
  const PRE = 0.5 * BS;
  const NS = [3, 4, 3, 5, 3, 4, 5, 3];
  const GROUPS = [];
  let s = 0;
  NS.forEach(n => { GROUPS.push({ s, n }); s += n + 2; });
  const P = [];
  GROUPS.forEach(g => {
    for (let k = 0; k < g.n; k++) P.push({ beat: g.s + 1 + k, kind: 'tap', pre: PRE, tag: 'bolt', _group: g });
  });

  const SONG = [];
  for (let bar = 0; bar < 12; bar++) {
    [[0, 4], [1, 7], [2, 4], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  return {
    id: 'thunder', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '雷云', subtitle: ['雷云蓄力示警并显示连劈次数', '示警结束后每拍按一次瞬移躲开落雷'],
    perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const defs = (st.O && st.O.groupDefs) || GROUPS;
      const groups = defs.filter(g => !rng || (g.s >= rng[0] - 1e-6 && g.s < rng[1] - 1e-6));
      st.runtime = {
        groups: groups.map(g => {
          const step = g.step || 1;
          return {
            chargeT: st.playStart + (g.s - shift) * st.beatSec,
            endT: st.playStart + (g.s + g.n * step - shift) * st.beatSec,
            n: g.n, step, fast: !!g.fast, charged: false,
          };
        }),
        side: -1, teleT: -9, hitT: -9, ouch: 0, trail: [], flash: 0, strikeX: W * 0.5,
      };
    },

    onCue(c, t, st) { st.runtime.flash = 0.12; },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.side *= -1;
      r.teleT = t;
      r.trail.push({ t, x: r.side > 0 ? W * 0.30 : W * 0.70, y: GY() - H * 0.12 });
      playSfx('zip'); if (g === 'perfect') playSfx('ding');
    },

    onMiss(c, t, st) {
      const r = st.runtime;
      r.ouch = 0.55; r.hitT = t; r.strikeX = r.side > 0 ? W * 0.30 : W * 0.70;
      playSfx('thunder'); playSfx('flag');
    },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.flash > 0) r.flash -= dt;
      r.trail = r.trail.filter(f => t - f.t < 0.35);
      if (st.phase === 'playing') {
        for (const gr of r.groups) {
          if (!gr.charged && t >= gr.chargeT) { gr.charged = true; playSfx('charge'); }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      Art.backdrop('#141c3a', '#2c3466', gy, '#1f2542');
      // 星星
      for (let i = 0; i < 12; i++) {
        const x = (i * 181 + 20) % W, y = H * (0.06 + (i % 3) * 0.07);
        Art.circle(x, y, 2, 'rgba(255,255,255,.5)');
      }
      // 当前雷云组
      let active = null;
      if (st.phase === 'playing') {
        active = r.groups.find(g => t >= g.chargeT - 0.05 && t <= g.endT + 0.35) || null;
      } else {
        active = r.groups[0] || null;
      }
      const cx = W * 0.5;
      const fastCloud = !!(active && active.fast);
      if (fastCloud) {
        // 快速雷云：尖角深色云 + 速度线（半拍节奏）
        const cc = t >= active.chargeT && t < active.endT ? '#5a3f9a' : '#43357a';
        ctx.fillStyle = cc;
        ctx.beginPath();
        ctx.moveTo(cx - W * 0.14, H * 0.20);
        ctx.lineTo(cx - W * 0.11, H * 0.125);
        ctx.lineTo(cx - W * 0.05, H * 0.155);
        ctx.lineTo(cx - W * 0.01, H * 0.09);
        ctx.lineTo(cx + W * 0.035, H * 0.15);
        ctx.lineTo(cx + W * 0.09, H * 0.115);
        ctx.lineTo(cx + W * 0.14, H * 0.16);
        ctx.lineTo(cx + W * 0.13, H * 0.215);
        ctx.lineTo(cx + W * 0.05, H * 0.235);
        ctx.lineTo(cx - W * 0.06, H * 0.235);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = Math.max(2, H * 0.006);
        for (let i = 0; i < 3; i++) {
          const ly = H * (0.10 + i * 0.035);
          const off = ((t * 2 + i * 0.3) % 1) * W * 0.05;
          ctx.beginPath(); ctx.moveTo(cx - W * 0.16 - off, ly); ctx.lineTo(cx - W * 0.20 - off, ly); ctx.stroke();
        }
      } else {
        const cloudCol = active ? '#6b76a8' : '#4a5680';
        // 雷云
        Art.circle(cx - W * 0.07, H * 0.17, H * 0.075, cloudCol);
        Art.circle(cx, H * 0.14, H * 0.095, cloudCol);
        Art.circle(cx + W * 0.075, H * 0.17, H * 0.08, cloudCol);
        Art.rrect(cx - W * 0.11, H * 0.16, W * 0.22, H * 0.075, H * 0.035, cloudCol);
      }
      if (active && t >= active.chargeT && t < active.endT) {
        // 蓄力闪电火花
        ctx.strokeStyle = `rgba(255,240,150,${0.5 + 0.5 * Math.sin(t * 30)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(cx, H * 0.23);
        for (let i = 1; i <= 3; i++) ctx.lineTo(cx + (i % 2 ? 1 : -1) * H * 0.04, H * (0.23 + i * 0.045));
        ctx.stroke();
        // 次数提示（宽窗口教学关，弱化但可见）
        ctx.fillStyle = '#ffe066';
        ctx.font = `bold ${Math.round(H * 0.09)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('×' + active.n, cx, H * 0.39);
        const remaining = st.cues.filter(c => !c.judged && c.kind === 'tap' && c.t >= active.chargeT && c.t <= active.endT + 0.1).length;
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.font = `bold ${Math.round(H * 0.04)}px sans-serif`;
        ctx.fillText('后 ' + remaining + ' 拍落雷', cx, H * 0.31);
      }
      // 落雷瞬间
      const dtc = (t - r.hitT);
      if (dtc >= 0 && dtc < 0.25) {
        ctx.strokeStyle = '#fff7a0'; ctx.lineWidth = Math.max(6, H * 0.025);
        ctx.beginPath();
        let lx = r.strikeX;
        ctx.moveTo(lx, H * 0.25);
        for (let i = 1; i <= 5; i++) {
          lx = r.strikeX + (i % 2 ? 1 : -1) * H * 0.035;
          ctx.lineTo(lx, H * (0.25 + i * 0.11));
        }
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,180,.25)';
        ctx.fillRect(0, 0, W, H);
      }
      // 落点提示（下一次落雷的拍点地面闪光）
      if (active && t >= active.chargeT && t < active.endT) {
        const nx = st.cues.find(c => !c.judged && c.kind === 'tap');
        if (nx) {
          ctx.fillStyle = 'rgba(255,240,150,.25)';
          ctx.beginPath(); ctx.ellipse(r.side > 0 ? W * 0.30 : W * 0.70, gy, W * 0.06, H * 0.02, 0, 0, Math.PI * 2); ctx.fill();
        }
      }
      // 瞬移残影
      for (const f of r.trail) {
        const p = (t - f.t) / 0.35;
        ctx.globalAlpha = (1 - p) * 0.5;
        Art.person(f.x, gy, H * 0.28, { body: '#9fd0ff', mood: 'flat' });
        ctx.globalAlpha = 1;
      }
      // 玩家小人在左右两点瞬移
      const px = r.side > 0 ? W * 0.30 : W * 0.70;
      const tp = (t - r.teleT) / 0.2;
      const jh = (tp >= 0 && tp <= 1) ? Math.sin(tp * Math.PI) * H * 0.05 : 0;
      Art.person(px, gy - jh, H * 0.28, {
        body: r.ouch > 0 ? '#ffb0a0' : PAL.yellow,
        mood: r.ouch > 0 ? 'ouch' : 'happy',
        armL: r.ouch > 0 ? 2.9 : 1.9, armR: r.ouch > 0 ? -1.0 : 1.2,
        outfit: 'coat', hat: 'rainhat', hatColor: '#ffd23f', shoe: '#e8cf4a',
      });
      if (r.ouch > 0) {
        // 被劈：头发竖起
        Art.limb(px - H * 0.03, gy - H * 0.24, -2.0, H * 0.06, H * 0.02, '#ffe066');
        Art.limb(px, gy - H * 0.25, -1.57, H * 0.07, H * 0.02, '#ffe066');
        Art.limb(px + H * 0.03, gy - H * 0.24, -1.1, H * 0.06, H * 0.02, '#ffe066');
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('被劈到了！', W * 0.5, H * 0.52);
      }
    },
  };
})();

(function () {
  const lv = getLevel('thunder');
  if (lv) lv.impl = makeRH(KitThunder);
  globalThis.KitThunder = KitThunder;
})();
