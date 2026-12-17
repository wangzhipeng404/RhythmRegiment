//  1-2 雨伞 Umbrella（カサパホーマー）
//  白蛋身 + 黄圆脑袋的撑伞人排成一排，你站在最右边第四个。
//  拍点上按住＝开伞，拍点上松手＝收伞；旁边三人提前一拍做给你看。
//  全员齐奏时镜头推近；舞台是雨中的欧陆街角（遮阳篷、红绿灯、湿地面反光）。
//  美术：原版素材（assets/scenes/umbrella/）——雨天街角 + 蛋形撑伞人 + 彩色雨伞。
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

  const GY = () => H * 0.82;
  const XS = [0.145, 0.35, 0.555, 0.76];             // 三个同伴 + 玩家（最右）
  const COL = ['orange', 'pink', 'green', 'blue'];
  const IMG = (n) => Art.image('assets/scenes/umbrella/' + n);

  // 原版构图（main.png 各件相对尺寸，归一到 1 单位比例）
  const BODY_W = 150, BODY_H = 209, LEG_W = 58, LEG_H = 39;
  const OPEN_W = 314, OPEN_H = 192, CLOSED_W = 147, CLOSED_H = 259;

  // 蛋形撑伞人：o = { col, open: 0..1, face, wet }
  function homey(x, gy, k, o) {
    const bob = o.bob || 0;
    const bw = BODY_W * k, bh = BODY_H * k, feetH = LEG_H * k;
    const bodyTop = gy - feetH * 0.55 - bh - bob;
    // 地面影子
    ctx.save(); ctx.fillStyle = 'rgba(24,28,44,.26)';
    ctx.beginPath(); ctx.ellipse(x, gy + k * 3, bw * 0.42, k * 9, 0, 0, _TAU); ctx.fill(); ctx.restore();
    // 小脚
    const legI = IMG('leg.png');
    const lw = LEG_W * k, lh = LEG_H * k;
    if (legI) {
      ctx.save();
      ctx.drawImage(legI, x - bw * 0.30, gy - lh - bob, lw, lh);
      ctx.translate(x + bw * 0.30, 0); ctx.scale(-1, 1);
      ctx.drawImage(legI, 0, gy - lh - bob, lw, lh);
      ctx.restore();
    }
    // 伞（开 / 收）接在黄色头顶上
    if (o.open > 0.5) {
      const uI = IMG('umb_open_' + o.col + '.png');
      const uw = OPEN_W * k, uh = OPEN_H * k;
      if (uI) ctx.drawImage(uI, x - uw / 2, bodyTop + 6 * k - 185 * k, uw, uh);
    } else {
      const uI = IMG('umb_closed_' + o.col + '.png');
      const uw = CLOSED_W * k, uh = CLOSED_H * k;
      if (uI) ctx.drawImage(uI, x - uw / 2, bodyTop + 6 * k - CLOSED_H * k, uw, uh);
    }
    // 蛋形身体
    const bI = IMG('body.png');
    if (bI) ctx.drawImage(bI, x - bw / 2, bodyTop, bw, bh);
    else { Art.circle(x, bodyTop + bh * 0.5, bw * 0.5, '#fff8e6'); }
    // 表情
    const fI = IMG('face_' + (o.face || 'happy') + '.png');
    if (fI) {
      const fw = fI.width * k * 0.80, fh = fI.height * k * 0.80;
      ctx.drawImage(fI, x - fw / 2, bodyTop + bh * 0.42, fw, fh);
    }
    // 淋湿：脚边水洼 + 头顶水珠
    if (o.wet) {
      ctx.save();
      const rp = (nowSec() * 1.6) % 1;
      ctx.strokeStyle = 'rgba(190,225,250,.75)'; ctx.lineWidth = Math.max(1.6, k * 2.4);
      ctx.beginPath(); ctx.ellipse(x, gy + k * 3, bw * (0.36 + rp * 0.30), k * (8 + rp * 6), 0, 0, _TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(150,205,245,.85)';
      for (let i = 0; i < 3; i++) {
        const ph = (nowSec() * 2.2 + i * 0.37) % 1;
        const dx = x + (i - 1) * bw * 0.42;
        ctx.beginPath(); ctx.ellipse(dx, bodyTop + bh * 0.30 + ph * bh * 0.5, k * 4.5, k * 7, 0, 0, _TAU); ctx.fill();
      }
      ctx.restore();
    }
  }

  return {
    id: 'umbrella', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '雨伞', subtitle: ['拍点上按住＝开伞，拍点上松手＝收伞', '旁边三人会提前一拍做给你看'],
    perfectWin: 0.09, goodWin: 0.18, missReach: 0.30,

    onStart(st) { st.runtime = { npcOpen: false, npcAmt: 0, openAmt: 0, camE: 0, ouch: 0, wet: 0, marks: {} }; },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.wet > 0) r.wet -= dt;
      if (st.phase !== 'playing') return;
      const bs = st.beatSec;
      st.cues.forEach((c, i) => {
        const m = r.marks[i] || (r.marks[i] = {});
        if (!m.o && t >= c.t - bs) { m.o = true; r.npcOpen = true; playSfx('whoosh'); }
        if (!m.c && t >= c.endT - bs) { m.c = true; r.npcOpen = false; playSfx('zip'); }
      });
    },

    onHoldStart(c, g, t, st) { playSfx('whoosh'); },
    onHoldEnd(c, g, t, st) {
      if (g === 'miss') { st.runtime.ouch = 0.6; st.runtime.wet = 1.2; playSfx('splash'); playSfx('flag'); }
      else { playSfx('zip'); if (g === 'perfect') playSfx('ding'); }
    },
    onMiss(c, t, st) { st.runtime.ouch = 0.7; st.runtime.wet = 1.4; playSfx('splash'); playSfx('flag'); },

    draw(ctx, st, t) {
      const gy = GY(), k = H / 740, pk = k * 1.08;
      const r = st.runtime;
      const open = !!(st.hold && st.hold.cue);
      const curCue = st.phase === 'playing'
        ? st.cues.find(c => !c.judged && t >= c.t - st.beatSec * 1.2 && t <= c.endT + st.beatSec * 0.2)
        : null;
      const unison = !!(curCue && curCue.tag === 'unison');
      r.openAmt += ((open ? 1 : 0) - r.openAmt) * 0.20;
      r.npcAmt += ((r.npcOpen ? 1 : 0) - r.npcAmt) * 0.16;
      r.camE += ((unison ? 1 : 0) - r.camE) * 0.07;
      const px = W * XS[3];
      const hurt = r.ouch > 0;

      Art.camera(1 + r.camE * 0.10, W * 0.54, H * 0.44, () => {
        // —— 背景：原版雨天欧陆街角 ——
        const bgI = IMG('bg.jpg');
        if (bgI) {
          ctx.drawImage(bgI, 0, 0, W, H);
        } else {
          const g = ctx.createLinearGradient(0, 0, 0, H);
          g.addColorStop(0, '#8ea4bb'); g.addColorStop(0.62, '#6c8197'); g.addColorStop(1, '#3d4a5c');
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }
        // 近景地面压暗让角色更突出
        const gd = ctx.createLinearGradient(0, gy - H * 0.16, 0, H);
        gd.addColorStop(0, 'rgba(20,26,40,0)'); gd.addColorStop(1, 'rgba(20,26,40,.34)');
        ctx.fillStyle = gd; ctx.fillRect(0, gy - H * 0.16, W, H - gy + H * 0.16);

        // 谁开着伞（伞下不淋雨）
        const npcOpen = r.npcAmt > 0.5;
        const shelters = [];
        if (r.openAmt > 0.5) shelters.push({ cx: px, r: OPEN_W * pk * 0.5, top: gy - (BODY_H + 185 - 6) * pk });
        if (npcOpen) for (let i = 0; i < 3; i++) shelters.push({ cx: W * XS[i], r: OPEN_W * k * 0.5, top: gy - (BODY_H + 185 - 6) * k });
        // 雨丝
        ctx.save();
        ctx.strokeStyle = 'rgba(205,228,248,.42)'; ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let i = 0; i < 52; i++) {
          const x = (i * 89 + 13) % W;
          const yy = ((t * H * 1.15 + i * 53) % (gy + H * 0.1)) - H * 0.05;
          if (shelters.some(sh => Math.abs(x - sh.cx) < sh.r && yy > sh.top)) continue;
          ctx.moveTo(x, yy); ctx.lineTo(x - 3, yy + H * 0.038);
        }
        ctx.stroke();
        ctx.restore();

        // 三个同伴（提前一拍开/收伞）
        for (let i = 0; i < 3; i++) {
          const op = (unison && open) ? r.openAmt : r.npcAmt;
          homey(W * XS[i], gy, k, { col: COL[i], open: op, face: op > 0.5 ? 'happy' : 'neutral' });
        }
        // 玩家
        homey(px, gy, pk, {
          col: COL[3], open: r.openAmt,
          face: (hurt || r.wet > 0) ? 'worried' : (r.openAmt > 0.5 ? 'happy' : 'neutral'),
          wet: r.wet > 0, bob: hurt ? Math.sin(t * 40) * k * 1.5 : 0,
        });
      });
      // 玩家标签
      const topY = gy - (BODY_H + 185 - 6) * pk - H * 0.04;
      ctx.font = `bold ${Math.round(H * 0.036)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(3, H * 0.008); ctx.strokeStyle = 'rgba(35,33,43,.65)';
      ctx.strokeText('你', px, topY);
      ctx.fillStyle = '#fff';
      ctx.fillText('你', px, topY);
      // 开/收提示
      if (st.phase === 'playing') {
        const c = curCue;
        if (c) {
          const nearOpen = Math.abs(t - c.t) < st.beatSec * 0.9;
          let txt = open ? '到拍点松手收伞' : (nearOpen ? '按住开伞！' : '准备…');
          if (unison && open) txt = '齐奏！到拍点一起收伞';
          ctx.fillStyle = unison ? '#ffe066' : 'rgba(255,255,255,.9)';
          ctx.strokeStyle = 'rgba(30,36,54,.55)'; ctx.lineWidth = 4;
          ctx.font = `bold ${Math.round(H * 0.034)}px sans-serif`;
          ctx.strokeText(txt, W * 0.5, H * 0.14);
          ctx.fillText(txt, W * 0.5, H * 0.14);
        }
        if (unison) {
          ctx.fillStyle = 'rgba(255,224,102,.95)';
          ctx.strokeStyle = 'rgba(30,36,54,.6)'; ctx.lineWidth = 5;
          ctx.font = `bold ${Math.round(H * 0.05)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.strokeText('全 员 齐 奏', W * 0.5, H * 0.22);
          ctx.fillText('全 员 齐 奏', W * 0.5, H * 0.22);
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
