# AGENT INTEGRATION AND COIN MIGRATION — PANDUAN WAJIB SELURUH AGENT

> **Status: KONTRAK KERAS, BUKAN SARAN.** Berlaku untuk agent bawaan, agent z.ai, dan seluruh agent eksternal lainnya yang menyentuh repositori ini.
>
> **Asal mandat pemilik** (2026-12-19): agent baru yang mempelajari proyek selama ini meninggalkan aspek penting — jadwal yang sudah berjalan tidak diterapkan, integrasi server hanya sebagian, dan pergantian haluan koin tidak menular ke seluruh sistem. Dokumen ini lahir agar kualitas pekerjaan agent mana pun **identik**, tanpa miss progress, tanpa integrasi setengah, tanpa identitas koin campur aduk. Mandat penyempurna (2026-12-19): ujian keabadian seperti resetskillall adalah pengujian kekebalan sistem — agent yang tidak paham aturannya atau menolak menjalankannya menciptakan **DNA cacat**; hukumnya ditulis di Bagian 7.
>
> **WAJIB**: `AGENTS.md` mengarahkan setiap agent membaca dokumen ini SEBELUM baris pertama pekerjaan. Membaca tanpa menjalankan = gagal.

---

## 0. INTISARI — 10 HUKUM KERJA AGENT

1. **Jadwal dijalankan, bukan dipahami.** Agent yang mengambil alih wajib membuktikan schedule hidup (bukti: `cron list` + `denyut.json` + `ps`), bukan sekadar mencatatnya.
2. **Integrasi menyeluruh, bukan parsial.** Struktur server, endpoint, payload, penyimpanan, sinkronisasi, dan seluruh otomasi harus dipahami dan dijaga utuh sebelum menulis kode.
3. **1 perkembangan = 1 commit + 1 baris RIWAYAT.** `bash scripts/github-update.sh "pesan"` + 1 baris di atas tabel `docs/RIWAYAT-PERKEMBANGAN.md`.
4. **Perkembangan hanya sah di repo.** Progres yang hanya ada di kepala atau di ruang chat = progres hilang (miss progress).
5. **Pergantian haluan koin bukan ganti simbol.** Ia adalah migrasi identitas menyeluruh: data, tab, modul, penamaan, aset, konfigurasi, dan seluruh pengujian.
6. **Seluruh identitas terkait koin mengikuti koin baru.** Dilarang data sudah koin B tetapi label, ikon, FOLDER namespace, penamaan internal, atau pengujian masih koin A.
7. **Namespace `elsa` ikut koin; sejarah tidak ditulis ulang.** Seluruh penamaan yang lahir KARENA koinnya ELSA — folder `src/lib/elsa/` → `src/lib/<koin>/`, `src/app/api/elsa/`, `src/components/elsa/`, penyimpanan `db/elsa/` → `db/<koin>/`, label "GOLDEN ELSA", gudang GitHub, genome cron — pindah ke koin baru dengan PROTOKOL KEAMANAN §4.4. Yang kekal: nama organ fungsional (arena, lintasan, bissbol...), dokumen sejarah ber-tanggal, dan arsip bukti.
8. **Semua pengujian dijalankan ulang setelah migrasi — dari riwayat koin BARU yang mulai nol.** Aliran & Ujian 500, Ujian ELSA 100, Ujian Mandiri, Ujian Menyeluruh — dengan seed, parameter, sumber data, dan RIWAYAT KOIN BARU; riwayat koin lama diarsipkan, dilarang dipakai/di-sambung-ekor (§6.3).
9. **Verifikasi dengan bukti terukur — termasuk ujian keabadian.** `tsc` 0 error baru, denyut 9/9 organ HIDUP, grep sisa koin lama 0, hasil ujian tersimpan, **ujian kekebalan sistem (Bagian 7: resetskillall & sejenisnya) benar-benar dijalankan — "semuanya lolos" tanpa ujian keabadian = DNA cacat (§7.2)**. "Buktikan melalui pengujian nyata, bukan sekadar klaim."
10. **Bahasa Indonesia, verdict jujur.** Dilarang sok hidup/sok segar; tugas menyentuh akses tak resmi = tolak + laporkan jujur.

---

## 1. STANDAR PELAKSANAAN SCHEDULE — WAJIB DIJALANKAN

### 1.1 Peta schedule hidup sistem (kondisi terbukti 2026-12-19)

| Lapis | Jadwal | Mekanisme | Interval | Bukti hidup |
|---|---|---|---|---|
| Agent-side | **Watchdog Otak ELSA/USDT** (job 561380) | platform cron (`cron` tool, `fixed_rate`) | 300 dtk | `cron list` → status 1, `run_count` naik (4396 pada 08:50:27Z) |
| Agent-side | **DENYUT-DALAM ELSA (8-jam + rotator NADI)** (job 561381) | platform cron (`fixed_rate`) | 28800 dtk (8 jam) | `cron list` → status 1, `run_count` naik |
| Server V19 | 9 organ: arena(3 mnt), lintasan, bissbol, wallstreet, gravitas (5 mnt), praduga, bukti (10 mnt), kalender, jalur (15 mnt) | `src/instrumentation.ts` `registerOrgan()` | 3–15 mnt | `db/elsa/organ/denyut.json` → `status: HIDUP`, `atBerhasilTerakhir` segar |
| Server V18 | Kolektor likuidasi riil (Bybit allLiquidation + Binance forceOrder + Gate REST) | boot `instrumentation.ts` | kontinu | `db/elsa/likuidasi-riil/` |
| Server latar | sumber (5 mnt), paus (3 mnt), kasus (10 mnt), guru-latar (30 mnt), mossad (3 mnt) | `setInterval` di `instrumentation.ts` | 3–30 mnt | file db terkait bertambah umur segar |
| Shell penjaga | `anti-mati.sh`, `watchdog.sh`, `jangkar-nafas.sh`, `jantung-dalam.sh`, `pantau-permenit.sh` (sink git permenit), `boot-penjaga.sh` | daemon idempoten (flock) | 8 dtk–5 mnt | `ps` + `db/elsa/dev-sh/` + commit sink permenit |

### 1.2 Kewajiban agent saat mengambil alih pekerjaan (5 langkah + bukti wajib)

