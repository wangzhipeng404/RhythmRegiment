# 节奏天团

按《节奏天国 Groove》（Rhythm Heaven Groove，Switch 2026）单人模式的**真实 80 关结构**复刻的单键节奏小游戏合集：**没有滚动音符条**，完全靠"画面 cue + 声音 cue"的时机做 点按 / 按住松手 / 忍住别点 三种操作。所有小游戏共用一个 cue 内核（PERFECT/GOOD/MISS 判定 + 连击倍率 + 三档评级 + 程序合成旋律与音效），配合段位养成与本地存档。

- 平台：微信小游戏（横屏）+ 浏览器（同一套逻辑）
- 资源：**关卡角色与舞台从第 1 关起逐组改用原版素材**（由 `out_png` 图集裁切拼装，存于 `assets/scenes/<关卡id>/`，未重做的关卡暂为程序绘制粗墨线卡通）+ 程序合成 WAV 旋律/和弦/贝斯/鼓组/音效；待机界面"说明书"卡片的四格漫画（`assets/comics/<key>_<1..4>.jpg`，37 组 × 4 格）取自原版游戏截图裁切并压缩为 440×264 JPG
- 结构：16 组 × 5 关 = 80 关；每组 = 4 个小游戏 + 1 个 REMIX；第 16 组为 REMIX 16~20
- 30 个基础小游戏各出现两次（原版 + 「2」变奏版：新编曲、更严判定或新增节奏型）
- 开发文档：[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) —— 接手开发必读（内核契约 / kit 规范 / **80 关逐关施工规格：玩法·谱面·画面·音频·要做·验收** / 验证与部署流程）

## 关卡表（80 关）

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

**实现进度**：80 关全部完成并可玩（30 个基础关 + 30 个「2」变奏关 + 20 个 REMIX），已通过全量自动验收。

### 第 1 组玩法

| 关 | 核心玩法 |
|---|---|
| 跳圈圈 | 一排小人轮流喊 ぱ・ぴ・ぷ・ぺ，轮到你喊 ぽ 的那一拍点按跳起钻圈；判定严，靠听不靠看 |
| 雨伞 | 拍点上**按住**＝开伞、拍点上**松手**＝收伞，两个时机都要准；旁边三人提前一拍做给你看 |
| 飞盘 | 你是狗：主人扔盘后飞盘在空中飞七拍（每 8 拍一盘），到拍点点按跳起接住；后半段变密 |
| 那个的饵食 | 长颈龙吃花；配人声流行曲，拍点带反拍，花到嘴边的那一刻点按 |
| REMIX 1 | 上面四关连演，段间只换两拍气口，连击跨段延续，整段结束统一结算 |

## 养成系统

- **段位**：新手 → 学徒 → 熟手 → 高手 → 大师 → 节奏之星（按累计节奏点晋升，阈值按 80 关规模设定）
- **节奏点**：每关按 PERFECT/GOOD/连击结算；通过一关解锁下一关
- **评级**：完美演出（零 MISS 且八成 PERFECT）/ 合格通过 / 再练一次
- **存档**：段位 / 解锁进度 / 当前组 / 各关最高分与最佳连击，本地持久化（`wx.setStorageSync`）
- **主菜单**：16 个组号导航 + 当前组 5 张原创图标卡片 + 星级最佳成绩 + 段位进度条 + 音效开关

## 目录结构

