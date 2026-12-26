/* ==========================================================================
   blocks.js — 内容块渲染器 / Content block renderers
   每种块都独立、可选、可重排。内容文件里 blocks 数组的顺序 = 页面顺序。
   Every block type is independent, optional and reorderable.
   The order of the `blocks` array IS the order on the page.

   支持的 type：
     heading  text  quote  list  gallery  video  timeline  meta  links
     posts    embed  divider  spacer
   ========================================================================== */
(function (w) {
  'use strict';
  var S = w.Site;
  var esc = S.esc, rich = S.rich, t = S.t;

  var R = {};

  /* ---- 公共：宽度档位 ----
     width: 'wide'  跳出正文行宽，占满整个正文栏
     width: 'bleed' 再向左吃进沟槽、向右吃进页面内边距
     只在作品集版式（page--feature）下生效，普通站点写了也不会变形。 */
  function widthCls(b) {
    if (b.width === 'wide')  return ' blk--wide';
    if (b.width === 'bleed') return ' blk--bleed';
    return '';
  }

  /* ---- 公共：一张图 ----
     image / gallery / steps 共用它，改一处三处都变。
     im  单张图自己的字段：{ src, alt, caption, ratio, fit, focus, pad, bg, frame, span }
     ctx 上层块，用来给一整组图提供默认值：一排截图要对齐时，
         把 ratio 写在组上就行，不用每张都写一遍。                     */
  function pic(im, ctx) {
    if (!im || !im.src) return '';
    ctx = ctx || {};
    var ratio = im.ratio || ctx.ratio;
    var fit   = im.fit   || ctx.fit || 'cover';
    var focus = im.focus || ctx.focus;
    var pad   = (im.pad   !== undefined) ? im.pad   : ctx.pad;
    var bg    = im.bg    || ctx.bg;
    var frame = (im.frame !== undefined) ? im.frame : ctx.frame;
    var cap   = t(im.caption);

    var boxS = '';
    if (pad) boxS += 'padding:' + (+pad) + 'px;';
    if (bg)  boxS += 'background:' + bg + ';';
    var imgS = '';
    if (ratio) imgS += 'aspect-ratio:' + ratio + ';object-fit:' + fit + ';';
    if (focus) imgS += 'object-position:' + focus + ';';
    /* maxh：竖构图的图放进很宽的栏里会被拉得非常高，用它封顶。
       封顶之后按原比例缩，不变形。 */
    var mh = (im.maxh !== undefined) ? im.maxh : ctx.maxh;
    if (mh) {
      imgS += 'max-height:' + (+mh) + 'px;width:auto;max-width:100%;height:auto;';
      /* 图缩小了，框也要跟着缩，否则边框和底色会在图两侧留出一条带子。
         fit-content 让框贴着缩小后的图，再居中。 */
      boxS += 'width:fit-content;max-width:100%;margin-left:auto;margin-right:auto;';
    }
    var itemS = im.span ? 'grid-column:span ' + (+im.span) + ';' : '';

    return '<figure class="gal__item"' + (itemS ? ' style="' + esc(itemS) + '"' : '') + '>' +
      '<div class="img__box' + (frame === false ? ' is-bare' : '') + '"' +
        (boxS ? ' style="' + esc(boxS) + '"' : '') + '>' +
        '<img src="' + esc(im.src) + '" alt="' + esc(t(im.alt) || cap) + '" loading="lazy"' +
          (imgS ? ' style="' + esc(imgS) + '"' : '') + '>' +
      '</div>' +
      (cap ? '<figcaption>' + rich(cap) + '</figcaption>' : '') +
    '</figure>';
  }
  S.pic = pic;

  /* ---- 公共：播放器内核 ----
     R.video 和过程条里的视频格共用它，加一个视频源只要改这一处。 */
  function player(b) {
    if (b.youtube) {
      return '<iframe src="https://www.youtube.com/embed/' + esc(b.youtube) +
             '" title="video" allowfullscreen loading="lazy"></iframe>';
    }
    if (b.bilibili) {
      return '<iframe src="https://player.bilibili.com/player.html?bvid=' + esc(b.bilibili) +
             '&autoplay=0" title="video" allowfullscreen loading="lazy" scrolling="no"></iframe>';
    }
    var f = b.video || b.src;
    if (f) {
      /* loop 的片子默认静音自动播放，当动图用。
         但系统开了「减弱动态效果」时不自动播，改成给完整控件，
         由用户决定要不要动。 */
      var calm = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var mode = (b.loop && !calm)
        ? ' autoplay loop muted playsinline'
        : ' controls preload="metadata"';
      return '<video' + mode + (b.poster ? ' poster="' + esc(b.poster) + '"' : '') +
             '><source src="' + esc(f) + '"></video>';
    }
    if (b.url) {
      return '<iframe src="' + esc(b.url) + '" title="embed" allowfullscreen loading="lazy"></iframe>';
    }
    return '';
  }

  /* ---- 公共：一格媒体 ----
     给了 video / youtube / bilibili 就当视频渲染，否则当图。
     gallery 和 steps 都走它，所以过程条里某一步可以直接放一段录像，
     不必在下面另起一个视频块，破坏这一步的图文对应关系。 */
  function media(it, ctx) {
    if (!it) return '';
    if (!(it.video || it.youtube || it.bilibili || it.url)) return pic(it, ctx);
    ctx = ctx || {};
    var cap = t(it.caption);
    var r = it.ratio || ctx.ratio;
    return '<figure class="gal__item">' +
      '<div class="vbox"' + (r ? ' style="' + esc('--v-ratio:' + r + ';') + '"' : '') + '>' +
      player(it) + '</div>' +
      (cap ? '<figcaption>' + rich(cap) + '</figcaption>' : '') +
    '</figure>';
  }

  /* ---- heading ---- */
  R.heading = function (b) {
    var lv = b.level === 3 ? 3 : 2;
    return '<h' + lv + ' class="blk blk-heading' + (lv === 3 ? ' blk-heading--3' : '') +
           widthCls(b) + '">' + rich(t(b.text)) + '</h' + lv + '>';
  };

  /* ---- text ---- 可写成字符串、数组或 {zh:[],en:[]} */
  R.text = function (b) {
    var ps = S.paras(b.text !== undefined ? b.text : b.content);
    if (!ps.length) return '';
    return '<div class="blk blk-text' + widthCls(b) + '">' +
      ps.map(function (p) { return '<p>' + rich(p) + '</p>'; }).join('') +
      '</div>';
  };

  /* ---- quote ---- */
  R.quote = function (b) {
    var c = t(b.cite);
    return '<blockquote class="blk blk-quote' +
           (b.size === 'lg' ? ' blk-quote--lg' : '') + widthCls(b) + '">' +
           rich(t(b.text)) +
           (c ? '<cite>' + rich(c) + '</cite>' : '') + '</blockquote>';
  };

  /* ---- list ---- */
  R.list = function (b) {
    var items = t(b.items) || [];
    if (!Array.isArray(items)) items = [items];
    if (!items.length) return '';
    var tag = b.ordered ? 'ol' : 'ul';
    return '<' + tag + ' class="blk blk-list' + widthCls(b) + '">' +
      items.map(function (i) { return '<li>' + rich(t(i)) + '</li>'; }).join('') +
      '</' + tag + '>';
  };

  /* ---- image ---- 单张图，可以单独控制宽度、比例、裁切、垫底色
     { type:'image', src, caption, width:'bleed', ratio:'16/9', fit:'cover',
       focus:'50% 30%', pad:24, bg:'var(--c-bg-2)', frame:false }
     pad + bg 是给界面截图用的：截图垫一层底色再留白，比顶到边好看得多。 */
  R.image = function (b) {
    if (!b.src) return '';
    return '<div class="blk blk-image' + widthCls(b) + '">' + pic(b, b) + '</div>';
  };

  /* ---- gallery ----
     默认按数量排版，不用手动调：
       1 张 = 通栏 / 2 张 = 对半 / 3 张 = 大图 + 两小 / 4 张 = 2×2 / 5 张以上 = 三列
     要显式控制就写 cols: n，单张想占两格写 span: 2。
     ratio / fit / pad / bg / frame 写在组上是这一组的默认值，
     写在单张上覆盖组 —— 一排高矮不齐的截图，组上写一个 ratio 就齐了。 */
  R.gallery = function (b) {
    var imgs = b.images || [];
    if (!imgs.length) return '';
    var n = imgs.length, cls, style = '';

    if (b.cols) {
      cls = 'set';
      style += '--gal-cols:repeat(' + (+b.cols) + ',minmax(0,1fr));';
    }
    else if (b.layout === 'wide') cls = 'wide';
    else if (n === 1) cls = '1';
    else if (n === 2) cls = '2';
    else if (n === 3) cls = '3';
    else if (n === 4) cls = '4';
    else cls = 'many';
    if (b.gap !== undefined) style += '--gal-gap:' + (+b.gap) + 'px;';

    var body = imgs.map(function (im) { return media(im, b); }).join('');

    return '<div class="blk blk-gallery' + widthCls(b) + '">' +
      '<div class="gal gal--' + cls + '"' + (style ? ' style="' + esc(style) + '"' : '') + '>' +
      body + '</div></div>';
  };

  /* ---- split ---- 横向分栏容器
     每一栏本身又是一个 blocks 数组，所以可以任意嵌套。
       { type:'split', cols: [ [块…], [块…] ] }                    等分
       { type:'split', ratio:[5,7], cols: [ [块…], [块…] ] }        5:7
       { type:'split', cols: [ { w:5, stick:true, blocks:[…] }, … ] }
     align: 'start' | 'center' | 'end'   gap: 像素                    */
  R.split = function (b) {
    var cols = b.cols || [];
    if (!cols.length) return '';

    var specs = cols.map(function (c, i) {
      if (Array.isArray(c)) c = { blocks: c };
      c = c || {};
      var w = (b.ratio && b.ratio[i]) || c.w || 1;
      return { w: +w || 1, stick: !!c.stick, blocks: c.blocks || [] };
    });

    var style = '--split-cols:' +
      specs.map(function (s) { return s.w + 'fr'; }).join(' ') + ';';
    if (b.gap !== undefined) style += '--split-gap:' + (+b.gap) + 'px;';
    var al = { start: 'start', center: 'center', end: 'end' }[b.align];
    if (al) style += 'align-items:' + al + ';';

    var body = specs.map(function (s) {
      return '<div class="split__col' + (s.stick ? ' is-stick' : '') + '">' +
        s.blocks.map(render).join('') + '</div>';
    }).join('');

    return '<div class="blk blk-split' + widthCls(b) + '" style="' + esc(style) + '">' +
      body + '</div>';
  };

  /* ---- steps ---- 过程条：竖着走的一小段线路，每一步一站
     { type:'steps', color:'var(--c-express)', cols:[1.3, 1],
       ratio:'4/3', fit:'contain',            // 一整组图统一成同样的卡片高度
       items: [ { src, caption, label, text, num, turn:true } ] }
     某一步给 video / youtube / bilibili 代替 src，这一格就是播放器。
     加 loop:true 变成静音自动循环，当动图用。

     cols  是「图 : 字」两栏的宽度比
     ratio / fit / bg / frame / maxh 跟 gallery 同名同义，写在组上是这一组
       的默认值，写在单步上覆盖 —— 过程照片横竖不一时，组上写一个
       ratio 配 fit:'contain'，每一步的卡片就一样高，且没有一张被裁到。
     turn: true 的那一步画成菱形，跟线路图上的换乘站是同一个语言，
       用来标出整个过程里真正转向的那一下。                          */
  R.steps = function (b) {
    var items = b.items || [];
    if (!items.length) return '';

    var style = '--stp-color:' + (b.color || 'var(--c-ink)') + ';';
    if (b.cols) style += '--stp-cols:' + b.cols.join('fr ') + 'fr;';

    var body = items.map(function (it, i) {
      var lb = t(it.label), tx = t(it.text);
      var num = (it.num !== undefined) ? t(it.num) : ('0' + (i + 1)).slice(-2);
      var slot = (it.src || it.video || it.youtube || it.bilibili)
        ? '<div class="stp__media">' + media(it, b) + '</div>' : '';
      return '<li class="stp' + (it.turn ? ' stp--turn' : '') + '">' +
        '<div class="stp__body' + (slot ? '' : ' is-text') + '">' + slot +
          '<div class="stp__say">' +
            '<div class="stp__no">' + esc(num) + '</div>' +
            (lb ? '<h4 class="stp__label">' + rich(lb) + '</h4>' : '') +
            (tx ? '<p class="stp__text">' + rich(tx) + '</p>' : '') +
          '</div>' +
        '</div></li>';
    }).join('');

    return '<div class="blk blk-steps' + widthCls(b) + '" style="' + esc(style) + '">' +
      '<ol class="stp-line">' + body + '</ol></div>';
  };

  /* ---- video ----
     支持 youtube: 'ID' / bilibili: 'BVxxxx' / src: 'media/video/a.mp4' / url: iframe 地址 */
  R.video = function (b) {
    var inner = player(b);
    if (!inner) return '';
    var cap = t(b.caption);
    return '<figure class="blk blk-video' + widthCls(b) + '">' +
           '<div class="vbox"' +
           (b.ratio ? ' style="' + esc('--v-ratio:' + b.ratio + ';') + '"' : '') + '>' +
           inner + '</div>' +
           (cap ? '<figcaption>' + rich(cap) + '</figcaption>' : '') + '</figure>';
  };

  /* ---- timeline / 时间树 ----
     items: [{ year, date, title, desc, badge, url }]
     同一年自动合并到一格，年份倒序（可用 asc: true 改成正序）。 */
  R.timeline = function (b) {
    var items = (b.items || []).slice();
    if (!items.length) return '';

    var groups = {}, years = [];
    items.forEach(function (it) {
      var y = String(t(it.year) || '—');
      if (!groups[y]) { groups[y] = []; years.push(y); }
      groups[y].push(it);
    });
    years.sort(function (a, c) { return b.asc ? (a > c ? 1 : -1) : (a < c ? 1 : -1); });

    var color = b.color || 'var(--c-ink)';
    var html = years.map(function (y) {
      var rows = groups[y].map(function (it) {
        var d = t(it.date), bd = t(it.badge), ds = t(it.desc), ti = rich(t(it.title));
        if (it.url) ti = '<a href="' + esc(it.url) + '" target="_blank" rel="noopener">' + ti + '</a>';
        return '<div class="tl__item" style="--tl-color:' + esc(color) + '">' +
          '<div class="tl__row">' +
            '<span class="tl__title">' + ti + '</span>' +
            (bd ? '<span class="tl__badge">' + esc(bd) + '</span>' : '') +
            (d ? '<span class="tl__date">' + esc(d) + '</span>' : '') +
          '</div>' +
          (ds ? '<p class="tl__desc">' + rich(ds) + '</p>' : '') +
          '</div>';
      }).join('');
      return '<div class="tl__year"><div class="tl__ylabel">' + esc(y) + '</div>' +
             '<div class="tl__items">' + rows + '</div></div>';
    }).join('');

    return '<div class="blk blk-timeline' + widthCls(b) + '"><div class="tl">' + html + '</div></div>';
  };

  /* ---- meta ---- 键值表：角色 / 工期 / 工具 …… */
  R.meta = function (b) {
    var items = b.items || [];
    if (!items.length) return '';
    return '<div class="blk blk-meta' + widthCls(b) + '"><table class="meta"><tbody>' +
      items.map(function (i) {
        return '<tr><th>' + rich(t(i.k)) + '</th><td>' + rich(t(i.v)) + '</td></tr>';
      }).join('') +
      '</tbody></table></div>';
  };

  /* ---- links ---- */
  R.links = function (b) {
    var items = b.items || [];
    if (!items.length) return '';
    return '<div class="blk blk-links' + widthCls(b) + '"><div class="lnks">' +
      items.map(function (i) {
        var note = t(i.note);
        /* 没写协议的 url 会被浏览器当相对路径去开本地文件。
           裸邮箱地址（含 @ 且无 scheme）自动补 mailto:。 */
        var href = String(i.url || '');
        if (href && !/^[a-z][a-z0-9+.-]*:/i.test(href) && href.indexOf('@') !== -1) {
          href = 'mailto:' + href;
        }
        return '<a class="lnk" href="' + esc(href) + '" target="_blank" rel="noopener">' +
          '<span class="lnk__label">' + rich(t(i.label)) + '</span>' +
          (note ? '<span class="lnk__note">' + esc(note) + '</span>' : '') +
          '</a>';
      }).join('') +
      '</div></div>';
  };

  /* ---- posts ---- 博客文章列表，点标题就地展开
     正文按「写作语言」渲染，不跟界面语言走：一篇中文文章切到 English 时
     内容照旧，只是旁边多一个语言角标。在 post 上写 lang: 'zh' | 'en' 即可。
     文字直接写成普通字符串就行，不用写成 { zh, en }。                    */
  R.posts = function (b) {
    var items = b.items || [];
    if (!items.length) return '';
    var uiLang = S.lang;

    return '<div class="blk' + widthCls(b) + '">' + items.map(function (p, i) {
      if (p.lang) S.lang = p.lang;              /* 锁定成写作语言 */
      var title = rich(t(p.title));
      var sum   = t(p.summary);
      var body  = (p.blocks || []).map(render).join('');
      S.lang = uiLang;                          /* 还原 */

      var badge = (p.lang && p.lang !== uiLang)
        ? '<span class="post__lang">' + esc(p.lang === 'en' ? 'EN' : '中文') + '</span>' : '';
      var tags = (p.tags || []).map(function (tg) {
        return '<button class="tag tag--link" data-tag="' + esc(S.tagSlug(tg)) + '">' +
               esc(t(tg)) + '</button>';
      }).join('');

      return '<article class="post" data-post="' + i + '">' +
        '<button class="post__head" data-toggle="post" type="button">' +
          '<span class="post__meta">' +
            (p.date ? '<span class="post__date">' + esc(t(p.date)) + '</span>' : '') + badge +
          '</span>' +
          '<h3 class="post__title">' + title + '</h3>' +
          (sum ? '<p class="post__sum">' + rich(sum) + '</p>' : '') +
        '</button>' +
        (tags ? '<div class="post__tags">' + tags + '</div>' : '') +
        (body ? '<div class="post__body">' + body + '</div>' : '') +
      '</article>';
    }).join('') + '</div>';
  };

  /* ---- drawio ---- .drawio 图纸预览（只读）
     src    相对路径（服务器 / GitHub Pages 上有效）
     xml    直接内嵌 XML（哪儿都有效，包括双击本地文件）
     poster 兜底图，上面两条都不成时显示
     page   多页文件看第几页（从 0 开始）  height 显示高度  caption 图注   */
  R.drawio = function (b) {
    if (!b.src && !b.xml && !b.poster) return '';
    var cfg = S.config.drawio || {};
    var live = !!b.live;
    var cap = t(b.caption);
    var poster = b.poster
      ? '<img class="dio__poster" src="' + esc(b.poster) + '" alt="' + esc(cap) + '">' : '';
    var boxStyle = live ? ' style="min-height:' + (b.height || cfg.height || 460) + 'px"' : '';

    var links =
      '<a class="dio__open" target="_blank" rel="noopener" hidden>' + esc(S.ut('dioOpen')) + '</a>' +
      (b.src ? '<a class="dio__link" href="' + esc(b.src) + '" download>.drawio</a>' : '');

    return '<figure class="blk blk-drawio' + widthCls(b) + '"' +
      (b.src ? ' data-src="' + esc(b.src) + '"' : '') +
      (b.xml ? ' data-xml="' + esc(b.xml) + '"' : '') +
      (live ? ' data-live="1"' : '') +
      ' data-page="' + (b.page || 0) + '">' +
      '<div class="dio__box"' + boxStyle + '>' + poster +
        (poster ? '' : '<p class="dio__msg">' + esc(S.ut('dioLoading')) + '</p>') + '</div>' +
      '<figcaption>' + rich(cap) + links + '</figcaption>' +
      '</figure>';
  };

  /* ---- embed / divider / spacer ---- */
  R.embed = function (b) {
    if (!b.url) return '';
    return '<div class="blk blk-video' + widthCls(b) + '"><div class="vbox">' +
      '<iframe src="' + esc(b.url) + '" title="embed" loading="lazy" allowfullscreen></iframe>' +
      '</div></div>';
  };
  R.divider = function (b) {
    return '<hr class="blk' + widthCls(b) + '" style="border:0;border-top:var(--bw) solid var(--c-rule-soft)">';
  };
  R.spacer  = function (b) {
    return '<div class="blk' + widthCls(b) + '" style="height:' + (b.size || 24) + 'px"></div>';
  };

  /* ---- 首页专用 ---- */
  R.hero = function (b) {
    return '<div class="blk">' +
      (b.kicker ? '<div class="hero__kicker">' + esc(t(b.kicker)) + '</div>' : '') +
      '<h1 class="hero__name">' + rich(t(b.name)) + '</h1>' +
      (b.text ? R.text({ text: b.text }) : '') +
      '</div>';
  };

  /* ---- jump ---- 大色块直达入口
     to: 'express'              → #/express（整条线）
     to: 'academic', at: 'p03'  → #/academic/p03（具体项目）
     to: 'p03'                  → 传站点 id 也行，自动找到它所在的线
     tag: 'CSS'                 → #/tags/css
     url: 'https://…'           → 外部地址                                */
  R.jump = function (b) {
    var to = b.url || '#/';
    if (b.tag) {
      to = '#/tags/' + encodeURIComponent(S.tagSlug(b.tag));
    } else if (b.to) {
      if (S.config.lines[b.to]) {
        to = '#/' + b.to + (b.at ? '/' + b.at : '');
      } else {
        var lid = S.linesOf(b.to)[0];
        if (lid) to = '#/' + lid + '/' + b.to;
        else console.warn("jump: 找不到 '" + b.to + "'，它既不是线路也不是站点。");
      }
    }
    return '<div class="blk"><a class="jump" href="' + esc(to) + '">' +
      '<span>' + rich(t(b.label)) + '</span><span class="jump__arrow">&#8594;</span></a></div>';
  };

  /* 线路图例：自动读取 config.lines，加线路不用改这里 */
  R.legend = function (b) {
    var rows = S.lineIds().map(function (lid) {
      var L = S.line(lid);
      var n = L.stops.length;
      return '<div class="legend__row" style="--lg-color:' + esc(L.color) + '">' +
        '<div class="legend__bar"></div>' +
        '<div><div class="legend__name">' + esc(t(L.label)) + '</div>' +
        '<div class="legend__desc">' + rich(t(L.desc) || '') +
        ' <span style="color:var(--c-ink-3)">(' + n + ')</span></div></div>' +
      '</div>';
    }).join('');
    return '<div class="blk"><div class="legend">' + rows + '</div></div>';
  };

  /* ---------- 分发 ----------
     split 里可以再放 split，所以加一道深度上限：写错成自引用时
     不至于把页面挂死，控制台会指出是哪一层。 */
  var depth = 0, MAX_DEPTH = 6;
  function render(b) {
    if (!b || !b.type) return '';
    var fn = R[b.type];
    if (!fn) { console.warn('未知内容块类型 / unknown block type:', b.type); return ''; }
    if (depth >= MAX_DEPTH) {
      console.warn('内容块嵌套超过 ' + MAX_DEPTH + ' 层，已截断：', b.type);
      return '';
    }
    depth++;
    try { return fn(b) || ''; }
    catch (e) { console.error('渲染失败', b.type, e); return ''; }
    finally { depth--; }
  }

  S.renderBlocks = function (blocks) {
    if (!blocks || !blocks.length) return '';
    return blocks.map(render).join('');
  };
  S.renderBlock = render;

})(window);
