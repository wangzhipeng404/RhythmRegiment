//  8-5 REMIX 8：正面全部 24 个基础关大混演（每段 4 小节片段轮换）
(function () {
  const lv = getLevel('remix8');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix8',
    title: 'REMIX 8',
    subtitle: ['正面 24 个基础关大集合', '每段 4 小节轮换，连击跨段延续'],
    kits: [
      KitHoop, KitUmbrella, KitFrisbee, KitDino,
      KitFrogrocket, KitStuntbike, KitHurdle, KitPinchlab,
      KitKitchen, KitSneezymoon, KitCrabs, KitRollmarch,
      KitCheek, KitDialogue, KitRecycle, KitDancer,
      KitBugcatch, KitThunder, KitSoftcatch, KitWiper,
      KitShoot, KitScrub, KitThea, KitSamurai,
    ],
    bars: 4,
  });
})();
