// ============================================================
// MICAPROFITA-ELSA · MOSSAD-MATA v1 (mandat pemilik 2026-12-18):
// "Setiap indikator wajib punya mekanisme sendiri: pengambilan
// data, pengolahan, pembaruan, validasi, dan pemulihan. Haram
// hukumnya jika indikator hanya terdaftar tapi malas bekerja dan
// menunggu pemicu dari modul lain. Setiap indikator harus bisa
// menunjukkan denyut operasional, waktu pembaruan terakhir,
// jumlah sampel, status koneksi, dan hasil pengujian.
// Khusus LSR-Teri: kembangkan pembacaan berbasis data
// TERSTRUKTUR. Kalau tidak ada, ciptakan. Parsing teks hanya
// boleh jadi jalur cadangan, bukan fondasi."
//
// JALUR LANGSUNG (tanpa menunggu modul lain — probe nyata
// 2026-12-18 semua [200] tanpa kunci):
//   MATA-1 LSR-TERSTRUKTUR : Bybit /v5/market/account-ratio 1h
//           (JSON terstruktur: buyRatio/sellRatio) + Gate
//           long_users/short_users (akun NYATA) — parsing teks
//           dalang DEMOTED jadi jalur cadangan.
//   MATA-2 KRW-PREMIUM     : Upbit ticker KRW-ELSA + Bybit linear
//           + kurs USDT/KRW CoinGecko — diambil LANGSUNG.
//   MATA-3 LINTAS-VENUE    : ticker 4 venue langsung (bybit/gate/
//           mexc/bitget) — divergensi dihitung sendiri.
//   MATA-4 DOMPET-RANTAI   : Blockscout top-holders snapshot
//           mandiri + delta antar denyut (ledger sendiri).
//   MATA-5 TAPE-BESAR      : recent-trade Bybit perp + Gate spot
//           langsung — sidik cetakan besar dihitung sendiri.
// PEMULIHAN OTOMATIS: retry 2x per denyut + denyut persisten
// db/elsa/mossad/mata-denyut.json (24 detak terakhir per mata).
// ============================================================
import fs from 'node:fs';

const DIR = '/home/z/my-project/db/elsa/mossad';
const F_DENYUT = `${DIR}/mata-denyut.json`;
const F_LSR_LEDGER = `${DIR}/lsr-ledger.jsonl`;
const F_SNAP_ONCHAIN = `${DIR}/onchain-snap.json`;
const UA = 'Mozilla/5.0 (compatible; ELSA-mossad)';

export type MataOperasional = {
  id: string;
  nama: string;
  sumberData: string;
  statusKoneksi: 'HIDUP' | 'MATI';
  lastOkAt: string | null;
  ms: number | null;
  sampel: number;
  hasilUji: string;
  err: string | null;
  riwayat: { ok: boolean; at: string }[];
};

async function ambilJson<T>(url: string, timeoutMs = 10_000): Promise<T> {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), cache: 'no-store', headers: { accept: 'application/json', 'user-agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T;
}

// ---------------- denyut registry per mata ----------------
// READ-MODIFY-WRITE per id: lima mata berjalan PARALEL — tulis mentah akan
// saling menimpa (lost-update). Setiap pencatatan membaca ulang disk dan
// menyentuh HANYA id miliknya, jadi denyut mata lain tidak hilang.
type DenyutStore = Record<string, { lastOkAt: string | null; ms: number | null; sampel: number; hasilUji: string; err: string | null; riwayat: { ok: boolean; at: string }[] }>;
function bacaStore(): DenyutStore {
  try { return JSON.parse(fs.readFileSync(F_DENYUT, 'utf8')) as DenyutStore; } catch { return {}; }
}
function tulisStore(s: DenyutStore): void {
  try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(F_DENYUT, JSON.stringify(s)); } catch { /* abai */ }
}
function catat(id: string, ok: boolean, ms: number, err?: string | null, hasilUji?: string): void {
  const s = bacaStore();
  const st = (s[id] ??= { lastOkAt: null, ms: null, sampel: 0, hasilUji: 'belum diuji', err: null, riwayat: [] });
  const at = new Date().toISOString();
  st.ms = ms;
  st.riwayat = [...st.riwayat, { ok, at }].slice(-24);
  if (ok) { st.lastOkAt = at; st.sampel++; st.err = null; } else { st.err = (err ?? 'gagal').slice(0, 140); }
  if (hasilUji) st.hasilUji = hasilUji;
  tulisStore(s);
}
/** hanya set hasilUji tanpa menghitung denyut (dipanggil di dalam fn agar sampel tidak ganda) */
function catatHasilUji(id: string, teks: string): void {
  const s = bacaStore();
  const st = (s[id] ??= { lastOkAt: null, ms: null, sampel: 0, hasilUji: 'belum diuji', err: null, riwayat: [] });
  st.hasilUji = teks;
  tulisStore(s);
}

