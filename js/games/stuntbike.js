//  2-2 飞车特技 Stop N Go N Stop
//  三辆小车（你＝中间的红车）沿着城市大道兜风，天色随曲目白天→黄昏→入夜渐变：
//  游乐园摩天轮/过山车、悬索大桥、亮窗霓虹大楼的天际线在身后滚动；黄昏有客机掠过，
//  入夜后月亮升起、直升机打着探照灯巡弋。
//  听到「プップー」喇叭（橙色气泡 + 蓝色感叹号）→ 下一拍刹车；听到 dink,dink,3,2,1
//  → 数到 1 踩油门。刹车冒白烟、油门冲刺带速度线；三车 A（悠闲）/B（用力）两套表情。
//  美术：原版素材（assets/scenes/stuntbike/）——车/数字 3·2·1/感叹号/蓝手指/气泡/
//  烟雾/星屑/电光、city.png 天际线长卷、lamp.png 路灯、heli.png、plane.png、sky_night.jpg；
//  stuntbike2 用 type_01 尾翼车（n_*.png）并始终夜天。
const KitStuntbike = (function () {
  const BPM = 120, BS = 60 / BPM;
  const P = [];
  const STARTS = [0, 6, 12, 18, 24, 30, 36, 39];
  STARTS.forEach((b, i) => {
    if (i % 2 === 0) P.push({ beat: b + 1, kind: 'tap', pre: 1 * BS, tag: 'brake' });
    else P.push({ beat: b + 4, kind: 'tap', pre: 4 * BS, tag: 'gas' });
  });

  const SONG = [];
  for (let bar = 0; bar < 12; bar++) {
    [[0, 4], [1, 7], [2, 4], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const IMG = (n) => Art.image('assets/scenes/stuntbike/' + n);
  const STOPS = [0, 0.12, 0.25, 0.40, 0.55, 0.70, 0.85, 1];
  // 天空竖渐变采样色（原版 bg_img_00.png：白天 / 黄昏，夜色用 sky_night.jpg）
  const SKY_DAY = [[99, 173, 211], [127, 175, 199], [156, 177, 186], [181, 187, 179], [200, 197, 175], [219, 207, 170], [236, 216, 166], [247, 222, 165]];
  const SKY_SET = [[0, 51, 99], [41, 72, 112], [79, 87, 115], [147, 124, 111], [229, 174, 96], [254, 171, 71], [254, 133, 0], [254, 129, 0]];
  const SKY_NIGHT = [[2, 10, 25], [7, 13, 75], [10, 14, 110], [8, 12, 90], [11, 39, 114], [16, 58, 107], [18, 62, 96], [16, 46, 80]];
  const HORIZON = () => H * 0.700;
  const CAR_G = () => H * 0.875;
  const CARS = [
    { cx: 0.205, w: 0.200, col: 'blue', i: 0 },
    { cx: 0.500, w: 0.225, col: 'red', i: 1 },
    { cx: 0.795, w: 0.200, col: 'grey', i: 2 },
  ];

  function skyWeights(st, t) {
    if (st.O && st.O.night) return { d: 0, s: 0, n: 1 };
    const p = (t - st.playStart) / (48 * st.beatSec);
    const sm = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
    const n = sm((p - 0.64) / 0.07);
    const d = 1 - sm((p - 0.30) / 0.08);
    const s = Math.max(0, 1 - d - n);
    return { d, s, n };
  }

  function drawSky(st, t) {
    const w = skyWeights(st, t);
    const g = ctx.createLinearGradient(0, 0, 0, H);
    for (let i = 0; i < 8; i++) {
      const c0 = Math.round(SKY_DAY[i][0] * w.d + SKY_SET[i][0] * w.s + SKY_NIGHT[i][0] * w.n);
      const c1 = Math.round(SKY_DAY[i][1] * w.d + SKY_SET[i][1] * w.s + SKY_NIGHT[i][1] * w.n);
      const c2 = Math.round(SKY_DAY[i][2] * w.d + SKY_SET[i][2] * w.s + SKY_NIGHT[i][2] * w.n);
      g.addColorStop(STOPS[i], 'rgb(' + c0 + ',' + c1 + ',' + c2 + ')');
    }
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (w.n > 0.01) {
      const sk = IMG('sky_night.jpg');
      if (sk) { ctx.save(); ctx.globalAlpha = w.n; ctx.drawImage(sk, 0, 0, W, H); ctx.restore(); }
      // 月亮 + 光晕
      ctx.save();
      ctx.globalAlpha = w.n;
      const mx = W * 0.865, my = H * 0.155, mr = H * 0.034;
      const mg = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 4.2);
      mg.addColorStop(0, 'rgba(255,252,235,.55)'); mg.addColorStop(1, 'rgba(255,252,235,0)');
      ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr * 4.2, 0, _TAU); ctx.fill();
      ctx.fillStyle = '#fdfbf0'; ctx.beginPath(); ctx.arc(mx, my, mr, 0, _TAU); ctx.fill();
      ctx.restore();
    }
    return w;
  }

  function carState(st, t, car) {
    const r = st.runtime;
    if (car.col === 'red') {
      const rot = r.brake > 0 ? -0.045 : (r.gas > 0 ? 0.035 : 0);
      return { pose: (r.brake > 0 || r.gas > 0) ? 'b' : 'a', rot, dx: r.ouch > 0 ? Math.sin(t * 38) * W * 0.005 : 0 };
    }
    let act = false, rot = 0;
    if (st.phase === 'playing') {
      for (const cu of st.cues) {
        const dtc = t - cu.t;
        if (cu.tag === 'brake' && dtc >= -0.01 && dtc < 0.5) { act = true; rot = -0.04; }
        else if (cu.tag === 'gas' && dtc >= -0.01 && dtc < 0.6) { act = true; rot = 0.03; }
      }
    }
    return { pose: act ? 'b' : 'a', rot, dx: 0 };
  }

  function drawCar(st, t, car, wts) {
    const r = st.runtime, baseW = W * car.w;
    const stt = carState(st, t, car);
    const nightSp = !!(st.O && st.O.night);
    const spr = IMG((nightSp ? 'n_' : 'car_') + car.col + '_' + stt.pose + '.png');
    const k = baseW / 313;
    let sw = 313 * k, sh = 208 * k;
    if (spr) { sw = spr.width * k; sh = spr.height * k; }
    const bob = r.speed > 0.25 ? Math.sin(t * 12 + car.i * 1.9) * H * 0.0035 * Math.min(1, r.speed) : Math.sin(t * 47 + car.i * 2.1) * H * 0.0014;
    const gy = CAR_G();
    const cx = W * car.cx + stt.dx;
    const bot = gy + bob;
    ctx.save();
    ctx.fillStyle = 'rgba(8,10,20,.30)';
    ctx.beginPath(); ctx.ellipse(cx, gy + H * 0.010, sw * 0.42, H * 0.018, 0, 0, _TAU); ctx.fill();
    ctx.restore();
    // 夜里车头灯光束（车头朝左）
    if (wts.n > 0.05) {
      const hx = cx - sw * 0.40, hy = bot - sh * 0.26;
      const bg2 = ctx.createLinearGradient(hx, hy, hx - sw * 0.95, hy + sh * 0.22);
      bg2.addColorStop(0, 'rgba(255,245,190,' + (0.34 * wts.n).toFixed(3) + ')');
      bg2.addColorStop(1, 'rgba(255,245,190,0)');
      ctx.save();
      ctx.fillStyle = bg2;
      ctx.beginPath();
      ctx.moveTo(hx, hy - sh * 0.05);
      ctx.lineTo(hx - sw * 0.95, hy + sh * 0.10);
      ctx.lineTo(hx - sw * 0.95, hy + sh * 0.30);
      ctx.lineTo(hx, hy + sh * 0.05);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(cx, bot);
    ctx.rotate(stt.rot);
    if (spr) ctx.drawImage(spr, -sw / 2, -sh, sw, sh);
    else {
      ctx.fillStyle = car.col === 'red' ? '#e5402e' : car.col === 'blue' ? '#2aa7e0' : '#b9bdc6';
      ctx.fillRect(-sw / 2, -sh * 0.82, sw, sh * 0.80);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.strokeRect(-sw / 2, -sh * 0.82, sw, sh * 0.80);
    }
    ctx.restore();
    return { cx, gy, sw, sh, top: bot - sh };
  }

  return {
    id: 'stuntbike', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '飞车特技', subtitle: ['听到喇叭 → 下一拍刹车', '听到 dink dink 3 2 1 → 数到点踩油门'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) { st.runtime = { marks: [], brake: 0, gas: 0, ouch: 0, count: null, dist: 0, speed: 1, hitT: -9, hitG: '' }; },

    onCue(c, t, st) {
      const r = st.runtime, bs = st.beatSec;
      if (c.tag === 'brake') {
        playSfx('horn');
      } else {
        // 倒数序列从 b 拍（c.t - 4*bs）开始：dink, dink, 3, 2, 1，末拍与油门 cue 对齐
        const base = c.t - 4 * bs;
        r.marks.push({ at: base, s: 'dink' });
        r.marks.push({ at: base + bs, s: 'dink' });
        r.marks.push({ at: base + 2 * bs, s: 'tick', txt: '3' });
        r.marks.push({ at: base + 3 * bs, s: 'tick', txt: '2' });
        r.marks.push({ at: base + 4 * bs, s: 'tickGo', txt: '1' });
      }
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      if (c.tag === 'brake') { r.brake = 0.45; playSfx('stomp'); }
      else { r.gas = 0.5; playSfx('whoosh'); }
      r.hitT = t; r.hitG = g;
      if (g === 'perfect') playSfx('ding');
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.brake > 0) r.brake -= dt;
      if (r.gas > 0) r.gas -= dt;
      if (r.ouch > 0) r.ouch -= dt;
      let target = 1;   // 视觉车速：巡航 1；NPC 按拍刹车停下 / 油门冲刺（不随玩家判定改变）
      if (st.phase === 'playing') {
        for (let i = r.marks.length - 1; i >= 0; i--) {
          const m = r.marks[i];
          if (t >= m.at) {
            playSfx(m.s);
            if (m.txt) r.count = { txt: m.txt, t };
            r.marks.splice(i, 1);
          }
        }
        if (r.count && t - r.count.t > 0.45) r.count = null;
        let lastB = -1e9, lastG = -1e9;
        for (const cu of st.cues) {
          if (t >= cu.t) {
            if (cu.tag === 'brake') lastB = Math.max(lastB, cu.t);
            else if (cu.tag === 'gas') lastG = Math.max(lastG, cu.t);
          }
        }
        if (lastB > lastG) {
          const nxt = st.cues.find(cu => cu.tag === 'gas' && cu.t > t);
          target = (nxt && nxt.t - t < 12 * st.beatSec) ? 0 : 1;
        }
        if (t - lastG >= 0 && t - lastG < 1.1) target = Math.max(target, 2.4);
      }
      r.speed += (target - r.speed) * Math.min(1, dt * (target < r.speed ? 8 : 5));
      r.dist += dt * r.speed;
    },

    draw(ctx, st, t) {
      const r = st.runtime, bs = st.beatSec;
      const wts = drawSky(st, t);
      const gyLine = HORIZON();
      const ground = CAR_G();
      const pSong = Math.max(0, Math.min(1, (t - st.playStart) / (48 * bs)));

      // —— 客机（黄昏掠过） ——
      const pl = IMG('plane.png');
      if (pl && wts.s > 0.05) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, wts.s) * 0.95;
        const ph = H * 0.11, pw = ph * pl.width / pl.height;
        const px = W * (1.12 - 0.30 * pSong), py = H * (0.15 + 0.02 * Math.sin(t * 0.5));
        ctx.drawImage(pl, px - pw, py, pw, ph);
        ctx.restore();
      }
      // —— 直升机（夜里巡弋 + 探照灯） ——
      const hl = IMG('heli.png');
      if (hl && wts.n > 0.05) {
        const hh = H * 0.085, hw = hh * hl.width / hl.height;
        const hx = W * (0.16 + 0.05 * Math.sin(t * 0.35)), hy = H * (0.115 + 0.012 * Math.sin(t * 0.9));
        ctx.save();
        ctx.globalAlpha = wts.n * 0.20;
        const lg = ctx.createLinearGradient(hx, hy + hh * 0.7, hx + W * 0.10, ground);
        lg.addColorStop(0, 'rgba(230,240,255,.9)'); lg.addColorStop(1, 'rgba(230,240,255,0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(hx + hw * 0.10, hy + hh * 0.75);
        ctx.lineTo(hx + W * 0.26, ground);
        ctx.lineTo(hx - W * 0.06, ground);
        ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.globalAlpha = Math.min(1, wts.n * 1.2);
        ctx.translate(hx, hy + hh * 0.5 + Math.sin(t * 2.2) * H * 0.004);
        ctx.rotate(-0.03 + 0.025 * Math.sin(t * 0.7));
        ctx.drawImage(hl, -hw / 2, -hh / 2, hw, hh);
        ctx.restore();
      }

      // —— 城市天际线长卷（随车速向左滚动、循环） ——
      const city = IMG('city.png');
      const chH = H * 0.50, chW = chH * 2048 / 560;
      if (city) {
        const off = -((r.dist * W * 0.15) % chW);
        ctx.drawImage(city, off, gyLine - chH + H * 0.025, chW, chH);
        ctx.drawImage(city, off + chW, gyLine - chH + H * 0.025, chW, chH);
      } else {
        ctx.fillStyle = '#20283f';
        for (let i = 0; i < 9; i++) {
          const bw2 = W * (0.08 + (i % 3) * 0.02), bh2 = H * (0.18 + (i % 4) * 0.06);
          ctx.fillRect(i * W * 0.125, gyLine - bh2 + H * 0.03, bw2, bh2);
        }
      }

      // —— 路面 + 路缘 + 车道虚线 ——
      ctx.save();
      const rg = ctx.createLinearGradient(0, gyLine, 0, H);
      rg.addColorStop(0, '#343848'); rg.addColorStop(0.35, '#2a2e3c'); rg.addColorStop(1, '#1b1e29');
      ctx.fillStyle = rg; ctx.fillRect(0, gyLine, W, H - gyLine);
      ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(0, gyLine, W, H * 0.008);
      const roadH = H - gyLine;
      const sp1 = W * 0.115, w1 = W * 0.062;
      const tr1 = (r.dist * W * 0.26) % sp1;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.40 + 0.12 * wts.n).toFixed(3) + ')';
      for (let i = -1; i < Math.ceil(W / sp1) + 2; i++) ctx.fillRect(i * sp1 - tr1, gyLine + roadH * 0.80, w1, H * 0.013);
      const sp2 = W * 0.19, w2 = W * 0.040;
      const tr2 = (r.dist * W * 0.17) % sp2;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.26 + 0.08 * wts.n).toFixed(3) + ')';
      for (let i = -1; i < Math.ceil(W / sp2) + 2; i++) ctx.fillRect(i * sp2 - tr2, gyLine + roadH * 0.26, w2, H * 0.007);
      ctx.restore();

      // —— 路灯（路沿滚动，夜里发光） ——
      const lp = IMG('lamp.png');
      if (lp) {
        const lh = H * 0.255, lw = lh * lp.width / lp.height;
        const lsp = W * 0.86;
        const ltr = (r.dist * W * 0.22) % lsp;
        for (let i = -1; i < 2; i++) {
          const lx = i * lsp + W * 0.12 - ltr;
          if (lx < -lw * 1.2 || lx > W + lw * 0.2) continue;
          const ly = gyLine - lh + H * 0.075;
          ctx.drawImage(lp, lx, ly, lw, lh);
          if (wts.n > 0.05) {
            ctx.save(); ctx.globalAlpha = wts.n * 0.55;
            const gx = lx + lw * 0.80, gy2 = ly + lh * 0.07;
            const lgp = ctx.createRadialGradient(gx, gy2, 0, gx, gy2, H * 0.12);
            lgp.addColorStop(0, 'rgba(255,248,210,.85)'); lgp.addColorStop(1, 'rgba(255,248,210,0)');
            ctx.fillStyle = lgp; ctx.beginPath(); ctx.arc(gx, gy2, H * 0.12, 0, _TAU); ctx.fill();
            ctx.restore();
          }
        }
      }

      // —— 三辆车 ——
      const infos = CARS.map((car) => drawCar(st, t, car, wts));

      // —— 刹车/油门烟雾 ——
      const sm = IMG('smoke.png');
      if (sm) {
        for (const cu of st.cues) {
          const dtc = t - cu.t;
          if (dtc < 0 || dtc > 0.62) continue;
          if (cu.tag !== 'brake' && cu.tag !== 'gas') continue;
          for (const car of CARS) {
            const cw = W * car.w, cx = W * car.cx;
            for (let k = 0; k < 3; k++) {
              const p = (dtc - k * 0.06) / 0.45;
              if (p <= 0 || p >= 1) continue;
              const ss = cw * (cu.tag === 'brake' ? 0.20 + 0.20 * p : 0.13 + 0.13 * p) * (k === 1 ? 0.8 : 1);
              const sh2 = ss * sm.height / sm.width;
              const sx = cu.tag === 'brake'
                ? cx + cw * (0.10 + 0.28 * k) + p * W * 0.045
                : cx + cw * (0.34 + 0.05 * k) + p * W * 0.05;
              const sy = ground - H * (0.025 + 0.055 * p) - (k === 2 ? H * 0.03 : 0);
              ctx.save(); ctx.globalAlpha = (1 - p) * 0.85;
              ctx.drawImage(sm, sx - ss / 2, sy - sh2 / 2, ss, sh2);
              ctx.restore();
            }
          }
        }
      }

      // —— 油门速度线 ——
      let boost = r.gas > 0 ? 1 : 0;
      if (st.phase === 'playing') {
        for (const cu of st.cues) {
          if (cu.tag !== 'gas') continue;
          const d = t - cu.t;
          if (d >= 0 && d < 0.9) boost = Math.max(boost, 1 - d / 0.9);
        }
      }
      if (boost > 0.02) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,' + (0.55 * boost).toFixed(3) + ')';
        ctx.lineWidth = Math.max(2, H * 0.005); ctx.lineCap = 'round';
        for (let i = 0; i < 9; i++) {
          const y = H * (0.16 + i * 0.075);
          const sp3 = W * (0.9 + (i % 3) * 0.25);
          const x = W - ((t * sp3 + i * 197.3) % (W * 1.3));
          const len = W * (0.10 + (i % 4) * 0.03);
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y); ctx.stroke();
        }
        ctx.restore();
      }

      // —— UI ——
      const red = infos[1];
      const redCx = red ? red.cx : W * 0.5;
      const redTop = red ? red.top : ground - H * 0.27;
      const redW = red ? red.sw : W * 0.225;

      // 指向你的手（待机/开头 1.5 拍）
      if (t < st.playStart + 1.5 * bs) {
        const hd = IMG('hand.png');
        if (hd) {
          const hw = W * 0.135, hh = hw * hd.height / hd.width;
          let al = 1;
          if (t > st.playStart + 0.8 * bs) al = Math.max(0, 1 - (t - (st.playStart + 0.8 * bs)) / (0.7 * bs));
          if (al > 0.01) {
            const hx = redCx - redW * 0.52 - hw * 0.86 + Math.sin(t * 5) * W * 0.006;
            const hy = redTop + redW * 0.16 + Math.sin(t * 7) * H * 0.008;
            ctx.save(); ctx.globalAlpha = al;
            ctx.drawImage(hd, hx, hy, hw, hh);
            ctx.restore();
          }
        }
      }

      // 喇叭：蓝色感叹号 + 橙色气泡「プップー」
      const exOn = st.cues.find(cu => cu.tag === 'brake' && t >= cu.t - cu.pre && t <= cu.t + 0.38);
      if (exOn) {
        const p = t - (exOn.t - exOn.pre);
        const pop = 0.72 + 0.28 * Math.min(1, p / 0.14);
        const fade = exOn.t + 0.2 < t ? Math.max(0, 1 - (t - (exOn.t + 0.2)) / 0.18) : 1;
        const ex = IMG('exclaim.png'), ed = IMG('exclaim_dot.png'), bb = IMG('bubble_orange.png');
        const eh = H * 0.155 * pop;
        const jx = Math.sin(t * 34) * W * 0.002;
        if (ex) {
          const ew = eh * ex.width / ex.height;
          const ey = redTop - eh - H * 0.055;
          ctx.save(); ctx.globalAlpha = fade;
          ctx.drawImage(ex, redCx - ew / 2 + jx - W * 0.005, ey - eh * 0.22, ew, eh);
          if (ed) {
            const ds = eh * 0.24;
            ctx.drawImage(ed, redCx - ds / 2 + jx - W * 0.005, ey - eh * 0.05 + eh * 0.02, ds, ds * ed.height / ed.width);
          }
          ctx.restore();
        }
        if (bb) {
          const bw = W * 0.088 * pop, bh = bw * bb.height / bb.width;
          const bx = redCx + redW * 0.30, by = redTop - bh * 0.78 + Math.sin(t * 9) * H * 0.004;
          ctx.save(); ctx.globalAlpha = fade;
          ctx.drawImage(bb, bx, by, bw, bh);
          ctx.fillStyle = '#5c2c10';
          ctx.font = 'bold ' + Math.round(H * 0.028 * pop) + 'px sans-serif';
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('プップー', bx + bw * 0.50, by + bh * 0.40);
          ctx.restore();
        }
      }

      // 倒数大数字 3 / 2 / 1
      if (r.count) {
        const p = (t - r.count.t) / 0.45;
        if (p >= 0 && p < 1) {
          const nd = IMG('num_' + r.count.txt + '.png');
          const pop = 1 + 0.40 * Math.pow(1 - Math.min(1, p * 5), 2);
          const nh = H * 0.235 * pop;
          const al = p > 0.72 ? Math.max(0, (1 - p) / 0.28) : 1;
          if (nd) {
            const nw = nh * nd.width / nd.height;
            ctx.save(); ctx.globalAlpha = al;
            ctx.drawImage(nd, W * 0.5 - nw / 2, H * 0.235 - nh / 2, nw, nh);
            ctx.restore();
          } else {
            ctx.save(); ctx.globalAlpha = al;
            ctx.font = 'bold ' + Math.round(nh) + 'px sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillStyle = '#3ea2f5';
            ctx.fillText(r.count.txt, W * 0.5, H * 0.235);
            ctx.restore();
          }
        }
      }

      // 命中星屑（你）
      const hp = (t - r.hitT) / 0.42;
      if (hp >= 0 && hp < 1) {
        const gl = IMG('glow.png'), sd = IMG('star.png');
        const sx = redCx + W * 0.01, sy = redTop - H * 0.03;
        ctx.save(); ctx.globalAlpha = 1 - hp;
        const gs = H * (0.14 + 0.12 * hp) * (r.hitG === 'perfect' ? 1.15 : 0.85);
        if (gl) ctx.drawImage(gl, sx - gs / 2, sy - gs / 2, gs, gs);
        if (sd) {
          const ss = H * (0.085 + 0.05 * hp) * (r.hitG === 'perfect' ? 1.1 : 0.8);
          ctx.translate(sx, sy); ctx.rotate(hp * 1.4);
          ctx.drawImage(sd, -ss / 2, -ss / 2, ss, ss * sd.height / sd.width);
        }
        ctx.restore();
      }

      // 失误电光（你）
      if (r.ouch > 0) {
        const zp = IMG('zap.png');
        if (zp) {
          const zw = W * 0.085 * (1 + 0.12 * Math.sin(t * 42)), zh = zw * zp.height / zp.width;
          ctx.save(); ctx.globalAlpha = Math.min(1, r.ouch / 0.25);
          ctx.drawImage(zp, redCx - zw / 2, redTop - zh * 1.15, zw, zh);
          ctx.restore();
        }
      }
    },
  };
})();

(function () {
  const lv = getLevel('stuntbike');
  if (lv) lv.impl = makeRH(KitStuntbike);
  globalThis.KitStuntbike = KitStuntbike;
})();
