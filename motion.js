/* ICI Heights motion layer (added). Safe to remove: the site works the same without it, just without animation. */
(function () {
  'use strict';
  var root = document.documentElement;
  var body = document.body;
  var nav = document.querySelector('.nav');
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  if (!reduce) root.classList.add('motion-on');

  /* Scroll progress bar, nav state and seal parallax */
  var bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  body.appendChild(bar);

  var parallax = Array.prototype.slice.call(document.querySelectorAll('.hero, .top'));
  var ticking = false;

  function update() {
    ticking = false;
    var y = window.pageYOffset || 0;
    var max = Math.max(1, root.scrollHeight - window.innerHeight);
    bar.style.transform = 'scaleX(' + Math.min(1, y / max) + ')';
    if (nav) nav.classList.toggle('scrolled', y > 24);
    if (!reduce) {
      var py = Math.min(y, 900) * 0.14 + 'px';
      parallax.forEach(function (el) { el.style.setProperty('--py', py); });
    }
  }
  function onScroll() {
    if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();

  /* Reveal sections as they scroll into view */
  if (!reduce && 'IntersectionObserver' in window && typeof Map !== 'undefined') {
    var targets = document.querySelectorAll(
      '.about-inner > *, .row, .year-title, .leads .member, .team .member, .item, .article > *, .back, .empty'
    );
    var counts = new Map();
    Array.prototype.forEach.call(targets, function (el) {
      var i = counts.get(el.parentNode) || 0;
      counts.set(el.parentNode, i + 1);
      el.style.setProperty('--d', Math.min(i, 7) * 90 + 'ms');
      el.classList.add('reveal');
    });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        el.classList.add('in');
        var done = function (e) {
          if (e.target !== el || e.propertyName !== 'opacity') return;
          el.removeEventListener('transitionend', done);
          el.classList.remove('reveal', 'in');
          el.style.removeProperty('--d');
        };
        el.addEventListener('transitionend', done);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
  }

  /* Fade the page out before navigating to another page of the site */
  document.addEventListener('click', function (e) {
    if (reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return;
    e.preventDefault();
    body.classList.add('page-leave');
    setTimeout(function () { location.href = url.href; }, 280);
  });
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) body.classList.remove('page-leave');
  });
})();
