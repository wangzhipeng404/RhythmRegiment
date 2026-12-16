//  8-3 呱呱火箭2 Ribbit Rocket 2
//  蝌蚪（小一号青蛙，tag:'tad'）也来跳荷叶了；落点密度略增、曲速稍快。
const KitFrogrocket2 = (function () {
  const BPM = 116, BS = 60 / BPM;
  const PRE = 1.5 * BS;
  const P = [];
  // 常规落蛙（每 2 拍）
  for (let b = 2; b <= 28; b += 2) P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'frog' });
  // 穿插蝌蚪（奇数拍）
  [[9, 'tad'], [15, 'tad'], [21, 'tad'], [27, 'tad']].forEach(([b, tag]) =>
    P.push({ beat: b, kind: 'tap', pre: PRE, tag }));
  // 末段加密：每拍一只，交替青蛙/蝌蚪
  for (let b = 30; b <= 39; b++) P.push({ beat: b, kind: 'tap', pre: PRE, tag: b % 3 === 0 ? 'tad' : 'frog' });

  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 4], [1, 7], [2, 9], [3, 7]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitFrogrocket, {
    id: 'frogrocket2', bpm: BPM, pattern: P, song: SONG,
    title: '呱呱火箭2', subtitle: ['小蝌蚪也来凑热闹（小一号）', '落蛙更密，落定那一拍弹上天'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('frogrocket2');
  if (lv) lv.impl = makeRH(KitFrogrocket2);
  globalThis.KitFrogrocket2 = KitFrogrocket2;
})();
