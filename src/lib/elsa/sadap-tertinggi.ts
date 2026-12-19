// ============================================================
// MICAPROFITA-ELSA · SADAP TERTINGGI — pintu masuk sumber paling
// lebar yang bisa dijangkau (perintah mutlak pemilik 2026-12-13:
// "Semua saluran dibuka. Semua data disadap. GRAVITAS tidak boleh
// lagi menebak dari bukti yang tipis").
// ------------------------------------------------------------
// 6 KANAL · 45 SUMBER — SADAP v2 (perintah pemilik 2026-12-14: "kita perlu
// mencari lebih dalam atau bila perlu menciptakan sendiri... sumber exchange
// banyak... masuk DeFi/on-chain pun gak masalah, ambil atau sadapasi itu
// diizinkan") — semua dites hidup dari tubuh sistem:
//   A  ORDERBOOK MULTIVENUE (15 venue, kedalaman ±1%):
//      Bybit spot, Bybit linear, MEXC, Gate.io spot, Bitget perp,
//      BingX swap, Toobit, CoinEx, XT, HTX, LBank, KuCoin, Bitrue,
//      Poloniex, Gate.io perp (publik) — venue yang
//      menolak lingkungan ini dinyatakan BLOKIR jujur (503/403/429),
//      venue tak listing TIDAK_TERDAFTAR, bukan disimpan.
//   B  DERIVATIF FUNDING + OPEN INTEREST SEJARAH PANJANG:
//      Bybit funding history (paginasi 2 halaman ≈ 133 hari),
//      Bybit OI history 1h (paginasi 3 halaman ≈ 25 hari),
//      Bitget funding history, Bybit perp ticker, Gate.io perp
//      ticker PUBLIK (funding kini + OI + mark/index, tanpa kunci) —
//      Gate sejarah (butuh header Timestamp) + Coinalyze/CoinGlass
//      dinyatakan TERKUNCI-KEY jujur.
//   C  ON-CHAIN KOIN SENDIRI (Base):
//      DEXScreener (txns beli/jual 1h/6h/24h + likuidasi),
//      GeckoTerminal (pool likuidasi + volume), CoinGecko
//      (supply + mcap), Blockscout Base (transfers+holders),
//      Basescan/Etherscan-V2 bila ETHERSCAN_KEY ada, Base RPC
//      eth_call CIAPAN-SENDIRI (inventori pool DEX utama —
//      matematika harga/depth dihitung sendiri dari raw reserves)
//      — Moralis/Covalent/Bitquery/Nansen/Glassnode/Arkham
//      TERKUNCI-KEY diakui terang (kode siap, kunci gratis menyusul).
//   D  ARSIP BERITA DIGALI DALAM (8 saluran):
//      BLOG RESMI HeyElsa RSS (saluran resmi penerbit, semua item
//      dihitung), Google News RSS, Bing News RSS, GDELT DOC 2.0,
//      RSS outlet (Cointelegraph/Decrypt/AMBCrypto/
//      CryptoSlate/CoinEdition) disaring sebutan ELSA,
//      Reddit JSON, CryptoPanic bila CRYPTOPANIC_KEY ada.
//   E  MAKRO & STATISTIK PASAR ELSA (gerbang, bukan suara arah):
//      CoinGecko ELSA (mcap/rank/volume/Δ24h), Fear & Greed 8 hari,
//      perp ticker ELSA + funding ELSA sendiri (hukum kemurnian koin
//      2026-12-14: sumber koin lain dimusnahkan dari jaring sadap).
//   F  RUJUKAN HARGA LINTAS SUMBER (koreksi deviasi):
//      Bybit, MEXC, CoinGecko, CoinPaprika (search→ticker),
//      CryptoCompare bila CC_KEY ada.
// ------------------------------------------------------------
// FORMULA SENDIRI (deterministik, semua angka dari fetch nyata):
//   A  IDMV  — Imbang Daya Multivenue: log2(bidUsd/askUsd) berbobot
//              kedalaman ±1% per venue → arah NAIK ≥ +0.15 / TURUN ≤ −0.15.
//   B  CSI  — Carry-Squeeze Index: mean funding 7d + z-score kini +
//              ΔOI 24h/72h vs Δharga 24h → sisi padat yang rentan
//              ditutup paksa diadili dulu (squeeze), lalu kontinuitas.
//   C  ALIRAN-DK — rasio txn beli DEX 24h + Δlikuidasi + Δholder
//              (bila sumber holder hidup) → arah aliran koin nyata.
//   D  VELOSITAS — sebutan 24h vs garis dasar 7d + leksikon naik/turun
//              deterministik (daftar kata tercetak, nol hipnosis).
//   E  GERBANG REGIME — F&G <20 PANIK: suara NAIK ×0.7; >75 SERAKH:
//              suara TURUN ×0.7; funding ELSA ekstrem: suara ×0.9.
//   PANEN TOTAL — Σ w_k · arah · keyakinan · segar (paruh waktu per
//              kanal) / Σ w_k kanal hidup; |PANEN| ≥1.0 SINYAL KUAT,
//              ≥0.4 SINYAL LEMAH. Kanal <2 sumber hidup = BUKTI KURANG
//              dan DIBUANG dari suara (G1/G5) — bobot tak dipindahkan,
//              kekurangan ditulis terang.
// BUKU TANDA (G7 anti hitung ganda): overlap dengan sumber.ts/bybit.ts
//   dinyatakan di db/elsa/sadap/buku-tanda.json — GRAVITAS membaca
//   SADAP TERTINGGI sebagai SATU keluarga suara teraudit.
// ============================================================
import fs from 'fs';
import { berihKemurnian, berihKemurnianDeep } from './kemurnian';

const DIR_SADAP = '/home/z/my-project/db/elsa/sadap';
const F_PANEN = `${DIR_SADAP}/panen.json`;
const F_RIWAYAT = `${DIR_SADAP}/riwayat.jsonl`;
const F_TANDA = `${DIR_SADAP}/buku-tanda.json`;
const KONTRAK_BASE = '0x29cC30f9D113B356Ce408667aa6433589CeCBDcA';
const CAP_RIWAYAT = 800;
const CACHE_MS = 10 * 60 * 1000;   // panen ≤10 mnt dipakai ulang — jangan menggempur sumber
const PANEN_MAX_USIA = 6 * 60 * 60 * 1000; // >6 jam → LAYU, tak layak jadi suara

export type StatusSadap = 'HIDUP' | 'TIDAK_TERDAFTAR' | 'TERKUNCI-KEY' | 'BLOKIR' | 'MATI';
export type SumberSadap = {
  id: string; kanal: string; nama: string; status: StatusSadap;
  ms: number | null; lihat: string; gagal: string | null;
  angka: Record<string, number | null>;
};
export type KanalSadap = {
  kode: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  nama: string; arah: 'NAIK' | 'TURUN' | 'NETRAL'; keyakinan: number | null;
  sinyal: string; teks: string; nHidup: number; nTotal: number;
  buktiKurang: boolean; sumber: SumberSadap[];
};
export type PanenData = {
  at: string; durasiMs: number; jalan: 'API' | 'HEARTBEAT' | 'UJI';
  kanal: Record<string, KanalSadap>;
  gate: { regime: string; faktorNaik: number; faktorTurun: number; teks: string };
  panen: {
    arah: 'NAIK' | 'TURUN' | 'NETRAL'; keyakinan: number | null; nilai: number;
    vonis: string; bobot: string; buktiKurang: string[]; suaraSearah: number; suaraLawan: number;
  };
};

// ---------------- helper jaringan ----------------
const UA = 'Mozilla/5.0 (compatible; ELSA-SadapTertinggi/1.0; +https://koinmu)';
type Res = { ok: boolean; ms: number; data: unknown; teks: string; gagal: string | null };
async function ambil(url: string, timeoutMs = 9000, headers: Record<string, string> = {}, parseJson = true): Promise<Res> {
  const t0 = Date.now();
  const ac = new AbortController();
  const tmr = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const r = await fetch(url, { signal: ac.signal, headers: { 'User-Agent': UA, ...headers } });
    const teks = await r.text();
    const ms = Date.now() - t0;
    if (!r.ok) return { ok: false, ms, data: null, teks: teks.slice(0, 200), gagal: `HTTP ${r.status}` };
    if (!parseJson) return { ok: true, ms, data: teks, teks, gagal: null };
    try {
      const data: unknown = JSON.parse(teks);
      return { ok: true, ms, data, teks, gagal: null };
    } catch {
      return { ok: false, ms, data: null, teks: teks.slice(0, 200), gagal: 'respons bukan JSON' };
    }
  } catch (e) {
    return { ok: false, ms: Date.now() - t0, data: null, teks: '', gagal: e instanceof Error ? e.message : 'jaringan gagal' };
  } finally { clearTimeout(tmr); }
}
const R = (v: unknown): Record<string, unknown> => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const RA = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const N = (v: unknown): number | null => {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim() !== '') { const n = Number(v); return Number.isFinite(n) ? n : null; }
  return null;
};
const clip = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
function bacaUp<T>(file: string, def: T): T {
  try { if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, 'utf8')) as T; } catch { /* jujur: pakai def */ }
  return def;
}
// RSS sederhana — item: title + pubDate + link (tanpa pustaka, deterministik)
type ItemBerita = { judul: string; waktu: number | null; sumber: string };
function parseRss(xml: string, sumber: string): ItemBerita[] {
  const items: ItemBerita[] = [];
  const bloks = xml.match(/<item>[\s\S]*?<\/item>/g) ?? [];
  for (const b of bloks.slice(0, 30)) {
    const judul = (b.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/) ?? [])[1] ?? '';
    const pub = (b.match(/<pubDate>([\s\S]*?)<\/pubDate>/) ?? [])[1] ?? '';
    const t = pub ? Date.parse(pub) : NaN;
    if (judul) items.push({ judul: judul.replace(/\s+/g, ' ').trim(), waktu: Number.isFinite(t) ? t : null, sumber });
  }
  return items;
}

