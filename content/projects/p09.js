/* content/projects/p09.js — 生活线：阅读 */
defineStation({
  id: 'p09',
  mapLabel: { zh: '阅读', en: 'Reading' },
  title:    { zh: '在读', en: 'Reading' },
  subtitle: {
    zh: '钱就是拿来买书的',
    en: 'Money is for buying books.' },
  date: '2025 – 2026',
  tags: [
    { zh: '阅读', en: 'Reading' },
    { zh: '自学', en: 'Self-study' } ],
  blocks: [
    { type: 'timeline', color: 'var(--c-life)', items: [
      { year: '2026',
        title: { zh: '《五号屠场》· 库尔特·冯内古特', en: 'Slaughterhouse-Five · Kurt Vonnegut' },
        desc: {
          zh: '事情就是这样。——《五号屠场》',
          en: 'So it goes. — Slaughterhouse-Five' } },
      { year: '2026',
        title: { zh: '《捕鼠器》· 阿加莎·克里斯蒂', en: 'The Mousetrap · Agatha Christie' } },
      { year: '2026',
        title: { zh: '《蛙》· 莫言', en: 'Frog · Mo Yan' } },
      { year: '2026',
        title: { zh: '《四十一炮》· 莫言', en: 'Pow! · Mo Yan' } },
      { year: '2025',
        title: { zh: '《天堂蒜薹之歌》· 莫言', en: 'The Garlic Ballads · Mo Yan' } },
      { year: '2025',
        title: { zh: '《热夜之梦》· 乔治·马丁', en: 'Fevre Dream · George R. R. Martin' } },
      { year: '2025',
        title: { zh: '《光荣与梦想》· 威廉·曼彻斯特', en: 'The Glory and the Dream · William Manchester' } },
      { year: '2025',
        title: { zh: '《福柯的最后一课》· 拉加斯纳里', en: 'Foucault’s Last Lesson · Lagasneri' } },
      { year: '2025',
        title: { zh: '《呼啸山庄》· 艾米莉·勃朗特', en: 'Wuthering Heights · Emily Brontë' } },
      { year: '2025',
        title: { zh: '《覃子豪诗选集》· 覃子豪', en: 'Selected Poems of Qin Zihao · Qin Zihao' } }
    ] },

    { type: 'quote', size: 'lg',
      text: {
        zh: '活得如此愉悦，如此苦恼，如此奇特。',
        en: 'To live so joyfully, so painfully, so strangely.' },
      cite: {
        zh: '——《金色面具》',
        en: '— The Golden Mask' } }
  ]
});
