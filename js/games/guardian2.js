// 14-1 守护者2 Space Sentry 2
//  新增第三种呼叫 C（4 音 → 第 4 拍掷），曲速更快；
//  三种陨石造型对应三种呼叫，看准再掷回旋镖。
const KitGuardian2 = (function () {
  const BPM = 124, BS = 60 / BPM;
  const DEFS = [
    { b: 0, tag: 'a' }, { b: 5, tag: 'b' }, { b: 10, tag: 'c' },
    { b: 16, tag: 'b' }, { b: 21, tag: 'c' }, { b: 27, tag: 'a' },
    { b: 32, tag: 'c' }, { b: 38, tag: 'a' }, { b: 43, tag: 'b' },
  ];
  const LEN = { a: 2, b: 3, c: 4 };
  const P = [];
  DEFS.forEach(g => {
    const len = LEN[g.tag];
    P.push({ beat: g.b + len, kind: 'tap', pre: len * BS, tag: g.tag });
  });
  const SONG = [];
  for (let bar = 0; bar < 13; bar++) {
    [[0, 7], [1, 5], [2, 9], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitGuardian, {
    id: 'guardian2', bpm: BPM, pattern: P, groupDefs: DEFS, song: SONG,
    title: '守护者2', subtitle: ['新增第三种呼叫 C：4 声后第 4 拍掷', '三种陨石造型各异，看清造型对应节奏'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('guardian2');
  if (lv) lv.impl = makeRH(KitGuardian2);
  globalThis.KitGuardian2 = KitGuardian2;
})();
