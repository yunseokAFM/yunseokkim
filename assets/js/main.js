/* nav ------------------------------------------------------------------ */
(function () {
  var burger = document.querySelector('.burger');
  var nav = document.querySelector('.nav');
  if (!burger || !nav) return;
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('a')) nav.classList.remove('open');
  });
})();

/* openings: any link to #join expands the notice ------------------------- */
(function () {
  var panel = document.querySelector('#join .join-panel');
  if (!panel) return;
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href="#join"]') : null;
    if (a) panel.open = true;
  });
  if (location.hash === '#join') panel.open = true;
})();

/* publication search ---------------------------------------------------- */
(function () {
  var q = document.getElementById('pubq');
  if (!q) return;
  var items = [].slice.call(document.querySelectorAll('#publist .pub'));
  var groups = [].slice.call(document.querySelectorAll('#publist .pub-year'));
  var count = document.getElementById('pubcount');
  var empty = document.getElementById('pubempty');
  var total = items.length;

  function say(n) {
    count.textContent = n === total ? total + ' publications' : n + ' of ' + total + ' publications';
  }
  say(total);

  var timer;
  q.addEventListener('input', function () {
    clearTimeout(timer);
    timer = setTimeout(run, 120);
  });

  function run() {
    var terms = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    var shown = 0;
    items.forEach(function (li) {
      var hay = li.dataset.s;
      var ok = terms.every(function (t) { return hay.indexOf(t) !== -1; });
      li.hidden = !ok;
      if (ok) shown++;
    });
    groups.forEach(function (g) {
      g.hidden = !g.querySelector('.pub:not([hidden])');
    });
    say(shown);
    empty.hidden = shown !== 0;
  }
})();

/* gallery lightbox ------------------------------------------------------ */
(function () {
  var lb = document.getElementById('lightbox');
  if (!lb) return;
  var pic = lb.querySelector('img');
  var last = null;

  document.addEventListener('click', function (e) {
    var tile = e.target.closest ? e.target.closest('.tile') : null;
    if (tile) {
      last = tile;
      pic.src = tile.dataset.full;
      lb.hidden = false;
      document.body.style.overflow = 'hidden';
      lb.querySelector('.lb-close').focus();
      return;
    }
    if (!lb.hidden && (e.target === lb || e.target.classList.contains('lb-close'))) close();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !lb.hidden) close();
  });

  function close() {
    lb.hidden = true;
    pic.removeAttribute('src');
    document.body.style.overflow = '';
    if (last) last.focus();
  }
})();

/* page tabs (research areas, member groups) ------------------------------
   <nav class="ptabs"> buttons with data-area; <div class="pareas"> children with data-area.
   Default (no page uses it now): "all" shows every child, any other area shows only the children with that data-area.
   data-jump on the nav (Research, Members): nothing is hidden; a tab scrolls to its section and the tab of the section
   in view is highlighted while scrolling. Tabs react to click / tap only (data-click-only kept as a marker).
   URL hash #all / #<area> opens that part, also from the Research / Members dropdowns in the header. */
