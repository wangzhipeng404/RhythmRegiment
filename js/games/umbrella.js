//  1-2 雨伞 Umbrella
//  开伞与收伞是两个不同的时机：拍点上按住＝开伞，拍点上松手＝收伞。
//  旁边三个 NPC 会提前一拍开/收给你提示；失误会被淋湿，NPC 一脸嫌弃。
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

  const UX = () => W * 0.70, GY = () => H * 0.80;
  const NPCX = [0.20, 0.34, 0.48];
  const CANOPY = ['#e8503a', '#4a90d9', '#5cb85c', '#ffcf3f'];

  function umbrella(x, gy, ps, open, col, wet) {
    const gx = x + ps * 0.24;                  // 伞杆在头右侧，不挡脸
    const handY = gy - ps * 0.86;
    const topY = gy - ps * 1.30;
    Art.limb(gx, handY, -1.57, handY - topY, ps * 0.045, '#8a5a2b');
    if (open) {
      const cx = x + ps * 0.10, cy = topY + ps * 0.02, rr = ps * 0.50;
      ctx.beginPath();
      ctx.arc(cx, cy, rr, Math.PI, 0);
      ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 2;
      for (let i = 1; i < 4; i++) {
        const a = Math.PI + i * Math.PI / 4;
        ctx.beginPath(); ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); ctx.stroke();
      }
      Art.circle(cx, cy - rr, ps * 0.03, '#8a5a2b');
    } else {
      ctx.beginPath();
      ctx.moveTo(gx, topY);
      ctx.lineTo(gx - ps * 0.055, topY + ps * 0.34);
      ctx.lineTo(gx + ps * 0.055, topY + ps * 0.34);
      ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
      Art.circle(gx, topY, ps * 0.025, '#8a5a2b');
    }
    if (wet) {
      for (let i = 0; i < 3; i++) {
        Art.circle(x + (i - 1) * ps * 0.16, gy - ps * 0.95 + i * ps * 0.05, ps * 0.035, '#6fc3f2');
      }
    }
  }

  return {
    id: 'umbrella', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '雨伞', subtitle: ['拍点上按住＝开伞，拍点上松手＝收伞', '旁边三人会提前一拍做给你看'],
    perfectWin: 0.09, goodWin: 0.18, missReach: 0.30,

    onStart(st) { st.runtime = { npcOpen: false, ouch: 0, wet: 0, marks: {} }; },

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
      const gy = GY(), ux = UX(), ps = H * 0.40;
      Art.backdrop('#8fa6bd', '#5d7288', gy, '#4a5a6a');
      const r = st.runtime;
      const open = !!(st.hold && st.hold.cue);
      const curCue = st.phase === 'playing'
        ? st.cues.find(c => !c.judged && t >= c.t - st.beatSec * 1.2 && t <= c.endT + st.beatSec * 0.2)
        : null;
      const unison = !!(curCue && curCue.tag === 'unison');
      // 雨（开着的伞面会挡雨）
      const psN = ps * 0.92;
      const npcOpen = unison && open ? true : r.npcOpen;
      const shelters = [];
      if (open) shelters.push({ cx: ux + ps * 0.10, r: ps * 0.50, top: gy - ps * 1.30 });
      if (npcOpen) NPCX.forEach(f => shelters.push({ cx: W * f + psN * 0.10, r: psN * 0.50, top: gy - psN * 1.30 }));
      ctx.strokeStyle = 'rgba(200,225,245,.55)'; ctx.lineWidth = 2;
      for (let i = 0; i < 46; i++) {
        const x = (i * 97) % W;
        const y = ((t * H * 1.1 + i * 53) % (gy + H * 0.1));
        if (shelters.some(s => Math.abs(x - s.cx) < s.r && y > s.top)) continue;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + H * 0.035); ctx.stroke();
      }
      // 三个 NPC
      NPCX.forEach((f, i) => {
        const x = W * f;
        Art.person(x, gy, ps * 0.92, {
          body: CANOPY[i + 1], mood: npcOpen ? 'happy' : 'flat',
          armL: 1.9, armR: -1.1,
          outfit: 'coat', hat: 'rainhat', hatColor: CANOPY[i + 1], shoe: '#e8cf4a',
        });
        umbrella(x, gy, ps * 0.92, npcOpen, CANOPY[i + 1], false);
        if (r.ouch > 0) {
          ctx.fillStyle = 'rgba(40,40,50,.75)';
          ctx.font = `bold ${Math.round(H * 0.035)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('…', x - ps * 0.50, gy - ps * 0.95);
        }
      });
      // 玩家
      Art.person(ux, gy, ps, {
        body: PAL.yellow, mood: r.ouch > 0 ? 'ouch' : 'happy',
        armL: 1.9, armR: -1.1,
        outfit: 'coat', hat: 'rainhat', hatColor: PAL.yellow, shoe: '#e8cf4a',
      });
      umbrella(ux, gy, ps, open, CANOPY[0], r.wet > 0);
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.round(H * 0.038)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(open ? '开伞中' : '你', ux - ps * 0.55, gy - ps * 0.95);
      // 开/收提示
      if (st.phase === 'playing') {
        const c = curCue;
        if (c) {
          const nearOpen = Math.abs(t - c.t) < st.beatSec * 0.9;
          let txt = open ? '到拍点松手收伞' : (nearOpen ? '按住开伞！' : '准备…');
          if (unison && open) txt = '齐奏！到拍点一起收伞';
          ctx.fillStyle = unison ? '#ffe066' : 'rgba(255,255,255,.85)';
          ctx.font = `bold ${Math.round(H * 0.032)}px sans-serif`;
          ctx.fillText(txt, W * 0.5, H * 0.14);
        }
        if (unison) {
          ctx.fillStyle = 'rgba(255,224,102,.9)';
          ctx.font = `bold ${Math.round(H * 0.05)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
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