// 13-2 PET 瓶教练跳长绳2 PET Bottle Jump Rope 2
//  更快（144 BPM），双跳更频繁；乱了就看教练摇绳动作找回节奏。
const KitPetrope2 = (function () {
  const BPM = 144, BS = 60 / BPM;
  const DOUBLE_BEATS = [3, 7, 11, 15, 19, 23, 27, 31, 35, 39];
  const P = [];
  for (let b = 0; b < 40; b++) {
    if (DOUBLE_BEATS.includes(b)) {
      P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'double' });
      P.push({ beat: b + 0.5, kind: 'tap', pre: 0.5 * BS, tag: 'double' });
    } else {
      P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'rope' });
    }
  }
  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 8], [2, 7], [3, 9]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitPetrope, {
    id: 'petrope2', bpm: BPM, pattern: P, song: SONG,
    title: '与PET跳绳2', subtitle: ['超快 144 BPM，每拍不停', '双跳更频繁：乱了就看教练动作找回节奏'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('petrope2');
  if (lv) lv.impl = makeRH(KitPetrope2);
  globalThis.KitPetrope2 = KitPetrope2;
})();
