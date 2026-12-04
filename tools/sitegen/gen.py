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
  .gl-grid a{display:flex;flex-direction:column;gap:.6rem;background:#fff;border-radius:18px;padding:2rem;text-decoration:none;color:var(--navy);box-shadow:0 1px 2px rgba(14,36,63,.05),0 14px 30px -20px rgba(14,36,63,.35);transition:transform .25s var(--ease)}
  .gl-grid a:hover{transform:translateY(-3px)}
  .gl-grid a:focus-visible{outline:2px solid var(--blue);outline-offset:3px}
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
