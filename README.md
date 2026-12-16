# 节奏乐园 · 小游戏合集

节奏天国（奇迹之星）式的单键节奏小游戏合集：**没有滚动音符条**，完全靠"画面 cue + 声音 cue"的时机做 点按 / 按住松手 / 忍住别点 三种操作。8 个小游戏共用一个 cue 内核（PERFECT/GOOD/MISS 判定 + 连击倍率 + 三档评级 + 程序合成音效），配合段位养成与本地存档。

- 平台：微信小游戏（横屏）+ 浏览器（同一套逻辑）
- 资源：全部程序绘制扁平角色 + 程序合成 WAV 音效，**不含任何第三方版权素材**

## 小游戏一览（8 关）

| # | 小游戏 | 原型 | 核心玩法 |
|---|---|---|---|
| 1 | 空手道 | Karate Man | 物件飞到拳前的一瞬间点按出拳，三连击要快而稳 |
| 2 | 拍手三人组 | Clappy Trio | 前两人拍完轮到你才拍；三连拍连拍三下；空组忍住 |
| 3 | 打幽灵 | Sneaky Spirits | 紫幽灵探头才打；举白旗的友好幽灵忍住别打 |
| 4 | 拔毛 | Rhythm Tweezers | 毛长出来时按住夹住，到下一个拍点松手拔掉 |
| 5 | 合唱 | Glee Club | 轮到你时按住张嘴唱，唱满两拍在拍点松手收尾 |
| 6 | 加油机器人 | Fillbots | 按住给机器人充能，能量条满时在拍点松手 |
| 7 | 反拍踏步 | Lockstep | 在后半拍踏步；喊"立定"时千万别踩 |
| 8 | 贪吃小和尚 | Munchy Monk | 点心飞来点按接住；喊"嚼"时按住嚼满一拍松手 |

## 养成系统

- **段位**：新手 → 学徒 → 熟手 → 高手 → 大师 → 节奏之星（按累计节奏点晋升）
- **节奏点**：每关按 PERFECT/GOOD/连击结算；通过一关解锁下一关
- **评级**：完美演出（零 MISS 且八成 PERFECT）/ 合格通过 / 再练一次
- **存档**：段位 / 解锁进度 / 各关最高分与最佳连击，本地持久化（`wx.setStorageSync`）
- **主菜单**：8 张原创图标卡片 + 星级最佳成绩 + 段位进度条 + 音效开关

## 目录结构

```
├── js
│   ├── common
│   │   ├── base.js                    // 画布 / 时间 / 程序合成音频 / 场景切换 / 统一输入
│   │   └── save.js                    // 段位 / 存档 / 解锁
│   ├── core
│   │   ├── art.js                     // 原创扁平美术原语（小人/脸/肢体/背景/星）
│   │   └── rh.js                      // cue 内核 makeRH：pattern 判定/连击/计分/结算 UI
│   ├── games
│   │   ├── index.js                   // 8 关登记表
│   │   ├── karate.js   空手道
│   │   ├── clappy.js   拍手三人组
│   │   ├── spirits.js  打幽灵
│   │   ├── tweezers.js 拔毛
│   │   ├── glee.js     合唱
│   │   ├── fillbots.js 加油机器人
│   │   ├── lockstep.js 反拍踏步
│   │   └── munchy.js   贪吃小和尚
│   └── scenes
│       └── menu.js                    // 选关主菜单
├── web                                // 浏览器兼容层 + 一键启动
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

## Web 版说明

`web/` 目录包含一个浏览器兼容层（`wx-shim.js`），将微信小游戏 API（`wx.createCanvas`、`wx.onTouch*`、`wx.createInnerAudioContext`、`wx.setStorageSync` 等）映射到浏览器等价物（Canvas 2D、触摸/鼠标事件、HTMLAudio、localStorage），使 `js/` 下的全部游戏逻辑**零修改**直接复用：

- 音频：WAV 程序合成 → Blob URL → HTMLAudioElement 播放
- 存档：`wx.setStorageSync` → `localStorage`
- 触摸：`wx.onTouchStart/Move/End` → 浏览器 touch + mouse 事件

## 玩法内核说明

- 每关只向 `makeRH()` 提供一份 `pattern`（`{beat, kind: tap|hold|dont, dur, pre}`）+ 场景绘制 + 音效钩子；判定、连击倍率、倒计时、结算与返回按钮全部由内核统一处理。
- `hold` 为两段判定：按下记一次精度、松手记一次精度，松太早或按住不放都算 MISS。
- `dont` 在窗口内没点即 PERFECT，点了算失误。
- 全部角色与场景为程序绘制的原创扁平造型，音效为程序合成，无第三方素材。