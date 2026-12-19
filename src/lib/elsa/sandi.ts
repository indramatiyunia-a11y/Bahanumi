// ============================================================
// MICAPROFITA-ELSA · SANDI TERAKHIR V1 (mandat ketahanan-kecepatan
// pemilik 2026-12-19 — standar CIA/FBI/NASA: "hasil yang sudah ada
// ditampilkan seketika, jangan menunggu seluruh proses selesai").
//
// Payload arena penuh (~1,2 MB) hasil hitungan terakhir disimpan ke
// disk secara ATOMIK (tmp → rename — pembaca tak pernah menampung
// setengah berkas). Saat cache memori kedaluwarsa atau proses baru
// bangun, pelayan menyajikan SANDI SEKETIKA (0 hitung ulang) lalu
// membangun ulang di latar belakang. Sumber luar mati (Bybit dsb.)
// pun pengguna tetap menerima data valid terakhir — bukan layar
// kosong, bukan 500.
//
// Logika murni (hanya node:fs) — DIUJI NYATA oleh scripts/uji-perisai.ts
// (bukti, bukan klaim).
// ============================================================
import fs from 'node:fs';
import path from 'node:path';

const JALUR_BAKU = '/home/z/my-project/db/elsa/arena/sandi-terakhir.json';
const MEMO_MS = 10_000; // baca berulang ≤10 dtk dipuaskan dari memo — hindari urai 1,2 MB tiap permintaan

export type SandiUmur = { payload: unknown; umurMs: number };
let memo: { kunci: string; bacaMs: number; sandi: SandiUmur } | null = null;

/** Tulis sandi secara ATOMIK (tmp → rename). Gagal disk = false, tak pernah melempar. */
export function tulisSandiAman(payload: unknown, jalur: string = JALUR_BAKU): boolean {
  try {
    const teks = JSON.stringify(payload);
    if (!teks || teks.length < 64) return false; // payload kosong/karangan tidak layak jadi sandi
    fs.mkdirSync(path.dirname(jalur), { recursive: true });
    const tmp = jalur + '.tmp';
    fs.writeFileSync(tmp, teks, 'utf8');
    fs.renameSync(tmp, jalur); // atomik
    memo = null; // paksa baca segar berikutnya
    return true;
  } catch {
    return false; // disk gagal — pelayan tetap jalan tanpa sandi
  }
}

/** Baca sandi terakhir. Tak ada / rusak = null (jujur, bukan karangan). Baca berulang dimemo singkat. */
export function bacaSandi<T = unknown>(jalur: string = JALUR_BAKU): (SandiUmur & { payload: T }) | null {
  try {
    const st = fs.statSync(jalur);
    // kunci memo = mtime + ukuran — dua tulisan dalam milidetik yang sama pun
    // tak mungkin dikira bahan lama (pelajaran uji nyata P6)
    const kunci = `${st.mtimeMs}:${st.size}`;
    if (memo && memo.kunci === kunci && Date.now() - memo.bacaMs < MEMO_MS) {
      return memo.sandi as SandiUmur & { payload: T };
    }
    const payload = JSON.parse(fs.readFileSync(jalur, 'utf8')) as T;
    const sandi: SandiUmur = { payload, umurMs: Math.max(0, Date.now() - st.mtimeMs) };
    memo = { kunci, bacaMs: Date.now(), sandi };
    return sandi as SandiUmur & { payload: T };
  } catch {
    return null;
  }
}

/** Bukti sandi untuk kesehatan: usia + ukuran berkas (tanpa mengurai isi). */
export function infoSandi(jalur: string = JALUR_BAKU): { ada: boolean; umurDetik: number | null; byte: number | null } {
  try {
    const st = fs.statSync(jalur);
    return { ada: true, umurDetik: Math.max(0, Math.round((Date.now() - st.mtimeMs) / 1000)), byte: st.size };
  } catch {
    return { ada: false, umurDetik: null, byte: null };
  }
}
