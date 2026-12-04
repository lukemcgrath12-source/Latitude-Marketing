import re, json, html, os
import os
LM = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
T = open(f'{LM}/marketing-sutherland-shire.html').read()
TR = open(f'{LM}/tradie-websites.html').read()
BASE = 'https://www.latitudemarketing.au'

def cut(s, a, b):
    i = s.index(a); j = s.index(b, i); return s[i:j]

SERVICES_BLOCK = cut(T, '  <!-- ══ THE SYSTEM ══ -->', '  <!-- ══ MID CTA ══ -->')
FREEBUILD = cut(T, '  <!-- ══ FREE HOMEPAGE BUILD ══ -->', '  <!-- ══ FAQ ══ -->')
ARROW = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="7" y1="17" x2="17" y2="7"></line><polyline points="7 7 17 7 17 17"></polyline></svg>'

CARDS = {}
for f in ['index.html', 'marketing-sutherland-shire.html', 'tradie-websites.html', 'services.html']:
    for m in re.finditer(r'<a class="pj-card" href="([^"]+)">.*?</a>\n', open(f'{LM}/{f}').read(), re.S):
        CARDS.setdefault(m.group(1), m.group(0))

def card(href, img, tag, client, title, desc, link='View case study'):
    return f'''        <a class="pj-card" href="{href}">
          <div class="pj-card-img" style="background-image:url('{img}'); background-position: center top;"></div>
          <div class="pj-card-shade"></div>
          <span class="pj-tag">{tag}</span>
          <div class="pj-card-inner">
            <div class="pj-client">{client}</div>
            <h3 class="pj-title">{title}</h3>
            <p class="pj-desc">{desc}</p>
            <span class="pj-link">{link} {ARROW}</span>
          </div>
        </a>
'''
CARDS['/work/marschke-brothers-construction'] = card('/work/marschke-brothers-construction', '/work/img/marschke-desktop.jpg', 'Website Build', 'MARSCHKE BROTHERS CONSTRUCTION', 'From Instagram only to a proper home online', 'A first website for a Sydney building crew whose work had only ever lived on Instagram.')
CARDS['/work/ready-now-tradie-hire'] = card('/work/ready-now-tradie-hire', '/work/img/readynow-desktop.jpg', 'Website + Booking', 'READY NOW TRADIE HIRE', 'Labour hire you can book online', 'A website with online booking for a labour hire business supplying workers across Sydney.')
CARDS['/work/strictly-bins'] = card('/work/strictly-bins', '/work/img/strictlybins-desktop.jpg', 'Brand + Website + Print', 'STRICTLY BINS', 'A fresh brand for a St George bin cleaning crew', 'Brand, website and print for a bin cleaning business covering St George, the Shire and Canterbury Bankstown.')

def esc(s): return html.escape(s, quote=True)

def head(page):
    s = T
    t, d, url = page['title'], page['desc'], BASE + page['path']
    s = re.sub(r'<title>.*?</title>', f'<title>{esc(t)}</title>', s, count=1)
    s = s.replace('Marketing Agency Sutherland Shire | Latitude Marketing', esc(t))
    s = s.replace('Sutherland Shire marketing agency. Websites, Google Business Profiles, social content and ads that get local businesses found, from Cronulla to Engadine.', esc(d))
    s = s.replace('https://www.latitudemarketing.au/marketing-sutherland-shire"', url + '"')
    # page specific schema
    a = s.index('</head>\n'); b = s.index('</head>\n<body>')
    s = s[:a] + '</head>\n\n' + page['schema'] + '\n' + s[b:]
    return s