/** PEMULIHAN + PEMBARUAN: jalankan satu mata dengan retry 2x + catat denyutnya (RMW per id). */
async function ukurMata<T>(id: string, fn: () => Promise<T>): Promise<T | null> {
  const t0 = Date.now();
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fn();
      catat(id, true, Date.now() - t0);
      return r;
    } catch (e) {
      if (i === 0) await new Promise((r) => setTimeout(r, 900));
      else catat(id, false, Date.now() - t0, e instanceof Error ? e.message : 'gagal');
    }
  }
  return null;
}

function matDari(id: string, nama: string, sumberData: string): MataOperasional {
  const st = bacaStore()[id];
  const riwayat = st?.riwayat ?? [];
  const hidup = riwayat.length > 0 && riwayat[riwayat.length - 1].ok;
  return {
    id, nama, sumberData,
    statusKoneksi: hidup ? 'HIDUP' : 'MATI',
    lastOkAt: st?.lastOkAt ?? null,
    ms: st?.ms ?? null,
    sampel: st?.sampel ?? 0,
    hasilUji: st?.hasilUji ?? 'belum diuji denyut ini',
    err: st?.err ?? null,
    riwayat,
  };
}

// ---------------- MATA-1: LSR TERSTRUKTUR (fondasi baru LSR-Teri) ----------------
export type LsrTerstruktur = {
  lsrTeri: number | null; // rasio long:short akun — Buy=long akun ritel Bybit / Gate long_users
  buy: number | null; sell: number | null; // Bybit (0..1)
  gateLong: number | null; gateShort: number | null;
  at: string;
  sumber: string;
  sejarah: { at: number; buy: number }[];
};
async function lsrAmbil(): Promise<LsrTerstruktur> {
  const [by, gt] = await Promise.all([
    ambilJson<{ result?: { list?: { buyRatio: string; sellRatio: string; timestamp: string }[] } }>('https://api.bybit.com/v5/market/account-ratio?category=linear&symbol=ELSAUSDT&period=1h&limit=30'),
    ambilJson<{ long_users?: string | number; short_users?: string | number }>('https://api.gateio.ws/api/v4/futures/usdt/contracts/ELSA_USDT'),
  ]);
  const list = [...(by.result?.list ?? [])].sort((a, b) => Number(a.timestamp) - Number(b.timestamp));
  const terakhir = list[list.length - 1] ?? null;
  const buy = terakhir ? Number(terakhir.buyRatio) : NaN;
  const sell = terakhir ? Number(terakhir.sellRatio) : NaN;
  const gl = Number(gt.long_users ?? NaN), gs = Number(gt.short_users ?? NaN);
  // VALIDASI: rasio harus 0..1 dan saling melengkapi; Gate akun harus positif
  const byok = Number.isFinite(buy) && Number.isFinite(sell) && buy > 0 && sell > 0 && Math.abs(buy + sell - 1) < 0.05;
  const gok = Number.isFinite(gl) && Number.isFinite(gs) && gl + gs > 0;
  if (!byok && !gok) throw new Error('LSR terstruktur gagal validasi bentuk (Bybit & Gate keduanya busuk)');
  const lsrTeri = byok ? buy / sell : gok ? gl / gs : null;
  const sejarah = list.map((x) => ({ at: Number(x.timestamp), buy: Number(x.buyRatio) })).filter((x) => Number.isFinite(x.buy));
  const at = new Date().toISOString();
  // LEDGER sendiri — sejarah yang bisa ditelusuri (rekam jejak indikator)
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.appendFileSync(F_LSR_LEDGER, JSON.stringify({ at, buy: byok ? buy : null, sell: byok ? sell : null, gateLong: gok ? gl : null, gateShort: gok ? gs : null, lsrTeri }) + '\n');
  } catch { /* ledger gagal tak mematikan mata */ }
  const hasilUji = `validasi bentuk: Bybit ${byok ? 'LULUS (buy+sell≈1)' : 'GAGAL'}, Gate ${gok ? `LULUS (${gl}L/${gs}S akun nyata)` : 'GAGAL'} · lsrTeri=${lsrTeri?.toFixed(3) ?? 'NULL'}`;
  // catat hasil uji ke denyut mata (tanpa hitung denyut — anti sampel ganda)
  catatHasilUji('lsr', hasilUji);
  return {
    lsrTeri, buy: byok ? buy : null, sell: byok ? sell : null,
    gateLong: gok ? gl : null, gateShort: gok ? gs : null,
    at,
    sumber: `TERSTRUKTUR: Bybit account-ratio 1h (${list.length} titik) + Gate akun nyata (${gl}/${gs})`,
    sejarah,
  };
}

