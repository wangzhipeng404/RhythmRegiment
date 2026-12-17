//  3-1 食材准备 Slice N Dice Kitchen
//  立体后厨：瓷砖墙向后收、操作台向前展开，蔬菜从右侧传送带弹上砧板。
//  大厨按拍点头给你节拍；黄菠萝要接快速「パパパン」三连。
const KitKitchen = (function () {
  const BPM = 118, BS = 60 / BPM;
  const PRE = 1 * BS;
  const P = [];
  const YELLOW = new Set([6, 14, 22, 30]);
  for (let b = 0; b <= 30; b += 2) {
    if (YELLOW.has(b)) {
      P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'yellow' });
      P.push({ beat: b + 0.5, kind: 'tap', pre: 0.75 * BS, tag: 'trio' });
      P.push({ beat: b + 1, kind: 'tap', pre: 1 * BS, tag: 'trio' });
    } else {
      P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'veg' });
    }
  }

  const SONG = [];
  for (let bar = 0; bar < 9; bar++) {
    [[0, 7], [1, 5], [2, 4], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;
  const CUTX = () => W * 0.55;
  const CUTY = () => GY() - H * 0.15;
  const BY = () => GY() - H * 0.035;
  const VEGS = ['carrot', 'tomato', 'eggplant', 'corn'];

  // —— 立体蔬菜 ——
  function carrot(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0.3);
    ctx.beginPath();
    ctx.moveTo(-r * 0.20, -r * 0.90);
    ctx.quadraticCurveTo(r * 0.42, -r * 0.30, r * 0.10, r * 0.72);
    ctx.quadraticCurveTo(0, r * 1.02, -r * 0.12, r * 0.72);
    ctx.quadraticCurveTo(-r * 0.40, -r * 0.20, -r * 0.20, -r * 0.90);
    ctx.closePath();
    const g = ctx.createLinearGradient(-r * 0.3, 0, r * 0.3, 0);
    g.addColorStop(0, '#ff9a3d'); g.addColorStop(0.55, '#f07a28'); g.addColorStop(1, '#d9601c');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, r * 0.075); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,60,10,.35)'; ctx.lineWidth = Math.max(1, r * 0.045);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-r * 0.10 + i * r * 0.16, -r * (0.25 - i * 0.26)); ctx.lineTo(-r * 0.02 + i * r * 0.16, -r * (0.10 - i * 0.26)); ctx.stroke();
    }
    // 叶
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.88);
      ctx.quadraticCurveTo(i * r * 0.30, -r * 1.30, i * r * 0.52, -r * 1.22);
      ctx.quadraticCurveTo(i * r * 0.26, -r * 1.02, 0, -r * 0.88);
      ctx.closePath(); ctx.fillStyle = '#5cb85c'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, r * 0.05); ctx.stroke();
    }
    ctx.restore();
  }

  function tomato(x, y, r) {
    Art.circle(x, y, r, '#e8503a');
    ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = Math.max(1.5, r * 0.08);
    ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.30, r * 0.30, 0.9, 2.2); ctx.stroke();
    // 萼片星
    ctx.save(); ctx.translate(x, y - r * 0.92); ctx.rotate(0.3);
    for (let i = 0; i < 5; i++) {
      ctx.rotate(_TAU / 5);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, r * 0.34); ctx.lineTo(r * 0.10, r * 0.10); ctx.closePath();
      ctx.fillStyle = '#3f8f3f'; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.14, 0, _TAU); ctx.fillStyle = '#5cb85c'; ctx.fill();
    ctx.restore();
  }

  function eggplant(x, y, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.25);
    ctx.beginPath();
    ctx.moveTo(-r * 0.16, -r * 0.72);
    ctx.bezierCurveTo(-r * 0.12, -r * 1.02, r * 0.34, -r * 0.96, r * 0.34, -r * 0.60);
    ctx.bezierCurveTo(r * 0.36, -r * 0.10, r * 0.30, r * 0.82, 0, r * 0.92);
    ctx.bezierCurveTo(-r * 0.32, r * 0.82, -r * 0.36, -r * 0.20, -r * 0.16, -r * 0.72);
    ctx.closePath();
    const g = ctx.createLinearGradient(-r * 0.3, 0, r * 0.3, 0);
    g.addColorStop(0, '#8f63c9'); g.addColorStop(0.6, '#6f42a8'); g.addColorStop(1, '#4e2a7d');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, r * 0.07); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = Math.max(1.4, r * 0.07);
    ctx.beginPath(); ctx.arc(-r * 0.06, r * 0.16, r * 0.24, 1.0, 2.1); ctx.stroke();
    // 萼 + 柄
    ctx.beginPath(); ctx.moveTo(-r * 0.22, -r * 0.70); ctx.quadraticCurveTo(0, -r * 1.02, r * 0.30, -r * 0.78);
    ctx.lineTo(r * 0.24, -r * 0.60); ctx.quadraticCurveTo(0, -r * 0.80, -r * 0.20, -r * 0.56); ctx.closePath();
    ctx.fillStyle = '#4f9a4f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, r * 0.05); ctx.stroke();
    ctx.strokeStyle = '#3f7d3a'; ctx.lineWidth = Math.max(2, r * 0.10);
    ctx.beginPath(); ctx.moveTo(0, -r * 0.92); ctx.lineTo(r * 0.06, -r * 1.18); ctx.stroke();
    ctx.restore();
  }

  function corn(x, y, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.32);
    // 玉米粒棒
    ctx.beginPath(); ctx.ellipse(0, -r * 0.10, r * 0.34, r * 0.82, 0, 0, _TAU);
    const g = ctx.createLinearGradient(-r * 0.3, 0, r * 0.3, 0);
    g.addColorStop(0, '#ffe066'); g.addColorStop(0.6, '#f8c832'); g.addColorStop(1, '#ddA81e');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, r * 0.06); ctx.stroke();
    ctx.fillStyle = 'rgba(200,150,20,.5)';
    for (let i = 0; i < 4; i++) for (let j = -1; j <= 1; j++) {
      ctx.beginPath(); ctx.arc(j * r * 0.19 + (i % 2) * r * 0.05, -r * 0.66 + i * r * 0.36, r * 0.065, 0, _TAU); ctx.fill();
    }
    // 叶子
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sd * r * 0.10, r * 0.30);
      ctx.quadraticCurveTo(sd * r * 0.62, r * 0.36, sd * r * 0.42, r * 0.94);
      ctx.quadraticCurveTo(sd * r * 0.22, r * 0.62, sd * r * 0.06, r * 0.56);
      ctx.closePath(); ctx.fillStyle = '#6cc75c'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, r * 0.05); ctx.stroke();
    }
    ctx.restore();
  }

  function pineapple(x, y, r) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.1);
    // 冠叶
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.72);
      ctx.quadraticCurveTo(i * r * 0.16, -r * 1.30, i * r * 0.36, -r * 1.34);
      ctx.quadraticCurveTo(i * r * 0.14, -r * 1.06, 0, -r * 0.72);
      ctx.closePath(); ctx.fillStyle = i % 2 ? '#3f8f4f' : '#5cb85c'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.1, r * 0.045); ctx.stroke();
    }
    // 果身
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.62, r * 0.78, 0, 0, _TAU);
    const g = ctx.createLinearGradient(-r * 0.5, -r * 0.5, r * 0.5, r * 0.6);
    g.addColorStop(0, '#ffcf3f'); g.addColorStop(0.55, '#f2a92a'); g.addColorStop(1, '#d98a1a');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, r * 0.075); ctx.stroke();
    // 菱形纹
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.62, r * 0.78, 0, 0, _TAU); ctx.clip();
    ctx.strokeStyle = 'rgba(150,90,10,.45)'; ctx.lineWidth = Math.max(1.2, r * 0.05);
    for (let i = -4; i <= 4; i++) {
      ctx.beginPath(); ctx.moveTo(-r * 0.8, i * r * 0.26 - r * 0.4); ctx.lineTo(r * 0.8, i * r * 0.26 + r * 0.4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r * 0.8, i * r * 0.26 + r * 0.4); ctx.lineTo(r * 0.8, i * r * 0.26 - r * 0.4); ctx.stroke();
    }
    ctx.restore();
    // 高光
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = Math.max(1.6, r * 0.09);
    ctx.beginPath(); ctx.arc(-r * 0.16, -r * 0.10, r * 0.40, 1.1, 2.0); ctx.stroke();
    ctx.restore();
  }

  function drawVeg(kind, x, y, r, rot) {
    if (kind === 'pine') return pineapple(x, y, r);
    if (kind === 'carrot') return carrot(x, y, r, rot);
    if (kind === 'eggplant') return eggplant(x, y, r);
    if (kind === 'corn') return corn(x, y, r);
    return tomato(x, y, r);
  }

  // —— 大厨：高帽 + 卫字胡 + 领巾，按拍点头；hit 时挥刀 ——
  function chef(x, gy, s, mood, nod, chop, t) {
    ctx.save();
    ctx.translate(x, gy);
    // 身子（白厨衣 + 领巾）
    ctx.beginPath();
    ctx.moveTo(-s * 0.30, 0);
    ctx.lineTo(-s * 0.26, -s * 0.46);
    ctx.quadraticCurveTo(-s * 0.24, -s * 0.54, -s * 0.10, -s * 0.54);
    ctx.lineTo(s * 0.10, -s * 0.54);
    ctx.quadraticCurveTo(s * 0.24, -s * 0.54, s * 0.26, -s * 0.46);
    ctx.lineTo(s * 0.30, 0);
    ctx.closePath();
    const bg = ctx.createLinearGradient(-s * 0.3, 0, s * 0.3, 0);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.7, '#f2f2ee'); bg.addColorStop(1, '#d9dbd6');
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    // 双排扣
    ctx.fillStyle = '#b9bdc4';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.arc(-s * 0.07, -s * (0.38 - i * 0.10), s * 0.016, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(s * 0.07, -s * (0.38 - i * 0.10), s * 0.016, 0, _TAU); ctx.fill();
    }
    // 红领巾
    ctx.beginPath(); ctx.moveTo(-s * 0.12, -s * 0.54); ctx.lineTo(0, -s * 0.44); ctx.lineTo(s * 0.12, -s * 0.54);
    ctx.closePath(); ctx.fillStyle = '#e8503a'; ctx.fill();
    // 头（点头：绕脖子转）
    ctx.restore();
    ctx.save();
    ctx.translate(x, gy - s * 0.54);
    ctx.rotate(nod * 0.16);
    // 脖子
    ctx.fillStyle = '#ffd9b0'; ctx.fillRect(-s * 0.055, -s * 0.22, s * 0.11, s * 0.22);
    const hr = s * 0.155, hy = -s * 0.18 - hr;
    // 高帽（鼓起的白色厨师帽）
    const hatBase = hy - hr * 0.62;
    ctx.beginPath();
    ctx.moveTo(-hr * 0.95, hatBase);
    ctx.quadraticCurveTo(-hr * 1.05, hatBase - hr * 0.55, -hr * 0.55, hatBase - hr * 0.62);
    ctx.quadraticCurveTo(-hr * 0.62, hatBase - hr * 1.55, 0, hatBase - hr * 1.50);
    ctx.quadraticCurveTo(hr * 0.62, hatBase - hr * 1.55, hr * 0.55, hatBase - hr * 0.62);
    ctx.quadraticCurveTo(hr * 1.05, hatBase - hr * 0.55, hr * 0.95, hatBase);
    ctx.closePath();
    ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, hr * 0.09); ctx.stroke();
    // 帽褶
    ctx.strokeStyle = 'rgba(0,0,0,.14)'; ctx.lineWidth = Math.max(1.4, hr * 0.06);
    ctx.beginPath(); ctx.moveTo(-hr * 0.30, hatBase - hr * 0.10); ctx.quadraticCurveTo(-hr * 0.40, hatBase - hr * 0.80, -hr * 0.10, hatBase - hr * 1.32); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hr * 0.26, hatBase - hr * 0.10); ctx.quadraticCurveTo(hr * 0.38, hatBase - hr * 0.74, hr * 0.16, hatBase - hr * 1.30); ctx.stroke();
    // 帽箍
    ctx.fillStyle = '#f2f2ee';
    ctx.fillRect(-hr * 0.98, hatBase - hr * 0.06, hr * 1.96, hr * 0.22);
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, hr * 0.07); ctx.strokeRect(-hr * 0.98, hatBase - hr * 0.06, hr * 1.96, hr * 0.22);
    // 脸
    Art.circle(0, hy, hr, '#ffd9b0');
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, hr * 0.10);
    ctx.beginPath(); ctx.arc(0, hy, hr, 0, _TAU); ctx.stroke();
    // 眼睛
    if (mood === 'ouch') {
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, hr * 0.10);
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(sd * hr * 0.48 - hr * 0.10, hy - hr * 0.20); ctx.lineTo(sd * hr * 0.48 + hr * 0.10, hy); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sd * hr * 0.48 + hr * 0.10, hy - hr * 0.20); ctx.lineTo(sd * hr * 0.48 - hr * 0.10, hy); ctx.stroke();
      }
    } else {
      for (const sd of [-1, 1]) {
        Art.circle(sd * hr * 0.40, hy - hr * 0.06, hr * 0.10, INK);
        Art.circle(sd * hr * 0.40 + hr * 0.03, hy - hr * 0.10, hr * 0.035, '#fff');
      }
    }
    // 八字胡
    ctx.fillStyle = '#4a3222';
    ctx.beginPath(); ctx.ellipse(-hr * 0.18, hy + hr * 0.34, hr * 0.26, hr * 0.11, 0.28, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hr * 0.18, hy + hr * 0.34, hr * 0.26, hr * 0.11, -0.28, 0, _TAU); ctx.fill();
    // 嘴（命中时笑）
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, hr * 0.07);
    if (mood === 'happy') {
      ctx.beginPath(); ctx.arc(0, hy + hr * 0.44, hr * 0.20, 0.2, Math.PI - 0.2); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(-hr * 0.12, hy + hr * 0.62); ctx.lineTo(hr * 0.12, hy + hr * 0.62); ctx.stroke();
    }
    // 腮红
    ctx.fillStyle = 'rgba(255,140,120,.35)';
    ctx.beginPath(); ctx.ellipse(-hr * 0.62, hy + hr * 0.28, hr * 0.16, hr * 0.10, 0, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hr * 0.62, hy + hr * 0.28, hr * 0.16, hr * 0.10, 0, 0, _TAU); ctx.fill();
    ctx.restore();
    // —— 持刀手臂（chop 0~1 挥落）——
    ctx.save();
    ctx.translate(x + s * 0.20, gy - s * 0.42);
    const swing = -2.35 + chop * 1.7;
    ctx.rotate(swing);
    ctx.strokeStyle = '#ffd9b0'; ctx.lineWidth = Math.max(4, s * 0.055); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.34, 0); ctx.stroke();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, s * 0.02);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(s * 0.34, 0); ctx.stroke();
    // 菜刀
    ctx.translate(s * 0.34, 0);
    ctx.fillStyle = '#cfd6de';
    ctx.beginPath(); ctx.moveTo(0, -s * 0.02); ctx.lineTo(s * 0.20, -s * 0.075); ctx.lineTo(s * 0.26, s * 0.03); ctx.lineTo(0, s * 0.055); ctx.closePath();
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, s * 0.018); ctx.stroke();
    ctx.fillStyle = '#7a4a2a'; ctx.fillRect(-s * 0.10, -s * 0.015, s * 0.11, s * 0.035);
    ctx.restore();
  }

  return {
    id: 'kitchen', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '食材准备', subtitle: ['蔬菜飞到砧板上时点击切掉', '金菠萝后面接快速两连点'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      st.runtime = { slices: [], ouch: 0, slashT: -9, chefMood: 'flat' };
    },

    onCue(c, t, st) { playSfx('throwV'); },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.slashT = t;
      r.chefMood = 'happy';
      playSfx('chop'); if (g === 'perfect') playSfx('ding');
      const n = c.tag === 'trio' ? 3 : 2;
      for (let i = 0; i < n; i++) {
        r.slices.push({ t, x: CUTX(), y: CUTY(), vx: (i - (n - 1) / 2) * W * 0.25, vy: -H * 0.35, big: c.tag === 'yellow', i });
      }
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; st.runtime.chefMood = 'ouch'; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.slices = r.slices.filter(f => t - f.t < 0.55);
    },

    draw(ctx, st, t) {
      const gy = GY(), cx = CUTX();
      const r = st.runtime;
      const bs = st.beatSec;
      const bp = st.phase === 'playing' ? (t - st.playStart) / bs : 0;
      // 镜头：后段推近砧板
      const zoom = bp >= 18 ? 1 + Math.min(0.10, (bp - 18) * 0.02) : 1;
      const beatPh = st.phase === 'playing' ? ((t - st.playStart) / bs) % 1 : (t * 1.1) % 1;

      Art.backdrop('#fff2df', '#ffd9b0', gy, '#d9a06b');

      Art.camera(zoom, cx, CUTY(), () => {
        // —— 后墙：透视瓷砖（越靠下越大）——
        const vpx = W * 0.58, vpy = H * 0.30;
        const wallBottom = gy - H * 0.02;
        ctx.save();
        ctx.beginPath(); ctx.rect(0, 0, W, wallBottom); ctx.clip();
        // 砖带（横向，间距向下渐大）
        ctx.strokeStyle = 'rgba(210,160,100,.30)'; ctx.lineWidth = 1.8;
        for (let i = 0; i < 9; i++) {
          const q = i / 9;
          const yy = H * 0.05 + Math.pow(q, 1.7) * (wallBottom - H * 0.05);
          ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
        }
        // 竖缝（向消失点收拢）
        for (let i = -8; i <= 8; i++) {
          ctx.beginPath();
          ctx.moveTo(vpx + i * W * 0.035, H * 0.05);
          ctx.lineTo(vpx + i * W * 0.16, wallBottom);
          ctx.stroke();
        }
        ctx.restore();
        // 侧墙暗角（3D 纵深）
        let lg = ctx.createLinearGradient(0, 0, W * 0.16, 0);
        lg.addColorStop(0, 'rgba(150,90,40,.30)'); lg.addColorStop(1, 'rgba(150,90,40,0)');
        ctx.fillStyle = lg; ctx.fillRect(0, 0, W * 0.16, wallBottom);
        lg = ctx.createLinearGradient(W, 0, W * 0.84, 0);
        lg.addColorStop(0, 'rgba(150,90,40,.24)'); lg.addColorStop(1, 'rgba(150,90,40,0)');
        ctx.fillStyle = lg; ctx.fillRect(W * 0.84, 0, W * 0.16, wallBottom);

        // —— 左窗（斜射进来的日光）——
        const wx = W * 0.045, wy = H * 0.10, ww = W * 0.14, wh = H * 0.30;
        const sg = ctx.createLinearGradient(wx, wy, wx, wy + wh);
        sg.addColorStop(0, '#bfe9ff'); sg.addColorStop(0.7, '#e8f7d8'); sg.addColorStop(1, '#ffe9b0');
        ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
        ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(wx, wy, ww, wh);
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(wx, wy + wh * 0.52); ctx.lineTo(wx + ww, wy + wh * 0.52); ctx.stroke();
        // 云
        Art.circle(wx + ww * 0.30, wy + wh * 0.26, H * 0.022, 'rgba(255,255,255,.9)');
        Art.circle(wx + ww * 0.42, wy + wh * 0.22, H * 0.030, 'rgba(255,255,255,.9)');
        // 光束
        ctx.save();
        const beam = ctx.createLinearGradient(wx + ww / 2, wy + wh, wx + W * 0.35, wallBottom);
        beam.addColorStop(0, 'rgba(255,244,200,.30)'); beam.addColorStop(1, 'rgba(255,244,200,0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(wx + ww * 0.3, wy + wh * 0.4); ctx.lineTo(wx + ww * 0.9, wy + wh);
        ctx.lineTo(cx + W * 0.10, wallBottom); ctx.lineTo(cx - W * 0.06, wallBottom * 0.88);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        // 窗帘
        ctx.fillStyle = '#ff8fb1';
        ctx.beginPath();
        ctx.moveTo(wx - 6, wy - 5);
        ctx.quadraticCurveTo(wx + 18, wy + wh * 0.55, wx + 2, wy + wh + 6);
        ctx.lineTo(wx - 22, wy + wh + 10); ctx.lineTo(wx - 22, wy - 5); ctx.closePath();
        ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(wx + ww + 6, wy - 5);
        ctx.quadraticCurveTo(wx + ww - 16, wy + wh * 0.5, wx + ww - 2, wy + wh + 6);
        ctx.lineTo(wx + ww + 22, wy + wh + 10); ctx.lineTo(wx + ww + 22, wy - 5); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // —— 右上挂锅架 ——
        ctx.strokeStyle = INK; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(W * 0.72, gy - H * 0.40); ctx.lineTo(W * 0.985, gy - H * 0.40); ctx.stroke();
        const potCols = ['#8a8f9e', '#c46a4a', '#7a8f7a'];
        for (let i = 0; i < 3; i++) {
          const px = W * (0.77 + i * 0.075), py = gy - H * 0.40;
          // 挂钩
          ctx.strokeStyle = INK; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(px, py + 7, 5, Math.PI, 0); ctx.stroke();
          // 锅身（渐变 + 高光 = 立体）
          const pg = ctx.createRadialGradient(px - 6, py + H * 0.045, 2, px, py + H * 0.055, 22);
          pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.25, potCols[i]); pg.addColorStop(1, Art.shade(potCols[i], -0.18));
          ctx.beginPath(); ctx.ellipse(px, py + H * 0.055, 16, 14, 0, 0, _TAU);
          ctx.fillStyle = pg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(px - 18, py + H * 0.040); ctx.lineTo(px + 18, py + H * 0.040); ctx.lineWidth = 2.4; ctx.stroke();
        }

        // —— 操作台（透视台面：近大远小）——
        const deskBack = gy - H * 0.045;
        ctx.beginPath();
        ctx.moveTo(W * 0.10, deskBack); ctx.lineTo(W * 0.90, deskBack);
        ctx.lineTo(W * 1.04, H); ctx.lineTo(-W * 0.04, H);
        ctx.closePath();
        const dg = ctx.createLinearGradient(0, deskBack, 0, H);
        dg.addColorStop(0, '#cfd6de'); dg.addColorStop(0.22, '#9aa4b2'); dg.addColorStop(1, '#6c7686');
        ctx.fillStyle = dg; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
        // 台面前缘亮线 + 柜门缝
        ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(W * 0.10, deskBack, W * 0.80, Math.max(2, H * 0.006));
        ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 2;
        for (let i = 1; i < 4; i++) {
          const q = i / 4;
          ctx.beginPath();
          ctx.moveTo(W * (0.10 + 0.80 * q), deskBack + 3);
          ctx.lineTo(W * (-0.04 + 1.08 * q), H);
          ctx.stroke();
        }

        // —— 砧板（椭圆木台 + 厚度）——
        const by = BY();
        ctx.beginPath(); ctx.ellipse(cx, by + H * 0.016, W * 0.135, H * 0.030, 0, 0, Math.PI); ctx.fillStyle = '#8a5a30'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx, by, W * 0.135, H * 0.032, 0, 0, _TAU);
        const wg2 = ctx.createLinearGradient(cx - W * 0.13, by, cx + W * 0.13, by);
        wg2.addColorStop(0, '#e8c48a'); wg2.addColorStop(0.55, '#d4a968'); wg2.addColorStop(1, '#b8874a');
        ctx.fillStyle = wg2; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
        // 木纹
        ctx.strokeStyle = 'rgba(140,90,40,.30)'; ctx.lineWidth = 1.6;
        for (let i = -1; i <= 1; i++) {
          ctx.beginPath(); ctx.ellipse(cx + i * W * 0.035, by, W * 0.085, H * 0.018, 0, 0.4, Math.PI - 0.4); ctx.stroke();
        }
        // 台灯暖光
        ctx.save();
        const lampG = ctx.createRadialGradient(cx, CUTY() - H * 0.02, 4, cx, CUTY(), W * 0.20);
        lampG.addColorStop(0, 'rgba(255,236,170,.35)'); lampG.addColorStop(1, 'rgba(255,236,170,0)');
        ctx.fillStyle = lampG;
        ctx.beginPath(); ctx.arc(cx, CUTY(), W * 0.20, 0, _TAU); ctx.fill();
        ctx.restore();
        // 吊灯
        ctx.strokeStyle = INK; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, H * 0.075); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cx - W * 0.045, H * 0.115); ctx.lineTo(cx + W * 0.045, H * 0.115);
        ctx.lineTo(cx + W * 0.022, H * 0.078); ctx.lineTo(cx - W * 0.022, H * 0.078); ctx.closePath();
        ctx.fillStyle = '#3f6d5a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
        Art.circle(cx, H * 0.117, H * 0.010, '#ffe9a8');

        // —— 左前炖锅 + 蒸汽 ——
        const px2 = W * 0.085, py2 = H * 0.788;
        ctx.beginPath(); ctx.ellipse(px2, py2, W * 0.052, H * 0.020, 0, 0, _TAU);
        ctx.fillStyle = '#3f4a5a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
        const potG2 = ctx.createLinearGradient(px2 - W * 0.05, 0, px2 + W * 0.05, 0);
        potG2.addColorStop(0, '#6a7688'); potG2.addColorStop(0.45, '#98a4b5'); potG2.addColorStop(1, '#525c6c');
        ctx.beginPath(); ctx.rect(px2 - W * 0.048, py2, W * 0.096, H * 0.075);
        ctx.fillStyle = potG2; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(px2, py2, W * 0.048, H * 0.016, 0, 0, _TAU);
        ctx.fillStyle = '#b9c4d2'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        // 锅耳
        for (const sd of [-1, 1]) {
          ctx.beginPath(); ctx.arc(px2 + sd * W * 0.052, py2 + H * 0.014, H * 0.013, sd > 0 ? -1.2 : Math.PI - 0.6, sd > 0 ? 1.2 : Math.PI + 0.6);
          ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
        }
        // 蒸汽
        ctx.save();
        ctx.globalAlpha = 0.55;
        ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const sx = px2 - W * 0.018 + i * W * 0.018;
          const rise = (t * 0.10 + i * 0.33) % 1;
          const sy0 = py2 - H * 0.005 - rise * H * 0.14;
          ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3.4;
          ctx.beginPath();
          ctx.moveTo(sx, sy0);
          ctx.quadraticCurveTo(sx + 12, sy0 - H * 0.022, sx, sy0 - H * 0.045);
          ctx.stroke();
        }
        ctx.restore();

        // —— 右侧传送带（向纵深收）——
        const bx0 = W * 0.76, byB = gy - H * 0.055, byF = H * 0.965;
        ctx.beginPath();
        ctx.moveTo(bx0, byB); ctx.lineTo(W * 1.02, byB - H * 0.014);
        ctx.lineTo(W * 1.02, byF); ctx.lineTo(bx0 - W * 0.010, byF);
        ctx.closePath();
        const beltG = ctx.createLinearGradient(0, byB, 0, byF);
        beltG.addColorStop(0, '#c3ccd8'); beltG.addColorStop(0.5, '#a8b3c2'); beltG.addColorStop(1, '#8793a5');
        ctx.fillStyle = beltG; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
        // 滚轴条纹（向后滚动）+ 传送带上的蔬菜
        const scroll = (t * 0.45) % 1;
        ctx.save();
        ctx.beginPath(); ctx.moveTo(bx0, byB); ctx.lineTo(W * 1.02, byB - H * 0.014); ctx.lineTo(W * 1.02, byF); ctx.lineTo(bx0 - W * 0.010, byF); ctx.closePath(); ctx.clip();
        for (let i = 0; i < 8; i++) {
          const q = ((i + scroll) % 8) / 8;
          const yy = byB + (byF - byB) * q * q;
          ctx.strokeStyle = 'rgba(40,50,64,.28)'; ctx.lineWidth = 1.6 + q * 2;
          ctx.beginPath(); ctx.moveTo(bx0, yy); ctx.lineTo(W * 1.02, yy - H * 0.014); ctx.stroke();
        }
        const beltVegs = ['carrot', 'tomato', 'corn'];
        for (let i = 0; i < 3; i++) {
          const q = ((i / 3 + scroll * 1.6) % 1);
          const vx = bx0 + (W * 0.99 - bx0) * q;
          const vy = byB + (byF - byB) * q * q - H * (0.020 + 0.035 * q);
          drawVeg(beltVegs[i], vx, vy, H * (0.018 + 0.034 * q), 0.4 + i);
        }
        ctx.restore();
        // 侧板 + 危险条纹
        ctx.fillStyle = '#2f3a48';
        ctx.beginPath(); ctx.moveTo(bx0, byB); ctx.lineTo(bx0 - W * 0.014, byB + H * 0.022); ctx.lineTo(bx0 - W * 0.014, byF); ctx.lineTo(bx0, byF); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 6; i++) {
          const q = i / 6;
          const sy3 = byB + H * 0.022 + (byF - byB - H * 0.022) * q;
          ctx.fillStyle = i % 2 ? '#ffcf3f' : '#23212b';
          ctx.fillRect(bx0 - W * 0.014, sy3, W * 0.014, (byF - byB) / 6);
        }

        // —— 大厨 ——
        const nod = Math.max(0, Math.sin(beatPh * _TAU)) * 0.18;
        const chopP = (t - r.slashT) / 0.22;
        const chop = chopP >= 0 && chopP <= 1 ? Math.sin(chopP * Math.PI) : 0;
        chef(W * 0.255, gy - H * 0.055, H * 0.44, r.ouch > 0 ? 'ouch' : r.chefMood, nod, chop, t);
        ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, H * 0.006); ctx.strokeStyle = 'rgba(35,33,43,.55)';
        ctx.strokeText('大厨', W * 0.255, gy + H * 0.05); ctx.fillStyle = '#fff';
        ctx.fillText('大厨', W * 0.255, gy + H * 0.05);

        // —— 飞来的蔬菜（传送带上弹起 → 抛物线落在砧板）——
        if (st.phase === 'playing') {
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            const k = (c.t - t) / c.pre;   // 1 → 0
            if (k > 1.02 || k < 0) continue;
            const p = 1 - k;
            const sx = W * 0.93, sy = gy - H * 0.02;
            const ex = cx, ey = CUTY();
            const e = p * p;
            const x = sx + (ex - sx) * e;
            const y = sy + (ey - sy) * e - Math.sin(p * Math.PI) * H * 0.30;
            const rot = (1 - p) * 3.4;
            const kind = (c.tag === 'yellow' || c.tag === 'trio') ? 'pine' : VEGS[Math.floor(c.beat) % VEGS.length];
            const rr = H * (0.052 + p * 0.010);
            // 地面影子
            ctx.fillStyle = 'rgba(0,0,0,.18)';
            ctx.beginPath(); ctx.ellipse(x, by + H * 0.004, rr * 0.8, rr * 0.20, 0, 0, _TAU); ctx.fill();
            drawVeg(kind, x, y, rr, rot);
          }
        }
        // 玩家标签
        ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, H * 0.006); ctx.strokeStyle = 'rgba(35,33,43,.6)';
        ctx.strokeText('你', cx + W * 0.10, CUTY() - H * 0.10); ctx.fillStyle = '#fff';
        ctx.fillText('你', cx + W * 0.10, CUTY() - H * 0.10);

        // —— 刀光 ——
        const sp = (t - r.slashT) / 0.28;
        if (sp >= 0 && sp <= 1) {
          ctx.save();
          ctx.globalAlpha = 1 - sp;
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = H * 0.025;
          ctx.beginPath();
          ctx.arc(cx, CUTY(), H * 0.16, -0.2 + sp * 1.4, 1.0 + sp * 1.4);
          ctx.stroke();
          ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = H * 0.01;
          ctx.beginPath();
          ctx.arc(cx, CUTY(), H * 0.18, -0.1 + sp * 1.4, 1.1 + sp * 1.4);
          ctx.stroke();
          ctx.restore();
        }
        // —— 切片飞散 ——
        for (const f of r.slices) {
          const p = (t - f.t) / 0.55;
          ctx.globalAlpha = 1 - p;
          const sx2 = f.x + f.vx * p * 0.55, sy2 = f.y + f.vy * p * 0.55 + H * 0.55 * p * p;
          if (f.big) {
            ctx.beginPath(); ctx.ellipse(sx2, sy2, H * 0.030, H * 0.040, p * 4, 0, _TAU);
            ctx.fillStyle = '#ffcf3f'; ctx.fill();
            ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
          } else {
            Art.circle(sx2, sy2, H * 0.028, ['#e8503a', '#ff9a3d', '#6f42a8', '#f8c832'][f.i % 4]);
          }
          ctx.globalAlpha = 1;
        }
        // 切空提示
        if (r.ouch > 0) {
          ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(255,255,255,.85)';
          ctx.strokeText('切空了…', W * 0.5, H * 0.16);
          ctx.fillStyle = '#ff5555';
          ctx.fillText('切空了…', W * 0.5, H * 0.16);
        }
      });
    },
  };
})();

(function () {
  const lv = getLevel('kitchen');
  if (lv) lv.impl = makeRH(KitKitchen);
  globalThis.KitKitchen = KitKitchen;
})();
