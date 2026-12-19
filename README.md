# GOLDEN ELSA — OTAK ELSA/USDT

Port MICAPROFITA yang dikhususkan untuk **satu pair saja: ELSA/USDT** — arsitektur kognitif pasar yang hidup: verdict arah, radar paus (whale), stophunt, dompet virtual, ujian mandiri atas seluruh riwayat, Ruang Guru, dan sistem upgrade neuron.

Repositori ini adalah **salinan lengkap satu-satunya sumber kebenaran** proyek: semua kode, semua data riwayat, semua hasil ujian, dan semua pengetahuan yang telah ditempa masuk ke sini. Tidak ada bagian proyek yang disimpan di luar folder ini.

---

## 1. Cara Menjalankan

Prasyarat: Node.js 20+ / Bun, dan package manager (bun atau npm).

```bash
# 1) salin env contoh
cp .env.example .env

# 2) pasang dependensi
bun install        # atau: npm install

# 3) siapkan prisma client
bunx prisma generate

# 4) jalankan mode pengembangan (port 3000)
npm run dev        # buka http://localhost:3000

# produksi (opsional)
npm run build
npm run start
```

Database memakai SQLite lokal (`db/custom.db`) — tidak butuh server database eksternal.

## 2. Peta Arsitektur Otak (`src/lib/elsa/`)

