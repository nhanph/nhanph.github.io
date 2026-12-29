(function () {
  var REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches, started = false;
  function stagger(els, max) {
    if (REDUCE) return;
    els.forEach(function (e) { e.classList.remove('stg'); });
    void document.documentElement.offsetWidth;
    els.slice(0, max || 8).forEach(function (e, i) { e.style.setProperty('--i', i); e.classList.add('stg'); });
  }
  function shown(sel) {
    return Array.prototype.filter.call(document.querySelectorAll(sel), function (e) { return !e.hidden && e.offsetParent !== null; });
  }
  // Query my work: result rows come in one after another, quicker than elsewhere
  function rowsIn(panel, startMs) {
    if (REDUCE || !panel) return;
    var rows = Array.prototype.slice.call(panel.querySelectorAll('tbody tr'));
    rows.forEach(function (r) { r.classList.remove('stg-r'); });
    void panel.offsetWidth;
    rows.forEach(function (r, i) { r.style.setProperty('--j', i); r.style.setProperty('--j0', startMs + 'ms'); r.classList.add('stg-r'); });
  }
  // Research: show each year once, on the first visible paper of that year
  function sameYears() {
    var prev = null;
    shown('[data-pubs] > li').forEach(function (li) {
      var y = li.querySelector('.yr'); if (!y) return;
      y.classList.toggle('same', y.textContent === prev); prev = y.textContent;
    });
  }
  function projParts(p) { return [p].concat(Array.prototype.slice.call(p.querySelectorAll('.pintro > *, .pfig, .pgroup'))); }
  // Tab lists: home console and research filters (arrow keys move between tabs)
  function tabs(list, onSelect) {
    var btns = Array.prototype.slice.call(list.querySelectorAll('[role=tab]'));
    function select(b, focus) {
      btns.forEach(function (x) {
        var on = x === b;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
      });
      if (focus) b.focus();
      onSelect(b);
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { select(b, false); });
      b.addEventListener('keydown', function (e) {
        var j = null;
        if (e.key === 'ArrowRight') j = (i + 1) % btns.length;
        if (e.key === 'ArrowLeft') j = (i - 1 + btns.length) % btns.length;
        if (e.key === 'Home') j = 0;
        if (e.key === 'End') j = btns.length - 1;
        if (j !== null) { e.preventDefault(); select(btns[j], true); }
      });
    });
  }


  // Badge: spread the circular text evenly around the whole circle
  var tp = document.querySelector('.badge textPath'), txt = tp && tp.parentNode;
  function fitBadge() {
    if (!tp) return;
    tp.removeAttribute('textLength');
    txt.style.letterSpacing = '0px';
    var C = 2 * Math.PI * 72, n = tp.textContent.length, w = txt.getComputedTextLength();
    txt.style.letterSpacing = Math.max(0, (C - w) / n) + 'px';
  }
  fitBadge();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBadge);


  // Research: rotate through interests, slowly
  var rw = document.querySelector('.rw'), data = document.getElementById('interests');
  if (rw && data && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var W = JSON.parse(data.textContent), dts = document.querySelectorAll('.dots i'), k = 0;
    setInterval(function () {
      rw.classList.add('out');
      setTimeout(function () {
        k = (k + 1) % W.length;
        rw.textContent = W[k];
        dts.forEach(function (d, i) { d.classList.toggle('on', i === k); });
        rw.classList.remove('out');
      }, 800);
    }, 6000);
  }

  // Home: Query my work
  var console_ = document.querySelector('.console [role=tablist]');
  if (console_) {
    tabs(console_, function (b) {
      document.querySelectorAll('.console [role=tabpanel]').forEach(function (p) {
        p.hidden = p.id !== b.getAttribute('aria-controls');
      });
      rowsIn(document.getElementById(b.getAttribute('aria-controls')), 0);
    });
  }

  // Research: publication type tabs
  var pubs = document.querySelector('[data-pubs]');
  if (pubs) {
    var KIND = { conf: 'conference', jour: 'journal', work: 'workshop', pre: 'preprint' };
    tabs(document.querySelector('.filters[role=tablist]'), function (b) {
      var k = b.getAttribute('data-k'), n = 0;
      pubs.querySelectorAll('.pub').forEach(function (li) {
        var show = li.getAttribute('data-k') === k;
        li.hidden = !show; if (show) n++;
      });
      sameYears();
      if (started) stagger(shown('[data-pubs] > li'));
      document.querySelector('.sqlline .rest').textContent = k === 'pat'
        ? ' title, number, year FROM patents ORDER BY year DESC;  -- ' + n + ' rows'
        : " title, venue, year FROM papers WHERE kind = '" + KIND[k] + "' ORDER BY year DESC;  -- " + n + ' rows';
    });
  }

  // News: category filters
  var news = document.querySelector('[data-news]');
  if (news) {
    var WHERE = { all: '', pub: " WHERE type = 'publication'", pat: " WHERE type = 'patent'", car: " WHERE type = 'career'", awd: " WHERE type = 'award'", act: " WHERE type = 'activity'" };
    var chips = document.querySelectorAll('.filters [data-f]');
    chips.forEach(function (c) {
      c.addEventListener('click', function () {
        var f = c.getAttribute('data-f'), total = 0;
        chips.forEach(function (x) { x.setAttribute('aria-pressed', x === c ? 'true' : 'false'); });
        news.querySelectorAll('.nrow').forEach(function (it) {
          var show = f === 'all' || it.getAttribute('data-cat') === f;
          it.hidden = !show; if (show) total++;
        });
        stagger(shown('[data-news] > li'));
        document.querySelector('.sqlline .rest').textContent = ' * FROM news' + WHERE[f] + ' ORDER BY date DESC;  -- ' + total + ' rows';
      });
    });
  }

  // Projects: show one at a time; each has its own link, such as /projects/#feddr
  var projs = document.querySelectorAll('.proj'), pchips = document.querySelectorAll('.projchips a');
  if (projs.length) {
    var showProject = function () {
      var id = location.hash.slice(1), found = false;
      projs.forEach(function (p) { if (p.id === id) found = true; });
      if (!found) { if (id) return; id = projs[0].id; }
      projs.forEach(function (p) { p.classList.toggle('on', p.id === id); });
      pchips.forEach(function (a) {
        if (a.getAttribute('href') === '#' + id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      var on = document.querySelector('.proj.on');
      if (started && on) stagger(projParts(on), 10);
    };
    pchips.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault(); // change the address without jumping down the page
        if (location.hash !== a.getAttribute('href')) history.pushState(null, '', a.getAttribute('href'));
        showProject();
      });
    });
    window.addEventListener('hashchange', showProject);
    window.addEventListener('popstate', showProject);
    showProject();
  }
  // entrance: page header, then the first rows or the open project
  var head = [];
  document.querySelectorAll('.pagehead > *').forEach(function (e) {
    if (e.classList.contains('phrow')) head = head.concat(Array.prototype.slice.call(e.children)); else head.push(e);
  });
  var first = head.concat(shown('.intro > *'), shown('.consolewrap'), shown('.tiles > li'), shown('[data-news] > li, [data-pubs] > li').slice(0, 6));
  var openProj = document.querySelector('.proj.on');
  if (openProj) first = first.concat(projParts(openProj));
  sameYears();
  stagger(first, 14);
  var cw = document.querySelector('.consolewrap');
  if (cw && first.indexOf(cw) > -1) rowsIn(document.querySelector('.console [role=tabpanel]:not([hidden])'), first.indexOf(cw) * 70 + 250);
  document.documentElement.classList.remove('stg-wait');
  started = true;
})();
