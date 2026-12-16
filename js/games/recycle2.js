// 13-1 回收2 Can Do 2
//  红蓝罐交替更密（组数 8→12），曲速略快，红蓝延迟节奏照旧。
const KitRecycle2 = (function () {
  const BPM = 118, BS = 60 / BPM;
  const P = [];
  // 12 组红蓝严格交替：红占 4 拍、蓝占 6 拍
  const STARTS = [
    { b: 0, tag: 'red' }, { b: 4, tag: 'blue' }, { b: 10, tag: 'red' },
    { b: 16, tag: 'blue' }, { b: 22, tag: 'red' }, { b: 26, tag: 'blue' },
    { b: 32, tag: 'red' }, { b: 36, tag: 'blue' }, { b: 42, tag: 'red' },
    { b: 48, tag: 'blue' }, { b: 54, tag: 'red' }, { b: 58, tag: 'blue' },
  ];
  STARTS.forEach(g => {
    if (g.tag === 'red') {
      P.push({ beat: g.b + 2, kind: 'hold', dur: 2, pre: 2 * BS, tag: 'red' });
    } else {
      P.push({ beat: g.b + 4, kind: 'hold', dur: 2, pre: 4 * BS, tag: 'blue' });
    }
  });
  const SONG = [];
  for (let bar = 0; bar < 17; bar++) {
    [[0, 5], [1, 4], [2, 2], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitRecycle, {
    id: 'recycle2', bpm: BPM, pattern: P, song: SONG,
    title: '回收2', subtitle: ['红蓝罐交替更密（12 组）', '红罐 beep beep 第 3 拍压；蓝罐 beep 休 beep 休 再压'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('recycle2');
  if (lv) lv.impl = makeRH(KitRecycle2);
  globalThis.KitRecycle2 = KitRecycle2;
})();
