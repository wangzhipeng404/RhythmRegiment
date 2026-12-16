//  2-5 REMIX 2：第 2 组四关混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix2');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix2',
    title: 'REMIX 2',
    subtitle: ['呱呱火箭 → 飞车特技 → 跨栏 → 捏捏研究室', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitFrogrocket, KitStuntbike, KitHurdle, KitPinchlab],
    bars: 4,
  });
})();