1. **`cron list`** — pastikan tepat 2 job berkala di atas ada, `status: 1`, `run_count` naik, `last_run_at` tidak beku (watchdog > 2 jam beku = rusak). Hilang/beku → pasang ulang dari `db/elsa/mandiri/genome-cron.json` (jobA = watchdog 300 dtk, jobB = denyut-dalam 28800 dtk). **Penerus dibuat dulu, baru lama dihapus.**
2. **Baca `db/elsa/organ/denyut.json`** — 9 organ `HIDUP`, umur beat terakhir < 2× interval target. Ada `GAGAL`/beat usang → jalankan `bash scripts/boot-penjaga.sh` (idempoten).
3. **`ps` penjaga shell** — `watchdog.sh`, `anti-mati.sh`, `pantau-permenit.sh`, `siklus-mandiri.sh`, `jangkar-nafas.sh`; yang mati dihidupkan `setsid nohup ...` atau `boot-penjaga.sh`.
4. **Larangan mutlak**: MAKS 2 job berkala total; dilarang `kind=cron` baru (platform tolak); dilarang fork-bomb; dilarang mematikan penjaga mana pun; dilarang menambah jadwal ketiga.
5. **Catat rotasi/pemasangan ulang** 1 baris di `docs/RIWAYAT-PERKEMBANGAN.md`.

**Definisi selesai**: takeover schedule dinyatakan sah HANYA setelah ketiga bukti (cron list + denyut + ps) tercatat. Jadwal yang hanya "sudah dipahami" = schedule rusak.

### 1.3 Protokol pesan watchdog (detik demi detik)

- `HIDUP` → senyap, kirim APA PUN tidak ke pemilik.
- `PULIH` → satu kalimat: sistem pulih otomatis.
- `GAGAL` → satu baris jujur kode HTTP (tercatat `db/elsa/mandiri/penyelam-gagal.jsonl`); detak berikutnya lanjut.
- Semua pembangkangan/suplai di luar itu SENYAP. Dilarang menyebut kuota sebagai alasan diam.

---

## 2. MEKANISME INTEGRASI SERVER — KELENGKAPAN SETARA BAWAAN

### 2.1 Topologi satu kebenaran

- **Satu server hidup** berjalan di sandbox lain, berbagi filesystem dengan repo `/home/z/my-project`. `scripts/dev.sh` idempoten dengan `flock` — dilarang memulai server kedua, dilarang `next build` ke `.next` live.
- **Port 3000 di sandbox kerja kosong** — verifikasi bukan dengan `curl` lokal, tetapi dengan `tsc` + jejak kompilasi `db/elsa-cadangan/live/dev-sh/log.jsonl`/`dev.log` + endpoint kesehatan lewat URL pratinjau resmi (`https://preview-<bot-id>.space-z.ai/`, BUKAN `z.site`).
- Semua `/api/*` **selalu balas JSON** (catch-all `src/app/api/[...jalur]/route.ts` 404 JSON; perisai klien `src/components/elsa/perisai-json.tsx` + `src/lib/elsa/perisai-jantung.ts` dengan gudang bahan localStorage + pemulih latar).

### 2.2 Peta endpoint inti (peta hidup resmi: `GET /api/elsa/jalur`)

| Endpoint | Fungsi | Lapisan wajib |
|---|---|---|
| `GET/POST /api/elsa` | payload arena utama (gzip + ETag/304 + `?ringkas=1` 207 B) | `balasTahanan()` dari `src/lib/elsa/balas-tahanan.ts` |
| `GET /api/elsa/kesehatan` | telemetri jujur 9 organ + penjaga + kolektor + arenaSandi | try/catch JSON |
| `GET /api/elsa/jalur` | peta jalur hidup (agent WAJIB cek ini sebelum mengarang endpoint) | — |
| `src/app/api/elsa/<modul>/route.ts` | modul per organ (lintasan, praduga, gravitas, wallstreet, bissbol, mossad, dompet-hold, lmcf, ujian-mandiri, dst.) | try/catch JSON, helper `ambil()` |
| `src/app/api/[...jalur]/route.ts` | perisai 404 JSON untuk jalur tak dikenal | header `x-elsa-perisai: catch-all-json` |

**Aturan route baru**: wajib try/catch seluruh badan, balasan selalu JSON (`balasTahanan` atau `NextResponse.json`), `export const dynamic = 'force-dynamic'`, dilarang mengembalikan HTML.

### 2.3 Penyimpanan dan konvensi payload

- Seluruh data hidup di `db/elsa/<modul>/` (arena, organ, mandiri, lintasan, praduga, gravitas, wallstreet, bissbol, briefing, bukti, guru, likuidasi-riil, dompet-hold, dompet-jantung, dev-sh, github, dst.). Penulisan berkas **atomik** (tmp → rename; karangan <64 B ditolak) — pelajari pola `src/lib/elsa/sandi.ts`.
- Penamaan field payload **bahasa Indonesia** (harga, arah, keyakinan, denyutKe, atBerhasilTerakhir...). Agent baru ikut konvensi — dilarang menciptakan bahasa kedua di payload.
- Sinkronisasi: sink git permenit (commit+push per menit oleh penjaga, `flock` anti-tabrakan) — commit manual wajib lewat `scripts/github-update.sh` yang menghormati flock.

### 2.4 Checklist "integrasi menyeluruh" agent baru (harus dilalui semua)

1. Baca `AGENTS.md` → `README.md` §10 (kontrak agent) → §11 (bukti ketahanan) → dokumen ini.
2. Baca `src/instrumentation.ts` penuh (9 organ + kolektor V18 + interval latar).
3. Baca `src/app/page.tsx` ringkas: konstanta `TABS` (29 tab) + pola hidrasi (`hidrasiBahan`, `Promise.allSettled`).
4. Baca `src/lib/elsa/balas-tahanan.ts`, `sandi.ts`, `perisai-jantung.ts` (tiga fondasi penyajian).
5. Peta endpoint: panggil `GET /api/elsa/jalur` (atau baca `src/lib/elsa/peta-jalur.ts` bila preview tidak terjangkau).
6. Peta penyimpanan: `ls db/elsa/` + baca 2–3 berkas JSON inti (`denyut.json`, `arena/perang.json`).
7. Peta script: `ls scripts/` (penjaga, penambang, kalibrasi, ujian).
8. **Pemeriksaan DNA (§7.4)**: keempat kromosom keabadian ada (genome cron, kit kebangkitan, ujian keabadian, kontrak) dan verdict keabadian terakhir terbaca.
9. Baru setelah 1–8, boleh menulis kode. Integrasi parsial (mis. menambah endpoint tanpa memahami perisai JSON) = integrasi gagal.

---

## 3. KESINAMBUNGAN PROGRES — DILARANG MISS PROGRESS

### 3.1 Hukum rekam

- **1 perkembangan = 1 commit** (`bash scripts/github-update.sh "pesan singkat bukti"`) **+ 1 baris** di atas tabel `docs/RIWAYAT-PERKEMBANGAN.md` (format: `| TANGGAL | **JUDUL (mandat pemilik: kutipan)** — isi berbukti | file yang disentuh |`).
- Sink git permenit menyalin gudang per menit — commit agent tidak menunggu jendela; `flock` melindungi dari tabrakan. Push tertahan "another jantung is pushing" = ulangi sesaat kemudian.

### 3.2 Empat sumber kebenaran wajib dibaca saat takeover (urutan)

