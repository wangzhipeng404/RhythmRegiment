//  3-1 食材准备 Slice N Dice Kitchen
//  原版素材（assets/scenes/kitchen/）：亮色瓷砖厨房背景（左下木砧板在台面上），
//  台面后的大厨背面（白T黄X背带、棕马尾后脑）按拍点头、甩刀把飞到砧板上的蔬菜切片；
//  右侧一排扒台猫随拍蹦跳，白色坐猫蹲在台面上；切中时砧板处爆闪框 + 挥砍弧 + 切片飞散，
//  切空时哭脸涂鸦 + 甩头；黄椒后接快速两连点（共三只黄椒）。变奏 kitchen2 用 alt 素材（深绿 diner + 黑帽紫T）。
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

  // —— 纯视觉常量（原版素材版；位置按背景原图像素映射，超宽屏两侧自然多显示）——
  const SX = (x) => W / 2 + (x - 1050.5) * (H / 842);   // 背景原图 x(0..2101) → 屏幕 x
  const SY = (y) => (y - 1846) * (H / 842);             // 背景原图 y(1846..2688) → 屏幕 y
  const CUTX = () => SX(820);       // 切点 x（背景木砧板原图 x 600..983 的中部）
  const CUTY = () => SY(2648);      // 蔬菜落到砧板上的中心 y
  const COUNTER = () => SY(2636);   // 台面后缘：台后的大厨与猫在此线以下被裁切
  const IMG = (n) => Art.image('assets/scenes/kitchen/' + n);
  const VEGS = ['tomato', 'broccoli', 'leek', 'white'];
  const VEG_COL = { tomato: '#e8503a', broccoli: '#4f9a4f', leek: '#9fd06a', white: '#f2f2ee', pepper: '#f2c232' };
  const VEG_OF = {};
  { let vi = 0; for (const c of P) VEG_OF[c.beat] = c.tag === 'veg' ? VEGS[vi++ % 4] : 'pepper'; }

  // 头部件锚点：fx/fy 为双耳底部中点在原图里的比例，h 为原图高度（各帧按原尺寸统一缩放）
  const HEADS = {
    idle:  [{ f: 'cook_idle.png',  fx: 0.497, fy: 0.900, h: 230 }, { f: 'cook_idle_alt.png',  fx: 0.500, fy: 0.903, h: 238 }],
    sway1: [{ f: 'cook_sway1.png', fx: 0.253, fy: 0.968, h: 219 }, { f: 'cook_sway1_alt.png', fx: 0.576, fy: 0.966, h: 238 }],
    sway2: [{ f: 'cook_sway2.png', fx: 0.771, fy: 0.968, h: 219 }, { f: 'cook_sway1_alt.png', fx: 0.576, fy: 0.966, h: 238 }],
    ouch:  [{ f: 'cook_ouch.png',  fx: 0.497, fy: 0.845, h: 238 }, { f: 'cook_ouch_alt.png',  fx: 0.497, fy: 0.850, h: 246 }],
  };
  const CATS = [
    { f: 'cat1.png', x: 1148, h: 0.440, ph: 0.0, col: '#3a3a40' },
    { f: 'cat2.png', x: 1313, h: 0.470, ph: 1.3, col: '#efe0c8' },
    { f: 'cat3.png', x: 1477, h: 0.430, ph: 2.4, col: '#f4efe6' },
    { f: 'cat4.png', x: 1634, h: 0.455, ph: 3.6, col: '#8f8f96' },
    { f: 'cat5.png', x: 1769, h: 0.410, ph: 4.7, col: '#2e2e33' },
  ];
  // 预加载：命中瞬间才用到的切片/爆闪/挥砍弧等提前取好，避免首个 cue 落到兜底图元
  const PRE_COMMON = ['cat1.png', 'cat2.png', 'cat3.png', 'cat4.png', 'cat5.png', 'cat_sit.png',
    'veg_tomato.png', 'veg_white.png', 'veg_slice.png', 'veg_broccoli.png', 'veg_pepper.png', 'veg_leek.png', 'face_sad.png', 'face_gasp.png'];
  const PRE_BASE = ['bg.jpg', 'cook_body.png', 'cook_idle.png', 'cook_sway1.png', 'cook_sway2.png', 'cook_ouch.png', 'cook_arm.png', 'cook_arc.png', 'cook_flash.png'];
  const PRE_ALT = ['bg_alt.jpg', 'cook_body_alt.png', 'cook_idle_alt.png', 'cook_sway1_alt.png', 'cook_ouch_alt.png', 'cook_arm_alt.png', 'cook_arc_alt.png', 'cook_flash_alt.png'];

  return {
    id: 'kitchen', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '食材准备', subtitle: ['蔬菜飞到砧板上时点击切掉', '金菠萝后面接快速两连点'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      st.runtime = { slices: [], ouch: 0, slashT: -9, chefMood: 'flat' };
      for (const n of PRE_COMMON) IMG(n);
      for (const n of ((st.O && st.O.alt) ? PRE_ALT : PRE_BASE)) IMG(n);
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
      const r = st.runtime;
      const alt = !!(st.O && st.O.alt);
      const ai = alt ? 1 : 0;
      const cx = CUTX(), cy = CUTY();
      const bs = st.beatSec;
      const bp = st.phase === 'playing' ? (t - st.playStart) / bs : 0;
      const beatPh = st.phase === 'playing' ? ((t - st.playStart) / bs) % 1 : (t * 1.1) % 1;
      const ouchOn = r.ouch > 0;
      const ouchK = Math.max(0, Math.min(1, r.ouch / 0.6));
      const counterY = COUNTER();

      // —— 背景：原版厨房（type_00 亮色 / type_01 深绿变奏），按 cover 铺满 ——
      const bgIm = IMG(alt ? 'bg_alt.jpg' : 'bg.jpg');
      if (bgIm) {
        const s = Math.max(W / bgIm.width, H / bgIm.height);
        const dw = bgIm.width * s, dh = bgIm.height * s;
        ctx.drawImage(bgIm, (W - dw) / 2, (H - dh) / 2, dw, dh);
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#7fc9b8'); g.addColorStop(1, '#ffe3a8');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#ece8e4'; ctx.fillRect(0, counterY, W, H - counterY);
      }

      const nod = Math.max(0, Math.cos(beatPh * _TAU));
      const nodE = Math.pow(nod, 1.5);
      const bob = (ph) => Math.max(0, Math.cos((beatPh + ph) * _TAU));
      const hitT = t - r.slashT;
      const hopK = hitT >= 0 && hitT < 0.30 ? Math.sin(hitT / 0.30 * Math.PI) : 0;

      // —— 台面之后（在台面后缘以下裁切）：大厨背影 + 一排扒台猫 ——
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, W, counterY + H * 0.003); ctx.clip();

      // 厨师的几何量（以原图身长 329px 为基准）
      const ck = H * 0.46 / 329;
      const cookX = SX(640);
      const bodyBottom = SY(2646);
      const bodyTop = bodyBottom - 329 * ck;
      const shakeX = ouchOn ? Math.sin(t * 46) * H * 0.006 * ouchK : 0;
      const shakeY = ouchOn ? Math.abs(Math.sin(t * 30)) * H * 0.004 * ouchK : 0;
      const bodyDy = nodE * 5 * ck + shakeY;

      // 猫：按拍蹦跳，切中后依次兴奋跳起，失误时轻颤
      for (let i = 0; i < CATS.length; i++) {
        const c = CATS[i];
        const im = IMG(c.f);
        const hh = H * c.h;
        const ww = hh * (im ? im.width / im.height : 208 / 379);
        const hop = bob(c.ph) * H * 0.018
          + (hitT >= i * 0.03 && hitT - i * 0.03 < 0.30 ? Math.sin((hitT - i * 0.03) / 0.30 * Math.PI) * H * 0.040 : 0);
        const lean = Math.sin((beatPh + c.ph) * _TAU) * 0.025 + (ouchOn ? Math.sin(t * 30 + c.ph * 5) * 0.05 * ouchK : 0);
        const x = SX(c.x), by = H * 0.995 - hop;
        ctx.save();
        ctx.translate(x, by); ctx.rotate(lean);
        if (im) ctx.drawImage(im, -ww / 2, -hh, ww, hh);
        else {
          ctx.beginPath(); ctx.ellipse(0, -hh * 0.5, ww * 0.34, hh * 0.5, 0, 0, _TAU);
          ctx.fillStyle = c.col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
        }
        ctx.restore();
      }

      // 厨师躯干（背面：白T + X 背带）
      const bodyIm = IMG(alt ? 'cook_body_alt.png' : 'cook_body.png');
      const bodyX = cookX - 145 * ck + shakeX;
      if (bodyIm) ctx.drawImage(bodyIm, bodyX, bodyTop + bodyDy, 290 * ck, 329 * ck);
      else {
        ctx.beginPath(); ctx.rect(cookX - 120 * ck, bodyTop + bodyDy, 240 * ck, 329 * ck);
        ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
      }
      // 厨师头（按拍点头：马尾左右甩；失误时甩头帧）
      let hd;
      if (ouchOn) hd = HEADS.ouch[ai];
      else if (nod > 0.25) hd = (Math.floor(bp + 1e-6) % 2 ? HEADS.sway1 : HEADS.sway2)[ai];
      else hd = HEADS.idle[ai];
      const headIm = IMG(hd.f);
      const anchorX = cookX + 24.5 * ck + shakeX;
      const anchorY = bodyTop + 57 * ck + bodyDy + nodE * 6 * ck;
      const headH = hd.h * ck * (1 + nodE * 0.02);
      if (headIm) {
        const headW = headH * headIm.width / headIm.height;
        ctx.drawImage(headIm, anchorX - hd.fx * headW, anchorY - hd.fy * headH, headW, headH);
      } else {
        Art.circle(anchorX, anchorY - 70 * ck, 95 * ck, '#7a5a44');
      }
      ctx.restore();

      // —— 白色坐猫：蹲在砧板右侧台面上，面朝砧板 ——
      {
        const im = IMG('cat_sit.png');
        const hh = H * 0.195;
        const ww = hh * (im ? im.width / im.height : 203 / 236);
        const sx = SX(1046), sy = SY(2652) - bob(0.5) * H * 0.006 - hopK * H * 0.012;
        ctx.save(); ctx.translate(sx, sy); ctx.scale(-1, 1);
        if (im) ctx.drawImage(im, -ww / 2, -hh, ww, hh);
        else {
          ctx.beginPath(); ctx.ellipse(0, -hh * 0.45, ww * 0.36, hh * 0.45, 0, 0, _TAU);
          ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
        }
        ctx.restore();
      }

      // —— 持刀臂：待机高举微晃，命中后 0.26s 内从高举挥落到砧板 ——
      const armIm = IMG(alt ? 'cook_arm_alt.png' : 'cook_arm.png');
      const shX = cookX + 107 * ck + shakeX;
      const shY = bodyTop + 128 * ck + bodyDy;
      const cp = (t - r.slashT) / 0.26;
      let armA;
      if (cp >= 0 && cp <= 1) {
        if (cp < 0.42) armA = -0.50 + 1.93 * (cp / 0.42);
        else armA = 1.43 - 1.73 * ((cp - 0.42) / 0.58);
      } else {
        armA = -0.30 + Math.sin(beatPh * _TAU) * 0.05 + nodE * 0.06;
      }
      if (armIm) {
        ctx.save(); ctx.translate(shX, shY); ctx.rotate(armA);
        ctx.drawImage(armIm, -2 * ck, -61 * ck, 225 * ck, 91 * ck);
        ctx.restore();
      } else {
        ctx.save(); ctx.translate(shX, shY); ctx.rotate(armA + 0.16);
        ctx.strokeStyle = '#e2b48c'; ctx.lineWidth = 20 * ck; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(150 * ck, 0); ctx.stroke();
        ctx.fillStyle = '#d9dee6'; ctx.fillRect(150 * ck, -30 * ck, 78 * ck, 40 * ck);
        ctx.restore();
      }

      // —— 飞来的蔬菜：从右侧抛物线落到砧板（到点后留在砧板上待切，轻微回弹）——
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;   // 1 → 0 → 负
          if (k > 1.02) continue;
          const p = 1 - k;
          const pm = Math.max(0, Math.min(1, p));
          let x, y, rot, bounce = 0;
          if (p < 1) {
            const sx0 = W * 1.03, sy0 = H * 0.30;
            const e = pm * pm * (0.6 + 0.4 * pm);
            x = sx0 + (cx - sx0) * e;
            y = sy0 + (cy - sy0) * e - Math.sin(pm * Math.PI) * H * 0.24;
            rot = (1 - pm) * 3.0;
          } else {
            const age = t - c.t;
            bounce = age > 0 && age < 0.16 ? Math.sin(age / 0.16 * Math.PI) * H * 0.014 : 0;
            x = cx; y = cy; rot = 0;
          }
          const kind = VEG_OF[c.beat] || ((c.tag === 'yellow' || c.tag === 'trio') ? 'pepper' : VEGS[(c.beat / 2 | 0) % 4]);
          const im = IMG('veg_' + kind + '.png');
          const sc = H * 0.00104 * (0.70 + 0.30 * pm);
          // 砧板上的影子
          ctx.fillStyle = 'rgba(60,30,10,' + (0.16 * pm).toFixed(3) + ')';
          ctx.beginPath(); ctx.ellipse(x, SY(2652), H * 0.034 * (0.4 + 0.6 * pm), H * 0.009 * (0.4 + 0.6 * pm), 0, 0, _TAU); ctx.fill();
          ctx.save(); ctx.translate(x, y - bounce); ctx.rotate(rot);
          if (im) ctx.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc);
          else {
            Art.circle(0, 0, sc * 38, VEG_COL[kind] || '#e8503a');
            ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
          }
          ctx.restore();
        }
      }

      // —— 命中：爆闪框（原版 49/40）+ 挥砍弧（原版 34/39）——
      const sp = (t - r.slashT) / 0.22;
      if (sp >= 0 && sp <= 1) {
        const im = IMG(alt ? 'cook_flash_alt.png' : 'cook_flash.png');
        const pop = 0.55 + 0.45 * Math.min(1, sp / 0.35);
        const hh = H * 0.25 * pop;
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - sp);
        // 白闪底 + 原版锯齿爆闪框
        const gr = ctx.createRadialGradient(cx, cy, 2, cx, cy, hh * 0.55);
        gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(0.55, 'rgba(255,250,220,.45)'); gr.addColorStop(1, 'rgba(255,250,220,0)');
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.arc(cx, cy, hh * 0.55, 0, _TAU); ctx.fill();
        if (im) {
          const ww = hh * im.width / im.height;
          ctx.drawImage(im, cx - ww / 2, cy - hh / 2 - H * 0.005, ww, hh);
        } else { Art.ring(cx, cy, hh * 0.5, '#ffffff', 3); }
        ctx.restore();
      }
      const ap = (t - r.slashT) / 0.24;
      if (ap >= 0 && ap <= 1) {
        const im = IMG(alt ? 'cook_arc_alt.png' : 'cook_arc.png');
        const hh = H * 0.15;
        ctx.save(); ctx.globalAlpha = 0.95 * (1 - ap);
        ctx.translate(cx + W * (0.01 + 0.05 * ap), cy + H * 0.02);
        ctx.rotate(-0.25 + ap * 0.35);
        if (im) {
          const ww = hh * im.width / im.height;
          ctx.drawImage(im, -ww / 2, -hh / 2, ww, hh);
        }
        ctx.restore();
      }

      // —— 切片飞散（番茄瓣；黄椒大块用黄椒小片）——
      for (const f of r.slices) {
        const p = (t - f.t) / 0.55;
        if (p < 0 || p > 1) continue;
        const sx2 = f.x + f.vx * p * 0.55, sy2 = f.y + f.vy * p * 0.55 + H * 0.55 * p * p;
        ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p);
        ctx.translate(sx2, sy2);
        if (f.big) {
          const im = IMG('veg_pepper.png');
          const hh = H * 0.105;
          ctx.rotate(p * 6.0 + f.i * 1.7);
          if (im) { const ww = hh * im.width / im.height; ctx.drawImage(im, -ww / 2, -hh / 2, ww, hh); }
          else { ctx.beginPath(); ctx.ellipse(0, 0, H * 0.03, H * 0.04, 0, 0, _TAU); ctx.fillStyle = '#ffcf3f'; ctx.fill(); }
        } else {
          const im = IMG('veg_slice.png');
          const hh = H * 0.085;
          ctx.rotate(p * 7.0 * (f.i % 2 ? 1 : -1) + f.i * 0.9);
          if (im) { const ww = hh * im.width / im.height; ctx.drawImage(im, -ww / 2, -hh / 2, ww, hh); }
          else Art.circle(0, 0, H * 0.028, ['#e8503a', '#ff9a3d', '#6f42a8', '#f8c832'][f.i % 4]);
        }
        ctx.restore();
      }

      // —— 飞菜接近时馋脸涂鸦（原版 21），显示在猫群上方 ——
      let hungry = false;
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          if ((c.t - t) / c.pre <= 1.0) { hungry = true; break; }
        }
      }
      if (hungry && !ouchOn) {
        const im = IMG('face_gasp.png');
        const hh = H * 0.062 * (0.9 + 0.1 * Math.sin(t * 12));
        const gx = SX(1313) + Math.sin(t * 3.1) * H * 0.010;
        const gy = H * 0.490 + Math.sin(t * 5.3) * H * 0.008;
        ctx.save();
        if (im) { const ww = hh * im.width / im.height; ctx.drawImage(im, gx - ww / 2, gy - hh / 2, ww, hh); }
        ctx.restore();
      }

      // —— 切空：哭脸涂鸦（原版 19）在砧板上方弹出抖动 ——
      if (ouchOn) {
        const im = IMG('face_sad.png');
        const pop = Math.min(1, (0.6 - r.ouch) / 0.10);
        const hh = H * 0.13 * (0.55 + 0.45 * pop);
        const fx2 = cx + Math.sin(t * 34) * H * 0.008 * ouchK;
        const fy2 = cy - H * 0.165 - pop * H * 0.008;
        ctx.save();
        if (im) { const ww = hh * im.width / im.height; ctx.drawImage(im, fx2 - ww / 2, fy2 - hh / 2, ww, hh); }
        else {
          ctx.font = `bold ${Math.round(H * 0.055)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillStyle = '#e8503a'; ctx.fillText('>_<', fx2, fy2);
        }
        ctx.restore();
      }
    },
  };
})();

(function () {
  const lv = getLevel('kitchen');
  if (lv) lv.impl = makeRH(KitKitchen);
  globalThis.KitKitchen = KitKitchen;
})();
