// ============================================================
//  启动加载页
//  进入游戏先在这里预加载 3D 场馆与 GLB，进度到 100% 自动进入关卡
//  军衔信息不在这一页展示（放到关卡暂停画面）
// ============================================================

const Menu = {
  bgImg: null,
  _warmed: false,
  _wait: 0,
  _booted: false,        // 首次启动：加载完直接进关卡
  _readyToStart: false,  // 从关卡返回：停在训练场等点击

  onEnter() {
    this.loadImages();
    this._warmed = false;
    this._wait = 0;
    this._readyToStart = !!this._booted;
    // 预加载 3D 场馆与 GLB：加载完直接进游戏，中间不再停顿
    if (globalThis.Stage3D) {
      try {
        Stage3D.ensure({ count: 5, playerAnim: 'Walk', npcAnim: 'Walk' });
      } catch (e) {
        console.warn('[Loading] 3D 预加载异常，回退 2D', e);
        Stage3D.available = false;
      }
    }
  },

  update(dt) {
    if (this.loading()) { this._wait = 0; return; }
    // 就绪后先渲染一帧：触发挥着色器编译检查，失败会自动回退 2D
    if (globalThis.Stage3D && Stage3D.available && Stage3D.ready && !this._warmed) {
      this._warmed = true;
      Stage3D.render();
    }
    if (this._readyToStart) return;
    this._wait += dt || 0.016;
    if (this._wait >= 0.45) this.start();
  },

  start() {
    const lv = LEVELS[0];
    if (!lv || !lv.impl) return;
    this._booted = true;
    Scene.set('level', lv.id);
  },

  loading() {
    return !!(globalThis.Stage3D && Stage3D.available && !Stage3D.ready);
  },

  progress() {
    return globalThis.Stage3D && Stage3D.progress ? Stage3D.progress() : 1;
  },

  loadImages() {
    if (!this.bgImg) {
      const im = wx.createImage();
      // 小游戏走远程，背景图不占代码包；加载失败就退回纯色渐变
      im.src = assetUrl('images/field_bg.png');
      im.onload = () => { this.bgImg = im; };
      im.onerror = () => { this.bgImg = null; };
    }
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
      return;
    }
    if (this._readyToStart && !this.loading()) this.start();
  },

  render() {
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, W, H);
    this.drawBackground();
    this.drawTitle();
    this.drawLoading();
    if (this._readyToStart && !this.loading()) this.drawStart();
    this.drawMute();
  },

  drawBackground() {
    if (this.bgImg) {
      const img = this.bgImg;
      const iw = img.width || W, ih = img.height || H;
      const scale = Math.max(W / iw, H / ih);
      const dw = iw * scale, dh = ih * scale;
      ctx.drawImage(img, (W - dw) / 2, (H - dh) / 2, dw, dh);
      ctx.fillStyle = 'rgba(10,16,8,.42)';
      ctx.fillRect(0, 0, W, H);
    } else {
      const g = ctx.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#16261a'); g.addColorStop(1, '#0b130c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
  },

  drawTitle() {
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    const y = H * 0.30;
    ctx.font = `bold ${Math.max(34, Math.round(H * 0.10))}px sans-serif`;
    ctx.lineWidth = 9; ctx.strokeStyle = 'rgba(0,0,0,.6)';
    ctx.strokeText('节 奏 天 团', W / 2, y);
    ctx.fillStyle = '#ffe9a8'; ctx.fillText('节 奏 天 团', W / 2, y);
    ctx.font = `${Math.max(13, Math.round(H * 0.032))}px sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    ctx.fillText('综 合 行 军 · 训 练 场', W / 2, y + Math.max(22, H * 0.055));
  },

  drawLoading() {
    const loading = this.loading();
    const pct = loading ? Math.max(0, Math.min(1, this.progress())) : 1;
    const bw = W * 0.56, bh = Math.max(10, H * 0.022);
    const bx = (W - bw) / 2, by = H * 0.56;

    // 槽
    ctx.fillStyle = 'rgba(255,255,255,.14)';
    roundRect(bx, by, bw, bh, bh / 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1;
    roundRect(bx, by, bw, bh, bh / 2); ctx.stroke();

    // 进度
    if (pct > 0) {
      const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      g.addColorStop(0, '#6fae3a'); g.addColorStop(1, '#c8e06a');
      ctx.fillStyle = g;
      roundRect(bx, by, Math.max(bh, bw * pct), bh, bh / 2); ctx.fill();
    }

    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = 'rgba(235,245,220,.9)';
    ctx.font = `${Math.max(12, Math.round(H * 0.028))}px sans-serif`;
    const tip = loading ? '正 在 布 置 训 练 场 …'
      : (this._readyToStart ? '训 练 场 已 就 绪' : '准 备 就 绪 ， 正 在 进 入 …');
    ctx.fillText(tip, W / 2, by - Math.max(16, H * 0.04));

    ctx.fillStyle = '#ffe066';
    ctx.font = `bold ${Math.max(16, Math.round(H * 0.04))}px sans-serif`;
    ctx.fillText(Math.round(pct * 100) + '%', W / 2, by + bh + Math.max(22, H * 0.055));
  },

  drawStart() {
    const pulse = 0.5 + 0.5 * Math.sin(nowSec() * 3);
    const bw = Math.max(220, W * 0.46), bh = Math.max(48, H * 0.115);
    const x = (W - bw) / 2, y = H * 0.72;
    ctx.save();
    ctx.globalAlpha = 0.22 + 0.22 * pulse;
    ctx.fillStyle = '#9acd32';
    roundRect(x - 6, y - 6, bw + 12, bh + 12, (bh + 12) / 2); ctx.fill();
    ctx.globalAlpha = 1;
    const g = ctx.createLinearGradient(x, 0, x + bw, 0);
    g.addColorStop(0, '#6fae3a'); g.addColorStop(1, '#c8e06a');
    ctx.fillStyle = g;
    roundRect(x, y, bw, bh, bh / 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2;
    roundRect(x, y, bw, bh, bh / 2); ctx.stroke();
    ctx.fillStyle = '#12200f';
    ctx.font = `bold ${Math.max(18, Math.round(bh * 0.42))}px sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('开 始 训 练', x + bw / 2, y + bh / 2 + 1);
    ctx.restore();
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
};

Scene.menu = Menu;
