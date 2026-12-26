/* content/projects/modular.js — SAIR比赛线：Modular Arithmetic Challenge */
defineStation({
  id: 'modular',
  mapLabel: { zh: 'MAC', en: 'MAC' },
  title:    {
    zh: 'Modular Arithmetic Challenge',
    en: 'Modular Arithmetic Challenge'
  },
  subtitle: {
    zh: '训练一个模型，在固定循环里完成模乘 (a·b) mod p。',
    en: 'Train a model to compute modular multiplication (a·b) mod p inside a fixed loop.'
  },
  date: '2026',
  tags: [
    { zh: '数学', en: 'Math' },
    { zh: '算法', en: 'Algorithms' },
    { zh: 'AI', en: 'AI' },
    { zh: '自学', en: 'Self-study' },
    'Python' ],
  blocks: [
    { type: 'meta', items: [
      { k: { zh: '主办', en: 'Host' }, v: 'SAIR Foundation' },
      { k: { zh: '状态', en: 'Status' }, v: { zh: '已完赛，最终准确率 99.4%。', en: 'Completed, final accuracy 99.4%.' } },
      { k: { zh: '角色', en: 'Role' }, v: { zh: '独立参赛', en: 'Solo contestant' } },
      { k: { zh: '公开基准', en: 'Public benchmark' }, v: {
        zh: '99.4%，最高档不低于 90% 的档位数 10，RTX 4090 上 129.7 秒',
        en: '99.4% overall, 10 tiers at or above 90%, 129.7 s on an RTX 4090'
      } }
    ] },

    { type: 'heading', text: { zh: '题目', en: 'The problem' } },
    { type: 'text', text: {
      zh: '给素数 p 和两个操作数 a、b，算出 (a·b) mod p。p 可以大到 2^2048，操作数可以到 4096 bit。\n\n' +
          '难处在约束。推理时不许调大整数库，不许查表，不许手写算术。每一个算术步骤，包括有条件的减法，都要出自训练出来的参数。答案直接以二进制吐出。',
      en: 'Given a prime p and two operands a and b, compute (a·b) mod p. Primes run to 2^2048 and operands to 4096 bits.\n\n' +
          'The difficulty sits in the constraints. At inference there is no big-integer library, no lookup table, no hand-coded arithmetic. Every arithmetic step, conditional subtraction included, has to come out of trained parameters. The answer is emitted directly in binary.'
    } },

    { type: 'heading', text: { zh: '先找过机械计算', en: 'Mechanical arithmetic first' }, level: 3 },
    { type: 'text', text: {
      zh: '我一开始想绕开神经网络。模乘是确定的算法，先找找有没有办法把劳动拆成机械步骤，让流程自己算完。\n\n' +
          '能想到的都撞在规则上。外部数学库会把算术搬出模型，预处理里做跳转等于替模型做题，查表更是直接出局。赛题要的是学会这一步算术，把算术藏进工程里不行。于是问题收窄成，怎么让一个很小的网络在固定循环里学会逐步做模约化。',
      en: 'I first tried to avoid the neural network. Modular multiplication is a deterministic algorithm, so I looked for ways to split the labor into mechanical steps and let a pipeline finish the arithmetic.\n\n' +
          'Everything I could think of ran into the rules. An external math library moves the arithmetic out of the model, a jump in preprocessing solves the problem for the model, and lookup tables are out outright. What the problem asks for is to learn this arithmetic. Hiding it in engineering does not count. So the question narrowed to how a very small network could learn stepwise modular reduction inside a fixed loop.'
    } },

    { type: 'heading', text: { zh: '起点', en: 'Starting point' }, level: 3 },
    { type: 'text', text: {
      zh: 'Robby Sneiderman 在讨论区公开了 neural-horner v8，MIT 协议。它的做法正好是上面那个问题的一个答案，一个 GRU (gated recurrent unit) 单元跑在固定的比特串行 Horner 循环里，逐步算 s\' = (2s + d·x) mod p。\n\n' +
          '循环只负责按顺序送进操作数的比特，自己不做算术。打乱权重，正确率掉到随机水平。这个设计在 Zulip 上讨论过一阵，我按同一套前提往下做。',
      en: 'Robby Sneiderman posted neural-horner v8 in the open, under the MIT license. It is one answer to the question above, a GRU (gated recurrent unit) cell running in a fixed bit-serial Horner loop, computing s\' = (2s + d·x) mod p one step at a time.\n\n' +
          'The loop only feeds operand bits in order and does no arithmetic of its own. Randomize the weights and accuracy collapses to chance. This design was argued over on Zulip for a while, and I continued under the same premises.'
    } },

    { type: 'heading', text: { zh: '改动', en: 'What I changed' }, level: 3 },
    { type: 'text', text: {
      zh: '我把它 fork 成四进制。融合转移写成 s\' = (4s + d·x) mod p，d 取 0 到 3，同样参数量下步数减半。从 v8 的权重热启动，把新增的算子嵌入置零，于是退到二进制时和 v8 逐位一致。\n\n' +
          '训练之外还做了三件推理侧的事。一是宽度策略，按素数位长分组决定状态寄存器宽度。二是小素数专家，p 属于 2、3、5、7 时走另一份权重。三是权重汤 (model soup)，把退火检查点和同配方再退火的一份做均匀平均，同题配对比较胜过两个端点。',
      en: 'I forked it to radix 4. The fused transition becomes s\' = (4s + d·x) mod p with d in 0 to 3, halving the step count at equal parameter count. Warm-started from the v8 weights with the new operator embedding zeroed, so falling back to radix 2 reproduces v8 bit for bit.\n\n' +
          'Besides training there are three inference-time pieces. One is a width policy that sets the state-register width by prime bit-length. One is a tiny-prime expert that serves p in 2, 3, 5, 7 from a second set of weights. One is a model soup, a uniform average of the annealed checkpoint and a same-recipe re-anneal, which beats both endpoints on paired same-problem comparison.'
    } },

    { type: 'heading', text: { zh: '宽度那条曲线', en: 'The width curve' }, level: 3 },
    { type: 'text', text: {
      zh: '这里踩过最大的坑。状态宽度比素数位长多出来的余量，记作 Δ。同题配对扫一遍，每个宽度 576 题，结果并不平缓。\n\n' +
          'Δ 等于 1 或 2 时接近崩掉，正确率掉到两成到三成。Δ 等于 3 能用，但链越长越差，最深一档从九成多掉到不足五成。Δ 到 4 以上才稳。同样这批题扔给 v8，每个宽度都不出错，曲线是平的。循环结构和推理代码完全一样，差别只在训练时宽度的分布。',
      en: 'The biggest trap was here. The headroom beyond the prime’s bit-length is Δ. Sweeping paired trials on the same problems, 576 per width, the curve was not flat.\n\n' +
          'At Δ = 1 or 2 it nearly collapses, accuracy dropping to twenty or thirty percent. Δ = 3 works, but the longer the chain, the worse it gets, and the deepest tier falls from above ninety percent to under fifty. Δ needs to reach 4 or more to stay stable. The same problems given to v8 show no errors at any width; its curve is flat. The loop structure and inference code are identical; only the distribution of widths during training differs.'
    } },

    { type: 'steps',
      color: 'var(--c-academic)',
      items: [
        { label: { zh: '按整 32 位采样', en: 'Round 32-bit sampling' },
          text: {
            zh: '训练集里的素数只取 32 的倍数位长。评测里的素数却均匀落在这些边界之下，带前导零的状态根本没见过。',
            en: 'Training primes sat only at bit-lengths that are multiples of 32. Evaluation primes fall almost entirely below those boundaries, so states with leading zeros never appeared in training.'
          } },
        { label: { zh: '先当成模型问题', en: 'First read as a model flaw' },
          text: {
            zh: '公开基准一度卡在 73.3%。我当时以为是容量不够，想再训。',
            en: 'The public benchmark sat at 73.3% for a while. I took it for a capacity problem and wanted more training.'
          } },
        { label: { zh: '按精确位长分组', en: 'Group by exact bit-length' },
          text: {
            zh: '推理时改成按素数的精确位长分组，每组用各自合适的宽度。基准跳到 91.3%，没有重训。',
            en: 'At inference I switched to grouping by exact prime bit-length, each group at its own width. The benchmark jumped to 91.3%, with no retraining.'
          }, turn: true },
        { label: { zh: '再扫 Δ', en: 'Then sweep Δ' },
          text: {
            zh: '把宽度余量从 0 扫到 64。1 和 2 是死区，31 到 32 最优，深度错误大约少五倍。64 的错误集合和 32 完全相同，余量留 32 已经是所需的大约两倍。',
            en: 'Sweeping headroom from 0 to 64 shows 1 and 2 are a dead zone, 31 to 32 is optimal, and deep errors drop by about five times. At 64 the error set is identical to 32, so 32 bits of headroom is already roughly twice what is needed.'
          } },
        { label: { zh: '避开取整陷阱', en: 'Avoid the rounding trap' },
          text: {
            zh: '把宽度向上取整到 32 的倍数反而有害。它会把生成器大量产出的、略短于 32 倍数的素数推进 1 到 2 个余量的死区。固定加一段余量才对。',
            en: 'Rounding width up to a multiple of 32 is harmful instead. It shoves the primes the generator produces in bulk, just under a multiple of 32, into the 1 to 2 bit dead zone. A fixed margin is what works.'
          }, turn: true }
      ] },

    { type: 'text', text: {
      zh: '另有一处盲区。常见的随机素数构造总把最高位设成 1，于是 p 等于 2 在任何采样流里都出不来。我的 T1 曾经卡在 61%，自己的测试集也看不见这个洞，差点当成误报。2、3、5、7 上的单步转移一共 348 个，后来直接枚举，不再采样。',
      en: 'There is another blind spot. Typical random-prime constructors always set the top bit, so p = 2 is unreachable in any sampling stream. My T1 sat at 61% for a while, and my own battery could not see the hole either, so it was nearly filed as a false alarm. The single-step universe over 2, 3, 5, 7 is 348 transitions. Enumerate them instead of sampling.'
    } },

    { type: 'heading', text: { zh: '负结果', en: 'Negative results' }, level: 3 },
    { type: 'text', text: {
      zh: '继续训练试了三种，都没有红利。小素数微调治好了小素数，吃掉大尺度精度。同配方再退火不涨分。机制能量出来，单步验证的地板已经在有效误差之下，目标函数和选点都低于仪器的分辨力。\n\n' +
          'L2-SP 是我自己在 Zulip 上提的方案。实现之后扫 λ 取 10、30、100，没有可用窗口。收紧锚点并不消除干扰，只是把它从大桶挪到中小桶。这条我在讨论区撤回了。宽度集成和跨检查点投票也不行，bf16 精度假说被排除。',
      en: 'Continued training failed in three forms. Tiny-prime fine-tuning cured the small primes and ate large-scale precision. A same-recipe re-anneal paid nothing. The mechanism is measurable, the single-step validation floor already sits below the effective error, so both the objective and checkpoint selection fall under the instrument.\n\n' +
          'L2-SP was my own proposal on Zulip. After implementing it I swept λ at 10, 30, 100 and found no usable window. Tightening the anchor does not remove interference, it relocates it from the large buckets to the medium and small ones. I retracted this in the thread. Width ensembles and cross-checkpoint voting fail too, and the bf16 precision hypothesis is acquitted.'
    } },

    { type: 'heading', text: { zh: '讨论区', en: 'The thread' }, level: 3 },
    { type: 'text', text: {
      zh: 'Zulip 的 general chat 里聚了一小群人在解同一道题。有人把复杂问题化归到只需要判断 0 和 1，方法漂亮，还开源了出来，上限差不多被他拿住。我提过合规性的疑问，也贴过自己的诊断和宽度警告。\n\n' +
          '有几层楼聊下来，我把准确率又提了大约 10%。以前以为找到 _best 文件就算最优，训练之后还有这一段。',
      en: 'A small group gathered in the general chat on Zulip to work the same problem. One participant reduced a complicated task to judging 0 and 1 alone, a neat method he also open-sourced, which more or less held the ceiling. I asked about compliance along the way and posted my own diagnostics and width warning.\n\n' +
          'A few threads of discussion later I lifted accuracy by about 10%. I used to think finding the _best file was the optimum. There is this stretch after training as well.'
    } },

    { type: 'heading', text: { zh: '时间轴', en: 'Timeline' } },
    { type: 'timeline', items: [
      { year: '2026', date: { zh: '6 月', en: 'Jun' },
        title: { zh: '找机械计算', en: 'Looking for mechanical arithmetic' },
        desc: {
          zh: '先试外置算术与工程捷径，撞上规则，转向把算术学进单元。',
          en: 'Tried external arithmetic and engineering shortcuts, ran into the rules, turned to learning the arithmetic into a cell.'
        } },
      { year: '2026', date: { zh: '7 月', en: 'Jul' },
        title: { zh: 'fork 与四进制', en: 'Fork and radix 4' },
        desc: {
          zh: '从 neural-horner v8 热启动，改成四进制融合转移，步数减半。',
          en: 'Warm-started from neural-horner v8, switched to a radix-4 fused transition, step count halved.'
        } },
      { year: '2026', date: { zh: '7 月', en: 'Jul' },
        title: { zh: '宽度曲线', en: 'Width curve' },
        desc: {
          zh: '发现余量死区与最优区间，按精确位长分组，基准从 73.3% 到 91.3%，零重训。',
          en: 'Found the headroom dead zone and the optimum band, grouped by exact bit-length, benchmark from 73.3% to 91.3% with no retraining.'
        } },
      { year: '2026', date: { zh: '8 月', en: 'Aug' },
        title: { zh: '负结果与调优', en: 'Negative results and tuning' },
        desc: {
          zh: 'L2-SP 提出后撤回，继续训练三连败。讨论区几层楼又把准确率提了大约 10%。',
          en: 'L2-SP proposed then retracted, continued training fails three ways. A few threads in the forum lift accuracy by about 10%.'
        } },
      { year: '2026', date: { zh: '8 月', en: 'Aug' },
        title: { zh: '提交', en: 'Submission' },
        desc: {
          zh: '权重汤与小素数专家收束进提交件，公开基准 98.9%。',
          en: 'Model soup and the tiny-prime expert folded into the submission; public benchmark 98.9%.'
        } },
      { year: '2026',
        title: { zh: '最终结果', en: 'Final result' },
        desc: {
          zh: '最终准确率 99.4%。',
          en: 'Final accuracy 99.4%.'
        } }
    ] },

    { type: 'links', items: [
      { label: { zh: '模型仓库', en: 'Model repository' },
        url: 'https://huggingface.co/Lei285714/mod-arith-k2',
        note: 'Hugging Face' },
      { label: { zh: 'Contributor Network', en: 'Contributor Network' },
        url: 'https://competition.sair.foundation/contributor-network/modular-arithmetic-challenge/MAC01-000018',
        note: 'SAIR Foundation' }
    ] }
  ]
});
