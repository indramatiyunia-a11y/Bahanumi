// ============================================================
// MICAPROFITA-ELSA · API WALLSTREET (wallstreet-v1+v2 + ops-v1 + SENSOR DALAM, hukum 30..33)
// GET /api/elsa/wallstreet
// Mesin buka tabir Wall Street: skema wealth transfer, smart vs dumb
// money, narasi & promosi (the mentalist), garis manipulasi /
// pump-and-dump dari 7.000+ candle jam-an, neraca negative-sum,
// peta edge, kacamata pasar langsung (tape + dinding orderbook)
// + LAPISAN OPERASI (hukum 31): zona bukti, perintah hari ini,
// target harian, EV 3 strategi, bahan bakar parabolik, jadwal
// D+1..D+7, gali orders & kelengkapan puzzle
// + WALLSTREET-V2 (hukum 32) "dilahirkan dengan darah": TUJUH PILAR,
//   MESIN PEMBURU 5 TAHAP, dashboard aliran smart-vs-retail per ring,
//   timeline narasi ber-tanggal dengan ukuran LAG, jadwal unlock
//   tergali, Exit Liquidity Score, Asymmetry Score, bendera peringatan.
// Bahan baku:
//  - db/elsa/riwayat_jam.json      (candle 1j ELSA/USDT — Bybit)
//  - db/elsa/dompet-hold.json      (100 dompet on-chain Base)
//  - db/elsa/paus/tape.json        (cetakan taker venue live)
//  - db/elsa/paus/dinding-senyap.json (dinding BID/ASK)
//  - db/elsa/wallstreet/narasi.json (kejadian narasi + jadwal unlock tergali)
//  - ticker venue bybit/gate/mexc (harga fresh)
//  - Bybit linear ELSAUSDT: funding history + open interest + LSR akun
// + SENSOR DALAM (hukum 33, jawaban "masih bisa kena jebakana"):
//  - harga = MEDIAN semua venue + premium/spread per venue (satu tape
//    tidak bisa menipu lagi)
//  - DEX FLOW Base: DexScreener semua pool + GeckoTerminal tape cetakan
//    live (medan utama PancakeSwap yang dulu buta total)
//  - PAUS LANGSUNG: eth_getLogs rantai Base 24 jam dua arah untuk 100
//    dompet terpantau — vesting terjadwal dipisah dari distribusi hidup
//  - SENSUS SUMBER: tiap sumber punya status/umur/SLA — sumber mati
//    atau usang DINYATAKAN, bukan disembunyikan
// Semua dihitung ulang TIAP PERMINTAAN · hukum 28 diwarisi: BUKTI
// dari rantai/venue, SUMBER publik dilabeli, ASUMSI diberi label.
// · hukum 30+31+32+33
// ============================================================
import { NextResponse } from 'next/server';
import fs from 'node:fs';
import { hitungSikap, type DompetBaku } from '@/lib/elsa/dompet-sikap';
import { hitungWallstreet, type CandleJ, type DompetRingkas, type PrintTape, type LevelDinding, type NarasiJadwal, type DerivatifJ } from '@/lib/elsa/wallstreet';
import { hitungOps } from '@/lib/elsa/wallstreet-ops';
import { hitungTempur } from '@/lib/elsa/wallstreet-tempur';
// LAPISAN PASAR CADANGAN (v1) — kline segar bila Bybit menolak
import { perpKlinesCadangan } from '@/lib/elsa/pasar-cadangan';
import {
  hitungSensor,
  type VenueSenso,
  type DexPoolJ,
  type DexCetakanJ,
} from '@/lib/elsa/wallstreet-sensor';

export const dynamic = 'force-dynamic';

const F_CANDLE = '/home/z/my-project/db/elsa/riwayat_jam.json';
const F_DOMPET = '/home/z/my-project/db/elsa/dompet-hold.json';
const F_TAPE = '/home/z/my-project/db/elsa/paus/tape.json';
const F_DINDING = '/home/z/my-project/db/elsa/paus/dinding-senyap.json';
const F_NARASI = '/home/z/my-project/db/elsa/wallstreet/narasi.json';

// ---- hukum 33: cache TTL — sumber dalam jangan dipukul tiap detik ----
const cacheTTL = new Map<string, { at: number; val: unknown }>();
async function berTTL<T>(kunci: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  const c = cacheTTL.get(kunci);
  if (c && Date.now() - c.at < ttlMs) return c.val as T;
  const val = await fn();
  cacheTTL.set(kunci, { at: Date.now(), val });
  return val;
}

// cadangan DISK — cache in-memori mati saat restart/hot-reload; sensor anti-mati
// harus punya ingatan tahan-banting di db/elsa/wallstreet/cache-*.json
const DIR_CACHE = '/home/z/my-project/db/elsa/wallstreet';
function cadanganDisk(kunci: string): { at: number; val: unknown } | null {
  try {
    return JSON.parse(fs.readFileSync(`${DIR_CACHE}/cache-${kunci}.json`, 'utf8')) as { at: number; val: unknown };
  } catch { return null; }
}
function simpanDisk(kunci: string, val: unknown) {
  try {
    fs.mkdirSync(DIR_CACHE, { recursive: true });
    fs.writeFileSync(`${DIR_CACHE}/cache-${kunci}.json`, JSON.stringify({ at: Date.now(), val }));
  } catch { /* disk penuh — hidup tanpa cadangan, jujur */ }
}

