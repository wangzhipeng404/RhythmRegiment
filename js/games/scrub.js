//  6-2 洗地刷 Sweeper Star
//  乐队 MV 里每拍刷地：听「GO」→ 停一拍（忍住不按）；
//  听「SPIN」→ 旋转定格一拍（按住），下一拍恢复刷地。
const KitScrub = (function () {
  const BPM = 124, BS = 60 / BPM;
  const GO_BEATS = [6, 13, 20, 27, 34];
  const SPIN_BEATS = [9, 16, 23, 30, 37];
  const P = [], CALLS = [];
  for (let b = 0; b < 40; b++) {
    if (SPIN_BEATS.includes(b - 1)) continue; // 前一拍 SPIN 长按还没松手
    if (GO_BEATS.includes(b)) {
      P.push({ beat: b, kind: 'dont', pre: 0.5 * BS, tag: 'go' });
      CALLS.push({ b: b - 1, s: 'go' });
    } else if (SPIN_BEATS.includes(b)) {
      P.push({ beat: b, kind: 'hold', dur: 1, pre: 0.5 * BS, tag: 'spin' });
      CALLS.push({ b: b - 1, s: 'spin' });
    } else {
      P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'sweep' });
    }
  }

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 10]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  return {
    id: 'scrub', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '洗地刷', subtitle: ['跟着节拍每拍刷地', 'GO 停一拍忍住不按 · SPIN 按住转圈定格一拍'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const callDefs = (st.O && st.O.calls) || CALLS;
      const calls = callDefs.filter(c => !rng || (c.b >= rng[0] - 1e-6 && c.b < rng[1] - 1e-6));
      st.runtime = {
        calls: calls.map(c => ({ t: st.playStart + (c.b - shift) * st.beatSec, s: c.s, fired: false })),
        brushT: -9, stopT: -9, spinStart: -9, spinEnd: -9, spinHolding: false, jumpT: -9,
        ouch: 0, bits: [], callText: '', callT: -9,
      };
    },

    onCue(c, t, st) {
      const r = st.runtime;
      if (c.kind === 'dont') { r.callText = 'GO!'; r.callT = t; }
      else if (c.kind === 'hold') { r.callText = 'SPIN!'; r.callT = t; }
      else if (c.tag === 'jump') { r.callText = 'JUMP!'; r.callT = t; }
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      if (c.kind === 'hold') { r.spinHolding = true; r.spinStart = t; playSfx('zip'); }
      else if (c.tag === 'jump') { r.jumpT = t; playSfx('boing'); if (g === 'perfect') playSfx('ding'); }
      else { r.brushT = t; playSfx('wiper'); if (g === 'perfect') playSfx('ding'); }
      const bx = W * 0.48, by = GY() - H * 0.06;
      for (let i = 0; i < 3; i++) r.bits.push({ t, x: bx + (i - 1) * W * 0.05, y: by - i * H * 0.02, r: H * (0.025 + i * 0.01) });
    },

    onWrong(c, t, st) { st.runtime.ouch = 0.5; playSfx('flag'); },

    onHoldStart(c, g, t, st) {
      if (c && c.tag === 'spin') { st.runtime.spinHolding = true; st.runtime.spinStart = t; }
    },

    onHoldEnd(c, g, t, st) {
      const r = st.runtime;
      if (c && c.tag === 'spin') {
        r.spinHolding = false; r.spinEnd = t;
        if (g === 'miss') { r.ouch = 0.5; playSfx('flag'); }
        else { playSfx('ding'); r.bits.push({ t, x: W * 0.5, y: GY() - H * 0.28, r: H * 0.05 }); }
      }
    },

    onMiss(c, t, st) {
      const r = st.runtime;
      if (c.kind === 'hold') r.spinHolding = false;
      r.ouch = 0.55; playSfx('flag');
    },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.45);
      if (st.phase === 'playing') {
        for (const ev of r.calls) {
          if (!ev.fired && t >= ev.t) { ev.fired = true; playSfx(ev.s); r.callT = ev.t; r.callText = ev.s === 'go' ? 'GO!' : 'SPIN!'; }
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
      Art.backdrop('#ff8fb1', '#ffd166', gy, '#5b4b8a');
      // MV 舞台灯光
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = ['rgba(255,255,255,.12)', 'rgba(120,200,255,.16)', 'rgba(255,240,150,.14)'][i];
        ctx.beginPath();
        ctx.moveTo(W * (0.2 + i * 0.3), 0);
        ctx.lineTo(W * (0.08 + i * 0.34) - W * 0.12, gy);
        ctx.lineTo(W * (0.08 + i * 0.34) + W * 0.12, gy);
        ctx.closePath(); ctx.fill();
      }
      // 乐队后景（按拍点头）
      const band = [[0.16, PAL.purple], [0.84, PAL.green]];
      for (const [fx, col] of band) {
        Art.person(W * fx, gy - H * 0.04, H * 0.28, {
          body: col, mood: 'happy', lean: nod * 0.06, glasses: '#2b2038', hairStyle: 'spiky',
        });
        // 吉他
        Art.rrect(W * fx + (fx < 0.5 ? H * 0.08 : -H * 0.14), gy - H * 0.18, H * 0.07, H * 0.12, 6, '#3a2a4a');
        Art.limb(W * fx, gy - H * 0.22, fx < 0.5 ? -0.5 : Math.PI + 0.5, H * 0.10, H * 0.02, '#3a2a4a');
      }
      // 鼓手中央后方
      Art.person(W * 0.5, gy - H * 0.02, H * 0.26, { body: PAL.blue, mood: 'happy', lean: nod * 0.05, hat: 'cap', hatColor: '#3d7bf7' });
      Art.circle(W * 0.5, gy - H * 0.24, H * 0.06, PAL.yellow);
      Art.ring(W * 0.5, gy - H * 0.24, H * 0.038, '#8a5a2b', 4);

      // 玩家（前景持刷）
      const px = W * 0.5, ps = H * 0.42;
      const jp = (t - r.jumpT) / 0.42;
      const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.13 : 0;
      const py = gy - jh;
      const sp = (t - r.brushT) / 0.24;
      const sw = sp >= 0 && sp <= 1 ? Math.sin(sp * Math.PI) : 0;
      const stopAct = t - r.stopT >= 0 && t - r.stopT < 0.55;
      let spinRot = 0, spinning = r.spinHolding;
      if (r.spinStart > 0) {
        const dur = Math.max(0.1, (r.spinEnd > r.spinStart ? r.spinEnd : t) - r.spinStart);
        const prog = Math.min(1, (t - r.spinStart) / Math.max(0.25, dur));
        if (t - r.spinStart < dur + 0.35) spinRot = Math.min(1, (t - r.spinStart) / dur) * Math.PI * 2;
        if (prog >= 1 && !r.spinHolding) spinRot = 0;
      }
      if (spinning) spinRot = ((t - r.spinStart) / (st.beatSec)) % 1 * Math.PI * 2;

      ctx.save();
      if (spinRot) {
        ctx.translate(px, py - ps * 0.45);
        ctx.rotate(spinRot);
        ctx.translate(-px, -(py - ps * 0.45));
      }
      const sweepSwing = sw;
      if (stopAct) {
        // GO：定格举刷
        Art.person(px, py, ps, { body: PAL.yellow, mood: 'happy', armL: 2.6, armR: 0.5, legL: 1.8, legR: 1.3, outfit: 'overalls', hat: 'cap', hatColor: '#ff8a1e' });
      } else if (jh > 0) {
        // JUMP：跳起举刷
        Art.person(px, py, ps, {
          body: PAL.yellow, mood: 'happy',
          armL: 2.8, armR: 0.3, legL: 1.05, legR: 2.05,
          outfit: 'overalls', hat: 'cap', hatColor: '#ff8a1e',
        });
      } else {
        Art.person(px, py, ps, {
          body: PAL.yellow, mood: r.ouch > 0 ? 'ouch' : (spinning || sw > 0 ? 'happy' : 'flat'),
          armL: 1.9, armR: 0.9 - sweepSwing * 0.5, lean: -0.08 + nod * 0.05,
          outfit: 'overalls', hat: 'cap', hatColor: '#ff8a1e',
        });
      }
      // 地刷：在身侧
      const bx = px + ps * 0.30, by = py - ps * 0.42;
      const bang = stopAct ? -1.57 : (0.5 - sweepSwing * 1.1 + Math.sin(beatPh * Math.PI) * 0.2);
      if (!spinning) {
        Art.limb(bx, by, bang, ps * 0.72, ps * 0.05, '#8a5a2b');
        const ex = bx + Math.cos(bang) * ps * 0.72, ey = by + Math.sin(bang) * ps * 0.72;
        ctx.save(); ctx.translate(ex, ey); ctx.rotate(bang + Math.PI / 2);
        Art.rrect(-ps * 0.16, -ps * 0.03, ps * 0.32, ps * 0.10, 4, '#4aa3df');
        ctx.fillStyle = '#f2f6ff';
        for (let i = 0; i < 5; i++) ctx.fillRect(-ps * 0.15 + i * ps * 0.065, ps * 0.06, ps * 0.04, ps * 0.06);
        ctx.restore();
      }
      if (spinRot || spinning) {
        // 旋转残影
        ctx.globalAlpha = 0.35;
        Art.circle(px, gy - ps * 0.45, ps * 0.42, PAL.yellow);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      // 泡沫
      for (const f of r.bits) {
        const p = (t - f.t) / 0.45;
        ctx.globalAlpha = 1 - p;
        Art.circle(f.x, f.y - p * H * 0.05, f.r * (1 + p * 0.4), '#ffffff');
        ctx.globalAlpha = 1;
      }
      // 提示字
      if (r.callText && t - r.callT < 0.55) {
        const p = (t - r.callT) / 0.55;
        ctx.save();
        ctx.globalAlpha = 1 - p * 0.7;
        ctx.fillStyle = r.callText === 'GO!' ? '#ffffff' : '#ffe066';
        ctx.font = `bold ${Math.round(H * (0.08 + p * 0.02))}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.strokeStyle = 'rgba(60,30,90,.8)'; ctx.lineWidth = 6;
        ctx.strokeText(r.callText, W * 0.5, H * 0.14);
        ctx.fillText(r.callText, W * 0.5, H * 0.14);
        ctx.restore();
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('节奏乱了！', W * 0.5, H * 0.26);
      }
    },
  };
})();

(function () {
  const lv = getLevel('scrub');
  if (lv) lv.impl = makeRH(KitScrub);
  globalThis.KitScrub = KitScrub;
})();
