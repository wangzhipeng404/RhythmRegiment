// 10-2 跨栏2 Hop N Slide 2
//  曲速更快，glitch 段依然一切加速 0.75 倍，靠耳朵不靠拍。
const KitHurdle2 = (function () {
  const BPM = 124, BS = 60 / BPM;
  const P = [];
  const STARTS = [0, 5, 10, 15, 20, 25, 30, 33.75, 37.5, 41.25];
  STARTS.forEach((s, i) => {
    const glitch = i >= 6 && i <= 8;
    const k = glitch ? 0.75 : 1;
    const target = s + 2 * k;
    if (i % 2 === 0) P.push({ beat: target, kind: 'tap', pre: 2 * k * BS, tag: 'jump' });
    else P.push({ beat: target, kind: 'hold', dur: 1 * k, pre: 2 * k * BS, tag: 'slide' });
  });
  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 7], [1, 5], [2, 4], [3, 2]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitHurdle, {
    id: 'hurdle2', bpm: BPM, pattern: P, song: SONG,
    title: '跨栏2', subtitle: ['曲速更快，中段 glitch 一切加速 0.75 倍', '听 hop・step・JUMP 跳，sli・ding・GOO 滑'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('hurdle2');
  if (lv) lv.impl = makeRH(KitHurdle2);
  globalThis.KitHurdle2 = KitHurdle2;
})();
