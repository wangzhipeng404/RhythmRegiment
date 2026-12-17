//  6-1 射门练习 Soccer Dreams
//  黑白球=凌空直接抽射；粉黑球=先停胸再抽射；黄黑球（2 代）=头球→倒钩→抽射。
//  周围飞过的鸽子/纸屑纯装饰，不进谱面。
const KitShoot = (function () {
  const BPM = 120, BS = 60 / BPM;
  const STARTS = [0, 4, 8, 12, 16, 20, 24, 28, 32, 36];
  const TYPES = ['volley', 'chest', 'volley', 'volley', 'chest', 'volley', 'volley', 'chest', 'chest', 'volley'];
  const P = [];
  STARTS.forEach((s, i) => {
    const ty = TYPES[i];
    if (ty === 'volley') {
      P.push({ beat: s, kind: 'tap', pre: 1.5 * BS, tag: 'volley' });
    } else {
      P.push({ beat: s, kind: 'tap', pre: 2 * BS, tag: 'chest' });
      P.push({ beat: s + 1, kind: 'tap', pre: 1 * BS, tag: 'kick' });
    }
  });

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 5], [1, 7], [2, 9], [3, 7]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;
  const PX = () => W * 0.36;
  const NETX = W * 0.07;

  function ball(x, y, r, col) {
    Art.circle(x, y, r, '#ffffff');
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    const c2 = col === 'chest' ? '#e85a8a' : (col === 'yellow' || col === 'bicycle' ? '#ffcf33' : '#22262e');
    for (let i = 0; i < 5; i++) {
      const a = i * 1.2566 + (col === 'chest' ? 0.6 : 0);
      Art.circle(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.34, c2);
    }
    Art.circle(x, y, r * 0.22, c2);
    ctx.restore();
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  }

  return {
    id: 'shoot', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '射门练习', subtitle: ['黑白球：一拍凌空抽射', '粉黑球：先停胸、下一拍再射门'],
    perfectWin: 0.10, goodWin: 0.20, missReach: 0.32,

    onStart(st) {
      st.runtime = { anim: { t: -9, tag: '' }, flies: [], ouch: 0, bits: [] };
    },

    onCue(c, t, st) {},

    onHit(c, g, t, st) {
      const r = st.runtime;
      const gy = GY(), px = PX();
      r.anim = { t, tag: c.tag };
      if (c.tag === 'volley') {
        playSfx('kick');
        r.flies.push({ t, x: W * 0.44, y: gy - H * 0.16, col: 'volley' });
      } else if (c.tag === 'chest') {
        playSfx('chest');
      } else if (c.tag === 'head') {
        playSfx('head');
        r.anim.y = gy - H * 0.33;
      } else if (c.tag === 'bicycle') {
        playSfx('whoosh');
      } else if (c.tag === 'kick') {
        playSfx('kick');
        const partner = st.cues.find(x => x !== c && Math.abs(x.beat - (c.beat - 1)) < 1e-6);
        const pcol = partner && partner.tag === 'chest' ? 'chest' : 'yellow';
        r.flies.push({ t, x: px - W * 0.02, y: gy - H * 0.14, col: pcol });
      }
      if (g === 'perfect') playSfx('ding');
      r.bits.push({ t, x: px, y: gy - H * 0.18 });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.flies = r.flies.filter(f => t - f.t < 0.4);
      r.bits = r.bits.filter(f => t - f.t < 0.35);
    },

    draw(ctx, st, t) {
      const gy = GY(), px = PX();
      const r = st.runtime;
      Art.backdrop('#8fd0f5', '#cfeaff', gy, '#4a9e5a');
      // 草地条纹
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)';
        ctx.fillRect(W * i / 6, gy, W / 6, H - gy);
      }
      // 球网（左）
      const netW = W * 0.11, netH = H * 0.30, netY = gy - netH;
      ctx.strokeStyle = '#e8eef6'; ctx.lineWidth = 4;
      ctx.strokeRect(NETX, netY, netW, netH);
      ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,.75)';
      for (let i = 1; i < 6; i++) {
        ctx.beginPath(); ctx.moveTo(NETX + netW * i / 6, netY); ctx.lineTo(NETX + netW * i / 6, gy); ctx.stroke();
      }
      for (let j = 1; j < 5; j++) {
        ctx.beginPath(); ctx.moveTo(NETX, netY + netH * j / 5); ctx.lineTo(NETX + netW, netY + netH * j / 5); ctx.stroke();
      }
      // 干扰物：纸屑与鸽子（纯装饰）
      for (let i = 0; i < 5; i++) {
        const x = ((i * 197 + t * 60) % (W + 80)) - 40;
        const y = H * (0.18 + (i % 3) * 0.06) + Math.sin(t * 2 + i) * H * 0.02;
        ctx.fillStyle = i % 2 ? 'rgba(255,255,255,.65)' : 'rgba(160,170,185,.6)';
        ctx.save(); ctx.translate(x, y); ctx.rotate(t * 1.4 + i);
        ctx.fillRect(-H * 0.012, -H * 0.007, H * 0.024, H * 0.014); ctx.restore();
      }
      // 球员
      const ps = H * 0.40;
      const ap = (t - r.anim.t) / 0.36;
      const act = ap >= 0 && ap <= 1 ? Math.sin(ap * Math.PI) : 0;
      const tag = r.anim.tag;
      let opt = {
        body: PAL.red, mood: r.ouch > 0 ? 'ouch' : (act > 0 ? 'happy' : 'flat'),
        armL: 1.9, armR: 1.2, legL: 1.75, legR: 1.35,
        outfit: 'tee', pants: '#ffffff', shoe: '#2b2b33', hat: 'headband', hatColor: '#ffffff',
      };
      if (act > 0) {
        if (tag === 'volley') {
          opt.legR = 0.35 - act * 0.55; opt.lean = -0.15 * act;
          opt.armL = 2.4; opt.armR = 0.4;
        } else if (tag === 'chest') {
          opt.lean = 0.22 * act; opt.armL = 2.7; opt.armR = 0.4;
        } else if (tag === 'kick') {
          opt.legR = 0.2 - act * 0.5; opt.lean = -0.18 * act; opt.armL = 2.5; opt.armR = 0.6;
        } else if (tag === 'head') {
          opt.lean = -0.12 * act; opt.armL = 2.4; opt.armR = 0.7; opt.legL = 1.45; opt.legR = 1.6;
        }
      }
      ctx.save();
      if (tag === 'head' && act > 0) ctx.translate(0, -act * H * 0.05);
      if (tag === 'bicycle' && act > 0) {
        ctx.translate(px, gy - H * 0.28);
        ctx.rotate(-act * Math.PI * 2);
        ctx.translate(-px, -(gy - H * 0.28));
        opt = { body: PAL.red, mood: 'happy', armL: 0.5, armR: 2.6, legL: 0.4, legR: 2.8, outfit: 'tee', pants: '#ffffff', shoe: '#2b2b33', hat: 'headband', hatColor: '#ffffff' };
      }
      Art.person(px, gy, ps, opt);
      ctx.restore();

      // 飞来的球
      if (st.phase === 'playing') {
        for (const c of st.cues) {
          if (!c.fired || c.judged) continue;
          const k = (c.t - t) / c.pre;
          if (k > 1 || k < 0) continue;
          const p = 1 - k;
          let tx, ty, col, br = H * 0.045;
          if (c.tag === 'volley') { tx = px - W * 0.04; ty = gy - H * 0.15; col = 'volley'; }
          else if (c.tag === 'chest') { tx = px + W * 0.04; ty = gy - H * 0.24; col = 'chest'; }
          else if (c.tag === 'kick') {
            const partner = st.cues.find(x => x !== c && Math.abs(x.beat - (c.beat - 1)) < 1e-6);
            col = partner && partner.tag === 'chest' ? 'chest' : 'yellow';
            tx = px - W * 0.03; ty = gy - H * 0.13; br = H * 0.038;
          } else if (c.tag === 'head') { tx = px; ty = gy - H * 0.34; col = 'yellow'; }
          else { tx = px; ty = gy - H * 0.46; col = 'yellow'; }
          const sx = c.tag === 'kick' || c.tag === 'bicycle' ? px + W * 0.05 : W * 1.02;
          const sy = c.tag === 'kick' || c.tag === 'bicycle' ? gy - H * 0.26 : H * 0.18;
          const x = sx + (tx - sx) * p;
          const y = sy + (ty - sy) * p + Math.sin(p * Math.PI) * H * 0.04;
          ball(x, y, br, col);
        }
      }
      // 射出的球飞入球网
      for (const f of r.flies) {
        const p = (t - f.t) / 0.4;
        if (p > 1) continue;
        const x = f.x + (NETX + netW * 0.5 - f.x) * p;
        const y = f.y + (gy - H * 0.14 - f.y) * p - Math.sin(p * Math.PI) * H * 0.05;
        ball(x, y, H * 0.04, f.col);
        if (p > 0.6) {
          ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3;
          for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.arc(NETX + netW * 0.5, f.y, H * 0.05 + i * H * 0.025 + (p - 0.6) * H * 0.08, 0.2, Math.PI - 0.2);
            ctx.stroke();
          }
        }
      }
      for (const f of r.bits) {
        const p = (t - f.t) / 0.35;
        ctx.globalAlpha = 1 - p;
        Art.ring(f.x, f.y, H * 0.04 + p * H * 0.08, '#ffe066', 3);
        ctx.globalAlpha = 1;
      }
      if (r.ouch > 0) {
        ctx.fillStyle = '#ff5555';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('没射中！', W * 0.5, H * 0.13);
      }
    },
  };
})();

(function () {
  const lv = getLevel('shoot');
  if (lv) lv.impl = makeRH(KitShoot);
  globalThis.KitShoot = KitShoot;
})();
