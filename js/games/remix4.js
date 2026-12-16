//  4-5 REMIX 4：第 4 组四关混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix4');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix4',
    title: 'REMIX 4',
    subtitle: ['苹果肌 → 对话 → 回收 → 舞者', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitCheek, KitDialogue, KitRecycle, KitDancer],
    bars: 4,
  });
})();
