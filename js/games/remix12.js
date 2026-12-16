// REMIX 12：12 组四关混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix12');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix12',
    title: 'REMIX 12',
    subtitle: ['抓抓木棍2 → 武士2 → 雨刷2 → 打拍子', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitGrabstick2, KitSamurai2, KitWiper2, KitBeatkeep],
    bars: 4,
  });
})();
