# 逐关原版还原方法论（1-1 跳圈圈复盘）

> 本文沉淀 1-1 `hoop` 从「程序绘制 + 合成音效」重做为「原版素材 + 原版演出时间轴 + 原版 SE 调度」的全过程，用来指导后续 29 个 base 关按原版还原。
> 核心原则：**先读原版逻辑（rea/Ghidra 反编译源码）→ 再用 Eden 实机黑盒取证（音频回环 + 标量帧 + 受控按键扫描）验证 → 最后只改 `draw()` / 声音等视觉相关逻辑，玩法契约不动。**

---

## 1. 证据优先级与省积分原则

四层证据（从高到低）：

1. **原版源码/反编译**（rea + Ghidra）：状态机、时间轴、常量、音效 ID、资源名。
2. **原版原始资源**（`out_png` 图集、RomFS raw 音频 `.cwv`、文本表）：素材本体与结构。
3. **Eden 实机受控实验**（回环录音 + NCC 模板匹配、ROI 标量帧、OCR）：运行时真相。反编译不明、命名不可信处以此为准。
4. **已有实录 / 攻略**（`docs/DEVELOPMENT.md` §11、§16）：补全机制与文案；与 1–3 冲突时以 1–3 为准。

省积分（少读图）原则：

- 不靠整屏截图肉眼比对：先 OCR（`insp/ocr.ps1`）确认画面状态；再靠颜色掩膜 / 连通域 / 行列投影等标量特征量位置、尺寸、时间；只有标量定不了的关键帧才 `Read` 图片。
- 音频结论靠 `ncc_full` 数字，不靠听。
- 每个结论必须能写成可复现数字：相关系数 r、采样时刻、秒、拍数、归一化坐标（`x/W, y/H` 或 `×H`）。不写「差不多」。

---

## 2. 标准作业流程（SOP）

### Step 0 准备

- 读 `docs/DEVELOPMENT.md` §11 该关条目、`docs/REMAINING-LEVELS.md` 该关状态、§9.5 原版音频约定。
- 查 `out_png` 对应 `scene/<场景>/type_XX` 图集与漫画（`epilogue|prologue`）；查 RomFS 原始音频（如 `ring_se/ring_00_*.cwv`、`sound/sm/showtime/*.cwv`）；文本表只作文案参考，不拷贝文件。
- `git status` 记下工作树里他人的脏文件（例如 crabs 的 `game.json`、`js/core/res.js`、`js/games/crabs.js`、`assets/scenes/crabs/`），全程不 add；涉及共用文件时只加自己的行。

### Step 1 原版逻辑（rea/Ghidra 优先）

- 用 Ghidra 脚本（仓外 `insp/ghscripts/`：`AdrpScan2`、`RangeAdrp` 等）按字符串 / 资源地址段扫 ADRP+ADD 交叉引用，定位引用关卡名、资源路径、音效名的函数，对候选函数反编译。
- 要抓的要素：
  - 状态机 / 阶段与时间轴（统一写成 `u = t − playStart` 的秒或拍）；
  - 输入判定语义：按下 / 松开 / 长按 / 不按，早按与晚按是否对称，判定边界；
  - 声音触发点：哪个函数在什么条件播哪个资源 ID（同一族可能有多个变体）；
  - 绘制常量：位置、尺寸、速度、颜色、透明度曲线、粒子参数、随机种子；
  - 谱面 / 节拍表：cue 序列、间隔拍数、预兆拍。
- 反编译只提供「机制假设」；名字可能骗人（见 §6），必须 Step 3 实机证实。反编译不清楚时，设计一次 Eden 黑盒实验去区分假设，而不是猜。

### Step 2 原版素材（out_png + raw 音频）

