// Latitude-only admin (behind ADMIN_PASSWORD in middleware.js).
// GET: every client with their users and text settings. POST: invite, settings, remove-user.
const crypto = require('crypto');
const { tenants, byId } = require('../lib/tenants');
const { readJSON, writeJSON, update, listPaths } = require('../lib/store');
const { body, line, clean, email, mobile } = require('../lib/util');

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const out = await Promise.all(tenants.map(async t => {
        const [{ data: u }, { data: st }, leads] = await Promise.all([
          readJSON(`t/${t.id}/users.json`), readJSON(`t/${t.id}/settings.json`), listPaths(`t/${t.id}/leads/`)]);
        return { id: t.id, brand: t.brand, owner: t.owner, intakeKey: t.intakeKey, origins: t.origins,
          users: (u && u.users || []).map(x => ({ email: x.email, name: x.name, set: x.set })),
          settings: st || { alertPhones: [], autoReply: false, autoReplyText: '' }, leadCount: leads.length };
      }));
      return res.json({ ok: true, tenants: out, sms: !!(process.env.MOBILE_MESSAGE_USERNAME && process.env.MOBILE_MESSAGE_PASSWORD && process.env.MOBILE_MESSAGE_SENDER) });
    }
    if (req.method !== 'POST') return res.status(405).end();
    const b = body(req);
    const t = byId[line(b.tenant, 30)];
    if (!t) return res.status(400).json({ ok: false, error: 'Unknown client' });

    if (b.action === 'invite') {
      const e = email(b.email);
      const name = line(b.name, 60);
      if (!e || !name) return res.status(400).json({ ok: false, error: 'Name and email needed' });
      const token = crypto.randomBytes(24).toString('hex');
      await writeJSON('invites/' + crypto.createHash('sha256').update(token).digest('hex') + '.json', { tenant: t.id, email: e, name, exp: Date.now() + 7 * 864e5 });
      const host = req.headers['x-forwarded-host'] || req.headers.host;
      return res.json({ ok: true, link: `https://${host}/invite#${token}` });
    }
    if (b.action === 'settings') {
      const st = {
        alertPhones: String(b.alertPhones || '').split(/[,\n]/).map(mobile).filter(Boolean).slice(0, 5),
        autoReply: !!b.autoReply,
        autoReplyText: clean(b.autoReplyText, 400),
      };
      await writeJSON(`t/${t.id}/settings.json`, st);
      return res.json({ ok: true, settings: st });
    }
    if (b.action === 'remove-user') {
      const e = email(b.email);
      await update(`t/${t.id}/users.json`, d => { d.users = (d.users || []).filter(x => x.email !== e); return d; }, () => ({ users: [] }));
      return res.json({ ok: true });
    }
    return res.status(400).json({ ok: false });
  } catch (e) {
    console.error('admin error', e && e.message);
    return res.status(500).json({ ok: false, error: String(e && e.message || e) });
  }
};
