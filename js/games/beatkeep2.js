// 15-3 打拍子2 High-Five Fever 2
//  新增造型拍：按住 1 拍摆出造型（pose），松手后下一拍恢复击掌；
//  「停」叉腰定格与「1,2,3 / 3,2,1」快速三连拍保留。
const KitBeatkeep2 = (function () {
  const BPM = 132, BS = 60 / BPM;
  const STOP2 = [8, 19, 29, 37];
  const TRIPLES2 = [
    { b: 4, mode: '123' },
    { b: 13, mode: '321' },
    { b: 24, mode: '123' },
    { b: 33, mode: '321' },
  ];
  const POSES = [1, 11, 21, 31];
  const P = [];
  for (let b = 0; b < 40; b++) {
    if (STOP2.includes(b)) {
      P.push({ beat: b, kind: 'dont', pre: 0.5 * BS, tag: 'stop' });
      continue;
    }
    const tp = TRIPLES2.find(t => t.b === b);
    if (tp) {
      for (let k = 0; k < 3; k++) {
        P.push({ beat: b + k / 3, kind: 'tap', pre: 0.5 * BS, tag: k === 0 ? 'triple' : 'clap2' });
      }
      continue;
    }
    if (POSES.includes(b)) {
      P.push({ beat: b, kind: 'hold', dur: 1, pre: 0.5 * BS, tag: 'pose' });
      continue;
    }
    P.push({ beat: b, kind: 'tap', pre: 0.5 * BS, tag: 'clap' });
  }
  return Object.assign({}, KitBeatkeep, {
    id: 'beatkeep2', bpm: BPM, pattern: P, stopBeats: STOP2, triples: TRIPLES2, poseBeats: POSES,
    title: '打拍子2', subtitle: ['新增造型拍：按住 1 拍摆造型，松手后恢复击掌', '「停」叉腰定格；「1,2,3 / 3,2,1」快速三连拍'],
    perfectWin: 0.07, goodWin: 0.14, missReach: 0.24,
    onCue(c, t, st) {
      if (c.tag === 'pose') {
        st.runtime.callText = '摆造型！';
        st.runtime.callT = t;
        playSfx('indicator');
      }
    },
  });
})();

(function () {
  const lv = getLevel('beatkeep2');
  if (lv) lv.impl = makeRH(KitBeatkeep2);
  globalThis.KitBeatkeep2 = KitBeatkeep2;
})();
