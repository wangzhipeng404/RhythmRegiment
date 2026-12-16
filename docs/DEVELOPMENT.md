# 奇迹之星 · 节奏乐园 —— 开发文档

面向接手开发的工程师 / coding agent。本文档自包含：读完即可在不追加提问的情况下新增关卡、变奏版与 REMIX，并完成本地验证、提交、部署与线上核对。

- 仓库：`RhythmRegiment`（GitHub `wangzhipeng404/RhythmRegiment`，分支 `master`）
- 线上：https://wangzhipeng404.github.io/RhythmRegiment/
- 复刻对象：《节奏天国 奇迹之星》（Rhythm Heaven Groove / リズム天国 ミラクルスターズ / Rhythm Paradise Groove，Switch，2026-07-02）单人模式 80 关
- 素材原则：角色、场景、旋律、鼓点、音效全部程序原创生成；玩法机制与关卡名称参考原作攻略，美术与音乐一律原创

---

## 1. 产品结构

### 1.1 总体

- 16 组 × 5 关 = 80 关。每组 = 4 个小游戏 + 1 个 REMIX；第 16 组为 REMIX 16~20。
- 30 个基础小游戏各出现两次：原版 + 「2」变奏版（新编曲、更严判定或新增节奏型）。
- 单键操作三种：`tap` 点按、`hold` 按住到拍点松手、`dont` 忍住别点。**没有滚动音符条**，节奏完全由"画面 cue + 声音 cue"承载。
- 养成：节奏点累计晋段位；通过一关解锁下一关；每关存最高分 / 最佳连击 / 评级。
- 双端同一套逻辑：微信小游戏（横屏）与浏览器（`web/wx-shim.js` 兼容层）。

### 1.2 80 关登记表（与 `js/games/index.js` 一一对应）

| 组 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| 1 | 跳圈圈 Hoop Trundling | 雨伞 Brolly Good Show | 飞盘 Disc Dog | 那个的饵食 Feeding the Beast | REMIX 1 |
| 2 | 呱呱火箭 Ribbit Rocket | 飞车特技 Stop N Go N Stop | 跨栏 Hop N Slide | 捏捏研究室 Pop, Don't Drop | REMIX 2 |
| 3 | 食材准备 Slice N Dice Kitchen | 哈湫月亮 Sneezy Moon | 三只螃蟹 Crab Snacks | 滚滚行进 Hop, Stop N Roll | REMIX 3 |
| 4 | 苹果肌 Fruit Flex | 对话 Alien Alphabet | 回收 Can Do | 舞者 Backup Spotlight | REMIX 4 |
| 5 | 捕虫 Flutter Speed | 雷云 Lightning Bolting | 轻轻接住 Yum-Bot Simulator | 雨刷 Wiper Boss | REMIX 5 |
| 6 | 射门练习 Soccer Dreams | 洗地刷 Sweeper Star | THE A A for Effort | 武士 Spirit Slasher | REMIX 6 |
| 7 | 飞车特技2 | 苹果肌2 | 滚滚行进2 | 雨伞2 | REMIX 7 |
| 8 | 轻轻接住2 | 哈湫月亮2 | 呱呱火箭2 | 对话2 | REMIX 8 |
| 9 | 跳圈圈2 | 舞者2 | 捕虫2 | 抓住木棍 Quick Hands | REMIX 9 |
| 10 | 洗地刷2 | 跨栏2 | 雷云2 | 与PET跳绳 Soda Hop | REMIX 10 |
| 11 | 射门练习2 | 飞盘2 | 三只螃蟹2 | 守护者 Space Sentry | REMIX 11 |
| 12 | 抓抓木棍2 | 武士2 | 雨刷2 | 打拍子 High-Five Fever | REMIX 12 |
| 13 | 回收2 | 与PET跳绳2 | THE A2 | 屈伸菌 Germ Aerobics | REMIX 13 |
| 14 | 守护者2 | 食材准备2 | 捏捏研究室2 | 候鸟 Synchro Wings | REMIX 14 |
| 15 | 屈伸菌2 | 那个的饵食2 | 打拍子2 | 候鸟2 | REMIX 15 |
| 16 | REMIX 16 | REMIX 17 | REMIX 18 | REMIX 19 | REMIX 20 |

`index.js` 中每行结构为 `[组, 关, id, 中文名, 英文名, 玩法一句话]`，派生出 `{world, stage, id, name, en, desc, index, remix, impl}`。`index = (world-1)*5 + stage`（1-based，用于解锁）。`remix = (stage === 5)`。

### 1.3 实现进度

第 1 组 5 关（`hoop / umbrella / frisbee / dino / remix1`）已完成并可玩，作为手感样张。第 2~16 组按 §12 流程逐组落地；选关界面对已解锁但尚未挂接实现的关卡显示"制作中"，对未解锁关卡显示锁。

---

## 2. 运行与验证入口

| 入口 | 命令 / 操作 | 说明 |
|---|---|---|
| 浏览器一键 | 双击 `web/start.bat` | 零安装；起本地服务并打开浏览器 |
| 浏览器手动 | `node tools/serve.js` 后开 http://127.0.0.1:8124/web/index.html | 开发期推荐，`no-store` 不缓存 |
| 微信小游戏 | 微信开发者工具打开仓库根目录 | `game.json` `compileType: game`，横屏 |
| 自动验收 | `node tools/verify.js [levelId ...]` | 缺省跑全部已实现关卡；见 §13 |
| 目检截图 | `node tools/snap.js <id>[:play] ...` | 产出 `tools/shots/fix-*.png` |
| 线上验收 | `RR_URL=https://wangzhipeng404.github.io/RhythmRegiment/web/index.html node tools/verify.js hoop` | 同一套 harness 打线上 |

`tools/verify.js` 与 `tools/snap.js` 依赖本机 Chrome（默认路径 `C:/Program Files/Google/Chrome/Application/chrome.exe`，可用环境变量 `CHROME_PATH` 覆盖），通过 CDP 驱动 headless Chrome，**真实鼠标点击**右下角"开始"按钮，再按 cue 时刻自动演奏。截图与 Chrome profile 落在 `tools/shots/`、`tools/.chrome-*/`（已 gitignore）。

竖屏打开浏览器会显示横屏引导遮罩，旋转后自动启动；桌面横屏直接启动。

---

## 3. 工程结构与加载顺序

