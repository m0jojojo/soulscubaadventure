// Soul Scuba Adventure — site behaviour
(function () {
  var WA = '917975428157';
  var waLink = function (msg) { return 'https://api.whatsapp.com/send?phone=' + WA + '&text=' + encodeURIComponent(msg); };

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
  document.querySelectorAll('a[href^="https://api.whatsapp.com/send"]:not([data-book])').forEach(function (el) {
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
      // real link click so the Google Ads WhatsApp conversion counts form bookings too
      var a = document.createElement('a'); a.href = waLink(bookMsg(v('package'), details)); a.target = '_blank'; a.rel = 'noopener'; a.style.display = 'none';
      document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); }, 1000);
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
      var sp = document.createElement('span');
      sp.className = 'yt-spin'; sp.setAttribute('role', 'status'); sp.setAttribute('aria-label', 'Loading video');
      v.appendChild(sp);
      v.classList.add('yt-loading');
      var done = function () { setTimeout(function () { v.classList.remove('yt-loading'); v.classList.add('yt-ready'); if (sp.parentNode) sp.remove(); }, 700); };
      f.addEventListener('load', done);
      setTimeout(done, 9000);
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

  // Hero video: start fast, keep playing, recover from stalls and back/forward navigation
  var hv = document.querySelector('video.hv');
  if (hv) {
    hv.muted = true; hv.defaultMuted = true; hv.playsInline = true;
    var play = function () {
      if (document.hidden) return;
      var p = hv.play(); if (p && p.catch) p.catch(function () {});
    };
    play();
    ['loadedmetadata', 'loadeddata', 'canplay', 'canplaythrough'].forEach(function (ev) { hv.addEventListener(ev, play); });
    // Stuck for a few seconds while waiting for data: nudge, then reload the stream
    var lastT = -1, stuck = 0;
    setInterval(function () {
      if (document.hidden) return;
      if (hv.paused) { play(); return; }
      if (hv.currentTime === lastT) {
        stuck++;
        if (stuck === 2) { try { hv.currentTime = hv.currentTime + 0.05; } catch (e) {} play(); }
        if (stuck >= 4) { stuck = 0; var t = hv.currentTime; hv.load(); hv.addEventListener('loadedmetadata', function once() { hv.removeEventListener('loadedmetadata', once); try { hv.currentTime = t; } catch (e) {} play(); }); }
      } else { stuck = 0; }
      lastT = hv.currentTime;
    }, 1000);
    // Coming back to this page (back/forward cache) or switching back to the tab
    window.addEventListener('pageshow', play);
    document.addEventListener('visibilitychange', play);
    window.addEventListener('focus', play);
    // Phones in low-power mode block autoplay until the first touch or scroll
    var kick = function () { play(); };
    ['touchstart', 'scroll', 'click', 'keydown'].forEach(function (ev) { window.addEventListener(ev, kick, { passive: true, once: true }); });
  }

  // Running underline: starts (again) each time a highlighted phrase scrolls into view
  var uls = document.querySelectorAll('.vh-hl, u, .swim-hl, .band-hl, a.ul, .tlink');
  if (uls.length) {
    if ('IntersectionObserver' in window) {
      var uio = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.remove('ul-go'); void en.target.offsetWidth; en.target.classList.add('ul-go'); }
          else en.target.classList.remove('ul-go');
        });
      }, { threshold: 0.6 });
      uls.forEach(function (el) { uio.observe(el); });
    } else uls.forEach(function (el) { el.classList.add('ul-go'); });
  }

  // Start downloading another page's hero video as soon as someone points at or taps its link
  var heroOf = { 'index.html': 'scuba-hero', './': 'scuba-hero', 'scuba-diving.html': 'scuba-hero', 'water-sports.html': 'water-hero',
                 'scuba-water-sports.html': 'combo-hero', 'party-cruise.html': 'cruise-hero' };
  var warmed = {};
  var warm = function (e) {
    var a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    var href = a.getAttribute('href').split('#')[0]; var name = heroOf[href]; if (!name) return;
    var file = 'video/' + name + (window.matchMedia('(max-width:640px)').matches ? '-mobile' : '') + '.mp4';
    if (warmed[file] || (hv && hv.currentSrc.indexOf(file) > -1)) return; warmed[file] = 1;
    var l = document.createElement('link'); l.rel = 'prefetch'; l.as = 'video'; l.href = file; document.head.appendChild(l);
  };
  document.addEventListener('mouseover', warm, { passive: true });
  document.addEventListener('touchstart', warm, { passive: true });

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
