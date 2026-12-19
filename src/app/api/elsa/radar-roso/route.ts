// ============================================================
// MICAPROFITA-ELSA · API RADAR ROSO — GET /api/elsa/radar-roso
// (radar-roso-v5, hukum 43) — saraf antara mata dan otak.
//
// v5 (perintah pemilik 2026-12-15 — "masih kabur" DITUTUP):
//   · LEDGER ARUS: riwayat-saldo.jsonl (snapshot saldo hidup 60 dtk +
//     anchor 24 jam) dihitung otak dompet-arus → siapa MENAMBAH, siapa
//     MELEPAS bertahap, rezim akumulasi/distribusi — diinjeksi ke mesin.
//   · MESIN PANGGUNG: harga ELSA digali SERENTAK bybit/gate/mexc/
//     bitget/bingx + funding lintas venue — divergensi antar panggung
//     & panggung mati DILAPORKAN (satu koin bisa dihapus di satu
//     platform, tetap berjalan di lain — keduanya dicatat).
//
// TANGGA ANTI-MATI (semangat hukum 33/35 — sinyal lemah pun aliran
// informasi tidak boleh mati):
//   1. venue hidup  → candle fresh Bybit + derivatif linear + probe
//   2. cache miner  → db/elsa/riwayat_jam.json digabung anti-dob
//   3. snapshot disk → db/elsa/radar-roso/kesan-terakhir.json
//      (usang berapapun umurnya lebih baik daripada radar bisu)
// Setiap sumber dilabeli BUKTI/ASUMSI — yang mati DINYATAKAN.
// ============================================================
import { NextResponse } from 'next/server';
import fs from 'node:fs';
import { hitungRoso, type RosoData, type SumberPesan, type DerivRoso, type PanggungData, type PanggungVenue } from '@/lib/elsa/radar-roso';
import { hitungArus, type BarisRiwayat } from '@/lib/elsa/dompet-arus';
import type { CandleJ } from '@/lib/elsa/wallstreet';
// LAPISAN PASAR CADANGAN (v1) — candle & derivatif segar bila Bybit menolak
import { perpKlinesCadangan } from '@/lib/elsa/pasar-cadangan';

export const dynamic = 'force-dynamic';

const F_CANDLE = '/home/z/my-project/db/elsa/riwayat_jam.json';
const F_DOMPET = '/home/z/my-project/db/elsa/dompet-hold.json';
const F_RIWAYAT = '/home/z/my-project/db/elsa/dompet-hold/riwayat-saldo.jsonl';
const F_SNAP = '/home/z/my-project/db/elsa/radar-roso/kesan-terakhir.json';
const F_PANGGUNG = '/home/z/my-project/db/elsa/radar-roso/panggung.json';
const KONTRAK = '0x29cC30f9D113B356Ce408667aa6433589CeCBDcA';
const VESTING = '0xe261b366f231b12fcb58d6bbd71e57faee82431d';

const cacheTTL = new Map<string, { at: number; val: unknown }>();
const TTL = 60_000;

function bacaJson<T>(fp: string): T | null {
  try {
    if (!fs.existsSync(fp)) return null;
    return JSON.parse(fs.readFileSync(fp, 'utf8')) as T;
  } catch {
    return null;
  }
}

