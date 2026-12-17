//  1-2 雨伞 Umbrella（カサパホーマー）
//  白蛋身 + 黄圆脑袋的撑伞人排成一排，你站在最右边第四个。
//  拍点上按住＝开伞，拍点上松手＝收伞；旁边三人提前一拍做给你看。
//  全员齐奏时镜头推近；舞台是雨中的欧陆街角（遮阳篷、红绿灯、湿地面反光）。
const KitUmbrella = (function () {
  const BPM = 100;
  const P = [];
  [[0, 2], [4, 3], [9, 2], [13, 2], [17, 3], [22, 2], [26, 2], [30, 3]]
    .forEach(([b, d]) => P.push({ beat: b, kind: 'hold', dur: d, pre: 0.6 }));

  const SONG = [];
  [[0, 4], [1, 5], [2, 7], [3, 5], [4, 4], [6, 2], [8, 4], [9, 5], [10, 7], [11, 9],
   [12, 7], [14, 5], [16, 4], [17, 5], [18, 7], [19, 5], [20, 4], [22, 2], [24, 4],
   [25, 5], [26, 7], [27, 9], [28, 7], [30, 5], [32, 4]].forEach(([b, n]) => SONG.push({ b, n }));
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;
  const XS = [0.16, 0.37, 0.58, 0.79];               // 三个同伴 + 玩家（最右）
  const COL = ['#f2913b', '#ef7fae', '#67c15e', '#4f9be0'];

  // 伞：k = 开合进度（0 收起 / 1 全开）
  function umbrellaArt(x, gy, s, k, col) {
    const apexY = gy - s * 1.50;
    // 伞杆
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = Math.max(2, s * 0.02);
    ctx.beginPath(); ctx.moveTo(x, gy - s * 0.55); ctx.lineTo(x, apexY); ctx.stroke();
    if (k < 0.30) {
      // 收起的伞（收拢的锥形）
      ctx.beginPath();
      ctx.moveTo(x, apexY - s * 0.05);
      ctx.quadraticCurveTo(x + s * 0.06, apexY + s * 0.10, x + s * 0.032, apexY + s * 0.26);
      ctx.lineTo(x - s * 0.032, apexY + s * 0.26);
      ctx.quadraticCurveTo(x - s * 0.06, apexY + s * 0.10, x, apexY - s * 0.05);
      ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      Art.circle(x, apexY - s * 0.07, s * 0.026, '#8a5a2b');
      return;
    }
    const rx = s * (0.16 + 0.38 * k), ry = s * (0.05 + 0.25 * k);
    // 伞面：椭圆顶 + 三段波浪底边
    ctx.beginPath();
    ctx.moveTo(x - rx, apexY);
    ctx.ellipse(x, apexY, rx, ry, 0, Math.PI, 0);
    const n = 3;
    for (let i = 0; i < n; i++) {
      const x0 = x + rx - 2 * rx * i / n;
      const x1 = x + rx - 2 * rx * (i + 1) / n;
      ctx.quadraticCurveTo((x0 + x1) / 2, apexY + ry * 0.72, x1, apexY);
    }
    ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    // 伞骨
    ctx.strokeStyle = 'rgba(35,33,43,.32)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) {
      const bx = x - rx + 2 * rx * i / 3;
      ctx.beginPath(); ctx.moveTo(x, apexY - ry * 0.88); ctx.lineTo(bx, apexY); ctx.stroke();
    }
    // 高光
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x - rx * 0.25, apexY - ry * 0.25, rx * 0.34, ry * 0.42, -0.35, Math.PI * 1.05, Math.PI * 1.55);
    ctx.stroke();
    Art.circle(x, apexY - ry * 0.98, s * 0.028, '#8a5a2b');
  }

  // カサパホーマー：白蛋身 + 黄圆脑袋，两手把伞杆举在胸前
  function homey(x, gy, s, o) {
    const col = o.col, mood = o.mood || 'happy';
    const bob = o.bob || 0;
    const y = gy - bob;
    Art.shadow(x, gy + s * 0.012, s * 0.25, 0.17);
    umbrellaArt(x, y, s, o.open, col);
    // 脚
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(x + sd * s * 0.10, y - s * 0.035, s * 0.075, s * 0.045, 0, 0, _TAU);
      ctx.fillStyle = '#f2b632'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
    // 蛋形白身
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.96);
    ctx.bezierCurveTo(x + s * 0.185, y - s * 0.93, x + s * 0.26, y - s * 0.58, x + s * 0.24, y - s * 0.36);
    ctx.bezierCurveTo(x + s * 0.22, y - s * 0.10, x + s * 0.14, y - s * 0.02, x, y - s * 0.02);
    ctx.bezierCurveTo(x - s * 0.14, y - s * 0.02, x - s * 0.22, y - s * 0.10, x - s * 0.24, y - s * 0.36);
    ctx.bezierCurveTo(x - s * 0.26, y - s * 0.58, x - s * 0.185, y - s * 0.93, x, y - s * 0.96);
    ctx.closePath();
    const bg = ctx.createLinearGradient(x - s * 0.24, 0, x + s * 0.24, 0);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.62, '#fbf8f1'); bg.addColorStop(1, '#e4e0d5');
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, s * 0.014); ctx.stroke();
    // 举伞的手臂（两手合到胸前伞杆）
    for (const sd of [-1, 1]) {
      const ax = x + sd * s * 0.19, ay = y - s * 0.62;
      const hx = x + sd * s * 0.045, hy = y - s * 0.94;
      Art.limb(ax, ay, Math.atan2(hy - ay, hx - ax), Math.hypot(hx - ax, hy - ay), s * 0.055, '#fdfbf5');
      ctx.beginPath(); ctx.arc(hx, hy, s * 0.04, 0, _TAU);
      ctx.fillStyle = '#fdfbf5'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    }
    // 黄脑袋
    const hy = y - s * 1.10, hr = s * 0.155;
    Art.circle(x, hy, hr, '#ffd94a');
    if (mood === 'ouch' || mood === 'flat') {
      ctx.fillStyle = INK;
      for (const dx of [-0.058, 0.058]) {
        ctx.beginPath(); ctx.ellipse(x + s * dx, hy - s * 0.005, s * 0.013, s * 0.020, 0, 0, _TAU); ctx.fill();
      }
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, s * 0.010);
      if (mood === 'ouch') {
        ctx.beginPath(); ctx.arc(x, hy + s * 0.078, s * 0.026, 1.15 * Math.PI, 1.85 * Math.PI); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(x - s * 0.030, hy + s * 0.062); ctx.lineTo(x + s * 0.030, hy + s * 0.062); ctx.stroke();
      }
    } else {
      ctx.fillStyle = INK;
      for (const dx of [-0.058, 0.058]) {
        ctx.beginPath(); ctx.ellipse(x + s * dx, hy - s * 0.006, s * 0.016, s * 0.026, 0, 0, _TAU); ctx.fill();
      }
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, s * 0.010);
      ctx.beginPath(); ctx.arc(x, hy + s * 0.030, s * 0.032, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      ctx.fillStyle = 'rgba(255,140,150,.30)';
      ctx.beginPath(); ctx.ellipse(x - s * 0.095, hy + s * 0.045, s * 0.020, s * 0.012, 0, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + s * 0.095, hy + s * 0.045, s * 0.020, s * 0.012, 0, 0, _TAU); ctx.fill();
    }
    // 淋湿的水珠
    if (o.wet) {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.ellipse(x + (i - 1) * s * 0.14, y - s * (0.30 + i * 0.10), s * 0.028, s * 0.040, 0, 0, _TAU);
        ctx.fillStyle = '#7fc8f0'; ctx.fill();
        ctx.strokeStyle = 'rgba(35,33,43,.35)'; ctx.lineWidth = 1.2; ctx.stroke();
      }
    }
  }

  return {
    id: 'umbrella', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '雨伞', subtitle: ['拍点上按住＝开伞，拍点上松手＝收伞', '旁边三人会提前一拍做给你看'],
    perfectWin: 0.09, goodWin: 0.18, missReach: 0.30,

    onStart(st) { st.runtime = { npcOpen: false, npcAmt: 0, openAmt: 0, camE: 0, ouch: 0, wet: 0, marks: {} }; },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.wet > 0) r.wet -= dt;
      if (st.phase !== 'playing') return;
      const bs = st.beatSec;
      st.cues.forEach((c, i) => {
        const m = r.marks[i] || (r.marks[i] = {});
        if (!m.o && t >= c.t - bs) { m.o = true; r.npcOpen = true; playSfx('whoosh'); }
        if (!m.c && t >= c.endT - bs) { m.c = true; r.npcOpen = false; playSfx('zip'); }
      });
    },

    onHoldStart(c, g, t, st) { playSfx('whoosh'); },
    onHoldEnd(c, g, t, st) {
      if (g === 'miss') { st.runtime.ouch = 0.6; st.runtime.wet = 1.2; playSfx('splash'); playSfx('flag'); }
      else { playSfx('zip'); if (g === 'perfect') playSfx('ding'); }
    },
    onMiss(c, t, st) { st.runtime.ouch = 0.7; st.runtime.wet = 1.4; playSfx('splash'); playSfx('flag'); },

    draw(ctx, st, t) {
      const gy = GY(), s = H * 0.30, ps = H * 0.32;
      const r = st.runtime;
      const open = !!(st.hold && st.hold.cue);
      const curCue = st.phase === 'playing'
        ? st.cues.find(c => !c.judged && t >= c.t - st.beatSec * 1.2 && t <= c.endT + st.beatSec * 0.2)
        : null;
      const unison = !!(curCue && curCue.tag === 'unison');
      r.openAmt += ((open ? 1 : 0) - r.openAmt) * 0.20;
      r.npcAmt += ((r.npcOpen ? 1 : 0) - r.npcAmt) * 0.16;
      r.camE += ((unison ? 1 : 0) - r.camE) * 0.07;
      const px = W * XS[3];
      Art.camera(1 + r.camE * 0.10, W * 0.56, H * 0.42, () => {
        Art.backdrop('#8fa6bd', '#5d7288', gy, '#4a5a6a');
        // 雨（开着的伞面挡雨）
        const shelters = [];
        if (r.openAmt > 0.5) shelters.push({ cx: px, r: ps * 0.56, top: gy - ps * 1.52 });
        if (r.npcAmt > 0.5) for (let i = 0; i < 3; i++) shelters.push({ cx: W * XS[i], r: s * 0.56, top: gy - s * 1.52 });
        ctx.strokeStyle = 'rgba(200,225,245,.55)'; ctx.lineWidth = 2;
        for (let i = 0; i < 46; i++) {
          const x = (i * 97) % W;
          const yy = ((t * H * 1.1 + i * 53) % (gy + H * 0.1));
          if (shelters.some(sh => Math.abs(x - sh.cx) < sh.r && yy > sh.top)) continue;
          ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x - 3, yy + H * 0.035); ctx.stroke();
        }
        // 三个同伴
        for (let i = 0; i < 3; i++) {
          homey(W * XS[i], gy, s, {
            open: (unison && open) ? r.openAmt : r.npcAmt,
            col: COL[i], mood: r.ouch > 0 ? 'flat' : 'happy',
          });
          if (r.ouch > 0) {
            ctx.fillStyle = 'rgba(40,40,50,.7)';
            ctx.font = `bold ${Math.round(H * 0.035)}px sans-serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('…', W * XS[i] - s * 0.46, gy - s * 1.06);
          }
        }
        // 玩家
        homey(px, gy, ps, { open: r.openAmt, col: COL[3], mood: r.ouch > 0 ? 'ouch' : 'happy', wet: r.wet > 0 });
      });
      // 玩家标签
      ctx.font = `bold ${Math.round(H * 0.036)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(35,33,43,.65)';
      ctx.strokeText('你', px, gy - ps * 2.02);
      ctx.fillStyle = '#fff';
      ctx.fillText('你', px, gy - ps * 2.02);
      // 开/收提示
      if (st.phase === 'playing') {
        const c = curCue;
        if (c) {
          const nearOpen = Math.abs(t - c.t) < st.beatSec * 0.9;
          let txt = open ? '到拍点松手收伞' : (nearOpen ? '按住开伞！' : '准备…');
          if (unison && open) txt = '齐奏！到拍点一起收伞';
          ctx.fillStyle = unison ? '#ffe066' : 'rgba(255,255,255,.85)';
          ctx.font = `bold ${Math.round(H * 0.032)}px sans-serif`;
          ctx.fillText(txt, W * 0.5, H * 0.14);
        }
        if (unison) {
          ctx.fillStyle = 'rgba(255,224,102,.9)';
          ctx.font = `bold ${Math.round(H * 0.05)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('全 员 齐 奏', W * 0.5, H * 0.22);
        }
      }
    },
  };
})();

(function () {
  const lv = getLevel('umbrella');
  if (lv) lv.impl = makeRH(KitUmbrella);
  globalThis.KitUmbrella = KitUmbrella;
})();