// ============================================================
// KANAL A — ORDERBOOK MULTIVENUE (15 venue)
// ============================================================
type Depth = { bidUsd: number; askUsd: number; spreadPct: number; mid: number };
function susunLevel(b: unknown[][] | undefined, a: unknown[][] | undefined): Depth | null {
  const bids = RA(b).map((x) => [N(RA(x)[0]) ?? 0, N(RA(x)[1]) ?? 0] as const).filter(([p, q]) => p > 0 && q > 0);
  const asks = RA(a).map((x) => [N(RA(x)[0]) ?? 0, N(RA(x)[1]) ?? 0] as const).filter(([p, q]) => p > 0 && q > 0);
  if (!bids.length || !asks.length) return null;
  const mid = (bids[0][0] + asks[0][0]) / 2;
  if (mid <= 0) return null;
  const lo = mid * 0.99, hi = mid * 1.01;
  const bidUsd = bids.filter(([p]) => p >= lo).reduce((s, [p, q]) => s + p * q, 0);
  const askUsd = asks.filter(([p]) => p <= hi).reduce((s, [p, q]) => s + p * q, 0);
  if (bidUsd <= 0 && askUsd <= 0) return null;
  return { bidUsd, askUsd, spreadPct: ((asks[0][0] - bids[0][0]) / mid) * 100, mid };
}
function pasangDatar(v: unknown[]): unknown[][] { // Poloniex: [p,q,p,q,...] → [[p,q],...]
  const out: unknown[][] = [];
  for (let i = 0; i + 1 < v.length; i += 2) out.push([v[i], v[i + 1]]);
  return out;
}
// eth_call langsung ke RPC Base — CIAPAN-SENDIRI (tanpa pihak ketiga data):
async function ethCall(rpc: string, to: string, data: string, timeoutMs = 9000): Promise<{ ok: boolean; hasil: string | null; gagal: string | null; ms: number }> {
  const t0 = Date.now();
  const ac = new AbortController();
  const tmr = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const r = await fetch(rpc, { signal: ac.signal, method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'eth_call', params: [{ to, data }, 'latest'] }) });
    const j = R(await r.json());
    const res = j.result;
    const hasil = typeof res === 'string' && res.startsWith('0x') ? res : null;
    return { ok: hasil !== null, hasil, gagal: hasil !== null ? null : String(JSON.stringify(j.error ?? 'tanpa hasil')).slice(0, 80), ms: Date.now() - t0 };
  } catch (e) {
    return { ok: false, hasil: null, gagal: e instanceof Error ? e.message : 'rpc gagal', ms: Date.now() - t0 };
  } finally { clearTimeout(tmr); }
}
const hexNum = (h: string | null): number | null => {
  // hex → Number tanpa BigInt (target proyek <ES2020): presisi dijaga pecah
  // per 12 digit hex (48 bit persis); galat sisa ≤2^-48 relatif — aman utk
  // tampilan inventori/depth (pembulatan integer, bukan akuntansi satuan)
  if (!h || !h.startsWith('0x')) return null;
  const body = h.slice(2);
  if (!/^[0-9a-fA-F]+$/.test(body) || body === '') return null;
  if (body.length <= 12) return parseInt(body, 16);
  const kiri = parseInt(body.slice(0, body.length - 12), 16);
  const kanan = parseInt(body.slice(-12), 16);
  return kiri * 281474976710656 + kanan; // ×16^12
};
type VenueSpec = { id: string; nama: string; f: () => Promise<Res>; ekstrak: (d: unknown) => Depth | null; statusKhusus?: (d: unknown) => StatusSadap };
const VENUES: VenueSpec[] = [
  { id: 'A1', nama: 'Bybit spot', f: () => ambil('https://api.bybit.com/v5/market/orderbook?category=spot&symbol=ELSAUSDT&limit=50'), ekstrak: (d) => { const r = R(R(d).result); return susunLevel(RA(r.b) as unknown[][], RA(r.a) as unknown[][]); } },
  { id: 'A2', nama: 'Bybit perp linear', f: () => ambil('https://api.bybit.com/v5/market/orderbook?category=linear&symbol=ELSAUSDT&limit=50'), ekstrak: (d) => { const r = R(R(d).result); return susunLevel(RA(r.b) as unknown[][], RA(r.a) as unknown[][]); } },
  { id: 'A3', nama: 'MEXC spot', f: () => ambil('https://api.mexc.com/api/v3/depth?symbol=ELSAUSDT&limit=50'), ekstrak: (d) => susunLevel(RA(R(d).bids) as unknown[][], RA(R(d).asks) as unknown[][]) },
  { id: 'A4', nama: 'Gate.io spot', f: () => ambil('https://api.gateio.ws/api/v4/spot/order_book?currency_pair=ELSA_USDT&limit=50'), ekstrak: (d) => susunLevel(RA(R(d).bids) as unknown[][], RA(R(d).asks) as unknown[][]) },
  { id: 'A5', nama: 'BingX swap', f: () => ambil('https://open-api.bingx.com/openApi/swap/v2/quote/depth?symbol=ELSA-USDT&limit=50'), ekstrak: (d) => { const r = R(R(d).data); return susunLevel(RA(r.bids) as unknown[][], RA(r.asks) as unknown[][]); } },
  { id: 'A6', nama: 'Toobit', f: () => ambil('https://api.toobit.com/quote/v1/depth?symbol=ELSAUSDT&limit=50'), ekstrak: (d) => susunLevel(RA(R(d).b) as unknown[][], RA(R(d).a) as unknown[][]) },
  {
    id: 'A7', nama: 'Bitget perp',
    f: () => ambil('https://api.bitget.com/api/v2/mix/market/orderbook?symbol=ELSAUSDT&productType=USDT-FUTURES&limit=50'),
    ekstrak: (d) => { const r = R(R(d).data); return susunLevel(RA(r.bids) as unknown[][], RA(r.asks) as unknown[][]); },
    statusKhusus: (d) => (String(R(d).code) === '40034' ? 'TIDAK_TERDAFTAR' : 'HIDUP'),
  },
  {
    id: 'A8', nama: 'CoinEx spot',
    f: () => ambil('https://api.coinex.com/spot/v2/market/depth?market=ELSAUSDT&limit=50&merge=0.00001'),
    ekstrak: (d) => { const r = R(R(d).data); return susunLevel(RA(r.bids) as unknown[][], RA(r.asks) as unknown[][]); },
  },
  {
    id: 'A9', nama: 'XT.com',
    f: () => ambil('https://www.xt.com/api/v4/public/depth?symbol=elsa_usdt&limit=50'),
    ekstrak: (d) => { const r = R(R(d).result); return susunLevel(RA(r.bids) as unknown[][], RA(r.asks) as unknown[][]); },
  },
  {
    id: 'A10', nama: 'HTX spot',
    f: () => ambil('https://api.htx.com/market/depth?symbol=elsausdt&type=step0&limit=20'),
    ekstrak: (d) => { const t = R(R(d).tick); return susunLevel(RA(t.bids) as unknown[][], RA(t.asks) as unknown[][]); },
  },
  {
    id: 'A11', nama: 'LBank spot',
    f: () => ambil('https://api.lbkex.com/v2/depth.do?symbol=elsa_usdt&size=50'),
    ekstrak: (d) => { const r = R(R(d).data); return susunLevel(RA(r.bids) as unknown[][], RA(r.asks) as unknown[][]); },
  },
  { // dites hidup 2026-12-14: HTTP 200, level2_20 [[p,q],...]
    id: 'A12', nama: 'KuCoin spot',
    f: () => ambil('https://api.kucoin.com/api/v1/market/orderbook/level2_20?symbol=ELSA-USDT'),
    ekstrak: (d) => { const r = R(R(d).data); return susunLevel(RA(r.bids) as unknown[][], RA(r.asks) as unknown[][]); },
  },
  { // dites hidup 2026-12-14: HTTP 200, [[p,q,[]],...]
    id: 'A13', nama: 'Bitrue spot',
    f: () => ambil('https://openapi.bitrue.com/api/v1/depth?symbol=ELSAUSDT&limit=50'),
    ekstrak: (d) => susunLevel(RA(R(d).bids) as unknown[][], RA(R(d).asks) as unknown[][]),
  },
  { // dites hidup 2026-12-14: HTTP 200, bids/asks DATAR [p,q,p,q,...]
    id: 'A14', nama: 'Poloniex spot',
    f: () => ambil('https://api.poloniex.com/markets/ELSA_USDT/orderBook'),
    ekstrak: (d) => susunLevel(pasangDatar(RA(R(d).bids)), pasangDatar(RA(R(d).asks))),
  },
  { // dites hidup 2026-12-14: HTTP 200 PUBLIK, [{s,p},...] — kontrak ELSA_USDT
    id: 'A15', nama: 'Gate.io perp (publik)',
    f: () => ambil('https://api.gateio.ws/api/v4/futures/usdt/order_book?contract=ELSA_USDT&limit=50'),
    ekstrak: (d) => susunLevel(
      RA(R(d).bids).map((x) => [N(R(x).p) ?? 0, N(R(x).s) ?? 0] as unknown[]),
      RA(R(d).asks).map((x) => [N(R(x).p) ?? 0, N(R(x).s) ?? 0] as unknown[]),
    ),
  },
];
async function kanalA(): Promise<KanalSadap> {
  const sumber: SumberSadap[] = [];
  const hasil: { venue: VenueSpec; d: Depth; ms: number; status: StatusSadap }[] = [];
  const settle = await Promise.allSettled(VENUES.map(async (v) => ({ v, res: await v.f() })));
  for (let i = 0; i < settle.length; i++) {
    const v = VENUES[i];
    const s = settle[i];
    if (s.status === 'rejected') { sumber.push({ id: v.id, kanal: 'A', nama: v.nama, status: 'MATI', ms: null, lihat: '—', gagal: 'pelecak adapter gagal', angka: {} }); continue; }
    const { res } = s.value;
    if (!res.ok) {
      // kejujuran status: 503/403/429 = sumber MENOLAK lingkungan ini (BLOKIR),
      // bukan sumber mati — jangan dicampur aduk
      const blokir = /HTTP (503|403|429)/.test(res.gagal ?? '');
      sumber.push({ id: v.id, kanal: 'A', nama: v.nama, status: blokir ? 'BLOKIR' : 'MATI', ms: res.ms, lihat: blokir ? 'sumber menolak lingkungan ini (server-side) — buku tak terbaca dari sini' : '—', gagal: `${res.gagal}${res.teks && !res.teks.startsWith('<') ? ` · ${res.teks.slice(0, 60)}` : ''}`, angka: {} });
      continue;
    }
    const d = v.ekstrak(res.data);
    const st = v.statusKhusus ? v.statusKhusus(res.data) : 'HIDUP';
    if (!d) {
      sumber.push({ id: v.id, kanal: 'A', nama: v.nama, status: st === 'HIDUP' ? 'TIDAK_TERDAFTAR' : st, ms: res.ms, lihat: 'tak ada buku ELSA terbaca', gagal: st === 'HIDUP' ? 'payload tanpa level harga' : null, angka: {} });
      continue;
    }
    hasil.push({ venue: v, d, ms: res.ms, status: 'HIDUP' });
    sumber.push({
      id: v.id, kanal: 'A', nama: v.nama, status: 'HIDUP', ms: res.ms,
      lihat: `mid $${d.mid.toFixed(5)} · bid±1% $${Math.round(d.bidUsd)} vs ask±1% $${Math.round(d.askUsd)} · spread ${d.spreadPct.toFixed(3)}%`,
      gagal: null,
      angka: { mid: d.mid, bidUsd1pct: Math.round(d.bidUsd * 100) / 100, askUsd1pct: Math.round(d.askUsd * 100) / 100, spreadPct: Math.round(d.spreadPct * 1000) / 1000 },
    });
  }
  const aktif = hasil.filter((h) => h.d.bidUsd + h.d.askUsd > 0);
  const nHidup = aktif.length;
  if (nHidup >= 1) {
    const totalD = aktif.reduce((s, h) => s + h.d.bidUsd + h.d.askUsd, 0);
    const idmv = aktif.reduce((s, h) => {
      const w = (h.d.bidUsd + h.d.askUsd) / totalD;
      const r = clip(h.d.bidUsd / Math.max(h.d.askUsd, 1), 0.05, 20);
      return s + w * Math.log2(r);
    }, 0);
    const medSpread = [...aktif].sort((x, y) => x.d.spreadPct - y.d.spreadPct)[Math.floor((aktif.length - 1) / 2)].d.spreadPct;
    const searah = aktif.filter((h) => Math.sign(Math.log2(clip(h.d.bidUsd / Math.max(h.d.askUsd, 1), 0.05, 20))) === Math.sign(idmv) && Math.abs(Math.log2(clip(h.d.bidUsd / Math.max(h.d.askUsd, 1), 0.05, 20))) > 0.1).length;
    const arah: 'NAIK' | 'TURUN' | 'NETRAL' = idmv >= 0.15 ? 'NAIK' : idmv <= -0.15 ? 'TURUN' : 'NETRAL';
    const kurang = nHidup < 2;
    const kep = kurang ? null : Math.min(85, Math.round(40 + 15 * Math.min(1, Math.abs(idmv) / 0.6) + (nHidup >= 4 ? 10 : 0) + (nHidup >= 1 ? 10 * (searah / nHidup) : 0)));
    const teks = `IDMV = ${idmv >= 0 ? '+' : ''}${idmv.toFixed(3)} dari ${nHidup} venue hidup (medan spread ${medSpread.toFixed(3)}%) — ${nHidup} buku ${nHidup} venue dijumlah berbobot kedalaman ±1%; serah arah ${searah}/${nHidup}${kurang ? ' — BUKTI KURANG (venue hidup <2)' : ''}`;
    return { kode: 'A', nama: `ORDERBOOK MULTIVENUE (${VENUES.length} venue)`, arah, keyakinan: kep, sinyal: `IDMV=${idmv.toFixed(3)}`, teks, nHidup, nTotal: VENUES.length, buktiKurang: kurang, sumber };
  }
  const teks = `tak ada satu pun buku ELSA hidup dari ${VENUES.length} venue — ${sumber.map((s) => `${s.nama}:${s.status}`).join(', ')} — BUKTI KURANG`;
  return { kode: 'A', nama: `ORDERBOOK MULTIVENUE (${VENUES.length} venue)`, arah: 'NETRAL', keyakinan: null, sinyal: 'IDMV=TAK-TERUKUR', teks, nHidup: 0, nTotal: VENUES.length, buktiKurang: true, sumber };
}

