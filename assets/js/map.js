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
  var camLook = { x: 0, y: 0 };   /* 镜头当前对准的世界点，窗口缩放时据此保位 */
  var raf = null;

  /* ---------- 尺寸 ---------- */
  function cssVar(n) { return parseFloat(getComputedStyle(D.documentElement).getPropertyValue(n)); }
  function barH()    { return cssVar('--bar-h') || 60; }
  function topbarH() { return cssVar('--topbar-h') || 72; }
  function stripH()  { return cssVar('--strip-h') || 240; }
  S.stripH = stripH;

  /* 顶栏收起进度。0 = 完全展开，1 = 完全收起。 */
  var curShift = 0, curHold = 0, camFocus = null;
  S.setBarShift = function (v) {
    curShift = Math.max(0, Math.min(1, v));
    /* 必须写在 :root 上 —— --topbar-h 的 calc() 定义在 :root，
       写到 body 上那边读不到，就只有 transform 在动、版面不跟。 */
    D.documentElement.style.setProperty('--bar-shift', curShift.toFixed(4));
  };
  S.barShift = function () { return curShift; };
  /* 分支聚焦展开位：顶栏收起时，把让出来的高度继续留给地图条带 */
  S.setStripHold = function (v) {
    curHold = Math.max(0, Math.min(1, v));
    D.documentElement.style.setProperty('--strip-hold', curHold.toFixed(4));
  };
  S.stripHold = function () { return curHold; };
  function targetShift() { return S.targetBarShift ? S.targetBarShift() : 0; }
  function targetHold() { return S.targetStripHold ? S.targetStripHold() : 0; }

  function isBranch(lineId) {
    return !!(lineId && S.line(lineId) && S.line(lineId).kind === 'branch');
  }

  /* 首页的舞台高度要按顶栏「最终」占多高来算，不能用转场途中的瞬时值 */
  function reservedBarH() {
    return barH() * (1 - targetShift());
  }
  function stageHFor(view) {
    if (view === 'line') {
      var sh = targetShift(), hd = targetHold();
      return stripH() + barH() * sh * hd;
    }
    return w.innerHeight - reservedBarH();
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

  function stageBandH(shift, hold) {
    return stripH() + barH() * shift * hold;
  }
  function miniNow() { return stageBandH(curShift, curHold); }

  function anchorFor(view, target) {
    var W = w.innerWidth;
    if (view === 'line') {
      var mini = target ? stageBandH(targetShift(), targetHold()) : miniNow();
      return { x: mini + (W - mini) / 2, y: stripH() / 2 };
    }
    return { x: W / 2, y: homeUsableH() / 2 };
  }
  function finalK(lineId) {
    var span = S.line(lineId).viewSpan || (isBranch(lineId) ? 320 : 510);
    return stripH() / span;
  }
  /* 分支视图：父站压在条带下沿，站点可以滚到条带上下留白附近，轨道继续伸出屏幕。
     纵向范围按 stopBox 的上下界双向推导，向上、向下、拐弯或斜线的分支都成立。 */
  function branchScroll(lineId, k, bandH) {
    var L = S.line(lineId);
    var sb = L.stopBox || { minX: L.attach.x, maxX: L.attach.x, minY: L.attach.y, maxY: L.attach.y };
    var P = S.line(L.parent) || {};
    var anchorY = stripH() / 2;
    var reserve = (P.labelSide === 'bottom') ? (8 + 80 * k) : 30;
    var attachScreen = bandH - reserve;
    var initY = L.attach.y - (attachScreen - anchorY) / k;
    var topMargin = Math.min(80, bandH * 0.25);
    var bottomMargin = 30;
    var topLimit = sb.minY + (anchorY - topMargin) / k;
    var bottomLimit = sb.maxY - (bandH - bottomMargin - anchorY) / k;
    return {
      minY: Math.min(initY, topLimit),
      maxY: Math.max(initY, bottomLimit, topLimit),
      initY: initY, minX: sb.minX, maxX: sb.maxX
    };
  }
  function branchXRange(lineId) {
    var L = S.line(lineId);
    var sb = L.stopBox || { minX: L.attach.x, maxX: L.attach.x };
    var r = S.railRange(L.parent);
    return {
      min: Math.min(r.min, sb.minX - 180),
      max: Math.max(r.max, sb.maxX + 180)
    };
  }
  function branchTarget(lineId, projectId, keepOnly) {
    var L = S.line(lineId);
    var k = finalK(lineId);
    var bandH = stageBandH(targetShift(), targetHold());
    var sc = branchScroll(lineId, k, bandH);
    var anchorY = stripH() / 2;
    var keep = camFocus === lineId && isBranch(camFocus);
    var cur = keep ? camLook : null;
    var lookX = cur ? cur.x : (sc.minX + sc.maxX) / 2;
    var lookY = cur ? cur.y : sc.initY;
    var halfW = (w.innerWidth - bandH) / (2 * k);
    var rx = branchXRange(lineId);
    var loX = rx.min + halfW, hiX = rx.max - halfW;

    /* 点在分支里的站点上时保证它落在可见范围内；已经看得见就保持当前滚动位置。
       窗口缩放只保位，不因当前站贴近边缘而重新滚动。 */
    var pos = !keepOnly && projectId && L.pos && L.pos[projectId];
    if (pos) {
      var margin = 24;
      var sy = anchorY + k * (pos.y - lookY);
      if (sy < margin || sy > bandH - margin)
        lookY = pos.y - ((bandH / 2) - anchorY) / k;
      if (Math.abs(pos.x - lookX) > halfW - margin / k) lookX = pos.x;
    }
    /* 缩放时保持原对准点，不因断点处条带尺寸变化而把纵向位置夹走 */
    if (!keepOnly) lookY = Math.max(sc.minY, Math.min(sc.maxY, lookY));
    lookX = loX > hiX ? (rx.min + rx.max) / 2 : Math.max(loX, Math.min(hiX, lookX));
    return { look: { x: lookX, y: lookY }, k: k };
  }
  function targetFor(lineId, projectId, keepOnly) {
    var focus = S.focusLine(lineId, projectId) || lineId;
    if (isBranch(focus)) return branchTarget(focus, projectId, keepOnly);
    var L = S.line(lineId), fk = finalK(lineId);
    var x = (S.config.slots[projectId] !== undefined)
      ? S.config.slots[projectId] : S.posOn(projectId, lineId).x;
    return { look: { x: clampLookX(lineId, x, fk), y: L.viewCenterY || 0 }, k: fk };
  }
  function homeK() {
    var hm = S.config.home;
    /* 用「让出卡片之后」的可用高度来算缩放，地图才不会被挤到卡片底下 */
    return Math.min(w.innerWidth / hm.fitW, homeUsableH() / hm.fitH);
  }

  /* ---------- 变换 ---------- */
  function rad(d) { return d * Math.PI / 180; }
  function place(look, anchor, r, k) {
    camLook = { x: look.x, y: look.y };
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
  function stopTween(runDone) {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    D.body.classList.remove('cam-busy');
    /* 转场被打断时默认跑掉收尾回调，否则幕布会一直挂着；
       路由切换先调 camCancel，旧回调直接丢弃，不能覆盖新页面状态。 */
    if (pendingDone) {
      var f = pendingDone;
      pendingDone = null;
      if (runDone !== false) f();
    }
  }
  S.camCancel = function () { stopTween(false); };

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
    var a0 = anchorFor(fromView, false), a1 = anchorFor(toView, true);
    var h0 = parseFloat(stageEl.style.height) || stageHFor(fromView), h1 = stageHFor(toView);
    var s0 = curShift, s1 = targetShift();
    var holdTarget = targetHold();
    var hold0 = curHold, hold1 = holdTarget;
    var interp = false, resetHold = false;
    if (s0 !== s1) {
      if (s1 === 1 && holdTarget === 1) {
        /* 进入分支视图：先立起展开位，内容区不动，顶栏让出的高度并入地图条带 */
        S.setStripHold(1);
        hold0 = 1; hold1 = 1;
      } else if (s1 === 0 && holdTarget === 0 && curHold === 1) {
        /* 离开分支：整个动画期间保持展开，顶栏完全落下后再归零 */
        hold0 = 1; hold1 = 1;
        resetHold = true;
      }
    } else if (hold0 !== holdTarget) {
      interp = true;   /* 顶栏已经收起或展开时切换分支，平滑过渡条带高度 */
    }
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
      if (interp) S.setStripHold(lerp(hold0, hold1, e));
      cam = place(look, anchor, r, k);
      apply();
      if (t < 1) raf = requestAnimationFrame(frame);
      else {
        raf = null; pendingDone = null;
        S.setBarShift(s1);
        if (interp) S.setStripHold(holdTarget);
        if (resetHold) S.setStripHold(0);
        D.body.classList.remove('cam-busy');
        if (done) done();
        if (S.onCamSettled) S.onCamSettled();
      }
    }
    raf = requestAnimationFrame(frame);
  }

  /* 条形图里横向可看的范围，超出就夹住 —— 拐角因此永远不进画面 */
  function clampLookX(lineId, lookX, k) {
    if (!lineId) return lookX;
    var r = S.railRange(lineId);
    var half = (w.innerWidth - miniNow()) / (2 * k);
    var lo = r.min + half, hi = r.max - half;
    if (lo > hi) return (r.min + r.max) / 2;
    return Math.max(lo, Math.min(hi, lookX));
  }
  S.clampLookX = clampLookX;

  function currentLook(view) {
    var a = anchorFor(view, false);
    return screenToWorld(a);
  }

  /* ---------- 对外的三个镜头动作 ---------- */

  /* 首页：停在中央站 */
  S.camHome = function (animate, done) {
    var k = homeK(), look = { x: S.config.home.look[0], y: S.config.home.look[1] };
    if (!animate) {
      stopTween(); S.setStripHold(targetHold()); S.setBarShift(targetShift());
      setStageH(stageHFor('home'));
      cam = place(look, anchorFor('home'), 0, k); apply();
      camFocus = null; if (done) done(); return;
    }
    var from = { look: currentLook('line'), r: cam.r, k: cam.k, at: 0 };
    var mid = [];
    if (!isBranch(camFocus)) {
      var L = S.state.line && S.line(S.state.line);
      if (L && L.journey) {
        var lid0 = S.state.line;
        mid = L.journey.slice().reverse().map(function (j, i, arr) {
          return { look: S.waypoint(lid0, j), r: j.r, k: finalK(lid0) * j.kMul,
                   at: (j.at !== undefined) ? (1 - j.at) : (i + 1) / (arr.length + 1) };
        });
      }
    }
    runTween([from].concat(mid, [{ look: look, r: 0, k: k, at: 1 }]),
      'line', 'home', S.config.motion.duration, function () {
        camFocus = null; if (done) done();
      });
  };

  /* 从中央站出发，沿线路进站 */
  S.camJourney = function (lineId, projectId, done) {
    var focus = S.focusLine(lineId, projectId) || lineId;
    var target = targetFor(lineId, projectId);
    var from = { look: currentLook('home'), r: cam.r, k: cam.k, at: 0 };
    var mid = [];
    var L = S.line(lineId);
    if (!isBranch(focus) && L.journey) {
      var fk = finalK(lineId);
      mid = L.journey.map(function (j, i, arr) {
        return { look: S.waypoint(lineId, j), r: j.r, k: fk * j.kMul,
                 at: (j.at !== undefined) ? j.at : (i + 1) / (arr.length + 1) };
      });
    }
    runTween([from].concat(mid, [{ look: target.look, r: 0, k: target.k, at: 1 }]),
      'home', 'line', S.config.motion.duration, function () {
        camFocus = focus; if (done) done();
      });
  };

  /* 已经在走廊里：就近平移（跳站 / 换线都走这里） */
  S.camPan = function (lineId, projectId, done) {
    var focus = S.focusLine(lineId, projectId) || lineId;
    var target = targetFor(lineId, projectId);
    var from = { look: currentLook('line'), r: cam.r, k: cam.k, at: 0 };
    var dx = Math.abs(target.look.x - from.look.x);
    var dur = Math.min(900, 320 + dx * 0.16);
    if (focus !== camFocus && (isBranch(focus) || isBranch(camFocus)))
      dur = S.config.motion.duration;   /* 进出分支跟顶栏、条带保持同一条时间轴 */
    runTween([from, { look: target.look, r: 0, k: target.k, at: 1 }],
      'line', 'line', dur, function () {
        camFocus = focus; if (done) done();
      });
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
    var fs = (L.kind === 'corridor' || L.kind === 'branch') ? 42 : 30;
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
    /* 换乘虚线只连接主走廊里并排的多行；分支线的父站在这里只有一行，
       ys.length < 2 会自动跳过。                                   */
    var shared = S.allIds().filter(function (id) { return S.isCorridor(id) && S.isShared(id); });
    var o = [];
    S.corridorLines().forEach(function (cor) {
      var rows = S.line(cor).rows || {};
      shared.forEach(function (id) {
        var ys = S.linesOf(id)
          .filter(function (l) { return S.line(l).kind === 'corridor'; })
          .map(function (l) { return rows[l]; })
          .filter(function (y) { return typeof y === 'number'; });
        if (ys.length < 2) return;
        var x = S.config.slots[id];
        o.push('<line class="link-tick" data-corridor="' + cor + '" data-id="' + id + '" x1="' + x +
          '" y1="' + Math.min.apply(null, ys) + '" x2="' + x + '" y2="' + Math.max.apply(null, ys) + '"/>');
      });
    });
    return '<g class="ticks">' + o.join('') + '</g>';
  }

  function markerBody(id, lineId, x, y, corId, opts) {
    opts = opts || {};
    var L = S.line(lineId);
    var corridor = !!corId;
    var shared = corridor && S.isShared(id);
    var diamond = corridor && (shared || !!opts.diamond);
    var side = corridor ? (opts.labelSide || L.labelSide || 'top') : 'top';
    var lab = S.mapLabelOf(id);
    var code = (opts.code !== undefined)
      ? opts.code : (L.code || '') + (L.stops.indexOf(id) + 1);

    var cls = 'mk mk--' + (corridor ? 'corridor' : 'info') + (diamond ? ' mk--shared' : '');
    var size = diamond ? 40 : 34, h = size / 2;
    var lblX = 0, lblY = 50, codeX = 0, codeY = 76, anchor = 'middle';
    var sideX = diamond ? 42 : 30;
    if (!corridor) { lblY = 54; codeY = 90; }
    else if (side === 'top') { lblY = -46; codeY = -72; }
    else if (side === 'right') { lblX = sideX; lblY = 11; codeX = sideX; codeY = 32; anchor = 'start'; }
    else if (side === 'left') { lblX = -sideX; lblY = 11; codeX = -sideX; codeY = 32; anchor = 'end'; }

    return '<g class="' + cls + '" data-line="' + lineId + '" data-id="' + id + '"' +
      (corId ? ' data-corridor="' + corId + '"' : '') +
      ' data-on="' + S.linesOf(id).join(' ') + '"' + (shared ? ' data-shared="1"' : '') +
      ' transform="translate(' + x + ',' + y + ')" style="--mk-color:' + L.color + '"' +
      ' role="button" tabindex="0" aria-label="' + S.esc(S.titleOf(id)) + '">' +
      '<rect class="mk__hit" x="-72" y="-72" width="144" height="144"/>' +
      (diamond
        ? '<rect class="mk__sq" x="' + (-h) + '" y="' + (-h) + '" width="' + size + '" height="' + size + '" transform="rotate(45)"/>'
        : '<rect class="mk__sq" x="' + (-h) + '" y="' + (-h) + '" width="' + size + '" height="' + size + '"/>') +
      '<rect class="mk__ring" x="-46" y="-46" width="92" height="92"/>' +
      '<text class="mk__label" x="' + lblX + '" y="' + lblY + '" text-anchor="' + anchor + '">' + S.esc(lab) + '</text>' +
      '<text class="mk__num" x="' + codeX + '" y="' + codeY + '" text-anchor="' + anchor + '">' + S.esc(code) + '</text>' +
      '</g>';
  }

  function markers() {
    var o = [];
    /* 信息线站点 */
    S.lineIds().filter(function (l) { return S.line(l).kind === 'spur'; })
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
    /* 每条分支线：自己的站点用菱形标记沿折线摆好；父站沿用父线上那一枚
       换乘菱形，由 setCurrentLine 在分支视图里一并显示出来。            */
    S.branchLines().forEach(function (bid) {
      var B = S.line(bid);
      if (B.broken || !B.pos || !B.stopBox) return;
      var side = B.labelSide || 'right';
      B.stops.forEach(function (id) {
        var p = B.pos[id];
        if (!p) return;
        o.push(markerBody(id, bid, p.x, p.y, bid, { labelSide: side, diamond: true }));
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
    var branchParent = isBranch(lineId) ? S.line(lineId).parent : null;
    /* 分支视图里把父线在那一排的站点一起留着，方便直接点回父线别的站 */
    S.qsa('[data-corridor]', planeEl).forEach(function (el) {
      var cor = el.dataset.corridor;
      var keep = cor === lineId;
      if (branchParent && cor === branchParent &&
          el.classList.contains('mk') && el.dataset.line === branchParent) keep = true;
      el.classList.toggle('off-corridor', !keep);
    });
    S.qsa('.track', planeEl).forEach(function (el) {
      var cur = !el.dataset.corridor &&
        (el.dataset.line === lineId || (branchParent && el.dataset.line === branchParent));
      el.classList.toggle('is-current', cur);
    });
    S.qsa('.mk[data-line]', planeEl).forEach(function (el) {
      var cur = el.dataset.line === lineId || (branchParent && el.dataset.line === branchParent);
      el.classList.toggle('is-current-line', cur);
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
    var a = anchorFor('line', false);
    var k = cam.k;
    var lookX = (a.x - cam.tx) / k;
    var lookY = (a.y - cam.ty) / k;
    var focus = S.focusLine() || S.state.line;
    if (isBranch(focus)) {
      var bandH = miniNow();
      var sc = branchScroll(focus, k, bandH);
      var half = (w.innerWidth - miniNow()) / (2 * k);
      var rx = branchXRange(focus);
      var lo = rx.min + half, hi = rx.max - half;
      lookX = lo > hi ? (rx.min + rx.max) / 2 : Math.max(lo, Math.min(hi, lookX));
      lookY = Math.max(sc.minY, Math.min(sc.maxY, lookY));
      cam.tx = a.x - k * lookX;
      cam.ty = a.y - k * lookY;
    } else {
      lookX = clampLookX(focus, lookX, k);
      cam.tx = a.x - k * lookX;
    }
    camLook = { x: lookX, y: lookY };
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
      if (isBranch(S.focusLine())) cam.ty += dy;   /* 只有分支视图能上下拖 */
      clampPan();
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

    /* 只有条形图能滚动：普通线横向翻线路，分支视图滚轮上下移动 */
    stageEl.addEventListener('wheel', function (e) {
      if (S.state.view !== 'line') return;
      e.preventDefault(); interrupt();
      if (isBranch(S.focusLine())) {
        cam.tx -= e.deltaX * 0.6;
        cam.ty -= e.deltaY * 0.6;
      } else {
        cam.tx -= e.deltaY * 0.6 + e.deltaX * 0.6;
      }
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
  S.camSnapLine = function (lineId, projectId, keepOnly) {
    stopTween();
    var focus = S.focusLine(lineId, projectId) || lineId;
    var target = targetFor(lineId, projectId, keepOnly);
    S.setStripHold(targetHold());
    S.setBarShift(targetShift());
    setStageH(stageHFor('line'));
    cam = place(target.look, anchorFor('line', true), 0, target.k);
    camFocus = focus;
    apply();
  };

  S.resnap = function () {
    if (S.state.view === 'line') {
      var focus = S.focusLine();
      if (isBranch(focus)) S.camSnapLine(S.state.line, S.state.project, true);
      else S.camPan(S.state.line, S.state.project);
    } else S.camHome(false);
  };

})(window);
