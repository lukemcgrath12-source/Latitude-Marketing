// Shared by every /request/<code> page. Each page sets window.REQUEST first.
(function () {
  var C = window.REQUEST, CODE = C.code, FOLDER = 'uploads/requests/' + CODE + '/', KEY = 'content-request-' + CODE, MAX = 200 * 1024 * 1024;
  var STEPS = C.shops ? ['shop', 'what', 'why', 'when', 'photos'] : ['why', 'what', 'when', 'photos'], LAST = STEPS.length;
  var GL = 'The Gymea Lily', SG = 'SportsGift Trophies', TRADE = !C.shops, TEST = /[?&]test=1/.test(location.search);
  var WHY = {}; WHY[GL] = ['Lots of stock', 'New in', 'On sale', 'Selling well', 'Event or occasion', 'Shop hours'];
  WHY[SG] = ['Season coming up', 'New in', 'On sale', 'Job we’re proud of', 'Lots of stock', 'Shop hours'];
  var KIND = ['A finished job', 'A job in progress', 'An offer', 'A service', 'A tip for customers', 'The team', 'Something else'];
  var ASK = { 'A finished job': ['What was the job?', C.eg], 'A job in progress': ['What’s the job?', C.eg], 'An offer': ['What’s the offer?', 'What people get'], 'A service': ['Which service?', C.eg], 'A tip for customers': ['What’s the tip?', 'Something you tell customers all the time'], 'The team': ['What’s the news?', 'New apprentice started'], 'Something else': ['What is it?', ''] };
  var TITLE = { shop: 'What do you want to push?', what: 'What do you want to push?', why: TRADE ? 'What do you want to post?' : 'Why now?', when: 'When should it go out?', photos: 'Got photos or a video?' };
  var WHEN = [['asap', 'As soon as possible'], ['week', 'This week'], ['date', 'Pick a day'], ['luke', 'Luke can pick']];
  var $ = function (id) { return document.getElementById(id); };
  var el = function (tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  var step = 1, busy = false, files = [], sentData = null;
  var fresh = function () { return { shop: C.shops ? '' : C.name, items: [], what: '', price: '', why: '', ends: '', when: '', date: '', note: '', later: false }; };
  var S = fresh();
  try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  if (TRADE) S.shop = C.name;
  function at() { return STEPS[step - 1] || 'done'; }
  function job() { return S.why === 'A finished job' || S.why === 'A job in progress'; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function today() { var d = new Date(); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); }
  function nice(v) { return new Date(v + 'T00:00:00').toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' }); }
  function say(t) { $('msg').textContent = t || ''; $('msg').hidden = !t; }
  function money(p) { return p ? '$' + String(p).replace(/\.00$/, '') : ''; }
  function thing() { return S.items.map(function (p) { return p.title; }).concat(S.what.trim() || []).join(', '); }
  function whenTxt(d) { return d.when === 'date' ? nice(d.date) : WHEN.filter(function (w) { return w[0] === d.when; }).map(function (w) { return w[1]; })[0]; }

  /* Screens. The phone's own back button works too. */
  function show(n, push) {
    step = n; say('');
    document.querySelectorAll('[data-step]').forEach(function (s) { s.hidden = s.dataset.step !== at(); });
    var logo = TRADE ? C.logo : n > 1 && C.shops[S.shop]; $('chip').hidden = !logo; if (logo) { $('chipImg').src = logo; $('chipImg').alt = S.shop; }
    $('title').textContent = TITLE[at()] || (C.group ? 'One more tap to send it' : 'Done. Luke’s got it.');
    $('back').hidden = n === 1 || n > LAST; $('count').textContent = n > LAST ? '' : n + ' of ' + LAST;
    $('bar').hidden = n > LAST; $('fill').style.width = (n - 1) / LAST * 100 + '%';
    $('foot').hidden = n === 1 && !TRADE || TRADE && at() === 'why'; $('next').hidden = n > LAST; $('skip').hidden = true;
    $('wa').hidden = n <= LAST || !C.group; $('again').hidden = n <= LAST;
    $('next').textContent = n === LAST ? 'Send' : 'Next';
    draw(); scrollTo(0, 0);
    if (push) { history.pushState({ n: n }, ''); $('title').focus({ preventScroll: true }); }
  }
  addEventListener('popstate', function (e) {
    if (busy) { history.pushState({ n: step }, ''); return; }
    var n = e.state && e.state.n || 1;
    if (step > LAST) { reset(); return; }
    show(S.shop ? Math.min(n, LAST) : 1);
  });
  $('back').onclick = function () { if (!busy) history.back(); };
  function reset() { S = fresh(); files = []; sentData = null; try { localStorage.removeItem(KEY); } catch (e) {} ['what', 'price', 'ends', 'date', 'note'].forEach(function (k) { $(k).value = ''; }); $('later').checked = false; $('hits').textContent = ''; $('hint').hidden = true; show(1); }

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
    if (at() === 'what') { if (!thing()) { say(S.shop === GL ? 'Pick a product or type what it is.' : 'Type what it is.'); return; } document.activeElement.blur(); show(step + 1, true); }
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
      if (!r.ok) throw 0;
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
    show(LAST + 1, true);
  }
  $('again').onclick = function () { reset(); history.pushState({ n: 1 }, ''); };
  $('later').checked = S.later && !!C.group; $('again').textContent = TRADE ? 'Send another one' : 'Push something else';
  history.replaceState({ n: 1 }, ''); show(1);
})();
