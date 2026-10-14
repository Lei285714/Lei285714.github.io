/* content/projects/mdc.js — 学术线：Mathematics Distillation Challenge */
defineStation({
  id: 'mdc',
  mapLabel: { zh: 'MDC', en: 'MDC' },
  title:    {
    zh: 'Mathematics Distillation Challenge - Equational Theories',
    en: 'Mathematics Distillation Challenge - Equational Theories'
  },
  subtitle: {
    zh: '在所有原群里判断等式 1 能否推出等式 2。',
    en: 'Decide, over all magmas, whether Equation 1 implies Equation 2.'
  },
  date: '2026',
  tags: [
    { zh: '数学', en: 'Math' },
    { zh: '推理', en: 'Reasoning' },
    { zh: '算法', en: 'Algorithms' },
    { zh: 'AI', en: 'AI' },
    { zh: '自学', en: 'Self-study' },
    'Python' ],
  blocks: [
    { type: 'meta', items: [
      { k: { zh: '主办', en: 'Host' }, v: 'SAIR Foundation' },
      { k: { zh: '依托', en: 'Based on' }, v: 'Equational Theories Project' },
      { k: { zh: '角色', en: 'Role' }, v: { zh: '独立参赛', en: 'Solo contestant' } },
      { k: { zh: '成绩', en: 'Result' }, v: {
        zh: 'Stage 1 全球第 96、单项最高第 26；Stage 2 四赛道第 8、8、6、6 名',
        en: 'Stage 1: 96th overall, 26th at best on a single problem set. Stage 2: 8th, 8th, 6th, 6th across the four tracks.'
      } }
    ] },

    { type: 'heading', text: { zh: '原群', en: 'Magmas' } },
    { type: 'text', text: {
      zh: '原群很简单，一个集合加一个二元运算。没有结合律，没有交换律，也没有逆元。给两条等式 E1 和 E2，问 E1 在所有原群里是否蕴含 E2。\n\n' +
          '判假，交出一个反例原群就行。判真，要对所有原群成立。没有中间地带。',
      en: 'A magma is simple, a set with one binary operation. No associativity, no commutativity, no inverses. Given two equations E1 and E2, ask whether E1 implies E2 in every magma.\n\n' +
          'To refute it, hand in one counterexample magma. To prove it, the implication has to hold in all of them. There is no middle ground.'
    } },

    { type: 'heading', text: { zh: 'Stage 1 的秘籍', en: 'The Stage 1 cheatsheet' } },
    { type: 'text', text: {
      zh: '赛方给的是模型在验证集上的正确率。产出限制成一份不超过 10KB 的提示词，单题时间和成本也卡得很死。堆上下文这条路走不通，只能把判断压成模型执行得动的步骤。',
      en: 'The score was the model accuracy on the held-out set. The deliverable had to fit in a prompt of at most 10KB (kilobytes), and per-problem time and cost were capped tightly. Padding the context would not work, so the judgment had to be compressed into steps a model could actually carry out.'
    } },

    { type: 'heading', text: { zh: '先分拣，再推断', en: 'Sort first, reason second' }, level: 3 },
    { type: 'text', text: {
      zh: '直接让模型做长代数推导很容易幻觉。我把秘籍写成一条流水线，先用廉价的结构不变量筛掉一批假命题，剩下的才交给模型认真想。\n\n' +
          '筛子是十个固定小测试，在几个固定的小原群上检查两边是否一致。常数原群管一档，左右投影各管一档，XOR (exclusive or) 奇偶管一档，左右深度整除和几种模 3 校验和再管几档。任意一条测出 E1 成立而 E2 不成立，就能直接判假，那个小原群本身就是反例。',
      en: 'Long algebraic derivations make models hallucinate. I wrote the cheatsheet as a pipeline. Cheap structural invariants sort out a batch of false claims first, and only the rest go to the model for real thought.\n\n' +
          'The sieve is ten fixed mini-tests, each checking both sides on one small fixed magma. A constant magma covers one case, left and right projections cover two more, XOR (exclusive or) parity another, then left and right depth divisibility and a few checksums mod 3. Any test where E1 holds and E2 fails settles the verdict as false, and that small magma is the counterexample.'
    } },

    { type: 'heading', text: { zh: '规则的来历', en: 'Where the rules came from' }, level: 3 },
    { type: 'text', text: {
      zh: '规则前后写了很多轮。先从模型的常见错法里反推。它爱偷偷加上结合律，爱把长得不一样当成推不出，会忘记变量是任意的，也常在纯文本里脑补运算表。每一条错法对应一个不变量。\n\n' +
          '然后离线验证。写了个脚本，在两千万级的有序对上扫这组规则，看覆盖率和误杀率。判假规则要求零误杀，宁可漏掉，也不能把真命题判成假。',
      en: 'The rules went through many rounds. I reverse-engineered them from the mistakes models keep making. They sneak in associativity, treat different-looking syntax as non-implication, forget that the variables are arbitrary, and invent operation tables out of plain text. Each mistake maps to an invariant.\n\n' +
          'Then offline validation. A script swept these rules over tens of millions of ordered pairs, measuring coverage and false-kill rate. A false-verdict rule has to be zero false-kill. Better to miss a case than to call a true claim false.'
    } },

    { type: 'heading', text: { zh: '精进', en: 'Sharpening' }, level: 3 },
    { type: 'text', text: {
      zh: '从 4 月中到下旬，秘籍中英各改了十几版。早期版本规则少、叙述长。后期调了个方向，规则写成可机械执行的步骤，配上一两道完整例题，自然语言解释尽量删。\n\n' +
          '改动依据是错题整理。把 playground 里模型答错的题按错法归类，看是规则没触发、触发了但表述被模型理解歪了、还是根本覆盖不到。有一版把某条规则从两行提示改成一套分步算法加一个算例，触发率翻了几倍，精度没掉。',
      en: 'From mid to late April the cheatsheet went through over a dozen revisions in each language. Early versions had few rules and long prose. Later I flipped it. Rules became mechanically executable steps, each with one or two fully worked examples, and the natural-language explanations got cut as far as possible.\n\n' +
          'What drove the edits was the error log. I grouped the problems the model missed in playground by failure mode, to see whether a rule never fired, fired but got misread, or never covered the case at all. One revision turned a two-line hint into a step-by-step algorithm with a worked example. Trigger rate went up several times, and precision held.'
    } },

    { type: 'heading', text: { zh: '调提示词的那些下午', en: 'Afternoons of prompt tuning' }, level: 3 },
    { type: 'text', text: {
      zh: '调试用的是官方的 playground。一边改秘籍，一边批量跑，来看正确率。也借了 Claude 协助分析错题，社区讨论里别人分享的结构性线索也有用。\n\n' +
          '当时在备考 SAT (Scholastic Assessment Test)，同时开着刷题网站。屏幕一边是模型对对错错，一边是我对对对对。',
      en: 'Tuning happened in the official playground. Edit the cheatsheet, run a batch, read the accuracy curve. Claude helped analyze the error log, and structural clues shared in community discussions were useful too.\n\n' +
          'I was also preparing for the SAT (Scholastic Assessment Test) and had a practice site open beside it. On one side of the screen the model was right and wrong by turns. On the other, I was right the whole way.'
    } },

    { type: 'heading', text: { zh: 'Stage 2 与 Lean 证书', en: 'Stage 2 and Lean certificates' } },
    { type: 'text', text: {
      zh: 'Stage 2 换了判定方式。真命题要有 Lean 4 证明，假命题要有反例原群，有限的给乘法表，无限的给出构造。判定器只认机器可核验的证书，没有部分分。\n\n' +
          '提交物是单个 solver.py，上限 500KB。Solo 和 Marathon 是两套预算。前者一题一进程、时间宽。后者一批题共享总预算，必须给题分优先级。每个赛道又分为调用 gpt-oss-120 和 Gemma 4 两个模型，我设计的是同一份代码，兼容两路。',
      en: 'Stage 2 changed the rules of judgment. A true claim needs a Lean 4 proof. A false claim needs a counterexample magma, a multiplication table when it is finite, a construction when it is not. The judge only accepts machine-checkable certificates, and there is no partial credit.\n\n' +
          'The submission is a single solver.py, capped at 500KB. Solo and Marathon are two budget regimes. Solo gives one problem per process and plenty of time. Marathon shares one budget across a batch of problems, so the solver has to triage. Each track is scored with gpt-oss-120 and with Gemma 4. I designed one codebase that fits both.'
    } },

    { type: 'heading', text: { zh: '求解顺序', en: 'Solving order' }, level: 3 },
    { type: 'steps',
      color: 'var(--c-academic)',
      items: [
        { label: { zh: '查反例库', en: 'Counterexample library' },
          text: {
            zh: '先查库。一张满足 E1、违反 E2 的表，对所有前提被它满足的蕴含都算反例。公开集里挖出的小反例按覆盖收益收进来，做搜索前的快速通道。',
            en: 'Look up the library first. A table that satisfies E1 and violates E2 refutes every implication whose hypothesis it satisfies. Small counterexamples mined from the public set are collected by coverage gain and tried before any search.'
          } },
        { label: { zh: '有限搜索', en: 'Finite search' },
          text: {
            zh: '查不到就搜。传播回溯在小阶载体上找表，能找到就当场验证、发证书。',
            en: 'On a miss, search. Propagation with backtracking looks for a table on small carriers. A hit is verified on the spot and shipped as a certificate.'
          } },
        { label: { zh: 'SAT 编码', en: 'SAT encoding' },
          text: {
            zh: '搜索封顶之后上 SAT (satisfiability)。用纯标准库的 CDCL (conflict-driven clause learning) 求解器对 Paradox 风格编码求解。',
            en: 'When search tops out, go to SAT (satisfiability). A CDCL solver written against the standard library alone solves a Paradox-style encoding.'
          }, turn: true },
        { label: { zh: '完备化证真', en: 'Completion for true' },
          text: {
            zh: '真命题侧走完备化。临界对加合一，全局优先队列选下一步处理谁。',
            en: 'The true side runs completion. Critical pairs and unification, with a global priority queue deciding what to process next.'
          } },
        { label: { zh: '无限载体', en: 'Infinite carriers' },
          text: {
            zh: '有些反例只在无限载体上存在，有限搜索永远碰不到。把 Equational Theories Project (ETP) 里的无限构造移植成证书，直接命中。',
            en: 'Some counterexamples live only on infinite carriers, beyond any finite search. I ported infinite constructions from the Equational Theories Project (ETP) into certificates that fire directly.'
          }, turn: true }
      ] },

    { type: 'text', text: {
      zh: '旁路还有两条。Z_n 仿射族用闭式验证加逐表复核，Marathon 里跨题共享运行期反例池，这道题搜到的表下一道题先查一遍。比起 Stage 1 时的 SAT 考试，我还是更喜欢这里的 SAT。',
      en: 'Two side routes remain. A Z_n affine family uses closed-form checks with table-by-table re-verification, and Marathon shares a runtime counterexample pool across problems, so a table found on one problem gets tried on the next. Compared with the SAT exam from Stage 1, I prefer the SAT here.'
    } },

    { type: 'heading', text: { zh: '调优时踩过的坑', en: 'Holes stepped in while tuning' }, level: 3 },
    { type: 'list', items: [
      {
        zh: '反例可复用。一张满足 E1、违反 E2 的表，对所有前提被它满足的蕴含都算反例。于是先把公开集里挖出的小反例按覆盖收益收进库，作为搜索前的快速通道，查不到再进阶梯。',
        en: 'Counterexamples are reusable. A table that satisfies E1 and violates E2 refutes every implication whose hypothesis it satisfies, so small tables mined from the public set go into the library by coverage gain and get tried before the ladder.'
      },
      {
        zh: '编码器的常量折叠是单项收益最大的一次改动。符号化的 E2 在编码阶段被折叠掉一大截，证书墙往后推。',
        en: 'Constant folding in the encoder was the single biggest win. A large part of the symbolic E2 collapses at encode time, and the certificate wall moves later.'
      },
      {
        zh: '真命题侧真正的缺口是选取顺序。同一套规则，把逐层饱和换成全局优先队列，几十道早退题几乎全部拿下。',
        en: 'The real gap on the true side was selection order. The same rules, switching from layer-by-layer saturation to one global priority queue, took nearly all of the early-exit problems.'
      },
      {
        zh: '假命题侧靠有限搜索会封顶。有些反例住在 n 等于 7、9 或 13，甚至只在无限载体上存在。这类题把公开 ETP 库里的无限构造移植成证书，有限搜索永远碰不到。',
        en: 'Finite search tops out on the false side. Some counterexamples sit at n = 7, 9 or 13, and some exist only on infinite carriers. Those problems needed infinite constructions from the public ETP library, ported into certificates that finite search can never reach.'
      },
      {
        zh: 'Marathon 里跨题共享运行期反例池。这道题搜到的表，下一道题先查一遍。extra_hard 一族因此从还差一两道到全部拿下。',
        en: 'Marathon shares one runtime counterexample pool across problems. A table found on this problem gets looked up first on the next. That took the extra_hard family from one or two short to complete.'
      }
    ] },

    { type: 'heading', text: { zh: '时间轴', en: 'Timeline' } },
    { type: 'timeline', items: [
      { year: '2026', date: { zh: '4 月', en: 'Apr' },
        title: { zh: 'Stage 1 秘籍', en: 'Stage 1 cheatsheet' },
        desc: {
          zh: '整理错法、写结构规则、离线扫两千万对验证零误杀。中英各改十几版，playground 调正确率。',
          en: 'Error modes sorted, structural rules written, tens of millions of pairs swept offline with zero false-kill. Over a dozen revisions per language, accuracy tuned in playground.'
        } },
      { year: '2026', date: { zh: '5 月', en: 'May' },
        title: { zh: 'Stage 2 开工', en: 'Stage 2 starts' },
        desc: {
          zh: '从判断对错换成给出可核验证书，搭 solver 骨架，跑通判题器。',
          en: 'From true/false answers to machine-checkable certificates. Solver skeleton up, judge pipeline green.'
        } },
      { year: '2026', date: { zh: '7 月', en: 'Jul' },
        title: { zh: '对标与补缺口', en: 'Gap analysis' },
        desc: {
          zh: '逐题对账找到真命题侧的选取顺序问题和假命题侧的高阶反例问题，补完备化引擎与仿射族。',
          en: 'Problem-by-problem audit found the selection-order gap on the true side and the high-order counterexample gap on the false side. Completion engine and affine family added.'
        } },
      { year: '2026', date: { zh: '8 月', en: 'Aug' },
        title: { zh: '引擎成熟', en: 'Engine matures' },
        desc: {
          zh: '编码器常量折叠、运行期反例池、抬搜索阶数。按数据判死几条看似有希望的路。',
          en: 'Encoder constant folding, runtime counterexample pool, higher search orders. Several promising routes killed by data.'
        } },
      { year: '2026', date: { zh: '8 月底', en: 'Late Aug' },
        title: { zh: '无限载体', en: 'Infinite carriers' },
        desc: {
          zh: '把 ETP 的无限构造移植成证书并整合进提交件。此前有限手段全拿零分的题变成秒出。',
          en: 'Infinite constructions from ETP ported into certificates and integrated into the submission. Problems that no finite method could score now resolve in seconds.'
        } },
      { year: '2026', date: { zh: '9 月', en: 'Sep' },
        title: { zh: '收束', en: 'Close-out' },
        desc: {
          zh: '打包、闸门、按赛道预算出最终 solver.py。四赛道分别第 8、8、6、6。',
          en: 'Packaging, gates, final solver.py under each track budget. 8th, 8th, 6th, 6th across the four tracks.'
        } }
    ] },

    { type: 'links', items: [
      { label: { zh: 'Stage 1 排行榜', en: 'Stage 1 leaderboard' },
        url: 'https://competition.sair.foundation/competitions/mathematics-distillation-challenge-equational-theories-stage1/leaderboard',
        note: 'SAIR Foundation' },
      { label: { zh: 'Stage 2 排行榜', en: 'Stage 2 leaderboard' },
        url: 'https://competition.sair.foundation/competitions/mathematics-distillation-challenge-equational-theories-stage2/leaderboard',
        note: 'SAIR Foundation' }
    ] }
  ]
});
