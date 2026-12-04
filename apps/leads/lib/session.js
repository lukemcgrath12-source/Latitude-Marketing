// Signed session cookie. Holds the client id and the user's email, nothing else.
const crypto = require('crypto');
const COOKIE = 'll_s';
const DAYS = 60;

function secret() {
  const s = process.env.SESSION_SECRET || (process.env.BLOB_READ_WRITE_TOKEN ? 'leads-session:' + process.env.BLOB_READ_WRITE_TOKEN : '');
  if (!s) throw new Error('No session secret configured');
  return crypto.createHash('sha256').update(s).digest();
}
const b64 = b => Buffer.from(b).toString('base64url');
const sign = v => crypto.createHmac('sha256', secret()).update(v).digest('base64url');

function issue(res, t, email) {
  const body = b64(JSON.stringify({ t, e: email, x: Date.now() + DAYS * 864e5 }));
  const v = body + '.' + sign(body);
  res.setHeader('Set-Cookie', `${COOKIE}=${v}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${DAYS * 86400}`);
}
function clear(res) {
  res.setHeader('Set-Cookie', `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
}
function read(req) {
  const m = String(req.headers.cookie || '').match(new RegExp('(?:^|;\\s*)' + COOKIE + '=([^;]+)'));
  if (!m) return null;
  const [body, mac] = m[1].split('.');
  if (!body || !mac) return null;
  const want = sign(body);
  if (want.length !== mac.length || !crypto.timingSafeEqual(Buffer.from(want), Buffer.from(mac))) return null;
  try {
    const s = JSON.parse(Buffer.from(body, 'base64url').toString());
    return s.x > Date.now() ? s : null;
  } catch (e) { return null; }
}

function hashPassword(pw) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(pw), salt, 64).toString('hex');
  return { salt, hash };
}
function checkPassword(pw, user) {
  if (!user || !user.salt || !user.hash) { crypto.scryptSync(String(pw), 'x'.repeat(32), 64); return false; }
  const h = crypto.scryptSync(String(pw), user.salt, 64);
  const want = Buffer.from(user.hash, 'hex');
  return want.length === h.length && crypto.timingSafeEqual(h, want);
}

module.exports = { issue, clear, read, hashPassword, checkPassword };
