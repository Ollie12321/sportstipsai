// Beat the AI + sharing (tennis pages). Picks live in this browser only (localStorage "sta_beat").
(function () {
  'use strict';
  var KEY = 'sta_beat', now = function () { return Date.now(); };
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY) || '{}'); return d && typeof d === 'object' ? d : {}; } catch (e) { return {}; } }
  function save(d) {
    var ids = Object.keys(d).sort(function (a, b) { return (d[a].d || 0) - (d[b].d || 0); });
    while (ids.length > 600) delete d[ids.shift()];
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function button(cls, text, fn) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function track(name) { if (window.gtag) gtag('event', name); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : w === 'match' ? 'es' : 's'); }

  // ---- sharing a link: the phone's own share sheet, or WhatsApp / copy on a computer
  function shareLink(host, text, path) {
    var url = location.origin + path;
    track('share_link');
    if (navigator.share && matchMedia('(pointer: coarse)').matches) { navigator.share({ text: text, url: url }).catch(function () {}); return; }
    var old = host.querySelector('.share-menu'); if (old) { old.remove(); return; }
    var m = el('span', 'share-menu'), wa = el('a', 'btn-ghost', 'WhatsApp');
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(text + ' ' + url); wa.target = '_blank'; wa.rel = 'noopener';
    m.appendChild(wa);
    m.appendChild(button('btn-ghost', 'Copy link', function () {
      var b = this, done = function () { b.textContent = 'Copied'; };
      if (navigator.clipboard) navigator.clipboard.writeText(text + ' ' + url).then(done, function () { window.prompt('Copy this link', url); });
      else window.prompt('Copy this link', url);
    }));
    host.appendChild(m);
  }
  document.querySelectorAll('.share-link').forEach(function (b) {
    b.hidden = false;
    b.addEventListener('click', function () { shareLink(b.parentNode, b.getAttribute('data-text'), b.getAttribute('data-url')); });
  });

  // ---- one match
  var q = new URLSearchParams(location.search), vs = /^[12]$/.test(q.get('vs') || '') ? +q.get('vs') : 0, renderScore = function () {};
  function render(box) {
    var g = box.dataset, id = g.id, n = { 1: g.a, 2: g.b }, ai = +g.ai, picks = load(), mine = picks[id], page = box.classList.contains('beat-page');
    var start = Date.parse(g.start) || 0, closed = g.w !== '' || (start && now() >= start), friend = page && !(mine && mine.s === vs) ? vs : 0;      // s: you sent this link yourself
    var c = mine ? mine.c : 0;
    box.querySelectorAll('.beat-b').forEach(function (x) { x.remove(); });
    var b = el('div', 'beat-b');
    if (closed && !c && !friend) { box.hidden = true; return false; }
    if (page) b.appendChild(el('span', 'card-k', 'Beat the AI'));
    if (g.w !== '') {                                   // played
      var w = +g.w;
      if (!w) b.appendChild(el('p', 'beat-t', "This match wasn't finished, so it doesn't count."));
      else {
        b.appendChild(el('h2', '', n[w] + ' won'));
        var bits = [];
        if (c) bits.push(c === w ? 'You got it right.' : 'You got it wrong.');
        if (friend) bits.push('Your friend picked ' + n[friend] + (friend === w ? ' and got it right.' : ' and got it wrong.'));
        bits.push('The AI picked ' + n[ai] + (ai === w ? ' and got it right.' : ' and got it wrong.'));
        b.appendChild(el('p', 'beat-t', bits.join(' ')));
        if (c === w && ai !== w) b.appendChild(row(button('btn', 'Tell a friend', function () { var d = load(); if (d[id]) { d[id].s = c; save(d); } shareLink(this.parentNode, 'I picked ' + n[w] + ' and beat the AI. Can you?', g.url + '?vs=' + c); })));
      }
      if (page) b.appendChild(more());
    } else if (c) {                                     // picked, not played yet
      b.appendChild(el(page ? 'h2' : 'p', page ? '' : 'beat-t', 'You\u2019ve got ' + n[c]));
      b.appendChild(el('p', 'beat-t', (friend ? 'Your friend picked ' + n[friend] + '. ' : '') + (c === ai ? 'The AI agrees with you (' : 'The AI says ' + n[ai] + ' (') + g.p + '%).' + (closed ? ' Picks are locked until the result comes in.' : '')));
      var r = row(button('btn', 'Send to a friend', function () {
        var d = load(); if (d[id]) { d[id].s = c; save(d); }
        shareLink(this.parentNode, c === ai ? 'I\u2019ve got ' + n[c] + ' to beat ' + n[3 - c] + ', and the AI agrees. Who have you got?' : 'I\u2019ve got ' + n[c] + ' to beat ' + n[3 - c] + '. The AI says ' + n[ai] + '. Who\u2019s right?', g.url + '?vs=' + c);
      }));
      if (!closed) r.appendChild(button('beat-change', 'Change pick', function () { var d = load(); delete d[id]; save(d); render(box); renderScore(); }));
      b.appendChild(r);
      if (page) b.appendChild(more());
    } else if (closed) {                                // came from a friend, too late to pick
      b.appendChild(el('h2', '', 'Your friend picked ' + n[friend]));
      b.appendChild(el('p', 'beat-t', 'The AI says ' + n[ai] + '. The match has started, so picks are closed. Come back for the result.'));
      b.appendChild(more());
    } else {                                            // open
      if (page) b.appendChild(el('h2', '', friend ? 'Your friend picked ' + n[friend] + '. Who have you got?' : 'Who do you think wins?'));
      var o = el('div', 'beat-o');
      [1, 2].forEach(function (k) {
        o.appendChild(button('beat-pick', n[k], function () {
          var d = load(); if (start && now() >= start) return render(box);
          d[id] = { c: k, ai: ai, a: g.a, b: g.b, u: g.url, d: start || now() }; save(d); track('beat_pick'); render(box); renderScore();
        }));
      });
      b.appendChild(o);
    }
    box.appendChild(b); box.hidden = false; return true;
  }
  function row(x) { var r = el('div', 'beat-row'); r.appendChild(x); return r; }
  function more() { var p = el('p', 'beat-more'), a = el('a', '', 'Pick more matches and see your score'); a.href = '/tennis/#beat'; p.appendChild(a); return p; }

  // ---- bring results in from the last site update
  function settle(done) {
    var d = load(), open = Object.keys(d).filter(function (k) { return d[k].w === undefined && d[k].d < now(); });
    if (!open.length) return done();
    fetch('/static/tennis-results.json', { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).then(function (res) {
      d = load();
      open.forEach(function (k) { if (d[k] && res[k]) { d[k].w = res[k][0]; d[k].ai = res[k][1]; } });
      save(d); done();
    }).catch(done);
  }
  function tally() {
    var d = load(), t = { you: 0, ai: 0, n: 0, wait: 0, list: [] };
    Object.keys(d).forEach(function (k) {
      var x = d[k]; if (x.w === undefined) { t.wait++; return; } if (!x.w) return;
      t.n++; if (x.c === x.w) t.you++; if (x.ai === x.w) t.ai++; t.list.push(x);
    });
    t.list.sort(function (a, b) { return b.d - a.d; });
    return t;
  }

  // ---- the score and the list on the tennis page
  var sec = document.getElementById('beat');
  if (sec) {
    var out = sec.querySelector('.beat-score'), f = /^(\d{1,3})-(\d{1,3})-(\d{1,3})$/.exec(q.get('beat') || '');
    if (f && +f[1] <= +f[3] && +f[2] <= +f[3]) sec.insertBefore(el('p', 'beat-friend', 'Your friend got ' + f[1] + ' right and the AI got ' + f[2] + ', from ' + plural(+f[3], 'match') + '. Can you do better?'), sec.querySelector('.beat-intro'));
    renderScore = function () {
      var t = tally(); out.textContent = '';
      if (!t.n && !t.wait) return;
      if (t.n) {
        var s = el('div', 'beat-nums');
        [['You', t.you], ['The AI', t.ai]].forEach(function (x) { var c = el('div'); c.appendChild(el('b', '', x[1])); c.appendChild(el('span', '', x[0])); s.appendChild(c); });
        out.appendChild(s);
      }
      out.appendChild(el('p', 'small muted', (t.n ? 'Right so far, from ' + plural(t.n, 'match') + '. ' : '') + (t.wait ? plural(t.wait, 'pick') + ' waiting for a result.' : '')));
      var r = el('div', 'beat-row');
      if (t.n) {
        var msg = t.you > t.ai ? 'I\u2019m beating the AI at tennis, ' + t.you + ' to ' + t.ai + '. Can you?' : t.you === t.ai ? 'I\u2019m level with the AI at tennis, ' + t.you + ' each. Can you beat it?' : 'The AI is beating me at tennis, ' + t.ai + ' to ' + t.you + '. Can you do better?';
        r.appendChild(button('btn', 'Share my score', function () { shareLink(r, msg, '/tennis/?beat=' + [t.you, t.ai, t.n].join('-') + '#beat'); }));
        r.appendChild(button('btn-ghost', 'Get a picture', function () { picture(t); }));
      }
      r.appendChild(button('beat-change', 'Clear my picks', function () { if (this.dataset.sure) { localStorage.removeItem(KEY); list(); renderScore(); } else { this.dataset.sure = 1; this.textContent = 'Tap again to clear'; } }));
      out.appendChild(r);
      if (t.list.length) {
        var det = el('details', 'beat-past'), ul = el('ul'); det.appendChild(el('summary', '', 'My past picks'));
        t.list.slice(0, 30).forEach(function (x) {
          var li = el('li', x.c === x.w ? 'ok' : 'no'), a = el('a', '', x.a + ' v ' + x.b); if (/^\/tennis\//.test(x.u)) a.href = x.u;
          li.appendChild(a); li.appendChild(el('span', '', 'You: ' + (x.c === 1 ? x.a : x.b) + ', ' + (x.c === x.w ? 'right' : 'wrong') + '. AI: ' + (x.ai === x.w ? 'right' : 'wrong') + '.')); ul.appendChild(li);
        });
        det.appendChild(ul); out.appendChild(det);
      }
    };
    var list = function () {
      var shown = 0, max = +sec.querySelector('.beat-list').dataset.show;
      sec.querySelectorAll('.beat').forEach(function (b) {
        var gone = Date.parse(b.dataset.start) <= now();
        if (gone || shown >= max) { b.hidden = true; return; }
        if (render(b)) shown++;
      });
      var t = tally(); sec.hidden = !shown && !t.n && !t.wait && !f;
      var chip = document.querySelector('.chip[href="#beat"]'); if (chip) chip.hidden = sec.hidden;
    };
    settle(function () {
      list(); renderScore();
      if (location.hash === '#beat' && !sec.hidden) sec.scrollIntoView();
    });
  } else document.querySelectorAll('.beat-page').forEach(render);

  // ---- a 9:16 picture of the score
  function picture(t) {
    var D = '900 $px "Big Shoulders Display", Impact, sans-serif', B = '600 $px Barlow, Arial, sans-serif';
    Promise.all([document.fonts.load('900 64px "Big Shoulders Display"'), document.fonts.load('600 34px Barlow')]).catch(function () {}).then(function () {
      var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1080; c.height = 1920;
      function text(s, x, y, size, col, font, max) { do { g.font = font.replace('$', size); size -= 2; } while (max && g.measureText(s).width > max && size > 20); g.fillStyle = col; g.fillText(s, x, y); }
      g.fillStyle = '#07080b'; g.fillRect(0, 0, 1080, 1920); g.fillStyle = '#c6f432'; g.fillRect(0, 0, 1080, 14);
      text('ME V THE AI', 80, 380, 200, '#f4f5f7', D, 920);
      text('TENNIS PREDICTIONS', 80, 460, 64, '#c6f432', D);
      [['ME', t.you, t.you >= t.ai], ['THE AI', t.ai, t.ai >= t.you]].forEach(function (r, i) {
        var y = 560 + i * 340; g.fillStyle = '#11141a'; g.fillRect(80, y, 920, 310); g.fillStyle = r[2] ? '#c6f432' : '#333a49'; g.fillRect(80, y, 14, 310);
        text(r[0], 140, y + 195, 120, '#f4f5f7', D); g.textAlign = 'right'; text(String(r[1]), 950, y + 245, 260, r[2] ? '#c6f432' : '#9aa1b0', D); g.textAlign = 'left';
      });
      text('Right picks from ' + plural(t.n, 'match'), 80, 1310, 44, '#9aa1b0', B);
      text('CAN YOU BEAT THE AI?', 80, 1470, 110, '#ffd60a', D, 920);
      text('SPORTSTIPSAI.CO.UK', 80, 1560, 64, '#f4f5f7', D);
      c.toBlob(function (blob) {
        var file = window.File ? new File([blob], 'me-v-the-ai.png', { type: 'image/png' }) : null;
        function dl() { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'me-v-the-ai.png'; a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000); }
        track('share_score_picture');
        if (file && navigator.canShare && navigator.canShare({ files: [file] }) && matchMedia('(pointer: coarse)').matches) navigator.share({ files: [file] }).catch(function (e) { if (e.name !== 'AbortError') dl(); });
        else dl();
      }, 'image/png');
    });
  }
})();
