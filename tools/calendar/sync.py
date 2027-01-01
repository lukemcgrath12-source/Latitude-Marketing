"""Bring the client calendars in line with Metricool.

  python3 tools/calendar/sync.py YYYY-MM-DD <folder>

<folder> holds one Metricool getScheduledPosts result per brand, named <brandId>.json.
Only request/<code>/calendar.json is changed. Ideas, asks, ads and planned posts are kept.
Brands with no file are left alone.
"""
import datetime as dt, glob, json, os, re, sys
BRANDS = {'6027629': ('pete-m5v8', 'The Gymea Lily'), '6122456': ('pete-m5v8', 'SportsGift Trophies'),
          '6122462': ('repair-k8d5', None), '8615113': ('nla-t6w2', None), '8955472': ('gr-h3x7', None)}
NAMES = {'repair-k8d5': 'REPAIR HVAC SERVICES', 'nla-t6w2': 'New Life Air', 'gr-h3x7': 'GR Plumbing Maintenance'}
NET = {'instagram': 'Instagram', 'facebook': 'Facebook', 'gmb': 'Google', 'googlebusiness': 'Google', 'gbp': 'Google', 'linkedin': 'LinkedIn', 'tiktok': 'TikTok'}
today, folder = sys.argv[1], sys.argv[2]
dt.date.fromisoformat(today)
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'request')
key = lambda t: re.sub(r'[^a-z0-9]+', '', (t or '').lower())[:60]
slug = lambda t: re.sub(r'[^a-z0-9]+', '-', t.lower()).strip('-')[:40]
mins = lambda t: (lambda m: (int(m[1]) % 12 + 12 * (m[3] == 'pm')) * 60 + int(m[2] or 0) if m else 0)(re.match(r'(\d+)(?:\.(\d+))?(am|pm)', t or ''))

def clock(h, m): return f"{h % 12 or 12}{'.%02d' % m if m else ''}{'am' if h < 12 else 'pm'}"

cals, notes = {}, []
for bid, (code, shop) in BRANDS.items():
    f = os.path.join(folder, bid + '.json')
    if not os.path.exists(f): notes.append(f'{shop or NAMES[code]}: no Metricool file, left alone'); continue
    data = json.load(open(f)).get('data')
    if not isinstance(data, list): sys.exit(f'{f}: no data list, nothing changed')
    path = os.path.join(root, code, 'calendar.json')
    cal = cals.setdefault(path, json.load(open(path)))
    posts, skip, seen = cal['posts'], set(cal.get('skip', [])), set()
    for p in data:
        kinds = {(p.get(n) or {}).get('type') for n in ('instagramData', 'facebookData')} - {None}
        if p.get('draft') or 'STORY' in kinds or p['id'] in skip or not (p.get('text') or '').strip(): continue
        d, t = p['publicationDate']['dateTime'].split('T'); time = clock(*map(int, t.split(':')[:2]))
        states = {x.get('status') for x in p['providers']}
        name = shop or NAMES[code]
        if states & {'ERROR', 'FAILED'}: notes.append(f'{name}: {d} post failed on a channel, check Metricool')
        st = 'posted' if 'PUBLISHED' in states else 'booked'
        if st == 'booked' and d < today: notes.append(f'{name}: {d} post never went out'); continue
        lines = [l.strip() for l in p['text'].split('\n') if l.strip()]
        old = next((x for x in posts if x.get('mid') == p['id']), None) or next((x for x in posts if 'mid' not in x and x.get('shop') == shop and x.get('kind') not in ('Ads', 'Filming') and key(x.get('text')) and key(x['text']) == key(p['text'])), None)
        if not old:
            title = re.sub(r'[.!]$', '', lines[0]); title = title if len(title) <= 60 else title[:57].rsplit(' ', 1)[0] + '...'
            old = {'id': slug(f"{'gl' if bid == '6027629' else 'sg' if shop else code[:3]}-{d[5:]}-{title}"), 'title': title}
            if shop: old['shop'] = shop
            posts.append(old); notes.append(f'{name}: added {d} {title}')
        elif (old['date'], old.get('time'), old['status']) != (d, time, st): notes.append(f"{name}: {old['title']} now {d} {time}, {st}")
        img = next((m for m in p.get('media') or [] if re.search(r'\.(jpe?g|png|webp)$', m, re.I)), None)
        new, media = old.get('mid') != p['id'], [m for m in p.get('media') or [] if re.search(r'\.(jpe?g|png|webp|mp4|mov)$', m, re.I)]
        old.update(mid=p['id'], date=d, time=time, status=st, text=p['text'].strip(), on=sorted({NET.get(x['network'].lower(), x['network'].title()) for x in p['providers']}))
        old.pop('need', None)
        # Once booked, show exactly what Metricool will post
        if new or not old.get('img'):
            if img: old['img'] = img
            old.pop('posters', None); old.pop('media', None)
            if len(media) > 1 or (media and not img): old['media'] = media
        if 'REEL' in kinds: old['kind'] = 'Reel'
        seen.add(p['id'])
    def keep(x):
        if x.get('shop') != shop: return True
        if x['status'] == 'posted': return x['date'][:7] >= (dt.date.fromisoformat(today).replace(day=1) - dt.timedelta(days=1)).strftime('%Y-%m')
        if x.get('mid') and x['mid'] not in seen: notes.append(f"{shop or NAMES[code]}: {x['title']} ({x['date']}) is no longer in Metricool, removed"); return False
        if (x.get('end') or x['date']) < today: notes.append(f"{shop or NAMES[code]}: {x['title']} ({x['date']}) passed without being booked, removed"); return False
        return True
    cal['posts'] = [x for x in posts if keep(x)]
for path, cal in cals.items():
    cal['updated'] = today; cal['posts'].sort(key=lambda x: (x['date'], mins(x.get('time'))))
    ids = [x['id'] for x in cal['posts']]; assert len(ids) == len(set(ids)), 'two posts share an id'
    json.dump(cal, open(path, 'w'), ensure_ascii=False, indent=1)
print('\n'.join(notes) or 'No changes to posts')