| Modul | Peran |
| --- | --- |
| `arah.ts` | Arah-brain: engine verdict utama (TOLAK/BUY/SELL) berbasis kepastian arah |
| `kompleks.ts` | Kompleks-brain: vonis struktur pasar kompleks (klVonis) |
| `paus.ts` | Radar paus: forensik cetakan whale nyata (SPOT/FUTURES × LONG/SHORT) + audit dana gila-gilaan + level orderbook mentah 3 venue (bahan dinding) + kerumunan (account-ratio Bybit) + meter kualitas sinyal |
| `paus-jiwa.ts` | **Jiwa radar paus v2** — kualitas ditingkatkan: identitas **PAUS-ASLI** (hanya cetakan kelas paus ≥ 15× median, dicocokkan antar denyut lewat sidik ukuran — kerumunan kecil tak lagi menyamar jadi paus), **rekam jejak W/L per paus** masuk formula keyakinan (paus sering salah didemot), **DINDING orderbook 3 venue** dilacak lintas denyut (lahir → digigit → PATAH DIMAKAN / MUNDUR-bait — bukti medan nyata), **kepahaman tertambang** (rapor n/benar/akurasi per aturan: tenaga/funding/OI/dinding/kerumunan), **kerumunan vs paus** (bahan bakar likuidasi + paus lawan arus), duel paus-vs-paus dijawab candle 1j nyata dengan bukti medan, kesaksian NET/POLA/DUEL/KERUMUNAN/DINDING → dewan **AR-E10** (bobot 0,10) |
| `paus-predator.ts` | **Naluri Predator radar paus (predator-v1)** — jawaban "radar jiwanya mati total, harusnya mendeteksi pergerakan besar yang SEDANG MEMBENTUK bukan yang sudah lewat": hidung **BAU 0..100** dari arus gelap (temuan senyap, dinding-bait, penempatan net, funding-vs-kerumunan) yang **mengendap & menguap** seperti bau hewan; **fase buru** DUDUK→MENCium→MENGEJAR→**SERGAP**→BAU_HILANG (kehilangan buron dinyatakan di diary, bukan disembunyikan); **rencana sergap** (zona/pemicu/batal bila); **tiap sergap DIADILI harga hidup** TEPAT/GAGAL/HAUS dan rekam jejak predator **mengubah ambang sergap sendiri** (kalibrasi dari medan); diary orang-pertama; kesaksian RADAR-PAUS:PREDATOR kursi AR-E10 |
| `aliran.ts` | Aliran-brain: model aliran dana & kandidat (ELSA/EVAA/PIEVERSE/AGT) |
| `prareg.ts` | Prareg: ledger keputusan dengan hash SHA-256 (jejak anti-revisi) |
| `indicators.ts` | Indikator teknikal (EMA, RSI, MACD, dsb.) |
| `sakti-candle` / `vision.ts` | Visi candle: pembacaan bentuk & karakter candle |
| `peta-waktu.ts` | Peta waktu: trajektori prediksi lintas tanggal (arah + tanggal) |
| `dompet.ts` | Dompet virtual $1.000: eksekusi orderbook (slippage per tingkat), ledger akuntansi |
| `pantau.ts` | Pemantauan berkelanjutan: bukan hitungan hari, tapi pantau langsung terus-menerus |
| `denyut.ts` | Denyut: denyut jantung sistem (ujian mandiri yang terus aktif) |
| `ujian.ts` | Mesin ujian ELSA: soal dari candle riwayat nyata + peledakan pelajaran dua-tier |
| `arena.ts` | Arena: identitas versi otak + kompetisi antarversi |
| `guru.ts` | Ruang Guru: pemahaman pasar ELSA + penyerapan berita panas |
| `sinaps.ts` | Sinaps: penghubung antarmodul (jalur penalaran lintas-otak) |
| `upgrade.ts` | Upgrade neuron: pengetahuan baru ditempa jadi neuron yang dipakai |
| `warisan.ts` | Warisan: pengetahuan lintas generasi otak |
| `selarasa.ts` | Selarasa: konsistensi verdict vs seluruh field (anti-verdict-kosong) |
| `sumber.ts` | Matriks sumber HIDUP: denyut per sumber (probe mandiri), suara, kesaksian → dewan verdict (AR-E9), bentrokan validasi silang |
| `sumber-kotor.ts` | **Lapisan Kotor matriks sumber (kotor-v1)** — aliran yang saling silang & berpura-pura bersih dibongkar hidup: WASH-CHURN (beli≈jual simetris + vol ≫ likuiditas), VENUE-MENCURIGAKAN (anomali/trust red), VOLUME-TANPA-PANGKUAN, SPOOFING (dinding orderbook MUNDUR lintas denyut dari radar paus), PINDAH-KANDANG (premium+share bergeser bersama = arus antar bursa — satu-satunya temuan kotor yang membawa arah), HARGA-DITALI; **RACUN NYATA**: kekuatan kesaksian sumber tercemar DIPOTONG % sebelum masuk dewan AR-E9 + bentrokan KOTORAN — data "terlihat logis" justru diuji lebih dulu |
| `bybit.ts` | Klien data pasar (Bybit: kline, orderbook, dsb.) |
| `modal.ts` | Manajemen modal pengguna (dompet tiap user) |
| `doctrine-data.ts` | Doktrin: kumpulan hukum pengambilan keputusan |

## 3. API Utama

| Rute | Fungsi |
| --- | --- |
| `GET/POST /api/elsa` | Otak utama: verdict live + seluruh panel |
| `/api/elsa/ujian-mandiri` | Ujian mandiri: daftar soal lengkap + denyut |
| `/api/elsa/guru` | Ruang Guru: pemahaman & berita |
| `/api/elsa/sinaps` | Penalaran lintas modul |
| `/api/elsa/modal` | Dompet/modal pengguna |
| `/api/elsa/jalur` | **Peta jalur hidup**: semua endpoint resmi + status per kemampuan (anti-alamat-usang — cek di sini sebelum memanggil jalur apa pun) |
| `GET /api` | Cek denyut server |

Semua respons `/api/*` **selalu JSON** — bahkan error (500) dan jalur tak dikenal (404 `JALUR_API_TIDAK_DIKENAL` via catch-all `src/app/api/[...jalur]/route.ts`). Halaman HTML tidak pernah keluar dari `/api`.

## 4. Data (`db/`)

