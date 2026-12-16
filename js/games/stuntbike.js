//  2-2 飞车特技 Stop N Go N Stop
//  三辆跑车巡游街头：听到「プップー」喇叭 → 下一拍刹车；
//  听「dink,dink,3,2,1」倒数 → 数到点踩油门。几乎纯音频关。
const KitStuntbike = (function () {
  const BPM = 120, BS = 60 / BPM;
  const P = [];
  const STARTS = [0, 6, 12, 18, 24, 30, 36, 39];
  STARTS.forEach((b, i) => {
    if (i % 2 === 0) P.push({ beat: b + 1, kind: 'tap', pre: 1 * BS, tag: 'brake' });
    else P.push({ beat: b + 4, kind: 'tap', pre: 4 * BS, tag: 'gas' });
  });

  const SONG = [];
  for (let bar = 0; bar < 12; bar++) {
    [[0, 4], [1, 7], [2, 4], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.82;

  function car(x, y, s, col, o) {
    o = o || {};
    // 车身
    Art.rrect(x - s, y - s * 0.55, s * 2, s * 0.62, s * 0.18, col);
    // 车顶
    ctx.beginPath();
    ctx.moveTo(x - s * 0.55, y - s * 0.55);
    ctx.lineTo(x - s * 0.34, y - s * 0.98);
    ctx.lineTo(x + s * 0.34, y - s * 0.98);
    ctx.lineTo(x + s * 0.55, y - s * 0.55);
    ctx.closePath(); ctx.fillStyle = o.roof || col; ctx.fill();
    // 车窗
    Art.rrect(x - s * 0.32, y - s * 0.93, s * 0.62, s * 0.30, s * 0.06, '#bfe6ff');
    // 轮子
    Art.circle(x - s * 0.58, y - s * 0.02, s * 0.24, '#22252c');
    Art.circle(x + s * 0.58, y - s * 0.02, s * 0.24, '#22252c');
    Art.circle(x - s * 0.58, y - s * 0.02, s * 0.10, '#9aa1ad');
    Art.circle(x + s * 0.58, y - s * 0.02, s * 0.10, '#9aa1ad');
    // 灯
    const lc = o.brake ? '#ff4a3a' : '#ffe066';
    Art.circle(x + s * 0.92, y - s * 0.42, s * 0.10, lc);
    Art.circle(x - s * 0.92, y - s * 0.42, s * 0.09, '#fff2b0');
    if (o.brake) {
      ctx.fillStyle = 'rgba(255,74,58,.35)';
      Art.circle(x + s * 1.12, y - s * 0.42, s * 0.20, 'rgba(255,74,58,.35)');
    }
    if (o.gas) {
      for (let i = 0; i < 3; i++) {
        Art.circle(x - s * 1.10 - i * s * 0.16, y - s * 0.25 + (i % 2) * s * 0.05, s * 0.16 - i * s * 0.03, i % 2 ? '#ffcf3f' : '#ff8f3a');
      }
    }
  }

  return {
    id: 'stuntbike', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '飞车特技', subtitle: ['听到喇叭 → 下一拍刹车', '听到 dink dink 3 2 1 → 数到点踩油门'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) { st.runtime = { marks: [], brake: 0, gas: 0, ouch: 0, count: null, dist: 0 }; },

    onCue(c, t, st) {
      const r = st.runtime, bs = st.beatSec;
      if (c.tag === 'brake') {
        playSfx('horn');
      } else {
        // 倒数序列从 b 拍（c.t - 4*bs）开始：dink, dink, 3, 2, 1，末拍与油门 cue 对齐
        const base = c.t - 4 * bs;
        r.marks.push({ at: base, s: 'dink' });
        r.marks.push({ at: base + bs, s: 'dink' });
        r.marks.push({ at: base + 2 * bs, s: 'tick', txt: '3' });
        r.marks.push({ at: base + 3 * bs, s: 'tick', txt: '2' });
        r.marks.push({ at: base + 4 * bs, s: 'tickGo', txt: '1' });
      }
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      if (c.tag === 'brake') { r.brake = 0.45; playSfx('stomp'); }
      else { r.gas = 0.5; playSfx('whoosh'); }
      if (g === 'perfect') playSfx('ding');
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.brake > 0) r.brake -= dt;
      if (r.gas > 0) r.gas -= dt;
      if (r.ouch > 0) r.ouch -= dt;
      if (st.phase === 'playing') {
        for (let i = r.marks.length - 1; i >= 0; i--) {
          const m = r.marks[i];
          if (t >= m.at) {
            playSfx(m.s);
            if (m.txt) r.count = { txt: m.txt, t };
            r.marks.splice(i, 1);
          }
        }
        const speed = r.gas > 0 ? 1 : (r.brake > 0 ? 0.15 : 0.5);
        r.dist += dt * speed;
        if (r.count && t - r.count.t > 0.45) r.count = null;
      }
    },

    draw(ctx, st, t) {
      const gy = GY();
      const night = !!st.O.night;
      Art.backdrop(night ? '#1b2440' : '#ffb37a', night ? '#0d1426' : '#f06a5a', gy, night ? '#232a3d' : '#4a4458');
      // 城市剪影
      for (let i = 0; i < 9; i++) {
        const bw = W * (0.07 + (i % 3) * 0.02);
        const bh = H * (0.18 + ((i * 7) % 4) * 0.06);
        const bx = i * W * 0.115 - W * 0.01;
        Art.rect(bx, gy - bh, bw, bh, night ? '#151d33' : 'rgba(60,50,80,.35)');
        for (let wy = 0; wy < 3; wy++) {
          for (let wx = 0; wx < 2; wx++) {
            const lit = ((i * 5 + wy * 3 + wx) % 3) !== 0;
            if (lit) Art.rect(bx + bw * (0.2 + wx * 0.45), gy - bh + H * 0.03 + wy * H * 0.045, bw * 0.16, H * 0.022, night ? '#ffe066' : 'rgba(255,240,180,.45)');
          }
        }
      }
      // 路面
      const r = st.runtime;
      ctx.fillStyle = night ? 'rgba(255,255,255,.35)' : 'rgba(255,255,255,.55)';
      for (let i = 0; i < 9; i++) {
        const lx = ((i * W * 0.16 - r.dist * W * 0.28) % (W * 1.44) + W * 1.44) % (W * 1.44) - W * 0.1;
        ctx.fillRect(lx, gy + H * 0.09, W * 0.08, H * 0.016);
      }
      const s = H * 0.085;
      const bob = r.gas > 0 ? -H * 0.012 : 0;
      const ouch = r.ouch > 0;
      // 两辆 NPC 车
      car(W * 0.24, gy, s * 0.88, '#4a90d9', { brake: r.brake > 0, gas: r.gas > 0 });
      car(W * 0.78, gy, s * 0.88, '#9b6bd9', { brake: r.brake > 0, gas: r.gas > 0 });
      // 玩家车
      ctx.save();
      if (ouch) { ctx.translate(W * 0.5, gy); ctx.rotate(0.06); ctx.translate(-W * 0.5, -gy); }
      car(W * 0.5, gy + bob, s * 1.05, PAL.red, { brake: r.brake > 0, gas: r.gas > 0, roof: '#c43a2a' });
      ctx.restore();
      // 速度线
      if (r.gas > 0) {
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
        for (let i = 0; i < 7; i++) {
          const y = H * (0.2 + i * 0.07);
          const x = ((t * 4 + i * 0.37) % 1) * W;
          ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + W * 0.14, y); ctx.stroke();
        }
      }
      // 喇叭 / 倒数提示气泡
      if (st.phase === 'playing') {
        const nc = st.cues.find(c => !c.judged && c.tag === 'brake' && t >= c.t - c.pre && t <= c.t + 0.1);
        if (nc) {
          const p = Math.max(0, (t - (nc.t - nc.pre)) / nc.pre);
          Art.rrect(W * 0.5 - H * 0.08, H * 0.12, H * 0.16, H * 0.09, H * 0.03, 'rgba(255,255,255,.90)');
          ctx.fillStyle = PAL.red; ctx.font = `bold ${Math.round(H * 0.055)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('プップー', W * 0.5, H * 0.165);
          ctx.fillStyle = 'rgba(255,255,255,.9)';
          ctx.font = `bold ${Math.round(H * 0.035)}px sans-serif`;
          ctx.fillText('下一拍刹车！', W * 0.5, H * 0.26);
        }
        if (r.count) {
          const cp = (t - r.count.t) / 0.45;
          ctx.save();
          ctx.translate(W * 0.5, H * 0.24);
          ctx.scale(1 + (1 - cp) * 0.4, 1 + (1 - cp) * 0.4);
          ctx.fillStyle = '#ffe066';
          ctx.font = `bold ${Math.round(H * 0.14)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.globalAlpha = Math.max(0, 1 - cp * 0.7);
          ctx.fillText(r.count.txt, 0, 0);
          ctx.restore();
        }
        const gc = st.cues.find(c => !c.judged && c.tag === 'gas' && t >= c.t - c.pre && t < c.t - 1.2 * st.beatSec);
        if (gc && !r.count) {
          ctx.fillStyle = 'rgba(255,255,255,.85)';
          ctx.font = `bold ${Math.round(H * 0.035)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('听倒数…', W * 0.5, H * 0.26);
        }
      }
      // 天黑遮罩（stuntbike2 通过 opts.night 开启）
      if (night) {
        ctx.fillStyle = 'rgba(6,10,28,.45)'; ctx.fillRect(0, 0, W, H);
        const beam = ctx.createLinearGradient(W * 0.5, gy - H * 0.05, W * 0.1, gy);
        beam.addColorStop(0, 'rgba(255,240,170,.35)'); beam.addColorStop(1, 'rgba(255,240,170,0)');
        ctx.fillStyle = beam;
        ctx.beginPath(); ctx.moveTo(W * 0.4, gy - H * 0.06); ctx.lineTo(W * 0.02, gy - H * 0.16); ctx.lineTo(W * 0.02, gy + H * 0.05); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('你', W * 0.5, gy - H * 0.24);
    },
  };
})();

(function () {
  const lv = getLevel('stuntbike');
  if (lv) lv.impl = makeRH(KitStuntbike);
  globalThis.KitStuntbike = KitStuntbike;
})();