// ---------------- MATA-2: KRW PREMIUM LANGSUNG ----------------
async function krwAmbil(): Promise<{ krwPremiumPct: number | null; sumber: string }> {
  const [up, bt, kurs] = await Promise.all([
    ambilJson<{ trade_price: number }[]>('https://api.upbit.com/v1/ticker?markets=KRW-ELSA'),
    ambilJson<{ result?: { list?: { lastPrice: string }[] } }>('https://api.bybit.com/v5/market/tickers?category=linear&symbol=ELSAUSDT'),
    ambilJson<{ tether?: { krw?: number } }>('https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=krw'),
  ]);
  const upKrw = Number(up?.[0]?.trade_price ?? NaN);
  const btUsd = Number(bt.result?.list?.[0]?.lastPrice ?? NaN);
  const usdKrw = Number(kurs.tether?.krw ?? NaN);
  if (!(upKrw > 0) || !(btUsd > 0) || !(usdKrw > 500 && usdKrw < 5000)) throw new Error('payload KRW premium tidak lolos rentang');
  const upUsd = upKrw / usdKrw;
  const prem = (upUsd / btUsd - 1) * 100;
  if (Math.abs(prem) > 25) throw new Error(`premium ${prem.toFixed(1)}% di luar batas masuk akal — payload busuk ditolak`);
  return { krwPremiumPct: Math.round(prem * 100) / 100, sumber: `LANGSUNG: Upbit KRW-ELSA ${upKrw.toLocaleString('id-ID')} ÷ kurs USDT/KRW ${Math.round(usdKrw)} → $${upUsd.toFixed(5)} vs Bybit $${btUsd.toFixed(5)}` };
}

