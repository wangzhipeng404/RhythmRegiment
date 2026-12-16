//  9-1 跳圈圈2 Hoop Trundling 2
//  同伴变成了肥皂泡，而且不再喊 ぱ・ぴ・ぷ・ぺ——必须自己心里默数；
//  轮到你的那拍（每 5 拍一次）照旧跳起钻圈。曲速更快。
const KitHoop2 = (function () {
  return Object.assign({}, KitHoop, {
    id: 'hoop2', bpm: 126, bubbles: true, muteNpc: true,
    title: '跳圈圈2', subtitle: ['同伴变成肥皂泡，不再喊口号', '自己默数 5 拍，轮到你时跳起钻圈'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('hoop2');
  if (lv) lv.impl = makeRH(KitHoop2);
  globalThis.KitHoop2 = KitHoop2;
})();
