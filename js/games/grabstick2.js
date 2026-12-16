// 12-1 抓抓木棍2 Quick Hands 2
//  新增连续抓：一次抛来 4~6 根木棍，0.5 拍一根连抓；
//  听挂声区分连抓，别慌，跟住半拍节奏。
const KitGrabstick2 = (function () {
  const BPM = 118, BS = 60 / BPM;
  // {s, n, step}: 每组从第 s 拍开始，每 step 拍抛来一根，共 n 根
  const DEFS = [
    { s: 0, n: 4, step: 0.5 },
    { s: 4, n: 5, step: 0.5 },
    { s: 8.5, n: 4, step: 0.5 },
    { s: 13, n: 5, step: 0.5 },
    { s: 17, n: 6, step: 0.5 },
    { s: 21, n: 5, step: 0.5 },
    { s: 26, n: 4, step: 0.5 },
    { s: 30, n: 4, step: 0.5 },
    { s: 34, n: 6, step: 0.5 },
    { s: 39, n: 5, step: 0.5 },
    { s: 44, n: 4, step: 0.5 },
  ];
  const GROUPS2 = DEFS.map(g => Object.assign({ sfx: 'chain' }, g));
  const P = [];
  GROUPS2.forEach(g => {
    for (let k = 0; k < g.n; k++) {
      P.push({
        beat: g.s + k * g.step, kind: 'tap',
        pre: (k === 0 ? 0.75 : 0.4) * BS,
        tag: k === 0 ? 'first' : 'chain',
      });
    }
  });
  const SONG = [];
  for (let bar = 0; bar < 12; bar++) {
    [[0, 5], [1, 7], [2, 5], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitGrabstick, {
    id: 'grabstick2', bpm: BPM, pattern: P, groupDefs: GROUPS2, song: SONG,
    title: '抓抓木棍2', subtitle: ['一次抛来 4~6 根，0.5 拍一根连续抓', '听连抓挂声，跟着半拍节奏接住'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('grabstick2');
  if (lv) lv.impl = makeRH(KitGrabstick2);
  globalThis.KitGrabstick2 = KitGrabstick2;
})();