```
├── game.js                  // 微信入口：require 序 + 主循环
├── game.json / project.config.json / project.private.config.json
├── index.html               // 根重定向 → web/index.html
├── js/
│   ├── common/base.js       // canvas/时间/音频合成/Scene/统一输入/全局导出
│   ├── common/save.js       // 存档/段位/解锁
│   ├── core/art.js          // 原创扁平美术原语 + PAL
│   ├── core/rh.js           // cue 内核 makeRH
│   ├── core/remix.js        // REMIX 内核 makeRemix
│   ├── games/index.js       // 80 关登记表 + getLevel/levelsOfWorld
│   ├── games/hoop.js        // KitHoop（跳圈圈）
│   ├── games/umbrella.js    // KitUmbrella（雨伞）
│   ├── games/frisbee.js     // KitFrisbee（飞盘）
│   ├── games/dino.js        // KitDino（那个的饵食）
│   ├── games/remix1.js      // REMIX 1 = makeRemix({kits:[KitHoop,KitUmbrella,KitFrisbee,KitDino]})
│   └── scenes/menu.js       // 选关主菜单（16 组号 + 5 卡片）
├── web/
│   ├── index.html           // 横屏引导 + 动态加载 boot.js
│   ├── wx-shim.js           // wx API → 浏览器等价物
│   ├── boot.js              // 浏览器按序 <script> 加载器 + 主循环
│   └── start.bat            // 一键启动
├── tools/                   // serve.js / verify.js / snap.js（开发期工具；部署产物为 index/web/js）
├── docs/DEVELOPMENT.md      // 本文档
└── .github/workflows/deploy-web.yml
```

**加载顺序是硬约束**（微信无 ES module，模块间靠 `globalThis` 共享）：

```
base → save → art → rh → remix → games/index → 各 game kit → 各 remix → scenes/menu
```

新增文件必须**同时**加进 `game.js` 的 `require(...)` 列表与 `web/boot.js` 的 `FILES` 数组，位置遵循上面的依赖序。kit 文件依赖 `makeRH`/`Art`/`getLevel`；remix 文件依赖对应 kit 已挂到 `globalThis.KitXxx`。

主循环（两端等价）：`requestAnimationFrame` → `dt = clamp((Date.now()-last)/1000, 0, 0.06)` → `Scene.current === 'menu' ? Scene.menu : Scene.levelObj` → `obj.update(dt)`（若有）→ `obj.render()`。

---

## 4. 全局环境契约（`js/common/base.js`）

### 4.1 导出到 globalThis 的成员

| 成员 | 含义 |
|---|---|
| `W` | 逻辑宽，固定 900 |
| `H` | 逻辑高 = `round(900 * 屏幕高/屏幕宽)`；16:9 时 ≈ 506 |
| `SCALE` | `canvas.width / W`；渲染前 `ctx.setTransform(SCALE,0,0,SCALE,0,0)` |
| `ctx` | 2D context（微信主 canvas / 浏览器 shim canvas） |
| `canvas` | 主 canvas |
| `nowSec()` | `Date.now()/1000`，所有判定时间的唯一来源 |
| `roundRect(x,y,w,h,r)` | 只建路径，调用方自行 `fill()/stroke()` |
| `playSfx(name)` | 播放已合成音效；名字不存在时静默返回 |
| `initAudio()` | 首次输入时合成全部 WAV 并建 InnerAudio；幂等 |
| `setAudioMuted(m)` | 全局静音开关（菜单喇叭按钮） |
| `Scene` | `{current, menu, levelObj, set(next, levelId)}` |
| `btnGo` | 全局右下角开始按钮 `{x: W*0.80, y: H*0.84, w: W*0.16, h: max(44, H*0.11)}` |

`Scene.set('level', id)`：查 `LEVELS`，有 `impl` 则 `levelObj = impl` 并调 `impl.onEnter()`；否则回菜单。**关卡对象没有 `start()` 方法**，开始一律靠 `onInput` 命中 `btnGo`（harness 与真机同路径）。

### 4.2 输入

- `wx.onTouchStart` → `toLogical(clientX, clientY)` → 首次 `initAudio()` → 菜单交 `Menu.onInput(p)`，否则 `levelObj.onInput(p)`。
- `wx.onTouchEnd / onTouchCancel` → `levelObj.onHoldEnd()`（菜单阶段不调）。
- 坐标换算含横屏旋转兜底（`toLogical` 里对调 x/y 的分支）。
- 浏览器 shim 把 touch 与 mouse 都映射进来：`mousedown/mousemove/mouseup/mouseleave` 等价 touch 系列，因此桌面鼠标可完整玩 hold。

### 4.3 浏览器兼容层映射（`web/wx-shim.js`）

| wx API | 浏览器等价 |
|---|---|
| `createCanvas` | 固定全屏 `<canvas>`，`touch-action:none` |
| `getWindowInfo/getSystemInfoSync` | `devicePixelRatio / innerWidth / innerHeight` |
| `createInnerAudioContext` | `HTMLAudioElement` 包装（`src/play/stop/volume/onError`） |
| `getFileSystemManager().writeFileSync` | WAV `ArrayBuffer` → `Blob` → `URL.createObjectURL`，按**文件名**入池 |
| `createImage` | `Image`，`src` 自动加 `../` 前缀（当前无图片素材，保留能力） |
| `getStorageSync/setStorageSync` | `localStorage`，键加 `wx_` 前缀，JSON 序列化 |
| `onTouchStart/Move/End/Cancel` | canvas 上 touch + mouse 事件 |
| `env.USER_DATA_PATH` | `'browser'` |
| `setInnerAudioOption` | 空操作 |

音频池按文件名索引，因此**新增音效名无需改 shim**：`initAudio` 写 `name.wav` → shim 池化 → `ia.src = path` 时按 basename 取 blob URL。

---

## 5. cue 内核 `makeRH(opts)`（`js/core/rh.js`）

### 5.1 opts 字段

