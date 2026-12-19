#!/usr/bin/env python3
"""Patch OTAK_VERSI arena.ts: V304 -> V305 + segmen wallstreet-ops-v1 (hukum 31).
Byte-level: hit marker dulu, tulis atomik, verifikasi dari disk.
Pelajaran sesi: bash pipe cleaner menelan [m — verifikasi pakai python."""
import hashlib, os, sys

F = '/home/z/my-project/src/lib/elsa/arena.ts'
raw = open(F, encoding='utf-8').read()
md5_awal = hashlib.md5(raw.encode()).hexdigest()

LAMA_V = "OTAK_VERSI = 'V304-ELSA"
# ekor sekarang berakhir: ... · src/lib/elsa/wallstreet.ts · api/elsa/wallstreet · hukum 30';
LAMA_TAIL = "src/lib/elsa/wallstreet.ts · api/elsa/wallstreet · hukum 30';"
SEG = (
    " · wallstreet-ops-v1 (OPERASI WALLSTREET — jawaban perintah pemilik 2026-11-30 \"wallstreet "
    "belum canggih karena gak memberi tahu KITA HARUS GMN: mainnya gmn, manfaatkan hari ini & hari "
    "mendatang, hari ini kita lakukan apa; kita ikut mainkan pasar ambil keuntungan; tahu harga "
    "akan ditarik harus EMPIRIS bukan tembakan; beli akumulasi sebab akan dinaikkan; ambil profit "
    "juga; berapa KALI & target harian; peta parabolik bukan praduga karena sudah gali; kalau "
    "gak lengkap ya lengkapi\": zona dari BUKTI — akumulasi = p25-p50 dasar DUMP terdahulu, lepas = "
    "puncak PUMP terdahulu, lantai 720 candle, dinding BID/ASK live, biaya sisi pintar terbobot "
    "dompet akumulator; perintah 3 mode SERANG_AKUMULASI/SIAGA_TAMBAH/AMANKAN dgn "
    "ENTRY/T1/T2/STOP/TRIGGER/PEMBATAL tuntas; statistik kejutan + nasib 48 jam (tarik/pantul/"
    "lanjutan) diukur candle; target harian jujur peluang/hari × swing × tangkap 50% − biaya RT × "
    "fraksi modal; EV 3 strategi diuji kejutan nyata (siklus penuh dump→pump, pungut panik, diam "
    "saja sebagai kontrol ritel); bahan bakar parabolik 6 keping status ADA/SEBAGIAN/BELUM; jadwal "
    "D+1..D+7 matriks kalau-maka; gali orders + kelengkapan puzzle % — BUKTI/ASUMSI diwarisi "
    "(hukum 28) · src/lib/elsa/wallstreet-ops.ts · api/elsa/wallstreet · hukum 31"
)
SEG_TAIL = "';"

n1 = raw.count(LAMA_V)
n2 = raw.count(LAMA_TAIL)
print('hit V304 marker:', n1, '| hit tail marker:', n2)
if n1 != 1 or n2 != 1:
    print('GAGAL: marker tidak unik — tidak menulis apapun')
    sys.exit(1)

baru = raw.replace(LAMA_V, "OTAK_VERSI = 'V305-ELSA", 1)
idx = baru.find(LAMA_TAIL)
potong = idx + len(LAMA_TAIL) - len("';")
sekarang = baru[:potong] + SEG + SEG_TAIL + baru[potong + len(LAMA_TAIL):]
tmp = F + '.tmp'
with open(tmp, 'w', encoding='utf-8') as f:
    f.write(sekarang)
os.replace(tmp, F)

# verifikasi dari disk
disk = open(F, encoding='utf-8').read()
ok_v = "OTAK_VERSI = 'V305-ELSA" in disk
ok_seg = disk.count('wallstreet-ops-v1 (OPERASI WALLSTREET') == 1
ok_old = "OTAK_VERSI = 'V304-ELSA" not in disk
ok_tail = 'hukum 31\';' in disk
ok_len = len(disk) == len(sekarang)
print('V305 in disk:', ok_v, '| segmen unik:', ok_seg, '| V304 hilang:', ok_old, '| tail hukum 31:', ok_tail, '| len match:', ok_len)
print('md5 awal:', md5_awal[:12], '→ md5 baru:', hashlib.md5(disk.encode()).hexdigest()[:12])
if ok_v and ok_seg and ok_old and ok_tail:
    print('PATCH OK')
else:
    print('PATCH GAGAL')
    sys.exit(1)
