import { NextResponse } from 'next/server';
import { readFileSync, existsSync } from 'fs';
import { join } from 'path';

// PANTAU-PERMENIT API (V16) — mandat pemilik 2026-11-27: "harus ada yang
// setiap menit untuk pasar". Membaca bukti mata pasar ELSA/USDT 60 dtk yang
// ditulis scripts/pantau-permenit.sh (tanpa kuota, di dalam server).
export const dynamic = 'force-dynamic';

const DB = join(process.cwd(), 'db/elsa/mandiri');
const F_STATUS = join(DB, 'pantau-permenit-status.json');
const F_JSONL = join(DB, 'pantau-permenit.jsonl');

export async function GET(req: Request) {
  try {
    const n = Number(new URL(req.url).searchParams.get('n') ?? 60);
    const ambil = Number.isFinite(n) ? Math.min(Math.max(n, 1), 1440) : 60;

    if (!existsSync(F_STATUS)) {
      return NextResponse.json({ hidup: false, catatan: 'status belum ada — mata belum menulis sekali pun' }, { status: 503 });
    }
    const terakhir = JSON.parse(readFileSync(F_STATUS, 'utf8'));
    const umurDtk = Math.round((Date.now() - new Date(terakhir.at).getTime()) / 1000);

    let baris: unknown[] = [];
    if (existsSync(F_JSONL)) {
      const semua = readFileSync(F_JSONL, 'utf8').trim().split('\n').filter(Boolean);
      baris = semua.slice(-ambil).map((l) => { try { return JSON.parse(l); } catch { return { raw: l }; } });
    }

    return NextResponse.json({
      hidup: umurDtk < 300, // kerja per detak 60-150 dtk (curl berat) — 300 dtk = mati nyata
      umurDetakDtk: umurDtk,
      fokus: 'ELSA/USDT',
      intervalDtk: 60,
      terakhir,
      jumlahTercatat: baris.length,
      baris,
    });
  } catch (e) {
    return NextResponse.json({ hidup: false, error: e instanceof Error ? e.message : 'gagal' }, { status: 500 });
  }
}
