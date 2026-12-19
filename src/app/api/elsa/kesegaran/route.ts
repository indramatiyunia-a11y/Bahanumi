// ============================================================
// KESEGARAN API — strip anti-beku untuk header & panel (2026-12-15).
// GET: vonis SEHAT/WASPADA/BEKU + asal & umur tiap lapisan data.
// Pemilik 2026-12-15: "Kalau sistem menampilkan sesuatu yang beku,
// berarti sistem itu sudah berbohong" — mulai sekarang beku TIDAK
// MUNGKIN tersembunyi: umur, venue, dan kanal ditampilkan apa adanya.
// ============================================================
import { NextResponse } from 'next/server';
import { bacaKesegaran, LEGENDA_KESEGARAN } from '@/lib/elsa/kesegaran';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const v = bacaKesegaran();
    return NextResponse.json({ ...v, legenda: LEGENDA_KESEGARAN });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'kesegaran gagal dibaca' }, { status: 500 });
  }
}
