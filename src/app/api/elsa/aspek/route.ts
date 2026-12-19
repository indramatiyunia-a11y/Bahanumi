// ============================================================
// MICAPROFITA-ELSA · API ASPEK PASAR (aspek-pasar-v1)
// GET /api/elsa/aspek — jawaban lengkap aspek koin ELSA untuk tab
// DOMPET HOLD TOKEN: fase siklus (crash→pemilihan→hilal→parabolik→
// destruksi), peta lantai/hilal/destruksi berpeluang, sideways≠pump,
// irama diri (diukur, murni ELSA — autokorelasi lag-1), kalender event besar, pemodal/akuisisi,
// rank + jejak, exchange listing/delisting live, track record prediksi.
// Harga live diambil dari ticker venue (bybit/gate/mexc); struktur
// dari candle harian sistem sendiri; rank/exchange dari penambang.
// ============================================================
import { NextResponse } from 'next/server';
import { aspekPasar } from '@/lib/elsa/aspek-pasar';

export const dynamic = 'force-dynamic';

async function hargaVenue() {
  const sumber: { nama: string; harga: number }[] = [];
  const ambil = async (nama: string, url: string, pilih: (j: unknown) => number) => {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(8000) });
      const j = await r.json();
      const p = pilih(j);
      if (p > 0) sumber.push({ nama, harga: p });
    } catch { /* venue gagal — berikutnya */ }
  };
  await ambil('bybit', 'https://api.bybit.com/v5/market/tickers?category=spot&symbol=ELSAUSDT', (j) => {
    const k = j as { result?: { list?: { lastPrice?: string }[] } };
    return parseFloat(k?.result?.list?.[0]?.lastPrice ?? '0');
  });
  await ambil('gate', 'https://api.gateio.ws/api/v4/spot/tickers?currency_pair=ELSA_USDT', (j) => {
    const k = j as { last?: string }[];
    return parseFloat(Array.isArray(k) ? k[0]?.last ?? '0' : '0');
  });
  await ambil('mexc', 'https://api.mexc.com/api/v3/ticker/price?symbol=ELSAUSDT', (j) => {
    const k = j as { price?: string };
    return parseFloat(k?.price ?? '0');
  });
  return sumber;
}

export async function GET() {
  try {
    const sumber = await hargaVenue();
    const hargaLive = sumber.length ? sumber[0].harga : null;
    const sumberStr = sumber.length ? sumber.map((s) => `${s.nama} $${s.harga}`).join(' · ') : null;
    const a = aspekPasar(hargaLive, sumberStr);
    return NextResponse.json(a);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'aspek-pasar gagal dihitung' },
      { status: 503 },
    );
  }
}
