//  2-1 呱呱火箭 Ribbit Rocket
//  池塘上方坐着一只「青蛙国王」：它张嘴吐下伙伴青蛙，小蛙落到你的荷叶上，
//  落定那一拍点击把它弹上天。你是画面中央荷叶上的绿青蛙。
//  国王张嘴 = 青蛙要来了；快段镜头会慢慢推近、彩虹升起。
//  美术：原版素材（assets/scenes/frogrocket/）——荷塘背景、青蛙国王巨身三态嘴、荷叶、火箭蛙、水花。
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

  const IMG = (n) => Art.image('assets/scenes/frogrocket/' + n);
  // 国王合成图（900x860 画框）内嘴部锚点的相对位置，与 build_frogrocket.py 一致
  const KING_ASPECT = 900 / 860;
  const KING_MX = 0.6334, KING_MY = 0.3138;
  const FROG_COLS = ['lime', 'pink', 'teal'];
  const colOf = (beat) => FROG_COLS[((Math.round(beat) % 3) + 3) % 3];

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
      const py = PADY(), px = PADX();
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

      // 快段镜头推近 + 彩虹升起
      const bp = st.phase === 'playing' ? (t - st.playStart) / bs : -1;
      const zoom = bp >= 30 ? 1 + Math.min(0.14, (bp - 30) * 0.03) : 1;
      const fx = PADX(), fy = PADY() - H * 0.16;

      // 精灵绘制：以中心定位，可带旋转/缩放/透明度；无图返回 false 走 fallback
      const spr = (img, cx, cy, w, o) => {
        if (!img) return false;
        o = o || {};
        const h = w * img.height / img.width;
        ctx.save();
        if (o.alpha !== undefined) ctx.globalAlpha *= Math.max(0, o.alpha);
        if (o.rot || o.sx || o.sy) {
          ctx.translate(cx, cy);
          if (o.rot) ctx.rotate(o.rot);
          if (o.sx || o.sy) ctx.scale(o.sx || 1, o.sy || 1);
          ctx.translate(-cx, -cy);
        }
        ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
        ctx.restore();
        return true;
      };

      Art.camera(zoom, fx, fy, () => {
        // —— 背景：原版荷塘大图 ——
        const bgI = IMG('bg.jpg');
        if (bgI) {
          ctx.drawImage(bgI, 0, 0, W, H);
        } else {
          const g = ctx.createLinearGradient(0, 0, 0, H);
          g.addColorStop(0, '#b5ece9'); g.addColorStop(0.44, '#a4c6df');
          g.addColorStop(0.45, '#c2dcf0'); g.addColorStop(1, '#728abf');
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }

        // —— 快段彩虹（在国王背后升起） ——
        if (zoom > 1.001) {
          const rainI = IMG('rainbow.png');
          if (rainI) {
            const rw = W * 0.98, rh = rw * rainI.height / rainI.width;
            ctx.save();
            ctx.globalAlpha = Math.min(1, (zoom - 1) / 0.14) * 0.82;
            ctx.drawImage(rainI, W * 0.5 - rw / 2, H * 0.47 - rh, rw, rh);
            ctx.restore();
          }
        }

        // —— 青蛙国王：巨身 + 三态嘴（嘴部对准 MOUTH 上方） ——
        const kw = H * 0.68, kh = kw / KING_ASPECT;
        const kx = W * 0.5 - KING_MX * kw, ky = H * 0.155 - KING_MY * kh;
        const kBody = IMG('king_body.png');
        const kHead = IMG(kingOpen < 0.30 ? 'king_head0.png' : kingOpen < 0.68 ? 'king_head1.png' : 'king_head2.png');
        if (kBody && kHead) {
          ctx.drawImage(kBody, kx, ky, kw, kh);
          ctx.drawImage(kHead, kx, ky, kw, kh);
        } else {
          Art.circle(W * 0.5, H * 0.07, H * 0.15, '#43b89c');
        }
        // 地平线雾带：把国王下半身融进池面
        const hz = ctx.createLinearGradient(0, H * 0.34, 0, H * 0.53);
        hz.addColorStop(0, 'rgba(214,236,246,0)');
        hz.addColorStop(0.48, 'rgba(214,236,246,0.59)');
        hz.addColorStop(1, 'rgba(214,236,246,0)');
        ctx.fillStyle = hz; ctx.fillRect(0, H * 0.34, W, H * 0.19);

        // —— 荷叶：主荷叶 + 左右同伴位（带水面软影） ——
        const padShadow = (cx, cy, w, h, a) => {
          ctx.save(); ctx.fillStyle = 'rgba(34,62,112,' + a + ')';
          ctx.beginPath(); ctx.ellipse(cx, cy + h * 0.46, w * 0.42, h * 0.32, 0, 0, _TAU); ctx.fill(); ctx.restore();
        };
        const padMainI = IMG('pad_main.png'), padLI = IMG('pad_left.png'), padRI = IMG('pad_right.png');
        const wMain = H * 0.36;
        const hMain = wMain * (padMainI ? padMainI.height / padMainI.width : 130 / 493);
        const wL = H * 0.20, wR = H * 0.21;
        const sxL = px - W * 0.30, syL = py + H * 0.05 + bob * 0.6;
        const sxR = px + W * 0.31, syR = py + H * 0.04 + bob * 0.7;
        padShadow(sxL, syL, wL, wL * 0.27, 0.26);
        padShadow(sxR, syR, wR, wR * 0.27, 0.26);
        padShadow(px, py + bob, wMain, hMain, 0.32);
        if (!spr(padLI, sxL, syL, wL)) {
          ctx.fillStyle = '#3aa793';
          ctx.beginPath(); ctx.ellipse(sxL, syL, wL / 2, wL * 0.135, 0, 0, _TAU); ctx.fill();
        }
        if (!spr(padRI, sxR, syR, wR)) {
          ctx.fillStyle = '#41b07b';
          ctx.beginPath(); ctx.ellipse(sxR, syR, wR / 2, wR * 0.135, 0, 0, _TAU); ctx.fill();
        }
        if (!spr(padMainI, px, py + bob, wMain)) {
          ctx.fillStyle = '#46c47e';
          ctx.beginPath(); ctx.ellipse(px, py + bob, wMain / 2, hMain / 2, 0, 0, _TAU); ctx.fill();
        }

        // 青蛙精灵兜底：无图时画个圆团
        const frogSpr = (name, cx, cy, w, o) => {
          if (spr(IMG(name + '.png'), cx, cy, w, o)) return true;
          const col = name.indexOf('pink') >= 0 ? '#ff8fb0' : name.indexOf('teal') >= 0 ? '#49b9a8'
            : name.indexOf('lime') >= 0 ? '#9bd44a' : '#66c65a';
          Art.circle(cx, cy, w * 0.42, col);
          return false;
        };

        // 同伴青蛙（左右荷叶上随拍轻晃）
        const tapBob = (ph) => Math.sin(beatPh * Math.PI * 2 + ph) * H * 0.006;
        frogSpr('frog_teal', sxL, syL - wL * 0.52 + tapBob(0.8), H * 0.135);
        frogSpr('frog_lime', sxR, syR - wR * 0.54 + tapBob(1.9), H * 0.14);

        // —— 落下的青蛙（从国王嘴里吐出，落到主荷叶） ——
        const fw = H * 0.185, fh = fw * 149 / 142;
        if (st.phase === 'playing') {
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            if (t < c.t - c.pre || t > c.t + 0.08) continue;
            const p = Math.max(0, Math.min(1, (t - (c.t - c.pre)) / c.pre));
            const tad = c.tag === 'tad';
            const fw2 = tad ? H * 0.14 : fw;
            const fh2 = fw2 * 149 / 142;
            const landY = py - H * 0.075;
            const yy = MOUTHY() + (landY - MOUTHY()) * Math.pow(p, 1.8);
            const xx = MOUTHX() + Math.sin(p * 5 + c.beat) * W * 0.04 * (1 - p * 0.6);
            const sq = p > 0.93 ? (p - 0.93) / 0.07 * 0.6 : 0;
            const rot = Math.cos(p * Math.PI) * 0.30 * (1 - p * 0.5);
            frogSpr('frog_' + (tad ? 'lime' : colOf(c.beat)), xx, yy - fh2 * 0.46 + fh2 * sq * 0.10, fw2, {
              rot, sx: 1 + sq * 0.16, sy: 1 - sq * 0.24,
            });
          }
        }

        // —— 弹飞的青蛙：火箭蛙直冲上天 + 速度弧线 + 起跳烟团 ——
        for (const f of r.launch) {
          const p = (t - f.t) / 0.55;
          if (p < 0 || p > 1) continue;
          const cc = (st.cues || []).find(q => Math.abs(q.t - f.t) < 0.12);
          const col = f.tad ? 'lime' : (cc ? colOf(cc.beat) : 'green');
          const rw = (f.tad ? H * 0.06 : H * 0.085) * (1 + p * 0.22);
          const rh = rw * 295 / 112;
          const yBase = py - H * 0.075 - p * H * 0.95;
          const cy = yBase + H * 0.055 - rh * 0.5;
          const rot = Math.sin(p * 15 + f.t * 3) * 0.10;
          if (!spr(IMG('rocket_' + col + '.png'), px, cy, rw, { rot })) {
            ctx.save(); ctx.fillStyle = '#66c65a';
            ctx.beginPath(); ctx.ellipse(px, cy, rw * 0.5, rh * 0.5, 0, 0, _TAU); ctx.fill(); ctx.restore();
          }
          spr(IMG('arc_' + col + '.png'), px, yBase + H * 0.085, rw * 2.5, { alpha: 0.9 * (1 - p * 0.55) });
          if (p < 0.4) spr(IMG('puff.png'), px, py - H * 0.01 - p * H * 0.05, H * (0.085 + p * 0.16), { alpha: 1 - p / 0.4 });
        }

        // —— 落水：荷叶涟漪 + 白色水花 + 烟团 ——
        for (const f of r.splash) {
          const p = (t - f.t) / 0.6;
          const a = Math.max(0, 1 - p);
          ctx.save();
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.75 * a).toFixed(3) + ')';
          ctx.lineWidth = Math.max(2, H * 0.008);
          ctx.beginPath();
          ctx.ellipse(px, py + bob + hMain * 0.06, wMain * (0.42 + p * 0.22), hMain * (0.48 + p * 0.26), 0, 0, _TAU);
          ctx.stroke();
          ctx.restore();
          if (!spr(IMG('splash.png'), px, py - H * 0.050 - p * H * 0.04, H * (0.26 + p * 0.08), { alpha: Math.min(1, a * 1.3) })) {
            ctx.save(); ctx.fillStyle = 'rgba(232,248,255,' + (0.8 * a).toFixed(3) + ')';
            ctx.beginPath(); ctx.ellipse(px, py - H * 0.05, H * 0.10, H * 0.05, 0, 0, _TAU); ctx.fill(); ctx.restore();
          }
          spr(IMG('puff_tail.png'), px + H * 0.055, py - H * 0.060 - p * H * 0.10, H * 0.10, { alpha: a * 0.90 });
        }

        // —— 命中光圈：水面涟漪 + 小烟团 ——
        for (const f of r.bits) {
          const p = (t - f.t) / 0.4;
          const a = Math.max(0, 1 - p);
          ctx.save();
          ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * a).toFixed(3) + ')';
          ctx.lineWidth = Math.max(2, H * 0.010);
          ctx.beginPath();
          ctx.ellipse(f.x, f.y + H * 0.045, wMain * (0.24 + p * 0.30), hMain * (0.60 + p * 0.42), 0, 0, _TAU);
          ctx.stroke();
          ctx.restore();
          spr(IMG('puff.png'), f.x + H * 0.075, f.y - p * H * 0.05, H * (0.05 + p * 0.05), { alpha: a });
        }

        // —— 你（主荷叶上的绿青蛙）：按拍轮流挥手；失误时趴倒 ——
        const pcy = py + bob + fh * 0.046;
        if (r.ouch > 0) {
          if (!spr(IMG('frog_skid.png'), px, pcy + fh * 0.03, fw * 1.14)) frogSpr('frog_green', px, pcy, fw);
        } else {
          const wave = Math.floor(beatPh * 2) & 1;
          frogSpr(wave ? 'frog_green2' : 'frog_green', px, pcy + (wave ? fh * 0.055 : 0), wave ? fw * 1.04 : fw);
        }

        // 名字标签（荷叶正下方）
        const label = (txt, x, y, fs, col) => {
          ctx.font = `bold ${fs}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineJoin = 'round';
          ctx.lineWidth = Math.max(3, fs * 0.26); ctx.strokeStyle = 'rgba(30,44,92,.58)';
          ctx.strokeText(txt, x, y);
          ctx.fillStyle = col; ctx.fillText(txt, x, y);
        };
        label('你', px, py + H * 0.098 + bob * 0.4, Math.round(H * 0.040), r.ouch > 0 ? '#ffd2d2' : '#ffffff');
      });
    },
  };
})();

(function () {
  const lv = getLevel('frogrocket');
  if (lv) lv.impl = makeRH(KitFrogrocket);
  globalThis.KitFrogrocket = KitFrogrocket;
})();
