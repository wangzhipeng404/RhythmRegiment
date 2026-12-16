// ============================================================
//  选关主菜单：节奏乐园
//  8 个小游戏卡片（原创图标）+ 段位条 + 节奏点 + 音效开关
// ============================================================

const Menu = {
  cards: [],

  onEnter() { this.rebuildCards(); },

  rebuildCards() {
    this.cards = LEVELS.map(lv => {
      const rect = this.cardRect(lv.index);
      const unlocked = Save.isUnlocked(lv.index);
      const best = Save.bestOf(lv.id);
      return Object.assign({}, lv, { rect, unlocked, best, playable: unlocked && !!lv.impl });
    });
  },

  cardRect(index) {
    const cols = 4, rows = 2;
    const margin = W * 0.05;
    const top = H * 0.32;
    const gap = Math.max(12, H * 0.03);
    const areaH = H * 0.58;
    const cardW = (W - margin * 2 - gap * (cols - 1)) / cols;
    const cardH = (areaH - gap * (rows - 1)) / rows;
    const c = (index - 1) % cols;
    const r = Math.floor((index - 1) / cols);
    return { x: margin + c * (cardW + gap), y: top + r * (cardH + gap), w: cardW, h: cardH };
  },

  muteRect() {
    const s = Math.max(34, H * 0.085);
    return { x: W - s - W * 0.03, y: H * 0.035, w: s, h: s };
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
    for (const c of this.cards) {
      if (c.playable &&
          p.x >= c.rect.x && p.x <= c.rect.x + c.rect.w &&
          p.y >= c.rect.y && p.y <= c.rect.y + c.rect.h) {
        playSfx('ding');
        Scene.set('level', c.id);
        return;
      }
    }
  },

  render() {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    Art.backdrop('#fff3d6', '#ffd9a0', null);
    // 装饰圆点
    for (let i = 0; i < 14; i++) {
      const x = (i * 137) % W, y = (i * 89) % Math.round(H * 0.3);
      Art.circle(x, y, 6 + (i % 3) * 4, 'rgba(255,255,255,.35)');
    }
    this.drawTitle();
    this.drawRank();
    for (const c of this.cards) this.drawCard(c);
    this.drawMute();
    this.drawFoot();
  },

  drawTitle() {
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    const x = W * 0.05, y = H * 0.14;
    ctx.font = `bold ${Math.max(28, Math.round(H * 0.08))}px sans-serif`;
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(120,70,20,.35)';
    ctx.strokeText('节 奏 乐 园', x, y);
    ctx.fillStyle = '#e8503a'; ctx.fillText('节 奏 乐 园', x, y);
    ctx.font = `${Math.max(11, Math.round(H * 0.028))}px sans-serif`;
    ctx.fillStyle = 'rgba(90,60,20,.75)';
    ctx.fillText('RHYTHM COLLECTION · 跟着画面与声音的拍子玩', x, y + Math.max(16, H * 0.04));
  },

  drawRank() {
    const info = Save.rankInfo();
    const bw = W * 0.40, bh = Math.max(30, H * 0.075);
    const x = W * 0.52, y = H * 0.06;
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    roundRect(x, y, bw, bh, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(232,80,58,.4)'; ctx.lineWidth = 1.5;
    roundRect(x, y, bw, bh, 10); ctx.stroke();
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillStyle = '#e8503a';
    ctx.font = `bold ${Math.max(14, Math.round(H * 0.034))}px sans-serif`;
    ctx.fillText('★ ' + info.cur.name, x + 12, y + bh / 2 - 7);
    ctx.fillStyle = 'rgba(90,60,20,.85)';
    ctx.font = `${Math.max(10, Math.round(H * 0.023))}px sans-serif`;
    ctx.fillText(`节奏点 ${Save.data.rankPoints}`, x + 12, y + bh / 2 + 10);
    const px = x + bw * 0.42, pw = bw * 0.54, ph = 6, py = y + bh / 2 - ph / 2;
    ctx.fillStyle = 'rgba(90,60,20,.15)';
    roundRect(px, py, pw, ph, ph / 2); ctx.fill();
    ctx.fillStyle = '#5cb85c';
    roundRect(px, py, Math.max(ph, pw * Math.max(0, Math.min(1, info.pct))), ph, ph / 2); ctx.fill();
    ctx.fillStyle = 'rgba(90,60,20,.7)';
    ctx.font = `${Math.max(9, Math.round(H * 0.019))}px sans-serif`;
    ctx.textAlign = 'right';
    ctx.fillText(info.next ? `距${info.next.name} ${Math.round(info.pct * 100)}%` : '已达最高段位', x + bw - 10, y + bh / 2 + 12);
    ctx.textAlign = 'left';
  },

  drawCard(c) {
    const r = c.rect;
    ctx.save();
    if (c.playable) {
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill();
      ctx.strokeStyle = 'rgba(232,80,58,.5)'; ctx.lineWidth = 2;
      roundRect(r.x, r.y, r.w, r.h, 14); ctx.stroke();
    } else {
      ctx.fillStyle = 'rgba(120,100,80,.25)';
      roundRect(r.x, r.y, r.w, r.h, 14); ctx.fill();
    }
    const cx = r.x + r.w / 2;
    const iconY = r.y + r.h * 0.36;
    const s = Math.min(r.w, r.h) * 0.30;
    ctx.globalAlpha = c.playable ? 1 : 0.35;
    this.drawIcon(c.id, cx, iconY, s);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = c.playable ? '#5a3c14' : 'rgba(90,70,50,.5)';
    ctx.font = `bold ${Math.max(13, Math.round(H * 0.032))}px sans-serif`;
    ctx.fillText(c.name, cx, r.y + r.h * 0.70);
    if (c.playable) {
      // 评级星
      const stars = c.best ? (c.best.rating === '完美演出' ? 3 : c.best.rating === '合格通过' ? 2 : 1) : 0;
      for (let i = 0; i < 3; i++) {
        Art.star(cx + (i - 1) * s * 0.5, r.y + r.h * 0.86, s * 0.18, i < stars ? '#ffcf3f' : 'rgba(90,60,20,.15)');
      }
      if (c.best && c.best.score > 0) {
        ctx.fillStyle = 'rgba(90,60,20,.6)';
        ctx.font = `${Math.max(9, Math.round(H * 0.02))}px sans-serif`;
        ctx.textAlign = 'right';
        ctx.fillText(String(c.best.score), r.x + r.w - 8, r.y + 12);
        ctx.textAlign = 'center';
      }
    } else {
      // 锁
      const ly = r.y + r.h * 0.86;
      ctx.strokeStyle = 'rgba(90,70,50,.6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, ly - s * 0.12, s * 0.14, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = 'rgba(90,70,50,.6)';
      roundRect(cx - s * 0.2, ly - s * 0.12, s * 0.4, s * 0.3, 3); ctx.fill();
    }
    // 序号
    ctx.fillStyle = c.playable ? '#e8503a' : 'rgba(90,70,50,.4)';
    ctx.beginPath(); ctx.arc(r.x + 14, r.y + 14, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif';
    ctx.fillText(String(c.index), r.x + 14, r.y + 15);
    ctx.restore();
  },

  drawIcon(id, x, y, s) {
    switch (id) {
      case 'karate':
        Art.circle(x, y, s * 0.7, PAL.gi);
        Art.rect(x - s * 0.7, y + s * 0.1, s * 1.4, s * 0.16, PAL.belt);
        Art.circle(x + s * 0.5, y - s * 0.3, s * 0.28, PAL.skin);
        break;
      case 'clappy':
        Art.circle(x - s * 0.5, y, s * 0.3, PAL.red);
        Art.circle(x, y - s * 0.2, s * 0.3, PAL.green);
        Art.circle(x + s * 0.5, y, s * 0.3, PAL.yellow);
        Art.circle(x, y + s * 0.35, s * 0.16, PAL.white);
        break;
      case 'spirits':
        Art.circle(x, y - s * 0.15, s * 0.5, '#b9a0e8');
        Art.rrect(x - s * 0.5, y - s * 0.15, s, s * 0.6, 4, '#b9a0e8');
        Art.face(x, y - s * 0.15, s * 0.5, 'flat');
        break;
      case 'tweezers':
        Art.circle(x, y, s * 0.6, PAL.skin);
        Art.limb(x, y - s * 0.6, -1.2, s * 0.35, 3, '#5a3a2a');
        Art.limb(x + s * 0.2, y - s * 0.8, 0.5, s * 0.4, 3, '#9aa0a6');
        Art.limb(x + s * 0.2, y - s * 0.8, 0.9, s * 0.4, 3, '#9aa0a6');
        break;
      case 'glee':
        Art.circle(x - s * 0.2, y + s * 0.3, s * 0.22, PAL.purple);
        Art.rect(x - s * 0.02, y - s * 0.6, s * 0.08, s * 0.9, PAL.purple);
        Art.rect(x - s * 0.02, y - s * 0.6, s * 0.5, s * 0.14, PAL.purple);
        break;
      case 'fillbots':
        Art.rrect(x - s * 0.5, y - s * 0.5, s, s, 6, '#9aa0a6');
        Art.circle(x - s * 0.2, y - s * 0.2, s * 0.12, PAL.yellow);
        Art.circle(x + s * 0.2, y - s * 0.2, s * 0.12, PAL.yellow);
        Art.rect(x - s * 0.3, y + s * 0.1, s * 0.6, s * 0.16, PAL.green);
        break;
      case 'lockstep':
        Art.rrect(x - s * 0.55, y - s * 0.1, s * 0.4, s * 0.6, 6, PAL.green);
        Art.rrect(x + s * 0.15, y - s * 0.4, s * 0.4, s * 0.6, 6, PAL.yellow);
        break;
      case 'munchy':
        Art.circle(x, y, s * 0.55, '#f8f0e0');
        Art.circle(x, y - s * 0.15, s * 0.3, '#e8b0a0');
        Art.circle(x - s * 0.5, y + s * 0.4, s * 0.2, '#e08030');
        break;
      default:
        Art.circle(x, y, s * 0.5, PAL.blue);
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
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(90,60,20,.55)';
    ctx.font = `${Math.max(10, Math.round(H * 0.022))}px sans-serif`;
    ctx.fillText('看准画面、听准声音 · 通过一关解锁下一关', W / 2, H - H * 0.02);
  },
};

Scene.menu = Menu;