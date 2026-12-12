// ============================================================
//  士兵绘制：共享原语 + 姿态
//  各关卡用 Soldier.primitives 组合出各自动作，避免重复。
// ============================================================

const SOLDIER_CS = 1.05;

// 颜色主题
const SOLDIER_THEME = {
  player: { body: '#d4b83a', dark: '#a88e22', pant: '#7a6020', cap: '#e8d060' },
  npc:    { body: '#567a38', dark: '#3a5624', pant: '#2f4420', cap: '#4a6a30' },
};

const Soldier = {
  leg(x, hipY, angle, len, theme) {
    const CS = SOLDIER_CS;
    const fx = x + Math.sin(angle) * len, fy = hipY + Math.cos(angle) * len;
    ctx.beginPath(); ctx.moveTo(x, hipY); ctx.lineTo(fx, fy);
    ctx.strokeStyle = theme.pant; ctx.lineWidth = 10 * CS; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(fx + 3 * CS, fy + 1 * CS, 9 * CS, 4.5 * CS, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#151515'; ctx.fill();
  },
  arm(x, shY, angle, len, theme) {
    const CS = SOLDIER_CS;
    const hx = x + Math.sin(angle) * len, hy = shY + Math.cos(angle) * len;
    ctx.beginPath(); ctx.moveTo(x, shY); ctx.lineTo(hx, hy);
    ctx.strokeStyle = theme; ctx.lineWidth = 8 * CS; ctx.lineCap = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.arc(hx, hy, 4.5 * CS, 0, Math.PI * 2);
    ctx.fillStyle = '#e8c8a0'; ctx.fill();
  },
  torso(x, hipY, shY, theme) {
    const CS = SOLDIER_CS;
    ctx.beginPath();
    ctx.moveTo(x - 12 * CS, hipY); ctx.lineTo(x + 12 * CS, hipY);
    ctx.lineTo(x + 16 * CS, shY); ctx.lineTo(x - 14 * CS, shY); ctx.closePath();
    ctx.fillStyle = theme.body; ctx.fill();
    ctx.strokeStyle = theme.dark; ctx.lineWidth = 1.5 * CS; ctx.stroke();
    // 纽扣
    ctx.beginPath();
    ctx.arc(x + 6 * CS, shY + 10 * CS, 1.6 * CS, 0, Math.PI * 2);
    ctx.arc(x + 5 * CS, shY + 20 * CS, 1.6 * CS, 0, Math.PI * 2);
    ctx.arc(x + 5 * CS, shY + 30 * CS, 1.6 * CS, 0, Math.PI * 2);
    ctx.fillStyle = '#c8a040'; ctx.fill();
    // 腰带
    ctx.fillStyle = '#1a1a10'; ctx.fillRect(x - 12 * CS, hipY - 8 * CS, 24 * CS, 6 * CS);
    ctx.fillStyle = '#c8a040'; ctx.fillRect(x - 3.5 * CS, hipY - 7.5 * CS, 7 * CS, 5 * CS);
  },
  head(x, cy, R, theme, face) {
    const CS = SOLDIER_CS, headBgR = R * 1.35;
    ctx.fillStyle = '#e8c8a0'; ctx.fillRect(x - 5 * CS, cy + 8 * CS, 10 * CS, 12 * CS);
    ctx.beginPath(); ctx.arc(x, cy, headBgR, 0, Math.PI * 2); ctx.fillStyle = '#f8eaa0'; ctx.fill();
    ctx.strokeStyle = '#9a8020'; ctx.lineWidth = 2 * CS; ctx.stroke();
    ctx.beginPath(); ctx.arc(x - headBgR * 0.92, cy + 2 * CS, 3.5 * CS, 0, Math.PI * 2);
    ctx.fillStyle = '#e8c8a0'; ctx.fill();
    ctx.font = `${Math.round(R * 2.1)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(face || '😊', x + R * 0.12, cy + 1 * CS);
    // 帽（无真实标志）
    ctx.beginPath(); ctx.ellipse(x + R * 0.3, cy - R * 1.1, R * 1.7, R * 0.22, 0.06, 0, Math.PI * 2);
    ctx.fillStyle = '#1a2a10'; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, cy - R * 1.2, R * 1.05, R * 0.55, 0, Math.PI, Math.PI * 2);
    ctx.fillStyle = theme.cap; ctx.fill();
    ctx.strokeStyle = '#1a2a10'; ctx.lineWidth = 1.5 * CS; ctx.stroke();
  },
  shadow(x, gy, w) {
    const CS = SOLDIER_CS;
    ctx.beginPath(); ctx.ellipse(x, gy + 2, w * CS, 5 * CS, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fill();
  },
  marker(x, y) {
    const CS = SOLDIER_CS;
    ctx.beginPath();
    ctx.moveTo(x - 8 * CS, y); ctx.lineTo(x + 8 * CS, y); ctx.lineTo(x, y + 12 * CS);
    ctx.closePath(); ctx.fillStyle = '#ffd166'; ctx.fill();
    ctx.strokeStyle = '#8a6a20'; ctx.lineWidth = 1 * CS; ctx.stroke();
    ctx.font = `bold ${Math.round(12 * CS)}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffd166'; ctx.fillText('你', x, y - 9 * CS);
  },
};

globalThis.Soldier = Soldier;
globalThis.SOLDIER_THEME = SOLDIER_THEME;
