// REMIX 17：16 组 5 段混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix17');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix17',
    title: 'REMIX 17',
    subtitle: ['雷云2 → 武士2 → 抓抓木棍2 → 回收2 → 打拍子2', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitThunder2, KitSamurai2, KitGrabstick2, KitRecycle2, KitBeatkeep2],
    bars: 4,
  });
})();