// ============================================================
// KANAL B — DERIVATIF: FUNDING + OI SEJARAH PANJANG
// ============================================================
type PrintFunding = { ts: number; rate: number };
async function bybitFundingPanjang(): Promise<{ prints: PrintFunding[]; halaman: number; gagal: string | null }> {
  const prints: PrintFunding[] = [];
  let cursor = '';
  let gagal: string | null = null;
  for (let h = 0; h < 2; h++) {
    const u = `https://api.bybit.com/v5/market/funding/history?category=linear&symbol=ELSAUSDT&limit=200${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
    const res = await ambil(u);
    const r = R(res.data);
    const list = RA(R(r.result).list);
    if (!res.ok || !list.length) { gagal = gagal ?? `${res.gagal ?? 'list kosong'}${h === 0 ? ' (halaman 1)' : ' (halaman 2)'}`; break; }
    for (const x of list) { const ts = N(R(x).fundingRateTimestamp), rate = N(R(x).fundingRate); if (ts !== null && rate !== null) prints.push({ ts, rate }); }
    cursor = String(R(r.result).nextPageCursor ?? '');
    if (!cursor) break;
  }
  return { prints: prints.sort((a, b) => a.ts - b.ts), halaman: prints.length ? (prints.length > 200 ? 2 : 1) : 0, gagal: prints.length ? null : gagal };
}
async function bybitOiPanjang(): Promise<{ pts: { ts: number; oi: number }[]; halaman: number; gagal: string | null }> {
  const pts: { ts: number; oi: number }[] = [];
  let cursor = '';
  let gagal: string | null = null;
  for (let h = 0; h < 3; h++) {
    const u = `https://api.bybit.com/v5/market/open-interest?category=linear&symbol=ELSAUSDT&intervalTime=1h&limit=200${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
    const res = await ambil(u);
    const r = R(res.data);
    const list = RA(R(r.result).list);
    if (!res.ok || !list.length) { gagal = gagal ?? `${res.gagal ?? 'list kosong'} (halaman ${h + 1})`; break; }
    for (const x of list) { const ts = N(R(x).timestamp), oi = N(R(x).openInterest); if (ts !== null && oi !== null) pts.push({ ts, oi }); }
    cursor = String(R(r.result).nextPageCursor ?? '');
    if (!cursor) break;
  }
  return { pts: pts.sort((a, b) => a.ts - b.ts), halaman: pts.length ? (pts.length > 400 ? 3 : pts.length > 200 ? 2 : 1) : 0, gagal: pts.length ? null : gagal };
}
async function kanalB(): Promise<KanalSadap> {
  const sumber: SumberSadap[] = [];
  const [fund, oi, bitget, tick] = await Promise.allSettled([
    bybitFundingPanjang(), bybitOiPanjang(),
    ambil('https://api.bitget.com/api/v2/mix/market/history-fund-rate?symbol=ELSAUSDT&productType=USDT-FUTURES&pageSize=50&pageNo=1'),
    ambil('https://api.bybit.com/v5/market/tickers?category=linear&symbol=ELSAUSDT'),
  ]);
  // B1 funding Bybit panjang
  const fp = fund.status === 'fulfilled' ? fund.value : { prints: [], halaman: 0, gagal: 'pelecak gagal' };
  if (fp.prints.length) {
    const kini = fp.prints[fp.prints.length - 1].rate;
    const hari7 = fp.prints.filter((p) => p.ts >= Date.now() - 7 * 86400e3);
    const mean = hari7.reduce((s, p) => s + p.rate, 0) / Math.max(hari7.length, 1);
    const std = Math.sqrt(hari7.reduce((s, p) => s + (p.rate - mean) ** 2, 0) / Math.max(hari7.length - 1, 1));
    // interval funding TERUKUR dari jarak print (median) — bukan asumsi 8h
    const diffs: number[] = [];
    for (let i = 1; i < fp.prints.length; i++) diffs.push(fp.prints[i].ts - fp.prints[i - 1].ts);
    diffs.sort((a, b) => a - b);
    const intervalJam = diffs.length ? Math.round(diffs[Math.floor(diffs.length / 2)] / 3600e3) : 8;
    const perHari = 24 / Math.max(intervalJam, 1);
    const spanHari = Math.round((fp.prints[fp.prints.length - 1].ts - fp.prints[0].ts) / 86400e3);
    sumber.push({
      id: 'B1', kanal: 'B', nama: 'Bybit funding history (paginasi)', status: 'HIDUP', ms: null,
      lihat: `${fp.prints.length} print (${spanHari} hari · interval terukur ${intervalJam} jam) · mean 7d ${(mean * 100).toFixed(4)}% · kini ${(kini * 100).toFixed(4)}%`,
      gagal: null, angka: { nPrint: fp.prints.length, mean7d: mean, std7d: std, kini, intervalJam, tahunan7d: Math.round(mean * perHari * 365 * 10000) / 100, spanHari },
    });
  } else sumber.push({ id: 'B1', kanal: 'B', nama: 'Bybit funding history (paginasi)', status: 'MATI', ms: null, lihat: '—', gagal: fp.gagal, angka: {} });
  // B2 OI Bybit panjang
  const op = oi.status === 'fulfilled' ? oi.value : { pts: [], halaman: 0, gagal: 'pelecak gagal' };
  let oi24: number | null = null, oi72: number | null = null, oiKini: number | null = null;
  if (op.pts.length) {
    const cari = (t: number) => { let best: number | null = null, dBest = Infinity; for (const p of op.pts) { const d = Math.abs(p.ts - t); if (d < dBest) { dBest = d; best = p.oi; } } return dBest <= 6 * 3600e3 ? best : null; };
    oiKini = op.pts[op.pts.length - 1].oi;
    oi24 = cari(Date.now() - 24 * 3600e3);
    oi72 = cari(Date.now() - 72 * 3600e3);
    sumber.push({
      id: 'B2', kanal: 'B', nama: 'Bybit OI history 1h (paginasi 3 halaman)', status: 'HIDUP', ms: null,
      lihat: `${op.pts.length} titik (≈${Math.round((op.pts[op.pts.length - 1].ts - op.pts[0].ts) / 3600e3)} jam) · OI kini ${Math.round(oiKini)} ELSA · Δ24h ${oi24 !== null ? (((oiKini - oi24) / oi24) * 100).toFixed(2) + '%' : '—'} · Δ72h ${oi72 !== null ? (((oiKini - oi72) / oi72) * 100).toFixed(2) + '%' : '—'}`,
      gagal: null, angka: { nTitik: op.pts.length, oiKini: Math.round(oiKini), oi24h: oi24 !== null ? Math.round(oi24) : null, oi72h: oi72 !== null ? Math.round(oi72) : null, d24: oi24 !== null ? Math.round(((oiKini - oi24) / oi24) * 10000) / 100 : null, d72: oi72 !== null ? Math.round(((oiKini - oi72) / oi72) * 10000) / 100 : null },
    });
  } else sumber.push({ id: 'B2', kanal: 'B', nama: 'Bybit OI history 1h (paginasi 3 halaman)', status: 'MATI', ms: null, lihat: '—', gagal: op.gagal, angka: {} });
  // B3 Bitget funding history
  if (bitget.status === 'fulfilled') {
    const r = bitget.value, data = RA(R(r.data).data);
    if (r.ok && data.length) {
      const rates = data.map((x) => N(R(x).fundingRate) ?? 0);
      const mean = rates.reduce((s, x) => s + x, 0) / rates.length;
      sumber.push({
        id: 'B3', kanal: 'B', nama: 'Bitget funding history', status: 'HIDUP', ms: r.ms,
        lihat: `${rates.length} print Bitget · mean ${(mean * 100).toFixed(4)}% per interval · kini ${(rates[rates.length - 1] * 100).toFixed(4)}%`,
        gagal: null, angka: { nPrint: rates.length, mean: mean, kini: rates[rates.length - 1] },
      });
    } else sumber.push({ id: 'B3', kanal: 'B', nama: 'Bitget funding history', status: r.ok ? 'TIDAK_TERDAFTAR' : 'MATI', ms: r.ms, lihat: r.ok ? 'payload tanpa print' : '—', gagal: r.ok ? null : `${r.gagal} · ${String(R(r.data).msg ?? '').slice(0, 60)}`, angka: {} });
  } else sumber.push({ id: 'B3', kanal: 'B', nama: 'Bitget funding history', status: 'MATI', ms: null, lihat: '—', gagal: 'pelecak gagal', angka: {} });
  // B4 Bybit perp ticker (funding kini + Δharga 24h)
  let price24h: number | null = null;
  if (tick.status === 'fulfilled' && tick.value.ok) {
    const l = RA(R(R(tick.value.data).result).list)[0];
    const fr = N(R(l)?.fundingRate), pc = N(R(l)?.price24hPcnt), mark = N(R(l)?.markPrice), oiV = N(R(l)?.openInterest);
    price24h = pc !== null ? pc * 100 : null;
    if (fr !== null || mark !== null) {
      sumber.push({
        id: 'B4', kanal: 'B', nama: 'Bybit perp ticker', status: 'HIDUP', ms: tick.value.ms,
        lihat: `mark $${mark?.toFixed(5) ?? '—'} · funding kini ${fr !== null ? (fr * 100).toFixed(4) + '%' : '—'} · Δharga24h ${price24h !== null ? price24h.toFixed(2) + '%' : '—'} · OI ${oiV !== null ? Math.round(oiV) : '—'}`,
        gagal: null, angka: { mark, funding: fr, dHarga24h: price24h, oi: oiV !== null ? Math.round(oiV) : null },
      });
    } else sumber.push({ id: 'B4', kanal: 'B', nama: 'Bybit perp ticker', status: 'MATI', ms: tick.value.ms, lihat: '—', gagal: 'payload tanpa funding/mark', angka: {} });
  } else sumber.push({ id: 'B4', kanal: 'B', nama: 'Bybit perp ticker', status: 'MATI', ms: null, lihat: '—', gagal: 'pelecak gagal', angka: {} });
  // B5-B6 terkunci kunci (jujur, kode siap)
  sumber.push({ id: 'B5', kanal: 'B', nama: 'Gate.io perp funding HISTORY', status: 'TERKUNCI-KEY', ms: null, lihat: 'sejarah butuh header KEY+Timestamp Gate — ticker PUBLIK (funding kini + OI) kini hidup di B7; sejarah tetap terkunci', gagal: null, angka: {} });
  sumber.push({ id: 'B6', kanal: 'B', nama: 'Coinalyze / CoinGlass agregat', status: 'TERKUNCI-KEY', ms: null, lihat: 'butuh kunci gratis Coinalyze/CoinGlass (env COINALYZE_KEY/COINGLASS_KEY) — kode siap memakai', gagal: null, angka: {} });
  // B7 — Gate.io perp ticker PUBLIK (dites hidup 2026-12-14: funding_rate +
  // total_size OI + mark/index tanpa kunci; sejarah tetap B5 terkunci-header)
  {
    const g = await ambil('https://api.gateio.ws/api/v4/futures/usdt/tickers?contract=ELSA_USDT');
    const l = RA(g.data)[0] ? R(RA(g.data)[0]) : {};
    const fr = N(l.funding_rate), mk = N(l.mark_price), idx = N(l.index_price), tot = N(l.total_size), chg = N(l.change_percentage);
    if (g.ok && (fr !== null || tot !== null)) {
      sumber.push({
        id: 'B7', kanal: 'B', nama: 'Gate.io perp ticker publik', status: 'HIDUP', ms: g.ms,
        lihat: `funding kini ${fr !== null ? (fr * 100).toFixed(4) + '%' : '—'} · OI ${tot !== null ? Math.round(tot).toLocaleString('en-US') : '—'} ELSA · mark $${mk?.toFixed(5) ?? '—'} · index $${idx?.toFixed(5) ?? '—'} · Δ24h ${chg !== null ? chg.toFixed(2) + '%' : '—'}`,
        gagal: null, angka: { funding: fr, oi: tot !== null ? Math.round(tot) : null, mark: mk, index: idx, dHarga24h: chg },
      });
    } else {
      const blokir = g.gagal !== null && /HTTP (4|5)/.test(g.gagal);
      sumber.push({ id: 'B7', kanal: 'B', nama: 'Gate.io perp ticker publik', status: g.ok ? 'MATI' : blokir ? 'BLOKIR' : 'MATI', ms: g.ms, lihat: '—', gagal: g.ok ? 'payload tanpa funding/total_size' : g.gagal, angka: {} });
    }
  }

  // CSI — Carry-Squeeze Index (formula sendiri)
  const b1 = sumber.find((s) => s.id === 'B1'), b2 = sumber.find((s) => s.id === 'B2'), b4 = sumber.find((s) => s.id === 'B4');
  const nHidup = sumber.filter((s) => s.status === 'HIDUP').length;
  const kurang = nHidup < 2;
  let arah: 'NAIK' | 'TURUN' | 'NETRAL' = 'NETRAL', sinyal = 'CSI=TAK-TERUKUR', kep: number | null = null, teks = `bukti derivatif ${nHidup} sumber hidup — BUKTI KURANG (perlu funding+OI sejarah nyata)`;
  if (b1?.angka.mean7d != null && b1.angka.kini != null && b2?.angka.d24 != null && b4?.angka.dHarga24h != null && b2.angka.oiKini != null && b2.angka.oi24h != null && b2.angka.d72 != null) {
    const fMean = b1.angka.mean7d, fKini = b1.angka.kini, fStd = b1.angka.std7d ?? 0;
    const z = fStd > 0 ? (fKini - fMean) / fStd : 0;
    const dOi24 = b2.angka.d24!, dOi72 = b2.angka.d72!, dH = b4.angka.dHarga24h!;
    // 1) SQUEEZE — sisi padat yang rentan ditutup paksa diadili DULU
    if (fMean > 0.0003 && dOi72 > 5 && dH < 0) { arah = 'TURUN'; sinyal = `CSI=LONG-PADAT (f̄7d=${(fMean * 100).toFixed(3)}% z=${z.toFixed(1)} OIΔ72=${dOi72}% hargaΔ24=${dH.toFixed(1)}%)`; }
    else if (fMean < -0.0003 && dOi72 > 5 && dH > 0) { arah = 'NAIK'; sinyal = `CSI=SHORT-PADAT (f̄7d=${(fMean * 100).toFixed(3)}% z=${z.toFixed(1)} OIΔ72=${dOi72}% hargaΔ24=${dH.toFixed(1)}%)`; }
    // 2) KONTINUITAS — modal mengikuti harga dengan OI tumbuh
    else if (dH > 0 && dOi24 > 3 && fKini >= 0) { arah = 'NAIK'; sinyal = `CSI=ARUS-MASUK (OIΔ24=${dOi24}% f=${(fKini * 100).toFixed(3)}%)`; }
    else if (dH < 0 && dOi24 > 3 && fKini <= 0) { arah = 'TURUN'; sinyal = `CSI=ARUS-KELUAR (OIΔ24=${dOi24}% f=${(fKini * 100).toFixed(3)}%)`; }
    if (arah !== 'NETRAL') {
      const kekuatan = Math.min(1, Math.abs(z) / 2) * 0.4 + Math.min(1, Math.abs(dOi24) / 10) * 0.3 + Math.min(1, Math.abs(dOi72) / 15) * 0.3;
      kep = kurang ? null : Math.min(85, Math.round(40 + 30 * kekuatan));
      teks = `${sinyal} — mean funding 7d ${(fMean * 100).toFixed(4)}% per interval terukur ${b1.angka.intervalJam ?? '—'} jam (≈${b1.angka.tahunan7d}% setahun), OI ${Math.round(b2.angka.oiKini)} ELSA Δ24=${dOi24}% Δ72=${dOi72}%, harga Δ24=${dH.toFixed(2)}%${kurang ? ' — BUKTI KURANG' : ''}`;
    } else teks = `CSI NETRAL — funding ${(fKini * 100).toFixed(4)}% per interval (z=${z.toFixed(1)}), OIΔ24=${dOi24}%, hargaΔ24=${dH.toFixed(2)}% — tak ada sisi padat ekstrem terukur`;
  }
  return { kode: 'B', nama: 'DERIVATIF FUNDING+OI SEJARAH PANJANG', arah, keyakinan: kep, sinyal, teks, nHidup, nTotal: sumber.length, buktiKurang: kurang, sumber };
}

