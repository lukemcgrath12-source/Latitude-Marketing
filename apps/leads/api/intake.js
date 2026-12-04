// Public endpoint client websites post enquiries to.
// POST /api/intake  { key, name, phone, email, suburb, job, message, source, _next }
// key = the client's intakeKey from tenants.json. Accepts JSON or a normal form post.
const { byKey } = require('../lib/tenants');
const { readJSON, writeJSON } = require('../lib/store');
const { body, line, clean, id, mobile, email, leadPath } = require('../lib/util');
const { sendSMS } = require('../lib/sms');

function allowedOrigin(tenant, origin) {
  if (!origin) return true;
  let host = '';
  try { host = new URL(origin).hostname; } catch (e) { return false; }
  if (!tenant.origins || !tenant.origins.length) return true;
  return tenant.origins.includes(host) || host === 'localhost' || host.endsWith('.vercel.app');
}

function cors(res, origin) {
  res.setHeader('Access-Control-Allow-Origin', origin || '*');
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Max-Age', '86400');
}

const fill = (tpl, v) => String(tpl).replace(/\{(\w+)\}/g, (_, k) => v[k] || '');

module.exports = async (req, res) => {
  const origin = req.headers.origin || '';
  if (req.method === 'OPTIONS') { cors(res, origin); return res.status(204).end(); }
  if (req.method !== 'POST') return res.status(405).end();

  const b = body(req);
  const tenant = byKey[line(b.key, 64)];
  if (!tenant) { cors(res, origin); return res.status(404).json({ ok: false, error: 'unknown key' }); }
  if (!allowedOrigin(tenant, origin)) return res.status(403).json({ ok: false });
  cors(res, origin);

  const next = line(b._next, 300);
  const done = () => {
    if (next && /^https:\/\//.test(next)) { res.setHeader('Location', next); return res.status(303).end(); }
    return res.status(200).json({ ok: true });
  };

  // Spam traps: hidden fields a person never fills.
  if (line(b._gotcha, 200) || line(b.company_website, 200)) return done();

  const lead = {
    id: id(),
    created: Date.now(),
    status: 'new',
    name: line(b.name || [b.first_name, b.last_name].filter(Boolean).join(' '), 80),
    phone: line(b.phone || b.mobile, 20),
    email: email(b.email),
    suburb: line(b.suburb || b.location, 40),
    job: line(b.job || b.service || b.enquiry_type, 60),
    source: line(b.source, 40) || 'Website form',
    message: clean(b.message || b.details || b.comments, 2000),
    page: line(b.page || req.headers.referer, 200),
    value: 0, followUp: '', firstContact: null, notes: [],
    activity: [{ at: Date.now(), type: 'enquiry' }],
  };
  // Anything else the form sent (e.g. tender due date, drawings link) is kept as extra detail.
  const skip = new Set(['key', '_next', '_gotcha', 'company_website', 'name', 'first_name', 'last_name', 'phone', 'mobile', 'email', 'suburb', 'location', 'job', 'service', 'enquiry_type', 'source', 'message', 'details', 'comments', 'page']);
  const extra = Object.entries(b).filter(([k, v]) => !skip.has(k) && !k.startsWith('_') && v != null && String(v).trim()).slice(0, 12)
    .map(([k, v]) => [line(k, 40), line(Array.isArray(v) ? v.join(', ') : v, 300)]);
  if (extra.length) lead.extra = Object.fromEntries(extra);
  if (!lead.name && !lead.phone && !lead.email) return res.status(400).json({ ok: false, error: 'name, phone or email needed' });
  if (!lead.name) lead.name = lead.phone || lead.email;
  if (!lead.suburb) lead.suburb = 'Not given';
  if (!lead.job) lead.job = 'Enquiry';

  try {
    await writeJSON(leadPath(tenant.id, lead.id), lead);
  } catch (e) {
    console.error('intake save failed', tenant.id, e && e.message);
    return res.status(500).json({ ok: false });
  }

  // Texts: alert the business, and optionally confirm to the customer.
  try {
    const { data: s } = await readJSON(`t/${tenant.id}/settings.json`);
    const settings = s || {};
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    const msgs = [];
    (settings.alertPhones || []).map(mobile).filter(Boolean).forEach(to => msgs.push({
      to, custom_ref: 'lead-alert-' + tenant.id,
      message: `New enquiry: ${lead.name}, ${lead.job}${lead.suburb !== 'Not given' ? ' in ' + lead.suburb : ''}. ${lead.phone || lead.email}. Open: https://${host}/${tenant.id}`.slice(0, 600),
    }));
    const cust = mobile(lead.phone);
    if (settings.autoReply && settings.autoReplyText && cust) {
      msgs.push({ to: cust, custom_ref: 'lead-reply-' + tenant.id,
        message: fill(settings.autoReplyText, { first: lead.name.split(' ')[0], brand: tenant.brand, owner: tenant.owner }).slice(0, 600) });
    }
    if (msgs.length) {
      const r = await sendSMS(msgs, tenant.id + '|' + lead.id);
      if (r.sent) {
        const { update } = require('../lib/store');
        await update(leadPath(tenant.id, lead.id), l => { l.activity.push({ at: Date.now(), type: 'sms', text: r.sent + ' text' + (r.sent > 1 ? 's' : '') + ' sent' }); return l; });
      }
    }
  } catch (e) {
    console.error('intake sms step failed', e && e.message);
  }
  return done();
};
