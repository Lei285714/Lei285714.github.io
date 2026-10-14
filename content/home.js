/* content/home.js — 中央站浮层 / Central station card（首页右下角那张卡） */
defineStation({
  id: 'home',
  title: { zh: '中央站', en: 'Central Station' },
  blocks: [
    { type: 'hero',
      kicker: { zh: '雷鸿岳个人网站 · 作品集', en: 'Homepage · Portfolio' },
      name:   { zh: '你好', en: 'Welcome' },
      text: { zh: '学术线向上，生活线向下，<strong>作品集直快线</strong>笔直向右——它跨线直通，只停我的作品集。',
              en: 'Academic runs up, Life runs down, and the <strong>Portfolio Express</strong> runs straight right — a through-service that stops only at my portfolio.' } },
    { type: 'jump', to: 'express', label: { zh: '搭直快线看作品集', en: 'Take the Express to the portfolio' } },
    { type: 'text', text: {
        zh: '菱形是换乘站，表示这个项目同时挂在几条线上。',
        en: 'A diamond marks an interchange — that project sits on more than one line.' } },
    { type: 'legend' }
  ]
});