- 仓外写 `build_<id>.py`（`C:/Python310/python.exe`，有 cv2/numpy/PIL）：连通域拆件 → 拼装 / 镜像 / 缩放 → 量化导出到 `assets/scenes/<id>/`。
- 规格：背景 1200×675 JPG q82；立绘 PNG FASTOCTREE 量化 128 色；单关约 90–260KB。
- 音频：`.cwv` 为 raw s16le 48k mono，可切片转 wav，也可直接当模板；BGM 用 ffmpeg 编码（`libmp3lame 96k 44.1k stereo`，97s ≈ 1.17MB）。
- 新关素材还要登记分包：`game.json` 的 `subpackages` 加 `{"name":"scn-<id>","root":"assets/scenes/<id>/"}`、`js/core/res.js` 的 `SCN_PACKS` 加 `<id>`、分包根目录放 `game.js` 占位（纯注释一行）。主包 ≤4MB、总分包 ≤30MB。

### Step 3 Eden 实机取证

固定环境（1-1 实测）：

- 窗口 rect 恒 `(415,178,2147,1315)`；客户区相对窗口 `(13,110)` 起 `1706×960`（测量视口按 1706×960，常量一律存归一化比例）。
- 进关流程：Space 开会话/选关 → 「Play Normally」选中 → 过渡到「Let's begin!」→ **N（VK 0x4E）跳过教程**直接进正式曲目。进关前用独立 `probe_now.py` OCR 确认当前画面（不要 `import step_ocr`，它有按键副作用）。
- 不改防火墙、不碰存档/nand、不碰 `qt-config.ini`（保留 `qt-config.ini.bak-before-gdb2`）。

#### A. 音频回环 + 受控按键扫描（最有效，exp3 模式）

- `soundcard` WASAPI loopback：48kHz stereo，blocksize 4800；记录 `rec_t0` 与按键起始 `t_start`；`LAG = (t_start − rec_t0) + 实测补偿`（1-1 约 0.085s，用已知 SE 起音校准；wav_time = perf_rel_tstart + LAG）。
- 拍网格：用视觉过线（ROI 颜色掩膜取圈顶 x 越过玩家锚点 x≈331）产生 CROSS 事件；`tau = mean(t_cross − CUM[c]·BS)`；只接受 `|Δt − ΔCUMS·BS| < 0.22s` 且拍残差 `< 0.75 拍` 的过线，防止漏检 / 假过线污染；1-1 全曲残差稳定在 ±0.005s。视觉过线相对音频拍点有系统性偏置（1-1 约 −0.09s 提前），必须逐 cue 验证残差。
- 受控按键扫描：挑一组 cue，按计划偏移（相对音频拍点）自动按 Space，整段录 wav；用 `ncc_full` 找按键时刻与拍点附近的模板峰值 → 得「偏移区间 → 实际声音」映射表，多条 cue 交叉复现。
- 模板匹配要点：
  - `ncc_full`：FFT 归一化互相关，**采样级**扫描，窗口覆盖候选起音 ±0.3s；450Hz 左右的人声对 8ms 错位就会相位翻转（r 从 0.43 跌到 0），严禁粗网格对齐。
  - 强模板 r≈0.4–0.5 可判定存在；弱模板（如 voice_touch r≈0.20）要看相对峰值与互斥关系（命中 cue 拍点没有 hit 模板、漏拍 cue 没有 po 模板）互证。
  - 不可见的判定边界用不同偏移扫描推断（1-1：−0.08~−0.19s 干净命中 po；−0.08~0 贴拍 touch；−0.19~−0.28 拍点 touch；≤−0.30 忽略；≥0 / 未按 拍点 hit）。

#### B. 画面标量帧（少读图）

- 固定 ROI 30Hz 抓帧，算标量（白色/暗色连通域面积、行列投影边界 top/bot/left/right、轴过线、色块中心等）存 CSV，按时间拟合：轨迹锚点、半径、透明/亮度曲线、阶段起止时间。
- 示例：1-1 量到漏跳原地压扁变宽 ×1.10、下沉 0.0187H、中心 x 不变、ouch 0.56s；iris 三段圆心 / 半径指数曲线；暖色 / 白化加法相位起止秒；星浪速度 / 寿命 / 尺寸 CDF / 色权重。
- 只有标量无法判型时才看少量关键帧；截图不留在仓库。

