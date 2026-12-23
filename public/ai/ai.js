(function () {
  // craftlions.ca/ai: language switch (UA in the HTML), cases carousel, screen switcher, zoom, Alex's Calendly, lead form.
  var CALENDLY_URL = 'https://calendly.com/alex-romenskii/craft-lions';
  var TG = 'https://t.me/alexander_romenskyi';
  var WA = 'https://wa.me/17782514673';

  // RU and EN texts come back after the Ukrainian version is approved (v2). UA lives in the HTML.
  var T = {
    uk: {
      msgNeed: 'Напишіть ім\'я і телефон або Telegram.',
      msgSending: 'Надсилаю…',
      msgOk: 'Дякую! Заявка в мене. Напишу вам найближчим часом.',
      msgErr: 'Не вдалося надіслати. Напишіть мені в <a href="' + TG + '" target="_blank" rel="noopener">Telegram</a> або <a href="' + WA + '" target="_blank" rel="noopener">WhatsApp</a>.',
      calSlow: 'Календар довго вантажиться. Можна написати мені в Telegram або WhatsApp.',
      calFrame: 'Оберіть час для 20-хвилинного дзвінка з Олександром'
    }
  };

  // Keep the original UA texts from the HTML so we can switch back to them
  var nodes = document.querySelectorAll('[data-i]');
  var ph = document.querySelectorAll('[data-i-ph]');
  var aria = document.querySelectorAll('[data-i-aria]');
  var alts = document.querySelectorAll('[data-i-alt]');
  nodes.forEach(function (el) { var k = el.getAttribute('data-i'); if (!(k in T.uk)) T.uk[k] = el.innerHTML; });
  ph.forEach(function (el) { T.uk[el.getAttribute('data-i-ph')] = el.getAttribute('placeholder'); });
  aria.forEach(function (el) { T.uk[el.getAttribute('data-i-aria')] = el.getAttribute('aria-label'); });
  alts.forEach(function (el) { T.uk[el.getAttribute('data-i-alt')] = el.getAttribute('alt'); });
  var metaDesc = document.getElementById('meta-desc');
  T.uk.title = document.title;
  T.uk.desc = metaDesc ? metaDesc.getAttribute('content') : '';

  var lang = 'uk';
  var t = function (k) { return (T[lang] && T[lang][k] != null) ? T[lang][k] : T.uk[k]; };
  var form = document.getElementById('pane-form');

  function apply(l, save) {
    lang = T[l] ? l : 'uk';
    nodes.forEach(function (el) { var v = t(el.getAttribute('data-i')); if (v != null && el.innerHTML !== v) el.innerHTML = v; });
    ph.forEach(function (el) { el.setAttribute('placeholder', t(el.getAttribute('data-i-ph'))); });
    aria.forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-i-aria'))); });
    alts.forEach(function (el) { el.setAttribute('alt', t(el.getAttribute('data-i-alt'))); });
    document.title = t('title');
    if (metaDesc) metaDesc.setAttribute('content', t('desc'));
    document.documentElement.lang = lang;
    document.querySelectorAll('.lang button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang)); });
    if (form && !form.classList.contains('touched')) form.elements.lang.value = lang;
    if (save) {
      try { localStorage.setItem('cl_ai_lang', lang); } catch (e) {}
      try {
        var u = new URL(location.href);
        u.searchParams.set('lang', lang);
        history.replaceState(null, '', u.pathname + u.search + u.hash);
      } catch (e) {}
    }
    document.documentElement.classList.remove('i18n-wait');
  }
  apply(window.__aiLang || 'uk', false);
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () { apply(b.getAttribute('data-lang'), true); });
  });

  // UTM tags go to Calendly and to the form, so every lead shows where it came from
  var params = new URLSearchParams(location.search);
  var utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach(function (k) { if (params.get(k)) utm[k] = params.get(k); });
  if (!utm.utm_source) utm.utm_source = 'craftlions.ca';
  if (!utm.utm_content) utm.utm_content = '/strategy';

  // Tabs: calendar or form
  var cal = document.getElementById('ai-cal');
  var tabs = document.querySelectorAll('.tabs [role=tab]');
  function showTab(name) {
    tabs.forEach(function (b) { b.setAttribute('aria-selected', String(b.getAttribute('data-tab') === name)); });
    if (cal) cal.hidden = name !== 'cal';
    if (form) form.hidden = name !== 'form';
    if (name === 'cal') startCal();
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { showTab(b.getAttribute('data-tab')); }); });

  // Alex's Calendly in a plain iframe, loaded when the booking block gets close (same way as /leads)
  var started = false;
  function startCal() {
    if (started || !cal || cal.hidden) return;
    started = true;
    var body = cal.querySelector('.cal-body');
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
    f.title = t('calFrame');
    f.src = CALENDLY_URL + '?' + q.toString();
    f.addEventListener('load', function () { setTimeout(function () { cal.classList.add('ready'); }, 700); });
    body.appendChild(f);
    setTimeout(function () {
      if (cal.classList.contains('ready')) return;
      var w = cal.querySelector('.cal-wait span');
      if (w) w.textContent = t('calSlow');
    }, 15000);
  }
  window.addEventListener('message', function (e) {
    if (e.origin !== 'https://calendly.com' || !e.data || typeof e.data.event !== 'string') return;
    if (e.data.event.indexOf('calendly.') === 0 && cal) cal.classList.add('ready');
  });
  if (cal) {
    if ('IntersectionObserver' in window) {
      var co = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { startCal(); co.disconnect(); } }, { rootMargin: '900px 0px' });
      co.observe(cal);
      var saveData = navigator.connection && navigator.connection.saveData;
      if (!saveData) {
        var early = function () {
          setTimeout(function () {
            if (window.requestIdleCallback) requestIdleCallback(startCal, { timeout: 3000 }); else startCal();
          }, 2500);
        };
        if (document.readyState === 'complete') early(); else window.addEventListener('load', early);
      }
    } else { startCal(); }
  }

  // Lead form: goes to Alex's Telegram through /api/ai-lead
  if (form) {
    var msg = form.querySelector('.fm-msg');
    var btn = form.querySelector('button[type=submit]');
    form.elements.lang.addEventListener('change', function () { form.classList.add('touched'); });
    form.addEventListener('input', function (e) { if (e.target.classList) e.target.classList.remove('bad'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var el = form.elements;
      var name = el.name.value.trim(), contact = el.contact.value.trim();
      el.name.classList.toggle('bad', !name);
      el.contact.classList.toggle('bad', !contact);
      if (!name || !contact) {
        msg.className = 'fm-msg err'; msg.textContent = t('msgNeed');
        (name ? el.contact : el.name).focus();
        return;
      }
      btn.disabled = true;
      msg.className = 'fm-msg'; msg.textContent = t('msgSending');
      var data = {
        name: name,
        contact: contact,
        business: el.business.value.trim(),
        task: el.task.value.trim(),
        lang: el.lang.value,
        pageLang: lang,
        company: el.company.value,
        page: location.pathname,
        utm: utm
      };
      fetch('/api/ai-lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok || !j.ok) throw new Error(j.error || r.status); }); })
        .then(function () {
          form.classList.add('sent');
          msg.className = 'fm-msg ok'; msg.textContent = t('msgOk');
        })
        .catch(function () {
          btn.disabled = false;
          msg.className = 'fm-msg err'; msg.innerHTML = t('msgErr');
        });
    });
  }

  // Cases: one swipeable row with arrows, a counter and dots
  var track = document.querySelector('.cs-track');
  if (track) {
    var cards = track.querySelectorAll('.cs');
    // arrows: at the sides of the case on a computer, next to the dots on a phone
    var prevs = document.querySelectorAll('.cs-prev');
    var nexts = document.querySelectorAll('.cs-next');
    var count = document.querySelector('.cs-count');
    var dotsBox = document.querySelector('.cs-dots');
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var dots = [];
    cards.forEach(function () { var i = document.createElement('i'); dotsBox.appendChild(i); dots.push(i); });
    var cur = 0, csView = false;
    // list of all cases above the row (names from data-name)
    var tabsBox = document.querySelector('.cs-tabs');
    var tabs = [];
    if (tabsBox) cards.forEach(function (c, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<i>' + pad(i + 1) + '</i>' + (c.getAttribute('data-name') || ('#' + (i + 1)));
      b.addEventListener('click', function () { go(i); });
      tabsBox.appendChild(b); tabs.push(b);
    });
    // the row runs edge to edge (padding = side gutter), so positions are counted from the gutter
    function gut() { return parseFloat(getComputedStyle(track).paddingLeft) || 0; }
    function pos(c) { return c.offsetLeft - track.offsetLeft - gut(); }
    // scroll-padding % counts from the row itself, so the gutter is set in px here
    function snapPad() { track.style.scrollPaddingInline = gut() + 'px'; }
    snapPad();
    track.scrollLeft = 0;
    function idx() {
      var best = 0, bd = Infinity, x = track.scrollLeft;
      cards.forEach(function (c, i) { var d = Math.abs(pos(c) - x); if (d < bd) { bd = d; best = i; } });
      return best;
    }
    function paint() {
      if (!csView) cur = idx();
      if (count) count.innerHTML = '<b>' + pad(cur + 1) + '</b> / ' + pad(cards.length);
      dots.forEach(function (d, i) { d.classList.toggle('on', i === cur); });
      cards.forEach(function (c, i) { c.classList.toggle('on', i === cur); });
      fit();
      prevs.forEach(function (b) { b.disabled = cur === 0; });
      var last = cur === cards.length - 1;
      nexts.forEach(function (b) { b.disabled = last; });
      tabs.forEach(function (b, i) {
        b.classList.toggle('on', i === cur);
        b.setAttribute('aria-pressed', String(i === cur));
        if (i === cur && tabsBox.scrollWidth > tabsBox.clientWidth) {
          var x = b.offsetLeft - tabsBox.offsetLeft - (tabsBox.clientWidth - b.offsetWidth) / 2;
          tabsBox.scrollTo({ left: Math.max(0, x), behavior: 'smooth' });
        }
      });
    }
    // the row is as tall as the case on screen, so the dots and the next button stay close to it
    function fit() {
      var st = getComputedStyle(track);
      track.style.height = (cards[cur].offsetHeight + parseFloat(st.paddingTop) + parseFloat(st.paddingBottom)) + 'px';
    }
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { fit(); }); cards.forEach(function (c) { ro.observe(c); }); }
    window.addEventListener('load', function () { fit(); });
    function go(i) {
      i = Math.max(0, Math.min(cards.length - 1, i));
      track.scrollTo({ left: pos(cards[i]), behavior: 'smooth' });
    }
    var raf = 0;
    track.addEventListener('scroll', function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); }, { passive: true });
    prevs.forEach(function (b) { b.addEventListener('click', function () { go(cur - 1); }); });
    nexts.forEach(function (b) { b.addEventListener('click', function () { go(cur + 1); }); });
    // the faded neighbour case is clickable: it slides in
    cards.forEach(function (c, i) {
      c.addEventListener('click', function (e) { if (i !== cur) { e.preventDefault(); e.stopPropagation(); go(i); } }, true);
    });
    track.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); }
    });
    window.addEventListener('resize', function () { snapPad(); paint(); });
    paint();

    // Phone (Alex, Dec 22 option A; Dec 23 sheet): a list of cases on the page, a tap opens the case
    // as a sheet over the list. It closes by a swipe down, the cross, "Кейси" or the phone's back button,
    // and the person is back at the same card.
    var sec = document.getElementById('cases');
    var vbar = sec && sec.querySelector('.cs-vbar');
    var vfoot = sec && sec.querySelector('.cs-vfoot');
    var vnext = vfoot && vfoot.querySelector('.cs-vnext');
    var vprev = vfoot && vfoot.querySelector('.cs-vprev');
    if (vprev) vprev.setAttribute('data-l', vprev.getAttribute('aria-label') || '');
    var dim = sec && sec.querySelector('.cs-dim');
    var mq = window.matchMedia('(max-width: 767px)');
    var outT = 0;
    function setCur(i) {
      cur = i;
      cards.forEach(function (c, j) { c.classList.toggle('on', j === i); });
      dots.forEach(function (d, j) { d.classList.toggle('on', j === i); });
      tabs.forEach(function (b, j) { b.classList.toggle('on', j === i); });
      var num = sec.querySelector('.cs-vnum');
      if (num) num.textContent = pad(i + 1) + ' / ' + pad(cards.length);
      var nx = cards[(i + 1) % cards.length];
      vnext.querySelector('b').textContent = (nx.getAttribute('data-name') || '') + ' \u203a';
      if (vprev) {
        var pv = cards[(i - 1 + cards.length) % cards.length];
        vprev.setAttribute('aria-label', (vprev.getAttribute('data-l') || 'Попередній кейс') + ': ' + (pv.getAttribute('data-name') || ''));
      }
    }
    function openCase(i) {
      clearTimeout(outT);
      sec.classList.remove('cs-out', 'cs-drag');
      track.style.transform = ''; track.style.transition = ''; track.style.removeProperty('--dy');
      csView = true;
      sec.classList.add('cs-view');
      document.documentElement.classList.add('cs-lock');
      vbar.hidden = false; vfoot.hidden = false; dim.hidden = false;
      setCur(i);
      track.scrollTop = 0;
      try { history.pushState({ cs: i }, '', '#case-' + (i + 1)); } catch (e) {}
    }
    function finish() {
      sec.classList.remove('cs-view', 'cs-out', 'cs-drag');
      track.style.transform = ''; track.style.transition = ''; track.style.removeProperty('--dy');
      document.documentElement.classList.remove('cs-lock');
      vbar.hidden = true; vfoot.hidden = true; dim.hidden = true;
      var li = sec.querySelector('.cs-li[data-case="' + cur + '"]');
      if (li && mq.matches) li.scrollIntoView({ block: 'nearest' });
    }
    function closeCase(now) {
      if (!csView) return;
      csView = false;
      if (now === true || !mq.matches) { finish(); return; }
      sec.classList.add('cs-out');
      outT = setTimeout(finish, 270);
    }
    function back() { if (history.state && typeof history.state.cs === 'number') history.back(); else closeCase(); }
    if (sec && vbar && vnext && dim) {
      // the bar and the "next case" strip live inside the sheet, so they move with it
      track.insertBefore(vbar, track.firstChild);
      track.appendChild(vfoot);
      sec.querySelectorAll('.cs-li').forEach(function (b) {
        b.addEventListener('click', function () { openCase(+b.getAttribute('data-case')); });
      });
      vbar.querySelector('.cs-back').addEventListener('click', back);
      vbar.querySelector('.cs-x').addEventListener('click', back);
      dim.addEventListener('click', back);
      var step = function (d) {
        var i = (cur + d + cards.length) % cards.length;
        setCur(i); track.scrollTop = 0;
        try { history.replaceState({ cs: i }, '', '#case-' + (i + 1)); } catch (e) {}
      };
      vnext.addEventListener('click', function () { step(1); });
      if (vprev) vprev.addEventListener('click', function () { step(-1); });
      window.addEventListener('popstate', function () { closeCase(); });
      var onMq = function () { if (!mq.matches) { closeCase(true); paint(); } };
      if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);
      // swipe down closes the sheet: from the top bar, or anywhere when the case is scrolled to the top
      var y0 = null, x0 = 0, dy = 0, t0 = 0, drag = false;
      track.addEventListener('touchstart', function (e) {
        y0 = null;
        if (!csView || (track.scrollTop > 2 && !vbar.contains(e.target))) return;
        y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; dy = 0; drag = false; t0 = Date.now();
      }, { passive: true });
      track.addEventListener('touchmove', function (e) {
        if (y0 === null) return;
        var d = e.touches[0].clientY - y0, dx = e.touches[0].clientX - x0;
        if (!drag) {
          if (Math.abs(d) < 8 && Math.abs(dx) < 8) return;
          if (d <= 0 || Math.abs(dx) > Math.abs(d)) { y0 = null; return; }
          drag = true; sec.classList.add('cs-drag'); track.style.transition = 'none';
        }
        dy = Math.max(0, d);
        track.style.transform = 'translateY(' + dy + 'px)';
        if (e.cancelable) e.preventDefault();
      }, { passive: false });
      var endDrag = function () {
        if (y0 === null) return;
        y0 = null;
        if (!drag) return;
        drag = false;
        var fast = dy > 40 && dy / Math.max(1, Date.now() - t0) > 0.6;
        if (dy > 110 || fast) { track.style.setProperty('--dy', dy + 'px'); track.style.transform = ''; back(); }
        else { track.style.transition = 'transform .25s ease'; track.style.transform = 'translateY(0)'; }
      };
      track.addEventListener('touchend', endDrag);
      track.addEventListener('touchcancel', endDrag);
      // Was/Did/Changed as tabs on a phone
      sec.querySelectorAll('.bza').forEach(function (dl) {
        var rows = dl.querySelectorAll(':scope > div');
        if (rows.length < 2) return;
        var seg = document.createElement('div');
        seg.className = 'cs-seg';
        var pick = function (k) {
          rows.forEach(function (x, m) { x.classList.toggle('on', m === k); });
          seg.querySelectorAll('button').forEach(function (x, m) { x.classList.toggle('on', m === k); });
        };
        rows.forEach(function (r, k) {
          var dt = r.querySelector('dt');
          var b = document.createElement('button');
          b.type = 'button'; b.textContent = dt ? dt.textContent : String(k + 1);
          b.addEventListener('click', function () { pick(k); });
          seg.appendChild(b);
        });
        dl.parentNode.insertBefore(seg, dl);
        pick(0);
      });
    }
  }

  // Screens inside a case: pills switch the picture; a live site gets an "open" link (new tab)
  document.querySelectorAll('[data-gal]').forEach(function (g) {
    var slides = g.querySelectorAll('.sl');
    var pills = g.querySelectorAll('.cs-thumbs button');
    var open = g.querySelector('.cs-open');
    function show(i) {
      slides.forEach(function (s, j) { s.classList.toggle('on', i === j); });
      pills.forEach(function (p, j) { p.classList.toggle('on', i === j); p.setAttribute('aria-pressed', String(i === j)); });
      if (open) {
        var u = slides[i] && slides[i].getAttribute('data-url');
        if (u) { open.href = u; open.hidden = false; } else { open.hidden = true; }
      }
    }
    pills.forEach(function (p, j) { p.addEventListener('click', function () { show(j); }); });
    // phone: the name of the open screen under the dots, and a swipe on the picture switches screens
    var thumbs = g.querySelector('.cs-thumbs');
    if (thumbs && pills.length > 1) {
      var lab = document.createElement('p'); lab.className = 'cs-scr';
      thumbs.parentNode.insertBefore(lab, thumbs.nextSibling);
      var curS = 0, show0 = show;
      show = function (i) { curS = i; show0(i); lab.textContent = pills[i].textContent + ' \u00b7 ' + (i + 1) + '/' + pills.length; };
      var st = g.querySelector('.cs-stage'), x0 = null, y0 = 0;
      if (st) {
        st.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
        st.addEventListener('touchend', function (e) {
          if (x0 === null) return;
          var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3 && document.getElementById('cases').classList.contains('cs-view')) {
            show((curS + (dx < 0 ? 1 : pills.length - 1)) % pills.length);
          }
        }, { passive: true });
      }
    }
    show(0);
  });

  // Zoho CRM demo: requests move smoothly stage by stage, new ones arrive; after 5 delivered the board starts again
  document.querySelectorAll('[data-kanban]').forEach(function (kb) {
    var cols = Array.prototype.slice.call(kb.children);
    var sl = kb.closest('.sl'), cs = kb.closest('.cs');
    var start = cols.map(function (c) { return Array.prototype.slice.call(c.querySelectorAll('.fx-card')); });
    var all = [].concat.apply([], start);
    var pool = [2, 3, 0, 4, 1].map(function (i) { return all[i]; }).filter(Boolean);
    var EASE = 'cubic-bezier(.65,0,.35,1)';
    var phases = [[3, 1, -1], [2, 0]];
    var step = 0, arrivals = 0, hold = 0, wait = 0, vis = false, was = false, busy = false;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    function cards(c) { return c.querySelectorAll('.fx-card'); }
    function count() { cols.forEach(function (c) { var e = c.querySelector('p em'); if (e) e.textContent = cards(c).length; }); }
    function reset() {
      cols.forEach(function (c, i) {
        Array.prototype.forEach.call(cards(c), function (k) { k.remove(); });
        start[i].forEach(function (k) { k.classList.remove('hot'); c.appendChild(k); });
      });
      step = 0; arrivals = 0; hold = 0; count();
    }
    function flip(mutate) {
      Array.prototype.forEach.call(kb.querySelectorAll('.fx-card'), function (k) { k._r = k.getBoundingClientRect(); });
      mutate();
      Array.prototype.forEach.call(kb.querySelectorAll('.fx-card'), function (k) {
        var r = k.getBoundingClientRect(), f = k._r; k._r = null;
        if (!k.animate) return;
        if (!f) { k.animate([{ opacity: 0, transform: 'translateY(-30%) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(.22,1,.36,1)' }); return; }
        var dx = f.left - r.left, dy = f.top - r.top;
        if (Math.abs(dx) > .5 || Math.abs(dy) > .5) k.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 900, easing: EASE });
      });
      count();
    }
    function lift(k) { k.classList.add('hot'); setTimeout(function () { k.classList.remove('hot'); }, 1100); }
    function glow(c) { c.style.background = '#e3ebfb'; setTimeout(function () { c.style.background = ''; }, 1000); }
    function tick() {
      if (wait) { wait--; return; }
      if (cards(cols[4]).length >= 5) {
        if (++hold < 2) return;
        busy = true; kb.classList.add('out');
        setTimeout(function () { reset(); wait = 1; kb.classList.remove('out'); busy = false; }, 500);
        return;
      }
      // two moves at once in columns that are not next to each other, so a loop takes about 17 s
      var ph = phases[step % 2], moves = [], arrive = null; step++;
      ph.forEach(function (a) {
        if (a < 0) {
          if (cards(cols[0]).length < 2 && pool.length) { arrive = pool[arrivals++ % pool.length].cloneNode(true); arrive.classList.remove('hot'); }
          return;
        }
        var m = cols[a].querySelector('.fx-card');
        if (m) moves.push([m, a + 1]);
      });
      moves.forEach(function (mv) { lift(mv[0]); glow(cols[mv[1]]); });
      if (arrive) glow(cols[0]);
      flip(function () {
        moves.forEach(function (mv) { cols[mv[1]].appendChild(mv[0]); });
        if (arrive) cols[0].appendChild(arrive);
      });
    }
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: 0.4 }).observe(kb);
    setInterval(function () {
      var on = vis && !document.hidden && sl && sl.classList.contains('on') && (!cs || cs.classList.contains('on'));
      if (on && !was && !busy) { reset(); was = on; return; }
      was = on;
      if (on && !busy) tick();
    }, 1400);
  });

  // Zoom a screenshot without leaving the page
  var zoom = document.querySelector('dialog.zoom');
  if (zoom && zoom.showModal) {
    var zimg = zoom.querySelector('img');
    document.querySelectorAll('img[data-zoom]').forEach(function (im) {
      im.addEventListener('click', function () {
        zimg.src = im.currentSrc || im.src; zimg.alt = im.alt;
        zoom.showModal();
      });
    });
    zoom.addEventListener('click', function (e) { if (e.target !== zimg) zoom.close(); });
  }
})();
