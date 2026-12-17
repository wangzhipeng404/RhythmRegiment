// 12-4 打拍子 High-Five Fever
//  每拍双手击掌；听到「停」下一拍叉腰定格不动；
//  听到「1,2,3」或「3,2,1」就在 1 拍内连拍 3 下再恢复。
const KitBeatkeep = (function () {
  const BPM = 128, BS = 60 / BPM;
  const STOP_BEATS = [8, 17, 28, 37];
  const TRIPLES = [
    { b: 4, mode: '123' },
    { b: 12, mode: '321' },
    { b: 23, mode: '123' },
    { b: 33, mode: '321' },
  ];
  const P = [];
  for (let b = 0; b < 40; b++) {
    if (STOP_BEATS.includes(b)) {
      P.push({ beat: b, kind: 'dont', pre: 0.5 * BS, tag: 'stop' });
      continue;
    }
    const tp = TRIPLES.find(t => t.b === b);
    if (tp) {
      for (let k = 0; k < 3; k++) {
        P.push({ beat: b + k / 3, kind: 'tap', pre: 0.5 * BS, tag: k === 0 ? 'triple' : 'clap2' });
      }
      continue;
    }
    P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'clap' });
  }
  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 8]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  function clapPerson(x, y, s, o) {
    Art.person(x, y, s, Object.assign({ mood: 'happy', outfit: 'tee', shoe: '#ffffff' }, o));
  }

  return {
    id: 'beatkeep', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '打拍子', subtitle: ['每拍双手击掌；听「停」下一拍叉腰定格', '听「1,2,3」或「3,2,1」在 1 拍内连拍 3 下'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const inRng = b => !rng || (b >= rng[0] - 1e-6 && b < rng[1] - 1e-6);
      const marks = [];
      const stopBeats = (st.O && st.O.stopBeats) || STOP_BEATS;
      const triples = (st.O && st.O.triples) || TRIPLES;
      stopBeats.forEach(b => {
        if (inRng(b - 1)) marks.push({ b: b - 1, s: 'stop', text: '停！' });
      });
      triples.forEach(tp => {
        const seq = tp.mode === '123' ? ['n7', 'n9', 'n11'] : ['n11', 'n9', 'n7'];
        const text = tp.mode === '123' ? '1,2,3' : '3,2,1';
        for (let i = 0; i < 3; i++) {
          const b = tp.b - 1 + i / 3;
          if (inRng(b)) marks.push({ b, s: seq[i], text });
        }
      });
      marks.sort((a, b) => a.b - b.b);
      st.runtime = {
        marks: marks.map(m => ({ t: st.playStart + (m.b - shift) * st.beatSec, s: m.s, text: m.text, fired: false })),
        clapT: -9, stopT: -9, poseHold: false, poseT: -9, ouch: 0, bits: [], trails: [],
        callText: '', callT: -9,
      };
    },

    onCue(c, t, st) {},

    onHoldStart(c, g, t, st) {
      st.runtime.poseHold = true;
      if (g === 'miss') { st.runtime.ouch = 0.5; playSfx('flag'); }
    },
    onHoldEnd(c, g, t, st) {
      const r = st.runtime;
      r.poseHold = false;
      if (g === 'miss') { r.ouch = 0.6; playSfx('flag'); return; }
      r.poseT = t;
      playSfx('zip'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.34 });
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      r.clapT = t;
      playSfx('clap'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.34 });
      if (c.tag === 'triple') r.trails.push({ t });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.55; playSfx('flag'); },
    onWrong(c, t, st) { st.runtime.ouch = 0.5; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.35);
      r.trails = r.trails.filter(f => t - f.t < 0.32);
      if (st.phase === 'playing') {
        for (const m of r.marks) {
          if (!m.fired && t >= m.t) {
            m.fired = true; playSfx(m.s);
            r.callText = m.text; r.callT = t;
          }
        }
        for (const c of st.cues) {
          if (c.kind === 'dont' && c.judged && !c._seen) {
            c._seen = true;
            if (!c.wrong) { r.stopT = t; playSfx('ding'); }
          }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      const beatPh = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : t;
      const nod = Math.sin(beatPh * Math.PI);
      // 舞台背景
      Art.backdrop('#ff9ec7', '#ffe08a', gy, '#6a4a9a');
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = ['rgba(255,255,255,.14)', 'rgba(150,220,255,.18)', 'rgba(255,240,150,.16)'][i];
        ctx.beginPath();
        ctx.moveTo(W * (0.18 + i * 0.32), 0);
        ctx.lineTo(W * (0.06 + i * 0.38) - W * 0.14, gy);
        ctx.lineTo(W * (0.06 + i * 0.38) + W * 0.14, gy);
        ctx.closePath(); ctx.fill();
      }
      // 人群剪影（按拍晃动）
      for (let i = 0; i < 12; i++) {
        const cx = W * (0.03 + i * 0.085);
        const bob = Math.sin(beatPh * Math.PI + i * 0.7) * H * 0.012;
        Art.circle(cx, H * 0.86 + bob, H * 0.030, i % 2 ? 'rgba(40,30,70,.55)' : 'rgba(60,40,95,.5)');
        Art.rrect(cx - H * 0.035, H * 0.885 + bob, H * 0.07, H * 0.12, 8, 'rgba(40,30,70,.45)');
      }
      // 击掌动作进度
      const cp = (t - r.clapT) / 0.2;
      const clapping = cp >= 0 && cp <= 1 ? Math.sin(cp * Math.PI) : 0;
      const stopAct = t - r.stopT >= 0 && t - r.stopT < 0.55;
      const posing = r.poseHold || (t - r.poseT >= 0 && t - r.poseT < 0.28);
      const ps = H * 0.40, px = W * 0.5;
      // 两侧伙伴
      for (const side of [-1, 1]) {
        const fx = px + side * W * 0.26;
        clapPerson(fx, gy, H * 0.33, {
          body: side < 0 ? PAL.blue : PAL.green,
          armL: side < 0 ? 1.9 : 0.7 + clapping * 0.5,
          armR: side < 0 ? 1.1 - clapping * 0.5 : 1.2,
          lean: nod * 0.05 * side,
          pants: '#3a3a52', hat: 'headband', hatColor: side < 0 ? '#3d7bf7' : '#57c84d',
        });
      }
      // 三连残影 3 道
      if (r.trails.length) {
        const p = Math.min(1, (t - r.trails[r.trails.length - 1].t) / 0.32);
        for (let j = 1; j <= 3; j++) {
          ctx.globalAlpha = (1 - p) * 0.26 / j;
          Art.person(px - j * W * 0.045, gy, ps, { body: '#fff2a8', mood: 'happy', armL: 2.6, armR: 0.5 });
          Art.person(px + j * W * 0.045, gy, ps, { body: '#a8e6ff', mood: 'happy', armL: 2.6, armR: 0.5 });
        }
        ctx.globalAlpha = 1;
      }
      // 玩家
      if (posing) {
        // 造型拍：举手摆姿势
        clapPerson(px, gy, ps, {
          body: PAL.yellow, mood: r.ouch > 0 ? 'ouch' : 'happy',
          armL: 2.9, armR: 0.25, legL: 1.55, legR: 1.95, lean: -0.06,
          hat: 'headband', hatColor: '#ff87b5', pants: '#3a3a52',
        });
      } else if (stopAct) {
        // 停拍：叉腰定格
        clapPerson(px, gy, ps, { body: PAL.yellow, mood: 'happy', armL: 2.2, armR: 0.9, hat: 'headband', hatColor: '#ff87b5', pants: '#3a3a52' });
      } else if (clapping > 0) {
        clapPerson(px, gy, ps, {
          body: PAL.yellow, mood: r.ouch > 0 ? 'ouch' : 'happy',
          armL: 2.45 - clapping * 0.35, armR: 0.7 + clapping * 0.35,
          lean: nod * 0.04,
          hat: 'headband', hatColor: '#ff87b5', pants: '#3a3a52',
        });
      } else {
        clapPerson(px, gy, ps, {
          body: PAL.yellow, mood: r.ouch > 0 ? 'ouch' : 'flat',
          armL: 1.9, armR: 1.2, lean: nod * 0.04,
          hat: 'headband', hatColor: '#ff87b5', pants: '#3a3a52',
        });
      }
      // 击掌星花
      for (const f of r.bits) {
        const p = (t - f.t) / 0.35;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, f.y, H * 0.05 + p * H * 0.10, '#ffffff', 3);
        Art.star(f.x, f.y - p * H * 0.04, H * (0.035 - p * 0.01), '#ffe066');
        ctx.globalAlpha = 1;
      }
      // 呼叫气泡
      if (r.callText && t - r.callT < 0.85) {
        const p = (t - r.callT) / 0.85;
        ctx.save();
        ctx.globalAlpha = 1 - p * 0.65;
        const bw = Math.max(H * 0.36, r.callText.length * H * 0.065 + H * 0.10), bh = H * 0.11;
        Art.rrect(W * 0.5 - bw / 2, H * 0.06, bw, bh, bh / 2, r.callText === '停！' ? '#2b2b33' : '#ffffff');
        ctx.fillStyle = r.callText === '停！' ? '#ffe066' : '#e8503a';
        ctx.font = `bold ${Math.round(H * 0.062)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(r.callText, W * 0.5, H * 0.06 + bh / 2 + 2);
        ctx.restore();
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('拍错了！', W * 0.5, H * 0.22);
      }
    },
  };
})();

(function () {
  const lv = getLevel('beatkeep');
  if (lv) lv.impl = makeRH(KitBeatkeep);
  globalThis.KitBeatkeep = KitBeatkeep;
})();
