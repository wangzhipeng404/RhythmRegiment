// 11-2 飞盘2 Frisbee 2
//  基本与原版相同（飞盘飞 7 拍），但有些区间看不见飞盘：
//  盘隐藏后仍有扔盘声，靠自己数拍接住。
const KitFrisbee2 = (function () {
  const BPM = 116, BS = 60 / BPM;
  const PRE = 7 * BS;
  const P = [];
  [7, 15, 23, 31, 39].forEach(b => P.push({ beat: b, kind: 'tap', pre: PRE }));
  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitFrisbee, {
    id: 'frisbee2', bpm: BPM, pattern: P, song: SONG,
    blindRanges: [[12, 16], [27.5, 32], [36.5, 40]],
    title: '飞盘2', subtitle: ['飞盘仍飞 7 拍，但有些区间看不见盘', '听扔盘声继续数拍，到拍点照样接住'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('frisbee2');
  if (lv) lv.impl = makeRH(KitFrisbee2);
  globalThis.KitFrisbee2 = KitFrisbee2;
})();
