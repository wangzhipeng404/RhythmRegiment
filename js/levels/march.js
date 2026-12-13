// ============================================================
//  关卡：综合行军 —— 齐步 / 跑步 / 立定 / 正步 / 军体拳 / 战术滚动
//  · 左右两侧按钮：音符是左/右箭头，箭头指哪边就按哪边
//  · 慢节奏(72 BPM)=齐步走，快节奏(132 BPM)=跑步走
//  · 立定段：同时按住左右两个按钮并保持不动
//  · 正步=左右踢腿，军体拳=左右出拳，战术滚动=翻滚前进
//  · 每次换节奏前提前预告，全程节拍器打点（强拍在每小节第一拍）
// ============================================================

const March = (function () {
  const theme = SOLDIER_THEME.player;

  // 项目定义：各动作的基准 BPM / 可选拍数 / 换段预告拍数 / 运镜
  // camShot=该项目的默认运镜 {focus:0侧边..1正面, zoom:0原位..1推近}，camChance=出现的概率
  // 段与段的顺序随机抽取，不再用固定谱
  const TYPE_DEFS = {
    march:  { name: '齐 步 走',    bpm: 72,  beatSets: [12, 16],     warnLead: 4 },
    run:    { name: '跑 步 走',    bpm: 132, beatSets: [12, 16, 24], warnLead: 4, camShot: { focus: 0.3, zoom: 0.55 }, camChance: 0.35 },
    halt:   { name: '立 定',       bpm: 72,  beatSets: [4, 8],       warnLead: 4, camShot: { focus: 1, zoom: 0.35 },   camChance: 0.25 },
    kick:   { name: '正 步 走',    bpm: 84,  beatSets: [8, 12],      warnLead: 4, camShot: { focus: 0.55, zoom: 0.2 }, camChance: 1 },
    boxing: { name: '军 体 拳',    bpm: 108, beatSets: [12, 16],     warnLead: 4, camShot: { focus: 1, zoom: 0.15 },   camChance: 1 },
    roll:   { name: '战 术 滚 动', bpm: 104, beatSets: [8, 12],      warnLead: 4, camShot: { focus: 0.6, zoom: 0.3 },  camChance: 1 },
  };
  const TYPE_WEIGHTS = { march: 3, run: 3, kick: 2, boxing: 2, roll: 2, halt: 1.5 };

  // 同类型动作每多出现一次就提速一点，整谱再随段序小幅推进——越往后整体越紧
  const TYPE_RAMP = { march: 10, run: 6, kick: 6, boxing: 6, roll: 6, halt: 0 };
  const GLOBAL_RAMP = 0.01;

  // 段落基础姿态 / 提示色
  const SEC_BASE = { march: 'Walk', run: 'Run', halt: 'Idle_Neutral', kick: 'Walk', boxing: 'Idle_Neutral', roll: 'Run' };
  const SEC_COLOR = { march: '#9acd32', run: '#ffe066', halt: '#ffb347', kick: '#8fd14f', boxing: '#ff9f68', roll: '#5fc8ff' };
  const NEW_TYPES = { kick: 1, boxing: 1, roll: 1 };
  const REACT = ['HitRecieve', 'HitRecieve_2'];
  let reactIdx = 0;

  // 命中/踩点动作：正步=左右踢腿，军体拳=左右出拳，战术滚动=翻滚
  function actFor(sec, lane) {
    const t = sec && sec.type;
    if (t === 'kick') return lane ? 'Kick_Right' : 'Kick_Left';
    if (t === 'boxing') return lane ? 'Punch_Right' : 'Punch_Left';
    if (t === 'roll') return 'Roll';
    return null;
  }
  function baseAnimOf(sec) {
    return (sec && SEC_BASE[sec.type]) || 'Walk';
  }
  // 下一步预告短语（并入顶部当前步名称胶囊，不再单独弹提示框）
  function nextTag(sec) {
    if (sec.type === 'halt') return '按住两边';
    if (sec.type === 'run') return '提速 ' + sec.bpm;
    if (sec.type === 'kick') return '踢腿';
    if (sec.type === 'boxing') return '出拳';
    if (sec.type === 'roll') return '翻滚';
    return sec.bpm + ' BPM';
  }

  const SIDE = [
    { color: '#8fd14f', line: 'rgba(143,209,79,.55)', glow: 'rgba(143,209,79,.16)' },
    { color: '#5fc8ff', line: 'rgba(95,200,255,.55)', glow: 'rgba(95,200,255,.16)' },
  ];

  // ---- 布局：音符条横贯顶部，左右圆形按键放在底部 ----
  const BTN_RAD = Math.max(34, Math.min(H * 0.11, W * 0.065));  // 圆形按键半径
  const BTN_CY = H - H * 0.05 - BTN_RAD;                        // 按键中心
  const BTN_CX_L = W * 0.03 + BTN_RAD;
  const BTN_CX_R = W - W * 0.03 - BTN_RAD;
  // 触控/长按判定用的外接矩形（略大于圆，边缘更宽容）
  const BTN_L = { x: BTN_CX_L - BTN_RAD, y: BTN_CY - BTN_RAD, w: BTN_RAD * 2, h: BTN_RAD * 2 };
  const BTN_R = { x: BTN_CX_R - BTN_RAD, y: BTN_CY - BTN_RAD, w: BTN_RAD * 2, h: BTN_RAD * 2 };
  // 音符条固定在顶部（避开返回键与阶段胶囊），音符从右端滚到左侧判定线
  const BAND_H = Math.max(64, BTN_RAD * 1.15);
  const BAND_Y = H * 0.115;
  const BAND_CY = BAND_Y + BAND_H / 2;
  const TRACK_X = W * 0.05;
  const TRACK_W = W * 0.90;
  const JUDGE_X = TRACK_X + TRACK_W * 0.5;   // 判定线居中
  const SPAWN_X = TRACK_X + TRACK_W - 12;
  const HINT_Y = BAND_Y + BAND_H + Math.max(40, H * 0.05);  // 提示区起点：音符条下方
  const TRAVEL = 1.5;    // 音符从右端滚到中央判定线的秒数（放慢，看得清）

  const rh = makeRhythm({
    id: 'march', index: 1,
    title: '节奏天团 · 综合行军',
    subtitle: [
      '音符是左右箭头，箭头指向哪边，到点就按哪边按钮',
      '齐步 / 跑步 / 正步踢腿 / 军体拳 / 战术滚动轮换 · 立定时同时按住两边',
    ],
    bpm: 72, maxBpm: 200,
    total: 84, readySec: 4,
    perfectWin: 0.07, goodWin: 0.17, missReach: 0.22,
    comboPerSpeed: 1e9, bpmStep: 0,
    playMode: 'tap',
    anchorToAudio: false,
    trackLanes: 1, noNotes: true, customTrack: true, hideBpm: true,
    endless: true,   // 无限循环：核心永不结算，谱面在 onUpdate 里续写
    hint: { on: false },
    decoyEvery: 0,
    playerAnim: 'Walk', hitAnim: 'Walk',
    beatAnims: ['Walk'],
    idleHint: '左右箭头到点按同侧 · 立定时同时按住两边',
    score: { perfect: 30, good: 12 },
    // 音符条在顶部，飘字/倒计时都放进判定线左侧空区，横幅在轨道下方
    flashX: TRACK_X + TRACK_W * 0.15,
    flashY: BAND_CY,
    flashRise: 0,
    countdownX: TRACK_X + TRACK_W * 0.15,
    countdownY: BAND_CY,
    countdownScale: 0.5,
    bannerY: H * 0.42,
  });

  // 地面滚动速度（世界单位/秒）：齐步=步行速、跑步更快、战术滚动前进更快、
  // 军体拳原地练拳所以很慢、立定为 0；未开始/结算时队伍仍原地走，地面保持步行速
  const GROUND_SPEED = { march: 1.25, run: 3.2, halt: 0, kick: 1.0, boxing: 0.35, roll: 2.6, idle: 1.4 };
  rh.O.groundSpeed = function (st) {
    if (st.phase !== 'playing') return GROUND_SPEED.idle;
    const sec = st.runtime && st.runtime.sec;
    return sec ? (GROUND_SPEED[sec.type] || 0) : GROUND_SPEED.march;
  };

  // 运镜：只有标了 cam 的高潮段才离开侧边机位，其余段落回侧边
  function camOf(st) {
    const sec = st.runtime && st.runtime.sec;
    return (sec && sec.cam) || null;
  }
  rh.O.stageFocus = function (st) {
    const c = camOf(st);
    return c && c.focus != null ? c.focus : 0;
  };
  rh.O.stageZoom = function (st) {
    const c = camOf(st);
    return c && c.zoom != null ? c.zoom : 0;
  };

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

  // ---- 节奏谱：预备拍 + 随机项目段；接近谱尾就续写，无限循环 ----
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

    st.queue = q;
    st.chartTime = time;
    st.chartIndex = index;
    st.chartSide = 0;   // 下一个箭头从左边开始，之后严格左右交替
    st.typeSeen = {};   // 同类动作已出现的次数，用于逐次提速
    st.judgedCount = 0;
    st.lastSec = null;
    st.haltGap = 0;     // 距上一次立定的段数，太久没立定就强制来一段
    st.nextBeatTime = 1e12;   // 阻止核心继续自动生成节拍
    appendCycle(st);
  }

  // 随机抽下一个项目：不与上一段重复；连续 3 段没立定则强制立定
  function pickType(st) {
    const prev = st.lastSec ? st.lastSec.type : null;
    if (!prev) return 'march';                    // 开场先齐步走
    if (st.sections.length === 1) return 'halt';  // 先教一次立定
    if (st.haltGap >= 3) return 'halt';
    const types = Object.keys(TYPE_DEFS);
    let sum = 0;
    for (const t of types) if (t !== prev) sum += TYPE_WEIGHTS[t] || 1;
    let r = Math.random() * sum;
    for (const t of types) {
      if (t === prev) continue;
      r -= TYPE_WEIGHTS[t] || 1;
      if (r <= 0) return t;
    }
    return types[0];
  }

  // 追加一段随机项目（BPM 随出现次数/段序继续爬升），并接好换段预告
  function appendSection(st) {
    const q = st.queue;
    let time = st.chartTime, index = st.chartIndex, side = st.chartSide;
    const type = pickType(st);
    const def = TYPE_DEFS[type];
    const prev = st.lastSec;
    const occ = st.typeSeen[type] || 0;
    st.typeSeen[type] = occ + 1;
    st.haltGap = type === 'halt' ? 0 : st.haltGap + 1;

    const beats = def.beatSets[(Math.random() * def.beatSets.length) | 0];
    const baseBpm = def.bpm + (((Math.random() * 5) | 0) * 2 - 4);   // ±4 的小幅抖动
    // 偶数对齐让读数整洁；上限 190 防止不可打
    const bpm = Math.min(190, Math.round((baseBpm * (1 + GLOBAL_RAMP * st.sections.length) + occ * (TYPE_RAMP[type] || 0)) / 2) * 2);
    const cam = def.camShot && Math.random() < (def.camChance == null ? 1 : def.camChance) ? def.camShot : null;

    const sec = {
      type, name: def.name, bpm, beats,
      warnLead: def.warnLead || 4,
      afterHalt: !!prev && prev.type === 'halt',   // 立定后留一拍松手
      cam,
      startTime: time, startIndex: index, endTime: 0, endIndex: 0,
      next: null, warnAt: -1, warnLeadSec: 0,
    };
    const beatSec = 60 / bpm;
    for (let k = 0; k < beats; k++, index++) {
      let kind = 'note';
      const lane = side;
      if (type === 'halt') {
        // 立定只判定一次：踩住即定住，直到下一段走/跑再动
        kind = k === 0 ? 'halt' : 'rest';
      } else if (sec.afterHalt && k === 0) {
        kind = 'rest';               // 松手准备的一拍
      } else {
        side = 1 - side;             // 每个可点箭头都与上一个相反
      }
      const b = makeBeat(time, index, false, lane, { kind, sec, k });
      if (kind === 'rest') b.judged = 'skip';
      else st.judgedCount++;
      q.push(b);
      time += beatSec;
    }
    sec.endTime = time;
    sec.endIndex = index;
    if (prev) {
      prev.next = sec;
      prev.warnLeadSec = (prev.warnLead || 4) * (60 / prev.bpm);
      prev.warnAt = sec.startTime - prev.warnLeadSec;
    }
    st.sections.push(sec);
    st.lastSec = sec;

    st.chartTime = time;
    st.chartIndex = index;
    st.chartSide = side;
    st.chartEnd = time;
    st.nextBeatIndex = index;
    rh.O.total = index - st.readyBeats;
  }

  // 每次续写 5 段，保证谱尾始终留有后续
  function appendCycle(st) {
    for (let i = 0; i < 5; i++) appendSection(st);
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

  function pointInCircle(p, cx, cy, rr) {
    const dx = p.x - cx, dy = p.y - cy;
    return dx * dx + dy * dy <= rr * rr;
  }

  function enterSection(sec, t, st) {
    const r = st.runtime;
    r.sec = sec;
    r.fell = false;   // 新的立定段允许再摔一次
    r.reactT = 0;
    st.bpm = sec.bpm;
    const anim = baseAnimOf(sec);
    rh.O.beatAnims = [anim];
    rh.O.hitAnim = anim;
    if (rh.stage3D()) {
      rh.stageAll(anim);
      // 新段第一拍往往与换段同帧：整队复位会盖掉刚打出的动作，这里补成本段首拍动作
      if (NEW_TYPES[sec.type]) {
        const first = st.queue.find(b => b.meta && b.meta.sec === sec && b.meta.kind === 'note');
        const a = first ? actFor(sec, first.lane) : null;
        if (a && globalThis.Stage3D) Stage3D.setNpcAnim(a);
      }
      if (sec.type === 'halt') rh.showBanner('立 定！', '#ffb347', 1.3);
      else if (sec.type === 'run') rh.showBanner('跑 步 走！', '#ffe066', 1.0);
      else if (sec.type === 'kick') rh.showBanner('正 步 走！踢腿踩点', '#8fd14f', 1.2);
      else if (sec.type === 'boxing') rh.showBanner('军 体 拳！出拳踩点', '#ff9f68', 1.2);
      else if (sec.type === 'roll') rh.showBanner('战 术 滚 动！', '#5fc8ff', 1.2);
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
      fell: false, reactT: 0,
    };
    if (rh.stage3D()) rh.stageAll('Walk');
  };

  // 结束：继续原地齐步，地面按步行速滚动
  rh.O.onFinish = function () {
    if (rh.stage3D()) rh.stageAll('Walk');
  };

  rh.O.onUpdate = function (dt, t, st) {
    // 无限循环：临近谱尾就续写；万一谱尾已过（挂起回来/异常）也从当前时间续上
    const left = st.chartEnd - t;
    if (!(left > 6)) {
      if (!(left > -1)) st.chartTime = t + 0.6;
      appendCycle(st);
    }
    const r = st.runtime;
    r.heldL = isHeld(0);
    r.heldR = isHeld(1);
    if (r.pulse[0] > 0) r.pulse[0] = Math.max(0, r.pulse[0] - dt);
    if (r.pulse[1] > 0) r.pulse[1] = Math.max(0, r.pulse[1] - dt);
    if (r.missFlash > 0) r.missFlash = Math.max(0, r.missFlash - dt);
    if (r.holdOk > 0) r.holdOk = Math.max(0, r.holdOk - dt);
    // miss 反应播完后回到段落基础姿态（正步/军体拳/战术滚）
    if (r.reactT > 0) {
      r.reactT = Math.max(0, r.reactT - dt);
      if (r.reactT === 0 && rh.stage3D()) {
        const s0 = sectionAt(t);
        if (s0 && NEW_TYPES[s0.type]) Stage3D.play(baseAnimOf(s0));
      }
    }

    const sec = sectionAt(t);
    if (sec) {
      if (sec !== r.sec) enterSection(sec, t, st);
      st.bpm = sec.bpm;
      const anim = baseAnimOf(sec);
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
    const bsec = b.meta ? b.meta.sec : null;
    // 正步/军体拳/战术滚动：队员按本拍箭头做出同侧动作，整队与音符同拍
    if (bsec && NEW_TYPES[bsec.type] && kind === 'note') {
      const a = actFor(bsec, b.lane);
      if (a) rh.O.beatAnims = [a];
    }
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
      // 没立定住：撞倒前面的人，他自己爬起来继续立定（玩家保持站立）
      if (!r.fell) {
        r.fell = true;
        if (rh.stage3D() && globalThis.Stage3D && Stage3D.bumpFront) Stage3D.bumpFront();
      }
      if (r.haltMissKey !== sec.startTime) {
        r.haltMissKey = sec.startTime;
        rh.showJudge(r.heldL || r.heldR ? '两边都要按住！' : '快按住两边！', '#ff5555');
        playSfx('miss');
      }
    }
  };

  // 踩错拍：不停下，保持齐步/跑步，只是身体轻微踉跄一下
  function missStumble() {
    if (!rh.stage3D() || !globalThis.Stage3D) return;
    Stage3D.play(rh.O.hitAnim || 'Walk');
    if (Stage3D.stumble) Stage3D.stumble();
  }

  // 抢拍：撞到前面的人，前一人向前踉跄，自己保持步态
  function missBumpFront() {
    if (!rh.stage3D() || !globalThis.Stage3D) return;
    Stage3D.play(rh.O.hitAnim || 'Walk');
    if (Stage3D.stumbleFront) Stage3D.stumbleFront();
  }

  // 新动作段（正步/军体拳/战术滚）的 miss：
  // 玩家先被打断成一个踉跄反应，旁边队员也跟着乱一拍，反应结束自动回到段落姿态
  function missReact(sec, kind) {
    if (!rh.stage3D() || !globalThis.Stage3D) {
      // 无 3D 时不改变既有表现
      return;
    }
    if (!sec || !NEW_TYPES[sec.type]) {
      if (kind === 'early') missBumpFront();
      else missStumble();
      return;
    }
    const anim = REACT[(reactIdx = (reactIdx + 1) % REACT.length)];
    Stage3D.play(anim);
    if (Stage3D.playNpcAt) {
      if (kind === 'early') Stage3D.playNpcAt('front', anim);
      else if (kind === 'late') Stage3D.playNpcAt('behind', anim);
    }
    if (kind === 'early' && Stage3D.stumbleFront) Stage3D.stumbleFront();
    else if (Stage3D.stumble) Stage3D.stumble();
    const r = rh.S.runtime;
    if (r) r.reactT = 0.5;
  }

  rh.O.onMissBeat = function (b, t, st) {
    missReact(sectionAt(t), 'late');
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
      missReact(sec, 'wrong');
      return;
    }

    const g = rh.judgeAnchor(t, target);
    if (g === 'perfect') {
      target.judged = 'perfect';
      st.stats.perfect++;
      const hit = actFor(sec, target.lane);
      if (hit) rh.stageHit(hit);
      r.reactT = 0;
      rh.comboUp();
      rh.showJudge('PERFECT', '#ffe066');
    } else if (g === 'good') {
      target.judged = 'good';
      st.stats.good++;
      const hit = actFor(sec, target.lane);
      if (hit) rh.stageHit(hit);
      r.reactT = 0;
      rh.comboUp();
      rh.showJudge('GOOD', '#9acd32');
    } else {
      target.judged = 'miss';
      st.stats.miss++;
      rh.resetCombo();
      rh.showJudge('踩空了', '#ff5555');
      playSfx('miss');
      r.missFlash = 0.5;
      // 抢拍（快了）：撞到前一人；拖拍（慢了）：被后一人顶得前倾
      if (t < target.time - 0.02) missReact(sec, 'early');
      else missReact(sec, 'late');
    }
  }

  rh.O.onInput = function (p, lane, t, st) {
    if (pointInCircle(p, BTN_CX_L, BTN_CY, BTN_RAD)) judgeLane(0, t, st);
    else if (pointInCircle(p, BTN_CX_R, BTN_CY, BTN_RAD)) judgeLane(1, t, st);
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

  // 立定双箭头：左右两个箭头并排（← →），表示同时按住两边
  function drawBothArrows(c, x, y, size, color) {
    const sub = size * 0.62;
    c.fillStyle = color;
    c.strokeStyle = 'rgba(6,14,8,.55)';
    c.lineWidth = Math.max(1.5, size * 0.07);
    for (let d = 0; d < 2; d++) {
      arrowPath(c, x + (d === 0 ? -1 : 1) * size * 0.40, y, d, sub);
      c.fill();
      c.stroke();
    }
  }

  function drawLanes(c, st, t) {
    const x = TRACK_X, w = TRACK_W;

    // 轨道底板：右端渐隐，暗示音符从右侧滚入
    const g = c.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, 'rgba(6,12,8,.56)');
    g.addColorStop(0.22, 'rgba(6,12,8,.34)');
    g.addColorStop(1, 'rgba(6,12,8,0)');
    c.fillStyle = g;
    roundRect(x, BAND_Y, w, BAND_H, 14); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.06)'; c.lineWidth = 1.5;
    roundRect(x, BAND_Y, w, BAND_H, 14); c.stroke();

    // 判定线：竖线（判定点靠左），上绿下蓝，中间过渡到金色
    const lg = c.createLinearGradient(0, BAND_Y + 4, 0, BAND_Y + BAND_H - 4);
    lg.addColorStop(0, SIDE[0].line);
    lg.addColorStop(0.5, 'rgba(255,224,102,.75)');
    lg.addColorStop(1, SIDE[1].line);
    c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineWidth = 10;
    c.beginPath(); c.moveTo(JUDGE_X, BAND_Y + 10); c.lineTo(JUDGE_X, BAND_Y + BAND_H - 10); c.stroke();
    c.strokeStyle = lg; c.lineWidth = 3.5;
    c.beginPath(); c.moveTo(JUDGE_X, BAND_Y + 6); c.lineTo(JUDGE_X, BAND_Y + BAND_H - 6); c.stroke();

    // 箭头音符（普通拍=单箭头；立定拍=左右双箭头），从右向左滚到判定线
    const size = Math.max(18, Math.min(32, BAND_H * 0.36));
    const both = st.runtime.heldL && st.runtime.heldR;
    for (const b of st.queue) {
      if (b.isReady || !b.meta) continue;
      const kind = b.meta.kind;
      if (kind !== 'note' && kind !== 'halt') continue;
      const dt = b.time - t;
      if (dt > TRAVEL + 0.22 || dt < -0.32) continue;
      const nx = JUDGE_X + (dt / TRAVEL) * (SPAWN_X - JUDGE_X);
      if (nx > SPAWN_X + 26) continue;

      let alpha = 1;
      if (nx > SPAWN_X - 24) alpha = Math.max(0.15, (SPAWN_X + 26 - nx) / 50);
      if (b.judged && dt < 0) alpha *= Math.max(0, 1 + dt / 0.32);
      if (alpha <= 0.02) continue;

      let color = kind === 'halt'
        ? (both ? '#ffe066' : '#ffb347')
        : SIDE[b.lane].color;
      if (b.judged === 'miss') color = '#ff5555';
      else if (b.judged === 'perfect') color = '#ffe066';
      else if (b.judged === 'good') color = '#c8e08a';

      c.save();
      c.globalAlpha = alpha * 0.16;
      c.fillStyle = color;
      c.beginPath(); c.arc(nx, BAND_CY, size * 1.55, 0, Math.PI * 2); c.fill();

      c.globalAlpha = alpha;
      if (kind === 'halt') {
        drawBothArrows(c, nx, BAND_CY, size, color);
      } else {
        arrowPath(c, nx, BAND_CY, b.lane, size);
        c.fillStyle = color; c.fill();
        c.strokeStyle = 'rgba(6,14,8,.65)'; c.lineWidth = 2; c.stroke();
        c.globalAlpha = alpha * 0.5;
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(nx + (b.lane === 0 ? -1 : 1) * size * 0.20, BAND_CY - size * 0.12, size * 0.12, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
  }

  function drawButtons(c, st, t) {
    const r = st.runtime;
    const sec = r.sec;
    const halt = !!(sec && sec.type === 'halt');
    const both = r.heldL && r.heldR;

    for (let side = 0; side < 2; side++) {
      const cx = side === 0 ? BTN_CX_L : BTN_CX_R;
      const cy = BTN_CY;
      const held = side === 0 ? r.heldL : r.heldR;
      const color = (halt && both) ? '#ffe066' : SIDE[side].color;
      const pulse = Math.max(0, r.pulse[side]);
      const need = halt && !both;
      const glow = held ? 0.95 : (need ? 0.30 + 0.22 * Math.sin(t * 9) : 0.10 + pulse * 1.2);

      c.save();
      // 圆底
      c.fillStyle = held ? 'rgba(26,40,24,.94)' : 'rgba(8,16,10,.70)';
      c.beginPath(); c.arc(cx, cy, BTN_RAD, 0, Math.PI * 2); c.fill();

      // 外圈
      c.globalAlpha = Math.min(1, glow + 0.15);
      c.strokeStyle = color; c.lineWidth = held ? 4 : 2;
      c.beginPath(); c.arc(cx, cy, BTN_RAD - 1.5, 0, Math.PI * 2); c.stroke();
      c.globalAlpha = 1;

      if (held || need) {
        c.globalAlpha = held ? 0.16 : 0.08 + 0.06 * Math.sin(t * 9);
        c.fillStyle = color;
        c.beginPath(); c.arc(cx, cy, BTN_RAD - 9, 0, Math.PI * 2); c.fill();
        c.globalAlpha = 1;
      }

      const s = BTN_RAD * 0.78;
      arrowPath(c, cx, cy - BTN_RAD * 0.06, side, s);
      c.fillStyle = held ? color : 'rgba(228,240,216,.82)';
      c.fill();
      c.strokeStyle = 'rgba(4,10,6,.45)'; c.lineWidth = 2.5; c.stroke();

      c.fillStyle = held ? '#ffe066' : 'rgba(228,240,216,.66)';
      c.font = `bold ${Math.max(12, Math.round(BTN_RAD * 0.24))}px sans-serif`;
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(side === 0 ? '左' : '右', cx, cy + BTN_RAD * 0.54);
      c.restore();
    }

    if (halt && sec) {
      // 立定只判定一次：判决后（或按住成功后短暂停留）就不再提示
      const pending = st.queue.some(b => !b.judged && !b.isReady && b.meta && b.meta.kind === 'halt' && b.meta.sec === sec);
      if (!pending && r.holdOk <= 0) return;
      const done = !pending;
      // 提示放在音符条下方
      const s = Math.max(22, H * 0.06);
      const centerY = HINT_Y;
      const pulse = 1 + 0.06 * Math.sin(t * 8);
      const color = (done || both) ? '#ffe066' : `rgba(255,190,90,${0.55 + 0.35 * Math.sin(t * 8)})`;
      drawBothArrows(c, W / 2, centerY, s * pulse, color);

      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = `bold ${Math.max(14, Math.round(H * 0.036))}px sans-serif`;
      c.fillStyle = color;
      c.fillText(done ? '立 定 成 功' : (both ? '稳 住 · 保 持' : '同 时 按 住 两 边'), W / 2, centerY + s * 0.85);
    }
  }

  function drawPhasePill(c, st, t) {
    const sec = st.runtime.sec;
    const label = sec ? sec.name : '准 备';
    const bpm = sec ? sec.bpm : 72;
    const type = sec ? sec.type : 'march';
    const color = SEC_COLOR[type] || '#9acd32';
    const txt = label + ' · ' + bpm + ' BPM';

    // 下一步预告直接并进当前步名称：→ 下一段 · 动作短语 [倒数拍数]
    let nxt = null;
    if (sec && sec.next && t >= sec.warnAt && t < sec.endTime) {
      const remain = Math.max(0, sec.next.startTime - t);
      const beats = Math.max(1, Math.ceil(remain / (60 / sec.bpm) - 0.02));
      nxt = {
        txt: '→ ' + sec.next.name + ' · ' + nextTag(sec.next),
        beats,
        color: SEC_COLOR[sec.next.type] || '#9acd32',
      };
    }

    c.save();
    c.font = `bold ${Math.max(12, Math.round(H * 0.031))}px sans-serif`;
    c.textBaseline = 'middle';
    const gap = nxt ? 14 : 0;
    const tw = c.measureText(txt).width;
    const nw = nxt ? c.measureText(nxt.txt).width : 0;
    const bw = nxt ? Math.max(22, H * 0.05) : 0;
    const h = Math.max(26, H * 0.062), pad = 18;
    const w = tw + (nxt ? gap + nw + 9 + bw : 0) + pad * 2;
    const x = (W - w) / 2, y = H * 0.03;

    c.fillStyle = 'rgba(6,12,8,.62)';
    roundRect(x, y, w, h, h / 2); c.fill();
    c.globalAlpha = 0.85;
    c.strokeStyle = color; c.lineWidth = 1.5;
    roundRect(x, y, w, h, h / 2); c.stroke();
    c.globalAlpha = 1;

    let tx = x + pad;
    c.textAlign = 'left';
    c.fillStyle = color;
    c.fillText(txt, tx, y + h / 2 + 1);
    if (nxt) {
      tx += tw + gap;
      c.globalAlpha = 0.62 + 0.38 * Math.sin(t * 11);
      c.fillStyle = nxt.color;
      c.fillText(nxt.txt, tx, y + h / 2 + 1);
      tx += nw + 9;
      c.globalAlpha = 1;

      const bh = h * 0.60, by = y + (h - bh) / 2;
      c.fillStyle = 'rgba(255,255,255,.10)';
      roundRect(tx, by, bw, bh, bh / 2); c.fill();
      c.strokeStyle = nxt.color; c.lineWidth = 1;
      c.globalAlpha = 0.6;
      roundRect(tx, by, bw, bh, bh / 2); c.stroke();
      c.globalAlpha = 1;
      c.fillStyle = nxt.color;
      c.textAlign = 'center';
      c.fillText(String(nxt.beats), tx + bw / 2, by + bh / 2 + 1);
    }
    c.restore();
  }

  rh.O.hudDraw = function (c, st, t) {
    drawLanes(c, st, t);
    drawButtons(c, st, t);
    drawPhasePill(c, st, t);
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

  // ---- 军衔信息：暂停/待开始画面展示，开始后向上滑出隐藏 ----
  let rankVis = 1;       // 1=完全显示，0=收起
  let rankLastT = 0;
  function drawRankHud(c, t) {
    const dt = rankLastT ? Math.max(0, Math.min(0.1, t - rankLastT)) : 0.016;
    rankLastT = t;
    const target = rh.S.phase === 'idle' ? 1 : 0;
    rankVis += (target - rankVis) * Math.min(1, dt * 9);
    if (rankVis <= 0.02) return;

    const info = Save.rankInfo();
    const w = Math.max(230, W * 0.36), h = Math.max(58, H * 0.12);
    const x = W * 0.04;
    const baseY = H * 0.165;
    const y = baseY - (1 - rankVis) * (h + H * 0.06);

    c.save();
    c.globalAlpha = Math.min(1, rankVis * 1.5);
    c.fillStyle = 'rgba(8,14,8,.62)';
    roundRect(x, y, w, h, 12); c.fill();
    c.strokeStyle = 'rgba(255,215,110,.45)'; c.lineWidth = 1.5;
    roundRect(x, y, w, h, 12); c.stroke();

    c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillStyle = '#ffe066';
    c.font = `bold ${Math.max(14, Math.round(H * 0.034))}px sans-serif`;
    c.fillText('★ ' + info.cur.name, x + 14, y + h * 0.32);

    c.fillStyle = 'rgba(255,255,255,.88)';
    c.font = `${Math.max(11, Math.round(H * 0.024))}px sans-serif`;
    c.fillText(`军功 ${Save.data.rankPoints}`, x + 14, y + h * 0.70);

    const px = x + w * 0.40, pw = w * 0.54, ph = 6, py = y + h * 0.38;
    c.fillStyle = 'rgba(255,255,255,.16)';
    roundRect(px, py, pw, ph, ph / 2); c.fill();
    c.fillStyle = '#8fd14f';
    roundRect(px, py, Math.max(ph, pw * Math.max(0, Math.min(1, info.pct))), ph, ph / 2); c.fill();

    c.fillStyle = 'rgba(255,255,255,.7)';
    c.font = `${Math.max(10, Math.round(H * 0.02))}px sans-serif`;
    c.textAlign = 'right';
    c.fillText(info.next ? `距${info.next.name} ${Math.round(info.pct * 100)}%` : '已达最高军衔', x + w - 10, y + h * 0.72);
    c.restore();
  }

  return {
    onEnter() {
      rh.S.phase = 'idle';
      rh.S.result = null;
      rh.S.queue = [];
      rh.S.sections = [];
      rh.S.runtime = {};
      // 未开始也在原地走，地面跟着动（点击开始后直接进入节奏）
      rh.stage({ count: 5, playerAnim: 'Walk', npcAnim: 'Walk' });
    },
    onInput: rh.onInput,
    onKeyTap,
    render() {
      rh.draw();
      drawRankHud(ctx, nowSec());
    },
    update: rh.update,
    S: rh.S,
  };
})();

// 注册到科目登记表
(function register() {
  const lv = getLevel('march');
  if (lv) lv.impl = March;
})();