// ---- candle: fresh kline 1000 + cache miner digabung anti-dob ----
async function candleRoso(): Promise<{ data: CandleJ[]; sumber: string }> {
  let data: CandleJ[] = [];
  let sumber = '';
  try {
    const r = await fetch(
      'https://api.bybit.com/v5/market/kline?category=spot&symbol=ELSAUSDT&interval=60&limit=1000',
      { signal: AbortSignal.timeout(15000) },
    );
    const j = (await r.json()) as { result?: { list?: string[][] } };
    const rows = j?.result?.list ?? [];
    data = rows
      .map((a) => ({ t: Number(a[0]), o: parseFloat(a[1]), h: parseFloat(a[2]), l: parseFloat(a[3]), c: parseFloat(a[4]), v: parseFloat(a[5]) }))
      .filter((c) => c.t > 0 && c.c > 0)
      .sort((a, b) => a.t - b.t);
    if (data.length) sumber = `Bybit kline 1j fresh ${data.length} candle`;
  } catch {
    // LAPISAN PASAR CADANGAN (v1): Bybit menolak — candle 1j SEGAR dari BingX/Bitget
    try {
      const cad = await perpKlinesCadangan('60', 1000);
      if (cad.length) { data = cad; sumber = `LAPISAN PASAR CADANGAN (Bybit ditolak): kline 1j fresh ${cad.length} candle BingX/Bitget`; }
    } catch { /* cache miner menyusul */ }
    if (!data.length) sumber = 'Bybit kline menolak';
  }
  const cache = bacaJson<{ data?: CandleJ[] }>(F_CANDLE);
  const cs = cache?.data ?? [];
  if (cs.length) {
    const tF = data.length ? data[0].t : Infinity;
    const history = cs.filter((c) => c.t < tF);
    if (data.length) {
      data = [...history, ...data];
      sumber = `cache miner ${history.length} + kline fresh (${sumber}) — digabung anti-dob`;
    } else {
      data = cs;
      sumber = `cache miner ${cs.length} candle (venue menolak — detektor jalan dari cache, hukum 33)`;
    }
  }
  return { data, sumber: sumber || 'tanpa candle — buta diakui' };
}

// ---- derivatif linear: funding + OI (lengkap dengan seri untuk korelasi sweep) + LSR ----
async function derivatifRoso(): Promise<{ deriv: DerivRoso | null; oiSeries: { t: number; oi: number }[] }> {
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
    if (!fL.length && !oiL.length) return { deriv: null, oiSeries: [] };
    const rates = fL.map((x) => parseFloat(x.fundingRate)).filter((x) => !Number.isNaN(x));
    const oiKini = oiL.length ? parseFloat(oiL[oiL.length - 1].openInterest) : null;
    const nowMs = Date.now();
    const oiLama = oiL.find((x) => nowMs - Number(x.timestamp) >= 7 * 864e5 * 0.95) ?? oiL[0];
    const oiDelta = oiKini != null && oiLama && parseFloat(oiLama.openInterest) > 0
      ? ((oiKini - parseFloat(oiLama.openInterest)) / parseFloat(oiLama.openInterest)) * 100
      : null;
    const lsrKini = lsrL.length ? lsrL[lsrL.length - 1] : null;
    return {
      deriv: {
        oi: oiKini,
        oiDelta7dPct: oiDelta,
        fundingKini: rates.length ? rates[rates.length - 1] : null,
        fundingMean: rates.length ? rates.reduce((s, x) => s + x, 0) / rates.length : null,
        fundingMin: rates.length ? Math.min(...rates) : null,
        fundingMax: rates.length ? Math.max(...rates) : null,
        lsrBuy: lsrKini ? parseFloat(lsrKini.buyRatio) * 100 : null,
        lsrSell: lsrKini ? parseFloat(lsrKini.sellRatio) * 100 : null,
        sumber: `Bybit linear ELSAUSDT: funding ${fL.length} titik · OI 1h ${oiL.length} titik · LSR 1d ${lsrL.length} titik (BUKTI venue)`,
      },
      oiSeries: oiL.map((x) => ({ t: Number(x.timestamp), oi: parseFloat(x.openInterest) })).filter((p) => p.oi > 0),
    };
  } catch {
    // LAPISAN PASAR CADANGAN (v1): Bybit menolak — funding dari BingX,
    // OI dari Bitget, LSR dari Gate akun NYATA; sejarah Bybit diakui tak ada
    try {
      const deriv: DerivRoso = {
        oi: null, oiDelta7dPct: null,
        fundingKini: null, fundingMean: null, fundingMin: null, fundingMax: null,
        lsrBuy: null, lsrSell: null,
        sumber: 'LAPISAN PASAR CADANGAN (Bybit ditolak): ',
      };
      const catatan: string[] = [];
      try {
        const j = await fetch('https://open-api.bingx.com/openApi/swap/v2/quote/fundingRate?symbol=ELSA-USDT&limit=32', { signal: AbortSignal.timeout(9000) }).then((r) => r.json()) as { data?: { fundingRate?: string }[] };
        const rates = (j.data ?? []).map((x) => parseFloat(x.fundingRate ?? 'nan')).filter((x) => !Number.isNaN(x));
        if (rates.length) {
          deriv.fundingKini = rates[rates.length - 1];
          deriv.fundingMean = rates.reduce((s, x) => s + x, 0) / rates.length;
          deriv.fundingMin = Math.min(...rates);
          deriv.fundingMax = Math.max(...rates);
          catatan.push(`funding BingX ${rates.length} titik`);
        }
      } catch { /* diakui */ }
      try {
        const j = await fetch('https://api.bitget.com/api/v2/mix/market/open-interest?symbol=ELSAUSDT&productType=USDT-FUTURES', { signal: AbortSignal.timeout(9000) }).then((r) => r.json()) as { data?: { openInterestList?: { symbol?: string; size?: string }[] } };
        const list = j.data?.openInterestList ?? [];
        const o = list.find((x) => x.symbol === 'ELSAUSDT') ?? list[0];
        const oiKoin = Number(o?.size ?? 0);
        if (oiKoin > 0) { deriv.oi = Math.round(oiKoin); catatan.push('OI Bitget (unit koin ELSA)'); }
      } catch { /* diakui */ }
      try {
        const j = await fetch('https://api.gateio.ws/api/v4/futures/usdt/contracts/ELSA_USDT', { signal: AbortSignal.timeout(9000) }).then((r) => r.json()) as { long_users?: string | number; short_users?: string | number };
        const lo = Number(j.long_users ?? 0), sh = Number(j.short_users ?? 0);
        if (lo + sh > 0) {
          deriv.lsrBuy = (lo / (lo + sh)) * 100;
          deriv.lsrSell = (sh / (lo + sh)) * 100;
          catatan.push(`LSR akun NYATA Gate (${lo}L/${sh}S)`);
        }
      } catch { /* diakui */ }
      if (!catatan.length) return { deriv: null, oiSeries: [] };
      deriv.sumber += catatan.join(', ') + ' — BUKTI venue hidup, unit dilabel; sejarah 7d Bybit diakui tak ada (terbuka)';
      return { deriv, oiSeries: [] };
    } catch {
      return { deriv: null, oiSeries: [] };
    }
  }
}

