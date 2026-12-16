// 15-1 屈伸菌2 Germ Aerobics 2
//  快模式固定做 3 次快速屈伸（每拍按住 0.5 拍），留下 1 拍缓冲；
//  慢模式仍按住 1 拍、空一拍呼吸；画面 flashy 干扰依旧，只听音频。
const KitFlexgerm2 = (function () {
  const BPM = 120, BS = 60 / BPM;
  const DEFS2 = [];
  for (let i = 0; i < 8; i++) {
    DEFS2.push({ b: i * 4, mode: i % 2 === 0 ? 'fast' : 'slow' });
  }
  const P = [];
  DEFS2.forEach(g => {
    if (g.mode === 'fast') {
      for (let k = 0; k < 3; k++) {
        P.push({ beat: g.b + k, kind: 'hold', dur: 0.5, pre: 0.5 * BS, tag: 'fast' });
      }
    } else {
      P.push({ beat: g.b, kind: 'hold', dur: 1, pre: 0.5 * BS, tag: 'slow' });
      P.push({ beat: g.b + 1, kind: 'dont', pre: 0.5 * BS, tag: 'breath' });
      P.push({ beat: g.b + 2, kind: 'hold', dur: 1, pre: 0.5 * BS, tag: 'slow' });
      P.push({ beat: g.b + 3, kind: 'dont', pre: 0.5 * BS, tag: 'breath' });
    }
  });
  return Object.assign({}, KitFlexgerm, {
    id: 'flexgerm2', bpm: BPM, pattern: P, groupDefs: DEFS2,
    title: '屈伸菌2', subtitle: ['快模式固定 3 次快速屈伸，随后留 1 拍缓冲', '慢模式按住 1 拍、空一拍呼吸；只听音频'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('flexgerm2');
  if (lv) lv.impl = makeRH(KitFlexgerm2);
  globalThis.KitFlexgerm2 = KitFlexgerm2;
})();
