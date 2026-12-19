# MANDAT PEMILIK — KOTAK SURAT LANGSUNG

Folder ini adalah **kotak surat resmi pemilik**. Pemilik tidak perlu masuk chat
untuk memberi arahan — cukup tulis surat di sini, di GitHub.

## Cara memakai (untuk pemilik)

1. Buat file baru di folder ini, misal `Elsa/mandat/perintah-2026-11-27.md`
   (boleh `.md` atau `.txt`, nama bebas).
2. Tulis arahannya di dalam file. Bahasa bebas.
3. Simpan (commit) ke `main`. Selesai — tidak perlu menghubungi chat.

## Yang dilakukan sistem

1. **Pemeriksaan otomatis** — penjaga mandat membaca folder ini tiap ±5 menit
   (lewat watchdog) **dan** selalu SEBELUM setiap push ke GitHub (agar surat
   pemilik tidak pernah terhapus oleh sinkronisasi sebelum terbaca).
2. **Surat dicatat jujur** — isi surat disalin ke `db/elsa/mandat/surat/`
   (arsip permanen, tak boleh hilang — wasiat pasal 8) + dicatat di
   `db/elsa/mandat/diproses.jsonl` dengan waktu penerimaan.
3. **Isi surat muncul di payload** (`mandat.terkini`) — setiap siklus otonom
   membacanya dan mengeksekusinya sebagai arahan pemilik, diprioritaskan
   di atas pekerjaan rutin.
4. **Surat dihapus dari folder** pada push berikutnya (sistem memindahkannya
   ke arsip) — folder kembali kosong; **kotak kosong = lanjut kembangkan
   otonom tanpa menunggu**.
5. **Anti ganda** — satu surat tidak akan dieksekusi dua kali (dedupe per
   nama file).

## Prinsip

- Tidak ada surat = sistem tetap hidup, terus MONITOR → ANALYZE → OPTIMIZE
  → CATAT → push, sesuai wasiat.
- Ada surat = arahan pemilik dikerjakan lebih dulu.
- Bukti eksekusi selalu tercatat (buku otonomi + RIWAYAT-PERKEMBANGAN.md +
  bukti push GitHub).
