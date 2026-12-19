// ============================================================
// MICAPROFITA-ELSA · API PRADUGA (praduga-v1, hukum 25)
// SATU JALUR — HUKUM KEMURNIAN KOIN (pemilik 2026-12-14):
// "tidak ada penyebutan koin lain dalam aspek kita" — koin asing
// via ?symbol= TIDAK lagi dilayani; satu-satunya koin di jagat
// sistem ini: ELSAUSDT (hukum 15). Peta parabolik leg ≥2x
// + tangga tanpa plafon/lantai + kalibrasi riwayat aset sendiri
// + bedah kejadian + vonis — semuanya untuk ELSA.
// ============================================================
import { NextResponse } from 'next/server';
import { getPraduga } from '@/lib/elsa/praduga';

export const dynamic = 'force-dynamic';

export async function GET() {
  // SATU JALUR keras (kemurnian v3): satu-satunya koin di jagat sistem ELSA.
  // getPraduga dulu generik multi-koin — pintu itu ditutup di gerbang sekarang,
  // bukan hanya di UI: kunci legacy "BTCUSDT"/"BTWUSDT" di gudang adalah luka
  // jalur ini (sudah disapu berih-majemuk.ts + uji v3.1 menjaga permanen).
  try {
    const data = await getPraduga('ELSAUSDT');
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'praduga gagal' }, { status: 500 });
  }
}
