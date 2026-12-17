//  7-4 雨伞2 Brolly Good Show 2
//  曲速更快、判定更严；快慢段交替（快段开合频繁、慢段长音舒展），
//  还加入了「全员齐奏」（tag:'unison' 的 3 拍长按），开伞与收伞两个时机都判。
const KitUmbrella2 = (function () {
  const BPM = 132;
  const P = [];
  // 快段：0~15 拍，频繁开合
  [[0, 2], [4, 2], [8, 2], [12, 3]].forEach(([b, d]) =>
    P.push({ beat: b, kind: 'hold', dur: d, pre: 0.6, tag: 'fast' }));
  // 慢段：16~29 拍，长音舒展
  [[17, 3], [22, 3], [27, 2]].forEach(([b, d]) =>
    P.push({ beat: b, kind: 'hold', dur: d, pre: 0.6, tag: 'slow' }));
  // 全员齐奏段：31~39 拍
  [[31, 3], [36, 2]].forEach(([b, d]) =>
    P.push({ beat: b, kind: 'hold', dur: d, pre: 0.6, tag: 'unison' }));
  return Object.assign({}, KitUmbrella, {
    id: 'umbrella2', bpm: BPM, pattern: P, brolly2: true,
    title: '雨伞2', subtitle: ['判定更严，快慢段交替开合', '「全员齐奏」段要和同伴一起开伞收伞'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('umbrella2');
  if (lv) lv.impl = makeRH(KitUmbrella2);
  globalThis.KitUmbrella2 = KitUmbrella2;
})();
