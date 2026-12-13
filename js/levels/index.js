// ============================================================
//  科目登记：合并为一个综合行军关卡（齐步走 / 跑步走 / 立定）
// ============================================================

const LEVELS = [
  {
    id: 'march', index: 1, chapter: '综合训练', name: '综合行军',
    desc: '慢速齐步走 · 快速跑步走 · 立定时按住两边；左右箭头指哪边就按哪边',
    impl: null,
  },
];

function getLevel(id) {
  return LEVELS.find(l => l.id === id) || null;
}

globalThis.LEVELS = LEVELS;
globalThis.getLevel = getLevel;