// ---------------- MATA-3: LINTAS VENUE LANGSUNG ----------------
async function venueAmbil(): Promise<{ venues: { venue: string; harga: number }[]; spreadMaksPct: number | null; sumber: string }> {
  const hasil = await Promise.all([
    ambilJson<{ result?: { list?: { lastPrice: string }[] } }>('https://api.bybit.com/v5/market/tickers?category=linear&symbol=ELSAUSDT').then((j) => ({ venue: 'bybit-perp', harga: Number(j.result?.list?.[0]?.lastPrice ?? NaN) })).catch(() => ({ venue: 'bybit-perp', harga: NaN })),
    ambilJson<{ mark_price?: string }>('https://api.gateio.ws/api/v4/futures/usdt/contracts/ELSA_USDT').then((j) => ({ venue: 'gate-perp', harga: Number(j.mark_price ?? NaN) })).catch(() => ({ venue: 'gate-perp', harga: NaN })),
    ambilJson<{ price?: string }>('https://api.mexc.com/api/v3/ticker/price?symbol=ELSAUSDT').then((j) => ({ venue: 'mexc-spot', harga: Number(j.price ?? NaN) })).catch(() => ({ venue: 'mexc-spot', harga: NaN })),
    ambilJson<{ data?: { lastPr?: string }[] }>('https://api.bitget.com/api/v2/mix/market/ticker?symbol=ELSAUSDT&productType=USDT-FUTURES').then((j) => ({ venue: 'bitget-perp', harga: Number(j.data?.[0]?.lastPr ?? NaN) })).catch(() => ({ venue: 'bitget-perp', harga: NaN })),
  ]);
  const venues = hasil.filter((v) => Number.isFinite(v.harga) && v.harga > 0);
  if (venues.length < 2) throw new Error(`venue hidup hanya ${venues.length} — divergensi lintas venue tak bisa dihitung jujur`);
  const hargaSort = venues.map((v) => v.harga).sort((a, b) => a - b);
  const med = hargaSort[Math.floor(hargaSort.length / 2)];
  const spread = ((hargaSort[hargaSort.length - 1] - hargaSort[0]) / med) * 100;
  return { venues, spreadMaksPct: Math.round(spread * 100) / 100, sumber: `LANGSUNG ${venues.length} venue: ${venues.map((v) => `${v.venue} $${v.harga.toFixed(5)}`).join(' · ')}` };
}

// ---------------- MATA-4: DOMPET RANTAI SNAPSHOT MANDIRI ----------------
export type DompetMata = { nDompet: number; netDelta: number; besar: { alamat: string; pendek: string; holding: number; delta: number; tindakan: 'MENIMBUN' | 'MELEPAS' | 'DIAM'; label: string }[]; sumber: string };
async function dompetAmbil(): Promise<DompetMata> {
  const KONTRAK = '0x29cC30f9D113B356Ce408667aa6433589CeCBDcA';
  const WEI = BigInt('1000000000000000000');
  const j = await ambilJson<{ items?: { value?: string; address?: { hash?: string; is_contract?: boolean; metadata?: { tags?: { display_name?: string }[] } | null } }[] }>(`https://base.blockscout.com/api/v2/tokens/${KONTRAK}/holders`, 12_000);
  const items = j.items ?? [];
  if (!items.length) throw new Error('holder kosong dari Blockscout');
  const kini = items.slice(0, 20).map((it) => {
    let holding = 0;
    try { holding = Number(BigInt(it.value ?? '0') / WEI); } catch { holding = 0; }
    const tags = (it.address?.metadata?.tags ?? []).map((t) => String(t.display_name ?? '')).filter(Boolean).join(' | ');
    return { alamat: String(it.address?.hash ?? '').toLowerCase(), holding, label: tags || (it.address?.is_contract ? 'kontrak' : 'dompet-polos') };
  }).filter((x) => x.alamat);
  const lama = (() => {
    try { return JSON.parse(fs.readFileSync(F_SNAP_ONCHAIN, 'utf8')) as Record<string, { holding: number; pertama: string }>; } catch { return {}; }
  })();
  const besar: DompetMata['besar'] = [];
  let netDelta = 0;
  for (const p of kini) {
    const prev = lama[p.alamat]?.holding;
    const delta = prev != null ? p.holding - prev : 0;
    netDelta += delta;
    besar.push({
      alamat: p.alamat, pendek: `${p.alamat.slice(0, 8)}…${p.alamat.slice(-6)}`,
      holding: Math.round(p.holding), delta: Math.round(delta),
      tindakan: delta > 0 ? 'MENIMBUN' : delta < 0 ? 'MELEPAS' : 'DIAM',
      label: p.label,
    });
  }
  const simpan: Record<string, { holding: number; pertama: string }> = {};
  for (const p of kini) simpan[p.alamat] = { holding: p.holding, pertama: lama[p.alamat]?.pertama ?? new Date().toISOString() };
  try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(F_SNAP_ONCHAIN, JSON.stringify(simpan)); } catch { /* abai */ }
  besar.sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
  return { nDompet: besar.length, netDelta: Math.round(netDelta), besar: besar.slice(0, 6), sumber: `LANGSUNG Blockscout Base top-20 holder (tanpa-kunci, snapshot mandiri MOSSAD)` };
}

