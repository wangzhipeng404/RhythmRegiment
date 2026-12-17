// ============================================================
//  原创卡通美术引擎（粗描边 + 体积高光 + 层次场景）
//  全部用 canvas 程序绘制，无任何第三方图片素材。
// ============================================================

const PAL = {
  bg1: '#ffd9a0', bg2: '#ff9a6b',
  ink: '#23212b',
  white: '#ffffff',
  red: '#e8503a',
  yellow: '#ffcf3f',
  green: '#5cb85c',
  blue: '#4a90d9',
  purple: '#9b6bd9',
  pink: '#ff8fb1',
  skin: '#f6c9a0',
  gi: '#f4f4f0',
  belt: '#2b2b33',
};
const INK = PAL.ink;
globalThis.INK = INK;

// 节奏天国式 UI 色板：高饱和撞色 + 米白纸面
const POP = {
  ink: '#221a2c',
  paper: '#fff7e0',
  cream: '#fff0c8',
  white: '#ffffff',
  yellow: '#ffd23f',
  gold: '#ffb300',
  orange: '#ff8a1e',
  red: '#ff4d3d',
  pink: '#ff87b5',
  cyan: '#2ecbe0',
  blue: '#3d7bf7',
  purple: '#a06be0',
  green: '#57c84d',
  sky: '#bfefff',
};
globalThis.POP = POP;

