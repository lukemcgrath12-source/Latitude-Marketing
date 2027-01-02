// Monday 7am Sydney: emails Luke how every client is tracking. Run by the Vercel cron in vercel.json.
// Needs HUB_EMAIL (where it goes) and RESEND_API_KEY set in Vercel.
const { clients } = require('./_clients');
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cash = (n) => '$' + (Math.round(n * 100) / 100).toLocaleString('en-AU');

function build(list) {
  const sorted = list.slice().sort((a, b) => a.health.score - b.health.score);
  const col = { good: '#0B5A31', ok: '#C27A00', risk: '#B3261E' };
  const owed = list.reduce((a, c) => a + c.health.owed, 0), visits = list.reduce((a, c) => a + ((c.use && c.use.week) || 0), 0);
  const waiting = list.reduce((a, c) => a + c.health.waiting, 0);
  const rows = sorted.map((c) => {
    const h = c.health, del = h.delivery.map((d) => `${esc(d.shop)}: ${d.thisWeek} of ${d.perWeek} posts booked this week, ${d.nextWeek} next week`).join('<br>') || 'Ads only';
    const lines = [del, h.owed ? `<b style="color:#B3261E">${cash(h.owed)} overdue, ${h.oldest} ${h.oldest === 1 ? 'day' : 'days'}</b>` : 'Nothing overdue', `Visits this week: ${(c.use && c.use.week) || 0}${h.sent ? '' : ' (link not sent yet)'}`, h.waiting ? `${h.waiting} waiting on them` : 'Nothing waiting on them'];
    if (h.upsell) lines.push(`<b style="color:#0B5A31">${esc(h.upsell.why)}. Pitch: ${esc(h.upsell.offer)}</b>`);
    return `<tr><td style="padding:14px 0;border-top:1px solid #DDE2E9;vertical-align:top;width:56px"><div style="width:44px;height:44px;border-radius:22px;background:${col[h.level]};color:#fff;font:800 16px/44px Arial;text-align:center">${h.score}</div></td><td style="padding:14px 0;border-top:1px solid #DDE2E9;font:15px/1.5 Arial;color:#0E243F"><b style="font-size:16px">${esc(c.names.join(' and '))}</b><br>${lines.join('<br>')}</td></tr>`;
  }).join('');
  const todo = [];
  list.forEach((c) => { const who = c.names.length > 1 ? 'Dad' : c.names[0]; c.health.flags.forEach((f) => todo.push(c.names.some((n) => f.startsWith(n)) ? esc(f) : `${esc(who)}: ${esc(f)}`)); });
  const html = `<div style="max-width:560px;margin:0 auto;font-family:Arial;color:#0E243F"><div style="background:#0E243F;color:#fff;padding:22px;border-radius:14px"><div style="font-size:13px;letter-spacing:.08em;opacity:.7">LATITUDE HUB · MONDAY</div><div style="font-size:24px;font-weight:800;margin-top:4px">Your week</div><div style="margin-top:10px;font-size:15px">${cash(owed)} overdue · ${waiting} things waiting on clients · ${visits} Hub visits last week</div></div>${todo.length ? `<h3 style="margin:22px 0 6px">Sort this week</h3><ul style="padding-left:18px;font-size:15px;line-height:1.6">${todo.map((t) => `<li>${t}</li>`).join('')}</ul>` : ''}<h3 style="margin:22px 0 0">Clients</h3><table style="width:100%;border-collapse:collapse">${rows}</table><p style="margin-top:22px"><a href="https://latitudemarketing.au/crm/hub" style="background:#0E243F;color:#fff;padding:12px 18px;border-radius:10px;text-decoration:none;font-weight:700">Open Latitude Hub</a></p></div>`;
  const text = `Your week: ${cash(owed)} overdue, ${waiting} waiting on clients, ${visits} Hub visits.\n\n` + (todo.length ? 'Sort this week:\n' + todo.join('\n') + '\n\n' : '') + sorted.map((c) => `${c.names.join(' and ')}: ${c.health.score}/100`).join('\n') + '\n\nhttps://latitudemarketing.au/crm/hub';
  return { html, text, todo };
}

module.exports = async (req, res) => {
  const secret = process.env.CRON_SECRET, auth = req.headers.authorization || '';
  const ok = secret ? auth === `Bearer ${secret}` : /vercel-cron/.test(req.headers['user-agent'] || '');
  if (!ok) return res.status(401).end();
  if (!process.env.RESEND_API_KEY || !process.env.HUB_EMAIL) return res.status(500).json({ error: 'Set HUB_EMAIL and RESEND_API_KEY in Vercel' });
  try {
    const list = await clients(false), d = build(list);
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'Latitude Hub <leads@latitudemarketing.au>', to: [process.env.HUB_EMAIL], subject: `Your week: ${d.todo.length} to sort`, html: d.html, text: d.text }) });
    return res.status(r.ok ? 200 : 502).json({ sent: r.ok });
  } catch (e) { console.error('hub-digest', e && e.message); return res.status(500).json({ error: 'failed' }); }
};
module.exports.build = build;
