// 14-2 食材准备2 Slice N Dice Kitchen 2
//  三个一起飞来的情况更多：相邻成对的节拍都变成黄菜三连；
//  黄菜后接快速三连点，别漏拍。
const KitKitchen2 = (function () {
  const BPM = 122, BS = 60 / BPM;
  const PRE = 1 * BS;
  const P = [];
  const YELLOW = new Set([2, 6, 10, 14, 18, 22, 26, 30, 34, 38]);
  for (let b = 0; b <= 38; b += 2) {
    if (YELLOW.has(b)) {
      P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'yellow' });
      P.push({ beat: b + 0.5, kind: 'tap', pre: 0.75 * BS, tag: 'trio' });
      P.push({ beat: b + 1, kind: 'tap', pre: 1 * BS, tag: 'trio' });
    } else {
      P.push({ beat: b, kind: 'tap', pre: PRE, tag: 'veg' });
    }
  }
  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 7], [1, 5], [2, 4], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitKitchen, {
    id: 'kitchen2', bpm: BPM, pattern: P, song: SONG, alt: true,
    title: '食材准备2', subtitle: ['黄菜三连更密集：三份一起飞来', '黄菜后快速三连点，别漏拍'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('kitchen2');
  if (lv) lv.impl = makeRH(KitKitchen2);
  globalThis.KitKitchen2 = KitKitchen2;
})();
