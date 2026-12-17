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
globalThis._shade = _shade;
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
globalThis._TAU = _TAU;

// ============================================================
//  关卡场景装饰：每个小游戏一套舞台布景（画在背景之上、角色之下）
//  由 globalThis.__kitId 选择；"xxx2" 变奏版自动复用 xxx 的场景。
// ============================================================

function _puff(x, y, w, h, fill, alpha) {
  ctx.save();
  ctx.translate(x, y);
  if (alpha != null) ctx.globalAlpha = alpha;
  Art.cloudPath(w, h);
  ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.8, w * 0.012); ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineJoin = 'miter';
  ctx.restore();
}

function _tree(x, baseY, h, leaf, trunk) {
  const tw = Math.max(6, h * 0.10);
  const tg = ctx.createLinearGradient(x - tw / 2, 0, x + tw / 2, 0);
  tg.addColorStop(0, _shade(trunk || '#8a5a34', 0.15));
  tg.addColorStop(1, _shade(trunk || '#8a5a34', -0.25));
  ctx.fillStyle = tg;
  ctx.beginPath(); ctx.moveTo(x - tw * 0.60, baseY);
  ctx.quadraticCurveTo(x - tw * 0.42, baseY - h * 0.45, x - tw * 0.34, baseY - h * 0.70);
  ctx.lineTo(x + tw * 0.34, baseY - h * 0.70);
  ctx.quadraticCurveTo(x + tw * 0.42, baseY - h * 0.45, x + tw * 0.60, baseY);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
  Art.circle(x - h * 0.14, baseY - h * 0.74, h * 0.22, leaf);
  Art.circle(x + h * 0.15, baseY - h * 0.76, h * 0.24, leaf);
  Art.circle(x, baseY - h * 0.92, h * 0.26, _shade(leaf, 0.06));
}

function _palm(x, baseY, h) {
  ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(x - h * 0.05, baseY);
  ctx.quadraticCurveTo(x + h * 0.08, baseY - h * 0.5, x + h * 0.03, baseY - h * 0.92);
  ctx.lineTo(x + h * 0.11, baseY - h * 0.92);
  ctx.quadraticCurveTo(x + h * 0.16, baseY - h * 0.5, x + h * 0.05, baseY);
  ctx.closePath();
  ctx.fillStyle = '#a8763e'; ctx.fill(); ctx.stroke();
  const tx = x + h * 0.07, ty = baseY - h * 0.92;
  for (let i = 0; i < 6; i++) {
    const a = Math.PI + i * Math.PI / 5 + 0.12;
    const ex = tx + Math.cos(a) * h * 0.42, ey = ty + Math.sin(a) * h * 0.30 + h * 0.05;
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.quadraticCurveTo(tx + Math.cos(a) * h * 0.24, ty + Math.sin(a) * h * 0.16 - h * 0.08, ex, ey);
    ctx.quadraticCurveTo(tx + Math.cos(a) * h * 0.22, ty + Math.sin(a) * h * 0.06 + h * 0.04, tx, ty);
    ctx.fillStyle = i % 2 ? '#3fa05a' : '#4fb868'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }
  Art.circle(tx, ty + h * 0.02, h * 0.05, '#7a4a26');
}

function _lamp(x, baseY, h, t) {
  ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - h); ctx.stroke();
  const g = ctx.createRadialGradient(x, baseY - h, 0, x, baseY - h, h * 0.5);
  g.addColorStop(0, 'rgba(255,225,140,.55)'); g.addColorStop(1, 'rgba(255,225,140,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, baseY - h, h * 0.5, 0, _TAU); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 9, baseY - h); ctx.lineTo(x + 9, baseY - h); ctx.lineTo(x + 6, baseY - h - 13); ctx.lineTo(x - 6, baseY - h - 13); ctx.closePath();
  ctx.fillStyle = '#ffe08a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
}

function _rain(e) {
  const t = e.t;
  ctx.save(); ctx.strokeStyle = 'rgba(190,220,255,.5)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const x = ((i * 137 + 41) % 1009) / 1009 * W;
    const y = ((i * 83 + t * 420) % Math.max(60, e.horizon + 20));
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 12); ctx.stroke();
  }
  ctx.restore(); ctx.lineCap = 'butt';
}

function _crowd(x0, x1, yTop, yBot, seed) {
  ctx.fillStyle = _mix('#5d6b8a', '#39445e', 0.4);
  ctx.fillRect(x0, yTop, x1 - x0, yBot - yTop);
  const cols = ['#ff8fb1', '#ffcf3f', '#57c84d', '#2ecbe0', '#a06be0', '#ff8a1e'];
  for (let row = 0; row < 2; row++) {
    const y = yTop + (yBot - yTop) * (0.34 + row * 0.36);
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x0, y + 7, x1 - x0, 3);
    for (let i = 0; i < 26; i++) {
      const x = x0 + 10 + i * (x1 - x0 - 20) / 25;
      ctx.beginPath(); ctx.arc(x, y, 7, 0, _TAU);
      ctx.fillStyle = cols[(i + row * 3 + seed) % cols.length]; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    }
  }
}

