# 军训节奏 · 游戏集合

以**军训科目**为主题的节奏游戏合集。所有关卡共用同一个节奏内核（节拍轨道 + PERFECT/GOOD/MISS 判定 + 连击加速 + 三档评级 + 程序合成口号音），每关换一套"输入方式"和科目剧情，配合军衔养成与本地存档。

- 平台：微信小游戏（横屏）
- 资源：程序绘制士兵 + 程序合成音效 + 3 张生成场景图，无第三方版权风险

## 科目一览（8 关 · 四章）

| 章 | 科目 | 核心玩法 |
|---|---|---|
| 一 基础队列 | 齐步走 | 跟口号 1-2-3-4 单点入门 |
| 一 基础队列 | 正步 | 抬腿更高、节拍更密、判定更严，漏拍栽跟头 |
| 一 基础队列 | 跑步走 | 高速连续点击，连击越高越快 |
| 二 队列变化 | 立定 | 跑段点拍，口令后立刻停手屏息 |
| 二 队列变化 | 左 / 右转 | 轨道分上下两行，按节拍点屏幕对应半边 |
| 三 刺杀格斗 | 报数 | 只点轮到自己的编号，其余忍住 |
| 三 刺杀格斗 | 军体拳 | 按出现的方向 ↑↓←→ 在节拍上出拳 |
| 四 军歌 | 拉歌 | 跟着长短音按住音符条、到末尾松手 |

## 养成系统

- **军衔**：新兵 → 列兵 → 下士 → 班长 → 连长 → 标兵（按累计军功晋升）
- **军功**：每关按 PERFECT/GOOD/连击结算，通过科目解锁下一项训练
- **存档**：军衔 / 解锁进度 / 各关最高分与最佳连击，本地持久化（`wx.setStorageSync`）
- **主菜单**：训练场科目卡墙 + 军衔进度条 + 音效开关 + 士兵立绘

## 目录结构

```
├── audio / images                     // images：训练场背景、士兵立绘、拉歌场景
├── js
│   ├── common
│   │   ├── base.js                    // 画布 / 时间 / 程序合成音频 / 场景切换 / 统一输入
│   │   └── save.js                    // 军衔 / 存档 / 解锁
│   ├── core
│   │   ├── soldier.js                 // 士兵绘制原语（腿/臂/躯干/头/标记）
│   │   └── rhythm.js                  // 节奏核心 makeRhythm：节拍队列/判定/连击/计分/轨道与结算 UI
│   ├── levels
│   │   ├── index.js                   // 8 科目登记表
│   │   ├── qibuzou.js  齐步走
│   │   ├── zhengbu.js  正步
│   │   ├── paobu.js    跑步走
│   │   ├── liding.js   立定
│   │   ├── zhuan.js    左右转
│   │   ├── baoshu.js   报数
│   │   ├── juntiquan.js 军体拳
│   │   └── lage.js     拉歌
│   └── scenes
│       └── menu.js                    // 主菜单：训练场
├── .eslintrc.js
├── game.js                            // 入口：按序加载各模块 + 主循环
├── game.json
├── project.config.json
└── project.private.config.json
```

## 运行

### 微信小游戏

用微信开发者工具打开本目录（`compileType: game`，横屏），即可编译预览。

### 浏览器

双击 `web/start.bat`（或直接打开 `web/index.html`），即可在浏览器中游玩，玩法与存档完全一致。

## Web 版说明

`web/` 目录包含一个浏览器兼容层（`wx-shim.js`），将微信小游戏 API（`wx.createCanvas`、`wx.onTouch*`、`wx.createInnerAudioContext`、`wx.setStorageSync` 等）映射到浏览器等价物（Canvas 2D、触摸/鼠标事件、Web Audio、localStorage），使 `js/` 下的全部游戏逻辑**零修改**直接复用：

- 音频：WAV 程序合成 → Blob URL → HTMLAudioElement 播放
- 存档：`wx.setStorageSync` → `localStorage`
- 图片：`wx.createImage` → `new Image()`，路径自动补 `../` 前缀
- 触摸：`wx.onTouchStart/Move/End` → 浏览器 touch + mouse 事件

## 说明

- 各关卡通过 `js/core/rhythm.js` 的 `makeRhythm()` 复用判定、轨道、连击加速、计分与结算逻辑，只在科目模块内提供差异化钩子（背景、音效、命中处理、画面）。
- 素材为通用军装风格，不含真实军队标志。
