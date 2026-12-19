// ============================================================
// MICAPROFITA-ELSA · BISSBOL V4 — SUMBER TAMBANG (hukum 43)
// Perintah pemilik 2026-12-03:
//   "Begini coba anda pelajari sebab apa dan mengapa bissboll arena
//    keyakinannya sangat rendah? Keragu-raguan itu berarti harus di
//    inject sumber apa biar makin kuat dan sadar! Harapan saya kepastian
//    itu wajib bisa naik senantiasa di atas setiap keputusan bisa renang
//    70%, bisa kan!! Silahkan gali banyak sumber dayanya!! BISSBOLL
//    arena bukan tempat main-main! Ini mereka pakai banyak data loh
//    masa kamu anggap ini mainan!"
//   V4: "misal label turun ke 0.0090 dan harga saat ini 0.00945, eh ternyata
//    selama proses perjalanan malah ke 0.00985 — gmn, memang batas pagar nya
//    misal 0.0010... makanya benar-benar dia memanfaatkan semua formula dari
//    banyak tab, bukan hanya salah satu. kalau masih di bawah 70% berarti
//    masih ada formula yang kurang — gali sumber daya lagi lebih luas, tentu
//    diizinkan"
// JAWABAN V4: V3 sudah menyuntik 12 sumber; kepastian masih sering di bawah
// 70% karena (1) konsensus hanya menghitung jumlah bobot — KEKUATAN keyakinan
// tidak ikut, (2) sumber tarikan-level diperlakukan sama dengan aksi uang.
// V4 menggali 6 SUMBER LAGI (total 18 tambang → 23 voter) + konsensus
// kep-berbobot + keluarga voter di otak bissbol.ts.
// Semua sumber dilabel BUKTI venue / NULL jujur — tidak ada karangan.
// DISIPLIN: KOIN TUNGGAL MUTLAK ELSAUSDT — hukum kemurnian koin (pemilik
// 2026-12-14): TIDAK ADA koin lain dalam sistem; iklim dibaca dari medannya sendiri.
// ============================================================
import { Candle, ema, rsi, atr, clamp } from './indicators';
import {
  spotTradesCadangan, spotOrderbookCadangan, perpTickerCadangan,
  spotTickerCadangan, fundingHistoryCadangan, type TradeG,
} from './pasar-cadangan';
import type { ArahVote, DasarB, SumberTambang } from './bissbol';

export type TambangHasil = {
  tambang: SumberTambang[];
  reachMult: number;      // kalibrasi jangkauan sejam dari rejim ATR (0.8..1.25)
  venue: string[];
  at: string;
};

const SIMBOL = 'ELSAUSDT';
const fmtP = (v: number): string => `$${v >= 1 ? v.toFixed(4) : v.toFixed(5)}`;
const TTL = 60_000;
const cache = new Map<string, { at: number; val: unknown }>();
const UA = { accept: 'application/json', 'user-agent': 'Mozilla/5.0 (ELSA-bissbol-tambang)' };

async function getJson<T>(url: string, timeoutMs = 9000): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), cache: 'no-store', headers: UA });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url.split('/')[2]}`);
  return (await res.json()) as T;
}

function dariCache<T>(kunci: string, isi: () => Promise<T>): Promise<T> {
  const hit = cache.get(kunci);
  if (hit && Date.now() - hit.at < TTL) return Promise.resolve(hit.val as T);
  return isi().then((v) => { cache.set(kunci, { at: Date.now(), val: v }); return v; });
}

// ---- kline spot 1m/5m/15m/1h/4h: Bybit → MEXC cadangan ----
const MEXC_IV: Record<string, string> = { '1': '1m', '5': '5m', '15': '15m', '60': '60m', '240': '4h' };
async function klineSpotSym(simbol: string, interval: '1' | '5' | '15' | '60' | '240', limit: number): Promise<{ cs: Candle[]; venue: string }> {
  return dariCache(`k_${simbol}_${interval}_${limit}`, async () => {
    try {
      const j = await getJson<{ result?: { list?: string[][] } }>(`https://api.bybit.com/v5/market/kline?category=spot&symbol=${simbol}&interval=${interval}&limit=${limit}`);
      const cs: Candle[] = (j.result?.list ?? [])
        .map((a) => ({ t: Number(a[0]), o: parseFloat(a[1]), h: parseFloat(a[2]), l: parseFloat(a[3]), c: parseFloat(a[4]), v: parseFloat(a[5]) }))
        .filter((c) => c.t > 0 && c.c > 0)
        .sort((a, b) => a.t - b.t);
      if (cs.length >= 30) return { cs, venue: 'Bybit spot' };
      throw new Error('bybit candle kurang');
    } catch {
      const j = await getJson<(string | number)[][]>(`https://api.mexc.com/api/v3/klines?symbol=${simbol}&interval=${MEXC_IV[interval] ?? '1m'}&limit=${limit}`);
      const cs: Candle[] = (Array.isArray(j) ? j : [])
        .map((a) => ({ t: Number(a[0]), o: Number(a[1]), h: Number(a[2]), l: Number(a[3]), c: Number(a[4]), v: Number(a[5]) }))
        .filter((c) => c.t > 0 && c.c > 0)
        .sort((a, b) => a.t - b.t);
      if (!cs.length) throw new Error('candle tak terbaca dua venue');
      return { cs, venue: 'MEXC spot (cadangan)' };
    }
  });
}
const klineSpot = (interval: '1' | '5' | '15' | '60' | '240', limit: number) => klineSpotSym(SIMBOL, interval, limit);

