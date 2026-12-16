//  7-5 REMIX 7：第 7 组四关变奏混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix7');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix7',
    title: 'REMIX 7',
    subtitle: ['飞车特技2 → 苹果肌2 → 滚滚行进2 → 雨伞2', '变奏组曲，每段 4 小节轮换'],
    kits: [KitStuntbike2, KitCheek2, KitRollmarch2, KitUmbrella2],
    bars: 4,
  });
})();
