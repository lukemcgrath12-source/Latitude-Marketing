// Product search for the shop request page (/request/pete-m5v8). Reads The Gymea Lily's public store search.
const STORE = 'https://thegymealily.com.au';
module.exports = async (req, res) => {
  const q = String((req.query && req.query.q) || '').trim().slice(0, 60);
  if (q.length < 2) return res.status(200).json({ products: [] });
  const p = new URLSearchParams({ q, 'resources[type]': 'product', 'resources[limit]': '8', 'resources[options][unavailable_products]': 'last', 'resources[options][fields]': 'title,vendor,product_type,variants.title' });
  try {
    const r = await fetch(`${STORE}/search/suggest.json?${p}`, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(6000) });
    if (!r.ok) throw new Error('store ' + r.status);
    const j = await r.json();
    const products = ((((j.resources || {}).results || {}).products) || []).map((x) => ({
      title: String(x.title || '').slice(0, 160), price: String(x.price || ''), available: !!x.available,
      url: `${STORE}/products/${x.handle}`, image: String(x.image || '').split('?')[0],
    }));
    res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=3600');
    return res.status(200).json({ products });
  } catch (e) {
    console.error('gl-products', e && e.message);
    return res.status(502).json({ products: [] });
  }
};