#### C. 运行细节

- 自动化脚本内联常量（GAPS / CUES / PLAN）；重跑前先 `probe_now.py` 确认 Eden 状态（跑完一关通常停在曲终/结算，需要重新走进关流程）。
- 回环录音偶发 `data discontinuity in recording` 警告，不影响 ncc；录音电平低（peak≈0.05）也不影响归一化匹配。

### Step 4 实现（只改视觉 / 声音相关）

- **硬约束**：`pattern / song / drums / BPM / 判定参数 / hooks / SFX / st.O 契约` 一律不动，只改 `draw()`、纯视觉常量、声音调度（原版音频属特例，按 §9.5 约定并写文档）。
- **变奏隔离**：新演出 / 新音频放 base 关 opts 开关后（`O.cine / O.cinePre / readyBeats / countLead / O.origSe / O.bgm / O.bgmSrc` 等），保证 `hoop2` 等变奏与 REMIX 不受影响；被变奏 / REMIX 共用的 `KitXxx` 常量（GAPS / P / SONG）改动前先评估影响面。
- **draw() 按时间轴组织**：背景 → 动态层 → 角色（按远近 / 层序）→ 前景 → 覆盖相位（加法 / 黑罩）→ 黑闪；坐标用 `W/H` 或 `×H` 比例；测量常量集中命名并注明来源。
- **性能**：大量程序化填充先分桶合并 path 再 fill（1-1 动态地板按 alpha 分 10 桶，每帧 ≤10 次 fill，~2.7k 晶胞）；粒子 / 星浪用确定性种子 PRNG。
- **兜底**：图片未加载时保留程序 fallback；怕首击读图卡顿的素材在 `onStart` 用 `IMG()` 预加载。
- **音频 SE 池**：每种声音一个 `InnerAudioContext`，`onStart` 建立；重触发 `stop() + play()`；BGM 经 `globalThis.__bgmStop` 在切场景时停播。
- **音效映射按「我们的判定结果 → 原版对应声音」**：1-1 原版是早按成功、贴拍算失误的非对称判定，我们保持既有对称窗口不变，只把 good/perfect 映射到原版干净命中声 `voice_po`（`se_po`）、自动漏拍映射原版漏拍声 `voice_hit`（`se_hit`）、手动抢拍映射 `voice_touch`（`se_touch`）。
- 单键关（pattern 无 `hold`）隐藏左右下角操作按钮已由 `rh.js` 统一处理。

### Step 5 验证 / 提交 / 文档

- `node --check js/games/<id>.js`；只做必要的针对性短测（用户偏好：改完交给用户验证，不跑长 verify/snap/CDP，不查 Pages 部署）。
- 提交只 add 本次任务文件，绝不混入他人（crabs）脏文件；中文 commit 说明根因与改动；`git push origin master`。
- 文档三处同步：
  1. 代码顶部注释：声音 / 画面规则一句话；
  2. `docs/DEVELOPMENT.md` §11.x 该关实现参数（量测常量、时间轴、验证结论写全）+ §9.5（原版音频）；
  3. `docs/REMAINING-LEVELS.md` 对应行状态与要点。
- 复盘：新踩的坑补到 `DEVELOPMENT.md` §15 与本文 §6。

---

## 3. 1-1 跳圈圈案例拆解

### 3.1 走过的弯路（后续关直接避开）

