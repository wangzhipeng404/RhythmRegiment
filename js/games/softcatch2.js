//  8-1 轻轻接住2 Yum-Bot Simulator 2
//  曲速更快、判定更严；出现「快速区」：cue 音更短、提前量压到 1.5/1 拍，
//  必须靠耳朵分辨好布丁（yum+beep）与坏家伙（nasty+beep）。
const KitSoftcatch2 = (function () {
  const BPM = 126, BS = 60 / BPM;
  // t: 类型；fast: 快速区；s: 组起始拍
  const GROUPS = [
    { s: 0, t: 'good', fast: false },
    { s: 4, t: 'good', fast: true },
    { s: 8, t: 'bad', fast: true },
    { s: 12, t: 'good', fast: false },
    { s: 16, t: 'bad', fast: false },
    { s: 20, t: 'good', fast: true },
    { s: 24, t: 'good', fast: true },
    { s: 28, t: 'bad', fast: true },
    { s: 32, t: 'good', fast: false },
    { s: 36, t: 'bad', fast: false },
  ];
  const P = [], SOUNDS2 = [];
  GROUPS.forEach(g => {
    if (g.t === 'good') {
      if (g.fast) {
        SOUNDS2.push({ b: g.s, s: 'yum' }, { b: g.s + 0.5, s: 'beep2' }, { b: g.s + 1, s: 'beep2' });
        P.push({ beat: g.s + 1.5, kind: 'tap', pre: 1.5 * BS, tag: 'good' });
      } else {
        SOUNDS2.push({ b: g.s, s: 'yum' }, { b: g.s + 1, s: 'beep2' }, { b: g.s + 2, s: 'beep2' });
        P.push({ beat: g.s + 3, kind: 'tap', pre: 3 * BS, tag: 'good' });
      }
    } else {
      if (g.fast) {
        SOUNDS2.push({ b: g.s, s: 'nasty' }, { b: g.s + 0.5, s: 'beep2' });
        P.push({ beat: g.s + 1, kind: 'tap', pre: 1 * BS, tag: 'bad' });
      } else {
        SOUNDS2.push({ b: g.s, s: 'nasty' }, { b: g.s + 1, s: 'beep2' });
        P.push({ beat: g.s + 2, kind: 'tap', pre: 2 * BS, tag: 'bad' });
      }
    }
  });
  return Object.assign({}, KitSoftcatch, {
    id: 'softcatch2', bpm: BPM, pattern: P, sounds: SOUNDS2,
    title: '轻轻接住2', subtitle: ['出现「快速区」：提示音更短更急', '靠耳朵分辨好布丁与坏家伙'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('softcatch2');
  if (lv) lv.impl = makeRH(KitSoftcatch2);
  globalThis.KitSoftcatch2 = KitSoftcatch2;
})();
