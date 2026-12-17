//  5-2 雷云 Lightning Bolting
//  原版《かみなり》构图：灰紫影棚背墙 + 地面暗角；右上角怒目黑雷云，
//  薄荷绿小闪电人在两个聚光点之间随拍瞬移躲雷。
//  蓄力雷云显示连劈次数，示警结束后每拍瞬移一次（在左右两点间切）。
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

  // —— 胶囊四肢（带墨线描边）——
  function bone(x1, y1, x2, y2, w, col, ink, lw) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = ink; ctx.lineWidth = w + lw * 2;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.lineCap = 'butt';
  }

  // —— 薄荷绿小闪电人（圆头 + 两根触角 + 梨形身子，正面站立）——
  function boltGuy(x, gy, s, o) {
    o = o || {};
    const ink = '#1d3d35', lw = Math.max(1.8, s * 0.022);
    const cHi = '#c8f8ea', cMid = '#9fe8d0', cLo = '#74d2b2';
    ctx.save();
    ctx.translate(x, gy - (o.bob || 0));
    if (o.alpha != null) ctx.globalAlpha = o.alpha;
    if (o.sq) ctx.scale(1 / o.sq, o.sq);
    if (o.rot) ctx.rotate(o.rot);
    if (o.ghost !== true) Art.shadow(0, s * 0.015, s * 0.26, 0.30);

    // 触角（先画，根部被头盖住）
    for (const sd of [-1, 1]) {
      bone(sd * s * 0.08, -s * 0.85, sd * s * 0.175, -s * 1.03, s * 0.032, cLo, ink, lw);
      ctx.beginPath(); ctx.arc(sd * s * 0.175, -s * 1.04, s * 0.046, 0, _TAU);
      ctx.fillStyle = cHi; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    }
    // 腿 + 外撇的小脚
    for (const sd of [-1, 1]) {
      bone(sd * s * 0.055, -s * 0.17, sd * s * 0.082, -s * 0.035, s * 0.068, cLo, ink, lw);
      ctx.save();
      ctx.translate(sd * s * 0.115, -s * 0.022); ctx.rotate(sd * 0.22);
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.068, s * 0.03, 0, 0, _TAU);
      ctx.fillStyle = cMid; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      ctx.restore();
    }
    // 手臂（斜向下张开，小手）
    for (const sd of [-1, 1]) {
      bone(sd * s * 0.115, -s * 0.47, sd * s * 0.255, -s * 0.35, s * 0.056, cMid, ink, lw);
      ctx.beginPath(); ctx.arc(sd * s * 0.262, -s * 0.345, s * 0.042, 0, _TAU);
      ctx.fillStyle = cHi; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    }
    // 梨形身子
    const bg = ctx.createLinearGradient(0, -s * 0.55, 0, -s * 0.12);
    bg.addColorStop(0, cMid); bg.addColorStop(1, cLo);
    ctx.beginPath();
    ctx.moveTo(-s * 0.115, -s * 0.535);
    ctx.bezierCurveTo(-s * 0.215, -s * 0.45, -s * 0.205, -s * 0.19, -s * 0.06, -s * 0.145);
    ctx.quadraticCurveTo(0, -s * 0.12, s * 0.06, -s * 0.145);
    ctx.bezierCurveTo(s * 0.205, -s * 0.19, s * 0.215, -s * 0.45, s * 0.115, -s * 0.535);
    ctx.closePath();
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 肚皮亮斑
    ctx.beginPath(); ctx.ellipse(-s * 0.035, -s * 0.34, s * 0.075, s * 0.11, -0.2, 0, _TAU);
    ctx.fillStyle = 'rgba(255,255,255,.24)'; ctx.fill();

    // 头（略宽圆）
    const hy = -s * 0.705, hx = s * 0.205, hyr = s * 0.192;
    const hg = ctx.createLinearGradient(0, hy - hyr, 0, hy + hyr);
    hg.addColorStop(0, cHi); hg.addColorStop(0.55, cMid); hg.addColorStop(1, cLo);
    ctx.beginPath(); ctx.ellipse(0, hy, hx, hyr, 0, 0, _TAU);
    ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 头顶高光
    ctx.beginPath(); ctx.ellipse(-s * 0.07, hy - hyr * 0.55, s * 0.075, s * 0.035, -0.35, 0, _TAU);
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fill();

    // 脸
    if (o.ouch) {
      ctx.strokeStyle = '#14251f'; ctx.lineWidth = lw * 1.25; ctx.lineCap = 'round';
      for (const sd of [-1, 1]) {
        const ex = sd * s * 0.075, ey = hy - s * 0.01, er = s * 0.034;
        ctx.beginPath();
        ctx.moveTo(ex - er, ey - er); ctx.lineTo(ex + er, ey + er);
        ctx.moveTo(ex + er, ey - er); ctx.lineTo(ex - er, ey + er);
        ctx.stroke();
      }
      ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.ellipse(0, hy + s * 0.085, s * 0.042, s * 0.05, 0, 0, _TAU);
      ctx.fillStyle = '#14251f'; ctx.fill();
    } else {
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.arc(sd * s * 0.075, hy - s * 0.012, s * 0.03, 0, _TAU);
        ctx.fillStyle = '#14251f'; ctx.fill();
        ctx.beginPath(); ctx.arc(sd * s * 0.075 - s * 0.009, hy - s * 0.022, s * 0.009, 0, _TAU);
        ctx.fillStyle = '#fff'; ctx.fill();
      }
      // ω 形小嘴
      ctx.strokeStyle = '#14251f'; ctx.lineWidth = lw * 0.95; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-s * 0.028, hy + s * 0.045, s * 0.031, 0.12 * Math.PI, 0.92 * Math.PI); ctx.stroke();
      ctx.beginPath(); ctx.arc(s * 0.028, hy + s * 0.045, s * 0.031, 0.08 * Math.PI, 0.88 * Math.PI); ctx.stroke();
      ctx.lineCap = 'butt';
      // 腮红
      ctx.fillStyle = 'rgba(255,140,170,.35)';
      ctx.beginPath(); ctx.ellipse(-s * 0.128, hy + s * 0.05, s * 0.032, s * 0.02, 0, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(s * 0.128, hy + s * 0.05, s * 0.032, s * 0.02, 0, 0, _TAU); ctx.fill();
    }
    ctx.restore();
  }

  // —— 怒目黑雷云（蓬松剪影 + 黄色怒目 + 锯齿咧嘴；fast=尖角紫云）——
  function stormCloud(cx, cy, w, charge, fast, t, pulse) {
    const body = fast ? '#1a1430' : '#0d0d12';
    const sc = (1 + (pulse || 0) * 0.06 + (charge > 0 ? 0.03 * Math.sin(t * 16) : 0));
    ctx.save();
    ctx.translate(cx, cy); ctx.scale(sc, sc * 0.84);
    // 蓄力/快速云的外发光
    if (charge > 0 || fast) {
      const gg = ctx.createRadialGradient(0, 0, w * 0.2, 0, 0, w * 1.8);
      gg.addColorStop(0, fast ? 'rgba(180,130,255,.32)' : `rgba(255,220,90,${0.10 + charge * 0.24})`);
      gg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(0, 0, w * 1.8, 0, _TAU); ctx.fill();
    }
    // 尖角（只给快速云）
    if (fast) {
      ctx.fillStyle = body;
      for (const [dx, hh] of [[-0.44, 0.48], [-0.02, 0.62], [0.42, 0.50]]) {
        ctx.beginPath();
        ctx.moveTo(dx * w - 0.16 * w, -0.16 * w);
        ctx.lineTo(dx * w, -0.16 * w - hh * w);
        ctx.lineTo(dx * w + 0.16 * w, -0.16 * w);
        ctx.closePath(); ctx.fill();
      }
    }
    // 蓬松云体（多圆合并：先墨边再填色）
    const puffs = [
      [-0.64, 0.02, 0.30], [-0.44, -0.14, 0.34], [-0.10, -0.22, 0.38], [0.28, -0.18, 0.36],
      [0.60, -0.04, 0.34], [0.68, 0.12, 0.24], [0.34, 0.14, 0.30], [-0.06, 0.16, 0.32], [-0.40, 0.16, 0.28],
    ];
    ctx.fillStyle = '#07070b';
    for (const [dx, dy, rr] of puffs) { ctx.beginPath(); ctx.arc(dx * w, dy * w, rr * w + 3.5, 0, _TAU); ctx.fill(); }
    ctx.fillStyle = body;
    for (const [dx, dy, rr] of puffs) { ctx.beginPath(); ctx.arc(dx * w, dy * w, rr * w, 0, _TAU); ctx.fill(); }
    // 顶部一点暗灰高光
    ctx.fillStyle = fast ? 'rgba(120,90,190,.16)' : 'rgba(95,95,118,.13)';
    for (const [dx, dy, rr] of [puffs[1], puffs[2], puffs[3]]) {
      ctx.beginPath(); ctx.arc(dx * w - rr * w * 0.16, dy * w - rr * w * 0.24, rr * w * 0.46, 0, _TAU); ctx.fill();
    }
    // 面：黄色怒目 + 锯齿咧嘴（蓄力时更亮并带辉光）
    const ecol = charge > 0 ? '#fff07a' : '#ffd23f';
    ctx.save();
    if (charge > 0) { ctx.shadowColor = fast ? '#d9b8ff' : '#ffe066'; ctx.shadowBlur = 10 + charge * 18; }
    // 怒目：内低外高的杏仁眼
    for (const sd of [-1, 1]) {
      ctx.fillStyle = ecol;
      ctx.save();
      ctx.translate(sd * w * 0.205, -w * 0.045); ctx.rotate(sd * 0.46);
      ctx.beginPath(); ctx.ellipse(0, 0, w * 0.155, w * 0.082, 0, 0, _TAU); ctx.fill();
      ctx.restore();
      // 细 slit 瞳孔
      ctx.fillStyle = '#141018';
      ctx.save();
      ctx.translate(sd * w * 0.19, -w * 0.028); ctx.rotate(sd * 0.46);
      ctx.beginPath(); ctx.ellipse(0, 0, w * 0.045, w * 0.068, 0, 0, _TAU); ctx.fill();
      ctx.restore();
    }
    // 咧嘴月牙
    ctx.fillStyle = ecol;
    ctx.beginPath();
    ctx.moveTo(-w * 0.36, w * 0.085);
    ctx.quadraticCurveTo(0, w * 0.13, w * 0.36, w * 0.065);
    ctx.quadraticCurveTo(0, w * 0.50, -w * 0.36, w * 0.085);
    ctx.closePath(); ctx.fill();
    // 锯齿牙缺口
    ctx.shadowBlur = 0;
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.moveTo(-w * 0.15, w * 0.08); ctx.lineTo(-w * 0.03, w * 0.30); ctx.lineTo(w * 0.02, w * 0.095); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(w * 0.11, w * 0.33); ctx.lineTo(w * 0.185, w * 0.13); ctx.lineTo(w * 0.24, w * 0.29); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  // —— 影棚背景：中心偏亮的灰紫渐变背墙 + 暗色地台 + 暗角 ——
  function studio(gy) {
    const g = ctx.createRadialGradient(W * 0.46, H * 0.50, H * 0.04, W * 0.46, H * 0.52, W * 0.66);
    g.addColorStop(0, '#7a778c');
    g.addColorStop(0.42, '#4d4b5e');
    g.addColorStop(0.78, '#282632');
    g.addColorStop(1, '#111015');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 地台
    const fy = gy - H * 0.01;
    const fg = ctx.createLinearGradient(0, fy, 0, H);
    fg.addColorStop(0, 'rgba(18,17,24,0)');
    fg.addColorStop(0.32, 'rgba(14,13,20,.52)');
    fg.addColorStop(1, 'rgba(6,6,10,.92)');
    ctx.fillStyle = fg; ctx.fillRect(0, fy, W, H - fy);
    // 暗角
    const vg = ctx.createRadialGradient(W * 0.5, H * 0.54, H * 0.30, W * 0.5, H * 0.54, W * 0.64);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.62)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }

  // —— 聚光点（淡紫椭圆光斑）——
  function spot(cx, gy, k) {
    ctx.save();
    const rx = W * 0.145, ry = H * 0.048;
    ctx.translate(cx, gy + H * 0.012);
    ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
    g.addColorStop(0, `rgba(205,188,255,${0.52 * k})`);
    g.addColorStop(0.5, `rgba(160,138,232,${0.28 * k})`);
    g.addColorStop(1, 'rgba(120,100,200,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, _TAU); ctx.fill();
    ctx.restore();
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
      const dtc = t - r.hitT;
      const zoom = (dtc >= 0 && dtc < 0.25) ? 1 + 0.035 * (1 - dtc / 0.25) : 1;
      const ps = H * 0.225;
      const pxNow = r.side > 0 ? W * 0.30 : W * 0.70;
      const pxOther = r.side > 0 ? W * 0.70 : W * 0.30;

      Art.camera(zoom, pxNow, gy - H * 0.10, () => {
        studio(gy);
        // 两个落点光斑：当前站位最亮；有未判定的 cue 时另一个光斑呼吸提示
        const nx = st.cues.find(c => !c.judged && c.kind === 'tap');
        spot(pxNow, gy, 1);
        spot(pxOther, gy, nx ? 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(t * 9)) : 0.42);

        // 雷云（右上）
        let active = null;
        if (st.phase === 'playing') active = r.groups.find(g => t >= g.chargeT - 0.05 && t <= g.endT + 0.35) || null;
        else active = r.groups[0] || null;
        const cx = W * 0.755, cy = H * 0.165, cw = W * 0.10;
        if (active && st.phase === 'playing') {
          const charging = t >= active.chargeT && t < active.endT;
          const charge = charging ? Math.min(1, (t - active.chargeT) / (0.4 * st.beatSec)) : 0;
          stormCloud(cx, cy, cw, charge, active.fast, t, Math.max(0, r.flash) / 0.12);
          if (charging) {
            const tx = cx - cw * 1.72;
            Art.text('×' + active.n, tx, cy + cw * 0.04, Math.round(H * 0.095), '#ffe066', { lw: Math.round(H * 0.018), stroke: INK });
            const remaining = st.cues.filter(c => !c.judged && c.kind === 'tap' && c.t >= active.chargeT && c.t <= active.endT + 0.1).length;
            Art.text('后 ' + remaining + ' 拍落雷', tx, cy + cw * 0.64, Math.round(H * 0.038), '#fff',
              { lw: Math.round(H * 0.012), stroke: 'rgba(20,14,34,.85)' });
          }
        }

        // 落雷瞬间：锯齿闪电从云底劈向落点
        if (dtc >= 0 && dtc < 0.25) {
          const k = dtc / 0.25;
          ctx.save();
          ctx.strokeStyle = '#fff7a0'; ctx.lineWidth = Math.max(6, H * 0.024) * (1 - k * 0.4);
          ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.shadowColor = '#fff7a0'; ctx.shadowBlur = 24;
          ctx.beginPath();
          const y0 = cy + cw * 0.5, y1 = gy - H * 0.02, steps = 7;
          ctx.moveTo(r.strikeX - W * 0.02, y0);
          for (let i = 1; i <= steps; i++) {
            const q = i / steps;
            const yy = y0 + (y1 - y0) * q;
            const xx = r.strikeX + (i === steps ? 0 : (i % 2 ? 1 : -1) * W * 0.028 * (0.5 + q * 0.8));
            ctx.lineTo(xx, yy);
          }
          ctx.stroke();
          // 内芯白线
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, H * 0.008);
          ctx.stroke();
          ctx.restore();
          // 落点电花
          ctx.save();
          ctx.globalAlpha = 1 - k;
          ctx.strokeStyle = '#fff7a0'; ctx.lineWidth = 3;
          for (let i = 0; i < 5; i++) {
            const a = -Math.PI + i * (Math.PI / 4);
            ctx.beginPath();
            ctx.moveTo(r.strikeX + Math.cos(a) * W * 0.03, gy - Math.abs(Math.sin(a)) * H * 0.04);
            ctx.lineTo(r.strikeX + Math.cos(a) * W * 0.07, gy - Math.abs(Math.sin(a)) * H * 0.10);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 瞬移残影
        for (const f of r.trail) {
          const p = (t - f.t) / 0.35;
          boltGuy(f.x, gy, ps, { alpha: Math.max(0, (1 - p)) * 0.34, ghost: true, bob: -H * 0.02 * Math.sin(Math.min(1, p) * Math.PI) });
        }

        // 玩家（在左右两点间瞬移）
        const tp = (t - r.teleT) / 0.2;
        const tpIn = (tp >= 0 && tp <= 1) ? tp : -1;
        const jh = tpIn >= 0 ? Math.sin(tpIn * Math.PI) * H * 0.055 : 0;
        const sq = tpIn >= 0 ? 1 + 0.10 * Math.sin(tpIn * Math.PI) : 1;
        if (tpIn >= 0 && tpIn < 0.6) {
          ctx.save();
          ctx.globalAlpha = (1 - tpIn / 0.6) * 0.7;
          ctx.strokeStyle = '#d6f9ee'; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.ellipse(pxNow, gy, W * (0.05 + tpIn * 0.09), H * (0.014 + tpIn * 0.02), 0, 0, _TAU); ctx.stroke();
          ctx.restore();
        }
        const bob = tpIn >= 0 ? 0 : Math.sin(t * 3.2) * H * 0.003;
        const shake = r.ouch > 0 ? Math.sin(t * 70) * 3 : 0;
        boltGuy(pxNow + shake, gy - jh, ps, { ouch: r.ouch > 0, bob, sq });

        // 脚下名牌
        if (st.phase === 'playing') {
          Art.text('你', pxNow, gy + H * 0.05, Math.max(12, Math.round(H * 0.032)), '#fff',
            { lw: Math.round(H * 0.012), stroke: 'rgba(16,12,26,.85)' });
        }

        if (r.ouch > 0) {
          Art.text('被劈到了！', W * 0.5, H * 0.50, Math.round(H * 0.05), '#ff6a6a',
            { lw: Math.round(H * 0.016), stroke: INK });
        }
      });

      // 全屏白闪（镜头外，覆盖整个屏幕）
      if (dtc >= 0 && dtc < 0.25) {
        const k = dtc / 0.25;
        ctx.fillStyle = `rgba(255,255,190,${0.26 * (1 - k)})`;
        ctx.fillRect(0, 0, W, H);
      }
    },
  };
})();
(function () {
  const lv = getLevel('thunder');
  if (lv) lv.impl = makeRH(KitThunder);
  globalThis.KitThunder = KitThunder;
})();
