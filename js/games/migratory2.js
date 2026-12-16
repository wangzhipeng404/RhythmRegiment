// 15-4 候鸟纵队2 Migratory Column 2
//  快振翅改为轻点按键（tap 而非长按），慢振翅仍是长按（hold dur:1），
//  停仍是忍住不按；6 组节奏型更灵活，示范与复述严格一致。
const KitMigratory2 = (function () {
  const BPM = 116, BS = 60 / BPM;
  const PRE_F = 0.5 * BS, PRE_S = 1.0 * BS;
  const PATTERNS2 = [
    ['F', 'S', 'F', 'F'],
    ['S', 'F', 'X', 'F'],
    ['F', 'F', 'F', 'X'],
    ['X', 'F', 'S', 'S'],
    ['S', 'S', 'F', 'X'],
    ['F', 'X', 'S', 'F'],
  ];
  const GROUPS2 = PATTERNS2.map((pat, i) => ({ b: i * 8, pat }));
  const P = [];
  GROUPS2.forEach(g => {
    g.pat.forEach((sym, k) => {
      const beat = g.b + 4 + k;
      if (sym === 'F') P.push({ beat, kind: 'tap', pre: PRE_F, tag: 'fast' });
      else if (sym === 'S') P.push({ beat, kind: 'hold', dur: 1, pre: PRE_S, tag: 'slow' });
      else P.push({ beat, kind: 'dont', pre: PRE_S, tag: 'stop' });
    });
  });
  return Object.assign({}, KitMigratory, {
    id: 'migratory2', bpm: BPM, pattern: P, groupDefs: GROUPS2,
    title: '候鸟2', subtitle: ['快振翅改为轻点按键（tap），慢振翅仍是长按', '停拍依然忍住别按，复述成功队列发光'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('migratory2');
  if (lv) lv.impl = makeRH(KitMigratory2);
  globalThis.KitMigratory2 = KitMigratory2;
})();