| 字段 | 默认 | 说明 |
|---|---|---|
| `id` | — | 关卡 id，用于 `getLevel` 与存档 |
| `title` / `subtitle` | `''` / `[]` | idle 与结算标题；subtitle 逐行显示 |
| `bpm` | 100 | 曲速；`beatSec = 60/bpm` |
| `perfectWin` / `goodWin` / `missReach` | 0.09 / 0.18 / 0.30 | 秒。`d<=perfectWin`→PERFECT；`<=goodWin`→GOOD；`<=missReach` 才受理输入（更远的空点不罚）；超过 `goodWin` 未点→自动 MISS |
| `lead` | 0.9 | cue 默认提前量（秒），可被 pattern 的 `pre` 覆盖 |
| `pattern` | `[]` | `{beat, kind:'tap'\|'hold'\|'dont', dur?, pre?, tag?}`；`beat` 可为小数（反拍） |
| `song` | `[]` | `{b:拍, n:音阶序号 0~12}` 原创旋律，到点 `playSfx('n'+n)` |
| `drums` | `null` | `{b:小节内拍, s:'kick'\|'hat'}`，每 4 拍循环铺到曲尾 |
| `readyBeats` | 4 | 开始后预备拍数（倒计时 4→3→2→GO!） |
| `countLead` | 0.6 | 点开始到倒计时起点的秒数 |
| `noSave` | false | true 时结算不写存档（REMIX 分段用） |
| `score` | `{perfect:30, good:12}` | 单 cue 基础分 |
| `comboMults` | `[{8,1.5},{16,2},{24,3}]` | 连击倍率台阶 |
| `hint` | true | 预留 |
| 钩子 | null | 见 §5.3 |

### 5.2 状态对象 `S`

| 字段 | 说明 |
|---|---|
| `phase` | `'idle' \| 'playing' \| 'finished'` |
| `bpm` / `beatSec` | 曲速与拍长 |
| `countStart` / `playStart` | 倒计时起点 / 第 0 拍时刻（`playStart = countStart + readyBeats*beatSec`） |
| `cues[]` | `{beat, kind, dur, tag, pre, t, endT, judged, fired, pressGrade, wrong}`；`t = playStart + beat*beatSec`，`endT = t + dur*beatSec`；`judged` 为 `false` 或 `'perfect'/'good'/'miss'`；`fired` 表示已触发 `onCue` |
| `songEv[] / drumEv[]` | `{t, n|s, fired}` 伴奏事件 |
| `stats` | `{perfect, good, miss}` 计数 |
| `combo / maxCombo / comboMult / _score` | 连击与累计分（`_score` 按当前倍率累加） |
| `hold` | `null` 或 `{cue, startT}`；按住期间重复 `onInput` 被忽略 |
| `banner / judgeFlash` | 倍率横幅 / PERFECT·GOOD·MISS 闪字（core 自绘） |
| `result / gain` | 结算对象 / 本关获得节奏点 |
| `runtime` | **关卡私有状态**，由 `onStart` 初始化（跳跃时刻、碎片数组等） |
| `finishTimer / elapsedStart` | 收尾计时 |

### 5.3 钩子签名（全部可选）

| 钩子 | 调用时机 |
|---|---|
| `onStart(S)` | `start()` 与 `onEnter()` 都会调；**必须在这里重置 `S.runtime`**，否则 idle 首帧 draw 读到未初始化数组会崩 |
| `onEnter(S)` | 进入关卡（idle）时，在 `onStart` 之后 |
| `onCue(c, t, S)` | `t >= c.t - c.pre` 的那一帧：起势/发射/提示音 |
| `onHit(c, grade, t, S)` | 判定为 perfect/good（dont 成功也走这里，grade='perfect'） |
| `onMiss(c, t, S)` | 自动 MISS 或输入判 miss |
| `onWrong(c, t, S)` | 点了 dont cue |
| `onHoldStart(c, pressGrade, t, S)` | hold 按下瞬间 |
| `onHoldEnd(c, grade, t, S)` | hold 松手判定后 |
| `onUpdate(dt, t, S)` | 每帧；**idle/finished 也会调**（此时 `t = nowSec()`），用到 `playStart` 的逻辑必须先判 `S.phase === 'playing'` |
| `onFinish(S, res)` | 结算完成后 |
| `draw(ctx, S, t)` | 每帧场景绘制。core 已 `setTransform + clearRect`，**kit 内不要再清屏/改 transform**；结算时 core 在场景之上叠半透明结算层 |

### 5.4 判定语义

- `tap`：输入时刻与 `c.t` 的偏差 `d` 定档；超过 `goodWin` 未输入自动 MISS。
- `hold`：两段判定。按下记 `pressGrade`；松手时若 `pressGrade==='miss'` 或松太早（`t < endT - goodWin`）→ MISS；否则按 `|t - endT|` 定档。按住不放到 `endT + goodWin` 也 MISS。
- `dont`：窗口内没点 → 自动 PERFECT（计入 stats 与连击）；点了 → MISS + `onWrong`。
- 空点（偏差 > `missReach`）不罚，避免误触挫败。
- 收尾：全部 cue 已判定且 `t > lastEnd + tail` 后起 `finishTimer`；`noSave` 时 `tail=0.15 / hold=0.1`（REMIX 段间几乎不断），否则 `0.6 / 0.8`。

### 5.5 结算与评级

```
total = cues 中 kind !== 'rest' 的数量
完美演出：miss === 0 且 perfect >= total*0.8   （pass）
合格通过：(perfect+good) >= total*0.7          （pass）
再练一次：其余                                （不 pass）
```

`Save.recordResult(id, index, res)` 仅在 `!noSave` 时调用；`res.pass && index >= unlocked` 时 `unlocked = index+1`。

### 5.6 返回对象

`{ S, O, btnBack, btnStart, onEnter, onInput, onHoldEnd, update, render, start }`。
`btnBack` 左上"‹ 选关"；`btnStart = globalThis.btnGo`。非 playing 阶段 `onInput` 走 UI：命中 back 回菜单、命中 start 开局/重开。core 自绘倒计时、HUD（SCORE/COMBO）、闪字、横幅、idle 标题层、结算层、back 按钮——**kit 只画场景**。

---

## 6. REMIX 内核 `makeRemix(opts)`（`js/core/remix.js`）

```js
lv.impl = makeRemix({
  id: 'remixN', title: 'REMIX N',
  subtitle: ['甲 → 乙 → 丙 → 丁', '四段连演，段间两拍换气，连击跨段延续'],
  kits: [KitA, KitB, KitC, KitD],
});
```

