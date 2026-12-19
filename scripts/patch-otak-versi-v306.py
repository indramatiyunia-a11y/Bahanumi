#!/usr/bin/env python3
"""Patch OTAK_VERSI arena.ts: V305 -> V306 + segmen wallstreet-v2 tujuh pilar (hukum 32).
Aman byte-level: hit marker dulu (harus unik), tulis atomik, verifikasi dari disk."""
import hashlib, os, sys

F = '/home/z/my-project/src/lib/elsa/arena.ts'
raw = open(F, encoding='utf-8').read()
md5_sebelum = hashlib.md5(raw.encode()).hexdigest()

LAMA_V = "OTAK_VERSI = 'V305-ELSA"
LAMA_TAIL = "hukum 31';"
SEG = (
    " · wallstreet-v2 (TAB WALLSTREET DILAHIRKAN DENGAN DARAH — jawaban perintah pemilik "
    "2026-12-01 \"TAB WALL STREET resmi dilahirkan. Dan ia dilahirkan dengan darah — organ yang "
    "melihat pasar sebagaimana adanya: NEGATIVE-SUM; tujuh pilar yang tidak boleh longgar; alur "
    "kerjanya seperti mesin pemburu; output bukan sekadar angka melainkan SENJATA; jangan "
    "bermoral — pasar memang licik; edge terbesar: melihat pasar dengan kacamata pelaku besar "
    "bukan kacamata retail yang kena FOMO; yang tidak melihat dengan mata buas akan menjadi "
    "makanan\": TUJUH PILAR skor 0..100 berbukti P1 positioning advantage P2 information "
    "asymmetry P3 narrative engineering P4 capital flow mapping P5 exit liquidity detection P6 "
    "behavioral trap P7 cost structure (dark pool/OTC/insider jujur skor 0 — buta diakui) + "
    "MESIN PEMBURU 5 TAHAP berstatus SUDAH/SEDANG/MENUNGGU (positioning dini → pembentukan "
    "narasi → konfirmasi retail inflow → distribusi/exit → stuck/capitulation) + SENJATA: "
    "dashboard aliran smart-vs-retail per ring (neto token + $), TIMELINE NARASI ber-tanggal "
    "dengan ukuran LAG per kejadian (HARGA_DAHULU = narasi mengejar harga = engineering), EXIT "
    "LIQUIDITY SCORE + ASYMMETRY SCORE komponen terbuka, BENDERA 5 (pump-dump · distribusi · "
    "euforia · squeeze · unlock) + DERIVATIF NYATA Bybit linear ELSAUSDT (perp hidup 22-01-2026: "
    "funding 200 titik interval ±4 jam, OI 1h delta 7 hari, LSR akun ritel 1d — gali order #4 "
    "TERGALI) + VESTING TERGALI (SUMBER publik: TGE 228.98jt 22.9%, 20-12-2026 18.16jt 1.8% "
    "terdekat, bulanan 2027 25.46jt 2.5%, cliff team/seed/pre-seed 175.1jt mulai linear 2027; "
    "verifikasi Sablier tetap gali order #1) + NARASI TERGALI 7 kejadian ber-tanggal "
    "(db/elsa/wallstreet/narasi.json: pre-sale 08-09 Jan · announce Bybit 18 Jan · "
    "TGE+MEXC+Alpha 20 Jan · perp 22 Jan · HTX+Gate 23 Jan · program kreator 0.25% supply · KOL "
    "22 Nov) + gali orders & keping diperbarui (kelengkapan naik) + tab WALLSTREET 4 blok baru "
    "berdarah + label dasar 4 warna BUKTI/SUMBER/TERGALI/ASUMSI · hukum 28 diwarisi · hukum 32"
)
SEG_TAIL = "';"

n1 = raw.count(LAMA_V)
n2 = raw.count(LAMA_TAIL)
print('hit V305-ELSA marker:', n1, '| hit tail marker:', n2)
if n1 != 1 or n2 != 1:
    print('GAGAL: marker tidak unik — tidak menulis apapun')
    sys.exit(1)

patched = raw.replace(LAMA_V, "OTAK_VERSI = 'V306-ELSA", 1)
patched = patched.replace(LAMA_TAIL, SEG + SEG_TAIL, 1)
md5_sesudah = hashlib.md5(patched.encode()).hexdigest()

tmp = F + '.tmp'
with open(tmp, 'w', encoding='utf-8') as f:
    f.write(patched)
os.replace(tmp, F)

# verifikasi ulang dari disk
cek = open(F, encoding='utf-8').read()
ok_v = "OTAK_VERSI = 'V306-ELSA" in cek
ok_seg = cek.count('wallstreet-v2') == 1
ok_tail = 'hukum 32\';' in cek
ok_tsc_hint = cek.count('hukum 31\';') == 0
print('md5 sebelum :', md5_sebelum)
print('md5 sesudah :', hashlib.md5(cek.encode()).hexdigest())
print('verifikasi  : V306 =', ok_v, '| segmen wallstreet-v2 unik =', ok_seg, '| tail hukum 32 =', ok_tail, '| sisa hukum 31\'; =', ok_tsc_hint)
print('ukuran delta:', len(patched) - len(raw), 'bytes')