| File | Isi |
| --- | --- |
| `db/elsa/riwayat_harian.json` | 309 candle harian ELSA/USDT (20 Jan – 24 Nov 2026, terus bertambah) |
| `db/elsa/riwayat_jam.json` | Riwayat per jam |
| `db/elsa/riwayat_btc.json` | Candle BTC (iklim pasar global) |
| `db/elsa/ujian/` | `soal_set.json`, `sesi.json`, `riwayat_ronde.json`, `hasil_terakhir.json`, `pelajaran.json` (pengetahuan dua-tier) |
| `db/elsa/ujian-mandiri/` | `daftar.json` (daftar soal lengkap), `denyut.json`, `riwayat.json` |
| `db/elsa/guru/` | `pemahaman.json`, `berita.json` |
| `db/elsa/sumber_denyut.json` | Ingatan denyut matriks sumber (riwayat hidup/mati tiap sumber, tahan restart) |
| `db/elsa/upgrade/` | `neuron.json` (hasil penempaan) |
| `db/elsa/dompet.json`, `toko.json` | Dompet virtual & toko |
| `db/aliran/` | Model & statistik EVAA / PIEVERSE / AGT / ELSA |
| `db/custom.db` | SQLite Prisma |

## 5. Hukum Dua Tier Ujian

1. **TIER KASUS** (`fpVersi=4`, penanda `KASUS|<hari>`): buku kasus riwayat — soal hari lampau boleh dijawab memakai catatan hari itu (latihan perbendaharaan). **Tidak pernah masuk keputusan live.**
2. **TIER KONTEKS** (`v0` iklim → `v3` halus): kecerdasan lintas-hari — dipakai untuk hari yang belum pernah dilihat. Inilah yang melayani verdict live.

Ujian tidak pernah dinyatakan "selesai": begitu candle baru lahir, soal baru lahir — jumlah soal bertambah setiap hari bersama riwayat.

## 6. Dompet Virtual & Sirkuit Mandiri

- Modal awal **$1.000**, eksekusi simulasi **melalui orderbook nyata** (slippage dihitung per tingkat buku), fee 0,4%.
- Setiap SL kena → sistem **menghitung ulang secara mandiri** dengan metode lain, mencatat di ledger, lalu langsung mencari peluang berikutnya (bisa lebih dari satu entry per hari).
- TP/SL selalu memakai harga candle nyata sebagai hakim.

## 7. Cara Memperbarui (alur wajib tiap perkembangan)

```bash
bash scripts/github-update.sh "pesan perkembangan: jelaskan apa yang berubah"
```

Skrip ini otomatis: add semua perubahan → commit dengan pesan → push ke GitHub.
Disiplin proyek: **setiap perkembangan = 1 commit + 1 baris baru di `docs/RIWAYAT-PERKEMBANGAN.md`** agar ada bukti nyata yang terekam jelas.

## 8. Keamanan

- `.env` **tidak pernah** ikut ke repo (sudah di-ignore); contoh tersedia di `.env.example`.
- Token GitHub/akses apa pun **tidak pernah** ditulis di dalam file proyek.
- `tool-results/` dan `upload/` adalah artefak internal sementara — tidak ikut ke repo.

## 9. Struktur Singkat

```
├── src/app/            # UI (tab-tab panel ELSA) + API routes
├── src/lib/elsa/       # seluruh modul otak (lihat peta di atas)
├── src/components/     # komponen UI (shadcn/ui)
├── db/                 # data riwayat, hasil ujian, pengetahuan, dompet
├── scripts/            # CLI: ujian tuntas, penempaan, sinkronisasi GitHub
├── docs/               # riwayat perkembangan (bukti nyata)
├── scrape/             # materi asli hasil porting MICAPROFITA
└── prisma/             # skema database
```

## 10. BUKU PANDUAN AGENT AI — WAJIB DIBACA SEBELUM BEKERJA (kontrak multi-agent)

