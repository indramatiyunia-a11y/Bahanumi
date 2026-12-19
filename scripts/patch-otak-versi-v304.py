#!/usr/bin/env python3
"""Patch OTAK_VERSI arena.ts: V303 -> V304 + segmen wallstreet-v1 (hukum 30).
Byte-level: hit marker dulu, tulis atomik, verifikasi dari disk.
Pelajaran sesi: bash pipe cleaner menelan [m — verifikasi pakai python."""
import hashlib, os, sys

F = '/home/z/my-project/src/lib/elsa/arena.ts'
raw = open(F, encoding='utf-8').read()
md5_awal = hashlib.md5(raw.encode()).hexdigest()

LAMA_V = "OTAK_VERSI = 'V303-ELSA"
# ekor sekarang berakhir: ... · gerbang-v1 (...) · src/components/elsa/gerbang.tsx · hukum 29';
LAMA_TAIL = "src/components/elsa/gerbang.tsx · hukum 29';"
SEG = (
    " · wallstreet-v1 (TAB WALLSTREET — jawaban perintah pemilik 2026-11-30 \"buat tab "
    "WALLSTREET: sistemnya zero-sum, lebih akurat NEGATIVE-SUM karena ada biaya; wealth "
    "transfer dari ritel ke institusi; retail sebagai exit liquidity; smart money vs dumb "
    "money; pihak besar sudah punya posisi di harga rendah — gali; koin kelak WAJIB butuh "
    "pembeli lebih mahal supaya mereka keluar untung; narasi & promosi pasti muncul — gali "
    "& tangkap jadi the mentalist sampai ketemu catatannya; retail masuk, besar exit; garis "
    "kapan manipulasi & pump-and-dump terjadi; buas & licik — tab buka tabir\": skema 5 fase "
    "berbukti (posisi awal → narasi → retail masuk → exit besar → hasil akhir) + fase aktif "
    "heuristik berbukti; detektor kejutan PUMP ≥+15%/6j & DUMP ≤−12%/6j dgn volume ≥2.0× "
    "median-30-hari (kalibrasi 30-11-2026 vs 7.542 candle: 22 kejutan 314 hari, 9 pump "
    "berakhir distribusi) — garis tanggal per tanggal; neraca NEGATIVE-SUM (fee venue 0.1% + "
    "DEX 0.3%×porsi 20% + geser 0.05% → $59.2rb/hari ≈ $21.6jt/tahun lenyap); smart vs dumb "
    "dari ring sikap (88.2% vs 11.5%); narasi mentalist 5 baris jualan-vs-bukti; peta edge 5 "
    "pihak (modal dari mana, keluasan akses data, kapan lepas); kacamata pasar langsung "
    "(tape taker 3.000 cetakan + dinding BID/ASK + terkikis); asimetri 4 akar konspirasi; "
    "skor teater + vonis puzzle pasar 6 keping; candle digabung cache penambang + kline "
    "Bybit 1.000 fresh (cache 6 hari telat tertangani); BUKTI rantai/venue, ASUMSI dilabeli "
    "(hukum 28 diwarisi) · src/lib/elsa/wallstreet.ts · api/elsa/wallstreet · hukum 30"
)
SEG_TAIL = "';"

n1 = raw.count(LAMA_V)
n2 = raw.count(LAMA_TAIL)
print('hit V303 marker:', n1, '| hit tail marker:', n2)
if n1 != 1 or n2 != 1:
    print('GAGAL: marker tidak unik — tidak menulis apapun')
    sys.exit(1)

baru = raw.replace(LAMA_V, "OTAK_VERSI = 'V304-ELSA", 1)
idx = baru.find(LAMA_TAIL)
potong = idx + len(LAMA_TAIL) - len("';")
sekarang = baru[:potong] + SEG + SEG_TAIL + baru[potong + len(LAMA_TAIL):]
tmp = F + '.tmp'
with open(tmp, 'w', encoding='utf-8') as f:
    f.write(sekarang)
os.replace(tmp, F)

# verifikasi dari disk
disk = open(F, encoding='utf-8').read()
ok_v = "OTAK_VERSI = 'V304-ELSA" in disk
ok_seg = disk.count('wallstreet-v1 (TAB WALLSTREET') == 1
ok_old = "OTAK_VERSI = 'V303-ELSA" not in disk
ok_tail = 'hukum 30\';' in disk
ok_len = len(disk) == len(sekarang)
print('V304 in disk:', ok_v, '| segmen unik:', ok_seg, '| V303 hilang:', ok_old, '| tail hukum 30:', ok_tail, '| len match:', ok_len)
print('md5 awal:', md5_awal[:12], '→ md5 baru:', hashlib.md5(disk.encode()).hexdigest()[:12])
if ok_v and ok_seg and ok_old and ok_tail:
    print('PATCH OK')
else:
    print('PATCH GAGAL')
    sys.exit(1)
