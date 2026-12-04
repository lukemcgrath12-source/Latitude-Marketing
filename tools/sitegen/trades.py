from gen import *

TRADE_LINKS = [
    ('/websites-for-plumbers', 'Plumbers', 'Emergency call outs and builder work, on one site.', '/assets/trades/plumb-hero.jpg'),
    ('/websites-for-roofers', 'Roofers', 'Storm season leads and re-roof quotes.', '/assets/trades/roof-hero.jpg'),
    ('/websites-for-air-conditioning', 'Air conditioning', 'Installs, repairs and the 38 degree day.', '/assets/trades/air-1.jpg'),
    ('/websites-for-builders', 'Builders', 'Big jobs that get checked before they get called.', '/assets/trades/build-hero.jpg'),
]
GUIDE_CARD = ('/guides', 'Free guides', 'Plain answers on Google, websites and getting found.', '/work/img/hvac-desktop.jpg')

ICON_FOR = [('call', 'phone'), ('page for', 'pages'), ('Pages for', 'pages'), ('page for each', 'pages'), ('Suburb', 'pin'), ('Licence', 'shield'), ('review', 'star'), ('form', 'upload'),
            ('Google Business', 'store'), ('Tracking', 'chart'), ('photos', 'camera'), ('Photos', 'camera'), ('galleries', 'camera'), ('Ads', 'ads'), ('ads', 'ads'), ('brands', 'tag'),
            ('after hours', 'clock'), ('process', 'list'), ('Instagram', 'link'), ('Leak', 'bolt')]
def pick(t):
    for k, v in ICON_FOR:
        if k in t: return v
    return 'pages'

VIS = {}

def trade_page(slug, name, title, desc, h1, sub, words, st_eyebrow, st_h2, st_paras, sp_eyebrow, sp_h2, sp_p, items, mid, proj_h2, proj, faqs, cta_h2, cta_p):
    v = VIS[slug]
    path = '/' + slug
    schema = ld({"@context": "https://schema.org", "@type": "Service", "serviceType": "Website design and local marketing",
                 "name": title.split(' | ')[0], "url": BASE + path, "description": desc, "provider": PROVIDER,
                 "areaServed": [{"@type": "City", "name": "Sydney"}, {"@type": "Place", "name": "Sutherland Shire"}, {"@type": "Place", "name": "Illawarra"}],
                 "audience": {"@type": "BusinessAudience", "name": name}}) + \
        crumbs_ld([('Home', '/'), ('Tradie Websites', '/tradie-websites'), (name, path)]) + faq_ld(faqs)
    others = [l for l in TRADE_LINKS if l[0] != path]
    body = (hero_visual([('Home', '/'), ('Tradie Websites', '/tradie-websites'), (name, None)], f'Websites and marketing for {name.lower()}', h1, sub, v['hero'], v['hero_alt'], v['phone'], v['client'])
            + marquee(words)
            + stat(*STAT87, st_eyebrow, st_h2, st_paras)
            + photo_band('Real jobs from our clients', v['band_h2'], v['band'])
            + spec_dark(sp_eyebrow, sp_h2, sp_p, [(pick(t), t) for t in items], v['phone2'], v['client'])
            + midcta(*mid)
            + projects('Proof, not promises', proj_h2, proj)
            + freebuild(f'{slug} free build')
            + faq(faqs)
            + related_img('Other trades', 'WE ALSO BUILD FOR', others + [GUIDE_CARD])
            + cta(cta_h2, cta_p))
    build({'path': path, 'title': title, 'desc': desc, 'schema': schema}, body)

VIS['websites-for-plumbers'] = dict(client='LPS Plumbing Group', hero='/assets/trades/plumb-hero.jpg', hero_alt='Walk in shower plumbed by LPS Plumbing Group',
    phone='/work/img/lps-m1-v2.jpg', phone2='/work/img/lps-m2-v2.jpg', band_h2='THE WORK SELLS THE NEXT JOB',
    band=[('/assets/trades/plumb-1.jpg', 'New build kitchen plumbing by LPS Plumbing Group', 'New build kitchen, LPS Plumbing Group'),
          ('/assets/trades/plumb-2.jpg', 'Heat pump hot water install by LPS Plumbing Group', 'Hot water install, LPS Plumbing Group'),
          ('/assets/trades/bro-harbour.jpg', 'BRO INDUSTRIES on a harbour job in Sydney', 'Harbour job, BRO INDUSTRIES')])
