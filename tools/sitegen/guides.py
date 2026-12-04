from gen import *

DATE = '2026-12-04'
GUIDES = []

def guide(slug, title, h1, desc, kicker, summary, body_html, faqs):
    path = '/guides/' + slug
    GUIDES.append((path, kicker, title.split(' | ')[0], summary))
    schema = ld({"@context": "https://schema.org", "@type": "Article", "headline": title.split(' | ')[0], "description": desc,
                 "url": BASE + path, "datePublished": DATE, "dateModified": DATE,
                 "author": {"@type": "Person", "name": "Luke McGrath", "url": BASE + "/about"},
                 "publisher": {"@type": "Organization", "name": "Latitude Marketing", "logo": {"@type": "ImageObject", "url": BASE + "/Latitude_Marketing_Horizontal_Navy.png"}},
                 "image": BASE + "/og-image.png", "mainEntityOfPage": BASE + path}) + \
        crumbs_ld([('Home', '/'), ('Guides', '/guides'), (title.split(' | ')[0], path)]) + faq_ld(faqs)
    article = f'''  <section class="guide">
    <div class="guide-wrap">
      <div class="guide-meta">By Luke McGrath, Latitude Marketing &middot; Updated 4 December 2026</div>
{body_html}
    </div>
  </section>

'''
    body = (hero([('Home', '/'), ('Guides', '/guides'), (kicker, None)], kicker, h1, summary, b1=None)
            + article
            + midcta('Want someone to just do it for you?', "That's the job. Tell us your business and we'll show you what we'd fix first.")
            + faq(faqs, 'QUICK ANSWERS')
            + '%%RELATED%%'
            + freebuild(f'guide {slug} free build')
            + cta('HAVE A LOOK AT <em>WHERE YOU STAND</em>', 'Send through your business name and we will come back with what is working, what is not, and what we would fix first. No pitch.'))
    return path, title, desc, schema, body

PAGES = []

