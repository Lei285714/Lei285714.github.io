/* ==========================================================================
   _config.js — 站点结构与线路几何 / Structure & network geometry
   全站唯一的「布局文件」。内容文件（content/*.js）只管内容，不管位置。

   ── 世界的形状（主走廊由直角构成，分支线可走任意折线）──────────
   首页：学术线从中央站竖直向上出屏，生活线竖直向下出屏，直快线笔直向右。
   竖直段长度是 rise，很大，所以首页看不到任何拐角。

   ── 走廊：每条线有自己的一段 ────────────────────────
   条形图不是首页那张图的局部，它是每条线自己的一段走廊。
   在学术线的走廊里，直快线和生活线是「画上去的」伴随轨道 —— 它们
   不需要往左连回中央站，只在这一段里平行铺开。滚动范围被限制住，
   所以拐角永远不会进画面。
   行的上下顺序由 row 决定（-1 上 / 0 中 / 1 下），三条走廊里顺序一致。

   ── 直快线是什么 ──────────────────────────────────────
   日本铁道里的直通/快速：一辆车跨线运行，只停其中一部分站。
   这里它串联学术线和生活线中挑出来的几个项目，用作作品集主线。
   停哪几站完全由下面 order 里的 on 决定，随时可加可减。

   ── 分支线是什么 ──────────────────────────────────────
   kind:'branch' 的线从父线某站（parent / at）起步，shape 是相对父站的
   折线顶点，可竖直、水平、斜线或任意拐弯。站点沿本线 order 排在折线上，
   位置与取景框由几何推导。父站自动成为换乘站；分支不进顶栏，聚焦时
   顶栏收起、地图条带展开，镜头按 viewSpan 缩放并支持上下滚动。

   ── 什么是算出来的（不用手写坐标）────────────────────
   · 每个项目的 x        ← corridor.order 里的位置 × step
   · 每条线各自的站点表   ← order 里每项的 on
   · 每条轨道的高度       ← 该线的 row × rise
   · 走廊内各行的高度     ← 行差 × rowGap
   · 所有拐角与轨道末端   ← startX / step / margin
   · 分支站点位置        ← parent / at + shape 折线 + order / stopAt
   · 镜头路点            ← 「第几段 + 段内位置」，几何一改也不会脱轨
   · 缩略图              ← 数出来的行数、站点数、支线数

   ── 加一个项目 ────────────────────────────────────────
   1. 在 order 里加一行：{ id: 'p12', on: ['academic'] }
      要让直快线也停：on: ['academic', 'express']
   2. 新建 content/projects/p12.js
   3. 在 index.html 里加一行 <script>
   ========================================================================== */

