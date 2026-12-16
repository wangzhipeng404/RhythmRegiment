//  9-3 捕虫2 Flutter Speed 2
//  新增蜻蜓：它直线冲到面前急停，停稳后自己数 4 拍，第 4 拍挥网。
//  粉蝶第 3 声 meep 挥网；蚱蜢跃过头顶那一拍挥网。曲速略快。
const KitBugcatch2 = (function () {
  const BPM = 118, BS = 60 / BPM;
  const P = [], MEEP2 = [];
  const TYPES = ['butterfly', 'dragon', 'grass', 'butterfly', 'dragon', 'grass', 'butterfly', 'dragon'];
  TYPES.forEach((ty, i) => {
    const b = i * 5;
    if (ty === 'butterfly') {
      [0, 1, 2].forEach(o => MEEP2.push({ b: b + o }));
      P.push({ beat: b + 2, kind: 'tap', pre: 2 * BS, tag: 'butterfly' });
    } else if (ty === 'grass') {
      P.push({ beat: b + 3, kind: 'tap', pre: 1.5 * BS, tag: 'grass' });
    } else {
      P.push({ beat: b + 4, kind: 'tap', pre: 4 * BS, tag: 'dragon' });
    }
  });
  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 5], [1, 7], [2, 9], [3, 7]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitBugcatch, {
    id: 'bugcatch2', bpm: BPM, pattern: P, meeps: MEEP2, song: SONG,
    title: '捕虫2', subtitle: ['新增蜻蜓：冲到面前急停，自己数 4 拍挥网', '粉蝶第 3 声 meep、蚱蜢跃过头顶那一拍'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('bugcatch2');
  if (lv) lv.impl = makeRH(KitBugcatch2);
  globalThis.KitBugcatch2 = KitBugcatch2;
})();
