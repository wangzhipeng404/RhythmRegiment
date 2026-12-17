//  1-4 那个的饵食 Feeding the Beast
//  原版是橘色小霸王龙「那个」：白肚皮、背上一排小刺，站在热带稀树草原（棕榈 + 火山）前等饭吃。
//  曲子是人声流行曲，拍点带反拍；花到嘴边的那一刻点击。
//  美术：原版素材（assets/scenes/dino/）——青色天空 + 金色草原 + 火山 + 恐龙/植物立绘。
const KitDino = (function () {
  const BPM = 104, PRE_BEATS = 1.5;
  const PRE = PRE_BEATS * 60 / BPM;
  const P = [];
  [0, 1.5, 2, 3.5, 4, 6, 7.5, 8, 9.5, 10, 12, 13.5, 14, 15.5, 16,
   18, 19.5, 20, 21.5, 22, 24, 25.5, 26, 27.5, 28]
    .forEach(b => P.push({ beat: b, kind: 'tap', pre: PRE }));

  const SONG = [];
  [[0, 7], [0.5, 7], [1.5, 9], [2, 7], [3, 4],
   [4, 5], [5, 4], [6, 2], [7, 4],
   [8, 7], [8.5, 7], [9.5, 9], [10, 11], [11, 9],
   [12, 7], [13, 5], [14, 4], [15, 2],
   [16, 4], [16.5, 5], [17.5, 7], [18, 9], [19, 7],
   [20, 5], [21, 4], [22, 2], [23, 4],
   [24, 7], [24.5, 9], [25.5, 11], [26, 12], [27, 11],
   [28, 9], [29, 7], [30, 5], [31, 4]].forEach(([b, n]) => SONG.push({ b, n }));
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 1.5, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }, { b: 3.5, s: 'hat' }];

  const GY = () => H * 0.82;
  const IMG = (n) => Art.image('assets/scenes/dino/' + n);
  const GEO = () => {
    const gy = GY();
    const wB = W * 0.34, hB = wB * 162 / 277;
    const wH = W * 0.235, hH = wH * 172 / 198;
    const hx = W * 0.205, hy = gy - hB - hH * 0.16;
    return { gy, wB, hB, wH, hH, hx, hy, bx: W * 0.13 };
  };
  const MX = () => { const g = GEO(); return g.hx + g.wH * 0.30; };
  const MY = () => { const g = GEO(); return g.hy + g.hH * 0.05; };
  const SX = () => W * 1.05, SY = () => H * 0.26;
  const PETAL = ['#ff8fb1', '#ffcf3f', '#9b6bd9', '#ff8f6b'];
  const FOODS = ['plant_green', 'plant_red', 'blob_purple', 'blob_yellow', 'sprout', 'fruit_swirl', 'wad_green', 'tree_brown'];
  const FOOD_H = { plant_green: 86, plant_red: 86, blob_purple: 78, blob_yellow: 74, sprout: 76, fruit_orange: 58, fruit_swirl: 64, wad_green: 60, tree_brown: 84, heart_pink: 70, heart_green: 70 };

  return {
    id: 'dino', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '那个的饵食', subtitle: ['橘色小恐龙「那个」等着吃花', '曲子带反拍：花到嘴边的那一刻点击'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) { st.runtime = { snap: 0, ouch: 0, chew: 0, bits: [] }; },

    onCue(c, t, st) { playSfx('whoosh'); },

    onHit(c, g, t, st) {
      st.runtime.snap = 0.22; st.runtime.chew = 0.3;
      playSfx('chomp'); if (g === 'perfect') playSfx('ding');
      st.runtime.bits.push({ t, x: MX(), y: MY(), col: PETAL[Math.floor(c.beat) % PETAL.length] });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.snap > 0) r.snap -= dt;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.chew > 0) r.chew -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.45);
    },

    draw(ctx, st, t) {
      const gy = GY(), mx = MX(), my = MY();
      const g = GEO();
      const r = st.runtime;
      const hs = H / 506;

      // —— 背景：原版青色天空 + 太阳 + 绿云 + 火山 + 金色稀树草原 + 草地星球 ——
      const bgI = IMG('bg.jpg');
      if (bgI) {
        ctx.drawImage(bgI, 0, 0, W, H);
      } else {
        const gr = ctx.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, '#45d8e8'); gr.addColorStop(0.7, '#aef2cf'); gr.addColorStop(1, '#e8f8b8');
        ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      }
      // 太阳
      const sunI = IMG('sun.png');
      if (sunI) { const sw = 110 * hs; ctx.drawImage(sunI, W * 0.865 - sw / 2, H * 0.10 - sw / 2, sw, sw * sunI.height / sunI.width); }
      // 绿云（缓慢飘）
      const puffI = IMG('puff.png');
      if (puffI) {
        [[0.10, 0.085, 1.05, 6], [0.44, 0.045, 0.72, 9], [0.66, 0.16, 0.56, 5], [0.30, 0.22, 0.42, 4]].forEach(([px, py, sc2, sp]) => {
          const pw = 150 * hs * sc2, ph = pw * puffI.height / puffI.width;
          const x = ((px * W + t * sp) % (W + 200)) - 100;
          ctx.drawImage(puffI, x, py * H + Math.sin(t * 0.9 + px * 20) * 3, pw, ph);
        });
      }
      // 远处火山
      const volI = IMG('volcano.png');
      if (volI) { const vh = 205 * hs, vw = vh * volI.width / volI.height; ctx.drawImage(volI, W * 0.555, 0.75 * H - vh - 6, vw, vh); }
      // 草原全景条
      const savI = IMG('savanna.png');
      if (savI) {
        const sw = W * 1.06, sh = sw * savI.height / savI.width;
        ctx.drawImage(savI, -W * 0.03, 0.75 * H - sh, sw, sh);
      }
      // 草地星球（角色站的前景地面）
      const plI = IMG('planet.png');
      if (plI) {
        const pw = 760 * hs;
        ctx.drawImage(plI, W * 0.5 - pw / 2, 0.755 * H - 2, pw, pw * plI.height / plI.width);
      } else {
        ctx.fillStyle = '#9ee23c';
        ctx.beginPath(); ctx.ellipse(W * 0.5, 0.86 * H + H * 0.3, W * 0.62, H * 0.36, 0, 0, _TAU); ctx.fill();
      }

      // —— 小恐龙「那个」——
      const snapP = r.snap > 0 ? Math.min(1, r.snap / 0.22) : 0;
      const chewing = r.chew > 0 && r.chew < 0.10;
      const chomping = r.snap > 0.02 || chewing;
      const headBob = Math.sin(t * 2.2) * H * 0.004;
      const shake = r.ouch > 0 ? Math.sin(t * 40) * W * 0.007 : 0;

      // 地面影子
      ctx.save(); ctx.fillStyle = 'rgba(30,60,28,.26)';
      ctx.beginPath(); ctx.ellipse(g.bx + g.wB * 0.12, gy + H * 0.012, g.wB * 0.52, H * 0.02, 0, 0, _TAU); ctx.fill(); ctx.restore();
      // 身体
      const bodyI = IMG('dino_body.png');
      if (bodyI) ctx.drawImage(bodyI, g.bx - g.wB / 2, gy - g.hB, g.wB, g.hB);
      // 头（闭口 / 张嘴切换）
      const headI = chomping ? IMG('dino_open.png') : IMG('dino_head.png');
      if (headI) {
        const hw = chomping ? g.wH * 188 / 198 : g.wH, hh = chomping ? g.hH * 185 / 172 : g.hH;
        ctx.save();
        ctx.translate(g.hx + shake, g.hy + headBob);
        if (r.ouch > 0) ctx.rotate(Math.sin(t * 34) * 0.05);
        ctx.drawImage(headI, -hw / 2, -hh / 2 - (chomping && snapP > 0.5 ? H * 0.012 : 0), hw, hh);
        ctx.restore();
      }
      // 名字标签
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.round(H * 0.036)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(35,33,43,.6)';
      ctx.strokeText('那个', g.hx, g.hy - g.hH * 0.62);
      ctx.fillText('那个', g.hx, g.hy - g.hH * 0.62);

      // 飞来的食物（植物/果实立绘，按拍点轮换）
      for (const c of st.cues) {
        if (!c.fired || c.judged) continue;
        const k = (c.t - t) / c.pre;
        if (k > 1 || k < 0) continue;
        const p = 1 - k;
        const hi = c.tag === 'high';
        const fname = FOODS[Math.floor(c.beat) % FOODS.length];
        const fI = IMG(fname + '.png');
        const x = SX() + (mx - SX()) * p;
        const y = SY() + (my - SY()) * p - Math.sin(p * Math.PI) * H * (hi ? 0.22 : 0.10);
        const fh = (FOOD_H[fname] || 76) * hs, fw = fh * (fI ? fI.width / fI.height : 1);
        if ((hi && p > 0.5) || p > 0.86) {
          const gl = IMG('glow.png');
          if (gl) { ctx.save(); ctx.globalAlpha = 0.85; const gs = fh * 1.9; ctx.drawImage(gl, x - gs / 2, y - gs / 2, gs, gs); ctx.restore(); }
        }
        if (fI) {
          ctx.save();
          ctx.translate(x, y); ctx.rotate(Math.sin(p * 6 + c.beat) * 0.14);
          ctx.drawImage(fI, -fw / 2, -fh / 2, fw, fh);
          ctx.restore();
        } else {
          Art.circle(x, y, fh * 0.3, PETAL[Math.floor(c.beat) % PETAL.length]);
        }
      }
      // 吃到：爱心飘起
      for (const f of r.bits) {
        const p = (t - f.t) / 0.45;
        const hn = (f.col === PETAL[1] || f.col === PETAL[3]) ? 'heart_green.png' : 'heart_pink.png';
        const hI = IMG(hn);
        if (!hI) continue;
        ctx.save();
        const ar = hI.height / hI.width;
        const hw = H * (0.085 + 0.05 * p);
        ctx.globalAlpha = 1 - p;
        ctx.drawImage(hI, f.x - hw / 2 + Math.sin(p * 5) * H * 0.02, f.y - H * 0.07 - p * H * 0.16 - hw * ar / 2, hw, hw * ar);
        const hw2 = H * 0.05;
        ctx.globalAlpha = (1 - p) * 0.85;
        ctx.drawImage(hI, f.x - H * 0.11 - p * H * 0.09 - hw2 / 2, f.y + H * 0.02 - p * H * 0.07 - hw2 * ar / 2, hw2, hw2 * ar);
        ctx.drawImage(hI, f.x + H * 0.09 + p * H * 0.09 - hw2 / 2, f.y + H * 0.04 - p * H * 0.05 - hw2 * ar / 2, hw2, hw2 * ar);
        ctx.restore();
      }
    },
  };
})();

(function () {
  const lv = getLevel('dino');
  if (lv) lv.impl = makeRH(KitDino);
  globalThis.KitDino = KitDino;
})();
