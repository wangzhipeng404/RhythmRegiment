// REMIX 16：16 组 7 段混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix16');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix16',
    title: 'REMIX 16',
    subtitle: ['雨伞2 → 苹果肌2 → 对话2 → 跳圈圈2 → 三只螃蟹2 → 射门练习2 → THE A2', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitUmbrella2, KitCheek2, KitDialogue2, KitHoop2, KitCrabs2, KitShoot2, KitThea2],
    bars: 4,
  });
})();