EXTRA_CSS = '''
<style>
  .eleven-src{display:block;margin-top:.9rem;font-size:.7rem;color:var(--muted);letter-spacing:.02em;}
  .rel-links{background:var(--cream2);padding:4.5rem 4rem}
  .rel-links h2{font-size:clamp(1.4rem,2.4vw,1.9rem);font-weight:800;letter-spacing:-.01em;margin:.4rem 0 1.6rem}
  .rel-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem}
  .rel-grid a{display:block;background:#fff;border-radius:16px;padding:1.4rem 1.5rem;text-decoration:none;color:var(--navy);box-shadow:0 1px 2px rgba(14,36,63,.05),0 12px 28px -20px rgba(14,36,63,.35);transition:transform .25s var(--ease),box-shadow .25s}
  .rel-grid a:hover{transform:translateY(-3px);box-shadow:0 1px 2px rgba(14,36,63,.05),0 18px 34px -18px rgba(14,36,63,.4)}
  .rel-grid a:focus-visible{outline:2px solid var(--blue);outline-offset:3px}
  .rel-grid b{display:block;font-size:1.02rem;font-weight:800;margin-bottom:.35rem}
  .rel-grid span{font-size:.88rem;line-height:1.55;color:var(--muted)}
  @media (max-width:1000px){.rel-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:640px){.rel-links{padding:3.5rem 1.5rem}.rel-grid{grid-template-columns:1fr}}
  .guide{background:#fff;padding:5rem 4rem 6rem}
  .guide-wrap{max-width:46rem;margin:0 auto}
  .guide-meta{font-size:.8rem;color:var(--muted);letter-spacing:.04em;margin-bottom:2.5rem;padding-bottom:1.5rem;border-bottom:1px solid rgba(14,36,63,.1)}
  .guide h2{font-size:clamp(1.45rem,2.6vw,1.95rem);font-weight:800;letter-spacing:-.015em;line-height:1.2;margin:3rem 0 1rem}
  .guide h2:first-of-type{margin-top:0}
  .guide p,.guide li{font-size:1.06rem;line-height:1.75;color:#2b3d55}
  .guide p{margin:0 0 1.15rem}
  .guide ul,.guide ol{margin:0 0 1.4rem 1.25rem;display:grid;gap:.55rem}
  .guide strong{color:var(--navy)}
  .guide a{color:var(--blue);text-underline-offset:3px}
  .guide .callout{background:var(--cream);border-left:4px solid var(--blue);border-radius:0 14px 14px 0;padding:1.4rem 1.6rem;margin:2rem 0}
  .guide .callout p{margin:0}
  .guide .src{font-size:.82rem;color:var(--muted)}
  @media (max-width:640px){.guide{padding:3.5rem 1.5rem 4rem}}
  .gl-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.25rem;max-width:1200px;margin:0 auto}
  .gl-grid a{overflow:hidden;display:flex;flex-direction:column;gap:.6rem;background:#fff;border-radius:18px;padding:2rem;text-decoration:none;color:var(--navy);box-shadow:0 1px 2px rgba(14,36,63,.05),0 14px 30px -20px rgba(14,36,63,.35);transition:transform .25s var(--ease)}
  .gl-grid a:hover{transform:translateY(-3px)}
  .gl-grid a:focus-visible{outline:2px solid var(--blue);outline-offset:3px}
  .gl-img{display:block;height:200px;margin:-2rem -2rem .6rem;overflow:hidden;border-radius:18px 18px 0 0}.gl-img img{width:100%;height:100%;object-fit:cover;object-position:center;display:block;transition:transform .9s cubic-bezier(.16,1,.3,1)}.gl-grid a:hover .gl-img img{transform:scale(1.05)}
  .gl-grid .k{font-size:.68rem;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:var(--blue)}
  .gl-grid b{font-size:1.35rem;font-weight:800;line-height:1.25}
  .gl-grid span{font-size:.95rem;line-height:1.6;color:var(--muted)}
  .gl-sec{padding:5rem 4rem 6rem}
  @media (max-width:760px){.gl-grid{grid-template-columns:1fr}.gl-sec{padding:3.5rem 1.5rem 4rem}}
</style>
'''

