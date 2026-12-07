/* On any Formspree form submit: instant auto-reply to the customer and a new-lead alert to Luke. */
document.addEventListener('submit', function (e) {
  var f = e.target;
  if (!f || !f.action || f.action.indexOf('formspree.io') === -1) return;
  try {
    var d = {};
    new FormData(f).forEach(function (v, k) { if (typeof v === 'string' && k.charAt(0) !== '_') d[k] = v.slice(0, 1000); });
    d._gotcha = (f.querySelector('[name="_gotcha"]') || {}).value || '';
    d._page = location.pathname;
    if (!d.email && !d.phone) return;
    var body = JSON.stringify(d);
    if (navigator.sendBeacon) navigator.sendBeacon('/api/autoreply', new Blob([body], { type: 'application/json' }));
    else fetch('/api/autoreply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body, keepalive: true });
  } catch (_) {}
}, true);