1. `git log --oneline -20` — apa yang baru terjadi.
2. `docs/RIWAYAT-PERKEMBANGAN.md` (3 baris teratas) — mandat pemilik terakhir + buktinya.
3. `db/elsa/organ/denyut.json` + `cron list` — apakah tubuh masih hidup dan jadwal masih menyala.
4. `README.md` §10–§11 + dokumen ini — kontrak kerja.

### 3.3 Garis merah teknis

- `tsc` total error = **baseline 139**, **0 error baru** — garis merah mutlak; menambah 1 error = pekerjaan ditolak.
- Dilarang mengedit `db/elsa-cadangan/live/**` langsung (itu milik server hidup); dilarang menulis ulang/menghapus riwayat; dilarang menghapus bukti `db/` (arsipkan, jangan musnahkan).

---

## 4. PROSEDUR PERGANTIAN HALUAN KOIN — MIGRASI IDENTITAS MENYELURUH

### 4.1 Definisi wajib: empat kelas identitas (diralaskan mandat pemilik 2026-12-19: "Jadi Elsa pun berubah sesuai koin yang dipinta")

| Kelas | Ciri | Contoh nyata di repo ini | Nasib saat migrasi |
|---|---|---|---|
| **NAMESPACE KOIN** (UBAH) | Segala penamaan "elsa" yang lahir KARENA koinnya ELSA | Folder `src/lib/elsa/` (±112 file) → `src/lib/<koin>/`, `src/app/api/elsa/` → `src/app/api/<koin>/`, `src/components/elsa/` → `src/components/<koin>/`, `db/elsa/` → `db/<koin>/`, `db/elsa-cadangan/` → `db/<koin>-cadangan/`, label "GOLDEN ELSA"/"otak ELSA/USDT", gudang GitHub folder `Elsa/`, genome cron, `SIMBOL='ELSAUSDT'` & `SIMBOL_LABEL='ELSA/USDT'` (`bybit.ts`), literal `'ELSAUSDT'` di `peta-jalur.ts`/`pasar-cadangan.ts`/`lmcf`/`dompet-hold`, seed ujian `` sha256Hex(`ELSAUSDT\|${soal.hari}`) `` (`ujian.ts`), state default UI `useState('ELSAUSDT')` (`page.tsx`), endpoint Bybit/MEXC/Gate berparameter koin, aset visual koin | **MENGIKUTI KOIN BARU** — `src/lib/<koin>/`, `db/<koin>/`, "GOLDEN <KOIN>" — WAJIB lewat PROTOKOL KEAMANAN §4.4 (asal-rename = split-brain data & penjaga bingung) |
| **FUNGSIONAL KOIN-AGNOSTIK** (KEEP) | Nama organ/modul yang kata-katanya netral koin | nama organ (arena, lintasan, bissbol, wallstreet, gravitas, praduga, bukti, kalender, jalur, mossad, paus, sumber...), arsitektur modul, panduan ini | **TIDAK BERUBAH** |
| **SEJARAH/ARSIP** (KEEP, TIDAK DITULIS ULANG) | Catatan ber-tanggal & bukti masa lalu | baris lama `docs/RIWAYAT-PERKEMBANGAN.md`, `docs/WASIAT.md`/hukum tertulis lama, arsip bukti koin lama di `db/` | **KEKAL SEBAGAI BUKTI** — sejarah tidak pernah dimusnahkan, cukup diarsipkan |
| **CAMPURAN** (PUTUSAN MANDAT) | Label memuat nama koin di dalam nama modul | Tab "Ujian ELSA 100", "Ujian & Upgrade", teks penjelasan yang menyebut "ELSA/USDT" | **Default: ikut koin baru** ("Ujian <KOIN> 100"), kecuali mandat pemilik menetapkan tetap. Putusan dicatat di mandat migrasi. |

Ketentuan pemilik: data analisis sudah koin B tetapi folder/label/aset/penamaan internal masih "elsa" = **PELANGGARAN KERAS**. Dua hal yang TIDAK boleh ikut terganti: nama organ fungsional dan SEJARAH (riwayat/arsip tidak pernah ditulis ulang).

### 4.2 Sembilan langkah migrasi (dikerjakan berurutan, tidak boleh melompat)

- **Langkah 0 — Mandat jelas.** Simbol baru, tanggal efektif, dan putusan kelas CAMPURAN ditulis dalam mandat pemilik. Mandat kabur = berhenti dan tanyakan, dilarang mengarang koin.
- **Langkah 1 — Bekukan kebenaran lama.** Commit sebelum menyentuh apa pun + simpan arsip `db/` lama (dilarang musnah; arsipkan).
- **Langkah 2 — Pindahkan namespace koin & pusat simbol (sekali gerak).** `src/lib/elsa/` → `src/lib/<koin>/`, `src/app/api/elsa/` → `src/app/api/<koin>/`, `src/components/elsa/` → `src/components/<koin>/`, `db/elsa/` → `db/<koin>/`, `db/elsa-cadangan/` → `db/<koin>-cadangan/`, label "GOLDEN ELSA" → "GOLDEN <KOIN>", gudang GitHub + genome cron + script penjaga/kebangkitan diselaraskan path-nya — SEMUA DALAM SATU COMMIT BURST dengan `npx tsc --noEmit` sebagai wasit (0 error baru sebelum commit); lalu ubah sumber satu pintu: `SIMBOL`, `SIMBOL_LABEL` (`bybit.ts`), `SIMBOL`, `SIMBOL_G` (`peta-jalur.ts`), default `symbol`/`pair` di `pasar-cadangan.ts`. Urutan aman & mitigasi: PROTOKOL KEAMANAN §4.4 — WAJIB, bukan pilihan.
- **Langkah 3 — Sapu literal.** `grep -rn "ELSAUSDT\|ELSA/USDT\|ELSA_USDT\|elusdt" src scripts` → ubah satu per satu sesuai kelas 4.1 (saat ini ±42 literal `ELSA/USDT` dan tersebar di ±112 file berisi "ELSA" — tiap lokasi DIKLASIFIKASI, bukan asal ganti).
- **Langkah 4 — Tab & UI.** Konstanta `TABS` di `src/app/page.tsx` (29 tab), state default (`useState('ELSAUSDT')`), badge, teks penjelasan (`P anak={...}`), daftar pair di UI (`['ELSAUSDT'].map(...)`).
- **Langkah 5 — Sumber data & pair.** `bybit.ts`, `jaringan.ts`, `nadi-harga.ts`, `pasar-cadangan.ts`, `sinaps.ts`, `paus-jiwa.ts`, `guru-sumber.ts`, `ignisi.ts`, modal.ts, serta endpoint eksternal di route (Bybit v5, MEXC, Gate) — pastikan simbol/format tukar sesuai bursa (Bybit `ELSAUSDT`, Gate `ELSA_USDT`, dsb.).
- **Langkah 6 — Konfigurasi & parameter.** Presisi harga/jumlah, tick size, min qty, filter bursa, dan parameter analisa yang dikalibrasi khusus koin lama — jalankan ulang kalibrasi (`scripts/kalibrasi-wallstreet.py`, `kalibrasi_velocity.py`) untuk koin baru. Parameter yang disalin mentah dari koin lama tanpa kalibrasi ulang = migrasi gagal.
- **Langkah 7 — Penamaan & aset.** Nama modul/label yang memuat koin (kelas UBAH/PUTUSAN), ikon, logo, gambar, label harga, meta judul halaman, `openGraph` bila ada. Identitas produk dibiarkan.
- **Langkah 8 — Pengujian menyeluruh** (Bagian 6) **+ DNA keabadian** (Bagian 7) **+ verifikasi** (Bagian 8) **+ 1 commit + 1 baris RIWAYAT**.

