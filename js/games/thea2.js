// 13-3 THE A2 · A for Effort 2
//  新增 3 字与 5 字单词（PEA / PIZZA / PASTA / MOCHA 等），
//  字母划到判定线时只在 A 到达的瞬间点击。
const KitThea2 = (function () {
  const BPM = 104, BS = 60 / BPM;
  const STEP2 = { TEA: 1, PEA: 0.5, SODA: 0.5, PIZZA: 0.5, COCOA: 1 / 3, MOCHA: 1 / 3, PASTA: 1 };
  const LIST2 = ['TEA', 'PIZZA', 'PEA', 'SODA', 'MOCHA', 'PASTA', 'COCOA', 'SODA'];
  const P = [];
  LIST2.forEach((w, i) => {
    const step = STEP2[w];
    const s = i * 5;
    const cueBeat = s + (w.length - 1) * step;
    P.push({ beat: cueBeat, kind: 'tap', pre: (w.length - 1) * step * BS, tag: 'A' });
  });
  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 4], [1, 5], [2, 7], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitThea, {
    id: 'thea2', bpm: BPM, pattern: P, wordList: LIST2, stepMap: STEP2, song: SONG,
    title: 'THE A2', subtitle: ['新增 3 字与 5 字单词', '词速不同，仍然只在字母 A 到达判定线时点击'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('thea2');
  if (lv) lv.impl = makeRH(KitThea2);
  globalThis.KitThea2 = KitThea2;
})();
