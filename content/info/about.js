/* content/info/about.js — 关于线 */
defineStation({
  id: 'about',
  mapLabel: { zh: '关于', en: 'About' },
  title:    { zh: '关于', en: 'About' },
  subtitle: { zh: '自我介绍', en: 'Longer than a résumé, shorter than a memoir.' },
  blocks: [
    { type: 'text', text: { zh: '你好，我是雷鸿岳，英文名Bob，重庆市育才中学校的高三学生，我做过很多奇奇怪怪的项目，有过很多奇奇怪怪的爱好。',
                            en: 'Hi, I am Hongyue Lei, or Bob, a senior at Chongqing Yucai Secondary School. I have built a lot of odd little projects and picked up a lot of odd little hobbies.' } },
    { type: 'text', text: { zh: '我会因为看了太多 meme 突发奇想做耄耋和石墩子主题的 Typora 主题，会把乐高套件剩下的积木重新拼搭出一个新奇的小东西，会在机器人比赛的代码里埋下我是最帅的人的彩蛋，会在 HiMCM 论文的结尾感谢一台咖啡机对我们的贡献，会学一门第二外语高瓦雷利亚语，一门只会在小说和幻想的世界里出现的外语。',
                            en: 'After seeing one meme too many, I made Typora themes on a whim — one named after Maodie, a famous Chinese cat who stars in countless memes, and another after a stone dun. I rebuild the leftover pieces of finished Lego sets into something new. I hid an easter egg in my robotics competition code declaring myself the most handsome person alive. I thanked a coffee machine in the acknowledgments of our HiMCM paper for its contribution. And I am learning High Valyrian as a second foreign language — a language that exists only in novels and fantasy worlds.' } },
    { type: 'text', text: { zh: '接下来，我想去一个能把这些爱好都算数的地方。继续写能有用的工具，继续开源，继续在每一份作品里留一个彩蛋。',
                            en: 'Next, I want to go somewhere that counts these hobbies as real work. I will keep writing useful tools, keep open-sourcing them, and keep leaving an easter egg in everything I make.' } },
    { type: 'gallery', images: [ { src: 'media/images/about/Maodie_in_typora.png',
        caption: { zh: '耄耋Typora主题在主题商店里，因为一些我也不知道的原因，它似乎被下架了', en: 'Maodie Typora theme in the theme store，for some reason that I don’t know, it seems to be unavailable' } } ] },
    { type: 'heading', text: { zh: '一些事实', en: 'Facts' } },
    { type: 'meta', items: [
      { k: { zh: '所在地', en: 'Based in' }, v: { zh: '重庆，中国', en: 'Chongqing, China' } },
      { k: { zh: '在读', en: 'Studying' },   v: { zh: '重庆市育才中学校 · 高三', en: 'Chongqing Yucai Secondary School · Grade 12' } },
      { k: { zh: '常用工具', en: 'Tools' },   v: 'Python · Arduino · CSS · JavaScript' },
      { k: { zh: '语言', en: 'Languages' },   v: { zh: '中文 · 英语 · 高瓦雷利亚语', en: 'Chinese · English · High Valyrian' } } ] },
    { type: 'heading', text: { zh: '最近沉迷', en: 'Currently into' } },
    { type: 'list', items: [
      { zh: '图寻：你怎么知道我最高来到重庆市前十？', en: 'Tuxun, the Chinese version of GeoGuessr: how did you know I once ranked top 10 in Chongqing?' },
      { zh: '个人网站：这个地铁主题的新版个人网站，是源自于我第一个解锁全成就的Steam游戏《Mini Metro》', en: 'This site: the metro theme of my new personal website comes from Mini Metro, the first Steam game where I unlocked every achievement.' },
      { zh: '备考SAT：开玩笑，谁会喜欢一直考SAT？', en: 'SAT prep: kidding — who actually enjoys taking the SAT over and over?' } ] }
  ]
});