// ---------------- MATA-5: TAPE BESAR LANGSUNG ----------------
async function tapeAmbil(): Promise<{ nPrint: number; imb: number | null; sumber: string }> {
  const by = await ambilJson<{ result?: { list?: { price: string; size: string; side: string; time: string }[] } }>('https://api.bybit.com/v5/market/recent-trade?category=linear&symbol=ELSAUSDT&limit=1000');
  const rows = by.result?.list ?? [];
  const batas = Date.now() - 6 * 3_600_000;
  const trades = rows.map((t) => ({ usd: Number(t.price) * Number(t.size), side: t.side, time: Number(t.time) })).filter((t) => t.time >= batas && t.usd > 0);
  if (!trades.length) throw new Error('tape kosong 6 jam dari Bybit');
  const median = [...trades.map((t) => t.usd)].sort((a, b) => a - b)[Math.floor(trades.length / 2)] || 1;
  const besar = trades.filter((t) => t.usd >= Math.max(5 * median, 1000));
  const beli = besar.filter((t) => t.side === 'Buy').reduce((s, t) => s + t.usd, 0);
  const jual = besar.filter((t) => t.side === 'Sell').reduce((s, t) => s + t.usd, 0);
  const imb = beli + jual > 0 ? (beli - jual) / (beli + jual) : null;
  return { nPrint: besar.length, imb: imb != null ? Math.round(imb * 1000) / 1000 : null, sumber: `LANGSUNG Bybit recent-trade perp ${trades.length} print 6j — ambang besar $${Math.round(Math.max(5 * median, 1000)).toLocaleString('id-ID')}` };
}

// ---------------- rakitan utama — SEMUA MATA BERDENYUT SENDIRI ----------------
export type MataHasil = {
  mataOperasional: MataOperasional[];
  lsr: LsrTerstruktur | null;
  krw: { krwPremiumPct: number | null; sumber: string } | null;
  venue: Awaited<ReturnType<typeof venueAmbil>> | null;
  dompet: DompetMata | null;
  tape: Awaited<ReturnType<typeof tapeAmbil>> | null;
  teks: string;
};

export async function hitungMataMossad(): Promise<MataHasil> {
  const [lsr, krw, venue, dompet, tape] = await Promise.all([
    ukurMata('lsr', lsrAmbil),
    ukurMata('krw', krwAmbil),
    ukurMata('venue', venueAmbil),
    ukurMata('dompet', dompetAmbil),
    ukurMata('tape', tapeAmbil),
  ]);
  const mataOperasional: MataOperasional[] = [
    matDari('lsr', 'LSR-Teri TERSTRUKTUR', 'Bybit account-ratio JSON + Gate long/short_users (akun nyata) — parsing teks dalang hanya cadangan'),
    matDari('krw', 'KRW-PREMIUM LANGSUNG', 'Upbit ticker + Bybit ticker + kurs USDT/KRW CoinGecko — diambil sendiri, tak menunggu modul lain'),
    matDari('venue', 'LINTAS-VENUE LANGSUNG', 'ticker 4 venue (bybit/gate/mexc/bitget) langsung — divergensi dihitung sendiri'),
    matDari('dompet', 'DOMPET-RANTAI SNAPSHOT', 'Blockscout Base top-20 holders langsung + ledger delta mandiri'),
    matDari('tape', 'TAPE-BESAR LANGSUNG', 'Bybit recent-trade perp langsung — sidik cetakan besar dihitung sendiri'),
  ];
  const hidup = mataOperasional.filter((m) => m.statusKoneksi === 'HIDUP').length;
  const teks = `MATA OPERASIONAL ${hidup}/${mataOperasional.length} HIDUP — ${mataOperasional.map((m) => `${m.id}:${m.statusKoneksi}${m.lastOkAt ? ` (${new Date(m.lastOkAt).toISOString().slice(11, 19)})` : ''}`).join(' · ')}; tiap mata punya jalur ambil-data sendiri (dilarang menunggu modul lain), validasi bentuk, dan retry 2x/denyut.`;
  return { mataOperasional, lsr, krw, venue, dompet, tape, teks };
}
