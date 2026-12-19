#!/usr/bin/env python3
"""Bedah data dompet-hold.json: pola masuk/keluar per wallet, jenis, avgBuy,
untuk merancang klasifikasi SIKAP HOLDER berbasis bukti nyata."""
import json, statistics, re

DB = '/home/z/my-project/db/elsa/dompet-hold.json'
raw = open(DB, encoding='utf-8').read()
j = json.loads(raw)
ws = j['wallets']

print('at:', j['at'])
print('n wallets:', len(ws))
print('fields per wallet:', sorted(ws[0].keys()))
print()

jenis = {}
for w in ws:
    jenis[w['jenis']] = jenis.get(w['jenis'], 0) + 1
print('jenis distribution:', jenis)

label = {}
for w in ws:
    if w.get('label'):
        label[w['label']] = label.get(w['label'], 0) + 1
print('labels:', label)
print()

# Pola aliran: masuk vs keluar relatif holding
def rasio(w):
    nt = w.get('netTransferTerlihat') or {}
    masuk = nt.get('masuk') or 0
    keluar = nt.get('keluar') or 0
    hold = w['holding'] or 1
    return masuk, keluar, masuk / hold, keluar / hold

kats = {'MASUK_DOMINAN': [], 'KELUAR_DOMINAN': [], 'TIDUR': [], 'PUTAR': [], 'NOL': []}
for w in ws:
    masuk, keluar, mi, ki = rasio(w)
    if masuk == 0 and keluar == 0:
        kats['NOL'].append(w)
    elif mi < 0.05 and ki < 0.05:
        kats['TIDUR'].append(w)
    elif ki > mi * 0.8:
        kats['PUTAR'].append(w)
    elif mi > ki * 2:
        kats['MASUK_DOMINAN'].append(w)
    else:
        kats['KELUAR_DOMINAN'].append(w)

for k, lst in kats.items():
    supply = sum(w.get('pctSupply') or 0 for w in lst)
    ncost = sum(1 for w in lst if w.get('avgBuy'))
    print(f"{k}: n={len(lst)} pctSupply={supply:.2f}% punyaCostBasis={ncost}")
print()

# Cost basis distribution (wallet with avgBuy)
costs = [(w['avgBuy'], w['holding']) for w in ws if w.get('avgBuy')]
if costs:
    harga = j.get('hargaKini') or 0
    median_c = statistics.median([c for c, _ in costs])
    tot_h = sum(h for _, h in costs)
    wavg_c = sum(c * h for c, h in costs) / tot_h
    print(f"hargaKini cache: ${harga}")
    print(f"median cost basis (n={len(costs)}): ${median_c:.6f}")
    print(f"weighted cost basis (by holding): ${wavg_c:.6f}")
    if harga:
        print(f"harga kini / median cost = {harga/median_c:.3f}x ; / weighted = {harga/wavg_c:.3f}x")
    pnls = [w['uPnlPct'] for w in ws if w.get('avgBuy') and w.get('uPnlPct') is not None]
    print(f"uPnlPct: median={statistics.median(pnls):.1f}% min={min(pnls):.1f}% max={max(pnls):.1f}%")
print()

# Contoh tiap kategori: alamat, holding, masuk/keluar, label, jenis, avgBuy
for k, lst in kats.items():
    print(f"--- {k} (3 contoh) ---")
    for w in sorted(lst, key=lambda x: -(x.get('pctSupply') or 0))[:3]:
        masuk, keluar, mi, ki = rasio(w)
        print(f"  #{w['peringkat']} {w['alamatPendek']} jenis={w['jenis']} label={w.get('label')} "
              f"hold={w['holding']:.0f} masuk={masuk:.0f} keluar={keluar:.0f} "
              f"avgBuy={w.get('avgBuy')} n={w.get('avgBuyN')}")
print()

# Sumber transfer info: avgBuySumber teks — pola
src = {}
for w in ws:
    s = w.get('avgBuySumber') or ''
    key = s.split('·')[0].strip()[:60] if s else '(kosong)'
    src[key] = src.get(key, 0) + 1
for k2, v in sorted(src.items(), key=lambda x: -x[1]):
    print(f"  avgBuySumber[{v}]: {k2}")
print()
print('kejujuran:')
for c in j.get('kejujuran', []):
    print(' -', c[:130])