const medianAngka = (xs: number[]): number | null => {
  const s = [...xs].filter((x) => x > 0).sort((a, b) => a - b);
  if (!s.length) return null;
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

// hukum 33: harga jangkar = MEDIAN semua venue + premium per venue —
// tape satu venue tidak bisa menipu organ lagi (dulu: venue pertama).
async function hargaSemuaVenue(): Promise<{
  venue: VenueSenso[]; venueMati: string[]; harga: number | null; sumber: string;
}> {
  return berTTL('venue-semua', 20000, async () => {
    const venue: VenueSenso[] = [];
    const venueMati: string[] = [];
    const ambil = async (
      nama: string,
      url: string,
      pilih: (j: unknown) => { harga: number; bid?: number; ask?: number; vol24?: number },
    ) => {
      try {
        const r = await fetch(url, { signal: AbortSignal.timeout(10000) });
        const j = await r.json();
        const p = pilih(j);
        if (p.harga > 0)
          venue.push({
            venue: nama, harga: p.harga, bid: p.bid ?? null, ask: p.ask ?? null,
            spreadPct: p.bid && p.ask ? ((p.ask - p.bid) / p.harga) * 100 : null,
            vol24: p.vol24 ?? null, premiumPct: null,
          });
        else venueMati.push(nama);
      } catch {
        venueMati.push(nama); // census menyatakannya, bukan diam
      }
    };
    await ambil('bybit', 'https://api.bybit.com/v5/market/tickers?category=spot&symbol=ELSAUSDT', (j) => {
      const k = j as { result?: { list?: { lastPrice?: string; bid1Price?: string; ask1Price?: string; turnover24h?: string }[] } };
      const x = k?.result?.list?.[0];
      return { harga: parseFloat(x?.lastPrice ?? '0'), bid: parseFloat(x?.bid1Price ?? '') || undefined, ask: parseFloat(x?.ask1Price ?? '') || undefined, vol24: parseFloat(x?.turnover24h ?? '') || undefined };
    });
    await ambil('gate', 'https://api.gateio.ws/api/v4/spot/tickers?currency_pair=ELSA_USDT', (j) => {
      const k = (j as { last?: string; highest_bid?: string; lowest_ask?: string; quote_volume?: string }[]) ?? [];
      const x = Array.isArray(k) ? k[0] : undefined;
      return { harga: parseFloat(x?.last ?? '0'), bid: parseFloat(x?.highest_bid ?? '') || undefined, ask: parseFloat(x?.lowest_ask ?? '') || undefined, vol24: parseFloat(x?.quote_volume ?? '') || undefined };
    });
    await ambil('mexc', 'https://api.mexc.com/api/v3/ticker/price?symbol=ELSAUSDT', (j) => {
      const k = j as { price?: string };
      return { harga: parseFloat(k?.price ?? '0') };
    });
    const harga = medianAngka(venue.map((v) => v.harga as number));
    const sumber = venue.length
      ? `${venue.map((v) => `${v.venue} $${v.harga}`).join(' · ')} — jangkar MEDIAN ${venue.length} venue (hukum 33)`
      : 'venue semua menolak — harga dari candle terakhir';
    return { venue, venueMati, harga, sumber };
  });
}

// ---- hukum 33: DEX FLOW (medan utama ELSA di rantai Base) — pool saja;
// tape gecko dijalankan terpisah supaya kegagalannya tidak tertanam di cache ----
async function dexPasar(): Promise<{ pools: DexPoolJ[]; sumber: string | null }> {
  return berTTL('dex-pool', 45000, async () => {
    const pools: DexPoolJ[] = [];
    let sumber: string | null = null;
    try {
      const r = await fetch('https://api.dexscreener.com/latest/dex/tokens/0x29cC30f9D113B356Ce408667aa6433589CeCBDcA', { signal: AbortSignal.timeout(12000) });
      const j = (await r.json()) as {
        pairs?: { dexId: string; pairAddress: string; priceUsd?: string; liquidity?: { usd?: number }; volume?: { h24?: number }; txns?: { h24?: { buys?: number; sells?: number } } }[];
      };
      for (const p of j.pairs ?? []) {
        const liq = p.liquidity?.usd ?? 0;
        if (liq < 1000) continue; // debu tak layak radar
        pools.push({
          dex: p.dexId, pool: p.pairAddress, harga: parseFloat(p.priceUsd ?? '0') || 0,
          likuiditas: liq, vol24: p.volume?.h24 ?? 0,
          buys24: p.txns?.h24?.buys ?? null, sells24: p.txns?.h24?.sells ?? null,
        });
      }
      if (pools.length) sumber = `DexScreener ${pools.length} pool Base (BUKTI)`;
    } catch { /* census menyatakannya */ }
    return { pools, sumber };
  });
}

// tape GeckoTerminal: TTL sendiri 20 dtk (kegagalan tak tertanam lama);
// gagal = pakai cache memori lalu cadangan DISK — stale lebih jujur daripada
// buta; sukses menimpa memori+disk. Sensor tidak boleh MATI karena 429/restart
async function tapeGecko(pool: string): Promise<DexCetakanJ[]> {
  const kunci = 'gecko-tape';
  const c = cacheTTL.get(kunci);
  if (c && Date.now() - c.at < 20000) return c.val as DexCetakanJ[];
  const disk = cadanganDisk(kunci);
  try {
    const r = await fetch(`https://api.geckoterminal.com/api/v2/networks/base/pools/${pool}/trades?trade_volume_in_usd_greater_than=300`, {
      headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0 (ELSA-wallstreet-sensor)' },
      signal: AbortSignal.timeout(12000),
    });
    const j = (await r.json()) as { data?: { attributes: { block_timestamp: string; kind: string; volume_in_usd: string; price_from_in_usd?: string; price_to_in_usd?: string } }[]; errors?: unknown };
    if (j.errors) throw new Error('gecko error');
    const cetakan: DexCetakanJ[] = (j.data ?? [])
      .reverse()
      .slice(-120)
      .map((t) => {
        const a = t.attributes;
        // harga ELSA per cetakan: beli (USDC→ELSA) = harga token tujuan,
        // jual (ELSA→USDC) = harga token sumber
        return {
          t: new Date(a.block_timestamp).getTime(),
          sisi: a.kind === 'buy' ? ('BELI' as const) : ('JUAL' as const),
          usd: parseFloat(a.volume_in_usd) || 0,
          harga: parseFloat((a.kind === 'buy' ? a.price_to_in_usd : a.price_from_in_usd) ?? '0') || 0,
        };
      })
      .filter((x) => x.t > 0 && x.usd > 0); // cetakan tanpa volume = debu, buang
    if (cetakan.length) {
      cacheTTL.set(kunci, { at: Date.now(), val: cetakan });
      simpanDisk(kunci, cetakan);
      return cetakan;
    }
    if (c) return c.val as DexCetakanJ[]; // kosong aneh — pakai yang terakhir
    return (disk?.val as DexCetakanJ[]) ?? [];
  } catch (e) {
    console.error('[gecko-tape] gagal:', e instanceof Error ? `${e.message}` : e, '| cause:', (e as { cause?: { message?: string } })?.cause?.message ?? '-');
    return (c?.val as DexCetakanJ[]) ?? ((disk?.val as DexCetakanJ[]) ?? []);
  }
}

// ---- hukum 33: PAUS LANGSUNG — eth_getLogs rantai Base, jendela 6 jam
// terukur (interval blok dinamis), dua arah, 100 dompet terpantau;
// vesting terjadwal dipisah dari distribusi hidup di organ ----
const TOPIC_TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
async function rpcBase(method: string, params: unknown[]): Promise<unknown> {
  for (const rpc of ['https://base.publicnode.com', 'https://mainnet.base.org']) {
    try {
      const r = await fetch(rpc, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
        signal: AbortSignal.timeout(20000),
      });
      const j = (await r.json()) as { result?: unknown; error?: { message?: string } };
      if (j.error) continue;
      return j.result ?? null;
    } catch { /* rpc berikutnya */ }
  }
  return null;
}
async function pausLangsung(dompet: { alamat: string; label: string | null }[]): Promise<{
  kejadian: { t: number; alamat: string; arah: 'MASUK' | 'KELUAR'; token: number; label: string }[] | null;
  jendelaJam: number; dompetDipantau: number; sumber: string | null;
}> {
  return berTTL('paus-live', 120000, async () => {
    try {
      const labelMap = new Map(dompet.map((d) => [d.alamat.toLowerCase(), d.label ?? '']));
      const terpantau = [...labelMap.keys()];
      const pad = (a: string) => '0x' + '0'.repeat(24) + a.replace(/^0x/, '');
      const bN = await rpcBase('eth_blockNumber', []);
      const latest = typeof bN === 'string' ? parseInt(bN, 16) : null;
      if (!latest || !terpantau.length) throw new Error('blok tak terbaca');
      // ukur interval blok real (Base 0.2 detik — jangan pernah menebak blok/jam)
      const tsOf = (b: unknown) => {
        const r = b as { timestamp?: string } | null;
        return r?.timestamp ? parseInt(r.timestamp, 16) : null;
      };
      const [b0, b1] = await Promise.all([
        rpcBase('eth_getBlockByNumber', ['0x' + latest.toString(16), false]),
        rpcBase('eth_getBlockByNumber', ['0x' + Math.max(0, latest - 21600).toString(16), false]),
      ]);
      const t0 = tsOf(b0);
      const t1 = tsOf(b1);
      if (!t0 || !t1 || t0 <= t1) throw new Error('interval blok tak terukur');
      const interval = (t0 - t1) / 21600; // detik per blok, terukur
      const jendelaJam = 6;
      const blocks = Math.round((jendelaJam * 3600) / interval);
      // publicnode membatasi rentang ≤50000 blok — 6 jam ≈108rb blok dipotong
      // 3×36rb; chunk yang gagal dilewati (parsial jujur, bukan karangan)
      const CHUNK = 36000;
      const batasBawah = Math.max(0, latest - blocks);
      const rentang: [number, number][] = [];
      for (let hi = latest; hi > batasBawah && rentang.length < 10; ) {
        const lo = Math.max(hi - CHUNK, batasBawah);
        rentang.push([lo, hi]);
        if (lo <= batasBawah) break;
        hi = lo;
      }
      const ambil = async (sisi: 'from' | 'to') => {
        const topics: (string | string[] | null)[] =
          sisi === 'from' ? [TOPIC_TRANSFER, terpantau.map(pad)] : [TOPIC_TRANSFER, null, terpantau.map(pad)];
        const potongan = await Promise.all(
          rentang.map(([lo, hi]) =>
            rpcBase('eth_getLogs', [{
              address: '0x29cC30f9D113B356Ce408667aa6433589CeCBDcA',
              fromBlock: '0x' + lo.toString(16), toBlock: '0x' + hi.toString(16), topics,
            }]),
          ),
        );
        return potongan.flatMap((res) =>
          Array.isArray(res) ? (res as { topics: string[]; data: string; blockTimestamp?: string; blockTimestampMs?: string }[]) : [],
        );
      };
      const [dariLogs, keLogs] = await Promise.all([ambil('from'), ambil('to')]);
      const kejadian: { t: number; alamat: string; arah: 'MASUK' | 'KELUAR'; token: number; label: string }[] = [];
      const pukul = (logs: typeof dariLogs, arah: 'MASUK' | 'KELUAR', idx: number) => {
        for (const l of logs) {
          const alamat = '0x' + (l.topics[idx]?.slice(26) ?? '');
          const token = Number(BigInt(l.data || '0x0') / BigInt(10) ** BigInt(15)) / 1000; // 18 desimal
          if (!alamat || alamat === '0x' || !(token > 0)) continue;
          // publicnode kirim blockTimestamp(ms) dalam HEX — parse hex, lalu
          // normalisasi detik↔ms; tanpa waktu = jujur masuk nTanpaWaktu
          const ambilT = (v: string | undefined): number => {
            if (!v) return NaN;
            const n = v.startsWith('0x') ? parseInt(v, 16) : parseInt(v, 10);
            return n > 1e12 ? n : n > 1e9 ? n * 1000 : NaN;
          };
          const t = ambilT(l.blockTimestampMs) || ambilT(l.blockTimestamp && l.blockTimestamp.startsWith('0x') ? l.blockTimestamp : undefined);
          kejadian.push({ t, alamat, arah, token, label: labelMap.get(alamat.toLowerCase()) ?? '' });
        }
      };
      pukul(dariLogs, 'KELUAR', 1);
      pukul(keLogs, 'MASUK', 2);
      const hasil = {
        kejadian,
        jendelaJam,
        dompetDipantau: terpantau.length,
        sumber: `eth_getLogs rantai Base: ${kejadian.length} kejadian transfer ${terpantau.length} dompet, jendela ${jendelaJam} jam (interval blok terukur ${interval.toFixed(2)}s — BUKTI rantai publicnode)`,
      };
      simpanDisk('paus-live', hasil);
      return hasil;
    } catch {
      // rpc menolak — pakai cadangan disk berumur (dilabeli USANG jujur),
      // bukan langsung buta; tanpa cadangan = null (JUJUR di sensus)
      const d = cadanganDisk('paus-live');
      if (d && d.val && typeof d.val === 'object' && 'kejadian' in (d.val as Record<string, unknown>)) {
        const v = d.val as { kejadian: { t: number; alamat: string; arah: 'MASUK' | 'KELUAR'; token: number; label: string }[]; jendelaJam: number; dompetDipantau: number };
        const umurMnt = Math.round((Date.now() - d.at) / 60000);
        return {
          kejadian: v.kejadian,
          jendelaJam: v.jendelaJam,
          dompetDipantau: v.dompetDipantau,
          sumber: `CADANGAN DISK umur ${umurMnt} menit (rpc menolak, live gagal) — ${v.kejadian.length} kejadian transfer ${v.dompetDipantau} dompet (USANG jujur, bukan karangan)`,
        };
      }
      return { kejadian: null, jendelaJam: 6, dompetDipantau: 0, sumber: null };
    }
  });
}