- 每个 kit 被 `makeRH(Object.assign({}, kit, {id, noSave:true, readyBeats:2, countLead:0, title, subtitle}))` 包成分段；**kit 本身零修改**，单关与 REMIX 复用同一份美术/逻辑/谱面。
- `segTitles` 取自各 kit 的 `title`，换气倒计时期间在顶部画紫色胶囊"第 k/4 段 · 关名"。
- 段间：上一段收尾（`noSave` 短留白）→ `advance()` 累加 stats/score、带走 `combo` 与 `maxCombo` → 下一段 `start()`（2 拍换气）。
- 整段结束 `finish()`：用同一评级公式重算总评级，写入**末段** `S.stats/_score/maxCombo/result/gain`，并只调一次 `Save.recordResult`；末段 `drawResult` 直接渲染总结果。
- 对外 `S` 是 getter 代理：`phase/cues/hold/stats/runtime/result/bpm/beatSec/combo`。**`hold` 必须暴露**（自动演奏与任何读 `S.hold` 的逻辑依赖它）。
- `cur` 在结束后会越界，内部统一用 `curObj()` 夹到末段；`update/onInput/onHoldEnd/render` 都走它。
- 返回 `{ S, objs, onEnter, onInput, onHoldEnd, update, render }`，与单关对象同形，菜单/主循环/harness 无差别对待。

REMIX 16~20 为全游戏总混演：从已落地的 kit 中抽 4~6 段串接（设计决定，段选见 §11.4）。

---

## 7. 写一个新关卡（kit 规范）

### 7.1 文件骨架（可直接复制改名）

```js
//  N-M 中文名 English Name
//  一句话玩法：cue 声音是什么、操作映射是什么。
const KitXxx = (function () {
  const BPM = 110;
  const P = [];                       // pattern
  [0, 2, 4, 6].forEach(b => P.push({ beat: b, kind: 'tap', pre: 0.8 }));
  const SONG = [];                    // 原创旋律（可选但强烈建议：节奏靠声音承载）
  [[0, 4], [1, 5], [2, 7], [3, 5]].forEach(([b, n]) => SONG.push({ b, n }));
  const DRUMS = [{ b: 0, s: 'kick' }, { b: 1, s: 'hat' }, { b: 2, s: 'kick' }, { b: 3, s: 'hat' }];

  const GY = () => H * 0.80;          // 地面；尺寸一律用 W/H 比例，适配任意横屏比

  return {
    id: 'xxx', bpm: BPM, pattern: P, song: SONG, drums: DRUMS,
    title: '中文名', subtitle: ['第一行提示', '第二行提示'],
    perfectWin: 0.085, goodWin: 0.17, missReach: 0.28,

    onStart(st) { st.runtime = { jumpT: -9, ouch: 0, bits: [] }; },
    onCue(c, t, st) { playSfx('whoosh'); },
    onHit(c, g, t, st) { st.runtime.jumpT = t; playSfx('zip'); if (g === 'perfect') playSfx('ding'); },
    onMiss(c, t, st) { st.runtime.ouch = 0.6; playSfx('flag'); },
    onUpdate(dt, t, st) {
      const r = st.runtime;
      if (r.ouch > 0) r.ouch -= dt;
      r.bits = r.bits.filter(f => t - f.t < 0.4);
    },
    draw(ctx, st, t) {
      Art.backdrop('#dff0d8', '#a9d6a0', GY(), '#7cb86a');
      // …场景与角色（见 §8）…
    },
  };
})();

(function () {
  const lv = getLevel('xxx');
  if (lv) lv.impl = makeRH(KitXxx);
  globalThis.KitXxx = KitXxx;          // 供 REMIX 引用
})();
```

### 7.2 设计准则

1. **声音是第一 cue**。每个 cue 要有可听的起势（`onCue` 音、NPC 喊声、旋律重音），画面只是佐证。反拍关（如 dino）故意让鼓走正拍、旋律/物件走反拍，训练"靠耳朵"。
2. `pre`（提前量）= 物件从出现到命中点的飞行时间，用拍数换算（如 `2 * 60/bpm`），保证视觉速度与曲速一致。
3. NPC 示范：让旁边角色**提前一拍**做同一动作（umbrella 的做法），玩家可跟读；失误时 NPC 给嫌弃表情增强反馈。
4. 判定窗口参考（已落地关）：hoop 120bpm `0.075/0.15/0.26`（严）；umbrella 100bpm `0.09/0.18/0.30`；frisbee 112bpm 与 dino 104bpm `0.085/0.17/0.28`。新关默认 `0.09/0.18/0.30`，靠听的关键关收紧到 `0.075~0.085`。
5. 失误反馈三件套：`ouch` 表情 + `playSfx('flag')` + 场景小惩罚（淋湿/物件落地/红色闪），0.5~0.7s 后恢复。
6. 命中反馈：动作 pose + `zip`/`bark`/`chomp` 等动作音 + PERFECT 追加 `ding` + 光圈/碎片粒子（`runtime.bits`，0.4s 生命周期）。
7. 谱面长度：单关 25~40 个 cue、30~45 秒为宜；后半段加密或加反拍制造推进感。
8. 所有坐标/尺寸用 `W`、`H` 的比例表达；角色身高用 `H * 0.3~0.45`。

### 7.3 挂接清单

1. `js/games/index.js`：该关行已存在（80 关全表），确认 `id` 一致。
2. 新建 `js/games/<id>.js`（上面的骨架）。
3. `game.js` 与 `web/boot.js` 同步加加载项（kit 在 index 之后、menu 之前）。
4. 可选：`js/scenes/menu.js` `drawIcon` 加一个 case 画原创小图标（不加则显示默认 ♪）。
5. 验证 → 提交 → 推送 → 线上核对（§12、§13）。

---

## 8. 美术原语（`js/core/art.js`）

### 8.1 PAL

`bg1 #ffd9a0 / bg2 #ff9a6b / ink #2b2b33 / white / red #e8503a / yellow #ffcf3f / green #5cb85c / blue #4a90d9 / purple #9b6bd9 / pink #ff8fb1 / skin #f6c9a0 / gi #f4f4f0 / belt #2b2b33`。

### 8.2 API

| 调用 | 说明 |
|---|---|
| `Art.circle(x,y,r,fill)` | 实心圆 |
| `Art.ring(x,y,r,color,w)` | 描边圆 |
| `Art.rect(x,y,w,h,fill)` | 矩形 |
| `Art.rrect(x,y,w,h,r,fill)` | 圆角矩形（内部用 `roundRect` + fill） |
| `Art.limb(x,y,a,len,w,color)` | 圆头线段：从 (x,y) 沿**标准数学弧度** a 画 len 长 w 粗；0=向右，屏幕向下为正角 |
| `Art.face(x,y,r,mood,ink)` | 脸：`happy/flat/ouch/sing` |
| `Art.person(x,y,s,opt)` | 扁平小人，**(x,y)=脚底中心，s=全身高**；返回 `{hipY,shY,headCY,headR}` |
| `Art.backdrop(c1,c2,groundY,ground)` | 竖向渐变天空 + 地面条；`groundY=null` 只画渐变 |
| `Art.star(x,y,r,fill)` | 五角星（评级/装饰） |