// ============================================================
// KANAL C — ON-CHAIN KOIN SENDIRI (Base)
// ============================================================
async function gtDenganRi(): Promise<Res> { // GeckoTerminal dibatasi rate — sekali coba ulang 4 dtk, lalu jujur
  const u = `https://api.geckoterminal.com/api/v2/networks/base/tokens/${KONTRAK_BASE}/pools?sort=h24_volume_usd_liquidity_desc`;
  const r1 = await ambil(u);
  if (r1.ok) return r1;
  await new Promise((z) => setTimeout(z, 4000));
  return ambil(u);
}
async function kanalC(): Promise<KanalSadap> {
  const sumber: SumberSadap[] = [];
  const settle = await Promise.allSettled([
    ambil(`https://api.dexscreener.com/tokens/v1/base/${KONTRAK_BASE}`),
    gtDenganRi(),
    ambil('https://api.coingecko.com/api/v3/coins/elsa?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false'),
    ambil(`https://base.blockscout.com/api/v2/tokens/${KONTRAK_BASE}`),
    process.env.ETHERSCAN_KEY
      ? ambil(`https://api.etherscan.io/v2/api?chainid=8453&module=token&action=tokenholderlist&contractaddress=${KONTRAK_BASE}&page=1&offset=1&apikey=${process.env.ETHERSCAN_KEY}`)
      : Promise.resolve({ ok: false, ms: 0, data: null, teks: '', gagal: 'ETHERSCAN_KEY tak ada' } as Res),
  ]);
  // C1 DEXScreener — txns beli/jual + likuidasi
  let dsTop: { alamat: string; harga: number | null; quoteAlamat: string; quoteSym: string; dex: string } | null = null;
  const ds = settle[0].status === 'fulfilled' ? settle[0].value : null;
  if (ds?.ok) {
    const pairs = RA(ds.data).map(R);
    if (pairs.length) {
      const top = pairs.map((p) => ({ p, liq: N(R(R(p).liquidity).usd) ?? 0 })).sort((x, y) => y.liq - x.liq)[0];
      dsTop = { alamat: String(R(top.p).pairAddress ?? ''), harga: N(R(top.p).priceUsd), quoteAlamat: String(R(R(top.p).quoteToken).address ?? ''), quoteSym: String(R(R(top.p).quoteToken).symbol ?? ''), dex: String(R(top.p).dexId ?? '') };
      const tx = R(top.p.txns);
      const h24 = R(tx.h24), h6 = R(tx.h6), h1 = R(tx.h1);
      const buys24 = N(R(h24).buys) ?? 0, sells24 = N(R(h24).sells) ?? 0, buys6 = N(R(h6).buys) ?? 0, sells6 = N(R(h6).sells) ?? 0, buys1 = N(R(h1).buys) ?? 0, sells1 = N(R(h1).sells) ?? 0;
      const vol24 = N(R(R(top.p.volume).h24));
      const rasioBeli = buys24 + sells24 > 0 ? buys24 / (buys24 + sells24) : null;
      sumber.push({
        id: 'C1', kanal: 'C', nama: 'DEXScreener (Base DEX flow)', status: 'HIDUP', ms: ds.ms,
        lihat: `pair ${String(R(top.p).url ?? '').split('/').pop() ?? '—'} · txn24h ${buys24} beli / ${sells24} jual (rasio ${rasioBeli !== null ? (rasioBeli * 100).toFixed(1) + '%' : '—'}) · vol24 $${vol24 !== null ? Math.round(vol24).toLocaleString('en-US') : '—'} · likuidasi $${Math.round(top.liq).toLocaleString('en-US')}`,
        gagal: null, angka: { buys24, sells24, rasioBeli: rasioBeli !== null ? Math.round(rasioBeli * 1000) / 1000 : null, buys6, sells6, buys1, sells1, vol24: vol24 !== null ? Math.round(vol24) : null, likuidasiUsd: Math.round(top.liq) },
      });
    } else sumber.push({ id: 'C1', kanal: 'C', nama: 'DEXScreener (Base DEX flow)', status: 'MATI', ms: ds.ms, lihat: '—', gagal: 'payload tanpa pair', angka: {} });
  } else sumber.push({ id: 'C1', kanal: 'C', nama: 'DEXScreener (Base DEX flow)', status: 'MATI', ms: ds?.ms ?? null, lihat: '—', gagal: ds?.gagal ?? 'pelecak gagal', angka: {} });
  // C2 GeckoTerminal — likuidasi agregat pool
  const gt = settle[1].status === 'fulfilled' ? settle[1].value : null;
  let gtLiq: number | null = null, gtVol: number | null = null, gtChg: number | null = null;
  if (gt?.ok) {
    const pools = RA(R(R(gt.data).data)).map((x) => R(R(x).attributes));
    if (pools.length) {
      gtLiq = pools.reduce((s, p) => s + (N(R(p).reserve_in_usd) ?? 0), 0);
      gtVol = pools.reduce((s, p) => s + (N(R(p.volume_usd)?.h24) ?? 0), 0);
      const main = pools.sort((p, q) => (N(R(q).reserve_in_usd) ?? 0) - (N(R(p).reserve_in_usd) ?? 0))[0];
      gtChg = N(R(main.price_change_percentage)?.h24);
      sumber.push({
        id: 'C2', kanal: 'C', nama: 'GeckoTerminal (Base pools)', status: 'HIDUP', ms: gt.ms,
        lihat: `${pools.length} pool · likuidasi agregat $${Math.round(gtLiq).toLocaleString('en-US')} · vol24 $${Math.round(gtVol).toLocaleString('en-US')} · Δharga24h pool utama ${gtChg !== null ? gtChg.toFixed(2) + '%' : '—'}`,
        gagal: null, angka: { nPool: pools.length, likuidasiUsd: Math.round(gtLiq), vol24: Math.round(gtVol), dHarga24h: gtChg },
      });
    } else sumber.push({ id: 'C2', kanal: 'C', nama: 'GeckoTerminal (Base pools)', status: 'MATI', ms: gt.ms, lihat: '—', gagal: 'payload tanpa pool', angka: {} });
  } else sumber.push({ id: 'C2', kanal: 'C', nama: 'GeckoTerminal (Base pools)', status: gt && /429/.test(gt.gagal ?? '') ? 'BLOKIR' : 'MATI', ms: gt?.ms ?? null, lihat: gt && /429/.test(gt.gagal ?? '') ? 'rate-limit GeckoTerminal — dijeda, diulang panen berikutnya' : '—', gagal: gt?.gagal ?? 'pelecak gagal', angka: {} });
  // C3 CoinGecko — supply + mcap
  const cg = settle[2].status === 'fulfilled' ? settle[2].value : null;
  if (cg?.ok) {
    const md = R(R(cg.data).market_data);
    const circ = N(md.circulating_supply), tot = N(md.total_supply), chg = N(md.price_change_percentage_24h), mc = N(R(md.market_cap)?.usd);
    sumber.push({
      id: 'C3', kanal: 'C', nama: 'CoinGecko market_data', status: 'HIDUP', ms: cg.ms,
      lihat: `beredar ${circ !== null ? Math.round(circ).toLocaleString('en-US') : '—'} / ${tot !== null ? Math.round(tot).toLocaleString('en-US') : '—'} (${circ !== null && tot ? ((circ / tot) * 100).toFixed(1) + '%' : '—'}) · mcap $${mc !== null ? Math.round(mc).toLocaleString('en-US') : '—'} · Δ24h ${chg !== null ? chg.toFixed(2) + '%' : '—'}`,
      gagal: null, angka: { beredar: circ, total: tot, mcap: mc, dHarga24h: chg },
    });
  } else sumber.push({ id: 'C3', kanal: 'C', nama: 'CoinGecko market_data', status: 'MATI', ms: cg?.ms ?? null, lihat: '—', gagal: cg?.gagal ?? 'pelecak gagal', angka: {} });
  // C4 Blockscout Base (mungkin BLOKIR Cloudflare — jujur)
  const bs = settle[3].status === 'fulfilled' ? settle[3].value : null;
  if (bs?.ok) {
    const d = R(bs.data);
    const holders = N(d.holders), totSup = N(d.total_supply), dec = N(d.decimals);
    sumber.push({
      id: 'C4', kanal: 'C', nama: 'Blockscout Base (token info)', status: 'HIDUP', ms: bs.ms,
      lihat: `holder ${holders ?? '—'} · total_supply ${totSup ?? '—'} · decimals ${dec ?? '—'}`,
      gagal: null, angka: { holders, totalSupply: totSup, decimals: dec },
    });
  } else sumber.push({ id: 'C4', kanal: 'C', nama: 'Blockscout Base (token info)', status: bs && /moment|cloudflare|challenge/i.test(bs.teks) ? 'BLOKIR' : 'MATI', ms: bs?.ms ?? null, lihat: '—', gagal: bs?.gagal ?? 'pelecak gagal' + (bs && /moment/i.test(bs.teks) ? ' · halaman tantangan Cloudflare' : ''), angka: {} });
  // C5 Basescan/Etherscan V2 — bila kunci ada
  const es = settle[4].status === 'fulfilled' ? settle[4].value : null;
  if (es?.ok) {
    const res = R(R(es.data).result);
    const cnt = N(res.total_holder_count) ?? N(RA(R(es.data).result).length);
    sumber.push({
      id: 'C5', kanal: 'C', nama: 'Basescan V2 (holder list)', status: 'HIDUP', ms: es.ms,
      lihat: `holder ${cnt !== null ? Math.round(cnt).toLocaleString('en-US') : '—'} (via ETHERSCAN_KEY)`, gagal: null, angka: { holders: cnt },
    });
  } else sumber.push({ id: 'C5', kanal: 'C', nama: 'Basescan V2 (holder list)', status: 'TERKUNCI-KEY', ms: es?.ms ?? null, lihat: 'butuh ETHERSCAN_KEY gratis (env) — kode siap; sementara holder tak terukur dari sumber ini', gagal: null, angka: {} });
  // C6 terkunci kunci terang
  sumber.push({ id: 'C6', kanal: 'C', nama: 'Moralis / Covalent / Bitquery / Nansen / Glassnode / Arkham', status: 'TERKUNCI-KEY', ms: null, lihat: 'kunci gratis/berbayar belum tersedia di env (MORALIS_KEY/COVALENT_KEY/BITQUERY_KEY) — diakui buta, tidak ada angka karangan', gagal: null, angka: {} });
  // C7 — DEX INVENTORI VIA RPC BASE: CIAPAN-SENDIRI (perintah pemilik 2026-12-14:
  // "kalau perlu menciptakan sendiri... sadapasi diizinkan"). TANPA pihak ketiga
  // data: eth_call langsung dari tubuh sistem ke pool utama. Pool V2 →
  // getReserves + token0 (harga marginal terukur); pool V3/Infinity →
  // balanceOf kedua sisi (inventori nyata — rasio dilabel jujur, bukan harga
  // marginal) + liquidity() in-range. Dua RPC Base untuk kawat ganda.
  {
    const poolCache = bacaUp<{ alamat: string; dex: string; quote: string; pasangan?: string; quoteAlamat: string; at: string }>(`${DIR_SADAP}/pool.json`, { alamat: '', dex: '', quote: '', quoteAlamat: '', at: '' });
    const alamat = dsTop?.alamat || poolCache.alamat;
    const quoteAlamat = dsTop?.quoteAlamat || poolCache.quoteAlamat;
    // kemurnian v3: kuot pool ELSA = jalur beli searah — nama asli WAJIB tampil
    // (ketajaman, bukan kebutaan). Redaksi hanya untuk koin asing tanpa sangkut-paut.
    const quoteSym = dsTop?.quoteSym || poolCache.quote || 'QUOTE';
    const hargaAcuan = dsTop?.harga ?? null;
    if (/^0x[a-fA-F0-9]{40}$/i.test(alamat) && /^0x[a-fA-F0-9]{40}$/i.test(quoteAlamat)) {
      const RPCS = ['https://mainnet.base.org', 'https://base-rpc.publicnode.com'];
      const call = async (to: string, data: string): Promise<{ ok: boolean; hasil: string | null; gagal: string | null; ms: number }> => {
        let msTot = 0;
        for (const rpc of RPCS) {
          const r = await ethCall(rpc, to, data);
          msTot += r.ms;
          if (r.ok) return { ok: true, hasil: r.hasil, gagal: null, ms: msTot };
        }
        return { ok: false, hasil: null, gagal: `kedua RPC Base gagal (${RPCS.length} endpoint dites berurutan)`, ms: msTot };
      };
      const padPool = alamat.slice(2).toLowerCase().padStart(64, '0');
      const resV2 = await call(alamat, '0x0902f1ac'); // getReserves — bila revert = bukan pool V2
      const elsaB = await call(KONTRAK_BASE, `0x70a08231${padPool}`); // balanceOf(pool) ELSA
      const quoteB = await call(quoteAlamat, `0x70a08231${padPool}`); // balanceOf(pool) quote
      const decQr = await call(quoteAlamat, '0x313ce567'); // decimals() quote — diukur, bukan ditebak
      const liq = await call(alamat, '0x1a686502'); // liquidity() in-range V3 — boleh revert
      const elsaInv = hexNum(elsaB.hasil), quoteInv = hexNum(quoteB.hasil);
      const decQn = decQr.ok && hexNum(decQr.hasil) !== null ? hexNum(decQr.hasil) as number : 6; // USDC/USDT Base = 6 (fallback bila revert)
      if (elsaInv !== null && quoteInv !== null && elsaInv > 0 && quoteInv > 0) {
        const elsaN = elsaInv / 1e18;
        const quoteN = quoteInv / 10 ** decQn;
        const depthUsd = hargaAcuan !== null ? quoteN + elsaN * hargaAcuan : quoteN;
        const jenis = resV2.ok ? 'V2-MARGINAL' : 'V3-INVENTORI';
        let hargaC: number | null = null;
        if (resV2.ok && resV2.hasil !== null && resV2.hasil.length >= 130) {
          // V2: reserve0/reserve1 mengikuti token0 — token0 DIUKUR via eth_call
          const t0r = await call(alamat, '0x0dfe1681');
          const r0 = hexNum('0x' + resV2.hasil.slice(2, 66)) ?? 0;
          const r1 = hexNum('0x' + resV2.hasil.slice(66, 130)) ?? 0;
          const t0Lower = (t0r.hasil ?? '').toLowerCase();
          const elsaRes = t0Lower === KONTRAK_BASE.toLowerCase() ? r0 : r1;
          const quoteRes = t0Lower === KONTRAK_BASE.toLowerCase() ? r1 : r0;
          if (elsaRes > 0 && quoteRes > 0) hargaC = quoteRes / 10 ** decQn / (elsaRes / 1e18);
        }
        const skew = hargaC !== null && hargaAcuan ? ((hargaC - hargaAcuan) / hargaAcuan) * 100 : null;
        const bagC: string[] = [
          `pool ${alamat.slice(0, 6)}…${alamat.slice(-4)} (${quoteSym} Base · ${jenis} · ciapan-sendiri eth_call)`,
          `inventori ${Math.round(elsaN).toLocaleString('en-US')} ELSA + ${Math.round(quoteN).toLocaleString('en-US')} ${quoteSym} = $${Math.round(depthUsd).toLocaleString('en-US')}`,
        ];
        if (hargaC !== null) bagC.push(`harga marginal $${hargaC.toFixed(5)}${hargaAcuan !== null ? ` · skew vs acuan $${hargaAcuan.toFixed(5)} = ${skew !== null ? (skew >= 0 ? '+' : '') + skew.toFixed(2) : '—'}%` : ''}`);
        else if (hargaAcuan !== null) bagC.push(`rasio inventori ${(quoteN / Math.max(elsaN, 1e-12)).toFixed(5)} vs harga acuan $${hargaAcuan.toFixed(5)} — bukan harga marginal (dilabel jujur)`);
        if (liq.ok && liq.hasil !== null) bagC.push(`liquidity in-range ${hexNum(liq.hasil)?.toPrecision(6) ?? '—'}`);
        sumber.push({ id: 'C7', kanal: 'C', nama: 'DEX inventori via RPC Base (ciapan-sendiri)', status: 'HIDUP', ms: elsaB.ms, lihat: bagC.join(' · '), gagal: null, angka: { elsaInv: Math.round(elsaN), quoteInv: Math.round(quoteN), depthUsd: Math.round(depthUsd), hargaAcuan: hargaAcuan !== null ? Math.round(hargaAcuan * 1e6) / 1e6 : null, hargaMarginal: hargaC !== null ? Math.round(hargaC * 1e6) / 1e6 : null, skewPct: skew !== null ? Math.round(skew * 100) / 100 : null } });
        try { fs.writeFileSync(`${DIR_SADAP}/pool.json`, JSON.stringify({ alamat, dex: dsTop?.dex ?? poolCache.dex, quote: quoteSym, pasangan: `ELSA/${quoteSym}`, quoteAlamat, at: new Date().toISOString() })); } catch { /* cache pool gagal ditulis — diambil ulang panen berikutnya */ }
      } else {
        sumber.push({ id: 'C7', kanal: 'C', nama: 'DEX inventori via RPC Base (ciapan-sendiri)', status: 'MATI', ms: elsaB.ms, lihat: '—', gagal: `eth_call gagal: ${elsaB.gagal ?? quoteB.gagal ?? 'saldo pool kosong'}`, angka: {} });
      }
    } else {
      sumber.push({ id: 'C7', kanal: 'C', nama: 'DEX inventori via RPC Base (ciapan-sendiri)', status: 'MATI', ms: null, lihat: '—', gagal: dsTop ? `alamat pool/quote tak sah (${alamat.slice(0, 10)}… / ${quoteAlamat.slice(0, 10)}…)` : 'alamat pool tak tersedia (DexScreener gagal & cache kosong)', angka: {} });
    }
  }

  // Δ LIKUIDASI + Δ HOLDER — dari keadaan panen lalu (bukan karangan)
  const keadaan = bacaUp<{ likuidasiUsd: number | null; holders: number | null; at: string | null }>(`${DIR_SADAP}/keadaan.json`, { likuidasiUsd: null, holders: null, at: null });
  const holdersKini = sumber.filter((s) => s.angka.holders !== null).map((s) => s.angka.holders as number);
  const holdersN = holdersKini.length ? holdersKini.sort((a, b) => b - a)[0] : null;
  let dLikuidasi: number | null = null, dHolder: number | null = null;
  const usiaKeadaan = keadaan.at ? Date.now() - Date.parse(keadaan.at) : Infinity;
  if (usiaKeadaan > 30 * 60 * 1000) { // keadaan cukup tua → delta sah (≥30 mnt)
    if (gtLiq !== null && keadaan.likuidasiUsd !== null && keadaan.likuidasiUsd > 0) dLikuidasi = ((gtLiq - keadaan.likuidasiUsd) / keadaan.likuidasiUsd) * 100;
    if (holdersN !== null && keadaan.holders !== null && keadaan.holders > 0) dHolder = ((holdersN - keadaan.holders) / keadaan.holders) * 100;
  }
  try {
    fs.mkdirSync(DIR_SADAP, { recursive: true });
    fs.writeFileSync(`${DIR_SADAP}/keadaan.json`, JSON.stringify({ likuidasiUsd: gtLiq, holders: holdersN, at: new Date().toISOString() }));
  } catch { /* keadaan gagal ditulis — delta berikutnya dihitung saat tersedia */ }

  // ALIRAN-DK — arah aliran koin nyata (formula sendiri)
  const c1 = sumber.find((s) => s.id === 'C1');
  const nHidup = sumber.filter((s) => s.status === 'HIDUP').length;
  const kurang = nHidup < 2;
  let arah: 'NAIK' | 'TURUN' | 'NETRAL' = 'NETRAL', sinyal = 'ALIRAN=TAK-TERUKUR', kep: number | null = null, teks = `on-chain ${nHidup} sumber hidup — BUKTI KURANG`;
  if (c1?.angka.rasioBeli != null) {
    const rb = c1.angka.rasioBeli, skew = 2 * (rb - 0.5);
    if (rb >= 0.62) { arah = 'NAIK'; sinyal = `ALIRAN-BELI (rasio txn beli 24h ${(rb * 100).toFixed(1)}%)`; }
    else if (rb <= 0.38) { arah = 'TURUN'; sinyal = `ALIRAN-JUAL (rasio txn beli 24h ${(rb * 100).toFixed(1)}%)`; }
    else sinyal = `ALIRAN=SEIMBANG (rasio txn beli 24h ${(rb * 100).toFixed(1)}% di pita netral 38–62%)`;
    if (arah !== 'NETRAL') {
      const dLiq = dLikuidasi, kek = 40 + 20 * Math.min(1, Math.abs(skew) / 0.5) + (dLiq !== null && Math.abs(dLiq) > 3 ? 8 : 0);
      kep = kurang ? null : Math.min(85, Math.round(kek));
    }
    teks = `${sinyal} — ${c1.lihat}${dLikuidasi !== null ? ` · Δlikuidasi vs panen lalu ${dLikuidasi >= 0 ? '+' : ''}${dLikuidasi.toFixed(2)}%` : ''}${dHolder !== null ? ` · Δholder ${dHolder >= 0 ? '+' : ''}${dHolder.toFixed(2)}%` : ''}${kurang ? ' — BUKTI KURANG' : ''}`;
  } else teks = `ALIRAN tak terukur: txn DEX tak terbaca (${sumber.filter((s) => s.status !== 'TERKUNCI-KEY').map((s) => `${s.nama}:${s.status}`).join(', ')})`;
  return { kode: 'C', nama: 'ON-CHAIN KOIN SENDIRI (Base)', arah, keyakinan: kep, sinyal, teks, nHidup, nTotal: sumber.length, buktiKurang: kurang, sumber };
}

