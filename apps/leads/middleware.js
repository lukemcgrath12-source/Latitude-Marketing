// Password gate for the Latitude admin screen (/admin) and its API.
// The password is the Vercel environment variable ADMIN_PASSWORD (never stored in this repo).
// If the variable is missing, admin stays locked. Client apps and the intake API are not affected.
export const config = { matcher: ['/admin', '/admin.html', '/api/admin'] };

function locked() {
  return new Response('Password required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="Latitude Leads admin", charset="UTF-8"', 'Cache-Control': 'no-store' },
  });
}
function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
export default function middleware(request) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return locked();
  const h = request.headers.get('authorization') || '';
  if (!h.startsWith('Basic ')) return locked();
  let decoded = '';
  try { decoded = atob(h.slice(6)); } catch (e) { return locked(); }
  if (!same(decoded.slice(decoded.indexOf(':') + 1), expected)) return locked();
  return undefined;
}
