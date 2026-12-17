//  1-1 跳圈圈 Hoop Trundling
//  一排小人轮流喊「ぱ・ぴ・ぷ・ぺ」，轮到你喊「ぽ」时跳起来钻过滚来的圈。
//  圈从右往左滚，经过每个小人正好是一拍；判定严，靠听不靠看。
//  美术：原版素材（assets/scenes/hoop/）——薄荷绿墙 + 透视棋盘地面（程序绘制）、白团子跑步/起跳、彩虹圈。
const KitHoop = (function () {
  const BPM = 120, CYCLE = 5;
  const P = [], SONG = [];
  for (let k = 0; k < 8; k++) {
    const b = k * CYCLE + 4;
    P.push({ beat: b, kind: 'tap', pre: 0.5 });
    // 旋律跟着 ぱぴぷぺぽ 上行
    [0, 2, 4, 5, 7].forEach((n, i) => SONG.push({ b: k * CYCLE + i, n }));
  }

  // 5 个团子：k=0 是你（最左最小），k=1..4 是 NPC（越靠右越大越近）
  const FR = {
    x: [0.235, 0.325, 0.42, 0.545, 0.695],
    y: [0.700, 0.720, 0.750, 0.785, 0.825],
    d: [0.145, 0.16, 0.20, 0.26, 0.34],
  };
  const HD = [0.49, 0.55, 0.63, 0.73, 0.84]; // 圈直径随远近变化（占 H 比例）
  const PX = () => W * FR.x[0], GY = () => H * FR.y[0];
  const SYL = ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'];
  const SFX_SYL = ['pa', 'pi', 'pu', 'pe'];
  const IMG = (n) => Art.image('assets/scenes/hoop/' + n);

  // 由浮点序号 k 求锚点（k 可越界外推）
  function segAt(k) {
    let i, f;
    if (k <= 0) { i = 0; f = k; }
    else if (k >= 4) { i = 3; f = k - 3; }
    else { i = Math.floor(k); f = k - i; }
    return [i, i + 1, f];
  }
  function anchorAt(k) {
    const [i, j, f] = segAt(k);
    return {
      x: (FR.x[i] + (FR.x[j] - FR.x[i]) * f) * W,
      base: (FR.y[i] + (FR.y[j] - FR.y[i]) * f) * H,
      bw: (FR.d[i] + (FR.d[j] - FR.d[i]) * f) * H,
      hd: (HD[i] + (HD[j] - HD[i]) * f) * H,
    };
  }

  function activeCue(st, t) {
    const bs = st.beatSec;
    for (const c of st.cues) {
      if (t >= c.t - (CYCLE - 0.6) * bs && t <= c.t + 0.45 * bs) return c;
    }
    return null;
  }

  return {
    id: 'hoop', bpm: BPM, pattern: P, song: SONG,
    title: '跳圈圈', subtitle: ['听别人喊 ぱ・ぴ・ぷ・ぺ', '轮到你喊 ぽ 的那一拍点击跳起钻圈'],
    perfectWin: 0.075, goodWin: 0.15, missReach: 0.26,

    onStart(st) { st.runtime = { jumpT: -9, ouch: 0, lastBi: -1, ring: [] }; },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.ring = r.ring.filter(f => t - f.t < 0.45);
      if (st.phase !== 'playing' || t < st.playStart) return;
      const bi = Math.floor((t - st.playStart) / st.beatSec);
      if (bi !== r.lastBi) {
        r.lastBi = bi;
        const syl = bi % CYCLE;
        if (syl < 4 && !(st.O && st.O.muteNpc)) playSfx(SFX_SYL[syl]);
      }
    },

    onHit(c, g, t, st) {
      st.runtime.jumpT = t;
      playSfx('po');
      if (g === 'perfect') playSfx('ding');
      st.runtime.ring.push({ t, x: PX(), y: GY() - H * 0.19 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.7; playSfx('flag'); },

    draw(ctx, st, t) {
      const r = st.runtime;
      const px = PX(), gy = GY();
      const c = activeCue(st, t);
      const phase = c ? (t - (c.t - (CYCLE - 1) * st.beatSec)) / st.beatSec : -1;
      const hurt = r.ouch > 0;
      const bubbles = !!(st.O && st.O.bubbles);
      const jumpH = (k) => { const a = anchorAt(k); return a.hd * 0.47 - a.bw * 0.5 + a.hd * 0.05; };

      const npcJump = (i) => {
        const at = 3 - i;
        if (phase >= at && phase <= at + 1) return Math.sin((phase - at) * Math.PI);
        return 0;
      };
      const jp = (t - r.jumpT) / 0.5;
      const pJump = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) : 0;
      const speaking = (i) => phase >= 3 - i && phase < 3 - i + 0.55;
      const wframe = Math.floor(t * 8) & 1;

      // —— 背景：薄荷绿墙 ——
      let g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#a6e2cd'); g.addColorStop(0.55, '#98d6be'); g.addColorStop(1, '#77b69f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

      // —— 透视棋盘地面 ——
      const fy = H * 0.745;
      const vpx = W * 0.52, vpy = fy - H * 0.62;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, fy, W, H - fy); ctx.clip();
      g = ctx.createLinearGradient(0, fy, 0, fy + H * 0.09);
      g.addColorStop(0, 'rgba(93,157,136,0)'); g.addColorStop(1, 'rgba(93,157,136,1)');
      ctx.fillStyle = g; ctx.fillRect(0, fy, W, H * 0.09);
      ctx.fillStyle = '#5d9d88'; ctx.fillRect(0, fy + H * 0.089, W, H - fy);
      const ROWS = 9, colW = W * 0.115;
      for (let i = 0; i < ROWS; i++) {
        const t0 = Math.pow(i / ROWS, 1.8), t1 = Math.pow((i + 1) / ROWS, 1.8);
        const ya = fy + (H - fy) * t0, yb = fy + (H - fy) * t1 + 1;
        const ka = (ya - vpy) / (H - vpy), kb = (yb - vpy) / (H - vpy);
        const al = 0.16 + 0.42 * ((i + 0.6) / ROWS);
        ctx.fillStyle = 'rgba(190,238,217,' + al.toFixed(3) + ')';
        for (let j = -14; j <= 14; j++) {
          if ((i + j + 40) % 2) continue;
          const xa0 = vpx + (j * colW) * ka, xa1 = vpx + ((j + 1) * colW) * ka;
          const xb0 = vpx + (j * colW) * kb, xb1 = vpx + ((j + 1) * colW) * kb;
          ctx.beginPath(); ctx.moveTo(xa0, ya); ctx.lineTo(xa1, ya); ctx.lineTo(xb1, yb); ctx.lineTo(xb0, yb); ctx.closePath(); ctx.fill();
        }
      }
      // 地面左暗右亮 + 远端融入墙色
      g = ctx.createLinearGradient(0, 0, W * 0.62, 0);
      g.addColorStop(0, 'rgba(40,82,72,0.62)'); g.addColorStop(0.5, 'rgba(40,82,72,0.28)'); g.addColorStop(1, 'rgba(40,82,72,0)');
      ctx.fillStyle = g; ctx.fillRect(0, fy, W, H - fy);
      g = ctx.createLinearGradient(0, fy, 0, fy + H * 0.08);
      g.addColorStop(0, 'rgba(152,214,190,0.9)'); g.addColorStop(1, 'rgba(152,214,190,0)');
      ctx.fillStyle = g; ctx.fillRect(0, fy, W, H * 0.08);
      ctx.restore();
      // 左下暗角（左暗 + 底暗，两段渐变无硬边）
      g = ctx.createLinearGradient(0, 0, W * 0.55, 0);
      g.addColorStop(0, 'rgba(28,68,60,0.30)'); g.addColorStop(1, 'rgba(28,68,60,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W * 0.55, H);
      g = ctx.createLinearGradient(0, H * 0.5, 0, H);
      g.addColorStop(0, 'rgba(28,68,60,0)'); g.addColorStop(1, 'rgba(28,68,60,0.26)');
      ctx.fillStyle = g; ctx.fillRect(0, H * 0.5, W, H * 0.5);

      // —— 团子 ——
      // 精灵 210 宽内 body 占 0.836 → 按 bw 反推整图尺寸
      const drawBlob = (k, lift, sprName) => {
        const a = anchorAt(k);
        const spr = IMG(sprName);
        const sw = a.bw * 1.2, sh = spr ? sw * spr.height / spr.width : sw * 0.83;
        const x = a.x, by = a.base - lift;
        if (spr) {
          ctx.drawImage(spr, x - sw / 2, by - sh, sw, sh);
        } else {
          Art.circle(x, by - a.bw * 0.5, a.bw * 0.5, '#ffffff');
          ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, a.bw * 0.05);
          ctx.beginPath(); ctx.arc(x, by - a.bw * 0.5, a.bw * 0.5, 0, _TAU); ctx.stroke(); ctx.restore();
        }
        return a;
      };

      const bubbleAbove = (x, topY, txt, sc) => {
        const fs = Math.round(H * 0.052 * sc), tw2 = H * 0.064 * sc;
        const sx = x, sy = topY;
        ctx.save();
        ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.2, H * 0.006 * sc);
        roundRect(sx - tw2 * 0.80, sy - tw2 * 0.76, tw2 * 1.60, tw2 * 1.50, tw2 * 0.74);
        ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(sx - tw2 * 0.24, sy + tw2 * 0.70); ctx.lineTo(sx, sy + tw2 * 1.10); ctx.lineTo(sx + tw2 * 0.24, sy + tw2 * 0.70); ctx.closePath();
        ctx.fillStyle = '#fffdf4'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(sx - tw2 * 0.30, sy + tw2 * 0.70); ctx.lineTo(sx, sy + tw2 * 1.08); ctx.lineTo(sx + tw2 * 0.30, sy + tw2 * 0.70); ctx.stroke();
        ctx.fillStyle = INK; ctx.font = `bold ${fs}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(txt, sx, sy + H * 0.002);
        ctx.restore();
      };

      const camZoom = 1 + 0.03 * pJump;
      Art.camera(camZoom, px, gy - H * 0.12, () => {
        // 地面小影子
        for (let k = 4; k >= 0; k--) {
          const a = anchorAt(k);
          ctx.save(); ctx.fillStyle = 'rgba(22,58,50,.28)';
          ctx.beginPath(); ctx.ellipse(a.x, a.base - a.bw * 0.02, a.bw * 0.40, a.bw * 0.075, 0, 0, _TAU); ctx.fill(); ctx.restore();
        }
        // 1) 站立的团子（一直小跑，面向右＝圈来的方向）；k 越大越近，画在上面
        for (let k = 1; k <= 4; k++) {
          const a = anchorAt(k);
          if (bubbles) {
            const spr = IMG('bubble.png');
            const bd = a.bw * 1.0;
            const by = a.base - a.bw * 1.05 - a.bw * 1.15 * 0.42 + Math.sin(t * 2.3 + k * 0.9) * H * 0.012;
            if (spr) ctx.drawImage(spr, a.x - bd * 0.47, by - bd * 0.42, bd, bd * spr.height / spr.width * 0.94);
            else Art.circle(a.x, by, bd * 0.42, 'rgba(190,230,255,.35)');
            continue;
          }
          if (npcJump(k - 1) > 0.05) continue;
          drawBlob(k, 0, wframe ? 'blob_run2.png' : 'blob_run1.png');
        }
        if (!hurt && pJump <= 0.05) drawBlob(0, 0, wframe ? 'blob_run2.png' : 'blob_run1.png');
        if (hurt) drawBlob(0, 0, 'blob_ouch.png');
        // 你 标签
        ctx.save();
        ctx.font = `bold ${Math.round(H * 0.038)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = hurt ? '#8c2e1f' : 'rgba(18,48,42,.82)';
        ctx.fillText(hurt ? '咳…' : '你', px, gy + H * 0.056);
        ctx.restore();

        // 2) 滚来的彩圈（从右往左，近大远小）
        let hoopX = null, hoopY = 0, hoopD = 0, hk = 0;
        if (c) {
          const k = (c.t - t) / st.beatSec;
          const a = anchorAt(k);
          hoopD = a.hd;
          hoopY = a.base - hoopD * 0.47;
          const hx = a.x;
          if (hx > -W * 0.20 && hx < W * 1.30) {
            hoopX = hx; hk = k;
            const hoopR = hoopD / 2;
            ctx.save(); ctx.fillStyle = 'rgba(20,52,46,.32)';
            ctx.beginPath(); ctx.ellipse(hx, a.base + H * 0.004, hoopR * 0.82, H * 0.015, 0, 0, _TAU); ctx.fill(); ctx.restore();
            const hI = IMG('hoop.png');
            ctx.save();
            ctx.translate(hx, hoopY);
            if (hurt && Math.abs(k) < 0.45) ctx.rotate(0.30);
            ctx.rotate(hx / hoopR);
            if (hI) ctx.drawImage(hI, -hoopD / 2, -hoopD / 2, hoopD, hoopD);
            else {
              ctx.strokeStyle = '#f29abd'; ctx.lineWidth = hoopD * 0.14;
              ctx.beginPath(); ctx.arc(0, 0, hoopR * 0.85, 0, _TAU); ctx.stroke();
            }
            ctx.restore();
          }
        }

        // 3) 起跳的团子画在圈前（钻圈瞬间）
        for (let i = 0; i < 4; i++) {
          const j = npcJump(i);
          if (j > 0.05) {
            const k = i + 1;
            drawBlob(k, jumpH(k) * j, 'blob_jump2.png');
          }
        }
        if (pJump > 0.05) drawBlob(0, jumpH(0) * pJump, 'blob_jump.png');

        // 5) 喊拍气泡 ぱ・ぴ・ぷ・ぺ / ぽ
        if (!bubbles) {
          for (let i = 0; i < 4; i++) {
            if (speaking(i)) {
              const k = i + 1, a = anchorAt(k), j = npcJump(i);
              bubbleAbove(a.x, a.base - a.bw * 1.15 - jumpH(k) * j * 0.85, SYL[3 - i], 0.72 + 0.28 * (k / 4));
            }
          }
        }
        if (pJump > 0.05) bubbleAbove(px, gy - anchorAt(0).bw * 1.15 - jumpH(0) * pJump * 0.85, 'ぽ', 0.72);

        // 6) 成功星屑
        for (const f of r.ring) {
          const p = (t - f.t) / 0.45;
          ctx.save();
          ctx.globalAlpha = 1 - p;
          const gl = IMG('glow.png'), stI = IMG('star.png');
          const gs = H * (0.16 + p * 0.16);
          if (gl) ctx.drawImage(gl, f.x - gs / 2, f.y - gs / 2, gs, gs);
          const ss = H * (0.075 + p * 0.05);
          if (stI) {
            ctx.translate(f.x, f.y); ctx.rotate(p * 0.9);
            ctx.drawImage(stI, -ss / 2, -ss / 2, ss, ss * 119 / 136);
          }
          ctx.restore();
        }
      });
    },
  };
})();

(function () {
  const lv = getLevel('hoop');
  if (lv) lv.impl = makeRH(KitHoop);
  globalThis.KitHoop = KitHoop;
})();
