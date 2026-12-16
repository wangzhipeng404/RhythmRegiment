// ============================================================
//  选关主菜单：按《奇迹之星》16 组 × 5 关结构
//  上方组号导航（1~16），下方当前组 5 张关卡卡片
// ============================================================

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

  render() {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    Art.backdrop('#fff3d6', '#ffd9a0', null);
    for (let i = 0; i < 14; i++) {
      const x = (i * 137) % W, y = (i * 89) % Math.round(H * 0.22);
      Art.circle(x, y, 6 + (i % 3) * 4, 'rgba(255,255,255,.35)');
    }
    this.drawTitle();
    this.drawRank();
    this.drawChips();
    this.drawWorldLabel();
    for (const c of this.cards) this.drawCard(c);
    this.drawMute();
    this.drawFoot();
  },

  drawTitle() {
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const x = W * 0.05, y = H * 0.13;
    ctx.font = `bold ${Math.max(24, Math.round(H * 0.068))}px sans-serif`;
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(120,70,20,.22)';
    ctx.strokeText('奇迹之星 · 节奏乐园', x, y);
    ctx.fillStyle = '#e8503a'; ctx.fillText('奇迹之星 · 节奏乐园', x, y);
    ctx.font = `${Math.max(10, Math.round(H * 0.025))}px sans-serif`;
    ctx.fillStyle = 'rgba(90,60,20,.75)';
    ctx.fillText('按《节奏天国 奇迹之星》80 关结构复刻 · 美术与音乐全部原创', x, y + Math.max(14, H * 0.035));
  },

  drawRank() {
    const info = Save.rankInfo();
    const bw = W * 0.30, bh = Math.max(30, H * 0.075);
    const x = W * 0.62, y = H * 0.055;
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    roundRect(x, y, bw, bh, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(232,80,58,.4)'; ctx.lineWidth = 1.5;
    roundRect(x, y, bw, bh, 10); ctx.stroke();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillStyle = '#e8503a';
    ctx.font = `bold ${Math.max(13, Math.round(H * 0.032))}px sans-serif`;
    ctx.fillText('★ ' + info.cur.name, x + 12, y + bh / 2 - 7);
    ctx.fillStyle = 'rgba(90,60,20,.85)';
    ctx.font = `${Math.max(10, Math.round(H * 0.022))}px sans-serif`;
    ctx.fillText(`节奏点 ${Save.data.rankPoints}`, x + 12, y + bh / 2 + 10);
    const px = x + bw * 0.44, pw = bw * 0.52, ph = 6, py = y + bh / 2 - ph / 2;
    ctx.fillStyle = 'rgba(90,60,20,.15)';
    roundRect(px, py, pw, ph, ph / 2); ctx.fill();
    ctx.fillStyle = '#5cb85c';
    roundRect(px, py, Math.max(ph, pw * Math.max(0, Math.min(1, info.pct))), ph, ph / 2); ctx.fill();
    ctx.fillStyle = 'rgba(90,60,20,.7)';
    ctx.font = `${Math.max(9, Math.round(H * 0.018))}px sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(info.next ? `距${info.next.name} ${Math.round(info.pct * 100)}%` : '已达最高段位', x + bw - 10, y + bh / 2 + 12);
    ctx.textAlign = 'left';
  },

  drawChips() {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const c of this.chips) {
      const on = c.world === this.world;
      const stages = levelsOfWorld(c.world);
      const done = stages.filter(s => { const b = Save.bestOf(s.id); return b && b.rating && b.rating !== '再练一次'; }).length;
      ctx.fillStyle = on ? '#e8503a' : (done === stages.length ? 'rgba(92,184,92,.85)' : 'rgba(255,255,255,.8)');
      roundRect(c.x, c.y, c.w, c.h, 8); ctx.fill();
      ctx.fillStyle = on ? '#fff' : '#5a3c14';
      ctx.font = `bold ${Math.max(11, Math.round(c.h * 0.46))}px sans-serif`;
      ctx.fillText(String(c.world), c.x + c.w / 2, c.y + c.h / 2 + 1);
    }
  },

  drawWorldLabel() {
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#5a3c14';
    ctx.font = `bold ${Math.max(14, Math.round(H * 0.036))}px sans-serif`;
    ctx.fillText(`第 ${this.world} 组`, W * 0.05, H * 0.325);
    ctx.fillStyle = 'rgba(90,60,20,.6)';
    ctx.font = `${Math.max(10, Math.round(H * 0.024))}px sans-serif`;
    ctx.fillText(this.world === 16 ? 'REMIX 16~20 · 前面所有节奏型的总混演' : '4 个小游戏 + 1 个 REMIX', W * 0.05 + Math.max(70, W * 0.085), H * 0.325);
  },

  drawCard(c) {
    const r = c.rect, lv = c.lv;
    const ready = c.unlocked && !!lv.impl;
    const locked = !c.unlocked;
    ctx.save();
    ctx.fillStyle = ready ? 'rgba(255,255,255,.94)' : 'rgba(120,100,80,.22)';
    roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill();
    if (ready) {
      ctx.strokeStyle = lv.remix ? 'rgba(155,107,217,.7)' : 'rgba(232,80,58,.5)';
      ctx.lineWidth = 2;
      roundRect(r.x, r.y, r.w, r.h, 14); ctx.stroke();
    }
    const cx = r.x + r.w / 2;
    const s = Math.min(r.w, r.h) * 0.30;
    ctx.globalAlpha = ready ? 1 : 0.4;
    this.drawIcon(lv, cx, r.y + r.h * 0.30, s);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    // 编号
    ctx.fillStyle = ready ? '#e8503a' : 'rgba(90,70,50,.55)';
    ctx.font = `bold ${Math.max(11, Math.round(H * 0.026))}px sans-serif`;
    ctx.fillText(`${lv.world}-${lv.stage}`, cx, r.y + r.h * 0.50);
    // 名称
    ctx.fillStyle = ready ? '#5a3c14' : 'rgba(90,70,50,.6)';
    ctx.font = `bold ${Math.max(12, Math.round(H * 0.030))}px sans-serif`;
    ctx.fillText(lv.name, cx, r.y + r.h * 0.60);
    if (lv.en) {
      ctx.fillStyle = 'rgba(90,60,20,.5)';
      ctx.font = `${Math.max(8, Math.round(H * 0.018))}px sans-serif`;
      ctx.fillText(lv.en, cx, r.y + r.h * 0.67);
    }
    if (ready) {
      const stars = c.best ? (c.best.rating === '完美演出' ? 3 : c.best.rating === '合格通过' ? 2 : 1) : 0;
      for (let i = 0; i < 3; i++) {
        Art.star(cx + (i - 1) * s * 0.5, r.y + r.h * 0.80, s * 0.20, i < stars ? '#ffcf3f' : 'rgba(90,60,20,.15)');
      }
      if (c.best && c.best.score > 0) {
        ctx.fillStyle = 'rgba(90,60,20,.6)';
        ctx.font = `${Math.max(9, Math.round(H * 0.02))}px sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillText(String(c.best.score), r.x + r.w - 8, r.y + 12);
        ctx.textAlign = 'center';
      }
    } else {
      ctx.fillStyle = 'rgba(90,70,50,.7)';
      ctx.font = `${Math.max(10, Math.round(H * 0.024))}px sans-serif`;
      ctx.fillText(locked ? '未解锁' : '制作中', cx, r.y + r.h * 0.80);
      if (locked) {
        const ly = r.y + r.h * 0.90;
        ctx.strokeStyle = 'rgba(90,70,50,.6)'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(cx, ly - s * 0.12, s * 0.14, Math.PI, 0); ctx.stroke();
        ctx.fillStyle = 'rgba(90,70,50,.6)';
        roundRect(cx - s * 0.2, ly - s * 0.12, s * 0.4, s * 0.3, 3); ctx.fill();
      }
    }
    ctx.restore();
  },

  drawIcon(lv, x, y, s) {
    if (lv.remix) {
      Art.star(x, y, s * 0.62, PAL.purple);
      Art.circle(x, y, s * 0.22, '#fff');
      return;
    }
    // 变奏关复用原版图标，右下角叠加紫色「2」角标
    const variant = /2$/.test(lv.id);
    const base = variant ? lv.id.slice(0, -1) : lv.id;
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
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fill();
    ctx.strokeStyle = 'rgba(232,80,58,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = '#5a3c14';
    ctx.beginPath();
    ctx.moveTo(-r * 0.35, -r * 0.18);
    ctx.lineTo(-r * 0.1, -r * 0.18);
    ctx.lineTo(r * 0.28, -r * 0.42);
    ctx.lineTo(r * 0.28, r * 0.42);
    ctx.lineTo(-r * 0.1, r * 0.18);
    ctx.lineTo(-r * 0.35, r * 0.18);
    ctx.closePath(); ctx.fill();
    if (!Save.data.muted) {
      ctx.strokeStyle = '#5a3c14'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(r * 0.28, 0, r * 0.42, -0.7, 0.7); ctx.stroke();
    } else {
      ctx.strokeStyle = '#e8503a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.6); ctx.lineTo(r * 0.6, r * 0.6); ctx.stroke();
    }
    ctx.restore();
  },

  drawFoot() {
    const cleared = LEVELS.filter(l => { const b = Save.bestOf(l.id); return b && b.rating && b.rating !== '再练一次'; }).length;
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(90,60,20,.55)';
    ctx.font = `${Math.max(10, Math.round(H * 0.022))}px sans-serif`;
    ctx.fillText(`已通关 ${cleared} / ${LEVELS.length} · 通过一关解锁下一关 · 点上方数字切换组`, W / 2, H - H * 0.02);
  },
};

Scene.menu = Menu;