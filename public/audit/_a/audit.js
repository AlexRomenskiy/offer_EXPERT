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
  function initVideo(hv) {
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
  }
  document.querySelectorAll('.hv').forEach(initVideo);

  // personal video recorded in the Craft Lions app after the call: the app answers only for this page's own address
  function addVideo(src) {
    var grid = document.querySelector('.hero-grid');
    if (!grid || document.querySelector('.hv')) return;
    var T = {
      ru: ['Нажмите, чтобы включить звук', 'Включить звук', 'Выключить звук'],
      uk: ['Натисніть, щоб увімкнути звук', 'Увімкнути звук', 'Вимкнути звук'],
      en: ['Tap to turn the sound on', 'Turn sound on', 'Turn sound off']
    }, t = T[root.lang] || T.en;
    var svg = function (cls, d) { return '<svg class="' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H2v6h4l5 4z"/>' + d + '</svg>'; };
    var name = (document.querySelector('.sign b') || {}).textContent || 'Craft Lions';
    var hv = document.createElement('div');
    hv.className = 'hv no-print';
    hv.innerHTML = '<div class="hv-phone"><video class="hv-v" muted playsinline loop preload="metadata"></video>' +
      '<div class="hv-top"><div class="hv-bar"><i></i></div><div class="hv-who">' + (/^Oleks/.test(name) ? '<img src="/audit/_a/alex.webp" alt="">' : '') + '<span><b></b>Craft Lions</span></div></div>' +
      '<div class="hv-subs" aria-hidden="true"></div>' +
      '<button class="hv-snd" type="button"><span class="hv-ic">' + svg('i-mute', '<path d="m22 9-6 6M16 9l6 6"/>') + svg('i-vol', '<path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>') + '</span><span class="hv-tx"></span></button>' +
      '<div class="hv-print"><span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></span></div></div>';
    hv.querySelector('.hv-who b').textContent = name;
    hv.querySelector('.hv-tx').textContent = t[0];
    var btn = hv.querySelector('.hv-snd');
    btn.setAttribute('data-on', t[1]); btn.setAttribute('data-off', t[2]); btn.setAttribute('aria-label', t[1]);
    var v = hv.querySelector('video');
    v.muted = true;
    // a broken file never leaves an empty phone on the page
    v.addEventListener('error', function () { hv.remove(); grid.classList.remove('has-video'); }, { once: true });
    v.src = src;
    grid.classList.add('has-video');
    grid.appendChild(hv);
    initVideo(hv);
    setTimeout(function () { hv.classList.add('ready'); }, 60);
  }
  if (!/[?&]static\b/.test(location.search) && window.fetch) {
    fetch('https://app.craftlions.ca/api/audit?u=' + encodeURIComponent(location.origin + location.pathname))
      .then(function (r) { return r.ok ? r.json() : {}; })
      .then(function (d) { if (/^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\//i.test(d.video || '')) addVideo(d.video); })
      .catch(function () {});
  }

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