const SCENES = {
  // 公园：摩天轮 + 树 + 矮栅栏
  park(e) {
    const gy = e.horizon;
    const fx = W * 0.82, fr = H * 0.16, fy = gy - fr - H * 0.02;
    ctx.save(); ctx.globalAlpha = 0.42;
    ctx.strokeStyle = '#4a7fb5'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(fx, fy, fr, 0, _TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(fx, fy, fr * 0.86, 0, _TAU); ctx.stroke();
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * _TAU + e.t * 0.08;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr); ctx.stroke();
      ctx.beginPath(); ctx.arc(fx + Math.cos(a) * fr, fy + Math.sin(a) * fr, 5, 0, _TAU); ctx.fillStyle = '#ff8fb1'; ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx - fr * 0.7, gy); ctx.moveTo(fx, fy); ctx.lineTo(fx + fr * 0.7, gy); ctx.stroke();
    ctx.restore();
    _tree(W * 0.10, gy + 6, H * 0.30, '#63b25c');
    _tree(W * 0.94, gy + 10, H * 0.24, '#7bc46a');
    // 栅栏
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.fillStyle = '#fff7e0';
    for (let x = W * 0.26; x < W * 0.75; x += 26) {
      ctx.beginPath(); ctx.moveTo(x, gy + 4); ctx.lineTo(x, gy - 16); ctx.lineTo(x + 8, gy - 22); ctx.lineTo(x + 16, gy - 16); ctx.lineTo(x + 16, gy + 4); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#fff7e0'; ctx.fillRect(W * 0.26, gy - 10, W * 0.49, 5); ctx.strokeRect(W * 0.26, gy - 10, W * 0.49, 5);
  },

  // 草地：远景野花 + 草丛
  meadow(e) {
    const gy = e.horizon, t = e.t;
    ctx.strokeStyle = 'rgba(40,90,40,.45)'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
    for (let i = 0; i < 30; i++) {
      const x = (i * 97 + 31) % 1000 / 1000 * W, h = 8 + (i % 5) * 3;
      const sw = Math.sin(t * 1.8 + i) * 2;
      ctx.beginPath();
      ctx.moveTo(x, gy + 4); ctx.quadraticCurveTo(x + sw, gy - h * 0.6, x - 3 + sw, gy - h);
      ctx.moveTo(x + 4, gy + 4); ctx.quadraticCurveTo(x + 4 + sw, gy - h * 0.5, x + 7 + sw, gy - h * 0.9);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    for (const [x, y, c] of [[W * 0.06, gy - H * 0.03, '#ff8fb1'], [W * 0.13, gy + H * 0.02, '#ffcf3f'], [W * 0.9, gy - H * 0.01, '#ff8fb1'], [W * 0.96, gy + H * 0.03, '#fff']]) {
      ctx.strokeStyle = '#3c8a46'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.lineTo(x, y); ctx.stroke();
      for (let p = 0; p < 5; p++) {
        const a = p / 5 * _TAU;
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * 5.5, y + Math.sin(a) * 5.5, 4.2, 0, _TAU);
        ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
      }
      ctx.beginPath(); ctx.arc(x, y, 3, 0, _TAU); ctx.fillStyle = '#ffcf3f'; ctx.fill();
    }
  },

  // 雨街（雨伞）：欧陆街口 + 透视砖楼 + 红白遮阳篷 + 湿石路反光
  street(e) {
    const gy = e.horizon, t = e.t;
    const hor = gy + H * 0.008;
    Art.stage3d({
      hor, vpx: W * 0.56,
      wall: ['#93a5b8', '#bcc9d4'],
      floor: ['#79828f', '#5d6673'],
      checker: '#dbe6f0', alpha: 0.07, rows: 8, cols: 9, spread: 2.3,
      side: 0.20, fog: 'rgba(205,218,229,.55)',
    });
    // 街口远处的楼
    const far = [['#8894a8', 0.30, 0.062], ['#7c879b', 0.37, 0.074], ['#939dab', 0.26, 0.056], ['#848fa2', 0.34, 0.068], ['#8e98a8', 0.29, 0.058]];
    let fx = -W * 0.03;
    for (let i = 0; i < far.length; i++) {
      const bw = W * far[i][2], bh = H * far[i][1];
      ctx.fillStyle = far[i][0]; ctx.fillRect(fx, hor - bh, bw, bh);
      ctx.strokeStyle = 'rgba(35,33,43,.35)'; ctx.lineWidth = 2; ctx.strokeRect(fx, hor - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,238,180,.8)';
      for (let wy = hor - bh + 10; wy < hor - 12; wy += 16) {
        for (let wx = fx + 7; wx < fx + bw - 10; wx += 14) {
          if (((wx * 7 + wy * 13 + i * 31) | 0) % 4 === 0) ctx.fillRect(wx, wy, 6, 8);
        }
      }
      fx += bw + 2;
    }
    // 雾气（远景楼压灰）
    ctx.fillStyle = 'rgba(205,218,229,.30)';
    ctx.fillRect(0, hor - H * 0.38, W, H * 0.38);
    // 两侧近景砖楼：四点透视墙面（近上/近下/远下/远上）
    const facade = (nx, bx0, bx1, col) => {
      const c0 = [nx, -H * 0.10], c1 = [bx0, H + 40], c2 = [bx1, hor + 2], c3 = [bx1, hor - H * 0.30];
      const at = (u, v) => {
        const ax = c0[0] + (c1[0] - c0[0]) * v, ay = c0[1] + (c1[1] - c0[1]) * v;
        const bx = c3[0] + (c2[0] - c3[0]) * v, by = c3[1] + (c2[1] - c3[1]) * v;
        return [ax + (bx - ax) * u, ay + (by - ay) * u];
      };
      ctx.beginPath();
      [c0, c1, c2, c3].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
      ctx.closePath();
      const g = ctx.createLinearGradient(nx, 0, bx1, hor);
      g.addColorStop(0, _shade(col, -0.12)); g.addColorStop(0.6, col); g.addColorStop(1, _mix(col, '#c9d4de', 0.45));
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
      // 砖缝
      ctx.strokeStyle = 'rgba(0,0,0,.10)'; ctx.lineWidth = 1.2;
      for (let v = 0.06; v < 0.98; v += 0.075) {
        const a = at(0, v), b = at(1, v);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      for (let u = 0.1; u < 1; u += 0.1) {
        const a = at(u, 0), b = at(u, 1);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      // 窗（远小近大）
      for (const v of [0.16, 0.40, 0.64]) {
        for (let u = 0.13; u < 0.92; u += 0.16) {
          const du = 0.072, dv = 0.13;
          const p0 = at(u, v), p1 = at(u + du, v), p2 = at(u + du, v + dv), p3 = at(u, v + dv);
          const lit = ((Math.round(u * 100) + Math.round(v * 100)) | 0) % 3 !== 0;
          ctx.beginPath();
          [p0, p1, p2, p3].forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
          ctx.closePath();
          ctx.fillStyle = lit ? '#ffe9a8' : '#46536b'; ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
          ctx.beginPath();
          ctx.moveTo((p0[0] + p3[0]) / 2, (p0[1] + p3[1]) / 2);
          ctx.lineTo((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2);
          ctx.strokeStyle = 'rgba(35,33,43,.5)'; ctx.lineWidth = 1.2; ctx.stroke();
        }
      }
      return { at };
    };
    const L = facade(-W * 0.02, W * 0.10, W * 0.40, '#8d8396');
    facade(W * 1.02, W * 0.905, W * 0.60, '#7f8a9e');
    // 左墙红白遮阳篷
    {
      const u0 = 0.10, u1 = 0.36, vA = 0.56, vB = 0.70, sag = H * 0.022, n = 6;
      for (let i = 0; i < n; i++) {
        const ua = u0 + (u1 - u0) * i / n, ub = u0 + (u1 - u0) * (i + 1) / n;
        const p0 = L.at(ua, vA), p1 = L.at(ub, vA), p2 = L.at(ub, vB), p3 = L.at(ua, vB);
        ctx.beginPath();
        ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]);
        ctx.quadraticCurveTo((p1[0] + p2[0]) / 2, p2[1] + sag, p2[0], p2[1]);
        ctx.lineTo(p3[0], p3[1]);
        ctx.quadraticCurveTo((p0[0] + p3[0]) / 2, p3[1] + sag, p0[0], p0[1]);
        ctx.closePath();
        ctx.fillStyle = i % 2 ? '#fff4e2' : '#e8503a'; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      }
      // 店招（咖啡杯）
      const sp = L.at(0.22, 0.80);
      const sw = W * 0.062, sh = H * 0.062;
      ctx.fillStyle = '#fff7e0';
      Art.rrect(sp[0] - sw / 2, sp[1] - sh / 2, sw, sh, 5, '#fff7e0');
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(sp[0] - sw / 2, sp[1] - sh / 2, sw, sh);
      ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(sp[0] - sw * 0.20, sp[1] - sh * 0.16); ctx.lineTo(sp[0] - sw * 0.20, sp[1] + sh * 0.14);
      ctx.lineTo(sp[0] + sw * 0.10, sp[1] + sh * 0.14); ctx.lineTo(sp[0] + sw * 0.10, sp[1] - sh * 0.16);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(sp[0] + sw * 0.17, sp[1], sh * 0.16, -1.2, 1.2); ctx.stroke();
      ctx.strokeStyle = 'rgba(138,90,52,.6)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sp[0] - sw * 0.10, sp[1] - sh * 0.26); ctx.quadraticCurveTo(sp[0] - sw * 0.14, sp[1] - sh * 0.36, sp[0] - sw * 0.08, sp[1] - sh * 0.44); ctx.stroke();
    }
    // 红绿灯（右角）
    {
      const tx = W * 0.945, ty = gy - H * 0.40;
      ctx.strokeStyle = INK; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(tx, gy + H * 0.02); ctx.lineTo(tx, ty + H * 0.075); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(tx, ty + H * 0.075); ctx.lineTo(tx - W * 0.052, ty + H * 0.055); ctx.stroke();
      Art.rrect(tx - W * 0.066, ty - H * 0.078, W * 0.028, H * 0.16, H * 0.015, '#2b2b33');
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(tx - W * 0.066, ty - H * 0.078, W * 0.028, H * 0.16);
      const lc = ['#ff5555', '#ffcf3f', '#5cb85c'];
      for (let i = 0; i < 3; i++) {
        const on = i === 0;
        ctx.beginPath(); ctx.arc(tx - W * 0.052, ty - H * 0.048 + i * H * 0.046, H * 0.015, 0, _TAU);
        ctx.fillStyle = on ? lc[i] : _shade(lc[i], -0.60); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
        if (on) {
          const g2 = ctx.createRadialGradient(tx - W * 0.052, ty - H * 0.048, 0, tx - W * 0.052, ty - H * 0.048, H * 0.05);
          g2.addColorStop(0, 'rgba(255,85,85,.4)'); g2.addColorStop(1, 'rgba(255,85,85,0)');
          ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(tx - W * 0.052, ty - H * 0.048, H * 0.05, 0, _TAU); ctx.fill();
        }
      }
    }
    // 禁停标志（左角）
    {
      const nx = W * 0.05, ny = gy - H * 0.34, nr = H * 0.042;
      ctx.strokeStyle = '#6b7484'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(nx, gy + H * 0.03); ctx.lineTo(nx, ny + nr * 0.8); ctx.stroke();
      Art.circle(nx, ny, nr, '#3d7bf7');
      ctx.strokeStyle = '#fff'; ctx.lineWidth = nr * 0.14;
      ctx.beginPath(); ctx.arc(nx, ny, nr * 0.82, 0, _TAU); ctx.stroke();
      ctx.strokeStyle = '#e8503a'; ctx.lineWidth = nr * 0.26; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(nx - nr * 0.56, ny + nr * 0.56); ctx.lineTo(nx + nr * 0.56, ny - nr * 0.56); ctx.stroke();
      ctx.lineCap = 'butt';
    }
    // 湿地面暖光反光
    for (const [rx, rw, a] of [[0.20, 0.09, 0.16], [0.44, 0.12, 0.12], [0.82, 0.08, 0.10]]) {
      const g2 = ctx.createLinearGradient(0, hor, 0, H);
      g2.addColorStop(0, 'rgba(255,238,180,' + (a * 1.6) + ')');
      g2.addColorStop(1, 'rgba(255,238,180,0)');
      ctx.fillStyle = g2;
      ctx.beginPath();
      ctx.moveTo(W * rx - W * rw * 0.4, hor);
      ctx.lineTo(W * rx + W * rw * 0.4, hor);
      ctx.lineTo(W * rx + W * rw, H);
      ctx.lineTo(W * rx - W * rw, H);
      ctx.closePath(); ctx.fill();
    }
    // 水洼
    for (const [px, py, pw] of [[0.20, gy + H * 0.10, W * 0.075], [0.56, gy + H * 0.13, W * 0.09], [0.84, gy + H * 0.07, W * 0.06]]) {
      ctx.beginPath(); ctx.ellipse(px, py, pw, pw * 0.22, 0, 0, _TAU);
      ctx.fillStyle = 'rgba(170,200,230,.38)'; ctx.fill();
      ctx.strokeStyle = 'rgba(240,248,255,.5)'; ctx.lineWidth = 2; ctx.stroke();
      const rr = 0.5 + 0.5 * Math.sin(t * 2 + px);
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(px + pw * 0.2, py, pw * 0.5 * rr, pw * 0.10 * rr, 0, 0, _TAU); ctx.stroke();
    }
  },

  // 遗迹（飞盘）：粉彩残柱 + 浮空岛 + 紫飞盘堆
  ruins(e) {
    const gy = e.horizon, t = e.t;
    const hor = gy - H * 0.005;
    Art.stage3d({
      hor, vpx: W * 0.40,
      wall: ['#ffe7d2', '#f3ddc4'],
      floor: ['#d8eac4', '#bddcae'],
      checker: '#fffaf0', alpha: 0.20, rows: 9, cols: 9, spread: 2.5,
      side: 0.13, fog: 'rgba(255,244,226,.5)',
    });
    // 浮空岛
    const isle = (x, y, r, phase) => {
      const yy = y + Math.sin(t * 0.5 + phase) * 3;
      ctx.beginPath();
      ctx.moveTo(x - r, yy);
      ctx.quadraticCurveTo(x - r * 0.4, yy + r * 1.1, x, yy + r * 1.35);
      ctx.quadraticCurveTo(x + r * 0.5, yy + r * 1.05, x + r, yy);
      ctx.closePath();
      ctx.fillStyle = '#cfa87f'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, yy, r, r * 0.30, 0, 0, _TAU);
      ctx.fillStyle = '#a8d98d'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#f4ead2'; ctx.fillRect(x - r * 0.14, yy - r * 0.55, r * 0.28, r * 0.55);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.strokeRect(x - r * 0.14, yy - r * 0.55, r * 0.28, r * 0.55);
      ctx.strokeStyle = '#7fbf6a'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + r * 0.5, yy + r * 0.10); ctx.quadraticCurveTo(x + r * 0.6, yy + r * 0.8, x + r * 0.45, yy + r * 1.0); ctx.stroke();
    };
    isle(W * 0.16, H * 0.13, H * 0.075, 1.0);
    isle(W * 0.84, H * 0.09, H * 0.055, 2.4);
    isle(W * 0.60, H * 0.19, H * 0.034, 4.1);
    // 远景残墙
    const wallSeg = (x, y, w, h, col) => {
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.lineTo(x, y + h * 0.25);
      ctx.lineTo(x + w * 0.18, y + h * 0.10);
      ctx.lineTo(x + w * 0.30, y);
      ctx.lineTo(x + w * 0.72, y + h * 0.06);
      ctx.lineTo(x + w, y + h * 0.22);
      ctx.lineTo(x + w, y + h);
      ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    };
    wallSeg(W * 0.40, hor - H * 0.20, W * 0.22, H * 0.20, '#f6ecd8');
    wallSeg(W * 0.66, hor - H * 0.15, W * 0.14, H * 0.15, '#efe2ca');
    // 远处拱门
    {
      const ax = W * 0.28, aw = W * 0.09, ah = H * 0.20, ay = hor;
      ctx.beginPath();
      ctx.moveTo(ax - aw / 2, ay);
      ctx.lineTo(ax - aw / 2, ay - ah + aw * 0.5);
      ctx.arc(ax, ay - ah + aw * 0.5, aw / 2, Math.PI, 0);
      ctx.lineTo(ax + aw / 2, ay);
      ctx.lineTo(ax + aw * 0.26, ay);
      ctx.lineTo(ax + aw * 0.26, ay - ah + aw * 0.5);
      ctx.arc(ax, ay - ah + aw * 0.5, aw * 0.26, 0, Math.PI, true);
      ctx.lineTo(ax - aw * 0.26, ay);
      ctx.closePath();
      ctx.fillStyle = '#f7eedb'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
    // 石柱
    const column = (x, baseY, r, h, tone) => {
      const g = ctx.createLinearGradient(x - r, 0, x + r, 0);
      g.addColorStop(0, _shade(tone, 0.16)); g.addColorStop(0.55, tone); g.addColorStop(1, _shade(tone, -0.16));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - r, baseY); ctx.lineTo(x - r * 0.9, baseY - h);
      ctx.lineTo(x + r * 0.9, baseY - h); ctx.lineTo(x + r, baseY);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.14)'; ctx.lineWidth = 1.5;
      for (const k of [-0.45, 0, 0.45]) {
        ctx.beginPath(); ctx.moveTo(x + r * k, baseY - 2); ctx.lineTo(x + r * k * 0.9, baseY - h + 2); ctx.stroke();
      }
      // 残破柱头
      ctx.beginPath();
      ctx.moveTo(x - r * 1.15, baseY - h);
      ctx.lineTo(x - r * 0.3, baseY - h - r * 0.35);
      ctx.lineTo(x + r * 0.2, baseY - h - r * 0.15);
      ctx.lineTo(x + r * 1.15, baseY - h);
      ctx.closePath();
      ctx.fillStyle = _shade(tone, 0.08); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = _shade(tone, -0.06);
      ctx.fillRect(x - r * 1.25, baseY - r * 0.30, r * 2.5, r * 0.30);
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - r * 1.25, baseY - r * 0.30, r * 2.5, r * 0.30);
    };
    column(W * 0.055, gy + H * 0.075, W * 0.040, H * 0.52, '#f2e6cc');
    column(W * 0.955, gy + H * 0.055, W * 0.033, H * 0.42, '#eedfc2');
    column(W * 0.20, hor + H * 0.01, W * 0.016, H * 0.13, '#f0e4cb');
    column(W * 0.76, hor + H * 0.01, W * 0.014, H * 0.11, '#eddfc5');
    // 紫飞盘堆
    const pile = (x, y, n, s) => {
      for (let i = 0; i < n; i++) {
        const yy = y - i * s * 0.30, xx = x + Math.sin(i * 2.3) * s * 0.4;
        ctx.beginPath(); ctx.ellipse(xx, yy, s, s * 0.32, -0.15 + Math.sin(i) * 0.10, 0, _TAU);
        ctx.fillStyle = i % 3 ? '#a06be0' : '#8a55c8'; ctx.fill();
        ctx.strokeStyle = '#5f3a8e'; ctx.lineWidth = 2; ctx.stroke();
      }
    };
    pile(W * 0.60, gy + H * 0.10, 5, W * 0.042);
    pile(W * 0.99, gy + H * 0.16, 6, W * 0.048);
    // 漂浮花瓣
    ctx.fillStyle = 'rgba(255,255,255,.75)';
    for (let i = 0; i < 10; i++) {
      const px = ((i * 131 + t * 12) % (W + 60)) - 30;
      const py = H * 0.18 + ((i * 79) % 200) + Math.sin(t + i) * 4;
      ctx.beginPath(); ctx.ellipse(px, py, 5, 2.4, t * 0.5 + i, 0, _TAU); ctx.fill();
    }
  },

  // 糖果火山（那个的饵食）：三层奶油火山 + 棒棒糖树
  candyvol(e) {
    const gy = e.horizon, t = e.t;
    const hor = gy - H * 0.005;
    Art.stage3d({
      hor, vpx: W * 0.5,
      wall: ['#ffe1ea', '#fbd9c4'],
      floor: ['#cfeeae', '#adcf86'],
      checker: '#ffffff', alpha: 0.18, rows: 8, cols: 9, spread: 2.2,
      side: 0.13, fog: 'rgba(255,238,232,.5)',
    });
    // 棒棒糖树
    const lolli = (x, baseY, h, c1, c2) => {
      ctx.strokeStyle = '#fff4e2'; ctx.lineWidth = Math.max(4, h * 0.10); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - h * 0.60); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(x, baseY); ctx.lineTo(x, baseY - h * 0.60); ctx.stroke();
      const r = h * 0.30, cy = baseY - h * 0.76;
      Art.circle(x, cy, r, c1);
      ctx.save();
      ctx.beginPath(); ctx.arc(x, cy, r, 0, _TAU); ctx.clip();
      ctx.strokeStyle = c2; ctx.lineWidth = r * 0.14;
      ctx.beginPath();
      for (let a = 0; a < Math.PI * 6; a += 0.2) {
        const rr = r * 0.08 + a / (Math.PI * 6) * r * 0.86;
        const px = x + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
        a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke(); ctx.restore();
    };
    lolli(W * 0.06, hor + H * 0.04, H * 0.30, '#ff8fb1', '#fff');
    lolli(W * 0.34, hor + H * 0.01, H * 0.19, '#7fd0ff', '#fff');
    lolli(W * 0.95, hor + H * 0.03, H * 0.26, '#ffe066', '#ff8fb1');
    // 火山（三层奶油）
    const cx = W * 0.70, apexY = H * 0.15, baseY = hor + H * 0.03, halfW = W * 0.26;
    const yAt = (q) => apexY + (baseY - apexY) * q;
    const hwAt = (q) => halfW * q;
    const band = (q0, q1, fill) => {
      ctx.beginPath();
      ctx.moveTo(cx - hwAt(q1), yAt(q1));
      ctx.lineTo(cx + hwAt(q1), yAt(q1));
      ctx.lineTo(cx + hwAt(q0), yAt(q0));
      ctx.lineTo(cx - hwAt(q0), yAt(q0));
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    };
    band(0, 0.34, '#fff0d9');
    band(0.30, 0.63, '#f291ad');
    band(0.59, 1.0, '#8a5a3e');
    // 奶油滴落
    const drips = (q, fill, n) => {
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n;
        const x = cx - hwAt(q) + hwAt(q) * 2 * u;
        const r = W * (0.010 + ((i * 7) % 3) * 0.004) * (0.6 + q);
        ctx.beginPath(); ctx.arc(x, yAt(q) + r * 0.3, r, 0, Math.PI);
        ctx.fillStyle = fill; ctx.fill();
      }
    };
    drips(0.34, '#fff0d9', 7);
    drips(0.63, '#f291ad', 9);
    // 火山口
    ctx.beginPath(); ctx.ellipse(cx, apexY + H * 0.012, W * 0.045, H * 0.017, 0, 0, _TAU);
    ctx.fillStyle = '#7a3a4a'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, apexY + H * 0.012, W * 0.028, H * 0.009, 0, 0, _TAU);
    ctx.fillStyle = '#ff9fbf'; ctx.fill();
    // 爱心烟
    for (let i = 0; i < 3; i++) {
      const k = ((t * 0.30 + i * 0.33) % 1);
      const sy = apexY - H * 0.03 - k * H * 0.26;
      const sx = cx + Math.sin(t * 1.4 + i * 2) * W * 0.02 + k * W * 0.01;
      const sr = H * 0.018 * (0.8 + k * 0.6);
      ctx.globalAlpha = 0.65 * (1 - k);
      ctx.beginPath();
      ctx.moveTo(sx, sy + sr * 0.55);
      ctx.bezierCurveTo(sx - sr * 1.4, sy - sr * 0.5, sx - sr * 0.4, sy - sr * 1.3, sx, sy - sr * 0.35);
      ctx.bezierCurveTo(sx + sr * 0.4, sy - sr * 1.3, sx + sr * 1.4, sy - sr * 0.5, sx, sy + sr * 0.55);
      ctx.fillStyle = '#ffd3e2'; ctx.fill();
      ctx.globalAlpha = 1;
    }
    // 地上糖果
    const candy = (x, y, r, c) => {
      for (const sd of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(x + sd * r * 0.85, y);
        ctx.lineTo(x + sd * r * 1.5, y - r * 0.5);
        ctx.lineTo(x + sd * r * 1.5, y + r * 0.5);
        ctx.closePath(); ctx.fillStyle = c; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      }
      ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.66, 0, 0, _TAU);
      ctx.fillStyle = c; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    };
    candy(W * 0.21, gy + H * 0.135, W * 0.020, '#ff8fb1');
    candy(W * 0.47, gy + H * 0.175, W * 0.016, '#7fd0ff');
    candy(W * 0.90, gy + H * 0.125, W * 0.018, '#ffe066');
  },

  // 屋顶：城市天际线 + 水箱 + 天线
  rooftop(e) {
    const gy = e.horizon;
    ctx.save(); ctx.globalAlpha = 0.55;
    for (let i = 0; i < 9; i++) {
      const bw = W * (0.07 + (i % 3) * 0.025), bh = H * (0.10 + ((i * 41) % 5) * 0.04);
      const bx = i * W * 0.115 - W * 0.02;
      ctx.fillStyle = '#2b3352'; ctx.fillRect(bx, gy - bh, bw, bh);
      ctx.fillStyle = 'rgba(255,220,120,.75)';
      for (let wy = gy - bh + 8; wy < gy - 6; wy += 14) {
        for (let wx = bx + 5; wx < bx + bw - 6; wx += 11) {
          if ((wx * 5 + wy * 7 + i) % 5 < 2) ctx.fillRect(wx, wy, 4, 5);
        }
      }
    }
    ctx.restore();
    // 天线
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(W * 0.14, gy); ctx.lineTo(W * 0.14, gy - H * 0.22); ctx.stroke();
    for (const dy of [0.10, 0.14, 0.18]) {
      ctx.beginPath(); ctx.moveTo(W * 0.14 - 12, gy - H * dy); ctx.lineTo(W * 0.14 + 12, gy - H * dy); ctx.stroke();
    }
    ctx.fillStyle = PAL.red; ctx.beginPath(); ctx.arc(W * 0.14, gy - H * 0.225, 3.5, 0, _TAU); ctx.fill();
    // 屋顶边缘
    ctx.fillStyle = '#8d94a8'; ctx.fillRect(0, gy + 2, W, 8);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(0, gy + 2); ctx.lineTo(W, gy + 2); ctx.stroke();
    // 水箱
    ctx.fillStyle = '#a8763e'; ctx.fillRect(W * 0.88, gy - H * 0.13, W * 0.05, H * 0.13);
    ctx.strokeStyle = INK; ctx.strokeRect(W * 0.88, gy - H * 0.13, W * 0.05, H * 0.13);
    ctx.beginPath(); ctx.moveTo(W * 0.875, gy - H * 0.13); ctx.lineTo(W * 0.905, gy - H * 0.17); ctx.lineTo(W * 0.935, gy - H * 0.13); ctx.closePath();
    ctx.fillStyle = '#8a5a34'; ctx.fill(); ctx.stroke();
    for (const dy of [0.04, 0.08]) {
      ctx.beginPath(); ctx.moveTo(W * 0.88, gy - H * dy); ctx.lineTo(W * 0.93, gy - H * dy); ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2; ctx.stroke();
    }
    _rain(e);
  },

  // 丛林：大叶子 + 藤蔓
  jungle(e) {
    const gy = e.horizon, t = e.t;
    // 藤蔓
    for (let i = 0; i < 4; i++) {
      const x = W * (0.08 + i * 0.29);
      ctx.strokeStyle = '#2f6b38'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, -6); ctx.quadraticCurveTo(x + 14 + Math.sin(t + i) * 3, gy * 0.3, x - 4, gy * 0.62); ctx.stroke();
      for (let l = 0; l < 4; l++) {
        const ly = gy * (0.10 + l * 0.14);
        ctx.beginPath(); ctx.ellipse(x + (l % 2 ? 10 : -10), ly, 11, 6, l % 2 ? 0.5 : -0.5, 0, _TAU);
        ctx.fillStyle = '#3f8a4a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      }
    }
    // 角落大叶
    for (const sd of [-1, 1]) {
      const bx = sd < 0 ? -10 : W + 10;
      for (let i = 0; i < 4; i++) {
        const a = -0.9 + i * 0.42;
        const len = H * (0.24 - i * 0.03);
        ctx.save(); ctx.translate(bx, gy + 10); ctx.scale(sd, 1); ctx.rotate(a + Math.sin(t * 1.2 + i) * 0.02);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(len * 0.45, -len * 0.42, len, -len * 0.10);
        ctx.quadraticCurveTo(len * 0.5, len * 0.10, 0, 0);
        ctx.fillStyle = i % 2 ? '#2e7d3d' : '#3f9a4e'; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(len * 0.1, -len * 0.06); ctx.lineTo(len * 0.85, -len * 0.10); ctx.stroke();
        ctx.restore();
      }
    }
    // 灌木行
    for (let i = 0; i < 10; i++) {
      const x = i * W / 9 + 20, r = 20 + (i % 3) * 7;
      Art.circle(x, gy + 6, r, i % 2 ? '#3f8a4a' : '#4fa05a');
    }
  },

  // 史前草原：火山 + 金合欢 + 蕨类
  savanna(e) {
    const gy = e.horizon, t = e.t;
    // 火山
    ctx.beginPath(); ctx.moveTo(W * 0.02, gy + 4);
    ctx.lineTo(W * 0.14, gy - H * 0.30); ctx.lineTo(W * 0.20, gy - H * 0.30);
    ctx.lineTo(W * 0.34, gy + 4); ctx.closePath();
    ctx.fillStyle = '#6d5a7a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#ff6a3d';
    ctx.beginPath(); ctx.moveTo(W * 0.135, gy - H * 0.295); ctx.lineTo(W * 0.20, gy - H * 0.295); ctx.lineTo(W * 0.19, gy - H * 0.26); ctx.lineTo(W * 0.15, gy - H * 0.26); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.globalAlpha = 0.5;
    for (let i = 0; i < 3; i++) {
      const yy = gy - H * (0.34 + i * 0.05 + ((t * 0.02 + i * 0.2) % 0.2));
      ctx.beginPath(); ctx.arc(W * (0.17 + Math.sin(t * 0.6 + i) * 0.012), yy, 12 + i * 4, 0, _TAU);
      ctx.fillStyle = '#b9aec6'; ctx.fill();
    }
    ctx.restore();
    // 金合欢
    const ax = W * 0.84;
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.fillStyle = '#7a5231';
    ctx.beginPath(); ctx.moveTo(ax - 5, gy + 6); ctx.quadraticCurveTo(ax - 2, gy - H * 0.14, ax - 12, gy - H * 0.22); ctx.lineTo(ax - 4, gy - H * 0.23);
    ctx.quadraticCurveTo(ax + 6, gy - H * 0.15, ax + 6, gy + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(ax - 6, gy - H * 0.24, W * 0.075, H * 0.035, 0, 0, _TAU);
    ctx.fillStyle = '#4c8a3c'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
    // 蕨类
    for (const sd of [-1, 1]) {
      const bx = sd < 0 ? W * 0.02 : W * 0.98;
      for (let i = 0; i < 4; i++) {
        const a = -1.15 + i * 0.3;
        ctx.save(); ctx.translate(bx, gy + 8); ctx.scale(-sd, 1); ctx.rotate(a);
        ctx.strokeStyle = '#2e7d3d'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -H * 0.14); ctx.stroke();
        for (let l = 1; l <= 4; l++) {
          const ly = -H * 0.14 * l / 5;
          ctx.beginPath(); ctx.ellipse(-6, ly, 7, 3.5, 0.5, 0, _TAU);
          ctx.fillStyle = '#3f9a4e'; ctx.fill();
          ctx.beginPath(); ctx.ellipse(6, ly, 7, 3.5, -0.5, 0, _TAU); ctx.fill();
        }
        ctx.restore();
      }
    }
  },

  // 体育场：看台 + 探照灯 + 跑道线
  stadium(e) {
    const gy = e.horizon;
    _crowd(W * 0.02, W * 0.98, gy - H * 0.15, gy - H * 0.015, e.seed % 6);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(0, gy - H * 0.015); ctx.lineTo(W, gy - H * 0.015); ctx.stroke();
    for (const sx of [0.07, 0.93]) {
      const x = W * sx;
      ctx.strokeStyle = INK; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x, gy - H * 0.42); ctx.stroke();
      ctx.fillStyle = '#4b5566'; ctx.fillRect(x - 22, gy - H * 0.47, 44, 22);
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(x - 22, gy - H * 0.47, 44, 22);
      ctx.fillStyle = '#fff8c8';
      for (const dx of [-13, 0, 13]) { ctx.beginPath(); ctx.arc(x + dx, gy - H * 0.47 + 11, 5, 0, _TAU); ctx.fill(); }
      ctx.save();
      const lg = ctx.createLinearGradient(x, gy - H * 0.46, x + (sx < 0.5 ? W * 0.30 : -W * 0.30), gy);
      lg.addColorStop(0, 'rgba(255,250,200,.22)'); lg.addColorStop(1, 'rgba(255,250,200,0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.moveTo(x - 12, gy - H * 0.46); ctx.lineTo(x + 12, gy - H * 0.46);
      ctx.lineTo(x + (sx < 0.5 ? W * 0.42 : -W * 0.42), gy + 20); ctx.lineTo(x + (sx < 0.5 ? W * 0.16 : -W * 0.16), gy + 20);
      ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const y = gy + H * (0.035 + i * 0.045);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  },

  // 实验室：瓷砖墙 + 窗 + 试剂架 + 气泡
  lab(e) {
    const gy = e.horizon, t = e.t;
    const wg = ctx.createLinearGradient(0, 0, 0, gy);
    wg.addColorStop(0, '#dff3f6'); wg.addColorStop(1, '#b7e0e8');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, gy + 4);
    ctx.strokeStyle = 'rgba(70,130,150,.18)'; ctx.lineWidth = 1.4;
    for (let x = 0; x < W; x += W * 0.045) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, gy); ctx.stroke(); }
    for (let y = 0; y < gy; y += H * 0.075) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // 窗
    const wx = W * 0.66, wy = H * 0.08, ww = W * 0.26, wh = gy - wy - H * 0.06;
    const sg = ctx.createLinearGradient(0, wy, 0, wy + wh);
    sg.addColorStop(0, e.c1); sg.addColorStop(1, e.c2);
    ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(wx, wy, ww, wh);
    ctx.strokeStyle = 'rgba(35,33,43,.6)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh);
    ctx.moveTo(wx, wy + wh * 0.55); ctx.lineTo(wx + ww, wy + wh * 0.55); ctx.stroke();
    // 试剂架
    ctx.fillStyle = '#c9a06a'; ctx.fillRect(W * 0.04, gy - H * 0.30, W * 0.17, 8);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(W * 0.04, gy - H * 0.30, W * 0.17, 8);
    ctx.fillStyle = '#c9a06a'; ctx.fillRect(W * 0.04, gy - H * 0.16, W * 0.17, 8); ctx.strokeRect(W * 0.04, gy - H * 0.16, W * 0.17, 8);
    for (const [jx, jc] of [[0.075, '#8fd18f'], [0.13, '#ff8fb1']]) {
      const x = W * jx, yb = gy - H * 0.16;
      ctx.fillStyle = 'rgba(255,255,255,.65)';
      ctx.fillRect(x - 9, yb - 22, 18, 22);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.strokeRect(x - 9, yb - 22, 18, 22);
      ctx.fillStyle = jc; ctx.fillRect(x - 7, yb - 10, 14, 9);
      ctx.fillStyle = '#8a5a34'; ctx.fillRect(x - 10, yb - 25, 20, 4);
    }
    const flasks = [[0.065, '#ff6f9c'], [0.115, '#5fd0e8'], [0.165, '#ffcf3f']];
    for (const [fxr, fc] of flasks) {
      const fx = W * fxr, fb = gy - H * 0.30;
      ctx.beginPath(); ctx.moveTo(fx - 6, fb - 26); ctx.lineTo(fx + 6, fb - 26); ctx.lineTo(fx + 6, fb - 14);
      ctx.quadraticCurveTo(fx + 14, fb - 6, fx + 8, fb); ctx.lineTo(fx - 8, fb);
      ctx.quadraticCurveTo(fx - 14, fb - 6, fx - 6, fb - 14); ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,.62)'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(fx - 9, fb - 6); ctx.quadraticCurveTo(fx, fb - 12, fx + 9, fb - 6); ctx.lineTo(fx + 8, fb); ctx.lineTo(fx - 8, fb); ctx.closePath();
      ctx.fillStyle = fc; ctx.fill();
    }
    // 气泡
    ctx.fillStyle = 'rgba(140,220,240,.5)';
    for (let i = 0; i < 7; i++) {
      const bx = W * (0.06 + ((i * 37) % 13) * 0.012) + Math.sin(t + i) * 6;
      const by = gy - H * 0.34 - ((t * 14 + i * 33) % (H * 0.26));
      ctx.beginPath(); ctx.arc(bx, by, 3 + i % 3, 0, _TAU); ctx.fill();
    }
  },

  // 工厂：管道 + 警示条 + 货箱
  factory(e) {
    const gy = e.horizon;
    const wg = ctx.createLinearGradient(0, 0, 0, gy);
    wg.addColorStop(0, '#9fb3c8'); wg.addColorStop(1, '#7c8fa6');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, gy + 4);
    ctx.strokeStyle = 'rgba(0,0,0,.10)'; ctx.lineWidth = 2;
    for (let x = 0; x < W; x += W * 0.09) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, gy); ctx.stroke(); }
    // 管道
    for (const [py, pc] of [[H * 0.09, '#5f7186'], [H * 0.15, '#8f6f5a']]) {
      ctx.fillStyle = pc; ctx.fillRect(0, py, W, H * 0.035);
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(0, py, W, H * 0.035);
      for (let x = W * 0.12; x < W; x += W * 0.18) {
        ctx.fillStyle = _shade(pc, -0.2); ctx.fillRect(x, py - 3, 10, H * 0.035 + 6);
        ctx.strokeRect(x, py - 3, 10, H * 0.035 + 6);
      }
    }
    // 阀门轮
    const vx = W * 0.34, vy = H * 0.15 + H * 0.017;
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(vx, vy, 13, 0, _TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(vx - 18, vy); ctx.lineTo(vx + 18, vy); ctx.moveTo(vx, vy - 18); ctx.lineTo(vx, vy + 18); ctx.stroke();
    // 警示条
    const sy = gy - H * 0.075;
    ctx.fillStyle = '#ffcf3f'; ctx.fillRect(0, sy, W, H * 0.05);
    ctx.save(); ctx.beginPath(); ctx.rect(0, sy, W, H * 0.05); ctx.clip();
    ctx.fillStyle = '#2b2b33';
    for (let x = -40; x < W + 40; x += 34) {
      ctx.beginPath(); ctx.moveTo(x, sy + H * 0.05); ctx.lineTo(x + 14, sy + H * 0.05); ctx.lineTo(x + 28, sy); ctx.lineTo(x + 14, sy); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.strokeRect(0, sy, W, H * 0.05);
    // 货箱
    ctx.fillStyle = '#c9a06a';
    for (const [bx, bs] of [[W * 0.02, 1], [W * 0.085, 0.8]]) {
      const bhh = H * 0.13 * bs, bww = W * 0.055 * bs;
      ctx.fillRect(bx, gy - bhh, bww, bhh);
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(bx, gy - bhh, bww, bhh);
      ctx.beginPath(); ctx.moveTo(bx, gy - bhh); ctx.lineTo(bx + bww, gy); ctx.moveTo(bx + bww, gy - bhh); ctx.lineTo(bx, gy); ctx.stroke();
    }
  },

  // 厨房：瓷砖 + 窗 + 挂锅
  kitchen(e) {
    const gy = e.horizon;
    const wg = ctx.createLinearGradient(0, 0, 0, gy);
    wg.addColorStop(0, '#fff3d6'); wg.addColorStop(1, '#ffdfae');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, gy + 4);
    ctx.strokeStyle = 'rgba(200,150,90,.22)'; ctx.lineWidth = 1.6;
    for (let x = 0; x < W; x += W * 0.05) { ctx.beginPath(); ctx.moveTo(x, gy * 0.42); ctx.lineTo(x, gy); ctx.stroke(); }
    for (let y = gy * 0.42; y < gy; y += H * 0.07) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    // 窗 + 窗帘
    const wx = W * 0.40, wy = H * 0.07, ww = W * 0.22, wh = gy * 0.60;
    const sg = ctx.createLinearGradient(0, wy, 0, wy + wh);
    sg.addColorStop(0, e.c1); sg.addColorStop(1, e.c2);
    ctx.fillStyle = sg; ctx.fillRect(wx, wy, ww, wh);
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.strokeRect(wx, wy, ww, wh);
    ctx.beginPath(); ctx.moveTo(wx + ww / 2, wy); ctx.lineTo(wx + ww / 2, wy + wh); ctx.lineWidth = 2.4; ctx.stroke();
    ctx.fillStyle = '#ff8fb1';
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(wx + (sd < 0 ? -2 : ww + 2), wy - 4);
      ctx.quadraticCurveTo(wx + (sd < 0 ? 18 : ww - 14), wy + wh * 0.5, wx + (sd < 0 ? 6 : ww - 2), wy + wh);
      ctx.lineTo(wx + (sd < 0 ? -18 : ww + 18), wy + wh + 4);
      ctx.lineTo(wx + (sd < 0 ? -18 : ww + 18), wy - 4);
      ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
    // 挂锅横杆
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(W * 0.70, gy - H * 0.30); ctx.lineTo(W * 0.98, gy - H * 0.30); ctx.stroke();
    const potCols = ['#8a8f9e', '#c46a4a', '#8a8f9e'];
    for (let i = 0; i < 3; i++) {
      const px = W * (0.76 + i * 0.07), py = gy - H * 0.30;
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(px, py + 5, 5, Math.PI, 0); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(px, py + H * 0.055, 15, 13, 0, 0, _TAU);
      ctx.fillStyle = potCols[i]; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(px - 17, py + H * 0.040); ctx.lineTo(px + 17, py + H * 0.040); ctx.lineWidth = 2.4; ctx.stroke();
    }
    // 两侧台面
    for (const sd of [-1, 1]) {
      const cx0 = sd < 0 ? 0 : W * 0.86, cw = W * 0.14;
      ctx.fillStyle = '#c9a06a'; ctx.fillRect(cx0, gy - H * 0.16, cw, H * 0.045);
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(cx0, gy - H * 0.16, cw, H * 0.045);
      ctx.fillStyle = '#fff7e0'; ctx.fillRect(cx0, gy - H * 0.115, cw, H * 0.115);
      ctx.strokeRect(cx0, gy - H * 0.115, cw, H * 0.115);
      ctx.fillStyle = 'rgba(35,33,43,.16)';
      for (let lx = cx0 + 8; lx < cx0 + cw - 6; lx += 22) ctx.fillRect(lx, gy - H * 0.10, 14, H * 0.02);
    }
  },

  // 健身房：镜面墙 + 把杆 + 射灯
  gym(e) {
    const gy = e.horizon;
    const wg = ctx.createLinearGradient(0, 0, 0, gy);
    wg.addColorStop(0, '#cfe8f7'); wg.addColorStop(1, '#a8cfe8');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, gy + 4);
    // 镜面板
    for (let i = 0; i < 3; i++) {
      const mx = W * (0.06 + i * 0.30), mw = W * 0.26, my = H * 0.10, mh = gy - my - H * 0.07;
      const mg = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
      mg.addColorStop(0, 'rgba(255,255,255,.55)'); mg.addColorStop(0.45, 'rgba(220,240,255,.28)'); mg.addColorStop(1, 'rgba(170,210,240,.38)');
      ctx.fillStyle = mg; ctx.fillRect(mx, my, mw, mh);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.strokeRect(mx, my, mw, mh);
      ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(mx + mw * 0.12, my + mh * 0.9); ctx.lineTo(mx + mw * 0.5, my + mh * 0.1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(mx + mw * 0.55, my + mh * 0.9); ctx.lineTo(mx + mw * 0.68, my + mh * 0.62); ctx.stroke();
    }
    // 把杆
    ctx.strokeStyle = INK; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(W * 0.08, gy - H * 0.20); ctx.lineTo(W * 0.92, gy - H * 0.20); ctx.stroke();
    ctx.strokeStyle = '#b8c4d4'; ctx.lineWidth = 2.4;
    for (const bx of [0.12, 0.5, 0.88]) {
      ctx.beginPath(); ctx.moveTo(W * bx, gy - H * 0.20); ctx.lineTo(W * bx, gy); ctx.stroke();
    }
    // 顶灯锥
    ctx.save();
    for (const sx of [0.2, 0.5, 0.8]) {
      const lg = ctx.createLinearGradient(0, 0, 0, gy);
      lg.addColorStop(0, 'rgba(255,255,220,.30)'); lg.addColorStop(1, 'rgba(255,255,220,0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.moveTo(W * sx - 14, 0); ctx.lineTo(W * sx + 14, 0); ctx.lineTo(W * sx + W * 0.10, gy); ctx.lineTo(W * sx - W * 0.10, gy); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  },

  // 健身操房：粉蓝撞墙 + 垫子 + 海报
  studio(e) {
    const gy = e.horizon;
    ctx.fillStyle = '#ffe9f2'; ctx.fillRect(0, 0, W, gy + 4);
    ctx.fillStyle = '#cdeef2'; ctx.fillRect(0, gy * 0.55, W, gy * 0.45 + 4);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, gy * 0.55); ctx.lineTo(W, gy * 0.55); ctx.stroke();
    // 海报
    ctx.fillStyle = '#fff'; ctx.fillRect(W * 0.06, H * 0.10, W * 0.12, H * 0.22);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.strokeRect(W * 0.06, H * 0.10, W * 0.12, H * 0.22);
    Art.star(W * 0.12, H * 0.19, H * 0.06, POP.yellow);
    ctx.fillStyle = '#ff8fb1'; ctx.fillRect(W * 0.08, H * 0.26, W * 0.08, H * 0.025);
    ctx.fillStyle = '#5fd0e8'; ctx.fillRect(W * 0.08, H * 0.295, W * 0.05, H * 0.018);
    // 垫子
    ctx.fillStyle = '#a06be0'; ctx.fillRect(0, gy + 2, W, H * 0.02);
    // 镜子
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(W * 0.62, H * 0.08, W * 0.30, gy - H * 0.22);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.strokeRect(W * 0.62, H * 0.08, W * 0.30, gy - H * 0.22);
    // 盆栽
    const px = W * 0.55, pb = gy;
    ctx.fillStyle = '#c46a4a'; ctx.beginPath(); ctx.moveTo(px - 12, pb - 16); ctx.lineTo(px + 12, pb - 16); ctx.lineTo(px + 9, pb); ctx.lineTo(px - 9, pb); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    Art.circle(px, pb - 30, 13, '#4fa05a'); Art.circle(px - 9, pb - 22, 9, '#3f8a4a'); Art.circle(px + 9, pb - 22, 9, '#5fb36a');
  },

  // 舞台：幕布 + 射灯 + 脚灯
  stage(e) {
    const gy = e.horizon, t = e.t;
    const wg = ctx.createLinearGradient(0, 0, 0, gy);
    wg.addColorStop(0, '#3a2060'); wg.addColorStop(1, '#6a3a9a');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, gy + 4);
    // 顶部帷幔
    ctx.fillStyle = '#8a2f56';
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H * 0.10);
    for (let i = 10; i >= 0; i--) {
      const x0 = i * W / 10, x1 = (i + 1) * W / 10;
      ctx.quadraticCurveTo((x0 + x1) / 2, H * 0.17, x0, H * 0.10);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#ffcf3f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, H * 0.105); ctx.lineTo(W, H * 0.105); ctx.stroke();
    // 侧幕
    for (const sd of [-1, 1]) {
      const bx = sd < 0 ? 0 : W;
      for (const [depth, col] of [[0, '#a03960'], [W * 0.035, '#8a2f56'], [W * 0.07, '#702647']]) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(bx - sd * depth, 0);
        ctx.quadraticCurveTo(bx - sd * (W * 0.10 + depth) + Math.sin(t * 0.8) * 3, gy * 0.5, bx - sd * (W * 0.06 + depth), gy);
        ctx.lineTo(bx - sd * depth - sd * W * 0.02, gy);
        ctx.lineTo(bx - sd * depth - sd * W * 0.02, 0);
        ctx.closePath(); ctx.fill();
      }
    }
    // 射灯
    ctx.save();
    for (const [sx, sc] of [[0.30, 'rgba(255,240,180,'], [0.70, 'rgba(160,230,255,']]) {
      const lg = ctx.createLinearGradient(0, 0, 0, gy);
      lg.addColorStop(0, sc + '.30)'); lg.addColorStop(1, sc + '0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.moveTo(W * sx - 16, 0); ctx.lineTo(W * sx + 16, 0); ctx.lineTo(W * sx + W * 0.13, gy); ctx.lineTo(W * sx - W * 0.13, gy); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    // 脚灯
    for (let i = 0; i < 7; i++) {
      const lx = W * (0.10 + i * 0.133);
      const lg = ctx.createRadialGradient(lx, gy + 4, 0, lx, gy + 4, 26);
      lg.addColorStop(0, 'rgba(255,235,150,.85)'); lg.addColorStop(1, 'rgba(255,235,150,0)');
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, gy + 4, 26, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(lx, gy + 3, 5, 0, _TAU); ctx.fillStyle = '#fff3b0'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    }
  },

  // 太空：行星 + 环形星环 + 陨石
  space(e) {
    const gy = e.horizon, t = e.t;
    const wg = ctx.createLinearGradient(0, 0, 0, gy);
    wg.addColorStop(0, '#0b1030'); wg.addColorStop(1, '#241653');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, gy + 4);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 70; i++) {
      const sx = ((i * 179 + 23) % 1009) / 1009 * W;
      const sy = ((i * 97 + 11) % 991) / 991 * gy;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.7 + (i % 4) * 0.2) + i));
      ctx.globalAlpha = 0.2 + 0.7 * tw;
      ctx.beginPath(); ctx.arc(sx, sy, 1 + i % 3 * 0.6, 0, _TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // 流星
    const mt = (t * 0.18) % 1;
    ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(W * (0.75 + mt * 0.2), H * (0.08 + mt * 0.12)); ctx.lineTo(W * (0.70 + mt * 0.2), H * (0.02 + mt * 0.12)); ctx.stroke();
    ctx.lineCap = 'butt';
    // 行星
    const px = W * 0.80, py = gy - H * 0.34, pr = H * 0.16;
    ctx.save();
    ctx.beginPath(); ctx.ellipse(px, py, pr * 1.7, pr * 0.36, -0.28, 0, _TAU);
    ctx.strokeStyle = 'rgba(255,210,120,.75)'; ctx.lineWidth = pr * 0.22; ctx.stroke();
    ctx.restore();
    const pg = ctx.createRadialGradient(px - pr * 0.35, py - pr * 0.35, pr * 0.1, px, py, pr);
    pg.addColorStop(0, '#c9a2ff'); pg.addColorStop(0.6, '#8b6bd9'); pg.addColorStop(1, '#5b3aa8');
    ctx.beginPath(); ctx.arc(px, py, pr, 0, _TAU); ctx.fillStyle = pg; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2.6; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(px, py + pr * 0.1, pr * 0.85, pr * 0.30, 0.1, 0.3, 2.6); ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.ellipse(px, py, pr * 1.7, pr * 0.36, -0.28, 0, Math.PI);
    ctx.strokeStyle = 'rgba(255,230,160,.95)'; ctx.lineWidth = pr * 0.22; ctx.stroke();
    ctx.restore();
    // 小卫星
    const mx = W * 0.10, my = gy - H * 0.42;
    Art.circle(mx, my, pr * 0.34, '#c9c4d6');
    ctx.fillStyle = 'rgba(90,80,110,.35)';
    for (const [dx, dy, rr] of [[-6, -4, 5], [7, 3, 4], [2, 10, 3]]) {
      ctx.beginPath(); ctx.arc(mx + dx, my + dy, rr, 0, _TAU); ctx.fill();
    }
    // 漂浮陨石
    for (let i = 0; i < 4; i++) {
      const rx = W * (0.16 + i * 0.22), ry = gy - H * (0.18 + (i % 2) * 0.16) + Math.sin(t * 0.9 + i) * 4;
      ctx.beginPath();
      ctx.moveTo(rx - 7, ry); ctx.lineTo(rx - 3, ry - 6); ctx.lineTo(rx + 4, ry - 5); ctx.lineTo(rx + 8, ry + 1); ctx.lineTo(rx + 2, ry + 5); ctx.lineTo(rx - 4, ry + 4); ctx.closePath();
      ctx.fillStyle = '#6f6a85'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    }
  },

  // 道场：木墙 + 障子窗 + 灯笼
  dojo(e) {
    const gy = e.horizon, t = e.t;
    const wg = ctx.createLinearGradient(0, 0, 0, gy);
    wg.addColorStop(0, '#3b2a22'); wg.addColorStop(1, '#553d30');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, gy + 4);
    // 障子窗（发光）
    for (let i = 0; i < 3; i++) {
      const px = W * (0.14 + i * 0.26), py = H * 0.12, pw = W * 0.18, ph = gy - py - H * 0.08;
      const pg = ctx.createLinearGradient(0, py, 0, py + ph);
      pg.addColorStop(0, '#ffe9b0'); pg.addColorStop(1, '#ffcf7a');
      ctx.fillStyle = pg; ctx.fillRect(px, py, pw, ph);
      ctx.strokeStyle = '#2a1c14'; ctx.lineWidth = 4; ctx.strokeRect(px, py, pw, ph);
      ctx.strokeStyle = 'rgba(90,60,30,.8)'; ctx.lineWidth = 2;
      for (let k = 1; k < 3; k++) { ctx.beginPath(); ctx.moveTo(px + pw * k / 3, py); ctx.lineTo(px + pw * k / 3, py + ph); ctx.stroke(); }
      for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(px, py + ph * k / 4); ctx.lineTo(px + pw, py + ph * k / 4); ctx.stroke(); }
      // 窗外竹影
      ctx.strokeStyle = 'rgba(60,90,50,.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px + pw * 0.2, py + ph); ctx.quadraticCurveTo(px + pw * 0.3, py + ph * 0.5, px + pw * 0.25, py + ph * 0.15); ctx.stroke();
    }
    // 横梁
    ctx.fillStyle = '#2a1c14'; ctx.fillRect(0, H * 0.045, W, H * 0.05);
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(0, H * 0.045, W, H * 0.05);
    // 柱
    for (const cx of [0.02, 0.98]) {
      ctx.fillStyle = '#2f2016'; ctx.fillRect(W * cx - 9, 0, 18, gy);
      ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.strokeRect(W * cx - 9, 0, 18, gy);
    }
    // 灯笼
    for (const [lx, phase] of [[0.08, 0], [0.92, 1.4]]) {
      const sway = Math.sin(t * 1.3 + phase) * 0.06;
      ctx.save(); ctx.translate(W * lx, H * 0.10); ctx.rotate(sway);
      ctx.strokeStyle = INK; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 16); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, 30, 13, 17, 0, 0, _TAU);
      const lg = ctx.createRadialGradient(0, 26, 2, 0, 30, 24);
      lg.addColorStop(0, '#ff9a6b'); lg.addColorStop(1, '#e8503a');
      ctx.fillStyle = lg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = '#2b2b33'; ctx.fillRect(-6, 12, 12, 5); ctx.fillRect(-6, 44, 12, 5);
      ctx.restore();
    }
  },

  // 外星：双月 + 圆顶城 + 漂浮岩 + 水晶植物
  alien(e) {
    const gy = e.horizon, t = e.t;
    const wg = ctx.createLinearGradient(0, 0, 0, gy);
    wg.addColorStop(0, '#2a1240'); wg.addColorStop(0.6, '#5a2460'); wg.addColorStop(1, '#8a3a6a');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, gy + 4);
    ctx.fillStyle = 'rgba(255,255,255,.7)';
    for (let i = 0; i < 30; i++) {
      const sx = ((i * 211 + 17) % 1009) / 1009 * W, sy = ((i * 133 + 7) % 991) / 991 * gy * 0.7;
      ctx.globalAlpha = 0.2 + 0.5 * Math.abs(Math.sin(t + i)); ctx.beginPath(); ctx.arc(sx, sy, 1.2, 0, _TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    Art.circle(W * 0.86, H * 0.16, H * 0.075, '#ffb1d8');
    Art.circle(W * 0.75, H * 0.09, H * 0.04, '#a8f0d8');
    // 城市圆顶
    for (const [cx, cr, ch] of [[0.10, 0.06, 0.10], [0.24, 0.045, 0.14], [0.55, 0.05, 0.08], [0.70, 0.07, 0.12], [0.92, 0.04, 0.09]]) {
      const bx = W * cx, br = W * cr, bh = H * ch;
      ctx.beginPath(); ctx.arc(bx, gy - bh, br, Math.PI, _TAU); ctx.closePath();
      ctx.fillStyle = '#8fd8e8'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.35)';
      ctx.beginPath(); ctx.arc(bx - br * 0.3, gy - bh - br * 0.25, br * 0.3, 0, _TAU); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(bx, gy - bh - br); ctx.lineTo(bx, gy - bh - br - H * 0.05); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx, gy - bh - br - H * 0.055, 3, 0, _TAU); ctx.fillStyle = '#ffcf3f'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,240,170,.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx - br * 0.5, gy - bh + br * 0.25); ctx.lineTo(bx - br * 0.3, gy - bh + br * 0.25); ctx.stroke();
    }
    // 漂浮岩
    for (let i = 0; i < 3; i++) {
      const rx = W * (0.34 + i * 0.22), ry = gy - H * (0.30 + (i % 2) * 0.10) + Math.sin(t * 0.8 + i * 2) * 5;
      ctx.beginPath(); ctx.moveTo(rx - 12, ry); ctx.lineTo(rx - 4, ry - 8); ctx.lineTo(rx + 9, ry - 5); ctx.lineTo(rx + 12, ry + 4); ctx.lineTo(rx + 2, ry + 8); ctx.closePath();
      ctx.fillStyle = '#7a5a8a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    }
    // 水晶植物
    for (const [bx, sc] of [[0.04, 1], [0.96, 0.8]]) {
      for (let i = 0; i < 3; i++) {
        const hh = H * (0.10 + i * 0.03) * sc;
        ctx.beginPath();
        ctx.moveTo(W * bx + (i - 1) * 10, gy);
        ctx.lineTo(W * bx + (i - 1) * 12, gy - hh);
        ctx.lineTo(W * bx + (i - 1) * 6 + 4, gy);
        ctx.closePath();
        ctx.fillStyle = i % 2 ? '#5fd0e8' : '#a06be0'; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      }
    }
  },

  // 海滩：海面 + 帆船 + 棕榈 + 遮阳伞
  beach(e) {
    const gy = e.horizon, t = e.t;
    const seaY = gy - H * 0.06;
    const sg = ctx.createLinearGradient(0, seaY, 0, gy + 4);
    sg.addColorStop(0, '#48c8e0'); sg.addColorStop(1, '#1a8ab8');
    ctx.fillStyle = sg; ctx.fillRect(0, seaY, W, gy - seaY + 4);
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const wy = seaY + 4 + i * (gy - seaY) / 3.4;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 40) {
        const yy = wy + Math.sin(x * 0.02 + t * 2 + i) * 1.6;
        x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // 帆船
    const bx = W * 0.70 + Math.sin(t * 0.7) * 3, by = seaY + 3;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(bx, by - H * 0.10); ctx.lineTo(bx + W * 0.035, by - 3); ctx.lineTo(bx, by - 3); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx - 2, by - H * 0.10); ctx.lineTo(bx + 2, by - 3); ctx.stroke();
    ctx.fillStyle = '#e8503a'; ctx.beginPath(); ctx.moveTo(bx - 22, by - 3); ctx.lineTo(bx + 22, by - 3); ctx.lineTo(bx + 14, by + 5); ctx.lineTo(bx - 14, by + 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    // 海鸥
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    for (const [gx, gyy] of [[0.30, 0.12], [0.38, 0.08]]) {
      const x = W * gx + t * 6 % 20, y = H * gyy;
      ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.quadraticCurveTo(x - 3, y - 5, x, y); ctx.quadraticCurveTo(x + 3, y - 5, x + 7, y); ctx.stroke();
    }
    _palm(W * 0.06, gy + 8, H * 0.38);
    // 遮阳伞
    const ux = W * 0.90, uy = gy - H * 0.20;
    ctx.strokeStyle = INK; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(ux, uy); ctx.lineTo(ux - 4, gy + 8); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a0 = Math.PI + i * Math.PI / 4, a1 = a0 + Math.PI / 4;
      ctx.beginPath(); ctx.moveTo(ux, uy);
      ctx.arc(ux, uy, H * 0.12, a0, a1); ctx.closePath();
      ctx.fillStyle = i % 2 ? '#ff8fb1' : '#fff7e0'; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(W * 0.82, gy + 10, 34, 8, 0, 0, _TAU);
    ctx.fillStyle = '#ffcf3f'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  },

  // 云海：大朵云 + 光带
  clouds(e) {
    const gy = e.horizon, t = e.t;
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const cw = W * (0.16 + (i % 3) * 0.05);
      const cx = ((i * W * 0.21 + t * (5 + i) + 60) % (W + cw)) - cw / 2;
      const cy = gy + H * 0.02 - (i % 2) * H * 0.03;
      _puff(cx, cy, cw, cw * 0.42, i % 2 ? '#ffffff' : '#fdf3ff', 0.96);
    }
    for (let i = 0; i < 3; i++) {
      const cw = W * 0.10;
      const cx = ((i * W * 0.4 + t * 3 + 120) % (W + cw)) - cw / 2;
      const cy = H * (0.16 + (i % 2) * 0.10);
      _puff(cx, cy, cw, cw * 0.45, '#ffffff', 0.75);
    }
    ctx.restore();
    // 光带
    ctx.save(); ctx.globalAlpha = 0.20;
    ctx.fillStyle = '#fff9c9';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      const x0 = W * (0.18 + i * 0.10);
      ctx.moveTo(x0, 0); ctx.lineTo(x0 + W * 0.06, 0); ctx.lineTo(x0 - W * 0.10, gy); ctx.lineTo(x0 - W * 0.16, gy); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  },

  // 沙漠：台地 + 仙人掌 + 风滚草
  desert(e) {
    const gy = e.horizon, t = e.t;
    // 台地
    for (const [mx, mw, mh] of [[0.10, 0.16, 0.20], [0.82, 0.14, 0.15]]) {
      const bx = W * mx, bw = W * mw, bh = H * mh;
      ctx.beginPath();
      ctx.moveTo(bx, gy + 4);
      ctx.lineTo(bx + bw * 0.10, gy - bh);
      ctx.lineTo(bx + bw * 0.90, gy - bh);
      ctx.lineTo(bx + bw, gy + 4); ctx.closePath();
      ctx.fillStyle = '#c46a4a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.2; ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      ctx.fillRect(bx + bw * 0.12, gy - bh * 0.92, bw * 0.2, bh * 0.85);
    }
    // 仙人掌
    for (const [cx, sc] of [[0.30, 1], [0.68, 0.75]]) {
      const x = W * cx, h = H * 0.16 * sc, w = 10 * sc;
      ctx.fillStyle = '#4fa05a';
      Art.rrect(x - w / 2, gy - h, w, h, w / 2, '#4fa05a');
      ctx.beginPath(); ctx.ellipse(x - w * 0.85, gy - h * 0.62, w * 0.5, h * 0.18, 0, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + w * 0.85, gy - h * 0.42, w * 0.5, h * 0.16, 0, 0, _TAU); ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(x - w * 0.85, gy - h * 0.62, w * 0.5, 0, _TAU); ctx.stroke();
    }
    // 风滚草
    const tx = ((t * 26) % (W + 80)) - 40, ty = gy + H * 0.03;
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(tx, ty, 7 + i * 2.2, i * 0.8, i * 0.8 + 4); ctx.stroke();
    }
    // 热浪
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      const wy = gy - H * (0.06 + i * 0.07);
      ctx.beginPath();
      for (let x = 0; x <= W; x += 30) {
        const yy = wy + Math.sin(x * 0.03 + t * 2.4 + i * 2) * 1.4;
        x === 0 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  },

  // 夜空小镇：屋顶剪影 + 灯窗 + 云
  nightsky(e) {
    const gy = e.horizon, t = e.t;
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const bw = W * (0.10 + (i % 3) * 0.022), bh = H * (0.10 + ((i * 31) % 4) * 0.035);
      const bx = i * W * 0.135 - W * 0.02;
      ctx.fillStyle = '#1c1636'; ctx.fillRect(bx, gy - bh, bw, bh + 6);
      // 双坡屋顶
      ctx.beginPath(); ctx.moveTo(bx - 6, gy - bh); ctx.lineTo(bx + bw / 2, gy - bh - H * 0.065); ctx.lineTo(bx + bw + 6, gy - bh); ctx.closePath();
      ctx.fillStyle = '#241b42'; ctx.fill();
      // 烟囱
      if (i % 3 === 1) {
        ctx.fillStyle = '#1a1430';
        ctx.fillRect(bx + bw * 0.68, gy - bh - H * 0.055, 9, H * 0.05);
      }
      // 灯窗
      ctx.fillStyle = 'rgba(255,220,130,.9)';
      if (i % 2 === 0) ctx.fillRect(bx + bw * 0.18, gy - bh + 8, 7, 9);
      if (i % 3 === 0) ctx.fillRect(bx + bw * 0.58, gy - bh + 8, 7, 9);
      if (i % 4 === 2) ctx.fillRect(bx + bw * 0.36, gy - bh + H * 0.03, 7, 9);
    }
    // 教堂尖顶
    const cx = W * 0.52;
    ctx.fillStyle = '#161030';
    ctx.fillRect(cx - 10, gy - H * 0.24, 20, H * 0.24);
    ctx.beginPath(); ctx.moveTo(cx - 13, gy - H * 0.24); ctx.lineTo(cx, gy - H * 0.36); ctx.lineTo(cx + 13, gy - H * 0.24); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,130,.9)'; ctx.fillRect(cx - 3, gy - H * 0.18, 6, 10);
    ctx.restore();
    // 云带
    ctx.save(); ctx.globalAlpha = 0.30;
    _puff(W * 0.22 + Math.sin(t * 0.3) * 20, gy - H * 0.30, W * 0.20, H * 0.07, '#ffffff', null);
    _puff(W * 0.70 - Math.sin(t * 0.25) * 16, gy - H * 0.20, W * 0.16, H * 0.06, '#ffffff', null);
    ctx.restore();
  },

  // 操场：校舍 + 围墙 + 树
  track(e) {
    const gy = e.horizon;
    // 校舍
    const bx = W * 0.18, bw = W * 0.64, bh = H * 0.24;
    ctx.fillStyle = '#f2e2c4'; ctx.fillRect(bx, gy - bh, bw, bh);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.4; ctx.strokeRect(bx, gy - bh, bw, bh);
    ctx.fillStyle = '#c46a4a'; ctx.fillRect(bx - 6, gy - bh - H * 0.045, bw + 12, H * 0.05);
    ctx.strokeRect(bx - 6, gy - bh - H * 0.045, bw + 12, H * 0.05);
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 0; i < 5; i++) {
      for (const row of [0, 1]) {
        const wx = bx + bw * (0.10 + i * 0.17), wy = gy - bh + H * (0.055 + row * 0.10);
        ctx.fillRect(wx, wy, bw * 0.075, H * 0.065);
        ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.strokeRect(wx, wy, bw * 0.075, H * 0.065);
      }
    }
    // 钟
    ctx.beginPath(); ctx.arc(bx + bw / 2, gy - bh + H * 0.035, H * 0.032, 0, _TAU);
    ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx + bw / 2, gy - bh + H * 0.035); ctx.lineTo(bx + bw / 2, gy - bh + H * 0.015); ctx.stroke();
    // 围墙
    for (let x = 0; x < W; x += 34) {
      ctx.fillStyle = '#d8cdb8'; ctx.fillRect(x, gy - H * 0.055, 30, H * 0.055);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.strokeRect(x, gy - H * 0.055, 30, H * 0.055);
    }
    // 树
    _tree(W * 0.05, gy + 4, H * 0.22, '#63b25c');
    _tree(W * 0.95, gy + 8, H * 0.26, '#7bc46a');
  },

  // 池塘（呱呱火箭）：远岸林带 + 透视水波 + 深浅荷叶 + 层层芦苇 + 蜻蜓
  pond(e) {
    const gy = e.horizon, t = e.t;
    const hor = gy + H * 0.006;
    // 远近两层林岸
    const bank = (col, base, amp, step, ph) => {
      ctx.beginPath(); ctx.moveTo(-8, hor + 2);
      for (let x = -8; x <= W + 16; x += step) {
        const k = Math.sin(x * 0.017 + ph) * 0.55 + Math.sin(x * 0.041 + ph * 2.3) * 0.45;
        ctx.lineTo(x, hor - base - Math.abs(k) * amp);
      }
      ctx.lineTo(W + 16, hor + 2); ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
    };
    bank('#a9d79e', H * 0.055, H * 0.030, 52, 1.2);
    bank('#86c67f', H * 0.028, H * 0.018, 38, 4.1);
    // 水面（近深远浅）
    const wg = ctx.createLinearGradient(0, hor, 0, H);
    wg.addColorStop(0, '#d6f2f8'); wg.addColorStop(0.30, '#98d9ea'); wg.addColorStop(1, '#3f9cbd');
    ctx.fillStyle = wg; ctx.fillRect(0, hor, W, H - hor + 2);
    ctx.save(); ctx.beginPath(); ctx.rect(0, hor, W, H - hor + 2); ctx.clip();
    // 透视横向水波：越近越粗越疏
    for (let i = 0; i < 13; i++) {
      const q = (i + 1) / 13;
      const y = hor + Math.pow(q, 1.55) * (H - hor);
      const drift = ((i * 197 + t * (14 + q * 46)) % (W + 160)) - 80;
      ctx.strokeStyle = `rgba(255,255,255,${0.10 + q * 0.16})`;
      ctx.lineWidth = 1 + q * 2.2;
      ctx.beginPath();
      for (let x = -30; x <= W + 30; x += 26) {
        const yy = y + Math.sin(x * 0.030 + t * 1.7 + i * 1.9) * (0.8 + q * 3);
        x === -30 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy);
      }
      ctx.stroke();
      // 高光短线
      ctx.fillStyle = `rgba(255,255,255,${0.08 + q * 0.12})`;
      ctx.fillRect(drift - W * (0.02 + q * 0.07), y + 2 + q * 2, W * (0.03 + q * 0.10), 1.5 + q * 2.5);
    }
    // 太阳倒影
    ctx.fillStyle = 'rgba(255,255,215,.22)';
    for (let i = 0; i < 8; i++) {
      const q = i / 8, y = hor + Math.pow(q, 1.5) * (H - hor);
      const w0 = W * (0.03 + q * 0.09);
      ctx.fillRect(W * 0.72 - w0 / 2 + Math.sin(t * 1.4 + i * 2.1) * 7, y, w0, 1.6 + q * 3);
    }
    ctx.restore();
    // 深浅荷叶（按深度缩放压扁，避开画面中央主荷叶区）
    const pads = [
      [0.10, 0.10, 0.55], [0.33, 0.16, 0.62], [0.70, 0.12, 0.58], [0.90, 0.20, 0.72],
      [0.17, 0.34, 0.95], [0.83, 0.36, 1.0], [0.06, 0.52, 1.2], [0.94, 0.50, 1.15],
      [0.36, 0.62, 1.35], [0.68, 0.66, 1.4], [0.20, 0.86, 1.8], [0.85, 0.90, 1.9],
    ];
    for (const [u, v, sc] of pads) {
      const r = H * 0.040 * sc;
      const x = W * u + Math.sin(t * 0.55 + u * 11) * (2 + v * 3);
      const y = hor + v * (H - hor);
      const ry = r * (0.20 + v * 0.14);
      ctx.beginPath(); ctx.ellipse(x, y, r, ry, 0, 0, _TAU);
      ctx.fillStyle = v > 0.45 ? '#4ea963' : '#67bd74'; ctx.fill();
      ctx.strokeStyle = 'rgba(30,80,48,.50)'; ctx.lineWidth = 1.5; ctx.stroke();
      // 缺口（水色补）
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + r * 0.72, y - ry * 0.18); ctx.lineTo(x + r * 0.55, y + ry * 0.62); ctx.closePath();
      ctx.fillStyle = 'rgba(150,214,232,.85)'; ctx.fill();
      // 叶脉高光
      ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(x - r * 0.16, y - ry * 0.24, r * 0.52, ry * 0.42, 0, Math.PI * 1.05, Math.PI * 1.72); ctx.stroke();
    }
    // 前岸大荷叶一角（右下，出画面）
    ctx.beginPath(); ctx.ellipse(W * 1.01, H * 0.985, H * 0.19, H * 0.065, -0.06, 0, _TAU);
    ctx.fillStyle = '#3f8f54'; ctx.fill();
    ctx.strokeStyle = 'rgba(20,60,36,.55)'; ctx.lineWidth = 2; ctx.stroke();
    // 荷花
    const lotus = (x, y, r) => {
      for (let i = -2; i <= 2; i++) {
        const a = -Math.PI / 2 + i * 0.42;
        ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.34, r * 0.52, a + Math.PI / 2, 0, _TAU);
        ctx.fillStyle = i % 2 ? '#ffb7cf' : '#ff96b8'; ctx.fill();
        ctx.strokeStyle = 'rgba(120,40,70,.45)'; ctx.lineWidth = 1.2; ctx.stroke();
      }
      Art.circle(x, y - r * 0.10, r * 0.30, '#ffd94a');
    };
    lotus(W * 0.845, hor + (H - hor) * 0.315, H * 0.022);
    lotus(W * 0.115, hor + (H - hor) * 0.72, H * 0.048);
    // 芦苇：远排岸边 + 左右近景大株（出画面造景深）
    const reed = (x, baseY, h, lean, ph) => {
      const sw = Math.sin(t * 1.5 + ph) * h * 0.05;
      ctx.strokeStyle = '#3f8a4a'; ctx.lineWidth = Math.max(2, h * 0.045); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, baseY);
      ctx.quadraticCurveTo(x + lean * h * 0.3 + sw, baseY - h * 0.55, x + lean * h * 0.6 + sw, baseY - h);
      ctx.stroke();
      ctx.lineWidth = Math.max(1.5, h * 0.028);
      ctx.beginPath(); ctx.moveTo(x, baseY - h * 0.34);
      ctx.quadraticCurveTo(x + lean * h * 0.42, baseY - h * 0.55, x + lean * h * 0.52, baseY - h * 0.78);
      ctx.moveTo(x, baseY - h * 0.22);
      ctx.quadraticCurveTo(x - lean * h * 0.34, baseY - h * 0.42, x - lean * h * 0.40, baseY - h * 0.62);
      ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.ellipse(x + lean * h * 0.6 + sw, baseY - h - h * 0.05, h * 0.035, h * 0.085, lean * 0.12, 0, _TAU);
      ctx.fillStyle = '#8a5a34'; ctx.fill();
      ctx.strokeStyle = 'rgba(60,36,18,.5)'; ctx.lineWidth = 1; ctx.stroke();
    };
    for (const [x, sd] of [[0.035, 1], [0.965, -1]]) {
      for (let i = 0; i < 4; i++) reed(W * x + sd * i * W * 0.016, hor + 2, H * (0.05 + (i % 2) * 0.016), sd, i * 1.7 + x * 30);
    }
    reed(W * 0.115, H * 0.93, H * 0.30, 0.35, 2.2);
    reed(W * 0.905, H * 0.97, H * 0.34, -0.30, 5.1);
    // 蜻蜓
    const dragon = (dx0, dy0, ph) => {
      const dx = dx0 + Math.sin(t * 0.8 + ph) * W * 0.06;
      const dy = dy0 + Math.cos(t * 1.1 + ph) * H * 0.018;
      ctx.strokeStyle = '#3fb6cf'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(dx - 10, dy); ctx.lineTo(dx + 10, dy); ctx.stroke();
      ctx.fillStyle = 'rgba(200,242,255,.75)';
      const flap = Math.sin(t * 26 + ph) * 0.25;
      ctx.beginPath(); ctx.ellipse(dx - 4, dy - 6, 8, 2.6, 0.25 + flap, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(dx + 4, dy - 6, 8, 2.6, -0.25 - flap, 0, _TAU); ctx.fill();
      Art.circle(dx + 11, dy, 3.2, '#ff5a3d');
    };
    dragon(W * 0.62, H * 0.30, 0.4);
    dragon(W * 0.36, H * 0.60, 2.6);
  },

  // 城市公路（飞车特技）：双层楼群剪影 + 透视路灯 + 直升机探照 + 高架路面
  highway(e) {
    const gy = e.horizon, t = e.t;
    const night = !!e.dark;
    const roadY = gy + H * 0.02;
    // 楼群剪影
    const skyline = (col, hMin, hMax, litCol, litChance, yBase) => {
      let x = -W * 0.02, i = 0;
      while (x < W) {
        const bw = W * (0.05 + ((i * 37) % 5) * 0.013);
        const bh = H * (hMin + ((i * 53) % 7) / 7 * (hMax - hMin));
        ctx.fillStyle = col;
        ctx.fillRect(x, yBase - bh, bw, bh + H * 0.10);
        if (litCol) {
          ctx.fillStyle = litCol;
          for (let wy = yBase - bh + H * 0.03; wy < yBase - H * 0.02; wy += H * 0.045) {
            for (let wx = x + bw * 0.18; wx < x + bw * 0.84; wx += bw * 0.30) {
              if (((wx * 13 + wy * 7) | 0) % 5 < litChance) ctx.fillRect(wx, wy, bw * 0.13, H * 0.018);
            }
          }
        }
        x += bw + W * 0.008;
        i++;
      }
    };
    skyline(night ? '#16203a' : 'rgba(90,80,130,.45)', 0.14, 0.30, night ? 'rgba(255,225,140,.55)' : null, 2, roadY - H * 0.10);
    skyline(night ? '#0e1526' : 'rgba(62,54,96,.62)', 0.08, 0.19, night ? 'rgba(255,220,120,.8)' : 'rgba(255,240,180,.35)', 3, roadY - H * 0.02);
    // 透视路灯一排（由远到近变大变亮）
    for (let i = 0; i < 6; i++) {
      const q = i / 6;
      const lx = W * (0.06 + q * 1.02);
      const lh = H * (0.12 + q * 0.22);
      const baseY = roadY + q * H * 0.10;
      const ly = baseY - lh;
      ctx.strokeStyle = night ? '#2a3348' : '#3c4256';
      ctx.lineWidth = Math.max(2.5, lh * 0.03);
      ctx.beginPath(); ctx.moveTo(lx, baseY + 2); ctx.lineTo(lx, ly); ctx.stroke();
      ctx.beginPath(); ctx.arc(lx, ly, Math.max(4, lh * 0.055), 0, _TAU);
      ctx.fillStyle = night ? 'rgba(255,214,140,.95)' : 'rgba(255,232,170,.9)'; ctx.fill();
      if (night) {
        const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, lh * 0.5);
        lg.addColorStop(0, 'rgba(255,214,140,.35)'); lg.addColorStop(1, 'rgba(255,214,140,0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(lx, ly, lh * 0.5, 0, _TAU); ctx.fill();
      }
    }
    // 直升机（盘旋 + 探照）
    const hx = W * 0.70 + Math.sin(t * 0.6) * W * 0.05, hy = H * 0.15 + Math.cos(t * 0.9) * H * 0.012;
    const beam = ctx.createLinearGradient(hx, hy, hx - W * 0.30, roadY + H * 0.12);
    beam.addColorStop(0, night ? 'rgba(255,240,180,.30)' : 'rgba(255,255,255,.22)');
    beam.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(hx + H * 0.02, hy + H * 0.02);
    ctx.lineTo(hx - W * 0.28, roadY + H * 0.14);
    ctx.lineTo(hx - W * 0.14, roadY + H * 0.14);
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(hx, hy);
    // 尾梁
    ctx.beginPath(); ctx.moveTo(H * 0.05, -H * 0.008); ctx.lineTo(H * 0.14, -H * 0.022); ctx.lineTo(H * 0.14, H * 0.008); ctx.closePath();
    ctx.fillStyle = night ? '#2c3550' : '#3d465e'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    // 尾旋翼
    ctx.beginPath(); ctx.ellipse(H * 0.145, -H * 0.006, 2.5, H * 0.024, 0, 0, _TAU); ctx.stroke();
    // 机身
    ctx.beginPath(); ctx.ellipse(0, 0, H * 0.075, H * 0.045, 0, 0, _TAU);
    ctx.fillStyle = night ? '#39445c' : '#4d5870'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    // 驾驶舱
    ctx.beginPath(); ctx.ellipse(-H * 0.032, -H * 0.006, H * 0.026, H * 0.020, 0, 0, _TAU);
    ctx.fillStyle = '#a8dcf2'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    // 起落橇
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-H * 0.05, H * 0.045); ctx.lineTo(H * 0.05, H * 0.045);
    ctx.moveTo(-H * 0.03, H * 0.045); ctx.lineTo(-H * 0.03, H * 0.030);
    ctx.moveTo(H * 0.03, H * 0.045); ctx.lineTo(H * 0.03, H * 0.030);
    ctx.stroke();
    // 主旋翼（旋转模糊）
    ctx.strokeStyle = 'rgba(35,33,43,.75)'; ctx.lineWidth = 2;
    const rot = t * 22;
    for (let i = 0; i < 2; i++) {
      const a = rot + i * Math.PI;
      ctx.beginPath(); ctx.ellipse(0, -H * 0.055, Math.abs(Math.cos(a)) * H * 0.105 + H * 0.014, 2.5, 0, 0, _TAU); ctx.stroke();
    }
    ctx.globalAlpha = 0.22;
    ctx.beginPath(); ctx.ellipse(0, -H * 0.055, H * 0.105, H * 0.012, 0, 0, _TAU); ctx.fillStyle = '#889'; ctx.fill();
    ctx.globalAlpha = 1;
    // 警灯
    if (Math.sin(t * 10) > 0) Art.circle(0, H * 0.028, 3, '#ff4a3a');
    ctx.restore();
    // 路面
    const rg2 = ctx.createLinearGradient(0, roadY, 0, H);
    rg2.addColorStop(0, night ? '#232a3d' : '#565d6d');
    rg2.addColorStop(1, night ? '#151a28' : '#3c4152');
    ctx.fillStyle = rg2; ctx.fillRect(0, roadY, W, H - roadY);
    // 路缘亮线
    ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fillRect(0, roadY, W, 2.5);
    ctx.save();
    ctx.beginPath(); ctx.rect(0, roadY, W, H - roadY); ctx.clip();
    // 双向黄线（透视微斜）
    ctx.strokeStyle = night ? 'rgba(255,205,110,.55)' : 'rgba(255,214,110,.8)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.moveTo(-W * 0.03, roadY + H * (0.20 + i * 0.24)); ctx.lineTo(W * 1.03, roadY + H * (0.16 + i * 0.24)); ctx.stroke();
    }
    // 护栏柱
    for (let i = 0; i < 10; i++) {
      const q = i / 10, px2 = W * (0.02 + q * 1.02), py2 = roadY + H * 0.035 + q * H * 0.02;
      ctx.fillStyle = night ? 'rgba(160,170,190,.28)' : 'rgba(230,235,245,.5)';
      ctx.fillRect(px2, py2 - H * 0.02 - q * H * 0.01, 3 + q * 2, H * 0.02 + q * H * 0.01);
    }
    ctx.restore();
  },
};

