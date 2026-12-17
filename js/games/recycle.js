//  4-3 回收 Can Do
//  立体回收工厂：透视厂房 + 液压机。罐子带着脸从传送带上滚来，
//  红罐 beep beep 后第 3 拍按住压扁；蓝罐 beep 休 beep 休，等第二个休结束再按住。
const KitRecycle = (function () {
  const BPM = 110, BS = 60 / BPM;
  const P = [];
  const GROUPS = 8;
  for (let i = 0; i < GROUPS; i++) {
    const b = i * 8;
    if (i % 2 === 0) P.push({ beat: b + 2, kind: 'hold', dur: 2, pre: 2 * BS, tag: 'red' });
    else P.push({ beat: b + 4, kind: 'hold', dur: 2, pre: 4 * BS, tag: 'blue' });
  }

  const SONG = [];
  for (let bar = 0; bar < 17; bar++) {
    [[0, 5], [1, 4], [2, 2], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  // 罐子（带表情）
  function can(x, y, w, hgt, col, mood, squash) {
    const ink = INK;
    ctx.beginPath();
    const bw = w * (1 + squash * 0.5), bh = hgt * (1 - squash * 0.6);
    const top = y - bh;
    ctx.moveTo(x - bw / 2, top + bh * 0.12);
    ctx.quadraticCurveTo(x - bw / 2, top, x - bw * 0.3, top);
    ctx.lineTo(x + bw * 0.3, top);
    ctx.quadraticCurveTo(x + bw / 2, top, x + bw / 2, top + bh * 0.12);
    ctx.lineTo(x + bw / 2, y - bh * 0.10);
    ctx.quadraticCurveTo(x + bw / 2, y, x + bw * 0.3, y);
    ctx.lineTo(x - bw * 0.3, y);
    ctx.quadraticCurveTo(x - bw / 2, y, x - bw / 2, y - bh * 0.10);
    ctx.closePath();
    const g = ctx.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
    g.addColorStop(0, Art.shade(col, -0.15)); g.addColorStop(0.4, Art.shade(col, 0.10)); g.addColorStop(0.6, col); g.addColorStop(1, Art.shade(col, -0.2));
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2, w * 0.05); ctx.stroke();
    // 拉环口
    ctx.fillStyle = Art.shade(col, -0.1);
    ctx.beginPath(); ctx.ellipse(x, top + bh * 0.06, bw * 0.24, bh * 0.05, 0, 0, _TAU); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = 1.4; ctx.stroke();
    // 高光
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(2, w * 0.08);
    ctx.beginPath(); ctx.moveTo(x - bw * 0.28, top + bh * 0.18); ctx.lineTo(x - bw * 0.28, y - bh * 0.2); ctx.stroke();
    // 表情
    const cy = top + bh * 0.46;
    if (squash > 0.1) {
      // 被压扁：> <
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.6, w * 0.04);
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + sd * bw * 0.10 - bw * 0.06, cy); ctx.lineTo(x + sd * bw * 0.10 + bw * 0.06, cy + bh * 0.08);
        ctx.moveTo(x + sd * bw * 0.10 + bw * 0.06, cy); ctx.lineTo(x + sd * bw * 0.10 - bw * 0.06, cy + bh * 0.08);
        ctx.stroke();
      }
      ctx.fillStyle = ink; ctx.beginPath(); ctx.ellipse(x, cy + bh * 0.22, bw * 0.05, bh * 0.06, 0, 0, _TAU); ctx.fill();
    } else {
      for (const sd of [-1, 1]) {
        Art.circle(x + sd * bw * 0.12, cy, bw * 0.055, '#fff');
        Art.circle(x + sd * bw * 0.12, cy + bh * 0.01, bw * 0.03, ink);
      }
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.4, w * 0.035);
      ctx.beginPath(); ctx.arc(x, cy + bh * 0.14, bw * 0.08, 0.2, Math.PI - 0.2); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.4)';
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.ellipse(x + sd * bw * 0.24, cy + bh * 0.10, bw * 0.05, bh * 0.03, 0, 0, _TAU); ctx.fill();
      }
    }
  }

  // 回收机操作员（小机器人）
  function bot(x, gy, s, watch, t) {
    const ink = INK;
    Art.shadow(x, gy + s * 0.01, s * 0.26, 0.20);
    // 身
    ctx.beginPath(); ctx.roundRect && ctx.roundRect(x - s * 0.20, gy - s * 0.52, s * 0.40, s * 0.52, s * 0.10);
    if (!ctx.roundRect) ctx.rect(x - s * 0.20, gy - s * 0.52, s * 0.40, s * 0.52);
    const bg = ctx.createLinearGradient(x - s * 0.2, 0, x + s * 0.2, 0);
    bg.addColorStop(0, '#d8dee8'); bg.addColorStop(1, '#9aa6b8');
    ctx.fillStyle = bg; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2, s * 0.02); ctx.stroke();
    // 胸口灯
    ctx.fillStyle = watch ? '#8fd18f' : '#5a6a80';
    ctx.beginPath(); ctx.arc(x, gy - s * 0.30, s * 0.05, 0, _TAU); ctx.fill();
    // 头
    const hy = gy - s * 0.64;
    Art.circle(x, hy, s * 0.16, '#e8edf5');
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2, s * 0.02);
    ctx.beginPath(); ctx.arc(x, hy, s * 0.16, 0, _TAU); ctx.stroke();
    // 面罩 + 眼
    ctx.fillStyle = '#2a3346';
    ctx.beginPath(); ctx.roundRect && ctx.roundRect(x - s * 0.12, hy - s * 0.06, s * 0.24, s * 0.12, s * 0.03);
    if (!ctx.roundRect) ctx.rect(x - s * 0.12, hy - s * 0.06, s * 0.24, s * 0.12);
    ctx.fill();
    const blink = Math.sin(t * 3) > 0.92;
    ctx.fillStyle = watch ? '#8fd18f' : '#ffe066';
    if (!blink) {
      ctx.beginPath(); ctx.arc(x - s * 0.06, hy, s * 0.025, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(x + s * 0.06, hy, s * 0.025, 0, _TAU); ctx.fill();
    } else {
      ctx.strokeStyle = watch ? '#8fd18f' : '#ffe066'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x - s * 0.09, hy); ctx.lineTo(x - s * 0.03, hy); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + s * 0.03, hy); ctx.lineTo(x + s * 0.09, hy); ctx.stroke();
    }
    // 天线
    ctx.strokeStyle = ink; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x, hy - s * 0.16); ctx.lineTo(x, hy - s * 0.26); ctx.stroke();
    Art.circle(x, hy - s * 0.28, s * 0.03, '#e8503a');
    // 手（拿着小夹子）
    ctx.strokeStyle = '#9aa6b8'; ctx.lineWidth = s * 0.06; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + s * 0.18, gy - s * 0.40); ctx.lineTo(x + s * 0.34, gy - s * 0.30); ctx.stroke();
    ctx.lineCap = 'butt';
  }

  return {
    id: 'recycle', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '回收', subtitle: ['红罐：beep beep 后第 3 拍按住压扁', '蓝罐：beep 休 beep 休，等第二个休结束再按住'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) { st.runtime = { marks: [], hammer: 0, hammerDown: false, ouch: 0, crushedT: -9, crushedTag: null, sparks: [] }; },

    onCue(c, t, st) {
      const r = st.runtime, bs = st.beatSec;
      if (c.tag === 'red') {
        r.marks.push({ at: t, s: 'beep' });
        r.marks.push({ at: t + bs, s: 'beep' });
      } else {
        const base = c.t - 4 * bs;
        r.marks.push({ at: base, s: 'beep' });
        r.marks.push({ at: base + 2 * bs, s: 'beep' });
      }
    },

    onHoldStart(c, g, t, st) {
      const r = st.runtime;
      r.hammerDown = true; r.hammer = 0;
      if (g === 'miss') r.ouch = 0.5;
    },

    onHoldEnd(c, g, t, st) {
      const r = st.runtime;
      r.hammerDown = false;
      if (g === 'miss') { r.ouch = 0.65; playSfx('flag'); }
      else {
        r.crushedT = t; r.crushedTag = c.tag;
        playSfx('crush');
        if (g === 'perfect') playSfx('ding');
        for (let i = 0; i < 6; i++) r.sparks.push({ t, x: W * 0.5, y: GY() - H * 0.14, a: i * 1.05 });
      }
    },

    onMiss(c, t, st) { st.runtime.hammerDown = false; st.runtime.ouch = 0.65; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.hammerDown) r.hammer = Math.min(1, r.hammer + dt * 6);
      else r.hammer = Math.max(0, r.hammer - dt * 5);
      r.sparks = r.sparks.filter(f => t - f.t < 0.45);
      if (st.phase === 'playing') {
        for (let i = r.marks.length - 1; i >= 0; i--) {
          if (t >= r.marks[i].at) { playSfx(r.marks[i].s); r.marks.splice(i, 1); }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const r = st.runtime;
      const bp = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : 0;
      const zoom = 1 + (r.hammer > 0.85 ? 0.05 : 0);
      Art.backdrop('#e3f0ff', '#b8d4f0', gy, '#7d93ad');

      Art.camera(zoom, W * 0.5, gy - H * 0.2, () => {
        // —— 厂房后墙（透视）——
        const wallY = gy - H * 0.02;
        const wallG = ctx.createLinearGradient(0, 0, 0, wallY);
        wallG.addColorStop(0, '#dce9f7'); wallG.addColorStop(1, '#b8cbdf');
        ctx.fillStyle = wallG; ctx.fillRect(0, 0, W, wallY);
        // 后墙窗
        for (let i = 0; i < 4; i++) {
          const wx = W * (0.10 + i * 0.24), wy = H * 0.10, ww = W * 0.14, wh = H * 0.18;
          ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillRect(wx, wy, ww, wh);
          ctx.strokeStyle = 'rgba(80,90,110,.5)'; ctx.lineWidth = 2; ctx.strokeRect(wx, wy, ww, wh);
          ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(wx, wy + wh / 2); ctx.lineTo(wx + ww, wy + wh / 2); ctx.stroke();
        }
        // 侧墙暗角
        let lg = ctx.createLinearGradient(0, 0, W * 0.14, 0);
        lg.addColorStop(0, 'rgba(60,70,90,.28)'); lg.addColorStop(1, 'rgba(60,70,90,0)');
        ctx.fillStyle = lg; ctx.fillRect(0, 0, W * 0.14, wallY);
        lg = ctx.createLinearGradient(W, 0, W * 0.86, 0);
        lg.addColorStop(0, 'rgba(60,70,90,.22)'); lg.addColorStop(1, 'rgba(60,70,90,0)');
        ctx.fillStyle = lg; ctx.fillRect(W * 0.86, 0, W * 0.14, wallY);
        // 墙上管道
        ctx.strokeStyle = 'rgba(90,100,120,.5)'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(0, H * 0.05); ctx.lineTo(W, H * 0.05); ctx.stroke();
        ctx.strokeStyle = 'rgba(140,150,170,.6)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, H * 0.065); ctx.lineTo(W, H * 0.065); ctx.stroke();

        // —— 地面（透视）——
        const fg = ctx.createLinearGradient(0, wallY, 0, H);
        fg.addColorStop(0, '#8a98ac'); fg.addColorStop(0.4, '#6a7890'); fg.addColorStop(1, '#4a5568');
        ctx.fillStyle = fg; ctx.fillRect(0, wallY, W, H - wallY);
        // 地面格纹
        ctx.save();
        ctx.beginPath(); ctx.rect(0, wallY, W, H - wallY); ctx.clip();
        ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1.6;
        for (let i = 0; i < 6; i++) {
          const q = (i + 0.5) / 6;
          ctx.beginPath(); ctx.moveTo(W * (0.5 + (q - 0.5) * 0.5), wallY); ctx.lineTo(W * (0.5 + (q - 0.5) * 2.4), H); ctx.stroke();
        }
        for (let i = 1; i < 4; i++) {
          const yy = wallY + (H - wallY) * (i / 4) * (i / 4);
          ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke();
        }
        ctx.restore();
        // 危险条纹地贴
        ctx.save();
        ctx.beginPath(); ctx.rect(0, H * 0.86, W, H * 0.03); ctx.clip();
        for (let i = 0; i < 12; i++) {
          ctx.fillStyle = i % 2 ? '#ffcf3f' : '#23212b';
          ctx.fillRect(i * W * 0.10 - 20, H * 0.86, W * 0.10, H * 0.03);
        }
        ctx.restore();

        // —— 传送带 ——
        const beltY = gy - H * 0.02;
        ctx.beginPath();
        ctx.moveTo(W * 0.02, beltY); ctx.lineTo(W * 0.98, beltY);
        ctx.lineTo(W * 1.0, H * 0.94); ctx.lineTo(0, H * 0.94);
        ctx.closePath();
        const beltG = ctx.createLinearGradient(0, beltY, 0, H * 0.94);
        beltG.addColorStop(0, '#4a5568'); beltG.addColorStop(1, '#2a3140');
        ctx.fillStyle = beltG; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
        // 滚轴
        const scroll = (t * 0.4) % 1;
        for (let i = 0; i < 10; i++) {
          const q = ((i + scroll) % 10) / 10;
          const yy = beltY + (H * 0.94 - beltY) * q * q;
          const rr = H * (0.012 + q * 0.02);
          ctx.fillStyle = '#7d8ca0';
          ctx.beginPath(); ctx.ellipse(W * (0.5 + (q - 0.5) * 0.0), yy, W * 0.46, rr, 0, 0, _TAU); ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,.15)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.ellipse(W * 0.5, yy, W * 0.46, rr * 0.5, 0, 0, Math.PI); ctx.stroke();
        }

        // —— 罐子队列 ——
        if (st.phase === 'playing') {
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            const k = (c.t - t) / c.pre;
            if (k > 1 || k < 0) continue;
            const p = 1 - k;
            const cx = W * 0.92 - p * W * 0.42;
            const crushed = (t - r.crushedT >= 0 && t - r.crushedT < 0.9 && r.crushedTag === c.tag);
            const col = c.tag === 'red' ? '#e8503a' : '#4a90d9';
            const cw = W * 0.075, ch = H * 0.17;
            ctx.fillStyle = 'rgba(0,0,0,.20)';
            ctx.beginPath(); ctx.ellipse(cx, beltY + H * 0.02, cw * 0.7, H * 0.012, 0, 0, _TAU); ctx.fill();
            if (crushed) {
              can(cx, beltY + H * 0.02, cw, ch, col, 'ouch', 0.9);
            } else {
              const wob = Math.sin(t * 6 + c.beat) * 0.04;
              can(cx, beltY + H * 0.02, cw, ch, col, 'flat', 0);
              if (c.tag === 'blue') {
                const u = Math.max(0, Math.min(1, (t - (c.t - c.pre)) / c.pre));
                for (let i = 0; i < 2; i++) {
                  const done = u > (0.25 + i * 0.5);
                  ctx.fillStyle = done ? 'rgba(90,110,140,.85)' : 'rgba(255,255,255,.3)';
                  ctx.font = `bold ${Math.round(H * 0.035)}px sans-serif`;
                  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                  ctx.fillText('休', cx, beltY - H * 0.22 - i * H * 0.07);
                }
              }
            }
          }
        }

        // —— 液压机（红黄危险条纹框架）——
        const hx = W * 0.5;
        // 立柱
        for (const sd of [-1, 1]) {
          const px = hx + sd * W * 0.16;
          ctx.fillStyle = '#8a5a2b';
          ctx.fillRect(px - W * 0.02, H * 0.04, W * 0.04, wallY - H * 0.04);
          ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(px - W * 0.02, H * 0.04, W * 0.04, wallY - H * 0.04);
          // 条纹
          ctx.save(); ctx.beginPath(); ctx.rect(px - W * 0.02, H * 0.04, W * 0.04, wallY - H * 0.04); ctx.clip();
          for (let i = 0; i < 10; i++) {
            ctx.fillStyle = i % 2 ? '#ffcf3f' : '#23212b';
            ctx.fillRect(px - W * 0.02, H * 0.04 + i * H * 0.05, W * 0.04, H * 0.05);
          }
          ctx.restore();
          ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(px - W * 0.02, H * 0.04, W * 0.04, wallY - H * 0.04);
        }
        // 横梁
        ctx.fillStyle = '#5a6478';
        ctx.fillRect(hx - W * 0.19, H * 0.04, W * 0.38, H * 0.05);
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(hx - W * 0.19, H * 0.04, W * 0.38, H * 0.05);
        // 液压杆 + 锤
        const restY = gy - H * 0.50;
        const hy = restY + r.hammer * H * 0.28;
        ctx.fillStyle = '#9aa6b8';
        ctx.fillRect(hx - W * 0.014, H * 0.09, W * 0.028, hy - H * 0.09);
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.strokeRect(hx - W * 0.014, H * 0.09, W * 0.028, hy - H * 0.09);
        // 锤头
        const hg = ctx.createLinearGradient(0, hy - H * 0.07, 0, hy + H * 0.07);
        hg.addColorStop(0, '#c2cddc'); hg.addColorStop(0.5, '#8b96a8'); hg.addColorStop(1, '#5a6478');
        ctx.beginPath();
        ctx.moveTo(hx - W * 0.10, hy - H * 0.07);
        ctx.lineTo(hx + W * 0.10, hy - H * 0.07);
        ctx.lineTo(hx + W * 0.12, hy + H * 0.05);
        ctx.quadraticCurveTo(hx, hy + H * 0.09, hx - W * 0.12, hy + H * 0.05);
        ctx.closePath();
        ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.4)';
        ctx.fillRect(hx - W * 0.09, hy - H * 0.06, W * 0.18, H * 0.016);

        // 火花
        for (const f of r.sparks) {
          const p = (t - f.t) / 0.45;
          ctx.globalAlpha = 1 - p;
          Art.circle(f.x + Math.cos(f.a) * p * H * 0.14, f.y + Math.sin(f.a) * p * H * 0.10, H * 0.014, '#ffe066');
          ctx.globalAlpha = 1;
        }

        // —— 操作员机器人（左）——
        bot(W * 0.11, gy + H * 0.01, H * 0.30, r.hammer > 0 || st.phase === 'playing');

        // 提示
        if (st.phase === 'playing') {
          const c = st.cues.find(c => !c.judged && c.fired && t <= c.endT + 0.2);
          if (c) {
            const hold = st.hold && st.hold.cue === c;
            const txt = hold ? '到拍点松手！' : (c.tag === 'red' ? '红罐：听 beep beep' : '蓝罐：beep 休 beep 休');
            ctx.font = `bold ${Math.round(H * 0.036)}px sans-serif`;
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.lineWidth = Math.max(3, H * 0.007); ctx.strokeStyle = 'rgba(35,40,55,.6)';
            ctx.strokeText(txt, W * 0.5, H * 0.155);
            ctx.fillStyle = '#fff';
            ctx.fillText(txt, W * 0.5, H * 0.155);
          }
        }
        if (r.ouch > 0) {
          ctx.font = `bold ${Math.round(H * 0.055)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, H * 0.010); ctx.strokeStyle = 'rgba(255,255,255,.85)';
          ctx.strokeText('压歪了！', W * 0.5, H * 0.24);
          ctx.fillStyle = '#ff5555';
          ctx.fillText('压歪了！', W * 0.5, H * 0.24);
        }
      });
    },
  };
})();

(function () {
  const lv = getLevel('recycle');
  if (lv) lv.impl = makeRH(KitRecycle);
  globalThis.KitRecycle = KitRecycle;
})();
