#!/usr/bin/env python3
"""Fill the "live" results on each Latitude Hub page from Metricool analytics.

Usage: python3 tools/hub/results.py YYYY-MM-DD <folder>

<folder> holds one file per Metricool brand, <brandId>.json, each the unedited
result of getAnalyticsDataByMetrics for METRICS below, from the 1st of the month
three months back to today. Writes request/<code>/hub.json -> [name]["live"]:
  week:   the last 7 full days against the 7 before
  months: the last 3 full months, each against the month before
Nothing else in hub.json is touched. A brand with no file is left as it was.
"""
import json, os, sys, datetime as dt

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
BRANDS = {
    'pete-m5v8': [('The Gymea Lily', '6027629'), ('SportsGift Trophies', '6122456')],
    'repair-k8d5': [('REPAIR HVAC SERVICES', '6122462')],
    'nla-t6w2': [('New Life Air', '8615113')],
    'gr-h3x7': [('GR Plumbing Maintenance', '8955472')],
}
METRICS = ['IGEV01', 'IGEV05', 'IGEV06', 'IGEV38', 'FBEV17', 'FBEV49', 'FBEV34', 'GMEV20', 'GMEV24', 'GMEV13']
# label, metrics added together, 'sum' over the days or 'last' value seen
SHOW = [
    ('Instagram views', ['IGEV05'], 'sum'),
    ('Facebook views', ['FBEV49'], 'sum'),
    ('People reached on Instagram', ['IGEV06'], 'sum'),
    ('Likes, comments and shares', ['IGEV38', 'FBEV34'], 'sum'),
    ('Followers', ['IGEV01', 'FBEV17'], 'last'),
    ('Google profile views', ['GMEV20'], 'sum'),
    ('Calls, website clicks and directions from Google', ['GMEV24'], 'sum'),
    ('New Google reviews', ['GMEV13'], 'sum'),
]
MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']


def days(path):
    d = json.load(open(path))
    cols, out = d['headers'][0]['columns'], {}
    for r in d.get('rows', []):
        row = dict(zip(cols, r)); day = row.pop('evdate', None)
        if not day: continue
        day = dt.date(int(day[:4]), int(day[4:6]), int(day[6:8]))
        for k, v in row.items():
            if v is not None: out.setdefault(day, {})[k] = float(v)
    return out


def value(d, a, b, ms, how):
    """Total (or last value) of metrics ms over days a..b inclusive. None if no data at all."""
    got = False
    if how == 'sum':
        t = 0.0
        for day, row in d.items():
            if a <= day <= b:
                for m in ms:
                    if m in row: t += row[m]; got = True
        return round(t) if got else None
    t = 0.0
    for m in ms:
        last = [row[m] for day, row in sorted(d.items()) if day <= b and m in row and (day >= a - dt.timedelta(days=45))]
        if last: t += last[-1]; got = True
    return round(t) if got else None


def active(d, a, b):
    """A period counts once its views add up to something, so a quiet start isn't compared."""
    return (value(d, a, b, ['IGEV05', 'FBEV49'], 'sum') or 0) >= 50


def has(d, a, b, m):
    return any(a - dt.timedelta(days=45) <= day <= b and m in row for day, row in d.items())


def nums(d, a, b, pa, pb):
    out = []; fair = active(d, pa, pb)
    for label, ms, how in SHOW:
        if how == 'last':
            ms = [m for m in ms if has(d, a, b, m)]
            if fair and any(not has(d, pa, pb, m) for m in ms): fair_here = False
            else: fair_here = fair
        else: fair_here = fair
        if not ms: continue
        cur = value(d, a, b, ms, how)
        if cur is None: continue
        if how == 'sum' and cur == 0 and value(d, pa, pb, ms, how) in (None, 0): continue
        n = {'label': label, 'cur': cur}; prev = value(d, pa, pb, ms, how) if fair_here else None
        if prev is not None: n['prev'] = prev
        out.append(n)
    return out


def month_start(y, m):
    while m < 1: m += 12; y -= 1
    while m > 12: m -= 12; y += 1
    return dt.date(y, m, 1)


def spark(d, a, b):
    """Daily views (Instagram and Facebook together) from a to b, for the little bar charts."""
    out, day = [], a
    while day <= b:
        row = d.get(day, {}); out.append(round(row.get('IGEV05', 0) + row.get('FBEV49', 0))); day += dt.timedelta(days=1)
    return out


def live(d, today):
    end = today - dt.timedelta(days=1); start = end - dt.timedelta(days=6)
    week = {'from': start.isoformat(), 'to': end.isoformat(), 'nums': nums(d, start, end, start - dt.timedelta(days=7), start - dt.timedelta(days=1)), 'spark': spark(d, start - dt.timedelta(days=7), end)}
    months = []
    for k in (1, 2, 3):
        a = month_start(today.year, today.month - k); b = month_start(a.year, a.month + 1) - dt.timedelta(days=1)
        pa = month_start(a.year, a.month - 1); pb = a - dt.timedelta(days=1)
        if not active(d, a, b): continue
        n = nums(d, a, b, pa, pb)
        if not n: continue
        months.append({'ym': a.strftime('%Y-%m'), 'name': f'{MONTH[a.month - 1]} {a.year}', 'before': MONTH[pa.month - 1], 'nums': n, 'spark': spark(d, a, b)})
    return {'asof': today.isoformat(), 'week': week, 'months': months}


def main():
    today = dt.date.fromisoformat(sys.argv[1]); folder = sys.argv[2]
    for code, brands in BRANDS.items():
        path = os.path.join(ROOT, 'request', code, 'hub.json'); hub = json.load(open(path)); changed = False
        for name, bid in brands:
            f = os.path.join(folder, bid + '.json')
            if not os.path.exists(f): print(f'{name}: no file, left as it was'); continue
            l = live(days(f), today); hub.setdefault(name, {})['live'] = l; changed = True
            print(f"{name}: week {len(l['week']['nums'])} numbers, {len(l['months'])} months")
        if changed:
            with open(path, 'w') as fh: json.dump(hub, fh, ensure_ascii=False, indent=1); fh.write('\n')


if __name__ == '__main__':
    main()
