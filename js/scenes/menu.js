// ============================================================
//  选关主菜单：按 16 组 × 5 关结构
//  上方组号导航（1~16），下方当前组 5 张关卡卡片
// ============================================================

// 选关封面图集：assets/menu/icons.png 为 10 列网格（每格 156×144）
// 前 30 格 = 基础关图标（按 MENU_ICON_IDS 顺序），后 20 格 = remix1..20 编号图标
const MENU_ICON_ATLAS = 'assets/menu/icons.png';
const MENU_ICON_TW = 156, MENU_ICON_TH = 144, MENU_ICON_COLS = 10;
const MENU_ICON_IDS = [
  'hoop', 'umbrella', 'frisbee', 'dino', 'frogrocket', 'stuntbike', 'hurdle', 'pinchlab', 'kitchen', 'sneezymoon',
  'crabs', 'rollmarch', 'cheek', 'dialogue', 'recycle', 'dancer', 'bugcatch', 'thunder', 'softcatch', 'wiper',
  'shoot', 'scrub', 'thea', 'samurai', 'grabstick', 'petrope', 'guardian', 'beatkeep', 'flexgerm', 'migratory',
];

const Menu = {
  world: 1,
  cards: [],
  chips: [],

  onEnter() {
    this.world = Math.min(Math.max(1, Save.data.world || 1), WORLD_COUNT);
    this.rebuild();
  },

  rebuild() {
    this.chips = [];
    const margin = W * 0.05;
    const gap = Math.max(4, W * 0.005);
    const cw = (W - margin * 2 - gap * (WORLD_COUNT - 1)) / WORLD_COUNT;
    const ch = Math.max(26, H * 0.062);
    for (let w = 1; w <= WORLD_COUNT; w++) {
      this.chips.push({ world: w, x: margin + (w - 1) * (cw + gap), y: H * 0.235, w: cw, h: ch });
    }
    this.cards = levelsOfWorld(this.world).map(lv => ({
      lv,
      rect: this.cardRect(lv.stage),
      unlocked: Save.isUnlocked(lv.index),
      best: Save.bestOf(lv.id),
    }));
  },

  cardRect(stage) {
    const cols = 5;
    const margin = W * 0.05;
    const gap = Math.max(10, W * 0.014);
    const top = H * 0.36;
    const areaH = H * 0.55;
    const cardW = (W - margin * 2 - gap * (cols - 1)) / cols;
    return { x: margin + (stage - 1) * (cardW + gap), y: top, w: cardW, h: areaH };
  },

  muteRect() {
    const s = Math.max(34, H * 0.085);
    return { x: W - s - W * 0.03, y: H * 0.035, w: s, h: s };
  },

  setWorld(w) {
    this.world = Math.min(Math.max(1, w), WORLD_COUNT);
    Save.data.world = this.world;
    Save.persist();
    playSfx('zip');
    this.rebuild();
  },

  onInput(p) {
    const m = this.muteRect();
    if (p.x >= m.x && p.x <= m.x + m.w && p.y >= m.y && p.y <= m.y + m.h) {
      Save.data.muted = !Save.data.muted;
      setAudioMuted(Save.data.muted);
      Save.persist();
      playSfx('zip');
      return;
    }
    for (const c of this.chips) {
      if (p.x >= c.x && p.x <= c.x + c.w && p.y >= c.y && p.y <= c.y + c.h) { this.setWorld(c.world); return; }
    }
    for (const c of this.cards) {
      const r = c.rect;
      if (c.unlocked && c.lv.impl &&
          p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        playSfx('ding');
        Scene.set('level', c.lv.id);
        return;
      }
    }
  },

  drawBackdrop(t) {
    // 波普黄底
    ctx.fillStyle = POP.yellow; ctx.fillRect(0, 0, W, H);
    // 右上角白色放射条
    const cx = W * 0.88, cy = -H * 0.06, R = Math.max(W, H) * 1.4, n = 20;
    ctx.save(); ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(255,255,255,.32)';
    ctx.beginPath();
    for (let i = 0; i < n; i += 2) {
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R, i / n * Math.PI * 2, (i + 1) / n * Math.PI * 2);
      ctx.closePath();
    }
    ctx.fill();
    // 白色与撞色波点弧
    const cols = ['rgba(255,255,255,.55)', 'rgba(255,138,30,.32)', 'rgba(255,135,181,.38)'];
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = cols[k];
      const rad = H * (0.30 + k * 0.13), cnt = 22;
      for (let i = 0; i <= cnt; i++) {
        const ang = Math.PI * (0.55 + k * 0.06) + i * 0.035;
        const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
        if (py < H * 0.26) { ctx.beginPath(); ctx.arc(px, py, 3 + (i % 3) * 1.2, 0, Math.PI * 2); ctx.fill(); }
      }
    }
    ctx.restore();
    // 米白纸面（波浪顶边），卡片区站得更稳
    const top = H * 0.285;
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 10) {
      const y = top + Math.sin(x / W * Math.PI * 2 + 0.8) * H * 0.014;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H); ctx.closePath();
    ctx.fillStyle = POP.paper; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.05;
    Art.dots(W * 0.03, H * 0.34, 14, 8, 34, 3, '#221a2c');
    ctx.restore();
  },

  render() {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    this.drawBackdrop(nowSec());
    this.drawTitle();
    this.drawRank();
    this.drawChips();
    this.drawWorldLabel();
    for (const c of this.cards) this.drawCard(c);
    this.drawMute();
    this.drawFoot();
  },

  drawTitle() {
    const t = nowSec();
    const size = Math.max(24, Math.round(H * 0.072));
    ctx.font = fontStr(size, 900);
    const tw = ctx.measureText('节奏天团').width;
    const cw = Math.min(W * 0.46, tw + 150), chh = size * 1.95;
    const cx = W * 0.05 + cw / 2, cy = H * 0.115 + Math.sin(t * 1.5) * 2;
    // 黑墨云朵标：青边 + 白边 + 墨底，黄色标题
    Art.cloudBadge(cx, cy, cw, chh, [POP.cyan, POP.white, POP.ink], -0.018);
    Art.text('节奏天团', cx, cy + chh * 0.05, size, POP.yellow,
      { lw: size * 0.22, stroke: INK, rot: -0.018 });
    Art.sparkle(cx - cw * 0.42, cy - chh * 0.18, size * 0.26, POP.yellow);
    Art.sparkle(cx + cw * 0.43, cy + chh * 0.12, size * 0.30, POP.pink);
    // 粉色「节奏天团」贴纸
    const fs = Math.max(9, Math.round(H * 0.022));
    const tag = '★ 节奏天团 ★';
    ctx.font = fontStr(fs, 900);
    const bw = ctx.measureText(tag).width + 30, bh = Math.max(20, H * 0.042);
    const tx = W * 0.05 + 12, ty = cy - chh * 0.6 - bh * 0.4;
    Art.sticker(tx, ty, bw, bh, bh / 2, POP.pink, { rim: 3, rot: -0.05, lw: 2.4 });
    Art.text(tag, tx + bw / 2, ty + bh / 2 + 1, fs, '#fff',
      { shadow: false, stroke: null, lw: 0, rot: -0.05 });
    // 英文副标
    Art.text('RHYTHM SQUAD · 80 关', W * 0.05 + 4, cy + chh * 0.63,
      Math.max(9, Math.round(H * 0.021)), INK,
      { align: 'left', lw: 3.5, stroke: '#fff', shadow: false });
  },

  drawRank() {
    const info = Save.rankInfo();
    const bw = W * 0.27, bh = Math.max(44, H * 0.095);
    const x = W * 0.625, y = H * 0.045;
    Art.sticker(x, y, bw, bh, 16, POP.white, { rim: 4, lw: 2.8 });
    const rowY = y + bh * 0.30;
    // 段位
    Art.star(x + 16, rowY, Math.max(9, H * 0.021), POP.yellow);
    Art.text(info.cur.name, x + 28, rowY + 1, Math.max(13, H * 0.028), POP.ink,
      { align: 'left', shadow: false, stroke: null, lw: 0 });
    Art.text('节奏点 ' + Save.data.rankPoints, x + bw - 12, rowY + 1,
      Math.max(9, H * 0.019), 'rgba(34,26,44,.62)',
      { align: 'right', shadow: false, stroke: null, lw: 0, weight: 700 });
    // 进度条
    const px = x + 14, pw = bw - 28, ph = 8, py = y + bh * 0.55;
    ctx.fillStyle = 'rgba(34,26,44,.14)';
    roundRect(px, py, pw, ph, ph / 2); ctx.fill();
    ctx.fillStyle = POP.pink;
    roundRect(px, py, Math.max(ph, pw * Math.max(0, Math.min(1, info.pct))), ph, ph / 2); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    roundRect(px, py, pw, ph, ph / 2); ctx.stroke();
    // 下一段位
    Art.text(info.next ? '距 ' + info.next.name + ' ' + Math.round(info.pct * 100) + '%' : '已达最高段位',
      x + 14, y + bh * 0.84, Math.max(8, H * 0.018), 'rgba(34,26,44,.6)',
      { align: 'left', shadow: false, stroke: null, lw: 0, weight: 700 });
  },

  drawChips(t) {
    for (const c of this.chips) {
      const on = c.world === this.world;
      const stages = levelsOfWorld(c.world);
      const done = stages.filter(s => { const b = Save.bestOf(s.id); return b && b.rating && b.rating !== '再练一次'; }).length;
      const full = done === stages.length;
      const cx = c.x + c.w / 2, cy = c.y + c.h / 2;
      const r = Math.min(c.w, c.h) * 0.52;
      const pulse = on ? 1 + Math.sin(t * 4 + c.world) * 0.05 : 1;
      if (on) {
        ctx.beginPath(); ctx.arc(cx, cy, (r + 4) * pulse, 0, Math.PI * 2);
        ctx.fillStyle = POP.white; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(cx, cy, r * pulse, 0, Math.PI * 2);
      ctx.fillStyle = on ? POP.red : full ? POP.green : POP.white; ctx.fill();
      ctx.strokeStyle = INK;
      ctx.lineWidth = on || full ? 2.6 : 2;
      if (!on && !full) ctx.strokeStyle = 'rgba(34,26,44,.5)';
      ctx.stroke();
      Art.text(String(c.world), cx, cy + 1, Math.max(12, r * 0.95),
        on || full ? '#fff' : POP.ink,
        { lw: on || full ? 3 : 0, stroke: on || full ? INK : null, shadow: false });
    }
  },

  drawWorldLabel() {
    const y = H * 0.322;
    const fs = Math.max(15, Math.round(H * 0.038));
    const label = '第 ' + this.world + ' 组';
    ctx.font = fontStr(fs, 900);
    const tw = ctx.measureText(label).width;
    Art.sparkle(W * 0.05 + 9, y, 9, POP.orange);
    Art.text(label, W * 0.05 + 20, y, fs, POP.ink,
      { align: 'left', stroke: null, shadow: false, lw: 0 });
    Art.text(this.world === 16 ? 'REMIX 16~20 · 全曲总混演' : '4 个小游戏 + 1 个 REMIX',
      W * 0.05 + 20 + tw + 16, y + 1, Math.max(9, Math.round(H * 0.021)),
      'rgba(34,26,44,.55)',
      { align: 'left', stroke: null, shadow: false, lw: 0, weight: 700 });
  },

  drawCard(c) {
    const r = c.rect, lv = c.lv;
    const ready = c.unlocked && !!lv.impl;
    const locked = !c.unlocked;
    const cols = [POP.red, POP.orange, POP.cyan, POP.blue, POP.purple];
    const mainCol = lv.remix ? POP.purple : cols[(lv.stage - 1) % 5];
    const cx = r.x + r.w / 2, s = Math.min(r.w, r.h) * 0.30;
    // 卡片贴纸
    Art.sticker(r.x, r.y, r.w, r.h, 18, ready ? POP.white : '#ece2cc', { rim: 4, lw: 3 });
    if (ready) {
      ctx.save();
      roundRect(r.x, r.y, r.w, r.h, 18); ctx.clip();
      ctx.fillStyle = mainCol;
      ctx.fillRect(r.x, r.y, r.w, Math.max(6, H * 0.013));
      ctx.restore();
    }
    // 序号圆章
    const nr = Math.max(13, r.w * 0.135);
    const ncx = r.x + nr + 4, ncy = r.y + nr * 0.9 + 4;
    ctx.beginPath(); ctx.arc(ncx, ncy, nr + 3, 0, Math.PI * 2);
    ctx.fillStyle = POP.white; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.arc(ncx, ncy, nr, 0, Math.PI * 2);
    ctx.fillStyle = ready ? mainCol : 'rgba(34,26,44,.10)'; ctx.fill();
    ctx.strokeStyle = ready ? INK : 'rgba(34,26,44,.35)'; ctx.lineWidth = 2; ctx.stroke();
    Art.text(String(lv.stage), ncx, ncy + 1, nr * 1.02, ready ? '#fff' : 'rgba(34,26,44,.5)',
      ready ? { lw: 3, stroke: INK, shadow: false } : { shadow: false, stroke: null, lw: 0 });
    // 图标（封面图 + 兜底底圆）
    const iconY = r.y + r.h * 0.345;
    ctx.globalAlpha = ready ? 1 : 0.4;
    Art.circle(cx, iconY, s * 1.04, ready ? POP.cream : 'rgba(34,26,44,.08)');
    this.drawIcon(lv, cx, iconY, s);
    ctx.globalAlpha = 1;
    // 名称
    Art.text(lv.name, cx, r.y + r.h * 0.585, Math.max(13, Math.round(H * 0.031)),
      ready ? POP.ink : 'rgba(34,26,44,.55)',
      { shadow: false, stroke: null, lw: 0 });
    if (lv.en) {
      Art.text(lv.en, cx, r.y + r.h * 0.645, Math.max(8, Math.round(H * 0.017)),
        'rgba(34,26,44,.45)',
        { shadow: false, stroke: null, lw: 0, weight: 700 });
    }
    if (ready) {
      const stars = c.best ? (c.best.rating === '完美演出' ? 3 : c.best.rating === '合格通过' ? 2 : 0) : 0;
      for (let i = 0; i < 3; i++) {
        Art.star(cx + (i - 1) * s * 0.54, r.y + r.h * 0.755, s * 0.21,
          i < stars ? POP.yellow : 'rgba(34,26,44,.13)');
      }
      if (c.best && c.best.score > 0) {
        Art.text('最高 ' + c.best.score, cx, r.y + r.h * 0.855,
          Math.max(8, Math.round(H * 0.018)), 'rgba(34,26,44,.55)',
          { shadow: false, stroke: null, lw: 0, weight: 700 });
      }
      if (lv.remix) {
        const tag = 'REMIX';
        ctx.font = fontStr(Math.max(8, H * 0.019), 900);
        const tw2 = ctx.measureText(tag).width + 20, th2 = Math.max(16, H * 0.033);
        const ty2 = r.y + r.h - th2 - 6;
        Art.sticker(cx - tw2 / 2, ty2, tw2, th2, th2 / 2, POP.purple, { rim: 2, lw: 2 });
        Art.text(tag, cx, ty2 + th2 / 2 + 1, Math.max(8, H * 0.019), '#fff',
          { shadow: false, stroke: null, lw: 0 });
      }
    } else {
      // 未解锁：墨线挂锁 + 提示
      const ly = r.y + r.h * 0.77;
      ctx.strokeStyle = 'rgba(34,26,44,.55)'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, ly - s * 0.12, s * 0.16, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = 'rgba(34,26,44,.5)';
      roundRect(cx - s * 0.24, ly - s * 0.12, s * 0.48, s * 0.34, 5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.arc(cx, ly + s * 0.03, s * 0.055, 0, Math.PI * 2); ctx.fill();
      Art.text(locked ? '未解锁' : '制作中', cx, r.y + r.h * 0.855,
        Math.max(10, Math.round(H * 0.023)), 'rgba(34,26,44,.55)',
        { shadow: false, stroke: null, lw: 0 });
    }
  },

  drawIcon(lv, x, y, s) {
    // 变奏关复用原版图标，右下角叠加紫色「2」角标
    const variant = !lv.remix && /2$/.test(lv.id);
    const base = variant ? lv.id.slice(0, -1) : lv.id;
    // 原版封面图：按图集坐标裁切渲染；图片未加载时走下方程序绘制兜底
    const idx = lv.remix ? 29 + (+lv.id.slice(5)) : MENU_ICON_IDS.indexOf(base);
    const img = idx >= 0 ? Art.image(MENU_ICON_ATLAS) : null;
    if (img) {
      const w = s * 2.36, h = w * MENU_ICON_TH / MENU_ICON_TW;
      const px = x - w / 2, py = y - h / 2;
      const sx = (idx % MENU_ICON_COLS) * MENU_ICON_TW;
      const sy = Math.floor(idx / MENU_ICON_COLS) * MENU_ICON_TH;
      ctx.save();
      roundRect(px, py, w, h, s * 0.28); ctx.clip();
      ctx.drawImage(img, sx, sy, MENU_ICON_TW, MENU_ICON_TH, px, py, w, h);
      ctx.restore();
      roundRect(px, py, w, h, s * 0.28);
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, s * 0.06); ctx.stroke();
      if (variant) {
        Art.circle(x + s * 0.64, y + s * 0.56, s * 0.3, PAL.purple);
        ctx.fillStyle = '#fff';
        ctx.font = `bold ${Math.round(s * 0.42)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('2', x + s * 0.64, y + s * 0.58);
      }
      return;
    }
    if (lv.remix) {
      Art.star(x, y, s * 0.62, PAL.purple);
      Art.circle(x, y, s * 0.22, '#fff');
      return;
    }
    switch (base) {
      case 'hoop':
        Art.ring(x + s * 0.3, y, s * 0.55, '#e8a020', s * 0.12);
        Art.circle(x - s * 0.35, y + s * 0.1, s * 0.22, PAL.red);
        Art.limb(x - s * 0.35, y + s * 0.3, 1.4, s * 0.3, s * 0.09, PAL.red);
        break;
      case 'umbrella':
        ctx.beginPath(); ctx.arc(x, y, s * 0.6, Math.PI, 0); ctx.closePath();
        ctx.fillStyle = PAL.red; ctx.fill();
        Art.limb(x, y, 1.57, s * 0.7, s * 0.08, '#8a5a2b');
        break;
      case 'frisbee':
        ctx.beginPath(); ctx.ellipse(x, y - s * 0.2, s * 0.55, s * 0.2, -0.2, 0, Math.PI * 2);
        ctx.fillStyle = PAL.red; ctx.fill();
        Art.circle(x - s * 0.2, y + s * 0.4, s * 0.24, '#d9a05b');
        Art.rrect(x - s * 0.5, y + s * 0.45, s * 0.6, s * 0.26, s * 0.1, '#d9a05b');
        break;
      case 'dino':
        Art.circle(x - s * 0.3, y + s * 0.35, s * 0.32, '#6bbf59');
        Art.limb(x - s * 0.2, y + s * 0.2, -0.9, s * 0.6, s * 0.14, '#6bbf59');
        Art.circle(x + s * 0.25, y - s * 0.3, s * 0.18, '#7ccf68');
        for (let i = 0; i < 5; i++) {
          const a = i * 1.256;
          Art.circle(x + s * 0.6 + Math.cos(a) * s * 0.14, y - s * 0.4 + Math.sin(a) * s * 0.14, s * 0.1, PAL.pink);
        }
        break;
      case 'frogrocket':
        ctx.beginPath(); ctx.ellipse(x, y + s * 0.48, s * 0.72, s * 0.2, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#5cb85c'; ctx.fill();
        Art.circle(x, y, s * 0.46, '#7ccf68');
        Art.circle(x - s * 0.22, y - s * 0.3, s * 0.16, '#fff');
        Art.circle(x + s * 0.22, y - s * 0.3, s * 0.16, '#fff');
        Art.circle(x - s * 0.22, y - s * 0.3, s * 0.07, PAL.ink);
        Art.circle(x + s * 0.22, y - s * 0.3, s * 0.07, PAL.ink);
        ctx.strokeStyle = PAL.ink; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.arc(x, y + s * 0.02, s * 0.2, 0.25, Math.PI - 0.25); ctx.stroke();
        break;
      case 'stuntbike':
        Art.rrect(x - s * 0.64, y - s * 0.22, s * 1.28, s * 0.44, s * 0.16, '#4a90d9');
        Art.rrect(x - s * 0.36, y - s * 0.5, s * 0.68, s * 0.32, s * 0.1, '#cfe4fa');
        Art.circle(x - s * 0.38, y + s * 0.25, s * 0.17, PAL.ink);
        Art.circle(x + s * 0.36, y + s * 0.25, s * 0.17, PAL.ink);
        Art.circle(x + s * 0.66, y - s * 0.04, s * 0.08, PAL.yellow);
        break;
      case 'hurdle':
        Art.limb(x - s * 0.42, y - s * 0.38, 1.57, s * 0.92, s * 0.09, '#6b7a8f');
        Art.limb(x + s * 0.42, y - s * 0.38, 1.57, s * 0.92, s * 0.09, '#6b7a8f');
        Art.rrect(x - s * 0.68, y - s * 0.36, s * 1.36, s * 0.14, s * 0.06, PAL.red);
        Art.rrect(x - s * 0.68, y - s * 0.12, s * 1.36, s * 0.14, s * 0.06, PAL.yellow);
        break;
      case 'pinchlab':
        Art.rrect(x - s * 0.2, y - s * 0.58, s * 0.4, s * 0.34, s * 0.06, '#9fb3c8');
        Art.circle(x, y + s * 0.18, s * 0.44, '#bfe3ff');
        Art.circle(x - s * 0.14, y + s * 0.06, s * 0.12, 'rgba(255,255,255,.85)');
        Art.circle(x + s * 0.52, y - s * 0.42, s * 0.2, PAL.pink);
        Art.circle(x + s * 0.44, y - s * 0.48, s * 0.06, 'rgba(255,255,255,.8)');
        break;
      case 'kitchen':
        Art.circle(x - s * 0.3, y + s * 0.3, s * 0.36, PAL.red);
        Art.star(x - s * 0.48, y + s * 0.1, s * 0.16, PAL.green);
        ctx.save(); ctx.translate(x + s * 0.18, y - s * 0.12); ctx.rotate(-0.55);
        Art.rrect(-s * 0.55, -s * 0.12, s * 0.68, s * 0.24, s * 0.08, '#9aa7b4');
        Art.rrect(s * 0.13, -s * 0.09, s * 0.46, s * 0.18, s * 0.08, '#8a5a2b');
        ctx.restore();
        break;
      case 'sneezymoon':
        Art.circle(x, y - s * 0.04, s * 0.56, PAL.yellow);
        Art.circle(x - s * 0.26, y - s * 0.22, s * 0.12, '#f0b93f');
        Art.circle(x + s * 0.28, y + s * 0.16, s * 0.1, '#f0b93f');
        Art.limb(x - s * 0.26, y - s * 0.02, Math.PI + 0.5, s * 0.14, s * 0.055, PAL.ink);
        Art.limb(x + s * 0.06, y - s * 0.02, Math.PI - 0.5, s * 0.14, s * 0.055, PAL.ink);
        Art.limb(x + s * 0.52, y + s * 0.22, 0.15, s * 0.26, s * 0.07, '#8fb8e8');
        Art.limb(x + s * 0.52, y + s * 0.34, -0.1, s * 0.24, s * 0.07, '#8fb8e8');
        break;
      case 'crabs':
        Art.limb(x - s * 0.18, y - s * 0.12, -2.2, s * 0.34, s * 0.06, '#d94a35');
        Art.limb(x + s * 0.18, y - s * 0.12, -0.94, s * 0.34, s * 0.06, '#d94a35');
        Art.circle(x - s * 0.44, y - s * 0.44, s * 0.18, '#e8503a');
        Art.circle(x + s * 0.44, y - s * 0.44, s * 0.18, '#e8503a');
        ctx.beginPath(); ctx.ellipse(x, y + s * 0.15, s * 0.46, s * 0.34, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#e8503a'; ctx.fill();
        Art.circle(x - s * 0.16, y, s * 0.1, '#fff');
        Art.circle(x + s * 0.16, y, s * 0.1, '#fff');
        Art.circle(x - s * 0.16, y, s * 0.05, PAL.ink);
        Art.circle(x + s * 0.16, y, s * 0.05, PAL.ink);
        for (const dx of [-0.36, 0, 0.36]) Art.limb(x + s * dx * 0.8, y + s * (0.36 + Math.abs(dx) * 0.12), 1.2 - dx * 0.6, s * 0.28, s * 0.06, '#c63f2c');
        break;
      case 'rollmarch':
        ctx.beginPath(); ctx.moveTo(x - s * 0.46, y - s * 0.22); ctx.lineTo(x - s * 0.3, y - s * 0.62); ctx.lineTo(x - s * 0.04, y - s * 0.36); ctx.closePath();
        ctx.fillStyle = '#f0a04b'; ctx.fill();
        ctx.beginPath(); ctx.moveTo(x + s * 0.46, y - s * 0.22); ctx.lineTo(x + s * 0.3, y - s * 0.62); ctx.lineTo(x + s * 0.04, y - s * 0.36); ctx.closePath(); ctx.fill();
        Art.circle(x, y + s * 0.1, s * 0.48, '#f0a04b');
        Art.circle(x - s * 0.17, y + s * 0.04, s * 0.06, PAL.ink);
        Art.circle(x + s * 0.17, y + s * 0.04, s * 0.06, PAL.ink);
        Art.limb(x, y + s * 0.2, 0.6, s * 0.12, s * 0.05, PAL.ink);
        Art.limb(x - s * 0.64, y + s * 0.2, -1.2, s * 0.22, s * 0.06, '#c98a3f');
        Art.limb(x + s * 0.64, y + s * 0.2, -1.94, s * 0.22, s * 0.06, '#c98a3f');
        break;
      case 'cheek':
        Art.circle(x, y + s * 0.08, s * 0.52, PAL.red);
        Art.circle(x - s * 0.2, y - s * 0.14, s * 0.12, 'rgba(255,255,255,.45)');
        Art.limb(x, y - s * 0.4, -1.57, s * 0.22, s * 0.08, '#7a4a20');
        Art.circle(x + s * 0.26, y - s * 0.52, s * 0.16, PAL.green);
        break;
      case 'dialogue':
        Art.limb(x - s * 0.2, y - s * 0.3, -1.9, s * 0.32, s * 0.06, '#6bbf59');
        Art.limb(x + s * 0.2, y - s * 0.3, -1.24, s * 0.32, s * 0.06, '#6bbf59');
        Art.circle(x - s * 0.34, y - s * 0.38, s * 0.09, '#6bbf59');
        Art.circle(x + s * 0.34, y - s * 0.38, s * 0.09, '#6bbf59');
        ctx.beginPath(); ctx.ellipse(x, y + s * 0.08, s * 0.46, s * 0.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#8ad978'; ctx.fill();
        Art.circle(x - s * 0.18, y, s * 0.13, PAL.ink);
        Art.circle(x + s * 0.18, y, s * 0.13, PAL.ink);
        Art.circle(x, y + s * 0.28, s * 0.07, PAL.ink);
        break;
      case 'recycle':
        Art.rrect(x - s * 0.34, y - s * 0.48, s * 0.68, s * 0.96, s * 0.12, '#9fb3c8');
        Art.rrect(x - s * 0.34, y - s * 0.48, s * 0.68, s * 0.16, s * 0.08, '#c3d3e3');
        Art.rrect(x - s * 0.34, y - s * 0.12, s * 0.68, s * 0.26, s * 0.02, PAL.red);
        Art.circle(x, y + s * 0.01, s * 0.085, '#fff');
        break;
      case 'dancer':
        Art.circle(x, y - s * 0.42, s * 0.22, PAL.skin);
        ctx.beginPath(); ctx.moveTo(x, y - s * 0.18); ctx.lineTo(x - s * 0.42, y + s * 0.5); ctx.lineTo(x + s * 0.42, y + s * 0.5); ctx.closePath();
        ctx.fillStyle = PAL.pink; ctx.fill();
        Art.limb(x - s * 0.1, y - s * 0.05, -2.3, s * 0.34, s * 0.08, PAL.skin);
        Art.limb(x + s * 0.1, y - s * 0.05, -0.85, s * 0.34, s * 0.08, PAL.skin);
        Art.star(x + s * 0.5, y - s * 0.42, s * 0.18, PAL.yellow);
        break;
      case 'bugcatch':
        ctx.beginPath(); ctx.ellipse(x - s * 0.25, y - s * 0.12, s * 0.28, s * 0.36, -0.4, 0, Math.PI * 2);
        ctx.fillStyle = PAL.pink; ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + s * 0.25, y - s * 0.12, s * 0.28, s * 0.36, 0.4, 0, Math.PI * 2); ctx.fill();
        Art.circle(x - s * 0.3, y + s * 0.24, s * 0.19, PAL.yellow);
        Art.circle(x + s * 0.3, y + s * 0.24, s * 0.19, PAL.yellow);
        Art.limb(x, y - s * 0.25, 1.57, s * 0.62, s * 0.1, PAL.ink);
        Art.limb(x, y - s * 0.24, -2.1, s * 0.28, s * 0.05, PAL.ink);
        Art.limb(x, y - s * 0.24, -1.04, s * 0.28, s * 0.05, PAL.ink);
        break;
      case 'thunder':
        Art.circle(x - s * 0.25, y - s * 0.2, s * 0.28, '#9aa7b4');
        Art.circle(x + s * 0.22, y - s * 0.22, s * 0.32, '#9aa7b4');
        Art.circle(x, y - s * 0.02, s * 0.3, '#9aa7b4');
        ctx.beginPath();
        ctx.moveTo(x + s * 0.08, y - s * 0.05); ctx.lineTo(x - s * 0.22, y + s * 0.34);
        ctx.lineTo(x + s * 0.02, y + s * 0.34); ctx.lineTo(x - s * 0.1, y + s * 0.68);
        ctx.lineTo(x + s * 0.28, y + s * 0.22); ctx.lineTo(x + s * 0.04, y + s * 0.22); ctx.closePath();
        ctx.fillStyle = PAL.yellow; ctx.fill();
        break;
      case 'softcatch':
        ctx.beginPath(); ctx.moveTo(x - s * 0.34, y - s * 0.18); ctx.lineTo(x + s * 0.34, y - s * 0.18);
        ctx.lineTo(x + s * 0.52, y + s * 0.44); ctx.lineTo(x - s * 0.52, y + s * 0.44); ctx.closePath();
        ctx.fillStyle = '#ffd35c'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(x, y - s * 0.18, s * 0.34, s * 0.12, 0, 0, Math.PI * 2); ctx.fillStyle = '#a8642a'; ctx.fill();
        Art.circle(x, y - s * 0.36, s * 0.11, PAL.red);
        Art.circle(x - s * 0.18, y + s * 0.14, s * 0.06, PAL.ink);
        Art.circle(x + s * 0.18, y + s * 0.14, s * 0.06, PAL.ink);
        break;
      case 'wiper':
        Art.rrect(x - s * 0.62, y - s * 0.45, s * 1.24, s * 0.9, s * 0.14, '#3f6a94');
        Art.limb(x - s * 0.32, y + s * 0.42, -1.2, s * 0.75, s * 0.08, PAL.ink);
        Art.limb(x + s * 0.32, y + s * 0.42, -1.94, s * 0.75, s * 0.08, PAL.ink);
        for (const [dx, dy] of [[-0.25, -0.2], [0.2, -0.25], [0.05, -0.04]]) Art.circle(x + s * dx, y + s * dy, s * 0.05, '#a9d6ff');
        break;
      case 'shoot':
        Art.circle(x, y, s * 0.55, '#fff');
        Art.ring(x, y, s * 0.55, PAL.ink, s * 0.07);
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = -Math.PI / 2 + i * 2 * Math.PI / 5;
          const px = x + Math.cos(a) * s * 0.24, py = y + Math.sin(a) * s * 0.24;
          i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath(); ctx.fillStyle = PAL.ink; ctx.fill();
        break;
      case 'scrub':
        Art.rrect(x - s * 0.1, y - s * 0.58, s * 0.2, s * 0.62, s * 0.08, '#4a90d9');
        Art.rrect(x - s * 0.42, y + s * 0.02, s * 0.84, s * 0.3, s * 0.08, '#e8dcc8');
        for (let i = 0; i < 4; i++) Art.limb(x - s * 0.32 + i * s * 0.21, y + s * 0.32, 1.57, s * 0.2, s * 0.07, '#c9b99a');
        Art.circle(x + s * 0.45, y - s * 0.35, s * 0.14, '#bfe3ff');
        Art.circle(x - s * 0.48, y - s * 0.28, s * 0.1, '#bfe3ff');
        break;
      case 'thea':
        ctx.fillStyle = '#e8a020';
        ctx.font = `bold ${Math.round(s * 1.15)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('A', x, y + s * 0.02);
        Art.limb(x - s * 0.42, y + s * 0.58, 0, s * 0.84, s * 0.08, PAL.red);
        break;
      case 'samurai':
        ctx.beginPath(); ctx.arc(x - s * 0.25, y - s * 0.05, s * 0.32, Math.PI, 0);
        ctx.lineTo(x + s * 0.07, y + s * 0.42); ctx.lineTo(x - s * 0.1, y + s * 0.32);
        ctx.lineTo(x - s * 0.25, y + s * 0.45); ctx.lineTo(x - s * 0.4, y + s * 0.32);
        ctx.lineTo(x - s * 0.57, y + s * 0.42); ctx.closePath();
        ctx.fillStyle = 'rgba(255,143,177,.85)'; ctx.fill();
        Art.circle(x - s * 0.36, y - s * 0.12, s * 0.055, PAL.ink);
        Art.circle(x - s * 0.14, y - s * 0.12, s * 0.055, PAL.ink);
        Art.limb(x + s * 0.1, y + s * 0.48, -0.9, s * 0.9, s * 0.1, '#c9d4df');
        Art.limb(x + s * 0.02, y + s * 0.55, -0.2, s * 0.22, s * 0.12, '#8a5a2b');
        break;
      case 'grabstick':
        for (const dx of [-0.32, 0, 0.32]) Art.limb(x + s * dx, y - s * 0.48, 1.57, s * 0.92, s * 0.12, '#b07a3c');
        Art.circle(x, y + s * 0.22, s * 0.28, PAL.skin);
        break;
      case 'petrope':
        ctx.save();
        ctx.strokeStyle = '#4a90d9'; ctx.lineWidth = s * 0.08;
        ctx.beginPath(); ctx.ellipse(x, y, s * 0.62, s * 0.36, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        Art.rrect(x - s * 0.17, y - s * 0.36, s * 0.34, s * 0.72, s * 0.1, '#9fd4ff');
        Art.rrect(x - s * 0.1, y - s * 0.52, s * 0.2, s * 0.18, s * 0.05, '#4a90d9');
        Art.rrect(x - s * 0.17, y - s * 0.08, s * 0.34, s * 0.2, 0, '#fff');
        break;
      case 'guardian':
        Art.circle(x, y, s * 0.42, '#4a90d9');
        ctx.save();
        ctx.strokeStyle = '#c9a23f'; ctx.lineWidth = s * 0.09;
        ctx.beginPath(); ctx.ellipse(x, y, s * 0.68, s * 0.22, -0.35, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
        Art.star(x + s * 0.5, y - s * 0.45, s * 0.16, PAL.yellow);
        break;
      case 'beatkeep':
        Art.limb(x - s * 0.15, y + s * 0.55, -2.0, s * 0.55, s * 0.14, PAL.skin);
        Art.limb(x + s * 0.15, y + s * 0.55, -1.14, s * 0.55, s * 0.14, PAL.skin);
        Art.circle(x - s * 0.28, y - s * 0.05, s * 0.22, PAL.skin);
        Art.circle(x + s * 0.28, y - s * 0.05, s * 0.22, PAL.skin);
        for (let i = 0; i < 3; i++) Art.limb(x + (i - 1) * s * 0.3, y - s * 0.38, -1.57, s * 0.16, s * 0.055, PAL.yellow);
        break;
      case 'flexgerm':
        ctx.beginPath(); ctx.ellipse(x, y, s * 0.55, s * 0.4, 0, 0, Math.PI * 2); ctx.fillStyle = '#7ccf68'; ctx.fill();
        Art.circle(x - s * 0.18, y - s * 0.04, s * 0.12, '#fff');
        Art.circle(x + s * 0.18, y - s * 0.04, s * 0.12, '#fff');
        Art.circle(x - s * 0.18, y - s * 0.04, s * 0.06, PAL.ink);
        Art.circle(x + s * 0.18, y - s * 0.04, s * 0.06, PAL.ink);
        Art.limb(x - s * 0.5, y + s * 0.05, 2.6, s * 0.25, s * 0.07, '#5cb85c');
        Art.limb(x + s * 0.5, y + s * 0.05, 0.54, s * 0.25, s * 0.07, '#5cb85c');
        Art.circle(x - s * 0.38, y + s * 0.28, s * 0.06, '#5cb85c');
        Art.circle(x + s * 0.4, y + s * 0.3, s * 0.06, '#5cb85c');
        break;
      case 'migratory':
        ctx.beginPath(); ctx.moveTo(x - s * 0.42, y); ctx.lineTo(x - s * 0.72, y - s * 0.18); ctx.lineTo(x - s * 0.62, y + s * 0.14); ctx.closePath();
        ctx.fillStyle = '#4a6fa5'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(x, y + s * 0.05, s * 0.5, s * 0.2, -0.15, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(x - s * 0.05, y - s * 0.05); ctx.lineTo(x - s * 0.35, y - s * 0.56); ctx.lineTo(x + s * 0.16, y - s * 0.1); ctx.closePath();
        ctx.fillStyle = '#7fa3d4'; ctx.fill();
        Art.circle(x + s * 0.46, y - s * 0.1, s * 0.17, '#4a6fa5');
        ctx.beginPath(); ctx.moveTo(x + s * 0.58, y - s * 0.12); ctx.lineTo(x + s * 0.8, y - s * 0.06); ctx.lineTo(x + s * 0.58, y - s * 0.02); ctx.closePath();
        ctx.fillStyle = PAL.yellow; ctx.fill();
        Art.circle(x + s * 0.5, y - s * 0.13, s * 0.035, PAL.ink);
        break;
      default:
        Art.circle(x, y, s * 0.5, 'rgba(90,70,50,.35)');
        ctx.fillStyle = 'rgba(255,255,255,.8)';
        ctx.font = `bold ${Math.round(s * 0.7)}px sans-serif`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('♪', x, y + s * 0.04);
    }
    if (variant) {
      Art.circle(x + s * 0.64, y + s * 0.56, s * 0.3, PAL.purple);
      ctx.fillStyle = '#fff';
      ctx.font = `bold ${Math.round(s * 0.42)}px sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('2', x + s * 0.64, y + s * 0.58);
    }
  },

  drawMute() {
    const m = this.muteRect();
    const r = Math.min(m.w, m.h) / 2;
    const cx = m.x + m.w / 2, cy = m.y + m.h / 2;
    // 白贴纸圆钮
    ctx.fillStyle = 'rgba(34,26,44,.22)';
    ctx.beginPath(); ctx.arc(cx + 2, cy + 4, r, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, Math.PI * 2);
    ctx.fillStyle = POP.white; ctx.fill();
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = POP.cream; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.moveTo(-r * 0.36, -r * 0.18);
    ctx.lineTo(-r * 0.12, -r * 0.18);
    ctx.lineTo(r * 0.26, -r * 0.42);
    ctx.lineTo(r * 0.26, r * 0.42);
    ctx.lineTo(-r * 0.12, r * 0.18);
    ctx.lineTo(-r * 0.36, r * 0.18);
    ctx.closePath(); ctx.fill();
    if (!Save.data.muted) {
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(r * 0.24, 0, r * 0.42, -0.7, 0.7); ctx.stroke();
    } else {
      ctx.strokeStyle = POP.red; ctx.lineWidth = 4; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-r * 0.56, -r * 0.56); ctx.lineTo(r * 0.56, r * 0.56); ctx.stroke();
    }
    ctx.restore();
  },

  drawFoot() {
    const cleared = LEVELS.filter(l => { const b = Save.bestOf(l.id); return b && b.rating && b.rating !== '再练一次'; }).length;
    const txt = '已通关 ' + cleared + ' / ' + LEVELS.length + ' · 点上方数字切换组';
    Art.text(txt, W / 2, H - Math.max(9, H * 0.032),
      Math.max(9, Math.round(H * 0.022)), 'rgba(34,26,44,.62)',
      { align: 'center', stroke: null, shadow: false, lw: 0, weight: 700 });
    Art.sparkle(W * 0.05, H - Math.max(9, H * 0.032), 6, POP.orange);
    Art.sparkle(W * 0.95, H - Math.max(9, H * 0.032), 6, POP.cyan);
  },
};

Scene.menu = Menu;
