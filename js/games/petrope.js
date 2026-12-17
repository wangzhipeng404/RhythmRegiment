// 10-4 PET 瓶教练跳长绳 PET Bottle Jump Rope
//  每拍跳一下长绳；遇到双跳拍会连着快速跳两次（0.5 拍间隔）。
const KitPetrope = (function () {
  const BPM = 132, BS = 60 / BPM;
  const DOUBLE_BEATS = [7, 15, 23, 31, 39];
  const P = [];
  for (let b = 0; b < 40; b++) {
    if (DOUBLE_BEATS.includes(b)) {
      P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'double' });
      P.push({ beat: b + 0.5, kind: 'tap', pre: 0.5 * BS, tag: 'double' });
    } else {
      P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'rope' });
    }
  }
  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 8], [2, 7], [3, 9]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'kick' }, { b: 2, s: 'kick' }, { b: 3, s: 'kick' }];

  const GY = () => H * 0.82;

  return {
    id: 'petrope', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '与PET跳绳', subtitle: ['PET 瓶教练摇绳，每拍跳一下', '双跳拍会快速连跳两次，别被带乱'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) {
      st.runtime = { jumpT: -9, ouch: 0, coachT: -9, bits: [], _lastBeat: -1 };
    },

    onCue(c, t, st) {
      playSfx(c.tag === 'double' ? 'double' : 'rope');
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.jumpT = t;
      playSfx('hop'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.62, y: GY() - H * 0.06 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.4);
      if (st.phase === 'playing') {
        // 教练每拍轻跳一下
        const bp = (t - st.playStart) / st.beatSec;
        const bi = Math.floor(bp);
        if (r._lastBeat !== bi) { r._lastBeat = bi; r.coachT = t; }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : t;
      // 操场
      Art.backdrop('#bfe6ff', '#e8f7ff', gy, '#d98f5a');
      Art.rrect(0, gy, W, H * 0.2, 0, '#e07a5f');
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      ctx.fillRect(0, gy + H * 0.02, W, H * 0.008);

      // 是否正在双跳
      let dbl = false;
      if (st.phase === 'playing') {
        dbl = st.cues.some(c => !c.judged && c.tag === 'double' && Math.abs(c.t - t) < 0.3);
      }
      // 双跳提示
      if (dbl) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.075)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('双跳！', W * 0.5, H * 0.14);
      }

      const px = W * 0.62, ps = H * 0.38;
      const cp = (t - r.coachT) / 0.3;
      const cj = (cp >= 0 && cp <= 1) ? Math.sin(cp * Math.PI) * H * 0.03 : 0;
      const coachX = W * 0.24;
      // PET 瓶教练
      ctx.save();
      ctx.translate(coachX, gy - cj);
      // 瓶身
      Art.rrect(-H * 0.075, -H * 0.30, H * 0.15, H * 0.30, H * 0.05, '#bfe9ff');
      Art.rrect(-H * 0.035, -H * 0.36, H * 0.07, H * 0.07, H * 0.015, '#5aa9d6');
      Art.rrect(-H * 0.075, -H * 0.21, H * 0.15, H * 0.09, 4, '#2b7fb8');
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.round(H * 0.038)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('PET', 0, -H * 0.165);
      Art.face(0, -H * 0.27, H * 0.05, r.ouch > 0 ? 'ouch' : (dbl ? 'happy' : 'flat'));
      // 手臂（摇绳）
      Art.limb(-H * 0.065, -H * 0.19, 2.6 + Math.sin(beatPh * Math.PI * 2) * 0.4, H * 0.12, H * 0.022, '#bfe9ff');
      Art.limb(H * 0.065, -H * 0.19, -0.5 - Math.sin(beatPh * Math.PI * 2) * 0.4, H * 0.12, H * 0.022, '#bfe9ff');
      ctx.restore();
      // 教练脚下标签
      ctx.fillStyle = 'rgba(43,127,184,.9)';
      ctx.font = `bold ${Math.round(H * 0.032)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('教练', coachX, gy + H * 0.045);

      // 长绳：绕玩家中心旋转的椭圆环
      const rcY = gy - H * 0.17;
      const ringRot = beatPh * Math.PI * (dbl ? 2 : 1);
      ctx.save();
      ctx.strokeStyle = '#e8572e';
      ctx.lineWidth = Math.max(3, H * 0.011);
      ctx.lineCap = 'round';
      if (dbl) {
        // 双跳残影
        ctx.globalAlpha = 0.3;
        ctx.beginPath();
        ctx.ellipse(px, rcY, H * 0.30, H * 0.19, ringRot - 0.7, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      ctx.beginPath();
      ctx.ellipse(px, rcY, H * 0.30, H * 0.19, ringRot, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 玩家
      const jp = (t - r.jumpT) / 0.34;
      const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.11 : 0;
      Art.person(px, gy - jh, ps, {
        body: PAL.green, mood: r.ouch > 0 ? 'ouch' : (jh > 0 ? 'happy' : 'flat'),
        armL: 2.7, armR: -0.4, legL: jh > 0 ? 1.25 : 1.75, legR: jh > 0 ? 1.85 : 1.35,
        outfit: 'tank', pants: '#3d7bf7', shoe: '#ffffff', hat: 'headband', hatColor: '#ffffff',
      });
      // 绳子手柄（玩家手边）
      Art.circle(px - ps * 0.34, gy - ps * 0.42 - jh, ps * 0.05, '#e8572e');
      Art.circle(px + ps * 0.34, gy - ps * 0.42 - jh, ps * 0.05, '#e8572e');
      // 起跳尘土
      for (const f of r.bits) {
        const p = (t - f.t) / 0.4;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, gy, H * 0.03 + p * H * 0.05, '#ffffff', 3);
        ctx.globalAlpha = 1;
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('被绳子绊到了！', W * 0.5, H * 0.26);
      }
    },
  };
})();

(function () {
  const lv = getLevel('petrope');
  if (lv) lv.impl = makeRH(KitPetrope);
  globalThis.KitPetrope = KitPetrope;
})();