PAGES.append(guide('get-your-business-on-google-maps',
    'How to Get Your Business on Google Maps: A Guide for Sydney Trades | Latitude Marketing',
    ['HOW TO GET', 'ON GOOGLE', '<em>MAPS.</em>'],
    'A plain English guide to setting up and ranking a Google Business Profile for Sydney trades and local businesses: categories, service areas, photos, posts and reviews.',
    'Google Maps',
    'The map results are where most local jobs start. Here is how to set up your Google Business Profile properly and keep it working.',
    '''      <h2>Why the map matters more than your website</h2>
      <p>When someone searches "plumber near me" or "roofer Cronulla", Google shows a map with three businesses under it before any website results. Most people pick from those three.</p>
      <p>That map is powered by your <strong>Google Business Profile</strong>, the free listing that shows your name, reviews, photos, hours and a call button. If it is missing, half finished or not verified, you are not in the running.</p>
      <h2>Step 1: Claim and verify your profile</h2>
      <p>Search your business name on Google. If a profile already exists, claim it. If not, create one at business.google.com.</p>
      <p>Google will ask you to verify that you are a real business. Depending on your business, that can be a video of your vehicle, tools or signage, a phone call or a postcard. Follow it through, because an unverified profile barely shows.</p>
      <div class="callout"><p><strong>Trades without a shopfront:</strong> set yourself up as a service area business and hide your home address. You list the suburbs you cover instead.</p></div>
      <h2>Step 2: Pick the right categories</h2>
      <p>Your primary category is the single biggest setting on the profile. Choose the most specific one that matches the work you want most, like "Roofing contractor" or "Air conditioning contractor", not something broad.</p>
      <p>Then add secondary categories for the other work you do. Only add ones that are true.</p>
      <h2>Step 3: Set your service area properly</h2>
      <p>List the suburbs and regions you actually work in. Keep it realistic. A tight, honest service area tends to do better than claiming the whole of Sydney.</p>
      <h2>Step 4: Fill in everything</h2>
      <ul>
        <li><strong>Services:</strong> add each one with a short description in plain words.</li>
        <li><strong>Hours:</strong> including after hours or weekend work if you do it.</li>
        <li><strong>Phone and website:</strong> use the number you actually answer.</li>
        <li><strong>Description:</strong> what you do, where, and why people choose you. No keyword stuffing.</li>
      </ul>
      <h2>Step 5: Add real photos, and keep adding them</h2>
      <p>Photos of your own jobs, your vehicle and your team. Before and afters work well for trades. Add a few every month. A profile that looks active looks trustworthy.</p>
      <h2>Step 6: Ask every happy customer for a review</h2>
      <p>Reviews are the part most businesses skip and the part that moves the needle. Get the review link from your profile and text it to customers when the job is done and they are happy. Reply to every review, good or bad, briefly and politely.</p>
      <h2>Step 7: Post regularly</h2>
      <p>Google lets you post updates, offers and photos straight to your profile. A short post every week or two, showing a recent job, keeps the profile fresh and gives people a reason to call.</p>
      <h2>Step 8: Back it up with a website</h2>
      <p>The profile gets you seen. The website gets you trusted. When the services and suburbs on your site match your profile, Google has more reason to show you, and people who click through find what they expect.</p>
      <p>If you want this done for you, our <a href="/services/google-business-profile">Google Business Profile setup</a> covers all of the above.</p>''',
    [("Is a Google Business Profile free?", "Yes. Creating and running a Google Business Profile costs nothing. You only pay if you choose to run ads."),
     ("How long does it take to show up on Google Maps?", "Once verified, your profile can appear quickly, but ranking well in your area builds over weeks and months as you add reviews, photos and posts."),
     ("Do I need a shopfront to be on Google Maps?", "No. Trades can be set up as a service area business, which hides your home address and lists the suburbs you cover instead."),
     ("What matters most for ranking on the map?", "Being close to the searcher, choosing the right primary category, having a complete and active profile, and a steady flow of genuine reviews.")]))

PAGES.append(guide('why-your-posts-arent-getting-enquiries',
    "Why Your Social Media Posts Aren't Getting Enquiries | Latitude Marketing",
    ['WHY YOUR POSTS', "AREN'T GETTING", '<em>ENQUIRIES.</em>'],
    'Posting regularly but nothing coming in? Most local businesses have a visibility problem, not a content problem. Here is why, and what to do about it.',
    'Social media',
    "Most local businesses don't have a content problem. They have a visibility problem. Here is what that means and how to fix it.",
    '''      <h2>The problem usually isn't the post</h2>
      <p>You post a good job photo, a few people you already know like it, and nothing else happens. It is easy to blame the content. Usually it is not the content. It is who is seeing it.</p>
      <p>Organic posts mostly reach people who already follow you. If your followers are mates, family and past customers, your posts are being shown to people who are not looking to hire you right now.</p>
      <h2>Posting builds trust. It doesn't build reach.</h2>
      <p>Social content does a real job: when someone finds you, a feed full of recent work tells them you are active, real and good at what you do. That is valuable.</p>
      <p>But it is the last step, not the first. Something else has to put you in front of new people first.</p>
      <h2>Where new customers actually come from</h2>
      <ol>
        <li><strong>Google search and Maps.</strong> People with a problem right now. This is your <a href="/guides/get-your-business-on-google-maps">Google Business Profile</a> and website.</li>
        <li><strong>Paid ads.</strong> Meta and Google Ads put you in front of people who do not follow you yet, in the suburbs you work.</li>
        <li><strong>Referrals.</strong> Still huge for trades, and they check you online before they call.</li>
      </ol>
      <h2>The order that works</h2>
      <p>We think about it as three layers:</p>
      <ul>
        <li><strong>Website: the foundation.</strong> Somewhere to send people that makes calling you easy.</li>
        <li><strong>Content and Google profile: trust.</strong> Proof that you are real, local and good.</li>
        <li><strong>Paid ads: visibility.</strong> The thing that puts you in front of new people at scale.</li>
      </ul>
      <p>Running ads without the first two wastes money. Posting without the third limits you to the people who already know you.</p>
      <h2>Signs this is you</h2>
      <ul>
        <li>Your likes come from the same handful of people</li>
        <li>Enquiries still come mostly from word of mouth</li>
        <li>Your Instagram bio links to nothing, or to a site you would rather people did not see</li>
        <li>You have never run an ad, or you boosted a post once and gave up</li>
      </ul>
      <h2>What to do this month</h2>
      <ol>
        <li>Fix the destination: a website or landing page that loads fast on a phone and makes calling you obvious.</li>
        <li>Set up and fill in your Google Business Profile, then ask your last ten happy customers for a review.</li>
        <li>Keep posting real jobs, but stop expecting posts alone to bring new people.</li>
        <li>Put a small, targeted ad budget behind your best work, aimed only at the suburbs you service.</li>
      </ol>''',
    [("Why do my posts only get likes from people I know?", "Organic posts are mostly shown to your existing followers. If they are friends and past customers, that is who sees your posts. New reach usually needs ads or search."),
     ("Should I stop posting?", "No. Posting builds trust with people who find you. It just should not be your only way of being found."),
     ("Do I need to run ads?", "Not always, and not first. Get your website and Google profile right, then ads make sense when you want more volume than search and referrals bring."),
     ("Is boosting a post the same as running ads?", "Boosting is the simplest form of a Meta ad, with limited targeting and goals. A proper campaign gives you more control over who sees it and what you are paying for.")]))

