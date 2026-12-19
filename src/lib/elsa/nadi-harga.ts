// ============================================================
// MICAPROFITA-ELSA · NADI HARGA (nadi-harga-v1, hukum 43)
// "Bergantung pada satu exchange = berbahaya. Multi-sumber wajib."
//
// Fungsi denyut: harga ELSA digali dari BANYAK venue SERENTAK dengan
// batas waktu pendek (4 dtk) dan cache denyut 2.5 dtk — dibuat khusus
// untuk tampilan yang BERDENYUT (poll 2-3 dtk dari tab Radar Roso,
// Lapisan Koinmu, dan Bissbol Arena) tanpa menabrak venue.
//
// ATURAN KEMURNIAN (hukum 22/28):
//   · semua angka dari jawaban venue NYATA — nol angka karangan;
//   · venue ditolak = status MATI, dilaporkan, bukan disembunyikan;
//   · SEMUA venue menolak = status GELAP + median NULL — radar tidak
//     berpura-pura harga hidup (anti-mati, dilabel jujur).
// ============================================================

export type VenueNadi = {
  venue: string;
  jenis: 'SPOT' | 'FUTURES';
  status: 'HIDUP' | 'MATI';
  harga: number | null;
  funding: number | null;
  ms: number;
  catatan: string;
};

export type NadiHarga = {
  at: string;
  koin: 'ELSA';
  status: 'HIDUP' | 'GELAP';
  median: number | null;
  min: number | null;
  max: number | null;
  divergensiPct: number | null;
  hidup: number;
  mati: number;
  venues: VenueNadi[];
  sumberTeks: string;
};

// cache denyut dalam-modul + dedupe in-flight (banyak poller, satu gali)
let cache: { at: number; val: NadiHarga } | null = null;
let berjalan: Promise<NadiHarga> | null = null;
const TTL_MS = 2500;
const BATAS_MS = 4500;

async function ambilJson(url: string, pilih: (j: unknown) => { harga: number | null; funding: number | null; catatan: string }): Promise<VenueNadi> {
  const t0 = Date.now();
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(BATAS_MS), cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = (await r.json()) as unknown;
    const { harga, funding, catatan } = pilih(j);
    if (harga == null || !(harga > 0)) throw new Error('harga kosong dari jawaban venue');
    return { venue: '', jenis: 'SPOT', status: 'HIDUP', harga, funding, ms: Date.now() - t0, catatan };
  } catch (e) {
    return { venue: '', jenis: 'SPOT', status: 'MATI', harga: null, funding: null, ms: Date.now() - t0, catatan: `ditolak: ${e instanceof Error ? e.message.slice(0, 60) : 'gagal'}` };
  }
}

