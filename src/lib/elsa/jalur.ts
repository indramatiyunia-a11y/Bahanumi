// ============================================================
// MICAPROFITA-ELSA · OTAK JALUR MASUK (jalur-v1) — KAITAN LANGSUNG
// Kemurnian v3 (pemilik 2026-12-15): "Apabila ada aset atau koin lain
// yang memiliki HUBUNGAN LANGSUNG dengan koin utama — terutama sebagai
// JALUR PEMBELIAN, SUMBER MASUK LIKUIDITAS, atau MEDIUM MANIPULASI —
// maka informasi itu WAJIB dikuasai sepenuhnya… Yang menolak melihat
// keterkaitan itu hanya akan menjadi pihak yang dimanfaatkan."
//
// Amunisi nyata ELSA (semua dari data hidup, nol karangan):
//   · LANDASAN  : ELSA/USDT di CEX (KuCoin, HTX, Bybit, Gate, MEXC, …)
//   · KUOT DEX  : ELSA/USDC pool Base (PancakeSwap V3/V4, Uniswap V3/V4)
//   · FIAT      : ELSA/KRW (Upbit), ELSA/USD (Coinbase), ELSA/THB (Bitkub)
// Setiap baris: harga hidup, normalisasi ke USDT, GAP vs median (koridor
// arbitrase = sumber masuk nyata), porsi volume, umur data per baris.
//
// HUKUM J1-J5 (kejujuran):
//   J1 nol kurs karangan — fiat tanpa kurs tersadap (THB) = normalisasi
//      NULL + kalimat jujur, bukan angka hiasan.
//   J2 kuot DEX tak teridentifikasi = ditulis ALAMAT, bukan dikarang nama.
//   J3 umur data jujur per baris (sumber penambang ~10 mnt + probe hidup).
//   J4 venue mati/absen = tidak muncul, bukan diisi ulang angka lama diam-diam.
//   J5 semuanya bermuara ke ELSA — di luar itu tidak boleh muncul (hukum 15).
// ============================================================
import fs from 'fs';
import path from 'path';

const ROOT = '/home/z/my-project';
const DIR_DB = `${process.env.ELSA_DB_DIR ?? `${ROOT}/db`}`;
const F_LIVE = `${DIR_DB}/elsa/aspek-pasar/exchange-live.json`;
const F_POOL = `${DIR_DB}/elsa/sadap/pool.json`;
const F_RANTAI = `${DIR_DB}/elsa/rantai/kondisi.json`;
const F_KRW = `${DIR_DB}/elsa_krw_rate.json`;
const DIR_JALUR = `${DIR_DB}/elsa/jalur`;
const F_TERAKHIR = `${DIR_JALUR}/kesan-terakhir.json`;

const TTL_MS = 60_000;
const memCache = new Map<string, { at: number; data: JalurMasukData }>();

// ---------------- tipe ----------------
export type BarisJalurMasuk = {
  pasangan: string;
  venue: string;
  jenis: 'CEX' | 'DEX';
  kategori: 'LANDASAN' | 'KUOT_DEX' | 'FIAT' | 'KUOT_ASING';
  peran: string;
  harga: number;
  hargaUsdt: number | null;
  gapPct: number | null;
  volUsd: number | null;
  porsiPct: number | null;
  umurDtk: number;
  sumber: string;
};
export type JalurMasukData = {
  at: string;
  simbol: string;
  hargaMedian: number | null;
  spreadPct: number | null;
  koridorTermurah: { venue: string; hargaUsdt: number } | null;
  koridorTermahal: { venue: string; hargaUsdt: number } | null;
  totalVolUsd: number | null;
  kuotDominan: string | null;
  inflowOnchain: { volUsd: number; nTransfer: number; windowJam: number } | null;
  jalur: BarisJalurMasuk[];
  kejujuran: string[];
  sumber: string;
  antiMati: boolean;
};