PAGES.append(guide('what-a-tradie-website-needs',
    'What a Tradie Website Needs to Win the Call: A Checklist | Latitude Marketing',
    ['WHAT A TRADIE', 'WEBSITE', '<em>NEEDS.</em>'],
    'A practical checklist for tradie websites: what needs to be on the page for someone on a phone, in a hurry, to call you instead of the next business.',
    'Tradie websites',
    'Most tradie enquiries happen on a phone, in a hurry. Here is the checklist we build every trade site against.',
    '''      <h2>Start with how people actually use it</h2>
      <p>Someone has a leaking roof, a dead aircon or a blocked drain. They search on their phone, open two or three sites and call one. They are not reading. They are scanning for three things: <strong>can you do it, are you legitimate, and how do I call you.</strong></p>
      <h2>Above the fold, on a phone</h2>
      <ul>
        <li>What you do and where, in one line. "Air conditioning installed and fixed properly across Greater Sydney" beats a slogan.</li>
        <li>A call button that is big, obvious and works with one tap.</li>
        <li>A real photo of your work or your team, not stock.</li>
        <li>A trust signal straight away: licence number, reviews or years in business, only if true.</li>
      </ul>
      <h2>A call button that never leaves</h2>
      <p>On mobile, keep a call bar fixed to the bottom of the screen. Wherever someone scrolls, calling you is one tap away. This is one of the simplest changes with the biggest effect on calls.</p>
      <h2>Services, each with its own page</h2>
      <p>One page listing everything is not enough. Give each service you want more of its own page with real photos and a clear next step. It helps people find exactly what they need and gives Google something specific to show.</p>
      <h2>Suburb pages for where you work</h2>
      <p>If you want more work in certain areas, give them pages. Write them properly, mentioning real jobs and local details, not the same text with the suburb name swapped.</p>
      <h2>Proof</h2>
      <ul>
        <li>Your licence number on every page</li>
        <li>Google reviews pulled onto the site</li>
        <li>Before and after photos of your own jobs</li>
        <li>The brands you install or the builders you work with, if relevant</li>
      </ul>
      <h2>A quote form that does the work</h2>
      <p>Not everyone wants to call. Keep the form short, ask for suburb and job type, and let people upload photos or plans. It saves you a site visit and filters out the tyre kickers.</p>
      <h2>Speed</h2>
      <p>A site that takes too long to load on a phone loses people before they see anything. Compress images, skip heavy sliders and test it on your own phone with one bar of signal.</p>
      <h2>The checklist</h2>
      <ol>
        <li>What you do and where, in one line at the top</li>
        <li>One tap to call, fixed on mobile</li>
        <li>Real job photos throughout</li>
        <li>Licence number and reviews visible early</li>
        <li>A page for each main service</li>
        <li>Pages for the suburbs you want more work in</li>
        <li>A short quote form that takes photos</li>
        <li>Fast on a phone</li>
        <li>Matches your <a href="/guides/get-your-business-on-google-maps">Google Business Profile</a></li>
        <li>Tracking so you know which calls came from the site</li>
      </ol>
      <p>Want to see it in practice? Have a look at <a href="/work/repair-hvac-services">REPAIR HVAC SERVICES</a> or <a href="/work/lps-plumbing-group">LPS Plumbing Group</a>, or see our pages for <a href="/websites-for-plumbers">plumbers</a>, <a href="/websites-for-roofers">roofers</a>, <a href="/websites-for-air-conditioning">air conditioning</a> and <a href="/websites-for-builders">builders</a>.</p>''',
    [("What is the most important thing on a tradie website?", "Making it easy to call you from a phone. A clear line about what you do and where, and a call button that stays on screen."),
     ("Do tradies need a page for every suburb?", "Only for the areas you want more work in, and each one should be written properly, not copied with the suburb name changed."),
     ("Should I show my licence number?", "Yes. It is one of the first things people look for, and it builds trust before they call."),
     ("Should my website have a quote form if people just call?", "Yes. Some people prefer not to call, especially after hours. A short form with photo upload catches those jobs.")]))

