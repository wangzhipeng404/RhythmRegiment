//  7-2 苹果肌2 Fruit Flex 2
//  柠檬比例提高（苹果:柠檬 = 1:2），柠檬仍提前半拍到；
//  判定更严、曲速更快，别被密集的柠檬带乱拍子。
const KitCheek2 = (function () {
  const BPM = 120, BS = 60 / BPM;
  const PRE = 1 * BS;
  const P = [];
  for (let i = 0; i < 24; i++) {
    const b = 2 + i * 2;
    if (i % 3 === 0) P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'apple' });
    else P.push({ beat: b - 0.5, kind: 'tap', pre: PRE, tag: 'lemon' });
  }
  return Object.assign({}, KitCheek, {
    id: 'cheek2', bpm: BPM, pattern: P,
    title: '苹果肌2', subtitle: ['柠檬比苹果多得多，且提前半拍到', '盯住肩膀按拍弹走水果'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('cheek2');
  if (lv) lv.impl = makeRH(KitCheek2);
  globalThis.KitCheek2 = KitCheek2;
})();
