// REMIX 10：10 组四关三轮混演（每轮每段 4 小节，最后一轮提速）
(function () {
  const lv = getLevel('remix10');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix10',
    title: 'REMIX 10',
    subtitle: ['洗地刷2 → 跨栏2 → 雷云2 → 与PET跳绳', '三轮轮换，最后一周提速 12%'],
    kits: [KitScrub2, KitHurdle2, KitThunder2, KitPetrope],
    bars: 4,
    loops: 3,
    speedUpLastLoop: true,
  });
})();
