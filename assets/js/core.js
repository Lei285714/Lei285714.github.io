/* ==========================================================================
   core.js — 运行时内核 / Core runtime
   注册表、多语言、界面文案、几何查询。必须在所有 content/*.js 之前加载。
   ========================================================================== */
(function (w) {
  'use strict';

  var Site = {
    config: null,
    stations: {},
    lang: 'zh', theme: 'light', era: 'modern',
    /* view: 'home' | 'line' | 'cover' | 'tags' */
    state: { view: 'home', line: null, project: null }
  };
  w.Site = Site;

  w.defineConfig  = function (cfg) { Site.config = cfg; };
  w.defineStation = function (o) {
    if (!o || !o.id) { console.warn('defineStation: 缺少 id'); return; }
    Site.stations[o.id] = o;
  };

  /* ---------- 多语言 ---------- */
  Site.t = function (v, lang) {
    lang = lang || Site.lang;
    if (v === null || v === undefined) return '';
    if (typeof v === 'string' || typeof v === 'number') return String(v);
    if (Array.isArray(v)) return v.map(function (x) { return Site.t(x, lang); });
    if (typeof v === 'object') {
      if (v[lang] !== undefined && v[lang] !== null) return v[lang];
      if (v.zh !== undefined && v.zh !== null) return v.zh;
      if (v.en !== undefined && v.en !== null) return v.en;
      return '';
    }
    return String(v);
  };
  Site.paras = function (v) {
    var r = Site.t(v);
    if (Array.isArray(r)) return r;
    if (!r) return [];
    return String(r).split(/\n{2,}/);
  };

  Site.ui = {
    prev:      { zh: '上一站', en: 'Prev' },
    next:      { zh: '下一站', en: 'Next' },
    home:      { zh: '中央站', en: 'Central' },
    map:       { zh: '总图', en: 'Map' },
    empty:     { zh: '内容待补充。', en: 'Content coming soon.' },
    shared:    { zh: '换乘站', en: 'Interchange' },
    sections:  { zh: '本页目录', en: 'On this page' },
    hint:      { zh: '点线路名或线路本身进入 · 数字键直达 · Esc 回中央站',
                 en: 'Click a line name or the line itself · number keys · Esc for Central' },
    stripHint: { zh: '拖动条形图查看整条线', en: 'Drag the strip to see the whole line' },
    langBtn:   { zh: 'EN', en: '中文' },
    themeLight:{ zh: '浅色', en: 'Light' },
    themeDark: { zh: '深色', en: 'Dark' },
    eraModern: { zh: '新版', en: 'Modern' },
    eraRetro:  { zh: '老版', en: 'Retro' },
    retroNote: { zh: '老版不支持深色模式。', en: 'Retro era is light only.' },
    backToMap: { zh: '返回中央站', en: 'Back to Central' },
    index:     { zh: '目录', en: 'Index' },
    tags:      { zh: '标签', en: 'Tags' },
    allTags:   { zh: '全部标签', en: 'All tags' },
    tagCount:  { zh: '个标签', en: 'tags' },
    itemCount: { zh: '条内容', en: 'items' },
    noTag:     { zh: '这个标签下暂时没有内容。', en: 'Nothing under this tag yet.' },
    kindProj:  { zh: '项目', en: 'Project' },
    kindPost:  { zh: '文章', en: 'Article' },
    backTags:  { zh: '全部标签', en: 'All tags' },
    retroBack: { zh: '返回目录', en: 'Back to index' },
    retroIn:   { zh: '分类', en: 'Sections' },
    retroTags: { zh: '标签', en: 'Tags' },
    help:      { zh: '说明', en: 'What is this?' },
    dioLoading:{ zh: '正在加载图纸…', en: 'Loading diagram…' },
    dioTitle:  { zh: '图纸预览', en: 'Diagram preview' },
    dioOpen:   { zh: '在 draw.io 中打开', en: 'Open in draw.io' },
    dioFail:   { zh: '这张图纸需要在服务器上才能读取（部署到 GitHub Pages 之后就正常）。本地双击打开时，给它配一张导出的 poster 图，或者把 XML 直接写进 xml 字段。',
                 en: 'This diagram can only be fetched over HTTP (it works once deployed to GitHub Pages). When opening locally, add an exported "poster" image or inline the XML in the "xml" field.' },
    eraHelp:   { zh: '老版是一张 1995 年样式的纯文本页面：没有线路图，没有动画，只有标题、链接和列表。内容和新版完全一样。这是一个对Bjarne Stroustrup先生的致敬',
                 en: 'Retro is a plain 1995-style text page: no map, no animation — just headings, links and lists. Same content as the modern version. This is a tribute to Bjarne Stroustrup, the creator of C++.' },
    onLines:   { zh: '所属线路', en: 'Lines' },
    portTitle: { zh: '雷鸿岳作品集', en: 'Hongyue Lei Portfolio' },
    portSub:   { zh: '作品集直快线', en: 'Portfolio Express' },
    portEnter: { zh: '进入作品集', en: 'Enter' },
    portExit:  { zh: '退出', en: 'Exit' }
  };
  Site.ut = function (k) { return Site.t(Site.ui[k]); };

  /* ---------- 偏好 ---------- */
  var KEY = 'metro-site-prefs';
  Site.loadPrefs = function () {
    var p = {};
    try { p = JSON.parse(w.localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    if (p.lang === 'en' || p.lang === 'zh') Site.lang = p.lang;
    else {
      var nav = (w.navigator && (w.navigator.language || w.navigator.userLanguage)) || '';
      Site.lang = /^zh\b/i.test(nav) ? 'zh' : 'en';
    }
    Site.era  = p.era === 'retro' ? 'retro' : 'modern';
    if (p.theme === 'dark' || p.theme === 'light') Site.theme = p.theme;
    else {
      var mq = w.matchMedia && w.matchMedia('(prefers-color-scheme: dark)');
      Site.theme = (mq && mq.matches) ? 'dark' : 'light';
    }
  };
  Site.savePrefs = function () {
    try { w.localStorage.setItem(KEY, JSON.stringify(
      { lang: Site.lang, theme: Site.theme, era: Site.era })); } catch (e) {}
  };
  Site.storedTheme = function () {
    try { return (JSON.parse(w.localStorage.getItem(KEY) || '{}') || {}).theme || null; }
    catch (e) { return null; }
  };

  Site.isMobile     = function () { return w.matchMedia('(max-width: 900px)').matches; };
  Site.reduceMotion = function () { return w.matchMedia &&
    w.matchMedia('(prefers-reduced-motion: reduce)').matches; };

  /* ---------- HTML 工具 ---------- */
  Site.esc = function (s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  Site.rich = function (s) {
    var o = Site.esc(s);
    o = o.replace(/&lt;(\/?)(strong|em|b|i|br|code|sup|sub)&gt;/g, '<$1$2>');
    o = o.replace(/&lt;a href=&quot;([^&"]*)&quot;&gt;/g, '<a href="$1" target="_blank" rel="noopener">');
    return o.replace(/&lt;\/a&gt;/g, '</a>');
  };
  Site.qs = function (s, r) { return (r || document).querySelector(s); };
  Site.qsa = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- 启动时推导几何 ----------
     走廊的一切都是算出来的，不是写死的：
       · 每个项目的 x 坐标   ← corridor.order 的位置 × step
       · 两条线的 stops      ← corridor.order 里每项的 on
       · 45° 拐弯的落点      ← riseY 与 gap
       · 轨道末端            ← 最后一站 + margin
     加一站、删一站、把一站变成重合站，都只动 corridor.order 一行。      */
  Site.prepare = function () {
    var cfg = Site.config, C = cfg.corridor;
    cfg.slots = cfg.slots || {};
    if (!C) return;

    var cl = Site.lineIds().filter(function (l) { return cfg.lines[l].kind === 'corridor'; });

    C.order.forEach(function (e, i) { cfg.slots[e.id] = C.startX + i * C.step; });
    var lastX = C.startX + Math.max(0, C.order.length - 1) * C.step;
    C.endX = lastX + C.margin;

    /* 伴随轨道在第一站左边 companionGap 处拐平；再往左是 45° 趋近段。
       可滚动范围的左边界就压在趋近段起点再往左一点 —— 这样镜头无论是
       转场途中还是停下之后，都不会扫到斜线的下端。                   */
    C.companionStart = C.startX - C.companionGap;
    C.railMin = C.companionStart - C.approach - C.railPad;

    /* 行号不一定关于 0 对称（比如 -1、0、1、2），取景中心和条形图高度
       都要按实际的行号跨度来算，不能假设只有三行。                     */
    var allRows = cl.map(function (l) { return cfg.lines[l].row || 0; });
    var midRow  = (Math.min.apply(null, allRows) + Math.max.apply(null, allRows)) / 2;
    var rowSpan = (Math.max.apply(null, allRows) - Math.min.apply(null, allRows)) * C.rowGap;

    /* 同方向的线（都向上或都向下）竖直段要并排，否则会叠在一起看不见 */
    var stemGap = C.stemGap || 20;
    function stemX(lid) {
      var r = cfg.lines[lid].row || 0;
      if (r === 0) return 0;
      var group = cl.filter(function (m) {
        var rm = cfg.lines[m].row || 0;
        return rm !== 0 && (rm > 0) === (r > 0);
      }).sort(function (a, b) {
        return Math.abs(cfg.lines[a].row || 0) - Math.abs(cfg.lines[b].row || 0);
      });
      var i = group.indexOf(lid);
      return (i - (group.length - 1) / 2) * stemGap;
    }

    cl.forEach(function (lid) {
      var L = cfg.lines[lid];
      var y = (L.row || 0) * C.rise;        /* 这条线自己那条轨道的高度 */
      var sx = stemX(lid);
      L.trackY = y;
      /* 主线：从中央站竖直走 rise，直角右转，一路到底。
         rise 很大，所以首页只看得到竖直段；拐角靠滚动范围挡在画面外。 */
      L.paths = (y === 0)
        ? [[[0, 0], [C.endX, 0]]]
        : [[[sx, 0], [sx, y], [C.endX, y]]];
      L.stops = C.order.filter(function (e) { return e.on.indexOf(lid) !== -1; })
                       .map(function (e) { return e.id; });

      /* 这条线的走廊里，每条走廊线各占一行。行的上下顺序由 row 决定，
         但它们只是画在这一段里的伴随轨道，不需要往左连回中央站。      */
      L.rows = {};
      cl.forEach(function (m) {
        L.rows[m] = y + ((cfg.lines[m].row || 0) - (L.row || 0)) * C.rowGap;
      });

      /* 取景中心落在所有行的正中间，站名朝内放进行与行之间的空档 */
      if (L.viewCenterY === undefined) L.viewCenterY = y + (midRow - (L.row || 0)) * C.rowGap;
      if (!L.labelSide) L.labelSide = ((L.row || 0) < 0) ? 'bottom' : 'top';
    });

    var need = rowSpan + 40;
    cl.forEach(function (lid) {
      if ((cfg.lines[lid].viewSpan || 0) < need)
        console.warn(lid + ' 的 viewSpan 偏小（建议 ≥ ' + Math.ceil(need) + '）。');
    });
    if (C.railMin <= 0)
      console.warn('走廊左边界算下来 ≤ 0，往左拖会看到主线的拐角。' +
                   '把 startX 调大，或把 approach / railPad 调小。');
    if (C.approach < 2 * C.rowGap)
      console.warn('corridor.approach 偏小，斜线的下端可能会露在条形图里。');
  };

  /* 某条线在条形图里允许滚动的 x 范围 —— 用它把拐角挡在画面外 */
  Site.railRange = function (lineId) {
    var L = Site.line(lineId), C = Site.config.corridor;
    if (L.kind === 'corridor' && C) {
      return { min: C.railMin, max: C.endX + 80 };
    }
    var xs = [];
    (L.paths || []).forEach(function (pl) { pl.forEach(function (p) { xs.push(p[0]); }); });
    if (!xs.length) return { min: -1e6, max: 1e6 };
    return { min: Math.min.apply(null, xs) - 180, max: Math.max.apply(null, xs) + 180 };
  };

  /* 路点：用「第几段 + 段内位置」表示，几何一改也不会脱轨。
     { seg: 0, f: 0.64 } = 第 0 段走到 64%   { seg: 2, d: 300 } = 第 2 段起点后 300 */
  Site.waypoint = function (lineId, spec) {
    var pl = Site.line(lineId).paths[0];
    var i = Math.max(0, Math.min(pl.length - 2, spec.seg || 0));
    var a = pl[i], b = pl[i + 1];
    var len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    var t = (spec.d !== undefined) ? Math.min(1, spec.d / len) : (spec.f !== undefined ? spec.f : 0.5);
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t };
  };

  /* ---------- 几何 / 拓扑查询 ---------- */
  Site.lineIds = function () { return Object.keys(Site.config.lines); };
  Site.line    = function (id) { return Site.config.lines[id]; };
  Site.corridorLines = function () {
    return Site.lineIds().filter(function (l) { return Site.line(l).kind === 'corridor'; });
  };

  /* 某项目属于哪几条线（由各线 stops 反查，配置只写一次） */
  Site.linesOf = function (id) {
    return Site.lineIds().filter(function (l) { return Site.line(l).stops.indexOf(id) !== -1; });
  };
  /* 走廊上同时属于学术线和生活线 = 重合站点 */
  Site.isShared = function (id) {
    return Site.linesOf(id).filter(function (l) { return Site.line(l).kind === 'corridor'; }).length > 1;
  };
  Site.isCorridor = function (id) { return Site.config.slots[id] !== undefined; };

  /* 项目在某条线上的坐标：走廊项目共用 x（slot），y 由线路的轨道高度决定 */
  Site.posOn = function (id, lineId) {
    if (Site.isCorridor(id)) return { x: Site.config.slots[id], y: Site.line(lineId).trackY || 0 };
    var p = Site.config.positions[id] || [0, 0];
    return { x: p[0], y: p[1] };
  };

  /* 老版里线路只是普通的分类，不叫「线」。内容文件可用 retroLabel 覆盖。 */
  Site.retroLabelOf = function (lid) {
    var L = Site.line(lid);
    return Site.t(L.retroLabel || L.label);
  };

  /* 页面版式。跟这里其余一切一样，是算出来的，不是站点自己声明的：
     只要一个站点落在某条写了 featureLayout 的线上（现在是直快线），
     它就用作品集版式。所以「直快线停哪几站」仍然是唯一的事实来源。

     注意版式属于站点，不属于线路 —— 同一个站点从学术线还是从直快线
     点进来，正文是同一份，看到的排版也必须完全一致。
     单站要例外时在内容文件里写 layout: 'feature' | 'plain' 覆盖。 */
  Site.layoutOf = function (id) {
    var st = Site.stations[id];
    if (st && st.layout) return st.layout;
    var feat = Site.linesOf(id).some(function (l) { return !!Site.line(l).featureLayout; });
    return feat ? 'feature' : 'plain';
  };

  Site.titleOf = function (id) {
    var s = Site.stations[id];
    if (s && s.title) return Site.t(s.title);
    var f = Site.config.fallbackLabels && Site.config.fallbackLabels[id];
    return f ? Site.t(f) : id;
  };
  Site.mapLabelOf = function (id) {
    var s = Site.stations[id];
    return (s && s.mapLabel) ? Site.t(s.mapLabel) : Site.titleOf(id);
  };

  /* 所有项目 id（按线路顺序汇总去重） */
  Site.allIds = function () {
    var seen = {}, out = [];
    Site.lineIds().forEach(function (l) {
      Site.line(l).stops.forEach(function (s) { if (!seen[s]) { seen[s] = 1; out.push(s); } });
    });
    return out;
  };

  /* 项目在当前线路里的邻居 */
  Site.neighbours = function (lineId, id) {
    var st = Site.line(lineId).stops, i = st.indexOf(id);
    return { prev: i > 0 ? st[i - 1] : null, next: (i > -1 && i < st.length - 1) ? st[i + 1] : null };
  };

  /* ---------- 标签 ----------
     标签不需要在任何地方登记：项目的 tags、博客文章的 tags 会被扫出来，
     自动汇总成标签索引。加标签就是在内容文件里多写一个词。          */
  Site.slug = function (v) {
    return String(v == null ? '' : v).toLowerCase().trim()
      .replace(/[\s/\\_]+/g, '-')
      .replace(/[^\p{L}\p{N}-]/gu, '')
      .slice(0, 48);
  };
  Site.tagKey  = function (tg) {
    return (typeof tg === 'string') ? tg : ((tg && (tg.en || tg.zh)) || '');
  };
  Site.tagSlug = function (tg) { return Site.slug(Site.tagKey(tg)); };

  Site.buildTags = function () {
    var map = {};
    function add(tg, item) {
      var slug = Site.tagSlug(tg);
      if (!slug) return;
      if (!map[slug]) map[slug] = { slug: slug, label: tg, items: [] };
      map[slug].items.push(item);
    }
    Site.allIds().forEach(function (id) {
      var st = Site.stations[id];
      if (!st) return;
      (st.tags || []).forEach(function (tg) {
        add(tg, { kind: 'project', id: id, title: st.title, date: st.date, sub: st.subtitle });
      });
      (st.blocks || []).forEach(function (b) {
        if (b.type !== 'posts') return;
        (b.items || []).forEach(function (p, i) {
          (p.tags || []).forEach(function (tg) {
            add(tg, { kind: 'post', id: id, post: i, title: p.title,
                      date: p.date, sub: p.summary, lang: p.lang });
          });
        });
      });
    });
    Site.tagMap = map;
  };

  Site.tagList = function () {
    var m = Site.tagMap || {};
    return Object.keys(m).map(function (k) { return m[k]; })
      .sort(function (a, b) {
        return b.items.length - a.items.length || a.slug.localeCompare(b.slug);
      });
  };

  /* 键盘 1-9 直达：先线路，后线路首站 */
  Site.hotkeys = function () { return Site.lineIds(); };

})(window);
