// ============================================================
// MICAPROFITA-ELSA · lapisan data — Bybit v5 publik (spot).
// KOIN TUNGGAL MUTLAK: ELSAUSDT (hukum kemurnian koin, pemilik
// 2026-12-14: tidak ada penyebutan koin lain — segala iklim dibaca
// dari medannya sendiri). Cache memori + file agar hemat rate-limit.
// ============================================================
import { Candle } from './indicators';
import { spotKlinesCadangan, spotTickerCadangan } from './pasar-cadangan';
import { catatKesegaran } from './kesegaran';

export const SIMBOL = 'ELSAUSDT';
export const SIMBOL_LABEL = 'ELSA/USDT';

type CacheEntry = { at: number; data: Candle[] };
const memCache = new Map<string, CacheEntry>();
const TTL_MS = 90_000; // 90 detik

function fileCachePath(key: string) {
  return `${process.env.ELSA_DB_DIR ?? '/home/z/my-project/db'}/elsa_cache_${key.replace(/[^A-Z0-9]/gi, '_')}.json`; // env override khusus uji sandbox
}

async function klineBybit(category: 'spot', symbol: string, interval: 'D' | '240' | '60', limit: number): Promise<Candle[]> {
  const url = `https://api.bybit.com/v5/market/kline?category=${category}&symbol=${symbol}&interval=${interval}&limit=${limit}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`bybit ${res.status} ${symbol} ${interval}`);
  const j = await res.json();
  if (j.retCode !== 0) throw new Error(`bybit retCode ${j.retCode}: ${j.retMsg}`);
  const list: string[][] = j.result?.list ?? [];
  // Bybit: terbaru dulu -> urutkan naik
  const cs: Candle[] = list
    .map((r) => ({ t: Number(r[0]), o: Number(r[1]), h: Number(r[2]), l: Number(r[3]), c: Number(r[4]), v: Number(r[5]) }))
    .sort((a, b) => a.t - b.t);
  return cs;
}

export async function getCandles(symbol: string, interval: 'D' | '240' | '60', limit = 200): Promise<Candle[]> {
  // PENGUNCI LEAK PLACEHOLDER (bocoran mematikan 2026-12-15): simbol tak sah
  // GAGAL CEPAT — tak pernah lagi melahirkan cache "undefined" yang membekukan
  // grafik secara diam-diam (db/elsa_cache_undefined_D_200.json sudah dimusnahkan).
  if (!symbol || typeof symbol !== 'string' || !/^[A-Z0-9]{2,20}$/.test(symbol)) {
    throw new Error(`simbol tidak sah — lapisan data menolak: ${String(symbol)}`);
  }
  const key = `${symbol}_${interval}_${limit}`;
  const organ = `candle-${interval}-${limit}`;
  const hit = memCache.get(key);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;
  // coba cache file usia < TTL agar halaman pertama tetap cepat
  try {
    const fs = await import('fs');
    const fp = fileCachePath(key);
    if (fs.existsSync(fp)) {
      const j = JSON.parse(fs.readFileSync(fp, 'utf8')) as CacheEntry;
      if (Date.now() - j.at < TTL_MS) return j.data;
    }
  } catch {
    /* abai */
  }
  try {
    const data = await klineBybit('spot', symbol, interval, limit);
    memCache.set(key, { at: Date.now(), data });
    catatKesegaran(organ, 'bybit', 'SEGAR', Date.now(), data.length); // bukti anti-beku
    try {
      const fs = await import('fs');
      fs.mkdirSync(process.env.ELSA_DB_DIR ?? '/home/z/my-project/db', { recursive: true });
      fs.writeFileSync(fileCachePath(key), JSON.stringify({ at: Date.now(), data }));
    } catch {
      /* abai */
    }
    return data;
  } catch (e) {
    // LAPISAN PASAR CADANGAN (v1): venue utama menolak (403/geo-blok) →
    // MEXC/Gate/Toobit menyediakan candle SEGAR — data basi adalah racun
    // (pasar telat = gak relevan), jadi venue cadangan DICOBA DULU sebelum
    // cache usang. Label sumber dicatat agar jujur.
    try {
      const segar = await spotKlinesCadangan(interval, limit, symbol);
      if (segar.length) {
        console.warn(`[bybit-cadangan] ${symbol} ${interval} — Bybit menolak (${e instanceof Error ? e.message : String(e)}), pakai venue cadangan SEGAR (${segar.length} candle)`);
        memCache.set(key, { at: Date.now(), data: segar });
        catatKesegaran(organ, 'venue-cadangan', 'CADANGAN', Date.now(), segar.length); // jujur: bukan venue utama
        try {
          const fs = await import('fs');
          fs.mkdirSync(process.env.ELSA_DB_DIR ?? '/home/z/my-project/db', { recursive: true });
          fs.writeFileSync(fileCachePath(key), JSON.stringify({ at: Date.now(), data: segar }));
        } catch {
          /* abai */
        }
        return segar;
      }
    } catch {
      /* jatuh ke cache usang di bawah */
    }
    // ANTI-MATI (semangat hukum 33): venue utama + cadangan sama-sama menolak →
    // jatuh ke cache file USANG berapapun umurnya; candle
    // kemarin lebih baik daripada organ 500. Lempar bila cache pun tak ada.
    try {
      const fs = await import('fs');
      const fp = fileCachePath(key);
      if (fs.existsSync(fp)) {
        const j = JSON.parse(fs.readFileSync(fp, 'utf8')) as CacheEntry;
        console.warn(`[bybit-anti-mati] ${symbol} ${interval} gagal (${e instanceof Error ? e.message : String(e)}) — pakai cache usang ${Math.round((Date.now() - j.at) / 60000)} mnt`);
        catatKesegaran(organ, 'cache-usang', 'USANG', j.at, j.data.length); // beku DITANDAI — tak disembunyikan
        return j.data;
      }
    } catch {
      /* lempar di bawah */
    }
    throw e;
  }
}

export async function ticker24h(symbol: string) {
  if (!symbol || typeof symbol !== 'string' || !/^[A-Z0-9]{2,20}$/.test(symbol)) {
    throw new Error(`simbol tidak sah — ticker menolak: ${String(symbol)}`);
  }
  const url = `https://api.bybit.com/v5/market/tickers?category=spot&symbol=${symbol}`;
  try {
    const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(9000) });
    if (res.ok) {
      const j = await res.json();
      const row = j.result?.list?.[0];
      if (row) {
        catatKesegaran('ticker', 'bybit', 'SEGAR', Date.now(), 1); // bukti anti-beku
        return {
          lastPrice: Number(row.lastPrice),
          prevPrice24h: Number(row.prevPrice24h),
          high24h: Number(row.highPrice24h),
          low24h: Number(row.lowPrice24h),
          volume24h: Number(row.volume24h),
          turnover24h: Number(row.turnover24h),
          perubahan24jPct: Number(row.price24hPcnt) * 100,
        };
      }
    }
  } catch {
    /* jatuh ke cadangan */
  }
  // LAPISAN PASAR CADANGAN — ticker spot segar dari MEXC/Gate/Bitget
  try {
    const c = await spotTickerCadangan(symbol);
    catatKesegaran('ticker', 'venue-cadangan', 'CADANGAN', Date.now(), 1); // jujur: bukan venue utama
    return {
      lastPrice: c.lastPrice,
      prevPrice24h: c.lastPrice,
      high24h: c.lastPrice,
      low24h: c.lastPrice,
      volume24h: c.volume24h,
      turnover24h: c.turnover24h,
      perubahan24jPct: 0, // jujur: venue cadangan tak konsisten memberi prev-24j; harga & volume tetap NYATA
    };
  } catch {
    return null;
  }
}

export function fmtHarga(v: number | null | undefined): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  if (a >= 1000) return v.toFixed(2);
  if (a >= 1) return v.toFixed(4);
  if (a >= 0.01) return v.toFixed(5);
  return v.toFixed(7);
}
