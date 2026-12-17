// ============================================================
//  存档：段位 / 解锁 / 每关最佳成绩（wx.setStorageSync 本地持久化）
// ============================================================

const SAVE_KEY = 'rh_groove_v1';

// 80 关规模下的段位阈值
const RANKS = [
  { name: '新手', min: 0 },
  { name: '学徒', min: 400 },
  { name: '熟手', min: 1200 },
  { name: '高手', min: 2400 },
  { name: '大师', min: 4000 },
  { name: '节奏之星', min: 6000 },
];

const Save = {
  devUnlockAll: true,            // 测试期关闭关卡锁定；上线前改回 false
  data: {
    unlocked: 1,                 // 已解锁到的关卡序号（1-based，共 80）
    best: {},                    // { levelId: { score, maxCombo, rating } }
    rankPoints: 0,
    world: 1,                    // 选关界面当前组
    muted: false,
  },
  loaded: false,

  load() {
    let d = null;
    try { d = wx.getStorageSync(SAVE_KEY); } catch (e) {}
    if (d && typeof d === 'object') {
      this.data = Object.assign(this.data, d);
      this.data.best = d.best || {};
      if (!(this.data.unlocked >= 1)) this.data.unlocked = 1;
      this.data.rankPoints = d.rankPoints || 0;
      this.data.world = Math.min(Math.max(1, d.world || 1), WORLD_COUNT);
      this.data.muted = !!d.muted;
    }
    this.loaded = true;
    return this.data;
  },

  persist() {
    try { wx.setStorageSync(SAVE_KEY, this.data); } catch (e) {}
  },

  rankIndex() {
    let idx = 0;
    for (let i = 0; i < RANKS.length; i++) {
      if (this.data.rankPoints >= RANKS[i].min) idx = i;
    }
    return idx;
  },

  rankInfo() {
    const idx = this.rankIndex();
    const cur = RANKS[idx];
    const next = RANKS[idx + 1] || null;
    return {
      idx, cur, next,
      pct: next
        ? (this.data.rankPoints - cur.min) / (next.min - cur.min)
        : 1,
    };
  },

  bestOf(levelId) {
    return this.data.best[levelId] || null;
  },

  isUnlocked(levelIndex) {
    if (this.devUnlockAll) return true; // 测试期：关闭关卡锁定
    return levelIndex <= this.data.unlocked;
  },

  // 结算：返回本关获得的节奏点
  recordResult(levelId, levelIndex, res) {
    const d = this.data;
    const prev = d.best[levelId] || null;
    const better = !prev || res.score > prev.score;
    d.best[levelId] = {
      score: better ? res.score : prev.score,
      maxCombo: Math.max(res.maxCombo || 0, prev ? prev.maxCombo : 0),
      rating: res.rating || (prev ? prev.rating : ''),
    };
    const pts = this.pointsFor(res);
    if (pts > 0) d.rankPoints += pts;
    if (res.pass && levelIndex >= d.unlocked) {
      d.unlocked = levelIndex + 1;
    }
    this.persist();
    return pts;
  },

  pointsFor(res) {
    return Math.max(0, res.perfect * 3 + res.good * 1 - res.miss * 2 + Math.floor((res.maxCombo || 0) / 4));
  },
};

globalThis.Save = Save; globalThis.RANKS = RANKS;
