#!/usr/bin/env python3
"""Insert baris V32 (wallstreet-v2 hukum 32) di paling atas tabel RIWAYAT-PERKEMBANGAN.md.
Aman: hit marker tabel, sisip satu baris, tulis atomik, verifikasi."""
import os, sys

F = '/home/z/my-project/docs/RIWAYAT-PERKEMBANGAN.md'
raw = open(F, encoding='utf-8').read()

MARKER = '| --- | --- | --- |\n| 2026-11-30 | **V31'
BARIS = ('| 2026-12-01 | **V32 — TAB WALLSTREET DILAHIRKAN DENGAN DARAH wallstreet-v2: TUJUH PILAR + MESIN PEMBURU 5 TAHAP + SENJATA '
 '(mandat pemilik: "TAB WALL STREET resmi dilahirkan. Dan ia dilahirkan dengan darah — organ yang melihat pasar sebagaimana adanya: '
 'NEGATIVE-SUM; tujuh pilar yang tidak boleh longgar; alur kerjanya harus berjalan seperti mesin pemburu; output yang wajib dihasilkan '
 'bukan sekadar angka melainkan SENJATA; jangan bermoral — pasar memang licik, picik, itu sifat alaminya; edge terbesar: melihat pasar '
 'dengan kacamata pelaku besar bukan kacamata retail yang sedang kena FOMO; yang tidak melihat dengan mata buas akan menjadi makanan")** '
 '— ① TUJUH PILAR skor 0..100 komponen terbuka terbobot (uji nyata saat berdenyut: P1 POSITIONING 89 MEREKA SUDAH DUDUK — terkunci '
 '72.2% + dompet berbiaya rendah + top-10; P2 ASIMETRI INFO 60 BERJURANG — insider/OTC jujur skor 0; P3 NARRATIVE ENGINEERING 78 '
 'NASKAH TERTULIS — urutan presale 08-09 Jan → announce 18 Jan → TGE 20 Jan = akumulasi SEBELUM narasi + mesin narasi dibayar 0.25% '
 'supply utk 500 kreator; P4 CAPITAL FLOW 70 JEJAK TERBACA — sisi pintar neto +61.8jt ELSA vs sisi cepat −9.0jt; P5 EXIT LIQUIDITY 82 '
 'PINTU KELUAR TERBUKA — premium vs biaya terbobot + flip/dist + pump→distribusi + unlock ≤45h + divergensi; P6 BEHAVIORAL 79 '
 'PERANGKAT EMOSI MENYALA; P7 COST 58 TOL BERAT — negative-sum dengan angka); ② MESIN PEMBURU 5 TAHAP berstatus berbukti: TAHAP 1 '
 'SUDAH · TAHAP 2 SUDAH · TAHAP 3 SEDANG · TAHAP 4 SEDANG · TAHAP 5 SUDAH; ③ SENJATA: dashboard ALIRAN MODAL smart-vs-retail per '
 'kelompok ring (neto token + $) + TIMELINE NARASI 7 kejadian ber-tanggal dgn LAG diukur (TGE −1.8 NARASI_DAHULU, perp +0.1 BARENG, '
 'LISTING +0.8 BARENG, KOL 22 Nov −1.6 NARASI_DAHULU; pra-candle jujur ditandai) + EXIT LIQUIDITY SCORE 82/100 + ASYMMETRY SCORE '
 '60/100 + BENDERA 5: PUMP_DUMP MERAH · DISTRIBUSI MERAH · EUFORIA MERAH · SQUEEZE MERAH · UNLOCK KUNING; ④ DERIVATIF NYATA TERGALI '
 'GALI ORDER #4 SELESAI: Bybit linear ELSAUSDT perp hidup sejak 22-01-2026 — funding 200 titik interval ±4 jam (mean +0.00403%, min '
 '−0.034% squeeze pernah menyala), OI 31.57jt ELSA (delta 7 hari −23.2%), LSR akun ritel 41.4% beli / 58.6% jual SHORT-DOMINAN = '
 'bensin squeeze; ⑤ VESTING TERGALI (SUMBER publik, Sablier tetap gali order #1): TGE 228.98jt 22.9% · 20-12-2026 18.16jt 1.8% TERDEKAT '
 '19 HARI LAGI · bulanan 2027 25.46jt 2.5% · cliff team/seed/pre-seed 175.1jt (17.5%) mulai linear 2027 → 12 bulan ke depan ±298.2jt '
 '(29.8% supply) — jadwal D+3..D+7 darurat ops kini memakai tanggal nyata; ⑥ data db/elsa/wallstreet/narasi.json 7 kejadian ber-URL '
 '(rootdata/btcc/binance square/gate/medium/coinlaunch) + alokasi 6 kelompok + sirkulasi ±31%; ⑦ gali orders & keping diperbarui '
 '(kelengkapan 73%: vesting 8/10 · narasi 7/10 · derivatif 5/5) + label dasar 4 warna BUKTI/SUMBER/TERGALI/ASUMSI; ⑧ hukum 32 MANDAT '
 '| API 200 (60KB) pilar+mesin+bendera+senjata lengkap; tsc nol error file baru (sisa arena/page = warisan lama); OTAK_VERSI V306 |\n')

n = raw.count(MARKER)
print('hit marker tabel:', n)
if n != 1:
    print('GAGAL: marker tidak unik — tidak menulis')
    sys.exit(1)

patched = raw.replace(MARKER, '| --- | --- | --- |\n' + BARIS + '| 2026-11-30 | **V31', 1)

tmp = F + '.tmp'
with open(tmp, 'w', encoding='utf-8') as f:
    f.write(patched)
os.replace(tmp, F)

cek = open(F, encoding='utf-8').read()
print('verifikasi: V32 di atas V31 =', cek.find('**V32') < cek.find('**V31'), '| baris V32 =', cek.count('V32 — TAB WALLSTREET DILAHIRKAN DENGAN DARAH'))
print('delta:', len(patched) - len(raw), 'bytes')
