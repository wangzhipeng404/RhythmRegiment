//  6-5 REMIX 6：第 6 组四关混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix6');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix6',
    title: 'REMIX 6',
    subtitle: ['射门练习 → 洗地刷 → THE A → 武士', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitShoot, KitScrub, KitThea, KitSamurai],
    bars: 4,
  });
})();