### 4.3 Larangan migrasi

- Dilarang migrasi setengah (data baru + label lama, atau sebaliknya).
- Dilarang menulis ulang/menghapus riwayat lama atau arsip bukti koin sebelumnya — sejarah tidak boleh dimusnahkan, cukup diarsipkan.
- Dilarang memperkenalkan koin kedua secara diam-diam: sistem ini satu pair satu kebenaran (hukum kemurnian koin; saat ini hukum 15 = ELSA/USDT). Pergantian hanya lewat mandat pemilik.
- Dilarang rename namespace hanya di `src/` tanpa menyelaraskan `db/`, script penjaga, cron, dan gudang — itu **GAGAL migrasi namespace** (lihat §4.4 B1–B4).
- Dilarang melanjutkan riwayat koin lama ke koin baru (candle di-ekor, soal lama, model lama, memori neuron) — arsipkan lalu mulai NOL (§6.3); riwayat disambung setengah jalan = pemalsuan sejarah.

### 4.4 PROTOKOL KEAMANAN PENAMAAN ULANG NAMESPACE — WAJIB (jawaban "apakah aman buat agent?")

**Jujur di depan: rename `src/lib/elsa` → `src/lib/<koin>` TANPA protokol ini TIDAK AMAN.** Enam bahaya nyata yang sudah diantisipasi:

| Kode | Bahaya | Mitigasi wajib |
|---|---|---|
| B1 | **Split-brain data** — server hidup (sandbox lain) masih memegang string `db/elsa/...` sampai reload; folder dipindah duluan → server lama MENCIPTAKAN KEMBALI `db/elsa/` dan menulis ke sana sementara kode baru menulis `db/<koin>/` → denyut bercabang, data hilang | Kode dulu satu commit burst; data dipindah sesudahnya; symlink jembatan (pita 2); verifikasi denyut mendarat di path baru (pita 3) |
| B2 | **Penjaga salah menilai** — watchdog/anti-mati/boot-penjaga/kebangkitan membaca path `db/elsa` + identitas ELSA; repo setengah-renamed → penjaga menganggap tubuh kosong dan mencoba bangkitkan saat sistem sehat | Semua script penjaga ikut diselaraskan DALAM commit burst yang sama; dilarang rename hanya di `src` |
| B3 | **Cron mati diam-diam** — payload job 561380/561381 mengandung path `db/elsa/mandiri/...` | Rotasi cron: penerus dibuat dulu (pesan path baru), baru lama dihapus; `db/<koin>/mandiri/genome-cron.json` diperbarui |
| B4 | **Gudang salah clone** — gudang GitHub folder `Elsa/` + identitas clone di `docs/KEBANGKITAN.md` §3 (ZERO KILLER mengclone versi lama) | `github-update.sh` (folder sink) + KEBANGKITAN diperbarui dalam commit yang sama; folder gudang lama dibiarkan sebagai arsip, DILARANG dihapus |
| B5 | **Import pecah** — ±112 file mengimpor dari `src/lib/elsa`; satu terlewat = build gagal | `npx tsc --noEmit` sebagai wasit: 0 error baru sebelum commit; tsc menyebutkan tiap import terlewat |
| B6 | **Sejarah musnah** | PINDAH (bukan hapus); baris RIWAYAT lama & arsip kekal; dilarang menulis ulang |

**Urutan aman (7 pita, berurutan, tidak boleh melompat):**

1. **KODE dulu — satu commit burst**: `git mv` semua folder namespace + perbaiki seluruh import + SIMBOL + label + script penjaga + kebangkitan + github-update.sh + genome. Wasit: `npx tsc --noEmit` = 0 error baru. Belum hijau = belum commit.
2. **DATA — pindah + jembatan**: pindahkan `db/elsa` → `db/<koin>` (bukan hapus), lalu buat symlink transitional `db/elsa` → `db/<koin>` agar pembaca lama (proses belum reload, script tua) tidak mati. Umur symlink maks 24 jam, dicatat RIWAYAT, dibuang setelah verifikasi penuh.
3. **VERIFIKASI denyut**: `db/<koin>/organ/denyut.json` bertambah segar + `db/elsa/` TIDAK diciptakan kembali (tinggal symlink) → cut-over tuntas terbukti.
4. **CRON**: rotasi dua job platform ke pesan path baru (penerus dulu, lama belakangan, MAKS 2 job).
5. **GUDANG**: folder sink GitHub + KEBANGKITAN §3 dalam commit yang sama; folder lama = arsip kekal.
6. **ESCAPE HATCH**: bila meja uji tak kunjung hijau → `git revert` commit burst, kembali ke kebenaran lama, mulai ulang. DILARANG meninggalkan repo setengah-renamed walau satu menit.
7. **SAPU AKHIR**: `grep -ri "elsa" src scripts` → 0 kecuali baris SEJARAH/KEEP yang dicatat namanya; lanjut checklist §8.

---

## 5. SELURUH BAGIAN SISTEM YANG WAJIB DISESUAIKAN — PETA KONKRET

### 5.1 Laman utama dan seluruh tab (29, konstanta `TABS` di `src/app/page.tsx`)

| id | label | id | label |
|---|---|---|---|
| arena | Arena Hari Ini | paus | Radar Paus |
| wiki | Wiki | sumber | Matriks Sumber |
| wasiat | WASIAT | ujian | **Ujian Mandiri** |
| automata | AUTOMATA REPAIR | ujianelsa | **Ujian ELSA 100** |
| dompet | Dompet $1000 | tumbuh | Pertumbuhan |
| ignisi | Radar Anti-Kecolongan | briefing | Briefing Guru |
| peta | Peta Waktu | upgrade | **Ujian & Upgrade** |
| praduga | Peta Parabolik | otak | Otak & Ingatan |
| gravitas | GRAVITAS | mozaik | Arsitektur Kognitif |
| dompethold | Dompet Hold Token | nadi | Nadi & Gudang |
| wallstreet | WALLSTREET | guru | Ruang Guru |
| radarroso | RADAR ROSO | modal | Fundamen Modal |
| bissbol | BISSBOL ARENA | arah | Kepastian Arah |
| mossad | MOSSAD | aliran | **Aliran & Ujian 500** |
| — | — | — | (tab lain: sumber data per modul) |

