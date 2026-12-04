// The signed-in client's leads. GET list, POST add, PATCH change, DELETE remove.
const { readJSON, writeJSON, update, listPaths, remove } = require('../lib/store');
const { body, line, clean, id, email, leadPath } = require('../lib/util');
const S = require('../lib/session');

const STAGES = ['new', 'contacted', 'quoted', 'won', 'lost'];
const EVENTS = { call: 'Called', text: 'Texted', email: 'Emailed' };

async function all(t) {
  const paths = await listPaths(`t/${t}/leads/`);
  const out = [];
  for (let i = 0; i < paths.length; i += 25) {
    const chunk = await Promise.all(paths.slice(i, i + 25).map(p => readJSON(p).then(r => r.data).catch(() => null)));
    chunk.forEach(l => l && out.push(l));
  }
  return out.sort((a, b) => b.created - a.created);
}

function applySet(l, set) {
  if (!set || typeof set !== 'object') return;
  if (STAGES.includes(set.status)) l.status = set.status;
  if ('value' in set) l.value = Math.max(0, Math.min(1e9, Math.round(+set.value || 0)));
  if ('followUp' in set) l.followUp = /^\d{4}-\d{2}-\d{2}$/.test(set.followUp) ? set.followUp : '';
  if ('firstContact' in set && !l.firstContact && +set.firstContact) l.firstContact = Math.min(Date.now(), +set.firstContact);
  ['name', 'suburb', 'job', 'source'].forEach(k => { if (k in set) l[k] = line(set[k], k === 'job' ? 60 : 80) || l[k]; });
  if ('phone' in set) l.phone = line(set.phone, 20);
  if ('email' in set) l.email = email(set.email);
}

module.exports = async (req, res) => {
  const s = S.read(req);
  if (!s) return res.status(401).json({ ok: false });
  const t = s.t;
  try {
    // Someone removed in admin loses access straight away, even with a live cookie.
    const { data: users } = await readJSON(`t/${t}/users.json`);
    if (!(users && users.users || []).some(u => u.email === s.e)) { S.clear(res); return res.status(401).json({ ok: false }); }
    if (req.method === 'GET') return res.json({ ok: true, leads: await all(t), at: Date.now() });

    const b = body(req);
    if (req.method === 'POST') {
      const o = b.lead || {};
      const l = { id: id(), created: Date.now(), status: 'new', name: line(o.name, 80), phone: line(o.phone, 20), email: email(o.email),
        suburb: line(o.suburb, 40) || 'Not given', job: line(o.job, 60) || 'Enquiry', source: line(o.source, 40) || 'Phone call',
        message: clean(o.message, 2000), value: 0, followUp: '', firstContact: null, notes: [], activity: [{ at: Date.now(), type: 'added', by: s.e }] };
      if (!l.name) return res.status(400).json({ ok: false, error: 'Name needed' });
      await writeJSON(leadPath(t, l.id), l);
      return res.json({ ok: true, lead: l });
    }

    const lid = line(b.id, 40);
    if (!/^[a-z0-9]+$/.test(lid)) return res.status(400).json({ ok: false });

    if (req.method === 'PATCH') {
      const l = await update(leadPath(t, lid), cur => {
        if (!cur) return undefined;
        const was = cur.status;
        applySet(cur, b.set);
        cur.activity = cur.activity || [];
        if (cur.status !== was) cur.activity.push({ at: Date.now(), type: 'stage', text: cur.status, by: s.e });
        if (b.note) (cur.notes = cur.notes || []).push({ at: Date.now(), text: clean(b.note, 500), by: s.e });
        if (EVENTS[b.event]) {
          cur.activity.push({ at: Date.now(), type: b.event, by: s.e });
          if (!cur.firstContact) cur.firstContact = Date.now();
        }
        if (cur.activity.length > 200) cur.activity = cur.activity.slice(-200);
        cur.updated = Date.now();
        return cur;
      }, null);
      if (!l) return res.status(404).json({ ok: false });
      return res.json({ ok: true, lead: l });
    }

    if (req.method === 'DELETE') {
      await remove(leadPath(t, lid));
      return res.json({ ok: true });
    }
    return res.status(405).end();
  } catch (e) {
    console.error('leads error', t, e && e.message);
    return res.status(500).json({ ok: false });
  }
};