VIS['websites-for-roofers'] = dict(client='SAL Roofing', hero='/assets/trades/roof-hero.jpg', hero_alt='Aerial view of a Colorbond roof by SAL Roofing',
    phone='/work/img/salroofing-m1.jpg', phone2='/work/img/salroofing-m2.jpg', band_h2='ROOFS SELL ROOFS',
    band=[('/assets/trades/roof-2.jpg', 'Colorbond roofing by SAL Roofing', 'Colorbond re-roof, SAL Roofing'),
          ('/assets/trades/roof-1.jpg', 'Capital Constructor Group crew re-sheeting a roof', 'Re-sheet, Capital Constructor Group'),
          ('/assets/trades/roof-3.jpg', 'Roof and gutter junction by Capital Constructor Group', 'Roof junction, Capital Constructor Group')])
VIS['websites-for-air-conditioning'] = dict(client='REPAIR HVAC SERVICES', hero='/assets/trades/air-hero.jpg', hero_alt='Wall mounted split system installed by REPAIR HVAC SERVICES',
    phone='/work/img/hvac-m1.jpg?v=2', phone2='/work/img/hvac-m2.jpg?v=2', band_h2='SHOW THE INSTALL, NOT A STOCK UNIT',
    band=[('/assets/trades/air-1.jpg', 'Mitsubishi Electric outdoor unit installed by REPAIR HVAC SERVICES', 'Outdoor unit, REPAIR HVAC SERVICES'),
          ('/assets/trades/air-3.jpg', 'Split system installed by NEW LIFE AIR in Sutherland', 'Split system, NEW LIFE AIR'),
          ('/assets/trades/air-2.jpg', 'Commercial air conditioning by NEW LIFE AIR', 'Commercial job, NEW LIFE AIR')])
VIS['websites-for-builders'] = dict(client='Marschke Brothers Construction', hero='/assets/trades/build-hero.jpg', hero_alt='Pergola built by Marschke Brothers Construction',
    phone='/work/img/marschke-m1.jpg', phone2='/work/img/marschke-m2.jpg', band_h2='YOUR PROJECTS DO THE SELLING',
    band=[('/assets/trades/build-1.jpg', 'Deck built by Marschke Brothers Construction', 'Deck, Marschke Brothers Construction'),
          ('/assets/trades/build-2.jpg', 'Kitchen by Marschke Brothers Construction', 'Kitchen, Marschke Brothers Construction'),
          ('/assets/trades/build-3.jpg', 'Commercial roofing by Capital Constructor Group', 'Commercial roof, Capital Constructor Group')])

trade_page('websites-for-plumbers', 'Plumbers',
    'Websites for Plumbers Sydney | Latitude Marketing',
    'Plumber websites built to win the emergency call and the builder work. Service and suburb pages, Google Business Profile and a quote form that takes plans and photos.',
    ['WEBSITES FOR', 'SYDNEY', '<em>PLUMBERS.</em>'],
    'Burst pipes get searched on a phone in a hurry. Builder work gets checked properly before anyone calls. We build plumber websites that win both, and you deal with Luke the whole way.',
    ['Blocked drains', 'Hot water', 'Gas fitting', 'Leak detection', 'Bathroom renovations', 'New build rough-in', 'Stormwater', '24/7 emergency'],
    'How people find a plumber', "THE HOT WATER JUST <em>DIED</em>",
    ["Nobody browses for a plumber. They search on their phone, look at the first few results and call whoever looks legitimate and close by.",
     "Builders work differently. They check your licence, your past jobs and whether you look like you can handle a full rough-in before they send plans.",
     "A good plumber site does both: <strong>one tap to call for the emergency, and enough proof for the builder to send you the job.</strong>"],
    'What goes into a plumber site', 'BUILT FOR THE CALL OUT AND THE QUOTE', 'Everything on the page is there to get the phone ringing or the plans landing in your inbox.',
    ['One tap to call, on every page, on every phone', 'A page for each service you want more of, from hot water to rough-in',
     'Suburb pages for the areas you actually work', 'Licence number and insurances up front',
     'Your Google reviews shown on the site', 'A quote form that takes photos and builder plans',
     'Google Business Profile set up to match the site', 'Tracking so you know which calls came from where'],
    ('Want more builder work, or more call outs?', "Tell us which, and we'll show you what we'd build first. Straight answers, no pitch."),
    'PLUMBERS WE BUILD FOR', ['/work/lps-plumbing-group', '/work/bro-industries'],
    [("Do plumbers really need a website if word of mouth is working?", "Word of mouth still gets checked. Most people look you up before they call, even when a mate recommended you. If there is nothing to find, or the site looks dated, some of those referrals never ring."),
     ("Can a website help me win more builder work?", "Yes. Builders want to see your licence, your past projects and that you can handle new builds. We built LPS Plumbing Group a site with new build pages and a quote form that takes plans and photos, so builders can send the job straight through."),
     ("Should I have a page for every suburb?", "For the areas you want more work in, yes. A page for each service and each key suburb gives Google something specific to show when someone nearby searches. We write them properly, not copy and paste."),
     ("Do you put my licence number on the site?", "Yes, on every page. It is one of the first things people look for before they trust a plumber with their house."),
     ("Do you run Google Ads for plumbers?", "We can, once the site and Google Business Profile are ready to convert the clicks. Plenty of plumbers get what they need from a solid site and profile first. We will tell you if ads are worth it."),
     ("Am I locked into a contract?", "No. Everything is month to month, and the website is yours regardless.")],
    'SEE WHAT YOUR SITE <em>COULD LOOK LIKE</em>', "Send through your business name. We'll come back with what's working, what's not and what we'd fix first.")

