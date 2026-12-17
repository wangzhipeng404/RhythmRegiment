//  5-2 雷云 Lightning Bolting
//  夜色城景：向消失点收的街道 + 灯窗。蓄力雷云显示连劈次数，
//  示警结束后每拍瞬移一次躲开落雷（在左右两点间切）。
const KitThunder = (function () {
  const BPM = 126, BS = 60 / BPM;
  const PRE = 0.5 * BS;
  const NS = [3, 4, 3, 5, 3, 4, 5, 3];
  const GROUPS = [];
  let s = 0;
  NS.forEach(n => { GROUPS.push({ s, n }); s += n + 2; });
  const P = [];
  GROUPS.forEach(g => {
    for (let k = 0; k < g.n; k++) P.push({ beat: g.s + 1 + k, kind: 'tap', pre: PRE, tag: 'bolt' });
  });
  const SONG = [];
  for (let bar = 0; bar < 12; bar++) {
    [[0, 4], [1, 7], [2, 4], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];
  const GY = () => H * 0.82;
  // 小电工（戴安全帽 + 反光背心）
  function spark(x, gy, s, o) {
    o = o || {};
    const ink = INK, lw = Math.max(2, s * 0.02);
    Art.shadow(x, gy + s * 0.01, s * 0.24, 0.2);
    for (const sd of [-1, 1]) {
      Art.limb(x + sd * s * 0.1, gy - s * 0.38, sd > 0 ? 1.62 : 1.9, s * 0.38, s * 0.08, '#3a3a52');
      Art.circle(x + sd * s * 0.1 + Math.cos(sd > 0 ? 1.62 : 1.9) * s * 0.38, gy - s * 0.38 + Math.sin(sd > 0 ? 1.62 : 1.9) * s * 0.38, s * 0.045, '#e8cf4a');
    }
    ctx.beginPath(); ctx.ellipse(x, gy - s * 0.52, s * 0.18, s * 0.18, 0, 0, _TAU);
    ctx.fillStyle = '#f0a030'; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = s * 0.03;
    ctx.beginPath(); ctx.moveTo(x - s * 0.14, gy - s * 0.62); ctx.lineTo(x - s * 0.10, gy - s * 0.42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + s * 0.14, gy - s * 0.62); ctx.lineTo(x + s * 0.10, gy - s * 0.42); ctx.stroke();
    for (const [sd, a] of [[-1, 2.1], [1, 1.1]]) {
      Art.limb(x + sd * s * 0.16, gy - s * 0.60, a, s * 0.22, s * 0.06, '#f0a030');
      Art.circle(x + sd * s * 0.16 + Math.cos(a) * s * 0.22, gy - s * 0.60 + Math.sin(a) * s * 0.22, s * 0.04, '#ffd9b0');
    }
    const hy = gy - s * 0.76;
    Art.circle(x, hy, s * 0.13, '#ffd9b0');
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.arc(x, hy, s * 0.13, 0, _TAU); ctx.stroke();
    // 安全帽（带反光条）
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(x, hy - s * 0.02, s * 0.135, Math.PI, _TAU); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
    ctx.beginPath(); ctx.arc(x, hy - s * 0.02, s * 0.135, Math.PI, _TAU); ctx.stroke();
    ctx.fillStyle = '#e8503a'; ctx.fillRect(x - s * 0.135, hy - s * 0.045, s * 0.27, s * 0.028);
    // 脸
    if (o.ouch) {
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + sd * s * 0.05 - s * 0.03, hy + s * 0.0); ctx.lineTo(x + sd * s * 0.05 + s * 0.03, hy + s * 0.03); ctx.stroke(); }
    } else {
      for (const sd of [-1, 1]) { Art.circle(x + sd * s * 0.05, hy + s * 0.01, s * 0.018, ink); }
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7;
      ctx.beginPath(); ctx.arc(x, hy + s * 0.05, s * 0.03, 0.2, Math.PI - 0.2); ctx.stroke();
    }
  }
  // 蓄力雷云（尖角云 + 底部闪电弧光）
  function stormCloud(cx, y, w, charge, fast, t) {
    const col = fast ? '#5a3f9a' : (charge > 0 ? '#8a72c0' : '#5a6488');
    const glow = fast ? '#c99aff' : '#c9b8ff';
    ctx.save();
    ctx.shadowColor = glow; ctx.shadowBlur = charge > 0 ? 20 + charge * 20 : 8;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(cx - w, y + w * 0.15);
    ctx.lineTo(cx - w * 0.8, y - w * 0.25);
    ctx.lineTo(cx - w * 0.4, y - w * 0.1);
    ctx.lineTo(cx - w * 0.05, y - w * 0.38);
    ctx.lineTo(cx + w * 0.35, y - w * 0.1);
    ctx.lineTo(cx + w * 0.7, y - w * 0.28);
    ctx.lineTo(cx + w, y + w * 0.15);
    ctx.lineTo(cx + w * 0.6, y + w * 0.3);
    ctx.lineTo(cx - w * 0.6, y + w * 0.3);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // 云底亮边
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - w * 0.8, y + w * 0.18); ctx.lineTo(cx + w * 0.7, y + w * 0.18); ctx.stroke();
    // 底部蓄力火花
    if (charge > 0) {
      ctx.strokeStyle = `rgba(255,240,150,${0.5 + 0.5 * Math.sin(t * 30)})`;
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const fx = cx - w * 0.5 + i * w * 0.5;
        ctx.beginPath(); ctx.moveTo(fx, y + w * 0.3);
        ctx.lineTo(fx + (i % 2 ? 6 : -6), y + w * 0.42);
        ctx.lineTo(fx + (i % 2 ? -4 : 4), y + w * 0.55);
        ctx.stroke();
      }
    }
  }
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
      Art.backdrop('#0e1530', '#1e2854', gy, '#141a35');
      // 星星
      for (let i = 0; i < 14; i++) {
        const x = (i * 181 + 20) % W, y = H * (0.04 + (i % 4) * 0.06);
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i * 1.3));
        Art.circle(x, y, Math.max(1, H * 0.003 * tw), `rgba(255,255,255,${0.25 + tw * 0.5})`);
      }
      // 月
      const moon = { x: W * 0.86, y: H * 0.14, r: H * 0.05 };
      const mg = ctx.createRadialGradient(moon.x, moon.y, moon.r * 0.5, moon.x, moon.y, moon.r * 2.4);
      mg.addColorStop(0, 'rgba(220,230,255,.4)'); mg.addColorStop(1, 'rgba(220,230,255,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(moon.x, moon.y, moon.r * 2.4, 0, _TAU); ctx.fill();
      Art.circle(moon.x, moon.y, moon.r, '#e8ecff');
      ctx.fillStyle = 'rgba(180,190,220,.5)';
      ctx.beginPath(); ctx.arc(moon.x - moon.r * 0.25, moon.y - moon.r * 0.15, moon.r * 0.16, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(moon.x + moon.r * 0.3, moon.y + moon.r * 0.25, moon.r * 0.11, 0, _TAU); ctx.fill();
      // 城市剪影（近大远小）
      for (const [layer, baseY, bh, col] of [[0.0, gy, 0.20, '#101733'], [0.02, gy, 0.13, '#182045']]) {
        for (let i = 0; i < 7; i++) {
          const bx = W * (layer + i * 0.15 + ((i * 13) % 5) * 0.01);
          const bw = W * (0.10 + ((i * 7) % 3) * 0.02);
          ctx.fillStyle = col;
          ctx.fillRect(bx, baseY - bh * H, bw, bh * H);
          // 灯窗
          for (let wy2 = 0; wy2 < 4; wy2++) {
            for (let wx2 = 0; wx2 < 3; wx2++) {
              if ((i + wy2 + wx2) % 3 === 0) {
                ctx.fillStyle = `rgba(255,214,120,${0.4 + 0.4 * Math.sin(t * 1.5 + i + wy2 + wx2)})`;
                ctx.fillRect(bx + bw * 0.18 + wx2 * bw * 0.25, baseY - bh * H + H * 0.02 + wy2 * H * 0.03, bw * 0.12, H * 0.012);
              }
            }
          }
        }
      }
      // 街道（透视向消失点）
      const roadY = gy - H * 0.02;
      const rg = ctx.createLinearGradient(0, roadY, 0, H);
      rg.addColorStop(0, '#2a3358'); rg.addColorStop(1, '#0e1328');
      ctx.fillStyle = rg; ctx.fillRect(0, roadY, W, H - roadY);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, roadY, W, H - roadY); ctx.clip();
      ctx.strokeStyle = 'rgba(255,255,255,.14)'; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const q = (i + 0.5) / 5;
        ctx.beginPath(); ctx.moveTo(W * (0.5 + (q - 0.5) * 0.3), roadY); ctx.lineTo(W * (0.5 + (q - 0.5) * 2.4), H); ctx.stroke();
      }
      for (let i = 1; i < 4; i++) {
        const yy = roadY + (H - roadY) * (i / 4) * (i / 4);
        ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
      }
      ctx.restore();
      // 落点提示（下一次瞬移目标点地面闪光）
      const nx2 = st.cues.find(c => !c.judged && c.kind === 'tap');
      if (nx2) {
        const tx2 = r.side > 0 ? W * 0.30 : W * 0.70;
        ctx.fillStyle = 'rgba(255,240,150,.22)';
        ctx.beginPath(); ctx.ellipse(tx2, gy + H * 0.01, W * 0.06, H * 0.018, 0, 0, _TAU); ctx.fill();
      }
      // 当前雷云
      let active = null;
      if (st.phase === 'playing') active = r.groups.find(g => t >= g.chargeT - 0.05 && t <= g.endT + 0.35) || null;
      else active = r.groups[0] || null;
      const cx = W * 0.5, cy = H * 0.20;
      if (active) {
        const charging = t >= active.chargeT && t < active.endT;
        const charge = charging ? Math.min(1, (t - active.chargeT) / (0.4 * st.beatSec)) : 0;
        stormCloud(cx, cy, W * 0.14, charge, active.fast);
        if (charging) {
          ctx.fillStyle = '#ffe066';
          ctx.font = `bold ${Math.round(H * 0.09)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.strokeStyle = 'rgba(15,10,30,.7)'; ctx.lineWidth = 5;
          ctx.strokeText('×' + active.n, cx, H * 0.40);
          ctx.fillText('×' + active.n, cx, H * 0.40);
          const remaining = st.cues.filter(c => !c.judged && c.kind === 'tap' && c.t >= active.chargeT && c.t <= active.endT + 0.1).length;
          ctx.fillStyle = 'rgba(255,255,255,.85)';
          ctx.font = `bold ${Math.round(H * 0.04)}px sans-serif`;
          ctx.fillText('后 ' + remaining + ' 拍落雷', cx, H * 0.32);
        }
      }
      // 落雷瞬间（白闪 + 锯齿闪电）
      const dtc = t - r.hitT;
      if (dtc >= 0 && dtc < 0.25) {
        const k = dtc / 0.25;
        ctx.save();
        ctx.strokeStyle = '#fff7a0'; ctx.lineWidth = Math.max(5, H * 0.02);
        ctx.shadowColor = '#fff7a0'; ctx.shadowBlur = 20;
        ctx.beginPath();
        let lx = r.strikeX;
        ctx.moveTo(lx, cy + H * 0.06);
        for (let i = 1; i <= 5; i++) {
          lx = r.strikeX + (i % 2 ? 1 : -1) * H * 0.035;
          ctx.lineTo(lx, cy + H * 0.06 + i * H * 0.11);
        }
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = `rgba(255,255,180,${0.25 * (1 - k)})`;
        ctx.fillRect(0, 0, W, H);
      }
      // 瞬移残影
      for (const f of r.trail) {
        const p = (t - f.t) / 0.35;
        ctx.globalAlpha = (1 - p) * 0.4;
        spark(f.x, gy, H * 0.28, {});
        ctx.globalAlpha = 1;
      }
      // 玩家（在左右两点间瞬移）
      const px = r.side > 0 ? W * 0.30 : W * 0.70;
      const tp = (t - r.teleT) / 0.2;
      const jh = (tp >= 0 && tp <= 1) ? Math.sin(tp * Math.PI) * H * 0.05 : 0;
      spark(px, gy - jh, H * 0.28, { ouch: r.ouch > 0 });
      if (r.ouch > 0) {
        for (let i = 0; i < 3; i++) {
          Art.limb(px + (i - 1) * H * 0.03, gy - H * 0.24, -1.57 + (i - 1) * 0.5, H * 0.06, H * 0.02, '#ffe066');
        }
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.strokeText('被劈到了！', W * 0.5, H * 0.52);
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
