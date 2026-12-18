//  2-3 跨栏 Hop N Slide
//  原版是 8-bit 像素田径游戏：像素男孩在复古砖红跑道上奔跑，
//  听「hop, step, JUMP」→ 第三音跳过白色栏架；「sli-ding-GOO」→ GOO 滑铲钻过栏门。
//  中段出现老游戏卡带式的横向拉伸故障（glitch），天色随之渐入黄昏，只能靠耳朵。
//  美术：原版素材（assets/scenes/hurdle/）——像素男孩（站立/跑步两帧/滑铲）、白色栏架、
//  栏门立柱、富士山、绿树/樱树、白花/荷花、草丛、白天/黄昏像素云天（bg_day/bg_set）、
//  太阳、爆星与尘土团；像素单位统一 u = H*0.00122。
const KitHurdle = (function () {
  const BPM = 116, BS = 60 / BPM;
  const P = [];
  // 起音点：正常段 5 拍一组；glitch 段把间隔压到 0.75 倍（3.75 拍）
  const STARTS = [0, 5, 10, 15, 20, 25, 30, 33.75, 37.5, 41.25];
  STARTS.forEach((s, i) => {
    const glitch = i >= 6 && i <= 8;
    const k = glitch ? 0.75 : 1;
    const target = s + 2 * k;
    if (i % 2 === 0) P.push({ beat: target, kind: 'tap', pre: 2 * k * BS, tag: 'jump' });
    else P.push({ beat: target, kind: 'hold', dur: 1 * k, pre: 2 * k * BS, tag: 'slide' });
  });

  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 7], [1, 5], [2, 4], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const IMG = (n) => Art.image('assets/scenes/hurdle/' + n);
  const GY = () => H * 0.78;
  const PX = () => W * 0.26;
  const U = () => H * 0.00122;
  const FEET = () => GY() + (H - GY()) * 0.55;
  const BASE = () => GY() + (H - GY()) * 0.34;

  function drawSpr(im, cx, by, dh) {
    if (!im) return;
    const dw = dh * im.width / im.height;
    ctx.drawImage(im, cx - dw / 2, by - dh, dw, dh);
  }

  return {
    id: 'hurdle', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '跨栏', subtitle: ['hop・step・JUMP → 第三音跳起', 'sli・ding・GOO → GOO 滑铲，中段会画面故障'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) { st.runtime = { marks: [], jumpT: -9, slideT: -9, slideOn: false, ouch: 0, glitch: 0, dist: 0, call: null, hitT: -9, hitG: '', dusk: 0, duskMix: 0 }; },

    onCue(c, t, st) {
      const r = st.runtime, bs = st.beatSec;
      // onCue 在 c.t - pre 触发＝第一声起
      const gap = c.pre / 2;
      const seq = c.tag === 'jump' ? ['hop', 'step', 'jump'] : ['sli', 'ding2', 'goo'];
      const txt = c.tag === 'jump' ? ['hop', 'step', 'JUMP!'] : ['sli-', 'ding-', 'GOO!'];
      r.marks.push({ at: t, s: seq[0], txt: txt[0] });
      r.marks.push({ at: t + gap, s: seq[1], txt: txt[1] });
      r.marks.push({ at: c.t, s: seq[2], txt: txt[2] });
      if (c.tag === 'slide') playSfx('whoosh');
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      if (c.kind === 'hold' && c.tag === 'slide') r.slideT = t;
      else r.jumpT = t;
      r.hitT = t; r.hitG = g;
      playSfx('zip'); if (g === 'perfect') playSfx('ding');
    },

    onHoldStart(c, g, t, st) { st.runtime.slideOn = true; st.runtime.hitT = t; st.runtime.hitG = g; },
    onHoldEnd(c, g, t, st) {
      st.runtime.slideOn = false;
      if (g === 'miss') { st.runtime.ouch = 0.6; playSfx('flag'); }
      else playSfx('zip');
    },
    onMiss(c, t, st) { st.runtime.slideOn = false; st.runtime.ouch = 0.65; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.glitch > 0) r.glitch -= dt;
      if (r.call && t - r.call.t > 0.4) r.call = null;
      r.duskMix += ((r.dusk ? 1 : 0) - r.duskMix) * Math.min(1, dt * 2.2);
      if (st.phase === 'playing') {
        r.dist += dt * (r.glitch > 0 ? 1.6 : 1);
        for (let i = r.marks.length - 1; i >= 0; i--) {
          const m = r.marks[i];
          if (t >= m.at) {
            playSfx(m.s);
            if (m.txt) r.call = { txt: m.txt, t };
            if (m.s === 'ding2' || m.s === 'goo') { r.glitch = 0.25; r.dusk = 1; }
            r.marks.splice(i, 1);
          }
        }
      }
    },

    draw(ctx, st, t) {
      const r = st.runtime;
      const gy = GY(), pxm = PX(), u = U(), feet = FEET(), bs = st.beatSec;
      const dusk = r.duskMix || 0;

      // —— 像素天空（白天 bg_day ↔ 黄昏 bg_set 交叉淡入） ——
      const skyH = gy + H * 0.012;
      const dayIm = IMG('bg_day.jpg'), setIm = IMG('bg_set.jpg');
      if (dayIm || setIm) {
        ctx.fillStyle = dusk > 0.5 ? '#40246a' : '#2f6fd0';
        ctx.fillRect(0, 0, W, skyH);
        const pan = r.dist * W * 0.012;
        if (dayIm && dusk < 0.999) {
          const s = skyH / dayIm.height, dw = dayIm.width * s;
          const maxp = Math.max(1, dw - W);
          ctx.save(); ctx.globalAlpha = 1 - dusk;
          ctx.drawImage(dayIm, -(pan % maxp), 0, dw, skyH);
          ctx.restore();
        }
        if (setIm && dusk > 0.001) {
          const s = skyH / setIm.height, dw = setIm.width * s;
          const maxp = Math.max(1, dw - W);
          ctx.save(); ctx.globalAlpha = dusk;
          ctx.drawImage(setIm, -(pan % maxp), 0, dw, skyH);
          ctx.restore();
        }
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, skyH);
        if (dusk < 0.5) { g.addColorStop(0, '#1c4fb0'); g.addColorStop(0.5, '#3f86e0'); g.addColorStop(1, '#66a8f0'); }
        else { g.addColorStop(0, '#3a1060'); g.addColorStop(0.55, '#8a3c78'); g.addColorStop(1, '#f08a50'); }
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, skyH);
      }
      // 太阳（黄昏沉向地平线）
      {
        const sx = W * (0.85 - 0.10 * dusk), sy = H * (0.13 + 0.20 * dusk), sr = H * 0.050;
        const gl = IMG('glow.png'), sn = IMG('sun.png');
        if (gl) {
          const gs = sr * 5;
          ctx.save(); ctx.globalAlpha = 0.55;
          ctx.drawImage(gl, sx - gs / 2, sy - gs / 2, gs, gs);
          ctx.restore();
        }
        if (sn) ctx.drawImage(sn, sx - sr, sy - sr, sr * 2, sr * 2);
        else { ctx.fillStyle = '#fcfcfc'; ctx.beginPath(); ctx.arc(sx, sy, sr, 0, _TAU); ctx.fill(); }
      }

      // —— 富士山（远景） ——
      const fj = IMG('fuji.png');
      if (fj) {
        const fh = H * 0.31, fw = fh * fj.width / fj.height;
        ctx.save(); ctx.globalAlpha = 1 - dusk * 0.15;
        ctx.drawImage(fj, W * 0.70 - fw / 2, gy - fh - H * 0.005, fw, fh);
        ctx.restore();
      }

      // —— 树（绿树 / 樱树，中景滚动） ——
      const tg = IMG('tree_green.png'), tp = IMG('tree_pink.png');
      if (tg || tp) {
        const th = H * 0.185, sp = W * 0.44;
        const tr = (r.dist * W * 0.085) % sp;
        for (let i = -1; i < 4; i++) {
          const x = i * sp - tr + W * 0.16;
          if (x < -sp * 0.6 || x > W + sp * 0.6) continue;
          const im = (i & 1) ? tp : tg;
          if (im) drawSpr(im, x, gy - H * 0.020, th);
        }
      }

      // —— 草皮带 + 草丛 + 花（随跑道滚动） ——
      ctx.fillStyle = dusk > 0.5 ? '#2f9a3c' : '#3cc848';
      ctx.fillRect(0, gy - H * 0.036, W, H * 0.036);
      ctx.fillStyle = dusk > 0.5 ? '#57c04a' : '#68dc6a';
      ctx.fillRect(0, gy - H * 0.036, W, H * 0.007);
      ctx.fillStyle = dusk > 0.5 ? '#1d6e2c' : '#25953a';
      ctx.fillRect(0, gy - H * 0.007, W, H * 0.007);
      const tuft = IMG(dusk > 0.5 ? 'grass_dark.png' : 'grass.png');
      if (tuft) {
        const sp = W * 0.20, tr = (r.dist * W * 0.42) % sp, th = H * 0.060;
        for (let i = -1; i < 7; i++) {
          const x = i * sp - tr + W * 0.05;
          if (x < -80 || x > W + 80) continue;
          drawSpr(tuft, x, gy + H * 0.002, th);
        }
      }
      const flw = IMG(dusk > 0.5 ? 'lotus.png' : 'flower_white.png');
      if (flw) {
        const sp = W * 0.46, tr = (r.dist * W * 0.42) % sp, fh2 = H * 0.076;
        for (let i = -1; i < 4; i++) {
          const x = i * sp - tr + W * 0.27;
          if (x < -80 || x > W + 80) continue;
          drawSpr(flw, x, gy + H * 0.004, fh2);
        }
      }

      // —— 砖红跑道 + 白线 + 滚动刻度 ——
      const rh = H - gy;
      const tg2 = ctx.createLinearGradient(0, gy, 0, H);
      tg2.addColorStop(0, '#d65a22'); tg2.addColorStop(0.5, '#c84c14'); tg2.addColorStop(1, '#a8380c');
      ctx.fillStyle = tg2; ctx.fillRect(0, gy, W, rh);
      ctx.fillStyle = '#fcfcfc'; ctx.fillRect(0, gy, W, H * 0.011);
      ctx.fillStyle = '#202020'; ctx.fillRect(0, gy + H * 0.011, W, H * 0.003);
      ctx.fillStyle = 'rgba(252,252,252,.92)'; ctx.fillRect(0, gy + rh * 0.30, W, H * 0.007);
      const sp3 = W * 0.17, tr3 = (r.dist * W * 0.55) % sp3;
      for (let i = -1; i < 8; i++) {
        const x = i * sp3 - tr3;
        ctx.fillStyle = 'rgba(252,252,252,.85)';
        ctx.fillRect(x, gy + rh * 0.30 - H * 0.002, W * 0.045, H * 0.011);
        ctx.fillStyle = 'rgba(0,0,0,.10)';
        ctx.fillRect(x + W * 0.07, gy + rh * 0.62, W * 0.03, H * 0.006);
        ctx.fillStyle = 'rgba(0,0,0,.16)';
        ctx.fillRect(x + W * 0.13, gy + rh * 0.80, W * 0.05, H * 0.005);
      }

      // —— 栏架 / 栏门（迎面而来） ——
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          if (t < c.t - c.pre || t > c.t + 0.35) continue;
          const x = W * 0.74 + (c.t - t) * W * 0.46;
          if (x < -W * 0.15 || x > W * 1.15) continue;
          const isSlide = c.tag === 'slide';
          if (isSlide) {
            // 栏门：两侧原版角柱贴图 + 黑白横梁，需滑铲钻过
            const postH = H * 0.205, postW = postH * 80 / 136;
            const post = IMG('corner2.png');
            const barH = H * 0.030, barW = postW * 2 + 96 * u;
            const topY = feet - postH;
            ctx.fillStyle = '#181818';
            ctx.fillRect(x - barW / 2 - 5 * u, topY - barH, barW + 10 * u, barH + 6 * u);
            ctx.fillStyle = '#fcfcfc';
            ctx.fillRect(x - barW / 2 + 3 * u, topY - barH + 6 * u, barW - 6 * u, barH - 12 * u);
            ctx.fillStyle = '#f0b8c8';
            ctx.fillRect(x - barW / 2 + 3 * u, topY - barH + 6 * u, barW - 6 * u, 4 * u);
            if (post) {
              ctx.save(); ctx.translate(x + barW / 2 - postW / 2, feet); ctx.drawImage(post, -postW / 2, -postH, postW, postH); ctx.restore();
              ctx.save(); ctx.translate(x - barW / 2 + postW / 2, feet); ctx.scale(-1, 1); ctx.drawImage(post, -postW / 2, -postH, postW, postH); ctx.restore();
            } else {
              ctx.fillStyle = '#181818';
              ctx.fillRect(x - barW / 2, topY, postW * 0.45, postH);
              ctx.fillRect(x + barW / 2 - postW * 0.45, topY, postW * 0.45, postH);
            }
          } else {
            // 白色栏架（要跳过）
            const bars = IMG('bars.png');
            const bh = H * 0.19, by = BASE();
            ctx.fillStyle = 'rgba(0,0,0,.20)';
            ctx.beginPath(); ctx.ellipse(x, by + H * 0.005, bh * 0.26, H * 0.008, 0, 0, _TAU); ctx.fill();
            if (bars) drawSpr(bars, x, by, bh);
            else {
              ctx.fillStyle = '#fcfcfc';
              ctx.fillRect(x - bh * 0.25, by - bh, bh * 0.14, bh);
              ctx.fillRect(x + bh * 0.11, by - bh, bh * 0.14, bh);
              ctx.fillRect(x - bh * 0.25, by - bh * 0.72, bh * 0.5, bh * 0.10);
            }
          }
        }
      }

      // —— 像素男孩（你） ——
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / bs : t * 1.8;
      const jp = (t - r.jumpT) / 0.55;
      const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.16 : 0;
      const sliding = r.slideOn || (t - r.slideT >= 0 && t - r.slideT < 0.45);
      // 影子
      ctx.fillStyle = 'rgba(0,0,0,.24)';
      ctx.beginPath();
      ctx.ellipse(pxm + 12 * u, feet + 4 * u, 44 * u * (1 - jh / (H * 0.38)), 9 * u, 0, 0, _TAU);
      ctx.fill();
      // 滑铲尘土
      if (sliding) {
        const yel = IMG('dust_yellow.png'), pf = IMG('puff.png');
        const st2 = r.slideT > 0 ? (t - r.slideT) : 0;
        for (let k = 0; k < 3; k++) {
          const p = ((Math.max(0, st2) + k * 0.11) % 0.33) / 0.33;
          const dx = pxm - (30 + k * 26 + p * 70) * u, dy = feet - (10 + p * 26) * u;
          const im = (k % 2 ? pf : yel);
          if (im) {
            ctx.save(); ctx.globalAlpha = (1 - p) * 0.9;
            drawSpr(im, dx, dy, (30 + 26 * p) * u);
            ctx.restore();
          }
        }
      }
      // 跳跃落地尘土
      if (jp > 0.82 && jp < 1.25) {
        const p = (jp - 0.82) / 0.43;
        const pf = IMG('puff.png');
        if (pf) {
          ctx.save(); ctx.globalAlpha = (1 - p) * 0.9;
          drawSpr(pf, pxm - (18 + 26 * p) * u, feet, (30 + 18 * p) * u);
          drawSpr(pf, pxm + (18 + 26 * p) * u, feet, (30 + 18 * p) * u);
          ctx.restore();
        }
      }
      ctx.save();
      if (r.glitch > 0) ctx.translate(Math.round(Math.sin(t * 90) * 6 * u), 0);
      if (r.ouch > 0) ctx.translate(Math.round(Math.sin(t * 55) * 5 * u), 0);
      const bobY = (sliding || jh > 0 || st.phase !== 'playing') ? 0 : Math.abs(Math.sin(beatPh * Math.PI)) * 4 * u;
      let spr, poseH;
      if (sliding) { spr = IMG('kid_lean.png'); poseH = 152 * u; }
      else if (st.phase !== 'playing') { spr = IMG('kid_stand.png'); poseH = 184 * u; }
      else {
        const f = Math.floor(beatPh * 2) & 1;
        spr = IMG(f ? 'kid_run2.png' : 'kid_run1.png');
        poseH = 176 * u;
      }
      if (spr) {
        const w = poseH * spr.width / spr.height;
        ctx.drawImage(spr, pxm - w / 2, feet - jh - poseH - bobY, w, poseH);
      } else {
        ctx.fillStyle = '#f8e020';
        ctx.beginPath(); ctx.arc(pxm, feet - jh - 150 * u - bobY, 38 * u, 0, _TAU); ctx.fill();
        ctx.strokeStyle = '#1c1c2c'; ctx.lineWidth = 4 * u; ctx.stroke();
        ctx.fillStyle = '#f08cc0';
        ctx.fillRect(pxm - 30 * u, feet - jh - 110 * u - bobY, 60 * u, 80 * u);
      }
      ctx.restore();

      // —— 命中星屑 / 失误爆星 ——
      const hp = (t - r.hitT) / 0.38;
      if (hp >= 0 && hp < 1) {
        const gl = IMG('glow.png'), bu = IMG('burst.png');
        const fx = pxm + 20 * u, fy = feet - jh - 160 * u;
        ctx.save(); ctx.globalAlpha = 1 - hp;
        const gs = (120 + 90 * hp) * u;
        if (gl) ctx.drawImage(gl, fx - gs / 2, fy - gs / 2, gs, gs);
        if (bu) {
          const bh2 = (70 + 34 * hp) * u * (r.hitG === 'perfect' ? 1 : 0.8);
          const bw = bh2 * bu.width / bu.height;
          ctx.drawImage(bu, fx - bw / 2, fy - bh2 / 2, bw, bh2);
        }
        ctx.restore();
      }
      if (r.ouch > 0) {
        const bu = IMG('burst.png');
        if (bu) {
          const bh2 = 110 * u, bw = bh2 * bu.width / bu.height;
          ctx.save(); ctx.globalAlpha = Math.min(1, r.ouch / 0.25);
          ctx.drawImage(bu, pxm - 40 * u - bw / 2, feet - 190 * u, bw, bh2);
          ctx.restore();
        }
      }

      // —— glitch：老卡带式横向拉伸 + 撕裂线 ——
      if (r.glitch > 0) {
        const strength = Math.min(1, r.glitch / 0.25);
        const cv = ctx.canvas;
        if (cv && cv.width > 0) {
          ctx.save();
          for (let i = 0; i < 5; i++) {
            const sy = (i * H / 5 + ((t * 60) % 9)) | 0;
            const sh = H / 5 * 0.55;
            const dx = Math.sin(i * 2.1 + t * 24) * W * 0.05 * strength;
            try { ctx.drawImage(cv, 0, sy, W, sh, dx, sy, W * (1 + strength * 0.08), sh); } catch (e) {}
          }
          ctx.restore();
        }
        for (let i = 0; i < 6; i++) {
          const y = H * (0.12 + i * 0.14);
          ctx.fillStyle = i % 2 ? 'rgba(255,240,160,.30)' : 'rgba(255,80,40,.28)';
          ctx.fillRect(((Math.sin(t * 60 + i) + 1) / 2) * W * 0.2, y, W * 0.7, Math.max(2, H * 0.010));
        }
      }
    },
  };
})();

(function () {
  const lv = getLevel('hurdle');
  if (lv) lv.impl = makeRH(KitHurdle);
  globalThis.KitHurdle = KitHurdle;
})();
