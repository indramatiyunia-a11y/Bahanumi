#!/usr/bin/env python3
"""Kalibrasi detektor kejutan (pump/dump) WALLSTREET vs candle jam-an nyata."""
import json, statistics as st

d = json.load(open('/home/z/my-project/db/elsa/riwayat_jam.json'))
c = d['data']
n = len(c)
print(f'n candle: {n}  rentang: {n/24:.0f} hari')
print('harga terakhir:', c[-1]['c'])

vols = [x['v'] for x in c]
med24 = st.median(vols[-720:]) if len(vols) >= 720 else st.median(vols)
medAll = st.median(vols)
print(f'vol median 30h-hari terakhir: {med24:,.0f} | semua: {medAll:,.0f}')

# distribusi return 6 jam
r6 = []
for i in range(len(c) - 6):
    if c[i]['c'] > 0:
        r6.append(c[i + 6]['c'] / c[i]['c'] - 1)
r6.sort()
import math
def pct(p):
    return r6[min(len(r6) - 1, int(p * len(r6)))]
print('return-6j p50/p90/p95/p97.5/p99/p99.9: '
      f'{pct(0.5)*100:+.1f}% {pct(0.90)*100:+.1f}% {pct(0.95)*100:+.1f}% {pct(0.975)*100:+.1f}% {pct(0.99)*100:+.1f}% {pct(0.999)*100:+.1f}%')
print('p1/p5 (bawah):', f'{pct(0.01)*100:+.1f}%', f'{pct(0.05)*100:+.1f}%')

def deteksi(minR6, minDump, volX, gap=12):
    evts, i = [], 0
    while i < len(c) - 30:
        if c[i]['c'] <= 0:
            i += 1; continue
        ret = c[i + 6]['c'] / c[i]['c'] - 1
        vsum = sum(x['v'] for x in c[i + 1:i + 7]) / 6
        vx = vsum / med24 if med24 > 0 else 0
        if ret >= minR6 and vx >= volX:
            # puncak dalam 6j berikut
            seg = c[i:i + 7]
            peak = max(s['h'] for s in seg)
            after = c[i + 6:i + 30]
            nasib = 'DISTRIBUSI' if after and min(s['l'] for s in after) <= peak * (1 - 0.15) else 'BERTAHAN'
            evts.append({'i': i, 't': c[i]['t'], 'jenis': 'PUMP', 'd': ret * 100, 'vx': vx, 'nasib': nasib})
            i += gap
        elif ret <= minDump and vx >= volX:
            seg = c[i:i + 7]
            low = min(s['l'] for s in seg)
            after = c[i + 6:i + 30]
            evts.append({'i': i, 't': c[i]['t'], 'jenis': 'DUMP', 'd': ret * 100, 'vx': vx,
                         'nasib': 'BERTAHAN' if after and max(s['h'] for s in after) >= low * 1.15 else 'LANJUT_TURUN'})
            i += gap
        else:
            i += 1
    return evts

for th, dump, vx in [(0.15, -0.12, 2.0), (0.20, -0.15, 2.5), (0.25, -0.18, 3.0), (0.30, -0.20, 3.0)]:
    e = deteksi(th, dump, vx)
    pumps = [x for x in e if x['jenis'] == 'PUMP']
    dist = [x for x in pumps if x['nasib'] == 'DISTRIBUSI']
    print(f'\nTH naik>{th*100:.0f}% vol>{vx}x dump<{dump*100:.0f}% → total {len(e)} (PUMP {len(pumps)}, DUMP {len(e)-len(pumps)}) | pump→retrace-15%: {len(dist)}')
    for x in e[-5:]:
        import datetime as dt
        w = dt.datetime.utcfromtimestamp(x['t'] / 1000).strftime('%Y-%m-%d %H:%M')
        print('   ', w, x['jenis'], f"{x['d']:+.0f}%", f"vol {x['vx']:.1f}x", x['nasib'])
