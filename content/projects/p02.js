/* content/projects/p02.js — 生活线：影像 */
defineStation({
  id: 'p02',
  mapLabel: { zh: '影像', en: 'Photography' },
  title:    { zh: '影像', en: 'Photography' },
  subtitle: {
    zh: '大部分是走路的时候拍的。',
    en: 'Mostly taken while walking.' },
  date: '2024 – 2026',
  tags: [
    { zh: '摄影', en: 'Photography' },
    { zh: '城市', en: 'Cities' } ],
  blocks: [

    { type: 'heading', text: { zh: '零件', en: 'Parts' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/p02/phone-exchange-1.jpg',
          caption: {
            zh: '电话交换机的零件。',
            en: 'Parts of a telephone exchange.' } } ],
      [ { type: 'image', src: 'media/images/p02/phone-exchange-2.jpg',
          caption: {
            zh: '摄于澳门通信博物馆',
            en: 'Macao Communications Museum.' } } ]
    ] },
    { type: 'text', text: {
      zh: '完整电话交换机上的零件，数千个零件累加在一起的暴力美学',
      en: 'Parts of a complete telephone exchange. Thousands of them stacked together — a kind of brutal beauty.' } },

    { type: 'heading', text: { zh: '在路上', en: 'On the road' } },
    { type: 'gallery', cols: 3, ratio: '4/3', fit: 'contain', bg: 'var(--c-bg-2)', images: [
      { src: 'media/images/p02/beijing-eave.jpg',
        caption: { zh: '北京古建的一个角。', en: 'A corner of old architecture in Beijing.' } },
      { src: 'media/images/p02/kaifeng-tower.jpg',
        caption: { zh: '开封钟楼。', en: 'Bell Tower, Kaifeng.' } },
      { src: 'media/images/p02/twin-trees.jpg',
        caption: { zh: '连体树，很有 2000 年代的感觉。', en: 'Conjoined trees. Very 2000s.' } },
      { src: 'media/images/p02/mcdonalds-night-1.jpg',
        caption: { zh: '晚上麦当劳招牌。', en: 'A McDonald’s sign at night.' } },
      { src: 'media/images/p02/mcdonalds-night-2.jpg',
        caption: { zh: '同一个招牌，另一次。', en: 'The same sign, another night.' } }
    ] },

    { type: 'heading', text: { zh: '天空', en: 'Sky' } },
    { type: 'gallery', cols: 3, ratio: '4/3', fit: 'contain', bg: 'var(--c-bg-2)', images: [
      { src: 'media/images/p02/sunrise.jpg',
        caption: { zh: '日出。', en: 'Sunrise.' } },
      { src: 'media/images/p02/chongqing-sunset-1.jpg',
        caption: { zh: '重庆的落日。', en: 'Sunset, Chongqing.' } },
      { src: 'media/images/p02/chongqing-sunset-2.jpg',
        caption: { zh: '又一次。', en: 'Again.' } },
      { src: 'media/images/p02/train-dusk.jpg',
        caption: { zh: '火车路过的不知名地方的晚霞。', en: 'Dusk somewhere the train passed through.' } },
      { src: 'media/images/p02/plane-moon.jpg',
        caption: {
          zh: '飞机上的赏月',
          en: 'Moon-watching from a plane.' } },
      { src: 'media/images/p02/plane-rainbow-shadow.jpg',
        caption: {
          zh: '机窗外的彩虹，彩虹里是飞机自己的影子。',
          en: 'A rainbow outside the plane window, with the plane’s own shadow inside it.' } }
    ] },

    { type: 'heading', text: { zh: '界限', en: 'Borders' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/p02/hongkong-station.jpg',
          caption: {
            zh: '香港火车站内景',
            en: 'Inside Hong Kong station.' } } ],
      [ { type: 'image', src: 'media/images/p02/zhuhai-macau-sky.jpg',
          caption: {
            zh: '珠海站，澳门侧的天空。',
            en: 'Zhuhai station, sky on the Macao side.' } } ]
    ] },
    { type: 'text', text: {
      zh: '一个是香港火车站，一个是珠海站往澳门那边的天空。两张照片之间隔着口岸、海关、通行证。\n\n' +
          '可是天是一样的天。云不认得边界，风也不认得。大地本来没有界限，那些线是人画上去的，而人又是会搬家、会通婚、会互相听歌的。',
      en: 'One is inside Hong Kong station. The other is the sky over the Macao side of Zhuhai station. Between the two photos stand a port, a customs hall, a travel permit.\n\n' +
          'The sky is the same sky. Clouds do not recognize borders. Neither does wind. The land itself has no lines on it; people drew those, and people also move, marry, and listen to each other’s songs.' } }
  ]
});
