#!/usr/bin/env python3
"""Patch OTAK_VERSI arena.ts: V302 -> V303 + segmen gerbang-v1 (hukum 29).
Byte-level: hit marker dulu, tulis atomik, verifikasi dari disk."""
import hashlib, os, sys

F = '/home/z/my-project/src/lib/elsa/arena.ts'
raw = open(F, encoding='utf-8').read()

LAMA_V = "OTAK_VERSI = 'V302-ELSA"
LAMA_TAIL = "ASUMSI vs BUKTI · badge sikap di tabel dompet · dihitung ulang TIAP PERMINTAAN · hukum 28';"
SEG = (
    " · gerbang-v1 (GERBANG PENGUNJUNG — jawaban perintah pemilik 2026-11-30 \"pengunjung baru tak "
    "bisa masuk sembarangan: tampil layaknya browser berisi tab situs koin yang dipelajari + info & "
    "lamanya diskusi + search bebas; kalau tulis MICAPROFITA di search bar WAJIB huruf besar + klik "
    "OK — pindah tab ke laman resmi + masukkan kode; benar masuk, salah gak bisa; tanpa panduan; "
    "hanya berlaku buat user — peningkatan harus terus berjalan\": dua kunci bertahap MICAPROFITA "
    "persis + kode 20030303 persis, salah = akses ditolak dengan penghitung; tab situs nyata koin "
    "(HeyElsa/Blockscout/CMC/Bybit/Gate/MEXC, URL pola nyata) + suhu & umur diskusi berlabel "
    "editorial vs bukti + strip pasar hidup dari API publik organ + pencarian bebas ke mesin asli; "
    "sesi per tab sessionStorage — refresh tab yang sama langsung masuk; judul tab <title> hoistable "
    "ikut tahap dan layout WAJIB tanpa metadata.title (pelajaran tabrakan hoistable React 19); "
    "organ internal & API nol sentuhan — boot-penjaga tetap baca 200 · src/components/elsa/gerbang.tsx · hukum 29"
)
SEG_TAIL = "';"

n1 = raw.count(LAMA_V)
n2 = raw.count(LAMA_TAIL)
print('hit V302 marker:', n1, '| hit tail marker:', n2)
if n1 != 1 or n2 != 1:
    print('GAGAL: marker tidak unik — tidak menulis apapun')
    sys.exit(1)

patched = raw.replace(LAMA_V, "OTAK_VERSI = 'V303-ELSA", 1).replace(LAMA_TAIL, LAMA_TAIL[:-2] + SEG + SEG_TAIL, 1)

tmp = F + '.tmp'
with open(tmp, 'w', encoding='utf-8') as f:
    f.write(patched)
os.replace(tmp, F)

cek = open(F, encoding='utf-8').read()
ok_v = "OTAK_VERSI = 'V303-ELSA" in cek
ok_seg = cek.count('gerbang-v1') == 1
print('md5:', hashlib.md5(cek.encode()).hexdigest())
print('verifikasi: V303 =', ok_v, '| segmen gerbang unik =', ok_seg, '| delta:', len(patched) - len(raw), 'bytes')
