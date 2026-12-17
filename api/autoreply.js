// Sends an instant "thanks, got your message" email to anyone who submits a
// form on latitudemarketing.au. Runs alongside Formspree (which still emails
// info@ with the enquiry). Needs RESEND_API_KEY in Vercel env vars.
const recent = new Map();

const okOrigin = (h) => /(^|\.)latitudemarketing\.au$/i.test(h || '') || /latitude-marketing.*\.vercel\.app$/i.test(h || '');

function buildHtml(first, order) {
  const B = 'https://www.latitudemarketing.au';
  const cell = (img, name, url) => `<td width="33%" valign="top" style="padding:0 6px;"><a href="${B}${url}" style="text-decoration:none;color:#0E243F;"><img src="${B}/email/${img}" width="160" alt="${name}" style="display:block;width:100%;max-width:160px;height:auto;border-radius:10px;border:0;"><div style="font:600 12px/1.4 Arial,Helvetica,sans-serif;color:#0E243F;padding-top:8px;">${name}</div></a></td>`;
  const step = (n, t, d) => `<tr><td width="40" valign="top" style="padding:0 0 18px;"><div style="width:30px;height:30px;border-radius:15px;background:#547EBC;color:#ffffff;font:700 14px/30px Arial,Helvetica,sans-serif;text-align:center;">${n}</div></td><td valign="top" style="padding:3px 0 18px 10px;font:15px/1.5 Arial,Helvetica,sans-serif;color:#3d4a5e;"><strong style="color:#0E243F;">${t}</strong><br>${d}</td></tr>`;
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#F3F3F4;">
<div style="display:none;max-height:0;overflow:hidden;">${order ? 'Order received. Here\'s what happens next.' : 'Got your message. Here\'s what happens next.'}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F3F4;"><tr><td align="center" style="padding:28px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:16px;overflow:hidden;">
<tr><td style="background:#0E243F;padding:30px 36px 28px;"><img src="${B}/email/logo-white.png" width="150" alt="Latitude Marketing" style="display:block;border:0;"></td></tr>
<tr><td style="padding:40px 36px 8px;">
<div style="font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.14em;color:#547EBC;">${order ? 'ORDER RECEIVED' : 'MESSAGE RECEIVED'}</div>
<h1 style="margin:14px 0 18px;font:700 30px/1.2 Georgia,'Times New Roman',serif;color:#0E243F;">${order ? (first ? `You're in, ${first}.` : "You're in.") + '<br>' + esc(order) : (first ? `Thanks, ${first}.` : 'Thanks for reaching out.') + "<br>I'll be in touch within 24 hours."}</h1>
<p style="margin:0 0 26px;font:16px/1.6 Arial,Helvetica,sans-serif;color:#3d4a5e;">${order ? "I've got your order. I'll confirm the details and send your Square invoice within one business day. Nothing is charged until you pay it." : "I've got your enquiry and I'll take a look at your business online before I reply. You'll hear from me personally, not a sales team."}</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:10px;background:#0E243F;"><a href="https://calendar.app.google/sny8ZdgEvymqWDHA6" style="display:inline-block;padding:15px 28px;font:700 15px Arial,Helvetica,sans-serif;color:#ffffff;text-decoration:none;border-radius:10px;">${order ? 'Book a kick-off call' : 'Book a 15 minute call'}</a></td></tr></table>
<p style="margin:12px 0 0;font:13px/1.5 Arial,Helvetica,sans-serif;color:#8a93a3;">${order ? 'Pick a time to run through what you need.' : 'Rather talk now? Pick a time that suits you.'}</p>
</td></tr>
<tr><td style="padding:34px 36px 6px;"><div style="height:1px;background:#E6E9EF;"></div></td></tr>
<tr><td style="padding:22px 36px 4px;">
<div style="font:700 18px/1.3 Georgia,'Times New Roman',serif;color:#0E243F;padding-bottom:18px;">What happens next</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${order ? step(1, 'I confirm by text or email', 'Today or the next business day, with anything I need from you.') + step(2, 'Square invoice', 'Pay by card in a minute. Monthly plans are month to month.') + step(3, 'We get to work', /month/i.test(order) ? 'Your first month starts when you said. Cancel any time.' : 'One-off jobs are usually done within the week.') : step(1, 'I review your business online', 'Your website, Google profile and socials, from a customer\'s point of view.') + step(2, 'I get back to you', 'A straight answer on what I\'d fix first and why. No jargon.') + step(3, 'Free homepage mockup', 'If it\'s a fit, I\'ll design a mockup so you can see it before committing to anything.')}
</table></td></tr>
<tr><td style="padding:10px 36px 0;"><div style="font:700 18px/1.3 Georgia,'Times New Roman',serif;color:#0E243F;padding-bottom:16px;">Some recent work</div></td></tr>
<tr><td style="padding:0 30px 34px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
${cell('work-repair.jpg', 'REPAIR HVAC SERVICES', '/work/repair-hvac-services')}${cell('work-sal.jpg', 'SAL Roofing', '/work/sal-roofing')}${cell('work-gymea.jpg', 'The Gymea Lily', '/work/the-gymea-lily')}
</tr></table></td></tr>
<tr><td style="background:#F7F8FA;padding:26px 36px;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="font:15px/1.5 Arial,Helvetica,sans-serif;color:#0E243F;"><strong>Luke McGrath</strong><br><span style="color:#5b6577;">Founder, Latitude Marketing</span><br><a href="mailto:info@latitudemarketing.au" style="color:#547EBC;text-decoration:none;">info@latitudemarketing.au</a></td>
</tr></table></td></tr>
</table>
<p style="margin:18px 0 0;font:12px/1.5 Arial,Helvetica,sans-serif;color:#8a93a3;">Latitude Marketing · Sutherland Shire, Sydney · <a href="${B}" style="color:#8a93a3;">latitudemarketing.au</a><br>You're getting this because you sent an enquiry through our website.</p>
</td></tr></table></body></html>`;
  return html;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end();
  let host = '';
  try { host = new URL(req.headers.origin || req.headers.referer || '').hostname; } catch (_) {}
  if (!okOrigin(host)) return res.status(403).end();

  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (_) { b = {}; } }
  b = b || {};
  if (b._gotcha) return res.status(204).end();

  const email = String(b.email || '').trim().slice(0, 200);
  const phone = String(b.phone || '').trim().slice(0, 40);
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (!validEmail && !phone) return res.status(204).end();
  const first = String(b.name || '').trim().split(/\s+/)[0].replace(/[<>&"]/g, '').slice(0, 40);

  const order = b._page && b._page.indexOf('/client-plans') === 0 && b.offer ? String(b.offer).replace(/[<>&"]/g, '').slice(0, 80) : '';
  const key = (email || phone).toLowerCase();
  const now = Date.now();
  if (recent.has(key) && now - recent.get(key) < 10 * 60e3) return res.status(204).end();
  const repliedRecently = recent.has(key) && now - recent.get(key) < 6 * 3600e3;
  recent.set(key, now);
  if (recent.size > 500) recent.clear();

  const send = (payload) => fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  }).then(async (r) => { if (!r.ok) console.error('resend', r.status, (await r.text()).slice(0, 300)); return r.ok; });

  const jobs = [send(leadAlert(b, email, phone))];
  if (validEmail && !repliedRecently) {
    const hi = first ? `Hi ${first},` : 'Hi there,';
    jobs.push(send({
      from: 'Luke McGrath <luke@latitudemarketing.au>',
      reply_to: 'info@latitudemarketing.au',
      to: [email],
      subject: order ? `Order received: ${order}` : (first ? `Thanks ${first}, got your message` : 'Thanks, got your message'),
      html: buildHtml(first, order),
      text: `${hi}\n\nThanks for getting in touch with Latitude. I've got your message and will be in touch within 24 hours.\n\nIf you'd rather talk now, grab a time that suits you here: https://calendar.app.google/sny8ZdgEvymqWDHA6\n\nLuke McGrath\nLatitude Marketing\nlatitudemarketing.au`,
    }));
  }
  try {
    const out = await Promise.all(jobs);
    return res.status(out.every(Boolean) ? 200 : 502).end();
  } catch (e) {
    console.error('autoreply', e && e.message);
    return res.status(502).end();
  }
};

