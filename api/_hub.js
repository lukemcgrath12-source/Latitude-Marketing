// Latitude Hub storage, shared by the client pages and Luke's view at /crm/hub.
// Every answer, request and update is its own small file, so nothing overwrites anything.
// The Blob store is public, so files sit under a secret folder name made from the store's own token (same idea as api/crm.js).
const { put, list } = require('@vercel/blob');
const crypto = require('crypto');
const CLIENTS = {
  'pete-m5v8': { names: ['The Gymea Lily', 'SportsGift Trophies'], cal: () => require('../request/pete-m5v8/calendar.json'), hub: () => require('../request/pete-m5v8/hub.json') },
  'repair-k8d5': { names: ['REPAIR HVAC SERVICES'], cal: () => require('../request/repair-k8d5/calendar.json'), hub: () => require('../request/repair-k8d5/hub.json') },
  'nla-t6w2': { names: ['New Life Air'], cal: () => require('../request/nla-t6w2/calendar.json'), hub: () => require('../request/nla-t6w2/hub.json') },
  'gr-h3x7': { names: ['GR Plumbing Maintenance'], cal: () => require('../request/gr-h3x7/calendar.json'), hub: () => require('../request/gr-h3x7/hub.json') },
  'lps-v9c4': { names: ['LPS Plumbing Group'], cal: () => require('../request/lps-v9c4/calendar.json'), hub: () => require('../request/lps-v9c4/hub.json') },
};
// Things asked of a client that aren't a post (hub.json asks), shaped like posts so answers work the same way.
const asks = (code) => Object.entries(CLIENTS[code].hub()).flatMap(([shop, h]) => (h.asks || []).map((a) => ({ id: 'ask-' + a.id, date: a.due, due: a.due, title: a.what, need: a.what, status: 'need', kind: 'Ask', shop: CLIENTS[code].names.length > 1 ? shop : undefined })));
const has = (code) => typeof code === 'string' && Object.hasOwn(CLIENTS, code);
const root = (code, test) => `hub-${crypto.createHash('sha256').update('latitude-hub:' + (process.env.BLOB_READ_WRITE_TOKEN || '')).digest('hex').slice(0, 40)}/${test ? 'test' : 'live'}/${code}/`;

// kind: answer (post, a, note, files) | request (what, type, when, note, files) | status (ref, status, reply) | handled (ref)
async function add(code, test, event) {
  const at = Date.now(), id = `${at}-${crypto.randomBytes(4).toString('hex')}`, e = { id, at, ...event };
  await put(`${root(code, test)}${id}.json`, JSON.stringify(e), { access: 'public', addRandomSuffix: false, contentType: 'application/json' });
  return e;
}
// Newest 200 in the last 120 days, oldest first.
async function read(code, test) {
  const blobs = []; let cursor; const since = Date.now() - 120 * 864e5;
  do {
    const r = await list({ prefix: root(code, test), cursor, limit: 1000 });
    for (const b of r.blobs) { const m = b.pathname.match(/\/(\d{13})-[0-9a-f]{8}\.json$/); if (m && +m[1] > since) blobs.push([+m[1], b.url]); }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  blobs.sort((a, b) => a[0] - b[0]);
  return Promise.all(blobs.slice(-200).map(async ([, url]) => { const r = await fetch(url); if (!r.ok) throw new Error('read ' + r.status); return r.json(); }));
}
// What the files add up to: the latest answer on each post, and each request with its latest status.
function sum(events) {
  const answers = {}, requests = {}, handled = new Set();
  for (const e of events) {
    if (e.kind === 'answer') answers[e.post] = { id: e.id, a: e.a, at: e.at, note: e.note, files: e.files || [], title: e.title };
    else if (e.kind === 'request') requests[e.id] = { id: e.id, at: e.at, shop: e.shop, what: e.what, type: e.type, when: e.when, suburb: e.suburb, price: e.price, note: e.note, files: e.files || [], links: e.links || [], status: 'got' };
    else if (e.kind === 'status' && requests[e.ref]) { requests[e.ref].status = e.status; if (e.reply !== undefined) requests[e.ref].reply = e.reply; }
    else if (e.kind === 'handled') handled.add(e.ref);
  }
  for (const k of Object.keys(answers)) answers[k].handled = handled.has(answers[k].id);
  return { answers, requests: Object.values(requests).sort((a, b) => b.at - a.at) };
}
module.exports = { CLIENTS, has, add, read, sum, asks };
