// ============================================================
//  关卡：综合行军 —— 齐步走 / 跑步走 / 立定 三合一
//  · 左右两侧按钮：音符是左/右箭头，箭头指哪边就按哪边
//  · 慢节奏(72 BPM)=齐步走，快节奏(132 BPM)=跑步走
//  · 立定段：同时按住左右两个按钮并保持不动
//  · 每次换节奏前提前预告，全程节拍器打点（强拍在每小节第一拍）
// ============================================================

const March = (function () {
  const theme = SOLDIER_THEME.player;

  // 节奏谱：type/bpm/beats/pattern；warnLead=换段前提前多少拍预告
  const PLAN = [
    { type: 'march', name: '齐 步 走', bpm: 72,  beats: 16, pattern: 'marchA', warnLead: 4 },
    { type: 'halt',  name: '立 定',   bpm: 72,  beats: 4,                    warnLead: 4 },
    { type: 'run',   name: '跑 步 走', bpm: 132, beats: 16, pattern: 'runA',  warnLead: 4, afterHalt: true },
    { type: 'march', name: '齐 步 走', bpm: 72,  beats: 12, pattern: 'marchB', warnLead: 4 },
    { type: 'halt',  name: '立 定',   bpm: 72,  beats: 4,                    warnLead: 4 },
    { type: 'run',   name: '跑 步 走', bpm: 132, beats: 24, pattern: 'runB',  warnLead: 4, afterHalt: true },
    { type: 'halt',  name: '立 定',   bpm: 132, beats: 8 },
  ];

  // 0=左 1=右，每拍一个箭头
  const PATTERNS = {
    marchA: [0,1,0,1, 0,1,1,0, 1,0,1,0, 1,0,0,1],
    marchB: [0,1,0,1, 1,0,0,1, 0,1,1,0],
    runA:   [0,1,0,1, 1,0,1,0, 0,1,0,1, 1,0,0,1],
    runB:   [0,1,1,0, 1,0,1,0, 0,1,0,1, 1,0,0,1, 0,1,0,1, 1,0,1,0],
  };

  const SIDE = [
    { color: '#8fd14f', line: 'rgba(143,209,79,.55)', glow: 'rgba(143,209,79,.16)' },
    { color: '#5fc8ff', line: 'rgba(95,200,255,.55)', glow: 'rgba(95,200,255,.16)' },
  ];

  // ---- 布局：左右两侧按钮 + 两列竖向箭头轨道 ----
  const BTN_W = Math.max(112, W * 0.18);
  const BTN_H = Math.max(88, H * 0.27);
  const BTN_Y = H - BTN_H - H * 0.045;
  const BTN_L = { x: W * 0.028, y: BTN_Y, w: BTN_W, h: BTN_H };
  const BTN_R = { x: W - BTN_W - W * 0.028, y: BTN_Y, w: BTN_W, h: BTN_H };
  const CX_L = BTN_L.x + BTN_W / 2;
  const CX_R = BTN_R.x + BTN_W / 2;
  const LANE_W = Math.max(68, W * 0.082);
  const HIT_Y = BTN_Y - 10;
  const SPAWN_Y = H * 0.20;
  const TRAVEL = 1.15;   // 音符从出现到判定线的秒数

  const rh = makeRhythm({
    id: 'march', index: 1,
    title: '军训节奏 · 综合行军',
    subtitle: [
      '音符是左右箭头，箭头指向哪边，到点就按哪边按钮',
      '慢节奏齐步走 · 快节奏跑步走 · 立定时同时按住两边不动',
    ],
    bpm: 72, maxBpm: 200,
    total: 84, readySec: 4,
    perfectWin: 0.07, goodWin: 0.17, missReach: 0.22,
    comboPerSpeed: 1e9, bpmStep: 0,
    playMode: 'tap',
    anchorToAudio: false,
    trackLanes: 1, noNotes: true, customTrack: true, hideBpm: true,
    hint: { on: false },
    decoyEvery: 0,
    playerAnim: 'Walk', hitAnim: 'Walk',
    beatAnims: ['Walk'],
    idleHint: '左右箭头到点按同侧 · 立定时同时按住两边',
    score: { perfect: 30, good: 12 },
  });

  // ---- 节奏谱生成：一次性铺满整首，换 BPM 时不漂移 ----
  function makeBeat(time, index, isReady, lane, meta) {
    return {
      time, index, isReady,
      strong: index % 4 === 0,
      lane, holdLen: 1,
      judged: false, sounded: false, npcDone: false,
      meta,
    };
  }

  function buildChart(st) {
    const q = [];
    let time = st.startTime;
    let index = 0;
    st.sections = [];

    const readyBeat = 60 / 72;   // 预备段固定慢速打点
    for (let i = 0; i < st.readyBeats; i++, index++) {
      q.push(makeBeat(time, index, true, 0, { kind: 'ready' }));
      time += readyBeat;
    }

    let judgedCount = 0;
    for (const p of PLAN) {
      const sec = Object.assign({}, p, {
        startTime: time, startIndex: index, endTime: 0, endIndex: 0,
        next: null, warnAt: -1, warnLeadSec: 0,
      });
      const beatSec = 60 / p.bpm;
      const pat = PATTERNS[p.pattern] || null;
      for (let k = 0; k < p.beats; k++, index++) {
        let kind = 'note';
        let lane = k % 2;
        if (p.type === 'halt') {
          kind = 'halt';
        } else if (p.afterHalt && k === 0) {
          kind = 'rest';               // 松手准备的一拍
          lane = k % 2;
        } else if (pat) {
          lane = pat[k] ? 1 : 0;
        }
        const b = makeBeat(time, index, false, lane, { kind, sec, k });
        if (kind === 'rest') b.judged = 'skip';
        else judgedCount++;
        q.push(b);
        time += beatSec;
      }
      sec.endTime = time;
      sec.endIndex = index;
      st.sections.push(sec);
    }

    for (let i = 0; i < st.sections.length - 1; i++) {
      const cur = st.sections[i], next = st.sections[i + 1];
      cur.next = next;
      cur.warnLeadSec = (cur.warnLead || 4) * (60 / cur.bpm);
      cur.warnAt = next.startTime - cur.warnLeadSec;
    }

    st.queue = q;
    st.chartEnd = time;
    st.nextBeatIndex = index;
    st.nextBeatTime = 1e12;   // 阻止核心继续自动生成节拍
    st.judgedCount = judgedCount;
    rh.O.total = index - st.readyBeats;
  }

  function sectionAt(t) {
    const list = rh.S.sections || [];
    for (const sec of list) {
      if (t >= sec.startTime && t < sec.endTime) return sec;
    }
    return (list.length && t >= list[list.length - 1].endTime) ? list[list.length - 1] : null;
  }

  function isHeld(side) {
    if (Input.held(side === 0 ? 'left' : 'right')) return true;
    return Input.anyIn(side === 0 ? BTN_L : BTN_R);
  }

  function pointIn(p, r) {
    return p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  }

  function enterSection(sec, t, st) {
    const r = st.runtime;
    r.sec = sec;
    st.bpm = sec.bpm;
    const anim = sec.type === 'run' ? 'Run' : (sec.type === 'halt' ? 'Idle_Neutral' : 'Walk');
    rh.O.beatAnims = [anim];
    rh.O.hitAnim = anim;
    if (rh.stage3D()) {
      rh.stageAll(anim);
      if (sec.type === 'halt') rh.showBanner('立 定！按住两边', '#ffb347', 1.3);
      else if (sec.type === 'run') rh.showBanner('跑 步 走！', '#ffe066', 1.0);
      else rh.showBanner('齐 步 走', '#9acd32', 0.9);
    }
  }

  // ---- 节奏钩子 ----
  rh.O.onStart = function (st) {
    buildChart(st);
    st.runtime = {
      sec: null,
      heldL: false, heldR: false,
      pulse: [0, 0],
      missFlash: 0, holdOk: 0,
      warnKey: -1, haltMissKey: -1,
    };
    if (rh.stage3D()) rh.stageAll('Walk');
  };

  rh.O.onUpdate = function (dt, t, st) {
    const r = st.runtime;
    r.heldL = isHeld(0);
    r.heldR = isHeld(1);
    if (r.pulse[0] > 0) r.pulse[0] = Math.max(0, r.pulse[0] - dt);
    if (r.pulse[1] > 0) r.pulse[1] = Math.max(0, r.pulse[1] - dt);
    if (r.missFlash > 0) r.missFlash = Math.max(0, r.missFlash - dt);
    if (r.holdOk > 0) r.holdOk = Math.max(0, r.holdOk - dt);

    const sec = sectionAt(t);
    if (sec) {
      if (sec !== r.sec) enterSection(sec, t, st);
      st.bpm = sec.bpm;
      const anim = sec.type === 'run' ? 'Run' : (sec.type === 'halt' ? 'Idle_Neutral' : 'Walk');
      rh.O.beatAnims = [anim];
      rh.O.hitAnim = anim;

      // 换节奏预告：进入预告窗口的那一刻响一记高音
      if (sec.next && t >= sec.warnAt && t < sec.endTime && r.warnKey !== sec.startTime) {
        r.warnKey = sec.startTime;
        playSfx('metroWarn');
      }
    }
  };

  rh.O.onBeat = function (b, t, st) {
    if (b.isReady) return;
    playSfx(b.index % 4 === 0 ? 'metroAccent' : 'metro');

    const kind = b.meta ? b.meta.kind : 'note';
    if (kind !== 'halt') return;

    const sec = b.meta.sec;
    if (st.runtime.sec !== sec) enterSection(sec, t, st);

    const r = st.runtime;
    if (r.heldL && r.heldR) {
      b.judged = 'perfect';
      st.stats.perfect++;
      r.holdOk = 0.35;
      rh.comboUp();
    } else {
      b.judged = 'miss';
      st.stats.miss++;
      rh.resetCombo();
      r.missFlash = 0.5;
      if (rh.stage3D()) rh.stagePlay(rh.O.missAnim);
      if (r.haltMissKey !== sec.startTime) {
        r.haltMissKey = sec.startTime;
        rh.showJudge(r.heldL || r.heldR ? '两边都要按住！' : '快按住两边！', '#ff5555');
        playSfx('miss');
      }
    }
  };

  rh.O.onMissBeat = function (b, t, st) {
    if (rh.stage3D()) rh.stagePlay(rh.O.missAnim);
    st.runtime.missFlash = 0.5;
  };

  rh.O.isTappable = function (b) {
    return !!(b.meta && b.meta.kind === 'note');
  };

  function judgeLane(lane, t, st) {
    const sec = sectionAt(t);
    if (sec && sec.type === 'halt') return;   // 立定段只认按住，不认点按

    let target = null, best = Infinity;
    for (const b of st.queue) {
      if (b.isReady || b.judged) continue;
      if (!b.meta || b.meta.kind !== 'note') continue;
      const d = Math.abs(b.time - t);
      if (d < best) { best = d; target = b; }
    }
    if (!target || best > rh.O.missReach) return;

    const r = st.runtime;
    r.pulse[lane] = 0.22;

    if (target.lane !== lane) {
      target.judged = 'miss';
      st.stats.miss++;
      rh.resetCombo();
      rh.showJudge('方向反了！', '#ff5555');
      playSfx('miss');
      r.missFlash = 0.5;
      if (rh.stage3D()) rh.stagePlay(rh.O.missAnim);
      return;
    }

    const g = rh.judgeAnchor(t, target);
    if (g === 'perfect') {
      target.judged = 'perfect';
      st.stats.perfect++;
      rh.comboUp();
      rh.showJudge('PERFECT', '#ffe066');
    } else if (g === 'good') {
      target.judged = 'good';
      st.stats.good++;
      rh.comboUp();
      rh.showJudge('GOOD', '#9acd32');
    } else {
      target.judged = 'miss';
      st.stats.miss++;
      rh.resetCombo();
      rh.showJudge('踩空了', '#ff5555');
      playSfx('miss');
      r.missFlash = 0.5;
      if (rh.stage3D()) rh.stagePlay(rh.O.missAnim);
    }
  }

  rh.O.onInput = function (p, lane, t, st) {
    if (pointIn(p, BTN_L)) judgeLane(0, t, st);
    else if (pointIn(p, BTN_R)) judgeLane(1, t, st);
  };

  function onKeyTap(side) {
    if (rh.S.phase !== 'playing') return;
    judgeLane(side === 'left' ? 0 : 1, nowSec(), rh.S);
  }
  rh.O.onKeyTap = onKeyTap;

  // ---- 自绘：轨道 / 箭头 / 按钮 / 节奏提示 ----
  function arrowPath(c, x, y, dir, s) {
    const k = dir === 0 ? -1 : 1;
    c.beginPath();
    c.moveTo(x + k * s * 0.62, y);
    c.lineTo(x - k * s * 0.02, y - s * 0.52);
    c.lineTo(x - k * s * 0.02, y - s * 0.20);
    c.lineTo(x - k * s * 0.58, y - s * 0.20);
    c.lineTo(x - k * s * 0.58, y + s * 0.20);
    c.lineTo(x - k * s * 0.02, y + s * 0.20);
    c.lineTo(x - k * s * 0.02, y + s * 0.52);
    c.closePath();
  }

  function drawLanes(c, st, t) {
    for (let side = 0; side < 2; side++) {
      const cx = side === 0 ? CX_L : CX_R;
      const x = cx - LANE_W / 2;
      const h = HIT_Y - SPAWN_Y;
      const g = c.createLinearGradient(x, SPAWN_Y, x, HIT_Y);
      g.addColorStop(0, 'rgba(6,12,8,0)');
      g.addColorStop(0.22, 'rgba(6,12,8,.30)');
      g.addColorStop(1, 'rgba(6,12,8,.56)');
      c.fillStyle = g;
      roundRect(x, SPAWN_Y, LANE_W, h, 12); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 1.5;
      roundRect(x, SPAWN_Y, LANE_W, h, 12); c.stroke();

      // 判定线
      c.strokeStyle = SIDE[side].glow; c.lineWidth = 8;
      c.beginPath(); c.moveTo(x + 10, HIT_Y); c.lineTo(x + LANE_W - 10, HIT_Y); c.stroke();
      c.strokeStyle = SIDE[side].line; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x + 6, HIT_Y); c.lineTo(x + LANE_W - 6, HIT_Y); c.stroke();
    }

    // 箭头音符
    const size = Math.max(16, Math.min(30, LANE_W * 0.34));
    for (const b of st.queue) {
      if (b.isReady || !b.meta || b.meta.kind !== 'note') continue;
      const dt = b.time - t;
      if (dt > TRAVEL + 0.22 || dt < -0.32) continue;
      const y = HIT_Y - (dt / TRAVEL) * (HIT_Y - SPAWN_Y);
      if (y < SPAWN_Y - 26) continue;

      let alpha = 1;
      if (y < SPAWN_Y + 20) alpha = Math.max(0.15, (y - (SPAWN_Y - 26)) / 46);
      if (b.judged && dt < 0) alpha *= Math.max(0, 1 + dt / 0.32);
      if (alpha <= 0.02) continue;

      let color = SIDE[b.lane].color;
      if (b.judged === 'miss') color = '#ff5555';
      else if (b.judged === 'perfect') color = '#ffe066';
      else if (b.judged === 'good') color = '#c8e08a';

      const cx = b.lane === 0 ? CX_L : CX_R;
      c.save();
      c.globalAlpha = alpha * 0.16;
      c.fillStyle = color;
      c.beginPath(); c.arc(cx, y, size * 1.55, 0, Math.PI * 2); c.fill();

      c.globalAlpha = alpha;
      arrowPath(c, cx, y, b.lane, size);
      c.fillStyle = color; c.fill();
      c.strokeStyle = 'rgba(6,14,8,.65)'; c.lineWidth = 2; c.stroke();

      c.globalAlpha = alpha * 0.5;
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(cx + (b.lane === 0 ? -1 : 1) * size * 0.20, y - size * 0.12, size * 0.12, 0, Math.PI * 2);
      c.fill();
      c.restore();
    }
  }

  function drawButtons(c, st, t) {
    const r = st.runtime;
    const sec = r.sec;
    const halt = !!(sec && sec.type === 'halt');
    const both = r.heldL && r.heldR;

    for (let side = 0; side < 2; side++) {
      const rect = side === 0 ? BTN_L : BTN_R;
      const held = side === 0 ? r.heldL : r.heldR;
      const cx = rect.x + rect.w / 2;
      const cy = rect.y + rect.h / 2;
      const color = (halt && both) ? '#ffe066' : SIDE[side].color;
      const pulse = Math.max(0, r.pulse[side]);
      const need = halt && !both;
      const glow = held ? 0.95 : (need ? 0.30 + 0.22 * Math.sin(t * 9) : 0.10 + pulse * 1.2);
      const rr = Math.min(22, rect.h * 0.18);

      c.save();
      c.fillStyle = held ? 'rgba(26,40,24,.94)' : 'rgba(8,16,10,.70)';
      roundRect(rect.x, rect.y, rect.w, rect.h, rr); c.fill();

      c.globalAlpha = Math.min(1, glow + 0.15);
      c.strokeStyle = color; c.lineWidth = held ? 4 : 2;
      roundRect(rect.x, rect.y, rect.w, rect.h, rr); c.stroke();
      c.globalAlpha = 1;

      if (held || need) {
        c.globalAlpha = held ? 0.16 : 0.08 + 0.06 * Math.sin(t * 9);
        c.fillStyle = color;
        roundRect(rect.x + 6, rect.y + 6, rect.w - 12, rect.h - 12, Math.min(18, rect.h * 0.15)); c.fill();
        c.globalAlpha = 1;
      }

      const s = Math.min(rect.w, rect.h) * 0.40;
      arrowPath(c, cx, cy - rect.h * 0.05, side, s);
      c.fillStyle = held ? color : 'rgba(228,240,216,.82)';
      c.fill();
      c.strokeStyle = 'rgba(4,10,6,.45)'; c.lineWidth = 2.5; c.stroke();

      c.fillStyle = held ? '#ffe066' : 'rgba(228,240,216,.66)';
      c.font = `bold ${Math.max(12, Math.round(rect.h * 0.14))}px sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(side === 0 ? '左' : '右', cx, rect.y + rect.h - rect.h * 0.15);
      c.restore();
    }

    if (halt && sec) {
      // 3D：贴着按钮上方；2D：放到横幅与队列之间，避开士兵与"你"标识
      const y = rh.stage3D() ? BTN_L.y - H * 0.055 : H * 0.36;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `bold ${Math.max(14, Math.round(H * 0.036))}px sans-serif`;
      c.fillStyle = both ? '#ffe066' : `rgba(255,190,90,${0.55 + 0.35 * Math.sin(t * 8)})`;
      c.fillText(both ? '稳 住 · 保 持' : '同 时 按 住 两 边', W / 2, y);

      const p = Math.max(0, Math.min(1, (t - sec.startTime) / (sec.endTime - sec.startTime)));
      const bw = W * 0.22, bh = 7, bx = (W - bw) / 2, by = y + H * 0.035;
      c.fillStyle = 'rgba(255,255,255,.14)';
      roundRect(bx, by, bw, bh, bh / 2); c.fill();
      c.fillStyle = both ? '#ffe066' : 'rgba(255,190,90,.30)';
      roundRect(bx, by, bw * (both ? p : 0), bh, bh / 2); c.fill();
    }
  }

  function drawPhasePill(c, st) {
    const sec = st.runtime.sec;
    const label = sec ? sec.name : '准 备';
    const bpm = sec ? sec.bpm : 72;
    const type = sec ? sec.type : 'march';
    const color = type === 'halt' ? '#ffb347' : (type === 'run' ? '#ffe066' : '#9acd32');
    const txt = label + ' · ' + bpm + ' BPM';

    c.save();
    c.font = `bold ${Math.max(12, Math.round(H * 0.031))}px sans-serif`;
    const tw = c.measureText(txt).width;
    const h = Math.max(26, H * 0.062), pad = 18;
    const w = tw + pad * 2, x = (W - w) / 2, y = H * 0.03;
    c.fillStyle = 'rgba(6,12,8,.62)';
    roundRect(x, y, w, h, h / 2); c.fill();
    c.globalAlpha = 0.85;
    c.strokeStyle = color; c.lineWidth = 1.5;
    roundRect(x, y, w, h, h / 2); c.stroke();
    c.globalAlpha = 1;
    c.fillStyle = color;
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(txt, W / 2, y + h / 2 + 1);
    c.restore();
  }

  function drawWarning(c, st, t) {
    const sec = st.runtime.sec;
    if (!sec || !sec.next || t < sec.warnAt || t >= sec.endTime) return;

    const next = sec.next;
    const remain = Math.max(0, next.startTime - t);
    const beatSec = 60 / sec.bpm;
    const beats = Math.max(1, Math.ceil(remain / beatSec - 0.02));
    const color = next.type === 'halt' ? '#ffb347' : (next.type === 'run' ? '#ffe066' : '#9acd32');
    const sub = next.type === 'halt'
      ? '同时按住两边'
      : (next.type === 'run' ? '提速到 ' + next.bpm + ' BPM' : '放慢到 ' + next.bpm + ' BPM');
    const txt = '准 备 · ' + next.name + '　' + beats;
    const pulse = 0.55 + 0.45 * Math.sin(t * 11);

    c.save();
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = `bold ${Math.max(13, Math.round(H * 0.034))}px sans-serif`;
    const tw = c.measureText(txt).width;
    c.font = `${Math.max(10, Math.round(H * 0.024))}px sans-serif`;
    const sw = c.measureText(sub).width;
    const w = Math.max(tw, sw) + 46, h = Math.max(44, H * 0.09);
    // 放在左右按钮之间的底部中央，避开顶部判定飘字
    const x = (W - w) / 2, y = BTN_Y + (BTN_H - h) / 2;

    c.globalAlpha = 0.30 + 0.25 * pulse;
    c.fillStyle = color;
    roundRect(x - 4, y - 4, w + 8, h + 8, 14); c.fill();
    c.globalAlpha = 1;
    c.fillStyle = 'rgba(8,14,8,.84)';
    roundRect(x, y, w, h, 12); c.fill();
    c.strokeStyle = color; c.lineWidth = 2;
    roundRect(x, y, w, h, 12); c.stroke();

    c.fillStyle = color;
    c.font = `bold ${Math.max(13, Math.round(H * 0.034))}px sans-serif`;
    c.fillText(txt, W / 2, y + h * 0.33);
    c.fillStyle = 'rgba(230,240,220,.82)';
    c.font = `${Math.max(10, Math.round(H * 0.024))}px sans-serif`;
    c.fillText(sub, W / 2, y + h * 0.72);
    c.restore();
  }

  rh.O.hudDraw = function (c, st, t) {
    drawLanes(c, st, t);
    drawButtons(c, st, t);
    drawPhasePill(c, st);
    drawWarning(c, st, t);
  };

  // ---- 2D 回退（微信端无 THREE）----
  rh.O.bgDraw = function (c) {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#0d1710'); g.addColorStop(1, '#1a2a1a');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const gy = Math.round(H * 0.82);
    c.strokeStyle = 'rgba(140,190,90,.30)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
  };

  rh.O.onDraw = function (c, st, t) {
    if (rh.stage3D()) return;
    const sec = st.runtime.sec;
    const type = sec ? sec.type : 'march';
    const bpm = sec ? sec.bpm : 72;
    const beatSec = 60 / bpm;
    const swing = type === 'halt' ? 0
      : Math.sin(t * (Math.PI * 2 / beatSec)) * (type === 'run' ? 0.72 : 0.46);
    const lean = type === 'run' ? 0.24 : (type === 'halt' ? 0 : 0.04);
    const x = W * 0.42, gy = Math.round(H * 0.82);
    const hipY = gy - 52, shY = gy - 94, headCY = gy - 120, headR = 15;

    c.save();
    c.translate(x, gy - 50); c.rotate(lean); c.translate(-x, -(gy - 50));
    Soldier.shadow(x, gy, 22);
    Soldier.leg(x, hipY, -0.55 * swing, 52, theme);
    Soldier.leg(x, hipY, 0.55 * swing, 52, theme);
    Soldier.torso(x, hipY, shY, theme);
    Soldier.arm(x - 10, shY, 0.55 * swing + 0.08, 38, theme.dark);
    Soldier.arm(x + 10, shY, -0.55 * swing - 0.08, 38, theme.body);
    const face = type === 'run' ? '😤'
      : (st.runtime.missFlash > 0 ? '😖' : (type === 'halt' ? '😐' : '🙂'));
    Soldier.head(x, headCY, headR, theme, face);
    c.restore();
    Soldier.marker(x, headCY - headR * 2.5);
  };

  return {
    onEnter() {
      rh.S.phase = 'idle';
      rh.S.result = null;
      rh.S.queue = [];
      rh.S.sections = [];
      rh.S.runtime = {};
      rh.stage({ count: 5, playerAnim: 'Walk', npcAnim: 'Walk' });
    },
    onInput: rh.onInput,
    onKeyTap,
    render: rh.draw,
    update: rh.update,
    S: rh.S,
  };
})();

// 注册到科目登记表
(function register() {
  const lv = getLevel('march');
  if (lv) lv.impl = March;
})();
