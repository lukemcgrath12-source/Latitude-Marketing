// Password gate for latitudemarketing.au/crm and its storage API (/api/crm).
// The password lives in the Vercel environment variable CRM_PASSWORD (never in this repo).
// If the variable is missing, the page stays locked.
// Visitors get a normal login page, because in-app browsers often never show the browser's own password pop-up.
export const config = { matcher: ['/crm', '/crm/:path*', '/api/crm', '/api/hub-admin'] };

const COOKIE = 'lm_crm';
const DAYS = 30;
const PRIVATE = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' };

function same(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Signed with the password itself, so changing CRM_PASSWORD signs every device out.
async function sign(expires, password) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(password), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode('latitude-crm-session:' + expires));
  return [...new Uint8Array(mac)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function hasSession(request, password) {
  const m = (request.headers.get('cookie') || '').match(/(?:^|;\s*)lm_crm=(\d{13})\.([0-9a-f]{64})(?:;|$)/);
  if (!m || Number(m[1]) < Date.now()) return false;
  return same(m[2], await sign(m[1], password));
}

function hasBasic(request, password) {
  const header = request.headers.get('authorization') || '';
  if (!header.startsWith('Basic ')) return false;
  try {
    const decoded = atob(header.slice(6));
    return same(decoded.slice(decoded.indexOf(':') + 1), password);
  } catch (e) { return false; }
}

function loginPage(message) {
  return new Response(`<!doctype html>
<html lang="en-AU"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Log in | Latitude Command Centre</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100vh;min-height:100dvh;display:grid;place-items:center;padding:24px;background:#F3F3F4;color:#0E243F;font:16px/1.5 'Nunito Sans','Avenir Next',system-ui,sans-serif}
main{width:100%;max-width:380px;background:#fff;border-radius:18px;padding:32px 28px;box-shadow:0 12px 32px -18px rgba(14,36,63,.35)}
h1{margin:0 0 20px;font-size:24px;line-height:1.2}
label{display:block;font-weight:700;margin-bottom:6px}
input{width:100%;font:inherit;padding:13px 14px;border:1px solid #8E9AB0;border-radius:10px;color:inherit;background:#fff}
button{width:100%;margin-top:16px;padding:14px;border:0;border-radius:10px;background:#0E243F;color:#fff;font:inherit;font-weight:700;cursor:pointer}
:focus-visible{outline:3px solid #547EBC;outline-offset:2px}
p{margin:0 0 14px;color:#B03A3A;font-weight:700}
.u{position:absolute;left:-9999px}
</style></head><body><main>
<h1>Latitude Command Centre</h1>
${message ? `<p role="alert">${message}</p>` : ''}
<form method="post" action="/crm">
<input class="u" type="text" name="username" value="latitude" autocomplete="username" tabindex="-1" aria-hidden="true">
<label for="pw">Password</label>
<input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
<button type="submit">Log in</button>
</form></main></body></html>`, {
    status: 200,
    headers: { ...PRIVATE, 'Content-Type': 'text/html; charset=utf-8', 'X-Frame-Options': 'DENY' },
  });
}

export default async function middleware(request) {
  const password = process.env.CRM_PASSWORD;
  const { pathname } = new URL(request.url);
  const api = pathname.startsWith('/api/');

  if (password && (await hasSession(request, password) || hasBasic(request, password))) {
    // Logged in: let the request through to the CRM page or its storage API.
    if (api || request.method !== 'POST') return undefined;
  }
  if (api) return new Response(JSON.stringify({ error: 'Log in again at /crm' }), { status: 401, headers: { ...PRIVATE, 'Content-Type': 'application/json' } });
  if (!password) return new Response('Locked', { status: 503, headers: PRIVATE });

  if (request.method === 'POST') {
    let given = '';
    try { given = String((await request.formData()).get('password') || ''); } catch (e) { given = ''; }
    if (!same(given, password)) return loginPage('That password didn’t match. Try again.');
    const expires = String(Date.now() + DAYS * 864e5);
    return new Response(null, {
      status: 303,
      headers: {
        ...PRIVATE,
        Location: '/crm',
        'Set-Cookie': `${COOKIE}=${expires}.${await sign(expires, password)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`,
      },
    });
  }
  return loginPage('');
}