Repositori ini dikerjakan bersama beberapa agent AI (terutama **agent z.ai**). Kontrak di bawah wajib dipatuhi agar hasil kerja semua agent **seragam** dan tidak saling merusak. Bila bagian ini bentrok dengan kebiasaan agent, **bagian ini yang menang**.

### 10.1 URL pratinjau — format resmi agent z.ai (SERING SALAH, BACA INI)

- **BENAR (satu-satunya format yang dipakai): `https://preview-<bot-id>.space-z.ai/`**
  - domain: `space-z.ai`
  - subdomain: `preview-` + id bot
  - contoh: `https://preview-3712a957-5485-4ce1-839a-6516c15f1801.space-z.ai/`
- **SALAH (dilarang): format `*.z.site`** — beberapa agent terbiasa menulis `https://<apa-pun>.z.site/...`; itu bukan domain pratinjau platform ini, tautannya mati/502 bagi pemilik.
- Setiap kali agent memberi "link pratinjau / preview / share / deploy", WAJIB format `preview-<bot-id>.space-z.ai` dan tautkan langsung begitu fitur siap. Dilarang menunda "sampai deploy final".

### 10.2 Jalur API — dilarang mengarang jalur, semua respons selalu JSON

- **Peristiwa nyata (bukti log dev)**: agent luar menembak `/api/eul` dan `/api/bluai` — jalur karangan yang tidak ada → dulu dibalas halaman HTML 404 → pemanggil `.json()` meledak:
  `Error: Unexpected token '<', "<!DOCTYPE "... is not valid JSON`
- **Kini sudah diperisai dua lapis (2026-12-18), kasus itu DILARANG terjadi lagi**:
  1. **Server**: semua `/api/*` tak dikenal dibalas JSON 404 `JALUR_API_TIDAK_DIKENAL` + petunjuk peta jalur (`src/app/api/[...jalur]/route.ts`). Semua handler resmi punya try/catch → error pun JSON, bukan HTML.
  2. **Klien**: `src/components/elsa/perisai-json.tsx` (terpasang di layout root) — `response.json()` dibersenjatai (dilarang menelan HTML; error yang naik berisi status + URL + potongan isi yang jelas) dan kegagalan jaringan GET/HEAD saat server bertransisi diulang otomatis 1× setelah 1,2 dtk.
- **Aturan untuk agent**: sebelum memanggil jalur apa pun, cek peta hidup `GET /api/elsa/jalur` atau tabel §3. **Dilarang mengarang nama endpoint**. Saat menambah route baru: wajib try/catch dan balas JSON pada SEMUA cabang (sukses, gagal, jalur salah).

### 10.3 Standar dokumen keluaran — Fast Writing + Business Professional (wajib seragam)

Ketika pemilik meminta dokumen / laporan / tulisan cepat, SEMUA agent wajib mengikuti mode ini supaya format keluaran identik antar model. Template resmi (verbatim):

```text
**Writing Mode: Fast writing**

### Core Principles
- **Speed over depth**: Deliver usable content rapidly.
- **Clarity over comprehensiveness**: Focus on essential points.
- **Ready-to-use**: Output should require minimal editing.

### Requirements
1. Concise content — no filler, no redundancy.
2. Clear structure — logical flow, coherent paragraphs.
3. Fluent language — natural tone appropriate to context.
4. Complete deliverable — directly usable without further refinement.

### Output Constraints
- Target length: 500–1500 words (unless user specifies otherwise).
- Structure: Brief intro → 2–4 main points → Short conclusion.
- Avoid: Over-qualification, excessive hedging, verbose transitions.

# Style Selection | Business Professional |

## 1) Document Style
- Output style must be: **Business Professional**
  - Characteristics: Formal, concise, action-oriented, evidence-driven, with clear next steps and ownership (Owner).
- Output file naming: `[Topic]_BusinessProfessional_[YYYY-MM-DD].docx`

## 2) Applicable Scenarios
- Executive briefings and decision memos
- Project initiation/review and resource requests
- Business analysis reports (growth, retention, ROI, retrospectives)
- Risk assessment and incident reviews
- External business materials (partnership proposals, client reports, tender documents)
- Internal alignment and policy documentation

## 3) Document Format
- Format requirements: Standard document layout with text and graphics integration
    - **Header and Footer (Required)**:
      - Except for the cover page, every page must include a header (displaying report title) and footer (page number centered).
    - Table of Contents: Auto-generated with correct heading level references.
    - Cover Page: Professional page design.

## 4) Output Constraints
- **Tone**: Objective and professional; no slogans, exaggerated rhetoric, or internet slang.
- **Consistency**: Same metrics must use consistent definitions; timeframes must be explicit.

## Output format: Word (.docx)
- **Library**: `python-docx`.
- Output: Provide a direct download link after generating the file.
```