// ---------------- util ----------------
const r2 = (v: number) => Math.round(v * 100) / 100;
const r4 = (v: number) => Math.round(v * 10000) / 10000;
function bacaJson<T>(p: string): T | null {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')) as T; } catch { return null; }
}
function tulisAtomik(p: string, v: unknown): void {
  try {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    const tmp = `${p}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(v));
    fs.renameSync(tmp, p);
  } catch { /* persistensi gagal tidak boleh mematikan jalur */ }
}

async function probeTicker(venue: 'bybit' | 'gate' | 'mexc'): Promise<number | null> {
  const ac = new AbortController();
  const t = setTimeout(() => ac.abort(), 8000);
  try {
    if (venue === 'bybit') {
      const res = await fetch('https://api.bybit.com/v5/market/tickers?category=spot&symbol=ELSAUSDT', { cache: 'no-store', signal: ac.signal });
      const j = await res.json() as { result?: { list?: { lastPrice: string }[] } };
      const v = Number(j.result?.list?.[0]?.lastPrice);
      return Number.isFinite(v) && v > 0 ? v : null;
    }
    if (venue === 'gate') {
      const res = await fetch('https://api.gateio.ws/api/v4/spot/tickers?currency_pair=ELSA_USDT', { cache: 'no-store', signal: ac.signal });
      const j = await res.json() as { last?: string }[];
      const v = Number(j?.[0]?.last);
      return Number.isFinite(v) && v > 0 ? v : null;
    }
    const res = await fetch('https://api.mexc.com/api/v3/ticker?symbol=ELSAUSDT', { cache: 'no-store', signal: ac.signal });
    const j = await res.json() as { lastPrice?: string };
    const v = Number(j?.lastPrice);
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch { return null; }
  finally { clearTimeout(t); }
}

// ---------------- otak ----------------
export async function getJalur(): Promise<JalurMasukData> {
  const hit = memCache.get('ELSA');
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;

  const live = bacaJson<{ at: string; venues: { nama: string; jenis: string; pasangan: string; volUsd: number; harga: number; trust: number | null }[] }>(F_LIVE);
  const pool = bacaJson<{ alamat: string; dex: string; quote: string; pasangan: string; quoteAlamat: string; at: string }>(F_POOL);
  const rantai = bacaJson<{ at: string; hargaUsd: number; aliran?: { nTransfer: number; volUsd: number; windowJam: number } }>(F_RANTAI);
  const krw = bacaJson<{ at: number; rate: number }>(F_KRW);
  if (!live || !Array.isArray(live.venues) || live.venues.length === 0) {
    // anti-mati: last-good tetap diberikan dengan umur jujur
    const lg = bacaJson<JalurMasukData>(F_TERAKHIR);
    if (lg) { lg.antiMati = true; memCache.set('ELSA', { at: Date.now(), data: lg }); return lg; }
    throw new Error('jalur: sumber venue live belum ada — menunggu penambang aspek-pasar (nol angka karangan, J4)');
  }

  const umurLiveDtk = Math.max(0, Math.round((Date.now() - new Date(live.at).getTime()) / 1000));
  const quotePoolKecil = pool?.quoteAlamat?.toUpperCase().slice(0, 10) ?? '';

  // probe hidup venue yang terbukti terjangkau — kesegaran ≤60 dtk untuk 3 landasan utama
  const [pb, pg, pm] = await Promise.all([probeTicker('bybit'), probeTicker('gate'), probeTicker('mexc')]);

  const kursKrw = krw && Number.isFinite(krw.rate) && krw.rate > 0 ? krw.rate : null;
  const baris: BarisJalurMasuk[] = [];
  for (const v of live.venues) {
    const atas = v.pasangan.toUpperCase();
    // kuot identification — hanya yang BISA dibuktikan, bukan dikarang
    let pasangan: string;
    let kategori: BarisJalurMasuk['kategori'];
    let peran: string;
    if (atas.includes('/USDT')) { pasangan = 'ELSA/USDT'; kategori = 'LANDASAN'; peran = 'landasan kuot utama — pintu beli/jual ELSA volume terbesar'; }
    else if (atas.includes('/KRW')) { pasangan = 'ELSA/KRW'; kategori = 'FIAT'; peran = `jalur masuk fiat won Korea (Upbit) — arbiter premium/diskon lokal${kursKrw ? ' · dinormalisasi kurs ' + kursKrw + ' KRW/USD (tersadap)' : ''}`; }
    else if (atas.includes('/USD') && !atas.includes('USDT')) { pasangan = 'ELSA/USD'; kategori = 'FIAT'; peran = 'jalur masuk dolar fiat langsung (Coinbase) — pembacaan harga "tunai"'; }
    else if (atas.includes('/THB')) { pasangan = 'ELSA/THB'; kategori = 'FIAT'; peran = 'jalur masuk baht Thailand (Bitkub) — kurs THB belum tersadap, normalisasi jujur NULL (J1)'; }
    else if (atas.includes(quotePoolKecil) && quotePoolKecil) { pasangan = pool?.pasangan ?? 'ELSA/USDC'; kategori = 'KUOT_DEX'; peran = `kuot pool ${pool?.dex ?? 'DEX'} Base (${pool?.alamat?.slice(0, 10)}…) — pintu beli on-chain TANPA USDT (jalur di luar kebiasaan, wajib dikuasai)`; }
    else { pasangan = `ELSA/${v.pasangan.split('/')[1] ?? '?'}`; kategori = 'KUOT_ASING'; peran = 'kuot berani: alamat kuot tidak teridentifikasi — ditulis alamat, bukan dikarang nama (J2)'; }

    // harga: probe hidup dulu (≤60 dtk), kalau tidak ada → tick penambang dgn umur jujur
    let harga = v.harga;
    let umur = umurLiveDtk;
    let sumber = `tick coingecko via penambang aspek-pasar (${umurLiveDtk} dtk lalu)`;
    if (v.nama === 'Bybit' && pb) { harga = pb; umur = 0; sumber = 'ticker bybit langsung (hidup <60 dtk)'; }
    else if (v.nama === 'Gate' && pg) { harga = pg; umur = 0; sumber = 'ticker gate langsung (hidup <60 dtk)'; }
    else if (v.nama === 'MEXC' && pm) { harga = pm; umur = 0; sumber = 'ticker mexc langsung (hidup <60 dtk)'; }

    let hargaUsdt: number | null = null;
    if (kategori === 'LANDASAN' || kategori === 'KUOT_DEX') hargaUsdt = harga;
    else if (pasangan === 'ELSA/KRW' && kursKrw) hargaUsdt = harga / kursKrw;
    else if (pasangan === 'ELSA/USD') hargaUsdt = harga;
    // THB & KUOT_ASING: normalisasi NULL jujur (J1/J2)

    baris.push({
      pasangan, venue: v.nama, jenis: v.jenis === 'DEX' ? 'DEX' : 'CEX', kategori, peran,
      harga: r4(harga), hargaUsdt: hargaUsdt !== null ? r4(hargaUsdt) : null,
      gapPct: null, volUsd: Math.round(v.volUsd), porsiPct: null, umurDtk: umur, sumber,
    });
  }

  // median + gap + porsi — semua dari baris yang BISA dinormalisasi
  const valid = baris.filter((b) => b.hargaUsdt !== null) as (BarisJalurMasuk & { hargaUsdt: number })[];
  const terurut = valid.map((b) => b.hargaUsdt).sort((a, b) => a - b);
  const median = terurut.length ? terurut[Math.floor(terurut.length / 2)] : null;
  const totalVol = baris.reduce((s, b) => s + (b.volUsd ?? 0), 0) || null;
  for (const b of baris) {
    if (b.hargaUsdt !== null && median) b.gapPct = r2(((b.hargaUsdt - median) / median) * 100);
    b.porsiPct = totalVol && b.volUsd ? r2((b.volUsd / totalVol) * 100) : null;
  }
  const termurah = valid.length ? valid.reduce((m, b) => (b.hargaUsdt < m.hargaUsdt ? b : m)) : null;
  const termahal = valid.length ? valid.reduce((m, b) => (b.hargaUsdt > m.hargaUsdt ? b : m)) : null;
  const spread = median && termurah && termahal ? r2(((termahal.hargaUsdt - termurah.hargaUsdt) / median) * 100) : null;
  const kuotDominan = totalVol ? (baris.reduce((m, b) => ((b.volUsd ?? 0) > (m?.volUsd ?? -1) ? b : m))?.pasangan ?? null) : null;
  const inflow = rantai?.aliran ? { volUsd: rantai.aliran.volUsd, nTransfer: rantai.aliran.nTransfer, windowJam: rantai.aliran.windowJam } : null;

  const data: JalurMasukData = {
    at: new Date().toISOString(),
    simbol: 'ELSAUSDT',
    hargaMedian: median !== null ? r4(median) : null,
    spreadPct: spread,
    koridorTermurah: termurah ? { venue: termurah.venue, hargaUsdt: termurah.hargaUsdt } : null,
    koridorTermahal: termahal ? { venue: termahal.venue, hargaUsdt: termahal.hargaUsdt } : null,
    totalVolUsd: totalVol,
    kuotDominan,
    inflowOnchain: inflow,
    jalur: baris,
    kejujuran: [
      'KEMURNIAN v3 — semua baris di peta ini bermuara langsung ke ELSA: landasan beli (USDT), kuot pool on-chain (USDC Base), jalur masuk fiat (KRW/USD/THB). Tidak ada iklim koin lain di sini (hukum 15).',
      'J1 — kurs fiat hanya dipakai bila tersadap nyata: KRW ' + (kursKrw ? `${kursKrw} (tersadap, db/elsa_krw_rate.json)` : 'belum tersadap') + '; THB belum tersadap → normalisasi NULL, bukan angka hiasan.',
      'J2 — kuot DEX yang tidak bisa dibuktikan identitasnya ditulis ALAMAT (Fluxion 0x779d…) — nol karangan nama.',
      'J3 — umur data jujur per baris: probe hidup bybit/gate/mexc <60 dtk; baris lain dari penambang aspek-pasar tiap ~10 mnt (umur dicantumkan).',
      'J4 — venue yang absen dari sumber tidak diisi ulang angka lama; sumber mati → last-good ditandai antiMati=true.',
      'GAP ≠ perintah beli — gap antar venue adalah koridor sumber-masuk; eksekusinya tetap hakim otak arah (dua otak ditulis berdua).',
    ],
    sumber: `db/elsa/aspek-pasar/exchange-live.json (${live.venues.length} venue, umur ${umurLiveDtk} dtk) + probe hidup bybit/gate/mexc + db/elsa/sadap/pool.json + db/elsa/rantai/kondisi.json + db/elsa_krw_rate.json`,
    antiMati: false,
  };

  tulisAtomik(F_TERAKHIR, data);
  memCache.set('ELSA', { at: Date.now(), data });
  return data;
}
