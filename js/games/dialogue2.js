//  8-4 对话2 Alien Alphabet 2
//  多出第 4 种对话模式 m4：前密后疏 + 末音长按（0, 0.5, 2 长按）。
//  先听外星人呼叫，隔两拍后照同样的节奏型复述。
const KitDialogue2 = (function () {
  const BPM = 104, BS = 60 / BPM;
  const PRE = 1 * BS;
  const MODES2 = {
    m0: [[0, 'tap'], [1, 'tap'], [2, 'tap']],
    m1: [[0, 'tap'], [0.5, 'tap'], [2, 'tap']],
    m2: [[0, 'tap'], [1, 'tap'], [2, 'hold']],
    m4: [[0, 'tap'], [0.5, 'tap'], [2, 'hold']],
  };
  const P = [], CALL2 = [];
  const PHRASES = [
    { b: 0, m: 'm0' }, { b: 8, m: 'm1' }, { b: 16, m: 'm2' },
    { b: 24, m: 'm4' }, { b: 32, m: 'm1' }, { b: 40, m: 'm4' },
  ];
  PHRASES.forEach(({ b, m }) => {
    const mode = MODES2[m];
    mode.forEach(([off], i) => CALL2.push({ b: b + off, s: 'alien' + (i + 1) }));
    mode.forEach(([off, kind]) => {
      if (kind === 'hold') P.push({ beat: b + 4 + off, kind: 'hold', dur: 1, pre: PRE, tag: m });
      else P.push({ beat: b + 4 + off, kind: 'tap', pre: PRE, tag: m });
    });
  });

  const SONG = [];
  for (let bar = 0; bar < 13; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitDialogue, {
    id: 'dialogue2', bpm: BPM, pattern: P, song: SONG, calls: CALL2,
    title: '对话2', subtitle: ['新增第 4 种对话模式：前密后疏+末音长按', '先听外星人呼叫，再照节奏型复述'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('dialogue2');
  if (lv) lv.impl = makeRH(KitDialogue2);
  globalThis.KitDialogue2 = KitDialogue2;
})();
