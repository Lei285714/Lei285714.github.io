/* ==========================================================================
   trains.js — 跑在线上的列车 / Moving trains
   三种列车，都是按配置生成的，不写死是哪条线：
     · 支线列车  ── 从左侧三条信息线里随机挑一条，在中央站和终点站之间往返
     · 干线列车  ── 从学术线 / 生活线里随机挑一条，沿竖直段开出屏幕，
                    在外面等 offscreenDwell 再开回来（不走那条几千单位的全程）
     · 走廊列车  ── 每条主走廊线各一辆，逐站运行：每一站停 stationDwell 再开往
                    下一站，到最后一站折返。范围严格卡在最左和最右两站之间。
     · 分支列车  ── 每条分支线各一辆，沿本线的折线路径在父站和最后一个分支站
                    之间逐站往返，竖直、拐弯、斜线都能走。
   列车画在站点下面一层，不会遮住站名和菱形。
   开了系统「减弱动态效果」时整套不启用。
   ========================================================================== */
(function (w) {
  'use strict';
  var S = w.Site;
  var trains = [], raf = null, started = 0;

  function ease(t) { return t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  /* ---------- 时刻表 ----------
     stops 是沿折线的一串距离，dwells 是每一站停多久。
     去程逐站停靠到终点，回程再逐站停回起点。起点的停靠留给下一轮，
     免得在两端各停两次。                                            */
  function schedule(stops, dwells, speed) {
    var seq = [], n = stops.length, i;
    function dwellAt(k) { seq.push({ a: stops[k], b: stops[k], dur: Math.max(1, dwells[k]) }); }
    function moveTo(k, j) {
      var d = Math.abs(stops[j] - stops[k]);
      seq.push({ a: stops[k], b: stops[j], dur: Math.max(240, d / speed * 1000) });
    }
    for (i = 0; i < n; i++) { dwellAt(i); if (i < n - 1) moveTo(i, i + 1); }
    for (i = n - 1; i > 0; i--) { moveTo(i, i - 1); if (i - 1 > 0) dwellAt(i - 1); }

    var total = 0, dir = 1;
    seq.forEach(function (g) {
      g.t0 = total; total += g.dur;
      if (g.b !== g.a) dir = (g.b > g.a) ? 1 : -1;
      g.dir = dir;                       /* 停靠时沿用上一段的朝向 */
    });
    /* 第一段是停靠，朝向要取第一次移动的方向 */
    for (i = 0; i < seq.length; i++) {
      if (seq[i].b !== seq[i].a) { for (var j = 0; j < i; j++) seq[j].dir = seq[i].dir; break; }
    }
    return { seq: seq, total: total };
  }

  function makeTrain(spec) {
    var sch = schedule(spec.stops, spec.dwells, spec.speed);
    return {
      el: null, pts: spec.pts, cs: S.polyDist(spec.pts),
      seq: sch.seq, cycle: sch.total,
      offset: Math.random() * sch.total,
      line: spec.line, corridor: spec.corridor || null
    };
  }

  function state(tr, now) {
    var p = (now - started + tr.offset) % tr.cycle;
    var g = tr.seq[0];
    for (var i = 0; i < tr.seq.length; i++) {
      if (p >= tr.seq[i].t0 && p < tr.seq[i].t0 + tr.seq[i].dur) { g = tr.seq[i]; break; }
    }
    var s = (g.b === g.a) ? g.a : g.a + (g.b - g.a) * ease((p - g.t0) / g.dur);
    var pt = S.polyPoint(tr.pts, tr.cs, s);
    return { x: pt.x, y: pt.y, a: pt.a + (g.dir < 0 ? 180 : 0) };
  }

  /* ---------- 该有哪些列车 ---------- */
  function specs() {
    var cfg = S.config.trains || {};
    var C = S.config.corridor;
    var speed = cfg.speed || 420;
    var dwell = cfg.dwell || 2400;
    var out = [];

    /* 支线：随机一条，在中央站与终点站之间往返 */
    var spurs = S.lineIds().filter(function (l) { return S.line(l).kind === 'spur'; });
    if (spurs.length) {
      var sp = pick(spurs), pts = S.line(sp).paths && S.line(sp).paths[0];
      if (pts && pts.length >= 2) {
        var cs = S.polyDist(pts);
        out.push({ line: sp, pts: pts, speed: speed,
                   stops: [0, cs[cs.length - 1]], dwells: [dwell, dwell] });
      }
    }

    /* 干线：随机一条有竖直段的走廊线，开出屏幕再回来 */
    var stems = S.corridorLines().filter(function (l) { return (S.line(l).row || 0) !== 0; });
    if (stems.length && C) {
      var st = pick(stems), spts = S.line(st).paths && S.line(st).paths[0];
      if (spts && spts.length >= 2) {
        var run = Math.min(cfg.stemRun || 950, S.polyDist(spts)[1] || 950);
        out.push({ line: st, pts: [spts[0], spts[1]], speed: speed,
                   stops: [0, run], dwells: [dwell, cfg.offscreenDwell || 5000] });
      }
    }

    /* 主走廊线：每条线各一辆，按自己的站表逐站停靠。
       范围就是这条线最左和最右那两站，不会越界。                 */
    if (C) {
      var sd = (cfg.stationDwell === undefined) ? 2000 : cfg.stationDwell;
      S.corridorLines().forEach(function (lid) {
        var y = S.line(lid).trackY;
        var xs = S.line(lid).stops.map(function (id) { return S.config.slots[id]; })
                  .filter(function (x) { return typeof x === 'number'; })
                  .sort(function (a, b) { return a - b; });
        if (xs.length < 2) return;                     /* 少于两站就不派车 */
        var x0 = xs[0], x1 = xs[xs.length - 1];
        out.push({
          line: lid, corridor: lid, speed: speed,
          pts: [[x0, y], [x1, y]],
          stops: xs.map(function (x) { return x - x0; }),
          dwells: xs.map(function () { return sd; })
        });
      });

      /* 分支线：沿折线路径从父站到最后一个分支站逐站往返。
         分支站用菱形，车身收小到停站时能被菱形盖住，不会糊成一条粗杠。 */
      S.branchLines().forEach(function (bid) {
        var B = S.line(bid);
        if (B.broken || !B.stops) return;
        var pts = B.paths && B.paths[0];
        if (!pts || pts.length < 2) return;
        var stops = [0];
        B.stops.forEach(function (id) {
          if (typeof B.stopDist[id] === 'number') stops.push(B.stopDist[id]);
        });
        stops.sort(function (a, b) { return a - b; });
        if (stops.length < 2) return;
        var gap = Infinity;
        for (var i = 1; i < stops.length; i++) gap = Math.min(gap, stops[i] - stops[i - 1]);
        var baseLen = cfg.length || 96, baseWid = cfg.width || 36;
        out.push({
          line: bid, corridor: bid, speed: speed, pts: pts,
          stops: stops, dwells: stops.map(function () { return sd; }),
          length: Math.max(20, Math.min(baseLen, gap * 0.2)),
          width: Math.min(baseWid, Math.max(16, baseWid * 0.62))
        });
      });
    }
    return out;
  }

  /* ---------- 挂到图上 ---------- */
  S.buildTrains = function () {
    stop();
    trains = [];
    var cfg = S.config.trains || {};
    if (cfg.enabled === false || S.reduceMotion()) return;
    var svg = S.qs('#map');
    if (!svg) return;

    var len = cfg.length || 96, wid = cfg.width || 36;
    var html = specs().map(function (sp) {
      trains.push(makeTrain(sp));
      var tl = sp.length || len, tw = sp.width || wid;
      return '<g class="train" data-line="' + sp.line + '"' +
        (sp.corridor ? ' data-corridor="' + sp.corridor + '"' : '') +
        ' style="--tr-color:' + S.line(sp.line).color + '">' +
        '<rect class="train__body" x="' + (-tl / 2) + '" y="' + (-tw / 2) +
        '" width="' + tl + '" height="' + tw + '"/></g>';
    }).join('');

    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.setAttribute('class', 'trains');
    g.innerHTML = html;

    /* 插在站点组之前 —— 列车压在轨道上，但被站点和站名压住 */
    var marks = svg.querySelector('.markers');
    if (marks) svg.insertBefore(g, marks); else svg.appendChild(g);

    S.qsa('.train', g).forEach(function (el, i) { trains[i].el = el; });
    started = performance.now();
    tick();
  };

  function tick() {
    var now = performance.now();
    for (var i = 0; i < trains.length; i++) {
      var t = trains[i];
      if (!t.el) continue;
      var s = state(t, now);
      t.el.setAttribute('transform',
        'translate(' + s.x.toFixed(1) + ',' + s.y.toFixed(1) + ') rotate(' + s.a.toFixed(1) + ')');
    }
    raf = requestAnimationFrame(tick);
  }
  function stop() { if (raf) { cancelAnimationFrame(raf); raf = null; } }
  S.stopTrains = stop;

  /* 页面不可见时停下来，省电 */
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else if (trains.length && !raf) { started = performance.now(); tick(); }
  });

})(window);
