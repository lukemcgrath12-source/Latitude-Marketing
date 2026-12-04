from gen import *

AREA_LINKS = [
    ('/marketing-sutherland-shire', 'Sutherland Shire', 'Home base. Cronulla to Engadine.', '/project-gymea.jpg'),
    ('/marketing-st-george', 'St George', 'Hurstville, Kogarah, Rockdale and around.', '/assets/trades/sb-team.jpg'),
    ('/marketing-agency-sydney', 'Sydney', 'Trades and local businesses right across Sydney.', '/assets/trades/build-3.jpg'),
    ('/marketing-wollongong', 'Wollongong and the Illawarra', 'Helensburgh down to Kiama.', '/assets/trades/plumb-1.jpg'),
]
VIS = {
 'marketing-st-george': dict(hero='/assets/trades/sb-team.jpg', alt='The Strictly Bins crew in St George', phone='/work/img/strictlybins-m1.jpg', client='Strictly Bins',
   band=[('/assets/trades/sb-team.jpg','Strictly Bins crew','Strictly Bins, St George'),('/assets/trades/air-hero.jpg','Split system by REPAIR HVAC SERVICES','Split install, REPAIR HVAC SERVICES'),('/assets/trades/plumb-1.jpg','Kitchen by LPS Plumbing Group','New build, LPS Plumbing Group')]),
 'marketing-agency-sydney': dict(hero='/assets/trades/build-3.jpg', alt='Commercial roof by Capital Constructor Group in Sydney', phone='/work/img/capital-m1.jpg', client='Capital Constructor Group',
   band=[('/assets/trades/roof-hero.jpg','Colorbond roof by SAL Roofing','Colorbond roof, SAL Roofing'),('/assets/trades/build-1.jpg','Deck by Marschke Brothers Construction','Deck, Marschke Brothers'),('/assets/trades/bro-harbour.jpg','BRO INDUSTRIES harbour job','Harbour job, BRO INDUSTRIES')]),
 'marketing-wollongong': dict(hero='/assets/trades/plumb-hero.jpg', alt='Bathroom plumbed by LPS Plumbing Group', phone='/work/img/lps-m1-v2.jpg', client='LPS Plumbing Group',
   band=[('/assets/trades/plumb-1.jpg','New build kitchen by LPS Plumbing Group','New build, LPS Plumbing Group'),('/assets/trades/plumb-2.jpg','Hot water install by LPS Plumbing Group','Hot water, LPS Plumbing Group'),('/assets/trades/roof-2.jpg','Colorbond roof by SAL Roofing','Colorbond, SAL Roofing')]),
}

def area_page(slug, place, title, desc, tag, h1, sub, words, why_h2, why_paras, proj, faqs, area_ld):
    path = '/' + slug
    schema = ld({"@context": "https://schema.org", "@type": "Service", "serviceType": "Digital Marketing", "name": title.split(' | ')[0],
                 "url": BASE + path, "description": desc, "provider": PROVIDER,
                 "areaServed": [{"@type": "Place", "name": n} for n in area_ld],
                 "audience": {"@type": "BusinessAudience", "name": f"Local businesses in {place}, including trades, retail and service businesses"}}) + \
        crumbs_ld([('Home', '/'), (place, path)]) + faq_ld(faqs)
    others = [l for l in AREA_LINKS if l[0] != path]
    v = VIS[slug]
    body = (hero_visual([('Home', '/'), (place, None)], tag, h1, sub, v['hero'], v['alt'], v['phone'], v['client'])
            + marquee(words)
            + stat('1', 'Person to deal with,<br>start to finish', '', 'Why local matters', why_h2, why_paras)
            + spec(f'What we set up for {place} businesses', 'BUILT TO BE FOUND LOCALLY', 'Everything here is about turning up when someone nearby goes looking.',
                   ['Google Business Profile set up, categorised and posting', 'A website built around the suburbs you actually service',
                    'Service pages written around what locals type into Google', 'Reviews flowing from happy customers to your profile',
                    'Social content made from your real work, not stock photos', 'Meta and Google Ads targeted to your service area only',
                    'Tracking so you can see which calls and enquiries came from where', 'Structured for Google and AI search from day one'])
            + photo_band('Local work we have built for', 'REAL BUSINESSES, REAL JOBS', v['band'])
            + SERVICES_BLOCK
            + midcta('Not sure which stage you are at?', 'That is what the first call is for. We will tell you straight, even if the answer is that you are not ready for ads yet.')
            + projects('Our Work', 'LOCAL BUSINESSES WE WORK WITH', proj)
            + freebuild(f'{slug} free build')
            + faq(faqs)
            + related_img('Other areas we cover', 'WHERE WE WORK', others + [('/tradie-websites', 'Tradie websites', 'Plumbers, roofers, aircon and builders.', '/assets/trades/roof-1.jpg')])
            + cta('HAVE A LOOK AT <em>WHERE YOU STAND</em>', 'Send through your business name and we will come back with what is working, what is not, and what we would fix first. No pitch.'))
    build({'path': path, 'title': title, 'desc': desc, 'schema': schema}, body)

