// ============================================================
// MICAPROFITA-ELSA · API NADI HARGA — GET /api/elsa/nadi-harga
// (nadi-harga-v1, hukum 43) — saraf denyut harga ELSA lintas venue.
// Khusus tampilan berdenyut (Radar Roso · Lapisan Koinmu · Bissbol
// Arena): ringan, TTL 2.5 dtk, 7 jalur venue paralel, MATI dilaporkan.
// Kemurnian: nol angka karangan — semua venue mati = GELAP jujur.
// ============================================================
import { NextResponse } from 'next/server';
import { denyutHarga } from '@/lib/elsa/nadi-harga';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const d = await denyutHarga();
    return NextResponse.json(d, { headers: { 'cache-control': 'no-store' } });
  } catch (e) {
    return NextResponse.json({ error: `nadi-harga gagal: ${e instanceof Error ? e.message.slice(0, 80) : 'gagal'}` }, { status: 503 });
  }
}
