# MICAPROFITA-ELSA · patch OTAK_VERSI V311 → V312 (pasar-cadangan-v1 LAPISAN PASAR CADANGAN)
# Pelajaran hukum 31: JANGAN splice — ganti baris utuh (replace-utuh) lalu verifikasi len.
import io

FP = '/home/z/my-project/src/lib/elsa/arena.ts'

SEG_V312 = ("V312-ELSA · pasar-cadangan-v1 LAPISAN PASAR CADANGAN (jawaban perintah pemilik "
    "2026-12-02: \"periksa setiap tab pastikan mereka aktif tidak ada yang gak aktif, kaya "
    "kasus peta Waktu saat ini gak aktif — aktifkan itu fatal!! Kita harus bisa terima "
    "informasi Dan olah dengan sangat luas Dan cepat!! Ingat ini pasar, data telat saja "
    "malah gak relevan di pasar!! Ujikan semua tab nya!!\" — BUKTI akar: Bybit API 403 "
    "(geo-blok jaringan) membunuh 4 organ sekaligus: modal → petaWaktu → lintasan + paus; "
    "tab Arena/Peta/Modal/Paus + pilar derivatif WALLSTREET P4/P6 + mesin arah RADAR ROSO "
    "jadi buta/ASUMSI) · PENYEMBUHAN: satu lapisan baru src/lib/elsa/pasar-cadangan.ts — "
    "venue teruji hidup Bitget (ticker/OI unit koin/funding), BingX (ticker/trades 500/kline "
    "200/funding history 32), Toobit (ticker/kline), MEXC (spot ticker/trades/klines), Gate "
    "(spot/perp ticker/orderbook/candles) — BYBIT MENOLAK ≠ ORGAN MATI · bybit.ts: candle "
    "SEGAR dari cadangan DICOBA DULU sebelum cache usang (data basi = racun pasar) · "
    "modal.ts: Promise.all per-sumber ber-lapis amanCadangan + OI kontinuitas memori (nol "
    "dilarang meracuni delta) + label sumber jujur di meta · paus.ts: tape taker BingX/MEXC, "
    "dinding Gate dilabel, ticker Bitget/BingX, harga fallback mid Gate · ignisi.ts: 1m "
    "MEXC + OI Bitget + funding BingX + tape cadangan · dompet.ts: sapu buku Gate saat Bybit "
    "menolak · api wallstreet & radar-roso: derivatifBybit cadangan (funding BingX 32 titik "
    "+ OI Bitget + LSR akun NYATA Gate) + kline 1j fresh BingX/Bitget 1000 candle · "
    "HASIL UJI: 25/25 tab AKTIF, organ NULL nol, wallstreet P4/P6 ASUMSI→BUKTI skor 100/70, "
    "RADAR ROSO mode PENUH indeks agenda 67/100, paus tape segar 1201 spot+1000 futures "
    "dari venue hidup · hukum 38) · ")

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
assert "'V311-ELSA" in old_line, f'versi bukan V311: {old_line[:60]}'

new_line = old_line.replace("'V311-ELSA · radar-roso-v2 MESIN ARAH (", "'" + SEG_V312 + "radar-roso-v2 MESIN ARAH (", 1)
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
assert "'V312-ELSA" in ok[0] and 'hukum 38' in ok[0] and 'hukum 37' in ok[0]
print(f'OK: OTAK_VERSI -> V312, len baris {len(old_line)} -> {len(ok[0])}')
