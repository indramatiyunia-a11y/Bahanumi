#!/usr/bin/env python3
"""Patch OTAK_VERSI arena.ts: V301 -> V302 + segmen dompet-sikap-v1 (hukum 28).
Aman byte-level: hit dulu, tulis atomik, verifikasi md5 sebelum/sesudah."""
import hashlib, os, sys

F = '/home/z/my-project/src/lib/elsa/arena.ts'
raw = open(F, encoding='utf-8').read()
md5_sebelum = hashlib.md5(raw.encode()).hexdigest()

LAMA_V = "OTAK_VERSI = 'V301-ELSA"
LAMA_TAIL = "FOKUS SATU KOIN hukum 15';"
SEG = (
    " · dompet-sikap-v1 (OTAK SIKAP HOLDER di dalam DOMPET HOLD TOKEN — jawaban perintah "
    "pemilik 2026-11-30 \"asumsikan kenapa orang mau hold apa benefit koin ini dan harga yang "
    "pantas sebenarnya berapa, ada informasi aktif itu; apakah yang hold beneran ada karena orang "
    "sadar bermutu atau justru tidak; mereka hold buat apa untuk jangka panjang dipakai atau justru "
    "dibeli dijual langsung\": klasifikasi sikap PER DOMPET dari bukti transfer on-chain "
    "(VESTING_TERKUNCI/TREASURY_MULTISIG/LIKUIDITAS_POOL/INFRA_PROTOKOL dari label kontrak · "
    "AKUMULASI_SABAR/DIAM_TAK_TERLIHAT/ROTASI_FLIP/DISTRIBUSI dari rasio masuk-keluar · "
    "BELUM_DIGALI jujur untuk yang transfer-nya belum dibaca penambang) + cincin komposisi %supply "
    "+ horizon jangka-panjang-vs-flip + VONIS MUTU HOLDER skor formula terbuka "
    "(0.45 terkunci + 0.40 rasio sabar + 0.15 untung-tapi-diam) + HARGA PANTAS dari cost basis "
    "on-chain (median & terbobot holding, premium harga kini vs dasar, turnover 24j = suhu spekulasi) "
    "+ INFORMASI AKTIF dua lapis (venue volume + on-chain aliran) + ASUMSI MANFAAT ELSA diberi label "
    "ASUMSI vs BUKTI · badge sikap di tabel dompet · dihitung ulang TIAP PERMINTAAN · hukum 28"
)
SEG_TAIL = "';"

n1 = raw.count(LAMA_V)
n2 = raw.count(LAMA_TAIL)
print('hit V301-ELSA marker:', n1, '| hit tail marker:', n2)
if n1 != 1 or n2 != 1:
    print('GAGAL: marker tidak unik — tidak menulis apapun')
    sys.exit(1)

patched = raw.replace(LAMA_V, "OTAK_VERSI = 'V302-ELSA", 1)
patched = patched.replace(LAMA_TAIL, SEG + SEG_TAIL, 1)
md5_sesudah = hashlib.md5(patched.encode()).hexdigest()

tmp = F + '.tmp'
with open(tmp, 'w', encoding='utf-8') as f:
    f.write(patched)
os.replace(tmp, F)

# verifikasi ulang dari disk
cek = open(F, encoding='utf-8').read()
ok_v = "OTAK_VERSI = 'V302-ELSA" in cek
ok_seg = 'dompet-sikap-v1' in cek and cek.count('dompet-sikap-v1') == 1
ok_v301_log = cek.count('OTAK V301-ELSA lahir')  # teks sejarah di log genome — boleh tetap
print('md5 sebelum :', md5_sebelum)
print('md5 sesudah :', hashlib.md5(cek.encode()).hexdigest())
print('verifikasi  : V302 =', ok_v, '| segmen unik =', ok_seg, '| log sejarah V301 (boleh):', ok_v301_log)
print('ukuran delta:', len(patched) - len(raw), 'bytes')
