// REMIX 11：11 组四关混演（4 小节片段轮换）
(function () {
  const lv = getLevel('remix11');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix11',
    title: 'REMIX 11',
    subtitle: ['射门练习2 → 飞盘2 → 三只螃蟹2 → 守护者', '每段 4 小节轮换，连击跨段延续'],
    kits: [KitShoot2, KitFrisbee2, KitCrabs2, KitGuardian],
    bars: 4,
  });
})();
