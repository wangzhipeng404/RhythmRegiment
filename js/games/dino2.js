// 15-2 那个的饵食2 That One's Food 2
//  新增高抛花（high）：弧线更高、提前更久飞来，看准落点；
//  反拍结构保留，别被鼓的正拍骗了。
const KitDino2 = (function () {
  const BPM = 108, BS = 60 / BPM;
  const PRE = 1.5 * BS, HIGH = 2.6 * BS;
  const BEATS = [0, 1.5, 2, 3.5, 4, 6, 7.5, 8, 9.5, 10, 12, 13.5, 14, 15.5, 16,
    18, 19.5, 20, 21.5, 22, 24, 25.5, 26, 27.5, 28];
  const HIGH_BEATS = new Set([4, 12, 19.5, 26]);
  const P = BEATS.map(b => {
    const hi = HIGH_BEATS.has(b);
    return { beat: b, kind: 'tap', pre: hi ? HIGH : PRE, tag: hi ? 'high' : 'normal' };
  });
  const SONG = [];
  [[0, 7], [0.5, 7], [1.5, 9], [2, 7], [3, 4],
   [4, 5], [5, 4], [6, 2], [7, 4],
   [8, 7], [8.5, 7], [9.5, 9], [10, 11], [11, 9],
   [12, 7], [13, 5], [14, 4], [15, 2],
   [16, 4], [16.5, 5], [17.5, 7], [18, 9], [19, 7],
   [20, 5], [21, 4], [22, 2], [23, 4],
   [24, 7], [24.5, 9], [25.5, 11], [26, 12], [27, 11],
   [28, 9], [29, 7], [30, 5], [31, 4]].forEach(([b, n]) => SONG.push({ b, n }));
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 1.5, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }, { b: 3.5, s: 'hat' }];
  return Object.assign({}, KitDino, {
    id: 'dino2', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '那个的饵食2', subtitle: ['新增高抛花：弧线更高、提前更久飞来', '看清落点，反拍结构保留别被正拍骗到'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('dino2');
  if (lv) lv.impl = makeRH(KitDino2);
  globalThis.KitDino2 = KitDino2;
})();
