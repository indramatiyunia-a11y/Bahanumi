#!/usr/bin/env python3
"""Patch OTAK_VERSI arena.ts: V306 -> V307 + segmen wallstreet-sensor-v1 (hukum 33).
Aman byte-level: hit marker dulu (harus unik), tulis atomik, verifikasi dari disk."""
import hashlib, os, sys

F = '/home/z/my-project/src/lib/elsa/arena.ts'
raw = open(F, encoding='utf-8').read()
md5_sebelum = hashlib.md5(raw.encode()).hexdigest()

LAMA_V = "OTAK_VERSI = 'V306-ELSA"
LAMA_TAIL = "hukum 32';"
SEG = (
    " · wallstreet-sensor-v1 (SENSOR DALAM anti-kejebakan — jawaban perintah pemilik "
    "2026-12-01 \"masih bisa kena jebakana — sumber kita kurang dalam atau aktivitas kita "
    "di wallstreet kurang professional; kita kan harus untung, masa di wallstreet kita "
    "rugi; kita PEMILIK wallstreet!! tingkatkan infrastructure nya lebih a1 lagi masa "
    "kita kejebolan informasi\": EMPAT LUBANG BUTA ditutup — harga jangkar kini MEDIAN "
    "semua venue + premium per venue + spread bentrok TAPE_BENTROK (satu tape tak bisa "
    "menipu lagi) · DEX FLOW rantai Base dibuka: DexScreener 14 pool (medan utama "
    "PancakeSwap $663k likuiditas vol $4.9jt/hari 48% beli/52% jual) + GeckoTerminal tape "
    "cetakan ≥$300 stale-while-error + premium DEX-vs-CEX · PAUS LANGSUNG eth_getLogs "
    "Transfer rantai Base 100 dompet dua arah jendela 6 jam (interval blok Base 0.2s "
    "DIUKUR langsung bukan ditebak — 43200 blok cuma 2.4 jam; rentang ≤50rb blok "
    "publicnode dipotong chunk 3×36rb; timestamp hex dinormalisasi detik↔ms; NETO vs "
    "BRUTO dipisah: neto kecil + bruto besar = rotasi antar dompet bukan ketenangan; "
    "vesting terjadwal Sablier dipisah dari distribusi hidup) · SENSUS SUMBER 13 mata: "
    "tiap sumber HIDUP/USANG/LAPAR/MATI + umur + SLA + apa yang diberi makan + skor "
    "kesehatan 0..100, mata buta DINYATAKAN bukan disembunyikan (kejebakan = percaya "
    "data busuk; kini busuk dicium sebelum ditelan) · BENDERA SENSOR 7 (SUMBER_MATI "
    "DATA_USANG TAPE_BENTROK DEX_MENGAWALI PAUS_DISTRIBUSI PAUS_AKUMULASI "
    "DEX_TEKANAN_JUAL) + PUTUSAN SENSOR berbukti · anti-mati: TTL cache venue 20s/DEX "
    "45s/paus 120s + stale-while-error + fallback RPC kedua · organ murni "
    "wallstreet-sensor.ts tanpa fetch (bahan diinjeksi route) · UI blok SENSOR DALAM "
    "fuchsia di tab WALLSTREET · hukum 28 diwarisi · hukum 33"
)
SEG_TAIL = "';"

n1 = raw.count(LAMA_V)
n2 = raw.count(LAMA_TAIL)
print('hit V306-ELSA marker:', n1, '| hit tail marker:', n2)
if n1 != 1 or n2 != 1:
    print('GAGAL: marker tidak unik — tidak menulis apapun')
    sys.exit(1)

patched = raw.replace(LAMA_V, "OTAK_VERSI = 'V307-ELSA", 1)
patched = patched.replace(LAMA_TAIL, SEG + SEG_TAIL, 1)
md5_sesudah = hashlib.md5(patched.encode()).hexdigest()

tmp = F + '.tmp'
with open(tmp, 'w', encoding='utf-8') as f:
    f.write(patched)
os.replace(tmp, F)

# verifikasi ulang dari disk
cek = open(F, encoding='utf-8').read()
ok_v = "OTAK_VERSI = 'V307-ELSA" in cek
ok_seg = cek.count('wallstreet-sensor-v1') == 1
ok_tail = "hukum 33';" in cek
ok_len = len(cek) == len(raw) - len(LAMA_V.replace('V306', 'V307')) + len("OTAK_VERSI = 'V307-ELSA") - len("OTAK_VERSI = 'V306-ELSA") + len(SEG) + len(SEG_TAIL) - len(LAMA_TAIL)
print('md5', md5_sebelum, '->', md5_sesudah)
print('V307:', ok_v, '| segmen sensor:', ok_seg, '| tail hukum 33:', ok_tail)
if not (ok_v and ok_seg and ok_tail):
    print('VERIFIKASI GAGAL — pulihkan dari git dan ulangi manual')
    sys.exit(2)
print('PATCH v307 BERHASIL — line OTAK_VERSI utuh, len naik', len(cek) - len(raw))
