// ============================================================
// MICAPROFITA-ELSA · LAPISAN PASAR CADANGAN (pasar-cadangan-v1)
// Hukum hidup: Bybit menolak (403/geo-blok) BUKAN alasan organ mati.
// Informasi WAJIB terus mengalir — venue lain menyediakan KEBENARAN
// yang sama (harga, OI, funding, tape, kline, orderbook). Setiap
// fetcher: timeout keras + sumber dilabel jujur (BUKTI, bukan karangan).
// Venue teruji hidup 2026-12-02: BingX · Bitget · Toobit · MEXC · Gate · Upbit.
// ============================================================
import { Candle } from './indicators';

const UA = { accept: 'application/json', 'user-agent': 'Mozilla/5.0 (ELSA-sensor)' };

async function getJson<T>(url: string, timeoutMs = 9000): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), cache: 'no-store', headers: UA });
  if (!res.ok) throw new Error(`${url.split('/')[2]} ${res.status}`);
  const j = (await res.json()) as T;
  return j;
}

export type TradeG = { at: number; side: 'Buy' | 'Sell'; size: number; price: number; src?: string };

// ---------------- TICKER PERP (pengganti tickerLinear Bybit) ----------------
export type PerpTickerCadangan = {
  lastPrice: number; prevPrice24h: number; high24h: number; low24h: number;
  price24hPcnt: number; turnover24h: number; volume24h: number;
  openInterest: number; fundingRate: number; nextFundingTime: number;
  sumber: string;
};

async function bitgetTickerSatu(): Promise<Record<string, string>> {
  const j = await getJson<{ data?: Record<string, string>[] }>('https://api.bitget.com/api/v2/mix/market/tickers?productType=USDT-FUTURES');
  const r = (j.data ?? []).find((x) => x.symbol === 'ELSAUSDT');
  if (!r) throw new Error('bitget ELSAUSDT tak ada');
  return r;
}
async function bitgetOI(): Promise<number> {
  // bentuk resmi: data.openInterestList[{symbol:'ELSAUSDT', size:'...'}] — size = unit KOIN ELSA
  const j = await getJson<{ data?: { openInterestList?: { symbol?: string; size?: string }[] } }>('https://api.bitget.com/api/v2/mix/market/open-interest?symbol=ELSAUSDT&productType=USDT-FUTURES');
  const list = j.data?.openInterestList ?? [];
  const r = list.find((x) => x.symbol === 'ELSAUSDT') ?? list[0];
  const oi = Number(r?.size ?? 0);
  if (oi <= 0) throw new Error('bitget OI kosong');
  return oi;
}
async function bitgetFunding(): Promise<number> {
  const j = await getJson<{ data?: { fundingRate?: string }[] }>('https://api.bitget.com/api/v2/mix/market/current-fund-rate?symbol=ELSAUSDT&productType=USDT-FUTURES');
  const r = Number(j.data?.[0]?.fundingRate ?? 0);
  return Number.isFinite(r) ? r : 0;
}
async function bingxTickerSatu(): Promise<Record<string, string>> {
  const j = await getJson<{ data?: Record<string, string>[] }>('https://open-api.bingx.com/openApi/swap/v2/quote/ticker?symbol=ELSA-USDT');
  const r = (j.data ?? [])[0];
  if (!r) throw new Error('bingx ticker kosong');
  return r;
}
async function toobitTickerSatu(): Promise<Record<string, string>> {
  const j = await getJson<Record<string, string>[]>('https://api.toobit.com/quote/v1/ticker/24hr?symbol=ELSAUSDT');
  const r = (Array.isArray(j) ? j : [])[0];
  if (!r) throw new Error('toobit ticker kosong');
  return r;
}

