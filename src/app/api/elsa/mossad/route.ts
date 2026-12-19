// ============================================================
// MICAPROFITA-ELSA · API MOSSAD (mossad-v4) — AGENT-SEJAJAR PENGENDALI PASAR
// GET /api/elsa/mossad → VONIS DUA ARAH + OPRES + lintas venue + dompet on-chain + Teri + musuh + budak + mata intelijen.
// v3 (doktrin pemilik): "kalau kita hold, wait, tunggu, atau beku justru
// kita bukan pengendali pasar — hanya ada DUA arah: buy dan sell."
// Tiap laporan WAJIB berakhir arah NAIK=BELI / TURUN=JUAL (tak pernah
// netral) + PETA GOYANGAN (digoyang kemana & diapakan) + registri
// MOSSAD LAIN (lebih tinggi/sejajar) + AKSI TIBA-TIBA + WHALE=BUDAK.
// TTL 60 dtk + snapshot anti-mati db/elsa/mossad/laporan.json
// (route mati → payload terakhir tetap tersaji mode DEGRADED — hukum 22).
// Organ di domain sendiri: menulis laporan.json + kasus.jsonl di
// db/elsa/mossad/ SAJA; TIDAK menyentuh wasit arena (dua pagar fatal
// arena tetap suci). KOIN TUNGGAL ELSA/USDT (hukum 15).
// ============================================================
import { NextResponse } from 'next/server';
import { hitungMossad, tulisLaporan, type MossadData } from '@/lib/elsa/mossad';
import fs from 'node:fs';

export const dynamic = 'force-dynamic';

const F_SNAPSHOT = '/home/z/my-project/db/elsa/mossad/laporan.json';
const TTL_MS = 60_000;
let cache: { at: number; val: MossadData } | null = null;

export async function GET() {
  if (cache && Date.now() - cache.at < TTL_MS) return NextResponse.json(cache.val);
  try {
    const data = await hitungMossad();
    cache = { at: Date.now(), val: data };
    try { tulisLaporan(data); } catch { /* snapshot gagal — respons tetap keluar */ }
    return NextResponse.json(data);
  } catch (e) {
    // anti-mati: sajikan payload terakhir (DEGRADED) — dilarang mati diam
    try {
      const snap = JSON.parse(fs.readFileSync(F_SNAPSHOT, 'utf8')) as { at: string; payload: MossadData };
      const umurMenit = Math.round((Date.now() - new Date(snap.at).getTime()) / 60000);
      return NextResponse.json({
        ...snap.payload,
        mode: 'DEGRADED' as const,
        modeTeks: `MOSSAD mesin intai gagal kini (${e instanceof Error ? e.message : 'kesalahan'}) — payload terakhir ${umurMenit} menit lalu disajikan; snapshot anti-mati bekerja`,
      });
    } catch {
      return NextResponse.json({ error: e instanceof Error ? e.message : 'mossad gagal dan tanpa snapshot' }, { status: 503 });
    }
  }
}