// ---- LEDGER ARUS (v5): riwayat-saldo.jsonl → otak dompet-arus ----
// dibaca penuh hanya saat berkas berubah — radar 45 dtk tetap murah
let cacheRiwayat: { baris: BarisRiwayat[]; mtime: number; ukuran: number } | null = null;
function bacaRiwayatArus(): BarisRiwayat[] {
  try {
    const st = fs.statSync(F_RIWAYAT);
    if (cacheRiwayat && cacheRiwayat.mtime === st.mtimeMs && cacheRiwayat.ukuran === st.size) return cacheRiwayat.baris;
    const isi = fs.readFileSync(F_RIWAYAT, 'utf8');
    const baris: BarisRiwayat[] = [];
    for (const l of isi.split('\n')) {
      if (!l.trim()) continue;
      try {
        const j = JSON.parse(l) as { at: number; f?: Record<string, number>; c?: Record<string, number> };
        if (typeof j.at === 'number' && (j.f || j.c)) baris.push(j);
      } catch { /* baris rusak dilewati — sejarah tak boleh gagal seluruhnya */ }
    }
    cacheRiwayat = { baris, mtime: st.mtimeMs, ukuran: st.size };
    return baris;
  } catch { return []; }
}

// ============================================================
// ---- MESIN PANGGUNG (v5): harga ELSA digali SERENTAK semua venue ----
// "Bergantung pada satu exchange = menutup mata. Satu koin bisa dihapus
// di satu platform, sementara di platform lain tetap berjalan normal."
// → tiap venue dipanggil paralel, gagal = MATI dilaporkan (bukan dipangkas);
//   median & divergensi dihitung terbuka; snapshot disimpan untuk anti-mati.
// ============================================================
async function panggungData(): Promise<PanggungData> {
  const at0 = new Date().toISOString();
  const venues: PanggungVenue[] = [];
  const dorong = async (venue: string, jenis: 'SPOT' | 'FUTURES', url: string, pilih: (j: unknown) => { harga: number | null; funding: number | null; catatan: string }) => {
    const t0 = Date.now();
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(9000) });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      const j = (await r.json()) as unknown;
      const { harga, funding, catatan } = pilih(j);
      if (harga == null || !(harga > 0)) throw new Error('harga kosong dari jawaban venue');
      venues.push({ venue, jenis, status: 'HIDUP', harga, divergensiPct: null, funding, ms: Date.now() - t0, catatan });
    } catch (e) {
      venues.push({ venue, jenis, status: 'MATI', harga: null, divergensiPct: null, funding: null, ms: Date.now() - t0, catatan: `ditolak: ${e instanceof Error ? e.message.slice(0, 70) : 'gagal'} — dilaporkan, bukan disembunyikan` });
    }
  };
  await Promise.all([
    dorong('bybit', 'SPOT', 'https://api.bybit.com/v5/market/tickers?category=spot&symbol=ELSAUSDT', (j) => {
      const k = j as { result?: { list?: { lastPrice?: string }[] } };
      return { harga: parseFloat(k?.result?.list?.[0]?.lastPrice ?? '0') || null, funding: null, catatan: 'ticker spot venue' };
    }),
    dorong('bybit', 'FUTURES', 'https://api.bybit.com/v5/market/tickers?category=linear&symbol=ELSAUSDT', (j) => {
      const k = j as { result?: { list?: { lastPrice?: string; fundingRate?: string }[] } };
      const l = k?.result?.list?.[0];
      return { harga: parseFloat(l?.lastPrice ?? '0') || null, funding: l?.fundingRate != null ? parseFloat(l.fundingRate) : null, catatan: 'ticker linear perp + fundingRate venue' };
    }),
    dorong('gate', 'SPOT', 'https://api.gateio.ws/api/v4/spot/tickers?currency_pair=ELSA_USDT', (j) => {
      const k = j as { last?: string }[];
      return { harga: parseFloat(Array.isArray(k) ? k[0]?.last ?? '0' : '0') || null, funding: null, catatan: 'ticker spot venue' };
    }),
    dorong('gate', 'FUTURES', 'https://api.gateio.ws/api/v4/futures/usdt/contracts/ELSA_USDT', (j) => {
      const k = j as { mark_price?: string; funding_rate?: string };
      return { harga: parseFloat(k?.mark_price ?? '0') || null, funding: k?.funding_rate != null ? parseFloat(k.funding_rate) : null, catatan: 'mark price perp + funding_rate venue' };
    }),
    dorong('mexc', 'SPOT', 'https://api.mexc.com/api/v3/ticker/price?symbol=ELSAUSDT', (j) => {
      const k = j as { price?: string };
      return { harga: parseFloat(k?.price ?? '0') || null, funding: null, catatan: 'ticker spot venue' };
    }),
    // bitget: ELSA TIDAK terdaftar di spot venue ini (ditolak nyata) tapi FUTURES-nya hidup —
    // asimetri daftar antar-platform DILAPORKAN apa adanya (hukum 43)
    dorong('bitget', 'SPOT', 'https://api.bitget.com/api/v2/spot/market/tickers?symbol=ELSAUSDT', (j) => {
      const k = j as { data?: { lastPr?: string; close?: string }[] };
      const d = k?.data?.[0];
      return { harga: parseFloat(d?.lastPr ?? d?.close ?? '0') || null, funding: null, catatan: 'ticker spot venue' };
    }),
    dorong('bitget', 'FUTURES', 'https://api.bitget.com/api/v2/mix/market/ticker?symbol=ELSAUSDT&productType=USDT-FUTURES', (j) => {
      const k = j as { data?: { lastPr?: string; fundingRate?: string }[] };
      const d = k?.data?.[0];
      return { harga: parseFloat(d?.lastPr ?? '0') || null, funding: d?.fundingRate != null ? parseFloat(d.fundingRate) : null, catatan: 'ticker perp mix + fundingRate venue' };
    }),
    dorong('bingx', 'FUTURES', 'https://open-api.bingx.com/openApi/swap/v2/quote/premiumIndex?symbol=ELSA-USDT', (j) => {
      const k = j as { data?: { markPrice?: string; lastFundingRate?: string } };
      return { harga: parseFloat(k?.data?.markPrice ?? '0') || null, funding: k?.data?.lastFundingRate != null ? parseFloat(k.data.lastFundingRate) : null, catatan: 'mark price perp + funding venue' };
    }),
  ]);
  const hidup = venues.filter((v) => v.status === 'HIDUP');
  const mati = venues.length - hidup.length;
  const hargaLive = hidup.filter((v) => v.harga != null).map((v) => v.harga as number).sort((a, b) => a - b);
  const median = hargaLive.length ? hargaLive[Math.floor(hargaLive.length / 2)] : null;
  for (const v of venues) v.divergensiPct = v.harga != null && median ? ((v.harga - median) / median) * 100 : null;
  const divergensiPct = hargaLive.length >= 2 && median ? ((hargaLive[hargaLive.length - 1] - hargaLive[0]) / median) * 100 : null;
  const hidupFunding = hidup.filter((v) => v.funding != null);
  const vonis = hargaLive.length === 0
    ? 'SEMUA PANGGUNG MENOLAK — radar menyimpan snapshot panggung terakhir dan menolak berpura-pura harga hidup (anti-mati, dilabel).'
    : `${hidup.length} venue hidup · median $${median?.toFixed(5)} · divergensi antar-panggung ${divergensiPct != null ? divergensiPct.toFixed(2) + '%' : '—'}` +
      (mati > 0 ? ` · ${mati} venue MATI dilaporkan — satu koin bisa dihapus di satu platform tapi tetap berjalan di lain; keduanya fakta yang dibaca, bukan dipilih.` : ' · semua panggung sehat, harga saling menguji.') +
      (divergensiPct != null && divergensiPct >= 1.5 ? ' DIVERGENSI TINGGI — panggung tidak sependapat: pembuncahan/likuiditas berbeda antar venue, pergerakan bisa dimulai dari panggung yang menyimpang.' : divergensiPct != null && divergensiPct <= 0.3 ? ' harga saling terkunci rapat — panggung sependapat, tidak ada celah arbitrase yang menyala.' : '') +
      (hidupFunding.length >= 2 ? ` funding lintas venue: ${hidupFunding.map((v) => `${v.venue} ${(v.funding! * 100).toFixed(4)}%`).join(' · ')} — tanda-tangan leverage tiap panggung DIBACA SEMUA, bukan satu.` : '');
  const data: PanggungData = {
    at: at0, median, divergensiPct, hidup: hidup.length, mati,
    venues: venues.sort((a, b) => (a.harga ?? -1) < (b.harga ?? -1) ? 1 : -1),
    dasar: hidup.length >= 3 ? 'BUKTI' : hidup.length > 0 ? 'CAMPURAN' : 'ASUMSI',
    vonis,
  };
  try {
    fs.mkdirSync('/home/z/my-project/db/elsa/radar-roso', { recursive: true });
    fs.writeFileSync(F_PANGGUNG, JSON.stringify(data, null, 1));
  } catch { /* abai — snapshot adalah bantuan, bukan syarat */ }
  return data;
}