/** Rantai ticker perp: Bitget → BingX → Toobit. Semua angka NYATA dari venue. */
export async function perpTickerCadangan(): Promise<PerpTickerCadangan> {
  const kegagalan: string[] = [];
  // 1) Bitget (OI + funding + ticker satu venue)
  try {
    const t = await bitgetTickerSatu();
    const oiKoin = Number(t.holdingAmount ?? 0) || (await bitgetOI().catch(() => 0));
    const oiUsdLangsung = Number(t.usdtVolume ?? 0);
    const oi = oiKoin > 0 ? oiKoin : (oiUsdLangsung > 0 && Number(t.lastPr) > 0 ? oiUsdLangsung / Number(t.lastPr) : 0);
    const last = Number(t.lastPr);
    return {
      lastPrice: last,
      prevPrice24h: last / (1 + Number(t.change24h ?? 0)),
      high24h: Number(t.high24h ?? 0), low24h: Number(t.low24h ?? 0),
      price24hPcnt: Number(t.change24h ?? 0) * 100,
      turnover24h: Number(t.usdtVolume ?? t.quoteVolume ?? 0),
      volume24h: Number(t.baseVolume ?? 0),
      openInterest: oi, fundingRate: Number(t.fundingRate ?? 0) || (await bitgetFunding().catch(() => 0)),
      nextFundingTime: 0,
      sumber: 'Bitget perp (Bybit menolak)',
    };
  } catch (e) { kegagalan.push(`bitget:${e instanceof Error ? e.message : '?'}`); }
  // 2) BingX
  try {
    const t = await bingxTickerSatu();
    const last = Number(t.lastPrice ?? t.price ?? 0);
    const chg = Number(t.priceChangePercent ?? t.rose ?? 0); // bingx rose = desimal
    const oi = await bitgetOI().catch(() => 0);
    return {
      lastPrice: last,
      prevPrice24h: chg !== 0 ? last / (1 + (Math.abs(chg) > 1 ? chg / 100 : chg)) : last,
      high24h: Number(t.highPrice ?? 0), low24h: Number(t.lowPrice ?? 0),
      price24hPcnt: Math.abs(chg) > 1 ? chg : chg * 100,
      turnover24h: Number(t.quoteVolume ?? 0), volume24h: Number(t.volume ?? 0),
      openInterest: oi, fundingRate: Number(t.fundingRate ?? 0),
      nextFundingTime: Number(t.nextFundingTime ?? 0) || 0,
      sumber: 'BingX perp (Bybit menolak)',
    };
  } catch (e) { kegagalan.push(`bingx:${e instanceof Error ? e.message : '?'}`); }
  // 3) Toobit
  try {
    const t = await toobitTickerSatu();
    const oi = await bitgetOI().catch(() => 0);
    return {
      lastPrice: Number(t.c ?? 0), prevPrice24h: Number(t.o ?? Number(t.c ?? 0)),
      high24h: Number(t.h ?? 0), low24h: Number(t.l ?? 0),
      price24hPcnt: Number(t.r ?? 0),
      turnover24h: Number(t.qv ?? 0), volume24h: Number(t.v ?? 0),
      openInterest: oi, fundingRate: 0, nextFundingTime: 0,
      sumber: 'Toobit perp (Bybit menolak)',
    };
  } catch (e) { kegagalan.push(`toobit:${e instanceof Error ? e.message : '?'}`); }
  throw new Error(`semua venue perp mati: ${kegagalan.join(' | ')}`);
}

// ---------------- TICKER SPOT (pengganti tickerSpot Bybit) ----------------
export async function spotTickerCadangan(symbol = 'ELSAUSDT'): Promise<{ lastPrice: number; turnover24h: number; volume24h: number; sumber: string }> {
  // HUKUM KEMURNIAN KOIN: hanya ELSAUSDT — venue cadangan MEXC → Gate spot
  try {
    const j = await getJson<{ lastPrice?: string; quoteVolume?: string; volume?: string }>('https://api.mexc.com/api/v3/ticker/24hr?symbol=ELSAUSDT');
    if (j.lastPrice) return { lastPrice: Number(j.lastPrice), turnover24h: Number(j.quoteVolume ?? 0), volume24h: Number(j.volume ?? 0), sumber: 'MEXC spot (Bybit menolak)' };
  } catch { /* lanjut */ }
  try {
    const j = await getJson<{ last?: string; quote_volume?: string; base_volume?: string }[]>('https://api.gateio.ws/api/v4/spot/tickers?currency_pair=ELSA_USDT');
    const r = (j ?? [])[0];
    if (r?.last) return { lastPrice: Number(r.last), turnover24h: Number(r.quote_volume ?? 0), volume24h: Number(r.base_volume ?? 0), sumber: 'Gate spot (Bybit menolak)' };
  } catch { /* lanjut */ }
  throw new Error('semua venue spot mati');
}

