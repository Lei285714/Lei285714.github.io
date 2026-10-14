/* content/projects/eraser.js — 换乘站：智能防偷擦黑板擦 */
defineStation({
  id: 'eraser',
  mapLabel: { zh: '黑板擦', en: 'Eraser' },
  title:    { zh: '智能防偷擦黑板擦', en: 'The Eraser That Refuses to Erase' },
  subtitle: {
    zh: '黑板上贴一块磁铁，刷子认出来，绒布就自己缩回去。',
    en: 'A magnet on the board. The eraser recognizes it, and the felt pulls itself back.'
  },
  date: '2026',
  tags: [
    { zh: '硬件', en: 'Hardware' },
    { zh: '机器人', en: 'Robotics' } ],
  blocks: [
    { type: 'meta', items: [
      { k: { zh: '场合', en: 'Setting' }, v: { zh: 'AP 深度研究课', en: 'AP in-depth study course' } },
      { k: { zh: '学科', en: 'Subjects' }, v: { zh: 'AP 力学 · AP 电磁', en: 'AP Mechanics · AP E&M' } },
      { k: { zh: '做法', en: 'Approach' }, v: { zh: '磁铁标记 + 霍尔传感 + 电磁铁 + 弹簧绒布', en: 'Magnet marker, Hall sensing, electromagnet, sprung felt' } },
      { k: { zh: '时间', en: 'Time' }, v: '2026' }
    ] },

    { type: 'heading', text: { zh: '从哪来的', en: 'Where it came from' } },
    { type: 'text', text: {
      zh: '学校开了一门 AP 深度研究课，要求把学过的一门 AP 往深处再挖，做个小发明。这门课和 AP Research 是两回事。\n\n' +
          '灵感来自黑板上偷偷写的「某某喜欢某某」。黑板既是教学媒介，也是公共留言板，老师写在角落的作业会被值日生顺手擦掉，同学之间的留言也会被人偷偷改。要是擦的时候能把该留下的留下、该收起来的收起来，就挺好玩。',
      en: 'The school ran an AP in-depth study course, asking us to dig deeper into one AP we had taken and build a small invention. This course is separate from AP Research.\n\n' +
          'The idea came from the 「so-and-so likes so-and-so」 notes people sneak onto the board. A blackboard is both a teaching surface and a public message wall. Homework left in a corner gets wiped by the next person on duty, and notes between classmates get quietly altered. If the eraser could leave alone what should stay and retract what should go, that would be fun.'
    } },

    { type: 'heading', text: { zh: '先看别人怎么做', en: 'What else is out there' } },
    { type: 'text', text: {
      zh: '调研下来有两类相关产品。智能交互黑板要整块换掉黑板，成本高，还得靠电。带定位的电子粉笔要改造书写工具，再配智能板面。\n\n' +
          '两边都动的是书写介质或书写工具。我只想改擦除工具这一头，黑板和粉笔都留着。',
      en: 'Two families of related products came up. Interactive smart boards replace the whole blackboard, cost a lot, and need power. Locating electronic chalk rebuilds the writing tool and needs a matching smart surface.\n\n' +
          'Both sides touch the writing medium or the writing tool. I only wanted to change the eraser end, leaving the board and the chalk alone.'
    } },

    { type: 'heading', text: { zh: '三个问题', en: 'Three questions' } },
    { type: 'list', items: [
      { zh: '怎么让黑板擦认出受保护的小块区域。', en: 'How can the eraser recognize a small protected region?' },
      { zh: '认出来之后，用什么动作让擦除失效。', en: 'Once recognized, what minimal action disables the wiping?' },
      { zh: '这个动作能不能在一次挥手里完成。', en: 'Can that action finish within a single hand stroke?' }
    ] },

    { type: 'heading', text: { zh: '怎么做的', en: 'How it works' } },
    { type: 'text', text: {
      zh: '隐藏磁铁贴在黑板表面，就是受保护区域的标记。黑板擦内部有一枚霍尔传感器 (Hall sensor)，正下方是带铁芯的线圈，绒布粘在铁板上，由弹簧顶着贴住黑板。\n\n' +
          '平时绒布贴着黑板，正常擦写。擦头靠近磁铁，霍尔读数超过阈值，线圈通电，铁芯把铁板连绒布一起吸起几毫米。绒布离开黑板，只剩塑料外壳的突起碰到板面，擦除就失效了。离开磁场，弹簧把绒布拉回去。\n\n' +
          '磁铁可以自己买，条形的护住一行，圆点的锁住一处，组合起来能圈出任意一块。',
      en: 'A hidden magnet stuck on the board marks the protected region. Inside the eraser sits a Hall sensor, a coil with an iron core right under it, and felt glued to an iron plate, held against the board by springs.\n\n' +
          'Normally the felt rides on the board and wipes as usual. Bring the head near the magnet and the Hall reading crosses the threshold, the coil energizes, and the core lifts the plate and felt by a few millimeters. The felt leaves the board, only the plastic shell touches it, and wiping fails. Off the magnet, the springs pull the felt back.\n\n' +
          'Magnets are off the shelf. A bar can guard a whole line, a dot can lock one spot, and combinations can fence off any rectangle.'
    } },

    { type: 'image', src: 'media/images/eraser/structure.png',
      alt: { zh: '黑板擦内部结构剖面' },
      caption: {
        zh: '侧向剖面。绒布粘在铁板上，线圈通电把整片衔铁拉起约 3 毫米。',
        en: 'Side section. The felt sits on the iron plate, and the coil lifts the armature about 3 mm.'
      },
      width: 'wide' },

    { type: 'heading', text: { zh: '一键归零', en: 'One-touch zeroing' } },
    { type: 'text', text: {
      zh: '不同磁铁的强度和贴附距离不一样，环境里还有地磁。擦头贴近磁标按一下归零键，固件记下当前磁场，把触发阈值定在基线之上、信号之下的位置。随便什么磁铁都能用，误触发也少。',
      en: 'Magnets differ in strength and standoff, and the earth field is always there. Press the zeroing key with the head on the marker, the firmware records the local field, and sets the trigger above the baseline and under the signal. Any magnet works, and false triggers drop.'
    } },

    { type: 'heading', text: { zh: '挥手之间', en: 'Within one stroke' } },
    { type: 'image', src: 'media/images/eraser/flow.png',
      alt: { zh: '四步触发流程' },
      caption: {
        zh: '擦拭到脱离的四步。离开磁场后弹簧复位，恢复擦拭。',
        en: 'Four steps from wiping to retraction. Off the magnet the springs reset and wiping returns.'
      },
      width: 'wide' },

    { type: 'text', text: {
      zh: '电磁部分管三件事，怎么测、怎么吸、怎么快。霍尔效应 (Hall effect) 给感知，螺线管给吸力，RL 电路 (RL circuit) 的时间常数决定从通电到出力有多快。\n\n' +
          '算下来吸力大约是弹簧力的两倍，留有余量。时间常数约 1.25 毫秒，整个响应在 10 毫秒以内，比手的一次挥动短得多。',
      en: 'The electromagnetic side covers three things, sensing, pulling, and speed. The Hall effect does the sensing, a solenoid provides the pull, and the RL (resistor-inductor) time constant sets how fast force arrives after power-on.\n\n' +
          'The pull comes out about twice the spring force, with margin. The time constant is about 1.25 ms, the whole response stays under 10 ms, far shorter than one hand stroke.'
    } },

    { type: 'heading', text: { zh: '摩擦的那一头', en: 'The friction side' } },
    { type: 'split', ratio: [1, 1], align: 'center', cols: [
      [ { type: 'image', src: 'media/images/eraser/force.png',
          caption: {
            zh: '正常擦拭与电磁触发两种状态的受力。',
            en: 'Forces in normal wiping and in the triggered state.'
          } } ],
      [ { type: 'text', text: {
          zh: '绒布对黑板的动摩擦系数大约 0.5，塑料外壳大约 0.2。绒布抬起之后，手上的推力没变，真正去剥粉笔的力掉到原来的三分之一以下，擦除条件就不成立了。\n\n' +
              '整个方案不跟人的力气对抗，只是把接触面换掉。',
          en: 'Kinetic friction of felt on the board is about 0.5, plastic shell about 0.2. Once the felt lifts, the hand pushes just as hard, but the force that actually peels chalk falls under a third of before, and the wipe stops working.\n\n' +
              'The design never fights the hand. It only swaps the contact surface.'
        } } ]
    ] },

    { type: 'heading', text: { zh: '取舍', en: 'Trade-offs' } },
    { type: 'list', items: [
      { zh: '驱动放在中间结构简单，偏心摩擦容易让绒布单边翘起。四角弹簧受力均匀，功耗和体积上去。原型取四角弹簧加中央电磁铁。', en: 'A single central actuator is simple, but eccentric friction lifts one edge of the felt. Four corner springs spread the load, at the cost of power and size. The prototype takes corner springs with a central electromagnet.' },
      { zh: '单枚霍尔只能读磁场强弱，说不清擦头是否真的盖在保护区上。阵列能做二维定位，减少边缘误触发。原型先用单点，升级版再上阵列。', en: 'A single Hall element reads field strength only, and cannot tell whether the head truly covers the marker. An array enables 2D localization and fewer edge false triggers. The prototype stays single-point; the next version takes an array.' },
      { zh: '塑料突起还有残留摩擦，换成小滚轮可以再降一个数量级，代价是结构和隐蔽性。原型保留突起。', en: 'The plastic bumps still leave residual friction. Tiny rollers would drop it by another order of magnitude, at the cost of structure and stealth. The prototype keeps the bumps.' }
    ] },

    { type: 'heading', text: { zh: '还不够的地方', en: 'What is still missing' } },
    { type: 'text', text: {
      zh: '粉笔附着很松的时候，仍可能被塑料突起带走。外加强磁场会造成误触发。用久了绒布和突起磨损不一致，触发位移要重新校准。磁铁也得提前贴上去。\n\n' +
          '想过的改进有，加速度计只在擦过方向触发，蓝牙做授权擦除，NFC 标签替掉磁铁，再就是自校准和寿命预测。',
      en: 'Very loose chalk can still be dragged off by the plastic bumps. A strong external field can false-trigger the sensor. With wear, felt and bumps age unevenly and the trigger distance needs recalibration. The marker also has to be placed first.\n\n' +
          'Improvements on the list: an accelerometer that fires only on a wiping stroke, Bluetooth-authorized erasing, NFC tags instead of magnets, and self-calibration with life prediction.'
    } },

    { type: 'text', text: {
      zh: '没什么宏大的意义，就是一门课里做出来的一个小东西，自己觉得好玩。',
      en: 'No grand meaning here, just a small thing made for a class, which I find fun.'
    } }
  ]
});