// ---- gali denyut: 7 jalur lintas venue, semuanya paralel ----
async function galiDenyut(): Promise<NadiHarga> {
  const at0 = new Date().toISOString();
  const [bSpot, bLin, gSpot, gFut, mSpot, bgtFut, bx] = await Promise.all([
    ambilJson('https://api.bybit.com/v5/market/tickers?category=spot&symbol=ELSAUSDT', (j) => {
      const k = j as { result?: { list?: { lastPrice?: string }[] } };
      return { harga: parseFloat(k?.result?.list?.[0]?.lastPrice ?? '0') || null, funding: null, catatan: 'ticker spot venue' };
    }),
    ambilJson('https://api.bybit.com/v5/market/tickers?category=linear&symbol=ELSAUSDT', (j) => {
      const k = j as { result?: { list?: { lastPrice?: string; fundingRate?: string }[] } };
      const l = k?.result?.list?.[0];
      return { harga: parseFloat(l?.lastPrice ?? '0') || null, funding: l?.fundingRate != null ? parseFloat(l.fundingRate) : null, catatan: 'ticker linear perp + fundingRate venue' };
    }),
    ambilJson('https://api.gateio.ws/api/v4/spot/tickers?currency_pair=ELSA_USDT', (j) => {
      const k = j as { last?: string }[];
      return { harga: parseFloat(Array.isArray(k) ? k[0]?.last ?? '0' : '0') || null, funding: null, catatan: 'ticker spot venue' };
    }),
    ambilJson('https://api.gateio.ws/api/v4/futures/usdt/contracts/ELSA_USDT', (j) => {
      const k = j as { mark_price?: string; funding_rate?: string };
      return { harga: parseFloat(k?.mark_price ?? '0') || null, funding: k?.funding_rate != null ? parseFloat(k.funding_rate) : null, catatan: 'mark price perp + funding_rate venue' };
    }),
    ambilJson('https://api.mexc.com/api/v3/ticker/price?symbol=ELSAUSDT', (j) => {
      const k = j as { price?: string };
      return { harga: parseFloat(k?.price ?? '0') || null, funding: null, catatan: 'ticker spot venue' };
    }),
    ambilJson('https://api.bitget.com/api/v2/mix/market/ticker?symbol=ELSAUSDT&productType=USDT-FUTURES', (j) => {
      const k = j as { data?: { lastPr?: string; fundingRate?: string }[] };
      const d = k?.data?.[0];
      return { harga: parseFloat(d?.lastPr ?? '0') || null, funding: d?.fundingRate != null ? parseFloat(d.fundingRate) : null, catatan: 'ticker perp mix + fundingRate venue' };
    }),
    ambilJson('https://open-api.bingx.com/openApi/swap/v2/quote/premiumIndex?symbol=ELSA-USDT', (j) => {
      const k = j as { data?: { markPrice?: string; lastFundingRate?: string } };
      return { harga: parseFloat(k?.data?.markPrice ?? '0') || null, funding: k?.data?.lastFundingRate != null ? parseFloat(k.data.lastFundingRate) : null, catatan: 'mark price perp + funding venue' };
    }),
  ]);

  const venues: VenueNadi[] = [
    { ...bSpot, venue: 'bybit', jenis: 'SPOT' },
    { ...bLin, venue: 'bybit', jenis: 'FUTURES' },
    { ...gSpot, venue: 'gate', jenis: 'SPOT' },
    { ...gFut, venue: 'gate', jenis: 'FUTURES' },
    { ...mSpot, venue: 'mexc', jenis: 'SPOT' },
    { ...bgtFut, venue: 'bitget', jenis: 'FUTURES' },
    { ...bx, venue: 'bingx', jenis: 'FUTURES' },
  ];

  const hidupList = venues.filter((v) => v.status === 'HIDUP' && v.harga != null).map((v) => v.harga as number).sort((a, b) => a - b);
  const median = hidupList.length ? hidupList[Math.floor(hidupList.length / 2)] : null;
  const min = hidupList.length ? hidupList[0] : null;
  const max = hidupList.length ? hidupList[hidupList.length - 1] : null;
  const divergensiPct = hidupList.length >= 2 && median ? ((max as number) - (min as number)) / median * 100 : null;
  const hidup = hidupList.length;
  const mati = venues.length - hidup;
  const status: NadiHarga['status'] = hidup > 0 ? 'HIDUP' : 'GELAP';
  const sumberTeks = hidup > 0
    ? `${hidup} venue hidup · median $${median?.toFixed(5)} · rentang $${min?.toFixed(5)}–$${max?.toFixed(5)} · divergensi ${divergensiPct != null ? divergensiPct.toFixed(2) + '%' : '—'}` + (mati > 0 ? ` · ${mati} venue MATI dilaporkan` : '')
    : 'SEMUA PANGGUNG MENOLAK — denyut GELAP jujur, radar tidak mengarang harga (anti-mati)';

  return { at: at0, koin: 'ELSA', status, median, min, max, divergensiPct, hidup, mati, venues, sumberTeks };
}

// denyut(): selalu segar ≤2.5 dtk — dedupe in-flight supaya banyak poller
// tidak menggandakan galian ke venue (ramah venue, jujur pada layar)
export async function denyutHarga(): Promise<NadiHarga> {
  const kini = Date.now();
  if (cache && kini - cache.at < TTL_MS) return cache.val;
  if (berjalan) return berjalan;
  berjalan = galiDenyut()
    .then((val) => {
      cache = { at: Date.now(), val };
      return val;
    })
    .finally(() => {
      berjalan = null;
    });
  return berjalan;
}