// ============================================================
// KANAL D — ARSIP BERITA DIGALI DALAM
// ============================================================
const OUTLET_RSS: { nama: string; url: string }[] = [
  { nama: 'Cointelegraph', url: 'https://cointelegraph.com/rss' },
  { nama: 'Decrypt', url: 'https://decrypt.co/feed' },
  { nama: 'AMBCrypto', url: 'https://ambcrypto.com/feed/' },
  { nama: 'Blockworks', url: 'https://blockworks.co/feed/' },
  { nama: 'CryptoSlate', url: 'https://cryptoslate.com/feed/' },
  { nama: 'Blockworks', url: 'https://blockworks.co/feed/' },
  { nama: 'CoinEdition', url: 'https://coinedition.io/feed/' },
];
const BROWSER_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36'; // outlet menolak UA bot — pakai UA peramban, isi RSS tetap apa adanya
const KATA_NAIK = /surge|rally|pump|bullish|gain|soar|breakout|moon|listing|partnership|adoption|upgrade|accumulate|inflow|rebound|recovery/i;
const KATA_TURUN = /crash|plunge|dump|bearish|loss|hack|exploit|lawsuit|delist|scam|liquidat|warning|outflow|decline|fall|drop|sell-off|selloff/i;
function sebutElsa(j: string): boolean { return /\bELSA\b|heyelsa|hey elsa/i.test(j); }
async function kanalD(): Promise<KanalSadap> {
  const sumber: SumberSadap[] = [];
  const semua: ItemBerita[] = [];
  const jobs: Promise<void>[] = [];
  const push = (id: string, nama: string, items: ItemBerita[], ms: number | null, gagal: string | null) => {
    const blokir = gagal !== null && /HTTP (403|429|503)|rate-limit|limit requests|diblokir|Blocked/i.test(gagal);
    sumber.push({ id, kanal: 'D', nama, status: gagal ? (blokir ? 'BLOKIR' : 'MATI') : 'HIDUP', ms, lihat: gagal ? (blokir ? 'saluran menolak/menjeda lingkungan ini — jujur dicatat' : '—') : `${items.length} item ditarik`, gagal, angka: { nItem: items.length } });
    semua.push(...items);
  };
  // D0 BLOG RESMI HeyElsa — saluran resmi penerbit (semua item dihitung)
  jobs.push((async () => {
    const r = await ambil('https://blog.heyelsa.ai/rss/', 9000, { 'User-Agent': BROWSER_UA }, false);
    if (r.ok) push('D0', 'Blog resmi HeyElsa (RSS penerbit)', parseRss(String(r.data), 'heyelsa-blog').map((x) => ({ ...x, sumber: 'heyelsa-blog(resmi)' })), r.ms, null);
    else push('D0', 'Blog resmi HeyElsa (RSS penerbit)', [], r.ms, r.gagal);
  })());
  // D1 Google News RSS
  jobs.push((async () => {
    const r = await ambil('https://news.google.com/rss/search?q=%22ELSA%22+crypto+OR+heyelsa&hl=en-US&gl=US&ceid=US:en', 9000, { 'User-Agent': BROWSER_UA }, false);
    if (r.ok) push('D1', 'Google News RSS', parseRss(String(r.data), 'Google News').filter((x) => sebutElsa(x.judul) || /crypto|token/i.test(x.judul)), r.ms, null);
    else push('D1', 'Google News RSS', [], r.ms, r.gagal);
  })());
  // D2 Bing News RSS
  jobs.push((async () => {
    const r = await ambil('https://www.bing.com/news/search?q=ELSA+crypto&format=rss&mkt=en-US', 9000, { 'User-Agent': BROWSER_UA }, false);
    if (r.ok) push('D2', 'Bing News RSS', parseRss(String(r.data), 'Bing News'), r.ms, null);
    else push('D2', 'Bing News RSS', [], r.ms, r.gagal);
  })());
  // D3 GDELT DOC 2.0 (dibatasi 1 permintaan per panen — aturan 5 detik)
  jobs.push((async () => {
    const r = await ambil('https://api.gdeltproject.org/api/v2/doc/doc?query=ELSA&mode=artlist&maxrecords=25&format=json&timespan=7d', 15000);
    if (r.ok) {
      const arts = RA(R(r.data).articles).map(R);
      push('D3', 'GDELT DOC 2.0', arts.map((a) => ({ judul: String(a.title ?? ''), waktu: N(a.seendate) ? Date.parse(String(a.seendate)) : null, sumber: String(a.domain ?? 'GDELT') })), r.ms, null);
    } else push('D3', 'GDELT DOC 2.0', [], r.ms, r.ok ? null : (r.gagal ?? (r.teks.includes('limit requests') ? 'rate-limit GDELT (aturan 1 req/5 detik) — dijeda, panen berikutnya diulang' : r.teks.slice(0, 80) || 'respons kosong')));
  })());
  // D4 Reddit JSON (mungkin diblokir dari env — jujur)
  jobs.push((async () => {
    const r = await ambil('https://www.reddit.com/search.json?q=heyelsa+OR+%22ELSA+token%22&limit=25&sort=new', 9000);
    if (r.ok) {
      const posts = RA(R(R(r.data).data).children).map((c) => R(R(c).data));
      push('D4', 'Reddit JSON', posts.map((p) => ({ judul: String(p.title ?? ''), waktu: N(p.created_utc) ? (N(p.created_utc) as number) * 1000 : null, sumber: 'reddit' })), r.ms, null);
    } else push('D4', 'Reddit JSON', [], r.ms, r.gagal ?? (/Blocked/i.test(r.teks) ? 'diblokir halaman Blocked (env tanpa akses reddit)' : 'respons bukan JSON'));
  })());
  // D5 Outlet RSS disaring ELSA
  jobs.push((async () => {
    const hasilOutlet = await Promise.allSettled(OUTLET_RSS.map(async (o) => ({ o, r: await ambil(o.url, 9000, { 'User-Agent': BROWSER_UA }, false) })));
    const items: ItemBerita[] = [];
    let ok = 0, gagalNama: string[] = [];
    for (const h of hasilOutlet) {
      if (h.status === 'fulfilled' && h.value.r.ok) { ok++; items.push(...parseRss(String(h.value.r.data), h.value.o.nama).filter((x) => sebutElsa(x.judul))); }
      else gagalNama.push(h.status === 'fulfilled' ? h.value.o.nama : 'pelecak');
    }
    push('D5', `Outlet RSS (${OUTLET_RSS.map((o) => o.nama).join('/')}) disaring ELSA`, items, null, ok === 0 ? 'semua outlet gagal' : null);
    if (gagalNama.length && ok > 0) sumber.push({ id: 'D5b', kanal: 'D', nama: `Outlet gagal: ${gagalNama.join(', ')}`, status: 'MATI', ms: null, lihat: '—', gagal: 'feed outlet tak terjangkau', angka: {} });
  })());
  // D6 CryptoPanic bila kunci ada
  jobs.push((async () => {
    const key = process.env.CRYPTOPANIC_KEY;
    if (!key) { push('D6', 'CryptoPanic (kunci gratis)', [], null, null); sumber.pop(); sumber.push({ id: 'D6', kanal: 'D', nama: 'CryptoPanic', status: 'TERKUNCI-KEY', ms: null, lihat: 'butuh CRYPTOPANIC_KEY gratis (env) — kode siap memakai', gagal: null, angka: {} }); return; }
    const r = await ambil(`https://cryptopanic.com/api/free/v1/posts/?auth_token=${key}&currencies=ELSA&public=true`, 9000);
    if (r.ok) {
      const posts = RA(R(r.data).results).map(R);
      push('D6', 'CryptoPanic', posts.map((p) => ({ judul: String(p.title ?? ''), waktu: N(p.published_at) ? Date.parse(String(p.published_at)) : null, sumber: String(R(R(p).source).title ?? 'CryptoPanic') })), r.ms, null);
    } else push('D6', 'CryptoPanic', [], r.ms, r.gagal);
  })());
  await Promise.all(jobs);

  // VELOSITAS — sebutan 24h vs garis dasar 7d + leksikon deterministik
  const kini = Date.now();
  const n24 = semua.filter((x) => x.waktu !== null && x.waktu >= kini - 24 * 3600e3);
  const n7 = semua.filter((x) => x.waktu !== null && x.waktu >= kini - 7 * 86400e3);
  const garis = Math.max(n7.length / 7, 0.5);
  const vel = n24.length / garis;
  const nNaik = n24.filter((x) => KATA_NAIK.test(x.judul)).length;
  const nTurun = n24.filter((x) => KATA_TURUN.test(x.judul)).length;
  const skew = nNaik + nTurun > 0 ? (nNaik - nTurun) / (nNaik + nTurun) : 0;
  const nHidup = sumber.filter((s) => s.status === 'HIDUP').length;
  const kurang = n24.length < 2;
  let arah: 'NAIK' | 'TURUN' | 'NETRAL' = 'NETRAL', kep: number | null = null;
  if (!kurang && Math.abs(skew) >= 0.5 && (nNaik + nTurun) >= 2) { arah = skew > 0 ? 'NAIK' : 'TURUN'; kep = Math.min(60, Math.round(30 + 10 * Math.min(1, vel / 3) + 10 * Math.abs(skew))); }
  const contoh = n24.slice(0, 3).map((x) => `“${x.judul.slice(0, 70)}” (${x.sumber})`).join(' · ');
  const teks = `sebutan 24h=${n24.length} vs garis dasar 7d=${garis.toFixed(1)}/hari (velositas ${vel.toFixed(2)}×) · leksikon naik=${nNaik} turun=${nTurun} (skew ${skew.toFixed(2)}) · ${nHidup} saluran hidup${kurang ? ' — BUKTI KURANG (sebutan <2, arah tak diterbitkan)' : ''}${contoh ? ' · ' + contoh : ''}`;
  return { kode: 'D', nama: 'ARSIP BERITA (8 saluran, termasuk blog resmi)', arah, keyakinan: kep, sinyal: `VELOSITAS=${vel.toFixed(2)}× SKEW=${skew.toFixed(2)}`, teks, nHidup, nTotal: sumber.length, buktiKurang: kurang || arah === 'NETRAL', sumber };
}

