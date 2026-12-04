function body(req) {
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = Object.fromEntries(new URLSearchParams(b)); } }
  if (Buffer.isBuffer(b)) { try { b = JSON.parse(b.toString()); } catch (e) { b = {}; } }
  return b && typeof b === 'object' ? b : {};
}
const clean = (v, max) => String(v == null ? '' : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
const line = (v, max) => clean(v, max).replace(/\s+/g, ' ');
const id = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const mobile = v => {
  const d = String(v || '').replace(/[^\d+]/g, '').replace(/^\+?61/, '0');
  return /^04\d{8}$/.test(d) ? d : null;
};
const email = v => { const e = line(v, 120).toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : ''; };
const leadPath = (t, lid) => `t/${t}/leads/${lid}.json`;
module.exports = { body, clean, line, id, mobile, email, leadPath };
