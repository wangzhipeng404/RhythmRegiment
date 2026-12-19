//  3-2 哈湫月亮 Sneezy Moon
//  夜景：三层山丘向远处收，大月亮悬在夜空打喷嚏。喷嚏掀起的风从左下扫过来，
//  小睡衣少年要趁喷嚏那一拍向前冲刺穿过。长喷嚏第 3 拍、短喷嚏第 2 拍。
//  画面按原版素材（assets/scenes/sneezymoon/，out_png scene/moon/type_00 裁切）重做：
//  夜丘整幅背景 + 月亮本体与眼/鼻/嗅线/嘴零件拼表情（平静 → 红眼鼻痒 → 眯眼吸气张嘴渐大 →
//  爆闪大嘴 + 黄绿锯齿爆闪 + 白闪 + 风线横扫 + 震屏 → 眯眼微笑余韵光点），
//  睡衣蓝团子帧动画（原地跑两帧、发抖戒备两帧、冲刺两帧、被吹飞两帧）、木栅栏、风线、
//  以及夜景装饰（小火车、女巫、大猫、老鼠、路牌、蝙蝠）。
const KitSneezymoon = (function () {
  const BPM = 104, BS = 60 / BPM;
  const P = [];
  const STARTS = [0, 4, 8, 12, 16, 20, 24, 28];
  STARTS.forEach((b, i) => {
    if (i % 2 === 0) P.push({ beat: b + 2, kind: 'tap', pre: 2 * BS, tag: 'long' });
    else P.push({ beat: b + 1, kind: 'tap', pre: 1 * BS, tag: 'short' });
  });

  const SONG = [];
  for (let bar = 0; bar < 9; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  // —— 原版素材 ——
  const IMG = (n) => Art.image('assets/scenes/sneezymoon/' + n);
  const PRE = ['bg.jpg', 'moon.png',
    'eye_half_l.png', 'eye_half_r.png', 'eye_red_l.png', 'eye_red_r.png', 'eye_shut.png',
    'nose.png', 'mouth_lips.png', 'mouth_m.png', 'mouth_smile.png', 'mouth_fang.png',
    'sniff.png', 'sniff2.png', 'glow.png', 'glow2.png',
    'kid_run_a.png', 'kid_run_b.png', 'kid_brace_a.png', 'kid_brace_b.png',
    'kid_dash.png', 'kid_dash_a.png', 'kid_fly.png', 'kid_flyup.png', 'kid_stand.png', 'kid_puff.png',
    'train.png', 'car.png', 'witch.png', 'cat.png', 'mouse.png', 'sign.png', 'bat.png',
    'wall1.png', 'wall2.png', 'wind.png',
    'burst_a.png', 'burst_b.png', 'burst_c.png', 'burst_d.png', 'burst_e.png'];

  // —— 布局（W 比例为 x，H 比例为 y/尺寸） ——
  const MOON_X = 0.405, MOON_Y = 0.295, MOON_D = 0.47, MOON_DISK = 0.83; // 月盘占 moon.png 边长 0.83
  const KID_X = 0.215, KID_GY = 0.90, KID_REF = 220, KID_HGT = 0.27;     // 素材人物高约 220px
  const BURST_DUR = 0.42, RELIEF_DUR = 0.86;                             // 爆发 0.42s，微笑余韵 0.86s
  // 爆闪锯齿：图、相对月心偏移（D）、初始角、角速度（每进度）、宽度（D）
  const SPIKES = [
    ['burst_c.png', -0.54, 0.06, 0.12, 0.25, 1.05],
    ['burst_d.png', 0.50, 0.30, 0.28, -0.30, 0.86],
    ['burst_a.png', 0.40, -0.54, -0.55, 0.90, 0.42],
    ['burst_b.png', -0.52, -0.46, 2.35, -0.70, 0.42],
    ['burst_e.png', 0.16, 0.64, 1.65, 0.50, 0.44],
  ];

  // 居中贴图（rot/alpha/flipX 可选）
  function blit(c, im, cx, cy, w, h, rot, alpha, flipX) {
    if (!im) return;
    c.save();
    c.translate(cx, cy);
    if (rot) c.rotate(rot);
    if (flipX) c.scale(-1, 1);
    if (alpha != null) c.globalAlpha *= alpha;
    c.drawImage(im, -w / 2, -h / 2, w, h);
    c.restore();
  }

  // 月脸零件（原点为月盘圆心；x/y/D 为月盘直径单位，k 为零件原生像素缩放）
  function fpart(c, nm, x, y, k, rot, alpha) {
    const im = IMG(nm);
    if (!im) return;
    blit(c, im, x, y, im.width * k, im.height * k, rot, alpha);
  }

  // 当前月脸状态：calm / inhale(tickle→鼓嘴) / burst / relief
  function faceAt(st, t) {
    const bs = st.beatSec || BS;
    let cur = null;
    for (const c of st.cues) {
      const pre = c.pre || (c.tag === 'long' ? 2 : 1) * bs;
      const tw = c.t - pre;
      if (tw - 0.02 > t) break;
      const b = t - c.t;
      if (b < BURST_DUR + RELIEF_DUR) {
        cur = { c, pre, tw, b, p: Math.max(0, Math.min(1, (t - tw) / pre)) };
      }
    }
    if (!cur) return { mode: 'calm' };
    if (cur.b < 0) return { mode: 'inhale', p: cur.p, c: cur.c, pre: cur.pre, b: cur.b };
    if (cur.b < BURST_DUR) return { mode: 'burst', p: 1, c: cur.c, b: cur.b };
    return { mode: 'relief', p: 1, c: cur.c, b: cur.b - BURST_DUR };
  }

  function drawFace(c, face, D, s, t) {
    const X = (v) => v * D;
    if (face.mode === 'calm') {
      fpart(c, 'eye_half_l.png', -X(0.165), -X(0.125), s);
      fpart(c, 'eye_half_r.png', X(0.165), -X(0.125), s);
      fpart(c, 'nose.png', 0, X(0.045), s);
      fpart(c, 'mouth_m.png', 0, X(0.27), s * 1.15);
    } else if (face.mode === 'inhale' && face.p < 0.5) {
      // 鼻子发痒：红眼 + 抿嘴 + 鼻侧嗅动线
      const j = Math.sin(t * 38) * X(0.006);
      fpart(c, 'eye_red_l.png', -X(0.165), -X(0.14), s);
      fpart(c, 'eye_red_r.png', X(0.165), -X(0.14), s);
      fpart(c, 'nose.png', 0, X(0.045) + j * 0.5, s);
      fpart(c, 'mouth_lips.png', 0, X(0.27), s * 1.1);
      const sc = Math.floor(t / 0.085) & 1;
      fpart(c, sc ? 'sniff2.png' : 'sniff.png', X(0.265), X(0.085) + j, s * 0.95, sc ? 0.12 : -0.08, Math.min(1, face.p * 4));
    } else if (face.mode === 'inhale') {
      // 吸气鼓嘴：眯眼 + 大嘴越张越大
      const q = (face.p - 0.5) / 0.5;
      fpart(c, 'eye_shut.png', -X(0.165), -X(0.135), s);
      fpart(c, 'eye_shut.png', X(0.165), -X(0.135), s);
      fpart(c, 'nose.png', 0, X(0.045), s);
      fpart(c, 'mouth_fang.png', 0, X(0.27), s * (0.42 + 0.48 * q));
      const sc = Math.floor(t / 0.07) & 1;
      fpart(c, sc ? 'sniff.png' : 'sniff2.png', X(0.27), X(0.13), s * 0.8, sc ? -0.15 : 0.1, 0.9);
    } else if (face.mode === 'burst') {
      const k = 1 + 0.04 * Math.max(0, 1 - face.b / 0.2);
      fpart(c, 'eye_shut.png', -X(0.165), -X(0.14), s);
      fpart(c, 'eye_shut.png', X(0.165), -X(0.14), s);
      fpart(c, 'nose.png', 0, X(0.03), s);
      fpart(c, 'mouth_fang.png', 0, X(0.25), s * 0.98 * k);
    } else if (face.mode === 'relief') {
      fpart(c, 'eye_shut.png', -X(0.165), -X(0.135), s);
      fpart(c, 'eye_shut.png', X(0.165), -X(0.135), s);
      fpart(c, 'nose.png', 0, X(0.045), s);
      fpart(c, 'mouth_smile.png', 0, X(0.27), s * 1.2);
    }
  }

  return {
    id: 'sneezymoon', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '哈湫月亮', subtitle: ['月亮打喷嚏时冲刺穿过', '长喷嚏在第 3 拍，短喷嚏在第 2 拍'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) {
      for (const f of PRE) IMG(f);
      st.runtime = { sneezeT: -9, sneezeKind: null, dashT: -9, ouch: 0, stars: [], puffs: [] };
    },

    onCue(c, t, st) {
      const r = st.runtime;
      r.sneezeT = t; r.sneezeKind = c.tag;
      playSfx(c.tag === 'long' ? 'sneezeL' : 'sneezeS');
      r.stars.push({ t });
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.dashT = t;
      playSfx('whoosh'); if (g === 'perfect') playSfx('ding');
      for (let i = 0; i < 5; i++) r.puffs.push({ t, i });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.65; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.stars = r.stars.filter(f => t - f.t < 0.7);
      r.puffs = r.puffs.filter(f => t - f.t < 0.5);
    },

    draw(c, st, t) {
      const r = st.runtime;
      const face = faceAt(st, t);
      const D = H * MOON_D;
      const sD = D / 395;
      const kidS = (H * KID_HGT) / KID_REF;
      const gy = H * KID_GY;
      const x0 = W * KID_X;

      // 相机：喷嚏爆发瞬间震屏
      let camX = 0, camY = 0;
      if (face.mode === 'burst') {
        const k = Math.max(0, 1 - face.b / 0.36);
        camX = Math.sin(t * 83) * H * 0.008 * k;
        camY = Math.cos(t * 67) * H * 0.006 * k;
      }
      c.save();
      c.translate(camX, camY);

      // —— 背景 ——
      const bg = IMG('bg.jpg');
      if (bg) c.drawImage(bg, -4, -3, W + 8, H + 6);
      else {
        const g = c.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#07081f'); g.addColorStop(0.72, '#2c3aa0'); g.addColorStop(1, '#2c3aa0');
        c.fillStyle = g; c.fillRect(-4, -4, W + 8, H + 8);
        c.fillStyle = '#1f6f70'; c.fillRect(-4, H * 0.725, W + 8, H * 0.15);
        c.fillStyle = '#174f58'; c.fillRect(-4, H * 0.86, W + 8, H * 0.15);
      }

      // —— 夜空装饰：蝙蝠 / 女巫 / 地平线小火车 ——
      const batIm = IMG('bat.png');
      if (batIm) {
        const bw = H * 0.054, bh = bw * batIm.height / batIm.width;
        const bats = [
          [W * 0.66 + Math.sin(t * 0.73) * W * 0.07, H * 0.42 + Math.sin(t * 2.3) * H * 0.022, Math.sin(t * 0.73 + 1.57) > 0 ? 1 : -1, 0],
          [W * 0.15 + Math.sin(t * 0.61 + 1) * W * 0.05, H * 0.20 + Math.cos(t * 1.9) * H * 0.02, Math.cos(t * 0.61 + 1) > 0 ? 1 : -1, 1.3],
        ];
        for (const b of bats) {
          const flap = 0.55 + 0.45 * Math.abs(Math.sin(t * 8.5 + b[3]));
          c.save(); c.translate(b[0], b[1]); c.scale(b[2], flap);
          c.drawImage(batIm, -bw / 2, -bh / 2, bw, bh);
          c.restore();
        }
      }
      const wi = IMG('witch.png');
      if (wi) {
        const cq = ((t + 6) % 23) / 23;
        const wx = W + H * 0.28 - cq * (W + H * 0.62);
        const wy = H * 0.115 + Math.sin(t * 1.45) * H * 0.014;
        const wh = H * 0.135;
        blit(c, wi, wx, wy, wh * wi.width / wi.height, wh, Math.sin(t * 1.45) * 0.05, 1, false);
      }
      const trX = -H * 0.45 + (((t + 4) % 17) / 17) * (W + H * 0.85);
      const trY = H * 0.742;
      const ci = IMG('car.png'), ti = IMG('train.png');
      if (ci) blit(c, ci, trX, trY - H * 0.041, H * 0.082 * ci.width / ci.height, H * 0.082, 0, 1, false);
      if (ti) blit(c, ti, trX + H * 0.115, trY - H * 0.049, H * 0.098 * ti.width / ti.height, H * 0.098, 0, 1, false);

      // —— 月亮（呼吸/吸气鼓胀/爆发抖动） ——
      let mx = W * MOON_X, my = H * MOON_Y + Math.sin(t * 1.35) * H * 0.006;
      let puff = 1;
      if (face.mode === 'inhale') {
        puff = 1 + 0.05 * face.p;
        const a = (0.35 + face.p) * 1.2;
        mx += Math.sin(t * 61) * a; my += Math.cos(t * 54) * a * 0.6;
      } else if (face.mode === 'burst') {
        puff = 1 + 0.055 * Math.max(0, 1 - face.b / 0.30);
        const k = Math.max(0, 1 - face.b / 0.34);
        mx += Math.sin(t * 83) * H * 0.011 * k; my += Math.cos(t * 67) * H * 0.008 * k;
      } else if (face.mode === 'relief') {
        puff = 1 + 0.028 * Math.max(0, 1 - face.b / 0.5);
      }
      c.save();
      c.translate(mx, my);
      c.scale(puff, puff);
      const moonIm = IMG('moon.png');
      const Lm = D / MOON_DISK;
      if (moonIm) c.drawImage(moonIm, -Lm / 2, -Lm / 2, Lm, Lm);
      else { c.fillStyle = '#ffe27a'; c.beginPath(); c.arc(0, 0, D / 2, 0, _TAU); c.fill(); }
      drawFace(c, face, D, sD, t);
      c.restore();

      // —— 喷嚏爆发：白闪 + 锯齿爆闪框 ——
      if (face.mode === 'burst') {
        const q = Math.min(1, face.b / BURST_DUR);
        const em = Math.pow(1 - q, 1.25);
        const fb = face.b / 0.2;
        if (fb < 1) {
          const fl = 1 - fb;
          const g1 = D * (0.5 + 0.8 * fb), g2 = D * (1.5 + 0.7 * fb);
          blit(c, IMG('glow2.png'), mx, my + 0.16 * D, g1, g1, 0, 0.85 * fl);
          blit(c, IMG('glow.png'), mx, my, g2, g2, 0, 0.8 * fl);
        }
        for (const sp of SPIKES) {
          const im = IMG(sp[0]);
          if (!im) continue;
          const push = 1 + 0.20 * q;
          const w = D * sp[5] * (0.72 + 0.42 * q);
          const fl = 0.82 + 0.18 * Math.abs(Math.sin(face.b * 42 + sp[1] * 9));
          blit(c, im, mx + sp[1] * push * D, my + sp[2] * push * D, w, w * im.height / im.width,
            sp[3] + sp[4] * q, Math.min(1, em * fl * 1.15));
        }
      } else if (face.mode === 'relief') {
        // 余韵：上升的小光团
        for (let i = 0; i < 3; i++) {
          const age = face.b - i * 0.14;
          if (age <= 0 || age >= 0.7) continue;
          const a = Math.min(1, age * 8) * (1 - age / 0.7);
          const sz = D * 0.22 * (1 - age * 0.3);
          blit(c, IMG('glow.png'),
            mx + (i - 1) * 0.46 * D + Math.sin(age * 3.5 + i * 2) * 0.05 * D,
            my - 0.34 * D - age * 0.42 * D, sz, sz, 0, 0.8 * a);
        }
      }

      // —— 地面道具：路牌 / 左栅栏+老鼠 / 右栅栏+大猫 ——
      const sg = IMG('sign.png');
      if (sg) { const h = H * 0.17; blit(c, sg, W * 0.625, H * 0.815 - h / 2, h * sg.width / sg.height, h, 0, 1); }
      const fh = H * 0.125;
      const ms = IMG('mouse.png');
      if (ms) {
        const h = H * 0.145, bob1 = Math.sin(t * 1.25 + 0.4) * H * 0.008;
        blit(c, ms, W * 0.105, H * 0.785 - h / 2 + bob1, h * ms.width / ms.height, h, 0, 1);
      }
      const w1 = IMG('wall1.png');
      if (w1) blit(c, w1, W * 0.19, H * 0.805 - fh / 2, fh * w1.width / w1.height, fh, 0, 1);
      const ct = IMG('cat.png');
      if (ct) {
        const h = H * 0.18, bob2 = Math.sin(t * 0.85 + 1.2) * H * 0.010;
        blit(c, ct, W * 0.872, H * 0.762 - h / 2 + bob2, h * ct.width / ct.height, h, 0, 1);
      }
      const w2 = IMG('wall2.png');
      if (w2) blit(c, w2, W * 0.83, H * 0.805 - fh / 2, fh * w2.width / w2.height, fh, 0, 1);

      // —— 睡衣少年 ——
      let px = x0, py = gy, rot = 0, flying = false, dashing = false;
      let kidIm = IMG('kid_stand.png');
      const ouchP = r.ouch > 0 ? 1 - r.ouch / 0.65 : -1;
      const dT = t - r.dashT;
      if (ouchP >= 0) {
        const q = Math.min(1, ouchP);
        const s = Math.sin(q * Math.PI);
        px = x0 - s * W * 0.115;
        py = gy - s * H * 0.20;
        flying = true;
        rot = -_TAU * Math.min(1, q / 0.88);
        kidIm = IMG(q < 0.16 ? 'kid_flyup.png' : 'kid_fly.png');
      } else if (dT >= 0 && dT < 0.46) {
        const q = dT / 0.46;
        const s = Math.sin(q * Math.PI);
        px = x0 + s * W * 0.30;
        py = gy - s * H * 0.055;
        dashing = true;
        kidIm = IMG((Math.floor(dT / 0.085) & 1) ? 'kid_dash_a.png' : 'kid_dash.png');
      } else if (st.phase === 'playing' && t >= st.playStart) {
        const remain = face.mode === 'inhale' ? face.c.t - t : 99;
        if (remain < 0.52) {
          kidIm = IMG((Math.floor(t / 0.085) & 1) ? 'kid_brace_b.png' : 'kid_brace_a.png');
          px += Math.sin(t * 72) * H * 0.0035;
          py -= Math.abs(Math.sin(t * 24)) * H * 0.004;
        } else {
          const ph = (t - st.playStart) / st.beatSec * 2;
          const fi = ((Math.floor(ph) % 2) + 2) % 2;
          kidIm = IMG(fi ? 'kid_run_b.png' : 'kid_run_a.png');
          py -= Math.abs(Math.sin(ph * Math.PI)) * H * 0.016;
        }
      }
      // 地面影子
      const air = Math.max(0, (gy - py) / (H * 0.17));
      const airK = Math.min(1, air);
      c.fillStyle = 'rgba(6,16,40,' + (0.34 * (1 - 0.5 * airK)).toFixed(3) + ')';
      c.beginPath();
      c.ellipse(px, gy + H * 0.008, H * 0.048 * (1 - 0.3 * airK), H * 0.011 * (1 - 0.3 * airK), 0, 0, _TAU);
      c.fill();
      // 冲刺尘烟
      if (r.puffs.length) {
        const pf = IMG('kid_puff.png');
        for (const f of r.puffs) {
          const p = Math.min(1, (t - f.t) / 0.5);
          const ax = x0 - W * 0.01 - p * W * 0.035 + ((f.i % 2) ? 1 : -1) * (f.i * 0.004 + 0.008) * W;
          const ay = gy - H * 0.012 - p * H * 0.022 - (f.i % 3) * H * 0.006;
          const hh = H * (0.030 + 0.018 * p);
          if (pf) blit(c, pf, ax, ay - hh / 2, hh * pf.width / pf.height, hh, 0, 0.85 * (1 - p));
          else { c.fillStyle = 'rgba(210,225,255,' + (0.45 * (1 - p)).toFixed(3) + ')'; c.beginPath(); c.arc(ax, ay, hh * 0.45, 0, _TAU); c.fill(); }
        }
      }
      if (kidIm) {
        const w = kidIm.width * kidS, h = kidIm.height * kidS;
        if (flying) {
          c.save(); c.translate(px, py - 150 * kidS); c.rotate(rot); c.scale(-1, 1);
          c.drawImage(kidIm, -w / 2, -h / 2, w, h); c.restore();
        } else {
          c.save(); c.translate(px, py); c.scale(-1, 1);
          c.drawImage(kidIm, -w / 2, -h, w, h); c.restore();
        }
      }
      // 冲刺速度线
      if (dashing) {
        c.save();
        c.strokeStyle = 'rgba(228,238,255,.65)';
        c.lineWidth = Math.max(2, H * 0.005);
        c.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          const ly = py - H * (0.07 + i * 0.055), len = W * (0.045 + 0.02 * i);
          c.beginPath();
          c.moveTo(px - W * 0.02 - len, ly);
          c.lineTo(px - W * 0.02, ly);
          c.stroke();
        }
        c.restore();
      }

      // —— 风线（吸气绕流 / 爆发横扫） ——
      const windIm = IMG('wind.png');
      if (windIm) {
        const wa = windIm.height / windIm.width;
        if (face.mode === 'burst') {
          const wq = Math.min(1, face.b / 0.52);
          const e = Math.pow(1 - wq, 1.1) * Math.min(1, wq / 0.10);
          const ww = W * 0.95;
          blit(c, windIm, W * (0.60 - 0.66 * wq), H * 0.34, ww, ww * wa, 0, 0.95 * e);
          blit(c, windIm, W * (0.88 - 0.84 * wq), H * 0.58, ww * 0.86, ww * 0.86 * wa, 0, 0.85 * e);
          blit(c, windIm, W * (0.45 - 0.60 * wq), H * 0.80, ww * 0.78, ww * 0.78 * wa, 0, 0.70 * e);
        } else if (face.mode === 'inhale') {
          const a = Math.min(1, face.p * 2.5);
          const dx = (1 - face.p) * W * 0.06;
          const ww = W * 0.80;
          blit(c, windIm, W * 0.56 - dx, H * 0.30, ww, ww * wa, 0, 0.45 * a);
          blit(c, windIm, W * 0.78 - dx, H * 0.46, ww * 0.8, ww * 0.8 * wa, 0, 0.35 * a);
        }
      }
      c.restore();
    },
  };
})();

(function () {
  const lv = getLevel('sneezymoon');
  if (lv) lv.impl = makeRH(KitSneezymoon);
  globalThis.KitSneezymoon = KitSneezymoon;
})();
