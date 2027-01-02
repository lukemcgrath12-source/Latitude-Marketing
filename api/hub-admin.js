// Luke's side of Latitude Hub, used by /crm/hub. Locked by middleware.js (CRM_PASSWORD) before a request gets here.
// GET returns every client's calendar, answers and requests. POST moves a request along, replies, or ticks an answer off.
const { CLIENTS, has, add, read, sum, asks, usage } = require('./_hub');
const STATUS = ['got', 'working', 'booked', 'done'];
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store'); res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  try {
    if (req.method === 'GET') {
      const test = req.query.test === '1';
      const clients = await Promise.all(Object.entries(CLIENTS).map(async ([code, c]) => {
        const cal = c.cal();
        const today = new Date(Date.now() + 10 * 36e5).toISOString().slice(0, 10), hub = c.hub();
        const jobs = asks(code).map((a) => ({ ...a, date: a.due < today ? today : a.due, late: a.due < today }));
        const facts = Object.entries(hub).map(([shop, h]) => ({ shop, social: h.social !== false, week: h.live && h.live.week, ads: h.ads && { updated: h.ads.updated, period: h.ads.period, nums: h.ads.nums } }));
        let use = null; try { use = await usage(code, test); } catch (e) { console.error('hub-admin usage', e && e.message); }
        return { code, names: c.names, updated: cal.updated, facts, use, posts: cal.posts.map(({ id, date, end, time, title, status, need, shop, kind, img }) => ({ id, date, end, time, title, status, need, shop, kind, img })).concat(jobs), ...sum(await read(code, test)) };
      }));
      return res.status(200).json({ clients });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
    if (!has(b.code) || !/^\d{13}-[0-9a-f]{8}$/.test(b.ref || '')) return res.status(400).json({ error: 'Something is missing' });
    if (b.op === 'handled') await add(b.code, b.test === true, { kind: 'handled', ref: b.ref });
    else if (b.op === 'status' && STATUS.includes(b.status)) await add(b.code, b.test === true, { kind: 'status', ref: b.ref, status: b.status, reply: typeof b.reply === 'string' ? b.reply.trim().slice(0, 600) : undefined });
    else return res.status(400).json({ error: 'Unknown action' });
    return res.status(200).json({ ok: true });
  } catch (e) { console.error('hub-admin', e && e.message); return res.status(500).json({ error: 'That didn’t work. Try again.' }); }
};
