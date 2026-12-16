//  5-5 REMIX 5：第 5 组四关混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix5');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix5',
    title: 'REMIX 5',
    subtitle: ['捕虫 → 雷云 → 轻轻接住 → 雨刷', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitBugcatch, KitThunder, KitSoftcatch, KitWiper],
    bars: 4,
  });
})();
