/* content/projects/crossing.js — 全相位十字路口的行人优先信号控制
   ──────────────────────────────────────────────────────────────
   直快线第 2 站。尺度：一个路口。
   ────────────────────────────────────────────────────────────── */
defineStation({
  id: 'crossing',
  mapLabel: { zh: '斑马线', en: 'Crossing' },
  title: {
    zh: '把等待写进那个式子里',
    en: 'Writing the Waiting into the Formula' },
  subtitle: {
    zh: '全相位路口给了行人绝对的安全。这个项目想让行人的等待时间，出现在被优化的式子里。',
    en: 'An all-pedestrian phase gives people absolute safety at a junction. This project wants their waiting time inside the formula being optimized.' },
  date: '2025 – 2026',
  tags: [
    { zh: '城市', en: 'Cities' },
    { zh: '算法', en: 'Algorithms' },
    { zh: '推理', en: 'Reasoning' },
    { zh: '文献综述', en: 'Literature review' },
    { zh: '可持续性', en: 'Sustainability' } ],

  blocks: [

    /* ── 开场 ─────────────────────────────────────────────── */
    { type: 'image', width: 'bleed',
      src: 'media/images/crossing/hero.jpg',
      ratio: '21/9', fit: 'cover',
      caption: {
        zh: '东京涩谷的全相位十字路口',
        en: 'The all-pedestrian crossing at Shibuya, Tokyo.' } },

    { type: 'meta', items: [
      { k: { zh: '角色', en: 'Role' },
        v: { zh: '我负责研究现状与文献综述，共同参与 SUMO 仿真环境搭建与 HPPO 智能体的实现',
             en: 'I led the research survey and literature review, and shared in building the SUMO environment and the HPPO agent.' } },
      { k: { zh: '团队', en: 'Team' },
        v: { zh: '雷鸿岳、Ricardo、Daisy', en: 'Lei Hongyue, Ricardo, Daisy' } },
      { k: { zh: '指导', en: 'Advisors' },
        v: { zh: '皮家甜、郑霜', en: 'Pi Jiatian, Zheng Shuang' } },
      { k: { zh: '依托', en: 'Program' },
        v: { zh: '重庆市教委雏鹰计划 · 重庆师范大学重庆国家应用数学中心',
             en: 'Young Eagles Program, Chongqing Municipal Education Commission · National Center for Applied Mathematics, Chongqing Normal University' } },
      { k: { zh: '工具', en: 'Tools' }, v: 'SUMO 1.18+ · TraCI · PyTorch · HPPO' },
    ] },

    /* ── 一、起点 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '站在路口等的那几十秒',
                                en: 'The Seconds at the Curb' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'text', text: {
          zh: '传统的红绿灯信号配时，优化目标是「降低车辆延误」。换句话说，那个被优化的式子里有车的时间，没有人的时间。\n\n' +
              '重庆是山地城市，路网本来就不规则，异形交叉口多，学校、商圈、居民区的人流又叠在一起。这个矛盾在这里比在平原城市更明显。',
          en: 'Conventional signal timing optimizes for “reduced vehicle delay” — the formula carries the cars’ time, and none of the pedestrian’s.\n\n' +
              'Chongqing is a mountain city: irregular road network, oddly shaped junctions everywhere, foot traffic from schools, shops and housing piling on top of itself. The contradiction shows more sharply here than on flat land.'
        } } ],
      [ { type: 'image', src: 'media/images/crossing/people-mountain-people-sea.jpg',
          caption: { zh: '人来人往的普通路口。',
                     en: 'An ordinary junction, and the people moving through it.' } } ]
    ] },

    /* ── 二、已有的答案 ───────────────────────────────────── */
    { type: 'heading', text: { zh: '已经有人给出过一个答案',
                                en: 'An Answer Already Given' } },
    { type: 'text', text: {
      zh: '一个答案叫全相位过街。做法很直接：在信号周期里留出一个所有车都是红灯的相位，这段时间里行人可以沿四个方向和两条对角线自由走。\n\n' +
          '但也有代价。我在整理文献的时候，记得最牢的是 Seriani 等人建模算出来的一组数字。',
      en: 'One answer is the all-pedestrian phase: reserve a phase in the cycle where every vehicle light is red, and pedestrians may walk freely in four directions and both diagonals.\n\n' +
          'But it has a cost. What stayed with me from the literature is a set of numbers Seriani et al. worked out.'
    } },
    { type: 'quote', size: 'lg', text: {
      zh: '机动车延误平均降低约 81%，交叉口容量提升约 36%，而行人延误最多可以增加到原来的五倍。',
      en: 'Vehicle delay falls about 81% on average and junction capacity rises about 36%, while pedestrian delay can grow to five times its original value.'
    }, cite: { zh: 'Seriani 等对涩谷式交叉口的时空分析',
               en: 'Seriani et al., time–space analysis of a Shibuya-style junction' } },
    { type: 'text', text: {
      zh: '全相位用行人的等待，换来了行人的安全。有人把行人的步行需求分成四个层级，这么看来，全相位不过是把最下那一层解决掉，从上面一层扣代价。',
      en: 'The phase trades pedestrians’ waiting for pedestrians’ safety. Some sort walking needs into four levels; seen that way, it settles the bottom level and takes its cost from the level above.'
    } },
    { type: 'image', width: 'wide', src: 'media/images/crossing/pedestrian-needs.svg',
      caption: {
        zh: '四个层级的划分，来自谢冬晴等',
        en: 'The four levels, from Xie Dongqing et al.' } },

    { type: 'text', text: {
      zh: '具体到信号周期上，一个全相位路口有五个主相位，第五个是独有的所有方向的机动车同时红灯。',
      en: 'In the cycle, an all-pedestrian junction runs five principal phases; the fifth, unique to it, has every vehicle red at once.'
    } },
    { type: 'image', width: 'bleed', src: 'media/images/crossing/five-phases.svg',
      caption: {
        zh: '我们设计的智能体要选择的，就是这五个中的一个。',
        en: 'Our agent chooses one of these five.' } },

    /* ── 三、那道缝 ───────────────────────────────────────── */
    { type: 'heading', text: { zh: '我找到的那道缝', en: 'The Gap I Found' } },
    { type: 'text', text: {
      zh: '研究现状时，我发现了两堆论文之间的一个空档。有人探讨全相位路口的优化，但是把人流看作一个固定常数；有人把行人放进优化目标，但是忽略了全相位的路口类型。\n\n' +
          '这个项目的切入点就在这里。',
      en: 'Surveying the field, I noticed a gap between two piles of papers: some optimize all-pedestrian junctions but treat pedestrian flow as a fixed constant; some put pedestrians into the objective but ignore this junction type.\n\n' +
          'That is where this project enters.'
    } },
    { type: 'image', width: 'bleed', src: 'media/images/crossing/research-gap.svg',
      caption: {
        zh: '把读过的文献按「路口的空间形态」和「配时是否基于机器学习」摆开，右上角是空的。',
        en: 'Papers I read, laid out by junction geometry against machine-learned timing. The upper-right corner is empty.' } },
    { type: 'text', text: {
      zh: '整理这些文献的时候我意识到，这两堆论文没有谁对谁错——它们在回答两个不同的问题。要看懂一个方案，得先看清它成立的前提。',
      en: 'Neither pile is wrong — they answer two different questions. To read a solution, first see the premises it stands on.'
    } },

    /* ── 四、奖励函数 ─────────────────────────────────────── */
    { type: 'heading', text: { zh: '奖励函数', en: 'The Reward Function' } },
    { type: 'text', text: {
      zh: '这个项目的做法，说到底是一行式子：',
      en: 'What this project does comes down to one line:' } },
    { type: 'quote', size: 'lg', text: 'r = −(0.5 · veh + 0.5 · ped)' },
    { type: 'text', text: {
      zh: '<code>veh</code> 是车辆的拥堵指标。<code>ped</code> 是行人的拥堵指标，智能体在训练里会往两个都更小的方向走。\n\n' +
          '关键不在于权重是 0.5。关键在于 <code>ped</code> 这一项存在。\n\n' +
          '在传统配时里，行人是一个约束，意思是「不许更差」。但是在这里，行人是目标函数的一部分，目标的意思是「要更好」。',
      en: '<code>veh</code> is the vehicles’ congestion index; <code>ped</code> the pedestrians’. In training the agent moves to make both smaller.\n\n' +
          'The point is not that the weights are 0.5 — it is that <code>ped</code> exists at all.\n\n' +
          'In conventional timing the pedestrian is a constraint: “must not get worse.” But here the pedestrian is part of the objective: “get better.”'
    } },

    /* ── 五、智能体 ───────────────────────────────────────── */
    { type: 'heading', text: { zh: '智能体每次做两个决定',
                                en: 'Two Decisions at a Time' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/crossing/sumo.png',
          caption: { zh: 'SUMO 里搭的全相位四向交叉口。',
                     en: 'The four-way all-pedestrian junction built in SUMO.' } } ],
      [ { type: 'text', text: {
          zh: '路口在 SUMO 里模拟出来，信号配时里预先五个主相位。智能体每次要同时做两个决定：接下来放哪一个相位，以及这个相位放多久。',
          en: 'The junction is simulated in SUMO, five principal phases defined in advance. Each step, the agent decides which phase to release next, and how long to hold it.'
        } } ]
    ] },
    { type: 'image', width: 'bleed', src: 'media/images/crossing/hppo-framework.svg',
      caption: {
        zh: '上面一圈是在线的应用：环境给状态，智能体给动作，动作回到环境。下面一圈是学习的过程：环境给奖励，奖励进缓冲区，缓冲区够了再更新策略。',
        en: 'The upper loop is deployment: environment gives state, agent gives action, action returns to environment. The lower is learning: reward enters a buffer; once the buffer is full, the policy updates.' } },
    { type: 'video', width: 'wide', ratio: '16/9',
      video: 'media/video/crossing-sumo.webm',
      caption: { zh: '仿真运行的效果。', en: 'The simulation running.' } },

    /* ── 六、过程 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '在重庆师范大学的那几次',
                                en: 'Those Visits to Chongqing Normal University' } },
    { type: 'split', ratio: [2, 3], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/crossing/lab.jpg',
          caption: { zh: '指导老师讲解研究展板。',
                     en: 'Our advisor explaining the research boards.' } } ],
      [ { type: 'image', src: 'media/images/crossing/lab2.jpg',
          caption: { zh: '几次走访中的一张合影。',
                     en: 'A group photo from one of the visits.' } } ]
    ] },
    { type: 'text', text: {
      zh: '这个项目挂在重庆市教委的雏鹰计划下。我们几个人多次去重庆师范大学，听老师讲解，看了信控机等，共同展开项目构建。',
      en: 'The project sits under the Municipal Education Commission’s Young Eagles Program. Several of us made repeated visits to Chongqing Normal University — listening to the teachers, seeing the signal controllers, building the project together.'
    } },

    /* ── 七、局限 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '局限', en: 'Limitations' } },
    { type: 'list', items: [
      { zh: '全部在仿真里。SUMO 的行人模型是简化的，真实路口的行人会有闯红灯、会在对角线上互相绕行等突发情况。',
        en: 'Everything is in simulation. SUMO’s pedestrian model is simplified; at a real junction people jaywalk, weave around each other, and do the unexpected.' },
      { zh: '只做了单个路口。下一步是扩到 3×3 的路网。',
        en: 'Only one junction. Next is a 3 × 3 network.' },
    ] }
  ]
});
