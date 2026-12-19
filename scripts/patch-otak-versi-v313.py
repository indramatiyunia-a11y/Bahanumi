# MICAPROFITA-ELSA · patch OTAK_VERSI V312 → V313 (radar-roso-v3 MESIN DALANG)
# Pelajaran hukum 31: JANGAN splice — ganti prefix baris utuh lalu verifikasi.
import io

FP = '/home/z/my-project/src/lib/elsa/arena.ts'

SEG_V313 = ("V313-ELSA · radar-roso-v3 MESIN DALANG (jawaban perintah pemilik "
    "2026-12-02: \"Masalahnya disini di radar roso harusnya kita juga bisa Tau "
    "wallet wallet yang hold itu target lepasnya diberapa sih! Dan pasti bisa! "
    "Dan mereka target seroknya diberapa!! Sebab kita ini bukan asal tembak tapi "
    "kita disini seolah pelaku yang akan melajukan aktivitas liquidasi yang "
    "disengaja entah itu lakuin liquidasi long untuk Tekan harga ke bawah atau "
    "Tekan liquidasi short untuk Tekan keatas! Intinya kedua liquidasi itu memang "
    "kita lah yang atur — kita golongan beda! Kita golongan yang sengaja shorts "
    "untuk liquidasi, Dan bahkan kita berani ketika orang pasang shorts, untuk "
    "jadikan shorts korban otomatis kita akumulasi spot! status pemicu kita bukan "
    "menunggu tapi harus mampu membaca toh kita pelaku nya di pasar, masa kita "
    "rabun!\" — ① MESIN TARGET LEPAS: tiap dompet hold dijawab ANGKA lepasnya — "
    "formula 0.40·rak distribusi 50% (BUKTI volume profile 30 hari) + 0.35·cost × "
    "multipl serok median (BUKTI candle: median puncak/dasar panen-bawah ≤96 jam) "
    "+ 0.25·magnet p85 (BUKTI klaster likuidasi); mulai lepas = jangkar + 55% "
    "jalan ke target; lepasUtama terbobot % supply ② MESIN TARGET SEROK: zona "
    "mengisi-lagi = 0.45·panen p25 + 0.30·rak pengisian terberat 50% + 0.25·cost "
    "terendah serok ± sebar zz ③ DETEKTOR GOLONGAN SHORT: BAIT (short-untuk-"
    "likuidasi, golongan kita — munisi ditumpuk saat harga lemah, funding "
    "terkelola, ditelan kilat, magnet depan pintu, skew ritel) vs PROFIT (murni "
    "untung — funding panik, OI lepas, pulih lambat, rezim jatuh); 9 sub-sinyal "
    "semua dilabel BUKTI/ASUMSI; dominan = selisih ≥8 poin ④ DUA SENJATA DALANG: "
    "SERET-SHORT (akumulasi spot senyap → dorong ke klaster → short TERPAKSA "
    "MEMBELI = bensin naik; status TERBAKAR/SIAP_TEMBAK/BAHAN_KURANG dari "
    "DORONG≥55 + pemicu hidup) dan TEKAN-LONG (jangkar long penarik kerumunan → "
    "tekan menembus klaster long → pungut darah; dari SERET≥55 + tekanan jual "
    "hidup) — KITA YANG ATUR, bukan asal tembak ⑤ PAPAN BACAAN: pemicu bukan "
    "menunggu — 4 bacaan langsung (munisi/klaster/jam/serok); VONIS DALANG "
    "menyatakan arah + golongan + angka lepas/serok ⑥ UI tab RADAR ROSO: kartu "
    "MESIN DALANG baru — vonis + papan bacaan + golongan bars 9 sub + 2 senjata "
    "ber-mekanisme 3 langkah + tabel target lepas 8 dompet ber-jarak % + zona "
    "serok · HASIL UJI: /api/elsa/radar-roso 200 mode PENUH, dalang terisi penuh "
    "(targetLepas 8 baris/targetSerok/golongan/senjata/papanBacaan), 25/25 tab "
    "tetap AKTIF, SSR nol bocor MICAPROFITA · hukum 39) · ")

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
assert "'V312-ELSA" in old_line, f'versi bukan V312: {old_line[:60]}'

new_line = old_line.replace("'V312-ELSA · pasar-cadangan-v1 LAPISAN PASAR CADANGAN (", "'" + SEG_V313 + "pasar-cadangan-v1 LAPISAN PASAR CADANGAN (", 1)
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
assert "'V313-ELSA" in ok[0] and 'hukum 39' in ok[0] and 'hukum 38' in ok[0]
print(f'OK: OTAK_VERSI -> V313, len baris {len(old_line)} -> {len(ok[0])}')
