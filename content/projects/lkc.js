/* content/projects/lkc.js — SAIR比赛线：Lean Kernel Challenge Stage 1 */
defineStation({
  id: 'lkc',
  mapLabel: { zh: 'LKC', en: 'LKC' },
  title:    { zh: 'Lean Kernel Challenge - Stage 1', en: 'Lean Kernel Challenge - Stage 1' },
  subtitle: {
    zh: '在 Lean 4 内核里，为 256 格 Rule 110 写更少的指令。',
    en: 'Fewer kernel instructions for 256-cell Rule 110 in Lean 4.'
  },
  date: '2026',
  tags: [
    { zh: '数学', en: 'Math' },
    { zh: '推理', en: 'Reasoning' },
    { zh: '算法', en: 'Algorithms' },
    { zh: '自学', en: 'Self-study' }
  ],
  blocks: [
    { type: 'meta', items: [
      { k: { zh: '主办', en: 'Host' }, v: 'SAIR Foundation · Lean FRO' },
      { k: { zh: '赛道', en: 'Track' }, v: 'ca-rule110' },
      { k: { zh: '角色', en: 'Role' }, v: { zh: '独立参赛', en: 'Solo contestant' } },
      { k: { zh: '状态', en: 'Status' }, v: { zh: '已完赛', en: 'Completed' } }
    ] },

    { type: 'heading', text: { zh: '题目', en: 'The problem' } },
    { type: 'text', text: {
      zh: '给一条 256 格的环形纸带写 Rule 110 自动机。输入 <code>n</code> 的高位是演化步数，低 32 位是初始行的种子；输出是演化之后的整行，按位打包成一个自然数。\n\n' +
          '提交物是一个 Lean 文件，要证明对任意自然数 <code>n</code>，实现都等于规格 <code>caSpecN</code>，并且实现必须在 Lean 内核里归约出结果。排名只看内核执行的计算指令数，证明检查的时间不计入。\n\n' +
          '规则只允许核心 Lean：不能查答案表，不能按输入硬编码答案，也不能用 <code>sorry</code>。六个测试用例只覆盖 2、4、8 步，但正确性要覆盖所有自然数。',
      en: 'Write Rule 110 on a 256-cell cyclic tape. The high bits of <code>n</code> are the number of steps and the low 32 bits are the seed for the initial row; the output is the final row packed into one natural number.\n\n' +
          'The submission is one Lean file that proves the implementation equals the specification <code>caSpecN</code> for every natural number <code>n</code>, and the implementation has to reduce to its answer inside the Lean kernel. Ranking counts only the computation instructions executed by the kernel; proof-checking time is not measured.\n\n' +
          'The rules allow core Lean only: no answer lookup tables, no input-specific hardcoded answers, and no <code>sorry</code>. The six test cases cover only 2, 4, and 8 steps, but correctness has to cover every natural number.'
    } },

    { type: 'heading', text: { zh: '做法', en: 'The approach' } },
    { type: 'steps', color: 'var(--c-sair)', items: [
      { label: { zh: '起点', en: 'Starting point' },
        text: {
          zh: '官方示例已经能正确演化，但初始化照着规格用 List 构造初始行，对 254 个格子逐个调用 <code>caMix32</code>。本地三例合计约 1,060 万条指令，大部分花在这里。',
          en: 'The official example evolves correctly, but initialization still follows the specification: a List builds the initial row and calls <code>caMix32</code> for 254 cells one by one. About 10.6 million instructions across three local cases, mostly here.'
        } },
      { label: { zh: '压进一个数', en: 'Pack into one Nat' },
        text: {
          zh: '种子展开、<code>mix32</code> 和初始行都写成同一个自然数上的位运算。256 个格子放进不同位段，一次乘法同时算出多格邻域，再用掩码取位。',
          en: 'Seed expansion, <code>mix32</code>, and the initial row all become bit operations on one natural number. The 256 cells sit in packed lanes, so one multiplication computes neighborhood results for many cells at once and masks pick out the bits.'
        } },
      { label: { zh: '快慢分支', en: 'Fast and slow branches' },
        text: {
          zh: '2、4、8 步做三条快分支，在归约开头用布尔递归分派；其他步数走通用 <code>Nat.rec</code> 慢分支。最终 <code>Submission.impl</code> 只剩一个封闭的 <code>Nat</code> 表达式，本地三例降到 1,372,071 条指令。',
          en: '2, 4, and 8 steps get three fast branches dispatched by Boolean recursion at the start of reduction; every other step count goes through a general <code>Nat.rec</code> slow branch. <code>Submission.impl</code> ends as one closed <code>Nat</code> expression, and three local cases drop to 1,372,071 instructions.'
        } },
      { label: { zh: '证明', en: 'Proof' },
        text: {
          zh: '正确性证明一起写。证明里用 <code>Nat.shiftRight_eq_div_pow</code> 把 <code>n / 2^32</code> 和 <code>n >>> 32</code> 接上，再逐条检查步数分支。',
          en: 'The proof is written alongside. It uses <code>Nat.shiftRight_eq_div_pow</code> to connect <code>n / 2^32</code> with <code>n >>> 32</code>, then checks each step-count branch.'
        } },
      { label: { zh: '压缩内存', en: 'Compress memory' }, turn: true,
        text: {
          zh: '最后卡住的不是数学，是编译内存。有一个版本的证明项太大，官方比较器编译峰值 4.94 GiB，超过 4 GiB 上限被判 <code>resource-limit</code>。压缩大常数的写法后，同一内核实现 2.64 GiB 以内通过。',
          en: 'What finally blocked it was not mathematics but compile memory. One version had proof terms so large that the official comparator peaked at 4.94 GiB and hit the 4 GiB limit with <code>resource-limit</code>. Compressing how the large constants were written brought the same kernel implementation under 2.64 GiB.'
        } }
    ] },

    { type: 'heading', text: { zh: '成绩', en: 'Result' } },
    { type: 'split', ratio: [1, 1.55], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/lkc/certificate.png', maxh: 340,
          caption: {
            zh: '成绩证书，证书编号 SAIR-LKC1-2026-0010-01。',
            en: 'Certificate, ID SAIR-LKC1-2026-0010-01.'
          } } ],
      [ { type: 'text', text: {
            zh: '最终提交 9,133 行，459,562 字节。\n\n' +
                '实时榜 Rule 110 第 3 名：2,910,468 条指令，峰值内存 1,004.074 MiB。\n\n' +
                '扩展榜第 26 名。',
            en: 'The final submission is 9,133 lines and 459,562 bytes.\n\n' +
                'Real-time Leaderboard, Rule 110: 3rd, with 2,910,468 instructions and 1,004.074 MiB peak memory.\n\n' +
                'Extended Leaderboard: 26th.'
          } },
        { type: 'links', items: [
          { label: { zh: '成绩证书验证', en: 'Certificate verification' },
            url: 'https://competition.sair.foundation/certificates/SAIR-LKC1-2026-0010-01',
            note: 'SAIR Foundation' },
          { label: { zh: '成绩证书（PDF）', en: 'Certificate (PDF)' },
            url: 'media/lkc-certificate.pdf', note: 'PDF' },
          { label: { zh: '比赛页面', en: 'Competition page' },
            url: 'https://competition.sair.foundation/competitions/lean-kernel-challenge/overview',
            note: 'SAIR Foundation' },
          { label: { zh: '官方仓库', en: 'Official repository' },
            url: 'https://github.com/SAIRcompetition/lean-kernel-challenge',
            note: 'GitHub' }
        ] } ]
    ] },

    { type: 'heading', text: { zh: '时间轴', en: 'Timeline' } },
    { type: 'timeline', items: [
      { year: '2026', date: { zh: '8 月', en: 'Aug' },
        title: { zh: '报名', en: 'Registered' },
        desc: { zh: '单人队伍 Lei285714，选择 ca-rule110。', en: 'Solo team Lei285714, problem ca-rule110.' } },
      { year: '2026', date: { zh: '9 月', en: 'Sep' },
        title: { zh: '开赛与打磨', en: 'Start and tuning' },
        desc: { zh: '从官方示例出发，压缩初始化与单步演化，再把演化做成位并行乘法。', en: 'Starting from the official example, squashed initialization and single-step updates, then turned evolution into bit-parallel multiplication.' } },
      { year: '2026', date: { zh: '11 月 18 日', en: 'Nov 18' },
        title: { zh: '提交', en: 'Submitted' },
        desc: { zh: '内存压缩后的版本通过全部正确性检查并正式提交。', en: 'The memory-compressed version passed all correctness checks and was submitted.' } },
      { year: '2026', date: { zh: '12 月', en: 'Dec' },
        title: { zh: '最终结果', en: 'Final result' } }
    ] }
  ]
});
