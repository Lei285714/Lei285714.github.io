/* content/projects/charity.js — 生活线：公益 */
defineStation({
  id: 'charity',
  mapLabel: { zh: '公益', en: 'Giving' },
  title:    { zh: '公益', en: 'Giving' },
  subtitle: {
    zh: '随手做的小事情',
    en: 'Small things, done when they come up.' },
  date: '2024 – 2026',
  tags: [
    { zh: '社区项目', en: 'Community' },
    { zh: '开源', en: 'Open source' } ],
  blocks: [
    { type: 'heading', text: { zh: '捐积分', en: 'Donating points' } },
    { type: 'text', text: {
      zh: 'Edge 浏览器搜索会累积积分，可以兑换。我把它持续捐给 CARE——一个 1945 年成立、做全球减贫的组织。\n\n' +
          '累计 90 美元以上。数额不大，但为什么不呢。',
      en: 'Searching in the Edge browser builds up redeemable points. I keep donating them to CARE, a global anti-poverty organization founded in 1945.\n\n' +
          'Over $90 so far. Not a large sum. Why not.' } },

    { type: 'image', src: 'media/images/charity/edge-donation.png',
      caption: {
        zh: 'Edge 积分捐给 CARE 的徽章。已捐 92,000 分，下一档 150,000。',
        en: 'Edge Rewards badges for giving points to CARE. 92,000 points donated, next badge at 150,000.'
      } },

    { type: 'heading', text: { zh: '新浪云抢救', en: 'Sina cloud rescue' } },
    { type: 'text', text: {
      zh: '2026 年 9 月，新浪云网盘关闭，几百 TB 资料没人下载备份。互联网档案馆发起抢救，我和很多人一起把文件往 archive.org 上搬。\n\n' +
          '我备份了其中一百多项。中途有文件一直保存失败，隔 2 秒、4 秒、8 秒 重试到 256 秒。\n\n' +
          '不知道那些文件是什么。可能是一段早就没人记得的录像。人总是要等到失去了才觉得珍贵，而未知本身也是意义的一种。',
      en: 'In September 2026 Sina’s cloud drive shut down, leaving hundreds of terabytes with no one to download them. The Internet Archive put out a call. Like many others, I hauled files over to archive.org.\n\n' +
          'I backed up a little over a hundred items. Some kept failing to save — retrying every 2 seconds, 4 seconds, 8 seconds, up to 256.\n\n' +
          'I still do not know what those files were. Maybe some old recording no one remembers. People tend to find things precious only after they are gone, and the unknown is its own kind of meaning.' } }
  ]
});