def hero(crumbs, tag, lines, sub, b1=('#free-build', 'GET A FREE HOMEPAGE'), b2=('/contact', 'Book a call')):
    cr = ' &nbsp;/&nbsp; '.join(f'<a href="{h}">{n}</a>' if h else n for n, h in crumbs)
    hl = '\n'.join(f'        <span class="hline"><span>{l}</span></span>' for l in lines)
    btns = f'<a href="{b1[0]}" class="btn-dark">{b1[1]}</a>\n        <a href="{b2[0]}" class="btn-ghost">{b2[1]}</a>' if b1 else ''
    return f'''  <!-- ══ HERO ══ -->
  <section class="sub-hero">
    <div class="film-grain" aria-hidden="true"></div>
    <div class="sub-hero-inner">
      <div class="sub-hero-crumb">{cr}</div>
      <div class="hero-tag">{tag}</div>
      <h1 class="hero-h1">
{hl}
      </h1>
      <p class="hero-sub">{sub}</p>
      <div class="hero-btns">
        {btns}
      </div>
    </div>
  </section>

'''

def marquee(words):
    w = ''.join(f'<span>{x}</span><span class="mdot">·</span>' for x in words) * 2
    return f'''  <div class="marquee-wrap" aria-hidden="true">
    <div class="marquee-track">
      {w}
    </div>
  </div>

'''

def stat(num, unit, src, eyebrow, h2, paras):
    p = '\n'.join(f'        <p>{x}</p>' for x in paras)
    s = f'\n        <span class="eleven-src">{src}</span>' if src else ''
    return f'''  <section class="eleven-section">
    <div class="section-wrap eleven-grid">
      <div class="reveal">
        <div class="eleven-num">{num}</div>
        <span class="eleven-unit">{unit}</span>{s}
      </div>
      <div class="eleven-text reveal d2">
        <div class="eyebrow">{eyebrow}</div>
        <h2 class="display">{h2}</h2>
{p}
      </div>
    </div>
  </section>

'''
STAT87 = ('87%', 'of Aussies look you up<br>online before they hire', 'Source: BrightLocal consumer research')

def spec(eyebrow, h2, p, items):
    it = '\n'.join(f'        <div class="spec-item">{x}</div>' for x in items)
    return f'''  <section class="spec-section">
    <div class="section-wrap">
      <div class="spec-head reveal">
        <div class="eyebrow">{eyebrow}</div>
        <h2 class="display">{h2}</h2>
        <p>{p}</p>
      </div>
      <div class="spec-grid reveal d1">
{it}
      </div>
    </div>
  </section>

'''

def midcta(h3, p, btn=('/contact', 'BOOK A DISCOVERY CALL')):
    return f'''  <section class="mid-cta">
    <div class="mid-cta-inner reveal">
      <div class="mid-cta-text">
        <h3>{h3}</h3>
        <p>{p}</p>
      </div>
      <a href="{btn[0]}" class="btn-dark">{btn[1]}</a>
    </div>
  </section>

'''

def projects(eyebrow, h2, hrefs):
    c = '\n'.join(CARDS[h] for h in hrefs)
    return f'''  <section class="projects-section" id="work">
    <div class="projects-inner">
      <div class="projects-header pj-gutter reveal">
        <div>
          <div class="eyebrow">{eyebrow}</div>
          <h2 class="display">{h2}</h2>
        </div>
        <div class="projects-header-actions">
          <a href="/work" class="view-all">See all our work</a>
          <div class="pj-nav">
            <button class="pj-btn" id="pjPrev" type="button" aria-label="Previous project"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg></button>
            <button class="pj-btn" id="pjNext" type="button" aria-label="Next project"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg></button>
          </div>
        </div>
      </div>

      <div class="pj-track pj-gutter reveal" id="pjTrack">

{c}
      </div>

      <div class="pj-dots" id="pjDots"></div>
    </div>
  </section>

'''

def freebuild(source):
    return FREEBUILD.replace('value="sutherland-shire free build"', f'value="{source}"')