### 8.3 person 比例与角度约定

```
hipY = y - 0.42s   shY = y - 0.72s   headCY = y - 0.86s   headR = 0.16s（opt.headR 可改）
腿：从 hipY 沿 legL/legR 画 0.42s 长 0.10s 粗
躯干：rrect(x-0.14s, shY, 0.28s, hipY-shY+0.05s)
臂：从 (x±0.12s, shY+0.04s) 沿 armL/armR 画 0.32s 长 0.09s 粗
opt: {body, head, mood, armL, armR, legL, legR, lean, headR}
```

角度速查：垂下 ≈ 1.3~1.9；平举 ≈ 0 或 π；上举 ≈ -1.4；**举臂持物（手握竖直杆）≈ -1.1**（手落点约 `x+0.265s, y-0.965s`，伞杆/网杆对齐这里）；跳跃劈叉腿 ≈ 1.0 / 2.1。`lean` 为整体旋转（受击后仰用负值）。

### 8.4 造型坑（已踩过）

- `s` 是全身高不是头半径；传错会得到" tiny 人"。
- 手持竖直物件时，物件要放在**头侧**（如 `x+0.24s`）而不是头正上方，否则收拢态会糊在脸上（雨伞曾犯）。
- 背景装饰（树/云）的 x 位置要避开角色与飞行物通道，先算角色占位再摆装饰。
- 飞行物保持可读形状：飞盘用近水平椭圆 + 小幅摆动旋转，不要整圈旋转成竖条。
- 四足动物（狗）与长颈龙等自定义造型直接在各 kit 内用 `ctx` 路径 + `Art.limb/circle/rrect` 组合，保持扁平单色 + 深色描边点缀的统一语言。

---

## 9. 音频合成（`base.js`）

### 9.1 `makeWav(freq, durSec, vol, type, freq2)`

22050Hz 单声道 16bit WAV，返回 `ArrayBuffer`。类型：

| type | 波形 | 包络 |
|---|---|---|
| `square`（默认） | 方波 | 首尾 20% 淡入淡出 |
| `triangle` | 三角波 | 同上 |
| `sawtooth` | 锯齿 | 同上 |
| `noise` | 白噪（固定种子 LCG） | 4ms 起音 + `exp(-4t/dur)` |
| `sweep` | 正弦扫频 `freq→freq2` | 同 noise |
| `click` | 基音+2.02 倍泛音，`exp(-105t)` | 同 noise |
| `note` | 三角基音 + 0.28×八度正弦，`exp(-3t)` | 同 noise |

`note` 的实际听感时长由内部 `exp(-3t)` 与外层 `exp(-4t/dur)` 共同决定：`dur 0.60` 时约响 0.3s。**改 `dur` 会同时改外层包络**，调旋律音色时两者一起看。

### 9.2 现有音效名（`SFX_DEFS`）

`tick tickGo whoosh zip ding flag pop gun stomp whistle sing kick hat chomp bark splash pa pi pu pe po`，外加旋律音 `n0~n12`。

语义约定：`tick/tickGo` 倒计时；`whoosh` 物件飞来/起势；`zip` 命中/收伞；`ding` PERFECT 追加；`flag` 失误；`kick/hat` 鼓；`pa pi pu pe po` 跳圈圈口号；`chomp/bark/splash` 动作音。

### 9.3 旋律音阶 `n0~n12`（C4 起）

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 音 | C4 | D4 | E4 | F4 | G4 | A4 | B4 | C5 | D5 | E5 | F5 | G5 | A5 |
| Hz | 261.63 | 293.66 | 329.63 | 349.23 | 392 | 440 | 493.88 | 523.25 | 587.33 | 659.25 | 698.46 | 783.99 | 880 |

### 9.4 加新音效

在 `SFX_DEFS` 加一行 `{freq, freq2?, dur, vol, type}` 即可：`initAudio` 自动合成、浏览器 shim 自动池化、`playSfx('新名')` 直接可用。**不要**在 kit 里自建 AudioContext 或引外部音频文件。

---

## 10. 存档 / 菜单 / 养成

### 10.1 `js/common/save.js`

- 键 `rh_groove_v1`（对应 80 关结构的存档空间）。
- `data = { unlocked:1, best:{}, rankPoints:0, world:1, muted:false }`；`best[id] = {score, maxCombo, rating}`。
- `load()` 合并本地存档并夹取 `world ∈ [1, WORLD_COUNT]`；`persist()` 写回。
- `pointsFor(res) = max(0, perfect*3 + good*1 - miss*2 + floor(maxCombo/4))`。
- `recordResult(id, index, res)`：更新 best（分取高、连击取高）、累加节奏点、`res.pass && index >= unlocked` 时 `unlocked = index+1`、persist；返回获得点数。
- 段位 `RANKS`：新手 0 / 学徒 400 / 熟手 1200 / 高手 2400 / 大师 4000 / 节奏之星 6000；`rankInfo()` 给当前段、下一段与进度百分比。

### 10.2 `js/scenes/menu.js`

- `Menu = {world, cards, chips}`；`onEnter` 读 `Save.data.world` 并 `rebuild()`。
- `chips`：16 个组号按钮（`y = H*0.235`）；当前组红底、全组通关绿底、其余白底。点击 `setWorld(w)` 会 persist。
- `cards`：当前组 5 张（`cardRect(stage)`：左右 margin `W*0.05`、顶 `H*0.36`、高 `H*0.55`）。
  - `ready = unlocked && lv.impl` → 白卡 + 图标 + 编号 + 中文名 + 英文名 + 三星（按 best.rating：完美 3 / 合格 2 / 其余 1）+ 右上角最高分。
  - 未解锁 → 灰卡 + "未解锁" + 锁形。
  - 已解锁但无 impl → 灰卡 + "制作中"。
- 点击卡片仅当 `ready` 才 `Scene.set('level', id)`。
- `drawIcon(lv,x,y,s)`：switch id 画原创小图标；新关加 case，未加走默认 ♪ / REMIX 星形。
- 顶部标题"奇迹之星 · 节奏乐园" + 副标题；右上段位条 + 喇叭静音；底部"已通关 x / 80 · 通过一关解锁下一关 · 点上方数字切换组"。

---

