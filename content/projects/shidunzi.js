/* content/projects/shidunzi.js — 石墩子 / Shidunzi
   ──────────────────────────────────────────────────────────────
   直快线终点站。尺度：路边的一个墩子。
   ────────────────────────────────────────────────────────────── */
defineStation({
  id: 'shidunzi',
  mapLabel: { zh: '石墩子', en: 'Shidunzi' },
  title: {
    zh: '石墩子',
    en: 'Shidunzi' },
  subtitle: {
    zh: '石墩子是路边摆着的石头，拦车用，给人坐。这座城市里大概没有比它更不被看的东西了。',
    en: 'A shidunzi is a stone at the roadside — it stops cars, and it is for sitting on. Nothing in this city is looked at less.' },
  date: '2026',
  tags: [
    { zh: '设计', en: 'Design' },
    { zh: '前端', en: 'Front-end' },
    { zh: '交互设计', en: 'Interaction design' },
    { zh: '城市', en: 'Cities' },
    { zh: '开源', en: 'Open source' },
    { zh: '自学', en: 'Self-study' },
    'CSS' ],

  blocks: [

    /* ── 开场 ─────────────────────────────────────────────── */
    { type: 'image', width: 'bleed',
      src: 'media/images/shidunzi/hero.png',
      ratio: '21/9', fit: 'cover',
      caption: {
        zh: '石墩子主题下的 Typora。右侧滚动条上立着石像墩，左下角侧栏底部是娘化墩。',
        en: 'Typora under the Shidunzi theme. The statue stands on the scrollbar at right; the anthropomorphized bollard walks the sidebar’s bottom edge, lower left.' } },

    { type: 'meta', items: [
      { k: { zh: '角色', en: 'Role' },
        v: { zh: '设计与开发，独立完成',
             en: 'Design and development, solo.' } },
      { k: { zh: '技术', en: 'Tech' }, v: 'CSS · CodeMirror · MathJax · Mermaid' },
      { k: { zh: '状态', en: 'Status' },
        v: { zh: '已开源，代码 MIT',
             en: 'Open source, MIT.' } }
    ] },

    /* ── 一、起点 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '一个专门看石墩子的贴吧',
                                en: 'A Forum for Stone Bollards' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/shidunzi/duns-source.jpg',
          caption: {
            zh: '主题里用到的几座墩子。',
            en: 'The bollards that went into the theme.' } } ],
      [ { type: 'text', text: {
          zh: '石埻子吧是百度贴吧（类似于Reddit）上的一个吧。名字里的「埻」是错别字。\n\n' +
              '吧里的人做的事很简单：在街上走，看见一个石墩子，拍下来，起个名，发上去。\n\n' +
              '这个项目的起点没有什么高尚的部分，只是想让这些可爱的东西出现在我每天都会看的地方。',
          en: 'Shidunzi Ba is a forum on Baidu Tieba (something like Reddit). One character in its name is a typo.\n\n' +
              'What members do is simple: walk a street, spot a bollard, photograph it, name it, post it.\n\n' +
              'Nothing noble about where this started. I only wanted these lovable objects in a place I look at every day.' } } ]
    ] },

    /* ── 二、为什么是主题 ─────────────────────────────────── */
    { type: 'heading', text: { zh: '为什么是一个 Typora 主题',
                                en: 'Why a Typora Theme' } },
    { type: 'text', text: {
      zh: '我经常在 Typora 里写东西，一个 typora 主题就是一个 CSS 文件。这是我写的第二个主题。第一个是耄耋，浅色的，在这一页的最后。',
      en: 'I write in Typora often; a Typora theme is a single CSS file. This is the second I have written. The first is Maodie, the light one, at the end of this page.'
    } },

    /* ── 三、配色 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '十三个颜色', en: 'Thirteen Colors' } },
    { type: 'image', src: 'media/images/shidunzi/palette.png',
      caption: {
        zh: '十三个颜色：十个主色加三个功能色。',
        en: 'Thirteen colors: ten primaries and three functional colors.' } },

    { type: 'heading', level: 3, text: { zh: '两档石青', en: 'Two Grades of Azurite' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/shidunzi/code-highlight.png',
          caption: {
            zh: '三青做关键字，石绿做函数名，石黄做字符串。',
            en: 'Azurite for keywords, malachite for function names, orpiment for strings.' } } ],
      [ { type: 'text', text: {
          zh: '强调色用了两档石青。',
          en: 'The accent colors are two grades of azurite.' } } ]
    ] },

    /* ── 四、特异度 ───────────────────────────────────────── */
    { type: 'heading', text: { zh: '写完了，但一行都没生效',
                                en: 'Written, Not One Line Took Effect' } },
    { type: 'text', text: {
      zh: '配色表写完，保存，重启。代码块里的颜色一个都没变。\n\n' +
          '不是写错了，是 Typora 的编辑器用了一套默认配色。这种 bug 不报错：规则确实在样式表里，只是从来没有被应用过。\n\n' +
          '最后的做法是加上双前缀，<code>.cm-s-inner</code> 和 <code>.cm-s-typora-default</code> 各写一遍。',
      en: 'Palette written, saved, restarted. Not one color in the code blocks had changed.\n\n' +
          'Nothing was written wrong — Typora’s editor carries its own default scheme. This kind of bug fails silently: the rules were in the stylesheet, never applied.\n\n' +
          'The fix was double-prefixing — everything written once under <code>.cm-s-inner</code> and once under <code>.cm-s-typora-default</code>.'
    } },
    { type: 'image', width: 'wide', src: 'media/images/shidunzi/highlight-before-after.png',
      caption: {
        zh: '二十七个 token 类全部加上双前缀之后。',
        en: 'All twenty-seven token classes, double-prefixed.' } },

    /* ── 五、两座墩子 ─────────────────────────────────────── */
    { type: 'heading', text: { zh: '两座墩子', en: 'Two Bollards' } },
    { type: 'steps', color: 'var(--c-express)', cols: [1.25, 1],
      ratio: '3/2', fit: 'contain', bg: 'var(--c-bg-2)', items: [

      { src: 'media/images/shidunzi/sidebar-dun.png',
        label: { zh: '让一座墩子在侧栏底部走来走去',
                 en: 'A bollard pacing the bottom of the sidebar' },
        text: {
          zh: '娘化墩沿侧栏底部走，24 秒一个来回。',
          en: 'It walks the sidebar’s bottom edge, one round trip every 24 seconds.' } },

      { src: 'media/images/shidunzi/scrollbar-statue.png',
        label: { zh: '把石像立在滚动条上',
                 en: 'A statue on the scrollbar' },
        text: {
          zh: '石像墩立在主滚动条的 thumb 上。',
          en: 'The statue stands on the main scrollbar’s thumb.' } },

      { label: { zh: '按住会跳，但只跳一半',
                 en: 'Pressed, It Jumps — Halfway' },
        text: {
          zh: '按住侧栏，娘化墩会跳一下。纯 CSS 做不完整：<code>:active</code> 在抬手的瞬间就撤销了，所以只有长按才看得到完整的一次。',
          en: 'Press and hold the sidebar and it hops. Pure CSS cannot finish the job: <code>:active</code> ends the instant the finger lifts, so only a long press shows a complete hop.' } }
    ] },

    /* ── 六、编辑态 ───────────────────────────────────────── */
    { type: 'heading', text: { zh: '光标落在哪里，墩子就出现在哪里',
                                en: 'The Bollard Follows the Cursor' } },
    { type: 'text', text: {
      zh: '这一节全部是小东西，加起来大概占了整个样式表的三分之一。',
      en: 'Everything here is small; together, about a third of the stylesheet.'
    } },
    { type: 'gallery', cols: 2, ratio: '4/3', fit: 'contain', bg: 'var(--c-bg-2)', images: [
      { src: 'media/images/shidunzi/heading-edit.png',
        caption: { zh: '标题编辑态的层级墩，H1 与 H6。',
                   en: 'Heading markers in edit mode, H1 and H6.' } },
      { src: 'media/images/shidunzi/list-markers.png',
        caption: { zh: '无序列表六层墩子，第七层之后退回原生 disc。',
                   en: 'Six levels of bollard bullets; past the seventh it falls back to the native disc.' } },
      { src: 'media/images/shidunzi/math-edit.png',
        caption: { zh: '公式编辑区的底色。',
                   en: 'The background of the formula-editing area.' } }
    ] },

    /* ── 七、局限 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '局限', en: 'Limitations' } },
    { type: 'list', items: [
      { zh: '<code>::-webkit-scrollbar</code> 是非标准前缀，只在 Chromium 内核的 Typora 上成立。换一个渲染引擎，石像就不在了。',
        en: '<code>::-webkit-scrollbar</code> is a nonstandard prefix; it holds only on Chromium-based Typora. Change engines and the statue is gone.' },
      { zh: '为了放下石像，主滚动条轨道宽 40px，是正常滚动条的五倍。这是一个我知道并且接受的代价。',
        en: 'To seat the statue, the scrollbar track is 40 px — five times normal. A cost I know and accept.' },
      { zh: '十四张图片素材来自石埻子吧网友的发帖，著作权属于原作者，我未取得授权。仓库的 README 与 LICENSE 里已经写明它们不在 MIT 范围内，并留了撤下的联系方式。',
        en: 'The fourteen images come from members’ forum posts; copyright stays with their authors, and I never obtained permission. The README and LICENSE place them outside the MIT grant, with contact information for takedown.' },
    ] },

    /* ── 九、耄耋 ─────────────────────────────────────────── */
    { type: 'heading', text: { zh: '孪生兄弟：耄耋', en: 'The Twin: Maodie' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/shidunzi/maodie.png',
          caption: { zh: '耄耋：奶油底、深红棕字、赤金。',
                     en: 'Maodie: cream base, dark red-brown text, gilt.' } } ],
      [ { type: 'text', text: {
          zh: '耄耋是第一个我制作的主题，两个主题共用同一套骨架，五十五节的分节几乎一样，换掉的是配色、图片等。',
          en: 'Maodie was my first theme. The two share one skeleton — the fifty-five sections break down almost identically — with the palette and images swapped.' } } ]
    ] },

    { type: 'links', items: [
      { label: { zh: '石墩子 · 仓库', en: 'Shidunzi · repository' },
        url: 'https://github.com/Lei285714/Shidunzi-Typora-theme', note: 'GitHub' },
      { label: { zh: '耄耋 · 仓库', en: 'Maodie · repository' },
        url: 'https://github.com/Lei285714/Maodie-Typora-theme', note: 'GitHub' }
    ] }
  ]
});
