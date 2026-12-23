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

  // hero video: muted autoplay with subtitles; a tap restarts it from the start with sound
  document.querySelectorAll('.hv').forEach(function (hv) {
    var v = hv.querySelector('video'), btn = hv.querySelector('.hv-snd'), box = hv.querySelector('.hv-subs'),
      bar = hv.querySelector('.hv-bar i'), phone = hv.querySelector('.hv-phone'), data = [], cur = -1;
    if (!v) return;
    try { data = JSON.parse(hv.querySelector('.hv-data').textContent); } catch (err) { data = []; }
    function esc(x) { return String(x).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
    function render() {
      var t = v.currentTime, k = -1, i;
      for (i = 0; i < data.length; i++) { if (t >= data[i].s - 0.05 && t <= data[i].e + 0.25) { k = i; break; } }
      if (k !== cur) {
        cur = k;
        box.innerHTML = k < 0 ? '' : '<p>' + data[k].w.map(function (w) { return '<b>' + esc(w[0]) + '</b>'; }).join(' ') + '</p>';
      }
      if (k >= 0) {
        var bs = box.querySelectorAll('b');
        data[k].w.forEach(function (w, j) {
          if (!bs[j]) return;
          bs[j].classList.toggle('on', t >= w[1]);
          bs[j].classList.toggle('cur', t >= w[1] && t < w[2] + 0.08);
        });
      }
      if (v.duration) bar.style.width = (t / v.duration * 100) + '%';
      if (!v.paused) requestAnimationFrame(render);
    }
    v.addEventListener('play', function () { requestAnimationFrame(render); });
    v.addEventListener('seeked', render);
    function soundOn() {
      v.muted = false; v.loop = false; v.currentTime = 0;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      hv.classList.add('sound'); btn.setAttribute('aria-label', btn.getAttribute('data-off'));
    }
    function soundOff() { v.muted = true; hv.classList.remove('sound'); btn.setAttribute('aria-label', btn.getAttribute('data-on')); }
    v.addEventListener('ended', function () { soundOff(); v.loop = true; v.currentTime = 0; v.play().catch(function () {}); });
    phone.addEventListener('click', function (ev) {
      if (!hv.classList.contains('sound')) { soundOn(); return; }
      if (btn.contains(ev.target)) { soundOff(); return; }
      if (v.paused) v.play(); else v.pause();
    });
    if (isStatic) return;
    var started = false;
    var vio = new IntersectionObserver(function (en) {
      en.forEach(function (x) {
        if (x.isIntersecting) {
          if (!started) {
            started = true;
            setTimeout(function () { btn.classList.add('show'); }, 1500);
            setTimeout(function () { if (!hv.classList.contains('sound')) btn.classList.add('mini'); }, 9500);
          }
          if (v.paused && v.muted) v.play().catch(function () {});
        } else if (!v.paused && v.muted) v.pause();
      });
    }, { threshold: 0.35 });
    vio.observe(phone);
  });

  if (isStatic) {
    root.classList.add('static');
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
