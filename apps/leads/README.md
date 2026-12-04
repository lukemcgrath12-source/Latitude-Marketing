# Latitude Leads

Lead tracker for Latitude Marketing clients. Separate Vercel project (root directory `apps/leads`), separate private Blob store. Not part of latitudemarketing.au (excluded by `/.vercelignore`).

- `/<client>`: branded app (nla, sal, capital, bevarna, lps, strictlybins). Sign in with email and password.
- `/admin`: Latitude only, behind `ADMIN_PASSWORD`. Invite links, text settings, website form keys.
- `/invite#token`: sets a password from an invite link (7 days).
- `POST /api/intake`: client websites send enquiries here with their `key` from `tenants.json`.

Env vars: `ADMIN_PASSWORD` (set by Luke), `BLOB_READ_WRITE_TOKEN` (from the connected store), optional `SESSION_SECRET`, optional `MOBILE_MESSAGE_USERNAME` / `MOBILE_MESSAGE_PASSWORD` / `MOBILE_MESSAGE_SENDER` for texts.

Client pages are generated from the branded demos in `/preview/<demo>`: run `python3 apps/leads/tools/build.py` after changing a demo.
