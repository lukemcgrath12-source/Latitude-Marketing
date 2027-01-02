// A client's answer on a post in their calendar (/request/<code>): happy, done, or change it.
// GET ?code= returns what the page shows: the latest answer on each post, and their requests with a status.
// POST saves an answer and emails Luke. Needs BLOB_READ_WRITE_TOKEN and RESEND_API_KEY.
const { CLIENTS, has, add, read, sum, asks } = require('./_hub');
const SAID = { ok: 'Happy with it', done: 'Done', change: 'Wants a change' };
const esc = (v) => String(v || '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const day = (v) => new Date(v + 'T00:00:00Z').toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  let b = req.method === 'GET' ? req.query || {} : req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (_) { b = {}; } }
  b = b || {};
  if (!has(b.code)) return res.status(400).json({ error: 'Unknown page' });
  const test = b.test === true || b.test === '1';

  if (req.method === 'GET') {
    try {
      const d = sum(await read(b.code, test)), answers = {};
      // A change that Luke has dealt with goes back to waiting on them.
      for (const [k, x] of Object.entries(d.answers)) if (!(x.a === 'change' && x.handled)) answers[k] = { a: x.a, at: x.at };
      const requests = d.requests.filter((r) => Date.now() - r.at < 60 * 864e5).slice(0, 12).map(({ id, at, shop, what, type, status, reply }) => ({ id, at, shop, what, type, status, reply }));
      return res.status(200).json({ answers, requests });
    } catch (e) { console.error('content-answer list', e && e.message); return res.status(502).json({ error: 'Could not load answers' }); }
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const post = (/^ask-/.test(b.id || '') ? asks(b.code) : CLIENTS[b.code].cal().posts).find((p) => p.id === b.id);
  const note = String(b.note || '').trim().slice(0, 2000);
  if (!post || !Object.hasOwn(SAID, b.answer) || (b.answer === 'change' && !note)) return res.status(400).json({ error: 'Something is missing' });
  const files = (Array.isArray(b.files) ? b.files : []).filter((u) => {
    try { const x = new URL(u); return x.protocol === 'https:' && /\.public\.blob\.vercel-storage\.com$/.test(x.hostname) && x.pathname.startsWith(`/uploads/requests/${b.code}/`); } catch (_) { return false; }
  }).slice(0, 20);
  let at;
  try { at = (await add(b.code, test, { kind: 'answer', post: post.id, title: post.title, a: b.answer, note, files })).at; } catch (e) { console.error('content-answer save', e && e.message); return res.status(502).json({ error: 'Did not save' }); }

  const who = post.shop || String(b.name || '').slice(0, 60), said = SAID[b.answer];
  const rows = [['Post', post.title], [post.kind === 'Ask' ? 'Due' : 'Goes out', day(post.date) + (post.time ? ', ' + post.time : '')], ['Answer', said], ['We asked', post.need], ['They said', note], ['Files', files.length ? String(files.length) : '']].filter((r) => r[1]);
  let emailed = false;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: 'Client calendars <leads@latitudemarketing.au>', to: ['info@latitudemarketing.au'],
        subject: `${test ? 'TEST ' : ''}${who}: ${said.toLowerCase()}, ${post.title}`.replace(/\s+/g, ' ').slice(0, 120),
        text: [who, ...rows.map(([k, v]) => `${k}: ${v}`), ...files].join('\n'),
        html: `<div style="background:#F3F3F4;padding:20px 12px;"><div style="max-width:560px;margin:0 auto;background:#fff;border-radius:14px;overflow:hidden;"><div style="background:#0E243F;padding:18px 24px;color:#fff;font:700 17px Arial;">${esc(who)}</div><div style="padding:22px 24px;"><table style="border-collapse:collapse;width:100%;">${rows.map(([k, v]) => `<tr><td style="padding:8px 14px 8px 0;font:600 13px Arial;color:#5b6577;vertical-align:top;white-space:nowrap;">${k}</td><td style="padding:8px 0;font:16px/1.5 Arial;color:#0E243F;">${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>${files.map((u) => `<p style="margin:10px 0 0;font:15px Arial;"><a href="${esc(u)}" style="color:#547EBC;">${esc(decodeURIComponent(new URL(u).pathname.split('/').pop()))}</a></p>`).join('')}</div></div></div>`,
      }),
    });
    emailed = r.ok; if (!r.ok) console.error('content-answer email', r.status);
  } catch (e) { console.error('content-answer email', e && e.message); }
  return res.status(200).json({ ok: true, at, emailed });
};
