// ============================================================
// MICAPROFITA-ELSA · API JALUR MASUK (jalur-v1, kemurnian v3)
// Kaitan langsung ELSA — landasan USDT, kuot DEX USDC Base, jalur fiat
// KRW/USD/THB — semua bermuara ke ELSA (hukum 15). force-dynamic: nol
// cache — peta harus hidup, bukan beku (perintah pemilik 2026-12-15).
// ============================================================
import { NextResponse } from 'next/server';
import { getJalur } from '@/lib/elsa/jalur';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await getJalur();
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'jalur gagal' }, { status: 500 });
  }
}