def faq(items, h2='THE QUESTIONS WE GET ASKED MOST'):
    d = '\n'.join(f'''        <details{' open' if i == 0 else ''}>
          <summary>{q}</summary>
          <div class="faq-answer">{a}</div>
        </details>''' for i, (q, a) in enumerate(items))
    return f'''  <section class="faq-section">
    <div class="section-wrap">
      <div class="reveal">
        <div class="eyebrow">Straight answers</div>
        <h2 class="display">{h2}</h2>
      </div>

      <div class="faq-list reveal d1">
{d}
      </div>
    </div>
  </section>

'''

def related(eyebrow, h2, links):
    a = '\n'.join(f'      <a href="{h}"><b>{t}</b><span>{d}</span></a>' for h, t, d in links)
    return f'''  <section class="rel-links">
    <div class="section-wrap">
      <div class="eyebrow">{eyebrow}</div>
      <h2>{h2}</h2>
      <div class="rel-grid">
{a}
      </div>
    </div>
  </section>

'''

def cta(h2, p):
    return f'''  <section class="cta-section">
    <div class="cta-inner reveal">
      <div class="cta-text">
        <div class="eyebrow" style="color:rgba(255,255,255,.35)">Ready when you are</div>
        <h2>{h2}</h2>
        <p>{p}</p>
      </div>
      <div class="cta-right">
        <a href="/contact" class="btn-white">BOOK A DISCOVERY CALL</a>
        <span class="cta-note" style="text-align:center;width:100%;">Free &middot; No obligation &middot; 20 minutes</span>
      </div>
    </div>
  </section>


'''

PROVIDER = {"@type": "LocalBusiness", "name": "Latitude Marketing", "url": BASE, "email": "info@latitudemarketing.au", "telephone": "+61435547317",
            "image": BASE + "/Latitude_Marketing_Horizontal_Navy.png",
            "address": {"@type": "PostalAddress", "addressLocality": "Sutherland Shire", "addressRegion": "NSW", "addressCountry": "AU"},
            "founder": {"@type": "Person", "name": "Luke McGrath"}}

def ld(o): return '<script type="application/ld+json">\n' + json.dumps(o, ensure_ascii=False) + '\n</script>\n'

def crumbs_ld(items):
    return ld({"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": BASE + p} for i, (n, p) in enumerate(items)]})

def faq_ld(items):
    strip = lambda x: re.sub('<[^>]+>', '', x)
    return ld({"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": strip(q), "acceptedAnswer": {"@type": "Answer", "text": strip(a)}} for q, a in items]})

def build(page, body):
    s = head(page)
    s = s.replace('</head>\n<body>', EXTRA_CSS + '</head>\n<body>', 1)
    a = s.index('  <!-- ══ HERO ══ -->'); b = s.index('<footer>')
    s = s[:a] + body + s[b:]
    # absolute asset paths so pages work in sub folders
    s = re.sub(r'(src|href)="(?!https?:|/|#|mailto:|tel:|data:|javascript:)([^"]+\.(?:png|jpg|jpeg|webp|svg|mp4|js|css|ico))"', r'\1="/\2"', s)
    s = re.sub(r"url\('(?!https?:|/|data:)([^']+)'\)", r"url('/\1')", s)
    out = LM + page['path'] + '.html'
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w').write(s)
    print('wrote', out, len(s))

# ---------- richer components ----------
ICONS = {
 'phone': '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
 'pages': '<rect x="4" y="3" width="13" height="16" rx="2"/><path d="M8 21h11a2 2 0 0 0 2-2V7"/><path d="M8 8h5M8 12h5"/>',
 'pin': '<path d="M12 22s7-6.1 7-12a7 7 0 0 0-14 0c0 5.9 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
 'shield': '<path d="M12 3l8 3v6c0 5-3.5 8.5-8 9-4.5-.5-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 'star': '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
 'upload': '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
 'store': '<path d="M3 9l1.5-5h15L21 9"/><path d="M4 9v11h16V9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
 'chart': '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 'camera': '<path d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="4"/>',
 'bolt': '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
 'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 'tag': '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
 'list': '<path d="M9 6h12M9 12h12M9 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>',
 'link': '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
 'ads': '<path d="M3 11l15-6v14L3 13z"/><path d="M7 13v5a2 2 0 0 0 4 0v-4"/>',
}
def icon(k): return f'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[k]}</svg>'

