// Storage for the Latitude Command Centre at /crm (standalone, no Claude needed).
// Each collection is one private JSON file in this project's Vercel Blob store.
// Locked by middleware.js (CRM_PASSWORD) before a request ever reaches this function.
const { put, get } = require('@vercel/blob');
const crypto = require('crypto');
// The store is a public Blob store, so files sit under a secret folder name derived from the store's own token.
// The name is never sent to the browser; without it the files can't be found.
const SECRET = crypto.createHash('sha256').update('latitude-crm:' + (process.env.BLOB_READ_WRITE_TOKEN || '')).digest('hex').slice(0, 40);
// Updates queued from the repo (crm/updates.json, behind the CRM password). Each batch is applied once, the next time the CRM loads.
let UPDATES = [];
try { UPDATES = require('../crm/updates.json'); } catch (e) { UPDATES = []; }

const COLS = ['clients', 'tasks', 'pipeline', 'outreach', 'content', 'brands', 'campaigns', 'log', 'meta'];
const path = c => `crm-${SECRET}/${c}.json`;
const okId = id => typeof id === 'string' && /^[A-Za-z0-9_\-.~:@+]{1,200}$/.test(id);

async function read(c) {
  try {
    const r = await get(path(c), { access: 'public', useCache: false });
    if (!r || r.statusCode !== 200) return {};
    const t = await new Response(r.stream).text();
    const j = JSON.parse(t || '{}');
    return j && typeof j === 'object' ? j : {};
  } catch (e) {
    if (/not.?found|404/i.test(String(e && (e.name + ' ' + e.message)))) return {};
    throw e;
  }
}

async function write(c, docs) {
  if (c === 'log') {
    const ids = Object.keys(docs).sort((a, b) => String(docs[a].at || '').localeCompare(String(docs[b].at || '')));
    ids.slice(0, Math.max(0, ids.length - 500)).forEach(id => delete docs[id]);
  }
  await put(path(c), JSON.stringify(docs), {
    access: 'public', addRandomSuffix: false, allowOverwrite: true,
    contentType: 'application/json', cacheControlMaxAge: 60,
  });
}

async function applyOps(ops) {
  const byCol = {};
  for (const o of ops) {
    if (!COLS.includes(o.c) || !okId(o.id) || !['set', 'update', 'delete'].includes(o.op)) throw new Error('Bad write');
    (byCol[o.c] = byCol[o.c] || []).push(o);
  }
  for (const [c, list] of Object.entries(byCol)) {
    const docs = await read(c);
    for (const o of list) {
      if (o.op === 'delete') delete docs[o.id];
      else if (o.op === 'set') docs[o.id] = o.data || {};
      else docs[o.id] = { ...(docs[o.id] || {}), ...(o.data || {}) };
    }
    await write(c, docs);
  }
}

async function applyQueued() {
  if (!UPDATES.length) return;
  const meta = await read('meta');
  if (!meta.seed) return;
  const done = new Set((meta.applied && meta.applied.ids) || []);
  const todo = UPDATES.filter(u => u && u.id && !done.has(u.id));
  if (!todo.length) return;
  for (const u of todo) { await applyOps(u.ops || []); done.add(u.id); }
  meta.applied = { ids: [...done], at: new Date().toISOString() };
  await write('meta', meta);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  try {
    if (req.method === 'GET') {
      const c = String(req.query.c || '');
      if (c === 'meta') await applyQueued();
      if (!COLS.includes(c)) return res.status(400).json({ error: 'Unknown collection' });
      return res.status(200).json({ docs: await read(c) });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});

    if (body.op === 'seed') {
      const meta = await read('meta');
      if (meta.seed) return res.status(200).json({ seeded: false });
      for (const [c, docs] of Object.entries(body.data || {})) {
        if (!COLS.includes(c) || c === 'meta' || typeof docs !== 'object') continue;
        await write(c, docs);
      }
      meta.seed = { at: new Date().toISOString(), from: 'claude-artifact' };
      await write('meta', meta);
      return res.status(200).json({ seeded: true });
    }

    const ops = Array.isArray(body.ops) ? body.ops.slice(0, 200) : [];
    await applyOps(ops);
    return res.status(200).json({ ok: true, written: ops.length });
  } catch (e) {
    console.error('crm api error', req.method, req.query && req.query.c, e && (e.stack || e.message || e));
    return res.status(500).json({ error: (e && e.message) || 'Storage error' });
  }
};
