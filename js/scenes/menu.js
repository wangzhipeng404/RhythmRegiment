// ============================================================
//  主菜单：训练场
//  科目卡墙 + 军衔条 + 军功点 + 音效开关；已实装关卡可进入
// ============================================================

const Menu = {
  bgImg: null,
  heroImg: null,
  cards: [],

  onEnter() {
    this.loadImages();
    this.rebuildCards();
  },

  loadImages() {
    if (!this.bgImg) {
      const im = wx.createImage();
      im.src = 'images/menu_bg.png';
      im.onload = () => { this.bgImg = im; };
      im.onerror = () => { this.bgImg = null; };
    }
    if (!this.heroImg) {
      const im = wx.createImage();
      im.src = 'images/menu_hero.png';
      im.onload = () => { this.heroImg = im; };
      im.onerror = () => { this.heroImg = null; };
    }
  },

  rebuildCards() {
    this.cards = LEVELS.map(lv => {
      const rect = this.cardRect(lv.index);
      const unlocked = Save.isUnlocked(lv.index);
      const hasImpl = !!lv.impl;
      const best = Save.bestOf(lv.id);
      return Object.assign({}, lv, {
        rect, unlocked, hasImpl, best,
        playable: unlocked && hasImpl,
      });
    });
  },

  cardRect(index) {
    const cols = 2, rows = 4;
    const margin = W * 0.06;
    const top = H * 0.34;
    const gap = Math.max(14, H * 0.035);
    const areaH = H * 0.56;
    const cardW = (W - margin * 2 - gap * (cols - 1)) / cols;
    const cardH = (areaH - gap * (rows - 1)) / rows;
    const r = (index - 1) % rows;
    const c = Math.floor((index - 1) / rows);
    return {
      x: margin + c * (cardW + gap),
      y: top + r * (cardH + gap),
      w: cardW, h: cardH,
    };
  },

  muteRect() {
    const s = Math.max(34, H * 0.085);
    return { x: W - s - W * 0.03, y: H * 0.035, w: s, h: s };
  },

  onInput(p) {
    // 音效开关
    const m = this.muteRect();
    if (p.x >= m.x && p.x <= m.x + m.w && p.y >= m.y && p.y <= m.y + m.h) {
      Save.data.muted = !Save.data.muted;
      setAudioMuted(Save.data.muted);
      Save.persist();
      return;
    }
    // 科目卡
    for (const c of this.cards) {
      if (c.playable &&
          p.x >= c.rect.x && p.x <= c.rect.x + c.rect.w &&
          p.y >= c.rect.y && p.y <= c.rect.y + c.rect.h) {
        playSfx('shout3');
        Scene.set('level', c.id);
        return;
      }
    }
  },

  render() {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    this.drawBackground();
    this.drawTitle();
    this.drawRank();
    this.drawCards();
    this.drawMute();
    this.drawFoot();
  },

  drawBackground() {
    if (this.bgImg) {
      const img = this.bgImg;
      const iw = img.width || W, ih = img.height || H;
      const scale = Math.max(W / iw, H / ih);
      const dw = iw * scale, dh = ih * scale;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      // 压一层暗角，保证文字可读
      ctx.fillStyle = 'rgba(10,16,8,.30)';
      ctx.fillRect(0, 0, W, H);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#16261a'); g.addColorStop(1, '#0b130c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
  },

  drawTitle() {
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const x = W * 0.06, y = H * 0.13;
    ctx.font = `bold ${Math.max(30, Math.round(H * 0.085))}px sans-serif`;
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,.55)';
    ctx.strokeText('军 训 节 奏', x, y);
    ctx.fillStyle = '#ffe9a8'; ctx.fillText('军 训 节 奏', x, y);
    ctx.font = `${Math.max(12, Math.round(H * 0.03))}px sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.fillText('训 练 场', x, y + Math.max(18, H * 0.045));
  },

  drawRank() {
    const info = Save.rankInfo();
    const bw = W * 0.40, bh = Math.max(30, H * 0.075);
    const x = W * 0.06, y = H * 0.19;
    ctx.fillStyle = 'rgba(8,14,8,.55)';
    roundRect(x, y, bw, bh, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(255,215,110,.5)'; ctx.lineWidth = 1.5;
    roundRect(x, y, bw, bh, 10); ctx.stroke();

    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffe066';
    ctx.font = `bold ${Math.max(15, Math.round(H * 0.036))}px sans-serif`;
    ctx.fillText('★ ' + info.cur.name, x + 14, y + bh / 2 - 6);

    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.font = `${Math.max(11, Math.round(H * 0.024))}px sans-serif`;
    ctx.fillText(`军功 ${Save.data.rankPoints}`, x + 14, y + bh / 2 + 11);

    // 进度条
    const px = x + bw * 0.42, pw = bw * 0.54, ph = 6, py = y + bh / 2 - ph / 2;
    ctx.fillStyle = 'rgba(255,255,255,.18)';
    roundRect(px, py, pw, ph, ph / 2); ctx.fill();
    ctx.fillStyle = '#8fd14f';
    roundRect(px, py, Math.max(ph, pw * Math.max(0, Math.min(1, info.pct))), ph, ph / 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    ctx.font = `${Math.max(10, Math.round(H * 0.02))}px sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(info.next ? `距${info.next.name} ${Math.round(info.pct * 100)}%` : '已达最高军衔', x + bw - 10, y + bh / 2 + 12);
    ctx.textAlign = 'left';
  },

  drawCards() {
    for (const c of this.cards) this.drawCard(c);
    // 士兵立绘（右侧）
    this.drawHero();
  },

  drawHero() {
    if (!this.heroImg) return;
    const img = this.heroImg;
    const targetH = H * 0.52;
    const ratio = (img.width || 1) / (img.height || 1);
    const th = targetH, tw = th * ratio;
    const x = W - tw * 0.62, y = H * 0.50;
    ctx.save();
    ctx.globalAlpha = 0.96;
    ctx.drawImage(img, x, y, tw, th);
    ctx.restore();
  },

  drawCard(c) {
    const r = c.rect;
    ctx.save();
    if (!c.playable) {
      ctx.fillStyle = 'rgba(20,28,20,.62)';
      roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill();
      ctx.strokeStyle = 'rgba(150,170,130,.25)'; ctx.lineWidth = 1.5;
      roundRect(r.x, r.y, r.w, r.h, 14); ctx.stroke();
    } else {
      const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + r.h);
      g.addColorStop(0, 'rgba(70,96,46,.92)'); g.addColorStop(1, 'rgba(40,58,28,.94)');
      ctx.fillStyle = g;
      roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill();
      ctx.strokeStyle = 'rgba(255,220,120,.55)'; ctx.lineWidth = 2;
      roundRect(r.x, r.y, r.w, r.h, 14); ctx.stroke();
    }

    const pad = 14;
    const cy = r.y + r.h / 2;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';

    if (c.hasImpl) {
      // 编号章
      ctx.beginPath(); ctx.arc(r.x + pad + 14, cy, 15, 0, Math.PI * 2);
      ctx.fillStyle = c.playable ? 'rgba(255,224,102,.9)' : 'rgba(180,180,180,.5)';
      ctx.fill();
      ctx.fillStyle = '#243018';
      ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(c.index), r.x + pad + 14, cy + 1);
      ctx.textAlign = 'left';

      ctx.fillStyle = c.playable ? '#f4f8e8' : 'rgba(220,228,205,.6)';
      ctx.font = `bold ${Math.max(17, Math.round(H * 0.042))}px sans-serif`;
      ctx.fillText(c.name, r.x + pad + 40, cy - 14);

      ctx.fillStyle = c.playable ? 'rgba(255,255,255,.72)' : 'rgba(220,228,205,.4)';
      ctx.font = `${Math.max(10, Math.round(H * 0.024))}px sans-serif`;
      this.wrapText(c.desc, r.x + pad + 40, cy + 6, r.w - pad * 2 - 40, 16, 2);

      if (c.best && c.best.score > 0) {
        ctx.fillStyle = '#ffe066';
        ctx.font = `bold ${Math.max(11, Math.round(H * 0.026))}px sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillText(`最佳 ${c.best.score}`, r.x + r.w - pad, r.y + pad + 8);
        ctx.textAlign = 'left';
      }

      if (c.playable) {
        ctx.fillStyle = 'rgba(255,224,102,.9)';
        ctx.font = `${Math.max(10, Math.round(H * 0.024))}px sans-serif`;
        ctx.fillText('点 击 开 练', r.x + pad, r.y + r.h - pad - 6);
      }
    } else {
      // 未实装科目：显示“训练中”
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(200,210,180,.55)';
      ctx.font = `bold ${Math.max(15, Math.round(H * 0.036))}px sans-serif`;
      ctx.fillText(c.name, r.x + r.w / 2, cy - 12);
      ctx.font = `${Math.max(11, Math.round(H * 0.026))}px sans-serif`;
      ctx.fillStyle = 'rgba(200,210,180,.4)';
      ctx.fillText('训 练 中', r.x + r.w / 2, cy + 14);
      ctx.textAlign = 'left';
    }
    ctx.restore();
  },

  wrapText(text, x, y, maxW, lineH, maxLines) {
    let line = '', ly = y, lines = 0;
    for (const ch of text) {
      if (ctx.measureText(line + ch).width > maxW) {
        if (lines < maxLines - 1) {
          ctx.fillText(line, x, ly);
          ly += lineH; lines++;
          line = ch;
        } else {
          line += ch;
        }
      } else {
        line += ch;
      }
    }
    if (lines < maxLines) ctx.fillText(line, x, ly);
  },

  drawMute() {
    const m = this.muteRect();
    const r = Math.min(m.w, m.h) / 2;
    const cx = m.x + m.w / 2, cy = m.y + m.h / 2;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(8,14,8,.5)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.5; ctx.stroke();
    // 喇叭
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.beginPath();
    ctx.moveTo(-r * 0.35, -r * 0.18);
    ctx.lineTo(-r * 0.1, -r * 0.18);
    ctx.lineTo(r * 0.28, -r * 0.42);
    ctx.lineTo(r * 0.28, r * 0.42);
    ctx.lineTo(-r * 0.1, r * 0.18);
    ctx.lineTo(-r * 0.35, r * 0.18);
    ctx.closePath(); ctx.fill();
    if (!Save.data.muted) {
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(r * 0.28, 0, r * 0.42, -0.7, 0.7); ctx.stroke();
    } else {
      ctx.strokeStyle = '#ff7a7a'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-r * 0.6, -r * 0.6); ctx.lineTo(r * 0.6, r * 0.6); ctx.stroke();
    }
    ctx.restore();
  },

  drawFoot() {
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(255,255,255,.4)';
    ctx.font = `${Math.max(10, Math.round(H * 0.022))}px sans-serif`;
    ctx.fillText('跟随口号节奏 · 一 二 三 四 · 通过科目即可解锁下一项训练', W / 2, H - H * 0.02);
  },
};

Scene.menu = Menu;
