// 12-2 武士2 Spirit Slasher 2
//  新增三连斩、四连斩，以及整幅画面左右反转的镜像段（tag 带 m 前缀）；
//  镜像只翻画面，拍位与节奏完全不变。
const KitSamurai2 = (function () {
  const BPM = 132, BS = 60 / BPM;
  const PLAN = [
    { type: 'single', m: false },
    { type: 'dual', m: false },
    { type: 'tri', m: true },
    { type: 'quad', m: false },
    { type: 'tri', m: true },
    { type: 'dual', m: false },
    { type: 'quad', m: true },
    { type: 'single', m: true },
    { type: 'tri', m: false },
    { type: 'quad', m: false },
  ];
  const LEN = { single: 1, dual: 2, tri: 3, quad: 4 };
  const P = [];
  PLAN.forEach((pl, i) => {
    const s = i * 4;
    const len = LEN[pl.type];
    for (let k = 1; k <= len; k++) {
      const base = pl.type === 'single' ? 'single' : pl.type + k;
      P.push({
        beat: s + (k - 1) * 0.5, kind: 'tap', pre: 1.5 * BS,
        tag: (pl.m ? 'm' : '') + base,
      });
    }
  });
  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 2], [1, 4], [2, 2], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitSamurai, {
    id: 'samurai2', bpm: BPM, pattern: P, song: SONG,
    title: '武士2', subtitle: ['三连斩、四连斩：半拍一刀连续挥斩', '镜像段画面左右翻转，节奏拍位不变'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('samurai2');
  if (lv) lv.impl = makeRH(KitSamurai2);
  globalThis.KitSamurai2 = KitSamurai2;
})();