function baca<T>(f: string, gagal: string[]): T | null {
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8')) as T;
  } catch {
    gagal.push(f.split('/').pop() ?? f);
    return null;
  }
}

// kline 1j fresh langsung dari Bybit (1000 candle ≈ 41 hari) — antara lain
// menyembuhkan cache penambang yang bisa telat berhari-hari: detektor
// pump/dump wajib melihat minggu terakhir, bukan minggu lewat.
async function candleBybit1000(): Promise<{ data: CandleJ[]; sumber: string }> {
  try {
    const r = await fetch(
      'https://api.bybit.com/v5/market/kline?category=spot&symbol=ELSAUSDT&interval=60&limit=1000',
      { signal: AbortSignal.timeout(15000) },
    );
    const j = (await r.json()) as { result?: { list?: string[][] } };
    const rows = j?.result?.list ?? [];
    const data = rows
      .map((a) => ({ t: Number(a[0]), o: parseFloat(a[1]), h: parseFloat(a[2]), l: parseFloat(a[3]), c: parseFloat(a[4]), v: parseFloat(a[5]) }))
      .filter((c) => c.t > 0 && c.c > 0)
      .sort((a, b) => a.t - b.t);
    return { data, sumber: data.length ? `Bybit kline 1j fresh ${data.length} candle` : 'kosong' };
  } catch {
    // LAPISAN PASAR CADANGAN (v1): Bybit menolak — candle 1j SEGAR dari
    // BingX/Bitget (detektor pump/dump tetap melihat minggu terakhir, data basi dilarang)
    try {
      const cad = await perpKlinesCadangan('60', 1000);
      if (cad.length) return { data: cad, sumber: `LAPISAN PASAR CADANGAN (Bybit ditolak): kline 1j fresh ${cad.length} candle dari BingX/Bitget` };
    } catch { /* jatuh ke kosong jujur */ }
    return { data: [], sumber: 'Bybit kline menolak' };
  }
}

