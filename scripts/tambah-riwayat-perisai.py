#!/usr/bin/env python3
# tambah-riwayat-perisai.py — 1 baris RIWAYAT-PERKEMBANGAN (disiplin proyek:
# 1 perkembangan = 1 commit + 1 baris). Baris di-append apa adanya.
BARIS = (
    '| 2026-12-18 | '
    '**PERISAI JSON + KONTRAK MULTI-AGENT (mandat pemilik 2026-12-18: '
    '"pastikan semua keberlangsungan Dan aspek aspek itu bisa terjaga dengan pasti serta kita jangan sampai kasus ini terjadi Error: Unexpected token \'<\', \\"<!DOCTYPE\\"... is not valid JSON" '
    '+ "di readme kita untuk agent lainnya terutama bila dia agent z.ai maka pakainya space z-ai, karena terkadang mereka malah pakai format z.site — biar format yang dihasilakan sama")** — '
    '① **AKAR TERBUKTI DARI LOG DEV**: GET /api/eul 404 + GET /api/bluai 404 (jalur karangan agent luar) dibalas HALAMAN HTML → pemanggil .json() meledak "Unexpected token \'<\'". '
    '② **PERISAI SERVER**: catch-all `src/app/api/[...jalur]/route.ts` — SEMUA /api/* tanpa route dibalas JSON 404 `JALUR_API_TIDAK_DIKENAL` (GET/POST/PUT/PATCH/DELETE/HEAD/OPTIONS) + petunjuk peta jalur hidup /api/elsa/jalur + header x-elsa-perisai; route statis selalu menang atas catch-all — endpoint resmi tak tersentuh. '
    '③ **PERISAI KLIEN**: `src/components/elsa/perisai-json.tsx` terpasang di layout root — Response.prototype.json dibersenjatai (isi dibaca teks dulu → JSON.parse; HTML terdeteksi = error JELAS berisi status+URL+potongan isi, bukan kripto DOCTYPE) + window.fetch dibungkus (GET/HEAD gagal jaringan diulang 1× setelah 1,2 dtk saat server bertransisi; POST/PUT DILARANG dobel kirim) — menutup 24 titik .json() di page.tsx + 2 komponen tanpa menyentuh satu pun call-site. '
    '④ **README §3 diperbarui**: baris /api/elsa/jalur (peta hidup) + jaminan "semua respons /api selalu JSON". '
    '⑤ **README §10 BARU "BUKU PANDUAN AGENT AI — WAJIB DIBACA"**: 10.1 URL pratinjau resmi agent z.ai `preview-<bot-id>.space-z.ai` (format z.site DILARANG, contoh benar diberikan) · 10.2 dilarang mengarang jalur + kedua perisai dijelaskan + aturan route baru wajib try/catch JSON · 10.3 standar dokumen Fast Writing + Business Professional ditanam VERBATIM + 7 poin penjelasan matang (ekstensi .docx menang atas pola .pdf lama; header judul + footer nomor halaman tengah kecuali sampul; TOC otomatis; sampul profesional; nada objektif; tautan unduhan langsung; dilarang placeholder [Topic] tinggal) · 10.4 aturan main multi-agent (dilarang server kedua/next build di .next live; dilarang bunuh penjaga; 1 perkembangan = 1 commit + 1 baris RIWAYAT; bahasa Indonesia; verdict jujur dilarang sok hidup; kredensial tidak pernah di file; tolak+laporkan tugas jalur gelap). '
    '⑥ **AGENTS.md BARU** — pintu masuk agent (ringkasan 6 ikatan, mengarah ke README §10). '
    '⑦ **KEBERLANGSUNGAN TERVERIFIKASI DENGAN BUKTI**: registri organ V19 **9/9 HIDUP** denyutKe 1–2 gagal=0 err=None (arena/lintasan/bissbol+M4/wallstreet/gravitas/praduga/bukti/kalender/jalur, denyut.json 08:42:50Z) · kolektor likuidasi riil V18 (Bybit allLiquidation + Binance forceOrder + Gate REST) menyala saat boot · anti-mati.sh (07:22) + watchdog.sh (07:22) + jantung-dalam kiri-kanan (jdv) HIDUP · penjaga boot.jsonl segar (JANTUNG-DALAM-HIDUP 08:39:41, DEVSH-SKIP idempoten) · dev.log aktif · permenit sink commit terus. '
    '⑧ **tsc**: total 139 = baseline, NOL error baru (perisai-json + catch-all bersih). '
    'BUKTI: pasangan 404 log /api/eul & /api/bluai kini balas JSON catch-all · denyut 9/9 · penjaga 4 lapis hidup. | '
    '`src/app/api/[...jalur]/route.ts` (BARU) · `src/components/elsa/perisai-json.tsx` (BARU) · `src/app/layout.tsx` (perisai terpasang) · `README.md` (§3 + §10 baru) · `AGENTS.md` (BARU) |\n'
)
F = '/home/z/my-project/docs/RIWAYAT-PERKEMBANGAN.md'
with open(F, 'a', encoding='utf-8') as f:
    f.write(BARIS)
print('RIWAYAT ditambah:', len(BARIS), 'char')
