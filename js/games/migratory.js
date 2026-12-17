// 14-4 候鸟纵队 Migratory Column
//  头鸟示范一套 4 拍飞行节奏（快振翅 / 慢振翅 / 停顿混合），
//  玩家在同一套节奏型上逐拍复述：快=tap，慢=hold(dur:1)，停=dont。
//  6 组动作，示范与复述严格一致；复述成功时队列发光。
const KitMigratory = (function () {
  const BPM = 108, BS = 60 / BPM;
  const PRE = 1.0 * BS;
  const PATTERNS = [
    ['F', 'F', 'F', 'F'],
    ['S', 'F', 'S', 'F'],
    ['F', 'X', 'F', 'F'],
    ['S', 'S', 'X', 'F'],
    ['F', 'F', 'X', 'S'],
    ['S', 'F', 'F', 'X'],
  ];
  const GROUPS = PATTERNS.map((pat, i) => ({ b: i * 8, pat }));
  const P = [];
  GROUPS.forEach(g => {
    g.pat.forEach((sym, k) => {
      const beat = g.b + 4 + k;
      if (sym === 'F') P.push({ beat, kind: 'tap', pre: PRE, tag: 'fast' });
      else if (sym === 'S') P.push({ beat, kind: 'hold', dur: 1, pre: PRE, tag: 'slow' });
      else P.push({ beat, kind: 'dont', pre: PRE, tag: 'stop' });
    });
  });
  const SONG = [];
  for (let bar = 0; bar < 13; bar++) {
    [[0, 4], [1, 7], [2, 5], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 2, s: 'hat' }];

  const SYM_COL = { F: '#ffb347', S: '#6fb7ff', X: '#c79bff' };
  const SYM_TXT = { F: '快', S: '慢', X: '停' };

  function rnd(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function mixHex(a, b, f) {
    const pa = [1, 3, 5].map(k => parseInt(a.slice(k, k + 2), 16));
    const pb = [1, 3, 5].map(k => parseInt(b.slice(k, k + 2), 16));
    return `rgb(${pa.map((v, k) => Math.round(v + (pb[k] - v) * f)).join(',')})`;
  }
  function heartP(x, y, s, fill, ink, lw) {
    ctx.beginPath();
    ctx.moveTo(x, y + s * 0.92);
    ctx.bezierCurveTo(x - s * 1.15, y + s * 0.15, x - s * 0.98, y - s * 0.78, x - s * 0.38, y - s * 0.78);
    ctx.bezierCurveTo(x - s * 0.12, y - s * 0.78, x, y - s * 0.55, x, y - s * 0.38);
    ctx.bezierCurveTo(x, y - s * 0.55, x + s * 0.12, y - s * 0.78, x + s * 0.38, y - s * 0.78);
    ctx.bezierCurveTo(x + s * 0.98, y - s * 0.78, x + s * 1.15, y + s * 0.15, x, y + s * 0.92);
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    if (ink) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
  }

  // 原版卡通飞鸟（面向左）：o = { pal:'white'|'grey', ang(翅膀角度 0=竖直向上 越大越向后收), tilt, mood:'normal'|'happy'|'ouch' }
  function birdArt(x, y, r, o) {
    const grey = o.pal === 'grey';
    const pal = grey ? {
      body: '#b3a79f', bodyHi: '#c9beb6', belly: '#e3e4e0', head: '#a2968e', wingA: '#a29589', wingB: '#877b70',
    } : {
      body: '#f1f1ed', bodyHi: '#ffffff', belly: '#ffffff', head: '#f4f4f0', wingA: '#fafaf7', wingB: '#ddddd5',
    };
    const INK = '#1b1a24';
    const lw = Math.max(2.2, r * 0.058);
    const ang = o.ang == null ? 0.42 : o.ang;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(o.tilt || 0);
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    const drawWing = (sx, sy, L, a, colA, colB) => {
      const ws = Math.max(2.0, r * 0.055);
      const fl = [0.72, 0.86, 0.97, 1.0, 0.90];
      const sep = 0.215, th = 0.185 * L;
      // 墨线底
      ctx.strokeStyle = INK;
      ctx.lineWidth = th + ws * 2;
      for (let k = 0; k < 5; k++) {
        const ka = a + (k - 2) * sep;
        const len = L * fl[k];
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.sin(ka) * len, sy - Math.cos(ka) * len); ctx.stroke();
      }
      // 羽片填色
      const wg = ctx.createLinearGradient(sx, sy, sx + Math.sin(a) * L, sy - Math.cos(a) * L);
      wg.addColorStop(0, colA); wg.addColorStop(1, colB);
      ctx.strokeStyle = wg;
      ctx.lineWidth = th;
      for (let k = 0; k < 5; k++) {
        const ka = a + (k - 2) * sep;
        const len = L * fl[k];
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.sin(ka) * len, sy - Math.cos(ka) * len); ctx.stroke();
      }
      // 羽轴纹
      ctx.strokeStyle = grey ? 'rgba(255,255,255,.14)' : 'rgba(150,150,142,.45)';
      ctx.lineWidth = Math.max(1.2, r * 0.026);
      for (let k = 1; k < 4; k++) {
        const ka = a + (k - 2) * sep;
        const len = L * fl[k];
        ctx.beginPath();
        ctx.moveTo(sx + Math.sin(ka) * len * 0.32, sy - Math.cos(ka) * len * 0.32);
        ctx.lineTo(sx + Math.sin(ka) * len * 0.86, sy - Math.cos(ka) * len * 0.86);
        ctx.stroke();
      }
      // 翼根复羽
      ctx.beginPath(); ctx.ellipse(sx, sy, 0.155 * L, 0.12 * L, a * 0.55, 0, _TAU);
      ctx.fillStyle = colA; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = ws; ctx.stroke();
    };

    // 远侧翅（略靠后、略暗）
    drawWing(r * 0.17, -r * 0.30, r * 1.72, ang + 0.15, pal.wingB, pal.wingB);

    // ---- 尾后黑脚蹼 ----
    ctx.save();
    ctx.translate(r * 0.84, r * 0.16);
    ctx.rotate(0.74 + (o.foot || 0));
    ctx.strokeStyle = '#1d1d26'; ctx.lineWidth = Math.max(2.2, r * 0.085);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, r * 0.30); ctx.stroke();
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath(); ctx.moveTo(0, r * 0.26);
      ctx.lineTo(Math.sin(k * 0.60) * r * 0.28, r * 0.26 + Math.cos(k * 0.60) * r * 0.28);
      ctx.stroke();
    }
    ctx.restore();

    // ---- 尾羽（三片扇） ----
    const tailA = (o.tail || 0);
    for (let pass = 0; pass < 2; pass++) {
      for (let k = -1; k <= 1; k++) {
        const ta = k * 0.34 + tailA + 0.06;
        const tx = Math.cos(ta) * r * 0.56, ty = Math.sin(ta) * r * 0.56;
        ctx.strokeStyle = pass === 0 ? INK : pal.body;
        ctx.lineWidth = r * 0.24 + (pass === 0 ? lw * 2 : 0);
        ctx.beginPath(); ctx.moveTo(r * 0.84, -r * 0.02); ctx.lineTo(r * 0.84 + tx, -r * 0.02 + ty); ctx.stroke();
      }
    }

    // ---- 颈 ----
    const n0x = -r * 0.60, n0y = -r * 0.22, n1x = -r * 0.94, n1y = -r * 0.40;
    ctx.strokeStyle = INK; ctx.lineWidth = r * 0.44 + lw * 2;
    ctx.beginPath(); ctx.moveTo(n0x, n0y); ctx.lineTo(n1x, n1y); ctx.stroke();
    ctx.strokeStyle = pal.head; ctx.lineWidth = r * 0.44;
    ctx.beginPath(); ctx.moveTo(n0x, n0y); ctx.lineTo(n1x, n1y); ctx.stroke();

    // ---- 头 + 羽冠 + 喙 + 眼 ----
    const hx = -r * 1.04, hy = -r * 0.44, hr = r * 0.36;
    const crestA = grey ? [-1.28, -0.88] : [-1.46, -1.06, -0.66];
    for (const ca of crestA) {
      const bx0 = hx + Math.cos(ca) * hr * 0.92, by0 = hy + Math.sin(ca) * hr * 0.92;
      const ex0 = hx + Math.cos(ca) * hr * (grey ? 1.55 : 1.70), ey0 = hy + Math.sin(ca) * hr * (grey ? 1.55 : 1.70);
      ctx.strokeStyle = INK; ctx.lineWidth = r * 0.125 + Math.max(2.0, r * 0.05) * 1.6;
      ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(ex0, ey0); ctx.stroke();
      ctx.strokeStyle = grey ? '#71685f' : '#f6f6f2'; ctx.lineWidth = r * 0.125;
      ctx.beginPath(); ctx.moveTo(bx0, by0); ctx.lineTo(ex0, ey0); ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(hx, hy, hr, 0, _TAU);
    ctx.fillStyle = pal.head; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke();
    // 喙
    ctx.beginPath();
    ctx.moveTo(hx - hr * 0.60, hy - hr * 0.24);
    ctx.quadraticCurveTo(hx - hr * 1.50, hy - hr * 0.34, hx - hr * 1.72, hy - hr * 0.02);
    ctx.quadraticCurveTo(hx - hr * 1.46, hy + hr * 0.30, hx - hr * 0.60, hy + hr * 0.26);
    ctx.closePath();
    const bkG = ctx.createLinearGradient(0, hy - hr * 0.45, 0, hy + hr * 0.32);
    bkG.addColorStop(0, '#ffc23f'); bkG.addColorStop(0.55, '#f79a1e'); bkG.addColorStop(1, '#d97c10');
    ctx.fillStyle = bkG; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, r * 0.05); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hx - hr * 1.50, hy - hr * 0.01); ctx.lineTo(hx - hr * 0.70, hy + hr * 0.06);
    ctx.strokeStyle = 'rgba(90,40,6,.6)'; ctx.lineWidth = Math.max(1.2, r * 0.03); ctx.stroke();
    // 眼
    const ex = hx - hr * 0.10, ey = hy - hr * 0.05;
    if (o.mood === 'ouch') {
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, r * 0.062);
      ctx.beginPath(); ctx.moveTo(ex - hr * 0.32, ey - hr * 0.28); ctx.lineTo(ex + hr * 0.10, ey); ctx.lineTo(ex - hr * 0.32, ey + hr * 0.28); ctx.stroke();
    } else if (o.mood === 'happy') {
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.2, r * 0.062);
      ctx.beginPath(); ctx.arc(ex, ey + hr * 0.10, hr * 0.36, Math.PI * 1.10, Math.PI * 1.90); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.ellipse(ex, ey, hr * 0.44, hr * 0.52, 0.08, 0, _TAU);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, r * 0.048); ctx.stroke();
      ctx.beginPath(); ctx.arc(ex - hr * 0.10, ey + hr * 0.02, hr * 0.21, 0, _TAU);
      ctx.fillStyle = '#16161c'; ctx.fill();
      ctx.beginPath(); ctx.arc(ex - hr * 0.16, ey - hr * 0.07, hr * 0.065, 0, _TAU);
      ctx.fillStyle = '#ffffff'; ctx.fill();
      // 眉线（灰雁更粗更斜）
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, r * (grey ? 0.062 : 0.046));
      ctx.beginPath(); ctx.moveTo(ex - hr * 0.42, ey - hr * (grey ? 0.44 : 0.52)); ctx.lineTo(ex + hr * 0.30, ey - hr * (grey ? 0.74 : 0.68)); ctx.stroke();
    }

    // ---- 身体 ----
    ctx.beginPath();
    ctx.moveTo(-r * 0.96, r * 0.04);
    ctx.bezierCurveTo(-r * 0.96, -r * 0.40, -r * 0.40, -r * 0.54, r * 0.10, -r * 0.48);
    ctx.bezierCurveTo(r * 0.55, -r * 0.42, r * 0.92, -r * 0.24, r * 1.02, -r * 0.02);
    ctx.bezierCurveTo(r * 1.04, r * 0.24, r * 0.55, r * 0.46, r * 0.02, r * 0.48);
    ctx.bezierCurveTo(-r * 0.52, r * 0.48, -r * 0.96, r * 0.36, -r * 0.96, r * 0.04);
    ctx.closePath();
    const bg2 = ctx.createLinearGradient(0, -r * 0.52, 0, r * 0.48);
    bg2.addColorStop(0, pal.bodyHi); bg2.addColorStop(0.5, pal.body); bg2.addColorStop(1, pal.body);
    ctx.fillStyle = bg2; ctx.fill();
    ctx.save(); ctx.clip();
    // 腹部浅色
    ctx.fillStyle = pal.belly;
    ctx.beginPath(); ctx.ellipse(r * 0.08, r * 0.42, r * 0.80, r * 0.30, -0.06, 0, _TAU); ctx.fill();
    // 胸腹斑点
    ctx.fillStyle = grey ? 'rgba(70,62,56,.28)' : 'rgba(120,120,112,.30)';
    for (let k = 0; k < 5; k++) {
      const dx = -r * (0.55 - k * 0.13) + rnd(k + 3) * r * 0.06;
      const dy = r * (0.02 + (k % 3) * 0.10);
      ctx.beginPath(); ctx.ellipse(dx, dy, r * 0.062, r * 0.034, 0.3, 0, _TAU); ctx.fill();
    }
    // 背部暗影
    const sg = ctx.createLinearGradient(0, -r * 0.52, 0, -r * 0.05);
    sg.addColorStop(0, grey ? 'rgba(44,38,50,.18)' : 'rgba(40,40,60,.08)'); sg.addColorStop(1, 'rgba(40,36,50,0)');
    ctx.fillStyle = sg; ctx.fillRect(-r, -r * 0.6, r * 2.1, r * 0.72);
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke();

    // ---- 近侧翅（大羽翼） ----
    drawWing(r * 0.02, -r * 0.26, r * 1.80, ang, pal.wingA, pal.wingB);

    ctx.restore();
  }

  return {
    id: 'migratory', bpm: BPM, pattern: P, song: SONG, drums: DRUMS, groupDefs: GROUPS,
    title: '候鸟', subtitle: ['头鸟先示范 4 拍：快振翅 / 慢振翅 / 停顿', '紧接着照同样节奏复述：快拍键、慢按住、停别按'],
    perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const defs = (st.O && st.O.groupDefs) || GROUPS;
      const groups = [], marks = [];
      defs.forEach(g => {
        if (rng && !(g.b >= rng[0] - 1e-6 && g.b + 8 <= rng[1] + 1e-6)) return;
        const gb = g.b - shift;
        groups.push({ b: gb, pat: g.pat });
        marks.push({ b: gb, s: 'lead' });
        g.pat.forEach((sym, k) => {
          if (sym === 'F') marks.push({ b: gb + k, s: 'flapF' });
          else if (sym === 'S') marks.push({ b: gb + k, s: 'flapS' });
        });
      });
      st.runtime = {
        groups,
        marks: marks.map(m => ({ t: st.playStart + m.b * st.beatSec, s: m.s, fired: false })),
        demo: [],
        holding: false, hitT: -9, glowT: -9, ouch: 0, bits: [], done: new Set(),
      };
    },

    onCue(c, t, st) {},
    onHoldStart(c, g, t, st) { st.runtime.holding = true; },
    onHoldEnd(c, g, t, st) {
      const r = st.runtime;
      r.holding = false;
      if (g === 'miss') { r.ouch = 0.55; playSfx('flag'); return; }
      r.hitT = t; r.glowT = t;
      playSfx('zip'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.70, y: H * 0.40, col: '#6fb7ff' });
    },
    onHit(c, g, t, st) {
      const r = st.runtime;
      r.hitT = t; r.glowT = t;
      playSfx('flapF'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.70, y: H * 0.40, col: '#ffb347' });
    },
    onWrong(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },
    onMiss(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.45);
      for (const ev of r.marks) {
        if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); }
      }
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (c.tag === 'stop' && c.judged && !r.done.has(c.beat)) {
            r.done.add(c.beat);
            r.glowT = t;
            playSfx('ding');
          }
        }
      }
    },

    draw(ctx, st, t) {
      const r = st.runtime;
      const playing = st.phase === 'playing';
      let active = null, local = -1;
      if (playing) {
        const beat = Math.max(0, (t - st.playStart) / st.beatSec);
        for (const g of r.groups) {
          if (beat >= g.b - 0.001 && beat < g.b + 8) { active = g; local = beat - g.b; break; }
        }
      }
      const curDemo = active && local >= 0 && local < 4 ? Math.floor(local) : -1;
      const curPlay = active && local >= 4 ? Math.floor(local - 4) : -1;
      const hitP = r.hitT > 0 ? Math.max(0, 1 - (t - r.hitT) / 0.32) : 0;
      const glowP = r.glowT > 0 ? Math.max(0, 1 - (t - r.glowT) / 0.60) : 0;
      const gq = glowP > 0 ? Math.min(1, glowP * 1.55) : 0;
      const zoom = 1 + 0.020 * Math.sin(hitP * Math.PI) + 0.030 * Math.sin(glowP * Math.PI) + 0.004 * Math.sin(t * 1.5);

      const leadX = W * 0.285, leadY = H * 0.665, leadR = H * 0.095;
      const gX = W * 0.660, gR = H * 0.090;
      const gY = [H * 0.385, H * 0.545, H * 0.705, H * 0.875];
      const pIdx = 2;

      // 头鸟振翅：示范节拍
      let leadAng = 0.42 + Math.sin(t * 2.4) * 0.26;
      if (curDemo >= 0) {
        const sym = active.pat[curDemo];
        if (sym === 'F') leadAng = 0.50 + Math.sin(t * 15.5) * 0.46;
        else if (sym === 'S') leadAng = 0.34 + Math.sin(t * 5.4) * 0.30;
        else leadAng = 0.10 + Math.sin(t * 30) * 0.02;
      }

      Art.camera(zoom, W * 0.55, H * 0.56, () => {
        // ---- 深蓝天幕 ----
        const sky = ctx.createRadialGradient(W * 0.44, H * 0.72, H * 0.05, W * 0.46, H * 0.62, Math.max(W, H) * 0.78);
        sky.addColorStop(0, '#4874ea'); sky.addColorStop(0.32, '#3c60d4'); sky.addColorStop(0.66, '#2c48a8'); sky.addColorStop(1, '#1b2c70');
        ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
        // 风线
        for (let i = 0; i < 7; i++) {
          const yy = H * (0.14 + i * 0.125);
          const off = ((t * (40 + (i % 3) * 22) + i * 170) % (W + 260)) - 130;
          ctx.strokeStyle = `rgba(255,255,255,${0.05 + (i % 3) * 0.018})`;
          ctx.lineWidth = H * 0.006;
          ctx.beginPath(); ctx.moveTo(off, yy); ctx.lineTo(off + W * (0.10 + (i % 2) * 0.05), yy - H * 0.012); ctx.stroke();
        }

        // ---- 复述成功金色光晕 ----
        if (gq > 0) {
          const gg = ctx.createRadialGradient(W * 0.52, H * 0.56, H * 0.05, W * 0.52, H * 0.56, W * 0.46);
          gg.addColorStop(0, `rgba(255,230,140,${0.42 * gq})`);
          gg.addColorStop(0.55, `rgba(255,212,110,${0.20 * gq})`);
          gg.addColorStop(1, 'rgba(255,210,110,0)');
          ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H);
        }
        const aura = (ax, ay, ar) => {
          if (gq <= 0) return;
          const ar2 = ar * (2.1 + 0.9 * (1 - gq));
          const ag = ctx.createRadialGradient(ax, ay, ar * 0.4, ax, ay, ar2);
          ag.addColorStop(0, `rgba(255,238,165,${0.55 * gq})`);
          ag.addColorStop(1, 'rgba(255,238,165,0)');
          ctx.fillStyle = ag;
          ctx.beginPath(); ctx.arc(ax, ay, ar2, 0, _TAU); ctx.fill();
        };
        aura(leadX, leadY - leadR * 0.4, leadR * 1.5);
        gY.forEach(gy2 => aura(gX, gy2 - gR * 0.3, gR * 1.6));

        // ---- 头鸟（左，白） ----
        const leadBob = Math.sin(t * 2.1) * H * 0.010;
        let leadTilt = Math.sin(t * 2.1 + 0.5) * 0.03 - 0.05;
        if (curDemo >= 0 && active.pat[curDemo] === 'F') leadTilt -= 0.03 * Math.sin(t * 15.5);
        birdArt(leadX + Math.sin(t * 1.6) * W * 0.006, leadY - leadBob, leadR, {
          pal: 'white', ang: leadAng, tilt: leadTilt, mood: gq > 0 ? 'happy' : 'normal',
        });
        Art.text('头鸟示范', leadX, H * 0.778, Math.round(H * 0.034), '#eaf0ff', { stroke: 'rgba(14,18,52,.92)', lw: 5 });

        // ---- 四颗心（左下） ----
        for (let k = 0; k < 4; k++) {
          const hx2 = W * 0.268 + k * W * 0.052, hy2 = H * 0.848;
          const hl = Math.abs(Math.sin(t * 5.2 - k * 0.5));
          const hs = H * 0.036 * (1 + 0.10 * hl * gq);
          const fillC = mixHex('#4b4b55', '#ffd54a', gq * 0.92);
          heartP(hx2, hy2, hs, fillC, '#0d0f1e', Math.max(2.8, H * 0.011));
          ctx.fillStyle = 'rgba(255,255,255,.14)';
          ctx.beginPath(); ctx.ellipse(hx2 - hs * 0.38, hy2 - hs * 0.30, hs * 0.24, hs * 0.14, -0.5, 0, _TAU); ctx.fill();
        }

        // ---- 灰雁纵队（右，上→下，下方雁叠在上方雁前面） ----
        gY.forEach((gy2, i) => {
          const bob = Math.sin(t * 2.3 + i * 0.7) * H * 0.008;
          let ang = 0.42 + Math.sin(t * 2.6 + i * 0.8) * 0.26;
          let tilt = Math.sin(t * 2.3 + i * 0.7 + 0.6) * 0.03 - 0.04;
          let mood = 'normal';
          const isP = i === pIdx;
          if (isP && r.holding) {
            ang = 0.32 + Math.sin(t * 5.4 + 0.5) * 0.30;
            tilt = -0.08;
          }
          const age = t - r.hitT;
          if (age >= 0 && age < 0.42) {
            const wp = Math.min(1, Math.max(0, (age - i * 0.055) / 0.28));
            if (wp > 0 && wp < 1) {
              ang = 0.45 - 0.36 * Math.sin(wp * Math.PI);
              tilt = -0.09 * Math.sin(wp * Math.PI) - 0.04;
            }
          }
          if (isP && r.ouch > 0) { ang = 1.02; tilt = 0.10; mood = 'ouch'; }
          if (gq > 0) {
            ang = 0.36 + Math.sin(t * 9 + i * 0.9) * 0.32;
            tilt = -0.07 + Math.sin(t * 5 + i) * 0.02;
            mood = 'happy';
          }
          const gx2 = gX + Math.sin(t * 1.9 + i * 1.1) * W * 0.005;
          birdArt(gx2, gy2 + bob, gR, { pal: 'grey', ang, tilt, mood });
        });

        // ---- "你" 标识（指向第三只雁） ----
        Art.text('你', W * 0.466, H * 0.702, Math.round(H * 0.050), '#ffffff', { stroke: 'rgba(16,20,58,.95)', lw: 6 });
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = 'rgba(16,20,58,.95)'; ctx.lineWidth = 3; ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(W * 0.486, H * 0.702 - H * 0.016);
        ctx.lineTo(W * 0.503, H * 0.702);
        ctx.lineTo(W * 0.486, H * 0.702 + H * 0.016);
        ctx.closePath(); ctx.fill(); ctx.stroke();

        // ---- 命中粒子 / 金色星屑 ----
        for (const f of r.bits) {
          const p = (t - f.t) / 0.45;
          if (p < 0 || p > 1) continue;
          const px = gX - gR * 0.2, py = gY[pIdx] - gR * 0.6;
          ctx.save(); ctx.globalAlpha = 1 - p;
          Art.ring(px, py, H * 0.045 + p * H * 0.13, f.col, 4);
          Art.ring(px, py, H * 0.03 + p * H * 0.08, '#ffffff', 2.5);
          for (let i = 0; i < 6; i++) {
            const aa = -Math.PI * (0.10 + i * 0.16);
            const d = p * H * 0.14;
            ctx.save();
            ctx.translate(px + Math.cos(aa) * d, py + Math.sin(aa) * d);
            ctx.rotate(aa + Math.PI / 2 + p * 2.2);
            ctx.fillStyle = i % 2 ? f.col : '#ffffff';
            ctx.beginPath(); ctx.ellipse(0, 0, H * 0.007, H * 0.019, 0, 0, _TAU); ctx.fill();
            ctx.restore();
          }
          ctx.restore();
        }
        if (gq > 0) {
          for (let i = 0; i < 6; i++) {
            const sx = W * (0.40 + rnd(i) * 0.34), sy = H * (0.26 + rnd(i + 9) * 0.56);
            const tw = 0.5 + 0.5 * Math.sin(t * 16 + i * 1.7);
            Art.star(sx, sy, H * (0.020 + 0.018 * tw) * gq, `rgba(255,240,170,${0.9 * gq})`);
          }
        }
      });

      // ---- 顶部提示与节奏型（不随镜头） ----
      const bx = W * 0.47;
      if (active) {
        const inDemo = local < 4;
        const bw = W * 0.58, bh = H * 0.104, bx0 = bx - bw / 2, by0 = H * 0.028;
        Art.sticker(bx0, by0, bw, bh, 18, 'rgba(13,16,44,.86)', { rim: 'rgba(120,150,255,.55)', lw: 2.6, shadow: 'rgba(0,0,0,.3)' });
        Art.text(inDemo ? '听示范…' : '跟着复述！', bx0 + W * 0.135, by0 + bh * 0.52, Math.round(H * 0.046), inDemo ? '#9fd0ff' : '#ffe066', { stroke: 'rgba(8,10,32,.95)', lw: 5 });
        // 节奏型 4 格（横幅右侧）
        const frac = local - Math.floor(local);
        const pop = Math.sin(Math.min(1, frac * 1.6) * Math.PI);
        const cy2 = by0 + bh * 0.5;
        for (let k = 0; k < 4; k++) {
          const sym = active.pat[k];
          const cx2 = bx0 + bw - W * 0.032 - (3 - k) * W * 0.062;
          const lit = (curDemo === k) || (curPlay === k);
          const done = curPlay > k;
          const rr = H * 0.028 * (lit ? 1 + 0.15 * pop : 1);
          Art.circle(cx2, cy2, rr, lit ? SYM_COL[sym] : (done ? 'rgba(64,80,140,.9)' : 'rgba(15,20,54,.85)'));
          Art.ring(cx2, cy2, rr, lit ? '#ffffff' : SYM_COL[sym], lit ? 3.4 : 2.2);
          Art.text(SYM_TXT[sym], cx2, cy2 + 1, Math.round(H * 0.028 * (lit ? 1.06 : 1)), lit ? '#ffffff' : (done ? 'rgba(255,255,255,.8)' : SYM_COL[sym]), { stroke: lit ? 'rgba(16,12,28,.85)' : 'rgba(10,12,34,.9)', lw: lit ? 3.2 : 2.6 });
        }
      } else if (playing) {
        Art.sticker(bx - W * 0.12, H * 0.032, W * 0.24, H * 0.092, 18, 'rgba(13,16,44,.86)', { rim: 'rgba(120,150,255,.55)', lw: 2.6, shadow: 'rgba(0,0,0,.3)' });
        Art.text('准备…', bx, H * 0.079, Math.round(H * 0.046), '#cfd8ff', { stroke: 'rgba(8,10,32,.95)', lw: 5 });
      }

      if (r.ouch > 0) {
        Art.text('拍错了！', W * 0.5, H * 0.300, Math.round(H * 0.050), '#ff5555', { stroke: '#fff8ec', lw: 6 });
      }
    },
  };
})();

(function () {
  const lv = getLevel('migratory');
  if (lv) lv.impl = makeRH(KitMigratory);
  globalThis.KitMigratory = KitMigratory;
})();
