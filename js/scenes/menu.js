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
    switch (lv.id) {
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
      default:
        if (lv.remix) {
          Art.star(x, y, s * 0.6, PAL.purple);
          Art.circle(x, y, s * 0.22, '#fff');
        } else {
          Art.circle(x, y, s * 0.5, 'rgba(90,70,50,.35)');
          ctx.fillStyle = 'rgba(255,255,255,.8)';
          ctx.font = `bold ${Math.round(s * 0.7)}px sans-serif`;
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText('♪', x, y + s * 0.04);
        }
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