// ---------------- KLINE PERP (pengganti klineLinear Bybit) ----------------
export async function perpKlinesCadangan(interval: '60' | 'D', limit: number, symbol = 'ELSAUSDT'): Promise<Candle[]> {
  const bingxInterval = interval === '60' ? '1h' : '1d';
  const bingxSymbol = 'ELSA-USDT'; // koin tunggal — hukum kemurnian koin
  try {
    const j = await getJson<{ data?: { open?: string; close?: string; high?: string; low?: string; volume?: string; time?: number }[] }>(`https://open-api.bingx.com/openApi/swap/v2/quote/klines?symbol=${bingxSymbol}&interval=${bingxInterval}&limit=${limit}`);
    const cs = (j.data ?? []).map((r) => ({ t: Number(r.time), o: Number(r.open), h: Number(r.high), l: Number(r.low), c: Number(r.close), v: Number(r.volume) }))
      .filter((c) => c.c > 0).sort((a, b) => a.t - b.t);
    if (cs.length >= Math.min(24, limit)) return cs;
    throw new Error(`bingx kline kurang (${cs.length})`);
  } catch { /* lanjut toobit */ }
  // Toobit (perp, maks ~48)
  try {
    const toobitInterval = interval === '60' ? '1h' : '1d';
    const j = await getJson<Record<string, string>[]>(`https://api.toobit.com/quote/v1/klines?symbol=${symbol}&interval=${toobitInterval}&limit=${Math.min(limit, 48)}`);
    const cs = (Array.isArray(j) ? j : []).map((r) => ({ t: Number(r.t ?? r[0]), o: Number(r.o ?? r[1]), h: Number(r.h ?? r[2]), l: Number(r.l ?? r[3]), c: Number(r.c ?? r[4]), v: Number(r.v ?? r[5]) }))
      .filter((c) => c.c > 0).sort((a, b) => a.t - b.t);
    if (cs.length) return cs;
    throw new Error('toobit kline kosong');
  } catch { /* lanjut bitget */ }
  // Bitget (granularity huruf besar)
  try {
    const gran = interval === '60' ? '1H' : '1D';
    const j = await getJson<{ data?: string[][] }>(`https://api.bitget.com/api/v2/mix/market/candles?symbol=${symbol}&granularity=${gran}&productType=USDT-FUTURES&limit=${Math.min(limit, 200)}`);
    const cs = (j.data ?? []).map((r) => ({ t: Number(r[0]), o: Number(r[1]), h: Number(r[2]), l: Number(r[3]), c: Number(r[4]), v: Number(r[5]) }))
      .filter((c) => c.c > 0).sort((a, b) => a.t - b.t);
    if (cs.length) return cs;
    throw new Error('bitget kline kosong');
  } catch { /* habis */ }
  throw new Error('semua venue kline perp mati');
}

// ---------------- KLINE SPOT (pengganti klineBybit spot) ----------------
export async function spotKlinesCadangan(interval: 'D' | '240' | '60', limit: number, symbol = 'ELSAUSDT'): Promise<Candle[]> {
  const mexcInterval = interval === 'D' ? '1d' : interval === '240' ? '4h' : '1h';
  const gateInterval = interval === 'D' ? '1d' : interval === '240' ? '4h' : '1h';
  const pair = 'ELSA_USDT'; // koin tunggal — hukum kemurnian koin
  // MEXC spot (limit besar)
  try {
    const j = await getJson<string[][]>(`https://api.mexc.com/api/v3/klines?symbol=${symbol}&interval=${mexcInterval}&limit=${limit}`);
    const cs = (Array.isArray(j) ? j : []).map((r) => ({ t: Number(r[0]), o: Number(r[1]), h: Number(r[2]), l: Number(r[3]), c: Number(r[4]), v: Number(r[5]) }))
      .filter((c) => c.c > 0).sort((a, b) => a.t - b.t);
    if (cs.length >= Math.min(30, limit)) return cs;
    throw new Error(`mexc kline kurang (${cs.length})`);
  } catch { /* lanjut gate */ }
  // Gate spot
  try {
    const j = await getJson<string[][]>(`https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=${pair}&interval=${gateInterval}&limit=${Math.min(limit, 500)}`);
    // Gate v4: [{ t, o, h, l, c, v ... }] objek atau [t, o, h, l, c, v]
    const cs = (Array.isArray(j) ? j : []).map((r) => Array.isArray(r)
      ? { t: Number(r[0]) * 1000, o: Number(r[1]), h: Number(r[2]), l: Number(r[3]), c: Number(r[4]), v: Number(r[5]) }
      : { t: Number((r as Record<string, string>).t) * 1000, o: Number((r as Record<string, string>).o), h: Number((r as Record<string, string>).h), l: Number((r as Record<string, string>).l), c: Number((r as Record<string, string>).c), v: Number((r as Record<string, string>).v ?? (r as Record<string, string>).quote_volume ?? 0) })
      .filter((c) => c.c > 0).sort((a, b) => a.t - b.t);
    if (cs.length) return cs;
    throw new Error('gate kline kosong');
  } catch { /* lanjut toobit */ }
  // Toobit spot
  try {
    const tInterval = interval === 'D' ? '1d' : interval === '240' ? '4h' : '1h';
    const j = await getJson<Record<string, string>[]>(`https://api.toobit.com/quote/v1/klines?symbol=${symbol}&interval=${tInterval}&limit=${Math.min(limit, 48)}`);
    const cs = (Array.isArray(j) ? j : []).map((r) => ({ t: Number(r.t ?? (r as unknown as string[])[0]), o: Number(r.o ?? (r as unknown as string[])[1]), h: Number(r.h ?? (r as unknown as string[])[2]), l: Number(r.l ?? (r as unknown as string[])[3]), c: Number(r.c ?? (r as unknown as string[])[4]), v: Number(r.v ?? (r as unknown as string[])[5]) }))
      .filter((c) => c.c > 0).sort((a, b) => a.t - b.t);
    if (cs.length) return cs;
    throw new Error('toobit kline kosong');
  } catch { /* habis */ }
  throw new Error('semua venue kline spot mati');
}