// ---- hukum 32: derivatif perp ELSA nyata (funding 4j + OI 1h + LSR akun ritel) ----
async function derivatifBybit(): Promise<DerivatifJ | null> {
  try {
    const [fRes, oiRes, lsrRes] = await Promise.all([
      fetch('https://api.bybit.com/v5/market/funding/history?category=linear&symbol=ELSAUSDT&limit=200', { signal: AbortSignal.timeout(12000) }),
      fetch('https://api.bybit.com/v5/market/open-interest?category=linear&symbol=ELSAUSDT&intervalTime=1h&limit=200', { signal: AbortSignal.timeout(12000) }),
      fetch('https://api.bybit.com/v5/market/account-ratio?category=linear&symbol=ELSAUSDT&period=1d&limit=30', { signal: AbortSignal.timeout(12000) }),
    ]);
    const fJ = (await fRes.json()) as { result?: { list?: { fundingRate: string; fundingRateTimestamp: string }[] } };
    const oiJ = (await oiRes.json()) as { result?: { list?: { openInterest: string; timestamp: string }[] } };
    const lsrJ = (await lsrRes.json()) as { result?: { list?: { buyRatio: string; sellRatio: string; timestamp: string }[] } };
    const fL = [...(fJ?.result?.list ?? [])].sort((a, b) => Number(a.fundingRateTimestamp) - Number(b.fundingRateTimestamp));
    const oiL = [...(oiJ?.result?.list ?? [])].sort((a, b) => Number(a.timestamp) - Number(b.timestamp));
    const lsrL = [...(lsrJ?.result?.list ?? [])].sort((a, b) => Number(a.timestamp) - Number(b.timestamp));
    if (!fL.length && !oiL.length) return null;
    const rates = fL.map((x) => parseFloat(x.fundingRate)).filter((x) => !Number.isNaN(x));
    // interval funding (median gap) — biasanya 4 jam di ELSA
    const gaps: number[] = [];
    for (let i = 1; i < fL.length; i++) gaps.push((Number(fL[i].fundingRateTimestamp) - Number(fL[i - 1].fundingRateTimestamp)) / 36e5);
    gaps.sort((a, b) => a - b);
    const intervalJam = gaps.length ? gaps[Math.floor(gaps.length / 2)] : 4;
    const oiKini = oiL.length ? parseFloat(oiL[oiL.length - 1].openInterest) : null;
    const nowMs = Date.now();
    const oiLama = oiL.find((x) => nowMs - Number(x.timestamp) >= 7 * 864e5 * 0.95) ?? oiL[0];
    const oiDelta = oiKini != null && oiLama ? ((oiKini - parseFloat(oiLama.openInterest)) / parseFloat(oiLama.openInterest)) * 100 : null;
    const lsrKini = lsrL.length ? lsrL[lsrL.length - 1] : null;
    return {
      oi: oiKini,
      oiDelta7dPct: oiDelta,
      fundingKini: rates.length ? rates[rates.length - 1] : null,
      fundingMean: rates.length ? rates.reduce((s, x) => s + x, 0) / rates.length : null,
      fundingMin: rates.length ? Math.min(...rates) : null,
      fundingMax: rates.length ? Math.max(...rates) : null,
      fundingN: rates.length || null,
      lsrBuy: lsrKini ? parseFloat(lsrKini.buyRatio) * 100 : null,
      lsrSell: lsrKini ? parseFloat(lsrKini.sellRatio) * 100 : null,
      lsrSejarah: lsrL.map((x) => ({ t: Number(x.timestamp), buy: parseFloat(x.buyRatio) * 100, sell: parseFloat(x.sellRatio) * 100 })),
      sumber: `Bybit linear ELSAUSDT: funding ${fL.length} titik (interval ±${intervalJam.toFixed(0)} jam), OI 1h ${oiL.length} titik, LSR akun ritel 1d ${lsrL.length} titik (BUKTI venue)` +
        (fL.length ? ` · sampel ${new Date(Number(fL[0].fundingRateTimestamp)).toISOString().slice(0, 10)} — kini` : ''),
    };
  } catch {
    // LAPISAN PASAR CADANGAN (v1): Bybit menolak (403) ≠ pilar derivatif buta —
    // funding dari BingX riwayat + Bitget kini, OI dari Bitget, LSR dari Gate
    // (long_users/short_users akun NYATA, bukan rasio karangan).
    try {
      const hasil: DerivatifJ = {
        oi: null, oiDelta7dPct: null,
        fundingKini: null, fundingMean: null, fundingMin: null, fundingMax: null, fundingN: null,
        lsrBuy: null, lsrSell: null, lsrSejarah: [],
        sumber: 'LAPISAN PASAR CADANGAN (Bybit ditolak): ',
      };
      const catatan: string[] = [];
      try {
        const j = await fetch('https://open-api.bingx.com/openApi/swap/v2/quote/fundingRate?symbol=ELSA-USDT&limit=32', { signal: AbortSignal.timeout(9000) }).then((r) => r.json()) as { data?: { fundingRate?: string; fundingTime?: number }[] };
        const rates = (j.data ?? []).map((x) => parseFloat(x.fundingRate ?? 'nan')).filter((x) => !Number.isNaN(x));
        if (rates.length) {
          hasil.fundingKini = rates[rates.length - 1];
          hasil.fundingMean = rates.reduce((s, x) => s + x, 0) / rates.length;
          hasil.fundingMin = Math.min(...rates);
          hasil.fundingMax = Math.max(...rates);
          hasil.fundingN = rates.length;
          catatan.push(`funding BingX ${rates.length} titik`);
        }
      } catch { /* funding cadangan gagal — diakui */ }
      try {
        const j = await fetch('https://api.bitget.com/api/v2/mix/market/open-interest?symbol=ELSAUSDT&productType=USDT-FUTURES', { signal: AbortSignal.timeout(9000) }).then((r) => r.json()) as { data?: { openInterestList?: { symbol?: string; size?: string }[] } };
        const list = j.data?.openInterestList ?? [];
        const o = list.find((x) => x.symbol === 'ELSAUSDT') ?? list[0];
        const oiKoin = Number(o?.size ?? 0);
        if (oiKoin > 0) { hasil.oi = Math.round(oiKoin); catatan.push('OI Bitget (unit koin ELSA)'); }
      } catch { /* OI cadangan gagal — diakui */ }
      try {
        const j = await fetch('https://api.gateio.ws/api/v4/futures/usdt/contracts/ELSA_USDT', { signal: AbortSignal.timeout(9000) }).then((r) => r.json()) as { long_users?: string | number; short_users?: string | number };
        const lo = Number(j.long_users ?? 0), sh = Number(j.short_users ?? 0);
        if (lo + sh > 0) {
          hasil.lsrBuy = (lo / (lo + sh)) * 100;
          hasil.lsrSell = (sh / (lo + sh)) * 100;
          catatan.push(`LSR akun NYATA Gate (${lo} long / ${sh} short)`);
        }
      } catch { /* LSR cadangan gagal — diakui */ }
      if (!catatan.length) return null;
      hasil.sumber += catatan.join(', ') + ' — BUKTI venue hidup, unit dilabel; oiDelta7d & sejarah LSR 1d Bybit tidak tersedia (diakui terbuka)';
      return hasil;
    } catch {
      return null; // jujur: derivatif gagal = null, organ jalan tanpa karangan
    }
  }
}

