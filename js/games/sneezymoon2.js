//  8-2 哈湫月亮2 Sneezy Moon 2
//  新增「连续喷嚏区」（间隔 1 拍、长/短交替）与变速段（小数拍打乱匀速感）；
//  判定更严，依然靠听长/短喷嚏决定冲刺时机。
const KitSneezymoon2 = (function () {
  const BPM = 108, BS = 60 / BPM;
  const P = [];
  // 常规段
  const STARTS = [0, 4, 8, 12, 16, 20];
  STARTS.forEach((b, i) => {
    if (i % 2 === 0) P.push({ beat: b + 2, kind: 'tap', pre: 2 * BS, tag: 'long' });
    else P.push({ beat: b + 1, kind: 'tap', pre: 1 * BS, tag: 'short' });
  });
  // 连续喷嚏区：间隔 1 拍，长/短交替
  for (let k = 0; k < 6; k++) {
    const b = 25 + k;
    const tag = k % 2 === 0 ? 'short' : 'long';
    P.push({ beat: b, kind: 'tap', pre: (tag === 'long' ? 1.25 : 0.75) * BS, tag });
  }
  // 变速段：先放慢（2.5 拍间隔）再加快（0.75 拍间隔）
  [[32, 'long', 2], [34.5, 'short', 1], [37, 'long', 2],
   [39, 'short', 0.75], [39.75, 'long', 0.75], [40.5, 'short', 0.75], [41.25, 'long', 0.75]]
    .forEach(([b, tag, preBeats]) => P.push({ beat: b, kind: 'tap', pre: preBeats * BS, tag }));

  const SONG = [];
  for (let bar = 0; bar < 11; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 4]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitSneezymoon, {
    id: 'sneezymoon2', bpm: BPM, pattern: P, song: SONG,
    title: '哈湫月亮2', subtitle: ['连续喷嚏区：一拍一个，长/短交替', '变速段忽快忽慢，认准喷嚏再冲刺'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('sneezymoon2');
  if (lv) lv.impl = makeRH(KitSneezymoon2);
  globalThis.KitSneezymoon2 = KitSneezymoon2;
})();