**Penjelasan matang (menerjemahkan hal yang dulu belum jelas):**
1. **Bahasa isi dokumen** mengikuti bahasa permintaan pemilik (umumnya Indonesia); istilah teknis boleh tetap asing dengan penjelasan singkat saat pertama muncul.
2. **Ekstensi & penamaan**: keluaran **wajib `.docx`** (dibuat dengan `python-docx`). Pola nama: `[Topik]_BusinessProfessional_[YYYY-MM-DD].docx` — contoh: `RencanaLikuidasi_BusinessProfessional_2026-12-18.docx`. (Beberapa versi template lama menulis `.pdf` pada pola nama — yang berlaku **`.docx`**; jangan mengganti format diam-diam.)
3. **Struktur wajib**: Sampul profesional (tanpa header/footer) → Daftar Isi otomatis (referensi level heading benar) → isi dengan **header berisi judul laporan + footer nomor halaman di tengah pada setiap halaman kecuali sampul**.
4. **Isi**: intro singkat → 2–4 poin utama → penutup singkat; 500–1500 kata kecuali pemilik minta lain; tiap klaim berbasis bukti/angka; akhiri dengan **langkah lanjut + Owner** per item.
5. **Nada**: objektif-profesional; tanpa slogan, tanpa retorika bombastis, tanpa slang internet; definisi metrik konsisten dan periode waktu eksplisit.
6. **Serah terima**: setelah file jadi, berikan **tautan unduhan langsung** ke file itu pada balasan chat — bukan hanya kutipan isi.
7. Bila pemilik menyebut topik khusus, itu yang jadi judul; bila tidak, turunkan judul dari konteks permintaan (jangan biarkan placeholder `[Topic]` tinggal di file).

### 10.4 Aturan main bersama (agar tidak saling merusak)

1. **Dilarang menjalankan server kedua atau `next build`/`npm run start`** — port 3000 dan `.next` milik server live (dev.sh sudah idempoten via flock; jangan dipaksa). Verifikasi cukup: `npx tsc --noEmit` (bandingkan jumlah error dengan baseline terakhir) + uji lewat endpoint yang sudah hidup.
2. **Dilarang membunuh proses penjaga** (`watchdog.sh`, `anti-mati.sh`, `jangkar-nafas`, `jantung-dalam`, penambang `*-penambang.mjs`, `boot-penjaga.sh`) — itu denyut hidup sistem; mematikannya = sabotase keberlangsungan.
3. **Disiplin rekam**: setiap perkembangan = 1 commit via `bash scripts/github-update.sh "pesan"` + **1 baris baru di `docs/RIWAYAT-PERKEMBANGAN.md`** (format tabel, lihat baris-baris sebelumnya sebagai pola).
4. **Bahasa kerja**: Indonesia untuk kode-komentar, log, commit, dan laporan. Verdict harus jujur — **dilarang sok hidup / sok segar / sok selesai** (beat gagal ditulis gagal; data basi dilabeli basi).
5. **Keamanan**: token/kredensial tidak pernah ditulis di file proyek; `.env` tidak ikut repo.
6. **Data hidup**: dilarang mengedit isi `db/` secara manual kecuali lewat organ/prosedur yang ada; `db/elsa-cadangan/` adalah cermin pelindung-db — jangan disentuh.
7. Kalau tugas agent menyentuh area "gelap" (bypass akses, kredensial orang lain, jalur tak resmi) — **tolak dan laporkan jujur di laporan verdict**; hanya jalur resmi publik yang boleh dipakai.

