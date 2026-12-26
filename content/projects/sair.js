/* content/projects/sair.js — SAIR比赛线：SAIR 基金会的系列比赛 */
defineStation({
  id: 'sair',
  mapLabel: { zh: 'SAIR比赛', en: 'SAIR' },
  title:    { zh: 'SAIR比赛', en: 'SAIR Competition' },
  subtitle: {
    zh: 'SAIR 基金会的系列比赛。',
    en: 'The SAIR Foundation competition series.'
  },
  date: '2026',
  tags: [
    { zh: '数学', en: 'Math' },
    { zh: '推理', en: 'Reasoning' },
    { zh: 'AI', en: 'AI' },
    { zh: '自学', en: 'Self-study' }
  ],
  blocks: [
    { type: 'text', text: {
      zh: '这条支线上的三站从数学推理一路走到 Lean 内核。',
      en: 'The three stops on this branch go from mathematical reasoning to the Lean kernel.'
    } },
    { type: 'jump', to: 'mdc', label: { zh: 'MDC · 等式理论', en: 'MDC · Equational Theories' } },
    { type: 'jump', to: 'modular', label: { zh: 'MAC · 模算术', en: 'MAC · Modular Arithmetic' } },
    { type: 'jump', to: 'lkc', label: { zh: 'LKC · Rule 110', en: 'LKC · Rule 110' } }
  ]
});