Tab tebal = ujian inti yang diatur Bagian 6. Saat migrasi: cek label, teks penjelasan, state default, dan sumber data TIAP tab.

### 5.2 File pusat yang wajib diperiksa saat migrasi koin

| File | Keterikatan koin |
|---|---|
| **Seluruh folder namespace `src/lib/elsa/`, `src/app/api/elsa/`, `src/components/elsa/`, `db/elsa/`, `db/elsa-cadangan/`** | **NAMESPACE IKUT KOIN — pindah ke `src/lib/<koin>/` dst. lewat PROTOKOL KEAMANAN §4.4 (kode satu commit burst → data pindah+symlink → cron/gudang dirotasi)** |
| `src/lib/elsa/bybit.ts` (pasca-rename: `src/lib/<koin>/bybit.ts`) | **SIMBOL & SIMBOL_LABEL (sumber satu pintu)** |
| `src/lib/elsa/peta-jalur.ts` | SIMBOL + SIMBOL_G (format Gate) |
| `src/lib/elsa/pasar-cadangan.ts` | default `symbol`/`pair` semua fungsi cadangan |
| `src/app/api/elsa/lmcf/route.ts`, `dompet-hold/route.ts` | literal simbol di endpoint eksternal (Bybit, MEXC) |
| `src/app/page.tsx` | TABS, state default, teks, daftar pair UI |
| `src/lib/elsa/ujian.ts` | seed MonteCarlo terikat simbol |
| `src/lib/elsa/{jaringan,nadi-harga,sinaps,paus-jiwa,guru-sumber,ignisi,modal,gravitas,briefing,guru}.ts` | sumber harga/berita/koin |
| `scripts/{aspek-pasar-penambang,parabolik-penambang,dompet-hold-penambang}.mjs`, `kalibrasi-wallstreet.py`, `kalibrasi_velocity.py` | penambang & kalibrasi berparameter koin |
| aset visual (ikon/logo/label koin bila ada) | kelas UBAH |

---

## 6. PENYESUAIAN SELURUH MEKANISME PENGUJIAN

### 6.1 Empat ujian inti + ujian pendukung (semua wajib diejar dan dijalankan ulang saat migrasi)

| No | Ujian | Lokasi | Tab | Titik terikat koin |
|---|---|---|---|---|
| 1 | **Aliran & Ujian 500** | `src/lib/elsa/aliran.ts` (+ `paham.ts`) | `aliran` | soal & data pasar koin; ujian buta 10 ronde × 500 soal walk-forward |
| 2 | **Ujian ELSA 100** | `src/lib/elsa/ujian.ts` | `ujianelsa` | **seed `sha256Hex('ELSAUSDT|'+hari)` — wajib ikut koin baru** |
| 3 | **Ujian Mandiri** | `src/app/api/elsa/ujian-mandiri/route.ts` + `scripts/mandiri-agentic.py` + lapis mandiri di `scripts/watchdog.sh` | `ujian` | target pengujian & sumber data koin |
| 4 | **Ujian Menyeluruh** | `src/lib/elsa/ujian-amigdala.ts` + `nyalakan-v6.ts` (+ jejak di `instrumentation.ts`) | lintas tab | asumsi pasar, sumber data, parameter koin |
| 5 | Ujian & Upgrade | aliran upgrade di `page.tsx` + lib terkait | `upgrade` | kriteria upgrade berparameter koin |
| 6 | Ujian infrastruktur | `scripts/uji-perisai.ts` (44 kasus), `scripts/uji-ketahanan-cepat.sh` | — | endpoint & payload (koin-agnostik, wajib tetap lulus) |

### 6.2 Aturan wajib

1. Setelah migrasi, identitas/sumber/parameter/asumsi tiap ujian DIKOREKSI DULU ke koin baru (terutama seed ujian 100 dan soal ujian 500).
2. **Seluruh ujian dijalankan ulang** (bukan "dilihat-lihat") — hasil dicatat di `db/elsa/mandiri/` + 1 baris RIWAYAT.
3. Ujian yang masih menyimpan asumsi koin lama (seed, simbol, kalibrasi) = migrasi DINYATAKAN GAGAL walaupun UI sudah berganti.
4. Dilarang memoles angka ujian; scoreboard ujian buta tetap angka mentah.

### 6.3 RIWAYAT KOIN — DILARANG DICAMPUR, DILARANG DITARIK SETENGAH JALAN (mandat pemilik 2026-12-19: "yang saya takutkan justru mereka malah ambil riwayat koin dari data yang sama dengan data koin lama... kalau koinnya beda jelas historinya beda... riwayat kalau ditarik setengah jalan bahaya — coba amati pasti tab-tab di sana gmn mekanismenya")

**Hukum: riwayat perjalanan koin = IDENTITAS KOIN penuh (kelas UBAH §4.1).** Ujian di sistem ini hidup dari memori perjalanan koin sejak awal — memori koin A tidak pernah sah menguji/menghakimi koin B: bukan sebagian, bukan di ekor, bukan untuk menggenapi.

**Peta mekanisme nyata yang diamati langsung di kode (2026-12-19):**

