// Sign in, sign out and accepting an invite.
const crypto = require('crypto');
const { byId } = require('../lib/tenants');
const { readJSON, update, remove } = require('../lib/store');
const { body, line } = require('../lib/util');
const S = require('../lib/session');

const fails = new Map(); // per instance, best effort brake on guessing
function slow(key) {
  const f = fails.get(key) || { n: 0, at: 0 };
  if (Date.now() - f.at > 15 * 60e3) f.n = 0;
  return f.n >= 8;
}
function failed(key) { const f = fails.get(key) || { n: 0, at: 0 }; f.n++; f.at = Date.now(); fails.set(key, f); }

module.exports = async (req, res) => {
  try {
    if (req.method === 'GET') {
      const s = S.read(req);
      if (!s) return res.status(401).json({ ok: false });
      const { data } = await readJSON(`t/${s.t}/users.json`);
      const u = (data && data.users || []).find(x => x.email === s.e);
      if (!u) { S.clear(res); return res.status(401).json({ ok: false }); }
      return res.json({ ok: true, tenant: s.t, name: u.name, email: u.email });
    }
    if (req.method !== 'POST') return res.status(405).end();
    const b = body(req);

    if (b.action === 'logout') { S.clear(res); return res.json({ ok: true }); }

    if (b.action === 'login') {
      const t = byId[line(b.tenant, 30)];
      const email = line(b.email, 120).toLowerCase();
      const key = (t ? t.id : '?') + '|' + email;
      if (!t || !email) return res.status(400).json({ ok: false, error: 'Enter your email and password.' });
      if (slow(key)) return res.status(429).json({ ok: false, error: 'Too many tries. Wait 15 minutes, or ask Latitude Marketing for a reset link.' });
      const { data } = await readJSON(`t/${t.id}/users.json`);
      const u = (data && data.users || []).find(x => x.email === email);
      if (!S.checkPassword(String(b.password || ''), u)) { failed(key); return res.status(401).json({ ok: false, error: 'That email and password do not match.' }); }
      S.issue(res, t.id, email);
      return res.json({ ok: true, tenant: t.id });
    }

    if (b.action === 'invite-info' || b.action === 'accept') {
      const token = line(b.token, 80);
      if (!/^[a-f0-9]{48}$/.test(token)) return res.status(400).json({ ok: false, error: 'This link is not valid.' });
      const path = 'invites/' + crypto.createHash('sha256').update(token).digest('hex') + '.json';
      const { data: inv } = await readJSON(path);
      if (!inv || inv.exp < Date.now()) return res.status(410).json({ ok: false, error: 'This link has expired. Ask Latitude Marketing for a new one.' });
      const t = byId[inv.tenant];
      if (!t) return res.status(410).json({ ok: false, error: 'This link is no longer valid.' });
      if (b.action === 'invite-info') return res.json({ ok: true, name: inv.name, email: inv.email, brand: t.brand, tenant: t.id });
      const pw = String(b.password || '');
      if (pw.length < 8) return res.status(400).json({ ok: false, error: 'Use at least 8 characters.' });
      const { salt, hash } = S.hashPassword(pw);
      await update(`t/${t.id}/users.json`, d => {
        d.users = (d.users || []).filter(x => x.email !== inv.email);
        d.users.push({ email: inv.email, name: inv.name, salt, hash, set: Date.now() });
        return d;
      }, () => ({ users: [] }));
      await remove(path);
      S.issue(res, t.id, inv.email);
      return res.json({ ok: true, tenant: t.id });
    }
    return res.status(400).json({ ok: false });
  } catch (e) {
    console.error('auth error', e && e.message);
    return res.status(500).json({ ok: false, error: 'Something went wrong. Try again.' });
  }
};
