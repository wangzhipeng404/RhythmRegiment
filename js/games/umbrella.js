//  1-2 雨伞 Umbrella（カサパフォーマー）
//  雨中的欧陆街角站着四名撑伞人（橙 / 粉 / 绿 / 蓝），你是最右边的第 4 个。
//  开伞是「啪、啪、啪、啪」接力：同伴在拍点前依次弹开（音色逐个升高），
//  轮到你时按住＝开伞；「啾」地一声四人一起收伞＝拍点松手。
//  失误时紧挨着你的绿衣同伴会皱眉，你则被淋成落汤鸡（吐舌脸）。
//  雨伞1 后半段切入宽银幕「电影模式」；雨伞2 换巴黎街角与红贝雷帽短裤，
//  齐奏段听到「Allez !」喊声全员一起开合。
//  美术：原版素材（assets/scenes/umbrella/）——两套街景 + 蛋形撑伞人 + 四色开收伞。
const KitUmbrella = (function () {
  const BPM = 100;
  const P = [];
  [[0, 2], [4, 3], [9, 2], [13, 2], [17, 3], [22, 2], [26, 2], [30, 3]]
    .forEach(([b, d]) => P.push({ beat: b, kind: 'hold', dur: d, pre: 0.6 }));

  const SONG = [];
  [[0, 4], [1, 5], [2, 7], [3, 5], [4, 4], [6, 2], [8, 4], [9, 5], [10, 7], [11, 9],
   [12, 7], [14, 5], [16, 4], [17, 5], [18, 7], [19, 5], [20, 4], [22, 2], [24, 4],
   [25, 5], [26, 7], [27, 9], [28, 7], [30, 5], [32, 4]].forEach(([b, n]) => SONG.push({ b, n }));
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  // —— 原版构图（图集像素 → 逻辑像素 k = W/1920；1920×1080 原版截屏 1:1 对应图集） ——
  const K = () => W / 1920;
  const GY = () => H * 0.827;                     // 脚底踩在湿路面上的高度
  const XS = [0.251, 0.417, 0.584, 0.750];        // 橙 / 粉 / 绿 / 蓝（你，最右第 4 个）
  const COL = ['orange', 'pink', 'green', 'blue'];
  const IMG = (n) => Art.image('assets/scenes/umbrella/' + n);
  const BODY_W = 150, BODY_H = 209;               // 蛋身（黄顶 + 白蛋，图集像素）
  const FEET_W = 94, FEET_H = 69;                 // 雨伞1 的白色小脚
  const COST_W = 93, COST_H = 82;                 // 雨伞2 的红贝雷帽 + 条纹短裤（含脚）
  const OPEN_W = 314, OPEN_H = 192, CLOSED_W = 147, CLOSED_H = 259;
  const BASE_H = 255;                             // body 顶到脚底 = 186 + 69（小脚藏进蛋底 23px）
  const UMB_TOP = 122;                            // 伞顶高过 body 顶多少（开、收同高，贴着黄顶）
  const FACE_Y = 128;                             // 表情画框顶（96×64，眼行在框内 y=24 → 黄顶下的白蛋上）

  // 蛋形撑伞人：o = { col, open(0..1), face, costume, bob }
  function person(x, o) {
    const k = K();
    const gy = GY() + (o.bob || 0);
    const bt = gy - BASE_H * k;
    const lift = Math.max(0, Math.min(1, o.open || 0));
    // 脚下软影
    ctx.save();
    ctx.fillStyle = 'rgba(12,16,30,.30)';
    ctx.beginPath(); ctx.ellipse(x, gy + 2 * k, 60 * k, 11 * k, 0, 0, _TAU); ctx.fill();
    ctx.restore();
    // 下身：雨伞2 是贝雷帽短裤（含脚），雨伞1 是白色小脚
    if (o.costume) {
      const cI = IMG('costume_' + o.col + '.png');
      if (cI) ctx.drawImage(cI, x - COST_W / 2 * k, gy - COST_H * k, COST_W * k, COST_H * k);
    } else {
      const fI = IMG('feet.png');
      if (fI) ctx.drawImage(fI, x - FEET_W / 2 * k, gy - FEET_H * k, FEET_W * k, FEET_H * k);
    }
    // 小手（程序补绘的小白团；开伞时向上抬）
    ctx.save();
    ctx.fillStyle = '#fff8ee'; ctx.strokeStyle = '#22222c';
    ctx.lineWidth = 5 * k; ctx.lineJoin = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(x + s * (57 + lift * 5) * k, gy - (55 + lift * 13) * k,
                  21 * k, 12 * k, s * (0.25 - lift * 0.6), 0, _TAU);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
    // 蛋形身体
    const bI = IMG('body.png');
    if (bI) ctx.drawImage(bI, x - BODY_W / 2 * k, bt, BODY_W * k, BODY_H * k);
    else Art.circle(x, bt + BODY_H * 0.72 * k, 72 * k, '#fff8e6');
    // 表情：黄顶下的白蛋上（眼线落在 body 顶下 152 处）
    const fI = IMG('face_' + (o.face || 'neutral') + '.png');
    if (fI) ctx.drawImage(fI, x - 48 * k, bt + FACE_Y * k, 96 * k, 64 * k);
    // 伞画在最前（收伞时伞尖正好遮住脸）
    if (o.open > 0.5) {
      const uI = IMG('umb_open_' + o.col + '.png');
      if (uI) ctx.drawImage(uI, x - OPEN_W / 2 * k, bt - UMB_TOP * k, OPEN_W * k, OPEN_W * k * uI.height / uI.width);
    } else {
      const uI = IMG('umb_closed_' + o.col + '.png');
      if (uI) ctx.drawImage(uI, x - CLOSED_W / 2 * k, bt - UMB_TOP * k, CLOSED_W * k, CLOSED_H * k);
    }
  }

  // 开伞「啪」：白色弹弧 pop1→pop4 向斜上方炸开 + 柔光一闪
  function openFx(cx, top, p, dir) {
    const k = K();
    const a = Math.max(0, 1 - p);
    const gI = IMG('glow.png');
    if (gI) {
      const gw = (150 + p * 70) * k;
      ctx.save(); ctx.globalAlpha = a * 0.8;
      ctx.drawImage(gI, cx - gw / 2, top - gw * 0.16, gw, gw);
      ctx.restore();
    }
    const pI = IMG('pop' + (p < 0.25 ? 1 : p < 0.5 ? 2 : p < 0.75 ? 3 : 4) + '.png');
    if (pI) {
      const pw = (66 - p * 26) * k, ph = pw * pI.height / pI.width;
      ctx.save(); ctx.globalAlpha = a;
      ctx.drawImage(pI, cx + dir * (24 + p * 46) * k - pw / 2, top + (64 - p * 26) * k - ph / 2, pw, ph);
      ctx.restore();
    }
  }

  // 收伞「啾」：伞尖甩下的水滴
  function dropFx(cx, top, p) {
    const k = K();
    const dI = IMG('drop.png');
    const a = Math.max(0, 1 - p * 1.15);
    if (!dI || a <= 0) return;
    ctx.save(); ctx.globalAlpha = a;
    for (let i = -1; i <= 1; i++) {
      const yy = top + (238 + p * (130 + (i + 1) * 26)) * k;
      const xx = cx + i * 24 * k;
      ctx.drawImage(dI, xx - 7 * k, yy - 12 * k, 14 * k, 24 * k);
    }
    ctx.restore();
  }

  return {
    id: 'umbrella', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '雨伞', subtitle: ['拍点上按住＝开伞，拍点上松手＝收伞', '同伴依次「啪」地弹开雨伞，你是第 4 个'],
    perfectWin: 0.09, goodWin: 0.18, missReach: 0.30,
    brolly2: false,

    onStart(st) {
      st.runtime = {
        openAmt: 0, npcOpen: [false, false, false], npcAmt: [0, 0, 0],
        camE: 0, ouch: 0, wet: 0, angry: 0, film: 0, marks: {}, fx: [],
      };
    },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.wet > 0) r.wet -= dt;
      if (r.angry > 0) r.angry -= dt;
      if (r.fx.length) r.fx = r.fx.filter(f => t - f.t < 0.5);
      if (st.phase !== 'playing') return;
      const bs = st.beatSec;
      st.cues.forEach((c, i) => {
        const m = r.marks[i] || (r.marks[i] = {});
        // 开伞接力：玩家拍点前 1.5 / 1.0 / 0.5 拍，橙 → 粉 → 绿依次弹开，音高逐个升高
        if (c.tag !== 'unison') {
          for (let j = 0; j < 3; j++) {
            if (m['o' + j]) continue;
            const st0 = c.t - (3 - j) * bs * 0.5;
            if (t < st0) continue;
            m['o' + j] = true;
            r.npcOpen[j] = true;
            if (t - st0 < 0.09) {
              playSfx('uo' + (j + 1));
              r.fx.push({ k: 'open', ws: [j], dir: j === 1 ? 1 : -1, t });
            }
          }
        }
        // 「啾」：四人同时收伞（同伴先合上，给玩家收伞的拍点）
        if (!m.c && t >= c.endT) {
          m.c = true;
          for (let j = 0; j < 3; j++) r.npcOpen[j] = false;
          if (c.tag !== 'unison' && t - c.endT < 0.2) {
            playSfx('uc');
            r.fx.push({ k: 'close', ws: [0, 1, 2], t });
          }
        }
      });
    },

    onHoldStart(c, g, t, st) {
      playSfx('uo4');
      st.runtime.fx.push({ k: 'open', ws: [3], dir: 1, t });
    },
    onHoldEnd(c, g, t, st) {
      const r = st.runtime;
      if (g === 'miss') {
        r.ouch = 0.6; r.wet = 1.2; r.angry = 1.8;
        playSfx('splash'); playSfx('flag');
      } else {
        playSfx('uc');
        if (g === 'perfect') playSfx('ding');
        r.fx.push({ k: 'close', ws: c.tag === 'unison' ? [0, 1, 2, 3] : [3], t });
      }
    },
    onMiss(c, t, st) {
      const r = st.runtime;
      r.ouch = 0.7; r.wet = 1.4; r.angry = 1.8;
      playSfx('splash'); playSfx('flag');
    },

    draw(ctx, st, t) {
      const k = K(), gy = GY();
      const r = st.runtime;
      const bs = st.beatSec || (60 / (st.bpm || this.bpm));
      const is2 = !!this.brolly2;
      const open = !!(st.hold && st.hold.cue);
      const curCue = st.phase === 'playing'
        ? st.cues.find(c => !c.judged && t >= c.t - bs * 1.5 && t <= c.endT + bs * 0.25)
        : null;
      const unison = !!(curCue && curCue.tag === 'unison');
      r.openAmt += ((open ? 1 : 0) - r.openAmt) * 0.34;
      for (let j = 0; j < 3; j++) {
        const target = unison ? open : r.npcOpen[j];
        r.npcAmt[j] += ((target ? 1 : 0) - r.npcAmt[j]) * 0.34;
      }
      r.camE += ((unison ? 1 : 0) - r.camE) * 0.07;
      // 雨伞1 后半段（第 16~34 拍）切入宽银幕「电影模式」
      const bp = st.phase === 'playing' ? (t - st.playStart) / bs : -9;
      r.film += ((!is2 && !this.noSave && bp >= 16 && bp <= 34.5 ? 1 : 0) - r.film) * 0.08;
      const px = W * XS[3];
      const hurt = r.ouch > 0, wet = r.wet > 0;

      Art.camera(1 + r.camE * 0.10 + r.film * 0.05, W * 0.54, H * 0.46, () => {
        // —— 背景：原版街景（雨伞2 是巴黎斑马线街 + 埃菲尔铁塔） ——
        const bgI = IMG(is2 ? 'bg2.jpg' : 'bg.jpg');
        if (bgI) {
          ctx.drawImage(bgI, 0, 0, W, H);
        } else {
          const g = ctx.createLinearGradient(0, 0, 0, H);
          g.addColorStop(0, '#8ea4bb'); g.addColorStop(0.62, '#6c8197'); g.addColorStop(1, '#3d4a5c');
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }
        // 雨伞2 是雨天，整幅压暗偏蓝
        if (is2) { ctx.fillStyle = 'rgba(26,36,66,.26)'; ctx.fillRect(0, 0, W, H); }
        // 近景湿路面压暗，让角色更突出
        const gd = ctx.createLinearGradient(0, gy - H * 0.10, 0, H);
        gd.addColorStop(0, 'rgba(12,16,30,0)'); gd.addColorStop(1, 'rgba(12,16,30,.30)');
        ctx.fillStyle = gd; ctx.fillRect(0, gy - H * 0.10, W, H - gy + H * 0.10);

        // 谁撑着伞（伞下不淋雨）
        const shelters = [];
        for (let i = 0; i < 4; i++) {
          const amt = i < 3 ? r.npcAmt[i] : r.openAmt;
          if (amt > 0.5) shelters.push({ cx: W * XS[i], r: OPEN_W * k * 0.40, top: gy - (BASE_H + UMB_TOP - 90) * k });
        }
        // 雨丝
        ctx.save();
        ctx.strokeStyle = is2 ? 'rgba(215,232,250,.50)' : 'rgba(205,228,248,.42)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < 52; i++) {
          const x = (i * 89 + 13) % W;
          const yy = ((t * H * 1.15 + i * 53) % (gy + H * 0.1)) - H * 0.05;
          if (shelters.some(sh => Math.abs(x - sh.cx) < sh.r && yy > sh.top)) continue;
          ctx.moveTo(x, yy); ctx.lineTo(x - 3, yy + H * 0.038);
        }
        ctx.stroke();
        ctx.restore();

        // 三个同伴：开伞按 橙 → 粉 → 绿 依次弹开；失误时紧邻的绿衣会皱眉
        for (let i = 0; i < 3; i++) {
          const op = r.npcAmt[i];
          const face = (i === 2 && r.angry > 0) ? 'angry' : (op > 0.5 ? 'happy' : 'neutral');
          person(W * XS[i], { col: COL[i], open: op, face, costume: is2 });
        }
        // 你（最右边的第 4 个）
        person(px, {
          col: COL[3], open: r.openAmt, costume: is2,
          face: wet ? 'tongue' : (hurt ? 'worried' : (r.openAmt > 0.5 ? 'happy' : 'neutral')),
          bob: hurt ? Math.sin(t * 42) * k * 1.6 : 0,
        });
        // 开伞弹弧 / 收伞水滴
        for (const f of r.fx) {
          const p = (t - f.t) / (f.k === 'open' ? 0.26 : 0.45);
          if (p < 0 || p > 1) continue;
          for (const i of f.ws) {
            const cx = W * XS[i], top = gy - (BASE_H + UMB_TOP) * k;
            if (f.k === 'open') openFx(cx, top, p, f.dir);
            else dropFx(cx, top, p);
          }
        }
        // 被淋湿：脚边水洼涟漪 + 头顶水珠
        if (wet) {
          ctx.save();
          const rp = (nowSec() * 1.6) % 1;
          ctx.strokeStyle = 'rgba(190,225,250,.75)'; ctx.lineWidth = Math.max(1.6, k * 2.4);
          ctx.beginPath(); ctx.ellipse(px, gy + 2 * k, 56 * k * (0.62 + rp * 0.5), 9 * k * (0.62 + rp * 0.5), 0, 0, _TAU); ctx.stroke();
          ctx.fillStyle = 'rgba(150,205,245,.9)';
          for (let i = 0; i < 3; i++) {
            const ph = (nowSec() * 2.2 + i * 0.37) % 1;
            const dx = px + (i - 1) * 34 * k;
            const dy = gy - (205 - ph * 160) * k;
            ctx.beginPath(); ctx.ellipse(dx, dy, 5 * k, 9 * k, 0, 0, _TAU); ctx.fill();
          }
          ctx.restore();
        }
        // 玩家脚下「你」标签（电影黑边收拢时隐去）
        if (r.film < 0.6) {
          ctx.save();
          ctx.globalAlpha = 1 - r.film / 0.6;
          ctx.font = `bold ${Math.round(H * 0.036)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
          ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(20,22,34,.78)';
          ctx.strokeText('你', px, gy + H * 0.085);
          ctx.fillStyle = '#fff';
          ctx.fillText('你', px, gy + H * 0.085);
          ctx.restore();
        }
      });

      // 宽银幕黑边（雨伞1 中后段）
      if (r.film > 0.01) {
        const bh = H * 0.088 * r.film;
        ctx.fillStyle = '#0a0a10';
        ctx.fillRect(0, 0, W, bh);
        ctx.fillRect(0, H - bh, W, bh);
      }
      // 顶部开/收提示 + 齐奏喊话
      if (st.phase === 'playing') {
        const c = curCue;
        if (c) {
          const nearOpen = t >= c.t - bs * 0.95 && t <= c.t + bs * 0.2;
          let txt = open ? '到拍点松手收伞' : (nearOpen ? '按住开伞！' : '准备…');
          if (unison && open) txt = '齐奏！到拍点一起收伞';
          ctx.save();
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
          ctx.font = `bold ${Math.round(H * 0.034)}px sans-serif`;
          ctx.fillStyle = unison ? '#ffe066' : 'rgba(255,255,255,.92)';
          ctx.strokeStyle = 'rgba(30,36,54,.60)'; ctx.lineWidth = 4;
          ctx.strokeText(txt, W * 0.5, H * 0.135);
          ctx.fillText(txt, W * 0.5, H * 0.135);
          ctx.restore();
        }
        if (unison) {
          ctx.save();
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
          ctx.font = `bold ${Math.round(H * 0.058)}px sans-serif`;
          ctx.fillStyle = 'rgba(255,224,102,.96)';
          ctx.strokeStyle = 'rgba(30,36,54,.65)'; ctx.lineWidth = 5;
          const big = is2 ? 'Allez !' : '全 员 齐 奏';
          ctx.strokeText(big, W * 0.5, H * 0.225);
          ctx.fillText(big, W * 0.5, H * 0.225);
          if (is2) {
            ctx.font = `bold ${Math.round(H * 0.030)}px sans-serif`;
            ctx.fillStyle = 'rgba(255,255,255,.92)';
            ctx.strokeText('全员齐奏 · 跟着喊声一起开合', W * 0.5, H * 0.285);
            ctx.fillText('全员齐奏 · 跟着喊声一起开合', W * 0.5, H * 0.285);
          }
          ctx.restore();
        }
      }
    },
  };
})();

(function () {
  const lv = getLevel('umbrella');
  if (lv) lv.impl = makeRH(KitUmbrella);
  globalThis.KitUmbrella = KitUmbrella;
})();
