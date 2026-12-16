// 11-4 守护者 Space Sentry
//  太空里用回旋镖打陨石：听「オイ・オイ」或「オイ・オイ・エイ」呼叫，
//  在最后一声后的拍点掷出回旋镖；两种陨石造型对应两种呼叫。
const KitGuardian = (function () {
  const BPM = 116, BS = 60 / BPM;
  const LEN = { a: 2, b: 3, c: 4 };
  const CALLS = {
    a: ['oy', 'oy'],
    b: ['oy', 'oy', 'ay'],
    c: ['oy', 'ay', 'oy', 'ay'],
  };
  const GROUPS = [
    { b: 0, tag: 'a' }, { b: 6, tag: 'b' }, { b: 12, tag: 'a' },
    { b: 18, tag: 'b' }, { b: 24, tag: 'a' }, { b: 29, tag: 'a' },
    { b: 34, tag: 'b' }, { b: 39, tag: 'a' },
  ];
  const P = [];
  GROUPS.forEach(g => {
    const len = LEN[g.tag];
    P.push({ beat: g.b + len, kind: 'tap', pre: len * BS, tag: g.tag });
  });

  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 7], [1, 5], [2, 9], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;
  const PX = () => W * 0.32;
  const TX = () => W * 0.64, TY = () => H * 0.42;

  function meteor(x, y, r, tag, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    if (tag === 'b') {
      // 蓝紫冰晶陨石
      ctx.fillStyle = '#7b6ff0';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2;
        const rr = i % 2 ? r * 0.72 : r * 1.08;
        if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.5); ctx.lineTo(r * 0.35, -r * 0.25); ctx.lineTo(0, r * 0.1); ctx.closePath(); ctx.fill();
    } else if (tag === 'c') {
      // 金色三角陨石
      ctx.fillStyle = '#ffb93a';
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.05); ctx.lineTo(r * 0.95, r * 0.75); ctx.lineTo(-r * 0.95, r * 0.75);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe58a';
      ctx.beginPath(); ctx.moveTo(0, -r * 0.6); ctx.lineTo(r * 0.4, r * 0.35); ctx.lineTo(-r * 0.4, r * 0.35); ctx.closePath(); ctx.fill();
    } else {
      // 棕红圆岩陨石
      ctx.fillStyle = '#c96a4a';
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * Math.PI * 2;
        const rr = i % 2 ? r * 0.82 : r * 1.05;
        if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath(); ctx.fill();
      Art.circle(-r * 0.25, -r * 0.25, r * 0.22, '#8f4630');
      Art.circle(r * 0.3, r * 0.15, r * 0.16, '#8f4630');
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r * 1.05, 0, Math.PI * 2); ctx.stroke();
  }

  function boomerang(x, y, r, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    Art.limb(0, 0, -0.6, r, r * 0.28, '#ffe066');
    Art.limb(0, 0, 0.6, r, r * 0.28, '#ffe066');
    Art.circle(0, 0, r * 0.16, '#fff7b0');
    ctx.restore();
    ctx.strokeStyle = '#c9a227'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r * 0.62, rot, rot + Math.PI * 1.1); ctx.stroke();
  }

  return {
    id: 'guardian', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '守护者', subtitle: ['听呼叫：オイ・オイ → 第 2 拍掷回旋镖', 'オイ・オイ・エイ → 第 3 拍掷；看陨石造型分辨'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const defs = (st.O && st.O.groupDefs) || GROUPS;
      const active = defs.filter(g => {
        const cb = g.b + LEN[g.tag];
        return !rng || (g.b >= rng[0] - 1e-6 && cb < rng[1] - 1e-6);
      });
      const marks = [], calls = [];
      active.forEach(g => {
        const len = LEN[g.tag];
        CALLS[g.tag].forEach((s, i) => {
          marks.push({ t: st.playStart + (g.b + i - shift) * st.beatSec, s, fired: false });
        });
        calls.push({
          tag: g.tag,
          startT: st.playStart + (g.b - shift) * st.beatSec,
          endT: st.playStart + (g.b + len - shift) * st.beatSec,
        });
      });
      st.runtime = { marks, calls, booms: [], callText: '', callT: -9, throwT: -9, ouch: 0, targetTag: '' };
    },

    onCue(c, t, st) {
      const r = st.runtime;
      r.callT = t;
      r.callText = c.tag === 'a' ? 'オイ・オイ' : (c.tag === 'b' ? 'オイ・オイ・エイ' : 'オイ・エイ・オイ・エイ');
      r.targetTag = c.tag;
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.throwT = t;
      playSfx('boomerang');
      playSfx('boom');
      if (g === 'perfect') playSfx('ding');
      r.booms.push({ t, x: TX(), y: TY(), tag: c.tag });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.booms = r.booms.filter(f => t - f.t < 0.65);
      if (st.phase === 'playing') {
        for (const m of r.marks) {
          if (!m.fired && t >= m.t) { m.fired = true; playSfx(m.s); }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY(), px = PX(), tx = TX(), ty = TY();
      const r = st.runtime;
      // 太空背景
      Art.backdrop('#0d1230', '#1e2a5a', gy, '#3a3f6b');
      for (let i = 0; i < 26; i++) {
        const x = (i * 173 + 17) % W, y = H * (0.04 + ((i * 7) % 13) * 0.055);
        const tw = 0.35 + 0.35 * Math.sin(t * 2 + i);
        Art.circle(x, y, i % 5 === 0 ? 2.5 : 1.6, `rgba(255,255,255,${tw})`);
      }
      // 远处星球
      Art.circle(W * 0.86, H * 0.15, H * 0.09, '#5a6fd6');
      Art.circle(W * 0.83, H * 0.12, H * 0.025, 'rgba(255,255,255,.25)');
      ctx.strokeStyle = 'rgba(255,220,150,.55)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(W * 0.86, H * 0.15, H * 0.15, H * 0.045, -0.35, 0, Math.PI * 2); ctx.stroke();
      // 环形月面
      ctx.fillStyle = 'rgba(255,255,255,.06)';
      ctx.beginPath(); ctx.ellipse(W * 0.5, gy + H * 0.02, W * 0.6, H * 0.10, 0, Math.PI, 0); ctx.fill();

      // 呼叫气泡
      const curCall = r.calls.find(c => t >= c.startT - 0.05 && t <= c.endT + 0.25);
      if (curCall) {
        const col = curCall.tag === 'a' ? '#e8503a' : (curCall.tag === 'b' ? '#7b6ff0' : '#ffb93a');
        const label = curCall.tag === 'a' ? 'A: オイ・オイ' : (curCall.tag === 'b' ? 'B: オイ・オイ・エイ' : 'C: 4 音');
        ctx.font = `bold ${Math.round(H * 0.042)}px sans-serif`;
        const tw2 = ctx.measureText(label).width + H * 0.08;
        Art.rrect(W * 0.5 - tw2 / 2, H * 0.08, tw2, H * 0.085, H * 0.04, col);
        ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(label, W * 0.5, H * 0.125);
      }

      // 飞来的陨石（造型区分呼叫类型）
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;
          if (k > 1.05 || k < 0) continue;
          const p = Math.max(0, Math.min(1, 1 - k));
          const sx = W * 1.08, sy = H * 0.10;
          const x = sx + (tx - sx) * p;
          const y = sy + (ty - sy) * p - Math.sin(p * Math.PI) * H * 0.06;
          const rad = H * 0.075 * (0.65 + 0.35 * p);
          meteor(x, y, rad, c.tag, t * 1.2 + c.beat);
        }
      }

      // 玩家宇航员
      const ps = H * 0.36;
      const thp = (t - r.throwT) / 0.32;
      const throwAct = thp >= 0 && thp <= 1 ? Math.sin(thp * Math.PI) : 0;
      Art.person(px, gy, ps, {
        body: '#e8eef6', mood: r.ouch > 0 ? 'ouch' : 'happy',
        armL: 1.9, armR: 1.15 - throwAct * 1.1, legL: 1.8 - throwAct * 0.25, legR: 1.3 + throwAct * 0.2,
        lean: -throwAct * 0.12,
      });
      // 头盔面罩
      Art.circle(px, gy - ps * 0.86, ps * 0.20, 'rgba(120,200,255,.45)');
      Art.ring(px, gy - ps * 0.86, ps * 0.20, '#cfe3f5', 4);
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.round(H * 0.032)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('你', px, gy - ps * 1.28);

      // 回旋镖飞行：掷出 → 旋转 → 返回
      if (r.throwT > 0) {
        const p = (t - r.throwT) / 0.48;
        if (p >= 0 && p <= 1) {
          const out = p < 0.5 ? p / 0.5 : (1 - p) / 0.5;
          const hx = px + ps * 0.30, hy = gy - ps * 0.74;
          const bx = hx + (tx - hx) * out;
          const by = hy + (ty - hy) * out - Math.sin(out * Math.PI) * H * 0.03;
          boomerang(bx, by, H * 0.055, t * 18);
        }
      }

      // 爆炸与碎片
      for (const f of r.booms) {
        const p = (t - f.t) / 0.65;
        if (p < 0) continue;
        const col = f.tag === 'b' ? '#9fd0ff' : (f.tag === 'c' ? '#ffe066' : '#ffb37a');
        if (p < 0.5) {
          ctx.globalAlpha = 1 - p * 2;
          Art.circle(f.x, f.y, H * 0.08 + p * H * 0.3, '#fff2b0');
          Art.ring(f.x, f.y, H * 0.10 + p * H * 0.42, col, 5);
          ctx.globalAlpha = 1;
        }
        for (let i = 0; i < 7; i++) {
          const a = i / 7 * Math.PI * 2 + 0.4;
          const d = p * H * 0.26;
          ctx.globalAlpha = Math.max(0, 1 - p);
          Art.circle(f.x + Math.cos(a) * d, f.y + Math.sin(a) * d + p * p * H * 0.08, H * 0.018 * (1 - p * 0.4), col);
          ctx.globalAlpha = 1;
        }
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('没打中！', W * 0.5, H * 0.24);
      }
    },
  };
})();

(function () {
  const lv = getLevel('guardian');
  if (lv) lv.impl = makeRH(KitGuardian);
  globalThis.KitGuardian = KitGuardian;
})();
