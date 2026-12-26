/* content/projects/tuxun.js — 生活线：图寻 */
defineStation({
  id: 'tuxun',
  mapLabel: { zh: '图寻', en: 'Tuxun' },
  title:    { zh: '图寻', en: 'Tuxun' },
  subtitle: {
    zh: '对着一张街景，找到它在哪里',
    en: 'Given one street view, find where it is.' },
  date: '2024 – 2025 · 2026 回归',
  tags: [
    { zh: '城市', en: 'Cities' },
    { zh: '推理', en: 'Reasoning' },
    { zh: '自学', en: 'Self-study' } ],
  blocks: [
    { type: 'meta', items: [
      { k: { zh: '成绩', en: 'Best' },
        v: { zh: '重庆市最高前 10', en: 'Top 10 in Chongqing' } },
      { k: { zh: '看什么', en: 'What to read' },
        v: {
          zh: '路牌 · 植被 · 建筑 · 标线',
          en: 'Signs · vegetation · buildings · road markings' } } ] },

    { type: 'heading', text: { zh: '在比什么', en: 'What the game is' } },
    { type: 'text', text: {
      zh: '给一张街景图，判断真实地理位置。胜负写在细节上，一截路缘石、一种树冠，或者那块蓝底白字的路牌。\n\n' +
          '电线杆上的字、道路划线的类型，常常一玩就忘了时间。',
      en: 'One street-view photo. Guess the real location. The game is won in the details — a curb stone, a tree canopy, or that blue-and-white road sign.\n\n' +
          'Lettering on a utility pole, the type of road paint. Easy to lose an hour.' } },

    { type: 'gallery', cols: 2, images: [
      { src: 'media/images/tuxun/daily-challenge.png',
        caption: {
          zh: '每日挑战中国模式，22297 分，1874 人里第 20。',
          en: 'Daily Challenge, China mode. 22,297 points, rank 20 of 1,874.' } },
      { src: 'media/images/tuxun/guess-11m.png',
        caption: {
          zh: '这一回合只差 11 m，第一次单回合满分。',
          en: 'One round off by 11 m. My first perfect round.' } }
    ] },

    { type: 'heading', text: { zh: '退出', en: 'Stepping away' } },
    { type: 'text', text: {
      zh: '25年初被 AI 按着打，知道自己技不如AI，再加上在备考托福，就干脆退出了。\n\n' +
          '最近又开始打了，想试着逆天改命。',
      en: 'In early 2025 AI crushed me at this. I knew I was outmatched, and TOEFL prep was coming, so I quit.\n\n' +
          'Lately I have started playing again. Trying to reverse the verdict.' } }
  ]
});
