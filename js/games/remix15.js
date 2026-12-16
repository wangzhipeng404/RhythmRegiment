// 15 组四关混演：屈伸菌2 → 那个的饵食2 → 打拍子2 → 候鸟纵队2
(function () {
  const lv = getLevel('remix15');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix15',
    title: 'REMIX 15',
    subtitle: ['屈伸菌2 → 那个的饵食2 → 打拍子2 → 候鸟2', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitFlexgerm2, KitDino2, KitBeatkeep2, KitMigratory2],
    bars: 4,
  });
})();
