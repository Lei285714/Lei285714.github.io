/* content/info/blog.js — 博客线
   ── 重要：文章正文不跟界面语言切换 ──────────────────────────
   有些文章用中文写，有些用英文写，切到 English 时不应该被"翻译"掉。
   所以文章的标题 / 摘要 / 正文都写成普通字符串，写什么显示什么。
   在每篇上写 lang: 'zh' 或 'en'，界面语言和它不一致时会自动加一个语言角标。
   （只有站点标题、界面文字这类固定文案才用 { zh, en } 双语对象。）

   加一篇文章 = 在 items 最前面复制一条。tags 会自动进入标签索引。
   ========================================================================== */

defineStation({
  id: 'blog',
  mapLabel: { zh: '博客', en: 'Journal' },
  title:    { zh: '博客', en: 'Journal' },
  subtitle: { zh: '写作困难症患者治疗中',
              en: 'Commentarios mirabiles sane animo concepi. Hos desidiae meae magnitudo nunc exarare non sinit, quare postea scribam.' },

  blocks: [
    { type: 'posts', items: [

      { date: '2026-08-19', lang: 'zh',
        title:   '把个人网站做成一张地铁图',
        summary: '我的第一个个人博客',
        tags: [{ zh: '设计', en: 'Design' }, { zh: '前端', en: 'Front-end' }, 'CSS'],
        blocks: [
          { type: 'text', text: '大家好，这应该是我写的第一份个人博客，我有一点写作困难症，所以应该不会怎么更新。这个个人博客的地铁图样式，灵感来自于我在steam上第一个取得全成就的游戏《Mini metro》。欢迎浏览，祝各位生活愉快' },
        ] },
    ] }
  ]
});