## 11. 80 关机制蓝皮书

标注约定：【确认】= 有攻略来源；【推断】= 由机制合理推导的实现映射；【需确认】= 来源冲突或缺失，落地前按 §17 核实。

### 11.1 基础 30 关

**W1（已落地，作参照）**
- 跳圈圈 Hoop Trundling【确认】：一排人轮喊 ぱ・ぴ・ぷ・ぺ，轮到你喊 ぽ 的那拍跳起钻圈。实现：5 拍一循环，cue 在第 5 拍；NPC 按拍喊口号音。
- 雨伞 Brolly Good Show【确认】：拍点按住开伞、拍点松手收伞，两个时机都判。实现：`hold`，dur 2~3 拍；NPC 提前一拍开/收。
- 飞盘 Disc Dog【确认】：你是狗，接飞盘。实现：扔盘声起算飞 2 拍，到点 `tap` 跳接。
- 那个的饵食 Feeding the Beast【确认】：长颈龙吃花，人声曲带反拍。实现：cue 落在 x.5 反拍，鼓走正拍作干扰。

**W2**
- 呱呱火箭 Ribbit Rocket【确认】：青蛙落到荷叶上时按拍把它弹上天；看上方落蛙、背景元素按拍点头。实现映射【推断】：落蛙触叶瞬间 `tap` 发射。
- 飞车特技 Stop N Go N Stop【确认】：三辆跑车；听"プップー"喇叭→**下一拍**刹车；听"dink,dink,3,2,1"倒数→归零踩油门。倒数归 0 还是 1 存在来源冲突【需确认】。实现映射：喇叭后 1 拍 `tap`（刹车），倒数末 `tap`（油门）；纯音频 cue + 1 拍延迟是核心。
- 跨栏 Hop N Slide【确认】：听"hop, step, JUMP"→第三音跳；听"sli-ding-GOO"→グー 滑铲。实现映射【推断】：跳 `tap`、滑铲 `hold`（dur 1 拍）；中段有" glitch "加速干扰，靠耳朵。
- 捏捏研究室 Pop, Don't Drop【确认】：本生灯上气泡膨胀的声音**就是**要复制的节奏（如 pop,pop,休,pop,长pop）；记住"YES"节奏型照拍捏爆。实现映射：先播放示范序列（NPC/音），再玩家复述 `tap`/`hold` 序列。

**W3**
- 食材准备 Slice N Dice Kitchen【确认】：接飞来的蔬菜切掉；厨师点头=拍；不同菜不同音色；黄菜（西兰花三连）后接快速"パパパン"双点。实现映射：菜到刀位 `tap`；黄菜后 0.5 拍间隔双 `tap`。
- 哈湫月亮 Sneezy Moon【确认】：月亮打喷嚏时冲刺穿过；长"へーーっくしょん！"与短"へっくしょん！"对应不同冲刺时机。长短与按键的具体映射【需确认】。
- 三只螃蟹 Crab Snacks【确认】：三蟹传埋沙食物；按**左右两键**（双钳）；复制同伴传递的节奏。单键端实现映射【推断】：一次 `tap` 代表双钳同按，节奏型照抄同伴。
- 滚滚行进 Hop, Stop N Roll【确认】：猫偶默认**每拍**前跳；头猫特殊信号→改前滚翻（占 1 拍）。实现映射：每拍 `tap`；信号拍改 `hold`（滚翻）或换 tag 的 `tap`【推断】。

**W4**
- 苹果肌 Fruit Flex【确认】：举重者绷二头肌弹走苹果/柠檬；看海鸥或肩膀起伏找拍；**柠檬来得更早**，别被带乱。实现映射：苹果正拍 `tap`、柠檬提前半拍 `tap`。
- 对话 Alien Alphabet【确认】：与外星人节奏对话；记住每种呼叫的应答节奏型并按拍复述（多步序列）。实现映射：呼叫序列播放后玩家复述 `tap` 序列。
- 回收 Can Do【确认】：巨锤压罐。**红罐**：beep,beep 后第 3 拍起按住（长动作）；**蓝罐**：beep,休,beep,休——等第二个休结束再按住。实现映射：两种 `hold`，起始拍不同。
- 舞者 Backup Spotlight【确认】：偶像伴舞；每拍基础步；特定人声 cue→换方向+耸肩。曲《踊ればDance!》。实现映射：每拍 `tap`；cue 拍换 tag（方向）`tap`。

**W5**
- 捕虫 Flutter Speed【确认】：挥网；粉蝶在第 3 声"meep"/第 3 次振翅顶点；蚱蜢在第 4 拍（跃过头顶时）。实现映射：蝶 3 拍 `tap`、蚱蜢 4 拍 `tap`。
- 雷云 Lightning Bolting【确认】：按拍瞬移躲雷；音频 cue + 画面告知连击次数；之后**每拍**按。实现映射：示警后连续每拍 `tap`。
- 轻轻接住 Yum-Bot Simulator【确认】：机器人；好布丁 cue + 两声 beep→约 2 拍后轻放传送带；坏家伙"イヤ～ン" cue + 两声 beep→1 拍后激光眼击落。实现映射：好=2 拍后 `tap`（轻放），坏=1 拍后 `tap`（激光），靠 cue 音分辨。
- 雨刷 Wiper Boss（欧版 Wiper Bosses）【确认】：贴挡风玻璃跳雨刷；听指示灯/喇叭节奏，几拍后雨刷扫来时**复述该节奏**。实现映射：先听后复述的 `tap` 序列。

**W6**
- 射门练习 Soccer Dreams（欧版 Football Dreams）【确认】：黑白球=直接凌空射；粉黑球=停胸+射门两步。实现映射：黑白 1 `tap`；粉黑 2 `tap`（间隔 1 拍）；忽略干扰物。
- 洗地刷 Sweeper Star【确认】：乐队 MV 里每拍刷地；听"GO"→停 1 拍；听"SPIN"→旋转定格。实现映射：每拍 `tap`；GO 拍跳过（dont 语义或空拍），SPIN `hold`【推断】。
- THE A A for Effort【确认】：字母飞过；字母 **A** 到判定位时按；TEA 慢 / SODA 中 / COCOA 快。实现映射：词内 A 位置 `tap`，词速=曲速段。
- 武士 Spirit Slasher【确认】：按节奏斩幽灵；粉鬼单斩、粉+蓝双鬼另一种斩法（靠音频 cue 分辨）；别用眼睛追。实现映射：单鬼 1 `tap`、双鬼 2 `tap` 或 `hold`【推断】。

