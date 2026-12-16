//  7-3 滚滚行进2 Hop, Stop N Roll 2
//  滚翻信号从每 4 拍变每 2 拍；曲速稍快、判定更严。
//  默认还是每拍前跳，头猫举旗的那一拍改前滚翻。
const KitRollmarch2 = (function () {
  const BPM = 126, BS = 60 / BPM;
  const P = [];
  for (let b = 0; b < 40; b++) {
    P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: b % 2 === 1 ? 'roll' : 'hop' });
  }
  return Object.assign({}, KitRollmarch, {
    id: 'rollmarch2', bpm: BPM, pattern: P,
    title: '滚滚行进2', subtitle: ['每拍前跳前进', '头猫隔拍举旗 → 一半的拍改前滚翻'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.22,
  });
})();

(function () {
  const lv = getLevel('rollmarch2');
  if (lv) lv.impl = makeRH(KitRollmarch2);
  globalThis.KitRollmarch2 = KitRollmarch2;
})();