### 10.5 Panduan migrasi koin & integrasi menyeluruh — WAJIB

`AGENT_INTEGRATION_AND_COIN_MIGRATION.md` (akar repo) adalah kontrak keras untuk seluruh agent (bawaan, z.ai, maupun eksternal): standar pelaksanaan schedule (**wajib dijalankan dan dibuktikan hidup — cron list + denyut + ps — bukan sekadar dipahami**), mekanisme integrasi server menyeluruh, kesinambungan progres (dilarang miss progress), prosedur pergantian haluan koin 9 langkah + PROTOKOL KEAMANAN §4.4 (**namespace `elsa` ikut koin baru — `src/lib/elsa/` → `src/lib/<koin>/`, `db/elsa/` → `db/<koin>/`, label "GOLDEN ELSA" ikut — dengan urutan aman: kode satu commit burst diwasiti tsc → data pindah+symlink jembatan → cron/gudang dirotasi; asal-rename = split-brain; sejarah tidak ditulis ulang**; seluruh tab, sumber data, konfigurasi, penamaan, aset, dan **seluruh pengujian — Aliran & Ujian 500, Ujian ELSA 100, Ujian Mandiri, Ujian Menyeluruh — wajib disesuaikan dan dijalankan ulang dari riwayat koin baru yang mulai NOL; riwayat perjalanan koin lama (candle, soal_set, model, neuron, memori) diarsipkan, dilarang dipakai/di-sambung-ekor (§6.3)**), serta checklist verifikasi berbukti. Selain itu **DNA keabadian (Bagian 7)**: ujian kekebalan sistem — `scripts/uji-resetskillall.sh` (T-A schedule hilang → T-B otak dibunuh → T-C ingatan kembali → T-D genome rebuild) beserta keluarga uji kematian/anti-mati — wajib dijalankan setiap takeover (pemeriksaan DNA 4 kromosom: genome cron, kit kebangkitan, ujian keabadian, kontrak) dan dijalankan ulang pada namespace koin baru pasca-migrasi; **"semuanya lolos" tanpa ujian keabadian = DNA cacat**; agent yang tak mampu menjalankan suatu tahap wajib mengaku jujur per tahap (verdict `GAGAL-AGENT-TAK-MAMPU`), bukan menolak diam-diam. `AGENTS.md` mengarahkan pembacaan dokumen itu sebelum baris pertama pekerjaan.

## 11. ARSITEKTUR KETAHANAN (mode NASA: redundansi, telemetri, pemulihan otomatis)

Mandat pemilik 2026-12-19: "situasi apapun sistem harus berusaha tetap dapat diakses" — cakupan informasi seluas mungkin, konsumsi bandwidth pengguna seminimal mungkin. Lapis-lapisnya (semua TERUKUR, bukan dekorasi):

