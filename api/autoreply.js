// Sends an instant "thanks, got your message" email to anyone who submits a
// form on latitudemarketing.au. Runs alongside Formspree (which still emails
// info@ with the enquiry). Needs RESEND_API_KEY in Vercel env vars.
const recent = new Map();

const okOrigin = (h) => /(^|\.)latitudemarketing\.au$/i.test(h || '') || /latitude-marketing.*\.vercel\.app$/i.test(h || '');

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
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(204).end();
  const first = String(b.name || '').trim().split(/\s+/)[0].replace(/[<>&"]/g, '').slice(0, 40);

  const now = Date.now();
  if (recent.has(email) && now - recent.get(email) < 6 * 3600e3) return res.status(204).end();
  recent.set(email, now);
  if (recent.size > 500) recent.clear();

  const hi = first ? `Hi ${first},` : 'Hi there,';
  const text = `${hi}

Thanks for getting in touch with Latitude. I've got your message and will be in touch within 24 hours.

If you'd rather talk now, grab a time that suits you here: https://calendar.app.google/sny8ZdgEvymqWDHA6

Luke McGrath
Latitude Marketing
latitudemarketing.au`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#0E243F;max-width:520px">
<p>${hi}</p>
<p>Thanks for getting in touch with Latitude. I've got your message and will be in touch within 24 hours.</p>
<p>If you'd rather talk now, <a href="https://calendar.app.google/sny8ZdgEvymqWDHA6" style="color:#547EBC">grab a time that suits you here</a>.</p>
<p>Luke McGrath<br>Latitude Marketing<br><a href="https://www.latitudemarketing.au" style="color:#547EBC">latitudemarketing.au</a></p>
</div>`;

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Luke McGrath <luke@latitudemarketing.au>',
        reply_to: 'info@latitudemarketing.au',
        to: [email],
        subject: 'Thanks for getting in touch',
        text, html,
      }),
    });
    if (!r.ok) { const t = await r.text(); console.error('resend', r.status, t.slice(0, 300), 'key set:', !!process.env.RESEND_API_KEY); }
    return res.status(r.ok ? 200 : 502).end();
  } catch (e) {
    console.error('autoreply', e && e.message);
    return res.status(502).end();
  }
};
