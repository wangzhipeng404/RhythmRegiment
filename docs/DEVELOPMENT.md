# 节奏天团 —— 开发文档

面向接手开发的工程师 / coding agent。本文档自包含：读完即可在不追加提问的情况下新增关卡、变奏版与 REMIX，并完成本地验证、提交、部署与线上核对。

- 仓库：`RhythmRegiment`（GitHub `wangzhipeng404/RhythmRegiment`，分支 `master`）
- 线上：https://wangzhipeng404.github.io/RhythmRegiment/
- 复刻对象：《节奏天国 Groove》（Rhythm Heaven Groove / Rhythm Paradise Groove，Switch，2026-07-02）单人模式 80 关
- 素材原则：旋律、鼓点、音效基本由程序合成（例外：`hoop` 1-1 使用原版纯伴奏 `hoop_bgm2.mp3` + 10 个原版 SE (`se_*.wav`) 调度，`hoop2` 使用原版曲 BGM `hoop_bgm2.mp3`，见 §9.5），玩法机制与关卡名称参考原作攻略；图片素材有两类，均取自原版（`out_png` 图集 / 截图）裁切压缩：① `assets/comics/` 下 37 组 × 4 格四格漫画（440×264 JPG），用于各关待机界面的翻页"说明书"卡片（`js/core/rh.js` 的 `drawComic`，由 `Art.image` 懒加载）；② `assets/scenes/<关卡id>/` 各关舞台与角色立绘（bg 大图存 JPG、立绘 PNG 量化到 128 色），由该关 `js/games/<id>.js` 用 `Art.image` 直接绘制——**从第 1 关起逐组用原版素材重做**，未重做的关卡沿用程序绘制粗墨线卡通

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

`index.js` 中每行结构为 `[组, 关, id, 中文名, 英文名, 玩法一句话]`，派生出 `{world, stage, id, name, en, desc, index, remix, impl}`。`index = (world-1)*5 + stage`（1-based，用于解锁）。`remix = (stage === 5) || id 以 remix 开头`（含第 16 组的 remix16~20）。

### 1.3 实现进度

**80 关全部完成并可玩**：30 个基础关 + 30 个「2」变奏关 + 20 个 REMIX，均已通过 `tools/verify.js` 自动验收（全「完美演出」、0 MISS、0 报错）。菜单 `drawIcon` 覆盖全部 30 个基础关图标，变奏关复用原版图标并叠加紫色「2」角标，REMIX 统一画紫色五角星。选关界面保留"制作中/未解锁"兜底显示，当前无关卡命中。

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

`tools/verify.js` 与 `tools/snap.js` 依赖本机 Chrome（默认路径 `C:/Program Files/Google/Chrome/Application/chrome.exe`，可用环境变量 `CHROME_PATH` 覆盖），通过 CDP 驱动 headless Chrome，**真实鼠标点击**右下角"开始"按钮，再按 cue 时刻自动演奏。截图与 Chrome profile 落在 `tools/shots/`、`tools/.chrome-*/`（已 gitignore）。`verify.js` 支持并发与留档环境变量：`RR_PORT`（CDP 端口，默认 9333）、`RR_PROFILE`（profile 目录，默认 `.chrome-verify`）、`RR_TAG`（截图文件名后缀）、`RR_LOG`（最终 JSON 另存路径），分块并行验收 80 关时使用（如 `RR_PORT=9341 RR_PROFILE=.chrome-vA RR_TAG=-A RR_LOG=... node tools/verify.js ...`）；脚本启动等待最长 90 秒，兼容线上（GitHub Pages）逐脚本加载较慢的情况。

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
│   ├── games/<基础关>.js     // 30 个基础关 kit：hoop / umbrella / frisbee / dino / frogrocket / stuntbike / hurdle / pinchlab / kitchen / sneezymoon / crabs / rollmarch / cheek / dialogue / recycle / dancer / bugcatch / thunder / softcatch / wiper / shoot / scrub / thea / samurai / grabstick / petrope / guardian / beatkeep / flexgerm / migratory
│   ├── games/<基础关>2.js    // 30 个「2」变奏关，复用原版 kit 并覆盖差异
│   ├── games/remix1.js … remix20.js // 20 个 REMIX（makeRemix；remix16~20 用 bars:4）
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
| `createInnerAudioContext` | `HTMLAudioElement` 包装（`src/play/stop/volume/onError`）；`src` 为工程内音频路径（`.mp3/.m4a/.ogg/.wav`）时映射 `../<val>` 并预载，`play()` 同源不重设 `src` |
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
| `drums` | `null` | `{b:小节内拍, s:'kick'\|'hat'\|'snare'\|'shaker'}`，每 4 拍循环铺到曲尾 |
| `accomp` | true | 有 `song` 时自动叠加 C–G–Am–F 和弦/贝斯/军鼓/沙锤伴奏；设 `false` 关闭 |
| `readyBeats` | 4 | 开始后预备拍数（倒计时 4→3→2→GO!） |
| `countLead` | 0.6 | 点开始到倒计时起点的秒数 |
| `noSave` | false | true 时结算不写存档（REMIX 分段用） |
| `score` | `{perfect:30, good:12}` | 单 cue 基础分 |
| `comboMults` | `[{8,1.5},{16,2},{24,3}]` | 连击倍率台阶 |
| `hint` | true | 预留 |
| 钩子 | null | 见 §5.3 |

已实现字段：`beatRange:[from,to]` —— 只保留该拍区间内的 cue 并整体平移到 0 拍起，`song`/`drums` 同步截取，超出区间的 hold `dur` 会截断；供 REMIX 的 4 小节片段轮换使用（见 §6、§11.0）。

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
`btnBack` 左上"‹ 选关"；`btnStart = globalThis.btnGo`。非 playing 阶段 `onInput` 走 UI：命中 back 回菜单、命中 start 开局/重开。**演奏期操作按钮**：仅含 `hold` 的双键关在左右下角显示与开始按钮同尺寸的按钮（`padL/padR`，左=镜像、右=原 `btnGo` 位置；含 10px 容错命中区）——含 hold 关为「按住」，tap+hold 混合关左「按住」（蓝色）右「点按」（橙色）；**单键关（pattern 无 hold，只有 tap/dont）自动隐藏左右按钮**（也可用 `O.noPads` 强制隐藏），点屏幕任意处即可；按下下沉 + 扩散圈，长按显示「按住中」与进度条，跟拍轻闪；倒计时与开演后 1.8s 在中间显示操作提示胶囊（点按/按住/忍住别点 · 也可点击屏幕任意处）。整屏任意位置点击依然有效，`S._padSide/_padDown/_padFlash/_padFlashSide` 仅作按钮视觉反馈，不影响判定。core 自绘全套卡通 UI——顶部暗幕 + 关卡徽章 + 脉动描边标题 + 玻璃说明卡 + 发光开始按钮（idle）、放射光环大数字倒计时、右上玻璃计分板 + 连击胶囊（连击提升时弹跳变金）、放大弹跳的判定闪字、金色缎带横幅、底部操作按钮与提示、旋转光芒 + 倾斜评级横幅 + 三星 + 数据面板 + 重试按钮（结算）——**kit 只画场景**。

---

## 6. REMIX 内核 `makeRemix(opts)`（`js/core/remix.js`）

```js
lv.impl = makeRemix({
  id: 'remixN', title: 'REMIX N',
  subtitle: ['甲 → 乙 → 丙 → 丁', '四段连演，段间两拍换气，连击跨段延续'],
  kits: [KitA, KitB, KitC, KitD],
  // 可选片段轮换参数：
  // bars: 4       每段只取该 kit 的 bars 小节（16 拍）片段
  // loops: n      逐周轮换全部 kit，第 w 周取第 w 个片段
  // speedUpLastLoop: true  最后一整周 bpm × 1.12
  // speedRamp: 0.01        逐段抬速（第 k 段 bpm × (1 + speedRamp × k)，k 从 0 起）
});
```

- 每个 kit 被 `makeRH(Object.assign({}, kit, {id, noSave:true, readyBeats:2, countLead:0, title, subtitle}))` 包成分段；**kit 本身零修改**，单关与 REMIX 复用同一份美术/逻辑/谱面。
- 片段轮换通过给每个 kit 加 `beatRange:[l*len,(l+1)*len]`（`len = bars*4`）实现；`speedRamp` 按段序号线性抬速。
- `segTitles` 取自各 kit 的 `title`，换气倒计时期间在顶部画紫色胶囊"第 k/n 段 · 关名"（`n = objs.length`）。
- 段间：上一段收尾（`noSave` 短留白）→ `advance()` 累加 stats/score、带走 `combo` 与 `maxCombo` → 下一段 `start()`（2 拍换气）。
- 整段结束 `finish()`：用同一评级公式重算总评级，写入**末段** `S.stats/_score/maxCombo/result/gain`，并只调一次 `Save.recordResult`；末段 `drawResult` 直接渲染总结果。
- 对外 `S` 是 getter 代理：`phase/cues/hold/stats/runtime/result/bpm/beatSec/combo`。**`hold` 必须暴露**（自动演奏与任何读 `S.hold` 的逻辑依赖它）。
- `cur` 在结束后会越界，内部统一用 `curObj()` 夹到末段；`update/onInput/onHoldEnd/render` 都走它。
- 返回 `{ S, objs, onEnter, onInput, onHoldEnd, update, render }`，与单关对象同形，菜单/主循环/harness 无差别对待。

REMIX 16~20 为全游戏总混演（已全部落地，见 §11.16）：REMIX 16 = 7 段、17 = 5 段、18 = 8 段、19 = 18 段、20 = 全部 30 个基础关原版逐段抬速（`speedRamp:0.01`），均使用 `bars:4` 片段轮换；REMIX 8 = 24 个基础关片段轮换；REMIX 10 = 4 关 × `loops:3` + `speedUpLastLoop`。REMIX 1~7、9、11~15 保持整关串接（4 段 × 整关）。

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
4. 判定窗口参考（已落地关）：hoop 212bpm `0.075/0.15/0.26`（严）；umbrella 100bpm `0.09/0.18/0.30`；frisbee 112bpm 与 dino 104bpm `0.085/0.17/0.28`。新关默认 `0.09/0.18/0.30`，靠听的关键关收紧到 `0.075~0.085`。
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

视觉基调：**粗墨线卡通**（ink `#23212b`）——所有实体形状带深色描边 + 顶部高光/底部暗面，人物为圆头圆身、点眼 + 腮红 + 鞋，靠近官方宣传图那种明快扁平卡通感（全部程序原创绘制）。

| 调用 | 说明 |
|---|---|
| `Art.circle(x,y,r,fill)` | 实心圆；纯色且 `r>=9` 时自动叠顶部高光/底部暗面并加墨线描边 |
| `Art.ball(x,y,r,fill,opt)` | 径向渐变球体 + 墨线 + 高光点 |
| `Art.ring(x,y,r,color,w)` | 描边圆 |
| `Art.rect(x,y,w,h,fill)` | 矩形 |
| `Art.rrect(x,y,w,h,r,fill)` | 圆角矩形；纯色且短边 `>=16` 时自动叠高光并加墨线描边 |
| `Art.limb(x,y,a,len,w,color)` | 圆头线段：从 (x,y) 沿**标准数学弧度** a 画 len 长 w 粗；`w>=7` 且纯色时先画更粗的墨线底描边 |
| `Art.face(x,y,r,mood,ink,opt)` | 脸：`happy/flat/ouch/sing`；点眼 + 眼神高光 + 腮红 + 眉 + 嘴；`opt.look` 控制瞳孔水平朝向；`ouch` 为 X 眼 + 汗滴 |
| `Art.person(x,y,s,opt)` | 卡通小人（默认带地影/腿/鞋/躯干/腰带/手臂+手/颈/耳/头/可选头发）；**(x,y)=脚底中心，s=全身高**；返回 `{hipY,shY,headCY,headR}` |
| `Art.backdrop(c1,c2,groundY,ground)` | 分层风景背景：天空渐变 + 光晕 + 星/日/云 + 两重远山 + 地面纹理（草/木/砖按颜色判定）+ 暗角；`groundY=null` 只画天空 |
| `Art.star(x,y,r,fill)` | 五角星（评级/装饰）；纯色 `r>=10` 加墨线 |
| `Art.rays(x,y,r1,r2,n,color,rot)` | 旋转放射光芒（结算/倒计时/菜单） |
| `Art.panel(x,y,w,h,r,fill,stroke)` | 圆角面板（玻璃卡片/胶囊/横幅），fill 可为渐变对象 |
| `Art.sparkle(x,y,r,color)` | 四角星闪光 |
| `Art.text(str,x,y,size,fill,opt)` | 描边立体字；`opt:{stroke,lw,shadow,shadowColor,align,baseline}`，fill 可为渐变对象 |
| `Art.mix / Art.shade / Art.lum` | 颜色混合 / 明暗调整 / 亮度计算 |

### 8.3 person 比例与角度约定