trade_page('websites-for-roofers', 'Roofers',
    'Websites for Roofers Sydney | Latitude Marketing',
    'Roofing websites that turn storm season searches into calls and re-roof enquiries into quotes. Real job photos, suburb pages, Google Business Profile and ads.',
    ['WEBSITES FOR', 'SYDNEY', '<em>ROOFERS.</em>'],
    'After a storm, people search for a roofer on their phone and call the first one that looks the real deal. We build roofing websites that make sure that is you, and you deal with Luke the whole way.',
    ['Roof leaks', 'Colorbond re-roofs', 'Roof restoration', 'Gutters and downpipes', 'Box gutters', 'Storm damage', 'Roof inspections', 'Strata maintenance'],
    'How people find a roofer', "THE STORM HIT. NOW THEY'RE <em>SEARCHING</em>",
    ["Roofing work comes in two kinds. The urgent leak that needs someone today, and the big re-roof that gets two or three quotes.",
     "Both start the same way: a search on a phone. The roofer with real job photos, clear services and reviews close by gets the call.",
     "Your site needs to <strong>make the urgent call easy and make the big quote feel like a safe decision.</strong>"],
    'What goes into a roofing site', 'BUILT TO WIN THE LEAK AND THE RE-ROOF', 'Built around your actual roofs, not stock photos of someone else\'s.',
    ['Before and after photos of your own roofs', 'Leak and storm call outs front and centre with one tap to call',
     'Pages for re-roofs, restorations, gutters and inspections', 'Suburb pages for the areas you want more work in',
     'Licence number, insurances and warranties up front', 'Google reviews shown on the site',
     'A quote form that takes photos of the roof', 'Google Ads ready for storm season searches'],
    ('Storm season is the busiest time to be found.', "Let's make sure your site and Google profile are ready before the next one hits."),
    'ROOFERS WE BUILD FOR', ['/work/sal-roofing', '/work/capital-constructor-group'],
    [("What should a roofing website show?", "Your own work. Before and after photos, the materials you use, your licence and your reviews. People want to see roofs you have done, close to where they live."),
     ("Can you help us get more re-roof and restoration jobs?", "Yes. Big jobs get compared, so the site needs dedicated pages for re-roofs and restorations, clear proof and an easy quote form. That is how we approached SAL Roofing's Colorbond work."),
     ("Do you build for commercial and strata roofing?", "Yes. Capital Constructor Group's site is pitched at the strata and property managers who sign off on roof and gutter work, not just homeowners."),
     ("Should we run ads in storm season?", "Often, yes. Urgent leak searches spike after storms, and Google Ads put you at the top while it matters. We set it up so the spend only runs in your service area."),
     ("How do we show up on Google Maps?", "A properly set up Google Business Profile with the right categories, your service area, real roof photos, regular posts and steady reviews. We set it up and keep it active."),
     ("Am I locked into a contract?", "No. Everything is month to month, and the website is yours regardless.")],
    'SEE WHAT YOUR SITE <em>COULD LOOK LIKE</em>', "Send through your business name. We'll come back with what's working, what's not and what we'd fix first.")

