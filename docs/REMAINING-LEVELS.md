# 逐关美术重做 · 剩余工作清单

> **当前阶段（第二阶段）：从第 1 关起用原版素材重做全部 base 关的舞台与角色。**
> 素材来源：`out_png` 全关卡图集（`scene/<场景>/type_XX/` 的 bg / main / ground 等）与漫画（`epilogue|prologue/<场景>/type_XX`）。每关流程：先看漫画确认舞台与角色 → 分析对应图集（连通域 / 拼图预览）→ 在仓库外写 `build_<id>.py` 裁切拼装到 `assets/scenes/<关卡id>/`（背景大图存 1200×675 JPG q82；立绘 PNG 量化 128 色；单关约 90–260KB）→ **只重写该关 `draw()` 与纯视觉常量**（位置/尺寸/图片选择/fallback），玩法侧 `pattern / song / drums / BPM / 判定参数 / 各 hook / SFX / st.O 契约` 一律不动。
> 变奏 `xxx2` 通过 `Object.assign({}, baseKit, 覆盖项)` 复用 base；REMIX 复用各 base 关。**只需重做 30 个 base 关**，变奏与 REMIX 自动跟随。
> **原版还原方法论**（1-1 复盘 + 源码/实机取证 SOP + 检查表 + 踩坑速查）：见 `docs/LEVEL-REMAKE-GUIDE.md`，开新关前先读一遍。
> 待机"说明书"卡片：全部 base 关 + remix1..8（共 37 组）在 `js/core/rh.js` 的 `drawComic` 里展示原版四格漫画（`assets/comics/<key>_<1..4>.jpg`，440×264，每 2.1 秒翻一格）；recycle 无漫画。

## 第二阶段验收标准（每个 base 关）

1. **保留原玩法**：`pattern / song / drums / BPM / 判定参数 / 各 hook / SFX / st.O 契约` 一律不动，只改 `draw()` 与纯视觉常量。
2. **原版素材**：全部立绘/背景从 `out_png` 对应场景图集裁切、镜像、拼装、缩放、量化导出到 `assets/scenes/<id>/`；`js/games/<id>.js` 用 `Art.image('assets/scenes/<id>/…')` 懒加载，图片未加载时留程序 fallback。
3. **验收流程**：`node --check js/games/<id>.js` → `node tools/snap.js <id> <id>:play` 出图人工核对（待机图被说明书卡片覆盖属正常）→ 仓库外 `snaptime.js / snap2.js` 抓关键帧（投掷/命中/切镜/推近）核对 → `node tools/verify.js <base> <base>2` 全绿（`errors: []`，全 Perfect，worldAfterChip 2）。
4. **收尾**：截图拷入 `docs/screenshots/fix-<id>[-play].png`；每完成一组（4 关）提交并推送 GitHub Pages，核对线上 `?v=<短SHA>` 生效。
5. **包体**：微信小游戏主包 4MB 上限（总分包 ≤ 30MB），已改为按需分包（见"微信分包"）；单关素材仍控制在 ~90–260KB。新完成一个 base 关的素材后，要在 `game.json` 的 `subpackages` 追加 `{"name":"scn-<id>","root":"assets/scenes/<id>/"}`，并在 `js/core/res.js` 的 `SCN_PACKS` 里加入该关 id（漏了会把素材打进主包）。

## 第二阶段进度（原版素材重做）