const esc = (v) => String(v || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const LABELS = { name: 'Name', business: 'Business', phone: 'Phone', email: 'Email', service: 'Service', trade: 'Trade', suburb: 'Suburb', website: 'Website', current_site: 'Current site', offer: 'Offer', source: 'Source', message: 'Message' };

function leadAlert(b, email, phone) {
  const who = [b.name, b.business].filter(Boolean).map((x) => String(x).slice(0, 60)).join(', ') || email || phone;
  const tel = phone.replace(/[^\d+]/g, '');
  const rows = Object.keys(b).filter((k) => k[0] !== '_' && b[k]).map((k) =>
    `<tr><td style="padding:8px 12px 8px 0;font:600 13px Arial;color:#5b6577;vertical-align:top;white-space:nowrap;">${esc(LABELS[k] || k)}</td><td style="padding:8px 0;font:15px/1.5 Arial;color:#0E243F;">${esc(b[k]).replace(/\n/g, '<br>')}</td></tr>`).join('');
  const btn = (href, label, bg) => `<a href="${href}" style="display:inline-block;margin:0 8px 8px 0;padding:13px 22px;border-radius:10px;background:${bg};color:#fff;font:700 15px Arial;text-decoration:none;">${label}</a>`;
  const html = `<div style="background:#F3F3F4;padding:20px 12px;"><div style="max-width:560px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;">
<div style="background:#0E243F;padding:18px 24px;color:#fff;font:700 13px Arial;letter-spacing:.14em;">${b.offer && String(b._page||'').indexOf('/client-plans') === 0 ? 'NEW ORDER · CONFIRM AND INVOICE' : 'NEW LEAD · CALL WITHIN 5 MINUTES'}</div>
<div style="padding:22px 24px;"><div style="font:700 24px/1.25 Georgia,serif;color:#0E243F;margin-bottom:6px;">${esc(who)}</div>
<div style="font:13px Arial;color:#8a93a3;margin-bottom:18px;">From latitudemarketing.au${esc(b._page || '')}</div>
${tel ? btn('tel:' + tel, 'Call ' + esc(phone), '#0E243F') : ''}${tel ? btn('sms:' + tel, 'Text', '#547EBC') : ''}${email ? btn('mailto:' + esc(email), 'Email', '#547EBC') : ''}
<table style="margin-top:14px;border-collapse:collapse;width:100%;">${rows}</table></div></div></div>`;
  return {
    from: 'Latitude Leads <leads@latitudemarketing.au>',
    to: ['info@latitudemarketing.au'],
    reply_to: email || undefined,
    subject: (b.offer && String(b._page||'').indexOf('/client-plans') === 0 ? `New order: ${String(b.offer).slice(0,60)} from ${who}` : `New lead: ${who}`).slice(0, 120),
    html,
  };
}

module.exports.buildHtml = buildHtml;