(function () {
  var box = document.querySelector('.pareas'), bar = document.querySelector('.ptabs');
  if (!box || !bar) return;
  var jump = bar.hasAttribute('data-jump');
  var tabs = [].slice.call(bar.querySelectorAll('.ptab'));
  var parts = [].slice.call(box.children).filter(function (el) { return el.hasAttribute('data-area'); });
  var names = tabs.map(function (t) { return t.getAttribute('data-area'); });
  var head = document.querySelector('.site-head');
  function offset() { return bar.offsetHeight + (head ? head.offsetHeight : 0); }
  function topOf(el) { return Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - offset()); }

  // 'instant' overrides the smooth scrolling set on <html>
  function jumpTo(y) { window.scrollTo({ top: y, behavior: 'instant' }); }

  function mark(area) {
    tabs.forEach(function (t) {
      var on = t.getAttribute('data-area') === area;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }
  function setHash(area) {
    try { history.replaceState(null, '', area === 'all' ? location.pathname : '#' + area); } catch (e) {}
  }
  function filter(area, scroll) {
    if (box.getAttribute('data-show') !== area) {
      box.setAttribute('data-show', area);
      parts.forEach(function (el) { el.hidden = area !== 'all' && el.getAttribute('data-area') !== area; });
      mark(area);
      box.classList.remove('p-fade'); void box.offsetWidth; box.classList.add('p-fade');
    }
    if (scroll) jumpTo(topOf(box));
  }
  var spyLock = 0;
  var fixTimers = [];
  function goTo(area) {
    var el = area === 'all' ? null : box.querySelector(':scope > [data-area="' + area + '"]');
    var target = el || box;
    mark(area);
    spyLock = Date.now() + 1700;             // keep the clicked tab lit until the last re-aim below
    jumpTo(topOf(target));
    // photos above the target may still be loading and push it down: re-aim a few times
    fixTimers.forEach(clearTimeout);
    fixTimers = [500, 1000, 1600].map(function (ms) {
      return setTimeout(function () {
        var off = target.getBoundingClientRect().top - offset();
        if (Math.abs(off) > 4) jumpTo(topOf(target));
      }, ms);
    });
  }
  function show(area, scroll) {
    if (names.indexOf(area) < 0) area = 'all';
    if (jump) goTo(area); else filter(area, scroll);
    setHash(area);
  }
  tabs.forEach(function (t) {
    t.addEventListener('click', function () { show(t.getAttribute('data-area'), true); });
  });
  if (jump) {
    // the reader scrolls on their own: stop re-aiming, so the page is not pulled back
    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (ev) {
      window.addEventListener(ev, function () { fixTimers.forEach(clearTimeout); spyLock = 0; }, { passive: true });
    });
    var ticking = false;
    window.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        if (Date.now() < spyLock) return;
        var line = offset() + 24, cur = 'all';
        parts.forEach(function (el) { if (el.getBoundingClientRect().top <= line) cur = el.getAttribute('data-area'); });
        if (names.indexOf(cur) < 0) cur = 'all';
        mark(cur);
      });
    }, { passive: true });
  }
  function fromHash() {
    var h = (location.hash || '').slice(1);
    if (!h) return;
    if (names.indexOf(h) < 0) h = 'all';
    if (jump) { setTimeout(function () { goTo(h); }, 0); return; }
    filter(h, false);
    setTimeout(function () { jumpTo(h === 'all' ? 0 : topOf(box)); }, 0);
  }
  fromHash();
  window.addEventListener('hashchange', fromHash);
  // header dropdown links to this same page: switch / scroll without reloading
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('.nav-dd .dd a') : null;
    if (!a) return;
    var u = a.getAttribute('href').split('#');
    if (location.pathname.split('/').pop() !== u[0]) return;
    e.preventDefault();
    var area = names.indexOf(u[1]) < 0 ? 'all' : u[1];
    if (jump) goTo(area); else { filter(area, false); jumpTo(area === 'all' ? 0 : topOf(box)); }
    setHash(area);
    if (document.activeElement) document.activeElement.blur();
  });
})();

/* home: small photo slides (.slides) ---------------------------------------
   Swipe, arrows or dots; moves on by itself every 5 s until the reader uses it (never with prefers-reduced-motion). */
(function () {
  var box = document.querySelector('.slides');
  if (!box) return;
  var track = box.querySelector('.sl-track'), dots = box.querySelector('.sl-dots'), n = track.children.length;
  var still = window.matchMedia('(prefers-reduced-motion:reduce)').matches, over = false, timer = null;
  function at() { return Math.round(track.scrollLeft / track.clientWidth) || 0; }
  function go(i) { track.scrollTo({ left: ((i + n) % n) * track.clientWidth, behavior: still ? 'auto' : 'smooth' }); }
  function stop() { clearInterval(timer); }
  function mark() {
    var k = at();
    [].forEach.call(dots.children, function (d, i) {
      d.classList.toggle('is-on', i === k);
      d.setAttribute('aria-current', i === k ? 'true' : 'false');
    });
  }
  for (var i = 0; i < n; i++) (function (i) {
    var d = document.createElement('button');
    d.type = 'button'; d.setAttribute('aria-label', 'Slide ' + (i + 1));
    d.addEventListener('click', function () { stop(); go(i); });
    dots.appendChild(d);
  })(i);
  box.querySelectorAll('.sl-btn').forEach(function (b) {
    b.addEventListener('click', function () { stop(); go(at() + Number(b.getAttribute('data-step'))); });
  });
  track.addEventListener('scroll', mark, { passive: true });
  track.addEventListener('touchstart', stop, { passive: true });
  box.addEventListener('mouseenter', function () { over = true; });
  box.addEventListener('mouseleave', function () { over = false; });
  box.addEventListener('focusin', function () { over = true; });
  box.addEventListener('focusout', function () { over = false; });
  if (!still) timer = setInterval(function () { if (!over && !document.hidden) go(at() + 1); }, 5000);
  mark();
})();
