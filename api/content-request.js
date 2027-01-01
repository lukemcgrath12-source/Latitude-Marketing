// Emails Luke a content request from a client's page (/request/<code>).
// Photos and videos are uploaded first through /api/upload, so this only receives their links.
// Needs RESEND_API_KEY in Vercel env vars.
const { CLIENTS, has, add } = require('./_hub');
const WHEN = { asap: 'As soon as possible', week: 'Some time this week', luke: 'Luke to pick the day' };
const esc = (v) => String(v || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cut = (v, n) => String(v || '').trim().slice(0, n);
const day = (v) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return '';
  const d = new Date(v + 'T00:00:00Z');
  return isNaN(d) ? '' : d.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
};
const okFile = (u) => {
  try { const x = new URL(u); return x.protocol === 'https:' && /\.public\.blob\.vercel-storage\.com$/.test(x.hostname) && x.pathname.startsWith('/uploads/requests/'); } catch (_) { return false; }
};

const okProduct = (p) => p && /^https:\/\/thegymealily\.com\.au\/products\/[a-z0-9\-]+$/.test(p.url || '');
const okImage = (u) => /^https:\/\/cdn\.shopify\.com\/[\w\-./%]+$/.test(u || '');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (_) { b = {}; } }
  b = b || {};
  const what = cut(b.what, 300);
  if (!has(b.code) || !CLIENTS[b.code].names.includes(b.shop) || !what) return res.status(400).json({ error: 'Something is missing' });

  const when = b.when === 'date' ? day(b.date) : WHEN[b.when];
  if (!when) return res.status(400).json({ error: 'Pick when it should go out' });
  const files = (Array.isArray(b.files) ? b.files : []).filter(okFile).slice(0, 40);
  const products = (Array.isArray(b.products) ? b.products : []).filter(okProduct).slice(0, 12);
  const rows = [
    [b.trade ? 'Post' : 'Push', what], [b.trade ? 'Type' : 'Why', cut(b.why, 60)], [b.job ? 'Suburb' : 'Price or deal', cut(b.price, 200)], ['When', when],
    ['Ends', day(b.ends)], ['Photos', files.length ? `${files.length} below${/^Some/.test(b.media || '') ? '. ' + cut(b.media, 80) : ''}` : cut(b.media, 80)], ['Also', cut(b.note, 2000)],
  ].filter((r) => r[1]);

  const name = (u) => decodeURIComponent(new URL(u).pathname.split('/').pop());
  const thumbs = files.map((u) => /\.(jpe?g|png|webp|gif)$/i.test(new URL(u).pathname)
    ? `<a href="${esc(u)}"><img src="${esc(u)}" width="240" alt="" style="display:block;width:240px;max-width:100%;border-radius:10px;border:0;margin:0 0 10px;"></a>`
    : `<p style="margin:0 0 10px;font:15px Arial;"><a href="${esc(u)}" style="color:#547EBC;">${esc(name(u))}</a></p>`).join('');
  const items = products.map((p) => `<table style="border-collapse:collapse;margin:0 0 10px;"><tr>${okImage(p.image) ? `<td style="padding:0 12px 0 0;"><img src="${esc(p.image)}?width=128" width="64" alt="" style="display:block;width:64px;border-radius:8px;border:0;"></td>` : ''}<td style="font:15px/1.4 Arial;color:#0E243F;"><a href="${esc(p.url)}" style="color:#0E243F;font-weight:700;">${esc(cut(p.title, 160))}</a><br>${p.price ? '$' + esc(cut(p.price, 12)) : ''}${p.available === false ? ' (sold out online)' : ''}</td></tr></table>`).join('');
  const html = `<div style="background:#F3F3F4;padding:20px 12px;"><div style="max-width:560px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;">
<div style="background:#0E243F;padding:18px 24px;color:#fff;font:700 17px Arial;">${esc(b.shop)}</div>
<div style="padding:22px 24px;"><table style="border-collapse:collapse;width:100%;margin-bottom:16px;">${rows.map(([k, v]) => `<tr><td style="padding:8px 14px 8px 0;font:600 13px Arial;color:#5b6577;vertical-align:top;white-space:nowrap;">${k}</td><td style="padding:8px 0;font:16px/1.5 Arial;color:#0E243F;">${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>${items}${thumbs}</div></div></div>`;
  const text = [b.shop, ...rows.map(([k, v]) => `${k}: ${v}`), ...products.map((p) => p.url), ...files].join('\n');

  // Keep a copy, so they can see where it's up to. If this fails the email still goes.
  let saved = false;
  try {
    await add(b.code, b.test === true, { kind: 'request', shop: b.shop, what, type: cut(b.why, 60), when, suburb: b.job ? cut(b.price, 200) : undefined, price: b.job ? undefined : cut(b.price, 200) || undefined, note: cut(b.note, 2000) || undefined, files, links: products.map((p) => p.url) });
    saved = true;
  } catch (e) { console.error('content-request save', e && e.message); }

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Content requests <leads@latitudemarketing.au>', to: ['info@latitudemarketing.au'],
        subject: `${b.test === true ? 'TEST ' : ''}${b.shop}${b.trade ? ': post' : ': push'} ${what.replace(/\s+/g, ' ')}`.slice(0, 120), html, text,
      }),
    });
    if (!r.ok) { console.error('content-request', r.status, (await r.text()).slice(0, 300)); return res.status(saved ? 200 : 502).json(saved ? { ok: true, emailed: false } : { error: 'Email did not send' }); }
    return res.status(200).json({ ok: true, emailed: true });
  } catch (e) {
    console.error('content-request', e && e.message);
    return res.status(saved ? 200 : 502).json(saved ? { ok: true, emailed: false } : { error: 'Email did not send' });
  }
};