type Baris = { kunci: string; nama: string; keluarga: SumberTambang['keluarga']; bobot: number };

const DAFTAR: Baris[] = [
  { kunci: 'TAPE_AGGRESOR', nama: 'TAPE AGGRESOR (taker beli vs jual, venue)', keluarga: 'TAPE', bobot: 0.10 },
  { kunci: 'BUKU_MENDALAM', nama: 'BUKU ORDER MENDALAM (imbalance bid/ask ±2%)', keluarga: 'BUKU', bobot: 0.11 },
  { kunci: 'TURUNAN_OI', nama: 'TURUNAN — OI & FUNDING (posisi bersama)', keluarga: 'TURUNAN', bobot: 0.08 },
  { kunci: 'LONGSHORT_5M', nama: 'RASIO LONG/SHORT 5-MENIT (kerumunan akun)', keluarga: 'TURUNAN', bobot: 0.06 },
  { kunci: 'IKLIM_DIRI', nama: 'IKLIM DIRI (angin medannya sendiri: EMA+momentum 12h ELSA)', keluarga: 'IKLIM', bobot: 0.08 },
  { kunci: 'STRUKTUR_MTF', nama: 'STRUKTUR MULTI-TIMEFRAME (EMA 5m→4h)', keluarga: 'STRUKTUR', bobot: 0.12 },
  { kunci: 'MOMENTUM_RSI', nama: 'MOMENTUM RSI+MACD (15m)', keluarga: 'STRUKTUR', bobot: 0.10 },
  { kunci: 'VWAP_SESI', nama: 'VWAP 4-JAM (garis nilai sesi)', keluarga: 'GRAVITASI', bobot: 0.09 },
  { kunci: 'GRAVITASI_POC', nama: 'PROFIL VOLUME 1 HARI (POC — titik kontrol)', keluarga: 'GRAVITASI', bobot: 0.10 },
  { kunci: 'DELTA_ALIRAN', nama: 'DELTA KANDLE 60-MENIT (aliran bersih)', keluarga: 'TAPE', bobot: 0.10 },
  { kunci: 'RENTANG_24J', nama: 'RENTANG 24-JAM (posisi high-low)', keluarga: 'STRUKTUR', bobot: 0.08 },
  { kunci: 'KALIBRASI_ATR', nama: 'KALIBRASI ATR (rejim volatilitas)', keluarga: 'KALIBRASI', bobot: 0.05 },
  // v4: gali sumber daya lebih luas — 6 sumber baru (perintah pemilik)
  { kunci: 'STRUKTUR_SWING', nama: 'STRUKTUR SWING 1-JAM (HH/HL vs LH/LL)', keluarga: 'STRUKTUR', bobot: 0.09 },
  { kunci: 'FIBONACCI_SWING', nama: 'FIBONACCI SWING 72-JAM (klaster retrace)', keluarga: 'GRAVITASI', bobot: 0.08 },
  { kunci: 'BOLLINGER_POSISI', nama: 'BOLLINGER 15-MENIT (band + kanal)', keluarga: 'STRUKTUR', bobot: 0.07 },
  { kunci: 'WICK_TOLAK', nama: 'WICK TOLAK 12-JAM (penolakan sumbu)', keluarga: 'TAPE', bobot: 0.07 },
  { kunci: 'FUNDING_ARUS', nama: 'ARUS FUNDING (tren 6-rate)', keluarga: 'TURUNAN', bobot: 0.06 },
  { kunci: 'TEBAR_VENUE', nama: 'TEBAR VENUE (spread lintas venue)', keluarga: 'IKLIM', bobot: 0.07 },
];

const sumber = (b: Baris, arah: ArahVote, kekuatan: number, dasar: DasarB, detail: string, levelBawah: number | null = null, levelAtas: number | null = null, gagal: string | null = null): SumberTambang => ({
  kunci: b.kunci, nama: b.nama, keluarga: b.keluarga, bobot: b.bobot,
  arah, kekuatan: Math.round(clamp(kekuatan, 0, 96)), dasar, detail,
  levelBawah: levelBawah != null && Number.isFinite(levelBawah) && levelBawah > 0 ? levelBawah : null,
  levelAtas: levelAtas != null && Number.isFinite(levelAtas) && levelAtas > 0 ? levelAtas : null,
  gagal,
});

const mati = (b: Baris, gagal: string): SumberTambang => sumber(b, 'NETRAL', 0, 'ASUMSI', 'gagal dibaca — NULL jujur, dinyatakan bukan diarang', null, null, gagal);