// ============================================================
// KANAL E — MAKRO REGIME (gerbang, bukan suara arah)
// ============================================================
async function kanalE(): Promise<KanalSadap> {
  const sumber: SumberSadap[] = [];
  const settle = await Promise.allSettled([
    ambil('https://api.coingecko.com/api/v3/coins/elsa?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false'),
    ambil('https://api.alternative.me/fng/?limit=8'),
    ambil('https://api.bybit.com/v5/market/tickers?category=linear&symbol=ELSAUSDT'),
  ]);
  let mcap: number | null = null, rank: number | null = null;
  if (settle[0].status === 'fulfilled' && settle[0].value.ok) {
    const d = R(settle[0].value.data);
    const md = R(d.market_data);
    mcap = N(md?.market_cap?.usd);
    rank = N(d.market_cap_rank);
    const chg = N(md?.price_change_percentage_24h);
    const vol = N(md?.total_volume?.usd);
    sumber.push({ id: 'E1', kanal: 'E', nama: 'CoinGecko ELSA', status: 'HIDUP', ms: settle[0].value.ms, lihat: `mcap ELSA $${mcap !== null ? Math.round(mcap).toLocaleString('en-US') : '—'} · rank #${rank ?? '—'} · Δ24h ${chg !== null ? chg.toFixed(2) + '%' : '—'} · vol $${vol !== null ? Math.round(vol).toLocaleString('en-US') : '—'}`, gagal: null, angka: { mcapElsa: mcap, rankElsa: rank, dHarga24h: chg, vol24: vol } });
  } else sumber.push({ id: 'E1', kanal: 'E', nama: 'CoinGecko ELSA', status: 'MATI', ms: null, lihat: '—', gagal: 'pelecak gagal', angka: {} });
  let fg: number | null = null, fgTrend = 0;
  if (settle[1].status === 'fulfilled' && settle[1].value.ok) {
    const arr = RA(R(settle[1].value.data).data).map(R);
    const v0 = N(arr[0]?.value);
    fg = v0;
    if (arr.length >= 8) {
      const v7 = N(arr[arr.length - 1]?.value);
      fgTrend = v0 !== null && v7 !== null ? v0 - v7 : 0;
    }
    sumber.push({ id: 'E2', kanal: 'E', nama: 'Fear & Greed (alternative.me)', status: 'HIDUP', ms: settle[1].value.ms, lihat: `F&G kini ${fg ?? '—'} (${String(arr[0]?.value_classification ?? '—')}) · Δ7d ${fgTrend >= 0 ? '+' : ''}${fgTrend}`, gagal: null, angka: { fg, dFg7d: fgTrend } });
  } else sumber.push({ id: 'E2', kanal: 'E', nama: 'Fear & Greed (alternative.me)', status: 'MATI', ms: null, lihat: '—', gagal: 'pelecak gagal', angka: {} });
  let elsaFund: number | null = null;
  if (settle[2].status === 'fulfilled' && settle[2].value.ok) {
    const l = RA(R(R(settle[2].value.data).result).list)[0];
    const fr = N(R(l)?.fundingRate), px = N(R(l)?.markPrice), pc = N(R(l)?.price24hPcnt);
    elsaFund = fr;
    sumber.push({ id: 'E3', kanal: 'E', nama: 'ELSA perp ticker (Bybit)', status: 'HIDUP', ms: settle[2].value.ms, lihat: `ELSA $${px?.toFixed(5) ?? '—'} · Δ24h ${pc !== null ? (pc * 100).toFixed(2) + '%' : '—'} · funding ${fr !== null ? (fr * 100).toFixed(4) + '% per interval' : '—'}`, gagal: null, angka: { funding: fr, mark: px, dHarga24h: pc !== null ? pc * 100 : null } });
  } else sumber.push({ id: 'E3', kanal: 'E', nama: 'ELSA perp ticker (Bybit)', status: 'MATI', ms: null, lihat: '—', gagal: 'pelecak gagal', angka: {} });
  // GERBANG REGIME — faktor disiplin tercetak
  let regime = 'NETRAL', fNaik = 1, fTurun = 1;
  const bagian: string[] = [];
  if (fg !== null && fg < 20) { regime = 'PANIK'; fNaik = 0.7; bagian.push(`F&G ${fg} <20 PANIK → suara NAIK ×0.7`); }
  else if (fg !== null && fg > 75) { regime = 'SERAKH'; fTurun = 0.7; bagian.push(`F&G ${fg} >75 SERAKH → suara TURUN ×0.7`); }
  if (elsaFund !== null && elsaFund > 0.0005) { fNaik = Math.min(fNaik, 0.9); bagian.push(`funding ELSA ${(elsaFund * 100).toFixed(3)}% ekstrem long → suara NAIK ×0.9`); }
  else if (elsaFund !== null && elsaFund < -0.0003) { fTurun = Math.min(fTurun, 0.9); bagian.push(`funding ELSA ${(elsaFund * 100).toFixed(3)}% ekstrem short → suara TURUN ×0.9`); }
  if (rank !== null) bagian.push(`rank ELSA #${rank} tercatat (mcap $${mcap !== null ? Math.round(mcap).toLocaleString('en-US') : '—'})`);
  const teks = bagian.join(' · ') || 'makro tanpa regime ekstrem terukur — tanpa pemangkasan';
  const nHidup = sumber.filter((s) => s.status === 'HIDUP').length;
  return { kode: 'E', nama: 'MAKRO REGIME (gerbang)', arah: 'NETRAL', keyakinan: null, sinyal: `REGIME=${regime} F_NAIK=${fNaik} F_TURUN=${fTurun}`, teks, nHidup, nTotal: sumber.length, buktiKurang: nHidup === 0, sumber };
}

