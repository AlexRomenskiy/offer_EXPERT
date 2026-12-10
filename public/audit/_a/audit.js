// Craft Lions express audit (v3): reveal on scroll, rings, counters, journey steps as tabs.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isStatic = reduce || /[?&]static\b/.test(location.search) || !('IntersectionObserver' in window);

  function setRing(el, animate) {
    var fg = el.querySelector('.fg');
    if (!fg) return;
    var r = +fg.getAttribute('r'), c = 2 * Math.PI * r, v = +el.getAttribute('data-v') || 0;
    fg.style.strokeDasharray = c;
    if (!animate) { fg.style.strokeDashoffset = c * (1 - Math.min(v, 100) / 100); return; }
    fg.style.strokeDashoffset = c;
    fg.getBoundingClientRect();
    requestAnimationFrame(function () { fg.style.strokeDashoffset = c * (1 - Math.min(v, 100) / 100); });
  }
  function count(el) {
    var raw = el.getAttribute('data-count'), to = parseFloat(raw), dec = (raw.split('.')[1] || '').length;
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), k = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * k).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // channel tabs: click a ring, its panel opens
  document.querySelectorAll('.abox').forEach(function (box) {
    var tabs = box.querySelectorAll('.tab'), panels = box.querySelectorAll('.panel-c');
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-tab');
        tabs.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
        panels.forEach(function (p) { p.classList.toggle('on', p.getAttribute('data-panel') === k); });
      });
    });
  });

  // hero journey: a click on a step opens that step below
  document.querySelectorAll('[data-go]').forEach(function (a) {
    a.addEventListener('click', function (ev) {
      var tab = document.querySelector('.tab[data-tab="' + a.getAttribute('data-go') + '"]');
      if (!tab) return;
      ev.preventDefault();
      tab.click();
      var box = document.querySelector('.abox');
      if (box) box.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  });

  if (isStatic) {
    document.querySelectorAll('.ring').forEach(function (el) { setRing(el, false); });
    return;
  }
  root.classList.add('js');
  document.querySelectorAll('.ring').forEach(function (el) {
    var fg = el.querySelector('.fg'), c = 2 * Math.PI * +fg.getAttribute('r');
    fg.style.strokeDasharray = c; fg.style.strokeDashoffset = c;
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add('in');
      el.querySelectorAll('.ring').forEach(function (r) { setRing(r, true); });
      el.querySelectorAll('[data-count]').forEach(count);
      io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.rv').forEach(function (el) {
    el.style.transitionDelay = (el.getAttribute('data-d') || 0) + 'ms';
    io.observe(el);
  });
})();
