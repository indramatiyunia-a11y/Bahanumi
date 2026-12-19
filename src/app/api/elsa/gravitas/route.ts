// ============================================================
// MICAPROFITA-ELSA · API GRAVITAS (gravitas-v3 HIDUP) — HUKUM GRAVITASI KOIN
// Tab lahir dari keputusan sendiri (bukan perintah pemilik), 2026-12-04;
// v3 "HIDUP" dibongkar-bangun ulang 2026-12-15 (mandat pemilik).
//
// GET /api/elsa/gravitas → koin fokus ELSAUSDT SAJA (hukum 15 — satu koin;
//   GRAVITAS adalah hukum koin tempur, bukan pemindai multi-koin).
// TTL 60 dtk (v3: data hidup, harga bergerak — dulu 300 dtk = beku) +
// snapshot anti-mati db/elsa/gravitas/kesan-terakhir.json (route mati →
// payload terakhir tetap tersaji mode DEGRADED — hukum 22).
// DILARANG memicu efek samping tab sumber: LMCF via GET internal (cache);
// bissbol/radar-roso/dompet-hold dibaca snapshot READ-ONLY; aspek-pasar
// diimpor fungsi murni; organ v3 menulis jejak abadi DI DOMAIN GRAVITAS
// SENDIRI (dompet-jejak.jsonl · venue-jejak.jsonl). Ledger
// db/elsa/gravitas/ukuran.jsonl diadili harga di sini (append-only,
// TIDAK PERNAH dihapus — G4).
// ============================================================
import { NextResponse } from 'next/server';
import { hitungGravitas, type GravitasData } from '@/lib/elsa/gravitas';
import fs from 'node:fs';

export const dynamic = 'force-dynamic';

const F_SNAPSHOT = '/home/z/my-project/db/elsa/gravitas/kesan-terakhir.json';
const TTL_MS = 60_000;
let cache: { at: number; val: GravitasData } | null = null;

export async function GET() {
  if (cache && Date.now() - cache.at < TTL_MS) return NextResponse.json(cache.val);
  try {
    const data = await hitungGravitas();
    cache = { at: Date.now(), val: data };
    try {
      fs.mkdirSync('/home/z/my-project/db/elsa/gravitas', { recursive: true });
      fs.writeFileSync(`${F_SNAPSHOT}.tmp`, JSON.stringify({ at: data.at, payload: data }));
      fs.renameSync(`${F_SNAPSHOT}.tmp`, F_SNAPSHOT);
    } catch { /* snapshot gagal — respons tetap keluar */ }
    return NextResponse.json(data);
  } catch (e) {
    // anti-mati: sajikan payload terakhir (DEGRADED) — dilarang mati diam
    try {
      const snap = JSON.parse(fs.readFileSync(F_SNAPSHOT, 'utf8')) as { at: string; payload: GravitasData };
      const umurMenit = Math.round((Date.now() - new Date(snap.at).getTime()) / 60000);
      return NextResponse.json({
        ...snap.payload,
        mode: 'DEGRADED' as const,
        modeTeks: `GRAVITAS mesin hidup gagal kini (${e instanceof Error ? e.message : 'kesalahan'}) — payload terakhir ${umurMenit} menit lalu disajikan; snapshot anti-mati bekerja`,
      });
    } catch {
      return NextResponse.json({ error: e instanceof Error ? e.message : 'gravitas gagal dan tanpa snapshot' }, { status: 503 });
    }
  }
}
