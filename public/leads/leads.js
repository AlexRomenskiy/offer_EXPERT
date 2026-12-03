(function () {
  var TANYA = '672-399-6799';

  // FAQ accordion
  document.querySelectorAll('.q button').forEach(function (b) {
    b.addEventListener('click', function () {
      var q = b.closest('.q');
      var open = q.hasAttribute('data-open');
      if (open) q.removeAttribute('data-open'); else q.setAttribute('data-open', '');
      b.setAttribute('aria-expanded', String(!open));
    });
  });

  // Reveal on scroll
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  // Sticky mobile CTA: show after the hero, hide over the final form
  var sticky = document.querySelector('.sticky');
  var hero = document.querySelector('.hero');
  var cta = document.getElementById('call');
  if (sticky && hero && 'IntersectionObserver' in window) {
    var heroOut = false, ctaIn = false;
    var upd = function () { sticky.classList.toggle('show', heroOut && !ctaIn); };
    new IntersectionObserver(function (es) { heroOut = !es[0].isIntersecting; upd(); }).observe(hero);
    if (cta) new IntersectionObserver(function (es) { ctaIn = es[0].isIntersecting; upd(); }, { threshold: 0.15 }).observe(cta);
  }

  // Keep UTM params to send with forms
  var params = new URLSearchParams(location.search);
  var utm = {};
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'].forEach(function (k) { if (params.get(k)) utm[k] = params.get(k); });

  // Forms
  document.querySelectorAll('form[data-lead]').forEach(function (form) {
    var msg = form.querySelector('.form-msg');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fd = new FormData(form);
      var data = { type: form.getAttribute('data-lead'), page: location.pathname };
      fd.forEach(function (v, k) { data[k] = typeof v === 'string' ? v.trim() : v; });
      Object.keys(utm).forEach(function (k) { data[k] = utm[k]; });

      var need = data.type === 'gift' ? ['phone', 'email'] : ['name', 'phone'];
      var missing = need.filter(function (k) { return !data[k]; });
      if (data.type === 'gift') {
        if (!data.call_consent) missing.push('call_consent');
        if (!data.consent) missing.push('consent');
      }
      if (missing.length) {
        show(data.type === 'gift' ? 'Please add the phone to test and your email, and tick both boxes so we can run the check.' : 'Please add your name and phone number.', true);
        var first = form.querySelector('[name="' + missing[0] + '"]');
        if (first) first.focus();
        return;
      }

      var btn = form.querySelector('button[type=submit]');
      if (btn) { btn.disabled = true; btn.style.opacity = '.6'; }
      fetch('/api/leads-request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }).then(function (j) { return r.ok && j.ok; }); })
        .catch(function () { return false; })
        .then(function (ok) {
          if (btn) { btn.disabled = false; btn.style.opacity = ''; }
          if (ok) {
            form.classList.add('sent');
            show(form.getAttribute('data-ok'), false);
          } else {
            show('Sorry, this did not go through. Please call or text Tanya at ' + TANYA + '.', true);
          }
        });
    });
    function show(text, err) {
      if (!msg) return;
      msg.textContent = text;
      msg.classList.add('show');
      msg.classList.toggle('err', !!err);
    }
  });

  // Video (page 2)
  var vp = document.querySelector('.vphone');
  if (vp) {
    var v = vp.querySelector('video');
    vp.querySelector('.play').addEventListener('click', function () {
      v.muted = false; v.controls = true; v.play(); vp.classList.add('playing');
    });
    v.addEventListener('ended', function () { vp.classList.remove('playing'); v.controls = false; });
  }
})();
