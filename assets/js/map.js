/* ==========================================================================
   map.js — 地铁平面 + 镜头 / Metro plane + camera
   整站是一张平面。首页停在中央站；点线路时镜头沿线上行 → 略微右倾 →
   右移 → 回正，落到顶部的条形图上。全程线路不出画。
   ========================================================================== */
(function (w) {
  'use strict';
  var S = w.Site, D = document;

  var PAD = 260;
  var bounds = null, planeEl = null, stageEl = null;
  var cam = { tx: 0, ty: 0, k: 1, r: 0 };
  var raf = null;

  /* ---------- 尺寸 ---------- */
  function cssVar(n) { return parseFloat(getComputedStyle(D.documentElement).getPropertyValue(n)); }
  function topbarH() { return cssVar('--topbar-h') || 72; }
  function stripH()  { return cssVar('--strip-h') || 240; }
  S.stripH = stripH;

  /* 顶栏收起进度。0 = 完全展开，1 = 完全收起。 */
  var curShift = 0;
  S.setBarShift = function (v) {
    curShift = Math.max(0, Math.min(1, v));
    /* 必须写在 :root 上 —— --topbar-h 的 calc() 定义在 :root，
       写到 body 上那边读不到，就只有 transform 在动、版面不跟。 */
    D.documentElement.style.setProperty('--bar-shift', curShift.toFixed(4));
  };
  S.barShift = function () { return curShift; };
  function targetShift() { return S.targetBarShift ? S.targetBarShift() : 0; }

  /* 首页的舞台高度要按顶栏「最终」占多高来算，不能用转场途中的瞬时值 */
  function reservedBarH() {
    var bh = parseFloat(cssVar('--bar-h')) || 60;
    return bh * (1 - targetShift());
  }
  function stageHFor(view) {
    return view === 'line' ? stripH() : (w.innerHeight - reservedBarH());
  }
  /* 窗口窄的时候首页那张卡片会横在底边上，会压住向下那条线的线路名。
     这里量一下它占了多高，让首页的取景整体上移，把底边让出来。
     卡片只占右下一角（宽度不到七成）时不必让位。                     */
  function homeReserve() {
    var card = S.qs('#homecard');
    if (!card) return 0;
    var cs = w.getComputedStyle(card);
    if (cs.display === 'none') return 0;
    var r = card.getBoundingClientRect();
    if (!r.height || r.width < w.innerWidth * 0.7) return 0;
    return Math.max(0, Math.min(stageHFor('home') * 0.6, w.innerHeight - r.top));
  }
  function homeUsableH() { return stageHFor('home') - homeReserve(); }

  function anchorFor(view) {
    var W = w.innerWidth;
    if (view === 'line') {
      var mini = stripH();
      return { x: mini + (W - mini) / 2, y: stripH() / 2 };
    }
    return { x: W / 2, y: homeUsableH() / 2 };
  }
  function finalK(lineId) {
    var span = S.line(lineId).viewSpan || 510;
    return stripH() / span;
  }
  function homeK() {
    var hm = S.config.home;
    /* 用「让出卡片之后」的可用高度来算缩放，地图才不会被挤到卡片底下 */
    return Math.min(w.innerWidth / hm.fitW, homeUsableH() / hm.fitH);
  }

  /* ---------- 变换 ---------- */
  function rad(d) { return d * Math.PI / 180; }
  function place(look, anchor, r, k) {
    var c = Math.cos(rad(r)), s = Math.sin(rad(r));
    return {
      r: r, k: k,
      tx: anchor.x - k * (look.x * c - look.y * s),
      ty: anchor.y - k * (look.x * s + look.y * c)
    };
  }
  function screenToWorld(q) {
    var c = Math.cos(rad(-cam.r)), s = Math.sin(rad(-cam.r));
    var dx = (q.x - cam.tx) / cam.k, dy = (q.y - cam.ty) / cam.k;
    return { x: dx * c - dy * s, y: dx * s + dy * c };
  }
  function apply() {
    planeEl.style.transform =
      'translate(' + cam.tx.toFixed(2) + 'px,' + cam.ty.toFixed(2) + 'px) ' +
      'rotate(' + cam.r.toFixed(3) + 'deg) scale(' + cam.k.toFixed(4) + ')';
  }
  function setStageH(h) { stageEl.style.height = h + 'px'; }

  /* ---------- 镜头补间 ---------- */
  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  var pendingDone = null;
  function stopTween() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    D.body.classList.remove('cam-busy');
    /* 转场被打断时也要把收尾回调跑掉，否则幕布会一直挂着 */
    if (pendingDone) { var f = pendingDone; pendingDone = null; f(); }
  }

  /* 用户在转场途中拖动/滚动：立刻结束转场并落到该落的位置，再响应操作 */
  function interrupt() {
    if (!raf) return;
    stopTween();
    if (S.state.view === 'line' && S.state.line) S.camSnapLine(S.state.line, S.state.project);
    else S.camHome(false);
  }

  /* states: [{look:{x,y}, r, k, at}] ；at 为 0..1，首尾必须是 0 和 1 */
  function runTween(states, fromView, toView, dur, done) {
    stopTween();
    pendingDone = done || null;
    if (S.reduceMotion()) dur = 1;
    var a0 = anchorFor(fromView), a1 = anchorFor(toView);
    var h0 = parseFloat(stageEl.style.height) || stageHFor(fromView), h1 = stageHFor(toView);
    var s0 = curShift, s1 = targetShift();
    var t0 = performance.now();
    D.body.classList.add('cam-busy');

    function frame(now) {
      var t = Math.min(1, (now - t0) / dur), e = ease(t);
      /* 找到当前所在的关键帧区间 */
      var i = 0;
      while (i < states.length - 2 && e > states[i + 1].at) i++;
      var A = states[i], B = states[i + 1];
      var lt = (B.at === A.at) ? 1 : (e - A.at) / (B.at - A.at);
      lt = Math.max(0, Math.min(1, lt));
      var look = { x: lerp(A.look.x, B.look.x, lt), y: lerp(A.look.y, B.look.y, lt) };
      var r = lerp(A.r, B.r, lt), k = lerp(A.k, B.k, lt);
      var anchor = { x: lerp(a0.x, a1.x, e), y: lerp(a0.y, a1.y, e) };
      setStageH(lerp(h0, h1, e));
      if (s0 !== s1) S.setBarShift(lerp(s0, s1, e));   /* 顶栏跟着镜头一起走 */
      cam = place(look, anchor, r, k);
      apply();
      if (t < 1) raf = requestAnimationFrame(frame);
      else {
        raf = null; pendingDone = null;
        S.setBarShift(s1);
        D.body.classList.remove('cam-busy');
        if (done) done();
      }
    }
    raf = requestAnimationFrame(frame);
  }

  /* 条形图里横向可看的范围，超出就夹住 —— 拐角因此永远不进画面 */
  function clampLookX(lineId, lookX, k) {
    if (!lineId) return lookX;
    var r = S.railRange(lineId);
    var half = (w.innerWidth - stripH()) / (2 * k);
    var lo = r.min + half, hi = r.max - half;
    if (lo > hi) return (r.min + r.max) / 2;
    return Math.max(lo, Math.min(hi, lookX));
  }
  S.clampLookX = clampLookX;

  function currentLook(view) {
    var a = anchorFor(view);
    return screenToWorld(a);
  }

  /* ---------- 对外的三个镜头动作 ---------- */

  /* 首页：停在中央站 */
  S.camHome = function (animate, done) {
    var k = homeK(), look = { x: S.config.home.look[0], y: S.config.home.look[1] };
    if (!animate) {
      stopTween(); S.setBarShift(targetShift()); setStageH(stageHFor('home'));
      cam = place(look, anchorFor('home'), 0, k); apply(); if (done) done(); return;
    }
    var from = { look: currentLook('line'), r: cam.r, k: cam.k, at: 0 };
    var L = S.state.line && S.line(S.state.line);
    var mid = [];
    if (L && L.journey) {
      var lid0 = S.state.line;
      mid = L.journey.slice().reverse().map(function (j, i, arr) {
        return { look: S.waypoint(lid0, j), r: j.r, k: finalK(lid0) * j.kMul,
                 at: (j.at !== undefined) ? (1 - j.at) : (i + 1) / (arr.length + 1) };
      });
    }
    runTween([from].concat(mid, [{ look: look, r: 0, k: k, at: 1 }]),
      'line', 'home', S.config.motion.duration, done);
  };

  /* 从中央站出发，沿线路进站 */
  S.camJourney = function (lineId, projectId, done) {
    var L = S.line(lineId), fk = finalK(lineId);
    var target = { x: clampLookX(lineId, S.config.slots[projectId] !== undefined
        ? S.config.slots[projectId] : S.posOn(projectId, lineId).x, fk), y: L.viewCenterY || 0 };
    var from = { look: currentLook('home'), r: cam.r, k: cam.k, at: 0 };
    var mid = (L.journey || []).map(function (j, i, arr) {
      return { look: S.waypoint(lineId, j), r: j.r, k: fk * j.kMul,
               at: (j.at !== undefined) ? j.at : (i + 1) / (arr.length + 1) };
    });
    runTween([from].concat(mid, [{ look: target, r: 0, k: fk, at: 1 }]),
      'home', 'line', S.config.motion.duration, done);
  };

  /* 已经在走廊里：就近平移（跳站 / 换线都走这里） */
  S.camPan = function (lineId, projectId, done) {
    var L = S.line(lineId), fk = finalK(lineId);
    var target = { x: clampLookX(lineId, S.config.slots[projectId] !== undefined
        ? S.config.slots[projectId] : S.posOn(projectId, lineId).x, fk), y: L.viewCenterY || 0 };
    var from = { look: currentLook('line'), r: cam.r, k: cam.k, at: 0 };
    var dx = Math.abs(target.x - from.look.x);
    var dur = Math.min(900, 320 + dx * 0.16);
    runTween([from, { look: target, r: 0, k: fk, at: 1 }], 'line', 'line', dur, done);
  };

  /* ---------- 绘制 ---------- */
  function d(pts) { return pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0] + ' ' + p[1]; }).join(' '); }

  function computeBounds() {
    var xs = [], ys = [];
    S.lineIds().forEach(function (lid) {
      var L = S.line(lid);
      (L.paths || []).forEach(function (pl) { pl.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
      if (L.nameAt) { xs.push(L.nameAt[0]); ys.push(L.nameAt[1]); }
    });
    Object.keys(S.config.positions).forEach(function (id) {
      var p = S.config.positions[id]; xs.push(p[0]); ys.push(p[1]);
    });
    var C = S.config.corridor;
    if (C) {
      S.corridorLines().forEach(function (cor) {
        var rows = S.line(cor).rows || {};
        Object.keys(rows).forEach(function (lid) {
          xs.push(C.companionStart - C.approach);
          ys.push(rows[lid] + C.approach); ys.push(rows[lid] - C.approach);
        });
      });
    }
    var minX = Math.min.apply(null, xs) - PAD, maxX = Math.max.apply(null, xs) + PAD;
    var minY = Math.min.apply(null, ys) - PAD, maxY = Math.max.apply(null, ys) + PAD;
    return { minX: minX, minY: minY, maxX: maxX, maxY: maxY, w: maxX - minX, h: maxY - minY };
  }

  function grid() {
    var step = 220, o = [];
    for (var x = Math.ceil(bounds.minX / step) * step; x < bounds.maxX; x += step)
      o.push('<line class="grid-line" x1="' + x + '" y1="' + bounds.minY + '" x2="' + x + '" y2="' + bounds.maxY + '"/>');
    for (var y = Math.ceil(bounds.minY / step) * step; y < bounds.maxY; y += step)
      o.push('<line class="grid-line" x1="' + bounds.minX + '" y1="' + y + '" x2="' + bounds.maxX + '" y2="' + y + '"/>');
    return '<g class="grid">' + o.join('') + '</g>';
  }

  function tracks() {
    var o = [];
    /* 主线：真实的网络，首页看到的就是它们 */
    S.lineIds().forEach(function (lid) {
      var L = S.line(lid);
      (L.paths || []).forEach(function (pl) {
        o.push('<path class="track" data-line="' + lid + '" d="' + d(pl) + '" stroke="' + L.color + '"/>');
        o.push('<path class="track-hit" data-line="' + lid + '" d="' + d(pl) + '"/>');
      });
    });
    /* 伴随轨道：从主线的另一侧 45° 斜着趋近，再拐平。
       斜线的左端点落在条形图上下视野之外，所以永远看不到它从哪儿开始。 */
    var C = S.config.corridor;
    if (C) {
      S.corridorLines().forEach(function (cor) {
        var rows = S.line(cor).rows || {}, mainRow = S.line(cor).row || 0;
        S.corridorLines().forEach(function (lid) {
          if (lid === cor) return;
          var y = rows[lid];
          var sign = ((S.line(lid).row || 0) - mainRow) > 0 ? 1 : -1;  /* 在主线下方就从下面上来 */
          var a = C.approach;
          o.push('<path class="track" data-line="' + lid + '" data-corridor="' + cor + '" d="' +
            d([[C.companionStart - a, y + sign * a], [C.companionStart, y], [C.endX, y]]) +
            '" stroke="' + S.line(lid).color + '"/>');
        });
      });
    }
    return '<g class="tracks">' + o.join('') + '</g>';
  }

  /* 首页那两条线上没有站点，所以线路名本身就是入口。
     文字不吃鼠标事件，靠它背后一块透明矩形来接点击，命中面积大得多。 */
  function nameGeom(lid) {
    var L = S.line(lid);
    var txt = S.t(L.label) + (L.arrow ? ' ' + L.arrow : '');
    var fs = (L.kind === 'corridor') ? 42 : 30;
    var wdt = txt.length * fs * 1.02, hgt = fs * 1.6;
    var anchor = L.nameAt[2] || 'middle';
    var x = L.nameAt[0];
    if (anchor === 'end') x -= wdt; else if (anchor === 'middle') x -= wdt / 2;
    return { txt: txt, anchor: anchor, x: x - 16, y: L.nameAt[1] - hgt * 0.78, w: wdt + 32, h: hgt };
  }

  function lineNames() {
    return '<g class="line-names">' + S.lineIds().map(function (lid) {
      var L = S.line(lid); if (!L.nameAt) return '';
      var g = nameGeom(lid);
      return '<g class="line-name-g" data-line="' + lid + '" role="button" tabindex="0"' +
        ' aria-label="' + S.esc(S.t(L.label)) + '">' +
        '<rect class="line-hit" x="' + g.x.toFixed(1) + '" y="' + g.y.toFixed(1) +
        '" width="' + g.w.toFixed(1) + '" height="' + g.h.toFixed(1) + '"/>' +
        '<text class="line-name" data-kind="' + L.kind + '" x="' + L.nameAt[0] + '" y="' + L.nameAt[1] +
        '" text-anchor="' + g.anchor + '" fill="' + L.color + '">' + S.esc(g.txt) + '</text></g>';
    }).join('') + '</g>';
  }

  /* 重合站点之间的竖向连接虚线，每条走廊各画一套 */
  function ticks() {
    var C = S.config.corridor;
    if (!C) return '';
    var shared = S.allIds().filter(function (id) { return S.isCorridor(id) && S.isShared(id); });
    var o = [];
    S.corridorLines().forEach(function (cor) {
      var rows = S.line(cor).rows || {};
      shared.forEach(function (id) {
        var ys = S.linesOf(id)
          .filter(function (l) { return S.line(l).kind === 'corridor'; })
          .map(function (l) { return rows[l]; });
        if (ys.length < 2) return;
        var x = S.config.slots[id];
        o.push('<line class="link-tick" data-corridor="' + cor + '" data-id="' + id + '" x1="' + x +
          '" y1="' + Math.min.apply(null, ys) + '" x2="' + x + '" y2="' + Math.max.apply(null, ys) + '"/>');
      });
    });
    return '<g class="ticks">' + o.join('') + '</g>';
  }

  function markerBody(id, lineId, x, y, corId) {
    var L = S.line(lineId);
    var corridor = !!corId;
    var shared = corridor && S.isShared(id);
    var above = corridor ? (L.labelSide !== 'bottom') : false;
    var lab = S.mapLabelOf(id);
    var code = (L.code || '') + (L.stops.indexOf(id) + 1);

    var cls = 'mk mk--' + (corridor ? 'corridor' : 'info') + (shared ? ' mk--shared' : '');
    var size = shared ? 40 : 34, h = size / 2;
    var lblY = above ? -46 : 50, codeY = above ? -72 : 76;
    if (!corridor) { lblY = 54; codeY = 90; }

    return '<g class="' + cls + '" data-line="' + lineId + '" data-id="' + id + '"' +
      (corId ? ' data-corridor="' + corId + '"' : '') +
      ' data-on="' + S.linesOf(id).join(' ') + '"' + (shared ? ' data-shared="1"' : '') +
      ' transform="translate(' + x + ',' + y + ')" style="--mk-color:' + L.color + '"' +
      ' role="button" tabindex="0" aria-label="' + S.esc(S.titleOf(id)) + '">' +
      '<rect class="mk__hit" x="-72" y="-72" width="144" height="144"/>' +
      (shared
        ? '<rect class="mk__sq" x="' + (-h) + '" y="' + (-h) + '" width="' + size + '" height="' + size + '" transform="rotate(45)"/>'
        : '<rect class="mk__sq" x="' + (-h) + '" y="' + (-h) + '" width="' + size + '" height="' + size + '"/>') +
      '<rect class="mk__ring" x="-46" y="-46" width="92" height="92"/>' +
      '<text class="mk__label" x="0" y="' + lblY + '" text-anchor="middle">' + S.esc(lab) + '</text>' +
      '<text class="mk__num" x="0" y="' + codeY + '" text-anchor="middle">' + S.esc(code) + '</text>' +
      '</g>';
  }

  function markers() {
    var o = [];
    /* 信息线站点 */
    S.lineIds().filter(function (l) { return S.line(l).kind !== 'corridor'; })
      .forEach(function (lid) {
        S.line(lid).stops.forEach(function (id) {
          var p = S.posOn(id, lid);
          o.push(markerBody(id, lid, p.x, p.y, null));
        });
      });
    /* 每条走廊里，三条线各排一行 */
    S.corridorLines().forEach(function (cor) {
      var rows = S.line(cor).rows || {};
      S.corridorLines().forEach(function (lid) {
        S.line(lid).stops.forEach(function (id) {
          o.push(markerBody(id, lid, S.config.slots[id], rows[lid], cor));
        });
      });
    });
    /* 中央站 */
    var c = S.config.positions[S.config.centralId] || [0, 0];
    o.push('<g class="mk mk--central" data-id="' + S.config.centralId + '" data-home="1"' +
      ' transform="translate(' + c[0] + ',' + c[1] + ')" role="button" tabindex="0">' +
      '<rect class="mk__hit" x="-70" y="-70" width="140" height="140"/>' +
      '<rect class="mk__sq" x="-30" y="-30" width="60" height="60"/>' +
      '<rect class="mk__core" x="-11" y="-11" width="22" height="22"/>' +
      '<text class="mk__label" x="58" y="62" text-anchor="start">' + S.esc(S.ut('home')) + '</text>' +
      '</g>');
    return '<g class="markers">' + o.join('') + '</g>';
  }

  S.buildMap = function () {
    stageEl = S.qs('#stage'); planeEl = S.qs('#plane');
    bounds = computeBounds();
    planeEl.innerHTML =
      '<svg id="map" xmlns="http://www.w3.org/2000/svg" width="' + bounds.w + '" height="' + bounds.h +
      '" viewBox="' + bounds.minX + ' ' + bounds.minY + ' ' + bounds.w + ' ' + bounds.h + '">' +
      grid() + tracks() + ticks() + lineNames() + markers() + '</svg>';
    var svg = S.qs('#map', planeEl);
    svg.style.position = 'absolute';
    svg.style.left = bounds.minX + 'px';
    svg.style.top = bounds.minY + 'px';
    bindInput();
  };

  S.refreshMapText = function () {
    S.qsa('.mk[data-id]', planeEl).forEach(function (g) {
      var id = g.dataset.id, lab = g.querySelector('.mk__label');
      if (!lab) return;
      lab.textContent = g.dataset.home ? S.ut('home') : S.mapLabelOf(id);
      g.setAttribute('aria-label', S.titleOf(id));
    });
    S.qsa('.line-name-g', planeEl).forEach(function (grp) {
      var lid = grp.dataset.line, g = nameGeom(lid);
      grp.querySelector('.line-name').textContent = g.txt;
      grp.setAttribute('aria-label', S.t(S.line(lid).label));
      var r = grp.querySelector('.line-hit');
      r.setAttribute('x', g.x.toFixed(1)); r.setAttribute('y', g.y.toFixed(1));
      r.setAttribute('width', g.w.toFixed(1)); r.setAttribute('height', g.h.toFixed(1));
    });
  };

  /* ---------- 高亮 ---------- */
  S.setCurrentLine = function (lineId) {
    /* 只显示当前走廊里的那一套轨道与站点，别的走廊整组藏起来 */
    S.qsa('[data-corridor]', planeEl).forEach(function (el) {
      el.classList.toggle('off-corridor', el.dataset.corridor !== lineId);
    });
    S.qsa('.track', planeEl).forEach(function (el) {
      el.classList.toggle('is-current', el.dataset.line === lineId && !el.dataset.corridor);
    });
    S.qsa('.mk[data-line]', planeEl).forEach(function (el) {
      el.classList.toggle('is-current-line', el.dataset.line === lineId);
      var on = (el.dataset.on || '').split(' ');
      el.classList.toggle('is-linked', !!lineId && on.indexOf(lineId) !== -1);
    });
    S.qsa('.link-tick', planeEl).forEach(function (el) {
      var on = S.linesOf(el.dataset.id);
      el.classList.toggle('is-off', !!lineId && on.indexOf(lineId) === -1);
    });
  };
  S.markActive = function (id, lineId) {
    S.qsa('.mk', planeEl).forEach(function (el) {
      el.classList.toggle('is-active',
        el.dataset.id === id && el.dataset.line === lineId &&
        (!el.dataset.corridor || el.dataset.corridor === lineId));
    });
  };

  /* ---------- 交互 ---------- */
  function clampPan() {
    var a = anchorFor('line');
    var lookX = (a.x - cam.tx) / cam.k;
    cam.tx = a.x - cam.k * clampLookX(S.state.line, lookX, cam.k);
  }

  function bindInput() {
    var dragging = false, moved = false, last = null;

    stageEl.addEventListener('pointerdown', function (e) {
      /* 地图标签被划中后，下一次点击会先取消选中而不是跳站 */
      var sel = window.getSelection && window.getSelection();
      if (sel && sel.removeAllRanges && sel.rangeCount) sel.removeAllRanges();
      if (e.target.closest('.mk')) return;
      if (S.state.view !== 'line') return;      /* 首页不拖动 */
      interrupt();
      dragging = true; moved = false; last = { x: e.clientX, y: e.clientY };
      stageEl.classList.add('is-dragging');
      try { stageEl.setPointerCapture(e.pointerId); } catch (x) {}
    });
    stageEl.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var dx = e.clientX - last.x, dy = e.clientY - last.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
      cam.tx += dx;
      if (S.state.view !== 'line') cam.ty += dy;   /* 条形图里只允许横向 */
      else clampPan();
      last = { x: e.clientX, y: e.clientY };
      apply();
    });
    function end(e) {
      if (!dragging) return;
      dragging = false; stageEl.classList.remove('is-dragging');
      try { stageEl.releasePointerCapture(e.pointerId); } catch (x) {}
    }
    stageEl.addEventListener('pointerup', end);
    stageEl.addEventListener('pointercancel', end);

    /* 只有条形图能滚动（横向翻线路），首页镜头是固定的 */
    stageEl.addEventListener('wheel', function (e) {
      if (S.state.view !== 'line') return;
      e.preventDefault(); interrupt();
      cam.tx -= e.deltaY * 0.6 + e.deltaX * 0.6;
      clampPan();
      apply();
    }, { passive: false });

    stageEl.addEventListener('click', function (e) {
      if (moved) return;
      var mk = e.target.closest('.mk');
      if (mk) {
        if (mk.dataset.home) { S.go(null); return; }
        S.go(mk.dataset.line, mk.dataset.id); return;
      }
      var tr = e.target.closest('.line-name-g') || e.target.closest('.track-hit');
      if (tr && tr.dataset.line) { S.go(tr.dataset.line); }
    });
    stageEl.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var mk = e.target.closest && e.target.closest('.mk');
      if (mk) { e.preventDefault();
        if (mk.dataset.home) S.go(null); else S.go(mk.dataset.line, mk.dataset.id); return; }
      var ln = e.target.closest && e.target.closest('.line-name-g');
      if (ln) { e.preventDefault(); S.go(ln.dataset.line); }
    });
  }

  /* 直接落位，不做动画（首次加载带哈希时用） */
  S.camSnapLine = function (lineId, projectId) {
    stopTween();
    var L = S.line(lineId), fk = finalK(lineId);
    var x = (S.config.slots[projectId] !== undefined)
      ? S.config.slots[projectId] : S.posOn(projectId, lineId).x;
    S.setBarShift(targetShift());
    setStageH(stageHFor('line'));
    cam = place({ x: clampLookX(lineId, x, fk), y: L.viewCenterY || 0 }, anchorFor('line'), 0, fk);
    apply();
  };

  S.resnap = function () {
    if (S.state.view === 'line') S.camPan(S.state.line, S.state.project);
    else S.camHome(false);
  };

})(window);