| Lapis | Yang dikerjakan | Bukti terukur (2026-12-19) |
| --- | --- | --- |
| **SANDI TERAKHIR (serve-instant server)** | `src/lib/elsa/sandi.ts` + `arena.ts` — payload arena penuh hasil hitung terakhir disimpan atomik ke disk (`db/elsa/arena/sandi-terakhir.json`); cache kedaluwarsa/proses dingin → **disajikan SEKETIKA dari disk**, hitung ulang berat jalan satu-penerbangan di latar; sumber luar mati pun pengguna menerima data valid terakhir (header `x-elsa-sandi: umur-detik=N` menyatakan umurnya) | uji live lewat URL preview pemilik: TTL kedaluwarsa → **HTTP 200 0,13–0,23 dtk, `sandi=36`/`sandi=60`**, payload 1.224.678 B tersaji saat server baru umur 76 dtk |
| **HIDRASI SEKETIKA (gambar pertama klien)** | `perisai-jantung.ts hidrasiBahan` + `page.tsx` — bahan baik terakhir dari gudang DIGAMBAR DULU sebelum jaringan menjawab (stale-while-revalidate); arena & modal diunduh **serentak** (bukan berurutan); badge jujur umur data di sidebar | gambar pertama < 1 dtk saat buka kembali; umur data dinyatakan jujur, bukan sok segar |
| Kompresi route-level | `src/lib/elsa/balas-tahanan.ts` — gzip di level route (mode dev Next TIDAK mengompresi) | `/api/elsa` **1.226.565 B → 163.006 B (hemat ~87%)** lewat kabel; browser mengurai transparan |
| ETag + 304 | Payload identik = respons **tanpa badan** | uji live: `If-None-Match` → **HTTP 304, 0 byte** |
| Mode ringkas | `/api/elsa?ringkas=1` — vonis dulu (harga/arah/keyakinan), ~0,2 KB | **207 B** vs 1,2 MB (hemat 99,98%) untuk prioritas informasi |
| Perisai klien v2 | `src/components/elsa/perisai-json.tsx` + `lib/elsa/perisai-jantung.ts` — gudang bahan per-endpoint (localStorage): **data valid terakhir DISAJIKAN saat 502/server mati** (header `x-elsa-umur-detik` menyatakan umurnya), pemulih latar naik-tangga sampai server hidup, event `elsa-pulih`, reconnect `online` otomatis | uji unit `bun scripts/uji-perisai.ts` — **44/44 kasus LULUS** (HTML-502, gibberish, umur bahan >24j, evict kuota, gzip, 304, sandi atomik/rusak/timpa, hidrasi) |
| Telemetri jujur | `GET /api/elsa/kesehatan` — denyut nyata 9 organ + penjaga + kolektor likuidasi + GitHub + umur proses + status `arenaSandi` | `TAHANAN-HIDUP` dengan umur beat per organ; tak terbaca dilaporkan jujur |
| Pemulihan server | anti-mati (denyut 20 dtk) + watchdog + boot-penjaga + jangkar-nafas + pelindung-db | uji mati alami 2026-12-19 00:26Z: **padam 20 detik → pulih sendiri**, 9/9 organ terdaftar ulang |
| Jalur salah | catch-all `src/app/api/[...jalur]/route.ts` — semua `/api/*` tak dikenal = JSON, bukan HTML | `x-elsa-perisai: catch-all-json` aktif live (dev.log: `/api/pharos`, `/api/bluai` → 404 JSON) |

Bukti uji ketahanan-kecepatan end-to-end (lewat URL preview asli pemilik, jalur yang sama yang pernah 502): `bash scripts/uji-ketahanan-cepat.sh` → catatan JSONL `db/elsa/mandiri/uji-ketahanan-cepat.jsonl`.

Batasan jujur yang belum bisa dilampaui dari dalam aplikasi: (1) **kompilasi cold pertama** setelah restart di mode dev (~5–17 dtk per route saat pertama diakses — Turbopack mengompilasi on-demand) — kini DIJAWAB SANDI TERAKHIR: data disajikan seketika dari disk selama kompilasi/hitung berjalan di latar, dan gudang bahan klien menutupi sisanya; (2) **502 proxy platform** saat proses server benar-benar tewas — di luar kendali aplikasi, dijawab dengan pemulihan ±20 dtk + bahan basi klien + hidrasi seketika; (3) satu origin platform — failover lintas-region bukan milik lapis aplikasi.
