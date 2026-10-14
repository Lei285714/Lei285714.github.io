/* content/projects/aileap.js — AILEAP 社区青少年创客工坊 / AILEAP Creator Lab
   ──────────────────────────────────────────────────────────────
   作品集版式（直快线上的站点自动进入）。
   图片放在 media/images/aileap/，视频放在 media/video/。
   ────────────────────────────────────────────────────────────── */
defineStation({
  id: 'aileap',
  mapLabel: { zh: '创客工坊', en: 'AILEAP' },
  title: {
    zh: 'AILEAP 社区青少年创客工坊',
    en: 'AILEAP Creator Lab'
  },
  subtitle: {
    zh: '这个项目把一个线上访谈栏目的问题——「AI 会怎么改变你的工作」——带进了社区活动室。',
    en: 'This project carries the question an online interview series once asked — how will AI change your work? — into a community activity room.'
  },
  date: '2025 – 2026',
  tags: [
    { zh: '设计', en: 'Design' },
    { zh: '前端', en: 'Front-end' },
    { zh: '交互设计', en: 'Interaction design' },
    { zh: '社区项目', en: 'Community' },
    { zh: '用户研究', en: 'User research' },
    { zh: 'AI', en: 'AI' } ],

  blocks: [

    /* ── 开场 ─────────────────────────────────────────────── */
    { type: 'image', width: 'bleed',
      src: 'media/images/aileap/hero-lanxi.jpg',
      ratio: '21/9', fit: 'cover',
      caption: {
        zh: 'Aleph 社区青少年创客工坊',
        en: 'Aleph, the community creator lab for teenagers.'
      } },

    { type: 'meta', items: [
      { k: { zh: '角色', en: 'Role' },
        v: { zh: '我写了课程大纲，完成了课程原型的开发，在路演里负责技术与创新的部分。空间方案、社区对接与商业模型由三个人共同完成。',
             en: 'I wrote the curriculum outline and built the course prototype, and covered technology and innovation in the pitch. The spatial plan, the neighborhood negotiation and the business model were done by the three of us together.' } },
      { k: { zh: '团队', en: 'Team' },
        v: { zh: 'Alisa、Selina、雷鸿岳',
             en: 'Alisa, Selina, Lei Hongyue' } },
      { k: { zh: '技术', en: 'Built with' }, v: 'React · Three.js · GLM-4.7' },
    ] },

    /* ── 一、起点 ───────────────────────────────────────── */
    { type: 'heading', text: { zh: '起点不在我这里', en: 'It Did Not Start With Me' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'text', text: {
          zh: 'Selina 在她的中学办过一个线上访谈栏目，叫《AI 时代 100 个人机共生的职业》，一期一期地问不同行业的人：AI 会怎么改变你的工作。做下来她反复听到同一句话——科技的价值在于赋能，而不是替代；而消除一个人对 AI 的恐惧，最有效的办法是让他自己上手做。\n\n' +
              '栏目在线上确实有一些播放量。但她采访过的经历，和一个住在普通社区、放学后除了刷短视频没别的事干的十岁孩子之间，隔着的不是信息，是一个可以改变的环境，走得进去的房间。\n\n' +
              '要让这件事变成一个真的能开门的房间，缺的是课程，是能跑起来的东西，是一个孩子推门进来之后接下来的几个学期具体干什么。这就是我所做的事情了。',
          en: 'At her middle school Selina ran an online interview series, A Hundred Jobs Living Alongside AI, asking one industry after another: how will AI change your work? Over and over she heard the same sentence — technology’s value is to empower, not replace; and the surest way to dissolve a person’s fear of AI is letting them build with their own hands.\n\n' +
              'The series got views. But between her interviews and a ten-year-old with nothing to do after school but scroll short videos, what stands is not information but a room — an environment that can change them, a room they can walk into.\n\n' +
              'To make that room real, what was missing was a curriculum, something that runs, and an answer to what a child actually does for the next few semesters after walking in. That is what I did.'
        } } ],
      [ { type: 'image', src: 'media/images/aileap/interview-column.jpg',
          caption: {
            zh: '《AI 时代 100 个人机共生的职业》，Selina 在她的中学办的访谈栏目。',
            en: 'A Hundred Jobs Living Alongside AI, the interview series Selina ran at her school.'
          } } ]
    ] },
    /* ── 二、房间 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '一个 24 平方米的房间', en: 'A Room of Twenty-Four Square Meters' } },
    { type: 'image', width: 'wide', src: 'media/images/aileap/room-3d.png',
      caption: {
        zh: '3 米 × 8 米，四个分区：设计工坊、VR 数字艺术创作、数字全景展厅、社区科技超市。',
        en: 'Three meters by eight: a design workshop, a VR digital-art area, a panoramic showroom and a community tech store.'
      } },

    /* ── 三、大纲 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '我写了一份 102 课时的大纲', en: 'A Hundred-and-Two-Hour Syllabus' } },
    { type: 'image', width: 'wide', src: 'media/images/aileap/diagram-syllabus.png',
      caption: {
        zh: 'UNIT 0 到 UNIT 9 的结构。并排的几格是分叉，学生在那里选路。',
        en: 'The structure from UNIT 0 to UNIT 9. Where boxes sit side by side is a fork, and the student picks a path.'
      } },
    { type: 'text', text: {
      zh: '十个单元。\n\n' +
          '设计大纲时，因为当时正在沉迷于钢铁雄心四，我把大纲做成了技能树。线性章节假设所有孩子在同一个地方开始、按同样的速度走。这在社区活动室不成立——来的孩子年龄从 7 岁到 16 岁，有人是被家长推来的，有人是自己跑来的。\n\n' +
          '所以在完成了初始的课程之后，孩子们可以自由选择组合，走出自己的下一步。',
          en: 'Ten units.\n\n' +
          'Designing the syllabus, I happened to be deep in Hearts of Iron IV, so I built it as a skill tree. A linear chapter assumes every child starts from the same place at the same speed — which does not hold in a community activity room. The children range from seven to sixteen, some pushed in by parents, some running in on their own.\n\n' +
          'Once the initial course is done, they pick their own combinations and take their own next step.'
    } },

    /* ── 四、★ 转折 ─────────────────────────────────────── */
    { type: 'heading', text: { zh: '我自己也是这么用 AI 的', en: 'This Is How I Used AI Myself' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/aileap/demo-landing.png',
          ratio: '16/9', fit: 'cover',
          caption: { zh: '落地页。', en: 'The landing page.' } },
        { type: 'image', src: 'media/images/aileap/demo-workbench.png',
          ratio: '16/9', fit: 'cover',
          caption: { zh: '学生工作台，右侧是常驻的 AI mentor。', en: 'The student workbench, with the AI mentor docked on the right.' } } ],
      [ { type: 'text', text: {
          zh: '把这个大纲做成能跑的原型，用的就是课程想教的这一套：原型的第一版是我用 AI 生成的，然后我花了远比生成长得多的时间，一处一处地改。AI 给的课程结构是扁平的列表，我要的是我那棵技能树；AI 给的 mentor 是一个通用聊天框，我要的是一个知道你上节课卡在哪里、可以自定义学习的 Agent。\n\n' +
              '生成的那一版能看，改完的这一版才能教。这两版之间的距离，就是我在课程里想让孩子亲手量一遍的那段距离。',
          en: 'Turning the syllabus into a working prototype was itself the lesson the course teaches. The first version I generated with AI; then spent far longer than the generating took, changing it piece by piece. The structure it gave was a flat list; I wanted my skill tree. The mentor it gave was a generic chat box; I wanted an agent that knows where you got stuck last lesson and adapts to you.\n\n' +
              'The generated version could be looked at; the edited version could teach. That distance is what I want a child to measure out with their own hands.'
        } } ]
    ] },

    /* ── 五、大纲变成屏幕 ─────────────────────────────────── */
    { type: 'heading', text: { zh: '大纲里的一行，屏幕上的一格', en: 'One Line of the Syllabus, One Screen' } },
    { type: 'meta', items: [
      { k: {zh: 'UNIT 2B.1 · 数据的本质', en: 'UNIT 2B.1 · Data Essence'}, v: { zh: '人眼看到的 / 机器看到的', en: 'What an eye sees against what a machine sees' } },
      { k: {zh: 'UNIT 2A.3 · 自定义复习', en: 'UNIT 2A.3 · Custom Review'}, v: { zh: 'AI Emergency Room：损失函数与学习率', en: 'AI Emergency Room: the loss function and the learning rate' } },
      { k: {zh: '数字博物馆 · 断臂的维纳斯', en: 'Digital Museum · the Venus de Milo'}, v: { zh: 'Virtual Museum：可以转着看的 3D 文物', en: 'Virtual Museum: artifacts in 3D you can turn around' } },
      { k: { zh: '生理感知系统', en: 'Physiological sensing' }, v: { zh: 'Public Speaking Practice：心率过高时的提示', en: 'Public Speaking Practice: the prompt when the heart rate climbs' } }
    ] },

    { type: 'heading', level: 3, text: { zh: 'Data Essence：把一张笑脸拖成一堆数字', en: 'Data Essence: Dragging a Smile into Numbers' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'video', src: 'media/video/aileap-data-essence.mp4', loop: true, ratio: '930/502',
          caption: { zh: '拉动分辨率滑块，同一张图在两边同时变。', en: 'Pull the resolution slider and the same picture changes on both sides at once.' } } ],
      [ { type: 'text', text: {
          zh: '左边是一张笑脸，右边出现同一张图的像素网格和数值。\n\n' +
              '下面那条滑块叫 Resolution / Sampling Rate。拉到 18×18 的时候，那张脸还认得出来是在笑。再往下拉就认不出了。\n\n' +
              '这一格底下有一句话：如果 AI 只是记住了 [0, 255, ...] 这串数组代表「开心」，它真的理解开心是什么吗？我没有给答案，但是每个孩子的心里，都会有他们自己的答案。',
          en: 'On the left, a smiling face. On the right, the same picture as a grid of pixel values.\n\n' +
              'The slider below is Resolution / Sampling Rate. At 18 × 18 the face is still recognizably smiling; any lower, it stops being one.\n\n' +
              'At the bottom sits one sentence: if all the AI did was memorize that [0, 255, ...] means “happy,” does it understand happy? I never gave an answer; every child carries one away.'
        } } ]
    ] },

    { type: 'heading', level: 3, text: { zh: 'AI Emergency Room：把学习率做成一场抢救', en: 'AI Emergency Room: Learning Rate as an Emergency' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'text', text: {
          zh: '这是在学生复习之前学过的课程时，AI Mentor 自动生成的 3D 演示模拟。一个炮击台在无规则的乱动，左下角的 Loss Monitor 画着一条振幅越来越大的曲线。\n\n' +
              '如果学生调对了会出一份 Diagnosis Report，总结这次的复习。',
          en: 'A 3D demonstration the AI Mentor generates itself when a student revises an earlier lesson: an artillery platform lurches without pattern while the Loss Monitor draws a curve of growing amplitude.\n\n' +
              'Get it right and a Diagnosis Report sums up the session.'
        } } ],
      [ { type: 'video', src: 'media/video/aileap-emergency-room.mp4', loop: true, ratio: '930/502',
          caption: { zh: '学习率停在 0.80，模型正在发散。', en: 'The learning rate is sitting at 0.80 and the model is diverging.' } } ]
    ] },
    { type: 'image', width: 'wide', src: 'media/images/aileap/demo-er-diagnosis.png',
      caption: {
        zh: '救回来之后的报告。',
        en: 'The diagnosis report once the situation is stable.'
      } },

    { type: 'heading', level: 3, text: { zh: '虚拟博物馆与火星', en: 'The Virtual Museum, and Mars' } },
    { type: 'gallery', cols: 2, images: [
      { video: 'media/video/aileap-museum.mp4', loop: true, ratio: '930/502',
        caption: { zh: '米洛的维纳斯，可以转着看，也可以直接问关于它的问题。', en: 'The Venus de Milo — turn it around, ask it questions.' } },
      { video: 'media/video/aileap-mars.mp4', loop: true, ratio: '930/502',
        caption: { zh: '火星栖息地。全景是真实的火星车影像。', en: 'The Mars habitat. The panorama is real rover imagery.' } }
    ] },

    /* ── 六、生理感知 ───────────────────────────────────────*/
    { type: 'heading', text: { zh: '机器怎么知道你现在很紧张', en: 'How the Machine Knows You Are Nervous' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'video', src: 'media/video/aileap-speaking.mp4', loop: true, ratio: '930/502',
          caption: {
            zh: '演讲练习场景，AI mentor 提示心率偏高。全景是一个真实礼堂。',
            en: 'The public-speaking scene, the mentor noting a high heart rate. The panorama is a real auditorium.'
          } } ],
      [ { type: 'text', text: {
          zh: '演讲练习这一部分里，你站在一个空礼堂前面练习。AI mentor 会实时监测，比如在心率过高时会说一句：你的心率有点高，要不要给你几条建议？',
          en: 'In the public-speaking part you stand before an empty auditorium. The mentor watches in real time — when the heart rate climbs too high it says: your heart rate is a bit high — would you like a few tips?'
        } } ]
    ] },
    { type: 'image', width: 'wide', src: 'media/images/aileap/diagram-physio.svg',
      caption: {
        zh: '手表、头显与 mentor 之间的数据往返。',
        en: 'The data going back and forth between the watch, the headset and the mentor.'
      } },

    /* ── 七、三个入口 ───────────────────────────────────── */
    { type: 'heading', text: { zh: '不只有孩子在看这个系统', en: 'The Child Is Not the Only One Looking' } },
    { type: 'text', text: {
      zh: '一个社区活动室里，需要看见这套系统的不止孩子一个。还有开门的人，和付钱的人。\n\n' +
          '所以孩子进的是 My Workbench，社区科技主理人进的是管理端，家长进的是家长端。三个人看到的是同一套数据的三个切面。',
      en: 'In a community activity room, the child is not the only one who needs to see the system — there is also whoever opens the door, and whoever pays.\n\n' +
          'So the child gets My Workbench, the person running the room the admin console, the parent the parent view. Three people, three cuts through the same data.'
    } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/aileap/portal-admin.png',
          caption: { zh: '管理端。', en: 'The admin console.' } } ],
      [ { type: 'text', text: {
          zh: '管理端是最容易被跳过的一端，因为它对孩子没有任何用。但社区科技主理人不是我们，是社区中积极参与的学生，他们既可以学习知识，也可以协助管理社区。',
          en: 'The admin console is the easiest to skip, being of no use to a child. But the person running the room is not one of us — it is the students who take an active part in the neighborhood, learning and helping run the community at once.'
        } } ]
    ] },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'text', text: {
          zh: '家长端回答的是另一个问题：孩子的进步在哪里。\n\n' +
              '家长打开看到的是一个画廊——孩子这几周做出来的东西，博物馆里孩子了解了的模型、救回来的那个模型。',
          en: 'The parent view answers a different question: where the progress is.\n\n' +
              'A parent opens a gallery — what the child made these past weeks: the models they came to know in the museum, the model they rescued.'
        } } ],
      [ { type: 'image', src: 'media/images/aileap/portal-parent.png',
          caption: { zh: '家长端。', en: 'The parent view.' } } ]
    ] },

    /* ── 八、落地 ───────────────────────────────────────── */
    { type: 'heading', text: { zh: '2026 年 1 月 6 日，兰溪社区', en: 'January 6, 2026, Lanxi Neighborhood' } },
    { type: 'image', src: 'media/images/aileap/lanxi-01.png',
      caption: { zh: '和负责人谈话。', en: 'Talking with the person in charge.' } },
    { type: 'text', text: {
      zh: '那天我们做了两场。上午先和社区负责人谈，谈完之后，社区里自愿报名的十几个孩子来体验课程。下午稍晚又是一场，人少一些，不到十个。\n\n' +
          '小队成员没来齐。接待、讲解、设备调试本来是分工好的，人少了之后全压在剩下的几个人身上，开场那阵子相当慌乱，有孩子在旁边等了挺久没人管。',
      en: 'We ran two sessions that day. In the morning we sat down with the neighborhood director, then a dozen children who had signed up came through the course; a second session later in the afternoon was smaller, fewer than ten.\n\n' +
          'Not all of our team turned up. Reception, teaching and setup had been divided between us; with people missing, it all fell on whoever was there. The opening was fairly chaotic — some children waited a while with nobody attending to them.'
    } },

    /* ── 九、怎么养活自己 ─────────────────────────────────── */
    { type: 'heading', text: { zh: '这个房间怎么养活自己', en: 'How the Room Pays for Itself' } },
    { type: 'text', text: {
      zh: '免费的部分把人带进来，收费的部分把成本盖住，这是整个模型的全部内容。\n\n' +
          '按一个社区 6 到 15 岁人口的 5% 估会员规模，上限 36 人，200 元一个月，会员费大约 6000 元。加上科技超市和非会员消费，收入约 8000 元一个月；人员和运营成本约 3500 元。剩下的部分用来覆盖设备年维护，以及把公益场次继续办下去。',
      en: 'The free part brings people in; the paid part covers the cost. That is the whole model.\n\n' +
          'Membership is capped at five percent of the neighborhood’s six-to-fifteen population — thirty-six people at two hundred yuan a month, roughly six thousand in fees. With the tech store and non-member spending, income is about eight thousand yuan a month against three thousand five hundred in staff and running costs. The rest covers equipment maintenance and keeps the free sessions running.'
    } },

    /* ── 十、局限 ───────────────────────────────────────── */
    { type: 'heading', text: { zh: '局限', en: 'Limitations' } },
    { type: 'list', items: [
      { zh: '生理感知那条链依赖头显和手表开放数据，这两样都不是我们的硬件。缺了硬件合作方，它不成立。',
        en: 'The physiological chain depends on the headset and watch opening their data, and neither is our hardware. Without a hardware partner it does not stand.' },
      { zh: '项目的实际运营方是一家本地公司，我们在合作结构里占 10%。也就是说，让这个房间长期开下去的能力，大部分不在我们手上。',
        en: 'The project is actually run by a local company; our share is ten percent. Most of the capacity to keep this room open does not sit with us.' }
    ] }
  ]
});