def hero_visual(crumbs, tag, lines, sub, photo, photo_alt, phone, client, b1=('#free-build', 'GET A FREE HOMEPAGE'), b2=('/contact', 'Book a call')):
    cr = ' &nbsp;/&nbsp; '.join(f'<a href="{h}">{n}</a>' if h else n for n, h in crumbs)
    hl = '\n'.join(f'          <span class="hline"><span>{l}</span></span>' for l in lines)
    return f'''  <!-- ══ HERO ══ -->
  <section class="sub-hero hv">
    <div class="film-grain" aria-hidden="true"></div>
    <div class="sub-hero-inner hv-grid">
      <div class="hv-copy">
        <div class="sub-hero-crumb">{cr}</div>
        <div class="hero-tag">{tag}</div>
        <h1 class="hero-h1">
{hl}
        </h1>
        <p class="hero-sub">{sub}</p>
        <div class="hero-btns">
          <a href="{b1[0]}" class="btn-dark">{b1[1]}</a>
          <a href="{b2[0]}" class="btn-ghost">{b2[1]}</a>
        </div>
      </div>
      <div class="hv-art" aria-hidden="false">
        <figure class="hv-photo"><img src="{photo}" alt="{photo_alt}" width="900" height="1100" fetchpriority="high"><span class="hv-tint"></span></figure>
        <div class="hv-phone"><img src="{phone}" alt="{client} website on a phone" width="390" height="844"></div>
        <div class="hv-chip"><span class="hv-dot"></span>Live site for {client}</div>
      </div>
    </div>
  </section>

'''

def photo_band(eyebrow, h2, items):
    figs = '\n'.join(f'''      <figure class="pb-fig reveal{' d1' if i == 1 else ' d2' if i == 2 else ''}"><img src="{img}" alt="{alt}" loading="lazy"><span class="pb-tint"></span><figcaption>{cap}</figcaption></figure>''' for i, (img, alt, cap) in enumerate(items))
    return f'''  <section class="pb">
    <div class="section-wrap">
      <div class="pb-head reveal"><div class="eyebrow">{eyebrow}</div><h2 class="display">{h2}</h2></div>
      <div class="pb-grid">
{figs}
      </div>
    </div>
  </section>

'''

def spec_dark(eyebrow, h2, p, items, phone, client):
    cards = '\n'.join(f'''        <div class="sd-card reveal{' d1' if i % 2 else ''}"><span class="sd-ic">{icon(k)}</span><span>{t}</span></div>''' for i, (k, t) in enumerate(items))
    return f'''  <section class="sd">
    <div class="section-wrap sd-grid">
      <div class="sd-left reveal">
        <div class="eyebrow" style="color:var(--blue-l)">{eyebrow}</div>
        <h2 class="display">{h2}</h2>
        <p>{p}</p>
        <div class="sd-phone"><img src="{phone}" alt="{client} website on a phone" loading="lazy" width="390" height="844"></div>
      </div>
      <div class="sd-cards">
{cards}
      </div>
    </div>
  </section>

'''

def related_img(eyebrow, h2, links):
    a = '\n'.join(f'''      <a href="{h}" class="ri"><img src="{img}" alt="" loading="lazy"><span class="ri-shade"></span><span class="ri-txt"><b>{t}</b><span>{d}</span></span><span class="ri-go">{ARROW}</span></a>''' for h, t, d, img in links)
    return f'''  <section class="rel-links">
    <div class="section-wrap">
      <div class="eyebrow">{eyebrow}</div>
      <h2>{h2}</h2>
      <div class="ri-grid">
{a}
      </div>
    </div>
  </section>

'''

