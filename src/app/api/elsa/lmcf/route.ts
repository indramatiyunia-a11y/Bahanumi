// ============================================================
// MICAPROFITA-ELSA · API LMCF (lmcf-v1) — infrastruktur baru
// PETA PARABOLIK: Living Market Cycle Formula + PUSAT INTEGRASI
// (wallstreet · radar-roso · bissbol · dompet-hold · aspek-pasar).
// Perintah pemilik 2026-12-04: "Peta Parabolik menjadi pusat
// integrasi dan evaluasi... satu integrated market intelligence".
//
// SATU JALUR — HUKUM KEMURNIAN KOIN (pemilik 2026-12-14): satu-satunya
// koin di jagat sistem ini ELSAUSDT; ?symbol= koin lain TIDAK dilayani.
// TTL 300 dtk + snapshot anti-mati db/elsa/lmcf/kesan-terakhir.json
// (pola kesan-terakhir: route mati → payload terakhir tetap tersaji
// dengan mode DEGRADED — pembangkangan kematian, hukum 22).
// DILARANG memicu efek samping tab sumber: bissbol dibaca snapshot
// read-only (GET bissbol = mutating), aspek-pasar diimpor fungsi
// murni (bukan aspekPasar() yang menulis track-record).
// ============================================================
import { NextResponse } from 'next/server';
import { hitungLMCF, type LMCFData } from '@/lib/elsa/lmcf';
import fs from 'node:fs';

export const dynamic = 'force-dynamic';

const F_SNAPSHOT = '/home/z/my-project/db/elsa/lmcf/kesan-terakhir.json';
const TTL_MS = 300_000;
const cache = new Map<string, { at: number; val: LMCFData }>();

export async function GET(req: Request) {
  try {
    const symbol = 'ELSAUSDT'; // SATU JALUR — koin lain ditolak (hukum kemurnian koin)
    const hit = cache.get(symbol);
    if (hit && Date.now() - hit.at < TTL_MS) return NextResponse.json(hit.val);
    const data = await hitungLMCF(symbol);
    cache.set(symbol, { at: Date.now(), val: data });
    try {
      fs.mkdirSync('/home/z/my-project/db/elsa/lmcf', { recursive: true });
      fs.writeFileSync(`${F_SNAPSHOT}.tmp`, JSON.stringify({ at: data.at, simbol: symbol, payload: data }));
      fs.renameSync(`${F_SNAPSHOT}.tmp`, F_SNAPSHOT);
    } catch { /* snapshot gagal — respons tetap keluar */ }
    return NextResponse.json(data);
  } catch (e) {
    // anti-mati: sajikan payload terakhir (DEGRADED) — dilarang mati diam
    try {
      const snap = JSON.parse(fs.readFileSync(F_SNAPSHOT, 'utf8')) as { at: string; payload: LMCFData };
      const umurMenit = Math.round((Date.now() - new Date(snap.at).getTime()) / 60000);
      return NextResponse.json({
        ...snap.payload,
        mode: 'DEGRADED',
        modeTeks: `LMCF mesin hidup gagal kini (${e instanceof Error ? e.message : 'kesalahan'}) — payload terakhir ${umurMenit} menit lalu disajikan; snapshot anti-mati bekerja`,
      });
    } catch {
      return NextResponse.json({ error: e instanceof Error ? e.message : 'lmcf gagal dan tanpa snapshot' }, { status: 503 });
    }
  }
}