// ============================================================
// KANAL F — RUJUKAN HARGA LINTAS SUMBER (koreksi deviasi)
// ============================================================
async function kanalF(): Promise<KanalSadap> {
  const sumber: SumberSadap[] = [];
  const harga: { nama: string; px: number | null; ms: number | null; vol: number | null }[] = [];
  const settle = await Promise.allSettled([
    ambil('https://api.bybit.com/v5/market/tickers?category=spot&symbol=ELSAUSDT'),
    ambil('https://api.mexc.com/api/v3/ticker/24hr?symbol=ELSAUSDT'),
    ambil('https://api.coingecko.com/api/v3/coins/elsa?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false'),
    ambil('https://api.coinpaprika.com/v1/search?q=ELSA&c=currencies&limit=5'),
    process.env.CC_KEY ? ambil(`https://min-api.cryptocompare.com/data/price?fsym=ELSA&tsyms=USD&apiKey=${process.env.CC_KEY}`) : Promise.resolve({ ok: false, ms: 0, data: null, teks: '', gagal: 'CC_KEY tak ada' } as Res),
  ]);
  if (settle[0].status === 'fulfilled' && settle[0].value.ok) {
    const l = RA(R(R(settle[0].value.data).result).list)[0];
    const px = N(R(l)?.lastPrice), vol = N(R(l)?.turnover24h);
    harga.push({ nama: 'Bybit spot', px, ms: settle[0].value.ms, vol });
    sumber.push({ id: 'F1', kanal: 'F', nama: 'Bybit spot ticker', status: px !== null ? 'HIDUP' : 'MATI', ms: settle[0].value.ms, lihat: `last $${px?.toFixed(5) ?? '—'} · turnover24h $${vol !== null ? Math.round(vol).toLocaleString('en-US') : '—'}`, gagal: px !== null ? null : 'payload tanpa lastPrice', angka: { harga: px, vol24: vol !== null ? Math.round(vol) : null } });
  } else sumber.push({ id: 'F1', kanal: 'F', nama: 'Bybit spot ticker', status: 'MATI', ms: null, lihat: '—', gagal: 'pelecak gagal', angka: {} });
  if (settle[1].status === 'fulfilled' && settle[1].value.ok) {
    const px = N(R(settle[1].value.data).lastPrice), vol = N(R(settle[1].value.data).quoteVolume);
    harga.push({ nama: 'MEXC', px, ms: settle[1].value.ms, vol });
    sumber.push({ id: 'F2', kanal: 'F', nama: 'MEXC ticker', status: px !== null ? 'HIDUP' : 'MATI', ms: settle[1].value.ms, lihat: `last $${px?.toFixed(5) ?? '—'} · vol24 $${vol !== null ? Math.round(vol).toLocaleString('en-US') : '—'}`, gagal: px !== null ? null : 'payload tanpa lastPrice', angka: { harga: px, vol24: vol !== null ? Math.round(vol) : null } });
  } else sumber.push({ id: 'F2', kanal: 'F', nama: 'MEXC ticker', status: 'MATI', ms: null, lihat: '—', gagal: 'pelecak gagal', angka: {} });
  if (settle[2].status === 'fulfilled' && settle[2].value.ok) {
    const px = N(R(R(R(settle[2].value.data).market_data).current_price)?.usd);
    harga.push({ nama: 'CoinGecko', px, ms: settle[2].value.ms, vol: null });
    sumber.push({ id: 'F3', kanal: 'F', nama: 'CoinGecko harga', status: px !== null ? 'HIDUP' : 'MATI', ms: settle[2].value.ms, lihat: `harga $${px?.toFixed(5) ?? '—'}`, gagal: px !== null ? null : 'payload tanpa harga', angka: { harga: px } });
  } else sumber.push({ id: 'F3', kanal: 'F', nama: 'CoinGecko harga', status: 'MATI', ms: null, lihat: '—', gagal: 'pelecak gagal', angka: {} });
  if (settle[3].status === 'fulfilled' && settle[3].value.ok) {
    const cur = RA(R(settle[3].value.data).currencies).map(R).find((c) => String(c.symbol ?? '').toUpperCase() === 'ELSA');
    const id = cur ? String(cur.id ?? '') : '';
    if (id) {
      const tk = await ambil(`https://api.coinpaprika.com/v1/tickers/${id}`);
      const q = tk.ok ? R(R(R(tk.data).quotes).USD) : {}; // harga di quotes.USD — bukan price_usd datar
      const px = tk.ok ? N(q.price) : null, vol = tk.ok ? N(q.volume_24h) : null;
      harga.push({ nama: 'CoinPaprika', px, ms: tk.ms ?? null, vol });
      sumber.push({ id: 'F4', kanal: 'F', nama: `CoinPaprika (${id})`, status: px !== null ? 'HIDUP' : 'MATI', ms: tk.ms ?? null, lihat: `harga $${px?.toFixed(5) ?? '—'} · vol24 $${vol !== null ? Math.round(vol).toLocaleString('en-US') : '—'}`, gagal: px !== null ? null : tk.gagal ?? 'ticker tanpa harga', angka: { harga: px, vol24: vol !== null ? Math.round(vol) : null } });
    } else sumber.push({ id: 'F4', kanal: 'F', nama: 'CoinPaprika', status: 'TIDAK_TERDAFTAR', ms: settle[3].value.ms, lihat: 'tak ada kandidat ELSA di hasil carian', gagal: null, angka: {} });
  } else sumber.push({ id: 'F4', kanal: 'F', nama: 'CoinPaprika', status: 'MATI', ms: null, lihat: '—', gagal: 'pelecak gagal', angka: {} });
  if (settle[4].status === 'fulfilled' && settle[4].value.ok) {
    const px = N(R(settle[4].value.data).USD);
    harga.push({ nama: 'CryptoCompare', px, ms: settle[4].value.ms, vol: null });
    sumber.push({ id: 'F5', kanal: 'F', nama: 'CryptoCompare', status: px !== null ? 'HIDUP' : 'MATI', ms: settle[4].value.ms, lihat: `harga $${px?.toFixed(5) ?? '—'}`, gagal: px !== null ? null : 'payload tanpa USD', angka: { harga: px } });
  } else sumber.push({ id: 'F5', kanal: 'F', nama: 'CryptoCompare', status: 'TERKUNCI-KEY', ms: null, lihat: 'butuh CC_KEY (env) — min-api kini menuntut kunci; diakui buta', gagal: null, angka: {} });
  // deviasi lintas sumber — koreksi harga bila ada sumber menyimpang
  const pxValid = harga.filter((h) => h.px !== null) as { nama: string; px: number; ms: number | null; vol: number | null }[];
  const nHidup = sumber.filter((s) => s.status === 'HIDUP').length;
  let teks = `rujukan ${nHidup} sumber hidup — deviasi tak terhitung`;
  if (pxValid.length >= 2) {
    const median = [...pxValid].sort((a, b) => a.px - b.px)[Math.floor((pxValid.length - 1) / 2)].px;
    const deviasi = pxValid.map((h) => ({ nama: h.nama, dev: ((h.px - median) / median) * 100 }));
    const maksDev = Math.max(...deviasi.map((d) => Math.abs(d.dev)));
    teks = `median ${pxValid.length} sumber $${median.toFixed(5)} — deviasi: ${deviasi.map((d) => `${d.nama} ${d.dev >= 0 ? '+' : ''}${d.dev.toFixed(2)}%`).join(', ')} · maks |dev| ${maksDev.toFixed(2)}% ${maksDev > 1 ? '— ADA SUMBER MENYIMPANG >1% (koreksi silang menyala)' : '— semua rata (<1%)'}`;
  }
  return { kode: 'F', nama: 'RUJUKAN HARGA LINTAS SUMBER', arah: 'NETRAL', keyakinan: null, sinyal: `DEV-Maks=${teks.match(/maks \|dev\| ([\d\.]+)%/)?.[1] ?? '—'}%`, teks, nHidup, nTotal: sumber.length, buktiKurang: nHidup < 2, sumber };
}