// ---- 颜色小工具 ----
const _NAMED = { white: [255, 255, 255], black: [0, 0, 0], red: [232, 80, 58], yellow: [255, 207, 63], green: [92, 184, 92], blue: [74, 144, 217], transparent: null };
function _rgb(c) {
  if (typeof c !== 'string') return null;
  c = c.trim().toLowerCase();
  if (_NAMED[c] !== undefined) return _NAMED[c];
  if (c[0] !== '#') return null;
  if (c.length === 4) return [parseInt(c[1] + c[1], 16), parseInt(c[2] + c[2], 16), parseInt(c[3] + c[3], 16)];
  if (c.length === 7) return [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];
  return null;
}
function _isSolid(c) { return !!_rgb(c); }
function _clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function _mix(a, b, k) {
  const A = _rgb(a) || [0, 0, 0], B = _rgb(b) || [0, 0, 0];
  const r = Math.round(A[0] + (B[0] - A[0]) * k), g = Math.round(A[1] + (B[1] - A[1]) * k), bl = Math.round(A[2] + (B[2] - A[2]) * k);
  return `rgb(${r},${g},${bl})`;
}
function _shade(c, k) { return k >= 0 ? _mix(c, '#ffffff', k) : _mix(c, '#000000', -k); }
function _lum(c) {
  const p = _rgb(c); if (!p) return 0.6;
  return (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]) / 255;
}
function _hsl(c) {
  const p = _rgb(c); if (!p) return { h: 0, s: 0, l: 0.6 };
  const r = p[0] / 255, g = p[1] / 255, b = p[2] / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  let h = 0, s = 0;
  if (mx !== mn) {
    const d = mx - mn;
    s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (mx === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  return { h, s, l };
}
function _hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const _TAU = Math.PI * 2;

const Art = {
  mix: _mix, shade: _shade, lum: _lum,

  circle(x, y, r, fill) {
    if (r <= 0) return;
    ctx.beginPath(); ctx.arc(x, y, r, 0, _TAU);
    ctx.fillStyle = fill; ctx.fill();
    if (_isSolid(fill) && r >= 9) {
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, r, 0, _TAU); ctx.clip();
      if (r >= 14) {
        // 顶部柔光
        ctx.fillStyle = 'rgba(255,255,255,.22)';
        ctx.beginPath(); ctx.ellipse(x - r * 0.30, y - r * 0.38, r * 0.46, r * 0.28, -0.55, 0, _TAU); ctx.fill();
        // 底部暗面
        ctx.fillStyle = 'rgba(0,0,0,.11)';
        ctx.beginPath(); ctx.arc(x + r * 0.22, y + r * 0.30, r * 0.92, 0, _TAU); ctx.fill();
      }
      ctx.restore();
      ctx.beginPath(); ctx.arc(x, y, r, 0, _TAU);
      ctx.strokeStyle = INK; ctx.lineWidth = _clamp(r * 0.065, 1.7, 3.4); ctx.stroke();
    }
  },

  // 带外描边的立体球（新代码优先用）
  ball(x, y, r, fill, opt) {
    const o = opt || {};
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
    g.addColorStop(0, _shade(fill, 0.38)); g.addColorStop(0.55, fill); g.addColorStop(1, _shade(fill, -0.22));
    ctx.beginPath(); ctx.arc(x, y, r, 0, _TAU); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = o.lw || _clamp(r * 0.08, 2, 4); ctx.stroke();
    if (o.shine !== false) {
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.34, y - r * 0.4, r * 0.24, r * 0.15, -0.6, 0, _TAU); ctx.fill();
    }
  },

  ring(x, y, r, color, w) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, _TAU);
    ctx.strokeStyle = color; ctx.lineWidth = w || 3; ctx.stroke();
  },

  rect(x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); },

  rrect(x, y, w, h, r, fill) {
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.fillStyle = fill; roundRect(x, y, w, h, rr); ctx.fill();
    if (_isSolid(fill) && Math.min(Math.abs(w), Math.abs(h)) >= 16) {
      ctx.save();
      roundRect(x, y, w, h, rr); ctx.clip();
      if (h >= 22) { ctx.fillStyle = 'rgba(255,255,255,.17)'; ctx.fillRect(x, y, w, h * 0.42); }
      ctx.restore();
      roundRect(x, y, w, h, rr);
      ctx.strokeStyle = INK; ctx.lineWidth = _clamp(Math.min(Math.abs(w), Math.abs(h)) * 0.045, 1.8, 3.2); ctx.stroke();
    }
  },

  // 肢体：从 (x,y) 以角度 a 画长 len 粗 w 的圆头线段；粗肢自动带描边
  limb(x, y, a, len, w, color) {
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    ctx.lineCap = 'round';
    if (w >= 7 && _isSolid(color)) {
      ctx.strokeStyle = INK; ctx.lineWidth = w + Math.max(3, w * 0.34);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
    }
    ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.lineCap = 'butt';
  },

  // 卡通人脸：圆点大眼 + 高光 + 腮红 + 表情眉
  face(x, y, r, mood, ink, opt) {
    const c = ink || INK;
    const o = opt || {};
    const ex = r * 0.32, ey = -r * 0.06;
    const look = o.look || 0;
    if (mood === 'ouch') {
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.6, r * 0.11); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - ex - r * .14, y + ey - r * .14); ctx.lineTo(x - ex + r * .14, y + ey + r * .14);
      ctx.moveTo(x - ex + r * .14, y + ey - r * .14); ctx.lineTo(x - ex - r * .14, y + ey + r * .14);
      ctx.moveTo(x + ex - r * .14, y + ey - r * .14); ctx.lineTo(x + ex + r * .14, y + ey + r * .14);
      ctx.moveTo(x + ex + r * .14, y + ey - r * .14); ctx.lineTo(x + ex - r * .14, y + ey + r * .14);
      ctx.stroke(); ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.42, r * 0.18, r * 0.22, 0, 0, _TAU); ctx.fillStyle = c; ctx.fill();
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, r * 0.075); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - ex * 1.35, y - r * .36); ctx.lineTo(x - ex * 0.70, y - r * .30);
      ctx.moveTo(x + ex * 1.35, y - r * .36); ctx.lineTo(x + ex * 0.70, y - r * .30); ctx.stroke(); ctx.lineCap = 'butt';
      // 汗滴
      ctx.fillStyle = '#8fd0ff';
      ctx.beginPath(); ctx.ellipse(x + r * 0.62, y - r * 0.34, r * 0.09, r * 0.14, 0.3, 0, _TAU); ctx.fill();
      return;
    }
    // 眼睛（深色圆点 + 白色高光）
    for (const s of [-1, 1]) {
      const px = x + s * ex + look * r * 0.07, py = y + ey;
      ctx.beginPath(); ctx.ellipse(px, py, r * 0.105, r * 0.145, 0, 0, _TAU);
      ctx.fillStyle = c; ctx.fill();
      ctx.beginPath(); ctx.arc(px - r * 0.032, py - r * 0.05, r * 0.038, 0, _TAU);
      ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill();
    }
    // 腮红
    ctx.fillStyle = 'rgba(255,110,110,.32)';
    ctx.beginPath(); ctx.ellipse(x - r * 0.56, y + r * 0.24, r * 0.15, r * 0.09, 0, 0, _TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + r * 0.56, y + r * 0.24, r * 0.15, r * 0.09, 0, 0, _TAU); ctx.fill();
    // 眉毛
    ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.4, r * 0.075); ctx.lineCap = 'round';
    ctx.beginPath();
    if (mood === 'happy' || mood === 'sing') {
      ctx.moveTo(x - ex * 1.45, y - r * 0.32); ctx.quadraticCurveTo(x - ex * 1.05, y - r * 0.44, x - ex * 0.62, y - r * 0.34);
      ctx.moveTo(x + ex * 1.45, y - r * 0.32); ctx.quadraticCurveTo(x + ex * 1.05, y - r * 0.44, x + ex * 0.62, y - r * 0.34);
    } else {
      ctx.moveTo(x - ex * 1.35, y - r * 0.36); ctx.lineTo(x - ex * 0.68, y - r * 0.36);
      ctx.moveTo(x + ex * 1.35, y - r * 0.36); ctx.lineTo(x + ex * 0.68, y - r * 0.36);
    }
    ctx.stroke();
    // 嘴
    if (mood === 'sing') {
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.40, r * 0.21, r * 0.26, 0, 0, _TAU); ctx.fillStyle = c; ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.50, r * 0.12, r * 0.09, 0, 0, _TAU); ctx.fillStyle = '#e8687a'; ctx.fill();
    } else if (mood === 'happy') {
      ctx.beginPath(); ctx.arc(x, y + r * 0.22, r * 0.26, 0.10 * Math.PI, 0.90 * Math.PI, false);
      ctx.closePath(); ctx.fillStyle = c; ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.40, r * 0.14, r * 0.075, 0, 0, _TAU); ctx.fillStyle = '#e8687a'; ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(x - r * 0.20, y + r * 0.40); ctx.lineTo(x + r * 0.20, y + r * 0.40);
      ctx.lineWidth = Math.max(1.6, r * 0.09); ctx.stroke();
    }
    ctx.lineCap = 'butt';
  },

  // 通用卡通小人：x,y=脚底中心；s=身高；pose={armL,armR,legL,legR,lean,hair,shoe,belt}
  person(x, y, s, opt) {
    const o = Object.assign({
      body: PAL.blue, head: PAL.skin, mood: 'happy',
      armL: 1.9, armR: 1.2, legL: 1.75, legR: 1.35, lean: 0, headR: 0.16,
    }, opt);
    const hipY = y - s * 0.42, shY = y - s * 0.72, headCY = y - s * 0.86, headR = s * o.headR;
    // 地面投影
    if (o.shadow !== false) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.17)';
      ctx.beginPath(); ctx.ellipse(x, y + s * 0.012, s * 0.21, s * 0.045, 0, 0, _TAU); ctx.fill();
      ctx.restore();
    }
    ctx.save();
    if (o.lean) { ctx.translate(x, y); ctx.rotate(o.lean); ctx.translate(-x, -y); }
    const legW = s * 0.10, legLen = s * 0.42;
    const shoeCol = o.shoe || _shade(o.body, -0.42);
    const legCol = _shade(o.body, -0.08);
    // 腿 + 鞋
    Art.limb(x - s * 0.02, hipY, o.legL, legLen, legW, legCol);
    ctx.beginPath();
    ctx.ellipse(x - s * 0.02 + Math.cos(o.legL) * legLen, hipY + Math.sin(o.legL) * legLen + s * 0.01, s * 0.068, s * 0.038, 0, 0, _TAU);
    ctx.fillStyle = shoeCol; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.6, s * 0.012); ctx.stroke();
    Art.limb(x + s * 0.02, hipY, o.legR, legLen, legW, legCol);
    ctx.beginPath();
    ctx.ellipse(x + s * 0.02 + Math.cos(o.legR) * legLen, hipY + Math.sin(o.legR) * legLen + s * 0.01, s * 0.068, s * 0.038, 0, 0, _TAU);
    ctx.fillStyle = shoeCol; ctx.fill(); ctx.stroke();
    // 躯干
    Art.rrect(x - s * 0.145, shY, s * 0.29, hipY - shY + s * 0.055, s * 0.085, o.body);
    // 腰带 / 衣摆
    if (o.belt) {
      ctx.fillStyle = o.belt;
      ctx.fillRect(x - s * 0.145, hipY - s * 0.02, s * 0.29, s * 0.045);
    }
    // 手臂 + 手
    const armW = s * 0.09, armLen = s * 0.32;
    const armLx = x - s * 0.115, armRx = x + s * 0.115, armY = shY + s * 0.055;
    Art.limb(armLx, armY, o.armL, armLen, armW, _shade(o.body, -0.08));
    ctx.beginPath(); ctx.arc(armLx + Math.cos(o.armL) * armLen, armY + Math.sin(o.armL) * armLen, s * 0.052, 0, _TAU);
    ctx.fillStyle = o.head; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, s * 0.011); ctx.stroke();
    Art.limb(armRx, armY, o.armR, armLen, armW, o.body);
    ctx.beginPath(); ctx.arc(armRx + Math.cos(o.armR) * armLen, armY + Math.sin(o.armR) * armLen, s * 0.052, 0, _TAU);
    ctx.fillStyle = o.head; ctx.fill(); ctx.stroke();
    // 脖子
    ctx.fillStyle = _shade(o.head, -0.14);
    ctx.fillRect(x - s * 0.035, headCY + headR * 0.72, s * 0.07, s * 0.075);
    // 耳朵
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.arc(x + sd * headR * 0.96, headCY + headR * 0.08, headR * 0.24, 0, _TAU);
      ctx.fillStyle = o.head; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.075, 1.5, 3); ctx.stroke();
    }
    // 头
    Art.circle(x, headCY, headR, o.head);
    // 头发
    if (o.hair) {
      ctx.save();
      ctx.beginPath(); ctx.arc(x, headCY, headR, 0, _TAU); ctx.clip();
      ctx.fillStyle = o.hair;
      ctx.beginPath(); ctx.ellipse(x, headCY - headR * 0.68, headR * 1.06, headR * 0.70, 0, 0, _TAU); ctx.fill();
      if (o.hairSide) {
        ctx.beginPath(); ctx.ellipse(x - headR * 0.92, headCY - headR * 0.05, headR * 0.34, headR * 0.62, 0.2, 0, _TAU); ctx.fill();
      }
      ctx.restore();
      ctx.beginPath(); ctx.arc(x, headCY, headR, 0, _TAU);
      ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.075, 1.7, 3.4); ctx.stroke();
    }
    Art.face(x, headCY + headR * 0.04, headR * 0.92, o.mood, null, { look: o.look || 0 });
    ctx.restore();
    return { hipY, shY, headCY, headR };
  },

  // 层次场景背景：天空渐变 + 光晕/星点 + 云 + 远山 + 质感地面 + 暗角
  backdrop(c1, c2, groundY, ground) {
    const t = (typeof nowSec === 'function') ? nowSec() : 0;
    const horizon = groundY != null ? groundY : H;
    const seed = _hash(c1 + '|' + c2 + '|' + (ground || ''));
    const dark = _lum(c2) < 0.42;
    // 天空渐变
    const g = ctx.createLinearGradient(0, 0, 0, Math.max(1, horizon));
    g.addColorStop(0, c1); g.addColorStop(0.62, c2); g.addColorStop(1, _mix(c2, c1, 0.28));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // 光晕（白天=阳光，夜晚=月光）
    const sunX = W * (0.14 + ((seed >>> 3) % 7) * 0.115), sunY = H * (0.14 + ((seed >>> 7) % 4) * 0.045);
    const rg = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, H * 0.62);
    rg.addColorStop(0, dark ? 'rgba(220,235,255,.30)' : 'rgba(255,255,255,.48)');
    rg.addColorStop(0.28, dark ? 'rgba(180,200,255,.10)' : 'rgba(255,255,255,.15)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, horizon);

    // 星点（夜色）
    if (dark) {
      ctx.fillStyle = 'rgba(255,255,255,.75)';
      for (let i = 0; i < 34; i++) {
        const sx = ((seed * (i + 7)) % 997) / 997 * W;
        const sy = (((seed >>> 2) * (i + 3)) % 991) / 991 * horizon * 0.72;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * (0.5 + (i % 5) * 0.17) + i));
        const sr = 1 + (i % 3) * 0.7;
        ctx.globalAlpha = 0.25 + 0.55 * tw;
        ctx.beginPath(); ctx.arc(sx, sy, sr, 0, _TAU); ctx.fill();
        if (i % 7 === 0) { // 十字闪星
          ctx.fillRect(sx - sr * 2.6, sy - 0.5, sr * 5.2, 1); ctx.fillRect(sx - 0.5, sy - sr * 2.6, 1, sr * 5.2);
        }
      }
      ctx.globalAlpha = 1;
    } else {
      // 太阳本体
      const sg = ctx.createRadialGradient(sunX - H * 0.02, sunY - H * 0.02, 0, sunX, sunY, H * 0.085);
      sg.addColorStop(0, 'rgba(255,255,255,.95)'); sg.addColorStop(0.7, 'rgba(255,250,220,.75)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(sunX, sunY, H * 0.085, 0, _TAU); ctx.fill();
      // 云朵（缓慢漂移）
      for (let i = 0; i < 4; i++) {
        const cw = W * (0.10 + ((seed >>> (i * 3)) % 5) * 0.018);
        const cx = ((i * W * 0.31 + t * (4 + i * 1.6) + seed % 97) % (W + cw * 2.4)) - cw * 1.2;
        const cy = H * (0.10 + (i % 2) * 0.075) + Math.sin(t * 0.4 + i) * 3;
        ctx.fillStyle = 'rgba(255,255,255,.58)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + cw * 0.10, cw, cw * 0.30, 0, 0, _TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(cx - cw * 0.38, cy, cw * 0.34, 0, _TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + cw * 0.10, cy - cw * 0.14, cw * 0.42, 0, _TAU); ctx.fill();
        ctx.beginPath(); ctx.arc(cx + cw * 0.50, cy + cw * 0.02, cw * 0.28, 0, _TAU); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.32)';
        ctx.beginPath(); ctx.ellipse(cx, cy + cw * 0.16, cw * 0.92, cw * 0.16, 0, 0, _TAU); ctx.fill();
      }
    }

    // 半调圆点装饰（左上/右上角，节奏天国式波普感）
    ctx.fillStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.20)';
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 8; col++) {
        const rr = 2 + (col + row) * 0.35;
        ctx.beginPath(); ctx.arc(W * 0.03 + col * 13 + row * 5, H * 0.035 + row * 11, rr, 0, _TAU); ctx.fill();
        if ((seed % 3) !== 0) { ctx.beginPath(); ctx.arc(W * 0.97 - col * 13 - row * 5, H * 0.04 + row * 11, rr, 0, _TAU); ctx.fill(); }
      }
    }

    // 远山剪影（有地面时）
    if (groundY != null) {
      const hillA = dark ? _mix(c2, '#0c1024', 0.45) : _mix(c2, '#6fa0c8', 0.40);
      const hillB = dark ? _mix(c2, '#070a18', 0.62) : _mix(c2, '#4f86b0', 0.55);
      for (let layer = 0; layer < 2; layer++) {
        const base = horizon - H * (0.012 + layer * 0.002);
        const amp = H * (0.085 - layer * 0.03);
        const off = layer * 1.7 + (seed % 11) * 0.33;
        ctx.beginPath(); ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 18) {
          const y = base - amp * (0.45 + 0.55 * Math.sin(x / W * (4.6 + layer * 1.3) + off)) * (0.55 + 0.45 * Math.sin(x / W * 9.1 + off * 2));
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H); ctx.closePath();
        ctx.fillStyle = layer === 0 ? hillA : hillB;
        ctx.globalAlpha = dark ? 0.75 : 0.55;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // 地平线柔光
      const hg = ctx.createLinearGradient(0, horizon - H * 0.06, 0, horizon + 2);
      hg.addColorStop(0, 'rgba(255,255,255,0)'); hg.addColorStop(1, dark ? 'rgba(180,200,255,.16)' : 'rgba(255,255,255,.28)');
      ctx.fillStyle = hg; ctx.fillRect(0, horizon - H * 0.06, W, H * 0.06 + 2);
    }

    // 地面
    if (groundY != null) {
      if (_isSolid(ground)) {
        const gg = ctx.createLinearGradient(0, groundY, 0, H);
        gg.addColorStop(0, _shade(ground, 0.10)); gg.addColorStop(0.5, ground); gg.addColorStop(1, _shade(ground, -0.18));
        ctx.fillStyle = gg; ctx.fillRect(0, groundY, W, H - groundY);
        // 顶部亮边
        ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(0, groundY, W, Math.max(2, H * 0.006));
        // 地面纹理（按色相自动选草地/木地板/瓷砖/沙地）
        const hs = _hsl(ground);
        ctx.save();
        ctx.beginPath(); ctx.rect(0, groundY, W, H - groundY); ctx.clip();
        if (hs.h > 70 && hs.h < 165 && hs.s > 0.22) {
          // 草地：草叶小簇 + 深浅斑
          for (let i = 0; i < 46; i++) {
            const gx = ((seed + i * 131) % 1009) / 1009 * W;
            const gy = groundY + 6 + ((seed + i * 67) % 97) / 97 * (H - groundY - 10);
            const sway = Math.sin(t * 1.6 + i) * 1.5;
            ctx.strokeStyle = i % 3 === 0 ? 'rgba(255,255,255,.20)' : 'rgba(0,0,0,.14)';
            ctx.lineWidth = 2; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3 + sway, gy - 6); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3 + sway, gy - 7); ctx.stroke();
          }
          ctx.lineCap = 'butt';
        } else if (hs.h >= 20 && hs.h <= 46 && hs.s > 0.22) {
          // 暖色地面：木纹横线 + 斑点
          for (let y = groundY + 14; y < H; y += 16) {
            ctx.fillStyle = 'rgba(0,0,0,.07)'; ctx.fillRect(0, y, W, 1.5);
            for (let i = 0; i < 5; i++) {
              const sx = ((seed + i * 263 + y * 7) % 997) / 997 * W;
              ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(sx, y - 4, 36, 2);
            }
          }
          ctx.fillStyle = 'rgba(0,0,0,.08)';
          for (let i = 0; i < 24; i++) {
            const sx = ((seed + i * 181) % 1009) / 1009 * W, sy = groundY + 8 + ((seed + i * 53) % 89) / 89 * (H - groundY - 12);
            ctx.beginPath(); ctx.arc(sx, sy, 1.5 + (i % 3), 0, _TAU); ctx.fill();
          }
        } else {
          // 冷灰地面：地砖/舞台反光
          ctx.strokeStyle = 'rgba(255,255,255,.13)'; ctx.lineWidth = 1.5;
          const tile = Math.max(36, H * 0.11);
          for (let x = -((seed % 7) * 5); x < W; x += tile) {
            ctx.beginPath(); ctx.moveTo(x, groundY); ctx.lineTo(x - (x - W / 2) * 0.22, H); ctx.stroke();
          }
          ctx.fillStyle = 'rgba(255,255,255,.08)';
          for (let i = 0; i < 10; i++) {
            const sx = ((seed + i * 211) % 997) / 997 * W, sy = groundY + 8 + ((seed + i * 37) % 91) / 91 * (H - groundY - 10);
            ctx.beginPath(); ctx.ellipse(sx, sy, 14 + (i % 4) * 6, 2.5, 0, 0, _TAU); ctx.fill();
          }
        }
        // 底部压暗
        const bot = ctx.createLinearGradient(0, H - 46, 0, H);
        bot.addColorStop(0, 'rgba(0,0,0,0)'); bot.addColorStop(1, 'rgba(0,0,0,.22)');
        ctx.fillStyle = bot; ctx.fillRect(0, H - 46, W, 46);
        ctx.restore();
      } else {
        // 非纯色地面（如水面半透明层）：仅叠渐变与波纹
        ctx.fillStyle = ground; ctx.fillRect(0, groundY, W, H - groundY);
        ctx.strokeStyle = 'rgba(255,255,255,.20)'; ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const wy = groundY + (i + 0.6) * (H - groundY) / 6.5;
          const wx = ((i * 173 + t * 26) % (W + 120)) - 60;
          ctx.beginPath(); ctx.moveTo(wx - 34, wy); ctx.quadraticCurveTo(wx - 17, wy - 4, wx, wy); ctx.quadraticCurveTo(wx + 17, wy + 4, wx + 34, wy);
          ctx.globalAlpha = 0.35 + 0.25 * Math.sin(t * 1.4 + i); ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }

    // 暗角
    const vg = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.5, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, dark ? 'rgba(0,0,0,.32)' : 'rgba(30,20,10,.16)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  },

  star(x, y, r, fill) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    if (_isSolid(fill) && r >= 10) {
      ctx.strokeStyle = INK; ctx.lineWidth = _clamp(r * 0.10, 1.5, 3); ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineJoin = 'miter';
    }
  },

  // 太阳光芒（评级徽章 / 结果页）
  rays(x, y, r1, r2, n, color, rot) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot || 0);
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a0 = i * _TAU / n, a1 = a0 + _TAU / n / 2;
      ctx.moveTo(Math.cos(a0) * r1, Math.sin(a0) * r1);
      ctx.lineTo(Math.cos(a1) * r2, Math.sin(a1) * r2);
      ctx.lineTo(Math.cos(a0 + _TAU / n) * r1, Math.sin(a0 + _TAU / n) * r1);
      ctx.closePath();
    }
    ctx.fillStyle = color; ctx.fill();
    ctx.restore();
  },

  // 通用玻璃/卡通面板
  panel(x, y, w, h, r, fill, stroke) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,.20)';
    roundRect(x + 2, y + 4, w, h, r); ctx.fill();
    ctx.fillStyle = fill; roundRect(x, y, w, h, r); ctx.fill();
    ctx.strokeStyle = stroke || 'rgba(35,33,43,.85)'; ctx.lineWidth = 2.5;
    roundRect(x, y, w, h, r); ctx.stroke();
    ctx.restore();
  },

  // 四角星闪光
  sparkle(x, y, r, color) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.18, -r * 0.18, r, 0);
    ctx.quadraticCurveTo(r * 0.18, r * 0.18, 0, r);
    ctx.quadraticCurveTo(-r * 0.18, r * 0.18, -r, 0);
    ctx.quadraticCurveTo(-r * 0.18, -r * 0.18, 0, -r);
    ctx.fill();
    ctx.restore();
  },

  // 带粗描边的标题字（默认走圆胖的显示字体）
  text(str, x, y, size, fill, opt) {
    const o = Object.assign({ align: 'center', baseline: 'middle', weight: 900, stroke: INK, lw: Math.max(3, size * 0.18), shadow: true, rot: 0, font: null }, opt || {});
    ctx.save();
    if (o.rot) { ctx.translate(x, y); ctx.rotate(o.rot); x = 0; y = 0; }
    ctx.textAlign = o.align; ctx.textBaseline = o.baseline;
    ctx.font = o.font || (typeof fontStr === 'function' ? fontStr(size, o.weight) : `${o.weight} ${size}px sans-serif`);
    if (o.shadow) {
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.fillText(str, x + Math.max(2, size * 0.05), y + Math.max(3, size * 0.08));
    }
    if (o.stroke) {
      ctx.lineJoin = 'round'; ctx.lineWidth = o.lw; ctx.strokeStyle = o.stroke;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = fill; ctx.fillText(str, x, y);
    ctx.restore();
  },

  // ---- 节奏天国式 UI 组件 ----

  // 起伏不定的云朵/气泡路径（以 0,0 为中心）
  cloudPath(w, h) {
    const n = 96, bumps = 7;
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = i / n * _TAU;
      const wob = 1 + 0.055 * Math.sin(a * bumps + 0.7) + 0.03 * Math.sin(a * (bumps * 2 + 1) + 1.3);
      const px = Math.cos(a) * (w / 2) * wob;
      const py = Math.sin(a) * (h / 2) * wob;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  },

  // 多层云朵徽章：外层描边圈 + 白色边 + 实心主体（与 logo 同款的"贴纸云"）
  cloudBadge(cx, cy, w, h, cols, rot) {
    const sc = [1.10, 1.05, 1.0];
    ctx.save();
    ctx.translate(cx, cy); if (rot) ctx.rotate(rot);
    cols.forEach((c, i) => {
      ctx.save(); ctx.scale(sc[i] || 1, sc[i] || 1);
      Art.cloudPath(w, h); ctx.fillStyle = c; ctx.fill();
      ctx.restore();
    });
    Art.cloudPath(w, h);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineJoin = 'miter';
    ctx.restore();
  },

  // 贴纸面板/按钮：白色外圈 + 墨线 + 偏移墨影；opt.rot 绕中心旋转
  sticker(x, y, w, h, r, fill, opt) {
    const o = opt || {};
    const rim = o.rim === false ? 0 : (o.rim != null ? o.rim : 5);
    const rot = o.rot || 0;
    ctx.save();
    if (rot) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(rot); x = -w / 2; y = -h / 2; }
    ctx.fillStyle = o.shadow || 'rgba(34,26,44,.20)';
    roundRect(x + 2.5, y + 5, w + rim, h + rim, r + rim); ctx.fill();
    if (rim > 0) {
      ctx.fillStyle = o.rimColor || POP.white;
      roundRect(x - rim, y - rim, w + rim * 2, h + rim * 2, r + rim); ctx.fill();
    }
    ctx.fillStyle = fill;
    roundRect(x, y, w, h, r); ctx.fill();
    if (o.stroke !== false) {
      ctx.strokeStyle = o.stroke || INK; ctx.lineWidth = o.lw || 3;
      roundRect(x, y, w, h, r); ctx.stroke();
    }
    ctx.restore();
  },

  // 放射状撞色光芒（菜单/结算背景）
  burst(cx, cy, r, cols, rot) {
    const n = 22;
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(rot || 0);
    ctx.fillStyle = cols[0];
    ctx.beginPath(); ctx.arc(0, 0, r, 0, _TAU); ctx.fill();
    ctx.fillStyle = cols[cols.length - 1];
    ctx.beginPath();
    for (let i = 0; i < n; i += 2) {
      const a0 = i / n * _TAU, a1 = (i + 1) / n * _TAU;
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, r, a0, a1);
      ctx.closePath();
    }
    ctx.fill();
    ctx.restore();
  },

  // 波点阵
  dots(x, y, cols, rows, gap, r, color) {
    ctx.save(); ctx.fillStyle = color;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        ctx.beginPath(); ctx.arc(x + i * gap, y + j * gap, r, 0, _TAU); ctx.fill();
      }
    }
    ctx.restore();
  },
};

globalThis.PAL = PAL;
globalThis.Art = Art;
