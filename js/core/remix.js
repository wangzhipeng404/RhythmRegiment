// ============================================================
//  REMIX 内核：把若干关卡（kit）连成一段不间断的混演。
//  分段之间不做倒计时、不弹结算，音乐与画面直接切到下一段；
//  连击跨段延续，成绩在整段结束后统一结算一次。
//
//  opts.bars = 4          → 每段只取该 kit 的 4 小节（16 拍）片段
//  opts.loops = 3         → 逐周轮换全部 kit，第 w 周取第 w 个 4 小节片段
//  opts.speedUpLastLoop   → 最后一整周曲速抬升（bpm × 1.12）
// ============================================================

function makeRemix(opts) {
  const kits = opts.kits;
  const bars = opts.bars || 0;
  const loops = bars ? (opts.loops || 1) : 1;
  const segs = [];
  if (bars) {
    const len = bars * 4;
    for (let l = 0; l < loops; l++) {
      kits.forEach(k => {
        const kk = Object.assign({}, k, { beatRange: [l * len, (l + 1) * len] });
        if (opts.speedUpLastLoop && loops > 1 && l === loops - 1) {
          kk.bpm = Math.round((k.bpm || 100) * 1.12);
        }
        if (opts.speedRamp) {
          const mult = 1 + opts.speedRamp * segs.length;
          kk.bpm = Math.round((k.bpm || 100) * mult);
        }
        segs.push(kk);
      });
    }
  } else {
    kits.forEach(k => segs.push(k));
  }
  const segTitles = segs.map(k => k.title || '');
  const objs = segs.map(k => makeRH(Object.assign({}, k, {
    id: opts.id, noSave: true, readyBeats: 2, countLead: 0,
    title: opts.title, subtitle: opts.subtitle || [],
  })));
  const first = objs[0], last = objs[objs.length - 1];
  let cur = 0, state = 'idle';
  const totals = { perfect: 0, good: 0, miss: 0 };
  let score = 0, maxCombo = 0, carryCombo = 0;

  function clearTotals() {
    totals.perfect = totals.good = totals.miss = 0;
    score = 0; maxCombo = 0; carryCombo = 0;
  }

  function begin() {
    clearTotals();
    cur = 0;
    objs.forEach(o => o.onEnter());
    state = 'playing';
    first.start();
  }

  function finish() {
    state = 'finished';
    const p = totals.perfect, g = totals.good, m = totals.miss;
    const total = p + g + m;
    let rating, color, pass;
    if (m === 0 && p >= total * 0.8) { rating = '完美演出'; color = '#ffe066'; pass = true; }
    else if ((p + g) >= total * 0.7) { rating = '合格通过'; color = '#9acd32'; pass = true; }
    else { rating = '再练一次'; color = '#ff5555'; pass = false; }
    const res = { score: Math.round(score), perfect: p, good: g, miss: m, maxCombo, rating, color, pass };
    const s = last.S;
    s.stats = { perfect: p, good: g, miss: m };
    s._score = score; s.maxCombo = maxCombo; s.result = res;
    const lv = getLevel(opts.id);
    s.gain = lv ? Save.recordResult(lv.id, lv.index, res) : 0;
  }

  function advance() {
    const s = objs[cur].S;
    totals.perfect += s.stats.perfect;
    totals.good += s.stats.good;
    totals.miss += s.stats.miss;
    score += s._score;
    maxCombo = Math.max(maxCombo, s.maxCombo);
    carryCombo = s.combo;
    cur++;
    if (cur < objs.length) {
      const n = objs[cur];
      n.start();
      n.S.combo = carryCombo;
      n.S.maxCombo = maxCombo;
    } else finish();
  }

  const btnBack = first.btnBack, btnStart = first.btnStart;
  function hitR(p, r) { return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h; }

  // 整段结束后 cur 会越界，统一夹到末段（结算画面停在末段上）
  function curObj() { return objs[Math.min(cur, objs.length - 1)]; }

  const S = {
    get phase() { return state; },
    get cues() { return curObj().S.cues; },
    get hold() { return curObj().S.hold; },
    get stats() { return state === 'finished' ? totals : curObj().S.stats; },
    get runtime() { return curObj().S.runtime; },
    get result() { return last.S.result; },
    get bpm() { return curObj().S.bpm; },
    get beatSec() { return curObj().S.beatSec; },
    get combo() { return curObj().S.combo; },
  };

  return {
    S, objs,
    kitIds: kits.map(k => k.id || ''),
    onEnter() { clearTotals(); cur = 0; state = 'idle'; objs.forEach(o => o.onEnter()); },
    onInput(p) {
      if (state === 'playing') { curObj().onInput(p); return; }
      if (hitR(p, btnBack)) { Scene.set('menu'); return; }
      if (hitR(p, btnStart)) begin();
    },
    onHoldEnd() { if (state === 'playing') curObj().onHoldEnd(); },
    update(dt) {
      if (state !== 'playing') return;
      const o = curObj();
      o.update(dt);
      if (o.S.phase === 'finished') advance();
    },
    render() {
      const o = curObj();
      o.render();
      if (state !== 'playing') return;
      const s = o.S, t = nowSec();
      if (s.phase !== 'playing' || t >= s.playStart) return;
      const label = `第 ${cur + 1}/${objs.length} 段 · ${segTitles[cur]}`;
      ctx.font = fontStr(Math.max(14, Math.round(H * 0.036)), 900);
      const tw = ctx.measureText(label).width;
      const bw = tw + 40, bh = Math.max(30, H * 0.068);
      const bx = W / 2 - bw / 2, by = H * 0.05;
      Art.sticker(bx, by, bw, bh, bh / 2, POP.purple, { rim: 3, rot: -0.012, lw: 2.6 });
      Art.text(label, W / 2, by + bh / 2 + 1, Math.max(14, Math.round(H * 0.036)), '#fff',
        { lw: Math.round(H * 0.008), stroke: INK, shadow: false, rot: -0.012 });
    },
  };
}

globalThis.makeRemix = makeRemix;
