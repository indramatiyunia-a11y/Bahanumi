# MICAPROFITA-ELSA · patch OTAK_VERSI V310 → V311 (radar-roso-v2 MESIN ARAH)
# Pelajaran hukum 31: JANGAN splice — ganti baris utuh (replace-utuh) lalu verifikasi len.
import io, re

FP = '/home/z/my-project/src/lib/elsa/arena.ts'

SEG_V311 = ("V311-ELSA · radar-roso-v2 MESIN ARAH (JAWABAN KEPASTIAN — jawaban perintah "
    "pemilik 2026-12-02: \"radar roso diciptakan agar kita TAU pergerakan hari ini dibawa "
    "kemana; gak memberi jawaban kepastian = sama saja gak kerja; harusnya bisa dihitung, "
    "bisa diformulakan, bisa terdeteksi arus dibawa kemana — dinaikan atau diturunkan — "
    "beda teknik, berdasar kenyataan aksi likuidasi TERENCANA\" · FORMULA TERBUKA delapan "
    "sub-sinyal dari AKSI likuidasi, NOL indikator TA harga: DORONG = 0.30·fuelAhead + "
    "0.25·holdWall + 0.20·absorpsiSinyal + 0.25·bait vs SERET = 0.35·fuelBelow + "
    "0.25·panenAktif + 0.25·trappedLong + 0.15·tekananJual; SKOR = DORONG−SERET (−100..+100) "
    "diputus ≥+10 DORONG_KE_ATAS / ≤−10 SERET_KE_BAWAH / terkunci dua sisi TETAP DIJAWAB "
    "dgn kecenderungan tipis — radar tidak pernah menolak menjawab · tiap sub-sinyal "
    "dilabel BUKTI/ASUMSI · KEYAKINAN = 45×|SKOR|/100 + 55×(sinyal BUKTI/8) clamp 5..95 "
    "level PASTI_TERUKUR/TERUKUR/LEMAH_TETAP_DIJAWAB · ZONA TUJUAN = klaster magnet nyata "
    "p50..p75 wick ≤6% (BUKTI candle), bukan garis TA, fallback ambang = ASUMSI dilabeli + "
    "ETA median pemulihan korban historis · JALAN HARI INI 4 langkah ber-saklar-gagal "
    "(menyala-jika / gagal-jika: tenggelam di bawah zona & tak kembali ≥60% dalam 3 jam = "
    "bukan agenda naik) · JAM KRITIS histogram jam UTC korban agenda 30 hari BUKTI kejadian "
    "nyata · kartu JAWABAN PASTI arah raksasa DINAIIKAN/DITURUNKAN/TERKUNCI + zona $ + "
    "keyakinan% + timbangan DORONG-vs-SERET + 8 sinyal + jalur hijau/merah di tab RADAR "
    "ROSO · organ murni radar-roso.ts v2 · api/elsa/radar-roso · hukum 37) · ")

with io.open(FP, 'r', encoding='utf-8') as f:
    src = f.read()

lines = src.split('\n')
hit = -1
for i, l in enumerate(lines):
    if l.startswith('export const OTAK_VERSI = '):
        hit = i
        break
assert hit >= 0, 'OTAK_VERSI line not found'
old_line = lines[hit]
assert "'V310-ELSA" in old_line, f'versi bukan V310: {old_line[:60]}'

new_line = old_line.replace("'V310-ELSA · radar-roso-v1 (", "'" + SEG_V311 + "radar-roso-v1 (", 1)
assert new_line != old_line, 'prefix replace gagal'
lines[hit] = new_line

with io.open(FP, 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines))

# verifikasi
with io.open(FP, 'r', encoding='utf-8') as f:
    src2 = f.read()
lines2 = src2.split('\n')
ok = [l for l in lines2 if l.startswith('export const OTAK_VERSI = ')]
assert len(ok) == 1, f'OTAK_VERSI muncul {len(ok)} kali'
assert "'V311-ELSA" in ok[0] and 'hukum 37' in ok[0] and 'hukum 36' in ok[0] and 'hukum 35' in ok[0]
print(f'OK: OTAK_VERSI -> V311, len baris {len(old_line)} -> {len(ok[0])}, total baris {len(lines)} -> {len(lines2)}')
