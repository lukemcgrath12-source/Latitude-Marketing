// Everything Luke's view and the Monday email need about each client, in one place.
const { CLIENTS, read, sum, asks, usage } = require('./_hub');
const load = (f) => { try { return require('../crm/' + f); } catch (_) { return {}; } };
const sydney = (t) => new Date((t || Date.now()) + 11 * 36e5).toISOString().slice(0, 10);
const days = (a, b) => Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5);
const addDays = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const views = (nums) => (nums || []).filter((n) => /views/i.test(n.label)).reduce((a, n) => ({ cur: a.cur + (n.cur || 0), prev: a.prev + (n.prev || 0), has: a.has || n.prev != null }), { cur: 0, prev: 0, has: false });

function health(c, today) {
  const dow = (new Date(today + 'T00:00:00Z').getUTCDay() + 6) % 7, mon = addDays(today, -dow), sun = addDays(mon, 6), nmon = addDays(mon, 7), nsun = addDays(mon, 13), ym = today.slice(0, 7);
  const real = c.posts.filter((p) => p.kind !== 'Ask' && p.kind !== 'Story' && p.kind !== 'Ads' && p.kind !== 'Filming');
  const locked = (p) => p.status === 'booked' || p.status === 'posted';
  const delivery = Object.entries(c.plans).filter(([, p]) => p.perWeek > 0).map(([shop, p]) => {
    const mine = real.filter((x) => (!x.shop || x.shop === shop) && locked(x));
    const count = (a, b) => mine.filter((x) => x.date >= a && x.date <= b).length;
    const mdays = new Date(Date.UTC(+ym.slice(0, 4), +ym.slice(5), 0)).getUTCDate();
    return { shop, perWeek: p.perWeek, thisWeek: count(mon, sun), nextWeek: count(nmon, nsun), month: mine.filter((x) => x.date.slice(0, 7) === ym).length, monthTarget: Math.round(p.perWeek * mdays / 7) };
  });
  const over = c.money.filter((m) => m.status === 'overdue'), owed = over.reduce((a, m) => a + m.amount, 0), oldest = over.reduce((a, m) => Math.max(a, days(m.due, today)), 0);
  const waiting = c.posts.filter((p) => (p.status === 'ok' || p.status === 'need') && (p.end || p.date) >= today && (() => { const x = c.answers[p.id]; return !x || (x.a === 'change' && (x.handled || p.status === 'need')); })());
  const late = c.posts.filter((p) => p.kind === 'Ask' && p.late && !c.answers[p.id]);
  const gaps = Object.values(c.answers).map((x) => { const p = c.posts.find((q) => q.id === x.id || q.title === x.title); return p ? days(sydney(x.at), p.due || p.date) : null; }).filter((n) => n != null);
  const speed = gaps.length ? { n: gaps.length, early: Math.round(gaps.reduce((a, b) => a + b, 0) / gaps.length * 10) / 10, onTime: Math.round(gaps.filter((n) => n >= 0).length / gaps.length * 100) } : null;
  const u = c.use || {}, since = u.last ? (Date.now() - u.last) / 864e5 : null;
  const sUse = since == null ? 0 : since < 7 ? 25 : since < 14 ? 15 : 5;
  const sWait = late.length ? 5 : waiting.length <= 2 ? 25 : waiting.length <= 5 ? 15 : 8;
  const dNeed = delivery.length ? Math.min(...delivery.map((d) => (d.thisWeek + d.nextWeek) / Math.max(1, d.perWeek * 2))) : 1;
  const sDel = dNeed >= 1 ? 25 : dNeed >= .5 ? 15 : 5;
  const sMoney = !over.length ? 25 : oldest < 14 ? 12 : 0;
  // Link not sent yet: leave visits out rather than count them against the client.
  const score = u.last ? sUse + sWait + sDel + sMoney : Math.round((sWait + sDel + sMoney) / 75 * 100);
  let trend = null; (c.facts || []).forEach((f) => { const v = views(f.month && f.month.nums); if (v.has && v.prev >= 50) { const pc = Math.round((v.cur - v.prev) / v.prev * 100); if (!trend || pc > trend.pc) trend = { shop: f.shop, pc, month: f.month.name }; } });
  const upsell = trend && trend.pc >= 30 && score >= 50 && c.next.length ? { why: `${trend.shop} views up ${trend.pc}% in ${trend.month.split(' ')[0]}`, offer: c.next[0] } : null;
  const flags = [];
  if (over.length) flags.push(`$${owed} overdue, ${oldest} ${oldest === 1 ? 'day' : 'days'}`);
  delivery.forEach((d) => { if (d.thisWeek + d.nextWeek < d.perWeek * 2) flags.push(`${delivery.length > 1 ? d.shop + ': ' : ''}${d.thisWeek + d.nextWeek} of ${d.perWeek * 2} posts booked for the next 2 weeks`); });
  if (late.length) flags.push(`${late.length} overdue ${late.length === 1 ? 'ask' : 'asks'}`);
  if (u.last && since >= 14) flags.push(`No visit in ${Math.round(since)} days`);
  return { score, level: score >= 75 ? 'good' : score >= 50 ? 'ok' : 'risk', sent: !!u.last, parts: { use: u.last ? sUse : null, waiting: sWait, delivery: sDel, money: sMoney }, delivery, owed, oldest, overdue: over, waiting: waiting.length, lateAsks: late.map((p) => p.title), speed, trend, upsell, flags };
}

async function clients(test) {
  const today = sydney(), money = load('hub-money.json'), setup = load('hub-clients.json');
  return Promise.all(Object.entries(CLIENTS).map(async ([code, c]) => {
    const cal = c.cal(), hub = c.hub(), s = setup[code] || {};
    const jobs = asks(code).map((a) => ({ ...a, date: a.due < today ? today : a.due, late: a.due < today }));
    const facts = Object.entries(hub).map(([shop, h]) => ({ shop, social: h.social !== false, week: h.live && h.live.week, month: h.live && h.live.months && h.live.months[0], ads: h.ads && { updated: h.ads.updated, period: h.ads.period, nums: h.ads.nums } }));
    let use = null; try { use = await usage(code, test); } catch (e) { console.error('usage', e && e.message); }
    const out = { code, names: c.names, updated: cal.updated, facts, use, contact: s.contact || {}, plans: s.plans || {}, money: (money.clients || {})[code] || [], moneyAt: money.updated, next: Object.values(hub).map((h) => h.next && h.next.title).filter(Boolean), posts: cal.posts.map(({ id, date, end, time, title, status, need, shop, kind, img }) => ({ id, date, end, time, title, status, need, shop, kind, img })).concat(jobs), ...sum(await read(code, test)) };
    out.health = health(out, today);
    return out;
  }));
}
module.exports = { clients, health, sydney };
