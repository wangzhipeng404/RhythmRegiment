//  1-5 REMIX 1：第 1 组四关连演，段间只换两拍气口
(function () {
  const lv = getLevel('remix1');
  if (!lv) return;
  lv.impl = makeRemix({
    id: 'remix1',
    title: 'REMIX 1',
    subtitle: ['跳圈圈 → 雨伞 → 飞盘 → 那个的饵食', '四段连演，段间两拍换气，连击跨段延续'],
    kits: [KitHoop, KitUmbrella, KitFrisbee, KitDino],
  });
})();