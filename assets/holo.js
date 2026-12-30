// Project drawings as slowly turning wireframe holograms.
// The flat SVG already in each .pfig stays as the fallback when scripts are off.
(function () {
  var NS = 'http://www.w3.org/2000/svg';
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L = '#E6C39A', G = '#D4A373', D = '#9C8572';
  var K = 0.875, W = 560; // scenes are laid out on 640 units and drawn 12.5% narrower

  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function box(w, h, d) { return { v: [[-w, -h, -d], [w, -h, -d], [w, h, -d], [-w, h, -d], [-w, -h, d], [w, -h, d], [w, h, d], [-w, h, d]], e: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]] }; }
  function ring(n, f) { var v = [], e = []; for (var i = 0; i < n; i++) { v.push(f(i * 2 * Math.PI / n)); e.push([i, (i + 1) % n]); } return { v: v, e: e }; }
  function merge(list) { var v = [], e = []; list.forEach(function (s) { var o = v.length; v = v.concat(s.v); s.e.forEach(function (x) { e.push([x[0] + o, x[1] + o]); }); }); return { v: v, e: e }; }

  var SH = {
    cube: box(1, 1, 1), slab: box(1.6, 0.7, 1),
    tet: { v: [[1, 1, 1], [-1, -1, 1], [-1, 1, -1], [1, -1, -1]], e: [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]] },
    oct: { v: [[1.3, 0, 0], [-1.3, 0, 0], [0, 1.3, 0], [0, -1.3, 0], [0, 0, 1.3], [0, 0, -1.3]], e: [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [4, 3], [3, 5], [5, 2]] },
    prism: (function () { var v = [], e = []; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; v.push([Math.cos(a) * 1.15, -1, Math.sin(a) * 1.15]); v.push([Math.cos(a) * 1.15, 1, Math.sin(a) * 1.15]); } for (i = 0; i < 6; i++) { var j = (i + 1) % 6; e.push([2 * i, 2 * j], [2 * i + 1, 2 * j + 1], [2 * i, 2 * i + 1]); } return { v: v, e: e }; })(),
    sphere: merge([
      ring(20, function (a) { return [Math.cos(a) * 1.2, Math.sin(a) * 1.2, 0]; }),
      ring(20, function (a) { return [0, Math.sin(a) * 1.2, Math.cos(a) * 1.2]; }),
      ring(20, function (a) { return [Math.cos(a) * 1.2, 0, Math.sin(a) * 1.2]; }),
      ring(20, function (a) { return [Math.cos(a) * 1.04, 0.6, Math.sin(a) * 1.04]; }),
      ring(20, function (a) { return [Math.cos(a) * 1.04, -0.6, Math.sin(a) * 1.04]; })]),
    cyl: (function () { var s = merge([ring(14, function (a) { return [Math.cos(a), -1, Math.sin(a)]; }), ring(14, function (a) { return [Math.cos(a), 0, Math.sin(a)]; }), ring(14, function (a) { return [Math.cos(a), 1, Math.sin(a)]; })]); [0, 4, 7, 11].forEach(function (i) { s.e.push([i, i + 28]); }); return s; })()
  };
  SH.model = merge([SH.oct, { v: SH.cube.v.map(function (p) { return [p[0] * 0.62, p[1] * 0.62, p[2] * 0.62]; }), e: SH.cube.e }]);

  // n: shapes, k: links (p points, a arrow, f moving pulse, dash, slow), dk: static guides, t: [x, y, text, 'a'|'d', anchor]
  var SC = {
    'nl2insights': { h: 210,
      n: [{ x: 64, y: 92, s: 'slab', z: 18 }, { x: 192, y: 92, s: 'cube', z: 20 }, { x: 320, y: 92, s: 'cube', z: 20 }, { x: 448, y: 92, s: 'oct', z: 20 }, { x: 576, y: 92, s: 'prism', z: 20 }],
      k: [{ p: [[104, 92], [152, 92]], a: 1, f: 1 }, { p: [[232, 92], [280, 92]], a: 1, f: 1 }, { p: [[360, 92], [408, 92]], a: 1, f: 1 }, { p: [[488, 92], [536, 92]], a: 1, f: 1 }],
      dk: [{ d: [[24, 30], [24, 22], [616, 22], [616, 30]], dash: '2 4' }],
      t: [[64, 150, 'ask', 'a'], [192, 150, 'schema\nlinking', 'a'], [320, 150, 'content\nlinking', 'a'], [448, 150, 'SQL', 'a'], [576, 150, 'safety\ncheck', 'a'], [320, 15, 'fully automated', 'd'], [320, 200, 'fine-tuned Granite models', 'd']] },
    'granite-text-to-sql': { h: 220,
      n: [{ x: 70, y: 120, s: 'slab', z: 18 }, { x: 300, y: 120, s: 'model', z: 34, sp: 0.3 }, { x: 540, y: 120, s: 'slab', z: 18 },
        { x: 220, y: 40, s: 'cyl', z: 9, sp: 0.2 }, { x: 260, y: 40, s: 'cyl', z: 9, sp: 0.2 }, { x: 300, y: 40, s: 'cyl', z: 9, sp: 0.2 }, { x: 340, y: 40, s: 'cyl', z: 9, sp: 0.2 }, { x: 380, y: 40, s: 'cyl', z: 9, sp: 0.2 }],
      k: [{ p: [[110, 120], [248, 120]], a: 1, f: 1 }, { p: [[352, 120], [500, 120]], a: 1, f: 1 }, { p: [[300, 56], [300, 76]], a: 1, f: 1, dash: '2 4' }],
      dk: [{ d: [[204, 58], [396, 58]], dash: '1 4' }],
      t: [[70, 162, 'question', 'a'], [540, 162, 'SQL', 'a'], [410, 45, '95 databases', 'd', 'start'], [300, 184, '12,751 pairs', 'a'], [300, 202, '37 professional fields', 'd']] },
    'multilingual-text2sql': { h: 210,
      n: [{ x: 252, y: 50, s: 'slab', z: 13 }, { x: 252, y: 105, s: 'slab', z: 13 }, { x: 252, y: 160, s: 'slab', z: 13, dim: 1 }, { x: 390, y: 105, s: 'prism', z: 26, sp: 0.35 }, { x: 550, y: 105, s: 'slab', z: 16 }],
      k: [{ p: [[284, 50], [322, 50], [322, 96], [356, 96]], a: 1, f: 1 }, { p: [[284, 105], [356, 105]], a: 1, f: 1 }, { p: [[284, 160], [322, 160], [322, 114], [356, 114]], a: 1, dash: '2 6' }, { p: [[424, 105], [516, 105]], a: 1, f: 1 }],
      dk: [],
      t: [[212, 54, 'Top-selling store?', 'a', 'end'], [212, 109, '一番売れた店は？', 'a', 'end'], [212, 164, 'next language', 'd', 'end'], [390, 168, 'Text2SQL', 'a'], [550, 150, 'SELECT …', 'a'], [550, 168, 'same SQL', 'd']] },
    'autodo': { h: 230,
      n: [{ x: 50, y: 78, s: 'cube', z: 13 }, { x: 50, y: 162, s: 'tet', z: 14 },
        { x: 200, y: 66, s: 'oct', z: 11 }, { x: 200, y: 120, s: 'oct', z: 11 }, { x: 200, y: 174, s: 'oct', z: 11 },
        { x: 310, y: 66, s: 'cube', z: 10 }, { x: 310, y: 120, s: 'cube', z: 10 }, { x: 310, y: 174, s: 'cube', z: 10 },
        { x: 500, y: 120, s: 'oct', z: 24, sp: 0.4 }],
      k: [{ p: [[72, 78], [120, 78], [120, 120], [184, 120]], f: 1 }, { p: [[72, 162], [120, 162], [120, 120]], f: 1 },
        { p: [[216, 120], [294, 66]], a: 1, f: 1 }, { p: [[326, 66], [400, 66], [400, 120], [464, 120]], a: 1, f: 1 },
        { p: [[216, 66], [294, 120]], dash: '1 5' }, { p: [[216, 174], [294, 120]], dash: '1 5' }, { p: [[216, 120], [294, 174]], dash: '1 5' }, { p: [[216, 66], [294, 174]], dash: '1 5' },
        { p: [[536, 120], [624, 120]], a: 1, f: 1 }],
      dk: [{ d: [[140, 30], [430, 30], [430, 206], [140, 206], [140, 30]], dash: '2 5' }],
      t: [[50, 112, 'data', 'a'], [50, 198, 'knowledge', 'a'], [285, 22, 'automatic search', 'd'], [200, 224, 'algorithm', 'd'], [310, 224, 'tuning', 'd'], [432, 108, 'best', 'a'], [500, 168, 'agent', 'a'], [580, 90, 'next\ndecision', 'd']] },
    'c-mba': { h: 220,
      n: [{ x: 100, y: 60, s: 'sphere', z: 16 }, { x: 100, y: 168, s: 'sphere', z: 16 }, { x: 236, y: 168, s: 'sphere', z: 16 }, { x: 236, y: 60, s: 'sphere', z: 16, sp: 0.8 }],
      k: [{ p: [[122, 60], [214, 60]], f: 1 }, { p: [[100, 82], [100, 146]], f: 1 }, { p: [[122, 168], [214, 168]], f: 1 }, { p: [[236, 82], [236, 146]], f: 1 }, { p: [[116, 76], [220, 152]], f: 1 }, { p: [[220, 76], [116, 152]], f: 1 }],
      dk: [{ c: [236, 60, 36], dash: '4 4' }, { d: [[266, 40], [330, 40]] }, { d: [[270, 76], [330, 98]] }, { d: [[258, 168], [330, 168]] }],
      t: [[338, 44, 'victim agent', 'a', 'start'], [338, 102, 'bounded perturbation', 'd', 'start'], [338, 172, 'cooperating agents', 'd', 'start']] },
    'feddr': { h: 240,
      n: [{ x: 200, y: 122, s: 'cube', z: 24, sp: -0.35 }, { x: 80, y: 50, s: 'tet', z: 15, sp: 0.6 }, { x: 320, y: 50, s: 'cube', z: 14, sp: 0.7 }, { x: 80, y: 196, s: 'oct', z: 14, sp: 0.8 }, { x: 320, y: 196, s: 'prism', z: 14, sp: 0.9 }],
      k: [{ p: [[96, 60], [174, 106]], f: 1 }, { p: [[304, 60], [226, 106]], f: 1 }, { p: [[96, 186], [174, 138]], f: 1 }, { p: [[304, 186], [226, 138]], dash: '2 6', slow: 1 }],
      dk: [{ e: [200, 122, 150, 104], dash: '1 6' }, { d: [[346, 60], [430, 60]] }, { d: [[240, 122], [430, 122]] }, { d: [[346, 192], [430, 192]] }],
      t: [[200, 178, 'server', 'd'], [440, 56, 'clients with\ndifferent data', 'a', 'start'], [440, 126, 'combines updates', 'd', 'start'], [440, 186, 'late update:\nno one waits', 'd', 'start']] },
    'variance-reduction': { h: 220,
      n: [{ x: 90, y: 70, s: 'cube', z: 16 }, { x: 90, y: 160, s: 'tet', z: 17 }, { x: 300, y: 115, s: 'oct', z: 22, sp: 0.45 }, { x: 490, y: 115, s: 'prism', z: 20 }],
      k: [{ p: [[118, 70], [200, 70], [200, 106], [266, 106]], a: 1, f: 1 }, { p: [[118, 160], [200, 160], [200, 124], [266, 124]], a: 1, f: 1 }, { p: [[334, 115], [460, 115]], a: 1, f: 1 }, { p: [[490, 90], [490, 26], [90, 26], [90, 46]], a: 1, dash: '4 4' }],
      dk: [],
      t: [[90, 110, 'SARAH', 'a'], [90, 204, 'SGD', 'a'], [210, 62, 'β', 'd', 'start'], [210, 178, '1 − β', 'd', 'start'], [300, 162, 'HybridSGD', 'a'], [490, 160, 'prox step', 'a'], [490, 178, 'nonsmooth term', 'd'], [290, 16, 'next iterate feeds back', 'd']] }
  };

  function X(x) { return +(x * K).toFixed(1); }
  function pts(p) { return 'M' + p.map(function (q) { return X(q[0]) + ' ' + q[1]; }).join('L'); }
  function proj(s, cx, cy, sc, ay, ax) {
    var ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(ax), sb = Math.sin(ax);
    return s.v.map(function (p) { var x = p[0] * ca + p[2] * sa, z = -p[0] * sa + p[2] * ca, y = p[1] * cb - z * sb; return [cx + x * sc, cy + y * sc]; });
  }
  function pathOf(s, P) { var d = ''; s.e.forEach(function (e) { var a = P[e[0]], b = P[e[1]]; d += 'M' + a[0].toFixed(1) + ' ' + a[1].toFixed(1) + 'L' + b[0].toFixed(1) + ' ' + b[1].toFixed(1); }); return d; }

  var scenes = [];
  document.querySelectorAll('.proj').forEach(function (art, si) {
    var sc = SC[art.id], fig = art.querySelector('.pfig');
    if (!sc || !fig) return;
    var svg = el('svg', { class: 'fig holo', viewBox: '0 0 ' + W + ' ' + sc.h, 'aria-hidden': 'true' });
    var defs = el('defs', {}, svg), f = el('filter', { id: 'hg' + si, filterUnits: 'userSpaceOnUse', x: -20, y: -20, width: W + 40, height: sc.h + 40 }, defs);
    el('feGaussianBlur', { stdDeviation: '2.4', result: 'b' }, f);
    var m = el('feMerge', {}, f); el('feMergeNode', { in: 'b' }, m); el('feMergeNode', { in: 'SourceGraphic' }, m);
    var g = el('g', { class: 'flick' }, svg), F = 'url(#hg' + si + ')';
    sc.dk.forEach(function (k) {
      var a = { fill: 'none', stroke: D, 'stroke-width': '1' }; if (k.dash) a['stroke-dasharray'] = k.dash;
      if (k.d) { a.d = pts(k.d); el('path', a, g); }
      else if (k.c) { a.cx = X(k.c[0]); a.cy = k.c[1]; a.r = k.c[2]; el('circle', a, g); }
      else { a.cx = X(k.e[0]); a.cy = k.e[1]; a.rx = X(k.e[2]); a.ry = k.e[3]; el('ellipse', a, g); }
    });
    var flows = [];
    sc.k.forEach(function (k) {
      var d = pts(k.p), base = { fill: 'none', stroke: G, 'stroke-width': '1.1', d: d, filter: F, opacity: k.dash ? '.8' : '.55' };
      if (k.dash) base['stroke-dasharray'] = k.dash; el('path', base, g);
      if (k.a) {
        var a = k.p[k.p.length - 2], b = k.p[k.p.length - 1], bx = X(b[0]), ang = Math.atan2(b[1] - a[1], bx - X(a[0])), s = 7;
        el('path', { fill: 'none', stroke: L, 'stroke-width': '1.2', 'stroke-linejoin': 'round', filter: F,
          d: 'M' + (bx - s * Math.cos(ang - 0.6)).toFixed(1) + ' ' + (b[1] - s * Math.sin(ang - 0.6)).toFixed(1) + 'L' + bx + ' ' + b[1] + 'L' + (bx - s * Math.cos(ang + 0.6)).toFixed(1) + ' ' + (b[1] - s * Math.sin(ang + 0.6)).toFixed(1) }, g);
      }
      if (k.f || k.slow) { var fp = el('path', { fill: 'none', stroke: L, 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-dasharray': k.slow ? '2 40' : '2 22', d: d, filter: F }, g); fp.slow = !!k.slow; flows.push(fp); }
    });
    var nodes = sc.n.map(function (n, i) {
      return { x: X(n.x), y: n.y, z: n.z, s: SH[n.s], sp: n.sp == null ? 0.5 : n.sp, ph: i * 0.7 + si,
        b: el('path', { fill: 'none', stroke: L, 'stroke-width': '1', opacity: n.dim ? '.3' : '.55' }, g),
        gl: el('path', { fill: 'none', stroke: G, 'stroke-width': '1.3', filter: F, opacity: n.dim ? '.45' : '1' }, g) };
    });
    sc.t.forEach(function (t) {
      var e = el('text', { x: X(t[0]), y: t[1], 'text-anchor': t[4] || 'middle', class: t[3] === 'a' ? 'ha' : 'hd' }, g);
      t[2].split('\n').forEach(function (line, i) { var ts = el('tspan', { x: X(t[0]), dy: i ? '1.25em' : 0 }, e); ts.textContent = line; });
    });
    var old = fig.querySelector('svg'); if (old) old.remove();
    fig.appendChild(svg);
    var scan = document.createElement('div'); scan.className = 'scan'; scan.setAttribute('aria-hidden', 'true'); fig.appendChild(scan);
    scenes.push({ art: art, nodes: nodes, flows: flows });
  });
  // About: tiny database cylinder in the console title bar
  var db = null, dbf = document.querySelector('.dbicon');
  if (dbf) {
    var dd = el('defs', {}, dbf), df = el('filter', { id: 'hdb', filterUnits: 'userSpaceOnUse', x: -14, y: -14, width: 28, height: 28 }, dd);
    el('feGaussianBlur', { stdDeviation: '0.9', result: 'b' }, df);
    var dm = el('feMerge', {}, df); el('feMergeNode', { in: 'b' }, dm); el('feMergeNode', { in: 'SourceGraphic' }, dm);
    db = { b: el('path', { fill: 'none', stroke: L, 'stroke-width': '0.9', opacity: '.6' }, dbf),
           g: el('path', { fill: 'none', stroke: G, 'stroke-width': '1.1', filter: 'url(#hdb)' }, dbf) };
  }
  function drawDb(time) {
    if (!db) return;
    var d = pathOf(SH.cyl, proj(SH.cyl, 0, 0, 7.5, time * 0.4, -0.5));
    db.b.setAttribute('d', d); db.g.setAttribute('d', d);
  }
  // About: Selected work tiles, one small shape per project
  function scale(sh, k, dx, dy) { return { v: sh.v.map(function (p) { return [p[0] * k + (dx || 0), p[1] * k + (dy || 0), p[2] * k]; }), e: sh.e }; }
  // each tile is a tiny version of its project drawing: parts [shape, x, y, size] joined by dotted links
  var TS = {
    pipe: { p: [[SH.slab, -42, 0, 7], [SH.cube, 0, 0, 9], [SH.oct, 42, 0, 9.5]], k: [[[-28, 0], [-14, 0]], [[14, 0], [28, 0]]] },
    multi: { p: [[SH.slab, -40, -16, 6.5], [SH.slab, -40, 16, 6.5], [SH.prism, 22, 0, 15]], k: [[[-28, -16], [-12, -16], [-12, -4], [4, -4]], [[-28, 16], [-12, 16], [-12, 4], [4, 4]]] },
    granite: { p: [[SH.cyl, -36, 0, 9], [SH.model, 18, 0, 17]], k: [[[-24, 0], [-6, 0]]] },
    autodo: { p: [[SH.cube, -36, 0, 9], [SH.oct, 18, 0, 17]], k: [[[-22, 0], [-6, 0]]] }
  };
  var tiles = [], pulses = [];
  document.querySelectorAll('.tfig').forEach(function (svg, i) {
    var spec = TS[svg.getAttribute('data-shape')]; if (!spec) return;
    var td = el('defs', {}, svg), tf = el('filter', { id: 'ht' + i, filterUnits: 'userSpaceOnUse', x: -60, y: -42, width: 120, height: 84 }, td);
    el('feGaussianBlur', { stdDeviation: '1.6', result: 'b' }, tf);
    var tm = el('feMerge', {}, tf); el('feMergeNode', { in: 'b' }, tm); el('feMergeNode', { in: 'SourceGraphic' }, tm);
    spec.k.forEach(function (k) {
      var d = 'M' + k.map(function (q) { return q.join(' '); }).join('L');
      el('path', { fill: 'none', stroke: G, 'stroke-width': '1', 'stroke-dasharray': '1.5 3', opacity: '.7', d: d }, svg);
      pulses.push(el('path', { fill: 'none', stroke: L, 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-dasharray': '1.5 18', d: d, filter: 'url(#ht' + i + ')' }, svg));
    });
    spec.p.forEach(function (pt, k) {
      tiles.push({ s: pt[0], x: pt[1], y: pt[2], z: pt[3], ph: i * 1.3 + k * 0.8,
        b: el('path', { fill: 'none', stroke: L, 'stroke-width': '1', opacity: '.55' }, svg),
        g: el('path', { fill: 'none', stroke: G, 'stroke-width': '1.2', filter: 'url(#ht' + i + ')' }, svg) });
    });
  });
  function drawTiles(time) {
    var ax = -0.42 + Math.sin(time * 0.3) * 0.08;
    tiles.forEach(function (n) { var d = pathOf(n.s, proj(n.s, n.x, n.y, n.z, time * 0.45 + n.ph, ax)); n.b.setAttribute('d', d); n.g.setAttribute('d', d); });
    pulses.forEach(function (p) { p.setAttribute('stroke-dashoffset', (-time * 10).toFixed(1)); });
  }
  if (!scenes.length && !db && !tiles.length) return;

  var t = 0, last = performance.now();
  function draw(time, all) {
    var ax = -0.42 + Math.sin(time * 0.3) * 0.08;
    scenes.forEach(function (s) {
      if (!all && s.art.offsetParent === null) return; // only the project on screen
      s.nodes.forEach(function (n) { var d = pathOf(n.s, proj(n.s, n.x, n.y, n.z, time * n.sp + n.ph, ax)); n.b.setAttribute('d', d); n.gl.setAttribute('d', d); });
      s.flows.forEach(function (f) { f.setAttribute('stroke-dashoffset', (-time * (f.slow ? 8 : 30)).toFixed(1)); });
    });
  }
  draw(0, true); drawDb(0); drawTiles(0); // every drawing gets a still frame first
  if (REDUCE) return;
  function frame(now) {
    var dt = Math.min(now - last, 100); last = now;
    if (!document.hidden) { t += dt / 1000; draw(t); drawDb(t); drawTiles(t); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