defineConfig({

  centralId: 'home',

  site: {
    title:   { zh: '个人网站', en: 'Homepage' },
    tagline: { zh: '博客 · 作品集', en: 'Journal · Portfolio' },
    footer:  { zh: '© 2026 雷鸿岳 · 本站由一张地铁图驱动',
               en: '© 2026 Lei Hongyue · This site runs on a metro map' },
    /* 老版里不提地铁。不写就沿用上面的 footer。 */
    retroFooter: { zh: '© 2026 雷鸿岳', en: '© 2026 Lei Hongyue' }
  },

  /* 首页镜头：停在中央站偏左，右边留给三条向右延伸的线。镜头锁死，不能拖不能缩。 */
  home: { look: [300, 0], fitW: 1700, fitH: 820 },

  motion: { duration: 1700 },

  /* .drawio 图纸预览（只读）。脚本按需加载，页面上没有图纸就不下载。 */
  drawio: {
    enabled: true,
    viewer: 'https://viewer.diagrams.net/?lightbox=1&nav=1&layers=1',
    timeout: 8000,   /* 这么久还没加载出来就退回 poster */
    height: 460
  },

  /* 跑在线上的列车。支线随机一条、干线随机一条，走廊里每条线各一辆。 */
  trains: {
    enabled: true,
    speed: 420,            /* 世界单位 / 秒 */
    dwell: 2400,           /* 支线列车在两端的停靠时间（毫秒） */
    stationDwell: 2000,    /* 走廊列车在每一站的停靠时间 */
    offscreenDwell: 5000,  /* 干线列车开出屏幕后等多久再回来 */
    stemRun: 950,          /* 干线列车在竖直段上跑多远（要大于首页可见半高） */
    length: 96, width: 36  /* 车身：沿行进方向的长度 / 横向宽度 */
  },

  corridor: {
    rise:            3000,  /* 竖直段长度。越大，首页那两条线冲出屏幕的感觉越强 */
    rowGap:           105,  /* 走廊里相邻两条轨道的间距 */
    startX:          1900,  /* 第一站的 x */
    companionGap:     120,  /* 伴随轨道在第一站左边这么近的地方拐平 */
    approach:         420,  /* 45° 趋近段的落差。够大，斜线的下端才落在条形图视野之外 */
    railPad:          120,  /* 可滚动范围的左边界 = 斜线起点再往左这么多 */
    step:             280,  /* 站距。站名太长挤在一起就调大 */
    margin:           320,  /* 最后一站到轨道末端的余量 */
    order: [
      /* 直快线的停站顺序 = 作品集的阅读顺序，按尺度从大到小往下走：
         一个国家 → 一个路口 → 一座地下车库 → 一间 24 m² 的房间 →
         一道门口 → 路边的一个墩子。
         直快线各站连续排在最前，学术线与生活线的开头都是它们；
         后面才是各条线自己的站。                                      */
      { id: 'himcm',     on: ['academic', 'express'] },
      { id: 'crossing',  on: ['academic', 'express'] },
      { id: 'parking',   on: ['academic', 'express'] },
      { id: 'aileap',    on: ['academic', 'life', 'express'] },
      { id: 'sunnybear', on: ['academic', 'express'] },
      { id: 'shidunzi',  on: ['life', 'express'] },
      { id: 'sair',      on: ['academic'] },
      { id: 'eraser',    on: ['academic', 'life'] },
      { id: 'oss',       on: ['academic', 'life'] },
      { id: 'tuxun',     on: ['life'] },
      { id: 'stage',     on: ['life'] },
      { id: 'valyrian',  on: ['life'] },
      { id: 'p02',       on: ['life'] },
      { id: 'p09',       on: ['life'] },
      { id: 'charity',   on: ['life'] }
    ]
  },

  lines: {

    /* 走廊线：paths / trackY / stops 全部由 corridor 推导，这里不用写 */
    academic: {
      kind: 'corridor', row: -1,
      label: { zh: '学术线', en: 'Academic' },
      retroLabel: { zh: '学术', en: 'Academic' },   /* 老版里不带「线」 */
      desc:  { zh: '研究、竞赛与开源', en: 'Research, competitions, open source' },
      color: 'var(--c-academic)',
      code: 'A', arrow: '↑',
      nameAt: [92, -330, 'start'],
      labelSide: 'bottom',                /* 站名朝内，放进学术轨与直快轨之间 */
      viewSpan: 270,
      /* ① 沿竖直段上移 → ② 接近拐角，镜头略微右倾 → ③ 沿走廊右移
         （伴随轨道就在这一段从倾斜的画角里滑进来）→ ④ 回正落位 */
      journey: [
        { seg: 0, f: 0.50, r: 0,  kMul: 2.20, at: 0.32 },
        { seg: 0, f: 0.94, r: -9, kMul: 1.70, at: 0.60 },
        { seg: 1, d: 350,  r: -9, kMul: 1.35, at: 0.72 }
      ]
    },

    express: {
      kind: 'corridor', row: 0,
      label: { zh: '作品集直快线', en: 'Portfolio Express' },
      retroLabel: { zh: '作品集精选', en: 'Portfolio Selection' },   /* 老版里不带「线」 */
      desc:  { zh: '跨线直通，只停选出来的几个项目', en: 'Through-service; stops only at selected projects' },
      /* 任何线路写了 help，顶栏上就会多一个问号按钮 */
    help:  { zh: '「直快」借自日本铁道的直通运转：一辆车跨多条线路运行，只停其中挑出来的几站。这种线路方式在我的家乡重庆也有运用。这里它串联学术线和生活线上最能代表我的几个项目——也就是我的作品集。',
             en: '"Express" borrows the Japanese through-service idea: one train runs across several lines and stops only at selected stations. This idea is also widely used in my hometown, Chongqing. Here it links the projects that best represent me from both the Academic and Life lines — my portfolio.' },
      color: 'var(--c-express)',
      code: 'X', arrow: '→',
      /* 这条线上的站点用作品集版式：正文收窄到可读行宽，图片放开到整栏
         甚至出血。写在线路上而不是站点上，是为了让「直快线停哪几站」
         继续做唯一的事实来源 —— 加一站进直快线，它自动换版式。
         版式属于站点：同一个站点从学术线点进来是一样的。            */
      featureLayout: true,
      /* 进了这条线之后顶栏自动缩进去，鼠标靠近上边缘再弹出来。
         想让别的线也这样，加同一个字段即可（触屏上不启用）。      */
      hideTopbar: true,
      nameAt: [60, -46, 'start'],
      labelSide: 'top',
      viewSpan: 270,
      /* 直快线是直的：镜头直接向右推，学术线和生活线从上下两侧平行铺过来 */
      journey: [
        { seg: 0, d: 500,  r: 0, kMul: 2.00, at: 0.24 },
        { seg: 0, d: 1200, r: 0, kMul: 1.45, at: 0.66 }
      ]
    },

    life: {
      kind: 'corridor', row: 1,
      label: { zh: '生活线', en: 'Life' },
      retroLabel: { zh: '生活', en: 'Life' },   /* 老版里不带「线」 */
      desc:  { zh: '影像、阅读，和自己给自己做的东西',
             en: 'Photography, reading, and things I make for myself' },
      color: 'var(--c-life)',
      code: 'L', arrow: '↓',
      nameAt: [92, 330, 'start'],
      labelSide: 'top',                   /* 站名朝内，放进直快轨与生活轨之间 */
      viewSpan: 270,
      journey: [
        { seg: 0, f: 0.50, r: 0, kMul: 2.20, at: 0.32 },
        { seg: 0, f: 0.94, r: 9, kMul: 1.70, at: 0.60 },
        { seg: 1, d: 350,  r: 9, kMul: 1.35, at: 0.72 }
      ]
    },

    /* 分支线：从 academic 线的 sair 换乘站垂直向上伸出一条线。
       shape 是相对父站的折线顶点，可竖直、水平、斜线或任意拐弯；
       order 是本线站点表，沿折线均匀放置，也可用 stopAt 给距离。
       labelSide 决定站名朝哪边。分支线不进顶栏；聚焦时顶栏收起、
       让出的空间并入地图条带，缩略图同步放大，父线站点保留可点，
       分支按 viewSpan 缩放、可上下滚动，轨道继续向上伸出屏幕。 */
    sair: {
      kind: 'branch',
      parent: 'academic', at: 'sair',
      shape: [[0, 0], [0, -1000]],
      stopAt: [150, 300, 450],
      label: { zh: 'SAIR比赛线', en: 'SAIR Competitions' },
      retroLabel: { zh: 'SAIR比赛', en: 'SAIR Competitions' },
      desc:  { zh: 'SAIR 基金会的系列比赛', en: 'Competition series from the SAIR Foundation' },
      color: 'var(--c-sair)', code: 'S',
      order: ['mdc', 'modular', 'lkc'],
      viewSpan: 320,
      labelSide: 'right'
    },

    /* 信息线：三条独立短线，各自 45° 斜出中央站再拐平，不共用轨道 */
    about: {
      kind: 'spur',
      label: { zh: '关于线', en: 'About' },
      retroLabel: { zh: '关于', en: 'About' },   /* 老版里不带「线」 */
      desc:  { zh: '我是谁', en: 'Who I am' },
      color: 'var(--c-about)', code: 'I',
      nameAt: [-350, -322, 'middle'],
      viewCenterY: -280, viewSpan: 250,
      paths: [ [[0, 0], [-280, -280], [-460, -280]] ],
      journey: [ { seg: 0, f: 0.70, r: 6, kMul: 1.5 } ],
      stops: ['about']
    },

    blog: {
      kind: 'spur',
      label: { zh: '博客线', en: 'Journal' },
      retroLabel: { zh: '博客', en: 'Journal' },   /* 老版里不带「线」 */
      desc:  { zh: '想清楚了才写', en: 'Written once figured out' },
      color: 'var(--c-blog)', code: 'J',
      nameAt: [-350, -42, 'middle'],
      viewCenterY: 0, viewSpan: 250,
      paths: [ [[0, 0], [-460, 0]] ],
      journey: [ { seg: 0, f: 0.55, r: 3, kMul: 1.5 } ],
      stops: ['blog']
    },

    contact: {
      kind: 'spur',
      label: { zh: '联系线', en: 'Contact' },
      retroLabel: { zh: '联系', en: 'Contact' },   /* 老版里不带「线」 */
      desc:  { zh: '怎么找到我', en: 'How to reach me' },
      color: 'var(--c-contact)', code: 'C',
      nameAt: [-350, 238, 'middle'],
      viewCenterY: 280, viewSpan: 250,
      paths: [ [[0, 0], [-280, 280], [-460, 280]] ],
      journey: [ { seg: 0, f: 0.70, r: -6, kMul: 1.5 } ],
      stops: ['contact']
    }

  },

  /* 非走廊站点的坐标（走廊项目不用写，x 是算出来的） */
  positions: {
    home:    [0, 0],
    about:   [-460, -280],
    blog:    [-460, 0],
    contact: [-460, 280]
  },


});
