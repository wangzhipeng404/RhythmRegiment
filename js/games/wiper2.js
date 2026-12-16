// 12-3 雨刷2 Wiper Boss 2
//  新增左右交替跳：每个复述拍依次向左/向右闪躲，听节奏也记住方向。
const KitWiper2 = (function () {
  const BPM = 120, BS = 60 / BPM;
  const PRE = 0.4 * BS;
  const OFFS = [0, 1, 3];
  const P = [], DEMO2 = [];
  let ci = 0;
  for (let g = 0; g < 6; g++) {
    const b = g * 8;
    OFFS.forEach(o => DEMO2.push({ b: b + o }));
    OFFS.forEach(o => {
      const tag = ci % 2 === 0 ? 'R' : 'L';
      P.push({ beat: b + 4 + o, kind: 'tap', pre: PRE, tag });
      ci++;
    });
  }
  const SONG = [];
  for (let bar = 0; bar < 13; bar++) {
    [[0, 7], [1, 5], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitWiper, {
    id: 'wiper2', bpm: BPM, pattern: P, demos: DEMO2, song: SONG,
    title: '雨刷2', subtitle: ['先听指示灯节奏示范', '复述时左右交替跳：右、左、右……别跳反'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('wiper2');
  if (lv) lv.impl = makeRH(KitWiper2);
  globalThis.KitWiper2 = KitWiper2;
})();
