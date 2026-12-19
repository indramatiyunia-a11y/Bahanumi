// ============================================================
// MANDAT PEMILIK (V12) — KOTAK SURAT LANGSUNG DI GITHUB
// Keluhan pemilik 2026-11-27: "saya mungkin akan kirimi surat langsung
// di dalam GitHub, jauh lebih baik — sediakan folder misal folder wasiat,
// nanti saya tulis pesan disana, dan kelak ketika pesan itu sudah
// dieksekusi maka dihilangkan pesannya. Kalau tidak ada ya terus
// lanjut kembangkan."
// Protokol: folder `mandat/` (lokal) mirror ke `Elsa/mandat/` (GitHub).
//   · penjaga: scripts/mandat-cek.sh — dijalankan watchdog tiap ±5 mnt
//     dan github-update.sh SEBELUM push (surat tak boleh hilang oleh
//     mirror full-replace sebelum terbaca)
//   · surat → db/elsa/mandat/diproses.jsonl + arsip surat/ → payload
//     mandap.terkini dibaca setiap siklus otonom → file hilang dari
//     GitHub pada push berikutnya → kotak kosong = lanjut otonom
//   · denyut db/elsa/mandat/denyut.json = bukti penjaga hidup (nadi)
// ============================================================
import fs from 'fs';
import path from 'path';

const DB = path.join(process.cwd(), 'db', 'elsa');

export type MandatEntri = { at: string; file: string; isi: string; status: string };
export type MandatDenyut = { at: string; atTerakhir?: string; detakKe?: number; hasil?: string } | null;

export type MandatData = {
  denyut: MandatDenyut;
  totalDiproses: number;
  terkini: MandatEntri[];
  folderGitHub: string;
  protokol: string;
};

export function bacaMandat(): MandatData {
  let denyut: MandatDenyut = null;
  try {
    denyut = JSON.parse(fs.readFileSync(path.join(DB, 'mandat', 'denyut.json'), 'utf8')) as NonNullable<MandatDenyut>;
  } catch { denyut = null; }

  let rows: MandatEntri[] = [];
  try {
    rows = fs.readFileSync(path.join(DB, 'mandat', 'diproses.jsonl'), 'utf8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => { try { return JSON.parse(l) as MandatEntri; } catch { return null; } })
      .filter((r): r is MandatEntri => r !== null && typeof r.file === 'string');
  } catch { rows = []; }

  return {
    denyut,
    totalDiproses: rows.length,
    terkini: rows.slice(-8).reverse(),
    folderGitHub: 'Elsa/mandat/ (GitHub)',
    protokol: 'tulis surat .md/.txt di Elsa/mandat/ → diperiksa tiap ±5 mnt & sebelum tiap push → dicatat + arsip + dieksekusi siklus otonom → surat dihapus dari folder pada push berikutnya → kotak kosong = lanjut kembangkan',
  };
}
