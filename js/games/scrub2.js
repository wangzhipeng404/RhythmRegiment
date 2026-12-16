// 10-1 洗地刷2 Sweeper Star 2
//  在停/转之外加第三种动作 JUMP：听到 JUMP 就在那一拍向上跳起（点击），
//  刷地、停拍、旋转定格照旧。
const KitScrub2 = (function () {
  const BPM = 128, BS = 60 / BPM;
  const GO_BEATS = [6, 13, 20, 27, 34];
  const SPIN_BEATS = [9, 16, 23, 30, 37];
  const JUMP_BEATS = [3, 11, 18, 25, 33];
  const P = [], CALLS2 = [];
  for (let b = 0; b < 40; b++) {
    if (SPIN_BEATS.includes(b - 1)) continue; // 前一拍 SPIN 长按还没松手
    if (GO_BEATS.includes(b)) {
      P.push({ beat: b, kind: 'dont', pre: 0.5 * BS, tag: 'go' });
      CALLS2.push({ b: b - 1, s: 'go' });
    } else if (SPIN_BEATS.includes(b)) {
      P.push({ beat: b, kind: 'hold', dur: 1, pre: 0.5 * BS, tag: 'spin' });
      CALLS2.push({ b: b - 1, s: 'spin' });
    } else if (JUMP_BEATS.includes(b)) {
      P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'jump' });
    } else {
      P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'sweep' });
    }
  }
  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 9], [2, 7], [3, 10]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  return Object.assign({}, KitScrub, {
    id: 'scrub2', bpm: BPM, pattern: P, calls: CALLS2, song: SONG,
    title: '洗地刷2', subtitle: ['加入第三种动作 JUMP：到拍点跳起', 'GO 停 · SPIN 转 · JUMP 跳，别弄混'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('scrub2');
  if (lv) lv.impl = makeRH(KitScrub2);
  globalThis.KitScrub2 = KitScrub2;
})();
