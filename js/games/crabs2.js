// 11-3 三只螃蟹2 Crab Snacks 2
//  新增蚕豆（绿球）：只需单钳合拢；某些段落中蟹被石头挡住，
//  食物直接从左蟹凌空抛给玩家，节奏照旧。
const KitCrabs2 = (function () {
  const BPM = 116, BS = 60 / BPM;
  const PRE = 0.4 * BS;
  // 每组：[[拍偏移, tag]]，tag = 'both' 双钳 / 'single' 单钳（蚕豆）
  const GROUPS2 = [
    [[0, 'both'], [1, 'both']],
    [[0, 'single'], [0.5, 'single']],
    [[0, 'both'], [0.5, 'single'], [1, 'both']],
    [[0, 'single'], [1, 'single']],
    [[0, 'both'], [0.5, 'both'], [1, 'both']],
    [[0, 'single'], [0.5, 'both'], [1, 'single']],
    [[0, 'both'], [0.5, 'both']],
    [[0, 'single'], [0.5, 'single'], [1, 'single']],
    [[0, 'both'], [1, 'both']],
    [[0, 'single'], [0.5, 'both'], [1, 'both']],
  ];
  const P = [], DEMO2 = [];
  GROUPS2.forEach((g, gi) => {
    const b = gi * 5;
    g.forEach(([off]) => DEMO2.push({ b: b + off, s: 'bounce' }));
    g.forEach(([off, tag]) => P.push({ beat: b + 2 + off, kind: 'tap', pre: PRE, tag }));
  });
  const SONG = [];
  for (let bar = 0; bar < 13; bar++) {
    [[0, 7], [1, 7], [2, 4], [3, 5]].forEach(([b, n]) => SONG.push({ b: bar * 4 + b, n }));
  }
  // 中蟹被石头挡住的区间（原始拍号）
  const BLOCK_RANGES = [[5, 12], [20, 27], [35, 42]];
  return Object.assign({}, KitCrabs, {
    id: 'crabs2', bpm: BPM, pattern: P, demos: DEMO2, blockBeatRanges: BLOCK_RANGES, song: SONG,
    title: '三只螃蟹2', subtitle: ['绿蚕豆只需单钳合拢；黄球双钳同合', '中蟹被石头挡住时，食物从左蟹直接抛来'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,
  });
})();

(function () {
  const lv = getLevel('crabs2');
  if (lv) lv.impl = makeRH(KitCrabs2);
  globalThis.KitCrabs2 = KitCrabs2;
})();