function panggungUsang(): PanggungData | null {
  try {
    if (!fs.existsSync(F_PANGGUNG)) return null;
    const j = JSON.parse(fs.readFileSync(F_PANGGUNG, 'utf8')) as PanggungData;
    const umurMnt = Math.round((Date.now() - new Date(j.at).getTime()) / 60000);
    return { ...j, dasar: 'CAMPURAN', vonis: `snapshot panggung usang ${umurMnt} menit (panggung hidup menolak) — bacaan terakhir tetap disajikan, dilabel jujur: ${j.vonis}` };
  } catch { return null; }
}

// ---- JARING PENYELAM: probe jalur terang & jalur gelap ----
async function probe(nama: string, jenis: 'TERANG' | 'GELAP', rarity: number, fn: () => Promise<string>): Promise<SumberPesan> {
  const at = new Date().toISOString();
  const t0 = Date.now();
  try {
    const hasil = await fn();
    return { nama, jenis, status: 'HIDUP', ms: Date.now() - t0, hasil, rarity, at };
  } catch (e) {
    return {
      nama, jenis, status: 'MATI', ms: Date.now() - t0,
      hasil: `ditolak: ${e instanceof Error ? e.message.slice(0, 80) : 'gagal'} — dicatat, bukan disembunyikan`,
      rarity, at,
    };
  }
}

