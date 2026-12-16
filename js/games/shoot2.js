// 11-1 射门练习2 Soccer Dreams 2
//  新增黄黑球三连：头球 → 倒钩 → 抽射，三拍连续完成。
const KitShoot2 = (function () {
  const BPM = 124, BS = 60 / BPM;
  const STARTS = [0, 4, 8, 12, 16, 20, 24, 28, 32, 36];
  const TYPES = ['volley', 'triple', 'chest', 'triple', 'volley', 'triple', 'chest', 'triple', 'triple', 'volley'];
  const P = [];
  STARTS.forEach((s, i) => {
    const ty = TYPES[i];
    if (ty === 'volley') {
      P.push({ beat: s, kind: 'tap', pre: 1.5 * BS, tag: 'volley' });
    } else if (ty === 'chest') {
      P.push({ beat: s, kind: 'tap', pre: 2 * BS, tag: 'chest' });
      P.push({ beat: s + 1, kind: 'tap', pre: 1 * BS, tag: 'kick' });
    } else {
      // 黄黑球三连：head → bicycle → kick
      P.push({ beat: s, kind: 'tap', pre: 2 * BS, tag: 'head' });
      P.push({ beat: s + 1, kind: 'tap', pre: 1 * BS, tag: 'bicycle' });
      P.push({ beat: s + 2, kind: 'tap', pre: 1 * BS, tag: 'kick' });
    }
  });
  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 5], [1, 7], [2, 9], [3, 7]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitShoot, {
    id: 'shoot2', bpm: BPM, pattern: P, song: SONG,
    title: '射门练习2', subtitle: ['黄黑球三连：头球 → 倒钩 → 抽射', '别被周围飞过的纸屑和鸽子干扰'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('shoot2');
  if (lv) lv.impl = makeRH(KitShoot2);
  globalThis.KitShoot2 = KitShoot2;
})();