// ============================================================
export async function panenTambang(candle1mDariOrgan?: Candle[]): Promise<TambangHasil> {
  const venue: string[] = [];
  const hasil: Record<string, SumberTambang> = {};
  let reachMult = 1.0;

  // ---- 1. TAPE AGGRESOR: taker beli vs jual (Bybit recent-trade → cadangan) ----
  const tape = await (async (): Promise<{ buyUsd: number; sellUsd: number; n: number; venue: string } | null> => {
    try {
      const j = await getJson<{ result?: { list?: { side: string; size: string; price: string; time: string }[] } }>(`https://api.bybit.com/v5/market/recent-trade?category=spot&symbol=${SIMBOL}&limit=1000`, 8000);
      const list = (j.result?.list ?? []).map((x) => ({ side: x.side, usd: Number(x.size) * Number(x.price), at: Number(x.time) })).filter((x) => x.usd > 0);
      if (!list.length) throw new Error('bybit tape kosong');
      venue.push('Bybit tape');
      return agregirTape(list, 'Bybit spot recent-trade');
    } catch { /* cadangan menyusul */ }
    try {
      const list = await dariCache('tape_cadangan', () => spotTradesCadangan(500)) as TradeG[];
      if (!list.length) throw new Error('tape cadangan kosong');
      venue.push('tape cadangan');
      return agregirTape(list.map((x) => ({ side: x.side as string, usd: x.size * x.price, at: x.at })), 'venue cadangan spot trades');
    } catch {
      return null;
    }
  })();

  function agregirTape(list: { side: string; usd: number; at: number }[], src: string): { buyUsd: number; sellUsd: number; n: number; venue: string } {
    const cutoff = Date.now() - 30 * 60_000;
    const segar = list.filter((x) => x.at >= cutoff);
    const pakai = segar.length >= 20 ? segar : list.slice(0, Math.min(300, list.length));
    const buy = pakai.filter((x) => x.side === 'Buy').reduce((s, x) => s + x.usd, 0);
    const sell = pakai.filter((x) => x.side === 'Sell').reduce((s, x) => s + x.usd, 0);
    return { buyUsd: buy, sellUsd: sell, n: pakai.length, venue: src };
  }

  {
    const b = DAFTAR[0];
    if (tape && tape.buyUsd + tape.sellUsd > 0) {
      const imba = ((tape.buyUsd - tape.sellUsd) / (tape.buyUsd + tape.sellUsd)) * 100;
      const arah: ArahVote = imba >= 12 ? 'NAIK' : imba <= -12 ? 'TURUN' : 'NETRAL';
      hasil[b.kunci] = sumber(b, arah, Math.abs(imba) * 2.1 + 12, 'BUKTI',
        `taker beli $${tape.buyUsd.toFixed(0)} vs taker jual $${tape.sellUsd.toFixed(0)} (${tape.n} trade, ${tape.venue}) → imbalance ${imba >= 0 ? '+' : ''}${imba.toFixed(1)}% — uang agresor NYATA beli/jual`);
    } else hasil[b.kunci] = mati(b, 'tape venue (Bybit + cadangan) tak terbaca');
  }

  // ---- 2. BUKU ORDER MENDALAM: imbalance ±2% + dinding di luar ±1% ----
  {
    const b = DAFTAR[1];
    try {
      let bid: { p: number; q: number }[] = [], ask: { p: number; q: number }[] = [], src = 'Bybit spot orderbook';
      try {
        const j = await getJson<{ result?: { b?: [string, string][]; a?: [string, string][] } }>(`https://api.bybit.com/v5/market/orderbook?category=spot&symbol=${SIMBOL}&limit=200`, 8000);
        bid = (j.result?.b ?? []).map((x) => ({ p: Number(x[0]), q: Number(x[1]) }));
        ask = (j.result?.a ?? []).map((x) => ({ p: Number(x[0]), q: Number(x[1]) }));
        venue.push('Bybit buku');
      } catch {
        const c = await dariCache('buku_cadangan', () => spotOrderbookCadangan()) as { bidLv: { p: number; usd: number }[]; askLv: { p: number; usd: number }[]; sumber: string };
        bid = c.bidLv.map((x) => ({ p: x.p, q: x.usd / Math.max(x.p, 1e-9) }));
        ask = c.askLv.map((x) => ({ p: x.p, q: x.usd / Math.max(x.p, 1e-9) }));
        src = `${c.sumber} (cadangan)`;
        venue.push('buku cadangan');
      }
      if (bid.length && ask.length) {
        const mid = (bid[0].p + ask[0].p) / 2;
        const dalam = (lv: { p: number; q: number }[], lo: number, hi: number): number => lv.filter((x) => x.p >= lo && x.p <= hi).reduce((s, x) => s + x.p * x.q, 0);
        const bidDalam = dalam(bid, mid * 0.98, mid);
        const askDalam = dalam(ask, mid, mid * 1.02);
        const imba = bidDalam + askDalam > 0 ? ((bidDalam - askDalam) / (bidDalam + askDalam)) * 100 : 0;
        const dinding = (lv: { p: number; q: number }[], diAtas: boolean): number | null => {
          const zona = lv.filter((x) => (diAtas ? x.p > mid * 1.01 : x.p < mid * 0.99) && x.p < mid * 1.08 && x.p > mid * 0.92);
          if (!zona.length) return null;
          const terbesar = zona.reduce((a, x) => (x.p * x.q > a.p * a.q ? x : a), zona[0]);
          return terbesar.p;
        };
        const arah: ArahVote = imba >= 14 ? 'NAIK' : imba <= -14 ? 'TURUN' : 'NETRAL';
        hasil[b.kunci] = sumber(b, arah, Math.abs(imba) * 1.5 + 10, 'BUKTI',
          `bid $${bidDalam.toFixed(0)} vs ask $${askDalam.toFixed(0)} dalam ±2% (${src}) → imbalance ${imba >= 0 ? '+' : ''}${imba.toFixed(1)}% · dinding terberat: ask ${dinding(ask, true) != null ? `$${dinding(ask, true)!.toFixed(5)}` : '—'} / bid ${dinding(bid, false) != null ? `$${dinding(bid, false)!.toFixed(5)}` : '—'}`,
          dinding(bid, false), dinding(ask, true));
      } else throw new Error('buku kosong');
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'buku order tak terbaca');
    }
  }

  // ---- 3. TURUNAN OI + FUNDING (venue cadangan rantai Bitget→BingX→Toobit) ----
  {
    const b = DAFTAR[2];
    try {
      const t = await dariCache('perp_ticker', () => perpTickerCadangan());
      const funding = t.fundingRate;
      const oi = t.openInterest;
      if (!Number.isFinite(funding) && !(oi > 0)) throw new Error('turunan kosong');
      const fundingPct = funding * 100;
      const arah: ArahVote = fundingPct >= 0.045 ? 'TURUN' : fundingPct <= -0.045 ? 'NAIK' : 'NETRAL';
      hasil[b.kunci] = sumber(b, arah, fundingPct !== 0 ? Math.abs(fundingPct) * 420 + 14 : 20, 'BUKTI',
        `OI ${oi > 0 ? oi.toFixed(0) + ' unit' : '—'} · funding ${(fundingPct >= 0 ? '+' : '') + fundingPct.toFixed(4)}%/8h (${t.sumber}) — ${fundingPct >= 0.045 ? 'long bayar mahal = kerumunan long, bensin turun' : fundingPct <= -0.045 ? 'short bayar mahal = kerumunan short, bensin naik' : 'funding wajar — turunan tidak menekan arah'}`);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'OI/funding tak terbaca');
    }
  }

  // ---- 4. RASIO LONG/SHORT akun 5-menit (Bybit linear; NULL jujur bila tak ada) ----
  {
    const b = DAFTAR[3];
    try {
      const j = await getJson<{ result?: { list?: { buyRatio: string; sellRatio: string; timestamp: string }[] } }>(`https://api.bybit.com/v5/market/account-ratio?category=linear&symbol=${SIMBOL}&period=5min&limit=1`, 7000);
      const r = (j.result?.list ?? [])[0];
      if (!r) throw new Error('rasio L/S ELSAUSDT tak tersedia di venue linear');
      const buy = Number(r.buyRatio), sell = Number(r.sellRatio);
      const x = buy + sell > 0 ? ((buy - sell) / (buy + sell)) * 100 : 0;
      const arah: ArahVote = x >= 22 ? 'TURUN' : x <= -22 ? 'NAIK' : 'NETRAL';
      hasil[b.kunci] = sumber(b, arah, Math.abs(x) * 1.1 + 8, 'BUKTI',
        `long ${buy.toFixed(2)} vs short ${sell.toFixed(2)} (akun, 5-mnt Bybit linear) → ${x >= 22 ? `long lebih ${x.toFixed(1)}% = kerumunan sepihak, kontraris: bensin turun` : x <= -22 ? `short lebih ${Math.abs(x).toFixed(1)}% = kerumunan sepihak, kontraris: bensin naik` : 'seimbang — kerumunan tidak sepihak'}`);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'rasio L/S tak terbaca');
    }
  }

  // ---- 5. IKLIM DIRI (kline ELSA 60m×48, EMA9/21 + momentum 12h — angin medannya sendiri; Bybit → MEXC cadangan) ----
  {
    const b = DAFTAR[4];
    try {
      const { cs } = await klineSpot(SIMBOL, '60', 48);
      if (cs.length < 30) throw new Error('kline ELSA 60m kurang');
      venue.push('ELSA kline 60m');
      const closes = cs.map((c) => c.c);
      const e9 = ema(closes, 9), e21 = ema(closes, 21);
      const gap = ((e9[e9.length - 1] - e21[e21.length - 1]) / e21[e21.length - 1]) * 100;
      const mom12 = ((closes[closes.length - 1] - closes[closes.length - 13]) / closes[closes.length - 13]) * 100;
      const arah: ArahVote = gap > 0.05 || mom12 > 0.6 ? 'NAIK' : gap < -0.05 || mom12 < -0.6 ? 'TURUN' : 'NETRAL';
      const kek = Math.min(90, Math.abs(gap) * 900 + Math.abs(mom12) * 9 + 16);
      hasil[b.kunci] = sumber(b, arah, kek, 'BUKTI',
        `ELSA $${closes[closes.length - 1].toFixed(5)} — EMA9 vs EMA21 ${gap >= 0 ? '+' : ''}${gap.toFixed(2)}% · momen 12-jam ${mom12 >= 0 ? '+' : ''}${mom12.toFixed(2)}% — iklim diri ${arah === 'NAIK' ? 'menguntungkan (angin belakang)' : arah === 'TURUN' ? 'memburuk (angin depan)' : 'datar'}`);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'kline ELSA 60m tak terbaca');
    }
  }

  // ---- 6. STRUKTUR MULTI-TIMEFRAME: EMA 5m/15m/60m/240m ----
  {
    const b = DAFTAR[5];
    try {
      const tf: { iv: '5' | '15' | '60' | '240'; lim: number; label: string }[] = [
        { iv: '5', lim: 96, label: '5m' }, { iv: '15', lim: 96, label: '15m' },
        { iv: '60', lim: 72, label: '1h' }, { iv: '240', lim: 60, label: '4h' },
      ];
      let skorS = 0; const rincian: string[] = [];
      for (const t of tf) {
        const { cs } = await klineSpot(t.iv, t.lim);
        const closes = cs.map((c) => c.c);
        const e9 = ema(closes, 9), e21 = ema(closes, 21);
        const cAkhir = closes[closes.length - 1];
        const sk = (cAkhir > e9[e9.length - 1] ? 1 : -1) + (e9[e9.length - 1] > e21[e21.length - 1] ? 1 : -1);
        skorS += sk;
        rincian.push(`${t.label} ${sk === 2 ? 'NAIK' : sk === -2 ? 'TURUN' : 'CAMPUR'}`);
      }
      const naikTf = rincian.filter((x) => x === 'NAIK').length;
      const turunTf = rincian.filter((x) => x === 'TURUN').length;
      const arah: ArahVote = naikTf >= 3 ? 'NAIK' : turunTf >= 3 ? 'TURUN' : skorS >= 2 ? 'NAIK' : skorS <= -2 ? 'TURUN' : 'NETRAL';
      const kek = Math.min(94, 22 + Math.max(naikTf, turunTf) * 13 + Math.abs(skorS) * 4);
      hasil[b.kunci] = sumber(b, arah, kek, 'BUKTI', `EMA9/EMA21 per TF: ${rincian.join(' · ')} → ${naikTf}/4 naik, ${turunTf}/4 turun (skor ${skorS >= 0 ? '+' : ''}${skorS})`);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'kline MTF tak terbaca');
    }
  }

  // ---- 7. MOMENTUM RSI+MACD 15m ----
  {
    const b = DAFTAR[6];
    try {
      const { cs } = await klineSpot('15', 96);
      const closes = cs.map((c) => c.c);
      const r = rsi(closes, 14);
      const rsiAkhir = r[r.length - 1];
      const e12 = ema(closes, 12), e26 = ema(closes, 26);
      const macd = e12.map((v, i) => v - e26[i]);
      const sinyal = ema(macd, 9);
      const hist = macd[macd.length - 1] - sinyal[sinyal.length - 1];
      const histLalu = macd[macd.length - 3] - sinyal[sinyal.length - 3];
      const arah: ArahVote = rsiAkhir >= 55 && hist > 0 ? 'NAIK' : rsiAkhir <= 45 && hist < 0 ? 'TURUN' : 'NETRAL';
      const kek = Math.min(90, Math.abs(rsiAkhir - 50) * 1.5 + (hist > 0 === histLalu > 0 ? 14 : 4) + 10);
      hasil[b.kunci] = sumber(b, arah, kek, 'BUKTI',
        `RSI14 ${rsiAkhir.toFixed(1)} · MACD hist ${hist >= 0 ? '+' : ''}${hist.toExponential(1)} (${hist > histLalu ? 'menguat' : 'melemah'}, 15m) — momentum ${arah === 'NETRAL' ? 'tanpa komitmen' : arah}`);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'RSI/MACD tak terbaca');
    }
  }

  // ---- 8. VWAP 4-jam (dari candle 1m organ atau fetch sendiri) ----
  {
    const b = DAFTAR[7];
    try {
      let cs = candle1mDariOrgan ?? [];
      let src = 'candle organ';
      if (cs.length < 60) { const k = await klineSpot('1', 240); cs = k.cs; src = k.venue; }
      const pakai = cs.slice(-240);
      const hargaKini = pakai[pakai.length - 1].c;
      let pv = 0, vv = 0;
      for (const c of pakai) { const tp = (c.h + c.l + c.c) / 3; pv += tp * c.v; vv += c.v; }
      if (vv <= 0) throw new Error('volume 1m kosong');
      const vwap = pv / vv;
      const dev = ((hargaKini - vwap) / vwap) * 100;
      const arah: ArahVote = dev >= 0.25 ? 'NAIK' : dev <= -0.25 ? 'TURUN' : 'NETRAL';
      const kek = Math.min(86, Math.abs(dev) * 14 + 18);
      hasil[b.kunci] = sumber(b, arah, kek, 'BUKTI',
        `harga $${hargaKini.toFixed(5)} vs VWAP 4-jam $${vwap.toFixed(5)} (${src}) → deviasi ${dev >= 0 ? '+' : ''}${dev.toFixed(2)}% — ${dev >= 0 ? 'pembeli pegang kendali nilai' : dev <= 0 ? 'penjual pegang kendali nilai' : 'di atas garis nilai'}`,
        Math.min(vwap, hargaKini), Math.max(vwap, hargaKini));
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'VWAP tak terbaca');
    }
  }

  // ---- 9. PROFIL VOLUME 1 hari — POC titik kontrol ----
  {
    const b = DAFTAR[8];
    try {
      const { cs } = await klineSpot('5', 288);
      const hargaKini = cs[cs.length - 1].c;
      const lo = Math.min(...cs.map((c) => c.l)), hi = Math.max(...cs.map((c) => c.h));
      const BIN = 40;
      const binV = new Array<number>(BIN).fill(0);
      const binP = new Array<number>(BIN).fill(0);
      for (const c of cs) {
        const idx = clamp(Math.floor(((c.c - lo) / Math.max(hi - lo, 1e-12)) * BIN), 0, BIN - 1);
        binV[idx] += c.v; binP[idx] += c.c * 0;
      }
      let pocIdx = 0; for (let i = 1; i < BIN; i++) if (binV[i] > binV[pocIdx]) pocIdx = i;
      const poc = lo + ((pocIdx + 0.5) / BIN) * (hi - lo);
      const dev = ((hargaKini - poc) / poc) * 100;
      const arah: ArahVote = Math.abs(dev) < 0.2 ? 'NETRAL' : dev < 0 ? 'NAIK' : 'TURUN';
      const kek = Math.min(84, Math.abs(dev) * 10 + 20);
      hasil[b.kunci] = sumber(b, arah, kek, 'BUKTI',
        `POC 24-jam $${poc.toFixed(5)} vs harga $${hargaKini.toFixed(5)} (288 candle 5m) → deviasi ${dev >= 0 ? '+' : ''}${dev.toFixed(2)}% — gravitasi volume menarik harga ${dev < 0 ? 'KE ATAS menuju POC' : 'KE BAWAH menuju POC'}`,
        Math.min(poc, hargaKini), Math.max(poc, hargaKini));
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'profil volume tak terbaca');
    }
  }

  // ---- 10. DELTA KANDLE 60-menit (aliran bersih struktur) ----
  {
    const b = DAFTAR[9];
    try {
      let cs = candle1mDariOrgan ?? [];
      let src = 'candle organ';
      if (cs.length < 60) { const k = await klineSpot('1', 120); cs = k.cs; src = k.venue; }
      const pakai = cs.slice(-60);
      let delta = 0, tot = 0;
      for (const c of pakai) {
        const rng = Math.max(c.h - c.l, 1e-12);
        const w = ((c.c - c.o) / rng) * c.v;
        delta += w; tot += c.v;
      }
      if (tot <= 0) throw new Error('volume kosong');
      const rasio = (delta / tot) * 100;
      const arah: ArahVote = rasio >= 6 ? 'NAIK' : rasio <= -6 ? 'TURUN' : 'NETRAL';
      const kek = Math.min(88, Math.abs(rasio) * 2.4 + 10);
      hasil[b.kunci] = sumber(b, arah, kek, 'BUKTI',
        `delta kumulatif 60-candle 1m ${rasio >= 0 ? '+' : ''}${rasio.toFixed(1)}% (${src}) — aliran bersih ${rasio >= 0 ? 'masuk (beli menang struktur)' : 'keluar (jual menang struktur)'}`);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'delta kandle tak terbaca');
    }
  }

  // ---- 11. RENTANG 24-JAM (ticker spot Bybit → kline 5m×288 cadangan) ----
  {
    const b = DAFTAR[10];
    try {
      let last = 0, hi = 0, lo = 0, ubah = 0, src = '';
      try {
        const j = await getJson<{ result?: { list?: { lastPrice: string; highPrice24h: string; lowPrice24h: string; price24hPcnt: string }[] } }>(`https://api.bybit.com/v5/market/tickers?category=spot&symbol=${SIMBOL}`, 8000);
        const r = (j.result?.list ?? [])[0];
        if (!r) throw new Error('ticker 24h kosong');
        venue.push('ticker 24j');
        last = Number(r.lastPrice); hi = Number(r.highPrice24h); lo = Number(r.lowPrice24h); ubah = Number(r.price24hPcnt) * 100; src = 'ticker Bybit';
      } catch {
        const { cs } = await klineSpot('5', 288);
        hi = Math.max(...cs.map((c) => c.h)); lo = Math.min(...cs.map((c) => c.l));
        last = cs[cs.length - 1].c; ubah = ((last - cs[0].o) / Math.max(cs[0].o, 1e-12)) * 100;
        src = 'candle 5m×288 (cadangan)';
      }
      const pos = hi > lo ? ((last - lo) / (hi - lo)) * 100 : 50;
      const arah: ArahVote = pos <= 25 ? 'NAIK' : pos >= 75 ? 'TURUN' : 'NETRAL';
      const kek = Math.min(80, Math.abs(pos - 50) * 1.5 + 16);
      hasil[b.kunci] = sumber(b, arah, kek, 'BUKTI',
        `posisi dalam rentang 24-jam ${pos.toFixed(0)}% (low $${lo.toFixed(5)} — high $${hi.toFixed(5)}, perubahan ${ubah.toFixed(2)}%, ${src}) — ${pos <= 25 ? 'menempel dasar: pantulan bensin' : pos >= 75 ? 'menempel puncak: resistance bensin' : 'tengah rentang: tanpa tekanan tepi'}`,
        lo, hi);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'rentang 24j tak terbaca');
    }
  }

  // ---- 12. KALIBRASI ATR (rejim volatilitas → kalibrasi jangkauan) ----
  {
    const b = DAFTAR[11];
    try {
      const c15 = await klineSpot('15', 96);
      const c60 = await klineSpot('60', 96);
      const a15 = atr(c15.cs, 14), a60 = atr(c60.cs, 14);
      const p15 = (a15[a15.length - 1] / c15.cs[c15.cs.length - 1].c) * 100;
      const p60 = (a60[a60.length - 1] / c60.cs[c60.cs.length - 1].c) * 100;
      const rasio = p60 > 0 ? p15 / p60 : 1;
      reachMult = clamp(0.62 + 0.42 * rasio, 0.82, 1.24);
      const arah: ArahVote = 'NETRAL';
      hasil[b.kunci] = sumber(b, arah, 55, 'BUKTI',
        `ATR 15m ${p15.toFixed(2)}% vs ATR 1h ${p60.toFixed(2)}% (rasio ${rasio.toFixed(2)}) — volatilitas ${rasio >= 1.2 ? 'EKSPANSI (lemparan lebih jauh)' : rasio <= 0.8 ? 'KONTRAKSI (lemparan lebih pendek)' : 'normal'}; kalibrasi jangkauan ×${reachMult.toFixed(2)}`);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'ATR tak terbaca');
    }
  }

  // ---- 13. STRUKTUR SWING 1-jam (v4): HH/HL vs LH/LL — tulang tren dari pivot nyata ----
  {
    const b = DAFTAR[12];
    try {
      const { cs } = await klineSpot('60', 72);
      if (cs.length < 30) throw new Error('kline 1h kurang');
      venue.push('swing 1h');
      const W = 4;
      const pivHi: number[] = [], pivLo: number[] = [];
      for (let i = W; i < cs.length - W; i++) {
        let hi = true, lo = true;
        for (let j = i - W; j <= i + W; j++) {
          if (j !== i) {
            if (cs[j].h >= cs[i].h) hi = false;
            if (cs[j].l <= cs[i].l) lo = false;
          }
        }
        if (hi) pivHi.push(cs[i].h);
        if (lo) pivLo.push(cs[i].l);
      }
      const h1 = pivHi[pivHi.length - 1], h2 = pivHi[pivHi.length - 2];
      const l1 = pivLo[pivLo.length - 1], l2 = pivLo[pivLo.length - 2];
      if (h1 == null || l1 == null) throw new Error('pivot swing belum terbentuk di 72 candle');
      const hh = h2 != null ? h1 > h2 : null;   // higher-high?
      const hl = l2 != null ? l1 > l2 : null;   // higher-low?
      const skS = (hh === true ? 1 : hh === false ? -1 : 0) + (hl === true ? 1 : hl === false ? -1 : 0);
      const arah: ArahVote = skS >= 1 ? 'NAIK' : skS <= -1 ? 'TURUN' : 'NETRAL';
      const kek = Math.min(88, 34 + Math.abs(skS) * 22);
      hasil[b.kunci] = sumber(b, arah, kek, 'BUKTI',
        `struktur swing 1h (72 candle, pivot ±4): high ${hh == null ? '—' : hh ? 'HH' : 'LH'} · low ${hl == null ? '—' : hl ? 'HL' : 'LL'} — pivot terakhir ${fmtP(h1)} / ${fmtP(l1)} → tulang tren ${arah === 'NETRAL' ? 'berganti/flat: tanpa komitmen struktur' : arah}`,
        l1, h1);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'swing tak terbaca');
    }
  }

  // ---- 14. FIBONACCI SWING 72-jam (v4): klaster retrace 0.382/0.5/0.618 — magnet level ----
  {
    const b = DAFTAR[13];
    try {
      const { cs } = await klineSpot('60', 72);
      const hargaKini = cs[cs.length - 1].c;
      const lo = Math.min(...cs.map((c) => c.l)), hi = Math.max(...cs.map((c) => c.h));
      if (!(hi > lo)) throw new Error('rentang 72j degenerate');
      const R = [0.236, 0.382, 0.5, 0.618, 0.786];
      const lv = R.map((r) => lo + (hi - lo) * r);
      const atas = lv.filter((v) => v > hargaKini).sort((x, y) => x - y)[0] ?? hi;
      const bawah = [...lv].filter((v) => v < hargaKini).sort((x, y) => y - x)[0] ?? lo;
      const pos = (hargaKini - lo) / (hi - lo);
      const arah: ArahVote = pos <= 0.3 ? 'NAIK' : pos >= 0.7 ? 'TURUN' : 'NETRAL';
      const kek = Math.min(80, Math.abs(pos - 0.5) * 90 + 24);
      hasil[b.kunci] = sumber(b, arah, kek, 'BUKTI',
        `fib 72-jam: harga ${fmtP(hargaKini)} di ${(pos * 100).toFixed(0)}% rentang ${fmtP(lo)}–${fmtP(hi)} — klaster retrace 0.382 ${fmtP(lo + (hi - lo) * 0.382)} · 0.5 ${fmtP(lo + (hi - lo) * 0.5)} · 0.618 ${fmtP(lo + (hi - lo) * 0.618)} → gravitasi fib ${arah === 'NAIK' ? 'menarik NAIK (menempel dasar rentang)' : arah === 'TURUN' ? 'menarik TURUN (menempel atap rentang)' : 'di tengah retrace: tanpa tekanan tepi'}`,
        bawah, atas);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'fib tak terbaca');
    }
  }

  // ---- 15. BOLLINGER 15-menit (v4): posisi band + slope kanal ----
  {
    const b = DAFTAR[14];
    try {
      const { cs } = await klineSpot('15', 96);
      const closes = cs.map((c) => c.c);
      const N = 20;
      const s = closes.slice(-N);
      const mid = s.reduce((a, x) => a + x, 0) / N;
      const sd = Math.sqrt(s.reduce((a, x) => a + (x - mid) ** 2, 0) / N);
      const up = mid + 2 * sd, dn = mid - 2 * sd;
      const c = closes[closes.length - 1];
      if (!(up > dn) || !Number.isFinite(up)) throw new Error('band degenerate');
      const pos = (c - dn) / (up - dn);
      const midLalu = closes.slice(-N - 5, -5).reduce((a, x) => a + x, 0) / N;
      const slope = ((mid - midLalu) / midLalu) * 100;
      const arah: ArahVote = pos >= 0.88 ? 'TURUN' : pos <= 0.12 ? 'NAIK' : slope >= 0.02 ? 'NAIK' : slope <= -0.02 ? 'TURUN' : 'NETRAL';
      const kek = Math.min(82, Math.abs(pos - 0.5) * 70 + Math.abs(slope) * 300 + 20);
      hasil[b.kunci] = sumber(b, arah, kek, 'BUKTI',
        `bollinger 15m (SMA20 ±2σ): harga ${fmtP(c)} di ${(pos * 100).toFixed(0)}% band ${fmtP(dn)}–${fmtP(up)} · slope mid ${slope >= 0 ? '+' : ''}${slope.toFixed(3)}%/5-bar → ${pos >= 0.88 ? 'menempel band atas: regresi bensin turun' : pos <= 0.12 ? 'menempel band bawah: pantulan bensin naik' : arah === 'NAIK' ? 'kanal naik (mid menanjak)' : arah === 'TURUN' ? 'kanal turun (mid menurun)' : 'kanal datar'}`,
        dn, up);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'bollinger tak terbaca');
    }
  }

  // ---- 16. WICK TOLAK 12 candle 1-jam (v4): penolakan sumbu volume-weighted ----
  {
    const b = DAFTAR[15];
    try {
      const { cs } = await klineSpot('60', 24);
      const pakai = cs.slice(-12);
      let upW = 0, loW = 0, totW = 0;
      for (const c of pakai) {
        const rng = Math.max(c.h - c.l, 1e-12);
        const uw = (c.h - Math.max(c.o, c.c)) / rng;
        const lw = (Math.min(c.o, c.c) - c.l) / rng;
        upW += uw * c.v; loW += lw * c.v; totW += c.v;
      }
      if (totW <= 0 || upW + loW <= 0) throw new Error('sumbu/volume kosong');
      const imba = ((loW - upW) / (upW + loW)) * 100;
      const arah: ArahVote = imba >= 18 ? 'NAIK' : imba <= -18 ? 'TURUN' : 'NETRAL';
      hasil[b.kunci] = sumber(b, arah, Math.min(84, Math.abs(imba) * 1.6 + 16), 'BUKTI',
        `sumbu 12 candle 1h (volume-weighted): tolak bawah ${((loW / (upW + loW)) * 100).toFixed(0)}% vs tolak atas ${((upW / (upW + loW)) * 100).toFixed(0)}% → ${imba >= 18 ? 'penjual ditolak di bawah — pembeli pertahankan dasar' : imba <= -18 ? 'pembeli ditolak di atas — penjual pertahankan atap' : 'penolakan dua sisi seimbang'}`);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'wick tak terbaca');
    }
  }

  // ---- 17. ARUS FUNDING (v4): tren 6 rate terakhir — kerumunan memadat arah mana ----
  {
    const b = DAFTAR[16];
    try {
      const hist = await dariCache('funding_hist', () => fundingHistoryCadangan(6));
      if (!hist.length) throw new Error('riwayat funding kosong di venue cadangan');
      const rates = hist.map((h) => h.rate * 100); // %/8h
      const mean = rates.reduce((a, x) => a + x, 0) / rates.length;
      const arahRate = rates[rates.length - 1] - rates[0];
      const arah: ArahVote = mean >= 0.03 ? 'TURUN' : mean <= -0.03 ? 'NAIK' : 'NETRAL';
      const kek = Math.min(78, Math.abs(mean) * 500 + Math.abs(arahRate) * 120 + 16);
      hasil[b.kunci] = sumber(b, arah, kek, 'BUKTI',
        `arus funding 6-rate terakhir: rata-rata ${mean >= 0 ? '+' : ''}${mean.toFixed(4)}%/8h · rate ${arahRate >= 0 ? 'menanjak' : 'menurun'} (${rates.map((x) => x.toFixed(3)).join('→')}) — ${mean >= 0.03 ? 'long bayar terus: kerumunan long memadat, bensin squeeze turun' : mean <= -0.03 ? 'short bayar terus: kerumunan short memadat, bensin squeeze naik' : 'funding wajar: turunan tidak membebani arah'}`);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'funding history tak terbaca');
    }
  }

  // ---- 18. TEBAR VENUE (v4): harga lintas venue — siapa memimpin tekanan ----
  {
    const b = DAFTAR[17];
    try {
      const byb = await dariCache('ticker_bybit', async (): Promise<number> => {
        const j = await getJson<{ result?: { list?: { lastPrice: string }[] } }>(`https://api.bybit.com/v5/market/tickers?category=spot&symbol=${SIMBOL}`, 8000);
        const p = Number((j.result?.list ?? [])[0]?.lastPrice);
        if (!(p > 0)) throw new Error('bybit ticker kosong');
        return p;
      });
      const cad = await dariCache('ticker_cadangan', () => spotTickerCadangan(SIMBOL));
      if (!(cad.lastPrice > 0)) throw new Error('ticker cadangan kosong');
      const mid = (byb + cad.lastPrice) / 2;
      const spread = ((byb - cad.lastPrice) / mid) * 100;
      const arah: ArahVote = spread >= 0.15 ? 'NAIK' : spread <= -0.15 ? 'TURUN' : 'NETRAL';
      hasil[b.kunci] = sumber(b, arah, Math.min(76, 22 + Math.abs(spread) * 180), 'BUKTI',
        `tebar venue: Bybit ${fmtP(byb)} vs ${cad.sumber} ${fmtP(cad.lastPrice)} → spread ${spread >= 0 ? '+' : ''}${spread.toFixed(3)}% — ${Math.abs(spread) < 0.15 ? 'harga tersebar rapat antar venue: tidak ada venue memimpin tekanan' : spread > 0 ? 'Bybit memimpin NAIK (beli agresif di venue likuid)' : 'Bybit memimpin TURUN (jual agresif di venue likuid)'}`);
    } catch (e) {
      hasil[b.kunci] = mati(b, e instanceof Error ? e.message : 'tebar venue tak terbaca');
    }
  }

  return { tambang: DAFTAR.map((b) => hasil[b.kunci] ?? mati(b, 'tidak dieksekusi')), reachMult, venue, at: new Date().toISOString() };
}
