/* content/projects/himcm.js — 超级碗选址 / HiMCM 2025 Problem B */
defineStation({
  id: 'himcm',
  mapLabel: { zh: '超级碗', en: 'Super Bowl' },
  title: {
    zh: '换一套权重，答案就换一座城',
    en: 'Change the Weights, Change the City' },
  subtitle: {
    zh: '以环境可持续性为唯一标准，决定 2029 年超级碗的举办城市。',
    en: 'Deciding who hosts the 2029 Super Bowl, on environmental sustainability alone.' },
  date: '2025',
  tags: [
    { zh: '数学', en: 'Math' },
    { zh: '推理', en: 'Reasoning' },
    { zh: '城市', en: 'Cities' },
    { zh: '可持续性', en: 'Sustainability' },
    'HiMCM' ],

  blocks: [

    { type: 'image', width: 'bleed', src: 'media/images/himcm/rank-flow.svg',
      caption: {
        zh: '七座候选城市在四套权重下的排名。',
        en: 'Seven candidate cities ranked under four sets of weights.' } },

    { type: 'meta', items: [
      { k: { zh: '角色', en: 'Role' },
        v: { zh: '队长。建模与算法、数据收集与整理、作图与结果分析都直接参与，四个人的分工没有严格切开。',
             en: 'Team captain. I worked on the modeling and algorithms, the data, the charts and the results; the four of us never drew strict lines.' } },
      { k: { zh: '团队', en: 'Team' },
        v: { zh: 'Team 16563、雷鸿岳、Simon、Ricardo、Cris',
             en: 'Team 16563: Lei Hongyue, Simon, Ricardo, Cris' } },
      { k: { zh: '赛事', en: 'Contest' }, v: 'HiMCM 2025 · Problem B' },
      { k: { zh: '方法', en: 'Methods' },
        v: { zh: '层次分析法 · GM(1,1) 灰色预测 · 模糊综合评价',
             en: 'AHP · GM(1,1) gray forecasting · fuzzy comprehensive evaluation' } },
      { k: { zh: '时间', en: 'Time' },
        v: { zh: '2025 年 11 月', en: 'November 2025' } },
      { k: { zh: '状态', en: 'Status' },
        v: { zh: '已提交。纸上的计算，没有任何一座城市因为它改变过什么。',
             en: 'Submitted. Calculations on paper — no city ever changed because of them.' } }
    ] },

    /* ── 一、题目 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '唯一一道别人出给我的题',
                                en: 'The Only Problem Set by Someone Else' } },
    { type: 'text', text: {
      zh: '这条线上的其他项目，问题都是自己找的：一个路口、一座车库、一道咨询室的门、路边的一个墩子。这个不是。它是 2025 年 HiMCM 的 B 题：为 2029 年的超级碗选一座举办城市，以环境可持续性为评判标准。\n\n' +
          '正因题目是给定的，有一件事被暴露了出来：题目要求选「最好」的城市，但什么才是最好这件事得我们自己决定三次。',
      en: 'Every other project on this line found its own problem: a junction, a garage, a counseling-room door, a roadside bollard. This one did not. It is HiMCM 2025 Problem B: choose a host city for the 2029 Super Bowl, on environmental sustainability alone.\n\n' +
          'Because the problem was given, one thing surfaced: it asks for the “best” city, and what counts as best was ours to decide — three times.'
    } },

    /* ── 二、量什么 ───────────────────────────────────────── */
    { type: 'heading', text: { zh: '第一次决定：量什么',
                                en: 'Decision One: What to Measure' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/himcm/indicator-tree.png',
          pad: 20, bg: 'var(--c-bg-2)',
          caption: { zh: '十八项指标，两支八类。',
                     en: 'Eighteen indicators: two branches, eight categories.' } } ],
      [ { type: 'text', text: {
          zh: '可持续性不是一个可以直接测量的量。我们分成两支。一支是赛事自身的影响，另一支是举办地本身的条件，一共十八项。',
          en: 'Sustainability cannot be measured directly. We split it into two branches — the event’s own impact, and the host city’s conditions — eighteen indicators in all.'
        } } ]
    ] },

    /* ── 三、多重要 ───────────────────────────────────────── */
    { type: 'heading', text: { zh: '第二次决定：每一样有多重要',
                                en: 'Decision Two: How Much Each Counts' } },
    { type: 'text', text: {
      zh: '我们使用层次分析法，用判断矩阵解出权重。',
      en: 'We used the analytic hierarchy process, solving the weights out of judgment matrices.'
    } },
    { type: 'image', width: 'wide', src: 'media/images/himcm/weights.svg',
      caption: { zh: '十一个子指标的最终权重。相对减排量一项就占了 0.189，是全表最重的一格。',
                 en: 'Final weights of the eleven sub-indicators. Relative emission reduction alone takes 0.189 — the heaviest cell.' } },

    /* ── 四、预测 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '第三次决定：未来会怎样',
                                en: 'Decision Three: What the Future Holds' } },
    { type: 'text', text: {
      zh: '比赛在 2029 年办，我们手里的数据是 2019 到 2025 年的。要用今天的数字给四年后的事打分，中间必须补一段预测。\n\n' +
          '我们用的是 GM(1,1) 灰色预测，它适合样本少、序列短的情况。',
          en: 'The game is in 2029; our data runs to 2025. To score four years out with today’s numbers, forecasting must fill the middle.\n\n' +
          'We used GM(1,1) gray forecasting, which suits small samples and short series.'
    } },
    { type: 'image', width: 'bleed', src: 'media/images/himcm/forecast-3d.png',
      caption: {
        zh: '四类指标各自的预测曲面。能耗、用水、废弃物、碳排放，十二座城市推到 2028 年。',
        en: 'Forecast surfaces for the four classes — energy, water, waste, carbon — twelve cities out to 2028.' } },

    /* ── 五、答案 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '模型给出的答案',
                                en: 'The Answer the Model Gives' } },
    { type: 'text', text: {
      zh: '拉斯维加斯，综合得分 0.743，领先第二名接近两成。\n\n' +
          '它的优势正好压在权重最高的两支上。能源上预测的场馆总能耗是所有候选里最低的，碳排放上相对减排量是第二名的两倍多。\n\n' +
          '格伦代尔第二，强在节能率；新奥尔良第三，强在厨余回收和水资源。从未办过超级碗的城市里，夏洛特排第五，以 0.032 的差距压过堪萨斯城。',
      en: 'Las Vegas, overall score 0.743, leading the runner-up by nearly twenty percent.\n\n' +
          'Its edge sits on the two most heavily weighted branches: the lowest projected venue energy use of any candidate, and relative emission reduction more than double second place.\n\n' +
          'Glendale comes second, strong on energy savings; New Orleans third, on food-waste recycling and water. Among never-host cities, Charlotte ranks fifth, ahead of Kansas City by 0.032.'
    } },
    { type: 'image', width: 'bleed', src: 'media/images/himcm/city-matrix.svg',
      caption: {
        zh: '七座城市在十一项指标上的归一化得分，往下逐层加权到综合分。',
        en: 'Normalized scores, seven cities by eleven indicators, weighted level by level to the overall score.' } },

    /* ── 六、换权重 ───────────────────────────────────────── */
    { type: 'heading', text: { zh: '然后我们把权重换了一套',
                                en: 'Then We Swapped the Weights' } },
    { type: 'text', text: {
      zh: '我们设了三个情景。绿色能源优先，把权重进一步压向能源和碳；资源节约优先，把权重大幅移到水和废弃物；场馆运营优先，大类权重不动，但在每一类内部都倒向绝对消耗量。\n\n' +
          '结果就是这页最开始的那张图。排名变动很大。\n\n' +
          '第四问把模型扩展到世界杯，我们用的是 2002 年的日韩，二十座城市，指标加到十八项。同一件事又发生了一次。',
      en: 'We set three scenarios. Green-energy-first pushes weights onto energy and carbon; resource-conservation-first onto water and waste; venue-operations-first keeps the category weights but tips each category toward absolute consumption.\n\n' +
          'The result is the figure at the top of this page. The rankings moved a great deal.\n\n' +
          'The fourth question extends the model to the World Cup: Japan–South Korea 2002, twenty cities, eighteen indicators. The same thing happened again.'
    } },
    { type: 'image', width: 'wide', src: 'media/images/himcm/worldcup-flip.svg',
      caption: {
        zh: '日韩两国在四套权重下的综合得分。第一和第二个情景日本领先，后两个韩国反超。',
        en: 'Overall scores under the four weight sets. Japan leads in the first two; South Korea overtakes in the last two.' } },
    { type: 'gallery', cols: 2, ratio: '4/3', fit: 'contain', bg: 'var(--c-bg-2)', images: [
      { src: 'media/images/himcm/worldcup-cities.png',
        caption: { zh: '二十座城市的可持续性得分排名',
                   en: 'Sustainability rankings of the twenty cities' } },
      { src: 'media/images/himcm/matrix-20.png',
        caption: { zh: '二十座城市 × 十八项指标的归一化矩阵',
                   en: 'The normalized matrix: twenty cities by eighteen indicators' } }
    ] },

    /* ── 七、收获 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '这道题真正教我的',
                                en: 'What This Problem Taught Me' } },
    { type: 'text', text: {
      zh: '我们做敏感性分析是想证明模型稳健，结果它证明的是相反的东西。\n\n' +
          '但这不是问题。三个情景是三种立场。绿色能源优先的标准背后是一个关心环境问题的人；资源节约优先的背后是一个操心本地资源的市政管理者。他们谁都没错，只是在乎的东西不一样。模型没有替他们做决定，模型只是把每个人的立场算完了摆出来。\n\n' +
          '做这道题之前，我以为建模是在找答案。做完之后我知道，建模是把「你在乎什么」翻译成一组数，再让这组数替你回答。真正的决定发生在填判断矩阵的那个下午，不在跑分的那一步。',
      en: 'We ran the sensitivity analysis to prove the model was robust. It proved the opposite.\n\n' +
          'That is not a flaw. The three scenarios are three standpoints: behind green-energy-first, someone who cares about the environment; behind resource-conservation-first, a city administrator worrying over local resources. Neither is wrong — they care about different things. The model did not decide for them; it worked out each standpoint and laid the results side by side.\n\n' +
          'Before, I thought modeling was a search for the answer. After, I knew: it translates “what you care about” into numbers, and lets the numbers answer for you. The real decision happened the afternoon we filled in the judgment matrices, not when the scores were run.'
    } },

    /* ── 八、局限 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '局限', en: 'Limitations' } },
    { type: 'list', items: [
      { zh: '判断矩阵在方法里叫「专家判断」，而这里的专家就是几个高中生。一致性检验保证我们没有自相矛盾，保证不了我们的偏好有代表性。',
        en: 'The method calls the judgment matrices “expert judgment,” and the experts here were a few high-school students. The consistency check ensures we did not contradict ourselves — not that our preferences represent anyone.' },
      { zh: '灰色预测假设趋势延续，而 2019 到 2025 这段序列里夹着疫情，那几年的能耗和用水都不能代表常态。',
        en: 'Gray forecasting assumes the trend continues, and the 2019–2025 series has a pandemic inside it — those years stand for nothing normal.' },
      { zh: '世界杯那一半选的是 2002 年的日韩。这很大是因为那年中国足球进了世界杯，还因为那是第一次双国合办的世界杯。',
        en: 'The World Cup half uses Japan–South Korea 2002, chosen largely because China qualified that year, and because it was the first co-hosted World Cup.' },
      { zh: '模型只回答了「在给定权重下谁最好」。它没有回答，也回答不了，权重本身该是多少。',
        en: 'The model only answers “who is best under given weights.” It does not answer — cannot answer — what the weights themselves should be.' },
    ] }
  ]
});