**W9 / W10 / W11 / W12 / W13 / W14 的新基础关**
- 抓住木棍 Quick Hands【确认】：接抛来的木棍；音频 cue 告知 1 根还是多根；画面数字=按拍连按次数；cue 可能略偏拍。实现映射：按数字 n 做 n 次等间隔 `tap`。
- 与PET跳绳 Soda Hop【确认】：跟 PET 瓶教练跳绳；**几乎每拍不停**按；cue→双跳（快速双击）。实现映射：每拍 `tap`；cue 拍改 0.5 拍间隔双 `tap`。
- 守护者 Space Sentry【确认】：回旋镖打陨石；听"オイ・オイ"呼叫，在"エイ・ヤッ"的"エイ"处掷；眼睛确认哪种陨石配哪种呼叫。实现映射：呼叫后固定拍 `tap`。
- 打拍子 High-Five Fever【确认】：每拍拍手/击掌；cue 令停→下一拍停；cue 令三连→1 拍内 3 拍再恢复；分辨"1,2,3"与"3,2,1"呼叫。实现映射：每拍 `tap`；停拍 dont；三连 1/3 拍间隔 3 `tap`。
- 屈伸菌 Germ Aerobics【确认】：细菌屈伸体操；两种人声 cue = 快/慢；**慢模式中间空一拍呼吸**。按下/松手语义【需确认】（推断：按下=下屈、松手=起身，即 `hold`）。
- 候鸟 Synchro Wings【确认】：模仿头鸟振翅——记住速度/停顿/起停，**下一拍起**逐拍复述。【确认】快振翅=轻点；由此推断慢振翅为 `hold`【推断】。

### 11.2 「2」变奏差异

| 变奏 | 差异 | 来源 |
|---|---|---|
| 飞车特技2 | 判定更严 + 天黑段（视觉减弱、更靠听） | 【确认】 |
| 雨伞2 | 快慢歌交替，慢段要稳 | 【确认】 |
| 苹果肌2 | 柠檬更多 | 【确认】 |
| 滚滚行进2 | 滚翻信号更密 | 【推断】 |
| 轻轻接住2 | 快速区 | 【确认】 |
| 哈湫月亮2 | 连续喷嚏段 | 【确认】 |
| 呱呱火箭2 | 落蛙更密 | 【推断】 |
| 对话2 | 新增一种应答模式 | 【确认】 |
| 跳圈圈2 | 口号更快、圈更密 | 【推断】 |
| 舞者2 | 加定格 pose | 【确认】 |
| 捕虫2 | 蜻蜓：冲到面前停住后数 4 拍再挥网 | 【确认】 |
| 洗地刷2 | 停与转更频繁 | 【推断】 |
| 跨栏2 | 中段加速干扰 | 【推断】 |
| 雷云2 | 半拍一次闪避 | 【确认】 |
| 射门练习2 | 黄黑球=头球→倒钩→射门 3 连 | 【确认】 |
| 飞盘2 | 飞盘更密、节奏变化 | 【推断】 |
| 三只螃蟹2 | 蚕豆只需单钳；中蟹被挡住也要传 | 【确认】 |
| 抓抓木棍2 | 新连续抓，听挂声区分 | 【确认】 |
| 武士2 | 连斩 + 左右镜像 | 【确认】 |
| 雨刷2 | 左右交替跳 | 【确认】 |
| 回收2 | 红蓝罐交替更快 | 【推断】 |
| 与PET跳绳2 | 更快；看教练动作找回节奏 | 【确认】 |
| THE A2 | 新增 3 字与 5 字词 | 【确认】 |
| 屈伸菌2 | 快速动作固定 3 次 | 【确认】 |
| 守护者2 | 第三种呼叫、更快 | 【确认】 |
| 食材准备2 | 三连更多 | 【确认】 |
| 捏捏研究室2 | 蓝泡插入序列（蓝泡规则【需确认】） | 【确认存在】 |
| 那个的饵食2 | 反拍更密 | 【推断】 |
| 打拍子2 | 新定格 pose | 【确认】 |
| 候鸟2 | 快速振翅改轻点 | 【确认】 |

变奏实现方式：复制原 kit 为 `KitXxx2`（或同文件内导出第二个 kit），改 `bpm`/`pattern`/`song` 与差异点；**复用原 kit 的 draw 与造型函数**（把 draw 提为共享函数或让 2 代 kit `Object.assign({}, KitXxx, {…覆盖})`）。判定窗口整体收紧一档（如 0.09→0.075）。

### 11.3 REMIX 1~15

第 N 组 REMIX = 该组 4 个 kit 按关卡顺序串接（`makeRemix`）。已落地：REMIX 1 = hoop→umbrella→frisbee→dino。

### 11.4 REMIX 16~20

全游戏总混演（设计决定）：每段从已落地 kit 中抽 4~6 个、覆盖不同节奏型家族（每拍型 / 复述型 / 反拍型 / hold 型 / dont 型），曲速逐段抬升；段间仍 2 拍换气、连击跨段。官方段组成【需确认】，落地时以官方视频为准替换段选。

---

## 12. 标准开发流程

### 12.1 新增一个基础关

1. 读 §11 对应机制；有【需确认】先按 §17 核实。
2. 写 `js/games/<id>.js`（§7 骨架），谱面/旋律/鼓点/造型一次到位。
3. 同步 `game.js` + `web/boot.js` 加载项。
4. 可选：菜单 `drawIcon` 加 case。
5. 本地验证：`node tools/serve.js`（另开终端）→ `node tools/verify.js <id>` → 全 PERFECT、0 报错；`node tools/snap.js <id> <id>:play` 目检造型。
6. 提交（独立一次提交，便于回退）→ 推送 → 线上核对（§14）。
7. 微信端由用户拉取后在开发者工具验证；agent 本机无法跑微信端，涉及真机取证时先推送诊断提交再请用户回传日志。

### 12.2 新增变奏 / REMIX

- 变奏：按 §11.2 差异覆盖原 kit；文件名 `<id>2.js`，导出 `KitXxx2` 并挂 `getLevel('<id>2').impl`。
- REMIX：`js/games/remixN.js` 一行 `makeRemix({kits:[…]})`；加载序放在所用 kit 之后。
- 验证时 REMIX 用 `node tools/verify.js remixN`：harness 读 `S` 代理（含 `hold`），跨段自动演奏应整段全 PERFECT。

