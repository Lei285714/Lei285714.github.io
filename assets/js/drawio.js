/* ==========================================================================
   drawio.js — .drawio 图纸预览（只读）/ Read-only draw.io preview
   用 draw.io 官方的只读 viewer 以 iframe 嵌入，图纸的 XML 直接放在地址的
   片段里（#R…），所以不依赖你的站点是不是公开可访问。只看不改。

   取 XML 有两条路：
     1. xml  ── 直接写在内容文件里，哪儿都能用（包括 file:// 双击打开）
     2. src  ── 相对路径。浏览器在 file:// 下不允许读本地文件，
                所以这条路要在服务器上才有效（GitHub Pages 正常）

   兜底：poster（从 draw.io 导出的 SVG/PNG）。
   poster 一开始就显示着，只有在 iframe 真的加载出来之后才让位；
   拿不到 XML、断网、iframe 超时——任何一种情况 poster 都留在原地。
   两样都没有时显示一句说明和源文件下载链接，不会开天窗。
   老版里不加载 iframe，直接用 poster 或链接。
   ========================================================================== */
(function (w) {
  'use strict';
  var S = w.Site;

  function fallback(fig) {
    var box = fig.querySelector('.dio__box');
    if (!box) return;
    var msg = box.querySelector('.dio__msg');
    if (box.querySelector('.dio__poster')) { if (msg) msg.remove(); return; }
    if (msg) msg.textContent = S.ut('dioFail');
  }

  function mountOne(fig, cfg) {
    if (fig.dataset.mounted) return;
    fig.dataset.mounted = '1';

    var inline = fig.dataset.xml || '';
    var src = fig.dataset.src || '';
    var get = inline
      ? Promise.resolve(inline)
      : (src
          ? fetch(src).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.text(); })
          : Promise.reject(new Error('no source')));

    get.then(function (xml) {
      var box = fig.querySelector('.dio__box');
      var base = cfg.viewer || 'https://viewer.diagrams.net/?lightbox=1&nav=1&layers=1';
      var page = parseInt(fig.dataset.page || '0', 10) || 0;
      var url = base + (page ? '&page=' + page : '') + '#R' + encodeURIComponent(xml);

      /* 拿到 XML 就把「在 draw.io 中打开」的链接点亮 —— 新标签页里是整窗口，
         缩放和图层都正常。这是默认的查看方式。                            */
      var open = fig.querySelector('.dio__open');
      if (open) { open.href = url; open.hidden = false; }

      /* 内嵌预览是可选的：viewer 嵌在小框里时初始缩放很小，得手动放大，
         所以只在内容文件里写了 live: true 才嵌。                          */
      if (!fig.dataset.live) { fallback(fig); return; }

      var f = document.createElement('iframe');
      f.className = 'dio__frame';
      f.setAttribute('title', S.ut('dioTitle'));
      f.setAttribute('referrerpolicy', 'no-referrer');
      f.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-popups');

      /* 只有 iframe 真的加载出来才让 poster 让位；超时就当没发生过 */
      var settled = false;
      var timer = setTimeout(function () {
        if (settled) return;
        settled = true;
        f.remove();
        fallback(fig);
      }, cfg.timeout || 8000);

      f.addEventListener('load', function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        box.classList.add('has-viewer');
        var msg = box.querySelector('.dio__msg');
        if (msg) msg.remove();
      });
      f.addEventListener('error', function () {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        f.remove();
        fallback(fig);
      });

      /* 必须先进 DOM 再设 src：否则 iframe 尺寸还是 0，
         viewer 会按零尺寸算缩放，图纸出来会小得看不清。 */
      box.appendChild(f);
      f.src = url;
    }).catch(function () { fallback(fig); });
  }

  /* 内容渲染完之后调一次；页面上没有图纸时什么都不做。
     图纸滚到视野里才真正加载 —— 不能用 iframe 自带的 loading="lazy"，
     那样在滚到之前 load 事件不会来，会被超时误判成加载失败。          */
  S.mountDiagrams = function (root) {
    var cfg = S.config.drawio || {};
    if (cfg.enabled === false) return;
    var figs = S.qsa('.blk-drawio', root || document);
    if (!figs.length) return;
    if (S.era === 'retro') {          /* 老版不嵌 iframe，poster / 链接已经在 HTML 里 */
      figs.forEach(fallback);
      return;
    }
    if (!w.IntersectionObserver) {
      figs.forEach(function (f) { mountOne(f, cfg); });
      return;
    }
    var io = new w.IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        mountOne(en.target, cfg);
      });
    }, { root: S.qs('#content'), rootMargin: '400px 0px' });
    figs.forEach(function (f) { io.observe(f); });
  };

})(window);