```
hipY = y - 0.42s   shY = y - 0.72s   headCY = y - 0.86s   headR = 0.16s（opt.headR 可改）
腿：从 hipY 沿 legL/legR 画 0.42s 长 0.10s 粗 + 鞋（颜色自动取躯干暗色）
躯干：rrect(x-0.145s, shY, 0.29s, hipY-shY+0.055s)（opt.belt 可加腰带横条）
臂：从肩部沿 armL/armR 画 0.32s 长 0.09s 粗 + 肤色圆手
opt: {body, head, mood, armL, armR, legL, legR, lean, headR, hair, hairSide, look, belt}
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

32000Hz 单声道 16bit WAV，返回 `ArrayBuffer`。类型：

| type | 波形 | 包络 |
|---|---|---|
| `square`（默认） | 方波 | 首尾 20% 淡入淡出 |
| `triangle` | 三角波 | 同上 |
| `sawtooth` | 锯齿 | 同上 |
| `noise` | 白噪（固定种子 LCG） | 4ms 起音 + `exp(-4t/dur)` |
| `sweep` | 正弦扫频 `freq→freq2` | 同 noise |
| `click` | 基音+2.02 倍泛音，`exp(-105t)` | 同 noise |
| `note` | 方波/三角混合拨弦：0.60 三角 + 0.20 锯齿 + 0.16 八度 + 0.08 低八度，轻颤音 `exp(-3.4t)` | 自带 |
| `pluck` | 同 `note`，衰减更快 `exp(-4.2t)` | 自带 |
| `bass` | 正弦 + 三角 + 二倍频 + `tanh` 饱和 | 自带（起音 8ms / `exp(-2.8t)`） |
| `chord` / `chordm` | 大三 / 小三和弦 + 八度，慢 LFO | 自带（起音 0.10s，尾 0.30s 释放） |
| `kick` | 下扫正弦（`48 + freq·e^-30t`）+ 噪声击点 | 自带 |
| `hat` | 一阶高通噪声 + 极快衰减 | 自带 |
| `snare` | 噪声 + 190Hz 鼓腔 | 自带 |
| `shaker` | 高通噪声 | 自带 |

### 9.2 现有音效名（`SFX_DEFS`）

`tick tickGo whoosh zip ding flag pop gun stomp whistle sing kick hat snare shaker chomp bark splash pa pi pu pe po`，另有动作/提示音（`boing horn dink hop step jump sli ding2 goo bub popS popL throwV chop sneezeL sneezeS bounce dig boss flex alien1~3 beep crush call meep flit net charge thunder beep2 yum nasty ...`）、旋律音 `n0~n12`、和弦伴奏 `bass0~3`（C2/G2/A2/F2）与 `pad0~3`（C3/G3/Am3/F3）。

语义约定：`tick/tickGo` 倒计时；`whoosh` 物件飞来/起势；`zip` 命中/收伞；`ding` PERFECT 追加；`flag` 失误；`kick/hat/snare/shaker` 鼓组；`bass*/pad*` 自动伴奏；`pa pi pu pe po` 跳圈圈口号；`chomp/bark/splash` 动作音。

**自动伴奏**：`makeRH` 在 `buildCues` 里对有 `song` 且未设 `accomp:false` 的关卡自动铺底——按小节循环 C–G–Am–F 进行，`pad`+`bass`（每小节 1、3 拍与 3.5 拍）+ `snare`（2、4 拍）+ `shaker`（八分反拍）；仅落在 `beatRange` 内，供 REMIX 片段轮换正确截取。

### 9.3 旋律音阶 `n0~n12`（C4 起）

| n | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 音 | C4 | D4 | E4 | F4 | G4 | A4 | B4 | C5 | D5 | E5 | F5 | G5 | A5 |
| Hz | 261.63 | 293.66 | 329.63 | 349.23 | 392 | 440 | 493.88 | 523.25 | 587.33 | 659.25 | 698.46 | 783.99 | 880 |

### 9.4 加新音效

在 `SFX_DEFS` 加一行 `{freq, freq2?, dur, vol, type}` 即可：`initAudio` 自动合成、浏览器 shim 自动池化、`playSfx('新名')` 直接可用。除 §9.5 的原版 BGM 特例外，**不要**在 kit 里自建 AudioContext 或引外部音频文件。

### 9.5 原版 BGM 与 SE（`hoop` 1-1 专用）

- **来源**：用 Eden 跑原版 Hoop Trundling，WASAPI 回环（Python `soundcard` loopback，48kHz 立体声）边录边用视觉检测（圈顶点越过玩家窗口坐标 x≈331）触发 `Space`，随后按实录拍网格自动按完全部 34 个「ぽ」全命中；录音同时收下原版 NPC 口拼音 / ぽ 音 / 命中音 / 整首配乐。
- **裁剪**：对录音音节起音做线性拟合得节拍网格（cue0 音频时刻 ≈18.688s、拍长 0.283019s，与 `bpm 212` 一致）；裁 [cue0−12 拍, cue0+330 拍+0.36s] → 97.15s，40ms 淡入 / 120ms 淡出，峰值归一到 0.92，ffmpeg `libmp3lame 96k 44.1k stereo` 输出 `assets/scenes/hoop/hoop_bgm.mp3`（≈1.17MB，随 `scn-hoop` 分包）。
- **hoop2 无口号版**：原版 9-1 伴奏与 1-1 同一首曲子、但没有口号/命中人声层；直接取原版曲 `sound/sm/showtime/t_wakuwaku.cwv`（RomFS，raw s16le 48k mono，即 1-1 实录去掉人声后的伴奏本体）做分频段互相关对齐：与 `hoop_bgm` 低波段（30–700Hz，包络）最优偏移 ≈35 拍、波形精修 475773 样本（9.9119s，高频段同偏移相关，确认同曲同拍网格）；从该样本起裁同长 4663321 样本（97.15s），同样 40ms 淡入 / 120ms 淡出、归一 0.92、同参数编码为 `assets/scenes/hoop/hoop_bgm2.mp3`（≈1.17MB，同 `scn-hoop` 分包）。音频 t=0 同样落在倒数起点（cue0 在 3.396s）。
- **1-1 声音（实测重做）**：`hoop_bgm.mp3` 经 NCC 验证含烘焙人声（原版全 perfect 实录：voice_pa r=.42、voice_hit r=.48、voice_po r=.40 等）；`hoop_bgm2.mp3` 为纯伴奏（所有人声模板 r≤.08）。因此 **1-1 改用纯伴奏 `hoop_bgm2.mp3` + 原版 SE 实时调度**（`O.origSe:true`，文件 `assets/scenes/hoop/se_*.wav`，48k mono 16bit，由原版实录逐声音模板互相关定位切出）：`seInit()` 在 `onStart` 建 7 个 `InnerAudioContext`（pa/pi/pu/pe/po/hit/touch）；`onUpdate` 每拍按相对各 cue 拍数触发 NPC 口拼音——`pa@−5 拍、pi@−4、pu@−3、pe@−2、po@−1（仅首句 cue0）`；`onHit` 播 `se_po`（原版玩家「ぽ」人声 voice_po_00，good/perfect 都发）；`onMiss` 自动漏拍（`t > c.t+goodWin`）播 `se_hit`（原版漏拍人声 voice_hit_00），手动抢拍（偏早）播 `se_touch`（voice_touch_00）。Eden 实机 29 cue 偏移扫描证实：原版 Play Normally 干净命中→voice_po_00、未按/晚按→voice_hit_00（拍点+0.02s）、贴拍/偏早→voice_touch_00，miss_hit/miss_touch 在正片无出现（`se_miss.wav`/`se_touch2.wav` 保留但不再入池）。BGM 仍在 `playStart − 4 拍 − 0.14s` 起播（音频 t=0 对齐 playStart−4 拍不变）。
- **接入**（`js/games/hoop.js`）：独立关卡 impl 用 `makeRH(Object.assign({}, KitHoop, { song: [], bgm: true, bgmSrc, origSe, ... }))`，不再产生合成 `songEv/drumEv`；`KitHoop.song` 原样保留给 REMIX 合成用。`O.bgm` 为真时：`onStart` 停旧 BGM 并重置 `runtime.bgmOn`；`onUpdate` 在 `t >= playStart − 4 拍 − 0.14s` 调 `wx.createInnerAudioContext().play()` 只播一遍（`BGM_EARLY=0.14` 抵消起播延迟）；非 `origSe` 时沿用旧路径（`hoop2`：不播合成 NPC/命中音，`flag` 保留）。`globalThis.__bgmStop` 注册为停播函数，`base.js` 的 `Scene.set` 开头统一调用（切关/回菜单停播）。音频路径由 `O.bgmSrc` 指定（`src = O.bgmSrc || hoop_bgm.mp3`）：`hoop` 传 `hoop_bgm2.mp3`，`hoop2` 传 `hoop_bgm2.mp3`。
- **范围**：`hoop`（1-1）用 `hoop_bgm2.mp3` + `origSe` SE 池；`hoop2`（9-1）用 `hoop_bgm2.mp3`（`song: []` + `bgm: true` + `bgmSrc`，NPC 本就 `muteNpc`，`onHit` 不播合成 `po/ding`，`flag` 保留）；REMIX 复用 `KitHoop/KitHoop2` 的合成 `song` 不受影响。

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
- `chips`：16 个组号按钮（`y = H*0.235`）；当前组橙色渐变、全组通关绿色渐变、其余米色，均带墨线描边。
- `cards`：当前组 5 张（`cardRect(stage)`：左右 margin `W*0.05`、顶 `H*0.36`、高 `H*0.55`）。
  - `ready = unlocked && lv.impl` → 米色渐变卡 + 顶部色条 + 图标圆底 + 编号 + 中文名 + 英文名 + 三星（按 best.rating：完美 3 / 合格 2 / 其余 1）+ 右上角最高分胶囊；REMIX 卡为紫色调。
  - 未解锁 → 灰卡 + "未解锁" + 锁形。
  - 已解锁但无 impl → 灰卡 + "制作中"。
- 菜单背景：暖色渐变 + 旋转放射光 + 彩色点弧 + 漂浮音符（`nowSec()` 驱动漂移/倾斜）。
- 点击卡片仅当 `ready` 才 `Scene.set('level', id)`。
- `drawIcon(lv,x,y,s)`：switch id 画原创小图标；新关加 case，未加走默认 ♪ / REMIX 星形。
- 顶部左对齐渐变大标题"节奏天团" + 深色胶囊副标题；右上段位卡（段位/节奏点/绿色进度条）；底部深色胶囊"已通关 x / 80 · 通过一关解锁下一关 · 点上方数字切换组"。

---

## 11. 逐关实施规格（80 关）

本节是**每一关的施工图**：玩法（玩家看到/听到什么、何时按键）+ 要做什么（谱面、画面、音频、hook、接线、验收）。
按组排列，组内按关卡顺序。已落地的第 1 组给出真实参数作参照；其余 75 关给出可直接照做的规格。

标注约定：【确认】= 有攻略来源（§16）；【推断】= 由机制合理推导的实现映射；【需确认】= 来源冲突或缺失，落地前按 §17 核实。

### 11.0 通用约定（每关都适用，后文不再重复）

**单键映射**（原作 = A 键 + 方向键，部分关需长按；本项目 = 单触点）：

| 原作操作 | 本项目表达 |
|---|---|
| A 单按 | `kind:'tap'` |
| A 长按 | `kind:'hold'`（按下判一次、松手判一次） |
| 忍住不按 | `kind:'dont'` |
| 左右两键同按（双钳/双手击掌） | 一次 `tap`，画面两只手/钳同时动 |
| 左右交替 | `tap` + `tag:'L'/'R'`，画面换方向 |
| A 与 ▼ 两种输入（开伞/收伞） | `hold` 的按下=开、松手=收 |
| 方向键选择 | 用 `tag` 区分，单触点仍只判时机 |

**判定窗口三档**（秒，原作未公开数值，本项目自定）：
- 宽（やさしい/教学关）：`perfectWin 0.10, goodWin 0.20, missReach 0.32`
- 标准（普通）：`perfectWin 0.085, goodWin 0.17, missReach 0.28`
- 严（難しい/变奏/高速）：`perfectWin 0.07, goodWin 0.14, missReach 0.24`

**曲速档**：慢 96~108、中 112~124、快 128~140、超快 144+。变奏普遍比原版快一档。
**关长**：原版关 pattern 覆盖 32~40 拍（8~10 小节）；变奏 40~48 拍；每拍型密集关（滚滚行进/跳绳/打拍子）40 拍。
**cue 提前量 `pre`**：物件飞行/下落类 = 飞行拍数 × `60/bpm`；纯音频 cue 类 = 提示音到目标拍的拍数 × `60/bpm`；每拍型 = 0.5 拍。

**通用要做清单**（每关都执行）：
1. 新建 `js/games/<id>.js`，IIFE 内构造 `P/SONG/DRUMS` 与造型函数，导出 `Kit<Id>`，末尾 `getLevel('<id>').impl = makeRH({...})`（骨架见 §7）。
2. 同步双 loader：`game.js` 的 require 列表 + `web/boot.js` 的 `FILES`，位置在所用 remix 之前（§3）。
3. `js/scenes/menu.js` 的 `drawIcon` 加该 id 的 case（原创小图标）。
4. 本地验证：`node tools/serve.js` → `node tools/verify.js <id>` 全 PERFECT、0 报错 → `node tools/snap.js <id> <id>:play` 目检造型。
5. 独立提交 → 推送 → 线上核对（§14）。微信端由用户拉取后在开发者工具验证。

**变奏（「2」关）通用做法**：新建 `<id>2.js`，`Object.assign({}, KitXxx, { bpm, pattern, song, drums, perfectWin, goodWin, missReach, title, subtitle })` 复用原版 draw 与造型函数；只覆盖差异点（见各条）。判定窗口整体收紧一档。

**REMIX 通用做法（片段轮换改造已落地）**：
- `makeRemix({id,title,subtitle,kits})` 支持任意段数、段间 2 拍换气、连击跨段、一次结算（§6）。
- 原作 REMIX 多为**每 4 小节轮换一段、循环数周**（リミックス10 实测 4 小节轮换 ×3 周 + 附加段，第 3 周加速），而非整关串接。
- 已实现：`makeRH` 支持 `opts.beatRange:[from,to]` 片段截取（pattern 平移、song/drums 同步截取、超界 hold 截断）；`makeRemix` 支持 `bars:4` / `loops:n` / `speedUpLastLoop:true` / `speedRamp`；段标题 pill 显示「第 k/n 段 · 关名」。
- 当前落地情况：REMIX 8（24 个基础关，`bars:4`）、REMIX 10（4 关 × `loops:3` + `speedUpLastLoop`）、REMIX 16~20（全部 `bars:4`，REMIX 20 另加 `speedRamp:0.01`）；REMIX 1~7、9、11~15 保持整关串接（4 段 × 整关），与原作的片段轮换差异登记于 §11.17。
- 时长控制：REMIX 8（24 段）/19（18 段）/20（30 段）必须用 4 小节片段，否则单关时长超过 10 分钟。

---

### 11.1 第 1 组（已落地，作参照）

#### 1-1 跳圈圈 Hoop Trundling · id `hoop`【已落地】
- 玩法【确认】：一排小人轮喊 ぱ・ぴ・ぷ・ぺ，轮到你喊 ぽ 的那拍跳起钻圈；圈从右往左滚，经过每人正好一拍。靠听不靠看。
- 实现参数：按原版 Eden 实录搬运谱面——`bpm 212`（基本拍 0.283s），**34 个 ぽ cue**（2026-12-19 重新测绘修正尾段：旧 33 cue 表在间奏后多幽灵 cue 284/302 缺 272/288/306），相邻 ぽ 间隔 `16,16,8,14,10,8,14,10,14,8,10,14,7,5,7,8,9,8,7,8,9,8,7,8,9,8,14,16,8,10,14,8,10` 拍（`CUES=8,24,40,48,62,72,80,94,104,118,126,136,150,157,162,169,177,186,194,201,209,218,226,233,241,250,258,272,288,296,306,320,328,338`，末句 338 拍 ≈95.7s，首个 cue 在第 8 拍），`pre 0.5`；窗口 0.075/0.15/0.26；每句旋律 `[0,2,4,5,7]` 从 cue 前 4 拍起跟 ぱぴぷぺぽ 上行（REMIX 仍用合成）。1-1 声音：纯伴奏 `hoop_bgm2.mp3` + 原版 SE 调度（`O.origSe`，ぱ−5拍/ぴ−4/ぷ−3/ぺ−2/ぽ−1仅首句；命中（good/perfect）播「ぽ」se_po；自动漏拍播 se_hit（原版漏拍声 voice_hit_00）；手动抢拍（偏早）播 se_touch，详见 §9.5）；`hoop2` 仍用旧路径。
- 画面（原版图集 `ring/type_00` + Eden 实录逐帧测量，2026-12-19 三次精修；测量视口 1706×960）：薄荷绿纵向渐变底 `bg_clean.jpg`（由 bg.jpg 干净列重建，1200×675，仅 cine 模式使用；旧静态细密棋盘 `bg.jpg` 仅 hoop2 非 cine 沿用）+ **动态透视地板**（2026-12-19 重做：原版背景为程序化绘制）：双灭点透视参数（归一化 W/H）`YH=0.75386, XA=0.02198, XB=1.25871, A1=0.715, A2=0.584`，`u=A1(x−XA)/(y−YH)+SU·tt, v=A2(x−XB)/(y−YH)+SV·tt`（`SU=0.762/s, SV=5.75/s`，实测流场 vx≈−800、vy≈−115 view px/s），亮格=`cos(πu)cos(πv)>0` 的两族晶胞（`(2m,2n)` 与 `(2m+1,2n+1)`，半宽 0.5）经逆映射 `den=U/A1−V/A2, dy=(XB−XA)/den, x=XB+V·dy/A2, y=YH+dy` 投成四边形；可见区为斜向河道带 `n=y/H−0.2577·x/W`（软边 [0.585,0.755]，宽 0.04 smoothstep）+ `y/H` 从 0.754 起 0.030 渐显 + 带内强度随 `p=(x/W+y/H)/2` 从 0.12→1 增强（上限 0.95）；亮格颜色纵向渐变 `0.74:(132,180,161) → 0.80:(147,199,179) → 0.90:(156,214,192) → 1.0:(161,222,199)`；每帧枚举约 2.7k 晶胞、按 alpha 分 10 桶合并 path 一次填充（每帧 ≤10 次 fill）；5 个白团子按透视排开（`XS=[0.185,0.269,0.386,0.552,0.828]`、`BW=[0.151,0.189,0.249,0.310,0.410]H`，白区宽实测 0.132/0.175/0.232/0.291/0.386H≈原版 0.136/0.176/0.233/0.289/0.385H；`CY=0.640H` 与原版外接框中心 0.639H 一致）；**跑动腿层**：`legs0..7.png`（8 姿态一周期，实录逐帧 fi=1663..1670 提取；自由运行每槽 1/30s、不锁拍：`pose=((floor(t*30)%8)+8)&7`，全体同步），腿贴地画在身体下层，身体按 `LEG_BOB=[0,0,−.00833,−.00833,0,0,−.00729,−.00729]`（H 比例，按 `bw/BW[4]` 缩放）随姿态起伏；`blob_body.png` 为静止脸身体，跳姿/受击覆盖绘制；跳跃曲线按原版量测：峰值 `LIFT=0.55×BW`、窗口 ±0.40 拍余弦 `cos(π·d/0.80)`，NPC 第 k 槽在圈序号 kk=k 时达顶点、表情 `blob_jump_pa/pi/pu/pe`（k=4/3/2/1），玩家按下即起跳 `blob_jump_po`；表情裁切三次精修：pe 吐舌（眼 (2752,555)/(2805,551) 口 (2709,583,145,60)）、ouch 受击眼口重裁（(3028,326)/(3087,320) 口 (3007,368,93,51)）；漏跳时你换 `blob_ouch2` 0.56s（判漏时刻起，止于约 cue+0.71s；原版反应 68.63→69.30 video s≈cue+0.02→cue+0.70）：**原地压扁变宽并下沉**（宽×1.10、高不变、下沉 0.0187H、中心 x 不变；原版实测白区顶 +18px、左缘 −7px、底 +8px），跑动腿留在地面按原循环继续迈步、不上跳/不右移；彩虹圈 `hoop.png` 轨迹用原版椭圆拟合 6 锚点（k=0..4 与入画锚 4.76）：`RX=[0.185,0.268,0.369,0.537,0.815,1.185]W`、`RY=[0.514,0.486,0.453,0.400,0.312,0.130]H`（环心 y）、`RH=[0.449,0.522,0.625,0.790,1.045,1.400]H`（竖径）、`RS=[0.973,0.940,0.886,0.794,0.645,0.500]`（宽/高比；分段线性、k<0 外推），绘制 `translate(cx,cy) → scale(sx,1) → rotate(1.40−0.238k)`（先横向压扁再恒定顺时针自旋，自旋相位与原版粉段角吻合）；**遮挡：先画阴影 → 爆闪 → 团子（由远到近 0→4）→ 所有圈（正常圈+漏跳红环），圈在团子之上、圈无地面阴影**；**命中无粒子特效**（旧版星屑 glow/star 已删）；**`You` 标签**中心 (0.198W, 0.8185H)、`bold H*0.030`；**1-1 原版演出时间轴**（2026-12-19 逐帧量测重做，`O.cine` + `O.cinePre` + `readyBeats:38.5`（38.5 拍前奏 ≈10.90s）+ `countLead:0`；`cinePre` 时 rh 隐藏倒数/HUD/操作盘、仅 playStart 前 4 拍淡入操作提示，`hoop2` 不启用 cine 沿用旧演出）：设 `u=t−playStart`，绘制顺序 `bg_clean+动态地板 → 压暗 → 后层星浪 → 阴影/爆闪/团子/圈 → 前层星浪 → You → 暖/白加法相位 → 三段 iris 黑罩 → 黑闪`：① **开场黑闪** `u∈[−10.90,−10.75]` 全屏纯黑盖住一切（最后绘制）；② **背景压暗** `u∈[−10.75,−8.49]` 只压背景层（α(y)=1−f(y)，`f(y)=clamp(0.38+0.80(y−0.19),0.36,1)`：顶 α.64 / y=.165 α.64 / y=.19 α.62 / y=.965→0 / 底 0），`u∈[−8.49,−5.29]` 3.2s 线性渐亮，`≥−5.29` 标准亮场；③ **暖色相位**（`'lighter'` 整屏加法含团子）：`u≤46.1` 无，46.1→47.7 线性升 1，保持到 64.2，64.2→68.05 线性降 0；色表 `WARM_OV`（y=0:(73,26,5) … y=.56+:(0,0,0)）；④ **白化相位**（`'lighter'`）：`wTop=clamp((u−64.2)/4.5,0,1)`、`wBot=clamp((u−67.0)/2.2,0,1)^1.5`，`s(y)=smoothstep((y−0.745)/0.08)`，weight=(wTop(1−s)+wBot·s)·whiteFade（`u≤77.07`→1，77.07→77.47 线性→0）；色表 `WHITE_OV`（y=.05:(92,31,18) … y=1:(29,23,28)）；⑤ **三段 iris 黑罩**（纯黑罩 + 圆洞，洞内透明可见团子与圈，`ctx.rect+反向 arc` 默认为洞）：`u0=73.91` 起 Stage1 圆心 `(0.227W,0.635H)`、`r=(0.631+0.0636e^{−(u−u0)/0.20})W` 到 `uJ2=75.21`；Stage2 `[75.21,75.51)` 圆心 `(0.191W,0.661H)`、`r=(0.2586+0.022e^{−(u−uJ2)/0.05})W`；Stage3 `u≥75.51` 圆心 `(0.1894W,0.6595H)`、`r=(0.1014+0.015e^{−(u−uJ3)/0.035})W`；罩 α 到 `u=77.47` 恒 1，之后 `clamp((80.60−u)/3.13,0,1)^1.8` 淡出至 80.60；⑥ **两波星浪**（`STARS_BACK/FRONT` 各半，种子 20261220 预生成）：往左下漂 `vx=−(0.02+5.5s)W/s, vy=(0.03+3.0s)H/s`，自转 ±(0.3–1.0)rad/s，alpha 0.55–0.95，寿命 1.5–2.0s，尺寸 CDF `STAR_PROF`（中位 0.057H、长尾到 0.232H），色权重 青柠30/粉25/紫20/黄15/天蓝10，淡入 0.15s / 淡出 0.35s，`x0∈[0.10,1.06], y0∈[−0.04,0.86]`；第一波 `u∈[−7.7,−3.0]`（−7.7→−6.3 渐强、持续到 −3.3、−3.3→−3.0 快衰减，颗粒余留到 ≈−1.0），第二波 `u∈[78.2,95.7]`（在 iris 罩下、持续到结束），生成率 8.5 颗/s；`hoop2` 旧版暗场/旧星浪/旧 iris 代码保留但仅 `!cine` 时触发；**漏跳演出**（`dm=t−m0` 真实秒，`m0`=`cue._missT` 即判漏时刻，表见 `hoop.js` 的 `MW/MH/MX/MY`）：0–0.10s 彩虹圈压扁成线（宽 .405H→.437H、高 .410H→.022H、环心 (.141,.529)→(.151,.517)），0.10–0.30s 张开成竖椭圆（高 .159→.391H、宽 .451→.384H、环心 (.140,.521)→(.108,.537)，由暖橙双色 (240,124,44)/(186,84,72) lerp 到亮红 (234,19,17)/暗红 (161,19,17)），0.30s 后线性收缩/左漂/下沉（宽 −.277H/s、高 −.126H/s、cx −.076W/s、cy +.043H/s），0.68→1.55s 线性淡出（1.55s 消失）；8 段等分椭圆描边（带厚 7% 外高，扁平时按胶囊加厚），`rotate(−0.6·dm)`；同时团子身后白底黑锯齿爆闪 `burst.png`（0–0.18s，`w=2.25bw`，中心 `(a0.x−w/2+0.007H, cyH−0.21H)`，0.11s 后淡出）；早期按键判漏时从当时圈序号 k 的环几何平滑并入表（前 0.10s 偏移衰减）。`hoop2` 同伴变泡泡沿用 `bubble.png`。注：原版漏跳触发更早（原版约 k≈−0.05 即 cue 附近，本作自动判漏在 cue+goodWin 0.15/0.17s），判定窗口参数未动，漏跳演出以「判漏时刻」为零点。
- 验收：自动演奏全 PERFECT（`verify.js hoop hoop2`，新谱面 34 cue / `errors: []` / worldAfterChip 2）；2026-12-19 依用户反馈修三项（① 玩家命中声误为 miss 音：原 BGM 含烘焙人声导致叠加/网格尾段错位 → 改纯伴奏 hoop_bgm2 + 原版 SE 池调度；② 地板无跑动效果 → 双灭点动态透视棋盘；③ 黑屏聚焦时看不到飞来的圈：旧谱面缺拍 272 的真实 cue 且 iris 时间为旧版 → 重算 34 cue 谱面 + 三段 iris 新时间轴，罩下正常绘制圈）+ 开场黑闪/压暗/渐亮/暖白相位/两波星浪/自由腿循环全部按实录量测重写；以用户实机验收为准。2026-12-19 依用户反馈再修三项：① good/perfect 玩家「ぽ」声不对 → `onHit` 去掉叠播 `se_jump` 只留 `se_hit`（`SE_SRC` 同步移除 jump 池）；② 玩家 miss 动作不对 → 去掉旧的上跳 0.114H/右移 0.009W/放大 1.18×，改为原版量测的原地压扁变宽下沉（宽×1.10、下沉 0.0187H、纯白主体顶 +18px/左缘 −7px、中心 x 不变）+ `blob_ouch2` 脸 0.56s，跑动腿贴地继续迈步；③ 单键操作关不显示左右下角按钮 → `rh.js` `drawControls` 仅 pattern 含 `hold` 时画 `padL/padR`（并支持 `O.noPads` 强制隐藏），hoop/hoop2 等纯 tap 关自动隐藏，点屏幕任意处照常输入。2026-12-19 依用户反馈再修：玩家命中音听成 miss 声 → 对照 Eden 实机偏移扫描（29 cue，Play Normally）改 `onHit` 播 `se_po`（voice_po_00）、`onMiss` 自动漏播 `se_hit`（voice_hit_00）、手动抢拍只播 `se_touch`（去掉无证据的 `se_touch2`），`SE_SRC` 移除 `miss`/`touch2` 池。

#### 1-2 雨伞 Brolly Good Show · id `umbrella`【已落地】
- 玩法【确认】：拍点上按住=开伞、拍点上松手=收伞，两个时机都判；旁边三人提前一拍做给你看。原作开=A、收=▼。
- 实现参数：`bpm 100`；`[[0,2],[4,3],[9,2],[13,2],[17,3],[22,2],[26,2],[30,3]]` → `hold`，`pre 0.6`；窗口 0.09/0.18/0.30；drums 4 拍 kick/hat。
- 画面：伞杆在头右侧 `x+0.24ps`（不糊脸），开伞半径 `0.50ps`，收伞为窄锥；雨滴 + 遮蔽判定 `shelters`；失误被淋湿。
- 验收：8 段 hold 全 PERFECT（按下与松手都判）；收伞不挡脸。

#### 1-3 飞盘 Disc Dog · id `frisbee`【已落地】
- 玩法【确认】：你是狗，主人扔盘后**第 7 拍**跳起接住（Game8「7のタイミングで跳ぼう」/ Gamereactor「seven beats after a frisbee is thrown」）；狗、小狗、主人按拍点头帮你稳拍。
- 实现参数：`bpm 112`，`PRE_BEATS 7`，每 8 拍一盘，cue 拍 `[7,15,23,31,39]`；窗口 0.085/0.17/0.28；飞行轨迹为 7 拍抛物线；`frisbee2` 同步并带 `blindRanges` 遮挡段。
- 画面：狗在 `W*0.28`、主人在 `W*0.80`；盘为旋转椭圆 + 高光；树在 `[0.07,0.52,0.70]` 避开角色。

#### 1-4 那个的饵食 Feeding the Beast · id `dino`【已落地】
- 玩法【确认】：长颈龙「那个」吃花；人声曲带反拍，花到嘴边那一刻按，别被鼓的正拍骗。原作参考曲《My Telepathy！私の熱い光線》（本项目旋律原创）。
- 实现参数：`bpm 104`，`PRE_BEATS 1.5`；cue 拍含大量 `.5` 反拍（25 个）；窗口 0.085/0.17/0.28；drums 正拍 + 1.5/3.5 反拍 hat 作干扰。
- 画面：龙身在 `H*0.82`、体高 `H*0.16`、腿 `H*0.08`；花从右上抛物线飞到嘴边；花瓣四色。
- 验收：25 PERFECT；反拍与鼓正拍可区分。

#### 1-5 REMIX 1 · id `remix1`【已落地】
- 收录【确认】：本组 4 关（轮くぐり→パラソル→フライングディスク→アレのエサ）。
- 实现：`makeRemix({kits:[KitHoop,KitUmbrella,KitFrisbee,KitDino]})`；段间 2 拍换气；连击跨段；整段 46 个 cue 全 PERFECT / 0 MISS。
- 备注：当前保留整关串接的 4 段模式（未加 `bars:4` 片段轮换），与原作的差异登记于 §11.17。

---

### 11.2 第 2 组

#### 2-1 呱呱火箭 Ribbit Rocket · id `frogrocket`
- 玩法【确认】：青蛙从上方落到你的荷叶上，落定那一拍点击把它弹上天；背景元素按拍点头帮你找拍。やさしい。
- 谱面：`bpm 112`；`for(let b=2;b<38;b+=2) P.push({beat:b,kind:'tap',pre:1.5*60/112,tag:'frog'})`；最后 8 拍改 `b+=1` 加密。窗口宽档。
- 画面：池塘 backdrop；荷叶 `W*0.50, H*0.78` 随拍上下 2px；蛙从 `H*0.08` 抛物线落叶，命中后弹飞出屏顶 + 水花粒子；芦苇/星星按拍点头。
- 音频：song 五声上行；drums kick/hat；SFX `whoosh`（弹射）+ `zip`（命中）+ 新增 `boing`（sweep 200→620, dur 0.12, vol 0.22）+ `splash`（落水失误）。
- 要做：`onCue` 生成蛙对象入 `S.runtime.frogs`；`onUpdate` 用 `(t-(c.t-c.pre))/c.pre` 插值下落；`onHit` 弹飞；`onMiss` 落水。新增 `boing` 要写进 `SFX_DEFS`（§9）。
- 验收：idle 有蛙停叶；下落轨迹可读；自动演奏全 PERFECT。

#### 2-2 飞车特技 Stop N Go N Stop · id `stuntbike`
- 玩法【确认】：三辆跑车巡游街头。听「プップー」喇叭 → **下一拍**刹车；听「dink,dink,3,2,1」倒数 → 数到点踩油门。几乎纯音频关，可无视画面。
- 谱面：`bpm 120`；刹车 `{beat:b+1,kind:'tap',pre:1*bs,tag:'brake'}`（喇叭在 b 拍）；油门 `{beat:b+4,kind:'tap',pre:4*bs,tag:'gas'}`（倒数自 b 起）；8 组交替，末段间隔缩短。窗口标准。
- 画面（第二阶段原版素材版，`assets/scenes/stuntbike/` 约 190KB）：天空按曲目进度白天→黄昏→入夜渐变（白天/黄昏用 `bg_img_00` 采样色 8 段插值，入夜交叉淡入 `sky_night.jpg` + 月亮光晕）；`city.png` 天际线长卷（游乐园/悬索桥剪影、亮窗楼群、霓虹锯齿、铁塔）随车速滚动循环；黄昏 `plane.png` 客机掠过、夜里 `heli.png` 直升机打探照灯、`lamp.png` 路灯滚动（夜里发光）；路面路缘线 + 两层滚动车道虚线 + 三车夜间车头灯光束。三车横排（蓝 0.205W / 红=你 0.50W / 灰 0.795W），A 圆眼悠闲 / B 用力眼两套立绘（巡航 A；刹车/油门窗口 B + 车身俯仰），刹车烟 `smoke.png`、油门速度线、命中 `glow+star` 星屑、失误 `zap` 电光 + 车身抖动；蓝手指 `hand.png` 指红车（待机与开头 1.5 拍）、喇叭时红车顶蓝色感叹号 `exclaim` + 橙色气泡「プップー」、倒数宏数字 `num_3/2/1.png` 弹出淡出（中心 0.5W,0.235H）。车速由 NPC 拍点驱动（刹停/油门冲刺 2.4×）驱动远景与虚线滚动，不改玩法。
- 音频：新增 `horn`（square 440→330 双音）、`dink`（click 1200）、倒数用 `tick`/`tickGo`；刹车 `stomp`、油门 `sweep`。
- 要做：`onCue` 按 tag 播喇叭或倒数；倒数序列用 `S.runtime` 按拍排队在 `onUpdate` 触发（不要用 setTimeout）；2 代天黑段在此关 draw 内加遮罩。
- 验收：闭眼只听也能全 PERFECT；倒数末拍与油门 cue 对齐。
- 【需确认】倒数归 **0**（Game8「3,2,1,『0』でアクセル」）还是 **1**（Gamereactor「as soon as the timer hits '1'」）——两来源冲突，落地前按官方视频定（§17）。

#### 2-3 跨栏 Hop N Slide · id `hurdle`
- 玩法【确认】：听「hop, step, JUMP」→ 第三音跳；听「sli-ding-GOO」→ グー 滑铲。中段 glitch 一切加速，靠耳朵不靠拍。難しい。
- 谱面：`bpm 116`；跳 `{beat:b+2,kind:'tap',pre:2*bs,tag:'jump'}`；滑 `{beat:b+2,kind:'hold',dur:1,pre:2*bs,tag:'slide'}`【推断：滑铲占 1 拍】；glitch 段用小数拍把间隔压到 0.75 拍（不改 bpm）。窗口严档。
- 画面（第二阶段原版素材版，`assets/scenes/hurdle/` 约 58KB，像素风统一单位 u=H×0.00122）：天空 `bg_day.jpg`（白天像素云天）与 `bg_set.jpg`（黄昏紫橙云天）交叉淡入，首次 glitch 时切黄昏（`r.dusk` → `duskMix` 缓动）；太阳 `sun.png`+光晕黄昏沉向地平线；远景富士山 `fuji.png`、中景绿树/樱树 `tree_green/tree_pink.png` 滚动；草皮带 + 草丛/白花（黄昏换 `grass_dark/lotus`）随跑道滚动；砖红跑道 + 白线 + 滚动刻度；跨栏 `bars.png` 白色斜栏（跳过）、滑铲栏门 = 两根 `corner2.png` 角柱（镜像）+ 黑白粉横梁（钻过）；像素男孩 `kid_stand`（待机）/`kid_run1·2`（跑动两帧随拍交替）/`kid_lean`（滑铲俯身）+ 跳跃弧线；滑铲/落地尘土 `puff/dust_yellow`，命中 `glow+burst` 星屑、失误红爆星 + 抖动；保留老卡带式 glitch 横向拉伸撕裂。
- 音频：新增 `hop/step/jump` 三个不同音高短音（note 型）、`sli/ding/goo` 三音；命中 `zip`、失误 `flag`。
- 要做：`onCue` 按拍排队播三音序列；tag 决定跳/滑；glitch 段谱面小数拍 + 画面抖动。
- 验收：跳与滑姿态可分辨；glitch 段自动演奏仍全 PERFECT。

#### 2-4 捏捏研究室 Pop, Don't Drop · id `pinchlab`
- 玩法【确认】：本生灯上气泡膨胀的声音**就是**要复制的节奏（pop,pop,休,pop,长pop）；记住「YES」节奏型，照拍捏爆落下的气泡。難しい。
- 谱面：`bpm 108`；示范拍 `b..b+3` 由 NPC 发音（无 cue），玩家 cue 落 `b+4..b+7` 与示范同型；长 pop 用 `hold dur:1`；4 组各不同节奏型。窗口标准。
- 画面（第二阶段原版素材版，`assets/scenes/pinchlab/` 约 193KB）：牛皮纸实验室底图 `bg.jpg`（原版自带右上白圆）+ 左侧货架速写 `shelf.png`（玻璃器皿/蓝色屏幕）；本生灯 `burner.png`（失误时切抖动帧 `burner_wob.png` 并左右抖）+ 蓝焰 `flame.png`（随拍摇曳，失误变高）；气泡自火焰尖端升到捏合点 `W*0.50, 0.40H`：普通/长泡用光泽粉球 `bubble_pink.png`，蓝泡用光泽蓝球 `bubble_blue.png` + 脉动蓝圈提示「别捏」；捏合的手在原版两帧间切换：`hand_open.png`（张开待捏/按住）↔ `hand_closed.png`（刚捏爆，随 `r.close` 衰减回张开）；长泡按住时气泡叠在手前按 1.45× 鼓大 + 白圈高亮；右下博士背影 `prof_body.png`（白大褂躯干 + 灰发后脑）面朝实验台，示范命中（`r.demoFlash`）时抬起手臂 `prof_fist.png` 上举并把小粉泡冒在拳头上方；捏爆/失误粒子 = 白圈 + 双色点；失误时头顶弹红色感叹号 `exclaim.png`；原版无文字标签。
- 音频：新增 `bub`（sine 短上行）、`popS`（square 900, 0.04）、`popL`（noise 0.12）；示范与玩家同音色。
- 要做：`S.runtime.demo` 队列按拍播示范音；玩家 cue 的 `pre` = 示范结束到目标拍的间隔；蓝泡 `tag:'blue'`。
- 【需确认】蓝泡操作规则（2 代插入序列）：暂按「蓝泡 = `dont` 忍住」实现并在代码注释标注，核实后校正（§17）。

#### 2-5 REMIX 2 · id `remix2`
- 收录【确认】：ケロケロロケット→カーアクション→ハードル→プチプチ研究室（本组 4 关，按关卡顺序）。
- 要做：`js/games/remix2.js` → `makeRemix({kits:[KitFrogrocket,KitStuntbike,KitHurdle,KitPinchlab]})`；加载序在 4 个 kit 之后；4 小节片段轮换（§11.0）。
- 验收：`node tools/verify.js remix2` 整段全 PERFECT、一次结算、连击跨段。

---

### 11.3 第 3 组

#### 3-1 食材准备 Slice N Dice Kitchen · id `kitchen`
- 玩法【确认】：接住飞来的蔬菜切掉；厨师点头=拍；不同菜音色不同但时机相同；**黄菜（西兰花三连）后接快速「パパパン」双点**。2 代三连更多。
- 谱面：`bpm 118`；普通菜每 2 拍 `{beat:b,kind:'tap',pre:1*bs,tag:'veg'}`；黄菜后接 `{beat:b+0.5}`、`{beat:b+1}` 双 tap（`tag:'trio'`）；共 12 组。窗口标准。
- 画面（第二阶段原版素材版，`assets/scenes/kitchen/` 约 245KB / 31 个素材文件，宽幅背景 + 源像素映射）：`bg.jpg`（type_00 亮色海滩厨房，src 原图 x0..2101 / y1846..2688 → 1500×601）按高铺满水平居中，`SX(x)=W/2+(x-1050.5)*(H/842)`、`SY(y)=(y-1846)*(H/842)` 把背景源像素映射到屏幕（砧板切点 `CUTX=SX(820)`/`CUTY=SY(2648)`，台面后缘裁剪线 `SY(2636)` 以上才画厨师/猫，台面下白坐猫在前）；大厨背面 `cook_body.png`（白T黄X背带）+ 四态头 `cook_idle/sway1/sway2/ouch`（按拍点头 `nod=max(0,cos(2π·beatPh))`，点头时按拍交替甩马尾，失误切 ouch 挥头）；右侧 5 只扒台猫 `cat1..5.png` 按拍蹦跳（命中后依次 hop 0.30s、失误轻颤）+ 台面白坐猫 `cat_sit.png`（镜像朝左蹲坐）；持刀臂 `cook_arm.png` 肩点 `cookX+107ck, bodyTop+128ck`，待机高举微晃，命中 0.26s 内劈落回位；蔬菜（`veg_tomato/broccoli/leek/white`，黄椒组 `veg_pepper`）从右侧 `W*1.03, 0.30H` 抛物线飞到砧板待切（落板 0.16s 回弹 + 板影）；命中：白色径向闪 + 原版锯齿爆闪框 `cook_flash.png`（0.22s 弹大淡出）+ 挥砍弧 `cook_arc.png`（0.24s）+ 番茄瓣 `veg_slice.png` / 黄椒块飞散（0.55s）；切空：哭脸涂鸦 `face_sad.png` 在砧板上方弹出抖动 + ouch 头；飞菜接近（`(c.t-t)/c.pre<=1`）时猫群上方馋脸 `face_gasp.png`；`onStart` 预加载全部精灵避免首个 cue 命中走兜底图元；原版无文字标签。
- 音频：新增 `throwV`（whoosh）、`chop`（noise 0.06 + square）；不同菜用不同 `n` 音；三连用 `pa/pa/po`。
- 要做：`onCue` 抛菜音 + 生成菜对象；`onHit` 刀光 + 切片；`tag:'trio'` 画三片；厨师点头用 beat 相位。
- 验收：0.5 拍间隔双点可判；刀光不糊脸。

#### 3-2 哈湫月亮 Sneezy Moon · id `sneezymoon`
- 玩法【确认】：月亮过敏打喷嚏，趁喷嚏冲刺穿过。两种喷嚏：长「へーーっくしょん！」与短「へっくしょん！」，时机不同。難しい。2 代连续喷嚏段 + 曲速变化。
- 谱面：`bpm 104`；长喷嚏 `{beat:b+2,kind:'tap',pre:2*bs,tag:'long'}`；短喷嚏 `{beat:b+1,kind:'tap',pre:1*bs,tag:'short'}`【推断映射】；8 组交替。窗口严档。
- 画面（第二阶段原版素材版，`assets/scenes/sneezymoon/` 约 135KB / 41 个素材文件）：夜丘整幅背景 `bg.jpg`（out_png scene/moon/type_00 主场景裁掉底部白边 16:9，1200×675）；大月亮 `moon.png`（含紫色光晕，月盘占图宽 0.83）悬在 `0.405W, 0.295H`（盘径 0.47H，缓慢浮动 + 吸气鼓胀 + 爆发抖动）；月脸由原版眼/鼻/嘴/嗅线零件按 395 基准（`sD=D/395`）拼装：calm（`eye_half_l/r`+`nose`+`mouth_m`）→ 吸气前段 tickle（`eye_red_l/r`+`nose`+`mouth_lips`+鼻侧交替 `sniff/sniff2`）→ 后段鼓嘴（两枚 `eye_shut`+`nose`+`mouth_fang` 0.42→0.90 渐大 + `sniff2`）→ 爆发 burst（`eye_shut`+`nose`+`mouth_fang` 0.98 + 白闪 `glow2/glow` + 5 片黄绿锯齿爆闪 `burst_a..e` 绕月放射放大淡出 0.42s + 震屏）→ relief（`eye_shut`+`nose`+`mouth_smile` + 3 枚 `glow` 光团上升 0.86s）；风线 `wind.png` 吸气时绕流、爆发时三股自右向左横扫；睡衣蓝团子 `kid_*.png`（原帧朝左，全部镜像朝右）按 `220px → 0.27H` 缩放、脚底站 `0.215W, 0.90H`：倒计时/结束 `kid_stand`，演奏中原地跑 `kid_run_a/b` 每半拍换帧 + 起落，喷嚏前 0.52s 切 `kid_brace_a/b` 发抖，命中 `kid_dash/kid_dash_a` 0.46s 弧线右冲 0.30W 抬 0.055H + 速度线 + 起点 `kid_puff` 尘烟，失误 `kid_flyup→kid_fly` 翻滚被吹向左上 0.115W/0.20H 再落回（0.65s）；舞台道具：`wall1/2.png` 木栅栏（0.19W / 0.83W，高 0.125H，底 0.805H）+ 栅栏后探头的 `mouse.png`（左）与 `cat.png`（右）+ `sign.png` 铁路牌（0.625W）；夜景装饰：地平线 `train.png`+`car.png` 小火车自左向右驶过（17s 周期）、`witch.png` 女巫自右向左横穿夜空（23s）、2 只 `bat.png` 扑翼；`onStart` 预加载全部 41 个素材，缺图走渐变底色/圆月兜底；原版无文字标签。
- 音频：新增 `sneezeL`（sweep 800→200, dur 0.5）、`sneezeS`（sweep 900→300, dur 0.18）；冲刺 `whoosh`。
- 要做：`onCue` 播喷嚏并驱动月脸；tag 决定冲刺时机/距离；2 代连续段间隔压到 1 拍并加变速段。
- 【需确认】长/短喷嚏与按键时机的精确映射（§17）。

#### 3-3 三只螃蟹 Crab Snacks · id `crabs`
- 玩法【确认】：三蟹传食物埋沙；原作**左右两键同按**（双钳）；听同伴传递的节奏照抄。2 代加蚕豆（ソラマメ）只需单钳，中蟹被挡住也要传。
- 谱面：`bpm 112`；同伴示范 `b..b+1`，玩家 cue `b+2`、`b+3` 照抄节奏 `{kind:'tap',tag:'both'}`；2 代蚕豆 `{tag:'single'}`。窗口标准。
- 画面：沙滩；三蟹横排（左 NPC/中 NPC/右玩家）；食物球在蟹间弹跳；埋沙沙堆隆起；2 代中蟹被岩石挡住。
- 音频：新增 `bounce`（triangle 短）、`dig`（noise 0.1）；双钳=同拍两声叠加。
- 要做：单键端一次 tap 代表双钳同按（画面两钳同时合）；`tag:'single'` 只画一只钳；示范音队列。
- 验收：双钳/单钳画面可分辨；中蟹遮挡时仍能凭声音判拍。

#### 3-4 滚滚行进 Hop, Stop N Roll · id `rollmarch`
- 玩法【确认】：猫偶默认**每拍**前跳；头猫特殊信号 → 改前滚翻（同样占 1 拍）。難しい。2 代滚翻更多。
- 谱面：`bpm 124`；`for(b=0;b<40;b++) P.push({beat:b,kind:'tap',pre:0.5*bs,tag:'hop'})`；信号拍改 `tag:'roll'`（保持 tap，画面滚翻占 1 拍）；每 4 拍一次 roll。窗口严档、`missReach 0.22`。
- 画面：行进队伍；达摩猫偶一列，玩家居中，头猫在最前发信号；滚翻旋转 360°；地面速度线。
- 音频：新增 `boss`（square 双音人声替代）；hop=`stomp`、roll=`whoosh`；drums 每拍 kick。
- 要做：密集 cue 注意窗口收紧；`onHit` 按 tag 播跳/滚动画；头猫信号提前 1 拍。
- 验收：40 拍连续自动演奏全 PERFECT；滚翻旋转可读。

#### 3-5 REMIX 3 · id `remix3`
- 收录【确认】：下ごしらえ→へくしょいムーン→カニトリオ→コロコロ行進。
- 要做：`makeRemix({kits:[KitKitchen,KitSneezymoon,KitCrabs,KitRollmarch]})`；4 小节片段轮换。
- 备注【确认·玩家攻略】：本 remix 几乎全正拍、长短喷嚏只出现短型、有插入段但不必慌。

---

### 11.4 第 4 组

#### 4-1 苹果肌 Fruit Flex · id `cheek`
- 玩法【确认】：举重者绷二头肌弹走苹果/柠檬；看海鸥或肩膀起伏找拍；**柠檬来得更早**，别被带乱。掉果有垫子不罚。2 代柠檬更多。
- 谱面：`bpm 116`；苹果 `{beat:b,kind:'tap',pre:1*bs,tag:'apple'}`；柠檬 `{beat:b-0.5,kind:'tap',pre:1*bs,tag:'lemon'}`（提前半拍）；苹果:柠檬 = 3:1。窗口标准。
- 画面：海滩 + 垫子；举重者居中，二头肌鼓起动画；水果落到肩/臂位置被弹飞；海鸥背景按拍点头。
- 音频：新增 `flex`（sawtooth 短）、`bounce`；苹果/柠檬用不同 `n` 音。
- 要做：`onCue` 水果下落；`onHit` 二头肌鼓起 + 弹飞抛物线；柠檬需要比苹果早半拍出现在画面。
- 验收：0.5 拍差可判；海鸥点头与拍对齐。

#### 4-2 对话 Alien Alphabet · id `dialogue`
- 玩法【确认】：与外星人节奏对话；记住每种呼叫的应答节奏型并按拍复述。やさしい。2 代多一种应答模式。
- 谱面：`bpm 100`；呼叫 3 音（`b,b+1,b+2`）→ 应答 cue `b+4,b+5,b+6`；三种模式：等间隔 / 前密后疏（`b+4,b+4.5,b+6`）/ 末音 `hold dur:1`；4~5 轮。窗口宽档。
- 画面：夜空草地；外星人左（圆头触角）、玩家右；呼叫/应答时头顶冒音符气泡；成功后两人间连线发光。
- 音频：新增 `alien1/alien2/alien3`（不同音高 sweep）；应答用同音色回放。
- 要做：`S.runtime.call` 队列播呼叫；pattern 按模式生成；2 代加第 4 模式 `tag:'m4'`。
- 验收：呼叫与应答节奏型一致；模式可凭声音分辨。

#### 4-3 回收 Can Do · id `recycle`
- 玩法【确认】：巨锤压罐。**红罐**：beep,beep 后第 3 拍起按住（动作约 1 秒）；**蓝罐**：beep,休,beep,休 —— 等第二个休结束再按住。延迟感很怪，练熟就简单。2 代罐更多。
- 谱面：`bpm 110`；红 `{beat:b+2,kind:'hold',dur:2,pre:2*bs,tag:'red'}`；蓝 `{beat:b+4,kind:'hold',dur:2,pre:4*bs,tag:'blue'}`（beep 在 b、b+2，休在 b+1、b+3）；红蓝交替 8 组。窗口标准。
- 画面：回收站；传送带送罐；巨锤在上，按住下压/松手抬起；压扁=罐变饼 + 火花；红蓝罐颜色区分；「休」拍灰显提示。
- 音频：新增 `beep`（square 880, 0.06）、`crush`（noise 0.2 + sweep 200→60）。
- 要做：`onHoldStart` 锤落下、`onHoldEnd` 锤抬起；蓝罐的延迟必须在画面「休」拍上可见。
- 验收：红蓝两种起始拍都判；按住时长不足=miss。

#### 4-4 舞者 Backup Spotlight · id `dancer`
- 玩法【确认】：偶像伴舞；每拍基础步；特定人声 cue → 换方向 + 耸肩。難しい。原作参考曲《踊ればDance！》（旋律原创）。2 代加定格 pose，别被带快。
- 谱面：`bpm 122`；每拍 `{kind:'tap',tag:'step'}`；cue 拍改 `tag:'turn'`；2 代加 `{kind:'hold',dur:1,tag:'pose'}`；40 拍。窗口严档。
- 画面：舞台；偶像前中，玩家与另两名伴舞在后；灯光锥；换方向全体转身 + 耸肩；pose 定格闪光。
- 音频：新增 `call`（square 双音人声替代）；step=`hat`、turn=`zip`、pose=`ding`；song 上行舞曲旋律。
- 要做：tag 驱动方向/耸肩/定格；pose 期间后续 cue 仍按原拍（不因定格加速）。
- 验收：每拍密集判定稳定；pose 后回到原速。

#### 4-5 REMIX 4 · id `remix4`
- 收录【确认】：パンプアップル→会話→リサイクル→ダンサー。
- 要做：`makeRemix({kits:[KitCheek,KitDialogue,KitRecycle,KitDancer]})`；4 小节片段轮换。
- 备注【确认·玩家攻略】：曲调时髦、速度适中；蓝罐别急着早按。

---

### 11.5 第 5 组

#### 5-1 捕虫 Flutter Speed · id `bugcatch`
- 玩法【确认】：挥网捕虫。**粉蝶**在第 3 声「meep」/第 3 次振翅顶点；**蚱蜢**在第 4 拍（跃过头顶时）；2 代**蜻蜓**冲到面前停住后自己数 4 拍再挥网。
- 谱面：`bpm 112`；蝶 `{beat:b+2,kind:'tap',pre:2*bs,tag:'butterfly'}`（meep 在 b,b+1,b+2）；蚱蜢 `{beat:b+3,tag:'grass'}`；蜻蜓 `{beat:b+3,tag:'dragon'}`（停住后数 4）。窗口标准。
- 画面：草地；玩家持网在右（网放头侧不糊脸）；蝶上下振翅 3 次、蚱蜢抛物线跃过头顶、蜻蜓直线冲刺后急停；挥网弧 + 捕获罩。
- 音频：新增 `meep`（square 1400, 0.04）、`flit`（whoosh）、`net`（noise 0.08）。
- 要做：`onCue` 播 meep 序列/振翅；虫轨迹按 tag 分支；蜻蜓停住后的 4 拍计数提示要弱（原作要自己数）。
- 验收：三种虫轨迹与拍位对应；网不糊脸。

#### 5-2 雷云 Lightning Bolting · id `thunder`
- 玩法【确认】：按拍瞬移躲雷；音频 cue + 画面告知连续雷次数；示警后**每拍**按。やさしい。2 代出现不同速度的云（半拍一次），看画面分辨。
- 谱面：`bpm 126`；示警后 `for(k=0;k<n;k++) P.push({beat:b+k,kind:'tap',pre:0.5*bs,tag:'bolt'})`，n 由画面数字给出（3/4/5）；2 代半拍段 `{beat:b+k*0.5}`。窗口宽档→2 代严档。
- 画面：夜空；云在上方，雷柱劈下前闪光；小人地面左右瞬移 + 残影；画面显示剩余雷数。
- 音频：新增 `charge`（sweep 200→1200）、`thunder`（noise 0.25）；瞬移 `zip`。
- 要做：`S.runtime.bolts` 队列；`onCue` 云闪光 + 显示次数；`onHit` 瞬移残影；`onMiss` 被劈（头发竖起）。
- 验收：每拍与半拍段都判；次数提示与剩余 cue 数一致。

#### 5-3 轻轻接住 Yum-Bot Simulator · id `softcatch`
- 玩法【确认】：机器人。**好布丁** cue + 两声 beep → 约 2 拍后轻放传送带；**坏家伙**「イヤ～ン」cue + 两声 beep → 1 拍后激光眼击落。2 代快速区，靠耳分辨。
- 谱面：`bpm 108`；好 `{beat:b+3,kind:'tap',pre:3*bs,tag:'good'}`（cue 在 b，beep 在 b+1、b+2）；坏 `{beat:b+2,kind:'tap',pre:2*bs,tag:'bad'}`；8 组混合。窗口标准。
- 画面：工厂；传送带横贯下方；机器人居中，眼可发激光；好=颤动粉色布丁，坏=带刺紫色；轻放=托盘缓降。
- 音频：新增 `beep2`、`yum`（triangle 上行）、`nasty`（sawtooth 下行）、`laser`（sweep 1800→200）。
- 要做：tag 决定接/射；`onHit` 好=托盘缓降 + 落带，坏=激光束 + 爆裂；2 代 `pre` 压到 1.5 拍、bpm 126。
- 验收：好坏靠 cue 音可分辨；激光与轻放动画区分清楚。

#### 5-4 雨刷 Wiper Boss · id `wiper`
- 玩法【确认】：贴挡风玻璃跳雨刷；听指示灯/喇叭节奏，几拍后雨刷扫来时**复述该节奏**。原作左右两键。やさしい。2 代左右交替跳。
- 谱面：`bpm 116`；示范节奏（`b,b+1,b+3`）→ 玩家 cue `b+4,b+5,b+7` 同型；4 组；2 代加 `tag:'L'/'R'` 交替。窗口宽档。
- 画面：车内视角挡风玻璃；两支雨刷左右摆；玩家小人在玻璃下沿左右跳；雨水流线；左上指示灯按节奏闪。
- 音频：新增 `indicator`（click 1000）、`wiper`（noise 0.12）；跳 `zip`。
- 要做：示范音队列 + 复述 cue；单键端一次 tap 代表双键同按，tag L/R 决定跳向；雨刷扫到时机与 cue 对齐。
- 验收：复述节奏型与示范一致；左右交替可读。

#### 5-5 REMIX 5 · id `remix5`
- 收录【确认】：虫取り→雷→そっとキャッチ→ワイパー。
- 要做：`makeRemix({kits:[KitBugcatch,KitThunder,KitSoftcatch,KitWiper]})`；4 小节片段轮换。原作参考曲《終わりなきパーフェクト》（旋律原创）。

---

### 11.6 第 6 组

#### 6-1 射门练习 Soccer Dreams · id `shoot`
- 玩法【确认】：**黑白球**=直接凌空射；**粉黑球**=停胸 + 射门两步；2 代**黄黑球**=头球→倒钩→射门三连。忽略干扰物。やさしい。
- 谱面：`bpm 120`；黑白 `{beat:b,kind:'tap',tag:'volley'}`；粉黑 `{beat:b,tag:'chest'},{beat:b+1,tag:'kick'}`；黄黑 `{b,tag:'head'},{b+1,tag:'bicycle'},{b+2,tag:'kick'}`；10 组。窗口宽档。
- 画面：球场；球从右飞来；玩家三段射门姿态；球网在左；干扰物（鸽子/纸屑）纯装饰。
- 音频：`kick`（已有）、新增 `chest`（triangle 低）、`head`（square 中）；`whistle`（已有）。
- 要做：tag 驱动三段动作；干扰物不进 pattern；球色 + cue 音双重提示。
- 验收：1/2/3 连都判；干扰物不影响判定。

#### 6-2 洗地刷 Sweeper Star · id `scrub`
- 玩法【确认】：乐队 MV 里每拍刷地；听「GO」→ 停一拍；听「SPIN」→ 旋转定格，下一拍恢复。2 代动作种类更多。
- 谱面：`bpm 124`；每拍 `tap tag:'sweep'`；GO 拍改 `{kind:'dont'}`；SPIN 拍改 `{kind:'hold',dur:1,tag:'spin'}`；40 拍。窗口标准。
- 画面：MV 舞台；玩家持刷在前、乐队在后；刷地弧 + 泡沫；GO 定格举刷；SPIN 旋转 + 星光。
- 音频：新增 `go`（square 双音）、`spin`（sweep 上行）、刷地 noise 短。
- 要做：`dont` 语义=忍住不点（点了=失误）；spin 用 hold；2 代加第三种动作 tag。
- 验收：停拍不点=PERFECT；旋转后回到每拍。

#### 6-3 THE A · A for Effort · id `thea`
- 玩法【确认】：字母飞过；字母 **A** 到判定位时按。**TEA 慢 / SODA 中 / COCOA 快**。2 代加 3 字与 5 字词。原作参考曲《八方busy》。
- 谱面：`bpm 100`；词内每字母占 1 拍（慢）/0.5 拍（中）/1/3 拍（快）；A 所在拍为 cue。TEA→第 3 拍；SODA→第 4 个 0.5 拍；COCOA→第 5 个 1/3 拍；8 词。窗口标准。
- 画面：纯色背景；大字母从右滑到左判定位（竖线）；A 金色高亮；命中 A 放大 + 星星；成功时搞笑表情。
- 音频：每字母一个 `n` 音（音高随字母序号）；A 用 `ding`。
- 要做：词表 + 每词速度 → 生成小数拍 pattern；字母滑动速度与该词拍宽一致；2 代加 3/5 字词。
- 验收：三种词速都判；A 的位置与音高一致。

#### 6-4 武士 Spirit Slasher · id `samurai`
- 玩法【确认】：按节奏斩幽灵；**粉鬼单斩**、**粉+蓝双鬼**另一种斩法（靠音频 cue 分辨）；别用眼睛追。難しい。原作参考曲《正義の味方》。2 代连斩 + 左右镜像。
- 谱面：`bpm 128`；单鬼 `{beat:b,kind:'tap',tag:'single'}`；双鬼 `{beat:b,tag:'dual1'},{beat:b+0.5,tag:'dual2'}`；2 代 3~4 连斩 + `tag:'mirror'`。窗口严档。
- 画面：夜庭院；幽灵从两侧飘入（粉/蓝半透明）；武士居中拔刀弧光；斩中幽灵裂开 + 粒子；镜像段画面左右翻转。
- 音频：新增 `ghost`（sweep 低）、`slash`（noise 0.07 + sweep 高频）；双鬼两种音高。
- 要做：tag 决定单/双/连；镜像段只翻画面不改拍位；刀光用 `ctx.arc`。
- 验收：单双靠音可分辨；镜像段拍位不变。

#### 6-5 REMIX 6 · id `remix6`
- 收录【确认】：シュート練習→デッキブラシ→THE A→侍。
- 要做：`makeRemix({kits:[KitShoot,KitScrub,KitThea,KitSamurai]})`；4 小节片段轮换。
- 解锁【确认·原作】：原作通关 REMIX 6 解锁「深海」；本项目对应形态需确认（§17）。

---

### 11.7 第 7 组（变奏）

#### 7-1 飞车特技2 · id `stuntbike2`
- 差异【确认】：判定比原版更严；**天黑段**（暗くなっても慌てずに）。
- 已实装：复用 `KitStuntbike` draw；窗口严档 0.07/0.14/0.24、`bpm 124` 不变；`st.O.night:true` → `skyWeights` 恒为夜色（`sky_night.jpg` + 月亮 + 直升机 + 路灯/车头灯光束），三车改用 type_01 尾翼车型 `n_<色>_<a|b>.png`（347×198 / 303×194，同 313 基准比例显示）；喇叭/倒数 cue 不变。
- 验收：天黑段仍能凭音频全 PERFECT。

#### 7-2 苹果肌2 · id `cheek2`
- 差异【确认】：黄色/柠檬更多；别被柠檬带乱 tempo。
- 要做：苹果:柠檬 从 3:1 → 1:2；`bpm 120`；窗口严档；柠檬仍提前半拍。
- 验收：柠檬密集段自动演奏全 PERFECT。

#### 7-3 滚滚行进2 · id `rollmarch2`
- 差异【确认】：滚翻比原版多；整体难度与原版接近。
- 要做：roll 信号从每 4 拍 → 每 2 拍；`bpm 126`；窗口严档。
- 验收：40 拍内 roll/hop 交替全 PERFECT。

#### 7-4 雨伞2 · id `umbrella2`
- 差异【确认】：比原版更快；**全员齐奏**时的声音不能漏听（全員で合わせる）。
- 要做：`bpm 132`；加 `tag:'unison'` 的 `hold dur:3`（全体同时开/收）；窗口严档；快慢段交替【推断】。原作参考曲《君が居て僕がいる》。
- 验收：齐奏段按下与松手都判。

#### 7-5 REMIX 7 · id `remix7`
- 收录【确认】：カーアクション２→パンプアップル２→コロコロ行進２→パラソル２。
- 要做：`makeRemix({kits:[KitStuntbike2,KitCheek2,KitRollmarch2,KitUmbrella2]})`。

---

### 11.8 第 8 组

#### 8-1 轻轻接住2 · id `softcatch2`
- 差异【确认】：出现原版没有的**快速区**；靠耳不靠眼。
- 要做：`bpm 126`；快速区 `pre` 压到 1.5 拍、好坏 cue 音更短；窗口严档。
- 验收：快速区好坏分辨全 PERFECT。

#### 8-2 哈湫月亮2 · id `sneezymoon2`
- 差异【确认】：**连续喷嚏区**；音乐有温度（速度）变化。
- 要做：连续段间隔 1 拍、长/短交替；加变速段（pattern 小数拍）；窗口严档。
- 验收：连续段与变速段都判。

#### 8-3 呱呱火箭2 · id `frogrocket2`
- 差异【确认】：**蝌蚪（オタマジャクシ）加入**；难度与原版接近。
- 要做：加 `tag:'tad'`（小一号、半拍偏移或同拍）；落蛙密度略增；`bpm 116`。
- 验收：蛙与蝌蚪两种轨迹可读。

#### 8-4 对话2 · id `dialogue2`
- 差异【确认】：比原版**多一种会话模式**；难度接近。
- 要做：加第 4 模式 `tag:'m4'`（末音 hold + 前密后疏）；`bpm 104`。
- 验收：4 种模式均可凭声音复述。

#### 8-5 REMIX 8 · id `remix8`
- 收录【确认】：**オモテ全部 24 个基础关**（第 1~6 组的 24 个原版关，不含「2」变奏）：hoop, umbrella, frisbee, dino, frogrocket, stuntbike, hurdle, pinchlab, kitchen, sneezymoon, crabs, rollmarch, cheek, dialogue, recycle, dancer, bugcatch, thunder, softcatch, wiper, shoot, scrub, thea, samurai。
- 要做：24 段 → **必须**用 4 小节片段轮换（§11.0），否则时长失控；连击跨段、一次结算。原作参考曲《Love me forever》（Ado）——旋律原创。
- 解锁【确认·原作】：原作通关 REMIX 8 解锁「ウラ（Flipside）」「バー」「スコアアタック」「ドラムレッスン」；本项目对应形态需确认（§17）。
- 验收：24 段整段自动演奏全 PERFECT、`maxCombo` 跨段延续。

---

### 11.9 第 9 组

#### 9-1 跳圈圈2 · id `hoop2`
- 差异【确认】：**同伴变成肥皂泡、口号声听不见** → 必须自己默数 パピプペポ。
- 要做：复用 `KitHoop` draw 与同一份原版实录谱面（34 cue / `bpm 212`）；NPC 改画泡泡；**不播** `pa/pi/pu/pe` 口拼音；窗口 0.085/0.17/0.28。独立关卡 BGM 用原版无口号伴奏 `assets/scenes/hoop/hoop_bgm2.mp3`（`O.bgm:true` + `O.bgmSrc`，同 §9.5；`song: []`，合成 `song` 留给 REMIX）；不启用 `O.cine`/`O.origSe`，沿用旧演出（bg.jpg 静态底、旧暗场/旧星浪/旧 iris）。
- 验收：静音口号下自动演奏仍全 PERFECT（cue 音只剩命中/节拍）。

#### 9-2 舞者2 · id `dancer2`
- 差异【确认】：新增**定格 pose**；别被 pose 带着把普通舞步变快。
- 要做：加 `{kind:'hold',dur:1,tag:'pose'}`；`bpm 126`；窗口严档。原作参考曲《斬新なDancin’》。
- 验收：pose 后回到原速。

#### 9-3 捕虫2 · id `bugcatch2`
- 差异【确认】：新增**蜻蜓**；4 计数要自己数。
- 要做：加 `tag:'dragon'`（冲刺→急停→第 4 拍挥网）；`bpm 118`；窗口标准。
- 验收：蜻蜓停住后第 4 拍判。

#### 9-4 抓住木棍 Quick Hands · id `grabstick`
- 玩法【确认】：接抛来的木棍；音频 cue 告知 1 根还是多根；**画面数字 = 按拍连按次数**；cue 可能略偏拍。
- 谱面：`bpm 112`；每组 n 根 → n 个等间隔 `tap`（间隔 1 拍，2 代 0.5 拍），画面显示数字 n；`pre` 加 ±0.05 秒抖动但目标拍仍在正拍；8 组，n∈{1,2,3,4}。窗口标准。
- 画面：道场；木棍从右抛来；玩家手按拍合拢；左上大字数字 n；接住=棍立起 + 粒子。
- 音频：新增 `throwS`（whoosh）、`catch`（zip）、`clack`（click 800）；n 根用 n 声 cue。
- 要做：`onCue` 播 n 声 cue + 显示数字；`S.runtime.sticks` 队列；`onHit` 逐根接住。
- 验收：n 连按全 PERFECT；数字与 cue 数一致。

#### 9-5 REMIX 9 · id `remix9`
- 收录【确认】：輪くぐり２→ダンサー２→虫取り２→棒つかみ。
- 要做：`makeRemix({kits:[KitHoop2,KitDancer2,KitBugcatch2,KitGrabstick]})`。

---

### 11.10 第 10 组

#### 10-1 洗地刷2 · id `scrub2`
- 差异【确认】：比原版**更多取节奏的动作**；做其他动作时也别忘节奏。
- 要做：在停/转之外加第三种动作 `tag:'jump'`（tap）；`bpm 128`；窗口严档。
- 验收：三种动作混合全 PERFECT。

#### 10-2 跨栏2 · id `hurdle2`
- 差异【确认】：比原版**稍快**；难度变化不大。
- 已实装：复用 `KitHurdle`（原版像素素材版 draw），`bpm 124`、窗口严档 0.07/0.14/0.24，glitch 段与黄昏天空切换自动跟随。
- 验收：glitch 段全 PERFECT。

#### 10-3 雷云2 · id `thunder2`
- 差异【确认】：出现**速度不同的云**（半拍一次）；看画面判断是哪种云。
- 要做：两种云造型（普通/快速），快速云段 `{beat:b+k*0.5}`；`bpm 130`；窗口严档。
- 验收：半拍段全 PERFECT；两种云可分辨。

#### 10-4 与PET跳绳 Soda Hop · id `petrope`
- 玩法【确认】：跟 PET 瓶教练跳绳；**几乎每拍不停**；cue → 双跳（快速双击）；双跳后别乱拍。難しい。
- 谱面：`bpm 132`；`for(b=0;b<40;b++) tap tag:'rope'`；cue 拍改 0.5 拍间隔双 tap（`tag:'double'`）；40 拍。窗口严档、`missReach 0.22`。
- 画面：操场；PET 瓶教练在左按拍摇绳；玩家居中跳绳；绳为旋转椭圆弧；双跳时绳速加倍 + 残影。
- 音频：新增 `rope`（noise 0.03）、`double`（square 双音）；drums 每拍 kick。
- 要做：密集 cue；`onHit` 绳相位与跳跃对齐；双跳后立刻回到每拍。
- 验收：40 拍 + 双跳全 PERFECT。

#### 10-5 REMIX 10 · id `remix10`
- 收录【确认】：デッキブラシ２→ハードル２→雷２→PETとなわとび。
- 结构【确认·玩家攻略】：**4 小节轮换 ×3 周 + 附加段**，第 3 周加速。
- 实现：`makeRemix({kits:[KitScrub2,KitHurdle2,KitThunder2,KitPetrope], bars:4, loops:3, speedUpLastLoop:true})`——3 周共 12 段，最后一周 bpm × 1.12。
- 验收：3 周一次结算、最后一周 bpm 抬升后仍全 PERFECT。

---

### 11.11 第 11 组

#### 11-1 射门练习2 · id `shoot2`
- 差异【确认】：新增**倒钩（オーバーヘッドキック）**；别被周围干扰。
- 要做：黄黑球三连 `head→bicycle→kick`；`bpm 124`；窗口标准。
- 验收：三连全 PERFECT。

#### 11-2 飞盘2 · id `frisbee2`
- 差异【确认】：基本与原版相同，但**看不见盘时也要继续数拍**。
- 要做：加 `S.runtime.blind` 段把盘隐藏（cue 音保留）；`bpm 116`；飞行拍数按 §11.17 对齐为 7。
- 验收：盲段仍全 PERFECT。

#### 11-3 三只螃蟹2 · id `crabs2`
- 差异【确认】：新增**蚕豆（ソラマメ）只需单钳**；中蟹被挡住也要能传。
- 要做：加 `tag:'single'`；中蟹遮挡段；`bpm 116`。原作参考曲《恋するアヒージョ》。
- 验收：单钳/双钳与遮挡段都判。

#### 11-4 守护者 Space Sentry · id `guardian`
- 玩法【确认】：回旋镖打陨石；听「オイ・オイ」呼叫，在「エイ・ヤッ」的**エイ**处掷；两种呼叫配两种陨石，眼睛确认哪种。
- 谱面：`bpm 116`；呼叫 A（`b,b+1`）→ 掷 `{beat:b+2,kind:'tap',pre:2*bs,tag:'a'}`；呼叫 B（`b,b+1,b+2`）→ 掷 `{beat:b+3,tag:'b'}`；8 组。窗口标准。
- 画面：太空；陨石从右上飞入（两种造型/颜色）；玩家回旋镖掷出→旋转→返回；击中=爆裂 + 碎片。
- 音频：新增 `oy`（square 双音）、`ay`（square 高）、`boomerang`（sweep 旋转感）、`boom`（noise 0.2）。
- 要做：`onCue` 播呼叫序列；tag 决定掷出拍；陨石类型与呼叫类型绑定。
- 验收：两种呼叫都判；回旋镖返回动画完整。

#### 11-5 REMIX 11 · id `remix11`
- 收录【确认】：シュート練習２→フライングディスク２→カニトリオ２→ガーディアン。
- 衔接【确认】：「オイ・オイ・エイ・ヤッ」在本 remix 中对应**飞盘 4 计数**（段间衔接提示）。
- 要做：`makeRemix({kits:[KitShoot2,KitFrisbee2,KitCrabs2,KitGuardian]})`；在 guardian→frisbee 段交界处保留该呼叫作衔接。

---

### 11.12 第 12 组

#### 12-1 抓抓木棍2 · id `grabstick2`
- 差异【确认】：新增**连续抓**；别慌，听挂声区分。
- 要做：n 更大（4~6）、间隔 0.5 拍；新增 `tag:'chain'` 挂声；`bpm 118`；窗口严档。
- 验收：连续抓全 PERFECT。

#### 12-2 武士2 · id `samurai2`
- 差异【确认】：新增**连斩**；**左右反转**也不改节奏。
- 要做：3~4 连斩 + `tag:'mirror'` 画面翻转；`bpm 132`；窗口严档。
- 验收：镜像段拍位不变。

#### 12-3 雨刷2 · id `wiper2`
- 差异【确认】：新增**左右交替跳**；难度与原版接近。
- 要做：`tag:'L'/'R'` 交替；`bpm 120`。原作参考曲《Wiper》。
- 验收：左右交替全 PERFECT。

#### 12-4 打拍子 High-Five Fever · id `beatkeep`
- 玩法【确认】：每拍**双手击掌**；cue 令停 → **下一拍**停；cue 令三连 → **1 拍内 3 下**再恢复；分辨「1,2,3」与「3,2,1」呼叫。難しい，目标是能不看画面玩。
- 谱面：`bpm 128`；每拍 `tap tag:'clap'`；停拍 `{kind:'dont'}`；三连 `{beat:b},{beat:b+1/3},{beat:b+2/3}`；40 拍。窗口严档、`missReach 0.22`。
- 画面：舞台/人群；玩家与两侧伙伴击掌；停拍时双手叉腰定格；三连时残影 3 道；呼叫数字气泡（可弱化）。
- 音频：新增 `clap`（noise 0.05）、`call123`/`call321`（三种音高顺序不同）、`stop`（square 低）。
- 要做：`dont` 停拍；三连 1/3 拍间隔；两种呼叫音色顺序可分辨。
- 验收：40 拍 + 停 + 三连全 PERFECT。

#### 12-5 REMIX 12 · id `remix12`
- 收录【确认】：棒つかみ２→侍２→ワイパー２→手拍子。
- 要做：`makeRemix({kits:[KitGrabstick2,KitSamurai2,KitWiper2,KitBeatkeep]})`。
- 备注【确认·玩家攻略】：速度普通但气氛偏成人、不明亮。

---

### 11.13 第 13 组

#### 13-1 回收2 · id `recycle2`
- 差异【确认】：罐的数量比原版多；难度变化不大。
- 要做：红蓝交替更密（组数 8→12）；`bpm 118`；窗口标准。
- 验收：红蓝密集交替全 PERFECT。

#### 13-2 与PET跳绳2 · id `petrope2`
- 差异【确认】：比原版**更快**；乱了就看教练动作找回节奏。
- 要做：`bpm 144`；双跳更频；窗口严档。原作参考曲《Oh!僕の甘いドーナツ》。
- 验收：超快每拍全 PERFECT。

#### 13-3 THE A2 · id `thea2`
- 差异【确认】：新增 **3 字与 5 字词**；难度变化不大。
- 要做：词表加 3/5 字词（如 `TEA`/`SODA`/`COCOA` 之外的 3 字与 5 字组合）；`bpm 104`。
- 验收：新词速全 PERFECT。

#### 13-4 屈伸菌 Germ Aerobics · id `flexgerm`
- 玩法【确认】：细菌屈伸体操；**两种人声 cue = 快/慢**；**慢模式中间空一拍呼吸**。画面 flashy 全是干扰，只听音频。
- 谱面：`bpm 112`；快模式每拍 `hold dur:0.5`；慢模式 `hold dur:1` 且中间空一拍（无 cue 或 `dont`）；8 组快慢交替。窗口标准。
- 画面：培养皿/显微背景；细菌群体按拍屈伸；玩家菌居中；快模式颜色偏暖、慢模式偏冷；呼吸拍画面静止 + 气泡。
- 音频：新增 `germFast`（square 高双音）、`germSlow`（square 低长音）、`breath`（noise 0.15 轻）。
- 要做：`onHoldStart` 下屈、`onHoldEnd` 起身；慢模式呼吸拍必须留空。
- 【需确认】按下/松手与屈/伸的对应语义（§17）；当前按「按下=下屈、松手=起身」实现。

#### 13-5 REMIX 13 · id `remix13`
- 收录【确认】：リサイクル２→PETとなわとび２→THE A２→くっしん菌。
- 要做：`makeRemix({kits:[KitRecycle2,KitPetrope2,KitThea2,KitFlexgerm]})`。

---

### 11.14 第 14 组

#### 14-1 守护者2 · id `guardian2`
- 差异【确认】：**呼叫加一种**；速度更快。
- 要做：第三种呼叫 `tag:'c'`（4 音 → 掷在 b+4）；`bpm 124`；窗口严档。
- 验收：三种呼叫都判。

#### 14-2 食材准备2 · id `kitchen2`
- 差异【确认】：基本同原版，但**三个一起飞来的情况更多**。
- 画面：复用 `KitKitchen`（`assets/scenes/kitchen/` `scn-kitchen` 分包），`O.alt=true` 切 type_01 深绿 diner 素材：`bg_alt.jpg` + `cook_body_alt.png`（紫T黑X背带）+ `cook_idle_alt/sway1_alt/ouch_alt/arm_alt/arc_alt/flash_alt`，猫/蔬菜/表情与 base 共用。
- 要做：三连组数增加（黄菜后双点 → 三点）；`bpm 122`。
- 验收：三连密集段全 PERFECT。

#### 14-3 捏捏研究室2 · id `pinchlab2`
- 差异【确认】：基本同原版，**蓝色中途插入的模式增多**。
- 要做：蓝泡 `tag:'blue'` 插入频率提高；`bpm 112`；窗口严档。
- 【需确认】蓝泡规则（§17），与 2-4 同步校正。

#### 14-4 候鸟 Synchro Wings · id `migratory`
- 玩法【确认】：模仿头鸟振翅——记住**速度/停顿/起停**，**下一拍起**逐拍复述（与雨刷同逻辑）。やさしい。
- 谱面：`bpm 108`；头鸟示范 `b..b+3`（快/慢/停混合）→ 玩家 `b+4..b+7` 复述；快振翅 = `tap`，慢振翅 = `hold dur:1`【推断】，停 = `dont`；6 组。窗口宽档。
- 画面：天空/迁徙队列；头鸟在左示范，玩家鸟在右；振翅为双臂上下（`Art.limb` 角度摆动）；复述成功队列发光。
- 音频：新增 `flapF`（noise 0.04）、`flapS`（noise 0.12）、`lead`（triangle 呼叫）。
- 要做：示范队列 + 复述 cue；快/慢/停三种 tag；示范与复述节奏型严格一致。
- 验收：6 组复述全 PERFECT。

#### 14-5 REMIX 14 · id `remix14`
- 收录【确认】：ガーディアン２→下ごしらえ２→プチプチ研究室２→わたり鳥。
- 要做：`makeRemix({kits:[KitGuardian2,KitKitchen2,KitPinchlab2,KitMigratory]})`。
- 解锁【确认·原作】：原作通关 REMIX 14 解锁「キャラクター紹介」；本项目对应形态需确认（§17）。

---

### 11.15 第 15 组

#### 15-1 屈伸菌2 · id `flexgerm2`
- 差异【确认】：新增**快速动作**，且快速动作固定 **3 次**。
- 要做：快模式改为固定 3 连 `hold dur:0.5`；`bpm 120`；窗口严档。
- 验收：3 连快动作全 PERFECT。

#### 15-2 那个的饵食2 · id `dino2`
- 差异【确认】：新增**飞得更高的饵食**；要记住饵食飞来的节奏。
- 要做：加 `tag:'high'`（更高抛物线、飞行拍数更长，`pre` 相应加大）；反拍结构保留；`bpm 108`。
- 验收：高飞与常规饵食都判。

#### 15-3 打拍子2 · id `beatkeep2`
- 差异【确认】：新增**定格 pose**；要能不看画面取节奏。
- 要做：加 `{kind:'hold',dur:1,tag:'pose'}`；`bpm 132`；窗口严档。
- 验收：pose 后回到每拍。

#### 15-4 候鸟2 · id `migratory2`
- 差异【确认】：新增**快速振翅**模式；快速振翅时 **A 轻点（ちょん押し）**。
- 要做：快段用 `tap`（而非 hold）；慢段仍 hold；`bpm 116`；窗口标准。
- 验收：快/慢两种复述都判。

#### 15-5 REMIX 15 · id `remix15`
- 收录【确认】：くっしん菌２→アレのエサ２→手拍子２→わたり鳥２。
- 要做：`makeRemix({kits:[KitFlexgerm2,KitDino2,KitBeatkeep2,KitMigratory2]})`。

---

### 11.16 第 16 组（REMIX 16~20）

#### 16-1 REMIX 16 · id `remix16`
- 收录【确认】7 段：`umbrella2, cheek2, dialogue2, hoop2, crabs2, shoot2, thea2`。
- 实现：`makeRemix({kits:[…7 个], bars:4})`；加载序在全部所用 kit 之后。段序按上列收录顺序落地（与原作段序差异见 §17）。

#### 16-2 REMIX 17 · id `remix17`
- 收录【确认】5 段：`thunder2, samurai2, grabstick2, recycle2, beatkeep2`。
- 实现：`makeRemix({kits:[…5 个], bars:4})`。

#### 16-3 REMIX 18 · id `remix18`
- 收录【确认】8 段：`rollmarch2, softcatch2, hurdle2, frisbee2, shoot2, wiper2, kitchen2, flexgerm2`。
- 备注：另一来源（ステージ一覧）多列 `stuntbike`（カーアクション）共 9 段；当前按 8 段收录落地（§17）。
- 实现：`makeRemix({kits:[…8 个], bars:4})`。

#### 16-4 REMIX 19 · id `remix19`
- 收录【确认】18 段：`umbrella2, cheek2, dialogue2, frogrocket2, sneezymoon2, bugcatch2, dancer2, hoop2, scrub2, shoot2, grabstick2, thea2, petrope2, recycle2, pinchlab2, kitchen2, guardian2, dino2`。
- 实现：`makeRemix({kits:[…18 个], bars:4})`（一轮 18 段，4 小节片段轮换；`loops` 与加速待官方视频确认，§17）。

#### 16-5 REMIX 20 · id `remix20`
- 收录【确认】**全部 30 个基础关（原版）**：第 1~6 组 24 个 + `grabstick, petrope, guardian, beatkeep, flexgerm, migratory`。
- 实现：`makeRemix({kits:[…30 个], bars:4, speedRamp:0.01})`——30 段 × 4 小节片段，曲速逐段 +1%，连击跨段、一次结算。
- 验收：30 段整段自动演奏全 PERFECT、`maxCombo` 跨段、结算写入 `remix20`。

---

### 11.17 与原作差异登记（落地时逐项对齐）

1. **飞盘飞行拍数**：原作 7 拍（Game8 + Gamereactor 双来源确认），本项目已对齐：`PRE_BEATS=7`、每 8 拍一盘 `[7,15,23,31,39]`、轨迹拉长 7 拍；`frisbee2` 同步并增加遮挡段。
2. **REMIX 段长**：`makeRemix` 已支持 `beatRange`/`bars`/`loops`/`speedUpLastLoop`/`speedRamp` 片段轮换（§6、§11.0）。当前 REMIX 8、10、16~20 使用片段轮换；REMIX 1~7、9、11~15 仍为 4 段整关串接（其余原作 REMIX 的轮换周数与加速待官方视频确认）。
3. **评级名与门槛**：原作 オモテ = Keep Trying / Good / Really Good / Amazing（奖牌），另有随机出现的 Perfect 机会；ウラ = Try Again / Ok / Just Ok / Superb；日文 = ファイト！/ いい感じ / 最高。本项目三档 = 再练一次 / 合格通过 / 完美演出。对应：再练一次=ファイト！，合格通过=いい感じ/Good/Ok（解锁下一关），完美演出=最高/Amazing/Superb（奖牌）。原作「最高」允许 2~3 次失误，本项目完美演出要求 0 失误 + ≥80% perfect，是更严的自定义标准，需在菜单/结算文案里说明。
4. **判定窗口与 BPM**：原作未公开数值，本项目三档窗口与各关 bpm 为自定，落地后按手感微调。
5. **单键化**：原作 A + 方向键（部分关长按），本项目单触点 tap/hold/dont + tag（§11.0 映射表）。
6. **音乐**：原作为授权乐曲（《My Telepathy！》《踊ればDance！》《Love me forever》等），本项目旋律/鼓点/音效全部原创合成，曲名仅作风格与曲速参考。
7. **额外模式**：原作另有 キッサ店 / リズムおもちゃ / ビートスペル / ドラムレッスン / スコアアタック / ナイトモード / みんなで遊ぶ，随通关与奖牌解锁；其玩法资料待提供，需确认后落地（§17）。

---

## 12. 标准开发流程

> 第二阶段按原版素材 / 演出 / 音频逐关还原的取证方法、SOP、检查表与 1-1 复盘见 `docs/LEVEL-REMAKE-GUIDE.md`。

### 12.1 新增一个基础关

1. 读 §11 对应机制；有【需确认】先按 §17 核实。
2. 写 `js/games/<id>.js`（§7 骨架），谱面/旋律/鼓点/造型一次到位。
3. 同步 `game.js` + `web/boot.js` 加载项。
4. 可选：菜单 `drawIcon` 加 case。
5. 本地验证：`node tools/serve.js`（另开终端）→ `node tools/verify.js <id>` → 全 PERFECT、0 报错；`node tools/snap.js <id> <id>:play` 目检造型。
6. 提交（独立一次提交，便于回退）→ 推送 → 线上核对（§14）。
7. 微信端由用户拉取后在开发者工具验证；agent 本机无法跑微信端，涉及真机取证时先推送诊断提交再请用户回传日志。

### 12.2 新增变奏 / REMIX

- 变奏：按 §11 对应「2」关条目的差异覆盖原 kit（通用做法见 §11.0）；文件名 `<id>2.js`，导出 `KitXxx2` 并挂 `getLevel('<id>2').impl`。
- REMIX：`js/games/remixN.js` 一行 `makeRemix({kits:[…]})`，收录关单见 §11 各组 REMIX 条目；加载序放在所用 kit 之后。长 REMIX 加 `bars:4`（片段轮换），循环多周加 `loops`/`speedUpLastLoop`，逐段抬速加 `speedRamp`（§6）。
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
- 微信上传忽略：`project.config.json` 的 `packOptions.ignore` 已排除开发目录/文件（`tools web docs .github .git node_modules` 及 `README.md index.html .gitignore .eslintrc.js project.private.config.json`），上传包只含 `game.js / game.json / project.config.json / js/**`。临时产物（`tools/.chrome-*`、`tools/shots`、日志、空目录）及时删除，不留在仓库。

---

## 15. 已知坑与历史决策

1. **版本纠正**：Groove（Switch 2026）。早期按 DS/Wii 旧作做的 8 关（karate/clappy/spirits/tweezers/glee/fillbots/lockstep/munchy）已删除，git 历史可查；关卡表以 Groove 80 关为准。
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

- 图片素材均取自原版（`out_png` 图集/截图）裁切压缩，不含任何第三方音频素材：① `assets/comics/` 下 37 组 × 4 格四格漫画 JPG（440×264，q74，约 2.2MB），在各关待机界面作为"说明书"卡片每 2.1 秒翻一格展示；② `assets/scenes/<关卡id>/` 各关原版舞台/角色立绘（bg 1200×675 JPG q82 + 立绘 PNG FASTOCTREE 量化 128 色，单关约 90–260KB），`js/games/<id>.js` 的 `draw()` 通过 `Art.image('assets/scenes/<id>/…')` 懒加载绘制。部署时随 `assets/` 一并拷入 GitHub Pages 站点（见 `.github/workflows/deploy-web.yml`），微信小游戏包内同样携带该目录（注意总包 4MB 上限，加素材时需控制单关体积）。
- 视觉与听感升级（2026-12-16）中的其余部分为程序原创：粗墨线卡通原语（`Art.ball/rays/panel/sparkle/text` + 高光描边版 `circle/rrect/limb`）、分层风景 `backdrop`、卡通脸与小人、渐变描边 UI（菜单/待机/倒计时/HUD/闪字/横幅/结算，仍用于菜单与未重做关卡）、波形合成旋律 + 自动和弦/贝斯/鼓组伴奏；不含任何外部音频文件。**例外**（2026-12-17/18）：`hoop`（1-1）独立关卡用原版实录裁剪的 `hoop_bgm.mp3`（2026-12-19 起 1-1 改纯伴奏 `hoop_bgm2.mp3` + 原版 SE 池 `assets/scenes/hoop/se_*.wav`），`hoop2`（9-1）用原版曲 `t_wakuwaku` 裁出的无口号伴奏 `hoop_bgm2.mp3`（见 §9.5）。
- 关卡名称与玩法机制参考原作公开攻略；已重做关卡的角色/舞台使用上述原版图集素材（`assets/scenes/`），其余关卡仍为程序原创生成。
- 军装风格元素一律采用通用军装：素帽无帽徽，画面保持无国旗/军徽/领章肩章/旗帜文字等国家或军队标志（项目既有素材约束）。
- 攻略来源（机制考证用，§11 逐关规格的依据）：
  - Game8 日文「ステージ一覧と数・クリアのコツ」（全 80 关逐关攻略要点 + 使用楽曲 + 解放条件）：https://game8.jp/rhythm-tengoku-ms/795085
  - Game8 日文「リミックスステージ一覧・収録ステージ」（REMIX 1~20 收录关单）：https://game8.jp/rhythm-tengoku-ms/795362
  - Game8 日文「操作方法と遊び方」（A 键 + 方向键、长按、多人模式仅 A）：https://game8.jp/rhythm-tengoku-ms/794856
  - Gamereactor 全 30 基础关攻略（英文，含变奏差异与完美要点）：https://www.gamereactor.eu/rhythm-paradise-groove-guide-how-to-perfect-all-30-base-solo-mini-games-1741843/
  - IGN Stage List（オモテ 1~8 组关单与一句话简介）：https://www.ign.com/wikis/rhythm-heaven-groove/Stage_List
  - IGN Flipside Stage List（ウラ 第 9 组关单 + ウラ评级名；该页仍在补完）：https://www.ign.com/wikis/rhythm-heaven-groove/Flipside_Stage_List
- 考证结论已并入 §11；来源之间冲突或缺失的部分在 §11 就地标【需确认】并汇总到 §17。
- 官方文本交叉核对（2026-12-16，仅作文字参考，未拷贝任何文件/素材进仓库）：比对了本体提取目录中官方简体中文文本表（`mesg/CN/CNzh/game_inst.msbt`、`game_name.msbt`、`reading_text_*.msbt`）——其中各关操作说明与现实现的机制一致（如轻轻接住=好布丁接住+激光消灭坏东西、与PET跳绳2=双跳后节拍反转、哈啾月亮2=曲子时快时慢、雨伞2=全员齐拍+快节奏、屈伸菌=快慢人声与慢模式呼吸空拍、候鸟=跟随头鸟动作等）；官方中文译名将 REMIX 记为「混奏 1~20」、「洗地刷」记为「弟地刷」、「哈湫月亮」记为「哈啾月亮」，本作保留现有译名（避免改动 80 关文案与存档 key）。REMIX 段序/轮换周数等结构化数据不在文本表中，§17 第 6、7 项仍待确认。

---

## 17. 待确认资料汇总

§11 已把 80 关的玩法、谱面、画面、音频、要做、验收逐条写全；下列条目是**来源冲突或资料缺失**的点，已在 §11 就地标注，落地对应关卡前逐项核实。
核实方法：§16 攻略页交叉比对 +「Rhythm Heaven Groove ALL 80 Minigames」全流程视频逐帧对照（数拍、数段、看按键时机）。核实后同时更新 §11 对应条目与本清单。

| # | 待确认内容 | 涉及关卡 | 当前暂行做法 |
|---|---|---|---|
| 1 | 飞车特技倒数归 **0** 还是 **1** 踩油门（Game8 与 Gamereactor 表述冲突） | `stuntbike` / `stuntbike2`（§11.2 2-2、§11.7 7-1） | 按倒数到 0 的那一拍判 tap，代码注释标注冲突 |
| 2 | 蓝泡的操作规则（原版蓝罐等第二个空拍；2 代蓝泡插入序列） | `pinchlab` / `pinchlab2`（§11.2 2-4、§11.14 14-3） | 蓝泡按 `dont`（忍住不按）实现 |
| 3 | 长喷嚏 / 短喷嚏与冲刺按键时机的精确映射 | `sneezymoon` / `sneezymoon2`（§11.3 3-2、§11.8 8-2） | 长喷嚏 = 示警后第 3 拍、短喷嚏 = 第 2 拍 |
| 4 | 按下 / 松手与「屈 / 伸」的对应语义 | `flexgerm` / `flexgerm2`（§11.13 13-4、§11.15 15-1） | 按下 = 下屈、松手 = 起身（hold） |
| 5 | 慢振翅是否为长按、快振翅轻点的拍密度 | `migratory` / `migratory2`（§11.14 14-4、§11.15 15-4） | 慢 = `hold dur:1`、快 = `tap`、停 = `dont` |
| 6 | REMIX 18 是 8 段还是 9 段（収録表 8 段，ステージ一覧 多列 カーアクション） | `remix18`（§11.16 16-3） | 按 8 段收录表实现 |
| 7 | REMIX 16 / 17 / 19 / 20 的**段序**（収録表按倒序列出）与 `loops` 周数、末周加速幅度 | `remix16` `remix17` `remix19` `remix20`（§11.16） | 按 §11.16 列出的顺序、4 小节片段轮换 |
| 8 | 飞盘飞行拍数与出盘间隔的官方节拍对齐（原作 7 拍飞行已双来源确认，间隔为推断） | `frisbee` / `frisbee2`（§11.17-1） | `PRE_BEATS=7`、每 8 拍一盘 |
| 9 | 原作通关奖励在本项目的对应形态：REMIX 6 →「深海」、REMIX 8 →「ウラ / バー / スコアアタック / ドラムレッスン」、REMIX 14 →「キャラクター紹介」 | `remix6` `remix8` `remix14`（§11.6、§11.8、§11.14） | 沿用现有「通关解锁下一关」链路，奖励入口形态待定 |
| 10 | 额外模式玩法资料**待提供**：キッサ店 / リズムおもちゃ / ビートスペル / ドラムレッスン / スコアアタック / ナイトモード / みんなで遊ぶ（官方中文名参考：秘密 / 咖啡店 / 酒吧 / 打鼓课程 / 节奏玩具 / BeatSpell / 深海 / 角色介绍 / 高分挑战 / 更换成员 / 登录名字 / 大家的玩具；另有双人小游戏 动物快递 / 节奏除毛 / 怪物网球 / 忍者们 / 细菌博士 / 排球？ / 炸弹天使 / 点心 / 摔角手竞赛 / 节奏对对碰 各 3 关） | 全线附加内容（§11.17-7） | 资料到位后按 §11.0 通用约定补写逐关规格 |