trade_page('websites-for-air-conditioning', 'Air conditioning',
    'Websites for Air Conditioning Businesses Sydney | Latitude Marketing',
    'Websites for air conditioning installers and HVAC businesses. A call button that follows the scroll, real job photos, brands you install and Google Business Profile.',
    ['WEBSITES FOR', 'AIR CON', '<em>BUSINESSES.</em>'],
    'Nobody shops for an air conditioner on a mild day. They search when it is hot, the unit has quit or the quote is due. We build HVAC websites that get the call, and you deal with Luke the whole way.',
    ['Split systems', 'Ducted', 'Repairs', 'Servicing', 'Installs', 'Commercial', 'After hours', 'Not cooling'],
    'How people find an aircon tech', "IT'S 38 DEGREES AND THE AIRCON <em>QUIT</em>",
    ["That is when your phone should ring. People search on their phone, sweaty and in a hurry, and call the first business that looks reliable and close by.",
     "Installs are different. They compare brands, prices and reviews before booking a quote.",
     "Your site needs <strong>a call button that never leaves the screen, the brands you install and real photos of your work.</strong>"],
    'What goes into an aircon site', 'BUILT FOR THE HOT DAY', 'Every section is built to turn a hot, frustrated search into a phone call.',
    ['A call button that stays on screen as people scroll', 'The brands you install and service, front and centre',
     'Your after hours and weekend availability made obvious', 'Real job photos, not stock units on white backgrounds',
     'A page for installs, repairs, servicing and commercial', 'Licence number and reviews in the first glance',
     'Google Business Profile set up to match', 'Ads ready for the first hot week of summer'],
    ('Summer is when the searches spike.', "Get your site and Google profile ready before the first heatwave, not during it."),
    'AIR CONDITIONING BUSINESSES WE BUILD FOR', ['/work/repair-hvac-services', '/work/new-life-air'],
    [("What should an air conditioning website show?", "Your own installs, the brands you work with, your licence, your reviews and how fast people can reach you. Most visitors are on a phone and want to call, so the call button matters more than anything else on the page."),
     ("We are a brand new business. Is it worth building a site now?", "Yes. REPAIR HVAC SERVICES and New Life Air both started with no online presence at all. We built their sites, set up their Google profiles and launched their social so they had a foundation from day one."),
     ("Should I show the brands I install?", "Yes. People often search by brand, and seeing Mitsubishi or Daikin on your site tells them you know the gear. Only list brands you actually install."),
     ("When should I run ads?", "Before summer. Searches for aircon repairs and installs jump in the first hot week. Ads set up in spring are ready when it counts."),
     ("Can you set up our Google Business Profile?", "Yes. Categories, service area, photos, posts and a simple way to ask for reviews. It is usually the quickest win for a new HVAC business."),
     ("Am I locked into a contract?", "No. Everything is month to month, and the website is yours regardless.")],
    'SEE WHAT YOUR SITE <em>COULD LOOK LIKE</em>', "Send through your business name. We'll come back with what's working, what's not and what we'd fix first.")

trade_page('websites-for-builders', 'Builders',
    'Websites for Builders Sydney | Latitude Marketing',
    'Builder and construction websites that show your projects, explain your process and bring in serious enquiries. Project galleries, licence up front and Google Business Profile.',
    ['WEBSITES FOR', 'SYDNEY', '<em>BUILDERS.</em>'],
    'Renovations, extensions and new builds are big decisions. People check you properly before they call. We build builder websites that pass that check, and you deal with Luke the whole way.',
    ['Renovations', 'Extensions', 'Knockdown rebuilds', 'Carpentry', 'Decks and pergolas', 'Commercial fit outs', 'New homes', 'Labour hire'],
    'How people choose a builder', 'BIG JOBS GET <em>CHECKED</em> BEFORE THEY GET CALLED',
    ["Nobody hires a builder off one search. They look at your past projects, read reviews, check your licence and compare you with two or three others.",
     "Instagram helps, but it is hard to send a client, an architect or a developer to a feed. A proper site puts your best work, your process and your credentials in one place.",
     "The goal is simple: <strong>make the serious enquiries easy and the tyre kickers rare.</strong>"],
    'What goes into a builder site', 'BUILT TO PASS THE CHECK', 'Your projects do the selling. The site makes them easy to see and easy to act on.',
    ['Project galleries with your own photos', 'A clear process from first call to handover',
     'Licence number and insurances up front', 'Reviews from past clients',
     'An enquiry form that asks for plans, budget and timing', 'Pages for each type of work you want more of',
     'Your Instagram linked in, so new work shows up', 'Google Business Profile set up to match'],
    ('Living off Instagram and referrals?', "That works until it doesn't. Let's give your work a proper home online."),
    'BUILDERS AND CONSTRUCTION CREWS WE WORK WITH', ['/work/marschke-brothers-construction', '/work/capital-constructor-group', '/work/ready-now-tradie-hire'],
    [("We get most of our work from referrals. Why do we need a website?", "Referrals still check you out online. A site with your projects and process turns a referral into a booked meeting instead of a maybe."),
     ("We only have Instagram. Is that enough?", "Instagram is good for showing work, but it is hard to send clients, architects or developers to a feed. Marschke Brothers Construction went from Instagram only to a proper site that shows their work in one place."),
     ("Can the enquiry form filter out tyre kickers?", "Yes. Asking for the project type, suburb, budget range and timing up front means the enquiries you get are ones worth calling back."),
     ("Do you build for commercial construction?", "Yes. We have built for commercial roofing and labour hire businesses that sell to builders, developers and property managers."),
     ("Should we show prices?", "Usually not for builds. Show the types of projects you take on and a typical starting point if you are comfortable, so people self select."),
     ("Am I locked into a contract?", "No. Everything is month to month, and the website is yours regardless.")],
    'SEE WHAT YOUR SITE <em>COULD LOOK LIKE</em>', "Send through your business name. We'll come back with what's working, what's not and what we'd fix first.")
