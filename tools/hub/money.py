#!/usr/bin/env python3
"""Write crm/hub-money.json (behind the Command Centre password) from Square invoices.

Usage: python3 tools/hub/money.py YYYY-MM-DD <invoices.json>
<invoices.json> is the unedited result of Square invoices list for location LTF4VWX2YGZ7M
(one page of the newest 60 is enough). Only invoices from the last 120 days, or still open, are kept.
"""
import json, os, sys, datetime as dt

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
# Square customer id -> (Hub page, business name on that page)
WHO = {
    'FDCBXH67SYT7P98VFTW262TZ4C': ('pete-m5v8', 'The Gymea Lily'),
    'W5FXHRQ279JS5E1WZ921KRJY80': ('pete-m5v8', 'SportsGift Trophies'),
    'PZY83HN4VSRVA3H947A5WQRT50': ('repair-k8d5', 'REPAIR HVAC SERVICES'),
    '67GZKB1C9CXVA31TVCKQF1B050': ('nla-t6w2', 'New Life Air'),
    'M4WFY5QPDBC4YZX8Y807Q2GAK8': ('gr-h3x7', 'GR Plumbing Maintenance'),
    '1TG6Q1K6TJ21MHF8Q2SZ4Y39J0': ('lps-v9c4', 'LPS Plumbing Group'),
}


def main():
    today = dt.date.fromisoformat(sys.argv[1]); inv = json.load(open(sys.argv[2])).get('invoices', [])
    out = {}
    for i in inv:
        r = i.get('primary_recipient') or {}; w = WHO.get(r.get('customer_id'))
        st = i.get('status'); pr = (i.get('payment_requests') or [{}])[0]
        if not w or st in ('CANCELED', 'DRAFT', 'FAILED', 'REFUNDED'): continue
        due = pr.get('due_date') or ''; amt = (pr.get('computed_amount_money') or {}).get('amount', 0) / 100
        created = (i.get('created_at') or '')[:10]
        open_ = st in ('UNPAID', 'PARTIALLY_PAID', 'SCHEDULED')
        if not open_ and created and (today - dt.date.fromisoformat(created)).days > 120: continue
        name = i.get('title') or ''
        if r.get('company_name') == 'PJ & KM HOLDINGS PTY LTD' and 'Advertising' in name: shop = 'The Gymea Lily'
        else: shop = w[1]
        paid_at = (i.get('updated_at') or '')[:10] if st == 'PAID' else ''
        late = open_ and st != 'SCHEDULED' and due and due < today.isoformat()
        out.setdefault(w[0], []).append({'no': i.get('invoice_number'), 'shop': shop, 'title': name, 'amount': amt, 'due': due, 'status': 'scheduled' if st == 'SCHEDULED' else 'paid' if st == 'PAID' else 'overdue' if late else 'unpaid', 'paid': paid_at, 'url': i.get('public_url') if open_ else None})
    for v in out.values(): v.sort(key=lambda x: x['due'] or '', reverse=True)
    path = os.path.join(ROOT, 'crm', 'hub-money.json')
    json.dump({'updated': today.isoformat(), 'clients': out}, open(path, 'w'), ensure_ascii=False, indent=1); open(path, 'a').write('\n')
    for k, v in out.items(): print(k, len(v), 'invoices,', sum(1 for x in v if x['status'] == 'overdue'), 'overdue')


if __name__ == '__main__':
    main()
