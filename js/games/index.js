// ============================================================
//  关卡登记：节奏天国式小游戏合集（玩法致敬《节奏天国 奇迹之星》，
//  美术/音效全部原创程序生成，不含任何任天堂素材）
// ============================================================

const LEVELS = [
  { id: 'karate',   index: 1, name: '空手道',     en: 'Karate Man',      desc: '物件飞到面前的一瞬间出拳，三连击要快而稳', impl: null },
  { id: 'clappy',   index: 2, name: '拍手三人组', en: 'Clappy Trio',     desc: '前两人拍完，轮到你才拍；三连拍别抢拍', impl: null },
  { id: 'spirits',  index: 3, name: '打幽灵',     en: 'Sneaky Spirits',  desc: '幽灵探头才打，空门忍住别出手', impl: null },
  { id: 'tweezers', index: 4, name: '拔毛',       en: 'Rhythm Tweezers', desc: '先按住夹住毛，到拍点再松手拔掉', impl: null },
  { id: 'glee',     index: 5, name: '合唱',       en: 'Glee Club',       desc: '轮到你就按住唱，长音结束再松口', impl: null },
  { id: 'fillbots', index: 6, name: '加油机器人', en: 'Fillbots',        desc: '按住加油到刻度线，刚好满时松手', impl: null },
  { id: 'lockstep', index: 7, name: '反拍踏步',   en: 'Lockstep',        desc: '鼓点在正拍，你在反拍踏；喊停就停住', impl: null },
  { id: 'munchy',   index: 8, name: '贪吃小和尚', en: 'Munchy Monk',     desc: '点点接包子，长条按住一口吞', impl: null },
];

function getLevel(id) {
  return LEVELS.find(l => l.id === id) || null;
}

globalThis.LEVELS = LEVELS;
globalThis.getLevel = getLevel;