EXTRA_CSS = EXTRA_CSS.replace('</style>', '''
  /* hero with visual */
  .sub-hero.hv{padding-bottom:5rem}
  .hv-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:3.5rem;align-items:center;max-width:1240px}
  .hv-art{position:relative;height:540px;margin-top:2.5rem}
  .hv-photo{position:absolute;right:0;top:0;width:82%;height:100%;margin:0;border-radius:28px;overflow:hidden;box-shadow:0 2px 4px rgba(14,36,63,.06),0 30px 60px -24px rgba(14,36,63,.45);transform:rotate(1.5deg)}
  .hv-photo img{width:100%;height:100%;object-fit:cover;display:block;animation:hvzoom 14s cubic-bezier(.2,.7,.2,1) both}
  .hv-tint{position:absolute;inset:0;background:linear-gradient(to top,rgba(14,36,63,.55),rgba(14,36,63,0) 55%),linear-gradient(135deg,rgba(84,126,188,.25),rgba(84,126,188,0) 60%);mix-blend-mode:multiply}
  .hv-phone{position:absolute;left:0;bottom:-28px;width:210px;border-radius:34px;background:var(--navy);padding:9px;box-shadow:0 2px 6px rgba(14,36,63,.2),0 40px 70px -24px rgba(14,36,63,.6);transform:rotate(-5deg);animation:hvphone 1.2s cubic-bezier(.16,1,.3,1) .35s both}
  .hv-phone img{display:block;width:100%;height:410px;object-fit:cover;object-position:top;border-radius:26px}
  .hv-chip{position:absolute;right:22px;bottom:24px;display:inline-flex;align-items:center;gap:.55rem;background:rgba(255,255,255,.95);color:var(--navy);font-size:.78rem;font-weight:700;letter-spacing:.03em;padding:.6rem 1rem;border-radius:100px;box-shadow:0 14px 30px -12px rgba(14,36,63,.45);animation:hvchip .9s cubic-bezier(.16,1,.3,1) .9s both}
  .hv-dot{width:8px;height:8px;border-radius:50%;background:#2fb67c;box-shadow:0 0 0 4px rgba(47,182,124,.2)}
  @keyframes hvzoom{from{transform:scale(1.12)}to{transform:scale(1)}}
  @keyframes hvphone{from{opacity:0;transform:translateY(60px) rotate(-5deg)}to{opacity:1;transform:rotate(-5deg)}}
  @keyframes hvchip{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
  @media (max-width:960px){.hv-grid{grid-template-columns:1fr;gap:2.5rem}.hv-art{height:420px;max-width:520px}.hv-phone{width:150px;border-radius:26px;padding:7px}.hv-phone img{border-radius:20px;height:290px}}
  @media (max-width:520px){.hv-art{height:360px}.hv-photo{width:86%}.hv-chip{right:12px;bottom:14px;font-size:.7rem}}
  /* photo band */
  .pb{background:var(--cream);padding:6rem 4rem}
  .pb-head{margin-bottom:2.5rem;max-width:44rem}
  .pb-grid{display:grid;grid-template-columns:1.25fr 1fr 1fr;gap:1.1rem}
  .pb-fig{position:relative;margin:0;border-radius:22px;overflow:hidden;height:440px;box-shadow:0 1px 2px rgba(14,36,63,.05),0 20px 40px -24px rgba(14,36,63,.45)}
  .pb-fig:nth-child(2){margin-top:3rem}
  .pb-fig img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .9s cubic-bezier(.16,1,.3,1)}
  .pb-fig:hover img{transform:scale(1.05)}
  .pb-tint{position:absolute;inset:0;background:linear-gradient(to top,rgba(0,0,0,.6),rgba(0,0,0,0) 50%),rgba(14,36,63,.12);mix-blend-mode:multiply}
  .pb-fig figcaption{position:absolute;left:1.1rem;bottom:1rem;right:1.1rem;color:#fff;font-size:.82rem;font-weight:700;letter-spacing:.04em}
  @media (max-width:900px){.pb{padding:4rem 1.5rem}.pb-grid{grid-template-columns:1fr 1fr}.pb-fig{height:300px}.pb-fig:nth-child(2){margin-top:0}.pb-fig:first-child{grid-column:1/-1;height:340px}}
  /* dark spec */
  .sd{background:var(--navy);color:#C9D3E3;padding:7rem 4rem;position:relative;overflow:hidden}
  .sd::before{content:'';position:absolute;inset:0;background:radial-gradient(60% 50% at 15% 20%,rgba(84,126,188,.28),transparent 70%),radial-gradient(40% 40% at 90% 90%,rgba(84,126,188,.18),transparent 70%);pointer-events:none}
  .sd-grid{display:grid;grid-template-columns:.9fr 1.1fr;gap:4rem;align-items:start;position:relative}
  .sd .display{color:#fff}
  .sd-left p{margin-top:1.1rem;font-size:1.05rem;line-height:1.7;max-width:28rem}
  .sd-phone{margin-top:2.5rem;width:250px;border-radius:38px;background:#061424;padding:10px;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 40px 80px -20px rgba(0,0,0,.6);transform:rotate(-3deg)}
  .sd-phone img{display:block;width:100%;height:500px;object-fit:cover;object-position:top;border-radius:29px}
  .sd-cards{display:grid;grid-template-columns:1fr 1fr;gap:1rem}
  .sd-card{display:flex;gap:1rem;align-items:flex-start;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);border-radius:18px;padding:1.35rem 1.3rem;color:#fff;font-size:.98rem;line-height:1.5;font-weight:600;transition:transform .35s cubic-bezier(.16,1,.3,1),background-color .35s}
  .sd-card:hover{transform:translateY(-3px);background:rgba(255,255,255,.08)}
  .sd-ic{flex:0 0 42px;height:42px;border-radius:12px;background:rgba(84,126,188,.22);color:#a9c4ea;display:flex;align-items:center;justify-content:center}
  @media (max-width:960px){.sd{padding:4.5rem 1.5rem}.sd-grid{grid-template-columns:1fr;gap:2.5rem}.sd-phone{display:none}}
  @media (max-width:560px){.sd-cards{grid-template-columns:1fr}}
  /* image link cards */
  .ri-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem}
  .ri{position:relative;display:block;height:300px;border-radius:20px;overflow:hidden;color:#fff;text-decoration:none;box-shadow:0 1px 2px rgba(14,36,63,.05),0 18px 36px -22px rgba(14,36,63,.5)}
  .ri img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .9s cubic-bezier(.16,1,.3,1)}
  .ri:hover img{transform:scale(1.06)}
  .ri:focus-visible{outline:2px solid var(--blue);outline-offset:3px}
  .ri:active{transform:scale(.99)}
  .ri-shade{position:absolute;inset:0;background:linear-gradient(to top,rgba(8,20,36,.88) 8%,rgba(8,20,36,.15) 62%),rgba(14,36,63,.15);mix-blend-mode:multiply}
  .ri-txt{position:absolute;left:1.3rem;right:3.4rem;bottom:1.2rem;display:grid;gap:.35rem}
  .ri-txt b{font-size:1.2rem;font-weight:800;letter-spacing:-.01em}
  .ri-txt span{font-size:.86rem;line-height:1.5;color:rgba(255,255,255,.82)}
  .ri-go{position:absolute;right:1.1rem;bottom:1.2rem;width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;transition:transform .35s cubic-bezier(.16,1,.3,1),background-color .35s}
  .ri:hover .ri-go{transform:translate(2px,-2px);background:var(--blue)}
  @media (max-width:1000px){.ri-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media (max-width:560px){.ri-grid{grid-template-columns:1fr}.ri{height:220px}}
  @media (prefers-reduced-motion:reduce){.hv-photo img,.hv-phone,.hv-chip{animation:none}}
</style>''')
