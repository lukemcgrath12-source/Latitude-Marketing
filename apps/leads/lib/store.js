// Private Vercel Blob storage. Every client's data lives under t/<client>/.
const { put, get, list, del, BlobPreconditionFailedError } = require('@vercel/blob');

async function readJSON(path) {
  const r = await get(path, { access: 'private', useCache: false });
  if (!r || r.statusCode !== 200) return { data: null, etag: null };
  const text = await new Response(r.stream).text();
  let data = null;
  try { data = JSON.parse(text); } catch (e) {}
  return { data, etag: r.blob.etag };
}

async function writeJSON(path, data, etag) {
  const opts = { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true, cacheControlMaxAge: 60 };
  if (etag) opts.ifMatch = etag;
  return put(path, JSON.stringify(data), opts);
}

// Read, change and write back, retrying if someone else wrote in between.
async function update(path, fn, fallback) {
  for (let i = 0; i < 5; i++) {
    const { data, etag } = await readJSON(path);
    const next = await fn(data == null ? (typeof fallback === 'function' ? fallback() : fallback) : data);
    if (next === undefined) return data;
    try {
      await writeJSON(path, next, etag || undefined);
      return next;
    } catch (e) {
      const conflict = e instanceof BlobPreconditionFailedError || /precondition|already exists/i.test(String(e && e.message));
      if (!conflict) throw e;
      await new Promise(r => setTimeout(r, 60 + Math.random() * 140));
    }
  }
  throw new Error('Too many conflicting writes to ' + path);
}

async function listPaths(prefix) {
  const out = [];
  let cursor;
  do {
    const r = await list({ prefix, cursor, limit: 1000 });
    r.blobs.forEach(b => out.push(b.pathname));
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  return out;
}

async function remove(path) {
  try { await del(path); } catch (e) {}
}

module.exports = { readJSON, writeJSON, update, listPaths, remove };
