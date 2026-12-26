/* ==========================================================================
   minimap.js — 方形总图缩略图 / Square network thumbnail
   示意图，不按真实比例（走廊在世界里长达几千单位，照比例缩只会糊成一条线）。
   形状照抄拓扑：学术线向上一段再直角向右，生活线向下，直快线笔直穿过中间，
   三条信息线从中央站 45° 斜出再拐平 —— 和大图上的画法一致。
   行数、站点数、重合站数、支线条数都是数出来的。
   ========================================================================== */
(function (w) {
  'use strict';
  var S = w.Site;

  var V = 100;
  var CX = 34, CY = 50;        /* 中央站 */
  var ROW = 13;                /* 走廊里相邻两行的间距（示意用） */
  var X0 = 47, X1 = 95;        /* 走廊上第一站 / 最后一站 */
  var XEND = 98;
  var SPUR_X = 4, SPUR_GAP = 18;
  var BRANCH_EXTENT = 20;      /* 分支线在缩略图上最长伸出多少格 */

  function rowY(lid) { return CY + (S.line(lid).row || 0) * ROW; }

  function schematic() {
    var cor   = S.corridorLines();
    var branches = S.branchLines();
    var spurs = S.lineIds().filter(function (l) { return S.line(l).kind === 'spur'; });
    var order = (S.config.corridor && S.config.corridor.order) || [];
    var n = order.length;
    var orderIndex = {};
    order.forEach(function (e, i) { orderIndex[e.id] = i; });

    function slotX(i) { return n < 2 ? (X0 + X1) / 2 : X0 + i * (X1 - X0) / (n - 1); }

    var paths = [], dots = [], ticks = [];

    /* 走廊线：竖一段 → 直角向右；row 为 0 的直接横穿 */
    cor.forEach(function (lid) {
      var y = rowY(lid);
      paths.push({ lid: lid, d: (Math.abs(y - CY) < 0.5)
        ? 'M' + CX + ' ' + CY + ' L' + XEND + ' ' + CY
        : 'M' + CX + ' ' + CY + ' L' + CX + ' ' + y + ' L' + XEND + ' ' + y });
    });

    /* 信息线：从中央站 45° 斜出，再拐平到终点（和大图一致，不是直角） */
    spurs.forEach(function (lid, i) {
      var y = CY + (i - (spurs.length - 1) / 2) * SPUR_GAP;
      var dy = y - CY;
      var bend = CX - Math.abs(dy);                     /* 45°：横向位移 = 纵向位移 */
      paths.push({ lid: lid, d: (Math.abs(dy) < 0.5)
        ? 'M' + CX + ' ' + CY + ' L' + SPUR_X + ' ' + CY
        : 'M' + CX + ' ' + CY + ' L' + bend.toFixed(1) + ' ' + y.toFixed(1) +
          ' L' + SPUR_X + ' ' + y.toFixed(1) });
      if (S.line(lid).stops && S.line(lid).stops[0])
        dots.push({ lid: lid, id: S.line(lid).stops[0], x: SPUR_X, y: y });
    });

    order.forEach(function (e, i) {
      var x = slotX(i), ys = [];
      e.on.forEach(function (lid) {
        if (!S.line(lid) || S.line(lid).kind !== 'corridor') return;
        var y = rowY(lid);
        ys.push(y);
        dots.push({ lid: lid, id: e.id, x: x, y: y });
      });
      if (ys.length > 1) {
        ticks.push({ id: e.id, x: x, y1: Math.min.apply(null, ys), y2: Math.max.apply(null, ys) });
      }
    });

    /* 分支线：形状按相对父站的折线方向缩进 BRANCH_EXTENT 格；父线可以是
       走廊线或另一条分支线。轨道伸出站点的那一截也只画到缩略图边缘，
       不撑破方框。                                                       */
    var branchCache = {}, visiting = {};
    function fit(v) { return Math.max(2, Math.min(98, v)); }
    function branchGeom(bid) {
      if (branchCache[bid]) return branchCache[bid];
      if (visiting[bid]) return null;
      var B = S.line(bid);
      if (!B || B.broken || !B.attach || !B.paths || !B.paths[0]) return null;
      visiting[bid] = true;
      var attach, P = B.parent && S.line(B.parent);
      if (P && P.kind === 'branch') {
        var parentGeom = branchGeom(B.parent);
        if (!parentGeom) { visiting[bid] = false; return null; }
        attach = parentGeom.points[B.at] || parentGeom.attach;
      } else {
        var rowI = orderIndex[B.at];
        var ax = rowI === undefined ? (X0 + X1) / 2 : slotX(rowI);
        var ay = (P && P.kind === 'corridor') ? rowY(B.parent) : CY;
        attach = [ax, ay];
      }
      var sb = B.stopBox || { minX: B.attach.x, maxX: B.attach.x, minY: B.attach.y, maxY: B.attach.y };
      var extent = Math.max(1,
        Math.abs(sb.minX - B.attach.x), Math.abs(sb.maxX - B.attach.x),
        Math.abs(sb.minY - B.attach.y), Math.abs(sb.maxY - B.attach.y));
      var scale = BRANCH_EXTENT / extent;
      var g = { attach: attach, scale: scale, points: {} };
      (B.stops || []).forEach(function (id) {
        var q = B.pos && B.pos[id];
        if (!q) return;
        g.points[id] = [
          fit(attach[0] + (q.x - B.attach.x) * scale),
          fit(attach[1] + (q.y - B.attach.y) * scale)
        ];
      });
      visiting[bid] = false;
      branchCache[bid] = g;
      return g;
    }

    branches.forEach(function (bid) {
      var B = S.line(bid);
      var g = branchGeom(bid);
      if (!g) return;
      function mapPt(p) {
        return [fit(g.attach[0] + (p[0] - B.attach.x) * g.scale),
                fit(g.attach[1] + (p[1] - B.attach.y) * g.scale)];
      }
      var pts = (B.paths[0] || []).map(mapPt);
      paths.push({ lid: bid, d: pts.map(function (p, i) {
        return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1);
      }).join(' ') });
      (B.stops || []).forEach(function (id) {
        var q = g.points[id];
        if (q) dots.push({ lid: bid, id: id, x: q[0], y: q[1] });
      });
      dots.push({ lid: bid, id: B.at, x: g.attach[0], y: g.attach[1] });
    });

    return { paths: paths, dots: dots, ticks: ticks };
  }

  S.buildMinimap = function () {
    var g = schematic();
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + V + ' ' + V + '" preserveAspectRatio="xMidYMid meet">' +
      g.ticks.map(function (t) {
        return '<line class="mini-tick" data-id="' + t.id + '" x1="' + t.x.toFixed(1) + '" y1="' + t.y1 +
               '" x2="' + t.x.toFixed(1) + '" y2="' + t.y2 + '"/>';
      }).join('') +
      g.paths.map(function (p) {
        return '<path class="mini-track" data-line="' + p.lid + '" d="' + p.d +
               '" stroke="' + S.line(p.lid).color + '"/>';
      }).join('') +
      '<rect class="mini-central" x="' + (CX - 2.6) + '" y="' + (CY - 2.6) + '" width="5.2" height="5.2"/>' +
      g.dots.map(function (d) {
        return '<rect class="mini-dot" data-line="' + d.lid + '" data-id="' + d.id + '" x="' +
               (d.x - 1.4).toFixed(1) + '" y="' + (d.y - 1.4).toFixed(1) + '" width="2.8" height="2.8"/>';
      }).join('') +
      '</svg>';
    S.qs('#minimap').innerHTML = svg + '<div class="mini-label">' + S.esc(S.ut('map')) + '</div>';
  };

  S.updateMinimap = function () {
    var el = S.qs('#minimap'); if (!el) return;
    var cur = S.focusLine ? S.focusLine() : S.state.line;
    S.qsa('.mini-track', el).forEach(function (t) {
      t.classList.toggle('is-dim', !!cur && t.dataset.line !== cur);
    });
    S.qsa('.mini-dot', el).forEach(function (t) {
      var on = S.linesOf(t.dataset.id);
      var linked = !cur || t.dataset.line === cur || on.indexOf(cur) !== -1;
      t.classList.toggle('is-off', !linked);
      t.classList.toggle('is-active', t.dataset.id === S.state.project && t.dataset.line === cur);
    });
    S.qsa('.mini-tick', el).forEach(function (t) {
      t.classList.toggle('is-off', !!cur && S.linesOf(t.dataset.id).indexOf(cur) === -1);
    });
    var lab = S.qs('.mini-label', el);
    if (lab) lab.textContent = S.ut('map');
  };

})(window);