1. **BGM 带烘焙人声**：用原版全 perfect 实录当 BGM 再叠调度，导致叠加与尾段网格错位 → 改用纯伴奏 `hoop_bgm2.mp3` + 原版 SE 池实时调度。
2. **谱面有幽灵 cue**：旧 33 cue 表尾段多了 284/302、缺 272/288/306 → 按全曲网格重算 34 cue 并逐 cue 校验残差。
3. **信了文件名语义**：`se_hit` 实际是 `voice_hit_00`（原版漏拍 / 被撞人声），被当成命中「ぽ」播，导致 good/perfect 一直听成 miss 声 → 实机偏移扫描定案：`onHit → se_po`（`voice_po_00`）、自动漏拍 → `se_hit`、手动抢拍 → `se_touch`；`se_miss` / `se_touch2`（miss_hit / miss_touch）在 Play Normally 正片未出现，文件保留但不入池。
4. **漏跳动作靠猜**：曾做成上跳 / 右移 / 放大 → 逐帧标量量测改为原地压扁变宽下沉（宽×1.10、下沉 0.0187H、中心 x 不变）+ `ouch2` 脸 0.56s，跑动腿留地继续迈步。
5. **黑屏聚焦看不到圈**：旧 iris 时间轴 + 谱面缺拍 → 重算谱面 + 三段 iris 新时间轴，罩下正常绘制圈。
6. **单键关仍显示左右按钮**：`rh.js` 改为按 pattern 是否含 `hold` 决定是否绘制 `padL/padR`。

### 3.2 1-1 正确的做法（可照抄的模式）

- **时间轴**：统一 `u = t − playStart`，所有演出阶段写清起止秒 / 拍与归一化坐标：开场黑闪 → 背景压暗 / 3.2s 渐亮 → 暖色 / 白化加法相位 → 三段 iris 黑罩（圆心 + 指数半径 + 淡出）→ 两波星浪（前 / 后层、种子 PRNG、CDF 尺寸、色权重、8.5 颗/s）。
- **程序化动态地板**：双灭点透视（`YH/XA/XB/A1/A2`）+ 逆映射求格角 + 斜向河道带软边遮罩 + 每帧按 alpha 分 10 桶合批。
- **角色动画**：跑动腿 8 姿态 30Hz 自由循环（不锁拍，全体同步）+ `LEG_BOB` 身体起伏；跳跃 ±0.40 拍余弦、峰值 0.55×体径；玩家按下即起跳；NPC 按圈序号联动表情。
- **层序**：阴影 → 爆闪 → 团子（由远到近 0→4）→ 所有圈（正常圈 + 漏跳红环，压在团子前、无地面阴影）→ 前景。
- **命中无多余粒子**：旧星屑已删，只留原版有的反馈。
- **声音**：NPC 口拼音按拍数相对 cue（ぱ@−5、ぴ@−4、ぷ@−3、ぺ@−2、ぽ@−1 仅首句）；玩家命中 / 漏拍按实机证实的映射；BGM 起播提前量、LAG、拍网格全部有数。

---

## 4. 可复用检查表

### 4.1 声音核对清单

- [ ] 列出该关全部原版声音资源与真实用途（实机扫描证实，文件名只作线索）。
- [ ] 每种玩家结果（perfect / good / 自动 miss / 早按 miss / 长按松手等）映射到实机证实的声音。
- [ ] BGM 是否含烘焙人声；含则改纯伴奏 + SE 调度；不含则原样播放并验证。
- [ ] 时间锚点：BGM 起播提前量、LAG 校准、拍网格残差 < 1 帧；视觉过线偏置逐 cue 校验。
- [ ] 变奏 / REMIX 不受影响。

### 4.2 画面核对清单

- [ ] 全部演出阶段起止（u 秒）与原版标量 / 源码一致。
- [ ] 角色位置 / 大小 / 层序 / 遮挡。
- [ ] 动画曲线（峰值、窗口、自由循环 vs 锁拍）。
- [ ] 透视 / 滚动 / 粒子 / 颜色相位 / 黑罩 / 闪白等逐项归一化常量。
- [ ] 确定性随机种子；性能合批；图片未加载 fallback。
- [ ] 变奏关保持旧演出（除非用户明确要求重做）。

### 4.3 工程核对清单

- [ ] `node --check js/games/<id>.js`。
- [ ] `git diff` 自查未动玩法契约。
- [ ] 素材已进 `assets/scenes/<id>/` 并在 `game.json` + `js/core/res.js` 登记分包（新增关时），带 `game.js` 占位。
- [ ] 文档更新：代码注释、`DEVELOPMENT.md` §9.5/§11、`REMAINING-LEVELS.md`。
- [ ] 只提交本次相关文件；中文 commit + push；请用户在 Eden / 实机验收。