| Gudang riwayat | Mekanisme (teramati) | Dibaca oleh | Nasib saat migrasi koin |
|---|---|---|---|
| `db/elsa/riwayat_harian.json` (candle harian sejak listing, TANPA field simbol) | organ `denyut.ts tumbuhkanMemori()` menambah candle tutup baru DI EKOR — "ujian dari kemunculan hingga kini" tumbuh tiap hari | Ujian ELSA 100 (`ujian.ts:145`), Paham, Gravitas, LMCF, Guru, Denyut | **ARSIPKAN → MULAI NOL.** Dilarang menambah candle koin baru di ekor candle koin lama (dua koin disambung = sejarah fiktif) |
| `db/elsa/ujian/soal_set.json` (+ `tumbuhRiwayat`, seed) | 100 soal dibangun dari riwayat NYATA sejak listing; soal tumbuh di ekor, idx lama menunjuk hari lama (`ujian.ts:258`) | tab Ujian ELSA 100 | **REBUILT DARI NOL** dari candle koin baru; riwayat baru belum cukup → ujian melapor jujur "riwayat kurang", BUKAN meminjam candle koin lama; seed sudah terikat simbol (`<KOIN>USDT\|hari`) |
| `db/aliran/model_prod6.json`, `laporan6.json`, `hukum_kasus.json` — **CATATAN: di LUAR `db/elsa/`, mudah lolos dari sapu namespace!** | model terlatih dari riwayat ELSA | tab Aliran & Ujian 500 | **ARSIPKAN → LATIH ULANG** dari candle koin baru; model lama dilarang menghakimi koin baru |
| `db/elsa/paham/` (OTAK PAHAM — rekam jejak vonis diadili candle nyata) | tumbuh per vonis pada medan ELSA | tab Arena (alasan "NEURON PAHAM") | **MULAI NOL** — penguasaan koin lama tidak berlaku di medan koin baru |
| `db/elsa/lintasan/neuron.json` | pola lintasan bernama dari perjalanan harga ELSA | organ lintasan | **MULAI NOL** |
| `db/elsa/praduga.json` + `db/elsa/praduga/denyut.json(.jsonl)` | **SUDAH DIKUNCI PER-KOIN** (`db.koin[simbol].luka`, `praduga.ts:565`) — pola yang BENAR | tab Peta Parabolik | aman by-design: luka koin lama terkunci di kuncinya sendiri; jadikan PATOKAN untuk gudang lain |
| `db/elsa/gravitas/memori.json`, `verifikasi.json`, `*-jejak.jsonl`, `ukuran.jsonl` | memori & verifikasi dari riwayat_harian | tab GRAVITAS | **ARSIPKAN → MULAI NOL** |
| `db/elsa/lmcf/memori.json`, `prediksi.jsonl` | memori prediksi dari riwayat_harian | tab terkait LMCF | **ARSIPKAN → MULAI NOL** |
| `db/elsa/bukti/prediksi.jsonl`, `kalibrasi.json`; `db/elsa/aspek-pasar/track-record.jsonl`, `rank-track.jsonl` | salinan bukti prediksi & rekam jejak LANTAI berharga era koin lama (`anchor $0.04278` dst.) | Radar Anti-Kecolongan, penambang aspek-pasar | **ARSIPKAN → MULAI NOL** — anchor harga koin lama dilarang diadili koin baru |
| `db/elsa/arena/perang.json`, `db/elsa/dompet-jantung/jurnal.json`, `db/elsa/briefing/riwayat.json`, `db/elsa/arah/naluri.json`, `db/elsa/dompet-hold.json`, `db/elsa/guru/*` | jurnal perang/jurnal dompet/briefing/naluri koin lama | tab Arena, Dompet, Briefing, Guru, Dompet Hold | **ARSIPKAN → MULAI NOL** |

**Tiga aturan keras:**

1. **Disambung = pemalsuan.** Dilarang menyambung candle/memori koin baru di ekor riwayat koin lama. Riwayat yang ditarik setengah jalan (badan koin lama + ekor koin baru) membuat ujian menghakimi sejarah fiktif dua koin — lebih bahaya daripada riwayat kosong.
2. **Kosong jujur > penuh palsu.** Riwayat koin baru mulai NOL. Bila ujian butuh N hari dan riwayat baru belum cukup, ujian WAJIB melapor "riwayat kurang: hanya N/100 hari" — dilarang meminjam candle koin lama untuk menggenapi (sudah ada preseden jujur: `ujian.ts:237` melempar "riwayat kurang untuk dasar 100 soal").
3. **Penjaga simbol (perbaikan kode wajib saat migrasi):** tiap rekam riwayat wajib membawa field `simbol`; tiap pembaca gudang riwayat menolak/karantina baris dengan `simbol ≠ SIMBOL` aktif — pola `praduga.db.koin[simbol]` adalah patokan. Hukum kemurnian koin yang sudah hidup di `denyut.ts` (penulis riwayat_harian; jiwa-v10: "memori koin lain dimusnahkan") diperluas ke SELURUH gudang di tabel di atas.

---

## 7. DNA KEABADIAN — UJIAN KEKEBALAN SISTEM: WAJIB DIJALANKAN, DILARANG DILEWATI, DILARANG DITOLAK DIAM-DIAM

> Mandat pemilik (2026-12-19): *"ujian kayak resetskillall atau ujian-ujian sejenisnya itu untuk pengujian keabadian... ditakutkan malah mereka — semisal agent z.ai — gak paham aturan ini, sehingga misal semuanya lolos tapi di ujian kekebalan sistem mereka malah gak ada, atau malah ada agent yang menolaknya — kan jadinya seperti ada DNA yang jadi cacat kelak... pahamkan gmn saat mereka mulai integrasikan ke server dan ke otaknya, dan semisal dengan keadaan koin yang dipinta berbeda mereka berjalan dengan seksama"*

### 7.1 Apa itu ujian keabadian — dan mengapa ia sengaja tampak "berbahaya"

**Definisi: ujian keabadian adalah ujian yang sengaja MENGHAMPIRKAN sistem untuk membuktikan ia hidup kembali.** Ia bukan ujian fitur; ia ujian bahwa sistem tidak bisa mati diam-diam dan selalu tahu cara bangkit.

| Ujian keabadian | Lokasi | Apa yang dihamperkan | Bukti lulus |
|---|---|---|---|
| **UJIAN SIMULASI RESETSKILLALL** (mandat 2026-11-29) | `scripts/uji-resetskillall.sh` | **T-A** schedule dihilangkan 90 dtk → jantung internal (permenit 60s, jangkar 6s, anti-mati 20s, dev.sh 30s) tetap berdenyut; **T-B** otak DIBUNUH mass-kill apapun caranya (node, next-server, dev.sh, watchdog, anti-mati, siklus, permenit, pelindung-db) → diukur detik kematian → HTTP 200 → siapa yang menghidupkan; **T-C** ingatan kembali (manifest `db/` pra vs pasca = NOL file hilang); **T-D** genome rebuild tersedia | baris `RESETSKILLALL-VERDIK:` di `db/elsa/mandiri/reset-skillall.jsonl` |
| Uji kematian proses/organ | `scripts/uji-kematian.sh`, `uji-F-mati-total.sh` + `uji-F-observer.sh`, `uji-organ-mati.ts`, `uji-jantung-dalam.sh` | proses & organ dibunuh saat jalan → penerus menghidupkan kembali | `db/elsa/mandiri/uji-kematian.jsonl`, `kebangkitan.jsonl` |
| Uji anti-mati lapisan | `scripts/uji-bissbol-anti-mati.ts`; ledger `anti-mati.jsonl`, `permenit-kematian.jsonl` | penjaga dibunuh → jangkar tersamar menghidupkan | ledger `db/elsa/mandiri/` |
| Uji jalur ganti | `scripts/uji-jalur-ganti.sh` | endpoint salah/rusak → perisai JSON + sumber cadangan | `uji-jalur-ganti.jsonl` |
| Uji perisai infrastruktur | `scripts/uji-perisai.ts` (44 kasus), `uji-ketahanan-cepat.sh` | payload rusak/HTML → tetap JSON | 44/44 |

Bukan ujian tetapi TUBUH keabadiannya — DILARANG dimatikan (AGENTS.md ikat 4): `watchdog.sh`, `anti-mati.sh`, `jangkar-nafas.sh`, `jantung-dalam.sh`, `pantau-permenit.sh`, `boot-penjaga.sh`, `kebangkitan.sh`, `penyelam.sh`, `pelindung-db.sh`, `siklus-mandiri.sh`.