```
├── js
│   ├── common
│   │   ├── base.js                    // 画布 / 时间 / 程序合成音频 / 场景切换 / 统一输入
│   │   └── save.js                    // 段位 / 存档 / 解锁
│   ├── core
│   │   ├── art.js                     // 原创扁平美术原语（小人/脸/肢体/背景/星）
│   │   ├── rh.js                      // cue 内核 makeRH：pattern 判定/连击/计分/旋律鼓点/结算 UI
│   │   └── remix.js                   // REMIX 内核 makeRemix：多 kit 连演/跨段连击/统一结算
│   ├── games
│   │   ├── index.js                   // 80 关登记表（16 组 × 5 关）
│   │   ├── <基础关>.js                 // 30 个基础关：hoop / umbrella / frisbee / dino / frogrocket / stuntbike / hurdle / pinchlab / kitchen / sneezymoon / crabs / rollmarch / cheek / dialogue / recycle / dancer / bugcatch / thunder / softcatch / wiper / shoot / scrub / thea / samurai / grabstick / petrope / guardian / beatkeep / flexgerm / migratory
│   │   ├── <基础关>2.js                // 30 个「2」变奏关，复用原版 kit 并改谱面/判定/表现
│   │   └── remix1.js … remix20.js     // 20 个 REMIX（makeRemix 连演；remix16~20 为 4 小节片段轮换混演）
│   └── scenes
│       └── menu.js                    // 选关主菜单（组导航 + 卡片）
├── web                                // 浏览器兼容层 + 一键启动
├── tools                              // 本地服务 / 自动验收 / 目检截图（开发期工具）
├── docs/DEVELOPMENT.md                // 开发文档
├── game.js                            // 入口：按序加载各模块 + 主循环
├── game.json
├── project.config.json
└── project.private.config.json
```

## 运行

### 微信小游戏

用微信开发者工具打开本目录（`compileType: game`，横屏），即可编译预览。

### 浏览器

双击 `web/start.bat`（或直接打开 `web/index.html`），即可在浏览器中游玩，玩法与存档完全一致。竖屏打开会提示旋转手机，横屏后自动开始。

### 开发期验证

```bash
node tools/serve.js                 # 起本地服务 http://127.0.0.1:8124/web/index.html
node tools/verify.js                # headless 自动演奏全部已实现关卡，核对结算与报错
node tools/verify.js hoop remix1    # 只跑指定关
node tools/snap.js umbrella:play    # 目检截图 → tools/shots/
```

详见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) §2、§13。

## Web 版说明

`web/` 目录包含一个浏览器兼容层（`wx-shim.js`），将微信小游戏 API（`wx.createCanvas`、`wx.onTouch*`、`wx.createInnerAudioContext`、`wx.setStorageSync` 等）映射到浏览器等价物（Canvas 2D、触摸/鼠标事件、HTMLAudio、localStorage），使 `js/` 下的全部游戏逻辑**零修改**直接复用：

- 音频：WAV 程序合成 → Blob URL → HTMLAudioElement 播放
- 存档：`wx.setStorageSync` → `localStorage`
- 触摸：`wx.onTouchStart/Move/End` → 浏览器 touch + mouse 事件

## 玩法内核说明

- 每个小游戏是一份 **kit**（`pattern` + `song` 旋律 + `drums` 鼓点 + 场景绘制 + 音效钩子）。单关由 `makeRH(kit)` 消费；REMIX 由 `makeRemix({kits:[…]})` 把同一批 kit 连成不间断混演，因此 20 个 REMIX 不需要重复写美术与逻辑。
- `pattern` 元素：`{beat, kind: tap|hold|dont, dur, pre, tag}`；`beat` 可为小数表示反拍。
- `hold` 为两段判定：按下记一次精度、松手记一次精度，松太早或按住不放都算 MISS。
- `dont` 在窗口内没点即 PERFECT，点了算失误。
- `song`/`drums` 为原创合成伴奏：旋律用多波形拨弦音色（三角+锯齿+八度泛音+轻颤音），内核自动叠加 C–G–Am–F 和弦铺底/贝斯/军鼓/沙锤，节奏 cue 由声音承载。
- 第 1 组（hoop / umbrella / frisbee / dino）的角色与舞台已改用原版素材重做（`assets/scenes/<id>/`）；其余关卡暂为程序绘制的粗墨线卡通造型（高光/暗面/墨线描边），正逐组替换。