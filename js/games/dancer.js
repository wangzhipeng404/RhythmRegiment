//  4-4 舞者 Backup Spotlight
//  立体演唱会舞台：向消失点收的舞台地板 + 顶部灯架 + 后景观众剪影 + 追光。
//  中间是偶像（黄裙，头顶星星），三伴舞里你是中间那位（红头带）：
//  每拍基础舞步；听到人声 cue 那一拍换方向 + 耸肩。
const KitDancer = (function () {
  const BPM = 122, BS = 60 / BPM;
  const PRE = 0.5 * BS;
  const P = [];
  for (let b = 0; b < 40; b++) {
    const turn = b % 8 === 4;
    P.push({ beat: b, kind: 'tap', pre: PRE, tag: turn ? 'turn' : 'step' });
  }

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 9], [2, 10], [3, 9], [4, 7], [5, 5], [6, 7], [7, 4]].forEach(([b, n]) => SONG.push({ b: bar * 8 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  // 舞者：彩发 + 头带 + 亮片背心
  function dancer(x, gy, s, o) {
    o = o || {};
    const ink = INK, lw = Math.max(2, s * 0.016);
    const bob = o.bob || 0;
    const dir = o.dir || 1;
    const shrug = o.shrug || 0;
    const lean = o.lean || 0;
    Art.shadow(x, gy + s * 0.01, s * 0.28, 0.20);
    const hipY = gy - s * 0.40 + bob, shY = gy - s * 0.66 + bob, headCY = gy - s * 0.84 + bob, headR = s * 0.15;
    // 腿
    const step = o.step || 0;
    for (const [sd, a] of [[-1, 1.6], [1, 1.9]]) {
      const th = a + step * sd * 0.3;
      const kx = x + Math.cos(th) * s * 0.19, ky = hipY + Math.sin(th) * s * 0.19;
      Art.limb(x, hipY, th, s * 0.19, s * 0.085, '#3a3a52');
      Art.limb(kx, ky, th + 0.4, s * 0.18, s * 0.075, '#3a3a52');
      Art.circle(kx + Math.cos(th + 0.4) * s * 0.18, ky + Math.sin(th + 0.4) * s * 0.18, s * 0.05, o.shoe || '#ffffff');
    }
    // 身（背心）
    const tw = s * 0.22;
    ctx.beginPath();
    ctx.moveTo(x - tw / 2, shY);
    ctx.quadraticCurveTo(x - tw * 0.5, (shY + hipY) / 2, x - tw * 0.62, hipY);
    ctx.lineTo(x + tw * 0.62, hipY);
    ctx.quadraticCurveTo(x + tw * 0.5, (shY + hipY) / 2, x + tw / 2, shY);
    ctx.closePath();
    const bg = ctx.createLinearGradient(x - tw, 0, x + tw, 0);
    bg.addColorStop(0, Art.shade(o.body, 0.1)); bg.addColorStop(1, Art.shade(o.body, -0.12));
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 亮片
    ctx.fillStyle = 'rgba(255,255,255,.6)';
    for (let i = 0; i < 6; i++) {
      ctx.beginPath(); ctx.arc(x - tw * 0.35 + (i % 3) * tw * 0.35, shY + s * 0.06 + Math.floor(i / 3) * s * 0.07, s * 0.012, 0, _TAU); ctx.fill();
    }
    // 手臂
    const armL = shrug > 0 ? 3.5 : 2.1;
    const armR = shrug > 0 ? -0.5 : (dir > 0 ? 1.0 : 0.7);
    for (const [sd, a] of [[-1, armL], [1, armR]]) {
      const sx = x + sd * tw * 0.4, sy = shY + s * 0.02;
      const kx = sx + Math.cos(a) * s * 0.16, ky = sy + Math.sin(a) * s * 0.16;
      Art.limb(sx, sy, a, s * 0.16, s * 0.07, o.body);
      Art.limb(kx, ky, a + sd * 0.5, s * 0.15, s * 0.06, o.body);
      Art.circle(kx + Math.cos(a + sd * 0.5) * s * 0.15, ky + Math.sin(a + sd * 0.5) * s * 0.15, s * 0.045, o.head);
    }
    // 头
    ctx.save();
    ctx.translate(x, headCY); ctx.rotate(lean); ctx.translate(-x, -headCY);
    Art.circle(x, headCY, headR, o.head);
    // 彩发
    ctx.beginPath(); ctx.arc(x, headCY - headR * 0.1, headR * 1.02, Math.PI * 1.05, Math.PI * 1.95);
    ctx.quadraticCurveTo(x + headR * 0.9, headCY + headR * 0.2, x + headR * 0.7, headCY + headR * 0.4);
    ctx.lineTo(x - headR * 0.7, headCY + headR * 0.4);
    ctx.quadraticCurveTo(x - headR * 0.9, headCY + headR * 0.2, x - headR * 1.02, headCY - headR * 0.1);
    ctx.closePath(); ctx.fillStyle = o.hair; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8; ctx.stroke();
    // 头带
    ctx.strokeStyle = o.band; ctx.lineWidth = headR * 0.22;
    ctx.beginPath(); ctx.arc(x, headCY, headR * 0.92, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    // 脸（看向 dir）
    const lx = dir * headR * 0.08;
    if (o.mood === 'ouch') {
      ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.8;
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(x + sd * headR * 0.22 + lx - headR * 0.06, headCY - headR * 0.05); ctx.lineTo(x + sd * headR * 0.22 + lx + headR * 0.06, headCY + headR * 0.06); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + sd * headR * 0.22 + lx + headR * 0.06, headCY - headR * 0.05); ctx.lineTo(x + sd * headR * 0.22 + lx - headR * 0.06, headCY + headR * 0.06); ctx.stroke();
      }
    } else {
      for (const sd of [-1, 1]) {
        Art.circle(x + sd * headR * 0.30 + lx, headCY - headR * 0.02, headR * 0.07, ink);
        Art.circle(x + sd * headR * 0.30 + lx + headR * 0.02, headCY - headR * 0.05, headR * 0.02, '#fff');
      }
      if (o.sing) {
        ctx.beginPath(); ctx.ellipse(x + lx, headCY + headR * 0.4, headR * 0.12, headR * 0.14, 0, 0, _TAU);
        ctx.fillStyle = '#b3403f'; ctx.fill();
      } else {
        ctx.strokeStyle = ink; ctx.lineWidth = lw * 0.7;
        ctx.beginPath(); ctx.arc(x + lx, headCY + headR * 0.35, headR * 0.16, 0.2, Math.PI - 0.2); ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(255,140,130,.35)';
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(x + sd * headR * 0.52 + lx, headCY + headR * 0.22, headR * 0.12, headR * 0.07, 0, 0, _TAU); ctx.fill();
    }
    ctx.restore();
    return { headCY, headR };
  }

  return {
    id: 'dancer', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '舞者', subtitle: ['每拍跟着打基础舞步', '听到人声 cue 那一拍换方向并耸肩'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) { st.runtime = { dir: 1, turnT: -9, stepT: -9, poseHold: false, poseT: -9, ouch: 0, bits: [] }; },

    onCue(c, t, st) {
      if (c.tag === 'turn') playSfx('call');
      else if (c.tag === 'pose') playSfx('ding2');
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      if (c.tag === 'pose') { r.poseT = t; r.poseHold = false; if (g === 'perfect') playSfx('ding'); }
      else if (c.tag === 'turn') { r.dir *= -1; r.turnT = t; playSfx('zip'); if (g === 'perfect') playSfx('ding'); }
      else { r.stepT = t; playSfx('hat'); }
      r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.42 });
    },

    onHoldStart(c, g, t, st) { st.runtime.poseHold = true; },
    onHoldEnd(c, g, t, st) {
      st.runtime.poseHold = false;
      if (g === 'miss') { st.runtime.ouch = 0.6; playSfx('flag'); }
    },
    onMiss(c, t, st) { st.runtime.ouch = 0.55; st.runtime.poseHold = false; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.35);
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      const bs = st.beatSec;
      const stepPh = st.phase === 'playing' ? ((t - st.playStart) / bs) % 1 : 0;
      const turnP = (t - r.turnT) / 0.35;
      const shrug = (turnP >= 0 && turnP <= 1) ? Math.sin(turnP * Math.PI) : 0;
      const dir = r.dir;
      const poseActive = r.poseHold || (t - r.poseT >= 0 && t - r.poseT < 0.45);
      const poseFlash = poseActive && Math.sin(t * 18) > 0;
      const cx = W * 0.5;
      const bp = st.phase === 'playing' ? (t - st.playStart) / bs : 0;
      const zoom = 1 + (poseActive ? 0.04 : 0) + (bp >= 30 ? 0.05 : 0);

      // —— 夜空 + 后景观众剪影 ——
      const skyG = ctx.createLinearGradient(0, 0, 0, gy);
      skyG.addColorStop(0, '#1a1030'); skyG.addColorStop(0.6, '#3a2455'); skyG.addColorStop(1, '#5a2f6a');
      ctx.fillStyle = skyG; ctx.fillRect(0, 0, W, gy);
      // 顶灯架
      ctx.strokeStyle = 'rgba(20,14,30,.8)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, H * 0.05); ctx.lineTo(W, H * 0.05); ctx.stroke();
      const lampCols = ['#ff8fb1', '#ffd23f', '#5cc8e8'];
      for (let i = 0; i < 6; i++) {
        const lx = W * (0.10 + i * 0.16);
        // 灯体
        ctx.save();
        ctx.translate(lx, H * 0.05);
        ctx.rotate(Math.sin(t * 1.2 + i) * 0.5 + (i % 2 ? 0.5 : -0.5));
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-9, 16); ctx.lineTo(9, 16); ctx.closePath();
        ctx.fillStyle = '#2a1a35'; ctx.fill();
        const lc = lampCols[i % 3];
        ctx.fillStyle = lc; ctx.globalAlpha = 0.85;
        ctx.fillRect(-7, 14, 14, 8);
        ctx.globalAlpha = 1;
        ctx.restore();
        // 光锥
        const beamG = ctx.createLinearGradient(lx, H * 0.06, lx, gy);
        beamG.addColorStop(0, lampCols[i % 3] + '55'); beamG.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = beamG;
        ctx.beginPath();
        const a = Math.sin(t * 1.2 + i) * 0.5 + (i % 2 ? 0.5 : -0.5);
        ctx.moveTo(lx, H * 0.06);
        ctx.lineTo(lx + Math.sin(a) * H * 0.10 - W * 0.05, gy);
        ctx.lineTo(lx + Math.sin(a) * H * 0.10 + W * 0.05, gy);
        ctx.closePath(); ctx.fill();
      }
      // 后景观众（剪影 + 手）
      for (let i = 0; i < 14; i++) {
        const vx = W * (0.02 + i * 0.072), vh = H * (0.05 + ((i * 7) % 3) * 0.012);
        const vy = gy - H * 0.02;
        const wave = Math.sin(t * 3 + i * 1.3) * 3;
        ctx.fillStyle = '#120a20';
        ctx.beginPath(); ctx.arc(vx, vy - vh, vh * 0.5, 0, _TAU); ctx.fill();
        ctx.fillRect(vx - vh * 0.5, vy - vh * 0.5, vh, vh * 0.5);
        // 举手
        ctx.strokeStyle = '#120a20'; ctx.lineWidth = vh * 0.16; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(vx + vh * 0.3, vy - vh * 0.5); ctx.lineTo(vx + vh * 0.5, vy - vh * 1.1 + wave); ctx.stroke();
        ctx.lineCap = 'butt';
        // 荧光棒
        ctx.fillStyle = lampCols[i % 3];
        ctx.beginPath(); ctx.arc(vx + vh * 0.5, vy - vh * 1.1 + wave, vh * 0.10, 0, _TAU); ctx.fill();
      }
      // 舞台地板（透视）
      const fg = ctx.createLinearGradient(0, gy - H * 0.02, 0, H);
      fg.addColorStop(0, '#5a2f6a'); fg.addColorStop(0.5, '#3a1a4a'); fg.addColorStop(1, '#22102e');
      ctx.fillStyle = fg; ctx.fillRect(0, gy - H * 0.02, W, H - gy + H * 0.02);
      // 舞台前缘亮线
      ctx.fillStyle = 'rgba(255,180,220,.3)'; ctx.fillRect(0, gy - H * 0.02, W, 3);
      // 地板格纹
      ctx.save();
      ctx.beginPath(); ctx.rect(0, gy - H * 0.02, W, H - gy + H * 0.02); ctx.clip();
      ctx.strokeStyle = 'rgba(255,180,220,.10)'; ctx.lineWidth = 1.6;
      for (let i = 0; i < 6; i++) {
        const q = (i + 0.5) / 6;
        ctx.beginPath(); ctx.moveTo(cx + (q - 0.5) * W * 0.4, gy - H * 0.02); ctx.lineTo(cx + (q - 0.5) * W * 2.4, H); ctx.stroke();
      }
      ctx.restore();
      // 地板反光
      ctx.save(); ctx.globalAlpha = 0.10;
      ctx.fillStyle = '#ff8fb1';
      for (let i = 0; i < 5; i++) {
        ctx.fillRect(W * (0.15 + i * 0.18), gy + H * 0.02, W * 0.02, H * 0.06);
      }
      ctx.restore();

      Art.camera(zoom, cx, gy - H * 0.25, () => {
        // —— 伴舞一排（后排，你是左二，红头带高亮）——
        const s = H * 0.32;
        const back = [
          { x: W * 0.16, body: '#8fc8f2', hair: '#f2a0c0', band: '#5cc8e8', head: '#ffd9b0' },
          { x: W * 0.34, body: '#e8503a', hair: '#4a3222', band: '#ff87b5', head: '#ffd9b0', you: true },
          { x: W * 0.66, body: '#8fd18f', hair: '#8fc8f2', band: '#8fd18f', head: '#ffd9b0' },
          { x: W * 0.84, body: '#c99ae0', hair: '#ffd9b0', band: '#ffd23f', head: '#ffd9b0' },
        ];
        const backBob = Math.abs(Math.sin(stepPh * Math.PI)) * H * 0.02;
        for (const d of back) {
          dancer(d.x, gy - H * 0.02 - backBob, s * 0.88, {
            body: d.body, hair: d.hair, band: d.band, head: d.head,
            dir: dir, shrug: shrug * 0.6, step: Math.sin(stepPh * Math.PI * 2) * 0.5,
            mood: d.you && r.ouch > 0 ? 'ouch' : 'flat',
            sing: d.you && poseFlash,
          });
        }
        // 你 标签
        const youBob = backBob;
        ctx.font = `bold ${Math.round(H * 0.032)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, H * 0.007); ctx.strokeStyle = 'rgba(30,15,40,.75)';
        ctx.strokeText('你', W * 0.34, gy - H * 0.02 - s * 0.88 * 1.18 - youBob); ctx.fillStyle = '#fff';
        ctx.fillText('你', W * 0.34, gy - H * 0.02 - s * 0.88 * 1.18 - youBob);
        // 你 脚下光圈
        if (poseActive || shrug > 0) {
          ctx.strokeStyle = poseFlash ? '#fff' : '#ffe066'; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.ellipse(W * 0.34, gy - H * 0.005, s * 0.55, s * 0.14, 0, 0, _TAU); ctx.stroke();
        }
        // —— 偶像（最前，黄裙 + 星星）——
        const idolBob = Math.abs(Math.sin(stepPh * Math.PI)) * H * 0.03;
        dancer(cx, gy + H * 0.02 - idolBob, s * 1.18, {
          body: '#ffcf3f', hair: '#ff87b5', band: '#ff87b5', head: '#ffd9b0',
          dir: dir, shrug: shrug * 0.5, step: Math.sin(stepPh * Math.PI * 2) * 0.5,
          mood: 'flat', sing: true,
        });
        Art.star(cx, gy - s * 1.40 - idolBob, H * 0.03, '#ffe066');
        // 换方向箭头
        if (r.turnT >= 0 && t - r.turnT < 0.5) {
          ctx.fillStyle = '#ffe066';
          ctx.font = `bold ${Math.round(H * 0.07)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, H * 0.010); ctx.strokeStyle = 'rgba(30,15,40,.8)';
          ctx.strokeText(dir > 0 ? '→' : '←', cx, H * 0.16);
          ctx.fillText(dir > 0 ? '→' : '←', cx, H * 0.16);
        }
        for (const f of r.bits) {
          const p = (t - f.t) / 0.35;
          ctx.globalAlpha = 1 - p;
          Art.ring(f.x, f.y, H * 0.05 + p * H * 0.08, '#ffe066', 3);
          ctx.globalAlpha = 1;
        }
      });
    },
  };
})();

(function () {
  const lv = getLevel('dancer');
  if (lv) lv.impl = makeRH(KitDancer);
  globalThis.KitDancer = KitDancer;
})();
