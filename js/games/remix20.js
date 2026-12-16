// REMIX 20：全线终章 · 30 个基础关原版混演（4 小节片段，曲速逐段抬升）
(function () {
  const lv = getLevel('remix20');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix20',
    title: 'REMIX 20',
    subtitle: ['全部 30 个基础关卡原版轮番上阵', '每段 4 小节，曲速逐段抬升，连击跨段延续'],
    kits: [
      KitHoop, KitUmbrella, KitFrisbee, KitDino, KitFrogrocket, KitStuntbike,
      KitHurdle, KitPinchlab, KitKitchen, KitSneezymoon, KitCrabs, KitRollmarch,
      KitCheek, KitDialogue, KitRecycle, KitDancer, KitBugcatch, KitThunder,
      KitSoftcatch, KitWiper, KitShoot, KitScrub, KitThea, KitSamurai,
      KitGrabstick, KitPetrope, KitGuardian, KitBeatkeep, KitFlexgerm, KitMigratory,
    ],
    bars: 4,
    speedRamp: 0.01,
  });
})();
