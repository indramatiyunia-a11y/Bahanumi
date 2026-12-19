# MICAPROFITA-ELSA · patch OTAK_VERSI V313 → V314 (bissbol-v1 BISSBOL ARENA)
# hukum 31: JANGAN splice acak — ganti baris utuh lalu verifikasi.
# Catatan V314: baris OTAK_VERSI lama sudah menumpuk 35.447 karakter
# (rantai warisan V3xx). Kini diganti SATU deskriptor segar — sejarah
# versi tetap hidup di docs/RIWAYAT-PERKEMBANGAN.md, bukan di konstanta.
import io

FP = '/home/z/my-project/src/lib/elsa/arena.ts'

NEW_LINE = (
    "export const OTAK_VERSI = 'V314-ELSA · bissbol-v1 BISSBOL ARENA (perintah pemilik "
    "2026-12-03: \"Disini kita akan buat tab baru yakni BISSBOL ARENA — kita untuk mengambil "
    "keputusan PASTI dari hasil dimana laporan diambil dari rezim, arena hari ini, peta waktu, "
    "wallstreet, radar roso. Sehingga arah jelasnya kita bisa tau tembak kemana dulu fenomenanya, "
    "apakah harga justru di sekian menit kemudian akan kemana, dan rentang sejam kemudian akan "
    "berapa, dan kita tau pergejolakan harga itu gmn. Layaknya permainan bissbol — apakah lemparan "
    "yang dilempar akan kemana kita bisa, dan disinilah tuntutannya: kita harus jelas arah akan "
    "dimainkan ke berapa SEBELUM harga kena. Dan sangat fatal kalau ternyata harga melonjak dari "
    "target yang ditentukan. Misal arah turun maka harus turun, dan saat terkena wajib sangat "
    "cekat menentukan. Bissbol arena ini ibaratnya kaya sinar cahaya — sebelum harga itu terjadi "
    "kita harus bisa tangkap. Pasar bisa kaya seolah rezim bilang naik padahal arah sebenarnya "
    "DITURUNKAN, dan rezim bilang naik tapi peta bilang diturunkan — disinilah perananya Bissbol "
    "Arena: keputusan yang lebih terjamin. Kita tau pergerakan yang pasti akan terjadi, bukannya "
    "masih bertanya dan bentrokan.\" — ① PANGLIMA SUMBER: 5 laporan jadi 5 suara berarah "
    "(RADAR_ROSO 0.26 AKSI-LIKUIDASI · WALLSTREET 0.22 AKSI-ALIRAN · ARENA 0.22 SINTESIS-DISIPLIN "
    "· PETA 0.18 PETA-MAGNET · REZIM 0.12 NARASI-LINGKUNGAN), tiap suara = arah + keyakinan + "
    "umur + dasar BUKTI/CAMPURAN/ASUMSI; mati/usang DINYATAKAN bukan diarang "
    "② WASIT BENTROKAN 4 aturan: AKSI > NARASI (uang menang atas kata-kata — rezim bisa bilang "
    "naik padahal DITURUNKAN) · SEGAR > LAYU (10-30m ×0.90 · 30-60 ×0.80 · 60-120 ×0.60 · >120 "
    "×0.40) · BUKTI > ASUMSI (×1.0/0.85/0.65) · TAK PERNAH MENOLAK MEMUTUS (skor tipis dijawab "
    "tiebreak AKSI); SKOR = Σ(±kep×bobot_efe)/Σbobot_efe; KEPASTIAN = 35+|skor|×0.55+15×(setuju/5)"
    "−6×bentrokan clamp 5..95 dengan level PASTI_TERUKUR/TERUKUR/LEMAH_TETAP_DIJAWAB "
    "③ LEMPARAN PASTI: TARGET UTAMA = magnet/klaster/dinding-ask/target-lepas TERDEKAT layak "
    "(≥0.35×reach; reach = zz harian ×0.45 sejam) + TARGET JAUH; ZONA STRIKE = rentang sejam "
    "bracket jalan lemparan; JENIS lemparan FASTBALL/CURVEBALL(umpan dulu)/SLIDER/SPLITTER(jatuh-"
    "cepat-panen)/KNUCKLEBALL(bentrokan≥2); 3 BABAK menit 0-15/15-30/30-60 ber-tanda-kalah "
    "④ PAGAR FATAL: PAGAR LAWAN (dukungan/resistance nyata terdekat — pecah dulu = FOUL/gugur) + "
    "PAGAR MELAMPAUI (target ±0.85×reach — harga melonjak dari target = HOMERUN FATAL "
    "diperjanjian SEBELUM terjadi) + SAAT KENA (aksi cekat ditulis lebih dulu) "
    "⑤ SINAR PRA-KEJADIAN: lemparan DIKUNCI db/elsa/bissbol/lemparan.json (hash-chain sha256 + "
    "waktu kunci + harga kunci) SEBELUM harga bergerak, diadili candle MENIT nyata (Bybit→MEXC): "
    "STRIKE/FOUL/HOMERUN/BALL konservatif satu-candle-dua-sisi=FOUL; PAPAN SKOR strike-rate "
    "⑥ API /api/elsa/bissbol self-fetch 3 organ internal (preseden siklus-runtime) + candle 1m + "
    "TTL 45s + snapshot anti-mati kesan-terakhir.json; organ murni bissbol.ts tanpa fetch "
    "⑦ UI tab BISSBOL ARENA: lemparan final + papan 5 sumber + wasit + babak + pergejolakan + "
    "pagar + saat-kena + papan skor + KEPUTUSAN FINAL di paling bawah (MAKA/KEMUDIAN/PENGUNCAT "
    "— hukum 42 diturunkan ke sini) · HASIL UJI: API 200 mode PENUH, lemparan terkunci hash, "
    "5/5 sumber terbaca, tab AKTIF · hukum 43 MANDAT')"
)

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
assert "'V313-ELSA" in old_line, f'versi bukan V313: {old_line[:60]}'

lines[hit] = NEW_LINE
with io.open(FP, 'w', encoding='utf-8') as f:
    f.write('\n'.join(lines))

with io.open(FP, 'r', encoding='utf-8') as f:
    src2 = f.read()
lines2 = src2.split('\n')
ok = [l for l in lines2 if l.startswith('export const OTAK_VERSI = ')]
assert len(ok) == 1, f'OTAK_VERSI muncul {len(ok)} kali'
assert "'V314-ELSA" in ok[0] and 'hukum 43' in ok[0]
assert len(ok[0]) < 6000, f'baris masih raksasa: {len(ok[0])}'
print(f'OK: OTAK_VERSI -> V314 bersih, len baris {len(old_line)} -> {len(ok[0])}')