| 组 | 关卡 | 原版场景 | 舞台 / 素材要点 | 状态 |
|---|---|---|---|---|
| W1 | hoop 跳圈圈 | ring/type_00 | 2026-12-19 原版演出重做：薄荷纵向渐变底 bg_clean.jpg + **动态透视地板**（双灭点 FL：YH .75386/XA .02198/XB 1.25871/A1 .715/A2 .584，SU .762/SV 5.75，菱形棋盘沿斜向河道带 n∈[.585,.755] 滚动，10 桶 path 合并填充）；白团子透视排开 XS/BW/CY、自由 30Hz 腿槽 legs0..7（每槽 1/30s，不锁拍）+ 新 LEG_BOB、ぱぴぷぺぽ 五种张嘴跳姿（跳跃峰值 0.55×体径、±0.40 拍余弦）、彩虹圈 6 锚点椭圆轨迹（先压扁再恒定顺时针自旋 θ=1.40−.238k，圈压在团子前、无阴影）、漏跳原地压扁下沉 ouch2（0.56s，宽×1.10/下沉 .0187H/中心 x 不变/腿留地继续）+ 漏跳红环演出（逐帧表）+ burst.png 0.18s、`You` 标签 (0.198W, 0.8185H)；**原版演出时间轴（O.cine + O.cinePre + readyBeats 38.5 / countLead 0）**：开场全屏黑闪 u∈[−10.90,−10.75] → 背景压暗（α=1−f(y)，顶 .64/顶.165 .64/y.19 .62/y.965 0）到 −8.49 → 3.2s 渐亮至 −5.29；暖色加法相位 46.1→47.7 升/保持/64.2→68.05 降；白化加法相位 wTop@64.2–68.7、wBot@67.0–69.2^1.5、淡出 77.07–77.47；三段 iris 黑罩 73.91 起（Stage1 圆 (.227W,.635H) r≈(.631+.0636e^{−t/.20})W 到 75.21 → Stage2 (.191W,.661H) r≈(.2586+.022e^{−t/.05})W 到 75.51 → Stage3 (.1894W,.6595H) r≈(.1014+.015e^{−t/.035})W），罩 α 1 到 77.47 后 ^1.8 淡出至 80.60，罩下可见圈；两波星浪（前后层各半，vx=−(.02+5.5s)W/s、vy=(.03+3.0s)H/s、STAR_PROF 长尾尺寸、青柠30/粉25/紫20/黄15/天蓝10、8.5 颗/s，第一波 u −7.7..−3.0、第二波 78.2..95.7）；**声音**：纯伴奏 hoop_bgm2.mp3 + 原版 SE 池（O.origSe，se_pa/pi/pu/pe/po @ cue−5/−4/−3/−2/−1（po 仅首句）、命中（good/perfect）播 se_po、自动漏拍播 se_hit（原版漏拍声 voice_hit_00）、手动抢拍播 se_touch）；**谱面修正 34 cue**：GAPS 33 值尾段 14,16,8,10,14,8,10（CUES ..258,272,288,296,306,320,328,338），去掉旧幽灵 cue 284/302；hoop2 不启用 cine/origSe（沿用旧 bg.jpg/旧暗场/旧星浪/旧 iris，同 34 cue 谱面）；单键关（pattern 无 hold）rh 自动隐藏左右下角操作按钮；见 DEVELOPMENT §9.5 | 已完成（待用户验收） |
| W1 | umbrella 雨伞 | parasol/type_00 + type_01 | 雨伞1：雨天欧陆街角 + 蛋形撑伞人（蛋身/小脚/白蛋上的表情）、四色开收伞接力（「啪」橙→粉→绿→你音高逐个升高、收伞「啾」、失误绿衣皱眉 + 落汤鸡吐舌）、中后段宽银幕黑边；雨伞2：巴黎斑马线街 + 埃菲尔铁塔、红贝雷帽短裤、齐奏「Allez !」全员开合推近 | 已完成 |
| W1 | frisbee 飞盘 | flydisc/type_00 | 星空天空岛、云朵平台、主人四帧投掷、白狗/小狗/银灰狗、飞盘、云朵气泡、切镜特写 | 已完成 |
| W1 | dino 那个的饵食 | hungry/type_00 | 青色天空、绿云、火山、金色草原条、草地星球、恐龙身/头/张嘴、轮换植物食物、爱心 | 已完成 |
| W2 | frogrocket 呱呱火箭 | kaeru | 青色池畔 + 垂柳云朵、巨型国王蛙巨身 + 三态张嘴、主/伴荷叶 + 荷花表情、坐姿小蛙/火箭蛙/水花烟团/彩虹推近 | 已完成 |
| W2 | stuntbike 飞车特技 | cars | 天空按进度白天→黄昏→入夜渐变（采样色 8 段 + 夜空图）、city.png 天际线长卷滚动（游乐园/悬索桥/亮窗楼群/霓虹/铁塔）、黄昏客机/夜间直升机探照灯/路灯光晕；三车 A/B 两套表情（蓝=0.205W 红=你 0.50W 灰=0.795W）、刹车烟/速度线/星屑/电光、蓝手指指红车、喇叭橙色气泡「プップー」+蓝感叹号、倒数大数字 3/2/1；stuntbike2 全程夜色 + type_01 尾翼车（n_*.png）；素材 ~185KB | 已完成 |
| W2 | hurdle 跨栏 | hurdle | 像素风：白天/黄昏像素云天（bg_day/bg_set 交叉淡入，首次 glitch 切黄昏）+ 太阳/富士山/绿树樱树/草丛白花（黄昏换荷花暗草）；砖红跑道白线滚动刻度；像素男孩站立/跑步两帧/滑铲三姿态、跳跃弧线与尘土；白色斜栏 bars.png（跳过）+ 角柱栏门（滑铲）；命中星屑/失误爆星 + glitch 撕裂；素材 ~58KB | 已完成 |
| W2 | pinchlab 捏捏研究室 | putilabo/type_00 | 牛皮纸实验室底图（右上白圆）+ 左侧货架速写（玻璃器皿/蓝屏）；本生灯 burn/wob 两帧 + 蓝焰随拍摇曳（失误变高抖动）；粉/蓝光泽球气泡自焰尖升到捏合点，蓝泡脉动蓝圈示警；手部两帧 hand_open↔hand_closed 捏合，长泡按住叠在手前 1.45× 鼓大 + 白圈；右下博士背影 prof_body + 示范抬臂 prof_fist（冒小粉泡）；捏爆白圈+双色点粒子；失误红色感叹号 `!`；素材 ~193KB | 已完成 |
| W3 | kitchen 食材准备 | cooking | 原版宽幅厨房带（src x0..2101 / y1846..2688 → 1500×601 bg.jpg；type_00 亮色海滩厨房 / type_01 深绿 diner 变奏 bg_alt.jpg），按高铺满水平居中，SX/SY 把背景源像素映射到屏幕（砧板切点 SX(820)/SY(2648)，台面后缘裁剪线 SY(2636)）；台面后大厨背面（白T黄X背带躯干 + idle/sway1/sway2/ouch 四态头按拍点头甩马尾）+ 右侧 5 只扒台猫按拍蹦跳（命中后依次 hop、失误轻颤）+ 台面白坐猫（朝左蹲坐）；持刀臂待机高举微晃、命中 0.26s 劈落到砧板；蔬菜从右侧抛物线飞到砧板待切（番茄/西兰花/韭葱/白球轮换，黄椒后接两连点）；命中：白色径向闪 + 原版锯齿爆闪框 cook_flash + 挥砍弧 cook_arc + 番茄瓣/黄椒块飞散；切空：哭脸涂鸦 face_sad + ouch 头甩头；飞菜接近时猫群上方馋脸 face_gasp；onStart 预加载全部精灵避免首击走兜底图元；kitchen2 用 type_01 alt 素材（黑帽棕发/紫T黑X背带）；素材 ~245KB（31 个素材文件） | 已完成 |
| W3 | sneezymoon 哈湫月亮 | moon/type_00 | 夜丘整幅背景 bg.jpg（主场景裁白边 16:9）+ 大月亮 moon.png（月盘 0.47H @0.405W,0.295H，含光晕）+ 原版五官零件拼五态月脸（calm：半睁眼+m嘴 / tickle：红眼+抿嘴+嗅动线 / inhale：眯眼+嗅线+獠牙嘴渐大 / burst：獠牙嘴最大+白闪 glow2/glow + 5 片黄绿锯齿爆闪 burst_a..e 绕月放射+震屏 / relief：眯眼微笑+上升光团）；风线 wind 吸气绕流、爆发横扫；睡衣蓝团子 kid_* 帧动画（原帧朝左全部镜像朝右：站/跑两帧/发抖戒备两帧/冲刺两帧+速度线+尘烟/吹飞翻滚两帧）；木栅栏 wall1/2 + 探头大猫 cat（右）/老鼠 mouse（左）+ 铁路牌 sign；装饰小火车 train+car 沿地平线右行、女巫 witch 横穿夜空、双蝙蝠扑翼；素材 41 文件 ~135KB；见 DEVELOPMENT §11.3 | 已完成 |
| W3 | crabs 三只螃蟹 | crab | 待分析 | 待做 |
| W3 | rollmarch 滚滚行进 | rolling | 待分析 | 待做 |
| W4 | cheek 苹果肌 | pumpup | 待分析 | 待做 |
| W4 | dialogue 对话 | talk | 待分析 | 待做 |
| W4 | recycle 回收 | kukan | 待分析 | 待做 |
| W4 | dancer 舞者 | dancer | 待分析 | 待做 |
| W5 | bugcatch 捕虫 | insect | 待分析 | 待做 |
| W5 | thunder 雷云 | thunder | 待分析 | 待做 |
| W5 | softcatch 轻轻接住 | softcatch | 待分析 | 待做 |
| W5 | wiper 雨刷 | wiper | 待分析 | 待做 |
| W6 | shoot 射门练习 | soccer | 待分析 | 待做 |
| W6 | scrub 洗地刷 | brush | 待分析 | 待做 |
| W6 | thea THE A | the_a | 待分析 | 待做 |
| W6 | samurai 武士 | samurai | 待分析 | 待做 |
| W9 | grabstick 抓住木棍 | grasp | 待分析 | 待做 |
| W10 | petrope 与PET跳绳 | rope | 待分析 | 待做 |
| W11 | guardian 守护者 | guardian | 待分析 | 待做 |
| W12 | beatkeep 打拍子 | clap | 待分析 | 待做 |
| W13 | flexgerm 屈伸菌 | bacteria | 待分析 | 待做 |
| W14 | migratory 候鸟 | birds | 待分析 | 待做 |

