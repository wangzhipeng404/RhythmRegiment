//  9-5 REMIX 9：第 9 组四关混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix9');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix9',
    title: 'REMIX 9',
    subtitle: ['跳圈圈2 → 舞者2 → 捕虫2 → 抓住木棍', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitHoop2, KitDancer2, KitBugcatch2, KitGrabstick],
    bars: 4,
  });
})();
