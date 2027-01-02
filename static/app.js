// Sports Tips AI front end. Pages work without JavaScript; this adds menus, the picks ticker and motion.
(function () {
  var btn = document.querySelector('.menu-btn'), nav = document.getElementById('nav');
  if (btn && nav) btn.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
})();

// Analytics cookie choice (GA4 only runs on the live domain; see ga_snippet in render.py).
(function () {
  var box = document.getElementById('consent');
  if (!box) return;
  var live = /(^|\.)sportstipsai\.co\.uk$/.test(location.hostname);
  if (!localStorage.getItem('sta_consent') && (live || location.search.indexOf('consent') > -1)) box.hidden = false;
  box.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-consent]');
    if (!b) return;
    var v = b.getAttribute('data-consent');
    localStorage.setItem('sta_consent', v);
    if (v === 'yes' && window.gtag) gtag('consent', 'update', { analytics_storage: 'granted' });
    box.hidden = true;
  });
  var reset = document.getElementById('reset-consent');
  if (reset) reset.addEventListener('click', function () { localStorage.removeItem('sta_consent'); box.hidden = false; });
})();

// Picks whose event has already started drop off the home page between site updates.
(function () {
  document.querySelectorAll('.card[data-start]').forEach(function (c) {
    var t = Date.parse(c.getAttribute('data-start')); if (!t || t > Date.now()) return;
    var s = c.closest('section'); c.remove();
    if (s && !s.querySelector('.card')) s.remove();
  });
})();

// In the tables a started match stays listed, marked as started until its result comes in.
(function () {
  document.querySelectorAll('tr[data-start]').forEach(function (r) {
    var t = Date.parse(r.getAttribute('data-start')); if (!t || t > Date.now()) return;
    var c = r.querySelector('.c-when'); if (c) c.textContent = 'Started, result soon';
    r.classList.add('started');
  });
})();

// Tennis page: find a player.
(function () {
  var box = document.querySelector('.finder'); if (!box) return;
  var q = box.querySelector('input'), out = box.querySelector('.finder-out'), list = null;
  function plain(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function load() { if (list) return Promise.resolve(); return fetch(box.getAttribute('data-src')).then(function (r) { return r.ok ? r.json() : []; }).then(function (d) { list = d; }); }
  function show() {
    load().then(function () {
      var w = plain(q.value.trim()); out.textContent = ''; if (w.length < 2) return;
      var hits = list.filter(function (p) { return plain(p[0]).indexOf(w) > -1; }).sort(function (a, b) { return ((' ' + plain(b[0])).indexOf(' ' + w) > -1) - ((' ' + plain(a[0])).indexOf(' ' + w) > -1); }).slice(0, 12);
      hits.forEach(function (p) { var a = document.createElement('a'); a.className = 'chip'; a.href = p[1]; a.textContent = p[0]; out.appendChild(a); });
      if (!hits.length) out.textContent = 'No player found. We cover the top 100 men and women, and anyone we have predicted.';
    });
  }
  box.hidden = false; q.addEventListener('input', show);
})();

// Tennis page: a 9:16 image of one day's results, drawn in the browser and shared or saved.
(function () {
  var btns = document.querySelectorAll('.share-day');
  if (!btns.length || !HTMLCanvasElement.prototype.toBlob) return;
  function fit(g, text, max, size, font) { do { g.font = font.replace('$', size); size -= 2; } while (g.measureText(text).width > max && size > 20); }
  function draw(d) {
    var W = 1080, H = 1920, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = W; c.height = H;
    var D = '900 $px "Big Shoulders Display", Impact, sans-serif', B = '600 $px Barlow, Arial, sans-serif';
    g.fillStyle = '#07080b'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#c6f432'; g.fillRect(0, 0, W, 14);
    g.textBaseline = 'alphabetic';
    g.fillStyle = '#c6f432'; fit(g, 'AI TENNIS PREDICTIONS', 920, 64, D); g.fillText('AI TENNIS PREDICTIONS', 80, 250);
    g.fillStyle = '#f4f5f7'; fit(g, d.day.toUpperCase(), 920, 84, D); g.fillText(d.day.toUpperCase(), 80, 340);
    g.font = D.replace('$', 250); g.fillStyle = '#34d399'; g.fillText(d.right, 80, 590); var w1 = g.measureText(d.right).width;
    g.font = D.replace('$', 70); g.fillText('RIGHT', 80 + w1 + 24, 590);
    g.font = D.replace('$', 250); g.fillStyle = '#f87171'; g.fillText(d.wrong, 580, 590); var w2 = g.measureText(d.wrong).width;
    g.font = D.replace('$', 70); g.fillText('WRONG', 580 + w2 + 24, 590);
    d.rows.forEach(function (r, i) {
      var y = 670 + i * 142;
      g.fillStyle = '#11141a'; g.fillRect(80, y, 920, 126); g.fillStyle = r.ok ? '#34d399' : '#f87171'; g.fillRect(80, y, 12, 126);
      g.fillStyle = '#f4f5f7'; fit(g, r.t, 690, 44, B); g.fillText(r.t, 120, y + 56);
      g.fillStyle = '#9aa1b0'; fit(g, r.p, 690, 34, B); g.fillText(r.p, 120, y + 100);
      g.fillStyle = r.ok ? '#34d399' : '#f87171'; g.font = D.replace('$', 46); g.textAlign = 'right'; g.fillText(r.ok ? 'RIGHT' : 'WRONG', 975, y + 79); g.textAlign = 'left';
    });
    g.fillStyle = '#ffd60a'; g.font = D.replace('$', 64); g.fillText('SPORTSTIPSAI.CO.UK', 80, 1620);
    g.fillStyle = '#9aa1b0'; g.font = B.replace('$', 34); g.fillText('Every pick made before the match. Every result published.', 80, 1672);
    return c;
  }
  btns.forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () {
      var d = JSON.parse(b.getAttribute('data-day'));
      Promise.all(['900 64px "Big Shoulders Display"', '600 34px Barlow'].map(function (f) { return document.fonts ? document.fonts.load(f) : 0; })).catch(function () {}).then(function () {
        draw(d).toBlob(function (blob) {
          var name = 'ai-tennis-' + d.day.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.png', file = window.File ? new File([blob], name, { type: 'image/png' }) : null;
          function save() { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }
          if (file && navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) navigator.share({ files: [file] }).catch(function (e) { if (e.name !== 'AbortError') save(); });
          else save();
        }, 'image/png');
      });
    });
  });
})();

