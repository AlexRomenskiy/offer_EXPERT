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
  if (!utm.utm_content) utm.utm_content = '/ai/';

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
    var prev = document.querySelector('.cs-prev');
    var next = document.querySelector('.cs-next');
    var count = document.querySelector('.cs-count');
    var dotsBox = document.querySelector('.cs-dots');
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var dots = [];
    cards.forEach(function () { var i = document.createElement('i'); dotsBox.appendChild(i); dots.push(i); });
    var cur = 0;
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
    var nextName = next && next.querySelector('.nm');
    var nextLb = next && next.querySelector('.lb');
    var lbNext = nextLb ? nextLb.textContent : '';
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
      cur = idx();
      if (count) count.innerHTML = '<b>' + pad(cur + 1) + '</b> / ' + pad(cards.length);
      dots.forEach(function (d, i) { d.classList.toggle('on', i === cur); });
      cards.forEach(function (c, i) { c.classList.toggle('on', i === cur); });
      fit();
      if (prev) prev.disabled = cur === 0;
      var last = cur === cards.length - 1;
      if (nextName) nextName.textContent = cards[last ? 0 : cur + 1].getAttribute('data-name') || '';
      if (nextLb) nextLb.textContent = last ? 'З початку' : lbNext;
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
    if (prev) prev.addEventListener('click', function () { go(cur - 1); });
    if (next) next.addEventListener('click', function () { go(cur === cards.length - 1 ? 0 : cur + 1); });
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
    show(0);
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