async function probeBuyoka(): Promise<string> {
  const r = await fetch('https://yuyanaka.blogspot.com/2026/12/buyoka.html', { signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const t = await r.text();
  const adaTempur = t.includes('RENCANA TEMPUR HARIAN');
  return `blogspot perintah pemilik hidup — templat "RENCANA TEMPUR HARIAN" ${adaTempur ? 'TERDETEKSI di halaman' : 'belum terbaca jelas'} (BUKTI galian)`;
}

async function probeDex(): Promise<string> {
  const r = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${KONTRAK}`, { signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { pairs?: { liquidity?: { usd?: number }; priceUsd?: string; volume?: { h24?: number } }[] };
  const pairs = j.pairs ?? [];
  const liq = pairs.reduce((s, p) => s + (p.liquidity?.usd ?? 0), 0);
  const vol = pairs.reduce((s, p) => s + (p.volume?.h24 ?? 0), 0);
  const harga = pairs[0]?.priceUsd ?? null;
  return `harga gelap rantai Base $${harga ? Number(harga).toFixed(4) : '—'} · likuiditas DEX $${(liq / 1000).toFixed(0)}rb · vol 24j $${(vol / 1e6).toFixed(2)}jt · ${pairs.length} pool — di bawah permukaan venue`;
}

async function probeVesting(): Promise<string> {
  // eth_call balanceOf(VESTING) — selector 0x70a08231 + alamat padded
  const dataHex = '0x70a08231' + '000000000000000000000000' + VESTING.slice(2).toLowerCase();
  const r = await fetch('https://base-rpc.publicnode.com', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to: KONTRAK, data: dataHex }, 'latest'] }),
    signal: AbortSignal.timeout(9000),
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = (await r.json()) as { result?: string };
  const hex = j.result;
  if (!hex || hex === '0x') throw new Error('hasil kosong');
  const bal = parseInt(hex, 16) / 1e18;
  return `gudang vesting terukur LANGSUNG dari rantai Base: ${(bal / 1e6).toFixed(1)}jt ELSA (${((bal / 1e9) * 100).toFixed(1)}% supply) — saksi gelap yang tak bisa berbohong`;
}

// ============================================================
export async function GET() {
  const at0 = new Date().toISOString();
  const hit = cacheTTL.get('roso');
  if (hit && Date.now() - hit.at < TTL) return NextResponse.json(hit.val as RosoData);

  try {
    const [cRes, dRes, dompetRaw, panggung, ...probes] = await Promise.all([
      candleRoso(),
      derivatifRoso(),
      Promise.resolve(bacaJson<{ supplyToken?: number; volume24j?: number | null; wallets?: {
        alamat: string; alamatPendek?: string; label: string | null; jenis: string; holding: number;
        pctSupply: number | null; avgBuy: number | null; uPnlPct: number | null;
        netTransferTerlihat?: { masuk?: number; keluar?: number } | null;
        pertamaElsaAt?: number | null; pertamaElsaBawah?: number | null;
        masuk7h?: number | null; keluar7h?: number | null;
      }[] }>(F_DOMPET)),
      panggungData(),
      probe('Yuyanaka-Buyoka (blogspot perintah)', 'TERANG', 1, probeBuyoka),
      probe('DexScreener rantai Base (harga gelap)', 'GELAP', 3, probeDex),
      probe('RPC Base langsung (gudang vesting)', 'GELAP', 3, probeVesting),
    ]);

    const sumberLangka: SumberPesan[] = [...probes];
    if (dRes.deriv) {
      sumberLangka.push({
        nama: 'venue derivatif (funding/OI/LSR)', jenis: 'TERANG', status: 'HIDUP', ms: 0,
        hasil: `${dRes.deriv.sumber} — whisper leverage venue`, rarity: 1, at: at0,
      });
    } else {
      sumberLangka.push({
        nama: 'venue derivatif (funding/OI/LSR)', jenis: 'TERANG', status: 'MATI', ms: 0,
        hasil: 'semua venue menolak — komponen funding/OI ditandai ASUMSI, radar menolak mengarang', rarity: 1, at: at0,
      });
    }
    sumberLangka.push({
      nama: 'ledger arus dompet (riwayat-saldo.jsonl)', jenis: 'GELAP', status: 'HIDUP', ms: 0,
      hasil: `snapshot saldo hidup penambang dompet-hold (perubahan tiap 60 dtk + anchor 24 jam) — jejak waktu siapa menambah / melepas bertahap, dibaca otak dompet-arus`, rarity: 2, at: at0,
    });
    sumberLangka.push({
      nama: 'panggung multi-exchange (8 jalur lintas venue)', jenis: 'TERANG', status: panggung.hidup > 0 ? 'HIDUP' : 'MATI', ms: 0,
      hasil: panggung.vonis, rarity: 2, at: at0,
    });

    const hargaKini = cRes.data.length ? cRes.data[cRes.data.length - 1].c : null;
    const walletsRaw = (dompetRaw?.wallets ?? []).map((w) => ({ ...w, netTransferTerlihat: { masuk: w.netTransferTerlihat?.masuk ?? 0, keluar: w.netTransferTerlihat?.keluar ?? 0 } }));

    // OTAK ARUS (v5): ledger hidup → siapa menambah / melepas bertahap — tidak lagi kabur
    const arus = hitungArus(
      bacaRiwayatArus(),
      walletsRaw.map((w) => ({ alamat: w.alamat, alamatPendek: w.alamatPendek ?? `${w.alamat.slice(0, 8)}…${w.alamat.slice(-6)}`, jenis: w.jenis, holding: w.holding })),
      dompetRaw?.supplyToken ?? 0,
      dompetRaw?.volume24j ?? null,
    );

    const payload = hitungRoso({
      candles: cRes.data,
      hargaKini,
      derivatif: dRes.deriv,
      oiSeries: dRes.oiSeries,
      dompet: walletsRaw,
      supplyToken: dompetRaw?.supplyToken ?? 0,
      volume24j: dompetRaw?.volume24j ?? null,
      sumberLangka,
      arus,
      panggung,
    });
    if (!cRes.data.length) {
      payload.mode = 'DEGRADED';
      payload.modeTeks = 'candle tak terbaca dari venue maupun cache — radar bicara dari dompet on-chain & probe saja; yang buta dinyatakan';
    }

    // snapshot disk — wasiat data: bila semua sumber mati besok, radar tetap punya kesan terakhir
    try {
      fs.mkdirSync('/home/z/my-project/db/elsa/radar-roso', { recursive: true });
      fs.writeFileSync(F_SNAP, JSON.stringify({ at: payload.at, payload }, null, 1));
    } catch { /* abai */ }

    cacheTTL.set('roso', { at: Date.now(), val: payload });
    return NextResponse.json(payload);
  } catch (e) {
    // ANTI-MATI total: semua sumber tumbang — sajikan snapshot usang apa adanya
    const snap = bacaJson<{ payload: RosoData }>(F_SNAP);
    if (snap?.payload) {
      const umurMnt = Math.round((Date.now() - new Date(snap.payload.at).getTime()) / 60000);
      const degradasi: RosoData = {
        ...snap.payload,
        mode: 'DEGRADED',
        modeTeks: `snapshot usang ${umurMnt} menit — sumber hidup menolak (${e instanceof Error ? e.message.slice(0, 60) : 'gagal'}); radar tetap bicara dari wasiat datanya, tidak bisu (hukum 36)`,
      };
      // panggung punya snapshot sendiri — angkat bacaan terakhirnya bila lebih baru
      const pg = panggungUsang();
      if (pg) degradasi.panggung = pg;
      return NextResponse.json(degradasi);
    }
    return NextResponse.json({ error: 'radar-roso gagal dan belum punya snapshot' }, { status: 503 });
  }
}