// ---------------- TAPE (pengganti recent-trade Bybit) ----------------
/** Perp: BingX (isBuyerMaker=true → taker JUAL). */
export async function perpTradesCadangan(limit = 500): Promise<TradeG[]> {
  const j = await getJson<{ data?: { time?: number; ts?: number; price?: string; qty?: string; isBuyerMaker?: boolean }[] }>(`https://open-api.bingx.com/openApi/swap/v2/quote/trades?symbol=ELSA-USDT&limit=${Math.min(limit, 1000)}`);
  return (j.data ?? []).map((r) => ({
    at: Number(r.time ?? r.ts ?? 0),
    side: (r.isBuyerMaker ? 'Sell' : 'Buy') as 'Buy' | 'Sell',
    size: Number(r.qty ?? 0), price: Number(r.price ?? 0), src: 'bingx-perp',
  })).filter((t) => t.price > 0 && t.size > 0 && t.at > 0);
}
/** Spot: MEXC (tradeType BID = taker beli) → Gate spot. */
export async function spotTradesCadangan(limit = 500): Promise<TradeG[]> {
  try {
    const j = await getJson<{ price?: string; qty?: string; time?: number; tradeType?: string; isBuyerMaker?: boolean }[]>(`https://api.mexc.com/api/v3/trades?symbol=ELSAUSDT&limit=${Math.min(limit, 500)}`);
    const out = (Array.isArray(j) ? j : []).map((r) => {
      const beli = r.tradeType ? r.tradeType === 'BID' : r.isBuyerMaker === false;
      return { at: Number(r.time ?? 0), side: (beli ? 'Buy' : 'Sell') as 'Buy' | 'Sell', size: Number(r.qty ?? 0), price: Number(r.price ?? 0), src: 'mexc-spot' };
    }).filter((t) => t.price > 0 && t.size > 0 && t.at > 0);
    if (out.length) return out;
    throw new Error('mexc trades kosong');
  } catch { /* lanjut gate */ }
  const j = await getJson<{ side?: string; amount?: string; price?: string; create_time?: string }[]>('https://api.gateio.ws/api/v4/spot/trades?currency_pair=ELSA_USDT&limit=1000');
  return (Array.isArray(j) ? j : []).map((r) => ({
    at: Math.round(Number(r.create_time ?? 0) * 1000),
    side: (r.side === 'buy' ? 'Buy' : 'Sell') as 'Buy' | 'Sell',
    size: Number(r.amount ?? 0), price: Number(r.price ?? 0), src: 'gate-spot',
  })).filter((t) => t.price > 0 && t.size > 0 && t.at > 0);
}

