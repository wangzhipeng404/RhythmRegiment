// REMIX 18：16 组 8 段混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix18');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix18',
    title: 'REMIX 18',
    subtitle: ['滚滚行进2 → 轻轻接住2 → 跨栏2 → 飞盘2 → 射门练习2 → 雨刷2 → 食材准备2 → 屈伸菌2', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitRollmarch2, KitSoftcatch2, KitHurdle2, KitFrisbee2, KitShoot2, KitWiper2, KitKitchen2, KitFlexgerm2],
    bars: 4,
  });
})();