const KIT_STAGE = {
  frisbee: 'ruins',
  umbrella: 'street', wiper: 'street',
  thunder: 'rooftop',
  dino: 'candyvol',
  frogrocket: 'pond',
  stuntbike: 'highway',
  hurdle: 'stadium', shoot: 'stadium',
  pinchlab: 'lab', softcatch: 'lab',
  recycle: 'factory',
  kitchen: 'kitchen',
  sneezymoon: 'nightsky',
  crabs: 'beach',
  rollmarch: 'gym', cheek: 'gym',
  dialogue: 'alien',
  dancer: 'stage', beatkeep: 'stage', scrub: 'stage',
  bugcatch: 'meadow',
  thea: 'clouds', migratory: 'clouds',
  samurai: 'dojo', grabstick: 'dojo',
  petrope: 'track',
  guardian: 'space',
  flexgerm: 'studio',
};

function _kitStageName() {
  const k = globalThis.__kitId;
  if (!k) return null;
  return KIT_STAGE[String(k).replace(/2$/, '')] || null;
}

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

  // 卡通人脸 v2：大眼 + 视线 + 眨眼 + 眉毛 + 多种嘴型
  face(x, y, r, mood, ink, opt) {
    const c = ink || INK;
    const o = opt || {};
    const t = (typeof nowSec === 'function') ? nowSec() : 0;
    const ex = r * 0.34, ey = -r * 0.06;
    const look = o.look || 0;
    let eyes = o.eyes;
    if (!eyes) eyes = mood === 'ouch' ? 'x' : mood === 'flat' ? 'flat' : 'dot';
    const seed = Math.round(x * 7 + y * 13);
    const blinking = eyes === 'dot' && (((t + (seed % 13) * 0.37) % 3.7) < 0.12);
    // 腮红
    if (o.blush !== false) {
      ctx.fillStyle = 'rgba(255,110,110,.32)';
      ctx.beginPath(); ctx.ellipse(x - r * 0.58, y + r * 0.25, r * 0.15, r * 0.09, 0, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + r * 0.58, y + r * 0.25, r * 0.15, r * 0.09, 0, 0, _TAU); ctx.fill();
    }
    // 眼睛
    ctx.lineCap = 'round';
    if (blinking || eyes === 'closed') {
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.6, r * 0.085);
      ctx.beginPath();
      ctx.moveTo(x - ex - r * 0.13, y + ey); ctx.quadraticCurveTo(x - ex, y + ey + r * 0.09, x - ex + r * 0.13, y + ey);
      ctx.moveTo(x + ex - r * 0.13, y + ey); ctx.quadraticCurveTo(x + ex, y + ey + r * 0.09, x + ex + r * 0.13, y + ey);
      ctx.stroke();
    } else if (eyes === 'happy') {
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.8, r * 0.095);
      ctx.beginPath();
      ctx.moveTo(x - ex - r * 0.15, y + ey + r * 0.05); ctx.quadraticCurveTo(x - ex, y + ey - r * 0.14, x - ex + r * 0.15, y + ey + r * 0.05);
      ctx.moveTo(x + ex - r * 0.15, y + ey + r * 0.05); ctx.quadraticCurveTo(x + ex, y + ey - r * 0.14, x + ex + r * 0.15, y + ey + r * 0.05);
      ctx.stroke();
    } else if (eyes === 'x') {
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.8, r * 0.105);
      ctx.beginPath();
      ctx.moveTo(x - ex - r * .14, y + ey - r * .14); ctx.lineTo(x - ex + r * .14, y + ey + r * .14);
      ctx.moveTo(x - ex + r * .14, y + ey - r * .14); ctx.lineTo(x - ex - r * .14, y + ey + r * .14);
      ctx.moveTo(x + ex - r * .14, y + ey - r * .14); ctx.lineTo(x + ex + r * .14, y + ey + r * .14);
      ctx.moveTo(x + ex + r * .14, y + ey - r * .14); ctx.lineTo(x + ex - r * .14, y + ey + r * .14);
      ctx.stroke();
      // 汗滴
      ctx.fillStyle = '#8fd0ff';
      ctx.beginPath(); ctx.ellipse(x + r * 0.64, y - r * 0.34, r * 0.09, r * 0.14, 0.3, 0, _TAU); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + r * 0.64, y - r * 0.34, r * 0.05, r * 0.08, 0.3, 0, _TAU);
      ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fill();
    } else if (eyes === 'wide') {
      for (const sd of [-1, 1]) {
        const px = x + sd * ex + look * r * 0.06;
        ctx.beginPath(); ctx.ellipse(px, ey + y, r * 0.16, r * 0.21, 0, 0, _TAU);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.4, r * 0.06); ctx.stroke();
        ctx.beginPath(); ctx.arc(px + look * r * 0.02, y + ey + r * 0.01, r * 0.085, 0, _TAU);
        ctx.fillStyle = c; ctx.fill();
      }
    } else if (eyes === 'flat') {
      for (const sd of [-1, 1]) {
        const px = x + sd * ex;
        ctx.beginPath(); ctx.ellipse(px, y + ey, r * 0.12, r * 0.10, 0, 0, _TAU);
        ctx.fillStyle = c; ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.85)';
        ctx.beginPath(); ctx.arc(px - r * 0.03, y + ey - r * 0.02, r * 0.035, 0, _TAU); ctx.fill();
      }
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.5, r * 0.07);
      ctx.beginPath();
      ctx.moveTo(x - ex - r * 0.14, y + ey - r * 0.13); ctx.lineTo(x - ex + r * 0.14, y + ey - r * 0.10);
      ctx.moveTo(x + ex - r * 0.14, y + ey - r * 0.10); ctx.lineTo(x + ex + r * 0.14, y + ey - r * 0.13);
      ctx.stroke();
    } else {
      // 默认大黑眼 + 高光
      for (const sd of [-1, 1]) {
        const px = x + sd * ex + look * r * 0.07, py = y + ey;
        ctx.beginPath(); ctx.ellipse(px, py, r * 0.115, r * 0.16, 0, 0, _TAU);
        ctx.fillStyle = c; ctx.fill();
        ctx.beginPath(); ctx.arc(px - r * 0.035, py - r * 0.055, r * 0.042, 0, _TAU);
        ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fill();
      }
    }
    // 眉毛
    if (o.noBrows !== true) {
      const bs = o.brows || (mood === 'ouch' ? 'worried' : (mood === 'sing' || mood === 'happy') ? 'up' : 'flat');
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.4, r * 0.075);
      ctx.beginPath();
      if (bs === 'up') {
        ctx.moveTo(x - ex * 1.4, y - r * 0.33); ctx.quadraticCurveTo(x - ex, y - r * 0.45, x - ex * 0.6, y - r * 0.34);
        ctx.moveTo(x + ex * 1.4, y - r * 0.33); ctx.quadraticCurveTo(x + ex, y - r * 0.45, x + ex * 0.6, y - r * 0.34);
      } else if (bs === 'angry') {
        ctx.moveTo(x - ex * 1.4, y - r * 0.46); ctx.lineTo(x - ex * 0.6, y - r * 0.30);
        ctx.moveTo(x + ex * 1.4, y - r * 0.46); ctx.lineTo(x + ex * 0.6, y - r * 0.30);
      } else if (bs === 'worried') {
        ctx.moveTo(x - ex * 1.35, y - r * 0.26); ctx.lineTo(x - ex * 0.62, y - r * 0.38);
        ctx.moveTo(x + ex * 1.35, y - r * 0.26); ctx.lineTo(x + ex * 0.62, y - r * 0.38);
      } else {
        ctx.moveTo(x - ex * 1.35, y - r * 0.36); ctx.lineTo(x - ex * 0.65, y - r * 0.36);
        ctx.moveTo(x + ex * 1.35, y - r * 0.36); ctx.lineTo(x + ex * 0.65, y - r * 0.36);
      }
      ctx.stroke();
    }
    // 嘴
    const mouth = o.mouth || (mood === 'sing' ? 'sing' : mood === 'ouch' ? 'ouch' : mood === 'flat' ? 'line' : 'smile');
    const my = y + r * 0.42;
    if (mouth === 'sing') {
      const op = 0.20 + 0.06 * Math.abs(Math.sin(t * 9 + seed));
      ctx.beginPath(); ctx.ellipse(x, my, r * 0.19, r * op, 0, 0, _TAU);
      ctx.fillStyle = c; ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, my + r * 0.10, r * 0.11, r * 0.08, 0, 0, _TAU);
      ctx.fillStyle = '#e8687a'; ctx.fill();
    } else if (mouth === 'grin') {
      ctx.beginPath();
      ctx.moveTo(x - r * 0.26, my - r * 0.02);
      ctx.quadraticCurveTo(x, my + r * 0.30, x + r * 0.26, my - r * 0.02);
      ctx.closePath(); ctx.fillStyle = c; ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.rect(x - r * 0.24, my - r * 0.02, r * 0.48, r * 0.07); ctx.fill();
      ctx.fillStyle = '#e8687a';
      ctx.beginPath(); ctx.ellipse(x, my + r * 0.13, r * 0.10, r * 0.06, 0, 0, _TAU); ctx.fill();
    } else if (mouth === 'grit') {
      ctx.beginPath(); roundRect(x - r * 0.24, my - r * 0.08, r * 0.48, r * 0.16, r * 0.05);
      ctx.fillStyle = c; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.fillRect(x - r * 0.22, my - r * 0.06, r * 0.44, r * 0.06);
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1, r * 0.03);
      for (const dx of [-0.09, 0.09]) {
        ctx.beginPath(); ctx.moveTo(x + r * dx, my - r * 0.07); ctx.lineTo(x + r * dx, my + r * 0.06); ctx.stroke();
      }
    } else if (mouth === 'ouch') {
      const wob = Math.sin(t * 22) * r * 0.015;
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.6, r * 0.085);
      ctx.beginPath();
      ctx.moveTo(x - r * 0.20, my + wob); ctx.lineTo(x - r * 0.07, my - wob);
      ctx.lineTo(x + r * 0.06, my + wob); ctx.lineTo(x + r * 0.19, my - wob);
      ctx.stroke();
    } else if (mouth === 'o') {
      ctx.beginPath(); ctx.ellipse(x, my, r * 0.10, r * 0.12, 0, 0, _TAU);
      ctx.fillStyle = c; ctx.fill();
    } else if (mouth === 'frown') {
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.6, r * 0.08);
      ctx.beginPath(); ctx.arc(x, my + r * 0.16, r * 0.21, 1.18 * Math.PI, 1.82 * Math.PI); ctx.stroke();
    } else if (mouth === 'line') {
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.6, r * 0.08);
      ctx.beginPath(); ctx.moveTo(x - r * 0.16, my); ctx.lineTo(x + r * 0.16, my); ctx.stroke();
    } else {
      // 微笑
      ctx.strokeStyle = c; ctx.lineWidth = Math.max(1.6, r * 0.085);
      ctx.beginPath(); ctx.arc(x, my - r * 0.10, r * 0.22, 0.18 * Math.PI, 0.82 * Math.PI); ctx.stroke();
    }
    // 小胡子
    if (o.mustache) {
      ctx.strokeStyle = o.mustache === true ? c : o.mustache;
      ctx.lineWidth = Math.max(2, r * 0.09); ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - r * 0.02, my - r * 0.10);
      ctx.quadraticCurveTo(x - r * 0.20, my - r * 0.16, x - r * 0.24, my - r * 0.02);
      ctx.moveTo(x + r * 0.02, my - r * 0.10);
      ctx.quadraticCurveTo(x + r * 0.20, my - r * 0.16, x + r * 0.24, my - r * 0.02);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
  },

  // 通用卡通小人 v2：x,y=脚底中心；s=身高
  // opt: 颜色/姿态（armL,armR,legL,legR,lean）+ 造型（outfit,hair,hairStyle,hat,glasses,mustache,sx,sy,tilt）
  person(x, y, s, opt) {
    const o = Object.assign({
      body: PAL.blue, head: PAL.skin, mood: 'happy',
      armL: 1.9, armR: 1.2, legL: 1.75, legR: 1.35, lean: 0, headR: 0.178,
      outfit: 'tee', sx: 1, sy: 1, tilt: 0,
    }, opt);
    const t = (typeof nowSec === 'function') ? nowSec() : 0;
    const hipY = y - s * 0.40, shY = y - s * 0.69, headCY = y - s * 0.845, headR = s * o.headR;
    const sk = _isSolid(o.head) ? o.head : PAL.skin;
    const shirt = _isSolid(o.body) ? o.body : PAL.blue;
    const pants = o.pants || (o.outfit === 'dress' ? sk : _shade(shirt, -0.42));
    const shoeCol = o.shoe || _shade(shirt, -0.68);
    const sleeve = o.sleeve || (o.outfit === 'tank' ? sk : _shade(shirt, -0.04));
    // 地面投影
    if (o.shadow !== false) {
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.17)';
      ctx.beginPath(); ctx.ellipse(x, y + s * 0.012, s * 0.22, s * 0.045, 0, 0, _TAU); ctx.fill();
      ctx.restore();
    }
    ctx.save();
    if (o.tilt || o.lean || o.sx !== 1 || o.sy !== 1) {
      ctx.translate(x, y);
      ctx.rotate((o.tilt || 0) + (o.lean || 0));
      ctx.scale(o.sx, o.sy);
      ctx.translate(-x, -y);
    }
    const legW = s * 0.105, legLen = s * 0.40;
    const olw = _clamp(s * 0.012, 1.6, 3.2);
    // 腿 + 鞋
    for (const sd of [-1, 1]) {
      const lx = x + sd * s * 0.048;
      const la = sd < 0 ? o.legL : o.legR;
      Art.limb(lx, hipY, la, legLen, legW, pants);
      const fx = lx + Math.cos(la) * legLen, fy = hipY + Math.sin(la) * legLen;
      ctx.beginPath();
      ctx.ellipse(fx + sd * s * 0.012, fy + s * 0.022, s * 0.075, s * 0.048, sd * 0.12, 0, _TAU);
      ctx.fillStyle = shoeCol; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = olw; ctx.stroke();
    }
    const tw = s * 0.31, tx = x - tw / 2;
    const torsoB = hipY + s * 0.02;
    // 躯干 / 服装
    if (o.outfit === 'tank') {
      // 背心：露肩，先画胸口皮肤再叠背心
      Art.rrect(x - s * 0.145, shY, s * 0.29, torsoB - shY, s * 0.09, sk);
      Art.rrect(x - s * 0.135, shY + s * 0.075, s * 0.27, torsoB - shY - s * 0.075, s * 0.07, shirt);
      ctx.strokeStyle = INK; ctx.lineWidth = olw;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.10, shY + s * 0.085); ctx.lineTo(x - s * 0.02, shY + s * 0.03);
      ctx.moveTo(x + s * 0.10, shY + s * 0.085); ctx.lineTo(x + s * 0.02, shY + s * 0.03);
      ctx.stroke();
    } else if (o.outfit === 'dress') {
      Art.rrect(x - s * 0.14, shY, s * 0.28, y - s * 0.40 - shY, s * 0.075, shirt);
      ctx.beginPath();
      ctx.moveTo(x - s * 0.15, y - s * 0.40);
      ctx.quadraticCurveTo(x - s * 0.19, y - s * 0.33, x - s * 0.25, y - s * 0.27);
      ctx.lineTo(x + s * 0.25, y - s * 0.27);
      ctx.quadraticCurveTo(x + s * 0.19, y - s * 0.33, x + s * 0.15, y - s * 0.40);
      ctx.closePath();
      ctx.fillStyle = shirt; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = olw; ctx.stroke();
    } else if (o.outfit === 'coat') {
      Art.rrect(tx, shY, tw, y - s * 0.30 - shY, s * 0.08, shirt);
      ctx.strokeStyle = INK; ctx.lineWidth = olw * 0.8;
      ctx.beginPath(); ctx.moveTo(x, shY + s * 0.04); ctx.lineTo(x, y - s * 0.31); ctx.stroke();
      ctx.fillStyle = '#fff';
      for (const dy of [0.16, 0.26]) { ctx.beginPath(); ctx.arc(x + s * 0.035, shY + s * dy, s * 0.018, 0, _TAU); ctx.fill(); }
      // 高领
      Art.rrect(x - s * 0.10, shY - s * 0.025, s * 0.20, s * 0.065, s * 0.03, _shade(shirt, 0.12));
    } else if (o.outfit === 'gi') {
      Art.rrect(tx, shY, tw, torsoB - shY, s * 0.075, shirt);
      ctx.strokeStyle = INK; ctx.lineWidth = olw * 0.9; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - s * 0.10, shY + s * 0.03); ctx.lineTo(x + s * 0.02, shY + s * 0.20);
      ctx.moveTo(x + s * 0.10, shY + s * 0.03); ctx.lineTo(x - s * 0.02, shY + s * 0.20);
      ctx.stroke(); ctx.lineCap = 'butt';
      ctx.fillStyle = o.belt || PAL.belt;
      ctx.fillRect(x - s * 0.15, y - s * 0.44, s * 0.30, s * 0.055);
      ctx.strokeStyle = INK; ctx.lineWidth = olw * 0.7; ctx.strokeRect(x - s * 0.15, y - s * 0.44, s * 0.30, s * 0.055);
      // 腰带结
      Art.rrect(x - s * 0.045, y - s * 0.455, s * 0.09, s * 0.085, s * 0.03, o.belt || PAL.belt);
    } else if (o.outfit === 'apron') {
      Art.rrect(tx, shY, tw, torsoB - shY, s * 0.075, shirt);
      Art.rrect(x - s * 0.105, shY + s * 0.10, s * 0.21, torsoB - shY - s * 0.04, s * 0.04, '#fffdf4');
      ctx.strokeStyle = '#fffdf4'; ctx.lineWidth = s * 0.028;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.095, shY + s * 0.115); ctx.lineTo(x - s * 0.075, shY + s * 0.02);
      ctx.moveTo(x + s * 0.095, shY + s * 0.115); ctx.lineTo(x + s * 0.075, shY + s * 0.02);
      ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = olw * 0.55;
      ctx.strokeRect(x - s * 0.05, y - s * 0.34, s * 0.10, s * 0.07);
    } else if (o.outfit === 'overalls') {
      Art.rrect(tx, shY, tw, torsoB - shY, s * 0.075, sleeve);
      Art.rrect(x - s * 0.105, shY + s * 0.075, s * 0.21, torsoB - shY - s * 0.06, s * 0.05, shirt);
      ctx.strokeStyle = shirt; ctx.lineWidth = s * 0.032;
      ctx.beginPath();
      ctx.moveTo(x - s * 0.085, shY + s * 0.09); ctx.lineTo(x - s * 0.065, shY + s * 0.005);
      ctx.moveTo(x + s * 0.085, shY + s * 0.09); ctx.lineTo(x + s * 0.065, shY + s * 0.005);
      ctx.stroke();
      ctx.fillStyle = PAL.yellow;
      for (const dx of [-0.082, 0.082]) { ctx.beginPath(); ctx.arc(x + s * dx, shY + s * 0.095, s * 0.018, 0, _TAU); ctx.fill(); }
    } else if (o.outfit === 'suit') {
      Art.rrect(tx, shY, tw, torsoB - shY, s * 0.075, shirt);
      ctx.beginPath();
      ctx.moveTo(x - s * 0.07, shY); ctx.lineTo(x, shY + s * 0.12); ctx.lineTo(x + s * 0.07, shY);
      ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - s * 0.022, shY + s * 0.08); ctx.lineTo(x + s * 0.022, shY + s * 0.08);
      ctx.lineTo(x + s * 0.012, shY + s * 0.20); ctx.lineTo(x - s * 0.012, shY + s * 0.20);
      ctx.closePath(); ctx.fillStyle = o.tie || PAL.red; ctx.fill();
    } else if (o.outfit === 'space') {
      Art.rrect(tx, shY, tw, torsoB - shY, s * 0.085, shirt);
      ctx.fillStyle = _shade(shirt, -0.25);
      Art.rrect(x - s * 0.07, shY + s * 0.10, s * 0.14, s * 0.10, s * 0.025, _shade(shirt, -0.22));
      ctx.fillStyle = PAL.green; ctx.beginPath(); ctx.arc(x - s * 0.03, shY + s * 0.135, s * 0.015, 0, _TAU); ctx.fill();
      ctx.fillStyle = PAL.red; ctx.beginPath(); ctx.arc(x + s * 0.015, shY + s * 0.135, s * 0.015, 0, _TAU); ctx.fill();
      ctx.fillStyle = PAL.yellow; ctx.beginPath(); ctx.arc(x + s * 0.05, shY + s * 0.135, s * 0.012, 0, _TAU); ctx.fill();
      ctx.fillStyle = _shade(shirt, -0.30);
      ctx.fillRect(x - s * 0.15, y - s * 0.47, s * 0.30, s * 0.05);
    } else {
      Art.rrect(tx, shY, tw, torsoB - shY, s * 0.075, shirt);
      // 领口
      ctx.strokeStyle = _shade(shirt, -0.30); ctx.lineWidth = Math.max(1.5, s * 0.018);
      ctx.beginPath(); ctx.arc(x, shY + s * 0.012, s * 0.045, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      if (o.belt) {
        ctx.fillStyle = o.belt;
        ctx.fillRect(x - s * 0.145, hipY - s * 0.02, s * 0.29, s * 0.045);
      }
    }
    // 手臂 + 手
    const armW = s * 0.10, armLen = s * 0.30;
    const armLx = x - s * 0.135, armRx = x + s * 0.135, armY = shY + s * 0.065;
    for (const sd of [-1, 1]) {
      const ax = sd < 0 ? armLx : armRx;
      const ang = sd < 0 ? o.armL : o.armR;
      Art.limb(ax, armY, ang, armLen, armW, sleeve);
      ctx.beginPath(); ctx.arc(ax + Math.cos(ang) * armLen, armY + Math.sin(ang) * armLen, s * 0.055, 0, _TAU);
      ctx.fillStyle = o.outfit === 'space' ? '#fff' : sk; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, s * 0.011); ctx.stroke();
    }
    // 耳朵
    for (const sd of [-1, 1]) {
      ctx.beginPath(); ctx.arc(x + sd * headR * 0.97, headCY + headR * 0.10, headR * 0.22, 0, _TAU);
      ctx.fillStyle = sk; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.07, 1.5, 3); ctx.stroke();
    }
    // 头
    Art.circle(x, headCY, headR, sk);
    // 头发（默认按衣服色自动选一款，避免全场光头）
    const hairOn = o.hair !== false && o.hair !== null;
    let hairCol = null, hairStyle = o.hairStyle || null;
    if (hairOn) {
      if (typeof o.hair === 'string') hairCol = o.hair;
      else {
        const hs = _hash(String(o.body) + '|' + String(o.head));
        const HCOL = ['#3b2a20', '#4a3222', '#5a3a24', '#2a2a34', '#6b4426', '#8a4a28'];
        hairCol = HCOL[hs % HCOL.length];
        if (!hairStyle) hairStyle = ['short', 'spiky', 'bowl', 'side', 'pony', 'short'][(hs >>> 4) % 6];
      }
      hairStyle = hairStyle || 'short';
      ctx.save();
      ctx.beginPath(); ctx.arc(x, headCY, headR * 1.005, 0, _TAU); ctx.clip();
      ctx.fillStyle = hairCol;
      if (hairStyle === 'spiky') {
        ctx.beginPath();
        for (let i = 0; i < 7; i++) {
          const a = Math.PI * (1.06 + i * 0.13);
          const px = x + Math.cos(a) * headR * 1.02, py = headCY + Math.sin(a) * headR * 1.02;
          const qx = x + Math.cos(a + 0.065) * headR * (1.24 + (i % 2) * 0.06);
          const qy = headCY + Math.sin(a + 0.065) * headR * (1.24 + (i % 2) * 0.06);
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
          ctx.lineTo(qx, qy);
        }
        ctx.lineTo(x + headR, headCY - headR * 0.1); ctx.lineTo(x + headR, headCY - headR); ctx.lineTo(x - headR, headCY - headR); ctx.closePath(); ctx.fill();
      } else if (hairStyle === 'bowl') {
        ctx.beginPath(); ctx.arc(x, headCY - headR * 0.16, headR * 1.03, Math.PI, _TAU); ctx.closePath(); ctx.fill();
        ctx.fillRect(x - headR * 1.02, headCY - headR * 0.22, headR * 2.04, headR * 0.30);
      } else if (hairStyle === 'pony') {
        ctx.beginPath(); ctx.arc(x, headCY - headR * 0.14, headR * 1.02, Math.PI * 0.98, _TAU * 0.02); ctx.closePath(); ctx.fill();
        ctx.fillRect(x - headR * 1.0, headCY - headR * 0.28, headR * 2.0, headR * 0.34);
        ctx.beginPath(); ctx.ellipse(x + headR * 0.98, headCY + headR * 0.15, headR * 0.30, headR * 0.55, -0.35, 0, _TAU); ctx.fill();
      } else if (hairStyle === 'side') {
        ctx.beginPath(); ctx.arc(x - headR * 0.2, headCY - headR * 0.5, headR * 0.95, Math.PI * 0.9, _TAU * 1.02); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x - headR * 0.85, headCY + headR * 0.05, headR * 0.34, headR * 0.62, 0.25, 0, _TAU); ctx.fill();
      } else if (hairStyle === 'buzz') {
        ctx.beginPath(); ctx.arc(x, headCY - headR * 0.10, headR * 1.0, Math.PI, _TAU); ctx.closePath(); ctx.fill();
      } else {
        // short：圆顶 + 鬓角
        ctx.beginPath(); ctx.arc(x, headCY - headR * 0.18, headR * 1.02, Math.PI * 0.96, _TAU * 0.04); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x - headR * 0.86, headCY + headR * 0.02, headR * 0.26, headR * 0.42, 0.15, 0, _TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(x + headR * 0.86, headCY + headR * 0.02, headR * 0.26, headR * 0.42, -0.15, 0, _TAU); ctx.fill();
      }
      // 发丝高光
      ctx.fillStyle = 'rgba(255,255,255,.16)';
      ctx.beginPath(); ctx.ellipse(x - headR * 0.34, headCY - headR * 0.70, headR * 0.30, headR * 0.10, -0.35, 0, _TAU); ctx.fill();
      ctx.restore();
      // 发际描边
      ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.05, 1.2, 2.4);
      ctx.beginPath(); ctx.arc(x, headCY, headR, 0, _TAU); ctx.stroke();
    }
    // 帽子 / 头饰
    if (o.hat) {
      const hc = o.hatColor || (o.hat === 'safari' || o.hat === 'straw' ? '#e8cf9a' : o.hat === 'chef' ? '#fffdf4' : PAL.red);
      const topY = headCY - headR * 0.92;
      const hw = headR * 1.02;
      if (o.hat === 'cap') {
        ctx.beginPath(); ctx.arc(x, headCY - headR * 0.12, hw, Math.PI, _TAU); ctx.closePath();
        ctx.fillStyle = hc; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.07, 1.5, 3); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x + headR * 0.55, headCY - headR * 0.10, headR * 0.72, headR * 0.20, 0.08, 0, _TAU);
        ctx.fillStyle = _shade(hc, -0.18); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, headCY - headR * 0.92, headR * 0.09, 0, _TAU); ctx.fillStyle = '#fff'; ctx.fill();
      } else if (o.hat === 'helmet') {
        ctx.beginPath(); ctx.arc(x, headCY - headR * 0.06, hw * 1.05, Math.PI * 1.02, _TAU * 0.98); ctx.closePath();
        ctx.fillStyle = hc; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.07, 1.5, 3); ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,.4)';
        ctx.beginPath(); ctx.ellipse(x - headR * 0.35, headCY - headR * 0.62, headR * 0.20, headR * 0.10, -0.5, 0, _TAU); ctx.fill();
        ctx.fillStyle = _shade(hc, -0.25);
        ctx.fillRect(x - hw, headCY - headR * 0.18, hw * 2, headR * 0.14);
      } else if (o.hat === 'headband' || o.hat === 'bandana') {
        // 额带：跨前额的弧带 + 左侧结带
        ctx.beginPath();
        ctx.moveTo(x - headR * 0.94, headCY - headR * 0.16);
        ctx.quadraticCurveTo(x, headCY - headR * 0.66, x + headR * 0.94, headCY - headR * 0.16);
        ctx.quadraticCurveTo(x, headCY - headR * 0.32, x - headR * 0.94, headCY - headR * 0.16);
        ctx.closePath();
        ctx.fillStyle = hc; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.4, headR * 0.06); ctx.stroke();
        // 飘带
        const wv = Math.sin(t * 6) * headR * 0.12;
        ctx.beginPath();
        ctx.moveTo(x - headR * 0.86, headCY - headR * 0.08);
        ctx.quadraticCurveTo(x - headR * 1.30, headCY + headR * 0.10 + wv, x - headR * 1.54, headCY - headR * 0.04 + wv);
        ctx.lineTo(x - headR * 1.34, headCY - headR * 0.20 + wv);
        ctx.quadraticCurveTo(x - headR * 1.10, headCY - headR * 0.12, x - headR * 0.86, headCY - headR * 0.20);
        ctx.closePath(); ctx.fillStyle = hc; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.2, headR * 0.05); ctx.stroke();
        if (o.hat === 'bandana') {
          ctx.beginPath(); ctx.arc(x, headCY - headR * 0.22, headR * 1.0, Math.PI * 1.05, _TAU * 0.95); ctx.closePath();
          ctx.fillStyle = hc; ctx.fill();
        }
      } else if (o.hat === 'beanie') {
        ctx.beginPath(); ctx.arc(x, headCY - headR * 0.10, hw * 0.98, Math.PI * 1.02, _TAU * 0.98); ctx.closePath();
        ctx.fillStyle = hc; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.06, 1.4, 2.8); ctx.stroke();
        ctx.fillStyle = _shade(hc, 0.18);
        ctx.fillRect(x - hw * 0.95, headCY - headR * 0.18, hw * 1.9, headR * 0.16);
        ctx.beginPath(); ctx.arc(x, headCY - headR * 1.06, headR * 0.13, 0, _TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
      } else if (o.hat === 'chef') {
        ctx.fillStyle = hc;
        for (const dx of [-0.5, 0, 0.5]) {
          ctx.beginPath(); ctx.arc(x + headR * dx, headCY - headR * 1.16, headR * 0.38, 0, _TAU); ctx.fill();
          ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.055, 1.2, 2.6); ctx.stroke();
        }
        ctx.fillStyle = hc;
        ctx.fillRect(x - headR * 0.72, headCY - headR * 1.18, headR * 1.44, headR * 0.36);
        ctx.strokeStyle = INK; ctx.strokeRect(x - headR * 0.72, headCY - headR * 1.18, headR * 1.44, headR * 0.36);
      } else if (o.hat === 'crown') {
        ctx.beginPath();
        ctx.moveTo(x - headR * 0.8, headCY - headR * 0.55);
        for (let i = 0; i < 5; i++) {
          const px = x - headR * 0.8 + i * headR * 0.4;
          ctx.lineTo(px + headR * 0.2, headCY - headR * 1.15 + (i % 2) * headR * 0.15);
          ctx.lineTo(px + headR * 0.4, headCY - headR * 0.62);
        }
        ctx.closePath(); ctx.fillStyle = hc; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.055, 1.2, 2.6); ctx.stroke();
        ctx.fillStyle = PAL.red; ctx.beginPath(); ctx.arc(x, headCY - headR * 0.75, headR * 0.08, 0, _TAU); ctx.fill();
      } else if (o.hat === 'safari') {
        ctx.beginPath(); ctx.ellipse(x, headCY - headR * 0.48, headR * 1.42, headR * 0.26, 0, 0, _TAU);
        ctx.fillStyle = hc; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.06, 1.4, 2.8); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, headCY - headR * 0.55, headR * 0.86, Math.PI, _TAU); ctx.closePath();
        ctx.fillStyle = _shade(hc, 0.10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = _shade(hc, -0.30);
        ctx.fillRect(x - headR * 0.86, headCY - headR * 0.66, headR * 1.72, headR * 0.12);
      } else if (o.hat === 'straw') {
        ctx.beginPath(); ctx.ellipse(x, headCY - headR * 0.40, headR * 1.55, headR * 0.24, 0, 0, _TAU);
        ctx.fillStyle = hc; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.06, 1.4, 2.8); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, headCY - headR * 0.44, headR * 0.80, Math.PI, _TAU); ctx.closePath();
        ctx.fillStyle = _shade(hc, 0.06); ctx.fill(); ctx.stroke();
        ctx.fillStyle = PAL.red;
        ctx.fillRect(x - headR * 0.80, headCY - headR * 0.64, headR * 1.60, headR * 0.10);
      } else if (o.hat === 'rainhat') {
        ctx.beginPath(); ctx.arc(x, headCY - headR * 0.02, headR * 1.16, Math.PI * 0.92, _TAU * 1.08); ctx.closePath();
        ctx.fillStyle = hc; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.06, 1.4, 2.8); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x + headR * 0.85, headCY - headR * 0.15, headR * 0.55, headR * 0.16, 0.28, 0, _TAU);
        ctx.fillStyle = _shade(hc, -0.14); ctx.fill(); ctx.stroke();
      } else if (o.hat === 'antenna') {
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(2, headR * 0.07); ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x - headR * 0.3, headCY - headR * 0.9); ctx.lineTo(x - headR * 0.45, headCY - headR * 1.45);
        ctx.moveTo(x + headR * 0.3, headCY - headR * 0.9); ctx.lineTo(x + headR * 0.45, headCY - headR * 1.45);
        ctx.stroke(); ctx.lineCap = 'butt';
        for (const sd of [-1, 1]) {
          ctx.beginPath(); ctx.arc(x + sd * headR * 0.45, headCY - headR * 1.47, headR * 0.15, 0, _TAU);
          ctx.fillStyle = sd < 0 ? PAL.green : PAL.yellow; ctx.fill();
          ctx.strokeStyle = INK; ctx.stroke();
        }
      } else if (o.hat === 'nightcap') {
        // 睡帽：帽身 + 绒球 + 帽沿
        ctx.beginPath();
        ctx.moveTo(x - headR * 0.95, headCY - headR * 0.28);
        ctx.quadraticCurveTo(x - headR * 0.55, headCY - headR * 1.30, x + headR * 0.55, headCY - headR * 1.15);
        ctx.quadraticCurveTo(x + headR * 1.30, headCY - headR * 0.95, x + headR * 1.18, headCY - headR * 0.50);
        ctx.quadraticCurveTo(x + headR * 0.95, headCY - headR * 0.62, x + headR * 0.95, headCY - headR * 0.24);
        ctx.closePath();
        ctx.fillStyle = hc; ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.06, 1.4, 2.8); ctx.stroke();
        ctx.beginPath(); ctx.arc(x + headR * 1.16, headCY - headR * 0.48, headR * 0.17, 0, _TAU);
        ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
        ctx.fillStyle = _shade(hc, 0.15);
        ctx.fillRect(x - headR * 0.98, headCY - headR * 0.34, headR * 1.94, headR * 0.14);
        ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.3, headR * 0.05);
        ctx.strokeRect(x - headR * 0.98, headCY - headR * 0.34, headR * 1.94, headR * 0.14);
      } else if (o.hat === 'propeller') {
        ctx.beginPath(); ctx.arc(x, headCY - headR * 0.30, headR * 1.0, Math.PI, _TAU); ctx.closePath();
        ctx.fillStyle = hc; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.06, 1.4, 2.8); ctx.stroke();
        const spin = t * 8;
        ctx.save(); ctx.translate(x, headCY - headR * 1.28); ctx.rotate(spin);
        ctx.fillStyle = PAL.yellow;
        ctx.beginPath(); ctx.ellipse(-headR * 0.45, 0, headR * 0.45, headR * 0.12, 0, 0, _TAU); ctx.fill();
        ctx.beginPath(); ctx.ellipse(headR * 0.45, 0, headR * 0.45, headR * 0.12, 0, 0, _TAU); ctx.fill();
        ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.restore();
        ctx.beginPath(); ctx.arc(x, headCY - headR * 1.28, headR * 0.09, 0, _TAU);
        ctx.fillStyle = PAL.red; ctx.fill(); ctx.strokeStyle = INK; ctx.stroke();
      }
    }
    // 脸
    Art.face(x, headCY + headR * 0.04, headR * 0.94, o.mood, null, {
      look: o.look || 0, eyes: o.eyes, mouth: o.mouth, brows: o.brows,
      blush: o.blush, mustache: o.mustache,
    });
    // 眼镜
    if (o.glasses) {
      const gc = o.glasses === true ? INK : o.glasses;
      ctx.strokeStyle = gc; ctx.lineWidth = Math.max(1.6, headR * 0.07);
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.arc(x + sd * headR * 0.34, headCY - headR * 0.02, headR * 0.22, 0, _TAU);
        ctx.fillStyle = 'rgba(255,255,255,.22)'; ctx.fill(); ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(x - headR * 0.12, headCY - headR * 0.04); ctx.lineTo(x + headR * 0.12, headCY - headR * 0.04);
      ctx.moveTo(x - headR * 0.55, headCY - headR * 0.04); ctx.lineTo(x - headR * 0.86, headCY - headR * 0.10);
      ctx.moveTo(x + headR * 0.55, headCY - headR * 0.04); ctx.lineTo(x + headR * 0.86, headCY - headR * 0.10);
      ctx.stroke();
    }
    // 宇航头盔
    if (o.hat === 'spacehelmet') {
      ctx.beginPath(); ctx.arc(x, headCY - headR * 0.05, headR * 1.28, 0, _TAU);
      ctx.fillStyle = 'rgba(190,235,255,.20)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = Math.max(3, headR * 0.10); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, headR * 0.05); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,.45)';
      ctx.beginPath(); ctx.ellipse(x - headR * 0.55, headCY - headR * 0.55, headR * 0.30, headR * 0.14, -0.6, 0, _TAU); ctx.fill();
    }
    ctx.restore();
    return { hipY, shY, headCY, headR };
  },

  // 白团子：圆球小人（侧面跑/跳，双点眼 + 波浪嘴 + 细手脚）
  blob(x, y, r, opt) {
    const o = Object.assign({ body: '#ffffff', dir: 1, phase: 0, pose: 'run', mood: 'flat' }, opt);
    const t = (typeof nowSec === 'function') ? nowSec() : 0;
    const ink = INK, olw = Math.max(2.2, r * 0.052);
    let bob = 0;
    if (o.pose === 'run') bob = -Math.abs(Math.sin(o.phase * Math.PI * 2)) * r * 0.05;
    const cy = y - r * 1.30 + bob;
    const hipY = cy + r * 0.86;
    // 腿（双段）：面向右绘制，dir<0 镜像
    let thF = Math.PI / 2, shF = Math.PI / 2, thB = Math.PI / 2, shB = Math.PI / 2;
    if (o.pose === 'run') {
      const s = Math.sin(o.phase * Math.PI * 2);
      thF = Math.PI / 2 + s * 0.55; shF = thF + Math.max(0, -s) * 0.85;
      thB = Math.PI / 2 - s * 0.55; shB = thB + Math.max(0, s) * 0.85;
    } else if (o.pose === 'jump') {
      thF = Math.PI / 2 - 0.70; shF = thF + 1.35;
      thB = Math.PI / 2 - 0.30; shB = thB + 1.15;
    } else {
      thF = Math.PI / 2 + 0.10; shF = thF - 0.06;
      thB = Math.PI / 2 - 0.12; shB = thB + 0.04;
    }
    ctx.save();
    if (o.dir < 0) { ctx.translate(2 * x, 0); ctx.scale(-1, 1); }
    if (o.shadow !== false) {
      ctx.fillStyle = 'rgba(0,0,0,.16)';
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.02, r * 0.62, r * 0.09, 0, 0, _TAU); ctx.fill();
    }
    const legLen = r * 0.34;
    const leg = (th, sh, hipX) => {
      const kx = hipX + Math.cos(th) * legLen * 0.55, ky = hipY + Math.sin(th) * legLen * 0.55;
      const ax = kx + Math.cos(sh) * legLen * 0.55, ay = ky + Math.sin(sh) * legLen * 0.55;
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2.4, r * 0.065) + Math.max(2, r * 0.02);
      ctx.beginPath(); ctx.moveTo(hipX, hipY); ctx.lineTo(kx, ky); ctx.lineTo(ax, ay); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(ax + r * 0.05, ay + r * 0.02, r * 0.10, r * 0.045, 0.12, 0, _TAU); ctx.fillStyle = ink; ctx.fill();
    };
    leg(thB, shB, x - r * 0.14);
    leg(thF, shF, x + r * 0.12);
    // 圆滚滚的身体
    ctx.beginPath(); ctx.arc(x, cy, r, 0, _TAU);
    ctx.fillStyle = o.body; ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = olw + 0.6; ctx.stroke();
    ctx.save();
    ctx.beginPath(); ctx.arc(x, cy, r, 0, _TAU); ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,.05)';
    ctx.beginPath(); ctx.arc(x + r * 0.25, cy + r * 0.45, r * 0.95, 0, _TAU); ctx.fill();
    ctx.restore();
    // 小短手（细线 + 圆手套）
    const arm = (sx, sy, a) => {
      const ex = sx + Math.cos(a) * r * 0.42, ey = sy + Math.sin(a) * r * 0.42;
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2.4, r * 0.062);
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.lineCap = 'butt';
      ctx.beginPath(); ctx.arc(ex, ey, r * 0.085, 0, _TAU);
      ctx.fillStyle = o.body; ctx.fill();
      ctx.strokeStyle = ink; ctx.lineWidth = Math.max(1.8, r * 0.04); ctx.stroke();
    };
    if (o.pose === 'jump') {
      arm(x - r * 0.55, cy + r * 0.45, -2.0);
      arm(x + r * 0.55, cy + r * 0.45, -1.1);
    } else if (o.pose === 'run') {
      const s = Math.sin(o.phase * Math.PI * 2);
      arm(x - r * 0.55, cy + r * 0.50, Math.PI / 2 - s * 0.6);
      arm(x + r * 0.55, cy + r * 0.50, Math.PI / 2 + s * 0.6);
    } else {
      arm(x - r * 0.60, cy + r * 0.48, 1.9);
      arm(x + r * 0.60, cy + r * 0.48, 1.25);
    }
    // 脸：双点眼 + 波浪嘴
    const blink = ((t * 0.9 + (x * 0.013) % 2.2) % 3.4) < 0.10;
    ctx.fillStyle = ink;
    const eyeY = cy - r * 0.08;
    if (blink) {
      for (const sd of [-1, 1]) {
        ctx.fillRect(x + sd * r * 0.20 - r * 0.055, eyeY, r * 0.11, r * 0.028);
      }
    } else {
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.ellipse(x + sd * r * 0.20, eyeY, r * 0.058, r * 0.105, 0, 0, _TAU); ctx.fill();
      }
    }
    ctx.strokeStyle = ink; ctx.lineWidth = Math.max(2.4, r * 0.055); ctx.lineCap = 'round';
    ctx.beginPath();
    if (o.mood === 'happy' || o.mood === 'sing') {
      ctx.arc(x, cy + r * 0.28, r * 0.26, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else {
      // 波浪撇嘴（〜 型）
      const my = cy + r * 0.34;
      ctx.moveTo(x - r * 0.31, my - r * 0.05);
      ctx.quadraticCurveTo(x - r * 0.14, my - r * 0.20, x, my);
      ctx.quadraticCurveTo(x + r * 0.14, my + r * 0.20, x + r * 0.31, my + r * 0.05);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ctx.restore();
  },

  // 侧面小人：面向右绘制，dir<0 镜像。pose: stand / run / jump / kick / cheer
  personSide(x, y, s, opt) {
    const o = Object.assign({
      body: PAL.blue, head: PAL.skin, mood: 'flat', pose: 'stand', phase: 0, dir: 1,
      outfit: 'tee', headR: 0.172,
    }, opt);
    const t = (typeof nowSec === 'function') ? nowSec() : 0;
    const sk = _isSolid(o.head) ? o.head : PAL.skin;
    const shirt = _isSolid(o.body) ? o.body : PAL.blue;
    const pants = o.pants || _shade(shirt, -0.42);
    const shoeCol = o.shoe || _shade(shirt, -0.68);
    const sleeve = o.sleeve || (o.outfit === 'tank' ? sk : _shade(shirt, -0.04));
    const baseHipY = y - s * 0.40, shY = y - s * 0.69, headCY = y - s * 0.845, headR = s * o.headR;
    let bob = 0;
    if (o.pose === 'run') bob = -Math.abs(Math.sin(o.phase * Math.PI * 2)) * s * 0.018;
    const hipY = baseHipY + bob;
    let thF = 1.60, shF = 1.60, thB = 1.52, shB = 1.54, armF = 1.35, armB = 1.80;
    if (o.pose === 'run') {
      const st = Math.sin(o.phase * Math.PI * 2);
      thF = Math.PI / 2 + st * 0.55; shF = thF + Math.max(0, -st) * 0.75;
      thB = Math.PI / 2 - st * 0.55; shB = thB + Math.max(0, st) * 0.75;
      armF = Math.PI / 2 - st * 0.55; armB = Math.PI / 2 + st * 0.55;
      if (o.carry) { armF = 1.15; }
    } else if (o.pose === 'jump') {
      thF = 1.05; shF = 2.30; thB = 1.30; shB = 2.15;
      armF = -0.70; armB = -1.35;
    } else if (o.pose === 'kick') {
      thF = 0.80; shF = 0.62; thB = 1.62; shB = 1.58;
      armF = 2.35; armB = 2.75;
    } else if (o.pose === 'cheer') {
      armF = -0.85; armB = -1.65;
    } else if (o.pose === 'throw') {
      armF = -0.50; armB = 0.95;
    }
    const olw = _clamp(s * 0.012, 1.6, 3.2);
    ctx.save();
    if (o.shadow !== false) {
      ctx.fillStyle = 'rgba(0,0,0,.17)';
      ctx.beginPath(); ctx.ellipse(x, y + s * 0.012, s * 0.20, s * 0.045, 0, 0, _TAU); ctx.fill();
    }
    if (o.dir < 0) { ctx.translate(2 * x, 0); ctx.scale(-1, 1); }
    if (o.tilt || o.lean) {
      ctx.translate(x, y); ctx.rotate((o.tilt || 0) + (o.lean || 0)); ctx.translate(-x, -y);
    }
    const legW = s * 0.092;
    const leg = (hx, th, sh) => {
      const kx = hx + Math.cos(th) * s * 0.21, ky = hipY + Math.sin(th) * s * 0.21;
      const ax = kx + Math.cos(sh) * s * 0.20, ay = ky + Math.sin(sh) * s * 0.20;
      Art.limb(hx, hipY, th, s * 0.21, legW, pants);
      Art.limb(kx, ky, sh, s * 0.20, legW * 0.92, pants);
      ctx.beginPath();
      ctx.ellipse(ax + s * 0.030, ay + s * 0.020, s * 0.075, s * 0.042, 0.10, 0, _TAU);
      ctx.fillStyle = shoeCol; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = olw; ctx.stroke();
    };
    // 后腿 / 后臂（略暗）
    leg(x - s * 0.035, thB, shB);
    Art.limb(x - s * 0.035, shY + s * 0.065, armB, s * 0.30, s * 0.095, _shade(sleeve, -0.12));
    ctx.beginPath(); ctx.arc(x - s * 0.035 + Math.cos(armB) * s * 0.30, shY + s * 0.065 + Math.sin(armB) * s * 0.30, s * 0.052, 0, _TAU);
    ctx.fillStyle = sk; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = olw * 0.9; ctx.stroke();
    // 前腿 / 前臂
    leg(x + s * 0.025, thF, shF);
    // 躯干（窄侧面）
    const tw = s * 0.20;
    if (o.outfit === 'tank') {
      Art.rrect(x - tw / 2, shY - s * 0.02, tw, hipY - shY + s * 0.045, s * 0.075, sk);
      Art.rrect(x - tw / 2 + s * 0.01, shY + s * 0.075, tw - s * 0.02, hipY - shY - s * 0.045, s * 0.06, shirt);
    } else {
      Art.rrect(x - tw / 2, shY, tw, hipY - shY + s * 0.03, s * 0.07, shirt);
      ctx.strokeStyle = _shade(shirt, -0.28); ctx.lineWidth = Math.max(1.4, s * 0.016);
      ctx.beginPath(); ctx.arc(x + tw * 0.10, shY + s * 0.012, s * 0.040, 0.2 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    Art.limb(x + s * 0.030, shY + s * 0.065, armF, s * 0.30, s * 0.10, sleeve);
    ctx.beginPath(); ctx.arc(x + s * 0.030 + Math.cos(armF) * s * 0.30, shY + s * 0.065 + Math.sin(armF) * s * 0.30, s * 0.055, 0, _TAU);
    ctx.fillStyle = sk; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = olw; ctx.stroke();
    // 耳朵（后侧）
    ctx.beginPath(); ctx.arc(x - headR * 0.86, headCY + headR * 0.10, headR * 0.20, 0, _TAU);
    ctx.fillStyle = sk; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.07, 1.4, 2.6); ctx.stroke();
    // 头 + 鼻子
    Art.circle(x, headCY, headR, sk);
    ctx.beginPath();
    ctx.arc(x + headR * 0.94, headCY + headR * 0.14, headR * 0.16, -Math.PI * 0.45, Math.PI * 0.45);
    ctx.fillStyle = sk; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.055, 1.3, 2.4); ctx.stroke();
    // 头发（默认深色短发，覆盖头顶与后脑）
    const hairOn = o.hair !== false && o.hair !== null;
    if (hairOn) {
      const hCol = typeof o.hair === 'string' ? o.hair : '#3b2a20';
      ctx.beginPath();
      ctx.arc(x, headCY, headR * 1.01, Math.PI * 0.98, Math.PI * 2.02);
      ctx.quadraticCurveTo(x - headR * 0.95, headCY + headR * 0.30, x - headR * 0.90, headCY + headR * 0.55);
      ctx.quadraticCurveTo(x - headR * 0.50, headCY + headR * 0.10, x + headR * 0.30, headCY - headR * 0.18);
      ctx.closePath();
      ctx.fillStyle = hCol; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.05, 1.2, 2.2); ctx.stroke();
    }
    // 帽子 / 头巾
    if (o.cap) {
      const hc = o.cap === true ? PAL.blue : o.cap;
      ctx.beginPath(); ctx.arc(x - headR * 0.06, headCY - headR * 0.16, headR * 1.00, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath();
      ctx.fillStyle = hc; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.06, 1.4, 2.6); ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x + headR * 0.82, headCY - headR * 0.30, headR * 0.50, headR * 0.13, -0.10, 0, _TAU);
      ctx.fillStyle = _shade(hc, -0.12); ctx.fill(); ctx.stroke();
    }
    if (o.headband) {
      const hb = o.headband === true ? '#ffffff' : o.headband;
      ctx.save();
      // 头带：沿头顶从后脑扫到眉眼上方，不遮眼睛
      ctx.beginPath();
      ctx.arc(x, headCY, headR * 0.96, Math.PI * 1.12, Math.PI * 1.84);
      ctx.lineWidth = headR * 0.30; ctx.strokeStyle = hb; ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = _clamp(headR * 0.05, 1.2, 2.2);
      ctx.beginPath(); ctx.arc(x, headCY, headR * 1.12, Math.PI * 1.14, Math.PI * 1.82); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, headCY, headR * 0.81, Math.PI * 1.10, Math.PI * 1.86); ctx.stroke();
      // 飘带（脑后）
      const w = Math.sin(t * 6) * headR * 0.18;
      ctx.beginPath();
      ctx.moveTo(x - headR * 0.95, headCY - headR * 0.10);
      ctx.quadraticCurveTo(x - headR * 1.5, headCY + w, x - headR * 1.75, headCY + headR * 0.25 + w);
      ctx.lineWidth = headR * 0.12; ctx.strokeStyle = hb; ctx.stroke();
      ctx.restore();
    }
    // 侧面五官
    const blink = ((t * 0.9 + (x * 0.011) % 2.0) % 3.1) < 0.09;
    ctx.fillStyle = INK;
    if (blink) {
      ctx.fillRect(x + headR * 0.30, headCY - headR * 0.04, headR * 0.26, headR * 0.05);
    } else {
      ctx.beginPath(); ctx.ellipse(x + headR * 0.44, headCY - headR * 0.02, headR * 0.10, headR * 0.155, 0, 0, _TAU); ctx.fill();
    }
    // 眉毛
    ctx.strokeStyle = INK; ctx.lineWidth = Math.max(1.5, headR * 0.07); ctx.lineCap = 'round';
    ctx.beginPath();
    if (o.mood === 'ouch') { ctx.moveTo(x + headR * 0.26, headCY - headR * 0.26); ctx.lineTo(x + headR * 0.56, headCY - headR * 0.36); }
    else { ctx.moveTo(x + headR * 0.28, headCY - headR * 0.24); ctx.lineTo(x + headR * 0.56, headCY - headR * 0.24); }
    ctx.stroke();
    // 嘴
    ctx.lineWidth = Math.max(1.6, headR * 0.065);
    ctx.beginPath();
    if (o.mood === 'happy' || o.mood === 'sing') {
      if (o.mood === 'sing') { ctx.ellipse(x + headR * 0.55, headCY + headR * 0.36, headR * 0.12, headR * 0.16, 0, 0, _TAU); ctx.fillStyle = INK; ctx.fill(); }
      else { ctx.arc(x + headR * 0.50, headCY + headR * 0.26, headR * 0.18, 0.1 * Math.PI, 0.75 * Math.PI); ctx.stroke(); }
    } else if (o.mood === 'ouch') {
      ctx.moveTo(x + headR * 0.38, headCY + headR * 0.38);
      ctx.quadraticCurveTo(x + headR * 0.55, headCY + headR * 0.50, x + headR * 0.72, headCY + headR * 0.36);
      ctx.stroke();
    } else {
      ctx.moveTo(x + headR * 0.40, headCY + headR * 0.38); ctx.lineTo(x + headR * 0.68, headCY + headR * 0.38);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    if (o.blush) {
      ctx.fillStyle = 'rgba(255,120,140,.30)';
      ctx.beginPath(); ctx.ellipse(x + headR * 0.30, headCY + headR * 0.40, headR * 0.20, headR * 0.12, 0, 0, _TAU); ctx.fill();
    }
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

    // 关卡场景装饰（每个小游戏专属舞台）
    const _sn = _kitStageName();
    if (_sn && SCENES[_sn]) {
      ctx.save();
      SCENES[_sn]({ t, horizon, dark, seed, ground, c1, c2, groundY });
      ctx.restore();
    }

    // 暗角
    const vg = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.5, Math.max(W, H) * 0.75);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, dark ? 'rgba(0,0,0,.32)' : 'rgba(30,20,10,.16)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  },

  // 立体舞台：墙壁渐变 + 透视线地板 + 两侧景深暗角 + 地平线雾
  // o: { hor, vpx, wall:[上,下], floor:[近,远], checker:'#fff'|false, rows, cols, alpha, spread, side, fog, gloss }
  stage3d(o) {
    o = o || {};
    const hor = o.hor != null ? o.hor : H * 0.62;
    const vpx = o.vpx != null ? o.vpx : W / 2;
    // 背景墙
    if (o.wall) {
      const wg = ctx.createLinearGradient(0, 0, 0, hor);
      wg.addColorStop(0, o.wall[0]); wg.addColorStop(1, o.wall[1]);
      ctx.fillStyle = wg; ctx.fillRect(0, 0, W, hor);
    }
    // 地板
    const fc = o.floor || ['#8ed3b2', '#79c4a2'];
    const fg = ctx.createLinearGradient(0, hor, 0, H);
    fg.addColorStop(0, fc[1]); fg.addColorStop(1, fc[0]);
    ctx.fillStyle = fg; ctx.fillRect(0, hor, W, H - hor);
    // 透视格纹（梯形向消失点收拢，越近越大）
    if (o.checker !== false) {
      const rows = o.rows || 8, cols = o.cols || 10;
      const alpha = o.alpha != null ? o.alpha : 0.16;
      const tile = typeof o.checker === 'string' ? o.checker : '#ffffff';
      const spread = o.spread != null ? o.spread : 1.7;
      ctx.save();
      ctx.beginPath(); ctx.rect(0, hor, W, H - hor); ctx.clip();
      ctx.globalAlpha = alpha; ctx.fillStyle = tile;
      for (let i = 0; i < rows; i++) {
        const q0 = i / rows, q1 = (i + 1) / rows;
        const y0 = hor + (H - hor) * q0 * q0, y1 = hor + (H - hor) * q1 * q1;
        const k0 = 0.26 + q0 * spread, k1 = 0.26 + q1 * spread;
        for (let j = 0; j < cols; j++) {
          if ((i + j) % 2) continue;
          const xa0 = vpx + (j / cols - 0.5) * W * k0;
          const xb0 = vpx + ((j + 1) / cols - 0.5) * W * k0;
          const xa1 = vpx + (j / cols - 0.5) * W * k1;
          const xb1 = vpx + ((j + 1) / cols - 0.5) * W * k1;
          ctx.beginPath();
          ctx.moveTo(xa0, y0); ctx.lineTo(xb0, y0); ctx.lineTo(xb1, y1); ctx.lineTo(xa1, y1);
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();
    }
    // 地平线亮边
    if (o.gloss !== false) {
      ctx.fillStyle = 'rgba(255,255,255,.24)';
      ctx.fillRect(0, hor - Math.max(1, H * 0.004), W, Math.max(2, H * 0.007));
    }
    // 两侧景深暗角（模拟向消失点延伸的侧墙）
    const side = o.side != null ? o.side : 0.16;
    if (side > 0) {
      let lg = ctx.createLinearGradient(0, 0, W * 0.16, 0);
      lg.addColorStop(0, 'rgba(0,0,0,' + side + ')'); lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg; ctx.fillRect(0, 0, W * 0.16, H);
      lg = ctx.createLinearGradient(W, 0, W * 0.84, 0);
      lg.addColorStop(0, 'rgba(0,0,0,' + side + ')'); lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = lg; ctx.fillRect(W * 0.84, 0, W * 0.16, H);
    }
    // 地平线空气雾（远景发白，近景清晰）
    if (o.fog) {
      const q = ctx.createLinearGradient(0, hor - H * 0.08, 0, hor + H * 0.16);
      q.addColorStop(0, 'rgba(255,255,255,0)');
      q.addColorStop(0.45, o.fog);
      q.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = q; ctx.fillRect(0, hor - H * 0.08, W, H * 0.24);
    }
  },

  // 接触阴影（增强物体贴地感）
  shadow(x, y, w, a) {
    ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.24, 0, 0, _TAU);
    ctx.fillStyle = 'rgba(0,0,0,' + (a != null ? a : 0.16) + ')'; ctx.fill();
  },

  // 镜头：以 (fx,fy) 为焦点缩放，做推近/切镜的舞台镜头感
  camera(z, fx, fy, fn) {
    ctx.save();
    ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy);
    fn();
    ctx.restore();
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

  // 图片懒加载缓存（wx.createImage 在小游戏与浏览器 shim 里都可用）：加载完成前返回 null
  _imgs: {},
  image(path) {
    const c = Art._imgs;
    if (path in c) return c[path];
    c[path] = null;
    if (typeof wx !== 'undefined' && wx.createImage) {
      try {
        const im = wx.createImage();
        im.onload = () => { Art._imgs[path] = im; };
        im.onerror = () => { Art._imgs[path] = null; };
        im.src = path;
      } catch (e) { /* 资源缺失时保持 null */ }
    }
    return null;
  },
};

globalThis.PAL = PAL;
globalThis.Art = Art;