PAGES.append(guide('do-i-need-a-website-if-i-have-instagram',
    'Do I Need a Website If I Have Instagram? | Latitude Marketing',
    ['NEED A SITE', 'IF YOU HAVE', '<em>INSTAGRAM?</em>'],
    'Plenty of trades and local businesses run on Instagram alone. Here is what Instagram does well, where it falls short, and when a website starts paying for itself.',
    'Websites vs Instagram',
    'Instagram is a great place to show your work. It is a poor place to be found. Here is the honest answer.',
    '''      <h2>The short answer</h2>
      <p>If you want people who don't already know you to find you, yes. Instagram is excellent at showing work to people who already follow you. It is not where most people go when they need a tradie or a local business today.</p>
      <h2>What Instagram does well</h2>
      <ul>
        <li>Shows your work in a way people trust</li>
        <li>Keeps you front of mind with past customers and locals</li>
        <li>Gives referrals somewhere to check you out</li>
      </ul>
      <h2>Where it falls short</h2>
      <ul>
        <li><strong>It doesn't show up when people search.</strong> Someone typing "builder Miranda" into Google is very unlikely to land on your Instagram.</li>
        <li><strong>It is hard to send people to.</strong> Clients, architects, strata managers and builders want a link with your services, licence and contact details in one place.</li>
        <li><strong>You don't own it.</strong> Algorithm changes, a hacked account or a ban and your shopfront is gone.</li>
        <li><strong>Enquiries get lost in DMs.</strong> A form or a call button is easier to act on and to track.</li>
      </ul>
      <h2>When a website starts paying for itself</h2>
      <p>The tipping point is usually one of these:</p>
      <ul>
        <li>You want work from people outside your network</li>
        <li>Bigger jobs, where people compare two or three businesses before calling</li>
        <li>You want to run ads and need somewhere worth sending the clicks</li>
        <li>You want to show up on Google Maps and in search</li>
      </ul>
      <div class="callout"><p>We built <a href="/work/marschke-brothers-construction">Marschke Brothers Construction</a> their first website after their work had only ever lived on Instagram. Now their projects, services and contact details sit in one place they own.</p></div>
      <h2>You don't have to choose</h2>
      <p>The best setup uses both. Your website is the foundation. Instagram shows the work and builds trust. Your <a href="/guides/get-your-business-on-google-maps">Google Business Profile</a> gets you found. Each one sends people to the others.</p>
      <h2>Not sure what yours would look like?</h2>
      <p>That is why we offer a <a href="#free-build">free homepage build</a>. We make it from your real work, send you a link, and you decide if it is worth finishing.</p>''',
    [("Can I just use Instagram instead of a website?", "You can, but you will mostly reach people who already follow you. A website is what shows up when new customers search on Google."),
     ("Does a website help my Instagram?", "Yes. It gives your bio link somewhere useful to go and turns interested followers into calls and quotes."),
     ("What if I can't afford a full website yet?", "Start with a solid one page site and a Google Business Profile. You can add service and suburb pages later."),
     ("Will I lose my Instagram followers?", "No. Your website sits alongside Instagram. We link them so new work you post shows up on the site too.")]))

