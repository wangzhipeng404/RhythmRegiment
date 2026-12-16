// 10-3 雷云2 Lightning Bolting 2
//  出现两种雷云：普通雷云照旧每拍劈一下；
//  尖角快速雷云会把连劈压成半拍一次，听清雷云样式再走。
const KitThunder2 = (function () {
  const BPM = 130, BS = 60 / BPM;
  const PRE = 0.5 * BS;
  const DEFS = [
    { s: 0, n: 3, step: 1, fast: false },
    { s: 5, n: 4, step: 0.5, fast: true },
    { s: 9, n: 4, step: 1, fast: false },
    { s: 15, n: 5, step: 0.5, fast: true },
    { s: 19.5, n: 3, step: 1, fast: false },
    { s: 24.5, n: 4, step: 0.5, fast: true },
    { s: 28.5, n: 5, step: 1, fast: false },
    { s: 35.5, n: 6, step: 0.5, fast: true },
    { s: 40.5, n: 3, step: 1, fast: false },
    { s: 45.5, n: 4, step: 0.5, fast: true },
  ];
  const P = [];
  DEFS.forEach(g => {
    for (let k = 0; k < g.n; k++) {
      P.push({ beat: g.s + g.step * (k + 1), kind: 'tap', pre: PRE, tag: g.fast ? 'boltFast' : 'bolt' });
    }
  });
  return Object.assign({}, KitThunder, {
    id: 'thunder2', bpm: BPM, pattern: P, groupDefs: DEFS,
    title: '雷云2', subtitle: ['尖角快速雷云：连劈压成半拍一次', '看清雷云样式，示警后按拍瞬移躲雷'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('thunder2');
  if (lv) lv.impl = makeRH(KitThunder2);
  globalThis.KitThunder2 = KitThunder2;
})();
