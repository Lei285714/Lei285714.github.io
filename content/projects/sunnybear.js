/* content/projects/sunnybear.js — 心晴小熊 / Sunny Bear
   ──────────────────────────────────────────────────────────────
   作品集版式（直快线上的站点自动进入）。
   ────────────────────────────────────────────────────────────── */
defineStation({
  id: 'sunnybear',
  mapLabel: { zh: '心晴小熊', en: 'Sunny Bear' },
  title: {
    zh: '心晴小熊',
    en: 'Sunny Bear'
  },
  subtitle: {
    zh: '一台放在心理咨询室门外的桌面设备，面向的是推开门之前的那几分钟。',
    en: 'A desktop device for the minutes before the counseling-room door opens.'
  },
  date: '2025 – 2026',
  tags: [
    { zh: '硬件', en: 'Hardware' },
    { zh: '机器人', en: 'Robotics' },
    { zh: '设计', en: 'Design' },
    { zh: '交互设计', en: 'Interaction design' },
    { zh: '用户研究', en: 'User research' },
    { zh: '文献综述', en: 'Literature review' },
    { zh: '社区项目', en: 'Community' },
    { zh: '心理健康', en: 'Mental health' },
    'ESP32',
    '3D Printing' ],

  blocks: [

    /* ── 开场 ─────────────────────────────────────────────── */
    { type: 'image', width: 'bleed',
      src: 'media/images/sunnybear/hero.jpg',
      ratio: '21/9', fit: 'cover',
      caption: {
        zh: '心晴小熊，一台放在心理咨询室门口的桌面设备。',
        en: 'Sunny Bear, a desktop device meant to sit outside a counseling room.'
      } },

    { type: 'meta', items: [
      { k: { zh: '角色', en: 'Role' },
        v: { zh: '我负责外观设计与三个减压功能的实现。主体程序由陈庚妥编写，智能体由李宛鸿搭建，前期调研由三人共同完成。',
             en: 'I was responsible for the industrial design and three of the stress-relief modules. The main firmware was written by Chen Gengtuo and the agent by Li Wanhong; the initial research was done by all three of us.' } },
      { k: { zh: '团队', en: 'Team' },
        v: { zh: '雷鸿岳、陈庚妥、李宛鸿', en: 'Lei Hongyue, Chen Gengtuo, Li Wanhong' } },
      { k: { zh: '硬件', en: 'Hardware' },
        v: { zh: '行空板 · USB 摄像头 · HuskyLens · 麦克风与扬声器 · 3D 打印外壳',
             en: 'UNIHIKER · USB camera · HuskyLens · microphone and speaker · 3D-printed shell' } },
      { k: { zh: '软件', en: 'Software' }, v: 'Python · Mind+ · Coze · DeepSeek · iFlytek · RemoveBG' },
      { k: { zh: '状态', en: 'Status' },
        v: { zh: '单台原型。在本校完成过一次两周试用，没有量产。',
             en: 'A single prototype. A two-week trial at our own school; never produced in quantity.' } }
    ] },

    /* ── 一、起点 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '门口那几分钟', en: 'The Minutes Outside the Door' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'text', text: {
          zh: '学校有心理咨询室。中午和晚自习之前，门口会排队。\n\n' +
              '心理老师跟我们讲过一件他一直放不下的事：有些学生排着排着就走了。他不知道那是因为坐了一会儿自己缓过来了，还是因为越等越紧张，最后不愿意推开那扇门，不愿意说出自己的故事。走掉的人不会留下任何记录，所以他永远不会知道是哪一种。\n\n' +
              '我们想做的东西是放在那道门外面的，它要做的只有一件事：让一个已经走到门口的人，愿意再多留几分钟，并且在这几分钟里得到一点「说出来是可以的」的暗示。',
          en: 'The school has a counseling room. Before lunch and evening self-study, a queue forms at the door.\n\n' +
              'The counselor once told us what he has never been able to let go of: some students leave while still waiting. He never knows whether they calmed down on their own, or waited themselves tenser and tenser until they no longer wanted to push the door open or tell their story. Those who walk away leave no record, so he will never know which.\n\n' +
              'The thing we built sits outside that door. It has one job: make a person already at the door willing to stay a few minutes longer — and in those minutes, pick up the small suggestion that it is all right to say things out loud.'
        } } ],
    ] },

    /* ── 二、为什么是熊 ───────────────────────────────────── */
    { type: 'heading', text: { zh: '为什么是一只泰迪熊', en: 'Why a Teddy Bear' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/sunnybear/bear-booth.png',
          maxh: 620,
          caption: {
            zh: '成品：泰迪熊的身体，川剧盔头，屏幕嵌在腹部。',
            en: 'The finished object: a teddy bear’s body, a Sichuan opera headdress, and a screen set into the belly.'
          } } ],
      [ { type: 'text', text: {
          zh: '既然是给一个已经很紧张的人用的，第一件要减掉的就是压迫感。我们选了泰迪熊。这个形象就暗示：它是可以抱的，可以对着说话的，而且不会伤害你。\n\n' +
              '帽子用的是川剧盔头。戴上之后它不再是一只随处都能买到的玩具熊，而是一件本地色彩的东西。',
          en: 'The person using it is already tense, so the first thing to take away is pressure. We chose a teddy bear — an image that suggests it can be hugged, spoken to, and will not hurt you.\n\n' +
              'The hat is a Sichuan opera headdress. Wearing it, the bear stops being a toy you could buy anywhere and becomes something local.'
        } } ]
    ] },

    /* ── 三、调研 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '我们问了同学什么', en: 'What We Asked' } },
    { type: 'split', ratio: [7, 5], cols: [
      [ { type: 'image', src: 'media/images/sunnybear/survey-analysis.jpg',
          caption: {
            zh: '压力来源、常用的减压方式、自评效果、以及对校级服务的需求。',
            en: 'Sources of stress, the methods students already use, how well they think those work, and whether they want a school-level service.'
          } },
        { type: 'image', src: 'media/images/sunnybear/survey-background.jpg',
          caption: {
            zh: '背景数据，摘自《2020 年国民心理健康状况报告》与《中国国民心理健康报告 2021—2022》。',
            en: 'Background figures, taken from two national mental-health reports published in 2020 and 2022.'
          } } ],
      { stick: true, blocks: [
        { type: 'text', text: {
          zh: '我们自己写了一份问卷发给初高中同学，回收 67 份有效样本。其中 65 人自评压力在中等以上。\n\n' +
              '我们还收集了学生们喜欢的解压方式，并基于此开发解压功能。',
          en: 'We wrote a questionnaire and sent it to middle- and high-school students; sixty-seven valid responses came back, sixty-five rating their stress at medium or above.\n\n' +
              'We also collected the ways students like to relieve stress, and built the features on them.'
        } }
      ] }
    ] },

    /* ── 四、一次完整的使用 ───────────────────────────────── */
    { type: 'heading', text: { zh: '一次完整的使用是什么样', en: 'What One Session Looks Like' } },
    { type: 'image', width: 'wide', src: 'media/images/sunnybear/diagram-session.svg',
      caption: {
        zh: '一次使用的顺序：量表、房间、任选一个模块、再做一次同一份量表。',
        en: 'The order of a session: the scale, the room, whichever module you choose, then the same scale again.'
      } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/sunnybear/ui-stress-test.jpg',
          caption: {
            zh: '量表的答题页、首次结果、以及结束时的前后对比。',
            en: 'A question page, the first result, and the before-and-after comparison shown at the end.'
          } } ],
      [ { type: 'text', text: {
          zh: '开头和结尾各做一次同一份量表，用的是 Cohen 的知觉压力量表，14 个条目，0 到 4 计分。',
          en: 'The same scale runs at the beginning and at the end. It is Cohen’s Perceived Stress Scale: fourteen items, scored zero to four.'
        } } ]
    ] },

    /* ── 五、房间 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '主菜单是一个房间', en: 'The Menu Is a Room' } },
    { type: 'text', text: {
      zh: '功能入口没有做成九宫格。屏幕上是一个房间：窗户进音抚盲盒，墙上的挂画进心灵涂鸦，桌上的笔记本进压力爆破大作战，站在旁边的机器人进心晴伴语。\n\n' +
          '理由和选泰迪熊是同一个。图标网格是一台冰冷的设备，房间是一个温暖的地方。给一个不太想面对正式流程的人用，后者的门槛低得多。',
      en: 'The entry points are not a grid of icons. The screen is a room: the window opens Music Blind Box, the wall painting Soul Doodle, the laptop Balloon Burst, the robot beside it Sunny Talk.\n\n' +
          'The reasoning is the same as the teddy bear: a grid of icons is a cold device, a room a warm place. For someone avoiding a formal procedure, the second has a far lower threshold.'
    } },
    { type: 'gallery', cols: 2, ratio: '3/4', fit: 'contain', bg: 'var(--c-bg-2)', images: [
      { src: 'media/images/sunnybear/menu-room-guide.png',
        caption: {
          zh: '首次进入时的引导：语音提示、黑色蒙版和白色对话框三重叠加，指出每个可点的物件。',
          en: 'The first-run walkthrough: a spoken prompt, a dark overlay and white callouts naming each touchable object.'
        } },
      { src: 'media/images/sunnybear/menu-room.png',
        caption: { zh: '引导结束后的房间', en: 'The room after the walkthrough.' } }
    ] },

    /* ── 六、三个减压功能 ─────────────────────────────────── */
    { type: 'heading', text: { zh: '三个减压功能', en: 'Three Ways Out' } },

    { type: 'heading', level: 3, text: { zh: '音抚盲盒：八路砍成两路', en: 'Music Blind Box: Eight Channels Cut to Two' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/sunnybear/ui-music-box.jpg',
          caption: {
            zh: '音乐选择界面与禅意模式。背景图随所选音乐切换。',
            en: 'The music selection screen and the Zen mode. The background image changes with the music you pick.'
          } } ],
      [ { type: 'text', text: {
          zh: '八种白噪音，木鱼、诵经、古筝、雨声、鸟鸣、风声、城市街道、海浪，本来的设计是可以任意勾选、同时播放。\n\n' +
              '写完发现行空板放不动，八路同时解码加混音之后，界面直接卡住，音频也开始断续。我们试过降采样率等都没有把余量拿回来。最后只能把同时播放数砍到两路。',
          en: 'Eight loops: wooden fish, chanting, guzheng, rain, birds, wind, city street, waves. The original design let you play any combination together.\n\n' +
              'The board could not do it: eight streams decoded and mixed at once, and the interface froze and the sound broke up. Lowering the sample rate and pre-mixing both failed to bring the headroom back. In the end simultaneous streams were cut to two.'
        } } ]
    ] },

    { type: 'heading', level: 3, text: { zh: '心灵涂鸦：让画活过来', en: 'Soul Doodle: Making the Drawing Move' } },
    { type: 'text', text: {
      zh: '用户可以随手画一张画，按「拍照」上传。程序把画从纸上抠出来，让它在背景里自己游动；同一张画同时交给智能体做心理解读。',
      en: 'Draw something, press the shutter. The program lifts the drawing off the paper and lets it drift around a sky or underwater background; the same image goes to the agent for a reading.'
    } },
    { type: 'image', width: 'wide', src: 'media/images/sunnybear/diagram-doodle.svg',
      caption: {
        zh: '按下快门之后发生的五步。紫色框的两步依赖外部服务。',
        en: 'The five steps that follow the shutter. The two boxes outlined in purple depend on an outside service.'
      } },
    { type: 'gallery', cols: 2, ratio: '3/4', fit: 'contain', bg: 'var(--c-bg-2)', images: [
      { src: 'media/images/sunnybear/ui-doodle-camera.jpg',
        caption: { zh: '拍照界面。', en: 'The camera screen.' } },
      { src: 'media/images/sunnybear/ui-analysis-onscreen.jpg',
        caption: { zh: '智能体的解读分页显示在屏幕上。', en: 'The agent’s reading, paged onto the screen.' } }
    ] },
    { type: 'heading', level: 3, text: { zh: '压力爆破大作战：对着它喊', en: 'Balloon Burst: Shout at It' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/sunnybear/shout.png',
          ratio: '1/1', fit: 'cover',
          caption: {
            zh: '麦克风持续超过阈值时，屏幕上的气球被击破。',
            en: 'When the microphone stays above the threshold, the balloon on screen bursts.'
          } } ],
      [ { type: 'text', text: {
          zh: '37.31% 的同学说自己靠哭或者喊出来减压。这个功能就是把尖叫外化一个明显的出口。',
          en: '37.31% of students said they relieve stress by crying or shouting. This feature gives the scream a visible outlet.'
        } } ]
    ] },
    { type: 'video', width: 'wide', loop: true, ratio: '16/9',
      video: 'media/video/bear-shout.mp4',
      caption: { zh: '声音触发与气球击破。', en: 'Sound triggering and a balloon bursting.' } },

    /* ── 七、情绪识别与智能体 ─────────────────────────────── */
    { type: 'heading', text: { zh: '情绪识别的两条通道', en: 'Two Channels of Emotion Recognition' } },
    { type: 'text', text: {
      zh: '最开始只有一条通道：摄像头拍脸，OpenCV 加 FER 判断表情，输出一个情绪标签。\n\n' +
          '准确率太低了。一张没什么表情的脸和一个真的没事的人不是一回事，判断错了，安慰的话就会说得不合时宜。\n\n' +
          '所以后来加了第二条：把用户输入的文本发给托管在硅基流动上的 DeepSeek，让它单独给一个情绪词，再和人脸那一路合起来看。',
      en: 'At first, one channel: the camera takes a face, OpenCV and FER classify the expression, out comes a label.\n\n' +
          'The accuracy was too low. A face showing little is not a person who is fine, and everything the device says afterwards rests on that judgment — get it wrong, and the comfort arrives at the wrong moment.\n\n' +
          'So a second channel: what the user types goes to DeepSeek, which returns an emotion word on its own; the two readings are taken together.'
    } },
    { type: 'image', width: 'wide', src: 'media/images/sunnybear/diagram-emotion.svg',
      caption: {
        zh: '第一版与最终版的差别。',
        en: 'The difference between the first version and the one that shipped.'
      } },
    { type: 'text', text: {
      zh: '识别出来的情绪会交给 Coze 上的智能体。',
      en: 'The emotion that comes out is handed to the agent built on Coze.'
    } },
    { type: 'gallery', cols: 2, images: [
      { src: 'media/images/sunnybear/agent-flow-painting.jpg',
        caption: { zh: '绘画分析工作流。', en: 'The workflow that reads a drawing.' } },
      { src: 'media/images/sunnybear/agent-flow-record.jpg',
        caption: { zh: '记录用户兴趣与情绪的工作流。', en: 'The workflow that records interests and emotions for later.' } }
    ] },

    /* ── 八、系统 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '机器里面有什么', en: 'What Is Inside' } },
    { type: 'image', width: 'wide', src: 'media/images/sunnybear/diagram-system.svg',
      caption: {
        zh: '桌上的部分与网络上的部分，通过 MQTT 和 HTTP 两条链路连起来。',
        en: 'What sits on the desk and what sits on the network, joined by two links, one MQTT and one HTTP.'
      } },
    { type: 'text', text: {
      zh: '全部用开源硬件，每所学校都可以低成本地大规模部署。',
      en: 'All open-source hardware; any school can deploy it at scale at low cost.'
    } },

    /* ── 九、从模型到实物 ─────────────────────────────────── */
    { type: 'heading', text: { zh: '从模型到实物', en: 'From a Model to an Object' } },
    { type: 'steps', color: 'var(--c-express)', cols: [1.25, 1],
      ratio: '3/2', fit: 'contain', bg: 'var(--c-bg-2)', items: [

      { src: 'media/images/sunnybear/model-hunyuan.gif',
        label: { zh: '让 AI 先给一个形状', en: 'Let the AI give a shape first' },
        text: {
          zh: '在腾讯混元 3D 上按「泰迪熊 + 川剧盔头」生成基础模型。',
          en: 'The base model came out of Tencent Hunyuan 3D from the brief “teddy bear plus Sichuan opera headdress”.'
        } },

      { turn: true,
        src: 'media/images/sunnybear/model-body.png',
        label: { zh: '转折：它只是一个形状，不是一个壳', en: 'The turn: a shape is not a housing' },
        text: {
          zh: '生成出来的模型是实心的，把它变成一个能装下行空板、摄像头和扬声器的外壳，等于照着硬件尺寸重新做了一遍。',
          en: 'What came back was solid. Turning it into a housing for the board, cameras and speaker meant rebuilding it against real dimensions.'
        } },

      { src: 'media/images/sunnybear/model-head.jpg',
        label: { zh: '头与盔头分件', en: 'Splitting the head from the hat' },
        text: {
          zh: '拆成主体和帽子两部分分别打，装配时再合起来。',
          en: 'The model was cut into a body and a hat, printed separately and joined at assembly.'
        } },

      { src: 'media/images/sunnybear/print-hat.png',
        label: { zh: '打了五天', en: 'Five days of printing' },
        text: {
          zh: '拓竹打印机，多色换料，两部分加起来跑了五天。',
          en: 'A Bambu printer with multi-color changes; the two parts together took five days.'
        } },

      { src: 'media/images/sunnybear/assembly.jpg',
        label: { zh: '装进去、调好、命名', en: 'Fit it, tune it, name it' },
        text: {
          zh: '把主控、两个摄像头、扬声器和充电宝装进壳里，走线、固定、开机调试。',
          en: 'The controller, both cameras, the speaker and the power bank went in; wiring routed and fixed, then powered up and tuned.'
        } }
    ] },

    /* ── 十、试用 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '32 个人用了两周', en: 'Thirty-Two People, Two Weeks' } },
    { type: 'text', text: {
      zh: '我们在本校找了 32 名初一到高二的学生试用两周，收回 29 份反馈。这个规模不足以说明设备有效，但足以让我们看见自己没想到的东西。',
      en: 'Thirty-two students from Grade 7 to Grade 11 used it for two weeks; twenty-nine returned feedback. Not enough to show the device works — enough to show us things we had not thought of.'
    } },
    { type: 'quote', text: {
      zh: '我平时不太敢跟心理老师说话，但对着小熊就很自在。川剧帽子的设计特别酷，一点都不幼稚。',
      en: 'I do not usually dare to talk to the school counselor, but with the bear I feel completely at ease. The Sichuan opera hat design is especially cool, not childish at all.'
    }, cite: { zh: '初一年级张同学', en: 'A Grade 7 student' } },
    { type: 'quote', text: {
      zh: '最喜欢心灵涂鸦功能，画完的小鱼能在屏幕里游来游去，AI 还能分析我画里的情绪。',
      en: 'Soul Doodle is my favorite. The fish I drew swims around inside the screen, and the AI can even say something about the feeling in the drawing.'
    }, cite: { zh: '初二年级王同学', en: 'A Grade 8 student' } },
    { type: 'text', text: {
      zh: '「大家都抢着用」这句是我没预料到的。我们设计的时候想的是一个人安静地待几分钟，结果它在心理咨询室里变成了一件公共物品。这对不对我到现在也不知道：热闹让人愿意靠近，但真正需要它的那个人，可能恰恰是不愿意在一群人面前用它的那个。',
      en: 'What I had not expected was everyone fighting for a turn. We designed it for one person to sit quietly with; inside the counseling room it became a public object. I still have not worked out whether that is right: the bustle draws people near, but the person who truly needs it may be exactly the one unwilling to use it before a crowd.'
    } },

    /* ── 十一、后台 ─────────────────────────────────── */
    { type: 'heading', text: { zh: '后台看得见什么', en: 'What the Dashboard Can See' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/sunnybear/dashboard.jpg',
          caption: { zh: '管理后台首页。', en: 'The dashboard.' } },
        { type: 'image', src: 'media/images/sunnybear/dashboard-log.jpg',
          caption: { zh: '按时间查询设备产生的消息。', en: 'Querying the messages the device produced, by time.' } } ],
      [ { type: 'text', text: {
          zh: '设备通过 MQTT 把对话历史、情绪时间戳和压力测试结果传到 EasyIoT，后台可以按时间查询、导出和做可视化。',
          en: 'The device pushes conversation history, emotion timestamps and stress results to EasyIoT over MQTT; the dashboard can query them by time, export and chart them.'
        } } ]
    ] },

    /* ── 十二、局限 ───────────────────────────────────────── */
    { type: 'heading', text: { zh: '局限', en: 'Limitations' } },
    { type: 'list', items: [
      { zh: '功能仍然偏单一。七个模块可能不够。',
        en: 'The functions are still narrow. Seven modules may not be enough.' },
      { zh: '心灵涂鸦的抠图不稳。抠图 API 找不准蜡笔画在横线本上的边缘，失败时整条链路都停下来，试用中有时候要拍三四次才成功。',
        en: 'Soul Doodle’s cut-out is unreliable: RemoveBG cannot always find the edge of a crayon drawing on lined paper, and when it misses the whole chain stops. In the trial it sometimes took three or four attempts.' },
      { zh: '试用只有 32 人、两周、一所学校，样本小，而且来自我们最容易得到好评的地方。',
        en: 'The trial was thirty-two people, two weeks, one school — a small sample, from the place most likely to be kind to us.' },
    ] },
  ]
});
