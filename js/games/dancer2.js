//  9-2 舞者2 Backup Spotlight 2
//  在每拍基础舞步和换方向之外新增「定格 pose」：到拍点时按住定格一拍；
//  pose 结束后回到原速，别被 pose 带着把普通舞步变快。
const KitDancer2 = (function () {
  const BPM = 126, BS = 60 / BPM;
  const PRE = 0.5 * BS;
  const POSE_AT = [6, 14, 22, 30];
  const P = [];
  for (let b = 0; b < 40; b++) {
    if (POSE_AT.includes(b)) {
      P.push({ beat: b, kind: 'hold', dur: 1, pre: PRE, tag: 'pose' });
      continue;
    }
    if (POSE_AT.includes(b - 1)) continue; // 定格长按占两拍，下一拍不刷普通步
    const turn = b % 8 === 4;
    P.push({ beat: b, kind: 'tap', pre: PRE, tag: turn ? 'turn' : 'step' });
  }
  const SONG = [];
  for (let bar = 0; bar < 10; bar++) {
    [[0, 7], [1, 9], [2, 10], [3, 9], [4, 7], [5, 5], [6, 7], [7, 4]].forEach(([b, n]) => SONG.push({ b: bar * 8 + b, n }));
  }
  return Object.assign({}, KitDancer, {
    id: 'dancer2', bpm: BPM, pattern: P, song: SONG,
    title: '舞者2', subtitle: ['每拍基础步，听到人声换方向耸肩', '新增定格 pose：按住摆造型一拍再回原速'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
  });
})();

(function () {
  const lv = getLevel('dancer2');
  if (lv) lv.impl = makeRH(KitDancer2);
  globalThis.KitDancer2 = KitDancer2;
})();
