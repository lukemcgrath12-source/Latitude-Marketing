/* Fires the instant auto-reply email when any Formspree form on the site is submitted. */
document.addEventListener('submit', function (e) {
  var f = e.target;
  if (!f || !f.action || f.action.indexOf('formspree.io') === -1) return;
  try {
    var d = {};
    new FormData(f).forEach(function (v, k) { if (typeof v === 'string') d[k] = v; });
    if (!d.email) return;
    var body = JSON.stringify({ name: d.name || '', email: d.email, _gotcha: d._gotcha || '' });
    if (navigator.sendBeacon) navigator.sendBeacon('/api/autoreply', new Blob([body], { type: 'application/json' }));
    else fetch('/api/autoreply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true });
  } catch (_) {}
}, true);