---

## 5. 环境 / 工具速查

- Python：`C:/Python310/python.exe`（有 cv2 / numpy / PIL / soundcard，无 scipy / lz4）；print 只输出 ASCII；bash 每次 cwd 重置（仓库在 `D:\Code\RhythmRegiment`，分析资料在仓外 `D:\Code\RhythmRegiment-ref`）。
- 仓外目录 `RhythmRegiment-ref\insp\`：Eden 自动化（`eden_input.py`、`fastgrab.py`、`probe_now.py`、`step_ocr.py`、`ocr.ps1`）、实验脚本 `exp*.py`、分析 `exp*_an*.py`；`insp/ghscripts/` 为 Ghidra 脚本；`insp/ring_se/ring_00_*.cwv` 为原始 SE 模板。这些与 `tools/shots/`、Ghidra/rea 产物一律不进 git。
- Eden 按键（`qt-config.ini` 未被改动前）：A/Space=32，N=78，X=88，Z=90，V=86，M=77。
- 不要对 530MB transcript jsonl 做宽上下文 grep；git bash 无 `strings`；有 ffmpeg/ffprobe。

---

## 6. 踩坑速查

- **模板匹配必须采样级**：8ms 粗对齐会让 450Hz 人声相位翻转（r 0.43→−0.04）；用 `ncc_full`。
- **过线检测要滤离群**：跳跃漏检会产生假 CROSS，污染 `tau` 与 cue 编号；只接受与当前网格一致（差 <0.22s、拍残差 <0.75）的过线。
- **不要用离线解码音频对齐拍点**：`bgm2_dec.wav` 与游戏内实际混音版本不一致，波形 ncc 仅 0.01–0.16；改用视觉过线 + SE 峰值自校准。
- **文件名语义不可信**：`voice_hit` 是漏拍声；`miss_hit` / `miss_touch` 在 Play Normally 未出现。
- **自动化副作用**：`import step_ocr` 会自动按一次 Space；状态探测用独立 `probe_now.py`。
- **时序机制差异不改判定**：原版漏拍声在拍点 +0.02s 出现，我们自动 miss 在 `beat+goodWin`（0.15s）触发，属判定机制，保持不动。
- **NPC 调度差异先问再动**：原版 NPC 的「ぽ」出现位置与 JS「仅首句」不完全一致，用户已认可当前 aiue 调度；改前先确认。
- **每次实验后 Eden 停在曲终 / 结算**：重跑前先 OCR 确认并按进关流程走。
- **仓库卫生**：素材 / 截图 / 分析脚本不进 git；提交时排除他人脏文件（crabs 等）。

---

## 7. 下一关开工 10 步（照做即可）

1. 读 `docs/DEVELOPMENT.md` §11 该关规格 + `docs/REMAINING-LEVELS.md` 状态 + §9.5 音频约定。
2. `git status` 记录他人脏文件；确认基线 commit。
3. rea/Ghidra 读原版逻辑：状态机、判定语义、声音触发、绘制常量、谱面；列出待验证假设。
4. 查 `out_png` 截图集与 RomFS 音频；需要实机确认的写进实验计划。
5. Eden 跑关：`probe_now.py` 确认画面 → 按流程进关（Space/Play Normally/N）。
6. 回环录音 + ROI 标量帧 + 受控按键偏移扫描；数字结论写进临时分析笔记。
7. 仓外 `build_<id>.py` 生成素材到 `assets/scenes/<id>/`，控制体积。
8. 只改 `draw()` / 纯视觉常量 / 声音调度；新行为全部放 base 关 opts 开关后；保留 fallback。
9. `node --check`；`git diff` 自查玩法契约未动；中文 commit + `git push origin master`（排除他人脏文件）。
10. 同步 `DEVELOPMENT.md` / `REMAINING-LEVELS.md` / 代码注释；请用户验收，按反馈迭代。