COMMON_TAIL = [
    ("How much does it cost?", "It depends on what you need. You get a fixed number before anything starts, so there are no surprises at the end and no hourly billing."),
    ("Am I locked into a contract?", "No. Everything is month to month. Retainers can be stopped whenever you want, and your website is yours regardless."),
    ("Who actually does the work?", "Luke. There is no account manager and no offshore team. You deal directly with the person doing the work, start to finish."),
]

area_page('marketing-st-george', 'St George',
    'Marketing Agency St George | Latitude Marketing',
    'Websites, Google Business Profiles, social content and ads for St George businesses, from Hurstville and Kogarah to Rockdale and Sans Souci.',
    'Just over the bridge from the Shire',
    ['MARKETING FOR', 'ST GEORGE', '<em>BUSINESSES.</em>'],
    'We build the websites, Google profiles, content and ads that get St George businesses found by people searching nearby. Based next door in the Sutherland Shire, and you deal with Luke the whole way.',
    ['Hurstville', 'Kogarah', 'Rockdale', 'Bexley', 'Sans Souci', 'Kingsgrove', 'Penshurst', 'Mortdale', 'Oatley', 'Carlton'],
    'ST GEORGE SEARCHES <em>LOCALLY</em>',
    ['Someone in Kogarah needing a plumber, a cleaner or a cafe pulls out their phone and picks from the first few results on Google Maps. That shortlist decides who gets the work.',
     'Getting on it is not about a bigger budget. It is about <strong>a properly set up Google Business Profile, a website built around your suburbs and services, and content that shows real work.</strong>',
     'We work with St George businesses already, including Strictly Bins, a bin cleaning crew covering St George, the Shire and Canterbury Bankstown.'],
    ['/work/strictly-bins', '/work/lps-plumbing-group', '/work/repair-hvac-services', '/work/sal-roofing', '/work/bro-industries'],
    [("Do you work with businesses in St George?", "Yes. We are based next door in the Sutherland Shire and work with businesses across St George, from Hurstville and Kogarah to Rockdale, Bexley and Sans Souci. Happy to meet in person."),
     ("Which suburbs do you cover?", "All of St George, plus the Shire, the rest of Sydney and the Illawarra."),
     ("How do I show up on Google Maps in St George?", "It starts with a properly set up Google Business Profile: the right categories, your service area, real photos, regular posts and a steady flow of reviews. A website that backs it up with your services and suburbs makes it stronger."),
     ] + COMMON_TAIL,
    ['St George', 'Hurstville', 'Kogarah', 'Rockdale', 'Bexley', 'Sans Souci', 'Kingsgrove', 'Penshurst', 'Mortdale', 'Oatley'])

