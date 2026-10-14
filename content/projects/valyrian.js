/* content/projects/valyrian.js — 生活线：高瓦雷利亚语 */
defineStation({
  id: 'valyrian',
  mapLabel: { zh: '「打瓦」', en: 'High Valyrian' },
  title:    { zh: '「打瓦」', en: 'High Valyrian' },
  subtitle: {
    zh: '《冰与火之歌》里的高瓦雷利亚语。每天十分钟，给哪天被车撞后传去异世界做准备。',
    en: 'High Valyrian from A Song of Ice and Fire. Ten minutes a day, in case I ever get hit by a truck and wake up in another world.' },
  date: '2025 – 现在',
  tags: [
    { zh: '自学', en: 'Self-study' } ],
  blocks: [
    { type: 'meta', items: [
      { k: { zh: '平台', en: 'Platform' }, v: 'Duolingo' },
      { k: { zh: '频率', en: 'Cadence' },
        v: { zh: '每天约 5–10 分钟', en: 'About 5–10 minutes a day' } },
      { k: { zh: '创造者', en: 'Creator' }, v: 'David J. Peterson' } ] },

    { type: 'heading', text: { zh: '为什么', en: 'Why this one' } },
    { type: 'text', text: {
      zh: '小说里的语言，因为喜欢，学就觉得有意思。',
      en: 'It is a language from a novel. I like it, so studying it is interesting.' } },

    { type: 'heading', text: { zh: '语言里几个好玩的地方', en: 'A few odd corners' } },
    { type: 'text', text: {
      zh: '名词分四性，叫月相、日相、地相、水相。和生物性别没关系，靠词尾大致能猜出属于哪一相。\n\n' +
          '有个时态叫 aorist，专指「普遍真理、习常」，跟过去时间关系不大。\n\n' +
          '说「她」要看指的是谁。姐姐 mandia 属月相，用 ziry。妹妹 hāedar 属水相，用 ūja。同一句「我爱她」，有两种写法。',
      en: 'Nouns fall into four genders — lunar, solar, terrestrial, aquatic. Nothing to do with biological sex. The ending usually tells you which is which.\n\n' +
          'One tense is called the aorist (unmarked past). Here it marks general truths and habits, not past time.\n\n' +
          'Which word for “she” depends on who you mean. Elder sister mandia is lunar, so ziry. Younger sister hāedar is aquatic, so ūja. “I love her” has two forms.' } },

    { type: 'heading', text: { zh: '指错', en: 'Corrections' } },
    { type: 'text', text: {
      zh: '学到名词变格时，发现官方维基的 Najahho 词条里，单个名词的竖表和页面下方的总表对不上。一共四处，全在总表一侧，竖表反而都合乎变格规则。看起来像是誊写时的小偏移。\n\n' +
          '维基只有登录页，找不到注册入口，改不了。于是整理成邮件发给语言创造者 David J. Peterson。',
      en: 'While working through noun declensions, I found four places on the official wiki’s Najahho page where a noun’s own vertical table disagreed with the synopsis table further down. All four errors sat on the synopsis side. The vertical tables matched the declension rules. It looked like a small transcription drift.\n\n' +
          'The wiki only had a login page and no way to register, so I could not fix it myself. I wrote it up and emailed David J. Peterson.' } },

    { type: 'text', text: {
      zh: '四处的共同点是偏差都在总表一侧。所以猜总表有一处系统性的誊写漂移。当然也可能我学错了规则，请他指正。\n\n' +
          '至今没有回音。',
      en: 'What the four share is that the drift is always on the synopsis side, so I guessed a systematic transcription slip. I also said I might simply have learned the rules wrong, and asked him to correct me.\n\n' +
          'No reply yet.' } }
  ]
});
