//  3-4 滚滚行进 Hop, Stop N Roll
//  祭典大道向消失点收拢，达摩猫偶队伍踩着拍子向镜头行进。
//  默认每拍前跳；头猫提前一拍举旗「滚！」→ 那一拍改做前滚翻。
//  后段镜头推近玩家（切视角），判定严、窗口窄，40 拍连续推进。
const KitRollmarch = (function () {
  const BPM = 124, BS = 60 / BPM;
  const P = [];
  for (let b = 0; b < 40; b++) {
    P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: b % 4 === 3 ? 'roll' : 'hop' });
  }

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 5], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'kick' }, { b: 2, s: 'kick' }, { b: 3, s: 'kick' }];

  const GY = () => H * 0.80;

  // —— 达摩猫偶：圆身 + 猫耳 + 细尾，身体带渐变和肚皮 ——
  function doll(x, y, s, col, o) {
    o = o || {};
    const rot = o.rot || 0;
    const squash = o.squash || 0;      // >0 压扁（落地）
    const ink = INK, lw = Math.max(2, s * 0.020);
    const dark = Art.shade(col, -0.18), light = Art.shade(col, 0.12);
    ctx.save();
    ctx.translate(x, y - s * 0.46);
    ctx.rotate(rot);
    ctx.translate(-x, -(y - s * 0.46));
    const bw = s * 0.40 * (1 + squash * 0.25), bh = s * 0.46 * (1 - squash * 0.25);
    const cy = y - bh * 1.02;
    // 尾巴（卷）
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2, s * 0.035); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(x - bw * 1.05, cy + bh * 0.35, s * 0.10, -0.6, Math.PI * 1.2); ctx.stroke();
    ctx.lineCap = 'butt';
    // 耳朵
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(x + sd * bw * 0.72, cy - bh * 0.55);
      ctx.lineTo(x + sd * bw * 1.02, cy - bh * 1.28);
      ctx.lineTo(x + sd * bw * 0.20, cy - bh * 0.92);
      ctx.closePath();
      ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
      // 耳内
      ctx.beginPath();
      ctx.moveTo(x + sd * bw * 0.62, cy - bh * 0.62);
      ctx.lineTo(x + sd * bw * 0.86, cy - bh * 1.10);
      ctx.lineTo(x + sd * bw * 0.30, cy - bh * 0.84);
      ctx.closePath(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.fill();
    }
    // 身（渐变球）
    ctx.beginPath(); ctx.ellipse(x, cy, bw, bh, 0, 0, _TAU);
    const bg = ctx.createRadialGradient(x - bw * 0.35, cy - bh * 0.40, s * 0.03, x, cy, bw * 1.2);
    bg.addColorStop(0, light); bg.addColorStop(0.55, col); bg.addColorStop(1, dark);
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.stroke();
    // 白肚皮
    ctx.beginPath(); ctx.ellipse(x, cy + bh * 0.30, bw * 0.52, bh * 0.44, 0, 0, _TAU);
    ctx.fillStyle = 'rgba(255,255,255,.80)'; ctx.fill();
    // 头顶斑点（虎纹）
    ctx.fillStyle = 'rgba(0,0,0,.14)';
    for (let i = -1; i <= 1; i += 2) {
      ctx.beginPath(); ctx.ellipse(x + i * bw * 0.42, cy - bh * 0.62, bw * 0.12, bh * 0.05, i * 0.5, 0, _TAU); ctx.fill();
    }
    // 脸
    Art.circle(x - bw * 0.34, cy - bh * 0.10, s * 0.048, ink);
    Art.circle(x + bw * 0.34, cy - bh * 0.10, s * 0.048, ink);
    Art.circle(x - bw * 0.34 + s * 0.014, cy - bh * 0.12, s * 0.016, '#fff');
    Art.circle(x + bw * 0.34 + s * 0.014, cy - bh * 0.12, s * 0.016, '#fff');
    // 鼻/嘴
    ctx.fillStyle = '#e8503a';
    ctx.beginPath(); ctx.ellipse(x, cy + bh * 0.02, s * 0.036, s * 0.026, 0, 0, _TAU); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.4, s * 0.018);
    ctx.beginPath();
    ctx.arc(x - s * 0.025, cy + bh * 0.06, s * 0.025, 0.1, Math.PI - 0.4);
    ctx.arc(x + s * 0.025, cy + bh * 0.06, s * 0.025, 0.4, Math.PI - 0.1);
    ctx.stroke();
    // 胡须
    ctx.strokeStyle = 'rgba(35,33,43,.55)'; ctx.lineWidth = Math.max(1, s * 0.012);
    for (const sd of [-1, 1]) {
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(x + sd * bw * 0.30, cy + bh * 0.05 + i * s * 0.02);
        ctx.lineTo(x + sd * bw * 0.78, cy + bh * 0.02 + i * s * 0.045);
        ctx.stroke();
      }
    }
    // 小短手
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(x + sd * bw * 0.92, cy + bh * 0.22, s * 0.045, s * 0.036, sd * 0.4, 0, _TAU);
      ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.4, s * 0.016); ctx.stroke();
    }
    // 腮红
    ctx.fillStyle = 'rgba(255,130,130,.35)';
    ctx.beginPath(); ctx.ellipse(x - bw * 0.52, cy + bh * 0.12, bw * 0.12, bh * 0.07, 0, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + bw * 0.52, cy + bh * 0.12, bw * 0.12, bh * 0.07, 0, 0, _TAU); ctx.fill();
    // 队长披带
    if (o.sash) {
      ctx.strokeStyle = '#e8503a'; ctx.lineWidth = s * 0.045;
      ctx.beginPath();
      ctx.moveTo(x - bw * 0.80, cy - bh * 0.35);
      ctx.lineTo(x + bw * 0.78, cy + bh * 0.42);
      ctx.stroke();
    }
    ctx.restore();
  }

  return {
    id: 'rollmarch', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '滚滚行进', subtitle: ['每拍前跳前进', '头猫提前一拍举旗 → 那一拍改前滚翻'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.22,

    onStart(st) {
      // 头猫信号：凡是 tag 为 roll 的拍，都在其前一拍提前举旗（兼容 beatRange 片段与变奏）
      const rolls = st.cues.filter(c => c.tag === 'roll');
      st.runtime = {
        bossMarks: rolls.map(c => ({ t: st.playStart + (c.beat - 1) * st.beatSec, fired: false })),
        lastHopT: -9, lastRollT: -9, ouch: 0, signal: 0, bits: [], dust: [],
      };
    },

    onCue(c, t, st) {
      playSfx(c.tag === 'roll' ? 'whoosh' : 'stomp');
      st.runtime.dust.push({ t, x: W * 0.46, y: GY() });
    },

    onHit(c, g, t, st) {
      const r = st.runtime;
      if (c.tag === 'roll') r.lastRollT = t; else r.lastHopT = t;
      playSfx('zip'); if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: W * 0.47, y: GY() - H * 0.42 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.5; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.signal > 0) r.signal -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.35);
      r.dust = r.dust.filter(f => t - f.t < 0.4);
      if (st.phase === 'playing') {
        for (const m of r.bossMarks) {
          if (!m.fired && t >= m.t) { m.fired = true; r.signal = st.beatSec * 1.1; playSfx('boss'); }
        }
      }
    },

    draw(ctx, st, t) {
      const gy = GY(), s = H * 0.26;
      const r = st.runtime;
      const bs = st.beatSec;
      const bp = st.phase === 'playing' ? (t - st.playStart) / bs : 0;
      // 后段切镜头：镜头推近玩家
      const cutK = Math.min(1, Math.max(0, (bp - 32) / 0.6));
      const zoom = 1 + cutK * 0.32;

      Art.backdrop('#ffeecb', '#ffd6a0', gy, '#c98f5a');

      Art.camera(zoom, W * 0.46, H * 0.70, () => {
        // —— 天空 & 远山 ——
        const hz = H * 0.56;
        const skyG = ctx.createLinearGradient(0, 0, 0, hz);
        skyG.addColorStop(0, '#ffe4b8'); skyG.addColorStop(0.6, '#ffd8b8'); skyG.addColorStop(1, '#ffc9c0');
        ctx.fillStyle = skyG; ctx.fillRect(0, 0, W, hz);
        Art.circle(W * 0.80, H * 0.14, H * 0.055, '#ffb347');
        ctx.save(); ctx.globalAlpha = 0.5;
        Art.circle(W * 0.80, H * 0.14, H * 0.10, 'rgba(255,210,140,.5)');
        ctx.restore();
        // 远山
        ctx.fillStyle = '#c98ab0';
        ctx.beginPath();
        ctx.moveTo(0, hz);
        ctx.quadraticCurveTo(W * 0.18, hz - H * 0.08, W * 0.36, hz - H * 0.02);
        ctx.quadraticCurveTo(W * 0.60, hz - H * 0.10, W * 0.82, hz - H * 0.03);
        ctx.quadraticCurveTo(W * 0.94, hz - H * 0.06, W, hz - H * 0.01);
        ctx.lineTo(W, hz + 4); ctx.lineTo(0, hz + 4); ctx.closePath(); ctx.fill();
        // 远处鸟居（消失点）
        const vpx = W * 0.50, vpy = hz + H * 0.02;
        ctx.strokeStyle = '#b3403f'; ctx.lineWidth = 4;
        const tw2 = W * 0.030, tH = H * 0.075;
        ctx.beginPath();
        ctx.moveTo(vpx - tw2, vpy); ctx.lineTo(vpx - tw2 * 0.80, vpy - tH); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(vpx + tw2, vpy); ctx.lineTo(vpx + tw2 * 0.80, vpy - tH); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(vpx - tw2 * 1.5, vpy - tH * 0.82); ctx.lineTo(vpx + tw2 * 1.5, vpy - tH * 0.82); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(vpx - tw2 * 1.25, vpy - tH); ctx.lineTo(vpx + tw2 * 1.25, vpy - tH); ctx.stroke();

        // —— 大道（透视）——
        const roadY = hz + H * 0.02;
        const rg = ctx.createLinearGradient(0, roadY, 0, H);
        rg.addColorStop(0, '#d9c4a8'); rg.addColorStop(0.4, '#cdb391'); rg.addColorStop(1, '#b69572');
        ctx.fillStyle = rg; ctx.fillRect(0, roadY, W, H - roadY);
        // 中线（奔跑滚动感：按拍向前流）
        const flow = st.phase === 'playing' ? ((t - st.playStart) / bs) % 1 : 0;
        ctx.save();
        ctx.beginPath(); ctx.rect(0, roadY, W, H - roadY); ctx.clip();
        ctx.strokeStyle = 'rgba(255,255,255,.45)';
        for (let i = 0; i < 7; i++) {
          const q = ((i + flow) % 7) / 7;
          const yy = roadY + (H - roadY) * q * q;
          ctx.lineWidth = 2 + q * 6;
          const halfW = W * (0.006 + q * 0.05);
          ctx.beginPath(); ctx.moveTo(vpx - halfW, yy); ctx.lineTo(vpx + halfW, yy); ctx.stroke();
        }
        // 路边线（向消失点）
        ctx.strokeStyle = 'rgba(255,255,255,.30)'; ctx.lineWidth = 3;
        for (const sd of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(vpx + sd * W * 0.06, roadY);
          ctx.lineTo(vpx + sd * W * 0.95, H);
          ctx.stroke();
        }
        ctx.restore();

        // —— 路边旗绳灯笼（两串，向消失点收）——
        const lantern = (lx, ly, lr, hue) => {
          const sway = Math.sin(t * 1.6 + lx * 0.02) * lr * 0.16;
          ctx.strokeStyle = 'rgba(35,33,43,.5)'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.moveTo(lx, ly - lr * 2.0); ctx.lineTo(lx + sway, ly); ctx.stroke();
          ctx.beginPath(); ctx.ellipse(lx + sway, ly, lr * 0.85, lr, 0, 0, _TAU);
          const lg2 = ctx.createRadialGradient(lx + sway - lr * 0.3, ly - lr * 0.2, lr * 0.1, lx + sway, ly, lr * 1.1);
          lg2.addColorStop(0, '#fff0b0'); lg2.addColorStop(0.5, hue); lg2.addColorStop(1, Art.shade(hue, -0.25));
          ctx.fillStyle = lg2; ctx.fill();
          ctx.strokeStyle = 'rgba(35,33,43,.6)'; ctx.lineWidth = 1.2; ctx.stroke();
          ctx.strokeStyle = 'rgba(160,40,30,.45)'; ctx.lineWidth = 1;
          for (let i = -1; i <= 1; i++) {
            ctx.beginPath(); ctx.ellipse(lx + sway, ly, lr * 0.85, Math.abs(i) * lr * 0.42, 0, 0, _TAU); ctx.stroke();
          }
        };
        const strings = [
          { y: H * 0.16, n: 5, sc: 0.7, lift: H * 0.02 },
          { y: H * 0.30, n: 5, sc: 1.0, lift: H * 0.06 },
        ];
        for (const str of strings) {
          ctx.strokeStyle = 'rgba(120,80,50,.5)'; ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-20, str.y - str.lift);
          ctx.quadraticCurveTo(W * 0.5, str.y + str.lift * 0.4, W + 20, str.y - str.lift);
          ctx.stroke();
          for (let i = 0; i < str.n; i++) {
            const q = (i + 0.5) / str.n;
            const lx = -20 + (W + 40) * q;
            const ly = str.y - str.lift + Math.sin(q * Math.PI) * str.lift * 1.6;
            lantern(lx, ly + H * 0.03 * str.sc, H * 0.026 * str.sc, i % 2 ? '#ff7a5a' : '#ffd23f');
          }
        }
        // 路边小旗（远近不同大小）
        for (let i = 0; i < 6; i++) {
          const q = (i + 0.5) / 6;
          const fxp = vpx + (i % 2 ? 1 : -1) * W * (0.10 + q * 0.36);
          const fyp = roadY + (H - roadY) * q * q;
          ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 1.6 + q * 2;
          ctx.beginPath(); ctx.moveTo(fxp, fyp); ctx.lineTo(fxp, fyp - H * (0.03 + q * 0.05)); ctx.stroke();
          ctx.fillStyle = i % 2 ? '#5cc8e8' : '#ff8f6b';
          ctx.beginPath();
          ctx.moveTo(fxp, fyp - H * (0.03 + q * 0.05));
          ctx.lineTo(fxp + W * (0.012 + q * 0.02), fyp - H * (0.02 + q * 0.035));
          ctx.lineTo(fxp, fyp - H * (0.012 + q * 0.02));
          ctx.closePath(); ctx.fill();
        }

        // —— 队伍 ——
        const jp = (t - r.lastHopT) / 0.35;
        const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.075 : 0;
        const land = (jp >= 0 && jp <= 1) ? Math.max(0, 1 - Math.abs(jp - 0.92) * 9) : 0;
        const rp = (t - r.lastRollT) / 0.5;
        const roll = rp >= 0 && rp <= 1 ? rp * Math.PI * 2 : 0;
        const rolling = rp >= 0 && rp <= 1;
        // 后排（远处）先画
        const npcs = [
          { x: 0.885, y: 0.795, sc: 0.62, col: '#8fc8f2' },
          { x: 0.780, y: 0.805, sc: 0.72, col: '#8fd18f' },
          { x: 0.660, y: 0.818, sc: 0.84, col: '#f2a0c0' },
        ];
        for (const n of npcs) {
          doll(W * n.x, H * n.y - jh * n.sc, s * n.sc, n.col, { squash: land * n.sc });
        }
        // 玩家
        const py2 = H * 0.838;
        if (rolling) {
          doll(W * 0.470, py2 - s * 0.30, s, PAL.red, { rot: roll });
          // 滚尘
          ctx.fillStyle = 'rgba(255,240,220,.55)';
          for (let i = 0; i < 3; i++) {
            Art.circle(W * 0.470 - s * (0.3 + rp * 0.5) - i * 10, py2 - s * 0.1 - i * 6, s * (0.10 - i * 0.02), 'rgba(255,240,220,.55)');
          }
        } else {
          doll(W * 0.470, py2 - jh, s, PAL.red, { squash: land });
        }
        if (r.ouch > 0) {
          ctx.fillStyle = 'rgba(255,60,60,.22)';
          ctx.beginPath(); ctx.ellipse(W * 0.470, py2 - s * 0.5, s * 0.62, s * 0.76, 0, 0, _TAU); ctx.fill();
        }
        // 玩家标签
        ctx.font = `bold ${Math.round(H * 0.03)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = Math.max(3, H * 0.006); ctx.strokeStyle = 'rgba(35,33,43,.6)';
        ctx.strokeText('你', W * 0.470, py2 - s * 1.32 - jh); ctx.fillStyle = '#fff';
        ctx.fillText('你', W * 0.470, py2 - s * 1.32 - jh);
        // 头猫（最前、最大、系披带）
        const bx0 = W * 0.255;
        const bossLift = r.signal > 0 ? H * 0.025 : 0;
        doll(bx0, H * 0.852 - jh - bossLift, s * 1.06, '#ffcf3f', { squash: land, sash: true });
        // 信号旗
        if (r.signal > 0) {
          ctx.strokeStyle = INK; ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(bx0 + s * 0.42, H * 0.852 - s * 0.66 - bossLift);
          ctx.lineTo(bx0 + s * 0.58, H * 0.852 - s * 1.30 - bossLift);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(bx0 + s * 0.58, H * 0.852 - s * 1.30 - bossLift);
          ctx.lineTo(bx0 + s * 1.12, H * 0.852 - s * 1.16 - bossLift);
          ctx.lineTo(bx0 + s * 0.56, H * 0.852 - s * 0.94 - bossLift);
          ctx.closePath(); ctx.fillStyle = PAL.red; ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
          const fl = 1 + Math.sin(t * 16) * 0.06;
          ctx.save();
          ctx.translate(bx0 + s * 0.60, H * 0.852 - s * 1.52 - bossLift);
          ctx.scale(fl, fl);
          ctx.font = `bold ${Math.round(H * 0.052)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, H * 0.010); ctx.strokeStyle = 'rgba(255,255,255,.9)';
          ctx.strokeText('滚！', 0, 0); ctx.fillStyle = PAL.red;
          ctx.fillText('滚！', 0, 0);
          ctx.restore();
        }
        // 尘土
        for (const f of r.dust) {
          const p = (t - f.t) / 0.4;
          Art.circle(f.x - p * W * 0.05, f.y - H * 0.02 - p * H * 0.02, H * (0.010 + p * 0.018), `rgba(220,200,170,${0.5 * (1 - p)})`);
        }
        // 彩带
        for (let i = 0; i < 12; i++) {
          const cx2 = (i * 131 + t * 22) % (W + 40) - 20;
          const cy2 = (i * 83 + t * (14 + (i % 3) * 6)) % (H * 0.9);
          ctx.save(); ctx.translate(cx2, cy2); ctx.rotate(t * 2 + i);
          ctx.fillStyle = ['#ff8fb1', '#5cc8e8', '#ffcf3f', '#8fd18f'][i % 4];
          ctx.fillRect(-3, -6, 6, 12);
          ctx.restore();
        }
        for (const f of r.bits) {
          const p = (t - f.t) / 0.35;
          ctx.globalAlpha = 1 - p;
          Art.ring(f.x, f.y, s * (0.2 + p * 0.4), '#ffe066', 3);
          ctx.globalAlpha = 1;
        }
      });

      // 切镜头时上下加电影黑边
      if (cutK > 0) {
        const bh = H * 0.055 * cutK;
        ctx.fillStyle = 'rgba(15,12,20,.85)';
        ctx.fillRect(0, 0, W, bh);
        ctx.fillRect(0, H - bh, W, bh);
      }
    },
  };
})();

(function () {
  const lv = getLevel('rollmarch');
  if (lv) lv.impl = makeRH(KitRollmarch);
  globalThis.KitRollmarch = KitRollmarch;
})();
