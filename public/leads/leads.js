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
      // Load the calendar early, while the visitor is still reading the first screen,
      // so it doesn't load in the middle of their scrolling (and is ready when they tap Book).
      var saveDataCal = navigator.connection && navigator.connection.saveData;
      if (!saveDataCal) {
        var early = function () {
          setTimeout(function () {
            if (window.requestIdleCallback) requestIdleCallback(startCal, { timeout: 3000 });
            else startCal();
          }, 2500);
        };
        if (document.readyState === 'complete') early(); else window.addEventListener('load', early);
      }
    } else {
      startCal();
    }
  }

  // Floating video widget with Tetiana (same idea as the UA homepage widget).
  // Off until her video exists: switch it on with data-on="1" on the .vw element.
  // When on, it appears only after the visitor scrolls past the first screen (so it never covers
  // the main button), steps aside over the booking block, and is a small circle on phones.
  var vw = document.querySelector('.vw');
  if (vw && vw.getAttribute('data-on') !== '1') { vw.parentNode.removeChild(vw); vw = null; }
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
    // If the video file fails to load, hide the widget completely: no Play button without a video.
    var noVideo = function () { vw.classList.add('gone'); handle.classList.add('gone'); };
    if ('IntersectionObserver' in window && document.querySelector('.hero')) vw.classList.add('early');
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
      if (vw) {
        vw.classList.toggle('early', !heroOut);
        vw.classList.toggle('away', ctaIn);
        if ((ctaIn || !heroOut) && small && vw.classList.contains('big')) small();
      }
    };
    new IntersectionObserver(function (es) { heroOut = !es[0].isIntersecting; upd(); }).observe(hero);
    if (cta) new IntersectionObserver(function (es) { ctaIn = es[0].isIntersecting; upd(); }, { threshold: 0.15 }).observe(cta);
  }

  // Hero text-back example: rotate through different local businesses
  var ph = document.querySelector('.phone.anim');
  if (ph && ph.querySelector('[data-k=msg]') && !reduceMotion) {
    var ex = [
      ['JM', 'Jordan M.', 'Our water heater is leaking. Can someone come today?', 'Water heater leak'],
      ['PS', 'Priya S.', 'My brakes are grinding. Can you look at the car this week?', 'Brake check'],
      ['EL', 'Emma L.', 'Do you have a spot for a cut and colour on Saturday?', 'Cut and colour'],
      ['MT', 'Mark T.', 'Can I get a quote for a move-out clean on the 30th?', 'Move-out clean'],
      ['DK', 'Dana K.', 'Our furnace stopped working. Can someone come tomorrow?', 'Furnace repair']
    ];
    var k = 0;
    var set = function (sel, val) { ph.querySelectorAll('[data-k=' + sel + ']').forEach(function (el) { el.textContent = val; }); };
    setInterval(function () {
      if (document.hidden) return;
      k = (k + 1) % ex.length;
      set('ini', ex[k][0]); set('name', ex[k][1]); set('msg', ex[k][2]); set('topic', ex[k][3]);
      ph.classList.remove('anim');
      void ph.offsetWidth;
      ph.classList.add('anim');
    }, 9000);
  }

  // Living background picture: a looping video over the still image (right side only, see CSS),
  // a slow camera drift (CSS), twinkling particles and a light pointer parallax.
  // Everything runs only while on screen and stays off with reduced motion.
  var saveData = navigator.connection && navigator.connection.saveData;
  var finePointer = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var ptr = { x: 0, y: 0 };
  if (!reduceMotion && finePointer) {
    window.addEventListener('pointermove', function (e) {
      ptr.x = e.clientX / window.innerWidth - 0.5;
      ptr.y = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
  }

  function sprite(rgb, soft) {
    var c = document.createElement('canvas'); c.width = c.height = 64;
    var g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    if (soft) {                                               // out-of-focus orb, no bright core
      gr.addColorStop(0, 'rgba(' + rgb + ',0.9)');
      gr.addColorStop(0.45, 'rgba(' + rgb + ',0.35)');
    } else {
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.12, 'rgba(' + rgb + ',0.95)');
      gr.addColorStop(0.35, 'rgba(' + rgb + ',0.28)');
    }
    gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    return c;
  }
  var SPR = null, SOFT = null;

  function livingBg(hbg) {
    var move = hbg.querySelector('.hbg-move');
    var v = hbg.querySelector('video');
    var cv = hbg.querySelector('.hbg-stars');
    if (!move && !cv && !v) return;                           // a still picture (legal pages)
    var flip = hbg.classList.contains('flip') ? -1 : 1;
    var visible = false, raf = 0, last = 0, t = 0;
    var ctx = cv && cv.getContext && cv.getContext('2d');
    var W = 0, H = 0, dpr = 1, parts = [];
    var px = 0, py = 0;

    var phone = window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
    // The clip loops by crossfading into a second copy of itself, so there is no jump at the loop point
    var v2 = null, cur = null, swapping = false, RATE = 0.85, XF = 1.8;
    if (v && !saveData && !phone) {
      v.muted = true; v.loop = false;
      v2 = v.cloneNode(true); v2.removeAttribute('class'); v2.muted = true; v2.preload = 'auto';
      v.parentNode.insertBefore(v2, v.nextSibling);
      [v, v2].forEach(function (el) {
        el.defaultPlaybackRate = RATE; el.playbackRate = RATE;
        el.style.transition = 'opacity ' + XF + 's linear';
        el.addEventListener('ended', function () { if (el === cur) { swapping = false; xfade(); } });
      });
      cur = v;
      v.addEventListener('playing', function () { if (cur === v) v.classList.add('on'); });
    } else { v = null; }
    function playEl(el) { el.playbackRate = RATE; var pr = el.play(); if (pr && pr.catch) pr.catch(function () {}); }
    function xfade() {
      if (swapping || !cur) return;
      var old = cur, nx = cur === v ? v2 : v;
      swapping = true;
      nx.currentTime = 0; playEl(nx);
      nx.classList.add('on'); old.classList.remove('on');
      cur = nx;
      setTimeout(function () { old.pause(); swapping = false; }, XF * 1000 + 150);
    }
    function loopCheck() {
      if (cur && !swapping && cur.duration && (cur.duration - cur.currentTime) / RATE <= XF) xfade();
    }

    function spawn(p, anywhere) {
      p.x = W * (0.4 + 0.6 * Math.pow(Math.random(), 0.75));
      p.y = Math.random() * H;
      p.age = anywhere ? 9 : 0;                                // new ones fade in
      var warm = !phone && Math.random() < 1 - p.y / (H || 1) * 0.85;   // orange up top, blue below (phones: blue only)
      p.c = warm ? (Math.random() < 0.6 ? 0 : 1) : (Math.random() < 0.65 ? 2 : 3);
      if (Math.random() < 0.12) p.c = 4;
      p.r = 0.6 + Math.pow(Math.random(), 2) * 2.4;
      p.z = 0.3 + p.r / 2.6;                                  // bigger = closer = more parallax
      p.vx = -(1 + Math.random() * 4) * p.z;
      p.vy = -(3 + Math.random() * 7) * p.z;
      p.ph = Math.random() * 6.283; p.sp = 0.5 + Math.random() * 1.4;
      p.base = 0.35 + Math.random() * 0.55;
      p.spark = Math.random() < 0.18;
      p.bokeh = Math.random() < 0.08;
      if (p.bokeh) {                                          // a few big soft orbs for depth
        p.r = 3 + Math.random() * 4; p.z = 1.5; p.spark = false;
        p.base = 0.12 + Math.random() * 0.14;
        p.vx *= 0.4; p.vy *= 0.35;
      }
      p.wob = Math.random() * 6.283;
      return p;
    }
    function size() {
      if (!ctx) return;
      var r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      var n = Math.round(W * H / (W < 768 ? 9000 : 7000));
      n = Math.max(W < 768 ? 18 : 26, Math.min(n, W < 768 ? 32 : 130));
      parts = [];
      for (var i = 0; i < n; i++) parts.push(spawn({}, true));
    }
    function frame(now) {
      raf = 0;
      if (!visible) return;
      var dt = Math.min((now - (last || now)) / 1000, 0.05); last = now; t += dt;
      px += (ptr.x - px) * 0.04; py += (ptr.y - py) * 0.04;
      if (v) loopCheck();
      if (move && finePointer) move.style.translate = (-px * 16 * flip).toFixed(2) + 'px ' + (-py * 10).toFixed(2) + 'px';
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = 'lighter';
        for (var i = 0; i < parts.length; i++) {
          var p = parts[i];
          p.x += (p.vx + Math.sin(t * 0.35 + p.wob) * 2.2) * dt;
          p.y += p.vy * dt;
          if (p.y < -12 || p.x < W * 0.25) spawn(p, false);
          p.age += dt;
          var tw = 0.5 + 0.5 * Math.sin(t * p.sp + p.ph);
          var a = p.base * (p.spark ? 0.15 + 0.85 * Math.pow(tw, 4) : 0.35 + 0.65 * tw);
          var s = p.r * (p.spark ? 7 + 5 * Math.pow(tw, 4) : 7);
          var x = p.x - px * 34 * p.z * flip, y = p.y - py * 22 * p.z;
          ctx.globalAlpha = a * Math.min(1, p.age / 1.6);
          ctx.drawImage((p.bokeh ? SOFT : SPR)[p.c], x - s / 2, y - s / 2, s, s);
        }
        ctx.globalAlpha = 1;
      }
      raf = requestAnimationFrame(frame);
    }
    function run(on) {
      visible = on && !document.hidden;
      hbg.classList.toggle('paused', !visible);             // stop the slow drift too
      if (visible) {
        if (v) playEl(cur);
        if (!raf) { last = 0; raf = requestAnimationFrame(frame); }
      } else if (v) { v.pause(); v2.pause(); swapping = false; }
    }

    if (ctx) {
      if (!SPR) {
        var cols = ['255,140,60', '255,186,110', '70,130,255', '130,180,255', '235,242,255'];
        SPR = cols.map(function (c) { return sprite(c, false); });
        SOFT = cols.map(function (c) { return sprite(c, true); });
      }
      size();
      cv.classList.add('on');
      if ('ResizeObserver' in window) new ResizeObserver(function () { size(); }).observe(hbg);
    }
    var seen = false;
    document.addEventListener('visibilitychange', function () { run(seen); });
    if (!('IntersectionObserver' in window)) { seen = true; run(true); return; }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen = e.isIntersecting; run(seen); });
    }, { rootMargin: '150px 0px' }).observe(hbg);
  }
  if (!reduceMotion) document.querySelectorAll('.hbg').forEach(livingBg);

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