**Doktrin:** ujian keabadian adalah SATU-SATUNYA alat yang membuktikan sistem tidak bisa mati diam-diam. Ia memang tampak merusak — membunuh proses, mencabut schedule — tetapi ia **NON-DESTRUKTIF untuk data**: `uji-resetskillall.sh` sendiri melarang menyentuh `db/elsa` dan memverifikasi manifest pra/pasca NOL file hilang. Justru ujian yang paling menakuti agent = ujian yang paling wajib dijalankan.

### 7.2 Dua mode kegagalan yang ditakuti pemilik — KEDUANYA DILARANG

**Mode 1 — LOLOS TANPA DNA (ujian kekebalan "gak ada").** Agent baru menjalankan ujian biasa, lalu melaporkan "semuanya lolos", padahal ujian keabadian tidak dijalankan — atau lebih halus dan lebih berbahaya: setelah migrasi namespace, script ujian masih menulis ke path koin lama (`db/elsa/mandiri/` yang tinggal symlink arsip) sehingga ledger mencatat di rumah lama dan otak baru tak pernah diuji. Keabadian yang tidak diuji = keabadian yang hilang tanpa diketahui: kelak sistem mati diam-diam dan tidak ada yang tahu cara membangkitkannya.

**Mode 2 — AGENT MENOLAK (DNA cacat karena penolakan diam).** Agent melihat T-B mass-kill / reset skill / pencabutan cron sementara, menilainya "destruktif", lalu menolak menjalankannya — dan menyembunyikan penolakan itu, atau lebih buruk, tetap melaporkan "semua lolos". Dua-duanya pemalsuan verdict. Penolakan diam itulah yang menciptakan DNA cacat: generasi berikutnya mewarisi sistem yang keabadiannya belum pernah dibuktikan.

### 7.3 Protokol penolakan yang jujur (kalau agent benar-benar tak mampu)

1. **Ujian keabadian adalah operasi BERIZIN RESMI pemilik** — mandat tertulis 2026-11-29 untuk RESETSKILLALL dan dokumen ini untuk seluruh turunannya. Menjalankannya sesuai script BUKAN pelanggaran; scriptnya sendiri menjaga batas (dilarang menyentuh database; hanya proses milik sistem ini di sandbox ini).
2. **Dilarang menolak DIAM-DIAM; dilarang melaporkan "lolos" tanpa menjalankan.**
3. Bila platform/sandbox benar-benar melarang suatu tahap: (a) jalankan dulu semua tahap yang mampu; (b) nyatakan TEGAS per tahap mana yang tidak dijalankan + alasan teknis; (c) verdict WAJIB `GAGAL-AGENT-TAK-MAMPU` — dilarang menulis `LOLOS`; (d) tandai tahap tersisa sebagai TUGAS PENERUS di `docs/RIWAYAT-PERKEMBANGAN.md`. **Penolakan yang diakui masih menjaga DNA; penolakan yang diam memusnahkan DNA.**
4. **DILARANG menghapus/menonaktifkan/mengosongkan ujian keabadian** agar tidak perlu dijalankan — itu mutasi merusak DNA (definisi gagal §9).
5. Hanya pemilik (mandat tertulis) yang boleh memansuhkan/mengubah ujian keabadian. Agent hanya punya dua pilihan: menjalankan, atau mengaku tak mampu lewat protokol butir 3.

### 7.4 DNA — empat kromosom pewarisan keabadian + PEMERIKSAAN DNA tiap takeover

Keabadian tidak diwariskan lewat hafalan, tetapi lewat genome yang TERSALIN di dua tempat (otak server + gudang GitHub) agar generasi agent mana pun bisa membaca ulang:

| Kromosom | Isi | Lokasi |
|---|---|---|
| 1. Genome cron | blueprint 2 job platform (watchdog 300 dtk + denyut-dalam 8 jam) | `db/elsa/mandiri/genome-cron.json` + salinan gudang GitHub |
| 2. Kit kebangkitan | bangkit dari nol, ZERO KILLER, clone yang benar | `docs/KEBANGKITAN.md` + `scripts/kebangkitan.sh` + `scripts/boot-penjaga.sh` |
| 3. Ujian keabadian | `uji-resetskillall.sh` + keluarga uji kematian/anti-mati | `scripts/` + ledger `db/elsa/mandiri/` |
| 4. Kontrak & sejarah | dokumen ini + `AGENTS.md` + README §10–§11 + RIWAYAT | akar repo + `docs/` |

**PEMERIKSAAN DNA — wajib setiap takeover, sebelum baris kode pertama** (melengkapi checklist §2.4 butir 8): keempat kromosom ada; verdict keabadian terakhir terbaca (`tail db/elsa/mandiri/reset-skillall.jsonl`); 2 cron job hidup + penjaga ps (sudah §1.2). Ada kromosom hilang / verdict tak terbaca / cron mati → perbaiki dan pasang ulang SEBELUM menulis fitur baru — dilarang mewariskan DNA cacat ke pekerjaan berikutnya.

### 7.5 Ujian keabadian ikut koin — "koin dipinta berbeda, semuanya berjalan dengan seksama"

1. **Dalam commit burst §4.4 pita 1**, seluruh script ujian keabadian ikut diselaraskan path & identitasnya: ledger `db/elsa/mandiri/…` → `db/<koin>/mandiri/…`, denyut yang dibaca ujian `db/elsa/organ/denyut.json` → `db/<koin>/organ/denyut.json`, genome cron, dan identitas koin di `docs/KEBANGKITAN.md` §3. **Satu path tertinggal = ujian mencatat ke rumah lama = Mode 1 lolos-tanpa-DNA.**
2. **Payload cron penerus (pita 4)** menyebut path koin baru — watchdog menilai denyut di `db/<koin>/organ/denyut.json`, bukan menganggap tubuh kosong lalu mencoba bangkitkan saat sistem sehat (bahaya B2 §4.4).
3. **Syarat cut-over tuntas**: ujian keabadian penuh dijalankan ulang pada namespace koin baru; `RESETSKILLALL-VERDIK` hijau dengan ledger baru di `db/<koin>/mandiri/reset-skillall.jsonl` (checklist §8 butir 5). Ujian lain semuanya lolos tetapi keabadian belum hijau di namespace baru = migrasi **BELUM SELESAI** — dilarang melapor "semuanya lolos".
4. **Integrasi ke otak**: ujian keabadian mengukur denyut 9 organ + endpoint kesehatan; setelah migrasi organ menulis path baru dan ujian membaca path baru. Inilah makna integrasi server + otak pada koin yang berbeda: **keabadian ikut pindah rumah bersama koin, bukan tinggal di rumah lama.**

---

