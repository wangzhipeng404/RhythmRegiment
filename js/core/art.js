// ============================================================
//  原创扁平美术原语（节奏天国式简洁造型，全部程序绘制，无第三方素材）
// ============================================================

const PAL = {
  bg1: '#ffd9a0', bg2: '#ff9a6b',
  ink: '#2b2b33',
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

const Art = {
  circle(x, y, r, fill) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill; ctx.fill();
  },
  ring(x, y, r, color, w) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = color; ctx.lineWidth = w || 3; ctx.stroke();
  },
  rect(x, y, w, h, fill) { ctx.fillStyle = fill; ctx.fillRect(x, y, w, h); },
  rrect(x, y, w, h, r, fill) { ctx.fillStyle = fill; roundRect(x, y, w, h, r); ctx.fill(); },
  // 肢体：从 (x,y) 以角度 a（弧度，0=向右）画长 len 粗 w 的圆头线段
  limb(x, y, a, len, w, color) {
    ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke(); ctx.lineCap = 'butt';
  },
  // 简笔人脸：眼睛+嘴（mood: happy/flat/ouch/sing）
  face(x, y, r, mood, ink) {
    const c = ink || PAL.ink;
    ctx.fillStyle = c;
    const ex = r * 0.35, ey = -r * 0.1;
    if (mood === 'ouch') {
      ctx.lineWidth = r * 0.12; ctx.strokeStyle = c;
      ctx.beginPath(); ctx.moveTo(x - ex - r * .15, y + ey - r * .15); ctx.lineTo(x - ex + r * .15, y + ey + r * .15);
      ctx.moveTo(x - ex + r * .15, y + ey - r * .15); ctx.lineTo(x - ex - r * .15, y + ey + r * .15);
      ctx.moveTo(x + ex - r * .15, y + ey - r * .15); ctx.lineTo(x + ex + r * .15, y + ey + r * .15);
      ctx.moveTo(x + ex + r * .15, y + ey - r * .15); ctx.lineTo(x + ex - r * .15, y + ey + r * .15);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y + r * 0.4, r * 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (mood === 'sing') {
      ctx.beginPath(); ctx.arc(x - ex, y + ey, r * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + ex, y + ey, r * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x, y + r * 0.4, r * 0.22, r * 0.3, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(x - ex, y + ey, r * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(x + ex, y + ey, r * 0.12, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = r * 0.12; ctx.strokeStyle = c;
      ctx.beginPath();
      if (mood === 'happy') ctx.arc(x, y + r * 0.25, r * 0.3, 0.15 * Math.PI, 0.85 * Math.PI);
      else { ctx.moveTo(x - r * 0.25, y + r * 0.4); ctx.lineTo(x + r * 0.25, y + r * 0.4); }
      ctx.stroke();
    }
  },
  // 通用扁平小人：x,y=脚底中心；s=身高；pose={armL,armR,legL,legR,lean}
  // 角度以"向下"为 0 参考由调用方给弧度（肢体用标准数学角）
  person(x, y, s, opt) {
    const o = Object.assign({ body: PAL.blue, head: PAL.skin, mood: 'happy', armL: 1.9, armR: 1.2, legL: 1.75, legR: 1.35, lean: 0, headR: 0.16 }, opt);
    const hipY = y - s * 0.42, shY = y - s * 0.72, headCY = y - s * 0.86, headR = s * o.headR;
    ctx.save();
    if (o.lean) { ctx.translate(x, y); ctx.rotate(o.lean); ctx.translate(-x, -y); }
    // 腿
    Art.limb(x, hipY, o.legL, s * 0.42, s * 0.10, o.body);
    Art.limb(x, hipY, o.legR, s * 0.42, s * 0.10, o.body);
    // 躯干
    Art.rrect(x - s * 0.14, shY, s * 0.28, hipY - shY + s * 0.05, s * 0.08, o.body);
    // 臂
    Art.limb(x - s * 0.12, shY + s * 0.04, o.armL, s * 0.32, s * 0.09, o.body);
    Art.limb(x + s * 0.12, shY + s * 0.04, o.armR, s * 0.32, s * 0.09, o.body);
    // 头
    Art.circle(x, headCY, headR, o.head);
    Art.face(x, headCY, headR, o.mood);
    ctx.restore();
    return { hipY, shY, headCY, headR };
  },
  // 背景：竖向渐变 + 地面
  backdrop(c1, c2, groundY, ground) {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, c1); g.addColorStop(1, c2);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (groundY != null) { ctx.fillStyle = ground || 'rgba(0,0,0,.12)'; ctx.fillRect(0, groundY, W, H - groundY); }
  },
  // 星星（评级/装饰）
  star(x, y, r, fill) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const rr = i % 2 === 0 ? r : r * 0.45;
      const a = -Math.PI / 2 + i * Math.PI / 5;
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  },
};

globalThis.PAL = PAL;
globalThis.Art = Art;