// A client opened their Hub page, a tab or a post. Tiny and anonymous: a random id per device, no names.
// POST { code, ev: open|tab|post, what, vid, test }. Always answers 204 so a page never waits on it.
const { has, seen } = require('./_hub');
const EV = ['open', 'tab', 'post'];
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).end();
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (_) { b = {}; } } b = b || {};
  if (!has(b.code) || !EV.includes(b.ev)) return res.status(204).end();
  const test = b.test === true || b.test === '1';
  try { await seen(b.code, test, { ev: b.ev, what: String(b.what || '').slice(0, 80), vid: String(b.vid || '').replace(/[^\w-]/g, '').slice(0, 24) }); } catch (e) { console.error('hub-seen', e && e.message); }
  return res.status(204).end();
};