GIMG = {'/guides/get-your-business-on-google-maps': '/assets/trades/roof-hero.jpg', '/guides/why-your-posts-arent-getting-enquiries': '/work/img/hvac-s1.jpg',
        '/guides/what-a-tradie-website-needs': '/work/img/hvac-desktop.jpg', '/guides/do-i-need-a-website-if-i-have-instagram': '/assets/trades/build-hero.jpg'}
ALL_GUIDES = [(p[0], g[1], g[2], g[3]) for p, g in zip(PAGES, GUIDES)]
for path, title, desc, schema, body in PAGES:
    rel = [(g[0], g[2], g[3], GIMG[g[0]]) for g in GUIDES if g[0] != path][:3] + [('/tradie-websites', 'Tradie websites', 'What we build for plumbers, roofers, aircon and builders.', '/assets/trades/roof-1.jpg')]
    body = body.replace('%%RELATED%%', related_img('More guides', 'KEEP READING', rel))
    build({'path': path, 'title': title, 'desc': desc, 'schema': schema}, body)

# guides index
cards = '\n'.join(f'''      <a href="{p}"><span class="gl-img"><img src="{GIMG[p]}" alt="" loading="lazy"></span><span class="k">{k}</span><b>{t}</b><span>{s}</span></a>''' for p, k, t, s in GUIDES)
idx_schema = ld({"@context": "https://schema.org", "@type": "CollectionPage", "name": "Guides for local businesses", "url": BASE + "/guides",
                 "description": "Plain English guides on websites, Google Maps, social media and getting found, for Sydney trades and local businesses.",
                 "hasPart": [{"@type": "Article", "headline": t, "url": BASE + p} for p, k, t, s in GUIDES]}) + crumbs_ld([('Home', '/'), ('Guides', '/guides')])
body = (hero([('Home', '/'), ('Guides', None)], 'Free guides', ['PLAIN ANSWERS', 'ON GETTING', '<em>FOUND.</em>'],
             'Straight answers on websites, Google Maps, social media and ads for Sydney trades and local businesses. No jargon, no fluff.', b1=('#guides', 'READ THE GUIDES'))
        + f'''  <section class="gl-sec" id="guides">
    <div class="gl-grid">
{cards}
    </div>
  </section>

'''
        + freebuild('guides free build')
        + cta('HAVE A LOOK AT <em>WHERE YOU STAND</em>', 'Send through your business name and we will come back with what is working, what is not, and what we would fix first. No pitch.'))
build({'path': '/guides', 'title': 'Guides for Sydney Trades and Local Businesses | Latitude Marketing',
       'desc': 'Plain English guides on websites, Google Maps, social media and getting found, for Sydney trades and local businesses.', 'schema': idx_schema}, body)