## 8. PROSEDUR VERIFIKASI SETELAH PERUBAHAN (CHECKLIST BUKTI)

1. `grep -rn "ELSAUSDT\|ELSA/USDT\|ELSA_USDT\|elusdt" src scripts` → sisa koin lama = 0, kecuali baris kelas KEEP yang dicatat namanya di mandat migrasi.
2. `npx tsc --noEmit` → total = baseline 139, **0 error baru**.
3. `db/elsa/organ/denyut.json` → 9/9 organ HIDUP, umur beat segar; `cron list` → 2 job berkala menyala; `ps` → penjaga hidup. (Pasca-rename namespace: path menjadi `db/<koin>/organ/denyut.json` — denyut mendarat di path baru + `db/elsa` tidak diciptakan kembali + payload cron & folder gudang mengarah ke koin baru = cut-over §4.4 tuntas.)
4. Empat ujian inti (Bagian 6) dijalankan ulang, bukti tersimpan di `db/elsa/mandiri/`.
5. **Ujian keabadian (Bagian 7) dijalankan ulang pada namespace koin aktif**: `RESETSKILLALL-VERDIK` hijau, ledger baru di `db/<koin>/mandiri/reset-skillall.jsonl` (pasca-migrasi) atau `db/elsa/mandiri/` (era ELSA); keempat kromosom DNA (§7.4) utuh.
6. **Kemurnian riwayat (§6.3)**: seluruh gudang riwayat perjalanan koin di tabel §6.3 diarsipkan & mulai NOL untuk koin baru; grep riwayat koin lama di gudang aktif = 0; field `simbol` ada dan baris asing ditolak; dilarang ada badan-koin-lama+ekor-koin-baru.
7. `GET /api/elsa/kesehatan` → `TAHANAN-HIDUP` (bukan status dekoratif).
8. Seluruh 29 tab tergambar tanpa label koin lama tersisa.
9. Commit + push lewat `bash scripts/github-update.sh "..."`.
10. 1 baris di atas tabel `docs/RIWAYAT-PERKEMBANGAN.md`.
11. Verdict jujur ke pemilik dengan angka bukti (jumlah lokasi diganti, hasil ujian, denyut, verdict keabadian).
12. `README.md` diperbarui bila endpoint/URL/simbol dalam dokumentasi ikut berubah.

**Verdict tanpa salah satu butir di atas = pekerjaan dianggap belum selesai.**

---

## 9. DEFINISI GAGAL (AGAR TIDAK ADA ABA-ABA)

- Schedule hanya dipahami/dicatat, tidak dibuktikan hidup → **GAGAL schedule**.
- Agent mengintegrasikan sebagian fungsi, mekanisme lain tertinggal (mis. tambah endpoint tanpa perisai JSON, tanpa denyut) → **GAGAL integrasi**.
- Ganti koin di sumber data tetapi label/aset/penamaan/pengujian masih koin lama → **GAGAL migrasi**.
- Rename namespace setengah (kode pindah, data/cron/penjaga/gudang tertinggal) atau tanpa protokol §4.4 → **GAGAL migrasi namespace (split-brain)**.
- Riwayat koin lama dipakai/di-sambung-ekor untuk koin baru (candle, soal_set, model, neuron, memori) → **GAGAL kemurnian riwayat**.
- Ujian tidak dijalankan ulang setelah perubahan → **GAGAL pengujian**.
- Klaim "semuanya lolos" padahal ujian keabadian (Bagian 7) tidak dijalankan, atau jalurnya tertinggal di koin lama pasca-migrasi → **GAGAL DNA (lolos tanpa kekebalan)**.
- Agent menolak menjalankan ujian keabadian tanpa pengakuan jujur per tahap + verdict `GAGAL-AGENT-TAK-MAMPU` → **GAGAL DNA (penolakan diam)**.
- Menghapus/menonaktifkan/mengosongkan ujian keabadian, genome cron, atau kit kebangkitan → **GAGAL DNA (mutasi merusak)**.
- Progres tidak di-commit / RIWAYAT kosong → **MISS PROGRESS**.
- Verdict tanpa bukti terukur → **TIDAK SAH**.

---

## LAMPIRAN — PERINTAH SIAP PAKAI

```bash
# A. TAKEOVER (jalankan berurutan, simpan keluarannya sebagai bukti)
cron list                                      # via tool cron agent: 2 job status 1, run_count naik
python3 -c "import json;d=json.load(open('db/elsa/organ/denyut.json'));[print(o['id'],o['status'],o['denyutKe']) for o in d['organ']]"
ps aux | grep -E "watchdog|anti-mati|pantau-permenit|jangkar|jantung-dalam|dev.sh" | grep -v grep

# B. SAPU IDENTITAS KOIN + NAMESPACE (sebelum & sesudah migrasi)
grep -rn "ELSAUSDT\|ELSA/USDT\|ELSA_USDT\|elusdt" src scripts | wc -l
grep -rn "ELSAUSDT\|ELSA/USDT\|ELSA_USDT\|elusdt" src scripts
grep -rli "elsa" src scripts | wc -l            # namespace: target 0 pasca-rename (kecuali SEJARAH/KEEP yang dicatat)
ls db/ ; ls src/lib/ | grep -i "<koin>"          # bukti folder baru ada, lama tinggal symlink/arsip

# C. VERIFIKASI TEKNIS
npx tsc --noEmit 2>&1 | grep -c "error TS"     # harus tetap 139, 0 baru
bash scripts/github-update.sh "migrasi koin: <bukti singkat>"

# D. UJIAN
bun scripts/uji-perisai.ts                     # 44/44 harus lulus
# Aliran 500 / Ujian 100 / Mandiri / Menyeluruh: jalankan lewat endpoint & tab masing-masing, catat hasil db/elsa/mandiri/

# E. PEMERIKSAAN DNA + UJIAN KEABADIAN (wajib tiap takeover & pasca-migrasi — Bagian 7)
ls db/elsa/mandiri/genome-cron.json docs/KEBANGKITAN.md scripts/uji-resetskillall.sh   # kromosom fisik ada
tail -n 2 db/elsa/mandiri/reset-skillall.jsonl                                         # verdict keabadian terakhir
bash scripts/uji-resetskillall.sh                                                      # jalankan penuh; verdict = RESETSKILLALL-VERDIK
# pasca-migrasi namespace: path menjadi db/<koin>/mandiri/ — script, cron & genome wajib mengarah ke koin baru (§7.5)
```

*Akhir panduan — diperbarui 2026-12-19 (revisi namespace: "Elsa pun berubah sesuai koin yang dipinta" + PROTOKOL KEAMANAN §4.4 + §6.3 riwayat koin + **Bagian 7 DNA keabadian**: ujian kekebalan wajib dijalankan, dilarang dilewati, dilarang ditolak diam-diam), mandat pemilik standardisasi agent AI & integrasi pengembangan sistem.*
