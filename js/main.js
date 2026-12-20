// Soul Scuba Adventure — site behaviour
(function () {
  var WA = '917975428157';
  var waLink = function (msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); };

  // Enquiry ID: one short code per visitor session, added to every WhatsApp message
  // so each website lead can be matched in WhatsApp (e.g. GG-K7QD).
  var EID = (function () {
    try { var saved = sessionStorage.getItem('gg_eid'); if (saved) return saved; } catch (e) {}
    var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', id = 'GG-';
    for (var i = 0; i < 4; i++) id += abc[Math.floor(Math.random() * abc.length)];
    try { sessionStorage.setItem('gg_eid', id); } catch (e) {}
    return id;
  })();
  var GENERIC = { 'your packages': 1, 'scuba diving packages': 1 };
  var bookMsg = function (name, extra) {
    var first = (!name || GENERIC[name])
      ? "Hi Soul Scuba Adventure! I'd like to book scuba diving / water sports in Goa."
      : "Hi Soul Scuba Adventure! I'd like to book: " + name + '.';
    return first + '\n' + (extra || 'Date:\nNo. of people:') + '\n\nEnquiry ID: ' + EID;
  };

  // Mobile menu
  var burger = document.querySelector('.burger');
  var links = document.querySelector('.hdr nav');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      burger.setAttribute('aria-expanded', open);
    });
    document.addEventListener('click', function (e) {
      if (!links.classList.contains('open')) return;
      if (links.contains(e.target) || burger.contains(e.target)) return;
      links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
    });
    links.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { links.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); });
    });
  }

  // Active nav link on scroll
  var navAs = Array.prototype.slice.call(document.querySelectorAll('.nav-links a[href^="#"]'));
  var secs = navAs.map(function (a) { return document.querySelector(a.getAttribute('href')); });
  var onScroll = function () {
    var y = window.scrollY + 120, best = null, top = -1;
    secs.forEach(function (s) { if (s && s.offsetTop <= y && s.offsetTop > top) { top = s.offsetTop; best = s; } });
    var cur = document.querySelector('.tab.active[data-filter]');
    var curTab = cur ? cur.getAttribute('data-filter') : '';
    var pick = -1;
    navAs.forEach(function (a, i) {
      if (secs[i] !== best) return;
      var t = a.getAttribute('data-tab');
      if (pick < 0 || (t && t === curTab)) pick = i;
    });
    navAs.forEach(function (a, i) { a.classList.toggle('active', i === pick); });
  };
  // Menu items that open a package category
  navAs.forEach(function (a) {
    var t = a.getAttribute('data-tab');
    if (!t) return;
    a.addEventListener('click', function () {
      var tab = document.querySelector('.tab[data-filter="' + t + '"]');
      if (tab) tab.click();
      setTimeout(onScroll, 50);
    });
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Package "View full details"
  document.querySelectorAll('.more').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var box = btn.previousElementSibling;
      var open = box.classList.toggle('open');
      btn.setAttribute('aria-expanded', open);
      btn.firstChild.textContent = open ? 'Show less ' : 'View full details ';
    });
  });

  // Booking / enquiry buttons -> WhatsApp with package name
  document.querySelectorAll('[data-book]').forEach(function (el) {
    el.setAttribute('href', waLink(bookMsg(el.getAttribute('data-book'))));
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener');
  });
  // Any other plain WhatsApp link gets the same booking message
  document.querySelectorAll('a[href^="https://wa.me/"]:not([data-book])').forEach(function (el) {
    el.setAttribute('href', waLink(bookMsg()));
  });

  // Lead forms -> WhatsApp message
  document.querySelectorAll('form.js-lead').forEach(function (f) {
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var phone = f.querySelector('[name=phone]');
      if (phone && !/^[6-9]\d{9}$/.test(phone.value.replace(/\D/g, ''))) {
        phone.focus();
        phone.setCustomValidity('Please enter a valid 10-digit mobile number');
        phone.reportValidity();
        return;
      }
      var v = function (n) { var el = f.querySelector('[name=' + n + ']'); return el && el.value ? el.value.trim() : ''; };
      var date = v('date');
      if (date && /^\d{4}-\d{2}-\d{2}$/.test(date)) { var d = date.split('-'); date = d[2] + '/' + d[1] + '/' + d[0]; }
      var details = 'Date: ' + date + '\nNo. of people: ' + v('guests');
      if (v('name')) details += '\nName: ' + v('name');
      if (v('phone')) details += '\nMobile: ' + v('phone');
      window.open(waLink(bookMsg(v('package'), details)), '_blank', 'noopener');
      f.reset();
    });
    var p = f.querySelector('[name=phone]');
    if (p) p.addEventListener('input', function () { p.setCustomValidity(''); });
  });

  // Lite YouTube: load iframe only on click
  document.querySelectorAll('.vid[data-yt]').forEach(function (v) {
    var play = function () {
      if (v.querySelector('iframe')) return;
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + v.getAttribute('data-yt') + '?autoplay=1&rel=0';
      f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture';
      f.allowFullscreen = true;
      f.title = v.getAttribute('aria-label') || 'Video';
      v.appendChild(f);
    };
    v.addEventListener('click', play);
    v.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); play(); } });
  });

  // Gallery lightbox
  var lb = document.querySelector('.lightbox');
  if (lb) {
    var lbImg = lb.querySelector('img');
    document.querySelectorAll('.gal-grid a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        lbImg.src = a.getAttribute('href');
        lbImg.alt = a.querySelector('img').alt;
        lb.classList.add('show');
      });
    });
    var close = function () { lb.classList.remove('show'); };
    lb.addEventListener('click', function (e) { if (e.target !== lbImg) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  // Reviews carousel arrows
  var track = document.querySelector('.rev-track');
  document.querySelectorAll('.rev-nav').forEach(function (b) {
    b.addEventListener('click', function () {
      var card = track.querySelector('.rev');
      var step = card ? card.offsetWidth + 20 : 300;
      track.scrollBy({ left: b.classList.contains('next') ? step : -step, behavior: 'smooth' });
    });
  });

  // Reveal on scroll
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
  }


  // Header turns solid once the page scrolls
  var hdr = document.querySelector('.hdr');
  if (hdr) {
    var hs = function () { hdr.classList.toggle('scrolled', window.scrollY > 40); };
    window.addEventListener('scroll', hs, { passive: true }); hs();
  }

  // Hero video pause / play
  var hv = document.querySelector('video.hv'), vp = document.querySelector('.vpause');
  if (hv && vp) {
    vp.addEventListener('click', function () {
      var i = vp.querySelector('i');
      if (hv.paused) { hv.play(); i.className = 'bi bi-pause-fill'; vp.setAttribute('aria-label', 'Pause background video'); }
      else { hv.pause(); i.className = 'bi bi-play-fill'; vp.setAttribute('aria-label', 'Play background video'); }
    });
  }

  // Day timeline: gold line fills and the current stop lights up as you scroll
  var tl = document.querySelector('.tl');
  if (tl) {
    var fill = tl.querySelector('.tl-fill'), stops = tl.querySelectorAll('.stop');
    var tick = function () {
      var r = tl.getBoundingClientRect(), mid = window.innerHeight * 0.55;
      var h = Math.max(0, Math.min(r.height - 16, mid - r.top));
      fill.style.height = h + 'px';
      stops.forEach(function (s) { var t = s.offsetTop; s.classList.toggle('act', h >= t && h < t + s.offsetHeight + 1 || (s === stops[stops.length - 1] && h >= t)); });
    };
    window.addEventListener('scroll', tick, { passive: true }); window.addEventListener('resize', tick); tick();
  }

  // Year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();

// Package category tabs
(function () {
  var tabs = document.querySelectorAll('.tab[data-filter]');
  var cards = document.querySelectorAll('#pkg-grid .pk');
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      var f = t.getAttribute('data-filter');
      tabs.forEach(function (x) { x.classList.toggle('active', x === t); x.setAttribute('aria-selected', x === t); });
      cards.forEach(function (c) { c.classList.toggle('hide', f !== 'all' && c.getAttribute('data-cat') !== f); c.classList.add('in'); });
    });
  });
})();
