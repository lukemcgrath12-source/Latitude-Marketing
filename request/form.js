// Shared by every /request/<code> page. Each page sets window.REQUEST first.
(function () {
  var C = window.REQUEST, CODE = C.code, FOLDER = 'uploads/requests/' + CODE + '/', KEY = 'content-request-' + CODE, MAX = 200 * 1024 * 1024;
  var STEPS = C.shops ? ['shop', 'what', 'why', 'when', 'photos'] : ['why', 'what', 'when', 'photos'], LAST = STEPS.length;
  var GL = 'The Gymea Lily', SG = 'SportsGift Trophies', TRADE = !C.shops, TEST = /[?&]test=1/.test(location.search);
  var WHY = {}; WHY[GL] = ['Lots of stock', 'New in', 'On sale', 'Selling well', 'Event or occasion', 'Shop hours'];
  WHY[SG] = ['Season coming up', 'New in', 'On sale', 'Job we’re proud of', 'Lots of stock', 'Shop hours'];
  var KIND = ['A finished job', 'A job in progress', 'An offer', 'A service', 'A tip for customers', 'The team', 'Something else'];
  var ASK = { 'A finished job': ['What was the job?', C.eg], 'A job in progress': ['What’s the job?', C.eg], 'An offer': ['What’s the offer?', 'What people get'], 'A service': ['Which service?', C.eg], 'A tip for customers': ['What’s the tip?', 'Something you tell customers all the time'], 'The team': ['What’s the news?', 'New apprentice started'], 'Something else': ['What is it?', ''] };
  var TITLE = { home: 'Latitude Hub', shop: 'What do you want to push?', what: 'What do you want to push?', why: TRADE ? 'What do you want to post?' : 'Why now?', when: 'When should it go out?', photos: 'Got photos or a video?' };
  var WHEN = [['asap', 'As soon as possible'], ['week', 'This week'], ['date', 'Pick a day'], ['luke', 'Luke can pick']];
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var step = 0, busy = false, files = [], sentData = null;
  var fresh = function () { return { shop: C.shops ? '' : C.name, items: [], what: '', price: '', why: '', ends: '', when: '', date: '', note: '', later: false }; };
  var S = fresh();
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  if (TRADE) S.shop = C.name;
  function at() { return step === 0 ? 'home' : STEPS[step - 1] || 'done'; }
  function job() { return S.why === 'A finished job' || S.why === 'A job in progress'; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function today() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  function nice(v) { return new Date(v + 'T00:00:00').toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' }); }
  function say(t) { $('msg').textContent = t || ''; $('msg').hidden = !t; }
  function money(p) { return p ? '$' + String(p).replace(/\.00$/, '') : ''; }
  function thing() { return S.items.map(function (p) { return p.title; }).concat(S.what.trim() || []).join(', '); }
  function whenTxt(d) { return d.when === 'date' ? nice(d.date) : WHEN.filter(function (w) { return w[0] === d.when; }).map(function (w) { return w[1]; })[0]; }

  /* Motion helpers. Each number in a list gets its turn through --i. */
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches, entering;
  function enter() {
    if (calm) { setTimeout(reveal, 0); return; } var f = $('form');
    ['.needs li', '.grid .on', '#ideas .idea', '#dates .idea', '.nums div', '.tips li', '.have li', '.good li', '[data-pane]:not([data-pane=home])>div'].forEach(function (q) { var i = 0; document.querySelectorAll(q).forEach(function (x) { if (x.offsetParent) x.style.setProperty('--i', i++); }); });
    f.classList.remove('enter'); void f.offsetWidth; f.classList.add('enter'); clearTimeout(entering); entering = setTimeout(function () { f.classList.remove('enter'); }, 1500); setTimeout(reveal, 30);
  }
  function move(x, c) { if (calm || !x) return; x.classList.remove('fwd', 'rev', 'swap'); void x.offsetWidth; x.classList.add(c); setTimeout(function () { x.classList.remove(c); }, 400); }
  function count(b, n) {
    b.textContent = num(n); if (calm || n < 2) return; var t0 = performance.now();
    (function tick(t) { var k = Math.min(1, Math.max(0, (t - t0) / 900)); b.textContent = num(Math.round(n * (1 - Math.pow(1 - k, 3)))); if (k < 1 && b.isConnected) requestAnimationFrame(tick); })(t0);
  }
  function tick() { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 40 40'); s.setAttribute('class', 'tick'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', 'M12 20.5l5.5 5.5L28.5 15'); s.append(p); return s; }
  function shut(d) { d.querySelectorAll('video').forEach(function (v) { v.pause(); }); if (calm || !d.open) { d.close(); return; } d.classList.add('bye'); setTimeout(function () { d.classList.remove('bye'); d.close(); }, 190); }

  /* Screens. The phone's own back button works too. */
  function show(n, push) {
    var was = step; step = n; say(''); $('form').className = 'app' + (n ? '' : ' home') + (!n && C.shops ? ' two' : '');
    document.querySelectorAll('[data-step]').forEach(function (s) { s.hidden = s.dataset.step !== at(); });
    var logo = TRADE ? C.logo : n > 1 && C.shops[S.shop]; $('chip').hidden = !logo; if (logo) { $('chipImg').src = logo; $('chipImg').alt = S.shop; }
    $('title').textContent = TITLE[at()] || (C.group ? 'One more tap to send it' : 'Done. Luke’s got it.');
    $('back').hidden = n === 0 || n > LAST; $('top').hidden = n === 0; $('count').textContent = n === 0 || n > LAST ? '' : n + ' of ' + LAST;
    $('bar').hidden = n === 0 || n > LAST; $('fill').style.width = (n - 1) / LAST * 100 + '%';
    $('nav').hidden = n !== 0; $('foot').hidden = n === 0 || n === 1 && !TRADE || TRADE && at() === 'why'; $('next').hidden = n > LAST; $('skip').hidden = true;
    $('wa').hidden = n <= LAST || !C.group; $('again').hidden = n <= LAST;
    $('next').textContent = n === 0 ? (TRADE ? 'Ask for a post' : 'Push something') : n === LAST ? 'Send' : 'Next';
    if (n === 0) { home(); go2(pane); } else { draw(); if (was !== n) move(document.querySelector('[data-step="' + at() + '"]'), n > was ? 'fwd' : 'rev'); } scrollTo(0, 0);
    if (push) { history.pushState({ n: n }, ''); $('title').focus({ preventScroll: true }); }
  }
  addEventListener('popstate', function (e) {
    if (busy) { history.pushState({ n: step }, ''); return; }
    var n = e.state && e.state.n || 0;
    if (step > LAST) { reset(); return; }
    show(n && S.shop ? Math.min(n, LAST) : Math.min(n, 1));
  });
  $('back').onclick = function () { if (!busy) history.back(); };
  function reset() { S = fresh(); files = []; sentData = null; try { localStorage.removeItem(KEY); } catch (e) {} ['what', 'price', 'ends', 'date', 'note'].forEach(function (k) { $(k).value = ''; }); $('later').checked = false; $('hits').textContent = ''; $('hint').hidden = true; if (TRADE) S.shop = C.name; show(0); }

  /* Calendar and ideas */
  var CAL = { posts: [], ideas: [] }, tab = C.shops ? Object.keys(C.shops)[0] : '', month = today().slice(0, 7);
  var ST = { posted: 'Posted', booked: 'Booked in', planned: 'Planned', ok: 'Waiting on your OK', yes: 'You’re happy with this', sent: 'Done, Luke’s got it', change: 'Change sent to Luke' };
  var ANS = {};
  // What they last told us. A booking or a week going by clears it.
  function said(p) { var x = ANS[p.id]; if (!x || p.status === 'posted') return ''; if (x.a === 'change') return Date.now() - x.at < 6048e5 ? 'change' : ''; return p.status === 'booked' ? '' : x.a === 'ok' ? 'yes' : 'sent'; }
  function waiting(p) { var s = said(p); return p.status === 'ok' ? !s : p.status === 'need' && (!s || s === 'change'); }
  function mine(x) { return !x.shop || x.shop === tab; }
  function short(v) { return new Date(v + 'T00:00:00').toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', ''); }
  function state(p) { return p.status === 'booked' && !p.end && p.date < today() ? 'posted' : said(p) || p.status; }
  function video(p) { return (p.media || []).some(function (u) { return /\.(mp4|mov)$/i.test(u); }); }
  function stamp(p) { return short(p.date) + (p.end ? ' to ' + short(p.end) : p.time ? ', ' + p.time : ''); }
  function shot(p) { var i = el('img'); i.src = p.img; i.alt = ''; return i; }

  /* Every slide and video, the way it'll post */
  function reel(p) {
    var wrap = el('div', 'reel'), row = el('div', 'slides'), n = p.media.length;
    p.media.forEach(function (u, i) {
      var x, f = el('div', 'slide');
      if (/\.(mp4|mov)$/i.test(u)) { x = el('video'); x.controls = true; x.playsInline = true; x.preload = 'metadata'; x.src = u; var po = (p.posters || [])[i] || (i === 0 && p.img); if (po) x.poster = po; x.setAttribute('aria-label', p.title + ', video'); }
      else { x = el('img'); x.src = u; x.alt = 'Slide ' + (i + 1) + ' of ' + n; if (i > 1) x.loading = 'lazy'; }
      f.append(x); row.append(f);
    });
    wrap.append(row);
    if (n > 1) {
      var bar = el('div', 'sbar'), a = el('button', '', ''), c = el('span', '', '1 of ' + n), z = el('button', '', ''), at = 0;
      a.type = z.type = 'button'; a.setAttribute('aria-label', 'Slide before'); z.setAttribute('aria-label', 'Next slide'); a.disabled = true;
      var to = function (d) { row.scrollTo({ left: (at + d) * row.clientWidth, behavior: calm ? 'auto' : 'smooth' }); }; a.onclick = function () { to(-1); }; z.onclick = function () { to(1); };
      row.onscroll = function () { var k = Math.round(row.scrollLeft / row.clientWidth); if (k === at) return; at = k; c.textContent = (k + 1) + ' of ' + n; a.disabled = k === 0; z.disabled = k === n - 1; row.querySelectorAll('video').forEach(function (v) { v.pause(); }); };
      bar.append(a, c, z); wrap.append(bar);
    }
    return wrap;
  }

  /* One post, full size */
  var shown = -1;
  function post(all, i, done) {
    var dir = $('sheet').open && shown !== i ? (i > shown ? 'fwd' : 'rev') : ''; shown = i;
    var p = all[i], st = state(p), box = $('shIn'), h = el('h2', '', p.title); box.textContent = ''; h.id = 'shT'; h.tabIndex = -1; track('post', p.title);
    if (done) box.append(tick()); else if (p.media) box.append(reel(p)); else if (p.img) box.append(shot(p));
    box.append(el('span', 'st ' + st, st === 'need' ? p.need : p.status === 'need' && st === 'change' ? 'Message sent to Luke' : ST[st]), h, el('p', '', p.text || ''));
    if (p.on && p.on.length) box.append(el('p', 'on', (p.kind ? p.kind + ' on ' : 'Goes on ') + p.on.join(' and ')));
    answer(p, all, box); if (dir) move(box, dir);
    $('shN').textContent = stamp(p);
    $('shP').disabled = i === 0; $('shF').disabled = i === all.length - 1;
    $('shP').onclick = function () { post(all, i - 1); }; $('shF').onclick = function () { post(all, i + 1); };
    if (!$('sheet').open) $('sheet').showModal(); $('sheet').scrollTop = 0; h.focus({ preventScroll: true });
  }
  /* Happy with it, done, or change it */
  function answer(p, all, box) {
    if (p.date < today() || p.status === 'posted' || p.kind === 'Ads' || p.kind === 'Filming') return;
    var wrap = el('div', 'ans'), now = said(p), pics = [], sending = false, err = el('p', 'err'); err.hidden = true; err.setAttribute('role', 'alert');
    var btn = function (cls, t, fn) { var b = el('button', cls, t); b.type = 'button'; b.onclick = fn; return b; };
    var left = all.filter(function (x) { return x !== p && waiting(x); })[0];
    box.append(wrap);
    function start() {
      wrap.textContent = '';
      if (p.status === 'need' && p.send) {
        var lab = el('label', 'btn up', 'Send photos or video'), inp = el('input'); inp.type = 'file'; inp.multiple = true; inp.accept = 'image/*,video/*';
        inp.onchange = function () { pics = [].slice.call(inp.files); if (!pics.length) return; if (pics.some(function (f) { return f.size > MAX; })) { err.textContent = 'That video is too big to send here. Send it to Luke another way.'; err.hidden = false; return; } go('done', ''); };
        lab.append(inp); wrap.append(lab, btn('btn line', 'Already done', function () { go('done', ''); }));
      } else if (p.status !== 'booked') wrap.append(btn('btn', p.yes || (p.status === 'need' ? 'Done' : 'Happy with this'), function () { go(p.status === 'need' ? 'done' : 'ok', ''); }));
      wrap.append(btn('btn line', p.status === 'need' ? 'Tell Luke something' : 'Change it', write), err);
    }
    function write() {
      wrap.textContent = ''; var l = el('label', 'q', p.status === 'need' ? 'What should Luke know?' : 'What should change?'), t = el('textarea'); l.htmlFor = t.id = 'ansNote'; t.maxLength = 2000; t.oninput = function () { err.hidden = true; };
      wrap.append(l, t, err, btn('btn', 'Send to Luke', function () { if (!t.value.trim()) { err.textContent = 'Type what you’d like changed.'; if (p.status === 'need') err.textContent = 'Type your message first.'; err.hidden = false; t.focus(); return; } go('change', t.value.trim()); }), btn('btn line', 'Cancel', function () { err.hidden = true; now ? thanks() : start(); }));
      t.focus(); wrap.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    function thanks() {
      wrap.textContent = ''; if (left) wrap.append(btn('btn', 'Next one to check', function () { post(all, all.indexOf(left)); }));
      wrap.append(btn('btn line', 'Change my answer', function () { now = ''; start(); }));
    }
    async function go(a, note) {
      if (sending) return; sending = true; err.hidden = true;
      var all3 = wrap.querySelectorAll('button,input,textarea'), b = wrap.querySelector('.btn'), was = b.firstChild.data; all3.forEach(function (x) { x.disabled = true; });
      if (a === 'change') b = wrap.querySelectorAll('.btn')[0]; b.firstChild.data = 'Sending…';
      try {
        var urls = [];
        if (pics.length) {
          var up = (await import('https://esm.sh/@vercel/blob@2.9.0/client')).upload;
          for (var i = 0; i < pics.length; i++) urls.push((await up(FOLDER + pics[i].name.replace(/[^\w.\-]+/g, '_'), pics[i], { access: 'public', handleUploadUrl: '/api/upload', clientPayload: JSON.stringify({ code: CODE }), multipart: pics[i].size > 2e7, onUploadProgress: function (e) { b.firstChild.data = 'Sending ' + (i + 1) + ' of ' + pics.length + ', ' + Math.round(e.percentage) + '%'; } })).url);
        }
        var d = { code: CODE, name: C.name, id: p.id, answer: a, note: note, files: urls }; if (TEST) d.test = true;
        var r = await fetch('/api/content-answer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
        if (!r.ok) throw 0; var j = await r.json();
        if (!j.emailed) {
          var fd = new FormData(); fd.append('_subject', (TEST ? 'TEST ' : '') + (p.shop || C.name) + ': ' + { ok: 'happy with it', done: 'done', change: 'wants a change' }[a] + ', ' + p.title);
          [['Post', p.title], ['Goes out', stamp(p)], ['We asked', p.need], ['They said', note], ['Files', urls.join('\n')]].forEach(function (x) { if (x[1]) fd.append(x[0], x[1]); });
          if (!(await fetch('https://formspree.io/f/mjglroqj', { method: 'POST', body: fd, headers: { Accept: 'application/json' } })).ok) throw 0;
        }
        ANS[p.id] = { a: a, at: j.at || Date.now() }; home(); post(all, all.indexOf(p), true);
      } catch (e) { sending = false; pics = []; all3.forEach(function (x) { x.disabled = false; }); b.firstChild.data = was; err.textContent = 'That didn’t send. Check your signal and try again.'; err.hidden = false; }
    }
    now ? thanks() : start();
  }
  $('shX').onclick = function () { shut($('sheet')); };
  $('sheet').onclick = function (e) { if (e.target === this) shut(this); };

  // First visit only
  try { if (!localStorage.getItem('hub-hello')) { $('hello').showModal(); $('helloT').focus(); } } catch (e) {}
  $('helloX').onclick = function () { shut($('hello')); enter(); $('form').classList.add('hello-done'); };
  $('hello').onclose = function () { try { localStorage.setItem('hub-hello', '1'); } catch (e) {} };

  /* Calendar, Ideas, Results, More */
  var HUB = {}, pane = 'home', HEAD = { home: 'Latitude Hub', ideas: 'Ideas', results: 'Results', more: 'More' };
  function go2(k) {
    pane = k; if (k !== 'home') track('tab', HEAD[k] || k); document.querySelectorAll('[data-pane]').forEach(function (x) { x.hidden = x.dataset.pane !== k; });
    document.querySelectorAll('[data-go]').forEach(function (b) { if (b.dataset.go === k) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    $('title').textContent = HEAD[k]; $('form').classList.toggle('flat', k !== 'home'); enter();
    if (k === 'results') document.querySelectorAll('.nums b').forEach(function (b) { if (b.dataset.n) count(b, +b.dataset.n); });
  }
  // Lets Luke see the page is being used. One random id per device, nothing personal, each thing once per visit.
  var VID = (function () { try { var v = localStorage.getItem('hub-vid'); if (!v) { v = Math.random().toString(36).slice(2, 12); localStorage.setItem('hub-vid', v); } return v; } catch (e) { return ''; } })(), told = {};
  function track(ev, what) {
    var k = ev + ':' + (what || ''); if (told[k]) return; told[k] = 1;
    var d = JSON.stringify({ code: CODE, ev: ev, what: what || '', vid: VID, test: TEST });
    try { if (navigator.sendBeacon && navigator.sendBeacon('/api/hub-seen', new Blob([d], { type: 'application/json' }))) return; } catch (e) {}
    fetch('/api/hub-seen', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: d, keepalive: true }).catch(function () {});
  }
  track('open');
  var ORDER = ['home', 'ideas', 'results', 'more'];
  // Page changes slide in the direction of the tab, where the browser can do it smoothly.
  function swap(fn, dir) {
    var d = document.documentElement; d.dataset.dir = dir || '';
    if (calm || !document.startViewTransition) { fn(); reveal(); return; }
    document.startViewTransition(function () { fn(); }).finished.then(reveal, reveal);
  }
  document.querySelectorAll('[data-go]').forEach(function (b) { b.onclick = function () { var k = b.dataset.go; if (k === pane) { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); return; } var dir = ORDER.indexOf(k) > ORDER.indexOf(pane) ? 'fwd' : 'rev'; swap(function () { go2(k); scrollTo(0, 0); }, dir); $('title').focus({ preventScroll: true }); }; });
  // Things further down fade up as they scroll into view.
  var seen = 'IntersectionObserver' in window && !calm ? new IntersectionObserver(function (es) { var i = 0; es.forEach(function (e) { if (!e.isIntersecting) return; e.target.style.transitionDelay = (i++ * 60) + 'ms'; e.target.classList.add('in'); seen.unobserve(e.target); if (e.target.classList.contains('spark')) e.target.classList.add('grown'); }); }, { rootMargin: '0px 0px -8% 0px', threshold: .12 }) : null;
  function reveal() {
    document.querySelectorAll('.spark').forEach(function (x) { if (!seen) x.classList.add('grown'); });
    if (!seen) return;
    document.querySelectorAll('main [data-pane]:not([hidden]) .sec, main [data-pane]:not([hidden]) .nums>div, .spark, .hero, .strip, .wins li, .topp, .needs li, #ideas .idea, #dates .idea, .grid, .mhead, .tips li, .have li, .script, .asks li').forEach(function (x) {
      if (x.classList.contains('rv') || !x.offsetParent) return;
      var r = x.getBoundingClientRect(); if (r.top < innerHeight * .92) { if (x.classList.contains('spark')) x.classList.add('grown'); return; }
      x.classList.add('rv'); seen.observe(x);
    });
  }

  $('ask').onclick = function () { show(1, true); };
  function use(x) { S = fresh(); S.shop = C.shops ? tab : C.name; S.why = x.why; S.what = x.what; ['price', 'ends', 'date', 'note'].forEach(function (k) { $(k).value = ''; }); $('what').value = x.what; $('later').checked = false; files = []; save(); show(STEPS.indexOf('what') + 1, true); }
  function row(box, title, line, label, fn) { var b = el('button', 'idea'), t = el('span'); b.type = 'button'; t.append(el('b', '', title), line); b.append(t, el('i', '', label)); b.onclick = fn; box.append(b); }
  function num(n) { return n.toLocaleString('en-AU'); }
  function hub() {
    var who = C.shops ? tab : C.name, h = HUB[who] || {}, box, ul;
    var dates = (h.dates || []).filter(function (d) { return d.date >= today(); }); box = $('dates'); box.textContent = ''; $('datesBox').hidden = !dates.length;
    dates.forEach(function (d) { row(box, d.title, short(d.date) + '. ' + d.idea + '.', 'Plan it', function () { use({ why: d.why || (TRADE ? 'Something else' : 'Event or occasion'), what: d.title + ': ' + d.idea.charAt(0).toLowerCase() + d.idea.slice(1) }); }); });
    $('filmBox').hidden = !h.tips; box = $('scripts'); box.textContent = ''; (h.scripts || []).forEach(function (s) { var d = el('div', 'script'), ol = el('ol'); s.lines.forEach(function (l) { ol.append(el('li', '', l)); }); d.append(el('b', '', s.title), ol); box.append(d); });
    ul = $('tips'); ul.textContent = ''; (h.tips || []).forEach(function (t) { var li = el('li'); li.append(el('b', '', t[0]), t[1]); ul.append(li); });

    results(h);

    var v = h.review; $('revBox').hidden = !v;
    if (v) {
      var full = v.text + ' ' + v.link; $('revTxt').textContent = full; $('revQr').src = v.qr; $('revSms').href = 'sms:?&body=' + encodeURIComponent(full); $('revCopy').textContent = 'Copy it';
      $('revCopy').onclick = function () { var b = this; navigator.clipboard.writeText(full).then(function () { b.textContent = 'Copied'; }, function () { getSelection().selectAllChildren($('revTxt')); b.textContent = 'Hold the message to copy'; }); };
    }
    ul = $('have'); ul.textContent = ''; $('haveBox').hidden = !h.have; (h.have || []).forEach(function (x) { ul.append(el('li', '', x)); });
    $('nextBox').hidden = !h.next; var b = $('nextGo'); b.disabled = false; b.textContent = 'Tell me more';
    if (h.next) { $('nextT').textContent = 'Worth adding: ' + (/^Google/.test(h.next.title) ? h.next.title : h.next.title.charAt(0).toLowerCase() + h.next.title.slice(1)); $('nextL').textContent = h.next.line; b.onclick = function () { b.disabled = true; b.textContent = 'Sending…'; quick('Tell me more: ' + h.next.title, 'Wants to know more', []).then(function () { b.textContent = 'Luke will be in touch'; }, function () { b.disabled = false; b.textContent = 'Didn’t send, try again'; }); }; }
  }
  /* Results: the last 7 days, then each month, so there's no monthly PDF to send */
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], pick = '';
  function cash(n) { return '$' + (n < 100 && n % 1 ? n.toFixed(2) : Math.round(n).toLocaleString('en-AU')); }
  var ICON = {
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".8"/>',
    fb: '<path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H6.5v3.5H9V21h3.5v-8.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15z"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.6.8 2.7 2.5 3 5.2"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.6 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
    follow: '<circle cx="10" cy="8" r="4"/><path d="M3 20c.9-3.8 3.6-6 7-6 1.6 0 3 .4 4.2 1.3M18 14v6M15 17h6"/>',
    pin: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.5"/>',
    phone: '<path d="M5 4h3.5l1.5 4-2 1.5a11 11 0 0 0 6.5 6.5l1.5-2 4 1.5V19a1.5 1.5 0 0 1-1.6 1.5A16 16 0 0 1 3.5 5.6 1.5 1.5 0 0 1 5 4z"/>',
    click: '<path d="M6 3l13 7-5.5 1.6L11 17z"/>',
    cash: '<path d="M12 3v18M16.5 7.5c-.6-1.6-2.3-2.5-4.5-2.5-2.5 0-4.5 1.3-4.5 3.3 0 4.7 9.5 2.4 9.5 7.3 0 2.1-2 3.4-5 3.4-2.4 0-4.2-1-4.8-2.8"/>',
    eye: '<path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    cam: '<path d="M3 8.5A1.5 1.5 0 0 1 4.5 7h3L9 4.5h6L16.5 7h3A1.5 1.5 0 0 1 21 8.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/><circle cx="12" cy="13.5" r="3.5"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>'
  };
  function icon(k, c) { var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.setAttribute('class', c || 'ico'); s.innerHTML = ICON[k] || ICON.eye; return s; }
  function kind(l) { return /instagram views/i.test(l) ? 'ig' : /facebook/i.test(l) ? 'fb' : /reached|showed/i.test(l) ? 'people' : /likes/i.test(l) ? 'heart' : /follow/i.test(l) ? 'follow' : /review/i.test(l) ? 'star' : /calls|enquir/i.test(l) ? 'phone' : /google profile/i.test(l) ? 'pin' : /click/i.test(l) ? 'click' : /spent|cost/i.test(l) ? 'cash' : 'eye'; }
  function delta(n) {
    if (n.prev == null) return null; var up = n.cur - n.prev, pc = n.prev ? Math.round(up / n.prev * 100) : 0, f = n.money ? cash(n.prev) : num(n.prev);
    if (up === 0) return el('i', 'dl', 'Steady');
    var d = el('i', 'dl ' + (up > 0 && !n.money ? 'upx' : 'dn'), up > 0 ? (n.prev >= 20 && !n.money ? '+' + pc + '%' : 'was ' + f) : 'was ' + f); d.prepend(el('u', '', up > 0 ? '▲' : '▼')); return d;
  }
  function grid(list) {
    var g = el('div', 'nums');
    list.forEach(function (n) {
      var d = el('div'), big = el('b', '', n.money ? cash(n.cur) : num(n.cur)); if (!n.money) big.dataset.n = n.cur;
      d.append(icon(kind(n.label)), big, el('span', '', n.label)); var x = delta(n); if (x) d.append(x); g.append(d);
    });
    return g;
  }
  function bars(v, split, label) {
    var w = el('div', 'spark'), mx = Math.max.apply(null, v.concat(1)), row = el('div', 'bars'), tot = v.slice(split).reduce(function (a, b) { return a + b; }, 0);
    var top = el('div', 'sp-top'); top.append(el('b', '', num(tot)), el('span', '', label)); w.append(top);
    v.forEach(function (x, i) { var b = el('i', i < split ? 'old' : ''); b.style.setProperty('--h', Math.max(4, Math.round(x / mx * 100)) + '%'); b.style.setProperty('--i', i); b.title = num(x); row.append(b); });
    w.append(row); return w;
  }
  function range(a, b) { var f = function (v) { return new Date(v + 'T00:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'short' }); }; return f(a) + ' to ' + f(b); }
  function ads(box, a, first) {
    var hd = el('div', 'sec'); hd.append(el('h2', first ? 'first' : '', 'Google Ads'), el('span', 'when', a.period || '')); box.append(hd);
    box.append(grid(a.nums));
    if (a.good && a.good.length) box.append(wins(a.good));
  }
  function wins(list) { var ul = el('ul', 'wins'); list.forEach(function (x) { var li = el('li'); li.append(icon('check', 'ck'), el('span', '', x)); ul.append(li); }); return ul; }
  function strip(list, all, badge) {
    var st = el('div', 'strip');
    list.forEach(function (p) { var b = el('button'); b.type = 'button'; b.setAttribute('aria-label', p.title); b.append(shot(p)); if (video(p)) b.append(el('u', 'play')); if (badge) b.append(el('em', '', short(p.date).replace(/^\w+ /, ''))); b.onclick = function () { post(all, all.indexOf(p)); }; st.append(b); });
    return st;
  }
  function results(h) {
    var box = $('results'), L = h.live, R = h.results, notes = h.notes || {}, any = false; box.textContent = '';
    if (h.ads) { ads(box, h.ads, true); any = true; }
    if (L && L.week && L.week.nums.length) {
      var hd = el('div', 'sec'); hd.append(el('h2', any ? '' : 'first', 'This week'), el('span', 'when', range(L.week.from, L.week.to))); box.append(hd);
      if (L.week.spark && L.week.spark.some(Boolean)) box.append(bars(L.week.spark, 7, 'views this week'));
      box.append(grid(L.week.nums)); any = true;
    }
    var months = (L && L.months || []).slice();
    if (R && R.month && !months.some(function (m) { return m.name === R.month; })) months.push({ name: R.month, before: R.before, nums: R.nums, ym: '' });
    months.forEach(function (m) { if (!m.ym) { var k = MON.indexOf(m.name.split(' ')[0]); m.ym = m.name.split(' ')[1] + '-' + ('0' + (k + 1)).slice(-2); } });
    months.sort(function (a, b) { return a.ym < b.ym ? 1 : -1; });
    if (months.length) {
      if (!months.some(function (m) { return m.ym === pick; })) pick = months[0].ym;
      var m = months.filter(function (x) { return x.ym === pick; })[0], n = notes[m.ym] || (R && R.month === m.name ? R : {});
      var mh = el('div', 'sec'); mh.append(el('h2', '', 'Monthly')); box.append(mh);
      if (months.length > 1) { var seg = el('div', 'tabs mtabs'); months.forEach(function (x) { var b = el('button', '', x.name.split(' ')[0].slice(0, 3)); b.type = 'button'; b.setAttribute('aria-pressed', x.ym === pick); b.setAttribute('aria-label', x.name); b.onclick = function () { pick = x.ym; swap(function () { results(h); }); }; seg.append(b); }); box.append(seg); }
      if (n.top) { var hero = el('button', 'hero'); hero.type = 'button'; hero.append(shot(n.top)); var cap = el('span', 'cap'); cap.append(el('small', '', 'Best post, ' + m.name.split(' ')[0]), el('b', '', n.top.title), n.top.line.replace(/^Best [A-Za-z]+ post, /, '')); hero.append(cap); hero.onclick = function () { post([Object.assign({ date: m.ym + '-01', text: '' }, n.top)], 0); }; box.append(hero); }
      if (m.spark && m.spark.some(Boolean)) box.append(bars(m.spark, 0, 'views in ' + m.name.split(' ')[0]));
      box.append(grid(m.nums));
      var out = CAL.posts.filter(function (p) { return mine(p) && p.date.slice(0, 7) === m.ym && state(p) === 'posted'; });
      if (out.length) {
        var kinds = {}; out.forEach(function (p) { var k = p.kind === 'Reel' ? 'Reels' : p.kind === 'Story' ? 'Stories' : p.media && p.media.length > 1 ? 'Carousels' : 'Posts'; kinds[k] = (kinds[k] || 0) + 1; });
        var oh = el('div', 'sec'); oh.append(el('h2', '', 'Went out')); var ch = el('span', 'chips'); Object.keys(kinds).forEach(function (k) { ch.append(el('em', '', kinds[k] + ' ' + (kinds[k] === 1 ? k.replace(/ies$/, 'y').replace(/s$/, '') : k).toLowerCase())); }); oh.append(ch); box.append(oh);
        box.append(strip(out.filter(function (p) { return p.img; }).slice(0, 10), out));
      }
      if (n.good && n.good.length) { box.append(el('h2', '', 'Wins')); box.append(wins(n.good)); }
      any = true;
    }
    var nxt = CAL.posts.filter(function (p) { return mine(p) && p.date >= today() && state(p) !== 'posted'; });
    if (nxt.length && h.social !== false) { var nh = el('div', 'sec'); nh.append(el('h2', '', 'Coming up'), el('span', 'when', nxt.length + ' booked')); box.append(nh, strip(nxt.filter(function (p) { return p.img; }).slice(0, 10), nxt, true)); }
    if (!any) { var e = el('div', 'empty'); e.append(el('b', '', 'Your first results are coming'), 'They land here after the first week.'); box.append(e); }
    if (L && L.asof) box.append(el('p', 'quiet', 'Updated every morning.'));
  }

  // Small requests that skip the questions: photo drops and "tell me more".
  async function quick(what, why, urls) {
    var d = { code: CODE, shop: C.shops ? tab : C.name, what: what, products: [], trade: true, why: why, price: '', when: 'luke', date: '', ends: '', note: '', files: urls, media: '' }; if (TEST) d.test = true;
    try { var r = await fetch('/api/content-request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); if (!r.ok) throw 0; var j = await r.json(); if (j.emailed === false) await backup(d); } catch (e) { await backup(d); } load();
  }
  var dropping = false;
  $('dropFiles').onchange = async function () {
    var inp = this, list = [].slice.call(inp.files), m = $('dropMsg'), lab = $('dropLab').firstChild, tell = function (t, bad) { m.textContent = t; m.hidden = !t; m.classList.toggle('fine', !bad); };
    if (!list.length || dropping) return; if (list.some(function (f) { return f.size > MAX; })) { inp.value = ''; tell('One of those is too big to send here. Try a shorter video.', true); return; }
    dropping = true; inp.disabled = true; tell('');
    try {
      var up = (await import('https://esm.sh/@vercel/blob@2.9.0/client')).upload, urls = [];
      for (var i = 0; i < list.length; i++) { lab.data = 'Sending ' + (i + 1) + ' of ' + list.length + '…'; urls.push((await up(FOLDER + list[i].name.replace(/[^\w.\-]+/g, '_'), list[i], { access: 'public', handleUploadUrl: '/api/upload', clientPayload: JSON.stringify({ code: CODE }), multipart: list[i].size > 2e7 })).url); }
      await quick($('dropWhat').value.trim() || 'Photos to use any time', 'Photo drop', urls); $('dropWhat').value = ''; tell(list.length === 1 ? 'Got it, thanks.' : 'Got all ' + list.length + ', thanks.');
    } catch (e) { tell('That didn’t send. Check your signal and try again.', true); }
    dropping = false; inp.disabled = false; inp.value = ''; lab.data = 'Choose photos or video';
  };

  var ASKS = [], STEP = { got: 'Got it', working: 'Working on it', booked: 'Booked in', done: 'Done' };
  function asks() {
    var list = ASKS.filter(function (r) { return r.type !== 'Wants to know more' && (!C.shops || r.shop === tab); }).slice(0, 6), ul = $('asks'); ul.textContent = ''; $('asksBox').hidden = !list.length;
    list.forEach(function (r) {
      var li = el('li'), t = el('span', '', ''), k = ['got', 'working', 'booked'].indexOf(r.status), bar = el('div', 'track');
      t.append(el('b', '', r.what), 'Sent ' + new Date(r.at).toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', ''));
      li.append(t, el('em', 's-' + r.status, r.type === 'Photo drop' && r.status === 'got' ? 'Got them' : STEP[r.status] || STEP.got));
      if (r.type !== 'Photo drop') { for (var i = 0; i < 3; i++) bar.append(el('i', r.status === 'done' || i <= k ? 'on' : '')); li.append(bar); }
      if (r.reply) { var q = el('p', '', r.reply); q.prepend(el('b', '', 'Luke: ')); li.append(q); }
      ul.append(li);
    });
  }
  function load() {
    return fetch('/api/content-answer?code=' + CODE + (TEST ? '&test=1' : '')).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { ANS = Object.assign({}, j.answers); ASKS = j.requests || []; if (step === 0 && !$('sheet').open) home(); }).catch(function () {});
  }

  // Things we need that aren't a post: a video, photos, an answer. Set in hub.json as asks.
  function todo(h) {
    return (h.asks || []).map(function (a) {
      var t = today(), late = a.due < t;
      return { id: 'ask-' + a.id, ask: true, date: late ? t : a.due, due: a.due, late: late, title: a.what, text: a.detail || '', status: 'need', need: a.what, send: !!a.send, yes: a.yes, kind: 'Ask' };
    }).filter(function (p) { return waiting(p); }).sort(function (a, b) { return a.due < b.due ? -1 : 1; });
  }
  // One tap for every post waiting on an OK.
  async function okAll(list, b) {
    b.disabled = true; b.textContent = 'Sending…'; var bad = 0;
    for (var i = 0; i < list.length; i++) {
      var p = list[i], d = { code: CODE, name: C.name, id: p.id, answer: 'ok', note: '', files: [] }; if (TEST) d.test = true;
      try { var r = await fetch('/api/content-answer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) }); if (!r.ok) throw 0; var j = await r.json(); ANS[p.id] = { a: 'ok', at: j.at || Date.now() }; } catch (e) { bad++; }
    }
    if (bad) { b.disabled = false; b.textContent = bad === list.length ? 'Didn’t send, try again' : 'Some didn’t send, try again'; } else home();
  }
  // Clients who aren't on social get their ads on the first screen instead of a post calendar.
  function social(h) {
    var off = h.social === false, f = $('form'), box = $('adsHome');
    f.classList.toggle('nosocial', off); HEAD.home = off ? 'Your ads' : 'Latitude Hub'; if (pane === 'home' && step === 0) $('title').textContent = HEAD.home;
    var cal = document.querySelector('[data-go=home]'); if (cal) cal.lastChild.data = off ? 'Ads' : 'Calendar';
    if (!off) { if (box) box.hidden = true; return; }
    if (!box) { box = el('div'); box.id = 'adsHome'; $('needBox').after(box); }
    box.hidden = false; box.textContent = '';
    if (h.ads) ads(box, h.ads, true); else { var e = el('div', 'empty'); e.append(el('b', '', 'Your ad numbers are coming'), 'They’ll show here once the first week is in.'); box.append(e); }
  }
  function home() {
    hub(); asks();
    var all = CAL.posts.filter(mine), view = function (p) { return function () { post(all, all.indexOf(p)); }; };
    var tabs = $('tabs'); tabs.hidden = !C.shops; tabs.textContent = '';
    if (C.shops) Object.keys(C.shops).forEach(function (s) { var b = el('button', '', s); b.type = 'button'; b.setAttribute('aria-pressed', s === tab); b.onclick = function () { tab = s; home(); go2(pane); }; tabs.append(b); });

    var coming = all.filter(function (p) { return (p.end || p.date) >= today() && state(p) !== 'posted'; }), first = coming[0], up = $('nextUp');
    up.hidden = !first; $('none').hidden = !!first || !CAL.updated; up.textContent = '';
    if (first) { var cap = el('span', 'cap'); cap.append(el('span', '', 'Next up: ' + stamp(first)), el('b', '', first.title)); if (first.img) { up.append(shot(first)); if (video(first)) up.append(el('u', 'play')); else if (first.media) up.append(el('u', 'many', first.media.length + ' slides')); } up.append(cap); up.onclick = view(first); }

    var ul = $('needs'), ok = coming.filter(function (p) { return p.status === 'ok' && waiting(p); }), need = coming.filter(function (p) { return p.status === 'need' && waiting(p); }); ul.textContent = '';
    var ask = function (t, sub, fn, p) { var li = el('li'), b = el('button', 'go'), s = el('span', '', t); b.type = 'button'; s.append(el('small', '', sub)); if (p && p.img) { var th = el('i', 'th'); th.append(shot(p)); b.append(th); } else if (p) { var ic = el('i', 'th ic'); ic.append(icon(p.send ? 'cam' : 'chat')); b.append(ic); } b.append(s); b.onclick = fn; li.append(b); ul.append(li); };
    if (ok.length) ask('Your OK on ' + (ok.length === 1 ? 'one post' : ok.length + ' posts'), 'First one ' + short(ok[0].date), view(ok[0]), ok[0]);
    if (ok.length > 1) { var li = el('li', 'all'), b = el('button', 'btn line', 'Happy with all ' + ok.length); b.type = 'button'; b.onclick = function () { okAll(ok, b); }; li.append(b); ul.append(li); }
    need.forEach(function (p) { ask(p.need, short(p.date), view(p), p); });
    var jobs = todo(HUB[C.shops ? tab : C.name] || {});
    jobs.forEach(function (p) { ask(p.title, p.late ? 'Was due ' + short(p.due) : 'By ' + short(p.due), function () { post(jobs, jobs.indexOf(p)); }, p); });
    $('needBox').hidden = !ul.children.length;
    social(HUB[C.shops ? tab : C.name] || {});

    var months = all.map(function (p) { return p.date.slice(0, 7); }).concat(today().slice(0, 7)).sort();
    if (month < months[0]) month = months[0]; if (month > months[months.length - 1]) month = months[months.length - 1];
    var y = +month.slice(0, 4), m = +month.slice(5) - 1, list = all.filter(function (p) { return p.date.slice(0, 7) === month; });
    $('mName').textContent = new Date(y, m, 1).toLocaleDateString('en-AU', { month: 'long', year: 'numeric' });
    $('mPrev').disabled = month <= months[0]; $('mNext').disabled = month >= months[months.length - 1]; $('mPrev').parentNode.hidden = months[0] === months[months.length - 1];
    var go = function (n) { return function () { var d = new Date(y, m + n, 1); month = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); home(); }; };
    $('mPrev').onclick = go(-1); $('mNext').onclick = go(1);
    var grid = $('grid'), flag = false; grid.textContent = ''; ['M', 'T', 'W', 'T', 'F', 'S', 'S'].forEach(function (d) { grid.append(el('b', '', d)); });
    for (var i = (new Date(y, m, 1).getDay() + 6) % 7; i > 0; i--) grid.append(el('span', 'day blank'));
    for (var day = 1, n = new Date(y, m + 1, 0).getDate(); day <= n; day++) (function (v) {
      var on = list.filter(function (p) { return p.date === v; }), c;
      if (on.length) {
        var wait = on.filter(waiting)[0], face = on.filter(function (p) { return p.img; })[0];
        if (wait) flag = true;
        c = el('button', 'day on ' + state(wait || on[0])); c.type = 'button'; c.setAttribute('aria-label', nice(v) + ': ' + on.map(function (p) { return p.title; }).join(', '));
        c.append(face ? shot(face) : el('i', '', on[0].kind || 'Post')); if (on.some(video)) c.append(el('u', 'play')); c.onclick = view(on[0]);
      } else c = el('span', 'day');
      c.append(el('em', '', day)); if (v === today()) c.classList.add('now'); grid.append(c);
    })(month + '-' + ('0' + day).slice(-2));
    var key = $('key'); key.textContent = ''; if (flag) key.append(el('li', '', 'Waiting on you')); if (month === today().slice(0, 7)) key.append(el('li', 'k2', 'Today'));

    var box = $('ideas'), ideas = CAL.ideas.filter(mine); box.textContent = ''; $('ideasBox').hidden = !ideas.length;
    ideas.forEach(function (x) { row(box, x.title, x.ask, 'Use it', function () { use(x); }); });
    $('upd').textContent = CAL.updated ? 'Last updated ' + nice(CAL.updated) + '.' : '';
  }

  function draw() {
    if (at() === 'what') {
      var ask = ASK[S.why] || ASK['Something else'];
      if (TRADE) TITLE.what = $('title').textContent = ask[0];
      $('whatLabel').textContent = TRADE ? 'In a few words' : S.shop === GL ? (S.items.length ? 'Add another' : 'Search the shop, or just type it') : 'Type it in';
      $('what').placeholder = TRADE ? ask[1] || '' : S.shop === GL ? 'Avanti barware' : 'Netball medals';
      $('priceBox').hidden = TRADE && !job() && S.why !== 'An offer' && S.why !== 'A service';
      $('priceLabel').firstChild.data = (TRADE && job() ? 'Suburb' : 'Price or deal') + ' ';
      $('priceOpt').textContent = TRADE && job() ? 'just the suburb, no address' : 'if there is one';
      $('price').placeholder = TRADE ? (job() ? 'Caringbah' : '') : S.shop === GL ? 'From $14.95' : '$12 each';
      var ul = $('picked'); ul.textContent = '';
      S.items.forEach(function (p, i) { var li = el('li'); li.append(pic(p), title(p), rm(function () { S.items.splice(i, 1); save(); draw(); }, p.title)); ul.append(li); });
    }
    if (at() === 'why') { chips($('why'), (TRADE ? KIND : WHY[S.shop]).map(function (w) { return [w, w]; }), S.why, function (v) { if (TRADE && S.why !== v) S.price = $('price').value = ''; S.why = v; if (v !== 'On sale') S.ends = $('ends').value = ''; return v !== 'On sale'; }); $('endsBox').hidden = S.why !== 'On sale'; }
    if (at() === 'when') { chips($('when'), WHEN, S.when, function (v) { S.when = v; return v !== 'date'; }); $('dateBox').hidden = S.when !== 'date'; }
    if (at() === 'photos') drawFiles();
  }
  function chips(box, list, cur, pick) {
    box.textContent = '';
    list.forEach(function (o) {
      var b = el('button', 'opt', o[1]); b.type = 'button'; b.setAttribute('aria-pressed', o[0] === cur);
      b.onclick = function () { var go = pick(o[0]); save(); draw(); say(''); if (go) setTimeout(function () { show(step + 1, true); }, 180); else { var d = box.parentNode.querySelector('.sub'); d.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
      box.append(b);
    });
  }
  function pic(p) { if (!p.image) return el('span', 'pic v', ''); var i = el('img', 'pic'); i.alt = ''; i.loading = 'lazy'; i.src = p.image + '?width=168'; return i; }
  function title(p) { var t = el('span', 't', p.title); t.append(el('span', '', money(p.price) + (p.available === false ? ', sold out online' : ''))); return t; }
  function rm(fn, name) { var b = el('button', 'rm', 'Remove'); b.type = 'button'; b.setAttribute('aria-label', 'Remove ' + name); b.onclick = fn; return b; }

  /* Shop search */
  var timer, seq = 0;
  function search(q) {
    var my = ++seq, hint = $('hint');
    fetch('/api/gl-products?q=' + encodeURIComponent(q)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      if (my !== seq) return;
      var have = S.items.map(function (p) { return p.url; }), ul = $('hits'); ul.textContent = '';
      j.products.filter(function (p) { return have.indexOf(p.url) < 0; }).forEach(function (p) {
        var li = el('li'), b = el('button'); b.type = 'button'; b.append(pic(p), title(p), el('span', 'plus', 'Add'));
        b.onclick = function () { S.items.push(p); S.what = $('what').value = ''; seq++; ul.textContent = ''; hint.hidden = true; say(''); save(); draw(); scrollTo(0, 0); };
        li.append(b); ul.append(li);
      });
      hint.hidden = !q; hint.textContent = j.products.length ? 'Tap one to add it, or press Next to keep what you typed.' : 'Not on the website. That’s fine, press Next.';
    }).catch(function () { if (my === seq) { $('hits').textContent = ''; hint.hidden = true; } });
  }
  $('what').addEventListener('input', function () {
    S.what = this.value; save(); say(''); clearTimeout(timer); seq++;
    if (S.shop !== GL || S.what.trim().length < 2) { $('hits').textContent = ''; $('hint').hidden = true; return; }
    timer = setTimeout(function () { search(S.what.trim()); }, 250);
  });
  ['price', 'ends', 'date', 'note'].forEach(function (k) { $(k).value = S[k]; $(k).addEventListener('input', function () { S[k] = this.value; save(); say(''); }); });
  $('what').value = S.what; $('later').checked = S.later;
  $('later').onchange = function () { S.later = this.checked; save(); };
  $('date').min = $('ends').min = today();
  document.querySelectorAll('.shop').forEach(function (b) { b.onclick = function () { if (S.shop && S.shop !== b.dataset.shop) { S.items = []; S.why = ''; S.what = $('what').value = ''; $('hits').textContent = ''; $('hint').hidden = true; } S.shop = b.dataset.shop; save(); show(2, true); }; });

  /* Photos */
  function drawFiles() {
    var ul = $('list'); ul.textContent = '';
    files.forEach(function (x, i) {
      var li = el('li'), t;
      if (/^image\//.test(x.f.type) && !/hei[cf]/i.test(x.f.type)) { t = el('img', 'pic'); t.alt = ''; t.src = x.src = x.src || URL.createObjectURL(x.f); }
      else t = el('span', 'pic v', /^video\//.test(x.f.type) ? 'Video' : 'Photo');
      x.el = el('span', 't' + (x.bad ? ' bad' : ''), x.bad ? 'Didn’t send' : x.url ? 'Ready' : /^video\//.test(x.f.type) ? 'Video ' + (i + 1) : 'Photo ' + (i + 1));
      li.append(t, x.el); if (!busy) li.append(rm(function () { files.splice(i, 1); drawFiles(); }, 'file ' + (i + 1))); ul.append(li);
    });
    $('laterRow').hidden = files.length > 0 || !C.group; $('addTxt').textContent = files.length ? 'Add more' : 'Add photos or video';
  }
  $('files').addEventListener('change', function () {
    var big = false; [].forEach.call(this.files, function (f) { if (f.size > MAX) big = true; else files.push({ f: f }); });
    this.value = ''; $('skip').hidden = true; if (!busy) $('next').textContent = 'Send';
    say(big ? 'That video is too big to send here. ' + (C.group ? 'Put it in the WhatsApp group instead.' : 'Send it to Luke another way.') : ''); drawFiles();
  });

  $('form').addEventListener('submit', function (e) {
    e.preventDefault(); if (busy) return;
    if (step === 0) show(1, true);
    else if (at() === 'what') { if (!thing()) { say(S.shop === GL ? 'Pick a product or type what it is.' : 'Type what it is.'); return; } document.activeElement.blur(); show(step + 1, true); }
    else if (at() === 'why') { if (!S.why) { say('Pick the closest one.'); return; } show(step + 1, true); }
    else if (at() === 'when') {
      if (!S.when) { say('Pick when it should go out.'); return; }
      if (S.when === 'date' && !S.date) { say('Pick the day.'); return; }
      if (S.when === 'date' && S.date < today()) { say('That day has already been. Pick another one.'); return; }
      show(step + 1, true);
    } else if (at() === 'photos') send(false);
  });
  $('skip').onclick = function () { send(true); };
  function lock(on, label) { busy = on; $('next').disabled = on; $('next').textContent = label || 'Send'; $('back').hidden = on; drawFiles(); }

  async function send(without) {
    if (busy) return; say(''); $('skip').hidden = true;
    var todo = without ? [] : files.filter(function (x) { return !x.url; });
    lock(true, 'Sending…');
    if (todo.length) {
      var up; try { up = (await import('https://esm.sh/@vercel/blob@2.9.0/client')).upload; } catch (e) { up = null; }
      for (var i = 0; i < todo.length; i++) {
        var x = todo[i]; x.bad = false; $('next').textContent = 'Sending ' + (i + 1) + ' of ' + todo.length + '…';
        try {
          if (!up) throw 0;
          x.url = (await up(FOLDER + x.f.name.replace(/[^\w.\-]+/g, '_'), x.f, {
            access: 'public', handleUploadUrl: '/api/upload', clientPayload: JSON.stringify({ code: CODE }), multipart: x.f.size > 2e7,
            onUploadProgress: function (e) { x.el.textContent = Math.round(e.percentage) + '%'; }
          })).url;
        } catch (e) { x.bad = true; }
        drawFiles();
      }
      var bad = files.filter(function (x) { return x.bad; }).length;
      if (bad) { lock(false, 'Try again'); $('skip').hidden = false; say((bad === 1 ? 'One file' : bad + ' files') + ' didn’t send. Check your signal and try again.'); return; }
    }
    var urls = files.filter(function (x) { return x.url; }).map(function (x) { return x.url; }), missed = files.length > urls.length;
    var d = { code: CODE, shop: S.shop, what: thing().slice(0, 300), products: S.items, trade: TRADE, job: TRADE && job(), why: S.why, price: S.price, when: S.when, date: S.date, ends: S.ends, note: S.note, files: urls, media: missed ? 'Some didn’t upload, ask for them' : S.later && !files.length ? 'Coming in the WhatsApp group' : 'None sent' };
    if (TEST) d.test = true;
    try {
      var r = await fetch('/api/content-request', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(d) });
      if (!r.ok) throw 0; var got = await r.json(); if (got.emailed === false) await backup(d).catch(function () {});
    } catch (e0) { try { await backup(d); } catch (e) { lock(false, 'Try again'); say('That didn’t send. Your answers are still here. Check your signal and try again.'); return; } }
    lock(false); finish(d, urls.length, missed);
  }
  // If our own email fails, send it through Formspree like the other upload pages.
  async function backup(d) {
    var fd = new FormData(); fd.append('_subject', (TEST ? 'TEST ' : '') + d.shop + (TRADE ? ': post ' : ': push ') + d.what);
    [['Shop', d.shop], ['Push', d.what], ['Products', d.products.map(function (p) { return p.url; }).join('\n')], [TRADE ? 'Type' : 'Why', d.why], [d.job ? 'Suburb' : 'Price or deal', d.price], ['When', whenTxt(d)], ['Ends', d.ends && nice(d.ends)], ['Photos', d.files.join('\n') || d.media], ['Also', d.note]].forEach(function (r) { if (r[1]) fd.append(r[0], r[1]); });
    var r = await fetch('https://formspree.io/f/mjglroqj', { method: 'POST', body: fd, headers: { Accept: 'application/json' } });
    if (!r.ok) throw 0;
  }
  function finish(d, n, missed) {
    // Phones can hand the real photos to WhatsApp with the message. Anything else gets links to them.
    var raw = files.map(function (x) { return x.f; }), share = null;
    try { if (raw.length && navigator.canShare && navigator.canShare({ files: raw })) share = raw; } catch (e) {}
    var later = !share && (missed || (S.later && !n));
    var photos = share ? share.length + ' attached' : later ? 'I’ll put them in here' : n ? '' : 'None';
    var write = function (photos, links) {
      var lines = [(TRADE ? '*Post request: ' : '*Push request: ') + d.shop + '*', d.what];
      [[TRADE ? 'Type' : 'Why', d.why], [d.job ? 'Suburb' : 'Price', d.price], ['When', whenTxt(d)], ['Ends', d.ends && nice(d.ends)], ['Photos', photos], ['Also', d.note.trim()]].forEach(function (r) { if (r[1]) lines.push(r[0] + ': ' + r[1]); });
      d.products.slice(0, 5).forEach(function (p) { lines.push(p.url); });
      if (links && d.files.length) lines.push('Photos and video:', d.files.join('\n'));
      return lines.join('\n');
    };
    var wa = $('wa'), group = (TRADE ? 'Latitude' : d.shop === GL ? 'Gymea Lily' : 'SportsGift') + ' group';
    wa.href = 'https://wa.me/?text=' + encodeURIComponent(write(photos, !share));
    $('words').href = 'https://wa.me/?text=' + encodeURIComponent(write('', false)); $('wordsRow').hidden = true;
    wa.onclick = share ? function (e) {
      e.preventDefault();
      navigator.share({ files: share, text: write(photos, false) }).then(function () { $('wordsRow').hidden = false; }, function (err) {
        // Closed the share menu: leave everything as it was. Any other problem: send the message with links.
        if (err && err.name === 'AbortError') return;
        wa.onclick = null; wa.href = 'https://wa.me/?text=' + encodeURIComponent(write('', true)); $('doneTxt').textContent = 'The photos wouldn’t attach. Tap the button again to send links to them instead.';
      });
    } : null;
    $('doneTxt').textContent = !C.group ? (missed ? 'Some photos didn’t send. Text those to Luke.' : 'He’ll sort the words and the design.') : (share ? 'Tap the button, choose WhatsApp, then the ' + group + '. Your message and photos go together.' : 'WhatsApp opens with the message written. Choose the ' + group + ' and press send.') + (later ? ' Then add your photos.' : '');
    var dl = $('sum'); dl.textContent = '';
    [[TRADE ? 'Post' : 'Push', d.what], [d.job ? 'Suburb' : 'Price', d.price], [TRADE ? 'Type' : 'Why', d.why], ['When', whenTxt(d)], ['Ends', d.ends && nice(d.ends)], ['Photos', n ? n + ' sent' : '']].forEach(function (r) { if (!r[1]) return; var w = el('div'); w.append(el('dt', '', r[0]), el('dd', '', r[1])); dl.append(w); });
    try { localStorage.removeItem(KEY); } catch (e) {}
    load(); show(LAST + 1, true); var old = document.querySelector('[data-step=done] .tick'); if (old) old.remove(); document.querySelector('[data-step=done]').prepend(tick());
  }
  $('again').onclick = function () { reset(); history.pushState({ n: 0 }, ''); };
  $('later').checked = S.later && !!C.group; $('again').textContent = TRADE ? 'Send another one' : 'Push something else';
  history.replaceState({ n: 0 }, ''); show(0);
  fetch('/request/' + CODE + '/calendar.json').then(function (r) { return r.json(); }).then(function (j) { CAL = j; if (step === 0) { home(); enter(); } }).catch(function () {});
  fetch('/request/' + CODE + '/hub.json').then(function (r) { return r.json(); }).then(function (j) { HUB = j; if (step === 0) { home(); enter(); } }).catch(function () {});
  load(); addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') load(); });
})();
