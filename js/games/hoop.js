//  1-1 跳圈圈 Hoop Trundling
//  一排小人轮流喊「ぱ・ぴ・ぷ・ぺ」，轮到你喊「ぽ」时跳起来钻过滚来的圈。
//  圈从右往左滚，经过每个小人正好是一拍；判定严，靠听不靠看。
//  谱面按原版实录搬运：基本拍 ≈0.283s（BPM 212），「ぽ」的间隔不再固定 5 拍，
//  而是原曲的 16/8/14/10/7/5/9 拍不等，间奏 26 拍后接收尾段。
//  美术：原版素材（assets/scenes/hoop/）——薄荷绿渐变 + 菱形棋盘地面、
//  白团子（原地跑两帧 / ぱぴぷぺぽ 张嘴起跳 / 漏跳改 pe 惊恐脸）、彩虹圈（随滚动旋转、近大远小；
//  漏跳瞬间被压扁成橙红椭圆 + 黑色锯齿爆闪，随后变亮红/暗红分段粗环滚走淡出）、
//  原版无喊拍对话气泡；天空粉彩五角星闪烁点缀；命中星屑。
const KitHoop = (function () {
  const BPM = 212, PHRASE = 4;
  // 原版实录：相邻两次「ぽ」之间隔多少拍（基准拍 0.283s，总长 330 拍）
  const GAPS = [16, 16, 8, 14, 10, 8, 14, 10, 14, 8, 10, 14, 7, 5, 7, 8, 9, 8, 7, 8, 9, 8, 7, 8, 9, 8, 26, 12, 6, 18, 8, 10];
  const CUES = [8];
  for (const g of GAPS) CUES.push(CUES[CUES.length - 1] + g);
  const P = [], SONG = [];
  for (const b of CUES) {
    P.push({ beat: b, kind: 'tap', pre: 0.5 });
    // 旋律跟着每句 ぱぴぷぺぽ 上行
    [0, 2, 4, 5, 7].forEach((n, i) => SONG.push({ b: b - PHRASE + i, n }));
  }

  // 5 个团子按透视排开：k=0 是你（最左最小、最远），k=1..4 是 NPC（越靠右越大越近）
  const XS = [0.185, 0.269, 0.386, 0.552, 0.828];   // 中心 x（W 比例）
  const BW = [0.164, 0.207, 0.265, 0.324, 0.424];   // 团子外径（H 比例）
  const HD = [0.474, 0.580, 0.692, 0.850, 0.980];   // 圈外径（H 比例）
  const HSX = [1.0, 0.93, 0.87, 0.80, 0.73];        // 圈的宽/高比（远的圆、近的竖长）
  const CY = 0.640;                                  // 团子身体中心线（H 比例）
  const SFX_SYL = ['pa', 'pi', 'pu', 'pe'];
  const JUMP_SPR = ['blob_jump_po.png', 'blob_jump_pe.png', 'blob_jump_pu.png', 'blob_jump_pi.png', 'blob_jump_pa.png'];
  // 精灵画布 360x310：body 276x235 @(42,14)
  const SPR_W = 360 / 276, SPR_HW = 310 / 360, SPR_CY = 131.5 / 310;
  const IMG = (n) => Art.image('assets/scenes/hoop/' + n);
  // —— 天空闪烁的粉彩星星（原版背景点缀；固定伪随机槽位，随时间淡入淡出 + 慢转） ——
  const TWINKLE_IMG = ['star_pink.png', 'star_lime.png', 'star_yellow.png', 'star_sky.png', 'star_violet.png'];
  const TWINKLE = (() => {
    let seed = 20261218;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const arr = [];
    for (let i = 0; i < 26; i++) {
      const r = rnd();
      const kind = r < 0.26 ? 2 : (r < 0.72 ? 1 : 0);
      const sz = kind === 0 ? 0.032 + rnd() * 0.024 : kind === 1 ? 0.062 + rnd() * 0.05 : 0.12 + rnd() * 0.075;
      const cw = rnd();
      const ci = cw < 0.40 ? 0 : cw < 0.70 ? 1 : cw < 0.80 ? 2 : cw < 0.90 ? 3 : 4;
      arr.push({
        x: 0.03 + rnd() * 0.94, y: 0.05 + rnd() * 0.86,
        sz, ci, per: 2.6 + rnd() * 4.2, ph: rnd(),
        rot: (rnd() - 0.5) * 1.4, spin: (rnd() - 0.5) * 0.6,
      });
    }
    return arr;
  })();
  // —— 原版 BGM：原版游戏实录回环录音（assets/scenes/hoop/hoop_bgm.mp3；hoop2 用同曲无口号版 hoop_bgm2.mp3，经 O.bgmSrc 指定），仅独立关卡 O.bgm 时启用；REMIX 仍用合成 song ——
  const BGM_SRC = 'assets/scenes/hoop/hoop_bgm.mp3';
  const BGM_LEAD_BEATS = 4;    // 音频 t=0 在 playStart 前 4 拍（= countStart 起播，贴合 readyBeats=4 的倒数）
  const BGM_EARLY = 0.14;      // 提前起播（秒），抵消音频起播延迟（web 实测约 0.10s，微信端更慢）
  let bgmIa = null, bgmSrcCur = '';
  function bgmStop() { if (bgmIa) { try { bgmIa.stop(); } catch (e) {} } }
  function bgmPlay(src) {
    try {
      src = src || BGM_SRC;
      if (!bgmIa) {
        bgmIa = wx.createInnerAudioContext();
        bgmIa.loop = false; bgmIa.autoplay = false; bgmIa.volume = 1;
        bgmIa.onError(() => {});
      }
      if (bgmSrcCur !== src) { bgmSrcCur = src; bgmIa.src = src; }
      bgmIa.stop();
      bgmIa.play();
    } catch (e) {}
  }
  globalThis.__bgmStop = bgmStop;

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
      x: (XS[i] + (XS[j] - XS[i]) * f) * W,
      bw: (BW[i] + (BW[j] - BW[i]) * f) * H,
      hd: (HD[i] + (HD[j] - HD[i]) * f) * H,
      sx: (HSX[i] + (HSX[j] - HSX[i]) * f),
    };
  }

  function activeCue(st, t) {
    const bs = st.beatSec;
    for (const c of st.cues) {
      if (t >= c.t - (PHRASE + 0.5) * bs && t < c.t + 0.5 * bs) return c;
    }
    return null;
  }

  return {
    id: 'hoop', bpm: BPM, pattern: P, song: SONG,
    title: '跳圈圈', subtitle: ['听别人喊 ぱ・ぴ・ぷ・ぺ', '轮到你喊 ぽ 的那一拍点击跳起钻圈'],
    perfectWin: 0.075, goodWin: 0.15, missReach: 0.26,

    onStart(st) { bgmStop(); st.runtime = { jumpT: -9, jumpCue: null, ouch: 0, lastBi: -1, ring: [], bgmOn: false }; },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.ring = r.ring.filter(f => t - f.t < 0.45);
      if (st.phase !== 'playing') return;
      if (st.O && st.O.bgm && !r.bgmOn && t >= st.playStart - BGM_LEAD_BEATS * st.beatSec - BGM_EARLY) {
        r.bgmOn = true;
        bgmPlay(st.O && st.O.bgmSrc);
      }
      if (t < st.playStart) return;
      const bi = Math.floor((t - st.playStart) / st.beatSec);
      if (bi !== r.lastBi) {
        r.lastBi = bi;
        if (!(st.O && (st.O.muteNpc || st.O.bgm))) {
          for (const cu of st.cues) {
            const d = bi - Math.round(cu.beat);
            if (d >= -PHRASE && d <= -1) playSfx(SFX_SYL[d + PHRASE]);
          }
        }
      }
    },

    onHit(c, g, t, st) {
      st.runtime.jumpT = t;
      st.runtime.jumpCue = c;
      if (!(st.O && st.O.bgm)) {
        playSfx('po');
        if (g === 'perfect') playSfx('ding');
      }
      st.runtime.ring.push({ t, x: XS[0] * W, y: (CY - 0.27 * HD[0]) * H });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.26; playSfx('flag'); },

    draw(ctx, st, t) {
      const r = st.runtime;
      const bs = st.beatSec;
      const cyH = CY * H;
      const c = activeCue(st, t);
      const phase = c ? (t - (c.t - PHRASE * bs)) / bs : -1;
      const hurt = r.ouch > 0;
      const bubbles = !!(st.O && st.O.bubbles);
      const npcJp = (i) => {
        if (!c) return 0;
        const jp = phase - (3 - i) + 0.5;
        return (jp > 0 && jp < 1) ? Math.sin(jp * Math.PI) : 0;
      };
      const jc = r.jumpCue;
      const pjp = jc ? (t - jc.t) / bs + 0.5 : -9;
      const pJump = (pjp > 0 && pjp < 1) ? Math.sin(pjp * Math.PI) : 0;
      const wframe = Math.floor(t * 8) & 1;
      const runSpr = wframe ? 'blob_run2.png' : 'blob_run1.png';

      // —— 背景：薄荷绿渐变 + 右下菱形棋盘 ——
      const bg = IMG('bg.jpg');
      if (bg) ctx.drawImage(bg, 0, 0, W, H);
      else {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, '#a2e0c9'); g.addColorStop(0.42, '#9bd5bf'); g.addColorStop(0.58, '#8bc0ac');
        g.addColorStop(0.72, '#7ead9b'); g.addColorStop(0.83, '#709b8a'); g.addColorStop(0.89, '#6a9182');
        g.addColorStop(1, '#5e8073');
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      }

      // —— 收集本帧实体：圈（连续滚动，可同时有两三个）+ 团子/泡泡，统一按 x 排序做前后遮挡 ——
      const ents = [];
      for (const cu of st.cues) {
        const k = (cu.t - t) / bs;
        if (k < -3.2 || k > 5.5) continue;
        const a = anchorAt(k);
        if (a.x < -W * 0.15 || a.x > W * 1.25) continue;
        ents.push({ kind: 'hoop', x: a.x, a, k, cu });
      }
      for (let k = 4; k >= 1; k--) {
        const a = anchorAt(k);
        if (bubbles) {
          const lift = npcJp(k - 1) * a.bw * 0.46 * 0.85 + Math.sin(t * 2.3 + k * 0.9) * H * 0.012;
          ents.push({ kind: 'bubble', x: a.x, a, lift });
        } else {
          const j = npcJp(k - 1);
          if (j > 0.05) ents.push({ kind: 'blob', x: a.x, a, lift: j * a.bw * 0.46, spr: JUMP_SPR[k] });
          else ents.push({ kind: 'blob', x: a.x, a, lift: 0, spr: runSpr });
        }
      }
      {
        const a = anchorAt(0);
        if (hurt) ents.push({ kind: 'blob', x: a.x, a, lift: 0, spr: 'blob_ouch2.png' });
        else if (pJump > 0.05) ents.push({ kind: 'blob', x: a.x, a, lift: pJump * a.bw * 0.46, spr: JUMP_SPR[0] });
        else ents.push({ kind: 'blob', x: a.x, a, lift: 0, spr: runSpr });
      }
      ents.sort((p, q) => p.x - q.x);

      // —— 地面阴影（跳起时缩小变淡） ——
      for (const e of ents) {
        const a = e.a;
        if (e.kind === 'hoop') {
          if (e.cu.judged === 'miss') continue;
          const yb = cyH + 0.23 * a.hd;
          ctx.save(); ctx.fillStyle = 'rgba(24,62,54,.20)';
          ctx.beginPath(); ctx.ellipse(e.x, yb + H * 0.006, a.hd * a.sx * 0.36, H * 0.013, 0, 0, _TAU); ctx.fill(); ctx.restore();
          continue;
        }
        const bw = a.bw;
        const f = e.kind === 'bubble' ? 1 : (1 - 0.55 * Math.min(1, (e.lift || 0) / (bw * 0.46)));
        const al = e.kind === 'bubble' ? 0.15 : 0.30 * f;
        ctx.save(); ctx.fillStyle = 'rgba(20,56,48,' + al.toFixed(3) + ')';
        ctx.beginPath(); ctx.ellipse(e.x, cyH + bw * 0.62, bw * 0.40 * (0.6 + 0.4 * f), bw * 0.085 * (0.6 + 0.4 * f), 0, 0, _TAU); ctx.fill(); ctx.restore();
      }

      // —— 漏跳瞬间：团子身后弹出黑色描边锯齿爆闪（原版图集 burst.png；先画，位于团子身后；持续约 0.22s） ——
      const goodWin = (st.O && st.O.goodWin) || 0.15;
      for (const cu of st.cues) {
        const dte = t - (cu.t + goodWin);
        if (cu.judged !== 'miss' || dte < 0 || dte > 0.22) continue;
        const bi = IMG('burst.png');
        if (!bi) break;
        const a0 = anchorAt(0), bw = a0.bw;
        const w = bw * 2.0 * (0.9 + 0.1 * Math.min(1, dte / 0.05));
        const h = w * 302 / 409;
        ctx.save();
        ctx.globalAlpha = dte > 0.15 ? Math.max(0, (0.22 - dte) / 0.07) : 1;
        ctx.drawImage(bi, a0.x - w / 2 + bw * 0.02, cyH + bw * 0.22 - h, w, h);
        ctx.restore();
        break;
      }

      // —— 按 x 从远到近绘制 ——
      for (const e of ents) {
        const a = e.a;
        if (e.kind === 'bubble') {
          const spr = IMG('bubble.png');
          const bd = a.bw * 1.18;
          const bx = e.x, by = cyH - e.lift;
          if (spr) ctx.drawImage(spr, bx - bd / 2, by - bd * 0.48, bd, bd * spr.height / spr.width);
          else Art.circle(bx, by, bd * 0.45, 'rgba(190,235,255,.5)');
          continue;
        }
        if (e.kind === 'hoop') {
          const missed = e.cu.judged === 'miss';
          const dtm = missed ? t - (e.cu.t + goodWin) : -9;
          if (missed) {
            // 漏跳后：圈脱离正常滚动节奏（减速左移、约保持“你”处尺寸）——
            // 0~0.20s 压扁成斜置橙红分段椭圆，之后变直立亮红/暗红粗环，0.45s 起淡出、0.70s 消失
            const hd = HD[0] * H;
            const hx = (0.142 - 0.17 * Math.max(0, dtm)) * W;
            if (dtm < 0.20) {
              const p = Math.max(0, Math.min(1, dtm / 0.20));
              const rx = hd * 0.46 * (1 - 0.06 * p);
              const ry = hd * Math.max(0.025, 0.16 - 0.16 * p);
              const lw = hd * (0.045 - 0.02 * p);
              const REDSEG = ['#e2732c', '#d94a40', '#c4562a', '#e0483a', '#d56a30', '#db4f42'];
              ctx.save();
              ctx.translate(hx, cyH - hd * 0.07);
              ctx.rotate(0.07 * (1 - 0.7 * p));
              ctx.scale(1, Math.max(0.05, ry / rx));
              ctx.strokeStyle = '#241610'; ctx.lineWidth = lw * 1.3;
              ctx.beginPath(); ctx.arc(0, 0, rx, 0, _TAU); ctx.stroke();
              const segA = _TAU / 6;
              for (let i = 0; i < 6; i++) {
                ctx.strokeStyle = REDSEG[i];
                ctx.lineWidth = lw;
                ctx.beginPath(); ctx.arc(0, 0, rx, i * segA + p * 1.0, (i + 1) * segA + p * 1.0); ctx.stroke();
              }
              ctx.restore();
            } else if (dtm < 0.70) {
              const fade = dtm > 0.45 ? Math.max(0, (0.70 - dtm) / 0.25) : 1;
              ctx.save();
              ctx.globalAlpha = fade;
              ctx.translate(hx, cyH - hd * 0.18);
              ctx.scale(1.05, 0.82);
              ctx.rotate(-dtm * 2.6);
              const R = hd * 0.36, lw = hd * 0.17;
              ctx.strokeStyle = '#1a120e'; ctx.lineWidth = lw;
              ctx.beginPath(); ctx.arc(0, 0, R, 0, _TAU); ctx.stroke();
              const segA = _TAU / 8;
              for (let i = 0; i < 8; i++) {
                ctx.strokeStyle = (i & 1) ? '#b0110d' : '#e2231a';
                ctx.lineWidth = lw * 0.86;
                ctx.beginPath(); ctx.arc(0, 0, R, i * segA, (i + 1) * segA + 0.01); ctx.stroke();
              }
              ctx.restore();
            }
            continue;
          }
          const hd = a.hd;
          const hyp = cyH + 0.23 * hd - 0.5 * hd;   // 环心：环底略低于身体底
          const hI = IMG('hoop.png');
          ctx.save();
          ctx.translate(e.x, hyp);
          ctx.scale(a.sx, 1);
          ctx.rotate(e.x / (hd / 2));
          if (hI) {
            ctx.drawImage(hI, -hd / 2, -hd / 2, hd, hd);
          } else {
            ctx.strokeStyle = '#f79ac0'; ctx.lineWidth = hd * 0.13;
            ctx.beginPath(); ctx.arc(0, 0, hd * 0.42, 0, _TAU); ctx.stroke();
          }
          ctx.restore();
          continue;
        }
        // 团子：统一 360x310 构图（body 276x235 @(42,14)），body 中心对准 (x, cyH − lift)
        const spr = IMG(e.spr);
        const bw = a.bw;
        const sw = bw * SPR_W, sh = sw * SPR_HW;
        const bx = e.x - sw / 2, by = cyH - (e.lift || 0) - sh * SPR_CY;
        if (spr) ctx.drawImage(spr, bx, by, sw, sh);
        else Art.circle(e.x, cyH - (e.lift || 0), bw * 0.46, '#ffffff');
      }

      // —— 天空闪烁的粉彩五角星（原版背景点缀，叠在场景之上） ——
      for (const s of TWINKLE) {
        const u = (t / s.per + s.ph) % 1;
        let al = Math.sin(u * Math.PI);
        al = al * al * 2.2; if (al > 1) al = 1;
        const im = IMG(TWINKLE_IMG[s.ci]);
        if (!im) continue;
        const sc = 0.82 + 0.22 * Math.sin(u * Math.PI);
        const w = s.sz * H * sc;
        ctx.save();
        ctx.globalAlpha = al * 0.92;
        ctx.translate(s.x * W, s.y * H);
        ctx.rotate(s.rot + s.spin * (u - 0.5));
        ctx.drawImage(im, -w / 2, -w * 0.436, w, w * 0.873);
        ctx.restore();
      }

      // —— '你' 标签 ——
      ctx.save();
      ctx.font = `bold ${Math.round(H * 0.038)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(14,42,36,.85)';
      ctx.fillText('你', XS[0] * W + H * 0.008, H * 0.815);
      ctx.restore();

      // —— 成功星屑 ——
      for (const f of r.ring) {
        const p = (t - f.t) / 0.45;
        if (p < 0 || p >= 1) continue;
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
    },
  };
})();

(function () {
  const lv = getLevel('hoop');
  // 独立关卡用原版实录 BGM（KitHoop 本身保留 song 给 REMIX 合成用）
  if (lv) lv.impl = makeRH(Object.assign({}, KitHoop, { song: [], bgm: true }));
  globalThis.KitHoop = KitHoop;
})();
