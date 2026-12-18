// ============================================================
//  关卡登记：按《节奏天国 Groove》(Rhythm Heaven Groove, Switch 2026)
//  单人模式真实关卡表 —— 16 组 × 5 关 = 80 关。
//  每组 = 4 个小游戏 + 1 个 REMIX；第 16 组为 REMIX 16~20。
//  30 个原创小游戏各出现两次（原版 + 「2」变奏版）。
//  音乐 / 音效由程序合成；关卡美术从第 1 关起逐组改用 assets/scenes/<id>/ 原版素材（未重做的关卡沿用程序绘制）；待机四格漫画用 assets/comics/ 原版截图裁切压缩图。
// ============================================================

// [组, 关, id, 中文名, 英文名, 玩法]
const STAGE_TABLE = [
  [1, 1, 'hoop',      '跳圈圈',     'Hoop Trundling',   '听 ぱ・ぴ・ぷ・ぺ，在最后的 ぽ 跳起钻圈'],
  [1, 2, 'umbrella',  '雨伞',       'Brolly Good Show', '拍点上开伞、拍点上收伞，两个时机都要准'],
  [1, 3, 'frisbee',   '飞盘',       'Disc Dog',         '你是狗：飞盘空中飞七拍，到拍点跳起接住'],
  [1, 4, 'dino',      '那个的饵食', 'Feeding the Beast', '小恐龙吃花，人声曲子带反拍，别被正拍骗了'],
  [1, 5, 'remix1',    'REMIX 1',    'Remix 1',          '第 1 组四关连演，中途不停顿'],

  [2, 1, 'frogrocket', '呱呱火箭',  'Ribbit Rocket',    '青蛙落到荷叶上时按拍把它弹上天'],
  [2, 2, 'stuntbike',  '飞车特技',  'Stop N Go N Stop', '听到喇叭下一拍刹车；倒数到点踩油门'],
  [2, 3, 'hurdle',     '跨栏',      'Hop N Slide',      'hop・step・JUMP 第三音跳；sli-ding-GOO 滑铲'],
  [2, 4, 'pinchlab',   '捏捏研究室', 'Pop, Don\'t Drop', '记住气泡加热的节奏，照拍捏爆'],
  [2, 5, 'remix2',     'REMIX 2',   'Remix 2',          '第 2 组四关连演'],

  [3, 1, 'kitchen',   '食材准备',   'Slice N Dice Kitchen', '接住飞来的蔬菜切掉；黄菜后快速两连按'],
  [3, 2, 'sneezymoon','哈湫月亮',   'Sneezy Moon',      '月亮打喷嚏时冲刺穿过，长短喷嚏时机不同'],
  [3, 3, 'crabs',     '三只螃蟹',   'Crab Snacks',      '三蟹传食物，听同伴的节奏双钳同按'],
  [3, 4, 'rollmarch', '滚滚行进',   'Hop, Stop N Roll', '每拍前跳，听到信号改前滚翻'],
  [3, 5, 'remix3',    'REMIX 3',    'Remix 3',          '第 3 组四关连演'],

  [4, 1, 'cheek',     '苹果肌',     'Fruit Flex',       '每拍绷紧二头肌弹走苹果，柠檬时机更早'],
  [4, 2, 'dialogue',  '对话',       'Alien Alphabet',   '记住外星呼叫的应答节奏型并按拍复述'],
  [4, 3, 'recycle',   '回收',       'Can Do',           '红罐正拍按住压扁，蓝罐要等第二个空拍'],
  [4, 4, 'dancer',    '舞者',       'Backup Spotlight', '每拍打基础舞步，听挂声换方向耸肩'],
  [4, 5, 'remix4',    'REMIX 4',    'Remix 4',          '第 4 组四关连演'],

  [5, 1, 'bugcatch',  '捕虫',       'Flutter Speed',    '蝴蝶第三声挥网，蚱蜢第四拍'],
  [5, 2, 'thunder',   '雷云',       'Lightning Bolting', '示警后每拍按拍瞬移躲雷'],
  [5, 3, 'softcatch', '轻轻接住',   'Yum-Bot Simulator', '好布丁两拍后轻放，坏家伙一拍后激光击落'],
  [5, 4, 'wiper',     '雨刷',       'Wiper Boss',       '听指示灯节奏，几拍后照该节奏跳过雨刷'],
  [5, 5, 'remix5',    'REMIX 5',    'Remix 5',          '第 5 组四关连演'],

  [6, 1, 'shoot',     '射门练习',   'Soccer Dreams',    '黑白球直接射，粉黑球先停胸再射'],
  [6, 2, 'scrub',     '洗地刷',     'Sweeper Star',     '每拍刷地，听 GO 停一拍、SPIN 旋转'],
  [6, 3, 'thea',      'THE A',      'A for Effort',     '字母 A 飞到判定位置时按下，词速不同'],
  [6, 4, 'samurai',   '武士',       'Spirit Slasher',   '按节奏斩幽灵，单鬼双鬼斩法不同'],
  [6, 5, 'remix6',    'REMIX 6',    'Remix 6',          '第 6 组四关连演'],

  [7, 1, 'stuntbike2', '飞车特技2', 'Stop N Go N Stop 2', '变奏版：判定更严，还有天黑段'],
  [7, 2, 'cheek2',    '苹果肌2',   'Fruit Flex 2',       '变奏版：柠檬更多，别被带乱'],
  [7, 3, 'rollmarch2','滚滚行进2', 'Hop, Stop N Roll 2', '变奏版：滚翻信号更密'],
  [7, 4, 'umbrella2', '雨伞2',     'Brolly Good Show 2', '变奏版：快慢歌交替，慢段要稳'],
  [7, 5, 'remix7',    'REMIX 7',   'Remix 7',            '第 7 组四关连演'],

  [8, 1, 'softcatch2','轻轻接住2', 'Yum-Bot Simulator 2', '变奏版：快速区，靠耳朵分辨'],
  [8, 2, 'sneezymoon2','哈湫月亮2','Sneezy Moon 2',      '变奏版：连续喷嚏段'],
  [8, 3, 'frogrocket2','呱呱火箭2','Ribbit Rocket 2',    '变奏版：落蛙更密'],
  [8, 4, 'dialogue2', '对话2',     'Alien Alphabet 2',   '变奏版：新增一种应答模式'],
  [8, 5, 'remix8',    'REMIX 8',   'Remix 8',            '正面 24 个基础关大混演，每段 4 小节轮换'],

  [9, 1, 'hoop2',     '跳圈圈2',   'Hoop Trundling 2',   '变奏版：同伴变泡泡，跟着节奏默数跳圈'],
  [9, 2, 'dancer2',   '舞者2',     'Backup Spotlight 2', '变奏版：加定格 pose'],
  [9, 3, 'bugcatch2', '捕虫2',     'Flutter Speed 2',    '变奏版：蜻蜓冲到面前停住后数四拍'],
  [9, 4, 'grabstick', '抓住木棍',  'Quick Hands',        '听 cue 分辨几根木棍，按数连抓'],
  [9, 5, 'remix9',    'REMIX 9',   'Remix 9',            '第 9 组四关连演'],

  [10, 1, 'scrub2',   '洗地刷2',   'Sweeper Star 2',     '变奏版：停与转更频繁'],
  [10, 2, 'hurdle2',  '跨栏2',     'Hop N Slide 2',      '变奏版：中段加速干扰'],
  [10, 3, 'thunder2', '雷云2',     'Lightning Bolting 2', '变奏版：半拍一次闪避'],
  [10, 4, 'petrope',  '与PET跳绳', 'Soda Hop',           '每拍跳绳几乎不停，听 cue 双跳'],
  [10, 5, 'remix10',  'REMIX 10',  'Remix 10',           '第 10 组四关连演'],

  [11, 1, 'shoot2',   '射门练习2', 'Soccer Dreams 2',    '变奏版：黄黑球头球→倒钩→射门三连'],
  [11, 2, 'frisbee2', '飞盘2',     'Disc Dog 2',         '变奏版：飞盘更密、节奏变化'],
  [11, 3, 'crabs2',   '三只螃蟹2', 'Crab Snacks 2',      '变奏版：蚕豆只需单钳，中蟹被挡住也要传'],
  [11, 4, 'guardian', '守护者',    'Space Sentry',       '听オイ・オイ呼喊，在エイ处掷回旋镖'],
  [11, 5, 'remix11',  'REMIX 11',  'Remix 11',           '第 11 组四关连演'],

  [12, 1, 'grabstick2','抓抓木棍2','Quick Hands 2',      '变奏版：新连续抓，听挂声区分'],
  [12, 2, 'samurai2', '武士2',     'Spirit Slasher 2',   '变奏版：连斩与左右镜像'],
  [12, 3, 'wiper2',   '雨刷2',     'Wiper Boss 2',       '变奏版：左右交替跳'],
  [12, 4, 'beatkeep', '打拍子',    'High-Five Fever',    '每拍拍手，cue 令停或一拍内三连'],
  [12, 5, 'remix12',  'REMIX 12',  'Remix 12',           '第 12 组四关连演'],

  [13, 1, 'recycle2', '回收2',     'Can Do 2',           '变奏版：红蓝罐交替更快'],
  [13, 2, 'petrope2', '与PET跳绳2','Soda Hop 2',         '变奏版：更快，看教练动作找回节奏'],
  [13, 3, 'thea2',    'THE A2',    'A for Effort 2',     '变奏版：新增三字与五字词'],
  [13, 4, 'flexgerm', '屈伸菌',    'Germ Aerobics',      '细菌屈伸体操，慢模式中间空一拍呼吸'],
  [13, 5, 'remix13',  'REMIX 13',  'Remix 13',           '第 13 组四关连演'],

  [14, 1, 'guardian2','守护者2',   'Space Sentry 2',     '变奏版：第三种呼喊、更快'],
  [14, 2, 'kitchen2', '食材准备2', 'Slice N Dice Kitchen 2', '变奏版：三连更多'],
  [14, 3, 'pinchlab2','捏捏研究室2','Pop, Don\'t Drop 2', '变奏版：蓝泡插入序列'],
  [14, 4, 'migratory','候鸟',      'Synchro Wings',      '记住头鸟拍翅的速度与停顿，下一拍起复刻'],
  [14, 5, 'remix14',  'REMIX 14',  'Remix 14',           '第 14 组四关连演'],

  [15, 1, 'flexgerm2','屈伸菌2',   'Germ Aerobics 2',    '变奏版：快速动作固定三次'],
  [15, 2, 'dino2',    '那个的饵食2','Feeding the Beast 2', '变奏版：反拍更密'],
  [15, 3, 'beatkeep2','打拍子2',   'High-Five Fever 2',  '变奏版：新定格 pose'],
  [15, 4, 'migratory2','候鸟2',    'Synchro Wings 2',    '变奏版：快速振翅改轻点'],
  [15, 5, 'remix15',  'REMIX 15',  'Remix 15',           '第 15 组四关连演'],

  [16, 1, 'remix16',  'REMIX 16',  'Remix 16',           '7 段变奏混演：雨伞2、苹果肌2、对话2、跳圈圈2、三只螃蟹2、射门练习2、THE A2'],
  [16, 2, 'remix17',  'REMIX 17',  'Remix 17',           '5 段变奏混演：雷云2、武士2、抓抓木棍2、回收2、打拍子2'],
  [16, 3, 'remix18',  'REMIX 18',  'Remix 18',           '8 段变奏混演：滚滚行进2、轻轻接住2、跨栏2、飞盘2、射门练习2、雨刷2、食材准备2、屈伸菌2'],
  [16, 4, 'remix19',  'REMIX 19',  'Remix 19',           '18 段变奏关卡轮换混演，每段 4 小节'],
  [16, 5, 'remix20',  'REMIX 20',  'Remix 20',           '全部 30 个基础关原版总混演，曲速逐段抬升'],
];

const LEVELS = STAGE_TABLE.map(row => ({
  world: row[0], stage: row[1], id: row[2], name: row[3], en: row[4], desc: row[5],
  index: (row[0] - 1) * 5 + row[1],
  remix: row[1] === 5 || row[2].startsWith('remix'),
  impl: null,
}));

const WORLD_COUNT = 16;

function getLevel(id) {
  return LEVELS.find(l => l.id === id) || null;
}

function levelsOfWorld(w) {
  return LEVELS.filter(l => l.world === w);
}

globalThis.LEVELS = LEVELS;
globalThis.WORLD_COUNT = WORLD_COUNT;
globalThis.getLevel = getLevel;
globalThis.levelsOfWorld = levelsOfWorld;