// Live picks ticker under the header.
(function () {
  var tk = document.getElementById('ticker'), track = document.getElementById('tk-track');
  if (!tk || !track) return;
  var C = { racing: '#f5b942', tennis: '#c6f432', darts: '#ff5a5f', snooker: '#2fd47a', rugby: '#6aa8ff', f1: '#ff2d55', cricket: '#b38cff' };
  var N = { racing: 'Racing', tennis: 'Tennis', darts: 'Darts', snooker: 'Snooker', rugby: 'Rugby', f1: 'F1', cricket: 'Cricket' };
  fetch('/static/ticker.json').then(function (r) { return r.ok ? r.json() : []; }).then(function (items) {
    items = items.filter(function (i) { return !i.d || Date.parse(i.d) > Date.now(); });
    var main = items.filter(function (i) { return i.s === 'tennis'; });   // launched sports only, unless there is no tennis
    if (main.length) items = main;
    if (!items.length) { tk.hidden = true; return; }
    var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var html = items.map(function (i) {
      return '<a class="tk-item" href="' + esc(i.u) + '"><span class="tk-s" style="background:' + C[i.s] + ';box-shadow:0 0 8px ' + C[i.s] + '"></span>' +
        (N[i.s] || '') + ' · ' + esc(i.t) + ' · AI: <b>' + esc(i.k) + '</b> <span class="tk-p">' + Math.round(i.p * 100) + '%</span></a>';
    }).join('');
    track.innerHTML = html + html;
    track.style.animationDuration = Math.max(40, items.length * 7) + 's';
  }).catch(function () { tk.hidden = true; });
})();

// Motion: smooth scroll, reveals, bars, count-ups, card spotlight.
(function () {
  var reduced = document.documentElement.classList.contains('reduced');
  // probability bars fill when seen
  var bars = document.querySelectorAll('.bar');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: .4 });
    bars.forEach(function (b) { io.observe(b); });
  } else bars.forEach(function (b) { b.classList.add('in'); });
  // two-way duel bars start level, then slide to the AI's split
  document.querySelectorAll('.duel').forEach(function (d) {
    var a = d.querySelector('.duel-a'), b = d.querySelector('.duel-b'); if (!a || !b) return;
    var wa = a.style.width, wb = b.style.width; a.style.width = '50%'; b.style.width = '50%';
    var o = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { setTimeout(function () { a.style.width = wa; b.style.width = wb; }, 250); o.disconnect(); } }, { threshold: .5 });
    o.observe(d);
  });
  // spotlight follows the pointer on cards
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.card'); if (!c) return;
    var r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  function start() {
    var G = window.gsap; if (!G || reduced) return;
    G.registerPlugin(window.ScrollTrigger);
    if (window.Lenis) {
      var lenis = new Lenis({ lerp: .1 }); window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update); G.ticker.add(function (t) { lenis.raf(t * 1000); }); G.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach(function (a) { a.addEventListener('click', function (e) { var t = document.querySelector(a.getAttribute('href')); if (t) { e.preventDefault(); lenis.scrollTo(t, { offset: -110 }); } }); });
    }
    // hero entrance
    var hx = document.querySelectorAll('.hx-copy > *');
    if (hx.length) G.from(hx, { y: 30, opacity: 0, duration: .9, stagger: .08, ease: 'power3.out', delay: .1 });
    else G.from('main h1, main .lead', { y: 20, opacity: 0, duration: .8, stagger: .08, ease: 'power3.out' });
    // reveal blocks below the fold
    var els = Array.prototype.filter.call(document.querySelectorAll('.tile, .card, .panel, .table-wrap, .pickbox, .note, .block-head'), function (el) { return el.getBoundingClientRect().top > innerHeight * .95; });
    G.set(els, { y: 26, opacity: 0 });
    ScrollTrigger.batch(els, { start: 'top 92%', once: true, onEnter: function (b) { G.to(b, { y: 0, opacity: 1, duration: .8, stagger: .06, ease: 'power3.out', overwrite: true }); } });
    // count up big numbers
    document.querySelectorAll('.tile-n, .card-p > b').forEach(function (el) {
      var m = el.textContent.match(/^([\d,]+)(%?)$/); if (!m) return;
      var end = +m[1].replace(/,/g, ''), suf = m[2], o = { v: 0 }, comma = m[1].indexOf(',') > -1;
      ScrollTrigger.create({ trigger: el, start: 'top 95%', once: true, onEnter: function () {
        G.to(o, { v: end, duration: 1.3, ease: 'power2.out', onUpdate: function () { var v = Math.round(o.v); el.textContent = (comma ? v.toLocaleString('en-GB') : v) + suf; } });
      } });
    });
  }
  if (document.readyState === 'complete') start(); else addEventListener('load', start);
})();
// tooltips on confidence chips
window.addEventListener('load', function () { if (window.tippy) tippy('[data-tip]', { content: function (el) { return el.getAttribute('data-tip'); }, theme: 'st', maxWidth: 260, touch: ['hold', 300] }); });