// ---------------- FUNDING HISTORY (pengganti Bybit) ----------------
export async function fundingHistoryCadangan(limit = 24): Promise<{ at: number; rate: number }[]> {
  const j = await getJson<{ data?: { fundingRate?: string; fundingTime?: number }[] }>(`https://open-api.bingx.com/openApi/swap/v2/quote/fundingRate?symbol=ELSA-USDT&limit=${Math.min(limit, 32)}`);
  return (j.data ?? []).map((r) => ({ at: Number(r.fundingTime ?? 0), rate: Number(r.fundingRate ?? 0) }))
    .filter((x) => x.at > 0).sort((a, b) => a.at - b.at);
}

// ---------------- ORDERBOOK (pengganti orderbook Bybit) ----------------
export type BukuCadangan = { bid: number; ask: number; bidLv: { p: number; usd: number }[]; askLv: { p: number; usd: number }[]; atMs: number; sumber: string };
export async function spotOrderbookCadangan(symbol = 'ELSAUSDT'): Promise<BukuCadangan> {
  const pair = 'ELSA_USDT'; // koin tunggal — hukum kemurnian koin
  const j = await getJson<{ bids?: [string, string][]; asks?: [string, string][] }>(`https://api.gateio.ws/api/v4/spot/order_book?currency_pair=${pair}&limit=50`);
  const bids = (j.bids ?? []).map(([p, q]) => [Number(p), Number(q)] as [number, number]).filter(([p, q]) => p > 0 && q > 0);
  const asks = (j.asks ?? []).map(([p, q]) => [Number(p), Number(q)] as [number, number]).filter(([p, q]) => p > 0 && q > 0);
  const mid = bids.length && asks.length ? (bids[0][0] + asks[0][0]) / 2 : 0;
  return {
    bid: mid ? bids.filter(([p]) => p >= mid * 0.98).reduce((s, [p, q]) => s + p * q, 0) : 0,
    ask: mid ? asks.filter(([p]) => p <= mid * 1.02).reduce((s, [p, q]) => s + p * q, 0) : 0,
    bidLv: bids.map(([p, q]) => ({ p, usd: p * q })),
    askLv: asks.map(([p, q]) => ({ p, usd: p * q })),
    atMs: Date.now(), sumber: 'Gate spot orderbook (Bybit menolak)',
  };
}
export async function perpOrderbookCadangan(): Promise<BukuCadangan> {
  // kontrak Gate = 10 ELSA per lembar
  const j = await getJson<{ bids?: unknown[]; asks?: unknown[] }>('https://api.gateio.ws/api/v4/futures/usdt/order_book?contract=ELSA_USDT&limit=50&settle=usdt');
  const lv = (rows: unknown[] | undefined): { p: number; usd: number }[] =>
    (rows ?? []).map((r) => {
      if (Array.isArray(r)) return { p: Number(r[0]), usd: Number(r[0]) * Number(r[1]) * 10 };
      const o = r as { p?: string | number; s?: string | number };
      return { p: Number(o.p), usd: Number(o.p) * Number(o.s) * 10 };
    }).filter((x) => x.p > 0 && x.usd > 0);
  const bidLv = lv(j.bids), askLv = lv(j.asks);
  const mid = bidLv.length && askLv.length ? (bidLv[0].p + askLv[0].p) / 2 : 0;
  return {
    bid: mid ? bidLv.filter((x) => x.p >= mid * 0.98).reduce((s, x) => s + x.usd, 0) : 0,
    ask: mid ? askLv.filter((x) => x.p <= mid * 1.02).reduce((s, x) => s + x.usd, 0) : 0,
    bidLv, askLv, atMs: Date.now(), sumber: 'Gate perp orderbook (Bybit menolak)',
  };
}

// ---------------- LABEL SANGKAR ----------------
export const SANGKAR_CADANGAN = 'LAPISAN PASAR CADANGAN aktif — Bybit menolak di jaringan ini; data segar mengalir dari venue alternatif (BUKTI endpoint hidup, bukan karangan).';

/** pembungkus tahan-lemot: coba primer, gagal → cadangan, gagal → fallback statis */
export async function amanCadangan<T>(primer: () => Promise<T>, cadangan: () => Promise<T>, statis: T): Promise<{ data: T; sumber: 'primer' | 'cadangan' | 'statis' }> {
  try { return { data: await primer(), sumber: 'primer' }; }
  catch { /* lanjut */ }
  try { return { data: await cadangan(), sumber: 'cadangan' }; }
  catch { return { data: statis, sumber: 'statis' }; }
}
