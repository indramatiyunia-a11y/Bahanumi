// ============================================================
// MICAPROFITA-ELSA · KESEHATAN V1 (mandat ketahanan pemilik
// 2026-12-19: "Jangan hanya menampilkan status ONLINE. Buktikan bahwa
// setiap komponen benar-benar bekerja.") — satu endpoint yang mengukur
// denyut NYATA tiap lapis: registri organ (9 denyut), penjaga (boot
// log terakhir), kolektor likuidasi riil, sinkronisasi GitHub, umur
// proses server. Tidak ada status dekoratif — setiap baris punya
// waktu terakhir + umur detik; tak terbaca = DILAPORKAN jujur.
// Respons lewat balasTahanan (gzip + ETag).
// ============================================================
import fs from 'node:fs';
import { balasTahanan } from '@/lib/elsa/balas-tahanan';
import { infoSandi } from '@/lib/elsa/sandi';

export const dynamic = 'force-dynamic';

const B = '/home/z/my-project/db/elsa';

function umurDetik(mtimeMs: number | null): number | null {
  return mtimeMs === null ? null : Math.max(0, Math.round((Date.now() - mtimeMs) / 1000));
}

function bacaFile(jalur: string): { ada: boolean; umurDetik: number | null; isi?: unknown } {
  try {
    const st = fs.statSync(jalur);
    const umur = umurDetik(st.mtimeMs);
    let isi: unknown;
    try { isi = JSON.parse(fs.readFileSync(jalur, 'utf8')); } catch { /* bukan JSON atau log jsonl */ }
    return { ada: true, umurDetik: umur, isi };
  } catch {
    return { ada: false, umurDetik: null };
  }
}

export async function GET(req: Request): Promise<Response> {
  const kini = Date.now();

  // 1) Registri organ (9 denyut E12/V19) — status per organ + umur beat terakhir
  const organRaw = bacaFile(`${B}/organ/denyut.json`);
  const organDaftar: Array<{ id: string; status: string; denyutKe: number; nGagal: number; umurBeatDetik: number | null; gagalBeruntun: number }> = [];
  if (organRaw.ada && organRaw.isi && typeof organRaw.isi === 'object') {
    const d = organRaw.isi as { organ?: Array<{ id: string; status?: string; denyutKe?: number; nGagal?: number; atTerakhirCoba?: string; nGagalBeruntun?: number }> };
    for (const o of d.organ ?? []) {
      const atCoba = o.atTerakhirCoba ? Date.parse(o.atTerakhirCoba) : NaN;
      organDaftar.push({
        id: o.id,
        status: o.status ?? 'TAK-DIKETAHUI',
        denyutKe: o.denyutKe ?? 0,
        nGagal: o.nGagal ?? 0,
        umurBeatDetik: Number.isFinite(atCoba) ? Math.max(0, Math.round((kini - atCoba) / 1000)) : null,
        gagalBeruntun: o.nGagalBeruntun ?? 0,
      });
    }
  }

  // 2) Penjaga — 5 peristiwa boot/pemulihan terakhir
  const penjagaBaris: unknown[] = [];
  try {
    const baris = fs.readFileSync(`${B}/penjaga/boot.jsonl`, 'utf8').trim().split('\n');
    for (const l of baris.slice(-5)) {
      try { penjagaBaris.push(JSON.parse(l)); } catch { penjagaBaris.push({ raw: l.slice(0, 160) }); }
    }
  } catch { /* penjaga log belum ada — jujur */ }

  // 3) Kolektor likuidasi riil (V18) + 4) sinkron GitHub + 5) umur proses
  const likuidasi = bacaFile(`${B}/likuidasi-riil/denyut.json`);
  const github = bacaFile(`${B}/github/terakhir.json`);

  // 6) SANDI TERAKHIR — bukti lapisan serve-instant (mandat kecepatan 2026-12-19):
  //    payload arena penuh hasil hitung terakhir tersedia di disk untuk disajikan
  //    seketika saat cache kedaluwarsa / proses baru / sumber luar mati.
  const arenaSandi = infoSandi();

  const semuaOrganHidup = organDaftar.length > 0 && organDaftar.every((o) => o.status === 'HIDUP' && (o.gagalBeruntun ?? 0) === 0);

  const payload = {
    at: new Date().toISOString(),
    kesimpulan: organDaftar.length === 0 ? 'REGISTRI-ORGAN-TAK-TERBACA' : semuaOrganHidup ? 'TAHANAN-HIDUP' : 'SEBAGIAN-BERBAHAYA',
    server: { umurProsesDetik: Math.round(process.uptime()), pid: process.pid },
    organ: { jumlah: organDaftar.length, semuaHidup: semuaOrganHidup, daftar: organDaftar, umurStateDetik: organRaw.umurDetik },
    penjaga: { peristiwaTerakhir: penjagaBaris },
    likuidasiRiil: { ada: likuidasi.ada, umurDetik: likuidasi.umurDetik, total: (likuidasi.isi as { total?: number } | undefined)?.total ?? null },
    github: { ada: github.ada, umurDetik: github.umurDetik },
    arenaSandi: { ...arenaSandi, keterangan: 'payload arena penuh hasil hitung terakhir — disajikan seketika saat cache kedaluwarsa/proses baru; umur >30 mnt tak dipercaya' },
    catatan: 'Setiap angka diukur langsung dari berkas denyut — bukan status dekoratif. Organ bukan HIDUP atau beat >2× interval target = layak dicurigai dan dilaporkan apa adanya.',
  };
  return balasTahanan(req, payload);
}
