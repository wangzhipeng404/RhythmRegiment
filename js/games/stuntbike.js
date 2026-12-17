//  2-2 飞车特技 Stop N Go N Stop
//  夜里的城市高架：三辆车巡游，直升机在上空打着探照灯。
//  听到「プップー」喇叭 → 下一拍刹车；听到 dink,dink,3,2,1 → 数到点踩油门。
//  你是中间的红车。几乎纯音频关。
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

  // 侧视轿车（朝右）。o: {col, roof, wagon, spoiler, brake, gas, night, t}
  function carArt(x, y, s, o) {
    o = o || {};
    const col = o.col, roof = o.roof || _shade(col, -0.12);
    const bodyH = o.wagon ? 1.14 : 1;
    ctx.save();
    ctx.translate(x, y);
    if (o.gas) ctx.rotate(-0.020);
    Art.shadow(0, s * 0.03, s * 0.98, 0.13);
    // 车轮
    const wheel = (wx) => {
      Art.circle(wx, -s * 0.13, s * 0.235, '#23252d');
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(wx, -s * 0.13, s * 0.235, 0, _TAU); ctx.stroke();
      Art.circle(wx, -s * 0.13, s * 0.105, '#b9c0cc');
      ctx.strokeStyle = '#6d7482'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const a = (o.t || 0) * 14 + i * Math.PI / 3 + wx * 0.1;
        ctx.beginPath(); ctx.moveTo(wx, -s * 0.13); ctx.lineTo(wx + Math.cos(a) * s * 0.09, -s * 0.13 + Math.sin(a) * s * 0.09); ctx.stroke();
      }
    };
    wheel(-s * 0.60); wheel(s * 0.62);
    // 底盘
    ctx.beginPath();
    ctx.moveTo(-s * 1.02, -s * 0.34);
    ctx.lineTo(s * 1.05, -s * 0.34);
    ctx.quadraticCurveTo(s * 1.12, -s * 0.34, s * 1.12, -s * 0.22);
    ctx.quadraticCurveTo(s * 1.12, -s * 0.08, s * 0.98, -s * 0.08);
    ctx.lineTo(-s * 0.96, -s * 0.08);
    ctx.quadraticCurveTo(-s * 1.10, -s * 0.08, -s * 1.10, -s * 0.22);
    ctx.quadraticCurveTo(-s * 1.10, -s * 0.34, -s * 1.02, -s * 0.34);
    ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    // 驾驶舱
    const cabL = o.wagon ? -s * 0.72 : -s * 0.60, cabR = s * 0.50;
    ctx.beginPath();
    ctx.moveTo(cabL, -s * 0.34);
    ctx.lineTo(cabL + s * (o.wagon ? 0.06 : 0.16), -s * 0.82 * bodyH);
    ctx.quadraticCurveTo(cabL + s * 0.12, -s * 0.90 * bodyH, cabL + s * 0.24, -s * 0.90 * bodyH);
    ctx.lineTo(cabR - s * 0.20, -s * 0.90 * bodyH);
    ctx.quadraticCurveTo(cabR - s * 0.06, -s * 0.88 * bodyH, cabR + s * 0.02, -s * 0.34);
    ctx.closePath();
    ctx.fillStyle = roof; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    // 车窗（前后两扇）
    const glass = (x0, x1, yTop) => {
      ctx.beginPath();
      ctx.moveTo(x0, -s * 0.38);
      ctx.lineTo(x0 + s * 0.05, -s * yTop);
      ctx.lineTo(x1 - s * 0.02, -s * yTop);
      ctx.lineTo(x1 + s * 0.02, -s * 0.38);
      ctx.closePath();
      ctx.fillStyle = o.night ? '#7ea6c4' : '#bfe6ff'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      // 反光
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x0 + s * 0.10, -s * 0.42); ctx.lineTo(x0 + s * 0.13, -s * (yTop - 0.06)); ctx.stroke();
    };
    const top = (0.90 * bodyH) - 0.03;
    glass(cabL + s * 0.06, cabL + s * 0.46, top);
    glass(cabL + s * 0.54, cabR - s * 0.02, top);
    // 司机剪影（前窗）
    ctx.beginPath(); ctx.arc(cabL + s * 0.66, -s * (top - 0.10), s * 0.075, 0, _TAU);
    ctx.fillStyle = 'rgba(40,44,58,.85)'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(cabL + s * 0.66, -s * (top - 0.22), s * 0.11, s * 0.075, 0, Math.PI, 0);
    ctx.fill();
    // 车门线 + 把手
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(cabL + s * 0.50, -s * 0.36); ctx.lineTo(cabL + s * 0.50, -s * 0.14); ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,.30)';
    ctx.fillRect(cabL + s * 0.30, -s * 0.30, s * 0.10, s * 0.03);
    // 玩家=车门上的星星贴纸
    if (o.player) {
      Art.star(x * 0 + cabL + s * 0.22, -s * 0.22, s * 0.055, '#ffe066');
    }
    // 尾翼（NPC 青绿小跑车）
    if (o.spoiler) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
      ctx.fillStyle = roof;
      ctx.beginPath();
      ctx.moveTo(-s * 0.98, -s * 0.42); ctx.lineTo(-s * 0.70, -s * 0.42);
      ctx.lineTo(-s * 0.72, -s * 0.36); ctx.lineTo(-s * 0.98, -s * 0.36);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // 前灯（车头在右）
    ctx.beginPath(); ctx.ellipse(s * 1.05, -s * 0.25, s * 0.075, s * 0.055, 0, 0, _TAU);
    ctx.fillStyle = o.night ? '#fff6c8' : '#ffe9a0'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    // 尾灯（车尾在左）
    const tcol = o.brake ? '#ff4a3a' : '#b8302a';
    ctx.beginPath(); ctx.ellipse(-s * 1.03, -s * 0.26, s * 0.06, s * 0.05, 0, 0, _TAU);
    ctx.fillStyle = tcol; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    if (o.brake) {
      const bg = ctx.createRadialGradient(-s * 1.06, -s * 0.26, 0, -s * 1.06, -s * 0.26, s * 0.30);
      bg.addColorStop(0, 'rgba(255,74,58,.55)'); bg.addColorStop(1, 'rgba(255,74,58,0)');
      ctx.fillStyle = bg;
      ctx.beginPath(); ctx.arc(-s * 1.06, -s * 0.26, s * 0.30, 0, _TAU); ctx.fill();
      // 刹车烟
      ctx.globalAlpha = 0.35;
      for (let i = 0; i < 3; i++) {
        Art.circle(-s * (1.16 + i * 0.14), -s * (0.06 + (i % 2) * 0.04), s * (0.10 - i * 0.02), '#cfd4de');
      }
      ctx.globalAlpha = 1;
    }
    if (o.gas) {
      // 排气管火焰 + 烟团
      for (let i = 0; i < 3; i++) {
        Art.circle(-s * (1.14 + i * 0.15), -s * 0.16 + (i % 2) * s * 0.04, s * (0.08 - i * 0.018), i % 2 ? '#ffcf3f' : '#ff8f3a');
      }
      ctx.globalAlpha = 0.3;
      for (let i = 0; i < 4; i++) Art.circle(-s * (1.30 + i * 0.20), -s * (0.10 + (i % 3) * 0.05), s * (0.14 - i * 0.02), '#dfe4ec');
      ctx.globalAlpha = 1;
    }
    ctx.restore();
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
      const r = st.runtime;
      Art.backdrop(night ? '#1b2440' : '#ffb37a', night ? '#0d1426' : '#f06a5a', gy, night ? '#111726' : '#4a4458');
      // 夜里先把天空压暗，车保持亮（含车灯）
      if (night) {
        ctx.fillStyle = 'rgba(6,10,28,.35)'; ctx.fillRect(0, 0, W, H);
      }
      // 车道虚线（滚动，制造速度）
      ctx.save();
      ctx.beginPath(); ctx.rect(0, gy + H * 0.03, W, H - gy); ctx.clip();
      ctx.fillStyle = night ? 'rgba(255,255,255,.42)' : 'rgba(255,255,255,.55)';
      for (let i = 0; i < 12; i++) {
        const lx = ((i * W * 0.16 - r.dist * W * 0.42) % (W * 1.92) + W * 1.92) % (W * 1.92) - W * 0.2;
        const ly = gy + H * (0.115 + (i % 2) * 0.115);
        ctx.fillRect(lx, ly, W * 0.085, H * 0.014);
      }
      ctx.restore();

      const s = H * 0.095;
      const bob = Math.sin(t * 8) * H * 0.003 + (r.gas > 0 ? -H * 0.008 : 0);
      // 同伴车
      carArt(W * 0.22, gy, s * 0.90, {
        col: '#47b8c9', roof: '#2e94a6', spoiler: true,
        brake: r.brake > 0, gas: r.gas > 0, night, t,
      });
      carArt(W * 0.78, gy, s * 0.92, {
        col: '#9b6bd9', roof: '#7d51b8', wagon: true,
        brake: r.brake > 0, gas: r.gas > 0, night, t,
      });
      // 玩家（红车，中间）
      ctx.save();
      if (r.ouch > 0) {
        ctx.translate(W * 0.5, gy); ctx.rotate(0.05); ctx.translate(-W * 0.5, -gy);
      }
      carArt(W * 0.50, gy + bob, s * 1.06, {
        col: '#e8503a', roof: '#c43a2a', player: true,
        brake: r.brake > 0, gas: r.gas > 0, night, t,
      });
      ctx.restore();
      // 夜间车头灯光束（照向右前方）
      if (night) {
        for (const [cx2, cs] of [[W * 0.22, s * 0.90], [W * 0.78, s * 0.92], [W * 0.50, s * 1.06]]) {
          const bx = cx2 + cs * 1.02, by = gy - cs * 0.24;
          const bg2 = ctx.createLinearGradient(bx, by, bx + cs * 1.7, by + cs * 0.3);
          bg2.addColorStop(0, 'rgba(255,244,190,.40)'); bg2.addColorStop(1, 'rgba(255,244,190,0)');
          ctx.fillStyle = bg2;
          ctx.beginPath();
          ctx.moveTo(bx, by - cs * 0.06);
          ctx.lineTo(bx + cs * 1.7, by + cs * 0.22);
          ctx.lineTo(bx + cs * 1.7, by + cs * 0.42);
          ctx.lineTo(bx, by + cs * 0.06);
          ctx.closePath(); ctx.fill();
        }
      }
      // 加速速度线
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
          const bw2 = H * 0.30, bh2 = H * 0.135, bx2 = W * 0.5 - bw2 / 2, by2 = H * 0.10;
          Art.rrect(bx2, by2, bw2, bh2, H * 0.04, '#fff8e6');
          // 小喇叭图标
          const hx2 = bx2 + H * 0.045, hy2 = by2 + H * 0.048;
          ctx.beginPath();
          ctx.moveTo(hx2 - H * 0.012, hy2 - H * 0.010);
          ctx.lineTo(hx2 + H * 0.008, hy2 - H * 0.016);
          ctx.lineTo(hx2 + H * 0.008, hy2 + H * 0.020);
          ctx.lineTo(hx2 - H * 0.012, hy2 + H * 0.014);
          ctx.closePath();
          ctx.fillStyle = '#e8503a'; ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
          ctx.strokeStyle = '#e8503a'; ctx.lineWidth = 2.2;
          ctx.beginPath(); ctx.arc(hx2 + H * 0.010, hy2, H * 0.016, -0.7, 0.7); ctx.stroke();
          ctx.beginPath(); ctx.arc(hx2 + H * 0.010, hy2, H * 0.028, -0.6, 0.6); ctx.stroke();
          ctx.fillStyle = '#e8503a'; ctx.font = `bold ${Math.round(H * 0.05)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('プップー', W * 0.5 + H * 0.02, by2 + H * 0.046);
          ctx.fillStyle = '#5a4a2a'; ctx.font = `bold ${Math.round(H * 0.032)}px sans-serif`;
          ctx.fillText('下一拍刹车！', W * 0.5, by2 + H * 0.100);
        }
        if (r.count) {
          const cp = (t - r.count.t) / 0.45;
          ctx.save();
          ctx.translate(W * 0.5, H * 0.24);
          ctx.scale(1 + (1 - cp) * 0.4, 1 + (1 - cp) * 0.4);
          ctx.font = `bold ${Math.round(H * 0.14)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.globalAlpha = Math.max(0, 1 - cp * 0.7);
          ctx.lineWidth = Math.max(4, H * 0.014); ctx.strokeStyle = 'rgba(35,33,43,.75)';
          ctx.strokeText(r.count.txt, 0, 0);
          ctx.fillStyle = '#ffe066';
          ctx.fillText(r.count.txt, 0, 0);
          ctx.restore();
        }
        const gc = st.cues.find(c => !c.judged && c.tag === 'gas' && t >= c.t - c.pre && t < c.t - 1.2 * st.beatSec);
        if (gc && !r.count) {
          Art.rrect(W * 0.5 - H * 0.14, H * 0.205, H * 0.28, H * 0.075, H * 0.03, 'rgba(35,33,43,.55)');
          ctx.fillStyle = '#ffe9a8';
          ctx.font = `bold ${Math.round(H * 0.034)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('听倒数…', W * 0.5, H * 0.2425);
        }
      }
      // 名字标签
      ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(3, H * 0.0065); ctx.strokeStyle = 'rgba(35,33,43,.55)';
      ctx.strokeText('你', W * 0.5, gy - H * 0.30);
      ctx.fillStyle = r.ouch > 0 ? '#ff8f8f' : '#ffffff';
      ctx.fillText('你', W * 0.5, gy - H * 0.30);
    },
  };
})();

(function () {
  const lv = getLevel('stuntbike');
  if (lv) lv.impl = makeRH(KitStuntbike);
  globalThis.KitStuntbike = KitStuntbike;
})();
