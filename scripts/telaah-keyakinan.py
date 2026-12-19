#!/usr/bin/env python3
# TELAAH KEPERCAYAAN — kenapa keyakinan keputusan final rata-rata ~60 dan
# tak pernah nembus 99. Membaca data HIDUP (bukan karangan):
#   1. db/elsa/radar-roso/radar.json  -> f1 (kepercayaan, bbm, terms+dasar)
#   2. db/elsa/mossad/laporan.json    -> keyakinan agent (formula 45+45×konsensus, cap 90)
#   3. /api/elsa (arena payload)      -> arahFull.bukti = 14 kursi dewan
# Menghitung: batas struktural tiap komponen + kompak dewan yang BELUM dihitung
# siapa pun (telaah: kursi dewan tak pernah masuk keyakinan keputusan final).
import json, math, urllib.request

R = '/home/z/my-project/db/elsa'

# --- 1) F1 radar organ ---
f1 = None
try:
    radar = json.load(open(f'{R}/radar-roso/radar.json'))
    f1 = radar.get('f1', {})
except Exception as e:
    print('radar.json tak terbaca:', e)

if f1:
    terms = f1.get('terms', [])
    wPenuh = sum(t.get('w', 0) for t in terms)
    bukti_credit = sum(t['w'] * min(1, abs(t['term']) * 2 + 0.3) for t in terms if t.get('dasar') == 'BUKTI')
    camp_credit  = sum(t['w'] * min(1, abs(t['term']) * 2 + 0.3) for t in terms if t.get('dasar') == 'CAMPURAN')
    kepercayaan_sekarang = round(bukti_credit / wPenuh * 100)
    kepercayaan_setengah = round((bukti_credit + 0.5 * camp_credit) / wPenuh * 100)
    bbm = f1.get('bbm')
    print('== F1 ARUS (radar.json) ==')
    print(f"arah={f1.get('arah')} skor={f1.get('skor')} kepercayaan={kepercayaan_sekarang} bbm={bbm}")
    print(f"{'term':14s} {'w':>5s} {'term':>7s} {'|t|':>6s} {'dasar':9s} {'kredit':>7s}")
    for t in terms:
        k = t['w'] * min(1, abs(t['term']) * 2 + 0.3)
        print(f"{t['kunci']:14s} {t['w']:5.2f} {t['term']:7.3f} {abs(t['term']):6.3f} {t['dasar']:9s} {k:7.3f}")
    print(f"wPenuh={wPenuh:.2f} | max-kepercayaan BUKTI-saja: {round((wPenuh - sum(t['w'] for t in terms if t['dasar']!='BUKTI'))/wPenuh*100)} (CAMPURAN bobot={sum(t['w'] for t in terms if t['dasar']=='CAMPURAN'):.2f} dibuang)")
    print(f"kepercayaan bila CAMPURAN diberi kredit setengah: {kepercayaan_setengah}")

# --- 2) kesegaran organ ---
import os, time
now = time.time()
print('\n== KESEGARAN ORGAN ==')
for nm, fp, batas in [('radar', f'{R}/radar-roso/radar.json', 620), ('likuidasi', f'{R}/radar-roso/likuidasi-nadi.json', 130), ('dalang', f'{R}/radar-roso/dalang.json', 620)]:
    try:
        d = json.load(open(fp))
        u = now - os.path.getmtime(fp)
        print(f"{nm}: umur {int(u)}s vs batas {batas}s -> {'FRESH' if u<=batas else 'USANG'}")
    except Exception as e:
        print(f"{nm}: NULL ({e})")

# --- 3) MOSSAD (laporan.json = {at, payload}; keyakinan di payload.vonis) ---
print('\n== MOSSAD ==')
mossad = None
try:
    raw = json.load(open(f'{R}/mossad/laporan.json'))
    m = raw.get('payload', {})
    if isinstance(m, list):  # denyut bisa menulis payload sebagai daftar beat
        m = m[-1] if m and isinstance(m[-1], dict) else {}
    if not isinstance(m, dict):
        raise ValueError('payload bukan dict')
    age = now - os.path.getmtime(f'{R}/mossad/laporan.json')
    v = m.get('vonis', {}) if isinstance(m.get('vonis'), dict) else {}
    mata = m.get('mata', {}) if isinstance(m.get('mata'), dict) else {}
    terbuka = m.get('terbuka', mata.get('terbuka'))
    mossad = v.get('keyakinan')
    print(f"keyakinan={mossad} umur={int(age)}s arketipe={v.get('arketipe')} ancaman={m.get('ancaman')} mata={terbuka}/{mata.get('total', 10)}")