### 12.3 回退

每个方案独立提交。回退到上一方案：`git revert <sha>`（保留历史）或 `git reset --hard <上一sha>`（仅本地未推送时）。推送过的回退优先 revert。

---

## 13. 验收清单

自动（`tools/verify.js`）：
- [ ] 每个目标关 `result.rating === '完美演出'`、`miss === 0`（自动演奏窗口 `[t-0.01, t+0.06]` 落在 perfectWin 内）
- [ ] `errors.length === 0`（Runtime.exceptionThrown + console.error 全收集）
- [ ] 真实点击 `btnGo` 后 `phase === 'playing'`（验证 UI 命中路径）
- [ ] `save.unlocked` 随通关递增、`best` 写入、`worldAfterChip === 2`（组切换）
- [ ] REMIX 整段一次结算、`maxCombo` 跨段延续

目检（`tools/snap.js` + 截图）：
- [ ] idle：标题/提示/开始按钮齐全，角色比例正常、无遮挡糊脸
- [ ] play：cue 物件可读、NPC 示范动作清楚、命中/失误反馈可见
- [ ] 结算：评级/三计数/最高连击/得分/节奏点齐全
- [ ] 菜单：16 组号、5 卡片、星级、段位条、静音、底部计数

线上（推送后）：
- [ ] `curl …/web/boot.js | grep -o "v=[a-f0-9]*"` 等于本次提交短 sha
- [ ] 新增 js 文件全部 200
- [ ] `RR_URL=<线上>/web/index.html node tools/verify.js <id>` 通过、0 报错

---

## 14. 提交与部署约定

- **改完就推送**：本项目约定每轮改动本地验证通过后直接 `git commit` + `git push origin master`，随后核对 Pages 生效，不等单独指令。
- 分步提交：一个关卡 / 一个方案一次提交；提交说明写清变更与当前可访问状态。
- 部署：`.github/workflows/deploy-web.yml` 在 push master 时组装 `site/{index.html, web/, js/}`，并给 `wx-shim.js`、`boot.js`、`FILES` 里所有 `../js/*.js` 追加 `?v=<短sha>` 防缓存。**新增 js 文件无需改 workflow**（`cp -r js` 全量拷贝）。
- 核对：Actions run 状态 success → 线上 `boot.js` 的 `v=` 等于本次 sha → 新文件 200 → headless 冒烟（§13）。
- 微信端：用户拉取远端提交后在开发者工具编译验证；agent 不声称微信端已验证。

---

## 15. 已知坑与历史决策

1. **版本纠正**：奇迹之星 = Groove（Switch 2026）。早期按 DS/Wii 旧作做的 8 关（karate/clappy/spirits/tweezers/glee/fillbots/lockstep/munchy）已删除，git 历史可查；关卡表以 Groove 80 关为准。
2. **存档键** `rh_groove_v1` 对应 80 关结构；段位阈值按 80 关规模重设。
3. `Art.person` 的 `s` 是全身高；早期误当头的半径导致小人过小。
4. `rh.onEnter` 必须调 `O.onStart(S)` 初始化 runtime，否则 idle 首帧 draw 崩。
5. `makeRemix` 的 `S` 代理必须含 `hold`；漏掉会导致 hold 段自动演奏不松手、整段 MISS。
6. `makeRemix` 结束后 `cur` 越界；统一 `curObj()` 夹取，否则 render 抛 TypeError。
7. `note` 音色双重衰减：内部 `exp(-3t)` × 外层 `exp(-4t/dur)`；`dur 0.60` 听感约 0.3s。
8. 音效名必须在 `SFX_DEFS`；`initAudio` 要传 `freq2` 否则扫频音失效。
9. harness 启动关卡用 `btnGo` 中心 `onInput`；关卡对象没有 `.start()`。
10. `onUpdate` 在 idle/finished 也调用；kit 内用 `playStart` 前先判 phase。
11. kit `draw` 内不要 `clearRect/setTransform`（core 已做）。
12. 双 loader（`game.js` / `web/boot.js`）必须同步，漏一端该端直接加载失败。
13. 收拢的伞/网等竖直手持物放头侧，避免糊脸；背景装饰避开角色占位。
14. `tools/serve.js` 端口 8124 被占会 EADDRINUSE；先确认旧服务进程再启（`netstat -ano | grep 8124`）。

---

## 16. 素材与合规

- 角色、场景、图标、旋律、鼓点、音效全部程序原创生成；仓库内无第三方图片/音频素材。
- 关卡名称与玩法机制参考原作公开攻略；**美术与音乐一律原创**，不提取、不临摹任天堂素材。
- 军装风格元素一律采用通用军装：素帽无帽徽，画面保持无国旗/军徽/领章肩章/旗帜文字等国家或军队标志（项目既有素材约束）。
- 攻略来源（机制考证用）：
  - Game8 日文攻略：https://game8.jp/rhythm-tengoku-ms/795085
  - Gamereactor 全 30 基础关攻略：https://www.gamereactor.eu/rhythm-paradise-groove-guide-how-to-perfect-all-30-base-solo-mini-games-1741843/
  - IGN Stage List：https://www.ign.com/wikis/rhythm-heaven-groove/Stage_List
  - IGN Flipside Stage List：https://www.ign.com/wikis/rhythm-heaven-groove/Flipside_Stage_List

---

## 17. 待确认资料汇总

落地对应关卡前逐项核实（方法：上述攻略页 + "Rhythm Heaven Groove ALL 80 Minigames" 全流程视频逐帧对照）：

1. 捏捏研究室2 蓝泡的操作规则（§11.2）。
2. 哈湫月亮 长/短喷嚏与冲刺按键时机的精确映射（§11.1 W3）。
3. 屈伸菌 按下/松手与屈/伸的对应语义（§11.1 W13）。
4. 候鸟 慢振翅是否为 hold、快振翅轻点的拍密度（§11.1 W14）。
5. 飞车特技 倒数归 0 还是归 1 踩油门（Game8 与 Gamereactor 表述冲突，§11.1 W2）。
6. REMIX 16~20 官方段组成（§11.4）。
7. 推断类变奏差异（滚滚行进2 / 呱呱火箭2 / 跳圈圈2 / 洗地刷2 / 跨栏2 / 飞盘2 / 回收2 / 那个的饵食2）的官方实际变化（§11.2）。
8. 单键端对"双钳同按"（三只螃蟹）与"左右交替跳"（雨刷2）的输入映射定案（§11.1 W3、§11.2）。