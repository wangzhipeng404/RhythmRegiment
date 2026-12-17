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

  // ---------------- 美术辅助 ----------------
  const rnd = i => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const rrectP = (x, y, w, h, r) => { ctx.beginPath(); roundRect(x, y, w, h, r); };
  const blade = (bx, by, tx, ty, w, col, bend) => {
    const cxm = (bx + tx) / 2 + bend, cym = (by + ty) / 2;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(bx - w, by);
    ctx.quadraticCurveTo(cxm - w * 0.72, cym, tx, ty);
    ctx.quadraticCurveTo(cxm + w * 0.72, cym, bx + w, by);
    ctx.closePath(); ctx.fill();
  };

  // 巨型草叶微距背景
  const drawMeadow = (t) => {
    let g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#3a7a33'); g.addColorStop(0.3, '#2b6130'); g.addColorStop(0.62, '#1c4526'); g.addColorStop(1, '#122c1a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 顶部透光
    let rg = ctx.createRadialGradient(W * 0.30, -H * 0.08, H * 0.05, W * 0.30, -H * 0.08, H * 0.85);
    rg.addColorStop(0, 'rgba(150,215,110,.40)'); rg.addColorStop(0.45, 'rgba(90,170,80,.18)'); rg.addColorStop(1, 'rgba(60,130,70,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    // 远景草叶（亮）
    for (let i = 0; i < 7; i++) {
      const bx = W * (0.02 + i * 0.165 + rnd(i * 3.3) * 0.05);
      const tx = bx - H * (0.10 + rnd(i * 5.1) * 0.22) + Math.sin(t * 0.35 + i) * H * 0.012;
      const ty = H * (0.05 + rnd(i * 7.7) * 0.25);
      blade(bx, H * 1.12, tx, ty, H * (0.035 + rnd(i * 2.2) * 0.02), `rgba(74,142,62,${0.34 + rnd(i) * 0.14})`, H * (rnd(i * 9.1) - 0.5) * 0.10);
    }
    // 中景草叶（深绿）
    for (let i = 0; i < 8; i++) {
      const bx = W * (-0.02 + i * 0.15 + rnd(i * 4.7 + 9) * 0.06);
      const tx = bx + H * (0.10 + rnd(i * 6.3 + 2) * 0.24) * (i % 2 ? 1 : -0.7) + Math.sin(t * 0.5 + i * 1.3) * H * 0.016;
      const ty = H * (-0.12 + rnd(i * 8.9 + 4) * 0.28);
      blade(bx, H * 1.18, tx, ty, H * (0.040 + rnd(i * 1.9 + 6) * 0.022), `rgba(34,88,40,${0.62 + rnd(i * 2.8) * 0.2})`, H * (rnd(i * 3.7) - 0.5) * 0.16);
    }
    // 近景暗叶
    for (let i = 0; i < 7; i++) {
      const bx = W * (0.04 + i * 0.17 + rnd(i * 5.9 + 21) * 0.07);
      const tx = bx - H * (0.06 + rnd(i * 4.1 + 7) * 0.16) + Math.sin(t * 0.62 + i * 0.9) * H * 0.012;
      const ty = H * (-0.15 + rnd(i * 6.7 + 11) * 0.22);
      blade(bx, H * 1.22, tx, ty, H * (0.046 + rnd(i * 3.1 + 3) * 0.024), `rgba(16,50,24,${0.66 + rnd(i * 5.3) * 0.2})`, H * (rnd(i * 8.3) - 0.5) * 0.2);
    }
    // 远处散射光斑
    for (let i = 0; i < 5; i++) {
      const sx = W * (0.10 + rnd(i * 9.7 + 30) * 0.8), sy = H * (0.05 + rnd(i * 6.1 + 17) * 0.35);
      const sr = H * (0.05 + rnd(i * 4.4) * 0.05);
      const sg2 = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr);
      sg2.addColorStop(0, `rgba(210,245,160,${0.10 + 0.04 * Math.sin(t * 1.1 + i)})`); sg2.addColorStop(1, 'rgba(210,245,160,0)');
      ctx.fillStyle = sg2; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, _TAU); ctx.fill();
    }
  };

  // 草带（细菌们站立的草地）
  const grassTop = () => H * 0.800;
  const grassBot = () => H * 0.862;
  const drawGrassStrip = () => {
    const gt = grassTop(), gb = grassBot();
    // 根部土带
    let gg = ctx.createLinearGradient(0, gb - H * 0.02, 0, gb + H * 0.03);
    gg.addColorStop(0, '#2c6428'); gg.addColorStop(1, '#123018');
    ctx.fillStyle = gg; ctx.fillRect(0, gb - H * 0.018, W, H * 0.05);
    // 密集草叶
    const cols = ['#2f7a2e', '#3f9238', '#55ab44', '#6fc054', '#2a6a2a'];
    for (let i = 0; i < 150; i++) {
      const x = rnd(i * 2.7 + 1) * W;
      const len = H * (0.028 + rnd(i * 5.3 + 2) * 0.034);
      const lean = (rnd(i * 3.9 + 5) - 0.5) * H * 0.022;
      const w = H * (0.004 + rnd(i * 7.1) * 0.004);
      cols[(i + Math.floor(rnd(i * 1.3) * 5)) % 5];
      ctx.fillStyle = cols[Math.floor(rnd(i * 11.7) * 5) % 5];
      ctx.beginPath();
      ctx.moveTo(x - w, gb + H * 0.012);
      ctx.quadraticCurveTo(x - w * 0.6 + lean * 0.5, gb - len * 0.55, x + lean, gb - len);
      ctx.quadraticCurveTo(x + w * 0.6 + lean * 0.5, gb - len * 0.55, x + w, gb + H * 0.012);
      ctx.closePath(); ctx.fill();
    }
    // 草根暗线
    ctx.fillStyle = 'rgba(10,28,16,.55)';
    ctx.fillRect(0, gb - H * 0.004, W, H * 0.012);
  };

  // 细菌（灰色圆身 + 大眼 + 触角）
  // o: { r, mood:'normal'|'ouch'|'closed', lookX, lookY, sq, legs:'stand'|'sit'|'none', bow, groundDy, col }
  const germ = (x, y, r, o) => {
    const mood = o.mood || 'normal';
    const sq = o.sq || 0;
    const col = o.col || 0;
    const bodyCols = [
      ['#c0c2be', '#94968f', '#64665f'],
      ['#b4b6b1', '#888a84', '#5a5c56'],
      ['#cfd1cc', '#a2a49d', '#70726b'],
    ][col % 3];
    ctx.save();
    ctx.translate(x, y);
    const hipY = r * 0.52 * (1 - sq * 0.3);
    // ---- 腿（先画，在身体后面） ----
    if (o.legs === 'stand' && o.groundDy) {
      const gyL = o.groundDy;
      ctx.strokeStyle = '#3d403c'; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const sg of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sg * r * 0.30, hipY);
        ctx.lineTo(sg * r * 0.66, (hipY + gyL) * 0.52);
        ctx.lineTo(sg * r * 0.44, gyL);
        ctx.stroke();
      }
    } else if (o.legs === 'sit' && o.groundDy) {
      const gyL = o.groundDy;
      ctx.strokeStyle = '#3d403c'; ctx.lineWidth = r * 0.15; ctx.lineCap = 'round';
      for (const sg of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(sg * r * 0.55, r * 0.62 + gyL * 0.18); ctx.quadraticCurveTo(sg * r * 1.05, r * 0.72 + (gyL - r) * 0.3, sg * r * 1.35, gyL * 0.96); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sg * r * 0.82, r * 0.74 + gyL * 0.2); ctx.quadraticCurveTo(sg * r * 1.10, gyL * 0.78, sg * r * 0.98, gyL); ctx.stroke();
      }
    }
    // ---- 身体（按 sq 屈伸） ----
    ctx.save();
    ctx.translate(0, r * 0.22 * sq);
    ctx.scale(1 + sq * 0.22, 1 - sq * 0.34);
    // 触角
    const wob = (o.wob || 0) * r * 0.06;
    ctx.strokeStyle = '#4c4f4b'; ctx.lineWidth = r * 0.10; ctx.lineCap = 'round';
    for (const sg of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(sg * r * 0.22, -r * 0.80);
      ctx.quadraticCurveTo(sg * r * 0.24, -r * 1.06, sg * r * 0.30 + wob * sg, -r * 1.24); ctx.stroke();
    }
    ctx.fillStyle = '#92948f'; ctx.strokeStyle = '#4c4f4b'; ctx.lineWidth = r * 0.055;
    for (const sg of [-1, 1]) {
      ctx.beginPath(); ctx.arc(sg * r * 0.30 + wob * sg, -r * 1.27, r * 0.13, 0, _TAU); ctx.fill(); ctx.stroke();
    }
    // 圆身
    const bg = ctx.createRadialGradient(-r * 0.30, -r * 0.36, r * 0.12, 0, 0, r * 1.06);
    bg.addColorStop(0, bodyCols[0]); bg.addColorStop(0.52, bodyCols[1]); bg.addColorStop(1, bodyCols[2]);
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.95, 0, 0, _TAU);
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = 'rgba(34,36,34,.34)'; ctx.lineWidth = Math.max(1.6, r * 0.05); ctx.stroke();
    // 底部暗面
    const dg = ctx.createRadialGradient(0, r * 0.55, r * 0.2, 0, r * 0.4, r * 1.05);
    dg.addColorStop(0, 'rgba(30,32,30,.32)'); dg.addColorStop(1, 'rgba(30,32,30,0)');
    ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.95, 0, 0, _TAU); ctx.fillStyle = dg; ctx.fill();
    // ---- 眼睛 ----
    const lx = (o.lookX || 0) * r * 0.12, ly = (o.lookY || 0) * r * 0.10;
    for (const sg of [-1, 1]) {
      const ex = sg * r * 0.37, ey = -r * 0.10;
      if (mood === 'closed') {
        // 闭眼睫毛弧
        ctx.strokeStyle = '#232523'; ctx.lineWidth = Math.max(2, r * 0.085); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(ex, ey + r * 0.05, r * 0.20, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      } else if (mood === 'ouch') {
        ctx.strokeStyle = '#181a18'; ctx.lineWidth = Math.max(2.4, r * 0.10); ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - r * 0.16, ey - r * 0.14); ctx.lineTo(ex + r * 0.14, ey + r * 0.12);
        ctx.moveTo(ex + r * 0.16, ey - r * 0.14); ctx.lineTo(ex - r * 0.14, ey + r * 0.12); ctx.stroke();
      } else {
        // 眼白 + 粗黑圈 + 瞳孔
        ctx.beginPath(); ctx.ellipse(ex, ey, r * 0.295, r * 0.34, 0, 0, _TAU);
        ctx.fillStyle = '#f5f4f0'; ctx.fill();
        ctx.strokeStyle = '#121312'; ctx.lineWidth = Math.max(2.2, r * 0.105); ctx.stroke();
        ctx.beginPath(); ctx.arc(ex + lx, ey + ly, r * 0.115, 0, _TAU);
        ctx.fillStyle = '#141514'; ctx.fill();
        ctx.beginPath(); ctx.arc(ex + lx - r * 0.04, ey + ly - r * 0.045, r * 0.032, 0, _TAU);
        ctx.fillStyle = '#ffffff'; ctx.fill();
      }
    }
    // 红领结
    if (o.bow) {
      const by0 = -r * 1.0;
      ctx.fillStyle = '#e2202e'; ctx.strokeStyle = '#7a0a12'; ctx.lineWidth = Math.max(1.8, r * 0.055); ctx.lineJoin = 'round';
      for (const sg of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sg * r * 0.03, by0);
        ctx.lineTo(sg * r * 0.42, by0 - r * 0.21);
        ctx.lineTo(sg * r * 0.42, by0 + r * 0.16);
        ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(0, by0, r * 0.105, 0, _TAU); ctx.fillStyle = '#f03340'; ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  };

  // 合唱团站位（原版：后排站姿 + 前排蹲姿交替）
  const STAND = [];
  for (let k = 0; k < 9; k++) STAND.push(W * (0.045 + k * 0.115));
  const SIT = [];
  for (let k = 0; k < 9; k++) SIT.push(W * (0.103 + k * 0.115));
  const PLAYER_X = W * 0.695;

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
      const r = st.runtime;
      const playing = st.phase === 'playing';
      const beatPh = playing ? (t - st.playStart) / st.beatSec : t * 0.8;
      // 当前模式
      let curGroup = null;
      if (playing) {
        curGroup = r.groups.find(g => t >= g.startT - 0.05 && t < g.endT - 0.02) || null;
      }
      const fastMode = !curGroup || curGroup.mode === 'fast';
      // 呼吸拍检测
      let breathActive = false;
      if (playing) {
        breathActive = st.cues.some(c => c.kind === 'dont' && t >= c.t - c.pre && t <= c.t + 0.22);
      }
      const amp = breathActive ? 0.12 : 1;
      const gt = grassTop();
      // 玩家状态
      const pp = (t - r.popT) / 0.3;
      const popA = pp >= 0 && pp <= 1 ? Math.sin(pp * Math.PI) : 0;
      const pR = H * 0.064;
      const pX = PLAYER_X;
      const pSq = r.down ? 0.85 : 0.35 - popA * 0.38;
      const pY = H * 0.735 - popA * H * 0.05 + (r.down ? H * 0.022 : 0);
      const zoom = 1 + 0.018 * popA + 0.004 * Math.sin(beatPh * Math.PI * 2);

      Art.camera(zoom, W * 0.55, H * 0.68, () => {
        drawMeadow(t);

        // ---- 合唱团：后排站姿 ----
        STAND.forEach((sx, i) => {
          const r0 = H * 0.056;
          const cy = H * 0.672;
          const bob = -Math.abs(Math.sin(beatPh * Math.PI + i * 0.6)) * H * 0.012 * amp;
          const sqs = Math.max(0, Math.sin(beatPh * Math.PI * 2 + i * 0.6)) * 0.22 * amp;
          germ(sx, cy + bob, r0, {
            legs: 'stand', groundDy: gt - (cy + bob), sq: sqs, col: 0,
            lookX: Math.sin(t * 0.9 + i * 1.3) * 0.5, lookY: 0.25, wob: Math.sin(t * 3 + i * 1.1) * amp,
          });
        });
        // ---- 合唱团：前排蹲姿 ----
        SIT.forEach((sx, i) => {
          if (Math.abs(sx - pX) < W * 0.03) return;
          const r0 = H * 0.050;
          const cy = H * 0.748;
          const sqs = 0.42 + Math.sin(beatPh * Math.PI * 2 + i * 0.8) * 0.16 * amp;
          const bob = -Math.max(0, Math.sin(beatPh * Math.PI * 2 + i * 0.8)) * H * 0.006 * amp;
          germ(sx, cy + bob, r0, {
            legs: 'sit', groundDy: gt - (cy + bob), sq: sqs, col: 1,
            lookX: Math.sin(t * 0.8 + i * 1.7) * 0.5, lookY: 0.3, wob: Math.sin(t * 2.6 + i * 0.9) * amp,
          });
        });

        drawGrassStrip();

        // ---- 玩家菌（系红领结的蹲姿菌） ----
        {
          // 落影
          ctx.fillStyle = 'rgba(8,20,12,.42)';
          ctx.beginPath(); ctx.ellipse(pX, gt + H * 0.004, pR * (1.05 + 0.15 * (r.down ? 1 : 0)), pR * 0.20, 0, 0, _TAU); ctx.fill();
          germ(pX, pY, pR, {
            legs: 'sit', groundDy: gt - pY, sq: pSq, col: 2, bow: true,
            mood: r.ouch > 0 ? 'ouch' : 'normal',
            lookX: 0.15, lookY: r.down ? 0.45 : -0.1, wob: Math.sin(t * 4) * 0.5 * amp,
          });
          // 起身粒子
          for (const f of r.bits) {
            const p = (t - f.t) / 0.4;
            if (p < 0 || p > 1) continue;
            ctx.save();
            ctx.globalAlpha = 1 - p;
            Art.ring(pX, pY - pR * 0.5, H * 0.035 + p * H * 0.10, '#e6ffd8', 3.5);
            Art.ring(pX, pY - pR * 0.5, H * 0.02 + p * H * 0.06, '#ffe066', 2.5);
            for (let i = 0; i < 5; i++) {
              const aa = -Math.PI * (0.12 + i * 0.19);
              const d = p * H * 0.11;
              ctx.fillStyle = i % 2 ? '#d8ffb8' : '#fff2a0';
              ctx.beginPath(); ctx.arc(pX + Math.cos(aa) * d, pY - pR * 0.6 + Math.sin(aa) * d, H * 0.008 * (1 - p * 0.5), 0, _TAU); ctx.fill();
            }
            ctx.restore();
          }
        }

        // 草带前的小土粒/暗带过渡
        let fgG = ctx.createLinearGradient(0, grassBot(), 0, H);
        fgG.addColorStop(0, '#142c1a'); fgG.addColorStop(0.35, '#0d1b13'); fgG.addColorStop(1, '#080f0c');
        ctx.fillStyle = fgG; ctx.fillRect(0, grassBot() - 1, W, H - grassBot() + 1);

        // ---- 前景底部偷看的三只小菌 ----
        const tinyY = H * 0.940;
        const tinies = [
          [W * 0.318, 0.032, 0, 'normal', 0.5],
          [W * 0.372, 0.033, 1, 'normal', -0.4],
          [W * 0.428, 0.032, 2, 'closed', 0],
        ];
        for (const [tx, tr, tcol, tmood, tlook] of tinies) {
          germ(tx, tinyY + Math.sin(beatPh * Math.PI * 2 + tx) * H * 0.002 * amp, H * tr, {
            legs: 'none', mood: tmood, lookX: tlook, lookY: -0.35, wob: Math.sin(t * 2.2 + tx) * 0.5 * amp,
            col: tcol === 2 ? 1 : (tcol === 1 ? 0 : 2),
            sq: tcol === 2 ? 0.08 : 0,
          });
        }
        // 玩家标识（原版：あなた）
        Art.text('你', pX + W * 0.052, H * 0.912, Math.round(H * 0.044), '#eafff4', { stroke: 'rgba(6,20,14,.92)', lw: 5 });
      });

      // ---- 画面干扰：旋转彩带 + 闪烁星（原版 "flashy" 干扰） ----
      const cols = ['rgba(255,120,150,.20)', 'rgba(120,180,255,.20)', 'rgba(255,220,100,.20)', 'rgba(160,240,160,.20)'];
      for (let i = 0; i < 8; i++) {
        const a = t * (0.6 + (i % 3) * 0.25) + i * 0.9;
        const rx = W * 0.5 + Math.cos(a) * W * 0.36;
        const ry = H * 0.48 + Math.sin(a * 1.3) * H * 0.30;
        ctx.fillStyle = cols[i % 4];
        ctx.save(); ctx.translate(rx, ry); ctx.rotate(a);
        roundRect(-H * 0.07, -H * 0.022, H * 0.14, H * 0.044, H * 0.02);
        ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < 5; i++) {
        const fx = W * (0.12 + i * 0.19), fy = H * (0.15 + (i % 2) * 0.07);
        const fl = 0.4 + 0.4 * Math.sin(t * 6 + i * 1.4);
        Art.star(fx, fy, H * 0.032, `rgba(255,250,210,${fl * 0.8})`);
      }

      // ---- 快 / 慢 / 呼—— 提示（不随镜头） ----
      if (breathActive) {
        // 呼吸气泡（从玩家菌头顶飘起）
        for (let i = 0; i < 6; i++) {
          const ph = ((t * 0.7 + i * 0.17) % 1);
          const bx = pX + Math.sin(i * 2.1) * pR * 1.5;
          const by = pY - pR * 1.4 - ph * H * 0.16;
          ctx.globalAlpha = (1 - ph) * 0.85;
          Art.circle(bx, by, pR * (0.10 + (i % 3) * 0.035), 'rgba(240,252,255,.9)');
          Art.ring(bx, by, pR * (0.10 + (i % 3) * 0.035), 'rgba(120,190,235,.85)', 2);
          ctx.globalAlpha = 1;
        }
        Art.sticker(W * 0.5 - H * 0.16, H * 0.048, H * 0.32, H * 0.112, 18, 'rgba(14,48,64,.88)', { rim: 4, lw: 2.6, shadow: 'rgba(0,0,0,.3)' });
        Art.text('呼——', W * 0.5, H * 0.103, Math.round(H * 0.062), '#bfeaff', { stroke: '#103a52', lw: 5 });
        Art.text('空一拍呼吸', W * 0.5, H * 0.196, Math.round(H * 0.034), '#d6f2ff', { stroke: 'rgba(10,26,36,.9)', lw: 5 });
      } else if (playing) {
        const isFast = fastMode;
        Art.sticker(W * 0.5 - H * 0.13, H * 0.048, H * 0.26, H * 0.112, 18,
          isFast ? 'rgba(66,32,8,.88)' : 'rgba(10,40,74,.88)',
          { rim: 4, lw: 2.6, shadow: 'rgba(0,0,0,.3)' });
        Art.text(isFast ? '快！' : '慢！', W * 0.5, H * 0.103, Math.round(H * 0.064), isFast ? '#ffd24a' : '#8fd8ff', { stroke: isFast ? '#6a3206' : '#0c2c52', lw: 5 });
        Art.text(isFast ? '每拍按住半拍' : '按住 1 拍，空一拍', W * 0.5, H * 0.196, Math.round(H * 0.034), '#ffedc4', { stroke: 'rgba(12,20,16,.9)', lw: 5 });
      }

      if (r.ouch > 0) {
        Art.text('屈伸乱了！', W * 0.5, H * 0.30, Math.round(H * 0.050), '#ff5555', { stroke: '#fff8ec', lw: 6 });
      }
    },
  };
})();

(function () {
  const lv = getLevel('flexgerm');
  if (lv) lv.impl = makeRH(KitFlexgerm);
  globalThis.KitFlexgerm = KitFlexgerm;
})();
