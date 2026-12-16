// 14 组四关混演：守护者2 → 食材准备2 → 捏捏研究室2 → 候鸟纵队
(function () {
  const lv = getLevel('remix14');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix14',
    title: 'REMIX 14',
    subtitle: ['守护者2 → 食材准备2 → 捏捏研究室2 → 候鸟', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitGuardian2, KitKitchen2, KitPinchlab2, KitMigratory],
    bars: 4,
  });
})();
