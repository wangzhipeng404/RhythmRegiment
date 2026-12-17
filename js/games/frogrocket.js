//  2-1 呱呱火箭 Ribbit Rocket
//  池塘上方挂着一只「青蛙国王」：它张嘴吐下伙伴青蛙，小蛙落到你的荷叶上，
//  落定那一拍点击把它弹上天。你是画面中央荷叶上系红围巾的青蛙。
//  国王张嘴 = 青蛙要来了；快段镜头会慢慢推近。
const KitFrogrocket = (function () {
  const BPM = 112, BS = 60 / BPM;
  const PRE = 1.5 * BS;
  const P = [];
  for (let b = 2; b <= 28; b += 2) P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'frog' });
  for (let b = 30; b <= 37; b += 1) P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'frog' });

  const SONG = [];
  [[0, 4], [1, 7], [2, 9], [3, 7], [4, 5], [5, 4], [6, 2], [7, 4],
   [8, 4], [9, 7], [10, 9], [11, 12], [12, 9], [13, 7], [14, 5], [15, 7],
   [16, 4], [17, 7], [18, 9], [19, 7], [20, 5], [21, 4], [22, 2], [23, 4],
   [24, 7], [25, 9], [26, 12], [27, 9], [28, 7], [29, 9], [30, 7], [31, 5],
   [32, 4], [33, 5], [34, 7], [35, 9], [36, 7], [37, 4], [38, 2], [39, 0]]
    .forEach(([b, n]) => SONG.push({ b, n }));
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;
  const PADX = () => W * 0.50, PADY = () => H * 0.80;
  const MOUTHX = () => W * 0.50, MOUTHY = () => H * 0.10;

  // 小青蛙（正面坐姿）：眼包在头顶，宽嘴笑，白肚皮
  function frogArt(x, y, s, o) {
    o = o || {};
    const col = o.col || '#6fc44f';
    const dk = _shade(col, -0.16);
    const belly = o.belly || '#ddf3aa';
    const sq = o.squash || 0;
    const ry = 1 - sq * 0.32;
    // 后腿（蹲坐的大腿）
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(x + sd * s * 0.40, y - s * 0.12 * ry, s * 0.20, s * 0.15 * ry, sd * 0.32, 0, _TAU);
      ctx.fillStyle = dk; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, s * 0.022); ctx.stroke();
    }
    // 身体 + 头（一体色块：先填后描上半弧）
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.34 * ry, s * 0.46, s * 0.34 * ry, 0, 0, _TAU);
    ctx.fillStyle = col; ctx.fill();
    const headCY = y - s * 0.62 * ry, headR = s * 0.34;
    ctx.beginPath(); ctx.arc(x, headCY, headR, 0, _TAU);
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, s * 0.024);
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.34 * ry, s * 0.46, s * 0.34 * ry, 0, Math.PI * 0.62, Math.PI * 2 - Math.PI * 0.62); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, headCY, headR, Math.PI * 0.98, Math.PI * 2.02); ctx.stroke();
    // 肚皮
    ctx.beginPath(); ctx.ellipse(x, y - s * 0.26 * ry, s * 0.30, s * 0.22 * ry, 0, 0, _TAU);
    ctx.fillStyle = belly; ctx.fill();
    // 背斑点
    ctx.fillStyle = 'rgba(38,110,44,.26)';
    ctx.beginPath(); ctx.ellipse(x - s * 0.27, y - s * 0.50 * ry, s * 0.075, s * 0.050, -0.5, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + s * 0.25, y - s * 0.53 * ry, s * 0.060, s * 0.045, 0.4, 0, _TAU); ctx.fill();
    // 前脚（搭在肚前）
    ctx.strokeStyle = dk; ctx.lineWidth = Math.max(2, s * 0.045); ctx.lineCap = 'round';
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + sd * s * 0.26, y - s * 0.34 * ry);
      ctx.quadraticCurveTo(x + sd * s * 0.34, y - s * 0.16 * ry, x + sd * s * 0.24, y - s * 0.04);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    // 眼包（头顶两个凸起）
    for (const sd of [-1, 1]) {
      const ex = x + sd * s * 0.20, ey = headCY - headR * 0.82;
      ctx.beginPath(); ctx.arc(ex, ey, s * 0.155, 0, _TAU);
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, s * 0.022); ctx.stroke();
      if (o.mood === 'ouch') {
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, s * 0.035);
        ctx.beginPath();
        ctx.moveTo(ex - s * 0.07, ey - s * 0.07); ctx.lineTo(ex + s * 0.07, ey + s * 0.07);
        ctx.moveTo(ex + s * 0.07, ey - s * 0.07); ctx.lineTo(ex - s * 0.07, ey + s * 0.07);
        ctx.stroke();
      } else {
        Art.circle(ex, ey, s * 0.095, '#ffffff');
        ctx.strokeStyle = 'rgba(35,33,43,.55)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(ex, ey, s * 0.095, 0, _TAU); ctx.stroke();
        Art.circle(ex + sd * s * 0.012, ey + s * 0.012, s * 0.052, INK);
        Art.circle(ex + sd * s * 0.030, ey - s * 0.020, s * 0.016, '#ffffff');
      }
    }
    // 嘴
    if (o.open) {
      ctx.beginPath(); ctx.ellipse(x, y - s * 0.42 * ry, s * 0.155, s * 0.095 * ry, 0, 0, _TAU);
      ctx.fillStyle = '#7c2e3e'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, s * 0.02); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, y - s * 0.375 * ry, s * 0.075, s * 0.04, 0, 0, _TAU);
      ctx.fillStyle = '#ff9fb0'; ctx.fill();
    } else {
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, s * 0.030);
      ctx.beginPath(); ctx.arc(x, y - s * 0.52 * ry, s * 0.24, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke();
    }
    // 红围巾（玩家）
    if (o.player) {
      ctx.strokeStyle = '#e8503a'; ctx.lineWidth = Math.max(3, s * 0.075); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(x, y - s * 0.44 * ry, s * 0.28, Math.PI * 0.88, Math.PI * 2.12); ctx.stroke();
      ctx.lineCap = 'butt';
      // 飘起的围巾尾
      const flap = Math.sin((o.t || 0) * 3.2) * 0.18;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.26, y - s * 0.42 * ry);
      ctx.quadraticCurveTo(x - s * 0.42, y - s * 0.36 * ry + flap * s, x - s * 0.47, y - s * 0.30 * ry - flap * s * 0.6);
      ctx.strokeStyle = '#e8503a'; ctx.lineWidth = Math.max(2.5, s * 0.055); ctx.stroke();
    }
    // 腮红
    ctx.fillStyle = 'rgba(255,120,120,.28)';
    ctx.beginPath(); ctx.ellipse(x - s * 0.245, y - s * 0.545 * ry, s * 0.065, s * 0.042, 0, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + s * 0.245, y - s * 0.545 * ry, s * 0.065, s * 0.042, 0, 0, _TAU); ctx.fill();
  }

  // 天空中的大青蛙国王：从画面顶部探下头，张嘴=放青蛙。
  // 体型压到顶部一条带里，眼包、鼻孔、下巴都留在画面内，便于读动作。
  function kingFrog(open, t) {
    const cx = W * 0.5, r = H * 0.20;
    const cy = -r * 0.18;
    const col = '#57b64a';
    // 头
    ctx.beginPath(); ctx.ellipse(cx, cy, r, r * 1.02, 0, 0, _TAU);
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.8; ctx.stroke();
    // 眼包
    for (const sd of [-1, 1]) {
      const ex = cx + sd * r * 0.62, ey = cy + r * 0.30;
      ctx.beginPath(); ctx.arc(ex, ey, r * 0.205, 0, _TAU);
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
      Art.circle(ex, ey + r * 0.03, r * 0.095, '#ffffff');
      ctx.strokeStyle = 'rgba(35,33,43,.5)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(ex, ey + r * 0.03, r * 0.095, 0, _TAU); ctx.stroke();
      Art.circle(ex + sd * r * 0.012, ey + r * 0.05, r * 0.052, INK);
      Art.circle(ex + sd * r * 0.030, ey + r * 0.015, r * 0.016, '#ffffff');
    }
    // 鼻孔
    Art.circle(cx - r * 0.13, cy + r * 0.42, r * 0.020, 'rgba(28,68,28,.65)');
    Art.circle(cx + r * 0.13, cy + r * 0.42, r * 0.020, 'rgba(28,68,28,.65)');
    // 嘴（向下张开）
    const mh = r * (0.05 + 0.30 * open);
    ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.72, r * 0.58, mh + r * 0.030, 0, 0, _TAU);
    ctx.fillStyle = '#3f7d38'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    if (open > 0.06) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.72, r * 0.58, mh + r * 0.030, 0, 0, _TAU); ctx.clip();
      ctx.fillStyle = '#7c2e3e';
      ctx.beginPath(); ctx.ellipse(cx, cy + r * (0.80 + 0.16 * open), r * 0.50, mh, 0, 0, _TAU); ctx.fill();
      // 舌头
      ctx.fillStyle = '#ff8fa8';
      ctx.beginPath(); ctx.ellipse(cx, cy + r * (0.94 + 0.10 * open), r * 0.24, mh * 0.42, 0, 0, _TAU); ctx.fill();
      ctx.restore();
    }
    // 下巴高光（让「探下来的头」有体积感）
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx - r * 0.30, cy + r * 0.55, r * 0.16, r * 0.08, -0.4, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
    // 王冠（顶被切掉，只露出帽檐的尖）
    const cw = r * 0.52, cyy = cy + r * 0.02;
    ctx.beginPath();
    ctx.moveTo(cx - cw, cyy);
    ctx.lineTo(cx - cw * 0.62, cyy - r * 0.26);
    ctx.lineTo(cx - cw * 0.28, cyy - r * 0.06);
    ctx.lineTo(cx, cyy - r * 0.34);
    ctx.lineTo(cx + cw * 0.28, cyy - r * 0.06);
    ctx.lineTo(cx + cw * 0.62, cyy - r * 0.26);
    ctx.lineTo(cx + cw, cyy);
    ctx.closePath();
    ctx.fillStyle = '#ffd23f'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }

  function lotusPad(x, y, r, wob) {
    if (wob) {
      const k = Math.min(1, wob);
      Art.ring(x, y, r * (0.9 + k * 0.5), `rgba(255,255,255,${0.4 * (1 - k)})`, 3);
    }
    const ry = r * 0.30;
    ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, _TAU);
    ctx.fillStyle = '#4f9e4a'; ctx.fill();
    ctx.strokeStyle = 'rgba(24,64,34,.55)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y - r * 0.03, r * 0.86, ry * 0.80, 0, 0, _TAU);
    ctx.fillStyle = '#6bbf59'; ctx.fill();
    // 缺口
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r * 0.90, y - ry * 0.16); ctx.lineTo(x + r * 0.66, y + ry * 0.80); ctx.closePath();
    ctx.fillStyle = '#8fd3e2'; ctx.fill();
    // 叶脉
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(x - r * 0.14, y - ry * 0.20, r * 0.55, ry * 0.5, 0, Math.PI * 1.05, Math.PI * 1.75); ctx.stroke();
  }

  return {
    id: 'frogrocket', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '呱呱火箭', subtitle: ['青蛙国王从天上吐下伙伴', '落入荷叶的下一拍把它弹回天上'],
    perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,

    onStart(st) { st.runtime = { ouch: 0, launch: [], splash: [], bits: [] }; },

    onCue(c, t, st) { playSfx('whoosh'); },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.launch.push({ t, tad: c.tag === 'tad' });
      playSfx('boing'); playSfx('zip');
      if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: PADX(), y: PADY() - H * 0.06 });
    },

    onMiss(c, t, st) {
      st.runtime.ouch = 0.6;
      st.runtime.splash.push({ t });
      playSfx('splash'); playSfx('flag');
    },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.launch = r.launch.filter(f => t - f.t < 0.55);
      r.splash = r.splash.filter(f => t - f.t < 0.6);
      r.bits = r.bits.filter(f => t - f.t < 0.4);
    },

    draw(ctx, st, t) {
      const gy = GY(), px = PADX(), py = PADY();
      Art.backdrop('#dff4fb', '#bfeaef', H * 0.44, '#7ec7dd');
      const r = st.runtime;
      const bs = st.beatSec;
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / bs : t * 0.8;
      const bob = Math.sin(beatPh * Math.PI * 2) * H * 0.006;

      // 国王张嘴：临近的青蛙越近开得越大（天然的预警）
      let kingOpen = 0.06 + Math.sin(t * 1.5) * 0.03;
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;
          if (k >= 0 && k <= 1) kingOpen = Math.max(kingOpen, 0.16 + (1 - k) * 0.84);
        }
      }

      // 快段镜头推近
      const bp = st.phase === 'playing' ? (t - st.playStart) / bs : -1;
      const zoom = bp >= 30 ? 1 + Math.min(0.14, (bp - 30) * 0.03) : 1;
      const fx = PADX(), fy = PADY() - H * 0.16;

      Art.camera(zoom, fx, fy, () => {
        kingFrog(kingOpen, t);
        // 荷叶（主荷叶 + 左右同伴位）
        lotusPad(px, py + bob, H * 0.155, r.splash.length ? (t - r.splash[0].t) / 0.6 : 0);
        lotusPad(px - W * 0.30, py + H * 0.05 + bob * 0.6, H * 0.085);
        lotusPad(px + W * 0.31, py + H * 0.04 + bob * 0.7, H * 0.09);

        // 落下的青蛙（从国王嘴里）
        if (st.phase === 'playing') {
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            if (t < c.t - c.pre || t > c.t + 0.08) continue;
            const p = Math.max(0, Math.min(1, (t - (c.t - c.pre)) / c.pre));
            const s = (c.tag === 'tad' ? H * 0.09 : H * 0.15);
            const landY = py - H * 0.075;
            const y = MOUTHY() + (landY - MOUTHY()) * Math.pow(p, 1.8);
            const x = MOUTHX() + Math.sin(p * 5 + c.beat) * W * 0.04 * (1 - p * 0.6);
            const squash = p > 0.93 ? (p - 0.93) / 0.07 * 0.6 : 0;
            frogArt(x, y, s, { open: p > 0.90, col: c.tag === 'tad' ? '#8ad06a' : '#6fc44f', squash });
          }
        }

        // 弹飞的青蛙 + 尾迹
        for (const f of r.launch) {
          const p = (t - f.t) / 0.55;
          if (p < 0 || p > 1) continue;
          const s = (f.tad ? H * 0.09 : H * 0.15);
          const y = py - H * 0.075 - p * H * 0.95;
          frogArt(px, y, s, { open: true, mood: 'ouch' });
          ctx.globalAlpha = 0.8 * (1 - p);
          ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, s * 0.06); ctx.lineCap = 'round';
          for (let i = 0; i < 3; i++) {
            const off = (i - 1) * s * 0.28;
            ctx.beginPath(); ctx.moveTo(px + off, y + H * 0.10); ctx.lineTo(px + off, y + H * 0.10 + H * 0.09 * (1 - p * 0.5)); ctx.stroke();
          }
          ctx.lineCap = 'butt';
          ctx.globalAlpha = 1;
        }

        // 落水
        for (const f of r.splash) {
          const p = (t - f.t) / 0.6;
          ctx.globalAlpha = 1 - p;
          for (let i = 0; i < 6; i++) {
            const a = -Math.PI / 2 + (i - 2.5) * 0.42;
            Art.circle(px + Math.cos(a) * p * H * 0.18, py - H * 0.02 + Math.sin(a) * p * H * 0.20, H * 0.015, '#c8eeff');
          }
          ctx.globalAlpha = 1;
        }

        // 命中光圈
        for (const f of r.bits) {
          const p = (t - f.t) / 0.4;
          ctx.globalAlpha = 1 - p;
          Art.ring(f.x, f.y, H * 0.05 + p * H * 0.10, '#ffe066', 4);
          ctx.globalAlpha = 1;
        }

        // 你（红围巾青蛙）常驻在主荷叶上；只有判定失败时才露懊恼脸
        const playerSquash = 0.06 + Math.sin(beatPh * Math.PI * 2) * 0.04;
        frogArt(px, py + bob - H * 0.012, H * 0.15, {
          player: true, open: false, squash: Math.max(0, playerSquash),
          mood: r.ouch > 0 ? 'ouch' : 'happy', t,
        });

        // 名字标签
        const label = (txt, x, y, fs, col) => {
          ctx.font = `bold ${fs}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, fs * 0.22); ctx.strokeStyle = 'rgba(35,33,43,.55)';
          ctx.strokeText(txt, x, y);
          ctx.fillStyle = col; ctx.fillText(txt, x, y);
        };
        label('你', px + H * 0.02, py - H * 0.19 + bob, Math.round(H * 0.034), r.ouch > 0 ? '#ff8f8f' : '#ffffff');
      });
    },
  };
})();

(function () {
  const lv = getLevel('frogrocket');
  if (lv) lv.impl = makeRH(KitFrogrocket);
  globalThis.KitFrogrocket = KitFrogrocket;
})();