area_page('marketing-agency-sydney', 'Sydney',
    'Marketing Agency Sydney for Trades and Local Businesses | Latitude Marketing',
    'A Sydney marketing agency for trades and local businesses. Websites, Google Business Profiles, social content and paid ads, with one person running it start to finish.',
    'Sydney trades and local businesses',
    ['MARKETING FOR', 'SYDNEY LOCAL', '<em>BUSINESSES.</em>'],
    'Websites, Google profiles, content and ads for trades and local businesses right across Sydney. Big brand experience, small agency attention, and you deal with Luke the whole way.',
    ['Sutherland Shire', 'St George', 'Inner West', 'Eastern Suburbs', 'Inner City', 'Lower North Shore', 'Northern Beaches', 'Hills District', 'Western Sydney', 'South West'],
    'SYDNEY IS BIG. YOUR PATCH <em>ISN\'T</em>',
    ["Most local businesses do not need all of Sydney to find them. They need the people in the suburbs they actually work to find them first.",
     'That comes down to <strong>a website built around your services and suburbs, a properly set up Google Business Profile, and ads that only spend where you work.</strong>',
     "Luke spent years running marketing for the Cronulla Sharks, the Australian Turf Club and Tabcorp. Latitude brings that thinking to Sydney trades and local businesses, without the agency layers."],
    ['/work/lps-plumbing-group', '/work/sal-roofing', '/work/repair-hvac-services', '/work/capital-constructor-group', '/work/marschke-brothers-construction', '/work/ready-now-tradie-hire', '/work/new-life-air'],
    [("Do you work with businesses all over Sydney?", "Yes. We are based in the Sutherland Shire and work with trades and local businesses right across Sydney, plus the Illawarra and remotely elsewhere in Australia."),
     ("What kinds of businesses do you work with?", "Mostly trades and service businesses: plumbers, roofers, air conditioning, builders and labour hire. Plus local retailers. If you rely on people nearby finding you, we can help."),
     ("Can you target only the suburbs I work in?", "Yes. Your website, Google Business Profile and ads can all be set up around the areas you actually service, so you are not paying for clicks from the other side of the city."),
     ] + COMMON_TAIL,
    ['Sydney', 'Sutherland Shire', 'St George', 'Inner West', 'Eastern Suburbs', 'Northern Beaches', 'Western Sydney', 'Hills District'])

area_page('marketing-wollongong', 'Wollongong',
    'Marketing Agency Wollongong and the Illawarra | Latitude Marketing',
    'Websites, Google Business Profiles, social content and ads for Wollongong and Illawarra businesses, from Helensburgh and Thirroul to Shellharbour and Kiama.',
    'Straight down the road from the Shire',
    ['MARKETING FOR', 'WOLLONGONG', '<em>BUSINESSES.</em>'],
    'We build the websites, Google profiles, content and ads that get Illawarra businesses found by people searching nearby. Just up the road in the Sutherland Shire, and you deal with Luke the whole way.',
    ['Helensburgh', 'Thirroul', 'Bulli', 'Corrimal', 'Wollongong', 'Figtree', 'Dapto', 'Shellharbour', 'Albion Park', 'Kiama'],
    'THE ILLAWARRA SEARCHES <em>LOCALLY</em>',
    ["Someone in Thirroul needing a roofer or a plumber searches on their phone and calls one of the first few local results. Businesses from Sydney often show up in those results too.",
     'Holding your patch comes down to <strong>a properly set up Google Business Profile, a website built around your Illawarra suburbs, and content that shows real local work.</strong>',
     "Luke studied at the University of Wollongong and is based just up the road in the Shire. We already build for businesses working from Sydney down to the South Coast, like LPS Plumbing Group."],
    ['/work/lps-plumbing-group', '/work/sal-roofing', '/work/repair-hvac-services', '/work/bro-industries'],
    [("Do you work with businesses in Wollongong and the Illawarra?", "Yes. We are based in the Sutherland Shire, a short drive up the road, and work with businesses from Helensburgh down to Kiama. Happy to meet in person."),
     ("We work across Sydney and the South Coast. Can the site cover both?", "Yes. LPS Plumbing Group works from Sydney to the South Coast, and their site has suburb pages from Miranda to Kiama so they show up in both."),
     ("How do I show up on Google Maps in Wollongong?", "It starts with a properly set up Google Business Profile: the right categories, your service area, real photos, regular posts and a steady flow of reviews. A website built around your Illawarra suburbs makes it stronger."),
     ] + COMMON_TAIL,
    ['Wollongong', 'Illawarra', 'Helensburgh', 'Thirroul', 'Bulli', 'Corrimal', 'Dapto', 'Shellharbour', 'Kiama'])
