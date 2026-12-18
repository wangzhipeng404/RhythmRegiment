//  9-1 跳圈圈2 Hoop Trundling 2
//  同伴变成了肥皂泡，而且不再喊 ぱ・ぴ・ぷ・ぺ——必须自己心里默数；
//  圈还是按原版实录的节奏滚来，轮到你的那拍照旧跳起钻圈。
const KitHoop2 = (function () {
  return Object.assign({}, KitHoop, {
    id: 'hoop2', bubbles: true, muteNpc: true,
    title: '跳圈圈2', subtitle: ['同伴变成肥皂泡，不再喊口号', '跟着节奏心里默数，轮到你时跳起钻圈'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('hoop2');
  // 原版 9-1 曲目与 1-1 不同（无口号人声），暂不套用 1-1 的原版 BGM，仍用合成 song + muteNpc
  if (lv) lv.impl = makeRH(KitHoop2);
  globalThis.KitHoop2 = KitHoop2;
})();