---

## 第一阶段（已完成）：30 个 base 关程序绘制重做

> 目标：把 80 关的**角色造型**与**立体舞台**按原版构图重做（角色与舞台程序绘制；待机界面配 `assets/comics/` 四格漫画卡片）。第 1–14 组共 30 个 base 关已全部完成并提交（后被第二阶段的原版素材版逐组替换）。

| 组 | 关卡 | 立体舞台要点 |
|---|---|---|
| W1 | hoop 跳圈圈 | 侧视镜头 + 立体舞台 |
| W1 | umbrella 雨伞 | 3D 透视街景 |
| W1 | frisbee 飞盘 | 3D 草地/公园，狗接盘 |
| W1 | dino 那个的饵食 | 立体场景 + 小恐龙 |
| W2 | frogrocket 呱呱火箭 | 3D 荷塘，终局镜头推近 |
| W2 | stuntbike 飞车特技 | 立体道路 + 刹车/油门（含天黑段变奏） |
| W2 | hurdle 跨栏 | 立体跑道 + 中段故障抖动切镜 |
| W2 | pinchlab 捏捏研究室 | 3D 实验室气泡台 |
| W3 | kitchen 食材准备 | 透视瓷砖后厨 + 操作台 + 传送带，末段推近砧板 |
| W3 | sneezymoon 哈湫月亮 | 三层远山夜景 + 会打喷嚏的大月亮 + 睡衣少年，喷嚏时推近+抖动 |
| W3 | crabs 三只螃蟹 | 3D 沙滩（海平线/浪花/湿沙反光），渐变壳大钳螃蟹，末段推近 |
| W3 | rollmarch 滚滚行进 | 祭典大道透视（鸟居/灯笼串），达摩猫偶，后段推近+电影黑边切视角 |
| W4 | cheek 苹果肌 | 3D 海滩 + 三角背猛男，末段推近 |
| W4 | dialogue 对话 | 星空平台（透视地板/环带星球）+ 外星人 + 小宇航 |
| W4 | recycle 回收 | 透视回收工厂 + 液压机 + 表情罐 + 机器人操作员，下压时推近 |
| W4 | dancer 舞者 | 3D 演唱会舞台（顶灯架/后景观众/追光），你=伴舞、偶像居中，pose 时推近 |
| W5 | bugcatch 捕虫 | 草坡花田 + 戴草帽捕虫少年持网 + 蝴蝶/女孩，末段推近 |
| W5 | thunder 雷云 | 灰紫影棚 + 聚光落点 + 右上角怒目黑雷云 + 薄荷绿小闪电人左右瞬移躲雷，落雷白闪+推近 |
| W5 | softcatch 轻轻接住 | 透视分拣工厂（传送带/顶棚压机）+ 分拣机器人 + 好布丁/刺球坏家伙，发射激光+推近 |
| W5 | wiper 雨刷 | 雨天街景前车头正面挡风玻璃（青蓝玻璃 + 粉/青圆球小人及镜下倒影）+ 双雨刷摆动 + 后视镜示范闪灯 |
| W6 | shoot 射门练习 | 薄荷晴空街景 + 球门网窝 + 蓝短裤蓝袜粉发女孩 + 绿壳小鸡与心形旗 + 鸽群彩带，射门/扑救时推近 |
| W6 | scrub 洗地刷 | 灰墙排练棚 + 透视瓷砖地台 + 5 名彩裤洗地工 + 泡泡特效，节拍动作推近 |
| W6 | thea THE A | 靛紫→品红演唱会舞台 + 巨型半透明 A + 顶灯架追光 + 左侧音箱堆 + 右下摇滚吉他手 + 顶部 A 徽章 |
| W6 | samurai 武士 | 暮色群山舞台 + 白袍剑客竖持长刀 + 粉/蓝幽灵拖尾魂影 + 挥斩残影 + 刀光弧 + 魂屑 |
| W9 | grabstick 抓住木棍 | 淡墨白墙道场 + 白道服少年竖掌戒备，按拍合掌接住抛来的木棍，左上角挂牌显示连抓次数 |
| W10 | petrope 与PET跳绳 | 砖墙涂鸦壁画 + 黄色地砖人行道 + 前景红色轿车；橙发马尾跳绳女孩与 PET 瓶教练，长绳自绘摆动 |
| W11 | guardian 守护者 | 立体太空哨站 + 薄荷绿行星 + 岩石平台石守卫（掷回旋镖）+ 3 种陨石预警圈 + 呼喊气泡 + 4 颗心 |
| W12 | beatkeep 打拍子 | 紫红波点影棚 + 复古电视（THE CLAPPERS）+ 左侧主持人 + 3 名伴拍；三连拍残影、叉腰定格/摆造型姿势与气泡 |
| W13 | flexgerm 屈伸菌 | 巨型草叶微距绿幕 + 草丛土带；灰色合唱菌与红领结玩家菌，起蹲屈伸弹跳 + 粒子，快/慢/呼 模式气泡 |
| W14 | migratory 候鸟 | 深蓝渐变天幕 + 风线；左侧白色头鸟示范振翅 + 四颗灰心，右侧四只灰雁纵队复述 + 四格节奏型 |