// ============================================================
// ORKESTRATOR — panen penuh + formula total + persistensi
// ============================================================
let cache: { at: number; data: PanenData } | null = null;
let jalan: Promise<PanenData> | null = null;
const BOBOT: Record<string, number> = { A: 0.3, B: 0.25, C: 0.2, D: 0.15 };
const PARUH: Record<string, number> = { A: 30, B: 240, C: 120, D: 360 }; // menit
export async function sadapTertinggi(jalanDari: PanenData['jalan'] = 'API'): Promise<PanenData> {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.data; // cache disatu-kan lintas pintu masuk — sumber ber-rate (GDELT/GeckoTerminal) tak boleh digempur tiap pintu beda
  if (jalan) return jalan;
  jalan = (async () => {
    const t0 = Date.now();
    const kanalList = await Promise.all([kanalA(), kanalB(), kanalC(), kanalD(), kanalE(), kanalF()]);
    const kanal: Record<string, KanalSadap> = {};
    for (const k of kanalList) kanal[k.kode] = k;
    // GERBANG REGIME dari kanal E
    const regimeTxt = kanal.E.sinyal;
    const fNaik = Number(regimeTxt.match(/F_NAIK=([\d\.]+)/)?.[1] ?? 1);
    const fTurun = Number(regimeTxt.match(/F_TURUN=([\d\.]+)/)?.[1] ?? 1);
    const gate = { regime: regimeTxt.match(/REGIME=(\w+)/)?.[1] ?? 'NETRAL', faktorNaik: fNaik, faktorTurun: fTurun, teks: kanal.E.teks };
    // PANEN TOTAL
    const buktiKurang: string[] = [];
    let pembilang = 0, penyebut = 0, suaraSearah = 0, suaraLawan = 0;
    for (const kode of ['A', 'B', 'C', 'D']) {
      const k = kanal[kode];
      if (k.buktiKurang || k.arah === 'NETRAL' || k.keyakinan === null) { if (k.buktiKurang) buktiKurang.push(kode); continue; }
      const w = BOBOT[kode];
      const segar = 1; // panen kini — data baru diambil sendiri hari ini
      const arahK = k.arah === 'NAIK' ? 1 : -1;
      const f = arahK > 0 ? fNaik : fTurun;
      pembilang += w * arahK * (k.keyakinan / 100) * segar * f;
      penyebut += w;
      if (arahK > 0) suaraSearah++; else suaraLawan++;
    }
    const nilai = penyebut > 0 ? pembilang / penyebut : 0;
    const arah: 'NAIK' | 'TURUN' | 'NETRAL' = nilai >= 0.15 ? 'NAIK' : nilai <= -0.15 ? 'TURUN' : 'NETRAL';
    const kuat = Math.abs(nilai) >= 1.0;
    const lemah = Math.abs(nilai) >= 0.4;
    const vonis = arah === 'NETRAL' ? 'NETRAL — tak ada sinyal dari bukti lebar' : `${kuat ? 'SINYAL KUAT' : lemah ? 'SINYAL LEMAH' : 'SINYAL TIPIS'} ${arah}`;
    const keyakinan = arah === 'NETRAL' ? null : Math.min(85, Math.round(Math.abs(nilai) * 70 + (suaraSearah + suaraLawan) * 8));
    const data: PanenData = {
      at: new Date(t0).toISOString(), durasiMs: Date.now() - t0, jalan: jalanDari, kanal, gate,
      panen: { arah, keyakinan, nilai: Math.round(nilai * 1000) / 1000, vonis, bobot: 'A=.30 B=.25 C=.20 D=.15 (E gerbang, F rujukan)', buktiKurang, suaraSearah, suaraLawan },
    };
    // persistensi — panen + riwayat + buku tanda
    try {
      fs.mkdirSync(DIR_SADAP, { recursive: true });
      fs.writeFileSync(F_PANEN, JSON.stringify(berihKemurnianDeep(data)));
      let lama: string[] = [];
      try { lama = fs.readFileSync(F_RIWAYAT, 'utf8').split('\n').filter(Boolean); } catch { /* riwayat baru */ }
      lama.push(JSON.stringify({ at: data.at, arah: data.panen.arah, nilai: data.panen.nilai, vonis: data.panen.vonis, gate: gate.regime, nHidup: Object.values(kanal).map((k) => `${k.kode}${k.nHidup}`).join('/') }));
      if (lama.length > CAP_RIWAYAT) lama = lama.slice(-CAP_RIWAYAT);
      fs.writeFileSync(F_RIWAYAT, lama.join('\n') + '\n');
      if (!fs.existsSync(F_TANDA)) {
        fs.writeFileSync(F_TANDA, JSON.stringify({
          dibuat: data.at, hukum: 'G7 dilarang hitung ganda — GRAVITAS membaca SADAP TERTINGGI sebagai SATU keluarga suara teraudit',
          tanda: [
            'CoinGecko coins/elsa dipakai sumber.ts (AR-E9) dan sadap C3/F3 — GRAVITAS hanya baca sadap; sumber.ts tak dibaca gravitas → tidak ganda di dalam GRAVITAS',
            'Bybit ticker dipakai bybit.ts (harga live) dan sadap B4/F1 — fakta beda: harga level vs funding/OI/Δ24h → deklarasi overlap, bukan ganda',
            'DEXScreener/GeckoTerminal dipakai sumber.ts dan sadap C1/C2 — konsumen beda (AR-E9 vs MEDAN TERSATU) → deklarasi overlap',
            'Kanal A raw depth vs paus.ts dinding order — beda fakta: agregat imbang bid/ask vs siluet dinding tunggal',
            'Δlikuidasi/Δholder/velositas berita memakai riwayat.jsonl sadap sendiri — baseline milik sadap, bukan karangan',
          ],
        }, null, 1));
      }
    } catch { /* persistensi gagal — data tetap dijawab jujur */ }
    cache = { at: Date.now(), data };
    return data;
  })();
  const hasil = await jalan;
  jalan = null;
  return hasil;
}
export function bacaPanen(): { data: PanenData | null; usia: number | null; kehidupan: 'HIDUP' | 'LAYU' } {
  const d = bacaUp<PanenData | null>(F_PANEN, null);
  if (!d) return { data: null, usia: null, kehidupan: 'LAYU' };
  const usia = Date.now() - Date.parse(d.at);
  return { data: d, usia, kehidupan: usia <= PANEN_MAX_USIA ? 'HIDUP' : 'LAYU' };
}
// JANTUNG SADAP — panen sendiri tiap 12 menit, tanpa menunggu panel dibuka
export function mulaiSadapTertinggi(): void {
  const g = globalThis as unknown as { __elsaSadapTimer?: NodeJS.Timeout };
  if (g.__elsaSadapTimer) return;
  void sadapTertinggi('HEARTBEAT').catch(() => null); // panen pertama saat server hidup
  g.__elsaSadapTimer = setInterval(() => { void sadapTertinggi('HEARTBEAT').catch(() => null); }, 12 * 60 * 1000);
}
