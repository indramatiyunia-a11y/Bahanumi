#!/usr/bin/env python3
# patch-otak-versi-v308.py — naikkan OTAK_VERSI V307-ELSA → V308-ELSA
# (rencana-tempur-v1, hukum 34) dengan pola byte-patch aman:
# marker unik + md5 sebelum/sesudah + tulis atomik + verifikasi ulang.
import hashlib, os, tempfile

FP = '/home/z/my-project/src/lib/elsa/arena.ts'
raw = open(FP, 'rb').read()
md5_awal = hashlib.md5(raw).hexdigest()

LAMA = b"OTAK_VERSI = 'V307-ELSA"
BARU = (b"OTAK_VERSI = 'V308-ELSA \xc2\xb7 wallstreet-tempur-v1 (RENCANA TEMPUR HARIAN "
        b"\xe2\x80\x94 tangga beli/jual 3 level harga FAKTA klaster+dinding \xc2\xb7 zona masuk=klaster "
        b"dukung \xc3\x97 pita harga pantas-bawah & zona untung=klaster tahan \xc3\x97 pita atas \xc2\xb7 "
        b"ritme zigzag empiris kaki naik/turun per hari + hari ini berjalan \xc2\xb7 median range harian \xc2\xb7 "
        b"backtest sentuhan zona 48 jam: peluang rebound \xe2\x89\xa52% + median + peluang ke target + jam median \xc2\xb7 "
        b"mesin untung net negative-sum: raup/siklus bruto\xe2\x88\x92biaya + floor rebound + EV per sentuhan "
        b"= pRebound\xc3\x97floor + pTarget\xc3\x97sisa \xc2\xb7 masuk rata tertimbang 50/30/20 \xc2\xb7 stop mental \xc2\xb7 "
        b"skenario hari ini jika\xe2\x86\x92aksi \xc2\xb7 target harian empiris atas/bawah \xc2\xb7 jawaban perintah pemilik "
        b"2026-12-01 yuyanaka.blogspot.com/2026/12/buyoka.html \"ada yang kurang di wallstreet \xe2\x80\x94 harusnya ini ada\" "
        b"\xc2\xb7 organ murni wallstreet-tempur.ts \xc2\xb7 api/elsa/wallstreet tempur \xc2\xb7 UI RencanaTempur di tab "
        b"WALLSTREET \xc2\xb7 anti-mati getCandles stale-while-error + BTC iklim non-fatal (bybit 403 tak boleh "
        b"membunuh arena) \xc2\xb7 hukum 28 diwarisi \xc2\xb7 hukum 34) \xc2\xb7 arah v1.12")

assert raw.count(LAMA) == 1, f"marker OTAK_VERSI V307 tidak unik: {raw.count(LAMA)}"
patched = raw.replace(LAMA, BARU)

dirn = os.path.dirname(FP)
fd, tmp = tempfile.mkstemp(dir=dirn, suffix='.tmp')
with os.fdopen(fd, 'wb') as f:
    f.write(patched)
os.replace(tmp, FP)

recheck = open(FP, 'rb').read()
assert b"V308-ELSA" in recheck and b"V307-ELSA" not in recheck, "verifikasi gagal"
print("md5 awal :", md5_awal)
print("md5 akhir:", hashlib.md5(recheck).hexdigest())
print("OK — OTAK_VERSI V307 → V308 (rencana-tempur-v1, hukum 34)")