export async function GET() {
  try {
    const gagal: string[] = [];
    const candleRaw = baca<{ data?: { t: number; o: number; h: number; l: number; c: number; v: number }[] }>(F_CANDLE, gagal);
    const dompetRaw = baca<{
      at?: string; supplyToken: number; volume24j?: number | null;
      wallets?: { alamat: string; label: string | null; jenis: string; holding: number; pctSupply: number | null; avgBuy: number | null; uPnlPct: number | null; netTransferTerlihat?: { masuk?: number; keluar?: number } | null }[];
    }>(F_DOMPET, gagal);
    const tapeRaw = baca<{ cetakan?: PrintTape[] }>(F_TAPE, gagal);
    const dindingRaw = baca<{ levels?: LevelDinding[] }>(F_DINDING, gagal);
    const narasiRaw = baca<{ kejadian?: NarasiJadwal['kejadian']; unlock?: NarasiJadwal['unlock']; alokasi?: NarasiJadwal['alokasi']; sirkulasi?: { pct: number }; sumber?: string }>(F_NARASI, gagal);

    const candlesCache: CandleJ[] = candleRaw?.data ?? [];

    // gabung cache dalam (308 hari) + kline fresh (41 hari terakhir) — anti-dob by t
    const { data: freshK, sumber: sumberK } = await candleBybit1000();
    let candles: CandleJ[] = candlesCache;
    let candleSumber = `cache penambang ${candlesCache.length} candle (kline venue menolak — detektor jalan dari cache)`;
    if (freshK.length) {
      const tF = freshK[0].t;
      const history = candlesCache.filter((c) => c.t < tF);
      candles = [...history, ...freshK];
      candleSumber = `cache dalam ${history.length} + kline fresh ${freshK.length} (${sumberK}) — digabung anti-dob`;
    }
    const wallets: DompetRingkas[] = (dompetRaw?.wallets ?? []).map((w) => ({
      alamat: w.alamat, label: w.label, jenis: w.jenis, holding: w.holding,
      pctSupply: w.pctSupply, avgBuy: w.avgBuy, uPnlPct: w.uPnlPct,
      netTransferTerlihat: { masuk: w.netTransferTerlihat?.masuk ?? 0, keluar: w.netTransferTerlihat?.keluar ?? 0 },
    }));
    const supplyToken = dompetRaw?.supplyToken ?? 0;
    const volume24j = dompetRaw?.volume24j ?? null;

    // hukum 33: harga jangkar MEDIAN semua venue + sensor dalam (DEX + paus live)
    const { venue, venueMati, harga, sumber } = await hargaSemuaVenue();
    const dex = await dexPasar();
    const utamaDex = [...dex.pools].sort((a, b) => b.likuiditas - a.likuiditas)[0];
    const cetakanDex = utamaDex ? await tapeGecko(utamaDex.pool) : [];
    const dexSumber = dex.sumber
      ? dex.sumber + (cetakanDex.length
        ? ` + GeckoTerminal tape ${cetakanDex.length} cetakan ≥$300 (BUKTI)`
        : ' + tape DEX kosong/menolak (census menyatakannya)')
      : null;
    const paus = await pausLangsung((dompetRaw?.wallets ?? []).map((w) => ({ alamat: w.alamat, label: w.label })));
    let vol24 = volume24j;
    if (!vol24) vol24 = venue.reduce((mx, v) => Math.max(mx, v.vol24 ?? 0), 0) || null;

    // sikap holder (dompet-sikap-v1, hukum 28) — sumber ring smart/dumb
    const dompetBaku: DompetBaku[] = (dompetRaw?.wallets ?? []).map((w, i) => ({
      peringkat: i + 1, alamat: w.alamat, alamatPendek: w.alamat, label: w.label, jenis: w.jenis,
      holding: w.holding, pctSupply: w.pctSupply, avgBuy: w.avgBuy, avgBuyN: 0,
      avgBuySumber: '', uPnlPct: w.uPnlPct,
      netTransferTerlihat: { masuk: w.netTransferTerlihat?.masuk ?? 0, keluar: w.netTransferTerlihat?.keluar ?? 0 },
    }));
    const sikap = hitungSikap(dompetBaku, harga, vol24, supplyToken);
    const rings = sikap.rings.map((r) => ({ kunci: r.kunci, nama: r.nama, pctSupply: r.pctSupply, n: r.n }));

    // hukum 32: ring sikap ditempel ke tiap dompet (join alamat) untuk aliran per ring
    const walletsRing: DompetRingkas[] = wallets.map((w) => ({
      ...w,
      ring: sikap.perDompet[w.alamat.toLowerCase()]?.kunci ?? null,
    }));

    const narasiJadwal: NarasiJadwal | null = narasiRaw
      ? {
          kejadian: narasiRaw.kejadian ?? [],
          unlock: narasiRaw.unlock ?? [],
          alokasi: narasiRaw.alokasi ?? [],
          sirkulasiPct: narasiRaw.sirkulasi?.pct ?? null,
          sumber: narasiRaw.sumber ?? 'sumber publik',
        }
      : null;

    // hukum 32: derivatif perp nyata (funding/OI/LSR Bybit linear)
    const dar = await derivatifBybit();

    const d = hitungWallstreet({
      candles, wallets: walletsRing, rings,
      hargaKini: harga, hargaSumber: sumber,
      volume24j: vol24, supplyToken,
      tape: tapeRaw?.cetakan ?? [], dinding: dindingRaw?.levels ?? [],
      narasiJadwal, derivatif: dar,
    });

    // wallstreet-ops-v1 (hukum 31) + keping tergali (hukum 32) — lapisan OPERASI:
    // perintah hari ini, target harian, EV empiris, bahan bakar parabolik,
    // jadwal D+1..D+7 (kini dengan unlock tergali), gali orders — nol tembakan.
    const ops = hitungOps({
      candles, wallets: walletsRing, rings,
      hargaKini: harga, volume24j: vol24, supplyToken,
      kejutanSemua: d.kejutanSemua, dinding: dindingRaw?.levels ?? [],
      sudahGali: {
        vesting: (narasiJadwal?.unlock.length ?? 0) > 0,
        narasi: (narasiJadwal?.kejadian.length ?? 0) > 0,
        derivatif: dar != null,
      },
      unlockTerdekat: d.unlock.terdekat
        ? { t: d.unlock.terdekat.t, jumlah: d.unlock.terdekat.jumlah, pct: d.unlock.terdekat.pct, hariLagi: d.unlock.hariLagi }
        : null,
      nNarasiTergali: d.timelineNarasi.filter((x) => x.t).length,
    });

    // ---- hukum 34: RENCANA TEMPUR HARIAN — tangga beli/jual + ritme zigzag
    // + backtest sentuhan zona + mesin untung net + skenario jika→aksi
    // (jawaban "ada yang kurang di wallstreet — harusnya ini ada") ----
    const pitaPantas = {
      bawah: sikap.hargaPantas.medianCost != null && sikap.hargaPantas.weightedCost != null
        ? Math.min(sikap.hargaPantas.medianCost, sikap.hargaPantas.weightedCost)
        : (sikap.hargaPantas.weightedCost ?? sikap.hargaPantas.medianCost ?? null),
      atas: sikap.hargaPantas.medianCost != null && sikap.hargaPantas.weightedCost != null
        ? Math.max(sikap.hargaPantas.medianCost, sikap.hargaPantas.weightedCost)
        : null,
      jangkar: sikap.hargaPantas.weightedCost ?? sikap.hargaPantas.medianCost ?? null,
    };
    const tempur = candles.length >= 50 && harga && harga > 0
      ? hitungTempur({
          candles, hargaKini: harga,
          dinding: dindingRaw?.levels ?? [],
          pitaPantas,
          biayaRoundTripPct: 0.30, // ASUMSI warisan ops hukum 31
        })
      : null;

    // ---- hukum 33: SENSUS SUMBER + SENSOR DALAM — tak ada sumber mati/usang
    // yang lolos dalam diam; harga jangkar median, DEX flow, paus langsung ----
    const kiniMs = Date.now();
    const umurJamDari = (t: number | null | undefined) => (t && t > 0 ? Math.max(0, (kiniMs - t) / 36e5) : null);
    const tMax = (arr: { t: number }[]) => (arr.length ? Math.max(...arr.map((x) => x.t)) : null);
    const sumberLokal = [
      { nama: 'cache candle penambang (riwayat_jam.json)', umurJam: umurJamDari(candlesCache.at(-1)?.t), slaJam: 26, memberiMakan: 'sejarah 300+ hari kejutan/distribusi', hidup: candlesCache.length > 0, catatan: candlesCache.length ? 'ditempa kline venue segar saat API — usang tidak membahayakan jendela 30 hari' : 'kosong', dasar: 'BUKTI' as const },
      { nama: 'kline venue segar (Bybit 1j ×1000)', umurJam: umurJamDari(freshK.at(-1)?.t), slaJam: 2, memberiMakan: 'detektor pump/dump + zona bukti ops', hidup: freshK.length > 0, catatan: freshK.length ? 'jendela 41 hari hidup' : 'menolak — detektor jalan dari cache', dasar: 'BUKTI' as const },
      { nama: 'dompet-hold.json (penambang Blockscout)', umurJam: umurJamDari(dompetRaw?.at ? Date.parse(dompetRaw.at) : null), slaJam: 26, memberiMakan: 'cost basis 100 paus + ring sikap holder', hidup: !!dompetRaw, catatan: dompetRaw ? `mined ${dompetRaw.at}` : 'tak terbaca', dasar: 'BUKTI' as const },
      { nama: 'tape venue (paus/tape.json)', umurJam: umurJamDari(tMax(tapeRaw?.cetakan ?? [])), slaJam: 0.5, memberiMakan: 'ketoksikan tape + kacamata pasar', hidup: (tapeRaw?.cetakan?.length ?? 0) > 0, catatan: (tapeRaw?.cetakan?.length ?? 0) > 0 ? 'daemon live' : 'kosong', dasar: 'BUKTI' as const },
      { nama: 'dinding orderbook (dinding-senyap.json)', umurJam: umurJamDari(tMax(dindingRaw?.levels ?? [])), slaJam: 1, memberiMakan: 'dinding BID/ASK lintas venue', hidup: (dindingRaw?.levels?.length ?? 0) > 0, catatan: (dindingRaw?.levels?.length ?? 0) > 0 ? 'daemon live' : 'kosong', dasar: 'BUKTI' as const },
      { nama: 'narasi tergali (wallstreet/narasi.json)', umurJam: null, slaJam: null, memberiMakan: 'timeline narasi + jadwal unlock', hidup: !!narasiRaw, catatan: narasiRaw ? 'digali manual — daemon narasi belum ada, tetap LAPAR' : 'tak terbaca', dasar: 'SUMBER' as const, lapar: true },
      { nama: 'derivatif Bybit linear (funding/OI/LSR)', umurJam: 0, slaJam: 2, memberiMakan: 'P4 aliran derivatif + P6 skew ritel', hidup: dar != null, catatan: dar ? 'live fetch venue' : 'menolak — organ jalan tanpa karangan', dasar: 'BUKTI' as const },
      ...venue.map((v) => ({ nama: `ticker ${v.venue}`, umurJam: 0, slaJam: 0.5, memberiMakan: 'harga jangkar median + premium venue', hidup: true, catatan: `last $${v.harga}${v.vol24 ? ` · vol24 $${Math.round(v.vol24).toLocaleString('en-US')}` : ''}`, dasar: 'BUKTI' as const })),
      ...venueMati.map((n) => ({ nama: `ticker ${n}`, umurJam: null, slaJam: 0.5, memberiMakan: 'harga jangkar median + premium venue', hidup: false, catatan: 'menolak/timeout — census menyatakannya, median lanjut tanpa tape ini', dasar: 'BUKTI' as const })),
      { nama: 'dexscreener (pool Base)', umurJam: 0, slaJam: 1, memberiMakan: 'DEX flow: likuiditas/vol/taker per pool', hidup: dex.pools.length > 0, catatan: dexSumber ?? 'menolak — medan rantai buta', dasar: 'BUKTI' as const },
      { nama: 'geckoterminal (tape cetakan DEX)', umurJam: umurJamDari(cetakanDex.at(-1)?.t), slaJam: 1, memberiMakan: 'cetakan beli/jual DEX live ≥$300', hidup: cetakanDex.length > 0, catatan: cetakanDex.length ? `${cetakanDex.length} cetakan segar` : 'menolak/kosong', dasar: 'BUKTI' as const },
      { nama: 'base rpc (transfer paus live)', umurJam: 0, slaJam: 0.25, memberiMakan: 'posisi 100 paus 24 jam langsung rantai', hidup: paus.sumber != null, catatan: paus.sumber ?? 'rpc menolak — radar rantai buta (JUJUR, bukan karangan)', dasar: 'BUKTI' as const },
    ];
    const sensor = hitungSensor({
      kiniMs, hargaKini: harga,
      sumberLokal, venue,
      dexPools: dex.pools, dexCetakan: cetakanDex, dexSumber,
      pausKejadian: paus.kejadian, pausJendelaJam: paus.jendelaJam, pausDompet: paus.dompetDipantau, pausSumber: paus.sumber,
      ambangCetakanUsd: 2000,
    });

    return NextResponse.json({ ...d, ops, tempur, sensor, candleSumber, sumberLemah: gagal.length ? `file tak terbaca: ${gagal.join(', ')}` : null });
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'wallstreet gagal — data belum siap' },
      { status: 503 },
    );
  }
}
