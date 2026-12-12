// ============================================================
//  科目登记：8 个科目元信息（全部实装）
// ============================================================

const LEVELS = [
  { id: 'qibuzou',  index: 1, chapter: '基础队列', name: '齐步走', desc: '跟着口号 一、二、三、四 稳住节奏，走齐你的步伐', impl: null },
  { id: 'zhengbu',  index: 2, chapter: '基础队列', name: '正步',   desc: '抬腿更高、节拍更密，一步都不能松', impl: null },
  { id: 'paobu',    index: 3, chapter: '基础队列', name: '跑步走', desc: '高速连续点击，掉队就断连', impl: null },
  { id: 'liding',   index: 4, chapter: '队列变化', name: '立定',   desc: '口令一响立刻停手屏息，收得住才算数', impl: null },
  { id: 'zhuan',    index: 5, chapter: '队列变化', name: '左 / 右转', desc: '听口令点左半边或右半边，转反就扣分', impl: null },
  { id: 'baoshu',   index: 6, chapter: '刺杀格斗', name: '报数',   desc: '轮到你的编号才点，其余节拍忍住别按', impl: null },
  { id: 'juntiquan',index: 7, chapter: '刺杀格斗', name: '军体拳', desc: '按屏幕上出现的方向在节拍上打出连招', impl: null },
  { id: 'lage',     index: 8, chapter: '军歌',     name: '拉歌',   desc: '跟着军歌长短音按住、松手，唱出气势', impl: null },
];

function getLevel(id) {
  return LEVELS.find(l => l.id === id) || null;
}

globalThis.LEVELS = LEVELS;
globalThis.getLevel = getLevel;
