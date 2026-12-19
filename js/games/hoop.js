//  1-1 跳圈圈 Hoop Trundling
//  一排小人轮流喊「ぱ・ぴ・ぷ・ぺ」，轮到你喊「ぽ」时跳起来钻过滚来的圈。
//  圈从右往左滚，经过每个小人正好是一拍；判定严，靠听不靠看。
//  谱面按原版实录搬运：基本拍 ≈0.283s（BPM 212），「ぽ」的间隔不再固定 5 拍，
//  而是原曲的 16/8/14/10/7/5/9 拍不等，间奏 26 拍后接收尾段。
//  画面动作与特效按原版实录逐帧量测还原（assets/scenes/hoop/ 为原版素材）：
//  开场暗场渐变淡入 + 星空绽放（仅开场，游玩中无星）；白团子原地跑，ぱぴぷぺ 依次原地跳，
//  自己按拍起跳钻圈（峰值 0.55 体高、±0.4 拍余弦）；彩虹圈从右上入画滚向左下、恒定顺时针自旋、
//  近大远小；所有圈压在团子前面、圈无地面阴影；命中无粒子特效；
//  漏跳瞬间团子身后白色锯齿爆闪，橙黄圈先压扁成线再张开成亮红/暗红双色分段环，
//  随后边缩小边左漂下沉淡出（约 1.55s），自己顶 ouch 脸约 0.56s。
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
  const XS = [0.185, 0.269, 0.386, 0.552, 0.828];   // 团子中心 x（W 比例）
  const BW = [0.151, 0.189, 0.249, 0.310, 0.410];   // 团子外径（H 比例）
  const CY = 0.640;                                  // 团子身体中心线（H 比例）
  const SFX_SYL = ['pa', 'pi', 'pu', 'pe'];
  const JUMP_SPR = ['blob_jump_po.png', 'blob_jump_pe.png', 'blob_jump_pu.png', 'blob_jump_pi.png', 'blob_jump_pa.png'];
  // 跑动腿层：8 姿态一周期（实录逐帧提取，每拍 8 姿态、全体同步）；身体随姿态轻微起伏（H 比例）
  const LEGS = ['legs0.png', 'legs1.png', 'legs2.png', 'legs3.png', 'legs4.png', 'legs5.png', 'legs6.png', 'legs7.png'];
  const LEG_BOB = [0, -0.0083, -0.0156, -0.0083, 0, 0, -0.0083, -0.0083];
  // 精灵画布 360x310：body 276x235 @(42,14)
  const SPR_W = 360 / 276, SPR_HW = 310 / 360, SPR_CY = 131.5 / 310;
  const IMG = (n) => Art.image('assets/scenes/hoop/' + n);
  const PRE = ['bg.jpg', 'hoop.png', 'burst.png', 'bubble.png', 'blob_body.png',
    'legs0.png', 'legs1.png', 'legs2.png', 'legs3.png', 'legs4.png', 'legs5.png', 'legs6.png', 'legs7.png',
    'blob_jump_po.png', 'blob_jump_pa.png', 'blob_jump_pe.png', 'blob_jump_pu.png', 'blob_jump_pi.png',
    'blob_ouch2.png', 'star_pink.png', 'star_lime.png', 'star_yellow.png', 'star_sky.png', 'star_violet.png'];

  // —— 彩虹圈轨迹（原版实录逐帧椭圆拟合；K 为“圈序号”拍：圈经过第 k 槽时 K=k） ——
  // 环心 x（W）、环心 y（H）、外高径（H）、宽/高比；k=4.76 为入画锚点（左缘约在 1.0W 处）
  const RK = [0, 1, 2, 3, 4, 4.76];
  const RX = [0.185, 0.268, 0.369, 0.537, 0.815, 1.185];
  const RY = [0.514, 0.486, 0.453, 0.400, 0.312, 0.130];
  const RH = [0.449, 0.522, 0.625, 0.790, 1.045, 1.400];
  const RS = [0.973, 0.940, 0.886, 0.794, 0.645, 0.500];
  const SPIN_BASE = 1.40, SPIN_RATE = 0.238;          // 自旋 θ(K)=1.40−0.238K rad（顺时针），先压扁再旋转
  const LIFT = 0.55, JUMP_ARC = 0.40;                 // 跳跃：峰值 0.55×体径，窗口 ±0.40 拍（余弦）
  // 开场（仅独立关 O.bgm）：暗场 → 渐亮 + 星浪（u 相对 playStart 秒数）
  const DARK_T0 = -1.27, DARK_END = -0.45;
  const OPEN_T0 = -1.72, OPEN_T1 = 1.30;     // 倒计时开始即起星浪，峰值持续到 playStart 前，之后指数衰减
  // 间奏 iris 聚焦（仅独立关）：大圆起点拍；sweep 3.0 拍 → 大圆 → 小圆定格 → 淡出
  const IRIS_B = 267.2;
  const END_T0 = 279.5, END_T1 = 343.5;

  // —— 星屑特效（原版实录量测）：扁平单色五角星、半透明、自转、左向飞散 ——
  // 两类：慢漂（匀速左移、恒尺寸、长寿命穿屏）与快飞（初速大、指数减速、缩小并渐隐）；
  // 开场星浪与结尾星浪各一组确定性事件表（带种子 PRNG 预生成，纯时间解析求值）。
  const STAR_IMG = ['star_pink.png', 'star_lime.png', 'star_yellow.png', 'star_sky.png', 'star_violet.png'];
  const STAR_WAVES = (() => {
    let seed = 20261219;
    const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    const pick = (a, b) => a + (b - a) * rnd();
    const BS = 60 / BPM;
    const ev = [];
    const spawn = (t0) => {
      const fast = rnd() < 0.36;
      const r = rnd();
      const wh = r < 0.44 ? pick(0.034, 0.066) : r < 0.70 ? pick(0.066, 0.108) : pick(0.108, 0.195);
      const cr = rnd();
      const ci = cr < 0.56 ? 1 : cr < 0.73 ? 2 : cr < 0.83 ? 3 : cr < 0.93 ? 0 : 4;
      const e = { t0, w: wh, ci, rot0: pick(0, _TAU), rotV: pick(-0.9, 0.9) };
      if (fast) {
        e.fast = 1;
        e.x0 = pick(0.30, 1.02); e.y0 = pick(0.04, 0.80);
        e.vx = -pick(0.38, 1.15); e.vy = pick(-0.08, 0.14);
        e.tau = pick(0.16, 0.30);
        e.life = pick(0.42, 0.86);
        e.rotV = pick(1.0, 3.0) * (rnd() < 0.5 ? 1 : -1);
      } else {
        e.fast = 0;
        e.x0 = pick(0.25, 1.06); e.y0 = pick(0.03, 0.84);
        e.vx = -pick(0.10, 0.24); e.vy = pick(-0.02, 0.13);
        e.life = Math.min(pick(0.5, 1.75), (e.x0 + 0.07) / (-e.vx));
      }
      ev.push(e);
    };
    // 开场星浪：u∈[OPEN_T0, OPEN_T1]，倒计时即达高峰（~34 颗/秒），playStart 后指数衰减到尾
    for (let u = OPEN_T0; u < OPEN_T1; u += 1 / 60) {
      let env;
      if (u < -1.45) env = 0.35 + 0.65 * (u - OPEN_T0) / 0.27;
      else if (u < -0.45) env = 1;
      else env = Math.exp(-(u + 0.45) / 0.55) * Math.min(1, (OPEN_T1 - u) / 0.25);
      if (rnd() < 34 * env / 60) spawn(u);
    }
    // 结尾星浪：拍∈[END_T0, END_T1]（稳态在屏 ~10 颗，~12 颗/秒）
    const e0 = END_T0 * BS, e1 = END_T1 * BS;
    for (let tt = e0; tt < e1; tt += 1 / 60) {
      const env = Math.min(1, (tt - e0) / (2 * BS)) * Math.min(1, (e1 - tt) / (3 * BS));
      if (rnd() < 12 * env / 60) spawn(tt);
    }
    return ev;
  })();

  function ringGeo(k) {
    const i = k <= 0 ? 0 : (k >= RK[5] ? 4 : Math.floor(k));
    const f = (k - RK[i]) / (RK[i + 1] - RK[i]);
    const L = (a) => a[i] + (a[i + 1] - a[i]) * f;
    return { x: L(RX) * W, cy: L(RY) * H, hd: L(RH) * H, sx: L(RS) };
  }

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

  // 由浮点序号 k 求团子锚点（k 可越界外推）
  function anchorAt(k) {
    let i, f;
    if (k <= 0) { i = 0; f = k; }
    else if (k >= 4) { i = 3; f = k - 3; }
    else { i = Math.floor(k); f = k - i; }
    return {
      x: (XS[i] + (XS[i + 1] - XS[i]) * f) * W,
      bw: (BW[i] + (BW[i + 1] - BW[i]) * f) * H,
    };
  }

  // —— 漏跳红环演出（原版实录逐帧测量，dm=漏跳后真实秒；x 为 W 比例，y/w/h 为 H 比例） ——
  // 0~0.10 压扁成线；0.10~0.30 张开成竖向椭圆；之后按线性收缩/左漂/下沉，dm 0.68→1.55 线性淡出
  const MW = [[0, 0.405], [0.067, 0.427], [0.100, 0.437], [0.134, 0.451], [0.167, 0.441], [0.200, 0.432], [0.234, 0.414], [0.267, 0.396], [0.300, 0.384]];
  const MH = [[0, 0.410], [0.067, 0.135], [0.100, 0.022], [0.134, 0.159], [0.167, 0.265], [0.200, 0.326], [0.234, 0.374], [0.267, 0.389], [0.300, 0.391]];
  const MX = [[0, 0.141], [0.067, 0.152], [0.100, 0.151], [0.134, 0.140], [0.167, 0.132], [0.200, 0.125], [0.234, 0.117], [0.267, 0.112], [0.300, 0.108]];
  const MY = [[0, 0.529], [0.067, 0.518], [0.100, 0.517], [0.134, 0.521], [0.167, 0.521], [0.200, 0.523], [0.234, 0.529], [0.267, 0.534], [0.300, 0.537]];
  const MSHRINK = [0.2767, 0.1257, 0.0763, 0.0434];  // 每 real 秒：宽、高、cx 减，cy 增
  const RING_LIFE = 1.55, RING_FADE0 = 0.68;
  const WARM_B = [240, 124, 44], WARM_D = [186, 84, 72];   // 张开期暖橙双色
  const RED_B = [234, 19, 17], RED_D = [161, 19, 17];      // 峰值后亮红/暗红双色
  function interp(tab, x) {
    if (x <= tab[0][0]) return tab[0][1];
    for (let i = 1; i < tab.length; i++) {
      if (x <= tab[i][0]) {
        const p = tab[i - 1], q = tab[i];
        return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]);
      }
    }
    return tab[tab.length - 1][1];
  }
  function mixc(a, b, f) {
    return 'rgb(' + Math.round(a[0] + (b[0] - a[0]) * f) + ',' + Math.round(a[1] + (b[1] - a[1]) * f) + ',' + Math.round(a[2] + (b[2] - a[2]) * f) + ')';
  }
  function drawMissRing(ctx, dm, g0) {
    if (dm < 0 || dm >= RING_LIFE) return;
    let w, h, x, y;
    if (dm <= 0.30) {
      w = interp(MW, dm); h = interp(MH, dm); x = interp(MX, dm); y = interp(MY, dm);
      const p = Math.max(0, 1 - dm / 0.10);
      if (p > 0 && g0) {   // 早期按键漏跳时从该时刻圈的几何平滑并入量测表
        w += (g0.w - MW[0][1]) * p; h += (g0.h - MH[0][1]) * p;
        x += (g0.x - MX[0][1]) * p; y += (g0.y - MY[0][1]) * p;
      }
    } else {
      const dd = dm - 0.30;
      w = 0.384 - MSHRINK[0] * dd; h = 0.391 - MSHRINK[1] * dd;
      x = 0.108 - MSHRINK[2] * dd; y = 0.537 + MSHRINK[3] * dd;
    }
    const al = dm <= RING_FADE0 ? 1 : Math.max(0, (RING_LIFE - dm) / (RING_LIFE - RING_FADE0));
    const wPx = w * H, hPx = h * H;
    const band = hPx * 0.07 + hPx * 0.85 * Math.max(0, 1 - hPx / (0.10 * H));
    const rx = Math.max(0.4, wPx / 2 - band / 2), ry = Math.max(0.25, hPx / 2 - band / 2);
    const rf = Math.max(0, Math.min(1, (dm - 0.10) / 0.20));
    ctx.save();
    ctx.globalAlpha = al;
    ctx.translate(x * W, y * H);
    ctx.rotate(-dm * 0.6);
    ctx.lineWidth = band;
    const segA = _TAU / 8, a0 = -Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      ctx.strokeStyle = mixc((i & 1) ? WARM_D : WARM_B, (i & 1) ? RED_D : RED_B, rf);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, a0 + i * segA, a0 + (i + 1) * segA + 0.02);
      ctx.stroke();
    }
    ctx.restore();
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

    onStart(st) {
      bgmStop();
      for (const f of PRE) IMG(f);
      st.runtime = { jumpT: -9, jumpCue: null, ouch: 0, lastBi: -1, bgmOn: false };
    },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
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
    },

    onMiss(c, t, st) { c._missT = t; st.runtime.ouch = 0.56; playSfx('flag'); },

    draw(ctx, st, t) {
      const r = st.runtime;
      const bs = st.beatSec;
      const cyH = CY * H;
      const bubbles = !!(st.O && st.O.bubbles);
      const intro = !!(st.O && st.O.bgm);          // 仅独立关（原版 BGM）：开场暗场 + 星空绽放
      const u = t - st.playStart;
      const goodWin = (st.O && st.O.goodWin) || 0.15;
      const hurt = r.ouch > 0;
      const c = activeCue(st, t);
      const kk = c ? (c.t - t) / bs : -99;         // 当前圈序号（拍）；圈经过第 k 槽时 kk=k
      const jl = (d) => (d > -JUMP_ARC && d < JUMP_ARC) ? Math.cos(Math.PI * d / (2 * JUMP_ARC)) : 0;
      const jc = r.jumpCue;
      const pj = jc ? jl((t - r.jumpT) / bs) : 0;
      const pose = (((Math.floor((t - st.playStart) / bs * 8)) % 8) + 8) & 7;   // 8 姿态/拍，全体同步
      // —— 星屑（开场/结尾两波；仅独立关 intro） ——
      const drawStarWave = () => {
        if (!intro) return;
        for (const e of STAR_WAVES) {
          const age = u - e.t0;
          if (age < 0 || age >= e.life) continue;
          const im = IMG(STAR_IMG[e.ci]);
          if (!im) continue;
          let x, y, sc, al;
          if (e.fast) {
            x = (e.x0 + e.vx * (1 - Math.exp(-age / e.tau)) * e.tau) * W;
            y = (e.y0 + e.vy * age) * H;
            const q = age / e.life;
            sc = 1 - 0.5 * Math.pow(q, 1.4);
            al = 0.90 * Math.min(1, age / 0.10) * (q > 0.55 ? Math.max(0, (1 - q) / 0.45) : 1);
          } else {
            x = (e.x0 + e.vx * age) * W;
            y = (e.y0 + e.vy * age) * H;
            sc = 1;
            al = 0.88 * Math.min(1, age / 0.12) * Math.min(1, (e.life - age) / 0.25);
          }
          if (al <= 0.015 || x < -0.08 * W || x > 1.08 * W || y < -0.1 * H || y > 1.1 * H) continue;
          const wPx = e.w * H * sc;
          ctx.save();
          ctx.globalAlpha = al;
          ctx.translate(x, y);
          ctx.rotate(e.rot0 + e.rotV * age);
          ctx.drawImage(im, -wPx / 2, -wPx * 0.436, wPx, wPx * 0.873);
          ctx.restore();
        }
      };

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

      // —— 5 个团子本帧状态（0=你，1..4=NPC） ——
      const slots = [];
      for (let k = 0; k <= 4; k++) {
        const a = anchorAt(k);
        const s = { k, a, x: a.x, lift: 0, spr: 'blob_body.png', kind: 'blob', ouch: false };
        if (k === 0) {
          if (hurt) { s.ouch = true; s.x = a.x + 0.009 * W; s.lift = 0.114 * H; s.spr = 'blob_ouch2.png'; }
          else if (pj > 0) { s.lift = pj * LIFT * a.bw; s.spr = JUMP_SPR[0]; }
        } else if (bubbles) {
          s.kind = 'bubble';
          s.lift = jl(kk - k) * LIFT * a.bw * 0.85 + Math.sin(t * 2.3 + k * 0.9) * H * 0.012;
        } else {
          const j = jl(kk - k);
          if (j > 0) { s.lift = j * LIFT * a.bw; s.spr = JUMP_SPR[k]; }
        }
        slots.push(s);
      }

      // —— 地面阴影（团子下方，跳起时缩小变淡；原版圈无地面阴影） ——
      for (const s of slots) {
        const bw = s.a.bw;
        const f = s.kind === 'bubble' ? 1 : 1 - 0.55 * Math.min(1, s.lift / (bw * LIFT));
        const al = s.kind === 'bubble' ? 0.15 : 0.30 * f;
        ctx.save();
        ctx.fillStyle = 'rgba(20,56,48,' + al.toFixed(3) + ')';
        ctx.beginPath();
        ctx.ellipse(s.x, cyH + bw * 0.62, bw * 0.40 * (0.6 + 0.4 * f), bw * 0.085 * (0.6 + 0.4 * f), 0, 0, _TAU);
        ctx.fill();
        ctx.restore();
      }

      // —— 漏跳爆闪（原版图集 burst.png；画在团子身后，持续 0.18s，0.11s 后淡出） ——
      const bi = IMG('burst.png');
      if (bi) {
        for (const cu of st.cues) {
          if (cu.judged !== 'miss') continue;
          const m0 = cu._missT != null ? cu._missT : cu.t + goodWin;
          const dte = t - m0;
          if (dte < 0 || dte > 0.18) continue;
          const a0 = anchorAt(0), bw = a0.bw;
          const wPx = bw * 2.25 * (0.9 + 0.1 * Math.min(1, dte / 0.05));
          const hPx = wPx * 236 / 320;
          ctx.save();
          ctx.globalAlpha = dte > 0.11 ? Math.max(0, (0.18 - dte) / 0.07) : 1;
          ctx.drawImage(bi, a0.x - wPx / 2 + H * 0.007, cyH - 0.21 * H - hPx / 2, wPx, hPx);
          ctx.restore();
        }
      }

      // —— 团子 / 泡泡（由远到近：k=0 → 4） ——
      for (const s of slots) {
        const bw = s.a.bw;
        if (s.kind === 'bubble') {
          const spr = IMG('bubble.png');
          const bd = bw * 1.18;
          const by = cyH - s.lift;
          if (spr) ctx.drawImage(spr, s.x - bd / 2, by - bd * 0.48, bd, bd * spr.height / spr.width);
          else Art.circle(s.x, by, bd * 0.45, 'rgba(190,235,255,.5)');
          continue;
        }
        const spr = IMG(s.spr);
        const lg = IMG(LEGS[pose]);
        let sw = bw * SPR_W; if (s.ouch) sw *= 1.18;
        const sh = sw * SPR_HW;
        const bx = s.x - sw / 2, by = cyH - s.lift - sh * SPR_CY;
        if (lg) ctx.drawImage(lg, bx, by, sw, sh);          // 跑动腿层（贴地固定）
        const bob = LEG_BOB[pose] * bw / BW[4];             // 身体随姿态起伏（随体径缩放）
        if (spr) ctx.drawImage(spr, bx, by + bob, sw, sh);
        else Art.circle(s.x, cyH - s.lift, bw * 0.46, '#ffffff');
      }

      // —— 圈层（原版所有圈压在团子前面） ——
      const hI = IMG('hoop.png');
      for (const cu of st.cues) {
        if (cu.judged === 'miss') {
          const m0 = cu._missT != null ? cu._missT : cu.t + goodWin;
          const dm = t - m0;
          if (dm < 0 || dm >= RING_LIFE) continue;
          let g0 = null;
          if (dm < 0.10) {
            const gm = ringGeo((cu.t - m0) / bs);
            g0 = { x: gm.x / W, y: gm.cy / H, w: gm.hd / H * gm.sx, h: gm.hd / H };
          }
          drawMissRing(ctx, dm, g0);
          continue;
        }
        const k = (cu.t - t) / bs;
        if (k < -3.1 || k > 4.95) continue;
        const g = ringGeo(k);
        ctx.save();
        ctx.translate(g.x, g.cy);
        ctx.scale(g.sx, 1);
        ctx.rotate(SPIN_BASE - SPIN_RATE * k);
        if (hI) ctx.drawImage(hI, -g.hd / 2, -g.hd / 2, g.hd, g.hd);
        else {
          ctx.strokeStyle = '#f79ac0'; ctx.lineWidth = g.hd * 0.13;
          ctx.beginPath(); ctx.arc(0, 0, g.hd * 0.42, 0, _TAU); ctx.stroke();
        }
        ctx.restore();
      }

      // —— 星屑（开场/结尾星浪，画在团子与圈前面） ——
      drawStarWave();

      // —— 'You' 标签（原版位置：中心 0.198W, 0.8185H） ——
      ctx.save();
      ctx.font = 'bold ' + Math.round(H * 0.030) + 'px sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(12,24,20,.88)';
      ctx.fillText('You', 0.198 * W, 0.8185 * H);
      ctx.restore();

      // —— 开场暗场渐变淡入（仅独立关；顶暗底略亮） ——
      if (intro && u < DARK_END) {
        const dk = Math.max(0, Math.min(1, (DARK_END - u) / (DARK_END - DARK_T0)));
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, 'rgba(0,0,0,' + (0.62 * dk).toFixed(3) + ')');
        g.addColorStop(0.62, 'rgba(0,0,0,' + (0.30 * dk).toFixed(3) + ')');
        g.addColorStop(1, 'rgba(0,0,0,' + (0.22 * dk).toFixed(3) + ')');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }

      // —— 间奏 iris 聚焦（仅独立关；原版实录量测：sweep 收拢 → 大圆 → 小圆定格 → 淡出） ——
      if (intro) {
        const dl = ((t - st.playStart) / bs - IRIS_B) * bs;   // 相对大圆起点的秒数
        if (dl > -1.43 && dl < 2.88) {
          let r, al = 1;
          if (dl < -0.58) {
            const tau = dl + 1.43;
            r = 1.18 + 0.13 * Math.exp(-tau / 0.07) + 0.26 * Math.exp(-tau / 0.22);
          } else if (dl < 0) r = 1.18;
          else if (dl < 0.24) r = 0.478 - 0.030 * Math.min(1, dl / 0.15);
          else if (dl < 0.40) r = 0.1875 - 0.0145 * Math.min(1, (dl - 0.24) / 0.13);
          else if (dl < 2.43) r = 0.173;
          else { r = 0.173; al = Math.pow(Math.max(0, 1 - (dl - 2.43) / 0.45), 2.4); }
          const cx = 0.193 * W, cy = 0.648 * H;
          const rp = r * H, fe = 0.022 * H;
          const g = ctx.createRadialGradient(cx, cy, Math.max(0, rp - fe), cx, cy, rp + fe);
          g.addColorStop(0, 'rgba(10,10,10,0)');
          g.addColorStop(1, 'rgba(10,10,10,' + al.toFixed(3) + ')');
          ctx.save();
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
          ctx.restore();
        }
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
