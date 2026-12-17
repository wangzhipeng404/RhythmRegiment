//  1-3 飞盘 Frisbee
//  原版是狗接盘：白身红耳朵的主角狗（你，站最左）、旁边的小奶狗和银灰狗，
//  金发蓝衣的主人在右边扔盘。飞盘空中飞七拍，到拍点点击跳起接住。
//  中段扔盘后镜头会切到主人特写再切回全景。舞台是粉彩遗迹。
const KitFrisbee = (function () {
  const BPM = 112, PRE_BEATS = 7;
  const PRE = PRE_BEATS * 60 / BPM;
  const P = [];
  // 每 8 拍扔一盘（第 0 拍扔出），第 7 拍接住
  [7, 15, 23, 31, 39].forEach(b => P.push({ beat: b, kind: 'tap', pre: PRE }));

  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 2.5, s: 'hat' }, { b: 3, s: 'hat' }];

  const DX = () => W * 0.30, GY = () => H * 0.80, DS = () => H * 0.24;
  const SX = () => W * 0.84, SY = () => H * 0.40;
  const MX = () => DX() + DS() * 0.86, MY = () => GY() - DS() * 0.80;
  const OWNER = () => W * 0.86;

  // 侧视狗（朝右）
  function dog(x, gy, s, o) {
    const col = o.col, ear = o.ear, mood = o.mood || 'happy';
    Art.shadow(x, gy + s * 0.02, s * 0.42, 0.15);
    // 尾巴
    const wag = Math.sin(nowSec() * 9 + x * 0.01) * 0.22;
    Art.limb(x - s * 0.42, gy - s * 0.62, -2.25 + wag, s * 0.30, s * 0.085, col);
    // 腿
    const legA = o.jump ? 0.60 : 1.55;
    Art.limb(x - s * 0.30, gy - s * 0.32, legA + (o.jump ? 0.45 : 0.08), s * 0.30, s * 0.10, _shade(col, -0.06));
    Art.limb(x - s * 0.09, gy - s * 0.32, legA - 0.04, s * 0.30, s * 0.10, col);
    Art.limb(x + s * 0.15, gy - s * 0.32, legA + (o.jump ? 0.20 : 0.12), s * 0.30, s * 0.10, _shade(col, -0.06));
    Art.limb(x + s * 0.31, gy - s * 0.32, legA, s * 0.30, s * 0.10, col);
    // 身体
    ctx.beginPath(); ctx.ellipse(x, gy - s * 0.60, s * 0.50, s * 0.32, 0, 0, _TAU);
    ctx.fillStyle = col; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, s * 0.014); ctx.stroke();
    // 胸口浅色
    ctx.beginPath(); ctx.ellipse(x + s * 0.27, gy - s * 0.48, s * 0.16, s * 0.20, 0, 0, _TAU);
    ctx.fillStyle = o.belly || _shade(col, 0.20); ctx.fill();
    // 头
    const hx = x + s * 0.52, hy = gy - s * 0.86, hr = s * 0.26;
    // 垂耳（画在头后）
    ctx.beginPath();
    ctx.ellipse(hx - hr * 0.42, hy - hr * 0.10, hr * 0.36, hr * 0.60, -0.35, 0, _TAU);
    ctx.fillStyle = ear; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, s * 0.012); ctx.stroke();
    Art.circle(hx, hy, hr, col);
    // 口鼻
    ctx.beginPath(); ctx.ellipse(hx + hr * 0.72, hy + hr * 0.22, hr * 0.42, hr * 0.30, 0, 0, _TAU);
    ctx.fillStyle = o.muzzle || '#fdf6ec'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, s * 0.011); ctx.stroke();
    // 鼻头
    Art.circle(hx + hr * 1.02, hy + hr * 0.12, hr * 0.16, o.nose || '#e8503a');
    // 眼
    if (mood === 'ouch') {
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, s * 0.014);
      ctx.beginPath();
      ctx.moveTo(hx + hr * 0.18, hy - hr * 0.20); ctx.lineTo(hx + hr * 0.48, hy - hr * 0.02);
      ctx.moveTo(hx + hr * 0.48, hy - hr * 0.22); ctx.lineTo(hx + hr * 0.18, hy - hr * 0.02);
      ctx.stroke();
    } else {
      Art.circle(hx + hr * 0.34, hy - hr * 0.10, hr * 0.13, INK);
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, s * 0.011);
      ctx.beginPath(); ctx.arc(hx + hr * 0.55, hy + hr * 0.30, hr * 0.18, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    }
    // 项圈
    ctx.strokeStyle = '#e8503a'; ctx.lineWidth = Math.max(3, s * 0.05);
    ctx.beginPath(); ctx.arc(hx - hr * 0.55, hy + hr * 0.34, hr * 0.54, -0.45, 1.05); ctx.stroke();
  }

  return {
    id: 'frisbee', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '飞盘', subtitle: ['你是狗：主人扔出飞盘后飞七拍', '数好拍点跳起接住，每 8 拍扔来一盘'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) {
      const rng = st.O && st.O.beatRange;
      const shift = rng ? rng[0] : 0;
      const br = (st.O && st.O.blindRanges) || [];
      st.runtime = {
        jumpT: -9, ouch: 0, hold: 0, throwArm: 0, bits: [],
        blind: false,
        blindRanges: br.map(x => [x[0] - shift, x[1] - shift]),
      };
    },

    onCue(c, t, st) { st.runtime.throwArm = 0.35; playSfx('whoosh'); },

    onHit(c, g, t, st) {
      st.runtime.jumpT = t; st.runtime.hold = 0.4;
      playSfx('bark'); if (g === 'perfect') playSfx('ding');
      st.runtime.bits.push({ t, x: MX(), y: MY() });
    },

    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },

    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      if (r.hold > 0) r.hold -= dt;
      if (r.throwArm > 0) r.throwArm -= dt;
      if (st.phase === 'playing' && r.blindRanges && r.blindRanges.length) {
        const bp = (t - st.playStart) / st.beatSec;
        r.blind = r.blindRanges.some(x => bp >= x[0] && bp < x[1]);
      } else {
        r.blind = false;
      }
      r.bits = r.bits.filter(f => t - f.t < 0.4);
    },

    draw(ctx, st, t) {
      const gy = GY(), dx = DX(), s = DS(), ox = OWNER();
      const r = st.runtime;
      const throwing = r.throwArm > 0;
      // 中段扔盘后切主人特写（第 2、3 盘的出手瞬间）
      const bp = st.phase === 'playing' ? (t - st.playStart) / st.beatSec : -1;
      const cut = (bp >= 8.02 && bp < 8.62) || (bp >= 16.02 && bp < 16.62);
      const camZ = cut ? 1.8 : 1;
      const fx = cut ? ox - W * 0.02 : W * 0.5, fy = cut ? gy - H * 0.38 : H * 0.55;

      Art.camera(camZ, fx, fy, () => {
        Art.backdrop('#ffe9d6', '#bfe0f2', gy, '#cfe6c0');

        // 狗队（从左到右：小奶狗、你、银灰狗）
        dog(W * 0.10, gy, s * 0.62, { col: '#e8bd8a', ear: '#c99556', nose: '#5a3a28', belly: '#f6dcb4', muzzle: '#f9ead2' });
        const jp = (t - r.jumpT) / 0.45;
        const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.13 : 0;
        dog(dx, gy - jh, s, {
          col: '#f8f4ea', ear: '#e8503a', nose: '#e8503a', belly: '#ffffff', muzzle: '#fffaf2',
          jump: jh > 0, mood: r.ouch > 0 ? 'ouch' : 'happy',
        });
        dog(W * 0.48, gy, s * 0.90, { col: '#c9ccd6', ear: '#8f95a8', nose: '#3a3a44', belly: '#e8eaf0', muzzle: '#eef0f4' });

        // 主人（金发蓝衣，侧面朝左）
        Art.personSide(ox, gy, H * 0.42, {
          dir: -1, body: '#3d7bf7', mood: 'happy', hair: '#f2c84b', hairStyle: 'pony',
          pose: throwing ? 'throw' : 'stand', lean: throwing ? -0.10 : 0,
          outfit: 'tee', pants: '#2c4a8a', shoe: '#ffffff',
        });

        // 飞行中的飞盘（盲段隐藏，靠数拍）
        if (!r.blind) {
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            const k = (c.t - t) / c.pre;
            if (k > 1 || k < 0) continue;
            const p = 1 - k;
            const x = SX() + (MX() - SX()) * p;
            const y = SY() + (MY() - SY()) * p - Math.sin(p * Math.PI) * H * 0.16;
            ctx.save();
            ctx.translate(x, y); ctx.rotate(Math.sin(p * Math.PI * 2) * 0.35);
            ctx.beginPath(); ctx.ellipse(0, 0, s * 0.27, s * 0.095, 0, 0, _TAU);
            ctx.fillStyle = '#a06be0'; ctx.fill();
            ctx.strokeStyle = '#5f3a8e'; ctx.lineWidth = 2.4; ctx.stroke();
            ctx.beginPath(); ctx.ellipse(0, -s * 0.022, s * 0.17, s * 0.048, 0, 0, _TAU);
            ctx.fillStyle = 'rgba(255,255,255,.40)'; ctx.fill();
            ctx.restore();
          }
        }

        // 接住的光点
        for (const f of r.bits) {
          const p = (t - f.t) / 0.4;
          ctx.globalAlpha = 1 - p;
          for (let i = 0; i < 5; i++) {
            const a = i * 1.256;
            Art.circle(f.x + Math.cos(a) * p * H * 0.09, f.y + Math.sin(a) * p * H * 0.09, H * 0.012, PAL.yellow);
          }
          ctx.globalAlpha = 1;
        }

        // 名字标签
        const label = (txt, x, y, fs, col) => {
          ctx.font = `bold ${fs}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = Math.max(3, fs * 0.22); ctx.strokeStyle = 'rgba(35,33,43,.55)';
          ctx.strokeText(txt, x, y);
          ctx.fillStyle = col; ctx.fillText(txt, x, y);
        };
        label('主人', ox, gy - H * 0.45, Math.round(H * 0.035), '#fff');
        label('你', dx + s * 0.20, gy - s * 1.24 - jh, Math.round(H * 0.036), r.ouch > 0 ? '#ff8f8f' : '#fff');
      });

      // 切镜黑边（舞台镜头感）
      if (cut) {
        ctx.fillStyle = 'rgba(20,16,28,.55)';
        ctx.fillRect(0, 0, W, H * 0.045);
        ctx.fillRect(0, H - H * 0.045, W, H * 0.045);
      }

      // 盲接提示（固定屏幕层）
      if (r.blind) {
        ctx.fillStyle = 'rgba(30,40,60,.78)';
        ctx.font = `bold ${Math.round(H * 0.045)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('看不见盘！靠数拍接住', W * 0.5, H * 0.12);
      }
    },
  };
})();

(function () {
  const lv = getLevel('frisbee');
  if (lv) lv.impl = makeRH(KitFrisbee);
  globalThis.KitFrisbee = KitFrisbee;
})();
