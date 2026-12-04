// Password gate for latitudemarketing.au/crm and its storage API (/api/crm).
// The password lives in the Vercel environment variable CRM_PASSWORD (never in this repo).
// If the variable is missing, the page stays locked.
export const config = { matcher: ['/crm', '/crm/:path*', '/api/crm'] };

function locked() {
  return new Response('Password required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Latitude CRM", charset="UTF-8"',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function same(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export default function middleware(request) {
  const expected = process.env.CRM_PASSWORD;
  if (!expected) return locked();

  const header = request.headers.get('authorization') || '';
  if (!header.startsWith('Basic ')) return locked();

  let decoded = '';
  try { decoded = atob(header.slice(6)); } catch (e) { return locked(); }
  const password = decoded.slice(decoded.indexOf(':') + 1);
  if (!same(password, expected)) return locked();

  // Password OK: let the request through to the CRM page or its storage API.
  return undefined;
}