以上 30 关（含各自 `2` 变奏与 REMIX 1–8）在第一阶段均已 `node --check` + `verify` 全绿（`errors: []`，全 Perfect）。UI 验证截图存于 `docs/screenshots/`。

## 微信分包（包体治理）

- **背景**：原版素材加入后主包一度 4.37MB 超过 4MB 上限，改为按需分包（官方限制：主包 ≤ 4MB、整包 ≤ 30MB，普通分包不限大小，加载成功后资源按原路径直接访问，图片/音频无需配置请求域名）。
- **结构**（`game.json` 的 `subpackages`）：
  - `comics` → `assets/comics/`（全部四格待机漫画 ~2.3MB，各关共用，`js/core/rh.js` 的 `drawComic` 读取）
  - `scn-<id>` → `assets/scenes/<id>/`（已重做 base 关的原版素材；变奏 `xxx2` 复用 `xxx` 的分包）
- **加载**：`js/core/res.js` 的 `preloadLevelRes(lvl)` 在 `Scene.set('level', id)` 进入关卡时调用 `wx.loadSubpackage` 按需加载 `comics` + 对应 `scn-*`（REMIX 按其 `kitIds` 覆盖的各关加载）；加载成功后清掉 `Art._imgs` 里该前缀的 null 缓存，让加载期间没拿到图的 `Art.image` 重试（加载期间各关有程序 fallback、漫画有占位）。浏览器调试壳与旧基础库没有 `wx.loadSubpackage`，直接视为已加载。
- **新增已重做关时**：在 `game.json` 的 `subpackages` 追加 `{"name":"scn-<id>","root":"assets/scenes/<id>/"}`，并在 `js/core/res.js` 的 `SCN_PACKS` 里加 `<id>`；漏了会把该关素材打进主包。分包根目录里还要放一个 `game.js` 入口（纯资源分包写一行注释即可），否则微信开发者工具报 `could not find the corresponding file: .../game.js`。
- **当前体积**：主包约 1.28MB（js/games 0.72MB + fonts 0.20MB + js/core 0.19MB + assets/menu 0.15MB + 其余）；分包 comics 2.33MB、scn-hoop 3.17MB（含原版 BGM hoop_bgm + hoop_bgm2 共 2.33MB、原版 SE 池 10 个 wav 约 0.50MB、bg_clean.jpg 25KB）、scn-umbrella 0.25MB、scn-frisbee 0.15MB、scn-dino 0.09MB、scn-frogrocket 0.24MB、scn-stuntbike 0.18MB、scn-hurdle 0.06MB、scn-pinchlab 0.17MB、scn-kitchen 0.25MB、scn-sneezymoon 0.14MB。

## 完成后

- 每完成一组（4 关），`verify` 全绿后按项目规则**提交并推送到 GitHub Pages，核对线上 `?v=<短SHA>` 生效**。
- 第 16 组（REMIX 16–20）为纯混演，复用各 base 关美术，无需单独重做。
- 全部 30 个 base 关重做完毕后整体收口：每个新重做的 base 关按"微信分包"节追加 `scn-<id>` 分包（主包只留 js/fonts/menu，约 1.3MB），确认主包 ≤ 4MB、总分包 ≤ 30MB。
