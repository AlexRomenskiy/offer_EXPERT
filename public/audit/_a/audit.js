// Craft Lions express audit: reveal on scroll, score rings and counters.
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ring(el) {
    var fg = el.querySelector('.fg');
    if (!fg) return;
    var r = +fg.getAttribute('r'), c = 2 * Math.PI * r, v = +el.getAttribute('data-v') || 0;
    fg.style.strokeDasharray = c;
    fg.style.strokeDashoffset = c;
    requestAnimationFrame(function () { fg.style.strokeDashoffset = c * (1 - Math.min(v, 100) / 100); });
  }
  function count(el) {
    var to = parseFloat(el.getAttribute('data-count')), dec = (el.getAttribute('data-count').split('.')[1] || '').length;
    var t0 = null, dur = 1400;
    function step(t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = (to * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if (reduce || /[?&]static\b/.test(location.search) || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.ring').forEach(function (el) {
      var fg = el.querySelector('.fg'), r = +fg.getAttribute('r'), c = 2 * Math.PI * r;
      fg.style.strokeDasharray = c; fg.style.strokeDashoffset = c * (1 - (+el.getAttribute('data-v') || 0) / 100);
    });
    return;
  }
  root.classList.add('js');
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target;
      el.classList.add('in');
      el.querySelectorAll('.ring').forEach(ring);
      el.querySelectorAll('[data-count]').forEach(count);
      io.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.rv').forEach(function (el, i) {
    el.style.transitionDelay = (el.getAttribute('data-d') || 0) + 'ms';
    io.observe(el);
  });
})();
