/* content/projects/oss.js — 换乘站：GitHub 开源项目合集 */
defineStation({
  id: 'oss',
  mapLabel: { zh: '开源', en: 'Open source' },
  title:    { zh: 'GitHub 开源', en: 'Open Source on GitHub' },
  subtitle: {
    zh: '折腾出来的小工具，能用的都放出去。',
    en: 'Small tools made from tinkering. Whatever works goes out.'
  },
  date: '2024 – 2026',
  tags: [
    { zh: '开源', en: 'Open source' },
    { zh: '自学', en: 'Self-study' },
    'Python' ],
  blocks: [
    { type: 'meta', items: [
      { k: { zh: '平台', en: 'Platform' }, v: 'GitHub · Lei285714' },
      { k: { zh: '许可', en: 'License' }, v: 'MIT' }
    ] },

    { type: 'text', text: {
      zh: '这一站把散在几个仓库里的东西收在一起。课表工具、学科资料、一个识别模型、一套写作 skill，还有两套 Typora 主题。',
      en: 'This stop gathers what sits in several repositories. A schedule tool, course notes, a recognition model, a set of writing skills, and two Typora themes.'
    } },

    { type: 'heading', text: { zh: '课表编辑器', en: 'Schedule editor' } },
    { type: 'text', text: {
      zh: '学校把课表发给学生时要去掉教师姓名。手改太慢，最初写了个 Python 脚本批量去姓名、删指定课程，高一到高二每周大约花半小时维护。\n\n' +
          '后来长成了桌面小工具 schedule-redactor。按学科类型保留或剔除课程，长课程名有保护词防止误伤，能认出只写了姓名的晚自习格子，中英界面可以切。填的是学校里每周都会用到的那点事。',
      en: 'Schedules sent to students have to drop teacher names. Editing by hand is slow, so I started with a Python script that stripped names in bulk and removed chosen courses, about half an hour a week through Grades 10 and 11.\n\n' +
          'It later grew into a small desktop tool, schedule-redactor. Keep or drop courses by type, protect long course names from accidental cuts, recognize evening-study cells that hold only a name, and switch the interface between Chinese and English. It fills a need that shows up every week at school.'
    } },

    { type: 'heading', text: { zh: 'AP 学习资料', en: 'AP study material' } },
    { type: 'text', text: {
      zh: '高二做了统计、环境科学、物理 C 电磁三门的中文资料，发在 GitHub 上。统计和环科是思维导图，电磁是按公式表顺序整理的复习提纲，都留了可编辑的源文件。\n\n' +
          '高三还在做文学与写作、网络安全、微观经济。给修这些课的人用，也逼自己把结构画清楚。考纲会变，仓库里写明了按 2025 到 2026 学年整理。',
      en: 'In Grade 11 I put Chinese study material for three APs on GitHub: statistics, environmental science, and Physics C E&M. Statistics and environmental science are mind maps, E&M is a review outline ordered by the formula sheet, and editable sources ship with each.\n\n' +
          'Grade 12 work covers Literature and Composition, Cybersecurity, and Microeconomics. Meant for anyone taking these courses, and a way to force my own structure to be clear. The syllabus moves, so the repos note they are arranged for the 2025 to 2026 school year.'
    } },

    { type: 'heading', text: { zh: '非标准汉字识别', en: 'Non-standard character recognition' } },
    { type: 'text', text: {
      zh: 'Generation AI 项目留下的模型权重放在 nonstandard-chinese-stroke-ocr。做法是把汉字拆成横竖撇捺折这些笔画，先预测笔画序列，再在词典里还原成标准字。字形歪一点、笔画粘一点，也还能认出来，甚至能猜回本来该是哪个字。\n\n' +
          '方法和底子来自复旦大学开源的笔画级分解工作，我用非规范手写数据集重新训练，验证到不规范手写这一侧。原论文和出处都写在仓库里。',
      en: 'Model weights from a Generation AI project live in nonstandard-chinese-stroke-ocr. The idea is to split a character into strokes, horizontal, vertical, throw, press, and turn, predict the stroke sequence, then restore a standard character from a dictionary. Slightly deformed shapes and stuck strokes can still be read, and the right character can often be guessed back.\n\n' +
          'The method and base code come from Fudan University’s open stroke-level decomposition work. I retrained on a non-standard handwriting set and checked it on that side. The original paper and credit are in the repository.'
    } },

    { type: 'heading', text: { zh: 'John Locke 写作 skill', en: 'John Locke essay skills' } },
    { type: 'text', text: {
      zh: 'john-locke-essay-skills 是给 John Locke 论文比赛用的一组 skill。把往届入围文章里的判断方法拆出来，做成带检查点的流程，从磨论点、排结构、核证据，到起稿和对照评分标准审一遍，每一步都停下来给人看。\n\n' +
          '放出来的是历史和经济两类。写出来的任何东西都要人自己判断，仓库里的免责声明写得很清楚。',
      en: 'john-locke-essay-skills is a set of skills for the John Locke essay competition. Judgment methods distilled from past placed essays become a checkpointed flow, from sharpening the thesis and laying out the argument, to checking evidence, drafting, and auditing against the marking criteria, pausing at every step for a person to look.\n\n' +
          'What is out covers History and Economics. Whatever comes out still needs human judgment, and the repository states that plainly.'
    } },

    { type: 'heading', text: { zh: '两套 Typora 主题', en: 'Two Typora themes' } },
    { type: 'text', text: {
      zh: '耄耋与石墩子两套主题写得最长，故事都在「<a href="#/life/shidunzi">石墩子</a>」那一站。仓库见下。',
      en: 'The Maodie and Shidunzi themes took the longest to write. Their story sits at the <a href="#/life/shidunzi">Shidunzi</a> stop. Repositories below.'
    } },

    { type: 'heading', text: { zh: '收录与下架', en: 'Listed and unlisted' } },
    { type: 'text', text: {
      zh: '耄耋主题被 Typora 官方主题页收录过，五天后又被下架。发过邮件、提过 pull request 问原因，都没有回复。\n\n' +
          '下架原因我到现在也不知道。',
      en: 'The Maodie theme was listed on Typora’s official theme page, then unlisted five days later. I sent mail and opened a pull request asking why. No reply either way.\n\n' +
          'I still do not know the reason.'
    } },

    { type: 'heading', text: { zh: '在做的项目', en: 'Projects in progress' } },
    { type: 'text', text: {
      zh: '两件手上还在弄的。一个是这个个人网站，整站是一张地铁图，作品集、学术和生活串在一起。另一个是 padink，把 Windows 精密触控板当成绝对定位手写板用的 PDF 批注原型，触控板上划定区域映射到屏幕，笔迹以标准 PDF Ink 注记写回文件，另有高亮和打字批注。padink 仓库还没公开。',
      en: 'Two things still in hand. One is this site, the whole thing a metro map linking portfolio, academic, and life. The other is padink, a PDF annotation prototype that turns a Windows precision touchpad into an absolute-positioned writing tablet. Ink goes back into the file as standard PDF Ink annotations, with highlight and typed notes as well. The padink repository is not public yet.'
    } },

    { type: 'links', items: [
      { label: { zh: '耄耋主题', en: 'Maodie theme' },
        url: 'https://github.com/Lei285714/Maodie-Typora-theme',
        note: 'Typora' },
      { label: { zh: '石墩子主题', en: 'Shidunzi theme' },
        url: 'https://github.com/Lei285714/Shidunzi-Typora-theme',
        note: 'Typora' },
      { label: { zh: 'AP 统计 · 环科 · 电磁资料', en: 'AP Statistics · ES · Physics C E&M notes' },
        url: 'https://github.com/Lei285714/AP-statistics-ES-PhysicsCE-M-mindmap',
        note: 'MIT' },
      { label: { zh: '课表编辑器', en: 'Schedule editor' },
        url: 'https://github.com/Lei285714/schedule-redactor',
        note: 'Python' },
      { label: { zh: '非标准汉字识别', en: 'Non-standard character recognition' },
        url: 'https://github.com/Lei285714/nonstandard-chinese-stroke-ocr',
        note: 'Generation AI' },
      { label: { zh: 'John Locke 写作 skill', en: 'John Locke essay skills' },
        url: 'https://github.com/Lei285714/john-locke-essay-skills',
        note: 'John Locke' }
    ] }
  ]
});
