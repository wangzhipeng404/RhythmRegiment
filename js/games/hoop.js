//  1-1 跳圈圈 Hoop Trundling
//  一排小人轮流喊「ぱ・ぴ・ぷ・ぺ」，轮到你喊「ぽ」时跳起来钻过滚来的圈。
//  圈从右往左滚，经过每个小人正好是一拍；判定严，靠听不靠看。
//  美术：原版素材（assets/scenes/hoop/）——夕阳城市天际线、白团子、彩虹圈。
const KitHoop = (function () {
  const BPM = 120, CYCLE = 5;
  const P = [], SONG = [];
  for (let k = 0; k < 8; k++) {
    const b = k * CYCLE + 4;
    P.push({ beat: b, kind: 'tap', pre: 0.5 });
    // 旋律跟着 ぱぴぷぺぽ 上行
    [0, 2, 4, 5, 7].forEach((n, i) => SONG.push({ b: k * CYCLE + i, n }));
  }

  const PX = () => W * 0.255, SP = () => W * 0.135;
  const GY = () => H * 0.72;
  const SYL = ['ぱ', 'ぴ', 'ぷ', 'ぺ', 'ぽ'];
  const SFX_SYL = ['pa', 'pi', 'pu', 'pe'];
  const IMG = (n) => Art.image('assets/scenes/hoop/' + n);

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
      const px = PX(), sp = SP(), gy = GY();
      const c = activeCue(st, t);
      const phase = c ? (t - (c.t - (CYCLE - 1) * st.beatSec)) / st.beatSec : -1;
      const hurt = r.ouch > 0;
      const bubbles = !!(st.O && st.O.bubbles);

      const npcJump = (i) => {
        const at = 3 - i;
        if (phase >= at && phase <= at + 1) return Math.sin((phase - at) * Math.PI);
        return 0;
      };
      const jp = (t - r.jumpT) / 0.5;
      const pJump = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) : 0;
      const speaking = (i) => phase >= 3 - i && phase < 3 - i + 0.55;

      // —— 背景：原版夕阳城市天际线 ——
      const bgI = IMG('bg.jpg');
      if (bgI) {
        ctx.drawImage(bgI, 0, 0, W, H);
      } else {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#ffb53c'); g.addColorStop(0.62, '#e8761a'); g.addColorStop(1, '#2a1608');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }
      // 地面压暗 + 地平线
      const gd = ctx.createLinearGradient(0, gy - H * 0.02, 0, H);
      gd.addColorStop(0, 'rgba(18,8,4,0)'); gd.addColorStop(0.25, 'rgba(18,8,4,.42)'); gd.addColorStop(1, 'rgba(12,5,2,.72)');
      ctx.fillStyle = gd; ctx.fillRect(0, gy - H * 0.02, W, H - gy + H * 0.02);
      ctx.fillStyle = 'rgba(22,10,6,.85)'; ctx.fillRect(0, gy, W, H * 0.008);
      ctx.fillStyle = 'rgba(255,214,140,.55)'; ctx.fillRect(0, gy - H * 0.003, W, H * 0.003);

      const bwBase = H * 0.285;
      const hoopD = H * 0.40, hoopR = hoopD / 2;
      const hoopY = gy - hoopR * 0.96;

      const bubbleAbove = (x, j, txt) => {
        const fs = Math.round(H * 0.052), tw2 = H * 0.064;
        const sx = x, sy = gy - bwBase * 1.06 - j * H * 0.185;
        ctx.save();
        ctx.fillStyle = '#fffdf4'; ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2.2, H * 0.006);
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

      const drawChar = (i, j, o) => {
        const x = px + i * sp;
        const sc = o.sc, bw = bwBase * sc, bh = bw * 193 / 190;
        if (o.bub) {
          const spr = IMG('bubble.png');
          const bd = bw * 0.98;
          const by = gy - bd * 0.60 - j * H * 0.185 + Math.sin(t * 2.3 + i * 0.9) * H * 0.012;
          if (spr) ctx.drawImage(spr, x - bd * 0.47, by - bd * 0.42, bd, bd * spr.height / spr.width * 0.94);
          else Art.circle(x, by, bd * 0.42, 'rgba(190,230,255,.35)');
          return;
        }
        const bob = j > 0.02 ? 0 : Math.sin(t * 3.4 + i * 1.15) * H * 0.006;
        const yy = gy - bh + bob - j * H * 0.185;
        const spr = o.ouch ? IMG('blob_ouch.png') : IMG('blob.png');
        if (spr) {
          // 地面小影子
          ctx.save(); ctx.fillStyle = 'rgba(16,6,2,.30)';
          ctx.beginPath(); ctx.ellipse(x, gy + H * 0.004, bw * 0.36 * (1 - j * 0.4), H * 0.014 * (1 - j * 0.3), 0, 0, _TAU); ctx.fill(); ctx.restore();
          ctx.drawImage(spr, x - bw / 2, yy, bw, bh);
        } else {
          Art.circle(x, gy - bh * 0.45 - j * H * 0.185, bw * 0.45, '#ffffff');
        }
      };

      const SCS = [0.90, 0.93, 0.96, 1.00];
      const zoom = 1 + 0.028 * (pJump > 0 ? Math.sin(Math.min(1, Math.max(0, jp)) * Math.PI) : 0);
      Art.camera(zoom, W * 0.36, gy - H * 0.10, () => {
        // 1) 站立的人（右→左，让左边的人靠前）
        for (let i = 3; i >= 0; i--) drawChar(i, 0, { sc: SCS[i], bub: bubbles });
        drawChar(0, 0, { sc: 1.0, ouch: hurt });
        // 你 标签
        ctx.save();
        ctx.font = `bold ${Math.round(H * 0.040)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(24,10,4,.8)';
        const lt = hurt ? '咳…' : '你';
        ctx.strokeText(lt, px, gy + H * 0.052);
        ctx.fillStyle = hurt ? '#ffb1a0' : '#fff3d6';
        ctx.fillText(lt, px, gy + H * 0.052);
        ctx.restore();

        // 2) 滚来的彩圈
        let hoopX = null;
        if (c) {
          const k = (c.t - t) / st.beatSec;
          const hx = px + k * sp;
          if (hx > -W * 0.14 && hx < W * 1.16) {
            hoopX = hx;
            ctx.save(); ctx.fillStyle = 'rgba(14,5,2,.38)';
            ctx.beginPath(); ctx.ellipse(hx, gy + H * 0.008, hoopR * 0.86, H * 0.016, 0, 0, _TAU); ctx.fill(); ctx.restore();
            const hI = IMG('hoop.png');
            ctx.save();
            ctx.translate(hx, hoopY);
            if (hurt && Math.abs(k) < 0.45) ctx.rotate(0.30);
            ctx.rotate(-hx / hoopR);
            if (hI) ctx.drawImage(hI, -hoopD / 2, -hoopD / 2, hoopD, hoopD);
            else {
              ctx.strokeStyle = '#f29abd'; ctx.lineWidth = hoopD * 0.14;
              ctx.beginPath(); ctx.arc(0, 0, hoopR * 0.85, 0, _TAU); ctx.stroke();
            }
            ctx.restore();
          }
        }

        // 3) 钻圈的爆闪轮廓
        let maxJ = pJump;
        for (let i = 0; i < 4; i++) maxJ = Math.max(maxJ, npcJump(i));
        if (hoopX !== null && maxJ > 0.05) {
          const bI = IMG('burst.png');
          if (bI) {
            const bs = hoopD * (1.24 + 0.36 * maxJ);
            ctx.save();
            ctx.globalAlpha = Math.min(1, maxJ * 5) * (1 - maxJ * 0.35);
            ctx.translate(hoopX, hoopY);
            ctx.rotate(Math.sin(t * 31) * 0.04);
            ctx.drawImage(bI, -bs / 2, -bs * (236 / 320) / 2, bs, bs * (236 / 320));
            ctx.restore();
          }
        }

        // 4) 正在钻圈的人画在圈前
        for (let i = 3; i >= 0; i--) {
          const j = npcJump(i);
          if (j > 0.05) drawChar(i, j, { sc: SCS[i], bub: bubbles });
        }
        if (pJump > 0.05) drawChar(0, pJump, { sc: 1.0, ouch: false });

        // 5) 喊拍气泡 ぱ・ぴ・ぷ・ぺ / ぽ
        if (!bubbles) {
          for (let i = 0; i < 4; i++) {
            if (speaking(i)) bubbleAbove(px + i * sp, npcJump(i), SYL[3 - i]);
          }
        }
        if (pJump > 0.05) bubbleAbove(px, pJump, 'ぽ');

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
