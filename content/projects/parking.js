/* content/projects/parking.js — 多功能车位智能引导系统 / Park-E
   ──────────────────────────────────────────────────────────────
   这一页用的是作品集版式（直快线上的站点自动进入）：
     · 正文收窄到可读行宽，图片放开到整栏
     · width: 'wide'  跳出正文行宽，占满整个正文栏
     · width: 'bleed' 再向两侧吃进沟槽和页面内边距
     · split 横向分栏，steps 竖着走的过程条
   ────────────────────────────────────────────────────────────── */
defineStation({
  id: 'parking',
  mapLabel: { zh: '狗蛋', en: 'Park-E' },
  title: {
    zh: '多功能车位智能引导系统',
    en: 'A Multifunctional Smart Parking Guidance System'
  },
  subtitle: {
    zh: '车库入口的显示屏能给出本层尚余 59 个空位，却无法指明是哪一个。本项目试图把这个数字落到具体的位置上。',
    en: 'The display at a garage entrance can tell you that 59 spaces remain on this level. It cannot tell you which one. This project set out to turn that number into a place.'
  },
  date: '2024 – 2025',
  tags: [
    { zh: '硬件', en: 'Hardware' },
    { zh: '机器人', en: 'Robotics' },
    { zh: '设计', en: 'Design' },
    { zh: '交互设计', en: 'Interaction design' },
    { zh: '前端', en: 'Front-end' },
    { zh: '用户研究', en: 'User research' },
    { zh: '城市', en: 'Cities' },
    { zh: '文献综述', en: 'Literature review' },
    { zh: '社区项目', en: 'Community' },
    { zh: '可持续性', en: 'Sustainability' },
    'ESP32',
    '3D Printing' ],

  blocks: [

    /* ── 开场：一张出血大图 ───────────────────────────────── */
    { type: 'image', width: 'bleed',
      src: 'media/images/parking/hero-track.jpg',
      ratio: '21/9', fit: 'cover',
      caption: {
        zh: '引导车 Park-E 在测试场地上引导车辆前往车位。',
        en: 'Park-E leading a vehicle to a space on the test site.'
      } },

    { type: 'meta', items: [
      { k: { zh: '角色', en: 'Role' },
        v: { zh: '独立承担前期调研与问卷设计、引导车与总控程序开发、论文研究方法与结论撰写；移动端程序由同学完成',
             en: 'Sole responsibility for the background research and survey, the guide vehicle and host software, and the paper’s methodology and conclusions. The mobile app was written by a classmate.' } },
      { k: { zh: '团队', en: 'Team' },
        v: { zh: '雷鸿岳、Hank、Harry',
             en: 'Lei Hongyue, Hank, Harry' } },
      { k: { zh: '周期', en: 'Duration' }, v: '2024 – 2025' },
      { k: { zh: '硬件', en: 'Hardware' },
        v: { zh: 'ESP32 · McQueen Plus · HUSKYLENS · 超声波 ×13 · 语音识别与合成',
             en: 'ESP32 · McQueen Plus · HUSKYLENS · 13 × ultrasonic · speech recognition and synthesis' } },
      { k: { zh: '软件', en: 'Software' }, v: 'Mind+ · Arduino' },
      { k: { zh: '状态', en: 'Status' },
        v: { zh: '桌面模型，未在真实车库中部署',
             en: 'Tabletop model. Never deployed in an actual garage.' } }
    ] },

    /* ── 一、选题缘起 ─────────────────────────────────────── */
    { type: 'heading', text: { zh: '选题缘起', en: 'Origins' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'text', text: {
          zh: '我有一个朋友，前往商场赴约，他的父亲驾车前往。但是车辆驶入地下车库后，绕行十余分钟仍未找到空位，他因此迟到，她因此生气。\n\n' +
              '可是，车库入口的显示屏上明确写着本层尚有数十个空位。原来信息本身是存在的，只是没有抵达需要它的人。',
          en: 'A friend was on his way to a date at a mall; his father drove. The car entered the underground garage and circled for ten minutes without finding a space. He arrived late, and she was not pleased.\n\n' +
              'Yet the display at the entrance stated plainly that dozens of spaces remained. The information existed; it simply never reached the person who needed it.'
        } } ],
      [ { type: 'image', src: 'media/images/parking/sketch-early.jpg',
          caption: { zh: '最初的构思草图。', en: 'The earliest concept sketch.' } } ]
    ] },

    /* ── 二、问题的实质 ───────────────────────────────────── */
    { type: 'heading', text: {
        zh: '从「有空位」到「哪一个空位」',
        en: 'From “A Space Exists” to “Which Space”'
      } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/parking/garage-counter.jpg',
          ratio: '4/3', fit: 'cover',
          caption: {
            zh: '现有车库指示屏所能提供的信息：数量与大致方向。',
            en: 'What current garage displays provide: a count and a general direction.'
          } } ],
      [ { type: 'text', text: {
          zh: '现有系统能够回答的是「有没有」，而不是「是哪一个」。\n\n' +
              '这两者之间的距离，就是那十余分钟。',
          en: 'Existing systems answer whether a space exists, not which one it is.\n\n' +
              'The gap between those two answers is the ten minutes spent circling.'
        } } ]
    ] },

    /* ── 三、现有方案 ─────────────────────────────────────── */
    { type: 'heading', text: {
        zh: '现有方案及其局限', en: 'Existing Approaches and Their Limits' } },
    { type: 'gallery', cols: 3, ratio: '4/3', fit: 'cover', images: [
      { src: 'media/images/parking/prior-signage.jpg',
        caption: {
          zh: '固定指示牌：提供区域与方向，抵达该区域后仍需自行寻找。',
          en: 'Fixed signage: gives a zone and a direction, but the search starts again on arrival.'
        } },
      { src: 'media/images/parking/prior-kiosk.jpg',
        caption: {
          zh: '固定查询终端：须行至终端前方可查询，反向寻车时尤为不便。',
          en: 'Fixed kiosk: you must walk to it to query, awkward when looking for your own car.'
        } },

      { src: 'media/images/parking/prior-beacon.png', fit: 'contain', bg: '#FFFFFF',
        caption: {
          zh: '蓝牙信标定位：车库立柱密集、结构复杂，信号衰减导致精度不足。',
          en: 'Bluetooth beacons: dense columns attenuate the signal; accuracy falls short.'
        } }
    ] },
    { type: 'text', text: {
      zh: '另有一类方案在地面铺设灯带进行全程引导，效果直观，但灯带须覆盖整个车库，安装与维护成本较高，且易受碾压损坏。',
      en: 'A further approach embeds light strips in the floor to guide drivers all the way. Legible at a glance — but the strips must cover the entire garage, installation and maintenance are costly, and they are easily crushed.'
    } },

    /* ── 四、需求调研 ─────────────────────────────────────── */
    { type: 'heading', text: { zh: '需求调研', en: 'Surveying the Need' } },
    { type: 'split', ratio: [7, 5], cols: [
      [ { type: 'image', src: 'media/images/parking/survey-problems.png',
          caption: {
            zh: '受访者在车库中遇到的问题分布。',
            en: 'Problems respondents reported encountering in garages.'
          } },
        { type: 'image', src: 'media/images/parking/survey-choice.png',
          caption: {
            zh: '对解决方案的偏好分布。',
            en: 'Respondents’ preferences among possible solutions.'
          } } ],
      { stick: true, blocks: [
        { type: 'text', text: {
          zh: '本项目自行设计了一份十四题问卷并在线发放，收有效样本 250 份。\n\n' +
              '其中 94% 的受访者选择了「车位紧张时无法找到空位」，较第二位高出近 40 个百分点。在解决方案的偏好上，选择「由可移动设备引导前往车位」的接近半数。',
          en: 'I designed a fourteen-question survey, distributed online, 250 valid responses.\n\n' +
              '94% chose “unable to find a space when the garage is busy”, nearly 40 percentage points above the second-ranked problem. For solutions, close to half chose “a mobile device that leads you to a space”.'
        } }
      ] }
    ] },

    /* ── 五、系统构成 ─────────────────────────────────────── */
    { type: 'heading', text: { zh: '系统构成', en: 'System Components' } },
    { type: 'text', text: {
      zh: '系统由引导车、车库总控与移动端应用三部分构成。总控掌握各车位的占用状态，移动端接收用户的目的地选择，引导车获知自身在路径上的位置。三者信息互通，引导过程方能闭合。',
      en: 'Three parts: the guide vehicle, the host controller, and the mobile app. The host knows which spaces are occupied, the app receives the chosen destination, the vehicle knows where it is on the route. Only when all three share what they know does the loop close.'
    } },

    { type: 'image', maxh: 620,
      src: 'media/images/parking/system-triangle.png',
      caption: {
        zh: '三者之间的信息传递关系。',
        en: 'What passes between the three parts.'
      } },
    { type: 'image', width: 'wide', maxh: 780,
      src: 'media/images/parking/system-flow.png',
      caption: {
        zh: '完整工作流程，分为需求空闲、需求判断与执行三个阶段，三条泳道分别对应总控、移动端与引导车。',
        en: 'The full workflow in three phases — idle, request evaluation, execution — the lanes being the host, the app and the vehicle.'
      } },

    /* ── 六、研制过程 ─────────────────────────────────────── */
    { type: 'heading', text: { zh: '研制过程', en: 'Development' } },

    { type: 'steps', color: 'var(--c-express)', cols: [1.25, 1],
      ratio: '3/2', fit: 'contain', bg: 'var(--c-bg-2)', items: [

      { src: 'media/images/parking/step-01-parts.jpg',
        label: { zh: '元件预装与联调', en: 'Bench-testing the components' },
        text: {
          zh: '将各模块单独接线测试，确认功能正常后再考虑整体装配。',
          en: 'Each module was wired and tested on its own before any thought was given to assembly.'
        } },

      { src: 'media/images/parking/step-02-proto.jpg',
        label: { zh: '第一代样车', en: 'The first prototype' },
        text: {
          zh: '采用通用扩展板与单摄像头方案。线路全部裸露在外，车身尺寸偏大，模拟运行时颇为不便。',
          en: 'A general-purpose expansion board and a single camera. Wiring exposed, chassis oversized, test runs awkward.'
        } },

      { turn: true,
        video: 'media/video/parking-stuck.mp4',
        label: {
          zh: '转折：单摄像头无法兼顾两项任务',
          en: 'The turn: one camera could not do both jobs'
        },
        text: {
          zh: '摄像头需同时承担循线与车位标签识别，两项任务相互争用帧率。车辆行进出现顿挫，标签识别亦频繁出错。这一问题的排查与解决是整个项目的转折点。',
          en: 'The camera had to follow the line and read labels at once, and the two tasks competed for frames. The vehicle stuttered and misread often. Diagnosing and resolving this was the project’s turning point.'
        } },

      { src: 'media/images/parking/step-04-mcqueen.jpg',
        label: { zh: '感知分工的重构', en: 'Redividing the sensing work' },
        text: {
          zh: '改用集成灰度传感器，循线交由贴地灰度传感器承担，摄像头专司标签识别。职责拆分之后车身随之缩小，运行亦趋于平稳。',
          en: 'I switched to integrated grayscale sensors. Line-following went to those at floor level, leaving the camera to read nothing but labels. The chassis shrank and the motion smoothed out.'
        } },

      { src: 'media/images/parking/step-05-model.png',
        label: { zh: '外壳三维建模', en: 'Modeling the shell' },
        text: {
          zh: '壳体采用拱形结构，依据各传感器的尺寸与走线方向预留开口。',
          en: 'An arched shell, openings placed for each sensor’s size and wiring direction.'
        } },

      { src: 'media/images/parking/step-06-print.jpg',
        label: { zh: '切片与打印', en: 'Slicing and printing' },
        text: {
          zh: '打印完成的壳体。装配前先行空扣，确认开口位置与内部布局吻合。',
          en: 'The finished print, fitted empty first to confirm the openings lined up.'
        } },

      { src: 'media/images/parking/step-07-foam.jpg',
        label: { zh: '缓冲层与整机装配', en: 'Padding and final assembly' },
        text: {
          zh: '外层包覆海绵作为缓冲。装配完成后，我们参照《机器人总动员》中的 WALL-E，将其命名为 Park-E。',
          en: 'A foam layer wrapped outside as a bumper. Once assembled we named it Park-E, after WALL-E.'
        } }
    ] },

    /* ── 七、感知与定位 ───────────────────────────────────── */
    { type: 'heading', text: { zh: '感知与定位', en: 'Sensing and Positioning' } },
    { type: 'split', ratio: [1, 1], cols: [
      [ { type: 'image', src: 'media/images/parking/sense-label.jpg',
          ratio: '4/3', fit: 'cover',
          caption: {
            zh: 'HUSKYLENS 摄像头识别车位前方的标签。',
            en: 'The HUSKYLENS camera reading the label in front of a space.'
          } } ],
      [ { type: 'text', text: {
          zh: '系统采用三层感知，各层职责互不重叠。\n\n' +
              '贴地的灰度传感器识别地面导引线，负责行进不偏离路径；前置 HUSKYLENS 摄像头识别各车位前方的标签，负责判断是否抵达目标；四周的超声波模块监测前后左右的间距，调用扬声器发出提示',
          en: 'Sensing works in three layers, none overlapping.\n\n' +
              'Grayscale sensors at floor level read the guide line and hold the path. The HUSKYLENS camera reads the label at each space to decide whether the target is reached. Ultrasonic modules on all four sides watch the clearances and have the speaker announce a warning.'
        } } ]
    ] },
    { type: 'gallery', cols: 2, images: [
      { src: 'media/images/parking/label-closeup.jpg',
        caption: { zh: '车位标签特写。', en: 'A parking-space label at close range.' } },
      { src: 'media/images/parking/scale-hand.jpg',
        caption: {
          zh: '整车尺寸约 18 × 16 × 16 厘米。',
          en: 'The vehicle measures roughly 18 × 16 × 16 cm.'
        } }
    ] },

    /* ── 八、测试场地 ─────────────────────────────────────── */
    { type: 'heading', text: { zh: '测试场地', en: 'The Test Site' } },
    { type: 'split', ratio: [1, 1], cols: [
      [ { type: 'image', src: 'media/images/parking/site-plan.png',
          caption: {
            zh: '场地图纸：九个车位、一处卫生间、两部电梯。',
            en: 'Site plan: nine spaces, one restroom, two elevators.'
          } } ],
      [ { type: 'image', src: 'media/images/parking/site-top.jpg',
          caption: {
            zh: '实际搭建的场地，尺寸 1.2 米 × 0.9 米。',
            en: 'The site as built, 1.2 × 0.9 meters.'
          } } ]
    ] },
    { type: 'text', text: {
      zh: '场地中设置卫生间与电梯，是因为「距离最近的车位」与「距离目的地最近的车位」并非同一概念。用户在移动端选择目的地，总控据此分配车位。',
      en: 'The restroom and elevators are there because “the nearest space” and “the space nearest your destination” are not the same thing. The user picks a destination in the app; the host assigns a space accordingly.'
    } },
    { type: 'image', width: 'wide', src: 'media/images/parking/team-bench.jpg',
      ratio: '21/9', fit: 'cover',
      caption: { zh: '场地边的调试。', en: 'Testing at the edge of the site.' } },

    /* ── 九、移动端 ───────────────────────────────────────── */
    { type: 'heading', text: { zh: '移动端设计', en: 'The Mobile Application' } },
    { type: 'gallery', cols: 4, width: 'wide', images: [
      { src: 'media/images/parking/app-home.jpg',
        caption: { zh: '首页', en: 'Home' } },
      { src: 'media/images/parking/app-select.jpg',
        caption: { zh: '车位选择', en: 'Space selection' } },
      { src: 'media/images/parking/app-nav.png',
        caption: { zh: '导航', en: 'Navigation' } },
      { src: 'media/images/parking/app-pay.png',
        caption: { zh: '缴费', en: 'Payment' } }
    ] },
    { type: 'image', width: 'wide', src: 'media/images/parking/app-admin.jpg',
      caption: { zh: '面向管理者的后台界面。', en: 'The administrator’s dashboard.' } },
    { type: 'text', text: {
      zh: '移动端为设计稿与原型，程序由同学完成，未上线运行。截图中的车库名称为设计阶段的占位内容。',
      en: 'The mobile side is design and prototype. The program was written by a classmate and never released; the garage names in the screenshots are design-stage placeholders.'
    } },

    /* ── 十、成品 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '成品', en: 'The Finished Vehicle' } },
    { type: 'gallery', cols: 4, ratio: '1/1', fit: 'cover', width: 'wide', images: [
      { src: 'media/images/parking/final-front.jpg', caption: { zh: '正面', en: 'Front' } },
      { src: 'media/images/parking/final-back.jpg',  caption: { zh: '背面', en: 'Rear' } },
      { src: 'media/images/parking/final-left.jpg',  caption: { zh: '左侧', en: 'Left' } },
      { src: 'media/images/parking/final-right.jpg', caption: { zh: '右侧', en: 'Right' } }
    ] },

    /* ── 十一、运行演示 ───────────────────────────────────── */
    { type: 'heading', text: { zh: '运行演示', en: 'In Operation' } },
    /* 十秒静音循环，当会动的插图用。系统开了「减弱动态效果」时会自动
       退回成带控件的普通播放器，不强行播放。 */
    { type: 'video', width: 'wide', loop: true, ratio: '1280/550',
      video: 'media/video/parking-run.mp4',
      caption: {
        zh: '引导车沿导引线行进，将用户引导至指定车位。',
        en: 'The guide vehicle follows the line and leads the user to the assigned space.'
      } },

    /* ── 十二、问题与展望 ─────────────────────────────────── */
    { type: 'heading', text: { zh: '问题与展望', en: 'Limitations and Next Steps' } },
    { type: 'list', items: [
      { zh: '单块电池续航约四小时。若要投入连续运转，须先解决自动充电与多车轮换。',
        en: 'A single battery lasts about four hours. Continuous operation needs automatic charging and a rotation of vehicles.' },
      { zh: '超声波与摄像头均存在感知盲区，模拟测试中出现过失败。稳定运行有赖于多传感器融合。',
        en: 'Both the ultrasonic modules and the camera have blind spots; simulated tests did produce failures. Reliable operation would depend on sensor fusion.' },
      { zh: '当前设计仅适用于单层平面车库，坡道行驶与电梯换层尚未实现。',
        en: 'The design suits single-level flat garages only; ramps and elevator transfers were not attempted.' }
    ] },

    { type: 'heading', level: 3, text: {
        zh: '另一种技术路线', en: 'An Alternative Approach' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/parking/future-hanging.jpg',
          caption: {
            zh: '吊挂式方案的概念渲染。',
            en: 'Concept rendering of the ceiling-mounted variant.'
          } } ],
      [ { type: 'text', text: {
          zh: '将引导车悬挂于车库顶部的轨道之上：不占用地面空间，可沿轨道持续供电，续航问题随之消解。\n\n' +
              '代价是须在顶部铺设轨道，而车库顶部本就密布管线与消防设施，改造成本与风险均高，露天停车场亦无法适用。该方向仅推进至渲染阶段，未继续深入。',
          en: 'Suspending the vehicle from a ceiling rail: no floor space taken, power drawn continuously from the rail — the battery problem dissolves.\n\n' +
              'The cost is the rail itself. Garage ceilings are already crowded with ducting and fire-suppression gear, so the retrofit would be expensive and risky, and open-air lots could not use it. This direction got as far as a rendering.'
        } } ]
    ] },

    { type: 'links', items: [
      { label: { zh: '论文', en: 'Paper' }, url: 'media/parking-paper.pdf' },
      { label: { zh: '研究展板', en: 'Research poster' }, url: 'media/parking-poster.pdf' }
    ] }
  ]
});
