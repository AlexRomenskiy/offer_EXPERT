(function () {
  // Booking: Tetiana's 15-minute call in Calendly.
  var CALENDLY_URL = 'https://calendly.com/tetiana-craftlions/15min';

  // FAQ accordion
  document.querySelectorAll('.q button').forEach(function (b) {
    b.addEventListener('click', function () {
      var q = b.closest('.q');
      var open = q.hasAttribute('data-open');
      if (open) q.removeAttribute('data-open'); else q.setAttribute('data-open', '');
      b.setAttribute('aria-expanded', String(!open));
    });
  });

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Animations, same system as the main page: .anim-trigger gets .is-visible when it enters the screen.
  // Sections wrapped in .scroll-focus come into focus; after that the blur filter is removed completely.
  var at = document.querySelectorAll('.anim-trigger');
  if (at.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      at.forEach(function (el) { el.classList.add('is-visible', 'focused'); });
    } else {
      var ao = new IntersectionObserver(function (es, obs) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          var el = e.target;
          el.classList.add('is-visible');
          obs.unobserve(el);
          if (el.classList.contains('scroll-focus')) setTimeout(function () { el.classList.add('focused'); }, 1000);
        });
      }, { threshold: 0, rootMargin: '0px 0px -12% 0px' });
      at.forEach(function (el) { ao.observe(el); });
    }
  }

  // Header: transparent over the hero, dark glass pill after scrolling
  var topBar = document.querySelector('.top');
  if (topBar) {
    var onScroll = function () { topBar.classList.toggle('scrolled', window.scrollY > 40); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Four moments: swipe cards with dots on mobile, live counter next to the sticky header on desktop
  var track = document.querySelector('[data-track]');
  if (track) {
    var cards = Array.prototype.slice.call(track.children);
    var dotsBox = document.querySelector('[data-dots]');
    var counter = document.querySelector('[data-counter]');
    var dots = [];
    var pad2 = function (n) { return (n < 10 ? '0' : '') + n; };
    var step = function () { return cards.length > 1 ? cards[1].offsetLeft - cards[0].offsetLeft : 1; };
    var setDot = function (i) { dots.forEach(function (d, k) { d.classList.toggle('on', k === i); }); };
    if (dotsBox) {
      cards.forEach(function (c, i) {
        var d = document.createElement('button');
        d.type = 'button';
        d.setAttribute('aria-label', 'Show card ' + (i + 1));
        d.addEventListener('click', function () { track.scrollTo({ left: i * step(), behavior: 'smooth' }); });
        dotsBox.appendChild(d);
        dots.push(d);
      });
      setDot(0);
      var raf = 0;
      track.addEventListener('scroll', function () {
        if (raf) return;
        raf = requestAnimationFrame(function () { raf = 0; setDot(Math.round(track.scrollLeft / step())); });
      }, { passive: true });
    }
    if (counter && 'IntersectionObserver' in window) {
      var co2 = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) counter.textContent = pad2(cards.indexOf(e.target) + 1); });
      }, { rootMargin: '-45% 0px -45% 0px' });
      cards.forEach(function (c) { co2.observe(c); });
    }
  }

  // UTM params go to Calendly, so each booking shows where it came from
  var params = new URLSearchParams(location.search);
  var utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) {
    if (params.get(k)) utm[k] = params.get(k);
  });
  if (!utm.utm_source) utm.utm_source = 'craftlions.ca';
  if (!utm.utm_content) utm.utm_content = location.pathname;

  // Calendly booking page in a plain iframe, loaded only when the booking block gets close.
  // (Calendly's widget.js crashes on an empty .calendly-inline-widget, so we don't use it.)
  var cal = document.getElementById('booking');
  if (cal && CALENDLY_URL) {
    var calBody = cal.querySelector('.cal-body');
    var started = false;
    var ready = function () { cal.classList.add('ready'); };
    var startCal = function () {
      if (started) return;
      started = true;
      var q = new URLSearchParams({
        embed_domain: location.hostname,
        embed_type: 'Inline',
        hide_event_type_details: '1',
        hide_gdpr_banner: '1',
        primary_color: '175ae8',
        text_color: '0b1630'
      });
      Object.keys(utm).forEach(function (k) { q.set(k, utm[k]); });
      var f = document.createElement('iframe');
      f.title = 'Pick a time for a 15-minute call with Tetiana';
      f.src = CALENDLY_URL + (CALENDLY_URL.indexOf('?') < 0 ? '?' : '&') + q.toString();
      f.addEventListener('load', function () { setTimeout(ready, 700); });
      calBody.appendChild(f);
      setTimeout(function () {
        if (cal.classList.contains('ready')) return;
        var w = cal.querySelector('.cal-wait span');
        if (w) w.textContent = 'The calendar is slow to load. You can also call or text Tetiana.';
      }, 15000);
    };
    window.addEventListener('message', function (e) {
      if (e.origin !== 'https://calendly.com' || !e.data || typeof e.data.event !== 'string') return;
      if (e.data.event.indexOf('calendly.') === 0) ready();
    });
    if ('IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { startCal(); co.disconnect(); }
      }, { rootMargin: '900px 0px' });
      co.observe(cal);
    } else {
      startCal();
    }
  }

  // Floating video widget with Tetiana (same idea as the UA homepage widget)
  var vw = document.querySelector('.vw');
  if (vw && vw.getAttribute('data-src')) {
    vw.innerHTML =
      '<div class="vw-card" role="button" tabindex="0" aria-label="Play the video from Tetiana with sound">' +
        '<video muted loop playsinline autoplay preload="metadata"></video>' +
        '<button class="vw-btn vw-hide" type="button" aria-label="Hide the video"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m15 6-6 6 6 6"/></svg></button>' +
        '<span class="vw-btn vw-snd" aria-hidden="true"><svg class="off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="m17 9 4 6M21 9l-4 6"/></svg><svg class="on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 8a5 5 0 0 1 0 8"/></svg></span>' +
        '<span class="vw-play" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg></span>' +
        '<span class="vw-cap"></span>' +
      '</div>';
    var handle = document.createElement('button');
    handle.className = 'vw-handle';
    handle.type = 'button';
    handle.setAttribute('aria-label', 'Show the video');
    handle.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l10.5-6.5z"/></svg>';
    vw.parentNode.insertBefore(handle, vw.nextSibling);

    var card = vw.querySelector('.vw-card');
    var v = vw.querySelector('video');
    vw.querySelector('.vw-cap').textContent = vw.getAttribute('data-cap') || '';
    vw.classList.add('muted');
    if (vw.getAttribute('data-poster')) card.style.backgroundImage = 'url(' + vw.getAttribute('data-poster') + ')';
    // Until the video file exists, the widget shows Tetiana's photo and leads to the booking block.
    var noVideo = function () { vw.classList.add('novideo'); card.setAttribute('aria-label', 'Book a 15-minute call with Tetiana'); };
    v.addEventListener('error', noVideo);
    v.src = vw.getAttribute('data-src');
    setTimeout(function () { vw.classList.add('ready'); }, 2000);

    var small = function () { vw.classList.remove('big'); v.muted = true; vw.classList.add('muted'); };
    var toggle = function () {
      if (vw.classList.contains('novideo')) {
        var target = document.getElementById('call');
        if (target) target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
      if (!vw.classList.contains('big')) {
        vw.classList.add('big');
        v.currentTime = 0;
        v.muted = false;
        vw.classList.remove('muted');
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        v.muted = !v.muted;
        vw.classList.toggle('muted', v.muted);
      }
    };
    card.addEventListener('click', function (e) { if (!e.target.closest('.vw-hide')) toggle(); });
    card.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    vw.querySelector('.vw-hide').addEventListener('click', function (e) { e.stopPropagation(); small(); vw.classList.add('hidden'); });
    handle.addEventListener('click', function () { vw.classList.remove('hidden'); });
    document.addEventListener('pointerdown', function (e) { if (vw.classList.contains('big') && !vw.contains(e.target)) small(); });
  }

  // Sticky mobile CTA: show after the hero, hide over the booking block.
  // The video widget also steps aside over the booking block so it never covers the calendar.
  var sticky = document.querySelector('.sticky');
  var hero = document.querySelector('.hero');
  var cta = document.getElementById('call');
  if (hero && 'IntersectionObserver' in window) {
    var heroOut = false, ctaIn = false;
    var upd = function () {
      if (sticky) sticky.classList.toggle('show', heroOut && !ctaIn);
      if (vw) { vw.classList.toggle('away', ctaIn); if (ctaIn && small && vw.classList.contains('big')) small(); }
    };
    new IntersectionObserver(function (es) { heroOut = !es[0].isIntersecting; upd(); }).observe(hero);
    if (cta) new IntersectionObserver(function (es) { ctaIn = es[0].isIntersecting; upd(); }, { threshold: 0.15 }).observe(cta);
  }

  // Hero text-back example: rotate through different local businesses
  var ph = document.querySelector('.phone.anim');
  if (ph && ph.querySelector('[data-k=msg]') && !reduceMotion) {
    var ex = [
      ['JM', 'Jordan M.', 'Our water heater is leaking. Can someone come today?', 'Water heater leak · Langford'],
      ['PS', 'Priya S.', 'My brakes are grinding. Can you look at the car this week?', 'Brake check · Colwood'],
      ['EL', 'Emma L.', 'Do you have a spot for a cut and colour on Saturday?', 'Cut and colour · Victoria'],
      ['MT', 'Mark T.', 'Can I get a quote for a move-out clean on the 30th?', 'Move-out clean · Langford'],
      ['DK', 'Dana K.', 'Is there a physio appointment free this week? My back is sore.', 'New patient · Saanich']
    ];
    var k = 0;
    var set = function (sel, val) { var el = ph.querySelector('[data-k=' + sel + ']'); if (el) el.textContent = val; };
    setInterval(function () {
      if (document.hidden) return;
      k = (k + 1) % ex.length;
      set('ini', ex[k][0]); set('name', ex[k][1]); set('msg', ex[k][2]); set('topic', ex[k][3]);
      ph.classList.remove('anim');
      void ph.offsetWidth;
      ph.classList.add('anim');
    }, 9000);
  }

  // Living background picture: a looping video over the still image (right side only, see CSS).
  // Plays only while on screen; never loads with reduced motion or data saver.
  var saveData = navigator.connection && navigator.connection.saveData;
  if (!reduceMotion && !saveData) {
    document.querySelectorAll('.hbg video').forEach(function (v) {
      v.muted = true;
      v.addEventListener('playing', function () { v.classList.add('on'); });
      var go = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
      if (!('IntersectionObserver' in window)) { go(); return; }
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) go(); else v.pause(); });
      }, { rootMargin: '200px 0px' }).observe(v.parentNode);
    });
  }

  // Example film (page 2)
  var vp = document.querySelector('.vphone');
  if (vp) {
    var fv = vp.querySelector('video');
    vp.querySelector('.play').addEventListener('click', function () {
      fv.muted = false; fv.controls = true; fv.play(); vp.classList.add('playing');
    });
    fv.addEventListener('ended', function () { vp.classList.remove('playing'); fv.controls = false; });
  }
})();
