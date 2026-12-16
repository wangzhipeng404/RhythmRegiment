//  7-1 飞车特技2 Stop N Go N Stop 2
//  比原版快、判定更严；中段天黑（暗くなっても慌てずに），
//  但喇叭与倒数音频不变，仍可靠耳朵全 PERFECT。
const KitStuntbike2 = (function () {
  const BPM = 124, BS = 60 / BPM;
  const STARTS = [0, 6, 12, 18, 24, 30, 36, 39];
  const P = [];
  STARTS.forEach((b, i) => {
    if (i % 2 === 0) P.push({ beat: b + 1, kind: 'tap', pre: 1 * BS, tag: 'brake' });
    else P.push({ beat: b + 4, kind: 'tap', pre: 4 * BS, tag: 'gas' });
  });
  return Object.assign({}, KitStuntbike, {
    id: 'stuntbike2', bpm: BPM, pattern: P, night: true,
    title: '飞车特技2', subtitle: ['判定更严，喇叭后下一拍刹车', '天黑段别慌，听倒数踩油门'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('stuntbike2');
  if (lv) lv.impl = makeRH(KitStuntbike2);
  globalThis.KitStuntbike2 = KitStuntbike2;
})();