except Exception as e:
    print('laporan tak terbaca:', e)

# --- 4) DEWAN 14 KURSI (arena payload: top-level 'vonis' = ArahResult) ---
print('\n== DEWAN ARAH (arena payload vonis/bukti) ==')
kompak = None
try:
    req = urllib.request.Request('http://127.0.0.1:3000/api/elsa', headers={'Cache-Control': 'no-cache'})
    pl = json.load(urllib.request.urlopen(req, timeout=90))
    af = pl.get('vonis') or {}
    bukti = af.get('bukti') or []
    vonis = af.get('vonis'); arah = af.get('arah'); kepastian = af.get('kepastian'); kons = af.get('konsensus')
    print(f"vonis={vonis} arah={arah} kepastian={kepastian} konsensus={kons} kursi={len(bukti)}")
    tot_b = sum(b['bobot'] for b in bukti)
    naik = [b for b in bukti if b['vote'] == 'NAIK']; turun = [b for b in bukti if b['vote'] == 'TURUN']; netral = [b for b in bukti if b['vote'] == 'NETRAL']
    wb = sum(b['bobot'] for b in naik); wt = sum(b['bobot'] for b in turun); wn = sum(b['bobot'] for b in netral)
    print(f"bobob total={tot_b:.2f} | NAIK {len(naik)} kursi bobot {wb:.2f} | TURUN {len(turun)} kursi bobot {wt:.2f} | NETRAL {len(netral)} kursi bobot {wn:.2f}")
    for b in bukti:
        print(f"  {b['id']:7s} {b['label']:22s} {b['vote']:7s} kekuatan {b['kekuatan']:.2f} bobot {b['bobot']:.2f}")
    # kompak searah vonis (share bobot yang setuju arah vonis dewan sendiri)
    mayor = 'NAIK' if arah == 'NAIK' else 'TURUN'
    bs = sum(b['bobot'] for b in bukti if b['vote'] == mayor)
    if bs > 0:
        km = sum(b['bobot'] * b['kekuatan'] for b in bukti if b['vote'] == mayor) / bs
    else:
        km = 0
    satuan = bs / tot_b if tot_b else 0
    kompak = round(100 * satuan * (0.4 + 0.6 * km))
    print(f"KOMPAK dewan (searah {mayor}): satuan={satuan:.2f} kekuatanMayor={km:.2f} -> kompak={kompak}/100")
    print('>> CATATAN TELAAH (diperbarui v4.2 sidang gabungan 2026-12-17): kompak kini DIHITUNG')
    print('>> keputusan final sebagai ketaatanDewan bobot 0.20 + pembangkang/kursi bisu jadi pembatal;')
    print('>> cross-check bawah: rumusKeyakinan hidup dari /api/radar-roso/ELSA harus memuat 0.20×ketaatanDewan')
except Exception as e:
    print('arena payload gagal:', e)

# --- 5) simulasi keyakinan lama vs baru ---
if f1:
    print('\n== SIMULASI KEYAKINAN (data hidup kini) ==')
    kes = 100  # organ fresh di atas
    lama = round(0.35 * kepercayaan_sekarang + 0.25 * (bbm or 0) + 0.25 * kes + 0.15 * (mossad or 0))  # formula v3 lama pra-sidang
    mossad_key = mossad if mossad is not None else 0
    kompak_v = kompak if kompak is not None else 0
    # v5 penuh: 0.28 kep + 0.20 BBM + 0.18 keseg + 0.14 MOSSAD + 0.20 kompak
    v5 = round(0.28 * kepercayaan_setengah + 0.20 * (bbm or 0) + 0.18 * kes + 0.14 * mossad_key + 0.20 * kompak_v)
    # langit-langit jujur v5: semua komponen saat jenuh (kepercayaan 90 bila likuidasiRiil BUKTI,
    # BBM 90 realistis, kesegaran 100, MOSSAD 90 cap, kompak 94)
    langit = round(0.28 * 90 + 0.20 * 90 + 0.18 * 100 + 0.14 * 90 + 0.20 * 94)
    print(f"formula lama v4 (dengan CAMPURAN dibuang): {lama}  <- inilah 'rata-rata 60' pemilik")
    print(f"formula v5 kompak (data kini)             : {v5}")
    print(f"langit-langit jujur v5 (pasar benar2 kompak): {langit} — 99 jujur butuh semua jenuh; 99 palsu dilarang")
