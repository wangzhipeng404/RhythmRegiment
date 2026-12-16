// 14-3 捏捏研究室2 Pop, Don't Drop 2
//  蓝色中途插入的模式增多：每个节奏句里都可能夹进蓝泡，
//  蓝泡出现时忍住别按还是照常捏爆红泡，要看准颜色。
const KitPinchlab2 = (function () {
  const BPM = 112, BS = 60 / BPM;
  const PRE = 1.2 * BS;
  const PHRASES2 = [
    [[0, 'tap'], [1, 'tap'], [2.5, 'blue']],
    [[0, 'tap'], [0.5, 'blue'], [2, 'tap'], [3, 'hold']],
    [[0, 'blue'], [0.5, 'tap'], [1, 'tap'], [2.5, 'blue']],
    [[0, 'tap'], [1.5, 'blue'], [2, 'tap'], [3, 'tap']],
    [[0, 'tap'], [0.5, 'blue'], [1.5, 'tap'], [3, 'hold']],
    [[0, 'blue'], [1, 'tap'], [2, 'tap'], [3, 'blue']],
    [[0, 'tap'], [0.5, 'tap'], [1.5, 'blue'], [2.5, 'tap'], [3.5, 'blue']],
    [[0, 'tap'], [0.5, 'blue'], [2, 'blue'], [3, 'hold']],
  ];
  const STARTS = [0, 8, 16, 24, 32, 40, 48, 56];
  const P = [], DEMO2 = [];
  STARTS.forEach((b, gi) => {
    const ph = PHRASES2[gi];
    ph.forEach(([off, ty]) => {
      DEMO2.push({ b: b + off, s: ty === 'hold' ? 'popL' : (ty === 'blue' ? 'bub' : 'popS') });
    });
    ph.forEach(([off, ty]) => {
      const beat = b + 4 + off;
      if (ty === 'hold') P.push({ beat, kind: 'hold', dur: 1, pre: PRE, tag: 'hold' });
      else if (ty === 'blue') P.push({ beat, kind: 'dont', pre: PRE, tag: 'blue' });
      else P.push({ beat, kind: 'tap', pre: PRE, tag: 'pop' });
    });
  });
  const SONG = [];
  for (let bar = 0; bar < 16; bar++) {
    [[0, 4], [1, 5], [2, 4], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitPinchlab, {
    id: 'pinchlab2', bpm: BPM, pattern: P, demos: DEMO2, song: SONG,
    title: '捏捏研究室2', subtitle: ['蓝泡插入的频率更高', '先听示范，再照拍捏爆；蓝泡出现时忍住别按'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('pinchlab2');
  if (lv) lv.impl = makeRH(KitPinchlab2);
  globalThis.KitPinchlab2 = KitPinchlab2;
})();
