// REMIX 13：13 组四关混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix13');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix13',
    title: 'REMIX 13',
    subtitle: ['回收2 → 与PET跳绳2 → THE A2 → 屈伸菌', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitRecycle2, KitPetrope2, KitThea2, KitFlexgerm],
    bars: 4,
  });
})();
