// Sends an instant "thanks, got your message" email to anyone who submits a
// form on latitudemarketing.au. Runs alongside Formspree (which still emails
// info@ with the enquiry). Needs RESEND_API_KEY in Vercel env vars.
const recent = new Map();

const okOrigin = (h) => /(^|\.)latitudemarketing\.au$/i.test(h || '') || /latitude-marketing.*\.vercel\.app$/i.test(h || '');

function buildHtml(first) {
  const B = 'https://www.latitudemarketing.au';
  const cell = (img, name, url) => `<td width="33%" valign="top" style="padding:0 6px;"><a href="${B}${url}" style="text-decoration:none;color:#0E243F;"><img src="${B}/email/${img}" width="160" alt="${name}" style="display:block;width:100%;max-width:160px;height:auto;border-radius:10px;border:0;"><div style="font:600 12px/1.4 Arial,Helvetica,sans-serif;color:#0E243F;padding-top:8px;">${name}</div></a></td>`;
  const step = (n, t, d) => `<tr><td width="40" valign="top" style="padding:0 0 18px;"><div style="width:30px;height:30px;border-radius:15px;background:#547EBC;color:#ffffff;font:700 14px/30px Arial,Helvetica,sans-serif;text-align:center;">${n}</div></td><td valign="top" style="padding:3px 0 18px 10px;font:15px/1.5 Arial,Helvetica,sans-serif;color:#3d4a5e;"><strong style="color:#0E243F;">${t}</strong><br>${d}</td></tr>`;
  const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#F3F3F4;">
<div style="display:none;max-height:0;overflow:hidden;">Got your message. Here's what happens next.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F3F3F4;"><tr><td align="center" style="padding:28px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px;background:#ffffff;border-radius:16px;overflow:hidden;">
<tr><td style="background:#0E243F;padding:30px 36px 28px;"><img src="${B}/email/logo-white.png" width="150" alt="Latitude Marketing" style="display:block;border:0;"></td></tr>
<tr><td style="padding:40px 36px 8px;">
<div style="font:700 12px/1 Arial,Helvetica,sans-serif;letter-spacing:.14em;color:#547EBC;">MESSAGE RECEIVED</div>
<h1 style="margin:14px 0 18px;font:700 30px/1.2 Georgia,'Times New Roman',serif;color:#0E243F;">${first ? `Thanks, ${first}.` : 'Thanks for reaching out.'}<br>I'll be in touch within 24 hours.</h1>
<p style="margin:0 0 26px;font:16px/1.6 Arial,Helvetica,sans-serif;color:#3d4a5e;">I've got your enquiry and I'll take a look at your business online before I reply. You'll hear from me personally, not a sales team.</p>
<table role="presentation" cellpadding="0" cellspacing="0"><tr><td style="border-radius:10px;background:#0E243F;"><a href="https://calendar.app.google/sny8ZdgEvymqWDHA6" style="display:inline-block;padding:15px 28px;font:700 15px Arial,Helvetica,sans-serif;color:#ffffff;text-decoration:none;border-radius:10px;">Book a 15 minute call</a></td></tr></table>
<p style="margin:12px 0 0;font:13px/1.5 Arial,Helvetica,sans-serif;color:#8a93a3;">Rather talk now? Pick a time that suits you.</p>
</td></tr>
<tr><td style="padding:34px 36px 6px;"><div style="height:1px;background:#E6E9EF;"></div></td></tr>
<tr><td style="padding:22px 36px 4px;">
<div style="font:700 18px/1.3 Georgia,'Times New Roman',serif;color:#0E243F;padding-bottom:18px;">What happens next</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${step(1, 'I review your business online', 'Your website, Google profile and socials, from a customer\'s point of view.')}
${step(2, 'I get back to you', 'A straight answer on what I\'d fix first and why. No jargon.')}
${step(3, 'Free homepage mockup', 'If it\'s a fit, I\'ll design a mockup so you can see it before committing to anything.')}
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
  const html = buildHtml(first);

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Luke McGrath <luke@latitudemarketing.au>',
        reply_to: 'info@latitudemarketing.au',
        to: [email],
        subject: first ? `Thanks ${first}, got your message` : 'Thanks, got your message',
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

module.exports.buildHtml = buildHtml;
