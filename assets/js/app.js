/* ==========================================================================
   app.js — 应用控制器 / App controller
   状态：home（中央站）/ line（顶部条形图 + 整页内容）
   路由：#/  ·  #/<线路>  ·  #/<线路>/<项目>
   ========================================================================== */
(function (w) {
  'use strict';
  var S = w.Site, D = document;
  var travelling = false;
  var resizeQueued = false, resizeTimer = null;

  /* ---------------- 文档属性 ---------------- */
  function syncDoc() {
    var h = D.documentElement;
    h.setAttribute('data-theme', S.theme);
    h.setAttribute('data-era', S.era);
    h.setAttribute('lang', S.lang === 'en' ? 'en' : 'zh-CN');
    D.body.setAttribute('data-view', S.state.view);
    D.title = S.t(S.config.site.title) + ' — ' + S.t(S.config.site.tagline);
  }

  /* ---------------- 顶栏 ---------------- */
  function buildTopbar() {
    /* 分支线不是主轴，不出现在顶栏，也不占数字键 */
    var chips = S.lineIds().filter(function (lid) {
      return S.line(lid).kind !== 'branch';
    }).map(function (lid) {
      var L = S.line(lid);
      return '<button class="chip" data-line="' + lid + '" style="color:' + L.color + '">' +
        '<span class="chip__swatch"></span>' +
        '<span class="chip__label">' + S.esc(S.t(L.label)) + '</span></button>' +
        /* 线路写了 help 就多一个问号按钮。老版里整条顶栏都不显示。 */
        (L.help ? helpDot('line:' + lid) : '');
    }).join('');

    S.qs('#topbar').innerHTML =
      '<button class="brand" data-act="home"><span class="brand__mark"></span>' +
      '<span><span class="brand__title">' + S.esc(S.t(S.config.site.title)) + '</span>' +
      '<span class="brand__tag">' + S.esc(S.t(S.config.site.tagline)) + '</span></span></button>' +
      '<div class="bar-right"><div class="filters">' + chips +
        '<button class="chip chip--tags" data-act="tags">' +
        '<span class="chip__hash">#</span>' +
        '<span class="chip__label">' + S.esc(S.ut('tags')) + '</span></button>' +
      '</div>' +
      '<div class="toggles">' +
        '<button class="toggle" data-act="lang"></button>' +
        '<button class="toggle" data-act="theme"></button>' +
        '<button class="toggle" data-act="era"></button>' + helpDot('era') +
      '</div></div>';
    syncToggles();
  }

  /* ---- 顶栏自动缩进 ----
     线路配置里写了 hideTopbar 就启用。只在能悬停的设备上生效 ——
     触屏没有「把鼠标靠近边缘」这个动作，那里保持顶栏常驻。        */
  var barTimer = null;
  function canHover() {
    return !!(w.matchMedia && w.matchMedia('(hover: hover) and (pointer: fine)').matches);
  }
  /* 顶栏该收起还是展开。镜头补间每帧读它，把 --bar-shift 从当前值补到这里，
     所以顶栏是跟着镜头一起走的，不是自己另跑一条 300ms 的过渡。      */
  S.targetBarShift = function () {
    if (S.state.view !== 'line') return 0;
    var focus = S.focusLine();
    if (focus && S.line(focus).kind === 'branch') return 1;
    var L = S.state.line && S.line(S.state.line);
    return (L && L.hideTopbar && canHover()) ? 1 : 0;
  };
  /* 分支线聚焦时，顶栏让出的空间并进地图条带；其它视图不需要 */
  S.targetStripHold = function () {
    if (S.state.view !== 'line') return 0;
    var focus = S.focusLine();
    return (focus && S.line(focus).kind === 'branch') ? 1 : 0;
  };
  function syncBarAuto(instant) {
    var on = S.targetBarShift() === 1;
    D.body.classList.toggle('bar-auto', on);
    clearTimeout(barTimer); stopWatch(); D.body.classList.remove('bar-peek');
    if (instant && S.setBarShift) {
      S.setBarShift(on ? 1 : 0);
      if (S.setStripHold) S.setStripHold(S.targetStripHold());
    }
  }
  function barH() {
    return parseFloat(w.getComputedStyle(D.documentElement).getPropertyValue('--bar-h')) || 60;
  }
  /* 看门狗：弹出之后每隔一会儿查一次顶栏还在不在 :hover 上。
     不依赖任何指针事件 —— 光标进了跨源 iframe（视频、图纸）时父页面
     收不到 pointermove，连 pointerleave 都未必可靠，但 :hover 一定是准的。
     留 420ms 宽限期，等顶栏滑下来盖到光标底下再开始查。            */
  var barWatch = null, barGrace = null;
  function stopWatch() {
    clearTimeout(barGrace); barGrace = null;
    clearInterval(barWatch); barWatch = null;
  }
  function startWatch() {
    stopWatch();
    barGrace = setTimeout(function () {
      barWatch = setInterval(function () {
        if (!D.body.classList.contains('bar-peek')) { stopWatch(); return; }
        var bar = S.qs('#topbar');
        if (bar && !bar.matches(':hover')) peekOff(0);
      }, 240);
    }, 420);
  }
  function peekOn(watch) {
    clearTimeout(barTimer);
    D.body.classList.add('bar-peek');
    if (watch !== false) startWatch();
  }
  function peekOff(delay) {
    clearTimeout(barTimer);
    stopWatch();
    barTimer = setTimeout(function () { D.body.classList.remove('bar-peek'); }, delay || 0);
  }

  function initBarPeek() {
    var SHOW = 24;                 /* 鼠标进到离顶端这么近就弹出 */
    var swallowClick = false, swallowTimer = null;
    function clearSwallow() {
      swallowClick = false;
      clearTimeout(swallowTimer); swallowTimer = null;
    }
    D.addEventListener('pointermove', function (e) {
      if (!D.body.classList.contains('bar-auto')) return;
      if (D.body.classList.contains('cam-busy')) return;   /* 转场中交给镜头 */
      if (e.pointerType && e.pointerType !== 'mouse') return;
      var open = D.body.classList.contains('bar-peek');
      /* 弹出后，只要还在顶栏范围内就保持；离开顶栏就收 —— 中间不留死区 */
      if (e.clientY <= (open ? barH() + 8 : SHOW)) peekOn();
      else peekOff(180);
    });
    /* 触屏没有悬停：点一下离顶端 24px 以内的区域只负责唤出顶栏，
       这一次点按不再落到下面的缩略图或站点上；点别处收起。 */
    D.addEventListener('pointerdown', function (e) {
      if (!D.body.classList.contains('bar-auto')) return;
      if (e.pointerType && e.pointerType !== 'touch') return;
      if (D.body.classList.contains('bar-peek')) {
        clearSwallow();
        if (!(e.target && e.target.closest && e.target.closest('#topbar'))) peekOff(0);
        return;
      }
      if (e.clientY <= SHOW) {
        clearSwallow();
        swallowClick = true;
        peekOn(false);
        e.stopPropagation();
      }
    }, true);
    D.addEventListener('pointerup', function () {
      if (!swallowClick) return;
      clearTimeout(swallowTimer);
      swallowTimer = setTimeout(clearSwallow, 600);
    }, true);
    D.addEventListener('pointercancel', clearSwallow, true);
    D.addEventListener('click', function (e) {
      if (!swallowClick) return;
      clearSwallow();
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    }, true);

    /* 光标从顶栏移开就收起。这一条不能只靠 pointermove：
       内容里如果有跨源 iframe（视频、图纸），光标一进去父页面就
       收不到任何 pointermove 了，顶栏会永远挂着。pointerleave 是
       在光标离开顶栏那一刻由父页面派发的，不受 iframe 影响。      */
    var bar = S.qs('#topbar');
    if (bar) {
      bar.addEventListener('pointerleave', function (e) {
        if (!D.body.classList.contains('bar-auto')) return;
        if (e.pointerType && e.pointerType !== 'mouse') return;
        peekOff(180);
      });
      bar.addEventListener('pointerenter', function (e) {
        if (!D.body.classList.contains('bar-auto')) return;
        if (e.pointerType && e.pointerType !== 'mouse') return;
        peekOn();
      });
    }
    /* 鼠标移出浏览器窗口 */
    D.documentElement.addEventListener('mouseleave', function () {
      if (D.body.classList.contains('bar-auto')) peekOff(0);
    });
    /* 键盘 Tab 进顶栏时也要弹出来，否则聚焦在看不见的地方；离开顶栏就收回 */
    D.addEventListener('focusin', function (e) {
      if (!D.body.classList.contains('bar-auto')) return;
      if (e.target.closest && e.target.closest('#topbar')) {
        clearTimeout(barTimer);
        D.body.classList.add('bar-peek');
      }
    });
    D.addEventListener('focusout', function (e) {
      if (!D.body.classList.contains('bar-auto')) return;
      if (!(e.target && e.target.closest && e.target.closest('#topbar'))) return;
      var to = e.relatedTarget;
      if (to && to.closest && to.closest('#topbar')) return;
      peekOff(0);
    });
    w.addEventListener('blur', function () { D.body.classList.remove('bar-peek'); });
  }

  function helpDot(key) {
    return '<button class="hint-dot" data-help="' + S.esc(key) + '" type="button" ' +
      'aria-label="' + S.esc(S.ut('help')) + '">?</button>';
  }

  function helpText(key) {
    if (key === 'era') return S.ut('eraHelp');
    if (key.indexOf('line:') === 0) {
      var L = S.line(key.slice(5));
      return L && L.help ? S.t(L.help) : '';
    }
    return '';
  }

  /* 说明气泡：能悬停的设备用悬停，触屏用点击。老版里不出现。 */
  function initHelp() {
    var tip = D.createElement('div');
    tip.id = 'tip'; tip.setAttribute('role', 'tooltip');
    D.body.appendChild(tip);
    var canHover = w.matchMedia && w.matchMedia('(hover: hover) and (pointer: fine)').matches;
    var openKey = null;

    function show(btn) {
      var txt = helpText(btn.dataset.help);
      if (!txt || S.era === 'retro') return;
      tip.textContent = txt;
      tip.classList.add('is-on');
      var r = btn.getBoundingClientRect();
      var wdt = Math.min(340, w.innerWidth - 24);
      tip.style.width = wdt + 'px';
      var left = Math.min(Math.max(12, r.left + r.width / 2 - wdt / 2), w.innerWidth - wdt - 12);
      tip.style.left = left + 'px';
      tip.style.top = (r.bottom + 8) + 'px';
      openKey = btn.dataset.help;
    }
    function hide() { tip.classList.remove('is-on'); openKey = null; }
    S.hideTip = hide;

    D.addEventListener('pointerover', function (e) {
      if (!canHover) return;
      var b = e.target.closest && e.target.closest('.hint-dot');
      if (b) show(b);
    });
    D.addEventListener('pointerout', function (e) {
      if (!canHover) return;
      if (e.target.closest && e.target.closest('.hint-dot')) hide();
    });
    /* 只对键盘聚焦弹出。触屏点按也会触发 focusin，若在这里弹出，
       紧随其后的 click 会被当成「再点一次」又收起来。                */
    D.addEventListener('focusin', function (e) {
      var b = e.target.closest && e.target.closest('.hint-dot');
      if (!b) { hide(); return; }
      var byKeyboard = true;
      try { byKeyboard = b.matches(':focus-visible'); } catch (x) {}
      if (byKeyboard) show(b);
    });
    D.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.hint-dot');
      if (b) { if (openKey === b.dataset.help) hide(); else show(b); return; }
      hide();
    }, true);
    w.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); });
    w.addEventListener('resize', hide);
  }

  function syncToggles() {
    var l = S.qs('[data-act="lang"]'), t = S.qs('[data-act="theme"]'), e = S.qs('[data-act="era"]');
    if (l) l.textContent = S.ut('langBtn');
    if (t) {
      t.textContent = S.theme === 'light' ? S.ut('themeDark') : S.ut('themeLight');
      t.disabled = (S.era === 'retro');
      t.title = S.era === 'retro' ? S.ut('retroNote') : '';
    }
    if (e) e.textContent = S.era === 'modern' ? S.ut('eraRetro') : S.ut('eraModern');
    S.qsa('.chip').forEach(function (c) {
      c.classList.toggle('is-on', !!c.dataset.line && c.dataset.line === S.state.line);
    });
    var tb = S.qs('.chip--tags');
    if (tb) tb.classList.toggle('is-on', S.state.view === 'tags');
  }

  function relabelTopbar() {
    S.qs('.brand__title').textContent = S.t(S.config.site.title);
    S.qs('.brand__tag').textContent = S.t(S.config.site.tagline);
    S.qsa('.chip[data-line]').forEach(function (c) {
      c.querySelector('.chip__label').textContent = S.t(S.line(c.dataset.line).label);
    });
    var tl = S.qs('.chip--tags .chip__label');
    if (tl) tl.textContent = S.ut('tags');
  }

  /* ---------------- 首页浮层 ---------------- */
  function buildHomeCard() {
    var st = S.stations[S.config.centralId];
    var html = (st && st.blocks) ? S.renderBlocks(st.blocks) : '';
    var el = S.qs('#homecard');
    el.innerHTML = html;
    el.style.display = html ? '' : 'none';   /* 没写 content/home.js 就不显示空框 */
    if (S.mountDiagrams) S.mountDiagrams(el);
  }

  /* ---------------- 内容页 ---------------- */
  function pageHead(id) {
    var st = S.stations[id] || {};
    var tags = (st.tags || []).map(function (t) {
      return '<button class="tag tag--link" data-tag="' + S.esc(S.tagSlug(t)) + '">' +
             S.esc(S.t(t)) + '</button>'; }).join('');
    var date = S.t(st.date), sub = S.t(st.subtitle);
    return '<header class="page__head">' +
      '<h1 class="page__title">' + S.esc(S.titleOf(id)) + '</h1>' +
      (sub ? '<p class="page__sub">' + S.rich(sub) + '</p>' : '') +
      ((date || tags) ? '<div class="page__meta">' +
        (date ? '<span class="tag">' + S.esc(date) + '</span>' : '') + tags + '</div>' : '') +
      '</header>';
  }

  function pageSide(lineId, id) {
    var chips = S.linesOf(id).map(function (l) {
      return '<span class="side__line" style="--tag-color:' + S.line(l).color + '">' +
        S.esc(S.t(S.line(l).label)) + '</span>'; }).join('');
    if (S.isShared(id)) {
      chips += '<span class="side__line" style="--tag-color:var(--c-ink)">' +
        S.esc(S.ut('shared')) + '</span>';
    }
    var nb = S.neighbours(lineId, id);
    function step(pid, key) {
      return '<button class="step" ' + (pid ? 'data-goto="' + pid + '"' : 'disabled') + '>' +
        '<span class="step__k">' + S.esc(S.ut(key)) + '</span>' +
        '<span class="step__t">' + S.esc(pid ? S.mapLabelOf(pid) : '—') + '</span></button>';
    }
    var L = S.line(lineId);
    return '<aside class="page__side">' +
      '<div class="side__lines">' + chips + '</div>' +
      '<h2 class="side__title">' + S.esc(S.t(L.label)) + '</h2>' +
      '<p class="side__sub">' + S.esc(S.t(L.desc) || '') + '</p>' +
      '<nav class="side__nav" data-sections></nav>' +
      '<div class="side__steps">' + step(nb.prev, 'prev') + step(nb.next, 'next') + '</div>' +
      '</aside>';
  }

  function clearPage() {
    if (S.state.view === 'home' || S.state.view === 'cover') S.qs('#content').innerHTML = '';
  }

  function renderPage(lineId, id, animate) {
    var st = S.stations[id];
    var body = (st && st.blocks) ? S.renderBlocks(st.blocks)
      : '<div class="blk blk-text"><p>' + S.ut('empty') + '</p></div>';
    var host = S.qs('#content');
    var lay = S.layoutOf(id);
    host.innerHTML = '<div class="page' +
      (lay === 'feature' ? ' page--feature' : '') +
      (animate === false ? '' : ' is-entering') + '">' +
      pageSide(lineId, id) +
      '<div class="page__main">' + pageHead(id) + body + '</div></div>';
    host.scrollTop = 0;

    /* 小标题自动编号 + 生成本页目录 */
    var nav = S.qs('[data-sections]', host);
    var hs = S.qsa('.page__main .blk-heading', host);
    if (nav && hs.length > 1) {
      nav.innerHTML = hs.map(function (h, i) {
        h.id = 'sec-' + i;
        return '<button class="side__navitem" data-sec="sec-' + i + '">' + h.textContent + '</button>';
      }).join('');
    } else if (nav) { nav.remove(); }

    if (S.mountDiagrams) S.mountDiagrams(host);
  }

  /* ---------------- 标签页 ---------------- */
  function tagItemRow(it) {
    var kind = it.kind === 'post' ? S.ut('kindPost') : S.ut('kindProj');
    var prev = S.lang;
    if (it.lang) S.lang = it.lang;          /* 文章标题按写作语言显示 */
    var title = S.esc(S.t(it.title)), sub = S.t(it.sub);
    S.lang = prev;
    return '<button class="tagitem" data-item="' + S.esc(it.id) + '"' +
      (it.kind === 'post' ? ' data-post="' + it.post + '"' : '') + '>' +
      '<span class="tagitem__kind">' + S.esc(kind) +
        (it.date ? ' · ' + S.esc(S.t(it.date)) : '') + '</span>' +
      '<span class="tagitem__title">' + title + '</span>' +
      (sub ? '<span class="tagitem__sub">' + S.rich(sub) + '</span>' : '') +
      '</button>';
  }

  function renderTagsPage(animate) {
    var host = S.qs('#content'), slug = S.state.tag, inner;

    if (!slug) {
      var list = S.tagList();
      inner =
        '<header class="page__head"><h1 class="page__title">' + S.esc(S.ut('allTags')) + '</h1>' +
        '<p class="page__sub">' + list.length + ' ' + S.esc(S.ut('tagCount')) + '</p></header>' +
        (list.length
          ? '<div class="tagcloud">' + list.map(function (tg) {
              return '<button class="tagcard" data-tag="' + S.esc(tg.slug) + '">' +
                '<span class="tagcard__name">' + S.esc(S.t(tg.label)) + '</span>' +
                '<span class="tagcard__n">' + tg.items.length + '</span></button>';
            }).join('') + '</div>'
          : '<p>' + S.ut('noTag') + '</p>');
    } else {
      var tg = (S.tagMap || {})[slug];
      inner =
        '<p class="tagback"><button data-act="tags">&larr; ' + S.esc(S.ut('backTags')) + '</button></p>' +
        '<header class="page__head"><h1 class="page__title">' +
          S.esc(tg ? S.t(tg.label) : slug) + '</h1>' +
        '<p class="page__sub">' + ((tg && tg.items.length) || 0) + ' ' +
          S.esc(S.ut('itemCount')) + '</p></header>' +
        ((tg && tg.items.length)
          ? '<div class="taglist">' + tg.items.map(tagItemRow).join('') + '</div>'
          : '<p>' + S.ut('noTag') + '</p>');
    }

    host.innerHTML = '<div class="page page--tags' + (animate === false ? '' : ' is-entering') +
                     '">' + inner + '</div>';
    host.scrollTop = 0;
  }

  /* ---------------- 老版 ----------------
     一张最普通的网页：标题、链接、横线、列表。没有线路图、没有缩略图、
     没有站点编号，线路在这里只是分类。标签在老版里同样可用。        */

  function retroTagLinks(tags) {
    if (!tags || !tags.length) return '';
    return tags.map(function (tg) {
      return '<a href="#/tags/' + encodeURIComponent(S.tagSlug(tg)) + '">#' +
             S.esc(S.t(tg)) + '</a>';
    }).join(' ');
  }

  function retroIndex() {
    return S.railLines().map(function (lid) {
      var items = S.line(lid).stops.map(function (id) {
        return '<li><a href="#/' + lid + '/' + id + '">' + S.esc(S.titleOf(id)) + '</a></li>';
      }).join('');
      return '<h3>' + S.esc(S.retroLabelOf(lid)) + '</h3><ul>' + items + '</ul>';
    }).join('');
  }

  function retroTagIndex() {
    var list = S.tagList();
    if (!list.length) return '';
    return '<h2>' + S.esc(S.ut('retroTags')) + '</h2><p>' + list.map(function (tg) {
      return '<a href="#/tags/' + encodeURIComponent(tg.slug) + '">#' + S.esc(S.t(tg.label)) +
             '</a> (' + tg.items.length + ')';
    }).join(' <span class="retro-sep">&middot;</span> ') + '</p>';
  }

  function retroBody() {
    var back = '<hr><p><a href="#/">&laquo; ' + S.esc(S.ut('retroBack')) + '</a></p>';

    /* 标签页 */
    if (S.state.view === 'tags') {
      if (!S.state.tag) {
        return back + '<h2>' + S.esc(S.ut('allTags')) + '</h2><ul>' +
          S.tagList().map(function (tg) {
            return '<li><a href="#/tags/' + encodeURIComponent(tg.slug) + '">#' +
              S.esc(S.t(tg.label)) + '</a> (' + tg.items.length + ')</li>';
          }).join('') + '</ul>';
      }
      var tg = (S.tagMap || {})[S.state.tag];
      var rows = (tg ? tg.items : []).map(function (it) {
        var prev = S.lang;
        if (it.lang) S.lang = it.lang;
        var title = S.esc(S.t(it.title));
        S.lang = prev;
        var lid = S.linesOf(it.id)[0];
        var href = '#/' + lid + '/' + it.id + (it.kind === 'post' ? '/' + it.post : '');
        return '<li>' + S.esc(it.kind === 'post' ? S.ut('kindPost') : S.ut('kindProj')) +
               '：<a href="' + href + '">' + title + '</a>' +
               (it.date ? ' <span class="retro-small">(' + S.esc(S.t(it.date)) + ')</span>' : '') +
               '</li>';
      }).join('');
      return back + '<h2>#' + S.esc(tg ? S.t(tg.label) : S.state.tag) + '</h2>' +
        (rows ? '<ul>' + rows + '</ul>' : '<p>' + S.ut('noTag') + '</p>');
    }

    /* 项目页 */
    if (!S.state.project) return '';
    var id = S.state.project, st = S.stations[id];
    var secs = S.linesOf(id).map(function (l) { return S.retroLabelOf(l); }).join('、');
    var tags = retroTagLinks(st && st.tags);
    return back +
      '<h2>' + S.esc(S.titleOf(id)) + '</h2>' +
      (st && st.subtitle ? '<p>' + S.rich(S.t(st.subtitle)) + '</p>' : '') +
      '<p class="retro-small">' + S.esc(S.ut('retroIn')) + '：' + S.esc(secs) +
        (st && st.date ? '<span class="retro-sep">&middot;</span>' + S.esc(S.t(st.date)) : '') + '</p>' +
      (tags ? '<p class="retro-small">' + S.esc(S.ut('retroTags')) + '：' + tags + '</p>' : '') +
      (st && st.blocks ? S.renderBlocks(st.blocks) : '<p>' + S.ut('empty') + '</p>');
  }

  function renderRetro() {
    var cfg = S.config;
    var spurs = S.lineIds().filter(function (l) { return S.line(l).kind === 'spur'; });
    var nav = '<p>' + spurs.map(function (l) {
      return '<a href="#/' + l + '">' + S.esc(S.retroLabelOf(l)) + '</a>';
    }).join('<span class="retro-sep">|</span>') + '</p>';
    var prefs = '<p class="retro-small">' +
      '<button data-act="lang">' + (S.lang === 'zh' ? 'English' : '中文') + '</button>' +
      '<span class="retro-sep">|</span>' +
      '<button data-act="era">' + S.esc(S.ut('eraModern')) + '</button></p>';

    S.qs('#retro').innerHTML =
      '<h1>' + S.esc(S.t(cfg.site.title)) + '</h1>' +
      '<p>' + S.esc(S.t(cfg.site.tagline)) + '</p>' +
      nav + prefs + '<hr>' +
      '<h2>' + S.esc(S.ut('index')) + '</h2>' + retroIndex() + retroTagIndex() +
      retroBody() +
      '<hr><p class="retro-small">' + S.esc(S.t(cfg.site.retroFooter || cfg.site.footer)) + '</p>';
    if (S.mountDiagrams) S.mountDiagrams(S.qs('#retro'));
  }

  /* ---------------- 直快线封面 ----------------
     封面就是线路本身的地址（#/express），站点是 #/express/<id>。 */
  function firstStopOf(lineId) {
    var s = S.line(lineId) && S.line(lineId).stops;
    return (s && s[0]) || null;
  }

  function fillPortCover() {
    var el = S.qs('#portcover');
    if (!el) return;
    var sub = el.querySelector('.portcover__sub'),
        title = el.querySelector('.portcover__title'),
        go = el.querySelector('[data-act="port-enter"]'),
        out = el.querySelector('[data-act="port-exit"]');
    if (sub) sub.textContent = S.ut('portSub');
    if (title) title.textContent = S.ut('portTitle');
    if (go) go.textContent = S.ut('portEnter');
    if (out) out.textContent = S.ut('portExit');
  }

  function portCoverOpen() {
    var el = S.qs('#portcover');
    return !!(el && !el.hidden);
  }

  function showPortCover() {
    var el = S.qs('#portcover');
    if (!el) return;
    fillPortCover();
    el.hidden = false;
    el.classList.remove('is-out');
    void el.offsetWidth;
    el.classList.add('is-in');
  }

  function hidePortCover() {
    var el = S.qs('#portcover');
    if (!el || el.hidden) return;
    el.classList.remove('is-in');
    el.classList.add('is-out');
    var done = function () {
      if (!el.classList.contains('is-out')) return;
      el.hidden = true;
      el.classList.remove('is-out');
    };
    if (S.reduceMotion()) done();
    else w.setTimeout(done, 1700);
  }

  /* ---------------- 路由 ---------------- */
  S.go = function (lineId, projectId, postIdx) {
    if (!lineId) { location.hash = '#/'; return; }
    var h = '#/' + lineId + (projectId ? '/' + projectId : '');
    if (postIdx !== undefined && postIdx !== null) h += '/' + postIdx;
    location.hash = h;
  };
  S.goTags = function (slug) {
    location.hash = slug ? '#/tags/' + encodeURIComponent(slug) : '#/tags';
  };
  /* 标签结果里的一条 → 跳到它所在的线路与站点（文章还会自动展开） */
  S.goItem = function (id, postIdx) {
    var lid = S.linesOf(id)[0];
    if (!lid) return;
    S.go(lid, id, postIdx);
  };

  var HOME = { view: 'home', line: null, project: null, post: null, tag: null };

  function parseHash() {
    var raw = (location.hash || '').replace(/^#\/?/, '');
    var m = raw.split('/').filter(Boolean).map(function (x) {
      try { return decodeURIComponent(x); } catch (e) { return x; }
    });
    if (!m.length) return HOME;
    if (m[0] === 'tags') {
      return { view: 'tags', tag: m[1] || null, line: null, project: null, post: null };
    }
    var lid = m[0];
    var line = S.line(lid);
    if (!line || line.broken) return HOME;
    var stops = line.stops || [];
    /* 线路本身（不带站点）：作品集线给封面，其它线落到第一站 */
    if (!m[1]) {
      if (line.featureLayout) {
        return { view: 'cover', line: lid, project: null, post: null, tag: null };
      }
      return { view: 'line', line: lid, project: stops[0], post: null, tag: null };
    }
    var pid = stops.indexOf(m[1]) !== -1 ? m[1] : stops[0];
    var post = (m[2] !== undefined) ? parseInt(m[2], 10) : NaN;
    return { view: 'line', line: lid, project: pid,
             post: isNaN(post) ? null : post, tag: null };
  }

  function enterTravel() {
    travelling = true; D.body.classList.add('is-travelling');
  }
  function endTravel() {
    travelling = false; D.body.classList.remove('is-travelling');
  }

  function route(initial) {
    var next = parseHash();
    var prev = S.state;
    clearTimeout(resizeTimer); resizeTimer = null;
    resizeQueued = false;
    if (S.camCancel) S.camCancel();
    endTravel();

    if (S.era === 'retro') {
      if (next.view === 'cover') {
        var rs = next.line && firstStopOf(next.line);
        if (rs) next = { view: 'line', line: next.line, project: rs, post: null, tag: null };
      }
      S.state = next; syncDoc(); renderRetro(); w.scrollTo(0, 0); return;
    }

    var fromTags = (prev.view === 'tags');

    /* 标签页：没有线路图，内容占满整屏 */
    if (next.view === 'tags') {
      hidePortCover();
      S.state = next;
      endTravel();
      D.body.setAttribute('data-view', 'tags');
      syncToggles(); syncBarAuto(true);
      renderTagsPage(!initial);
      return;
    }

    /* 作品集封面：地址就是线路本身 */
    if (next.view === 'cover') {
      var anchor = firstStopOf(next.line);
      S.state = next;
      D.body.setAttribute('data-view', 'cover');
      var covFocus = S.focusLine() || next.line;
      S.setCurrentLine(covFocus);
      S.markActive(anchor, covFocus);
      S.updateMinimap();
      syncToggles(); syncBarAuto();
      clearPage();
      showPortCover();
      if (initial || fromTags || prev.view === 'cover') {
        S.camSnapLine(next.line, anchor); return;
      }
      if (prev.view === 'line') { S.camPan(next.line, anchor); return; }
      enterTravel();
      S.camJourney(next.line, anchor, endTravel);
      return;
    }

    /* 回中央站 */
    if (next.view === 'home') {
      hidePortCover();
      if (fromTags) {
        S.state = next; D.body.setAttribute('data-view', 'home');
        S.setCurrentLine(null); syncToggles(); syncBarAuto(true);
        S.camHome(false); clearPage(); return;
      }
      if (prev.view === 'home' && !initial) { S.state = next; return; }
      S.state = { view: 'home', line: prev.line, project: null };
      syncToggles(); syncBarAuto();
      if (initial) { D.body.setAttribute('data-view', 'home');
                     S.state.line = null; S.setCurrentLine(null); syncToggles(); syncBarAuto(true);
                     S.camHome(false); clearPage(); return; }
      enterTravel();
      S.camHome(true, function () {
        endTravel();
        S.state = next; D.body.setAttribute('data-view', 'home');
        S.setCurrentLine(null); syncToggles();
        setTimeout(clearPage, 420);          /* 等淡出走完再清，避免闪一下 */
      });
      return;
    }

    /* 进站点 */
    hidePortCover();
    var sameLineView = (prev.view === 'line' || prev.view === 'cover');
    S.state = next;
    D.body.setAttribute('data-view', 'line');
    var focus = S.focusLine() || next.line;
    S.setCurrentLine(focus);
    S.markActive(next.project, next.line);
    S.updateMinimap();
    syncToggles(); syncBarAuto();
    renderPage(next.line, next.project, sameLineView && !initial);

    if (next.post !== null && next.post !== undefined) openPost(next.post);

    if (initial || fromTags) { S.camSnapLine(next.line, next.project); return; }
    if (sameLineView) { S.camPan(next.line, next.project); return; }
    enterTravel();
    S.camJourney(next.line, next.project, endTravel);
  }

  function openPost(idx) {
    requestAnimationFrame(function () {
      var el = S.qsa('#content .post')[idx];
      if (!el) return;
      el.classList.add('is-open');
      el.scrollIntoView({ behavior: S.reduceMotion() ? 'auto' : 'smooth', block: 'start' });
    });
  }

  /* 素材还没放进来的时候不显示破图或黑框，显示一个虚线框写着它该是谁。
     error 事件不冒泡但会捕获，所以在 document 上挂一次就够，
     不用每次渲染都去遍历一遍。<video> 的加载失败报在它的 <source> 上，
     所以两种标签都要认。                                        */
  function catchMissingMedia() {
    D.addEventListener('error', function (e) {
      var el = e.target;
      if (!el || !el.tagName) return;
      var tag = el.tagName, box, file;
      if (tag === 'IMG') {
        box = (el.closest && el.closest('.img__box')) || el.parentNode;
        file = el.getAttribute('src') || '';
      } else if (tag === 'SOURCE') {
        box = el.closest && el.closest('.vbox');
        file = el.getAttribute('src') || '';
      } else { return; }
      if (!box || !box.classList) return;
      box.classList.add('is-missing');
      box.setAttribute('data-missing', file.split('/').pop());
    }, true);
  }

  /* ---------------- 事件 ---------------- */
  function delegate() {
    D.addEventListener('click', function (e) {
      var b = e.target.closest('button, a');
      if (!b) return;
      if (b.classList && b.classList.contains('hint-dot')) return;   /* 问号只管弹说明 */

      if (b.id === 'minimap' || b.closest('#minimap')) { S.go(null); return; }
      if (b.dataset && b.dataset.tag) { S.goTags(b.dataset.tag); return; }
      if (b.dataset && b.dataset.item) {
        S.goItem(b.dataset.item, b.dataset.post !== undefined ? +b.dataset.post : null); return;
      }
      if (b.dataset && b.dataset.goto) { S.go(S.state.line, b.dataset.goto); return; }
      if (b.dataset && b.dataset.sec) {
        var el = D.getElementById(b.dataset.sec);
        if (el) el.scrollIntoView({ behavior: S.reduceMotion() ? 'auto' : 'smooth', block: 'start' });
        return;
      }
      if (b.dataset && b.dataset.toggle === 'post') { b.closest('.post').classList.toggle('is-open'); return; }
      if (b.classList && b.classList.contains('chip') && b.dataset.line) {
        S.go(b.dataset.line); return;
      }

      var a = b.dataset && b.dataset.act;
      if (a === 'home') { S.go(null); return; }
      if (a === 'port-enter') {
        var lid = S.state.line;
        var st = lid && firstStopOf(lid);
        if (st) { hidePortCover(); S.go(lid, st); }
        return;
      }
      if (a === 'port-exit') { hidePortCover(); S.go(null); return; }
      if (a === 'tags') { S.goTags(null); return; }
      if (a === 'lang') {
        S.lang = S.lang === 'zh' ? 'en' : 'zh'; S.savePrefs(); syncDoc();
        if (S.era === 'retro') { renderRetro(); return; }
        if (S.hideTip) S.hideTip();
        relabelTopbar(); syncToggles(); S.refreshMapText(); S.updateMinimap(); buildHomeCard();
        if (portCoverOpen()) fillPortCover();
        if (S.state.view === 'home') S.camHome(false);   /* 卡片高度变了，重新让位 */
        if (S.state.view === 'tags') renderTagsPage(false);
        else if (S.state.view === 'line') renderPage(S.state.line, S.state.project, false);
        S.qs('#hint').textContent = S.ut('hint');
        return;
      }
      if (a === 'theme') {
        if (S.era === 'retro') return;
        S.theme = S.theme === 'light' ? 'dark' : 'light'; S.savePrefs(); syncDoc(); syncToggles();
        return;
      }
      if (a === 'era') {
        if (S.hideTip) S.hideTip();
        S.era = S.era === 'modern' ? 'retro' : 'modern'; S.savePrefs(); syncDoc(); syncToggles();
        if (S.era === 'retro') { hidePortCover(); route(true); }
        else { relabelTopbar(); S.refreshMapText(); route(true); }
        return;
      }
    });
  }

  function keys(e) {
    if (S.era === 'retro' || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === 'Escape') { S.go(null); return; }
    if (portCoverOpen()) return;
    if (/^[1-9]$/.test(e.key)) {
      var lid = S.hotkeys()[parseInt(e.key, 10) - 1];
      if (lid) S.go(lid);
      return;
    }
    if (S.state.view !== 'line') return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      var nb = S.neighbours(S.state.line, S.state.project);
      var t = e.key === 'ArrowRight' ? nb.next : nb.prev;
      if (t) S.go(S.state.line, t);
    }
  }

  /* ---------------- 启动 ---------------- */
  function flushResize() {
    if (!resizeQueued) return;
    resizeQueued = false;
    if (S.era === 'retro' || travelling) return;
    if (S.state.view === 'line' || S.state.view === 'home') S.resnap();
  }

  function init() {
    if (!S.config) { console.error('缺少 content/_config.js'); return; }
    S.prepare();
    S.loadPrefs();
    S.state = { view: 'home', line: null, project: null, post: null, tag: null };
    S.onCamSettled = flushResize;
    syncDoc();
    buildTopbar();
    S.buildMap();
    S.buildMinimap();
    S.buildTrains();
    S.buildTags();
    buildHomeCard();
    S.qs('#hint').textContent = S.ut('hint');
    delegate();
    initHelp();
    initBarPeek();
    catchMissingMedia();

    if (!location.hash) location.hash = '#/';
    route(true);

    w.addEventListener('hashchange', function () { route(false); });
    w.addEventListener('keydown', keys);

    w.addEventListener('resize', function () {
      clearTimeout(resizeTimer); resizeTimer = null;
      if (S.era === 'retro') return;
      if (travelling || D.body.classList.contains('cam-busy')) {
        resizeQueued = true;
        return;
      }
      var focus = S.focusLine ? S.focusLine() : null;
      var branchView = S.state.view === 'line' && focus &&
        S.line(focus) && S.line(focus).kind === 'branch';
      /* 分支视图直接按当前对准点重排，不等防抖，拖动窗口时也不会用旧镜头算位置 */
      if (branchView) { resizeQueued = false; S.resnap(); return; }
      resizeTimer = setTimeout(function () {
        if (S.era !== 'retro' && !travelling && !D.body.classList.contains('cam-busy')) {
          resizeQueued = false;
          S.resnap();
        }
      }, 150);
    });

    var mq = w.matchMedia && w.matchMedia('(prefers-color-scheme: dark)');
    if (mq && mq.addEventListener) {
      mq.addEventListener('change', function (ev) {
        if (!S.storedTheme()) { S.theme = ev.matches ? 'dark' : 'light'; syncDoc(); syncToggles(); }
      });
    }
  }

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();

})(window);
