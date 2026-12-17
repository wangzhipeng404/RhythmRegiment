//  1-3 飞盘 Frisbee
//  原版是狗接盘：白身红耳朵的主角狗（你，站最左）、旁边的小奶狗和银灰狗，
//  金发灰衣的主人在右边扔盘。飞盘空中飞七拍，到拍点点击跳起接住。
//  中段扔盘后镜头会切到主人特写再切回全景。舞台是云海上的天空岛。
//  美术：原版素材（assets/scenes/frisbee/）——星空天空岛背景 + 主人/狗/飞盘立绘。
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
  const SX = () => W * 0.80, SY = () => H * 0.36;
  const MX = () => DX() + DS() * 0.34, MY = () => GY() - DS() * 1.22;
  const OWNER = () => W * 0.86;
  const IMG = (n) => Art.image('assets/scenes/frisbee/' + n);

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
      const bob = (i) => Math.sin(t * 0.8 + i * 1.7) * H * 0.006;

      const spr = (img, cx, by, w, h, alpha) => {
        if (!img) return;
        if (alpha !== undefined) { ctx.save(); ctx.globalAlpha = alpha; }
        ctx.drawImage(img, cx - w / 2, by - h, w, h);
        if (alpha !== undefined) ctx.restore();
      };
      const groundShadow = (cx, rw) => {
        ctx.save(); ctx.fillStyle = 'rgba(70,96,52,.30)';
        ctx.beginPath(); ctx.ellipse(cx, gy + H * 0.012, rw, H * 0.016, 0, 0, _TAU); ctx.fill(); ctx.restore();
      };

      Art.camera(camZ, fx, fy, () => {
        // —— 背景：原版星空天空岛 ——
        const bgI = IMG('bg.jpg');
        if (bgI) {
          ctx.drawImage(bgI, 0, 0, W, H);
        } else {
          const g = ctx.createLinearGradient(0, 0, 0, H);
          g.addColorStop(0, '#4a6fd0'); g.addColorStop(0.6, '#8fb6ee'); g.addColorStop(1, '#ffe9d6');
          ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        }
        // 浮空装饰：树岛、齿轮、猫飞船、粉色星球
        const isl = IMG('island1.png');
        if (isl) { const h = H * 0.34, w = h * isl.width / isl.height; ctx.drawImage(isl, W * 0.02, H * 0.015 + bob(0), w, h); }
        const gear = IMG('gear.png');
        if (gear) { const w = W * 0.11, h = w * gear.height / gear.width; ctx.drawImage(gear, W * 0.185, H * 0.055 + bob(1), w, h); }
        const ship = IMG('catship.png');
        if (ship) { const w = W * 0.165, h = w * ship.height / ship.width; ctx.drawImage(ship, W * 0.335, H * 0.085 + bob(2), w, h); }
        const pl = IMG('planet_pink.png');
        if (pl) { const w = W * 0.175, h = w * pl.height / pl.width; ctx.drawImage(pl, W * 0.70, H * 0.015 + bob(3), w, h); }

        // —— 云朵平台地面 ——
        const cloud = IMG('cloud.png');
        if (cloud) {
          ctx.drawImage(cloud, W * 0.5 - W * 0.64, gy - H * 0.19, W * 1.28, W * 1.28 * cloud.height / cloud.width);
        } else {
          ctx.fillStyle = 'rgba(255,244,214,.9)';
          ctx.beginPath(); ctx.ellipse(W * 0.5, gy + H * 0.14, W * 0.62, H * 0.18, 0, 0, _TAU); ctx.fill();
        }

        // 狗队（从左到右：小奶狗、你、银灰狗）
        const kS = s * 1.30 / 331;                        // 狗的像素缩放
        const wIdle = 331 * kS, hIdle = 318 * kS;
        const wJump = 300 * kS, hJump = 351 * kS;
        const wOuch = 271 * kS, hOuch = 378 * kS;
        // 小奶狗
        {
          const pw = 139 * kS * 0.62 * 1.30, ph = pw * 110 / 139;
          const px = W * 0.10;
          groundShadow(px, pw * 0.40);
          spr(IMG('puppy.png'), px, gy, pw, ph);
        }
        // 银灰狗
        {
          const w2 = 326 * kS * 0.90, h2 = 330 * kS * 0.90;
          const x2 = W * 0.48;
          groundShadow(x2, w2 * 0.42);
          spr(IMG('dog_idle2.png'), x2, gy, w2, h2);
        }
        // 你（主角狗：白身红耳）
        const jp = (t - r.jumpT) / 0.45;
        const jh = (jp >= 0 && jp <= 1) ? Math.sin(jp * Math.PI) * H * 0.13 : 0;
        const jumping = jh > 0.5;
        const ouch = r.ouch > 0 && !jumping;
        {
          groundShadow(dx, wIdle * 0.42 * (1 - jh / (H * 0.5)));
          if (jumping) {
            spr(IMG('dog_jump.png'), dx + H * 0.01, gy - jh, wJump, hJump);
          } else if (ouch) {
            const shake = Math.sin(t * 42) * W * 0.006;
            spr(IMG('dog_ouch.png'), dx + shake, gy, wOuch, hOuch);
          } else {
            spr(IMG('dog_idle.png'), dx, gy, wIdle, hIdle);
          }
        }

        // 主人（金发灰衣，侧面朝左，原版立绘）
        {
          let fi = 0;
          if (throwing) fi = r.throwArm > 0.23 ? 1 : (r.throwArm > 0.12 ? 2 : 3);
          const sizes = [[359, 574], [292, 475], [285, 466], [292, 455]];
          const kO = H * 0.60 / 574;
          const ow = sizes[fi][0] * kO, oh = sizes[fi][1] * kO;
          groundShadow(ox, ow * 0.44);
          const im = IMG(fi === 0 ? 'owner_idle.png' : 'owner_throw' + fi + '.png');
          if (im) ctx.drawImage(im, ox - ow / 2, gy - oh, ow, oh);
          else { ctx.fillStyle = '#5a6b8c'; ctx.fillRect(ox - ow * 0.2, gy - oh, ow * 0.4, oh); }
        }

        // 飞行中的飞盘（盲段隐藏，靠数拍）
        if (!r.blind) {
          for (const c of st.cues) {
            if (!c.fired || c.judged) continue;
            const k = (c.t - t) / c.pre;
            if (k > 1 || k < 0) continue;
            const p = 1 - k;
            const x = SX() + (MX() - SX()) * p;
            const y = SY() + (MY() - SY()) * p - Math.sin(p * Math.PI) * H * 0.16;
            const dI = IMG('disc.png');
            const dw = s * (0.72 + 0.30 * p), dh = dw * 57 / 174;
            ctx.save();
            ctx.translate(x, y); ctx.rotate(Math.sin(p * Math.PI * 2) * 0.38);
            if (dI) ctx.drawImage(dI, -dw / 2, -dh / 2, dw, dh);
            else {
              ctx.beginPath(); ctx.ellipse(0, 0, dw * 0.46, dh * 0.5, 0, 0, _TAU);
              ctx.fillStyle = '#a06be0'; ctx.fill();
            }
            ctx.restore();
          }
        }

        // 接住：云朵气泡 + 光点
        for (const f of r.bits) {
          const p = (t - f.t) / 0.4;
          const bI = IMG('bubble.png');
          if (bI) {
            const bw = H * (0.15 + 0.05 * p), bh = bw * 193 / 245;
            ctx.save(); ctx.globalAlpha = 1 - p * p;
            ctx.drawImage(bI, f.x - bw / 2, f.y - H * 0.10 - bh / 2 - p * H * 0.05, bw, bh);
            ctx.restore();
          }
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
        label('主人', ox, gy - H * 0.63, Math.round(H * 0.035), '#fff');
        label('你', dx, gy - hIdle - H * 0.035 - jh, Math.round(H * 0.036), r.ouch > 0 ? '#ff8f8f' : '#fff');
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
