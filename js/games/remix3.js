//  3-5 REMIX 3：第 3 组四关混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix3');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix3',
    title: 'REMIX 3',
    subtitle: ['食材准备 → 哈湫月亮 → 三只螃蟹 → 滚滚行进', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitKitchen, KitSneezymoon, KitCrabs, KitRollmarch],
    bars: 4,
  });
})();
