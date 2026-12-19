// ============================================================
// MICAPROFITA-ELSA · LMCF — LIVING MARKET CYCLE FORMULA (lmcf-v1)
// Infrastruktur baru PETA PARABOLIK (perintah pemilik 2026-12-04 +
// dokumen LMCF utuh yuyanaka.blogspot.com/2026/12/hauda.html:
// filosofi → historical intelligence → structure → cycle
// reconstruction → time → duration → price → pre-event →
// post-target → pattern matching → probability → living learning →
// walk-forward → continuous memory → final output).
//
// PUSAT INTEGRASI: LMCF meminjam formula tab lain TANPA menghitung
// ganda (audit implementasi asli 2026-12-04):
//   · aspek-pasar: zigzag/statistikLeg/faseKini/petaTangga/
//     backtestTangga/iramaDiriHarian DIIMPOR (murni, kini diekspor);
//     dilarang memanggil aspekPasar() — efek samping menulis
//     track-record.jsonl.
//   · bissbol: dibaca dari db snapshot kesan-terakhir.json READ-ONLY
//     (GET /api/elsa/bissbol = operasi mutating — DILARANG).
//   · radar-roso: db snapshot kesan-terakhir.json READ-ONLY.
//   · dompet-hold: db/elsa/dompet-hold.json READ-ONLY (variabel
//     pendukung — bukan bukti tunggal arah, perintah pemilik §3D).
//   · wallstreet: satu fetch internal dengan TTL 300 dtk + last-good
//     (pola self-fetch bissbol; kuota jaringan dijaga).
// HUKUM YANG TIDAK BOLEH DILANGGAR (dari dokumen LMCF §16):
//   L1 nol prediksi tanpa data — sampel kurang = NULL + "BUKTI KURANG".
//   L2 nol tanggal karangan — estimasi = distribusi histori koin itu
//      sendiri, selalu diiringi rentang awal-akhir + n.
//   L3 LL≠ATL, HH≠ATH, CHoCH≠pasti balik arah, BOS≠pasti lanjut,
//      support/resistance TIDAK selalu bertahan — semua probabilitas.
//   L4 kesalahan prediksi TIDAK dihapus — ledger diadili harga,
//      akurasi dilaporkan apa adanya.
//   L5 kemiripan historis ≠ kepastian masa depan.
//   L6 walk-forward dilarang melihat data setelah t prediksi.
//   L7 sumber berbeda pendapat DITULIS BERBEDA — tidak dipaksa sepaham.
// ============================================================
import fs from 'node:fs';
import {
  zigzag, statistikLeg, faseKini, petaTangga, backtestTangga, iramaDiriHarian,
  type Pivot, type Tangga, type Candle,
} from './aspek-pasar';
import { peristiwaUntukPeta } from './tokenomik'; // KALENDER TOKENOMIK RESMI — angka ber-tanggal keras (perintah pemilik 2026-12-13)

// ---------------- konstanta & path ----------------
const ROOT = '/home/z/my-project';
const DIR_LMCF = `${ROOT}/db/elsa/lmcf`;
const F_PRED = process.env.LMCF_F_PRED || `${DIR_LMCF}/prediksi.jsonl`; // override khusus ujian (ujian tak boleh menyentuh ledger hidup)
const F_MEM = process.env.LMCF_F_MEM || `${DIR_LMCF}/memori.json`;
const F_HARIAN = `${ROOT}/db/elsa/riwayat_harian.json`;
const F_RANK = `${ROOT}/db/elsa/aspek-pasar/rank.json`;
const F_EVENTS = `${ROOT}/db/elsa/aspek-pasar/events.json`;
const F_BISSBOL = `${ROOT}/db/elsa/bissbol/kesan-terakhir.json`;
const F_ROSO = `${ROOT}/db/elsa/radar-roso/kesan-terakhir.json`;
const F_DOMPET = `${ROOT}/db/elsa/dompet-hold.json`;
const BASE = 'http://127.0.0.1:3000';
const MAKS_LEDGER = 400;

// ---------------- util ----------------
const ISO = (t: number) => new Date(t).toISOString().slice(0, 10);
const BULAN_S = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const tglID = (ms: number) => { const d = new Date(ms); return `${d.getUTCDate()} ${BULAN_S[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };
const r1 = (v: number) => Math.round(v * 10) / 10;
const r2 = (v: number) => Math.round(v * 100) / 100;
const HARI_MS = 86_400_000;
type Angka = number | null;

function med(a: number[]): Angka {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
}
function pctile(a: number[], q: number): Angka {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  const i = Math.min(s.length - 1, Math.max(0, Math.round((s.length - 1) * q)));
  return s[i];
}
function bacaJson<T>(path: string): T | null {
  try { return JSON.parse(fs.readFileSync(path, 'utf8')) as T; } catch { return null; }
}
function num(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}
function tulisAtom(path: string, isi: string): void {
  try {
    fs.mkdirSync(DIR_LMCF, { recursive: true });
    fs.writeFileSync(`${path}.tmp`, isi);
    fs.renameSync(`${path}.tmp`, path);
  } catch { /* gagal tulis — API tetap jalan, NULL jujur di bagian lain */ }
}
function levelKehidupan(atIso: string | null | undefined): { kehidupan: string; umurMenit: Angka } {
  if (!atIso) return { kehidupan: 'TIDAK-ADA', umurMenit: null };
  const ms = Date.now() - new Date(atIso).getTime();
  const m = ms / 60000;
  return { kehidupan: m < 30 ? 'HIDUP' : m < 120 ? 'LAYU' : 'USANG', umurMenit: Math.round(m) };
}

// ---------------- tipe publik ----------------
export type Swing = { t: string; jenis: 'HH' | 'HL' | 'LH' | 'LL'; p: number; dari: number };
export type EventStruktur = { t: string; jenis: 'BOS' | 'CHoCH'; arah: 'BULLISH' | 'BEARISH'; level: number; teks: string };
export type LegSiklus = {
  arah: 'NAIK' | 'TURUN'; mulai: string; mulaiHarga: number; akhir: string; akhirHarga: number;
  pct: number; hari: number; ekstensiTercapai: string[]; nasib: 'LANJUT' | 'MENUA' | 'BERBALIK' | 'BERJALAN';
};
export type PrediksiWaktu = {
  kejadian: string; tglTengah: string | null; tglAwal: string | null; tglAkhir: string | null;
  hariTengah: Angka; hariAwal: Angka; hariAkhir: Angka;
  prob: Angka; n: number; bukti: string; sumber: string;
};
export type SkenarioPasca = { nama: string; prob: Angka; n: number; medianHari: Angka };
export type Milestone = { jenis: 'ATH' | 'ATL' | 'PUNCAK' | 'LANTAI'; harga: number; tgl: string; label: string; ordinal: number | null };
export type Milestones = { highs: Milestone[]; lows: Milestone[]; ath: Milestone; atl: Milestone };
export type AcuanJalur = { jenis: 'ATL_BARU' | 'ATH_BARU' | 'RETEST' | 'ANTARA'; ordinal: number | null; teks: string };
export type AnakTangga = { harga: number; label: string; tgl: string | null; kini: boolean };
export type TitikJalur = {
  langkah: number; arah: 'NAIK' | 'TURUN'; harga: number; dasar: string;
  acuan: AcuanJalur | null;
  peluangLegPct: Angka; peluangJalurPct: Angka;
  hariAwal: Angka; hariTengah: Angka; hariAkhir: Angka;
  tglAwal: string | null; tglTengah: string | null; tglAkhir: string | null;
  bukti: string;
};
export type PascaTitik = { nama: string; arah: 'NAIK' | 'TURUN' | 'SIDER'; prob: Angka; target: Angka; medianHari: Angka; acuan: string | null };
export type CabangJalur = {
  id: 'TURUN-DULU' | 'NAIK-DULU'; label: string; peluangPct: Angka;
  titik: TitikJalur[]; pascaTitikAkhir: PascaTitik[]; teks: string;
};
export type JalurData = {
  hargaMulai: number;
  mulai: { tgl: string; harga: number; fase: string; teks: string };
  tangga: AnakTangga[];
  cabang: CabangJalur[]; teksUtama: string; teksJujur: string;
};
export type SumberSuara = {
  kunci: string; nama: string; arah: 'NAIK' | 'TURUN' | 'NETRAL';
  keyakinan: Angka; bobot: number; dasar: string; kehidupan: string; umurMenit: Angka;
  alasan: string[];
};
export type PrediksiHidup = {
  id: string; at: string; jenis: string; hargaTarget: number; hargaEmit: number;
  tglTengah: string; tglAwal: string; tglAkhir: string;
  status: 'BELUM' | 'TEPAT' | 'TEMBUS' | 'MELESET' | 'KEWALUARSA' | 'GAGAL-ARAH'; atAdili: string | null; errWaktuHari: Angka;
  arah: 'NAIK' | 'TURUN';
  resHarga: Angka;            // harga realita saat node selesai
  overshootPct: Angka;        // seberapa jauh harga MENEMBUS melewati target
  jarakKematianPct: Angka;    // jarak harga-ke-target saat node mati (meleset/kewaluarsa/gagal-arah)
  rantaiDari: string | null;  // id node induk (hasil MESIN TEMBUS)
  catatanSalahJalan: string | null; // bukti kematian/pembalikan — TIDAK PERNAH DIHAPUS (L4)
};
export type NodeSalahJalan = {
  id: string; jenis: string; arah: 'NAIK' | 'TURUN'; hargaTarget: number;
  tglAwal: string; tglAkhir: string; status: string;
  resHarga: Angka; overshootPct: Angka; jarakKematianPct: Angka;
  rantaiDari: string | null; catatanSalahJalan: string | null;
};
export type SalahJalan = {
  pitaPct: Angka; sumberPita: string;
  aturan: string[]; // 4 mesin — jawaban 4 kasus pemilik
  kalibrasi: { nTepat: number; nTembus: number; nMeleset: number; nKewaluarsa: number; nGagalArah: number;
    errWaktuP50Hari: Angka; lebarJendelaHari: number; sumberLebar: string; deflasiPct: Angka; errHargaSelesaiPct: Angka; teks: string };
  rantai: NodeSalahJalan[];
  teks: string;
};
// ---------------- PETA VISUAL + RADAR NODE (lmcf-v2 — infrastruktur profesional) ----------------
export type TitikPeta = { t: string; p: number; jenis: 'MULAI' | 'PUNCAK' | 'LANTAI' | 'KINI' };
export type EventPeta = { t: string; jenis: 'BOS' | 'CHoCH'; arah: 'BULLISH' | 'BEARISH' };
export type KalenderPeta = { t: string; judul: string; tipe: string; dampak: string };
export type TitikCabangPeta = {
  langkah: number; arah: 'NAIK' | 'TURUN'; harga: number;
  tgl: string | null; tglAwal: string | null; tglAkhir: string | null;
  peluangJalurPct: Angka; acuanTeks: string | null;
};
export type CabangPeta = { id: string; label: string; peluangPct: Angka; titik: TitikCabangPeta[] };
export type PetaChart = {
  zigzag: TitikPeta[];
  closeTail: { t: string; c: number }[];
  support: { harga: number; sentuhan: number }[];
  resistance: { harga: number; sentuhan: number }[];
  ath: { harga: number; tgl: string | null; sumber: string } | null;
  atl: { harga: number; tgl: string | null; sumber: string } | null;
  kini: { t: string; harga: number; fase: string };
  horizon: { dari: string; ke: string };
  cabang: CabangPeta[];
  events: EventPeta[];
  kalender: KalenderPeta[];
  nodes: { id: string; jenis: string; arah: 'NAIK' | 'TURUN'; hargaTarget: number; tglAwal: string; tglAkhir: string; status: string }[];
};
export type NodeRadar = {
  id: string; jenis: string; arah: 'NAIK' | 'TURUN'; hargaTarget: number;
  jarakPct: Angka;
  tglAwal: string; tglAkhir: string; sisaHari: Angka; lebarJendelaHari: Angka;
  status: string; rantaiDari: string | null;
  pemicu: string;
  mesin: { kode: 'K1' | 'K2' | 'K3' | 'K4'; nama: string; teks: string }[];
};
export type Radar = { nBersenjata: number; nSelesai: number; node: NodeRadar[]; teks: string };

export type LMCFData = {
  at: string; simbol: string; mode: 'PENUH' | 'DEGRADED'; modeTeks: string;
  sumberCandle: string; nCandle: number; rentangHari: { dari: string; ke: string };
  hargaKini: Angka; sumberHarga: string | null; hargaCandle: number;
  kondisi: {
    fase: string; faseTeks: string; ddDariAthPct: Angka; naikDariAtlPct: Angka; posisiRangePct: Angka;
    volat14Pct: Angka; volRatio: Angka; iramaDiri: { irama30: Angka; vonis: string };
  };
  athAtl: {
    athCandle: number; atlCandle: number;
    athCG: { harga: number; tgl: string; sumber: string } | null;
    atlCG: { harga: number; tgl: string; sumber: string } | null;
    jarakHariAthAtl: Angka; kenaikanAtlAthPct: Angka; penurunanAthAtlPct: Angka; sumberTeks: string;
  };
  struktur: { swings: Swing[]; events: EventStruktur[]; support: { harga: number; sentuhan: number; dasar: string }[]; resistance: { harga: number; sentuhan: number; dasar: string }[]; teks: string };
  siklus: { posisiTeks: string; legs: LegSiklus[]; durasiNaik: { p25: Angka; p50: Angka; p75: Angka; n: number }; durasiTurun: { p25: Angka; p50: Angka; p75: Angka; n: number } };
  kejadianBerikut: {
    what: string; when: { tglTengah: string | null; tglAwal: string | null; tglAkhir: string | null; hariTengah: Angka };
    howLong: { kategori: string; medianHari: Angka; rentang: [Angka, Angka]; n: number };
    whatNext: string; howCertain: { prob: Angka; n: number; level: string; dasar: string };
  } | null;
  waktu: PrediksiWaktu[];
  durasi: { kategori: 'FAST' | 'NORMAL' | 'SLOW'; hariBerjalan: Angka; medianHistoris: Angka; p25: Angka; p75: Angka; n: number; teks: string };
  harga: { targetNaik: { harga: number; dasar: string; peluang: Angka; jarakPct: number }[]; targetTurun: { harga: number; dasar: string; peluang: Angka; jarakPct: number }[]; potensiNaikPct: Angka; potensiTurunPct: Angka; kedalamanKoreksiMedianPct: Angka };
  jalur: JalurData | null;
  salahJalan: SalahJalan;
  praKejadian: { turun: { ciri: { nama: string; teramati: boolean | null; bukti: string }[]; skorPct: Angka; teks: string }; naik: { ciri: { nama: string; teramati: boolean | null; bukti: string }[]; skorPct: Angka; teks: string } };
  pascaTarget: { ath: { skenario: SkenarioPasca[]; n: number; teks: string }; atl: { skenario: SkenarioPasca[]; n: number; teks: string } };
  pola: { kandidat: { tgl: string; skorMirip: number; ubah30HariPct: Angka; maxNaikPct: Angka; maxTurunPct: Angka }[]; teks: string };
  probabilitas: { skenario: { nama: string; prob: number; dasar: string }[]; metrik: { nPrediksi: number; akurasiPct: Angka; errWaktuMedianHari: Angka; errHargaMedianPct: Angka; kalibrasiTeks: string } };
  integrasi: { at: string; sumber: SumberSuara[]; vonis: { arah: string; skor: Angka; teks: string }; perbedaan: string[]; bobotTeks: string; catatanBissbol: string };
  belajar: {
    prediksi: { daftar: PrediksiHidup[]; skor: { total: number; tepat: number; tembus: number; meleset: number; belum: number; kewaluarsa: number; gagalArah: number; akurasiPct: Angka; errWaktuMedianHari: Angka; errHargaMedianPct: Angka } };
    walkForward: { nUji: number; akurasiArahPct: Angka; errWaktuMedianHari: Angka; errHargaMedianPct: Angka; catatan: string; at: string };
    memori: { teks: string; nLegNaik: number; nLegTurun: number; nEventStruktur: number };
  };
  laporan: { what: string; when: string; howLong: string; whatNext: string; howCertain: string; jalur: string };
  petaChart: PetaChart | null;
  radar: Radar;
  formula: Record<string, string>;
  kejujuran: string[];
};

// ---------------- sumber candle ----------------
type SumberCandle = { candle: Candle[]; sumber: string };
const cacheVenue = new Map<string, { at: number; data: SumberCandle }>();
const TTL_VENUE = 600_000;

function candleLokal(simbol: string): SumberCandle | null {
  if (simbol !== 'ELSAUSDT') return null;
  const j = bacaJson<{ data: Candle[] }>(F_HARIAN);
  if (j?.data?.length && j.data.length >= 40) {
    return { candle: j.data, sumber: 'db/elsa/riwayat_harian.json — memori harian sistem (penulis denyut.ts, candle tutup Bybit)' };
  }
  return null;
}
async function klineVenue(simbol: string, interval: string, limit: number): Promise<Candle[] | null> {
  const urls = [
    `https://api.bybit.com/v5/market/kline?category=spot&symbol=${simbol}&interval=${interval}&limit=${limit}`,
    `https://api.mexc.com/api/v3/klines?symbol=${simbol}&interval=${interval}&limit=${limit}`,
  ];
  for (const u of urls) {
    try {
      const ctl = new AbortController();
      const to = setTimeout(() => ctl.abort(), 12_000);
      const res = await fetch(u, { signal: ctl.signal });
      clearTimeout(to);
      if (!res.ok) continue;
      const j = (await res.json()) as { result?: { list?: unknown[][] }; data?: unknown[][] };
      const list = j.result?.list ?? j.data;
      if (!Array.isArray(list) || !list.length) continue;
      const raw = list.map((x) => x as (string | number)[]);
      // bybit DESC → balik; mexc ASC → langsung
      const asc = u.includes('bybit') ? [...raw].reverse() : raw;
      const out: Candle[] = asc.map((x) => ({
        t: Number(x[0]), o: Number(x[1]), h: Number(x[2]), l: Number(x[3]), c: Number(x[4]), v: Number(x[5]),
      })).filter((c) => c.t > 0 && c.c > 0);
      if (out.length >= 40) return out;
    } catch { /* venue gagal — lanjut cadangan */ }
  }
  return null;
}
async function ambilHarian(simbol: string): Promise<SumberCandle> {
  const lokal = candleLokal(simbol);
  if (lokal) return lokal;
  const hit = cacheVenue.get(simbol);
  if (hit && Date.now() - hit.at < TTL_VENUE) return hit.data;
  const c = await klineVenue(simbol, 'D', 300);
  if (!c) throw new Error(`candle harian ${simbol} tidak tersedia dari venue manapun — LMCF menolak mengarang`);
  const data = { candle: c, sumber: 'venue API harian (bybit→mexc), cache 10 mnt' };
  cacheVenue.set(simbol, { at: Date.now(), data });
  return data;
}

let hargaCache: { at: number; harga: number | null; sumber: string | null } | null = null;
async function hargaLive(simbol: string): Promise<{ harga: Angka; sumber: string | null }> {
  if (hargaCache && Date.now() - hargaCache.at < 60_000 && simbol === 'ELSAUSDT') {
    return { harga: hargaCache.harga, sumber: hargaCache.sumber };
  }
  const gatePair = `${simbol.replace(/USDT$/, '')}_USDT`;
  const urls = [
    { u: `https://api.bybit.com/v5/market/tickers?category=spot&symbol=${simbol}`, s: 'bybit ticker' },
    { u: `https://api.gateio.ws/api/v4/spot/tickers?currency_pair=${gatePair}`, s: 'gate ticker' },
    { u: `https://api.mexc.com/api/v3/ticker?symbol=${simbol}`, s: 'mexc ticker' },
  ];
  for (const { u, s } of urls) {
    try {
      const ctl = new AbortController();
      const to = setTimeout(() => ctl.abort(), 8_000);
      const res = await fetch(u, { signal: ctl.signal });
      clearTimeout(to);
      if (!res.ok) continue;
      const j = await res.json() as unknown;
      const o = (Array.isArray(j) ? j[0] : j) as { lastPrice?: string; last?: string; price?: string } | undefined;
      const p = num(parseFloat(o?.lastPrice ?? o?.last ?? o?.price ?? ''));
      if (p && p > 0) {
        if (simbol === 'ELSAUSDT') hargaCache = { at: Date.now(), harga: p, sumber: s };
        return { harga: p, sumber: s };
      }
    } catch { /* lanjut */ }
  }
  return { harga: null, sumber: null };
}

// ---------------- 1) struktur pasar: swing HH/HL/LH/LL + BOS/CHoCH + S/R ----------------
function hitungSwing(pivots: Pivot[]): Swing[] {
  const swings: Swing[] = [];
  let prevPuncak: Pivot | null = null, prevLantai: Pivot | null = null;
  for (const pv of pivots) {
    if (pv.tipe === 'PUNCAK') {
      if (prevPuncak) swings.push({ t: ISO(pv.t), jenis: pv.p > prevPuncak.p ? 'HH' : 'LH', p: pv.p, dari: prevPuncak.p });
      prevPuncak = pv;
    } else if (pv.tipe === 'LANTAI') {
      if (prevLantai) swings.push({ t: ISO(pv.t), jenis: pv.p > prevLantai.p ? 'HL' : 'LL', p: pv.p, dari: prevLantai.p });
      prevLantai = pv;
    }
  }
  return swings;
}

function hitungEventStruktur(candle: Candle[], pivots: Pivot[]): EventStruktur[] {
  // level berjalan dari pivot yang sudah terjadi (t pivot ≤ t candle);
  // close menembus PUNCAK lama saat tren TURUN = CHoCH BULLISH, saat tren NAIK/NETRAL = BOS BULLISH — mirror untuk bearish.
  const events: EventStruktur[] = [];
  const struktur = pivots.filter((p) => p.tipe === 'PUNCAK' || p.tipe === 'LANTAI');
  let iP = 0, puncakLevel: Pivot | null = null, lantaiLevel: Pivot | null = null;
  let trend: 'NETRAL' | 'NAIK' | 'TURUN' = 'NETRAL';
  let diAtas = false, diBawah = false;
  for (const c of candle) {
    while (iP < struktur.length && struktur[iP].t <= c.t) {
      const pv = struktur[iP++];
      if (pv.tipe === 'PUNCAK') puncakLevel = pv; else lantaiLevel = pv;
    }
    if (puncakLevel && c.c > puncakLevel.p && !diAtas) {
      diAtas = true; diBawah = false;
      const choch = trend === 'TURUN';
      events.push({
        t: ISO(c.t), jenis: choch ? 'CHoCH' : 'BOS', arah: 'BULLISH', level: puncakLevel.p,
        teks: `close $${c.c.toFixed(5)} menembus puncak struktur ${puncakLevel.p.toFixed(5)} (${choch ? 'lawan tren TURUN — karakter berubah' : 'searah — struktur dilanjutkan'})`,
      });
      trend = 'NAIK';
    }
    if (lantaiLevel && c.c < lantaiLevel.p && !diBawah) {
      diBawah = true; diAtas = false;
      const choch = trend === 'NAIK';
      events.push({
        t: ISO(c.t), jenis: choch ? 'CHoCH' : 'BOS', arah: 'BEARISH', level: lantaiLevel.p,
        teks: `close $${c.c.toFixed(5)} pecah lantai struktur ${lantaiLevel.p.toFixed(5)} (${choch ? 'lawan tren NAIK — karakter berubah' : 'searah — struktur dilanjutkan'})`,
      });
      trend = 'TURUN';
    }
    if (puncakLevel && c.c < puncakLevel.p * 0.995) diAtas = false; // kembali ke bawah — silang boleh menyala lagi
    if (lantaiLevel && c.c > lantaiLevel.p * 1.005) diBawah = false;
  }
  return events.slice(-8);
}

function hitungSR(candle: Candle[], pivots: Pivot[], harga: number) {
  const levels = pivots.filter((p) => p.tipe === 'PUNCAK' || p.tipe === 'LANTAI').map((p) => p.p);
  const zona: { harga: number; sentuhan: number; dasar: string }[] = [];
  const pakai = new Set<number>();
  for (const l of [...levels].sort((a, b) => a - b)) {
    if (pakai.has(l)) continue;
    const klaster = levels.filter((x) => Math.abs(x - l) / l <= 0.02);
    if (!klaster.length) continue;
    klaster.forEach((x) => pakai.add(x));
    const h = klaster.reduce((s, x) => s + x, 0) / klaster.length;
    let sentuhan = 0;
    for (const c of candle) {
      if (Math.abs(c.h - h) / h <= 0.02 || Math.abs(c.l - h) / h <= 0.02) sentuhan++;
    }
    zona.push({ harga: r7(h), sentuhan, dasar: `klaster ${klaster.length} pivot struktural (±2%)` });
  }
  const support = zona.filter((z) => z.harga < harga).sort((a, b) => b.harga - a.harga).slice(0, 4);
  const resistance = zona.filter((z) => z.harga >= harga).sort((a, b) => a.harga - b.harga).slice(0, 4);
  return { support, resistance };
}
const r7 = (v: number) => Math.round(v * 1e7) / 1e7;

// ---------------- 2) rekonstruksi siklus: legs + ekstensi + nasib ----------------
function hitungLegs(pivots: Pivot[], candle: Candle[]): LegSiklus[] {
  const idxOf = (t: number) => {
    let lo = 0, hi = candle.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (candle[m].t < t) lo = m + 1; else hi = m; }
    return lo;
  };
  const struktur = pivots.filter((p) => p.tipe === 'PUNCAK' || p.tipe === 'LANTAI');
  const legs: LegSiklus[] = [];
  for (let i = 1; i < struktur.length; i++) {
    const a = struktur[i - 1], b = struktur[i];
    const arah: 'NAIK' | 'TURUN' = a.tipe === 'LANTAI' && b.tipe === 'PUNCAK' ? 'NAIK' : a.tipe === 'PUNCAK' && b.tipe === 'LANTAI' ? 'TURUN' : (b.p >= a.p ? 'NAIK' : 'TURUN');
    const base = Math.min(a.p, b.p), top = Math.max(a.p, b.p);
    const rentang = Math.max(top - base, 1e-9);
    const i0 = idxOf(a.t), i1 = idxOf(b.t);
    const pot = candle.slice(i0, Math.min(i1 + 1, candle.length));
    const ekst: string[] = [];
    if (arah === 'NAIK') {
      const maks = pot.length ? Math.max(...pot.map((x) => x.h)) : b.p;
      const x = (maks - base) / rentang;
      if (x >= 1.272) ekst.push('x1.272');
      if (x >= 1.414) ekst.push('x1.414');
      if (x >= 1.618) ekst.push('x1.618');
      if (x >= 2.0) ekst.push('x2.0');
    } else {
      const min = pot.length ? Math.min(...pot.map((x) => x.l)) : b.p;
      const x = (top - min) / rentang;
      if (x >= 0.618) ekst.push('r0.618');
      if (x >= 1.0) ekst.push('r1.0');
      if (x >= 1.272) ekst.push('r1.272');
      if (x >= 1.618) ekst.push('r1.618');
    }
    // nasib: bandingkan pivot setara berikutnya
    let nasib: LegSiklus['nasib'] = 'BERJALAN';
    if (i + 2 < struktur.length) {
      const nextSame = struktur[i + 2];
      if (arah === 'NAIK') nasib = nextSame.p > b.p ? 'LANJUT' : nextSame.p < a.p ? 'BERBALIK' : 'MENUA';
      else nasib = nextSame.p < b.p ? 'LANJUT' : nextSame.p > a.p ? 'BERBALIK' : 'MENUA';
    }
    legs.push({
      arah, mulai: ISO(a.t), mulaiHarga: r7(a.p), akhir: ISO(b.t), akhirHarga: r7(b.p),
      pct: r1(((b.p - a.p) / a.p) * 100), hari: Math.max(1, Math.round((b.t - a.t) / HARI_MS)),
      ekstensiTercapai: ekst, nasib,
    });
  }
  return legs;
}

// ---------------- 3) mesin waktu: distribusi histori → tanggal ----------------
function waktuKeTarget(candle: Candle[], pivots: Pivot[], arah: 'NAIK' | 'TURUN', target: number): { hari: number[]; nLengkap: number; nKena: number } {
  // untuk tiap leg sejenis historis: berapa hari dari mulai leg sampai level target tersentuh
  // (k relatif terhadap rentang leg — level yang sama proporsinya). Hanya data ≤ leg (L6 tidak berlaku
  // di sini karena ini statistik deskriptif histori, bukan pengujian prediksi).
  const idxOf = (t: number) => {
    let lo = 0, hi = candle.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (candle[m].t < t) lo = m + 1; else hi = m; }
    return lo;
  };
  const struktur = pivots.filter((p) => p.tipe === 'PUNCAK' || p.tipe === 'LANTAI');
  const hari: number[] = [];
  let nLengkap = 0, nKena = 0;
  for (let i = 1; i + 1 < struktur.length; i++) {
    const a = struktur[i - 1], b = struktur[i];
    const legArah: 'NAIK' | 'TURUN' = a.tipe === 'LANTAI' ? 'NAIK' : a.tipe === 'PUNCAK' ? 'TURUN' : (b.p >= a.p ? 'NAIK' : 'TURUN');
    if (legArah !== arah) continue;
    const base = Math.min(a.p, b.p), top = Math.max(a.p, b.p);
    const rentang = Math.max(top - base, 1e-9);
    // k target relatif leg ini
    const k = arah === 'NAIK' ? (target - base) / rentang : (top - target) / rentang;
    if (k <= 0) continue;
    const i0 = idxOf(a.t), i1 = idxOf(b.t);
    const pot = candle.slice(i0, Math.min(i1 + 1, candle.length));
    nLengkap++;
    const hitIdx = pot.findIndex((x) => arah === 'NAIK' ? x.h >= base + rentang * k : x.l <= top - rentang * k);
    if (hitIdx >= 0) { hari.push(hitIdx + 1); nKena++; }
  }
  return { hari, nLengkap, nKena };
}

function prediksiWaktu(
  candle: Candle[], pivots: Pivot[], legs: LegSiklus[], peta: { lantai: Tangga[]; hilal: Tangga[]; destruksi: Tangga[] },
  harga: number, events: EventStruktur[], calender: { tanggal: string; tipe: string; judul: string; dampak: string; hariMenuju: number; tokenomik?: boolean }[],
): PrediksiWaktu[] {
  const out: PrediksiWaktu[] = [];
  const tglDari = (h: Angka) => (h == null ? null : ISO(Date.now() + Math.max(1, Math.round(h)) * HARI_MS));
  const statN = (hari: number[]) => ({
    p25: pctile(hari, 0.25), p50: med(hari), p75: pctile(hari, 0.75),
  });

  // a) tangga HILAL terdekat yang AKTIF
  const hilalAktif = peta.hilal.find((t) => t.status === 'AKTIF');
  if (hilalAktif) {
    const s = waktuKeTarget(candle, pivots, 'NAIK', hilalAktif.harga);
    const st = statN(s.hari);
    const prob = s.nLengkap > 0 ? r1((s.nKena / s.nLengkap) * 100) : null;
    out.push({
      kejadian: `breakout naik menyentuh ${hilalAktif.dasar.split(' ')[0]} $${hilalAktif.harga.toFixed(5)}`,
      tglTengah: tglDari(st.p50), tglAwal: tglDari(st.p25), tglAkhir: tglDari(st.p75),
      hariTengah: st.p50 == null ? null : r1(st.p50), hariAwal: st.p25 == null ? null : r1(st.p25), hariAkhir: st.p75 == null ? null : r1(st.p75),
      prob, n: s.nLengkap,
      bukti: `${s.nKena}/${s.nLengkap} leg naik historis menyentuh level proporsional ini — median ${st.p50 ?? '—'} hari dari mulai leg`,
      sumber: 'distribusi histori koin sendiri (candle harian sistem)',
    });
  }
  // b) tangga LANTAI/DESTRUKSI terdekat yang AKTIF
  const lantaiAktif = peta.lantai.find((t) => t.status === 'AKTIF');
  if (lantaiAktif) {
    const s = waktuKeTarget(candle, pivots, 'TURUN', lantaiAktif.harga);
    const st = statN(s.hari);
    const prob = s.nLengkap > 0 ? r1((s.nKena / s.nLengkap) * 100) : null;
    out.push({
      kejadian: `breakdown turun menyentuh ${lantaiAktif.dasar.split(' ').slice(0, 3).join(' ')} $${lantaiAktif.harga.toFixed(5)}`,
      tglTengah: tglDari(st.p50), tglAwal: tglDari(st.p25), tglAkhir: tglDari(st.p75),
      hariTengah: st.p50 == null ? null : r1(st.p50), hariAwal: st.p25 == null ? null : r1(st.p25), hariAkhir: st.p75 == null ? null : r1(st.p75),
      prob, n: s.nLengkap,
      bukti: `${s.nKena}/${s.nLengkap} leg turun historis menyentuh level proporsional ini — median ${st.p50 ?? '—'} hari dari puncak`,
      sumber: 'distribusi histori koin sendiri (candle harian sistem)',
    });
  }
  // c) pivot struktural berikutnya (selesai leg berjalan) → jendela CHoCH/BOS
  const struktur = pivots.filter((p) => p.tipe === 'PUNCAK' || p.tipe === 'LANTAI');
  const lastPivot = struktur[struktur.length - 1];
  if (lastPivot) {
    const umurHari = (Date.now() - lastPivot.t) / HARI_MS;
    const durs = legs.map((l) => l.hari);
    const st = statN(durs);
    if (st.p50 != null) {
      const sisa = Math.max(1, r1(st.p50 - umurHari));
      out.push({
        kejadian: `pivot struktural berikutnya (CHoCH/BOS kandidat) — umur leg berjalan ${r1(umurHari)} hari vs median leg ${st.p50}`,
        tglTengah: tglDari(sisa), tglAwal: tglDari(Math.max(1, sisa * 0.5)), tglAkhir: tglDari(Math.max(2, sisa * 1.6)),
        hariTengah: sisa, hariAwal: r1(Math.max(1, sisa * 0.5)), hariAkhir: r1(Math.max(2, sisa * 1.6)),
        prob: null, n: durs.length,
        bukti: `${durs.length} leg historis; median durasi ${st.p50} hari (p25 ${st.p25} · p75 ${st.p75}); umur leg ${r1(umurHari)} hari`,
        sumber: 'distribusi durasi leg koin sendiri',
      });
    }
  }
  // d) CHoCH arah lawan kini — jendela dari frekuensi historis event
  if (events.length >= 2) {
    const gaps: number[] = [];
    for (let i = 1; i < events.length; i++) {
      gaps.push(Math.max(1, Math.round((new Date(events[i].t).getTime() - new Date(events[i - 1].t).getTime()) / HARI_MS)));
    }
    const st = statN(gaps);
    const umur = Math.max(1, Math.round((Date.now() - new Date(events[events.length - 1].t).getTime()) / HARI_MS));
    out.push({
      kejadian: 'event struktur berikutnya (BOS/CHoCH dari frekuensi historis)',
      tglTengah: tglDari(Math.max(1, (st.p50 ?? umur) - umur)), tglAwal: tglDari(1), tglAkhir: tglDari(Math.max(2, (st.p75 ?? umur * 2) - umur)),
      hariTengah: st.p50 == null ? null : r1(Math.max(1, st.p50 - umur)), hariAwal: 1,
      hariAkhir: st.p75 == null ? null : r1(Math.max(2, st.p75 - umur)),
      prob: null, n: gaps.length,
      bukti: `median jeda antar event struktur ${st.p50 ?? '—'} hari; event terakhir ${events[events.length - 1].t} (${umur} hari lalu)`,
      sumber: 'frekuensi BOS/CHoCH historis koin sendiri',
    });
  }
  // e) kalender FAKTA — event terjadwal (bukan karangan; sumber events.json ber-URL)
  //    + KALENDER TOKENOMIK RESMI (kalender.json ber-URL + tingkat RESMI/TERVERIFIKASI/
  //    PERKIRAAN — tipe UNLOCK/VESTING/LISTING/DISTRIBUSI; tanggal keras, bukan estimasi)
  for (const ev of calender.filter((e) => e.hariMenuju >= 0 && e.hariMenuju <= 60 && (e.tipe === 'UNLOCK' || e.tipe === 'VESTING' || e.tipe === 'LISTING' || e.tipe === 'DISTRIBUSI'))) {
    out.push({
      kejadian: `${ev.tipe} terjadwal: ${ev.judul}`,
      tglTengah: ev.tanggal, tglAwal: ev.tanggal, tglAkhir: ev.tanggal,
      hariTengah: ev.hariMenuju, hariAwal: ev.hariMenuju, hariAkhir: ev.hariMenuju,
      prob: ev.tipe === 'UNLOCK' || ev.tipe === 'VESTING' ? 100 : null, n: 1,
      bukti: `${ev.dampak} — tanggal FAKTA ber-sumber, bukan estimasi`,
      sumber: ev.tokenomik ? 'kalender tokenomik resmi ber-URL' : 'kalender event ber-sumber URL',
    });
  }
  return out;
}

// ---------------- 4) mesin durasi: FAST/NORMAL/SLOW ----------------
function kategoriDurasi(hariBerjalan: Angka, p25: Angka, p75: Angka): 'FAST' | 'NORMAL' | 'SLOW' {
  if (hariBerjalan == null || p25 == null || p75 == null) return 'NORMAL';
  if (hariBerjalan < p25) return 'FAST';
  if (hariBerjalan > p75) return 'SLOW';
  return 'NORMAL';
}

// ---------------- 5) pra-kejadian: ciri sebelum turun besar / naik besar ----------------
function praKejadian(candle: Candle[], swings: Swing[], events: EventStruktur[], harga: number) {
  const n = candle.length;
  const last = candle[n - 1];
  const vol5 = candle.slice(-5).reduce((s, x) => s + x.v, 0) / 5;
  const volPrev = candle.slice(-15, -5).reduce((s, x) => s + x.v, 0) / 10;
  const ret = candle.slice(-14).map((x, i, arr) => i ? (x.c / arr[i - 1].c - 1) * 100 : 0).slice(1);
  const stdev = Math.sqrt(ret.reduce((s, x) => s + x * x, 0) / Math.max(1, ret.length));
  const retL = candle.slice(-28, -14).map((x, i, arr) => i ? (x.c / arr[i - 1].c - 1) * 100 : 0).slice(1);
  const stdevL = Math.sqrt(retL.reduce((s, x) => s + x * x, 0) / Math.max(1, retL.length));
  const swings6 = swings.slice(-6);
  const nLH = swings6.filter((s) => s.jenis === 'LH').length;
  const nHH = swings6.filter((s) => s.jenis === 'HH').length;
  const lastLantai = [...swings].reverse().find((s) => s.jenis === 'HL' || s.jenis === 'LL');
  const umur14 = (iso: string) => (Date.now() - new Date(iso).getTime()) / HARI_MS <= 21;
  const chB = events.find((e) => e.arah === 'BEARISH' && umur14(e.t));
  const chU = events.find((e) => e.arah === 'BULLISH' && umur14(e.t));

  const turun = {
    ciri: [
      { nama: 'LH berulang (≥2 dalam 6 swing)', teramati: nLH >= 2 ? true : nLH === 1 ? false : null, bukti: `${nLH} LH dalam 6 swing terakhir` },
      { nama: 'HH/HL melemah', teramati: swings6.length ? (nHH === 0 && nLH >= 1) : null, bukti: `komposisi 6 swing: ${swings6.map((s) => s.jenis).join(',') || '—'}` },
      { nama: 'volume menurun', teramati: volPrev > 0 ? vol5 < volPrev * 0.9 : null, bukti: `vol 5 hari ${Math.round(vol5)} vs 10 hari sebelumnya ${Math.round(volPrev)}` },
      { nama: 'volatilitas memanas', teramati: stdev > stdevL * 1.3, bukti: `stdev return 14h ${r2(stdev)}% vs 14h sebelumnya ${r2(stdevL)}%` },
      { nama: 'support struktural pecah', teramati: lastLantai ? last.c < lastLantai.p : null, bukti: lastLantai ? `close $${last.c.toFixed(5)} vs ${lastLantai.jenis} $${lastLantai.p.toFixed(5)}` : '—' },
      { nama: 'CHoCH/BOS bearish ≤21 hari', teramati: chB ? true : false, bukti: chB ? `${chB.t} ${chB.jenis} BEARISH level ${chB.level.toFixed(5)}` : 'tidak ada' },
      { nama: 'harga menolak resistance', teramati: null as boolean | null, bukti: 'diukur dari jarak ke resistance terdekat (lihat struktur)' },
    ],
  };
  const naik = {
    ciri: [
      { nama: 'LL melemah (HL muncul)', teramati: swings6.filter((s) => s.jenis === 'HL').length >= 1 ? true : false, bukti: `${swings6.filter((s) => s.jenis === 'HL').length} HL dalam 6 swing terakhir` },
      { nama: 'support bertahan (diuji & dipegang)', teramati: lastLantai ? last.c > lastLantai.p : null, bukti: lastLantai ? `close $${last.c.toFixed(5)} di atas ${lastLantai.jenis} $${lastLantai.p.toFixed(5)}` : '—' },
      { nama: 'CHoCH/BOS bullish ≤21 hari', teramati: chU ? true : false, bukti: chU ? `${chU.t} ${chU.jenis} BULLISH level ${chU.level.toFixed(5)}` : 'tidak ada' },
      { nama: 'HH terbentuk', teramati: swings6.length ? nHH >= 1 : null, bukti: `${nHH} HH dalam 6 swing terakhir` },
      { nama: 'volume menguat', teramati: volPrev > 0 ? vol5 > volPrev * 1.1 : null, bukti: `vol 5 hari ${Math.round(vol5)} vs 10 hari sebelumnya ${Math.round(volPrev)}` },
      { nama: 'volatilitas mereda (dasar matang)', teramati: stdev < stdevL * 0.8, bukti: `stdev return 14h ${r2(stdev)}% vs 14h sebelumnya ${r2(stdevL)}%` },
    ],
  };
  const skor = (c: { teramati: boolean | null }[]) => {
    const t = c.filter((x) => x.teramati === true).length;
    const d = c.filter((x) => x.teramati !== null).length;
    return d ? Math.round((t / d) * 100) : null;
  };
  return {
    turun: { ciri: turun.ciri, skorPct: skor(turun.ciri), teks: skor(turun.ciri) == null ? 'BUKTI KURANG' : `ciri pra-penurunan besar teramati ${skor(turun.ciri)}% dari ciri yang bisa diukur (bukan kepastian — L3/L5)` },
    naik: { ciri: naik.ciri, skorPct: skor(naik.ciri), teks: skor(naik.ciri) == null ? 'BUKTI KURANG' : `ciri pra-kenaikan besar teramati ${skor(naik.ciri)}% dari ciri yang bisa diukur (bukan kepastian — L3/L5)` },
  };
}

// ---------------- 6) pasca-target: apa yang terjadi setelah ATH/ATL-gejala ----------------
// DESAIN JUJUR: 3 jalur pertama = FIRST-HIT (saling meniadakan — mana yang terjadi
// DULU dalam 30 hari yang menang bucket) → distribusi berjumlah ≤100%. Dua entri
// terakhir = keadaan akhir independen (diberi label, tidak digabung ke jalur).
function pascaTarget(pivots: Pivot[], candle: Candle[]) {
  const idxOf = (t: number) => {
    let lo = 0, hi = candle.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (candle[m].t < t) lo = m + 1; else hi = m; }
    return lo;
  };
  const struktur = pivots.filter((p) => p.tipe === 'PUNCAK' || p.tipe === 'LANTAI');
  const jalur: Record<string, number[]> = {};   // first-hit (eksklusif)
  const keadaan: Record<string, number[]> = {}; // keadaan akhir (independen)
  const catat = (map: Record<string, number[]>, k: string, hari: number) => {
    map[k] ??= []; map[k].push(hari);
  };
  let nPuncak = 0, nLantai = 0;
  for (let i = 0; i < struktur.length; i++) {
    const pv = struktur[i];
    const i0 = idxOf(pv.t);
    const pot = candle.slice(i0 + 1, Math.min(candle.length - 1, i0 + 30) + 1);
    if (!pot.length) continue;
    if (pv.tipe === 'PUNCAK') {
      nPuncak++;
      const lantaiLevel = struktur[i + 1];
      let kena = false;
      for (let k = 0; k < pot.length && !kena; k++) {
        const x = pot[k];
        if (x.h > pv.p * 1.02) { catat(jalur, 'ATH_BARU — lanjut naik', k + 1); kena = true; }
        else if ((x.l / pv.p - 1) * 100 <= -15) { catat(jalur, 'REJECTION → koreksi ≥15%', k + 1); kena = true; }
        else if (lantaiLevel && x.c < lantaiLevel.p) { catat(jalur, 'PECAH lantai leg (CHoCH/BOS bearish)', k + 1); kena = true; }
      }
      if (!kena) catat(jalur, 'tanpa kejadian 30 hari (jalan biasa)', pot.length);
      const nextPuncak = struktur[i + 2];
      if (nextPuncak && nextPuncak.p < pv.p) catat(keadaan, 'LH terbentuk (keadaan akhir)', Math.max(1, Math.round((nextPuncak.t - pv.t) / HARI_MS)));
      const hi = Math.max(...pot.map((x) => x.h)), lo = Math.min(...pot.map((x) => x.l));
      if ((hi - lo) / pv.p * 100 <= 10) catat(keadaan, 'KONSOLIDASI rentang ≤10% (keadaan akhir)', pot.length);
    } else {
      nLantai++;
      let kena = false;
      for (let k = 0; k < pot.length && !kena; k++) {
        const x = pot[k];
        if (x.l < pv.p * 0.98) { catat(jalur, 'ATL_BARU — jatuh lagi', k + 1); kena = true; }
        else if ((x.h / pv.p - 1) * 100 >= 15) { catat(jalur, 'RECOVERY ≥15% (pantulan hidup)', k + 1); kena = true; }
      }
      if (!kena) catat(jalur, 'dasar dipegang 30 hari (jalan biasa)', pot.length);
      const puncakLama = struktur[i - 2];
      if (puncakLama && pot.some((x) => x.c > puncakLama.p)) catat(keadaan, 'rebut puncak lama (keadaan akhir)', pot.findIndex((x) => x.c > puncakLama.p) + 1);
      const hi = Math.max(...pot.map((x) => x.h)), lo = Math.min(...pot.map((x) => x.l));
      if ((hi - lo) / pv.p * 100 <= 10) catat(keadaan, 'KONSOLIDASI dasar ≤10% (keadaan akhir)', pot.length);
    }
  }
  const susun = (map: Record<string, number[]>, namaList: string[], n: number) =>
    namaList.map((nama) => ({
      nama,
      prob: n ? r1(((map[nama]?.length ?? 0) / n) * 100) : null,
      n: map[nama]?.length ?? 0,
      medianHari: map[nama]?.length ? med(map[nama]) : null,
    }));
  const athSk = susun(jalur, ['ATH_BARU — lanjut naik', 'REJECTION → koreksi ≥15%', 'PECAH lantai leg (CHoCH/BOS bearish)', 'tanpa kejadian 30 hari (jalan biasa)'], nPuncak)
    .concat(susun(keadaan, ['LH terbentuk (keadaan akhir)', 'KONSOLIDASI rentang ≤10% (keadaan akhir)'], nPuncak));
  const atlSk = susun(jalur, ['ATL_BARU — jatuh lagi', 'RECOVERY ≥15% (pantulan hidup)', 'dasar dipegang 30 hari (jalan biasa)'], nLantai)
    .concat(susun(keadaan, ['rebut puncak lama (keadaan akhir)', 'KONSOLIDASI dasar ≤10% (keadaan akhir)'], nLantai));
  const teksJalur = '4 entri pertama = jalur FIRST-HIT saling meniadakan (mana yang terjadi dulu, jumlah ≤100%) · entri berlabel keadaan akhir = independen';
  return {
    ath: { skenario: athSk, n: nPuncak, teks: `${nPuncachTeks(nPuncak)} · ${teksJalur}` },
    atl: { skenario: atlSk, n: nLantai, teks: `${nPuncachTeks(nLantai)} · ${teksJalur}` },
  };
}

// ---------------- 6a) MILESTONE REKOR — "untuk capai ath atau atl kesekian" ----------------
// Perintah pemilik 2026-12-04: tiap waypoint harus JELAS diturunkan/dinaikkan
// untuk mencapai rekor tertentu (ATH/ATL kesekian), bukan sekadar angka.
// Rekor = ATH/ATL dua sumber (candle lokal + gabungan venue — ambil yang
// ekstrem, sebut sumbernya) + pivot zigzag berurutan (puncak/lantai ke-N).
function hitungMilestones(
  pivots: Pivot[],
  rank: { ath: number; athDate: string; atl: number; atlDate: string; sumber: string } | null,
  athCandle: number, atlCandle: number, candle: Candle[],
): Milestones {
  const puncak = pivots.filter((p) => p.tipe === 'PUNCAK');
  const lantai = pivots.filter((p) => p.tipe === 'LANTAI');
  const highs: Milestone[] = puncak.map((p, i) => ({
    jenis: 'PUNCAK', harga: r7(p.p), tgl: ISO(p.t),
    label: `puncak lokal ke-${i + 1} dari ${puncak.length}`, ordinal: i + 1,
  }));
  const lows: Milestone[] = lantai.map((p, i) => ({
    jenis: 'LANTAI', harga: r7(p.p), tgl: ISO(p.t),
    label: `lantai lokal ke-${i + 1} dari ${lantai.length}`, ordinal: i + 1,
  }));
  const pakaiAth = (rank?.ath ?? -Infinity) >= athCandle;
  const ath: Milestone = {
    jenis: 'ATH', harga: r7(pakaiAth ? rank!.ath : athCandle),
    tgl: pakaiAth ? (rank?.athDate?.slice(0, 10) ?? '—') : ISO(candle.find((c) => c.h === athCandle)?.t ?? Date.now()),
    label: pakaiAth ? 'ATH gabungan venue' : 'ATH candle lokal', ordinal: 1,
  };
  const pakaiAtl = (rank?.atl ?? Infinity) <= atlCandle;
  const atl: Milestone = {
    jenis: 'ATL', harga: r7(pakaiAtl ? rank!.atl : atlCandle),
    tgl: pakaiAtl ? (rank?.atlDate?.slice(0, 10) ?? '—') : ISO(candle.find((c) => c.l === atlCandle)?.t ?? Date.now()),
    label: pakaiAtl ? 'ATL gabungan venue' : 'ATL candle lokal', ordinal: 1,
  };
  return { highs, lows, ath, atl };
}

// acuan satu waypoint: "setinggi/serendah ini = untuk capai apa"
function acuanTitik(p: number, arah: 'NAIK' | 'TURUN', ms: Milestones): AcuanJalur | null {
  const f$ = (v: number) => `$${v.toFixed(v < 0.1 ? 5 : 4)}`;
  if (arah === 'TURUN') {
    const lows = [...ms.lows, { ...ms.atl }].sort((a, b) => b.harga - a.harga);
    if (p < ms.atl.harga * 0.995) {
      return {
        jenis: 'ATL_BARU', ordinal: (ms.atl.ordinal ?? 1) + 1,
        teks: `ATL BARU — menembus ATL sepanjang usia koin ${f$(ms.atl.harga)} (${ms.atl.tgl}) → rekor terendah ke-${(ms.atl.ordinal ?? 1) + 1}`,
      };
    }
    const kena = lows.find((m) => Math.abs(p / m.harga - 1) <= 0.02);
    if (kena) {
      const bawah = lows.find((m) => m.harga < kena.harga * 0.98);
      return {
        jenis: 'RETEST', ordinal: kena.ordinal,
        teks: `retest ${kena.jenis === 'ATL' ? 'ATL sepanjang usia koin' : kena.label} ${f$(kena.harga)} (${kena.tgl})` +
          (bawah ? ` — pecah lagi → menuju ${bawah.jenis === 'ATL' ? `ATL ${f$(bawah.harga)}` : `${bawah.label} ${f$(bawah.harga)}`}` : ''),
      };
    }
    const atas = lows.filter((m) => m.harga > p).slice(-1)[0];
    const bawah = lows.find((m) => m.harga < p);
    if (atas && bawah) {
      return {
        jenis: 'ANTARA', ordinal: null,
        teks: `mendarat antara ${atas.jenis === 'ATL' ? 'ATL' : atas.label} ${f$(atas.harga)} dan ${bawah.jenis === 'ATL' ? 'ATL' : bawah.label} ${f$(bawah.harga)} — pecah ${f$(bawah.harga)} → menuju ${bawah.harga <= ms.atl.harga * 1.005 ? `ATL ${f$(ms.atl.harga)}` : bawah.label}`,
      };
    }
    return { jenis: 'ANTARA', ordinal: null, teks: 'di luar semua rekor lantai historis — ZONA TANPA PENGALAMAN (L1)' };
  }
  const highs = [...ms.highs, { ...ms.ath }].sort((a, b) => b.harga - a.harga);
  if (p > ms.ath.harga * 1.005) {
    return {
      jenis: 'ATH_BARU', ordinal: (ms.ath.ordinal ?? 1) + 1,
      teks: `ATH BARU — melampaui ATH sepanjang usia koin ${f$(ms.ath.harga)} (${ms.ath.tgl}) → rekor tertinggi ke-${(ms.ath.ordinal ?? 1) + 1}`,
    };
  }
  const kena = highs.find((m) => Math.abs(p / m.harga - 1) <= 0.02);
  if (kena) {
    const atas = highs.find((m) => m.harga > kena.harga * 1.02);
    return {
      jenis: 'RETEST', ordinal: kena.ordinal,
      teks: `retest ${kena.jenis === 'ATH' ? 'ATH sepanjang usia koin' : kena.label} ${f$(kena.harga)} (${kena.tgl}) — tembus ini = ${kena.jenis === 'ATH' ? `ATH BARU ke-${(ms.ath.ordinal ?? 1) + 1}` : 'menembus struktur lebih tinggi'}` +
        (atas ? ` → selanjutnya ${atas.jenis === 'ATH' ? `ATH ${f$(atas.harga)}` : `${atas.label} ${f$(atas.harga)}`}` : ''),
    };
  }
  const atas = highs.filter((m) => m.harga > p).slice(-1)[0];
  const bawah = highs.find((m) => m.harga <= p);
  if (atas && bawah) {
    return {
      jenis: 'ANTARA', ordinal: null,
      teks: `di atas ${bawah.jenis === 'ATH' ? 'ATH' : bawah.label} ${f$(bawah.harga)}, di bawah ${atas.jenis === 'ATH' ? 'ATH' : atas.label} ${f$(atas.harga)} — tembus ${f$(atas.harga)} → menuju ${atas.jenis === 'ATH' ? `ATH ${f$(ms.ath.harga)} → lewati = ATH BARU` : atas.label}`,
    };
  }
  return { jenis: 'ANTARA', ordinal: null, teks: 'di luar semua rekor puncak historis — ZONA TANPA PENGALAMAN (L1)' };
}

// tangga rekor ATL→ATH + penanda harga kini (dirender di UI)
function susunTangga(ms: Milestones, harga: number): AnakTangga[] {
  const raw: AnakTangga[] = [
    { harga: ms.atl.harga, label: 'ATL', tgl: ms.atl.tgl, kini: false },
    ...ms.lows.map((m) => ({ harga: m.harga, label: `lantai-${m.ordinal}`, tgl: m.tgl, kini: false as boolean })),
    ...ms.highs.map((m) => ({ harga: m.harga, label: `puncak-${m.ordinal}`, tgl: m.tgl, kini: false as boolean })),
    { harga: ms.ath.harga, label: 'ATH', tgl: ms.ath.tgl, kini: false },
  ].sort((a, b) => a.harga - b.harga);
  const out: AnakTangga[] = [];
  for (const a of raw) {
    const last = out[out.length - 1];
    if (last && Math.abs(a.harga / last.harga - 1) <= 0.02) {
      const rekA = a.label === 'ATL' || a.label === 'ATH';
      const rekL = last.label === 'ATL' || last.label === 'ATH';
      if (rekA && !rekL) out[out.length - 1] = a; // rekor menang atas pivot setara
      continue;
    }
    out.push(a);
  }
  const kini: AnakTangga = { harga: r7(harga), label: 'HARGA KINI', tgl: null, kini: true };
  const idx = out.findIndex((x) => x.harga > harga);
  if (idx === -1) out.push(kini); else out.splice(idx, 0, kini);
  return out;
}

// ---------------- 6b) JALUR HARGA — peta parabolik berurutan ----------------
// Pertanyaan pemilik 2026-12-04: "harga akan DITURUNKAN ke sekian untuk
// mencapai hilal tertentu; nanti naik ke sekian; di sekian apakah hilalnya
// akan diturunkan atau dinaikkan — kita harus tahu". Dijawab dengan RANTAI
// WAYPOINT yang seluruh angkanya dari histori koin sendiri, bukan karangan:
//   langkah 1 = tangga aktif terdekat (petaTangga aspek-pasar) + mesin waktu;
//   langkah 2 = pasangan leg historis TURUN→NAIK / NAIK→TURUN → sasaran
//               struktur berikutnya + peluang empiris "berapa banyak pasangan
//               leg yang menyapu setinggi itu";
//   langkah 3 = distribusi pasca-target (§6) → "di titik itu, apa berikutnya"
//               lengkap harga sasaran tiap cabang.
// Peluang jalur = produk peluang bersyarat (ditulis eksplisit). Cabang
// TIDAK dipaksa satu: TURUN-dulu dan NAIK-dulu ditulis berdua (L7).
function hitungJalur(
  harga: number, legs: LegSiklus[],
  peta: { lantai: Tangga[]; hilal: Tangga[]; destruksi: Tangga[] },
  pasca: { ath: { skenario: SkenarioPasca[]; n: number }; atl: { skenario: SkenarioPasca[]; n: number } },
  waktu: PrediksiWaktu[], nowMs: number, athPuncak: number, atlDasar: number,
  ms: Milestones, faseNama: string,
): JalurData | null {
  const f$ = (v: number) => `$${v.toFixed(v < 0.1 ? 5 : 4)}`;
  const tgDari = (h: Angka, baseMs: number | null): string | null =>
    h == null || baseMs == null ? null : ISO(baseMs + Math.max(1, Math.round(h)) * HARI_MS);
  const statHari = (h: number[]) => ({ p25: pctile(h, 0.25), p50: med(h), p75: pctile(h, 0.75) });
  const sc = (list: SkenarioPasca[], potongan: string) => list.find((s) => s.nama.startsWith(potongan)) ?? null;

  // statistik pasangan leg (semua leg di sini utuh pivot→pivot)
  const pasangTN: { naikPct: number; reclaim: number; hariNaik: number }[] = [];
  const pasangNT: { turunPct: number; hariTurun: number }[] = [];
  for (let i = 0; i + 1 < legs.length; i++) {
    const a = legs[i], b = legs[i + 1];
    if (a.arah === 'TURUN' && b.arah === 'NAIK' && -a.pct > 1) pasangTN.push({ naikPct: b.pct, reclaim: b.pct / -a.pct, hariNaik: b.hari });
    if (a.arah === 'NAIK' && b.arah === 'TURUN' && -b.pct > 1) pasangNT.push({ turunPct: -b.pct, hariTurun: b.hari });
  }

  const wTurun = waktu.find((w) => w.kejadian.startsWith('breakdown')) ?? null;
  const wNaik = waktu.find((w) => w.kejadian.startsWith('breakout')) ?? null;
  const lantai1 = peta.lantai.find((t) => t.status === 'AKTIF') ?? null;
  const hilal1 = peta.hilal.find((t) => t.status === 'AKTIF') ?? null;
  const destruksi1 = peta.destruksi.find((t) => t.status === 'AKTIF') ?? null;
  const cabang: CabangJalur[] = [];

  // ---- JALUR A: TURUN dulu ke lantai → NAIK ke hilal → di hilal: apa berikutnya ----
  if (lantai1) {
    const naikMed = med(pasangTN.map((p) => p.naikPct));
    // sasaran langkah 2 REALISTIS: median absolut leg naik pasangan TURUN→NAIK
    // (median rasio reclaim tidak dipakai — saat proyeksi turun lebih dalam dari
    // histori, rasio menggelembungkan sasaran di luar yang pernah terjadi, L1);
    // hilal struktural tampil sebagai lanjutan pasca-waypoint
    const sasaran2 = naikMed != null && naikMed > 0
      ? { harga: lantai1.harga * (1 + naikMed / 100), dasar: `pemulihan median pasangan leg TURUN→NAIK: +${r1(naikMed)}% dari lantai` + (hilal1 && hilal1.harga > lantai1.harga ? ` — goal struktural berikut: hilal ${f$(hilal1.harga)}` : ''), butuhPct: naikMed }
      : (hilal1 && hilal1.harga > lantai1.harga)
        ? { harga: hilal1.harga, dasar: hilal1.dasar, butuhPct: (hilal1.harga / lantai1.harga - 1) * 100 }
        : null;
    if (sasaran2) {
      const sapu = pasangTN.length ? pasangTN.filter((p) => p.naikPct >= sasaran2.butuhPct).length : 0;
      const peluang2: Angka = pasangTN.length >= 2 ? r1((sapu / pasangTN.length) * 100) : null;
      const recov = sc(pasca.atl.skenario, 'RECOVERY');
      const hilalLanjut = peta.hilal.find((t) => t.status === 'AKTIF' && t.harga > sasaran2.harga) ?? null;
      const hariNaik = statHari(pasangTN.map((p) => p.hariNaik));
      const baseA = wTurun?.hariTengah != null ? nowMs + wTurun.hariTengah * HARI_MS : null;
      const baseAwal = wTurun?.hariAwal != null ? nowMs + wTurun.hariAwal * HARI_MS : null;
      const baseAakhir = wTurun?.hariAkhir != null ? nowMs + wTurun.hariAkhir * HARI_MS : null;
      const t1: TitikJalur = {
        langkah: 1, arah: 'TURUN', harga: lantai1.harga, dasar: lantai1.dasar,
        acuan: acuanTitik(lantai1.harga, 'TURUN', ms),
        peluangLegPct: wTurun?.prob ?? null, peluangJalurPct: wTurun?.prob ?? null,
        hariAwal: wTurun?.hariAwal ?? null, hariTengah: wTurun?.hariTengah ?? null, hariAkhir: wTurun?.hariAkhir ?? null,
        tglAwal: wTurun?.tglAwal ?? null, tglTengah: wTurun?.tglTengah ?? null, tglAkhir: wTurun?.tglAkhir ?? null,
        bukti: wTurun?.bukti ?? `lantai struktur nyata ${f$(lantai1.harga)} — peluang sentuh tidak terukur (BUKTI KURANG)`,
      };
      const t2: TitikJalur = {
        langkah: 2, arah: 'NAIK', harga: r7(sasaran2.harga), dasar: sasaran2.dasar,
        acuan: acuanTitik(r7(sasaran2.harga), 'NAIK', ms),
        peluangLegPct: peluang2, peluangJalurPct: peluang2 != null && t1.peluangLegPct != null ? r1((t1.peluangLegPct * peluang2) / 100) : null,
        hariAwal: hariNaik.p25, hariTengah: hariNaik.p50, hariAkhir: hariNaik.p75,
        tglAwal: tgDari(hariNaik.p25, baseAwal), tglTengah: tgDari(hariNaik.p50, baseA), tglAkhir: tgDari(hariNaik.p75, baseAakhir),
        bukti: `perlu leg naik +${r1(sasaran2.butuhPct)}% dari lantai; ${sapu}/${pasangTN.length} pasangan leg TURUN→NAIK historis menyapu setinggi itu` +
          (recov?.prob != null ? ` · pantulan ≥15% pasca-lantai ${recov.prob}% (n=${pasca.atl.n})` : ''),
      };
      const pascaA: PascaTitik[] = [];
      const sLanjut = sc(pasca.ath.skenario, 'ATH_BARU');
      if (sLanjut) pascaA.push({ nama: 'DINAIKKAN lagi (lanjut parabola)', arah: 'NAIK', prob: sLanjut.prob, target: hilalLanjut?.harga ?? athPuncak, medianHari: sLanjut.medianHari, acuan: acuanTitik(hilalLanjut?.harga ?? athPuncak, 'NAIK', ms)?.teks ?? null });
      const sRej = sc(pasca.ath.skenario, 'REJECTION');
      if (sRej) pascaA.push({ nama: 'DITURUNKAN lagi (rejection koreksi ≥15%)', arah: 'TURUN', prob: sRej.prob, target: lantai1.harga, medianHari: sRej.medianHari, acuan: acuanTitik(lantai1.harga, 'TURUN', ms)?.teks ?? null });
      const sPecah = sc(pasca.ath.skenario, 'PECAH');
      if (sPecah) { const tgtPecah = peta.destruksi.find((t) => t.status === 'AKTIF' && t.harga < lantai1.harga)?.harga ?? atlDasar; pascaA.push({ nama: 'DITURUNKAN lagi (pecah lantai leg)', arah: 'TURUN', prob: sPecah.prob, target: tgtPecah, medianHari: sPecah.medianHari, acuan: acuanTitik(tgtPecah, 'TURUN', ms)?.teks ?? null }); }
      const sSider = sc(pasca.ath.skenario, 'tanpa kejadian');
      if (sSider) pascaA.push({ nama: 'sider (jalan biasa 30 hari)', arah: 'SIDER', prob: sSider.prob, target: null, medianHari: sSider.medianHari, acuan: null });
      const urai = (p: PascaTitik) => p.arah === 'SIDER'
        ? `sider (${p.prob ?? '—'}%)`
        : `${p.arah === 'NAIK' ? 'naik lagi ke' : 'turun lagi ke'} ${f$(p.target as number)} (${p.prob ?? '—'}%)`;
      const teksA =
        `harga DITURUNKAN ke ${f$(lantai1.harga)} (${lantai1.dasar}) — peluang ${wTurun?.prob ?? '—'}%` +
        (wTurun?.tglTengah != null ? `, kisih ${wTurun.tglAwal ?? '—'} → ${wTurun.tglAkhir ?? '—'}` : '') +
        ` → dari sana NAIK ke ${f$(t2.harga)} (${t2.dasar}) — peluang bersyarat ${peluang2 ?? '—'}%` +
        (tgDari(hariNaik.p50, baseA) ? `, diperkirakan ${tgDari(hariNaik.p50, baseA)}` : '') +
        ` → di ${f$(t2.harga)}: ` +
        (pascaA.length ? pascaA.map(urai).join(' · ') : 'distribusi pasca-target belum cukup (BUKTI KURANG)');
      cabang.push({ id: 'TURUN-DULU', label: 'JALUR A — TURUN dulu, lalu NAIK', peluangPct: wTurun?.prob ?? null, titik: [t1, t2], pascaTitikAkhir: pascaA, teks: teksA });
    }
  }

  // ---- JALUR B: NAIK dulu ke hilal → TURUN ke lantai → di lantai: apa berikutnya ----
  if (hilal1 && lantai1 && hilal1.harga > lantai1.harga) {
    const turunMed = med(pasangNT.map((p) => p.turunPct));
    // sasaran langkah 2 REALISTIS: destruksi median pasangan leg NAIK→TURUN;
    // lantai utama = magnet lebih dalam (disebut di dasar, tidak dijanjikan satu leg)
    const sasaran2 = turunMed != null && turunMed > 0
      ? { harga: hilal1.harga * (1 - turunMed / 100), dasar: `destruksi median pasangan leg NAIK→TURUN: -${r1(turunMed)}% dari puncak hilal — magnet lebih dalam: lantai utama ${f$(lantai1.harga)}`, butuhPct: turunMed }
      : { harga: lantai1.harga, dasar: `re-test lantai utama ${f$(lantai1.harga)} setelah puncak hilal`, butuhPct: Math.abs((lantai1.harga / hilal1.harga - 1) * 100) };
    const sapu = pasangNT.length ? pasangNT.filter((p) => p.turunPct >= sasaran2.butuhPct).length : 0;
    const peluang2: Angka = pasangNT.length >= 2 ? r1((sapu / pasangNT.length) * 100) : null;
    const hariTurun = statHari(pasangNT.map((p) => p.hariTurun));
    const rej = sc(pasca.ath.skenario, 'REJECTION');
    const baseB = wNaik?.hariTengah != null ? nowMs + wNaik.hariTengah * HARI_MS : null;
    const baseBawal = wNaik?.hariAwal != null ? nowMs + wNaik.hariAwal * HARI_MS : null;
    const baseBakhir = wNaik?.hariAkhir != null ? nowMs + wNaik.hariAkhir * HARI_MS : null;
    const t1: TitikJalur = {
      langkah: 1, arah: 'NAIK', harga: hilal1.harga, dasar: hilal1.dasar,
      acuan: acuanTitik(hilal1.harga, 'NAIK', ms),
      peluangLegPct: wNaik?.prob ?? null, peluangJalurPct: wNaik?.prob ?? null,
      hariAwal: wNaik?.hariAwal ?? null, hariTengah: wNaik?.hariTengah ?? null, hariAkhir: wNaik?.hariAkhir ?? null,
      tglAwal: wNaik?.tglAwal ?? null, tglTengah: wNaik?.tglTengah ?? null, tglAkhir: wNaik?.tglAkhir ?? null,
      bukti: wNaik?.bukti ?? `hilal struktur nyata ${f$(hilal1.harga)} — peluang sentuh tidak terukur (BUKTI KURANG)`,
    };
    const t2: TitikJalur = {
      langkah: 2, arah: 'TURUN', harga: r7(sasaran2.harga), dasar: sasaran2.dasar,
      acuan: acuanTitik(r7(sasaran2.harga), 'TURUN', ms),
      peluangLegPct: peluang2, peluangJalurPct: peluang2 != null && t1.peluangLegPct != null ? r1((t1.peluangLegPct * peluang2) / 100) : null,
      hariAwal: hariTurun.p25, hariTengah: hariTurun.p50, hariAkhir: hariTurun.p75,
      tglAwal: tgDari(hariTurun.p25, baseBawal), tglTengah: tgDari(hariTurun.p50, baseB), tglAkhir: tgDari(hariTurun.p75, baseBakhir),
      bukti: `perlu leg turun ${r1(sasaran2.butuhPct)}% dari hilal; ${sapu}/${pasangNT.length} pasangan leg NAIK→TURUN historis beratnya setara itu` +
        (rej?.prob != null ? ` · koreksi ≥15% pasca-puncak ${rej.prob}% (n=${pasca.ath.n})` : ''),
    };
    const pascaB: PascaTitik[] = [];
    const sRecov = sc(pasca.atl.skenario, 'RECOVERY');
    if (sRecov) pascaB.push({ nama: 'DINAIKKAN lagi (rebut puncak)', arah: 'NAIK', prob: sRecov.prob, target: hilal1.harga, medianHari: sRecov.medianHari, acuan: acuanTitik(hilal1.harga, 'NAIK', ms)?.teks ?? null });
    const sAtl = sc(pasca.atl.skenario, 'ATL_BARU');
    if (sAtl) { const tgtAtl = peta.destruksi.find((t) => t.status === 'AKTIF' && t.harga < sasaran2.harga)?.harga ?? lantai1.harga; pascaB.push({ nama: 'DITURUNKAN lagi (jatuh lagi, ATL baru)', arah: 'TURUN', prob: sAtl.prob, target: tgtAtl, medianHari: sAtl.medianHari, acuan: acuanTitik(tgtAtl, 'TURUN', ms)?.teks ?? null }); }
    const sPegang = sc(pasca.atl.skenario, 'dasar dipegang');
    if (sPegang) pascaB.push({ nama: 'dasar dipegang (sider 30 hari)', arah: 'SIDER', prob: sPegang.prob, target: null, medianHari: sPegang.medianHari, acuan: null });
    const uraiB = (p: PascaTitik) => p.arah === 'SIDER'
      ? `sider (${p.prob ?? '—'}%)`
      : `${p.arah === 'NAIK' ? 'naik lagi ke' : 'turun lagi ke'} ${f$(p.target as number)} (${p.prob ?? '—'}%)`;
    const teksB =
      `harga NAIK ke ${f$(hilal1.harga)} (${hilal1.dasar}) — peluang ${wNaik?.prob ?? '—'}%` +
      (wNaik?.tglTengah != null ? `, kisih ${wNaik.tglAwal ?? '—'} → ${wNaik.tglAkhir ?? '—'}` : '') +
      ` → DITURUNKAN ke ${f$(t2.harga)} (${sasaran2.dasar}) — peluang bersyarat ${peluang2 ?? '—'}%` +
      ` → di ${f$(t2.harga)}: ` +
      (pascaB.length ? pascaB.map(uraiB).join(' · ') : 'distribusi pasca-lantai belum cukup (BUKTI KURANG)');
    cabang.push({ id: 'NAIK-DULU', label: 'JALUR B — NAIK dulu, lalu TURUN', peluangPct: wNaik?.prob ?? null, titik: [t1, t2], pascaTitikAkhir: pascaB, teks: teksB });
  }

  if (!cabang.length) return null;
  const utama = [...cabang].sort((x, y) => (y.peluangPct ?? 0) - (x.peluangPct ?? 0))[0];
  return {
    hargaMulai: r7(harga),
    mulai: {
      tgl: ISO(nowMs), harga: r7(harga), fase: faseNama,
      teks: 'PETA KE DEPAN — semua langkah di bawah ini BELUM terjadi; hanya level, peluang, dan tanggal yang dihitung dari histori koin ini (bukan dongeng, bukan catatan masa lalu)',
    },
    tangga: susunTangga(ms, harga),
    cabang,
    teksUtama: `Per ${tglID(nowMs)} harga ${f$(harga)} (fase ${faseNama}) → yang BELUM terjadi: ${utama.teks}`,
    teksJujur: 'peluang jalur = produk peluang bersyarat — bukan kepastian; level sasaran = struktur nyata (tangga aktif zigzag) dengan ACUAN REKOR di tiap waypoint (ATL/ATH/lantai/puncak ke-N — jelas "diturunkan/dinaikkan untuk capai apa"); kemiripan histori ≠ masa depan (L5); sampel kurang → peluang NULL "BUKTI KURANG" (L1); kesalahan prediksi tidak dihapus (L4).',
  };
}
const nPuncachTeks = (n: number) => n >= 5
  ? `${n} kejadian puncak-struktur historis 30 hari ke depannya dibedah — distribusi probabilitas, bukan janji (L3/L5)`
  : n >= 1 ? `${n} kejadian saja — sampel TIPIS, probabilitas hanya indikasi (BUKTI KURANG)` : 'BUKTI KURANG';

// ---------------- 7) pattern matching kondisi kini vs histori ----------------
function fiturWindow(candle: Candle[], i: number, w = 14) {
  if (i < w + 5) return null;
  const win = candle.slice(i - w + 1, i + 1);
  const hiW = Math.max(...win.map((x) => x.h)), loW = Math.min(...win.map((x) => x.l));
  const c = candle[i].c;
  const run = candle.slice(0, i + 1);
  const athRun = Math.max(...run.map((x) => x.h)), atlRun = Math.min(...run.map((x) => x.l));
  const ret = win.map((x, k, arr) => k ? (x.c / arr[k - 1].c - 1) * 100 : 0).slice(1);
  const stdev = Math.sqrt(ret.reduce((s, x) => s + x * x, 0) / Math.max(1, ret.length));
  const v1 = win.reduce((s, x) => s + x.v, 0) / w;
  const v0 = candle.slice(Math.max(0, i - 3 * w + 1), i - w + 1).reduce((s, x) => s + x.v, 0) / Math.max(1, Math.min(2 * w, i - w + 1));
  const durasiDariPuncak = (() => {
    let d = 0;
    for (let k = i; k >= Math.max(0, i - 60); k--) {
      if (candle[k].h >= hiW * 0.999) { d = i - k; break; }
    }
    return d;
  })();
  return [((c - atlRun) / Math.max(athRun - atlRun, 1e-9)) * 100, ((c / athRun - 1) * 100), stdev, v0 > 0 ? (v1 / v0) * 100 : 100, ((hiW - loW) / loW) * 100, durasiDariPuncak];
}
function patternMatch(candle: Candle[]) {
  const w = 14, horizon = 30;
  const n = candle.length;
  const feats: (number[] | null)[] = [];
  for (let i = 0; i < n; i++) feats.push(fiturWindow(candle, i, w));
  const cur = feats[n - 1];
  if (!cur) return { kandidat: [], teks: 'BUKTI KURANG — candle < 20 hari, pola tak bisa diukur' };
  // skala per fitur dari semua window historis
  const dims = cur.length;
  const stds: number[] = [];
  for (let d = 0; d < dims; d++) {
    const col = feats.filter((f): f is number[] => !!f).map((f) => f[d]);
    const m = col.reduce((s, x) => s + x, 0) / col.length;
    stds.push(Math.sqrt(col.reduce((s, x) => s + (x - m) ** 2, 0) / Math.max(1, col.length)) || 1);
  }
  const skorList: { i: number; skor: number }[] = [];
  for (let i = w + 5; i < n - 1 - horizon; i++) {
    const f = feats[i];
    if (!f) continue;
    let dev = 0;
    for (let d = 0; d < dims; d++) dev += Math.abs(cur[d] - f[d]) / (2 * stds[d]);
    skorList.push({ i, skor: Math.max(0, Math.round((1 - dev / dims) * 100)) });
  }
  skorList.sort((a, b) => b.skor - a.skor);
  const kandidat = skorList.slice(0, 5).map(({ i, skor }) => {
    const nxt = candle.slice(i + 1, Math.min(n, i + 1 + horizon));
    const c0 = candle[i].c;
    const ubah = nxt.length ? r1((nxt[nxt.length - 1].c / c0 - 1) * 100) : null;
    const maxNaik = nxt.length ? r1((Math.max(...nxt.map((x) => x.h)) / c0 - 1) * 100) : null;
    const maxTurun = nxt.length ? r1((Math.min(...nxt.map((x) => x.l)) / c0 - 1) * 100) : null;
    return { tgl: ISO(candle[i].t), skorMirip: skor, ubah30HariPct: ubah, maxNaikPct: maxNaik, maxTurunPct: maxTurun };
  });
  const teks = kandidat.length
    ? `5 window historis paling mirip (struktur, koreksi, volatilitas, volume, posisi range) + nasib 30 hari setelahnya — NASIB STATISTIK KELOMPOK SERUPA, bukan kepastian (L5)`
    : 'BUKTI KURANG';
  return { kandidat, teks };
}

// ---------------- 8) walk-forward validation (L6 — tanpa data masa depan) ----------------
function walkForward(candle: Candle[], pivots: Pivot[]) {
  const idxOf = (t: number) => {
    let lo = 0, hi = candle.length - 1;
    while (lo < hi) { const m = (lo + hi) >> 1; if (candle[m].t < t) lo = m + 1; else hi = m; }
    return lo;
  };
  const struktur = pivots.filter((p) => p.tipe === 'PUNCAK' || p.tipe === 'LANTAI');
  let nUji = 0, benar = 0;
  const errWaktu: number[] = [], errHarga: number[] = [];
  for (let j = 2; j + 2 < struktur.length; j++) {
    const pj = struktur[j];
    const idx = idxOf(pj.t);
    if (idx < 45) continue;
    const potong = candle.slice(0, idx + 1);          // HANYA data ≤ t prediksi
    const pivotsPotong = pivots.filter((p) => p.t <= pj.t);
    const stat = statistikLeg(pivotsPotong);
    const medNaik = stat.medHilal, medTurun = stat.medDestruksi;
    if (medNaik == null || medTurun == null) continue;
    const legsPotong = hitungLegs(pivotsPotong, potong);
    const durs = legsPotong.filter((l) => l.arah === (pj.tipe === 'PUNCAK' ? 'NAIK' : 'TURUN')).map((l) => l.hari);
    const medDur = med(durs);
    const prevSame = struktur[j - 2];
    const fase = faseKini(pivotsPotong, null, potong);
    const leg = legsPotong[legsPotong.length - 1];
    let skor = 0.5;
    if (pj.tipe === 'PUNCAK') {
      const faseVal = fase.fase === 'HILAL_NAIK' || fase.fase === 'PARABOLIK' ? 1 : fase.fase === 'DESTRUKSI' ? 0 : 0.5;
      skor = faseVal * 0.6 + (prevSame && pj.p > prevSame.p ? 1 : 0) * 0.4;
    } else {
      const faseVal = fase.fase === 'DESTRUKSI' ? 1 : fase.fase === 'HILAL_NAIK' ? 0 : 0.5;
      skor = faseVal * 0.6 + (prevSame && pj.p < prevSame.p ? 1 : 0) * 0.4;
    }
    const nextSame = struktur[j + 2];
    const prediksiLanjut = skor >= 0.5;
    const actualLanjut = pj.tipe === 'PUNCAK' ? nextSame.p > pj.p : nextSame.p < pj.p;
    nUji++;
    if (prediksiLanjut === actualLanjut) benar++;
    // kesalahan waktu: berapa hari aktual ke pivot berikutnya vs median durasi historis-saat-itu
    const hariAktual = Math.max(1, Math.round((struktur[j + 1].t - pj.t) / HARI_MS));
    if (medDur) errWaktu.push(Math.abs(hariAktual - medDur));
    // kesalahan harga: target prediksi = level lanjutan median vs aktual
    if (pj.tipe === 'PUNCAK') {
      const lantaiLeg = struktur[j - 1];
      const pred = lantaiLeg.p * (1 + medNaik / 100);
      errHarga.push(Math.abs((pred - nextSame.p) / nextSame.p) * 100);
    } else {
      const puncakLeg = struktur[j - 1];
      const pred = puncakLeg.p * (1 + medTurun / 100);
      errHarga.push(Math.abs((pred - nextSame.p) / nextSame.p) * 100);
    }
  }
  return {
    nUji,
    akurasiArahPct: nUji ? r1((benar / nUji) * 100) : null,
    errWaktuMedianHari: errWaktu.length ? r1(med(errWaktu)!) : null,
    errHargaMedianPct: errHarga.length ? r1(med(errHarga)!) : null,
    catatan: nUji >= 3
      ? `${nUji} titik uji: tiap prediksi hanya boleh melihat candle ≤ t prediksi (L6) — aturan prediksi SAMA dengan mesin hidup`
      : 'BUKTI KURANG — pivot struktural belum cukup untuk walk-forward',
    at: new Date().toISOString(),
  };
}

// ---------------- 9) living learning + MESIN SALAH JALAN (msj-v1) ----------------
// Jawaban 4 kasus pemilik (2026-12-04) — setiap node diadili 4 mesin:
//   K1 "penurunan gak terjadi ke arah itu"          → MESIN PEMBALIK: BOS lawan arah SETELAH emit = GAGAL-ARAH (bukti candle, bukan opini)
//   K2 "lebih curam 2× (kata 0,06 nyata 0,03)"      → MESIN TEMBUS: menembus ≥ pita terukur = node PERANTARA → rantai MAGNET STRUKTURAL berikutnya
//   K3 "ATH/ATL gak tercapai / tercipta baru"       → MESIN UMUR: KEWALUARSA 2× jendela + jarak dicatat; rekor baru = ordinal+1 + tangga ekstensi di atas/bawah rekor
//   K4 "hari yang diperkirakan gak pernah terjadi"  → MESIN KALIBRASI: errWaktu TERUKUR → jendela emisi DILEBAR + probabilitas dideflasi
function ledgerHidup(
  peta: { lantai: Tangga[]; hilal: Tangga[] }, harga: Angka, candle: Candle[], pivots: Pivot[],
  waktu: PrediksiWaktu[], events: EventStruktur[], wf: LMCFData['belajar']['walkForward'],
  tanggaNaik: { harga: number }[], tanggaTurun: { harga: number }[],
): { daftar: PrediksiHidup[]; skor: LMCFData['belajar']['prediksi']['skor']; mesin: SalahJalan } {
  const now = Date.now();
  const hargaKini = harga ?? candle[candle.length - 1].c;
  // pita TEMBUS = kesalahan harga TERUKUR walk-forward; bila belum terukur →
  // volatilitas koin sendiri TERUKUR (median |Δ tutup 10-hari|) — fallback
  // magic 17,8% DIHAPUS (2026-12-04: dilarang angka karangan di infrastruktur)
  const d10: number[] = [];
  for (let i = 0; i + 10 < candle.length; i++) d10.push(Math.abs((candle[i + 10].c / candle[i].c - 1) * 100));
  const vol10 = med(d10);
  const pitaPct = wf.errHargaMedianPct != null ? Math.min(50, Math.max(2, wf.errHargaMedianPct)) : (vol10 != null ? Math.min(50, Math.max(2, vol10)) : 10);
  const sumberPita = wf.errHargaMedianPct != null
    ? `walk-forward ${wf.nUji} titik uji — median |prediksi level − aktual| ${wf.errHargaMedianPct}%`
    : vol10 != null
      ? `walk-forward belum terukur — pita dari volatilitas koin TERUKUR: median |Δ tutup 10-hari| ${vol10.toFixed(1)}% (n=${d10.length})`
      : 'walk-forward + volatilitas tak terukur (candle < 11) — pita minimal 10% (BUKTI KURANG)';
  const lama: PrediksiHidup[] = [];
  try {
    const isi = fs.readFileSync(F_PRED, 'utf8').trim();
    if (isi) for (const b of isi.split('\n')) {
      try {
        const p = JSON.parse(b) as PrediksiHidup;
        // migrasi baris lama (msj-v0 → msj-v1): arah dari jenis; field baru = null jujur
        if (!p.arah) p.arah = p.jenis.startsWith('BREAKOUT') || p.jenis.startsWith('SENTUH_HILAL') ? 'NAIK' : 'TURUN';
        if (p.resHarga === undefined) p.resHarga = null;
        if (p.overshootPct === undefined) p.overshootPct = null;
        if (p.jarakKematianPct === undefined) p.jarakKematianPct = null;
        if (p.rantaiDari === undefined) p.rantaiDari = null;
        if (p.catatanSalahJalan === undefined) p.catatanSalahJalan = null;
        lama.push(p);
      } catch { /* baris korup — lewati */ }
    }
  } catch { /* mulai dari nol */ }
  // adili — MESIN SALAH JALAN
  for (const p of lama) {
    if (p.status !== 'BELUM') continue;
    const atEmit = new Date(p.at).getTime();
    const tAkhir = new Date(p.tglAkhir + 'T23:59:59Z').getTime();
    const umurHari = (now - atEmit) / HARI_MS;
    const naik = p.arah === 'NAIK';
    const kena = (harga != null && (naik ? harga >= p.hargaTarget : harga <= p.hargaTarget))
      || candle.some((x) => x.t >= atEmit && (naik ? x.h >= p.hargaTarget : x.l <= p.hargaTarget));
    if (kena) {
      // MESIN TEMBUS (K2): seberapa jauh MENEMBUS melewati target (ekstrem candle sejak emit)
      const sejak = candle.filter((x) => x.t >= atEmit);
      const ekstrem = sejak.length ? (naik ? Math.max(...sejak.map((x) => x.h)) : Math.min(...sejak.map((x) => x.l))) : hargaKini;
      const overPct = naik ? (ekstrem - p.hargaTarget) / p.hargaTarget * 100 : (p.hargaTarget - ekstrem) / p.hargaTarget * 100;
      p.resHarga = ekstrem; p.overshootPct = r1(overPct); p.atAdili = new Date().toISOString();
      const idxKena = candle.findIndex((x) => x.t >= atEmit && (naik ? x.h >= p.hargaTarget : x.l <= p.hargaTarget));
      const hariAktual = idxKena >= 0 ? Math.round((candle[idxKena].t - atEmit) / HARI_MS) : 0;
      const tengah = new Date(p.tglTengah + 'T00:00:00Z').getTime();
      p.errWaktuHari = r1(Math.abs(hariAktual - Math.max(0, (tengah - atEmit) / HARI_MS)));
      if (overPct >= pitaPct) {
        p.status = 'TEMBUS';
        p.catatanSalahJalan = `harga menembus target ${r1(overPct)}% (pita ${r1(pitaPct)}%) — node bukan hilal/lantai akhir, dia PERANTARA; magnet struktural berikutnya didaftarkan otomatis (K2)`;
      } else {
        p.status = 'TEPAT';
        p.catatanSalahJalan = null;
      }
    } else {
      // MESIN PEMBALIK (K1): BOS lawan arah SETELAH node di-emit
      const bosLawan = events.find((e) => new Date(e.t).getTime() + HARI_MS > atEmit && e.jenis === 'BOS' && (naik ? e.arah === 'BEARISH' : e.arah === 'BULLISH'));
      if (bosLawan) {
        p.status = 'GAGAL-ARAH'; p.atAdili = new Date().toISOString(); p.resHarga = hargaKini;
        p.jarakKematianPct = r1(Math.abs((hargaKini - p.hargaTarget) / p.hargaTarget) * 100);
        p.catatanSalahJalan = `BOS ${bosLawan.arah} pada ${bosLawan.t} (close menembus struktur $${bosLawan.level}) SETELAH node di-emit — thesis ${naik ? 'naik' : 'turun'} ke $${p.hargaTarget.toFixed(5)} mati DENGAN BUKTI, bukan opini (K1); jalur sisa dihitung ulang dari harga kini; kalau harga kembali menyentuh pita target, node baru boleh lahir`;
      } else if (umurHari > 2 * Math.max(1, Math.round((tAkhir - atEmit) / HARI_MS)) || umurHari > 90) {
        // MESIN UMUR (K3): prediksi punya umur, bukan takdir abadi
        p.status = 'KEWALUARSA'; p.atAdili = new Date().toISOString(); p.resHarga = hargaKini;
        p.jarakKematianPct = r1(Math.abs((hargaKini - p.hargaTarget) / p.hargaTarget) * 100);
        p.catatanSalahJalan = `umur node ${Math.round(umurHari)} hari > 2× jendela — prediksi EXPIRED dengan jarak ${p.jarakKematianPct}% dari target, dicatat sebagai bahan kalibrasi (K3)`;
      } else if (now > tAkhir) {
        // MESIN KALIBRASI (K4): jendela lewat tanpa kejadian
        p.status = 'MELESET'; p.atAdili = new Date().toISOString(); p.resHarga = hargaKini;
        p.jarakKematianPct = r1(Math.abs((hargaKini - p.hargaTarget) / p.hargaTarget) * 100);
        p.catatanSalahJalan = `jendela ${p.tglAwal}→${p.tglAkhir} lewat tanpa kejadian; jarak harga saat mati ${p.jarakKematianPct}% (K4) → kesalahan waktu/harga masuk kalibrasi emisi berikutnya`;
      }
    }
  }
  // MESIN KALIBRASI: lebarkan jendela emisi dari kesalahan waktu TERUKUR (bukan perasaan)
  const tepat = lama.filter((p) => p.status === 'TEPAT');
  const errW = tepat.map((p) => p.errWaktuHari).filter((x): x is number => x != null);
  const lebarJendela = errW.length >= 2 ? Math.round(pctile(errW, 0.75) ?? 0) : Math.round(wf.errWaktuMedianHari ?? 0);
  const sumberLebar = errW.length >= 2
    ? `p75 kesalahan waktu ledger hidup (n=${errW.length})`
    : `median kesalahan waktu walk-forward (${wf.nUji} titik uji)`;
  // pancarkan prediksi baru (dedupe per jenis+level BELUM) — jendela DILEBAR kalibrasi
  const adaBelum = new Set(lama.filter((p) => p.status === 'BELUM').map((p) => `${p.jenis}|${p.hargaTarget.toFixed(5)}`));
  const baru: PrediksiHidup[] = [];
  const geser = (tgl: string, delta: number) => ISO(new Date(tgl + 'T00:00:00Z').getTime() + delta * HARI_MS);
  for (const w of waktu) {
    if (w.prob == null && !w.kejadian.startsWith('breakout') && !w.kejadian.startsWith('breakdown')) continue;
    const m = w.kejadian.match(/\$([0-9.]+)/);
    const jenis = w.kejadian.startsWith('breakout') ? 'BREAKOUT_HILAL' : w.kejadian.startsWith('breakdown') ? 'BREAKDOWN_LANTAI' : w.kejadian;
    if (!m) continue;
    const hargaTarget = parseFloat(m[1]);
    if (!hargaTarget || hargaTarget <= 0) continue;
    const id = `${jenis}|${hargaTarget.toFixed(5)}`;
    if (adaBelum.has(id)) continue;
    adaBelum.add(id);
    if (w.tglTengah && w.tglAwal && w.tglAkhir) {
      baru.push({
        id: `LMCF|${id}|${w.tglTengah}`, at: new Date().toISOString(), jenis, hargaTarget,
        hargaEmit: hargaKini,
        tglTengah: w.tglTengah,
        tglAwal: lebarJendela ? geser(w.tglAwal, -lebarJendela) : w.tglAwal,
        tglAkhir: lebarJendela ? geser(w.tglAkhir, lebarJendela) : w.tglAkhir,
        status: 'BELUM', atAdili: null, errWaktuHari: null,
        arah: jenis.startsWith('BREAKOUT') ? 'NAIK' : 'TURUN',
        resHarga: null, overshootPct: null, jarakKematianPct: null, rantaiDari: null,
        catatanSalahJalan: lebarJendela ? `jendela DILEBAR ±${lebarJendela} hari oleh MESIN KALIBRASI (${sumberLebar}) — K4` : null,
      });
    }
  }
  // MESIN TEMBUS: node yang BARU saja TEMBUS → rantai magnet struktural berikutnya (dari tangga terukur, bukan karangan)
  const tembusSegar = lama.filter((p) => p.status === 'TEMBUS' && p.atAdili && new Date(p.atAdili).getTime() > now - 2 * HARI_MS);
  for (const p of tembusSegar) {
    const batas = p.arah === 'NAIK' ? p.hargaTarget * (1 + pitaPct / 100) : p.hargaTarget * (1 - pitaPct / 100);
    let antrean = (p.arah === 'NAIK' ? tanggaNaik : tanggaTurun).map((t) => t.harga)
      .filter((h) => p.arah === 'NAIK' ? h > batas : h < batas);
    let dasarMagnet = 'lantai/hilal struktural berikutnya dari tangga terukur';
    if (!antrean.length) {
      // antrean struktural habis (magnet berikutnya berada DALAM pita / di luar peta lama)
      // → MEASURED-MOVE dari leg koin sendiri: rentang jatuh/naik terukur (rekor struktural ↔ target ditembus) diproyeksikan ×0.618/1.0/1.618
      const struktur = pivots.filter((x) => x.tipe === 'PUNCAK' || x.tipe === 'LANTAI');
      const rekor = p.arah === 'TURUN'
        ? [...struktur].filter((x) => x.tipe === 'PUNCAK' && x.p > p.hargaTarget).sort((a, b) => a.p - b.p)[0]
        : [...struktur].filter((x) => x.tipe === 'LANTAI' && x.p < p.hargaTarget).sort((a, b) => b.p - a.p)[0];
      if (rekor) {
        const rentang = Math.abs(rekor.p - p.hargaTarget);
        antrean = [0.618, 1.0, 1.618].map((k) => p.arah === 'TURUN' ? p.hargaTarget - rentang * k : p.hargaTarget + rentang * k)
          .filter((h) => p.arah === 'NAIK' ? h > batas : h < batas);
        dasarMagnet = `measured-move leg koin sendiri ($${rekor.p.toFixed(5)} ↔ $${p.hargaTarget.toFixed(5)}, rentang ${r1(rentang / p.hargaTarget * 100)}%) ×0.618/1.0/1.618 — antrean struktural habis, peta diperpanjang TERUKUR`;
      }
    }
    if (!antrean.length) continue;
    const magnet = p.arah === 'NAIK' ? Math.min(...antrean) : Math.max(...antrean);
    const id = `${p.jenis}|${magnet.toFixed(5)}`;
    if (adaBelum.has(id)) continue;
    adaBelum.add(id);
    const s = waktuKeTarget(candle, pivots, p.arah, magnet);
    const st = { p25: pctile(s.hari, 0.25), p50: med(s.hari), p75: pctile(s.hari, 0.75) };
    if (st.p50 == null) continue;
    const d = (h: number) => ISO(now + Math.max(1, Math.round(h)) * HARI_MS);
    baru.push({
      id: `LMCF|${id}|${d(st.p50)}|rantai`, at: new Date().toISOString(), jenis: p.jenis, hargaTarget: magnet,
      hargaEmit: hargaKini,
      tglTengah: d(st.p50),
      tglAwal: d(Math.max(1, (st.p25 ?? st.p50) - lebarJendela)),
      tglAkhir: d((st.p75 ?? st.p50) + lebarJendela),
      status: 'BELUM', atAdili: null, errWaktuHari: null,
      arah: p.arah, resHarga: null, overshootPct: null, jarakKematianPct: null,
      rantaiDari: p.id,
      catatanSalahJalan: `RANTAI MESIN TEMBUS: ${p.id} ditembus ${p.overshootPct}% → magnet berikutnya $${magnet.toFixed(5)} — ${dasarMagnet} — K2; jendela dilebar ±${lebarJendela} hari (K4)`,
    });
  }
  const semua = [...lama, ...baru].slice(-MAKS_LEDGER);
  tulisAtom(F_PRED, semua.map((p) => JSON.stringify(p)).join('\n') + (semua.length ? '\n' : ''));
  const tembus = semua.filter((p) => p.status === 'TEMBUS');
  const meleset = semua.filter((p) => p.status === 'MELESET');
  const kewal = semua.filter((p) => p.status === 'KEWALUARSA');
  const gagalArah = semua.filter((p) => p.status === 'GAGAL-ARAH');
  const resolved = tepat.length + tembus.length + meleset.length + kewal.length + gagalArah.length;
  // kesalahan harga node selesai = seberapa jauh realita dari target saat node berakhir (tembus = kedalaman; mati = jarak)
  const errHargaSelesai = [...tembus.map((p) => p.overshootPct), ...[...meleset, ...kewal, ...gagalArah].map((p) => p.jarakKematianPct)].filter((x): x is number => x != null);
  const deflasi = resolved >= 3 ? tepat.length / resolved : null;
  const skor = {
    total: semua.length,
    tepat: tepat.length, tembus: tembus.length, meleset: meleset.length,
    belum: semua.filter((p) => p.status === 'BELUM').length,
    kewaluarsa: kewal.length, gagalArah: gagalArah.length,
    akurasiPct: resolved ? r1(((tepat.length + tembus.length) / resolved) * 100) : null,
    errWaktuMedianHari: errW.length ? r1(med(errW)!) : null,
    errHargaMedianPct: errHargaSelesai.length ? r1(med(errHargaSelesai)!) : null,
  };
  const mesin: SalahJalan = {
    pitaPct: r1(pitaPct), sumberPita,
    aturan: [
      `K1 — ARAH SALAH ("penurunan gak ke arah itu"): trigger TERDAFTAR SEJAK AWAL = event BOS lawan arah SETELAH node di-emit (close harian menembus level pivot struktural). Terjadi → node GAGAL-ARAH dengan bukti candle + tanggal tertulis di ledger (tidak dihapus, L4); thesis mati, jalur sisa dihitung ulang dari harga kini; bila harga NANTI kembali menyentuh pita target, mesin boleh lahirkan node baru — dilarang memaksakan jalur lama yang sudah mati.`,
      `K2 — LEBIH CURAM 2× ("kata 0,06 nyata jatuh 0,03 baru naik"): pita TEMBUS = ${r1(pitaPct)}% (${sumberPita}). Harga menyentuh target lalu MENEMBUS ≥ pita → status TEMBUS: node bukan hilal/lantai akhir, dia PERANTARA; mesin otomatis mendaftarkan MAGNET STRUKTURAL BERIKUTNYA dari tangga terukur (lantai zigzag nyata / ekstensi fib / ATL) sebagai node lanjutan dengan jendela dari distribusi durasi leg sejenis — jatuh lebih dalam bukan kegagalan misterius, dia LANGKAH BERIKUTNYA dari antrean yang sudah terdaftar bersama peluangnya.`,
      `K3 — ATH/ATL GAK TERCAPAI / TERCipta BARU: gak tercapai → node punya UMUR = 2× jendela (KEWALUARSA) dengan jarak harga-ke-target saat mati dicatat untuk kalibrasi — prediksi punya umur, bukan takdir. Tercipta baru → menembus rekor = ordinal+1 (acuan rekor terukur); tangga ekstensi fib (x1.272/x1.414/x1.618/x2.0) sudah terdaftar DI ATAS rekor naik dan ekstensi destruksi DI BAWAH ATL — peta tidak berhenti di rekor lama; peluang ATH_BARU/ATL_BARU diukur dari sejarah koin sendiri (pasca-target, bukan karangan).`,
      `K4 — HARI YANG DIPERKIRAKAN GAK PERNAH TERJADI: setiap node = JENDELA (tglAwal→tglAkhir), bukan satu tanggal. Jendela lewat tanpa kejadian = MELESET → kesalahan waktu dicatat → jendela emisi node berikutnya DILEBAR ±${lebarJendela} hari (${sumberLebar}) dan probabilitas DIDEFLASI ${deflasi != null ? `×${r1(deflasi!)} (akurasi hidup n=${resolved})` : 'menunggu n≥3 node selesai — jujur BELUM TERKALIBRASI'}. Sistem dilarang tetap mengaku yakin kalau datanya bilang dia sering meleset.`,
    ],
    kalibrasi: {
      nTepat: tepat.length, nTembus: tembus.length, nMeleset: meleset.length, nKewaluarsa: kewal.length, nGagalArah: gagalArah.length,
      errWaktuP50Hari: errW.length ? r1(med(errW)!) : null,
      lebarJendelaHari: lebarJendela, sumberLebar,
      deflasiPct: deflasi != null ? r1(deflasi * 100) : null,
      errHargaSelesaiPct: skor.errHargaMedianPct,
      teks: resolved >= 3
        ? `kalibrasi hidup: ${resolved} node selesai (tepat ${tepat.length} · tembus ${tembus.length} · meleset ${meleset.length} · kewaluarsa ${kewal.length} · gagal-arah ${gagalArah.length}) → deflasi probabilitas ${r1(deflasi! * 100)}% · jendela emisi dilebar ±${lebarJendela} hari (${sumberLebar})`
        : `BELUM TERKALIBRASI HIDUP (${resolved} node selesai < 3) — jendela dilebar dari walk-forward ±${lebarJendela} hari (${sumberLebar}); probabilitas masih mentah dari histori struktur, diberi label jujur`,
    },
    rantai: semua.slice(-10).reverse().map((p) => ({
      id: p.id, jenis: p.jenis, arah: p.arah, hargaTarget: p.hargaTarget,
      tglAwal: p.tglAwal, tglAkhir: p.tglAkhir, status: p.status,
      resHarga: p.resHarga, overshootPct: p.overshootPct, jarakKematianPct: p.jarakKematianPct,
      rantaiDari: p.rantaiDari, catatanSalahJalan: p.catatanSalahJalan,
    })),
    teks: 'MESIN SALAH JALAN — setiap node diadili 4 mesin: PEMBALIK (arah salah → GAGAL-ARAH berbasis BOS, bukti candle), TEMBUS (menembus pita terukur → PERANTARA → rantai magnet struktural), UMUR (2× jendela → KEWALUARSA + jarak dicatat), KALIBRASI (meleset → jendela berikutnya dilebar + probabilitas dideflasi). Kesalahan tidak pernah dihapus (L4); semua ambang diukur dari data koin sendiri, bukan karangan.',
  };
  return { daftar: semua.slice(-10).reverse(), skor, mesin };
}

// ---------------- 10) integrasi 4 tab (pusat integrasi — perbedaan ditulis apa adanya) ----------------
let wsCache: { at: number; data: unknown; gagal?: boolean } | null = null;
async function ambilWallstreet(): Promise<unknown | null> {
  if (wsCache && Date.now() - wsCache.at < 300_000) return wsCache.data;
  try {
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 25_000);
    const res = await fetch(`${BASE}/api/elsa/wallstreet`, { signal: ctl.signal });
    clearTimeout(to);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = await res.json();
    wsCache = { at: Date.now(), data: j };
    return j;
  } catch {
    if (wsCache && wsCache.data) return { ...(wsCache.data as Record<string, unknown>), _lmcfStale: true };
    wsCache = { at: Date.now(), data: null, gagal: true };
    return null;
  }
}

async function kumpulkanSuara(
  simbol: string, hargaKini: Angka, faseLokal: { fase: string; teks: string },
): Promise<{ sumber: SumberSuara[]; vonis: LMCFData['integrasi']['vonis']; perbedaan: string[]; catatanBissbol: string }> {
  const sumber: SumberSuara[] = [];
  const suara = (s: SumberSuara) => { if (s.arah !== 'NETRAL' || s.alasan.length) sumber.push(s); };

  // A) BISSBOL ARENA — snapshot read-only (dilarang GET: operasi mutating)
  {
    const j = bacaJson<{ at: string; payload: Record<string, unknown> }>(F_BISSBOL);
    const life = levelKehidupan(j?.at);
    const p = j?.payload ?? null;
    const terbuka = (p?.rekam as { terbuka?: Record<string, unknown> } | undefined)?.terbuka ?? null;
    const lemparan = (p?.lemparan ?? {}) as Record<string, unknown>;
    const aktif = terbuka && String(terbuka.hasil) === 'BERJALAN' ? terbuka : null;
    const arahRaw = String((aktif?.arah ?? lemparan.arah ?? 'NETRAL')).toUpperCase();
    const arah = arahRaw === 'NAIK' ? 'NAIK' : arahRaw === 'TURUN' ? 'TURUN' : 'NETRAL';
    const kep = num(aktif?.kepastian ?? lemparan.kepastianKini ?? lemparan.kepastian);
    const target = num(aktif?.targetUtama ?? lemparan.targetUtama);
    const damped = life.kehidupan === 'USANG' ? (kep != null ? kep * 0.5 : null) : kep;
    suara({
      kunci: 'BISSBOL', nama: 'BISSBOL ARENA (bola terkunci / lemparan tayang)', arah,
      keyakinan: damped == null ? null : Math.round(damped), bobot: 0.70,
      dasar: aktif ? 'BUKTI (bola di udara, label terkunci)' : 'CAMPURAN (tayangan sintesis segar)',
      kehidupan: life.kehidupan, umurMenit: life.umurMenit,
      alasan: [
        aktif ? `bola ${String(aktif.id)} arah ${arahRaw} → target $${target ?? '?'} terkunci (umur ${life.umurMenit} mnt)` : `lemparan tayang ${arahRaw} → $${target ?? '?'}`,
        `wasit skorKep ${num((p?.wasit as Record<string, unknown>)?.skorKep) ?? '—'}`,
      ],
    });
  }
  // B) RADAR ROSO — snapshot read-only
  {
    const j = bacaJson<{ at: string; payload: Record<string, unknown> }>(F_ROSO);
    const life = levelKehidupan(j?.at);
    const p = j?.payload ?? null;
    const arahObj = (p?.arah ?? {}) as Record<string, unknown>;
    const raw = String(arahObj.arah ?? '').toUpperCase();
    const arah = raw.includes('ATAS') ? 'NAIK' : raw.includes('BAWAH') ? 'TURUN' : 'NETRAL';
    const kep = num(arahObj.keyakinan);
    const siklus = (p?.siklus ?? {}) as Record<string, unknown>;
    suara({
      kunci: 'RADAR_ROSO', nama: 'RADAR ROSO (dalang likuidasi)', arah,
      keyakinan: life.kehidupan === 'USANG' && kep != null ? Math.round(kep * 0.5) : kep,
      bobot: 0.90, dasar: String(p?.mode ?? 'TIDAK-ADA') === 'PENUH' ? 'BUKTI' : 'CAMPURAN',
      kehidupan: life.kehidupan, umurMenit: life.umurMenit,
      alasan: [
        `arah ${raw || '—'} skor ${r2(num(arahObj.skor) ?? 0)} (dorong ${r2(num(arahObj.dorong) ?? 0)} / seret ${r2(num(arahObj.seret) ?? 0)})`,
        `siklus: ${String(siklus.faseNama ?? '—')} · agenda ${r2(num(p?.agenda) ?? 0)}`,
      ],
    });
  }
  // C) WALLSTREET — satu fetch internal TTL 300 dtk (baca defensive)
  {
    const w = await ambilWallstreet() as Record<string, unknown> | null;
    const alasan: string[] = [];
    let turun = 0, naik = 0;
    if (w) {
      const aliran = (w.aliranModal ?? {}) as Record<string, unknown>;
      const netoPintar = num(aliran.netoPintarToken);
      if (netoPintar != null) {
        alasan.push(`neto aliran pintar ${r2(netoPintar)} token`);
        netoPintar > 0 ? naik++ : netoPintar < 0 ? turun++ : null;
      }
      const sensor = (w.sensor ?? {}) as Record<string, unknown>;
      const paus = (sensor.paus ?? {}) as Record<string, unknown>;
      const pausNet = num(paus.netUsdJendela);
      if (pausNet != null) {
        alasan.push(`paus neto 6j $${Math.round(pausNet)}`);
        pausNet > 50_000 ? naik++ : pausNet < -50_000 ? turun++ : null;
      }
      const bendera = Array.isArray(w.bendera) ? w.bendera as unknown[] : [];
      const bText = bendera.map((b) => JSON.stringify(b).toUpperCase());
      if (bText.some((t) => t.includes('DISTRIBUSI') && t.includes('MERAH'))) { turun += 2; alasan.push('bendera DISTRIBUSI MERAH'); }
      if (bText.some((t) => t.includes('PUMP_DUMP') && t.includes('MERAH'))) { alasan.push('bendera PUMP_DUMP MERAH (pasar teater)'); }
      const unlock = (w.unlock ?? {}) as Record<string, unknown>;
      const hariLagi = num(unlock.hariLagi);
      if (hariLagi != null && hariLagi <= 14 && hariLagi >= 0) { turun++; alasan.push(`unlock/vesting dalam ${hariLagi} hari (tekanan supply)`); }
      const faseAktif = w.faseAktif;
      const nomor = typeof faseAktif === 'number' ? faseAktif : num((faseAktif as Record<string, unknown> | null)?.nomor);
      if (nomor != null) alasan.push(`fase wealth-transfer aktif #${nomor}`);
      const tempur = (w.tempur ?? {}) as Record<string, unknown>;
      const ritme = (tempur.ritme ?? {}) as Record<string, unknown>;
      if (num(ritme.naikPerHari) != null) alasan.push(`ritme naik ${r2(num(ritme.naikPerHari)!)}x/hari · turun ${r2(num(ritme.turunPerHari)!)}x/hari`);
      const life = levelKehidupan((w.at as string) ?? null);
      const arah = turun >= 2 && turun > naik ? 'TURUN' : naik >= 2 && naik > turun ? 'NAIK' : 'NETRAL';
      const sinyal = Math.max(naik, turun);
      suara({
        kunci: 'WALLSTREET', nama: 'WALLSTREET (paus + aliran + unlock)', arah: arah as SumberSuara['arah'],
        keyakinan: sinyal ? Math.min(85, 30 + sinyal * 12) : 30, bobot: 0.85,
        dasar: w._lmcfStale ? 'CAMPURAN (cache lama — route gagal kini)' : 'BUKTI',
        kehidupan: life.kehidupan, umurMenit: life.umurMenit, alasan,
      });
    } else {
      suara({
        kunci: 'WALLSTREET', nama: 'WALLSTREET (paus + aliran + unlock)', arah: 'NETRAL',
        keyakinan: null, bobot: 0.85, dasar: 'MATI (route gagal & tanpa cache)', kehidupan: 'MATI', umurMenit: null,
        alasan: ['sumber dinyatakan mati — NULL jujur, bukan angka karangan'],
      });
    }
  }
  // D) DOMPET HOLD TOKEN — variabel pendukung (bobot rendah, bukan bukti tunggal)
  //    FILE dompet-hold.json TIDAK memuat 'sikap' (itu produk route) — hitung di sini
  //    dari wallets mentah: cost terbobot holding + porsi kontrak + turnover perkiraan.
  {
    const d = bacaJson<Record<string, unknown>>(F_DOMPET);
    const life = levelKehidupan((d?.at as string) ?? null);
    const wallets = Array.isArray(d?.wallets) ? (d!.wallets as { holding: number; avgBuy: number | null; jenis?: string; pctSupply?: number; label?: string }[]) : [];
    let numC = 0, denC = 0, terkunciPct = 0;
    let nUntung = 0, nRugi = 0, nCost = 0;
    for (const w of wallets) {
      if (w.avgBuy && w.holding) {
        numC += w.holding * w.avgBuy; denC += w.holding; nCost++;
        if (hargaKini != null) { (hargaKini > w.avgBuy ? nUntung++ : nRugi++); }
      }
      if (String(w.jenis ?? '').toUpperCase() === 'KONTRAK' && typeof w.pctSupply === 'number') terkunciPct += w.pctSupply;
    }
    const cost = denC > 0 ? numC / denC : null;
    const premium = cost != null && hargaKini != null ? hargaKini / cost : null;
    const supply = num(d?.supplyToken);
    const vol24 = num(d?.volume24j);
    const turnoverPct = supply != null && hargaKini != null && vol24 != null ? (vol24 / (supply * hargaKini)) * 100 : null;
    const alasan: string[] = [];
    let arah: 'NAIK' | 'TURUN' | 'NETRAL' = 'NETRAL';
    let sinyal = 0;
    if (cost != null && hargaKini != null) {
      alasan.push(`harga $${hargaKini.toFixed(5)} vs cost basis terbobot ${nCost} dompet $${cost.toFixed(5)} (${nUntung} untung / ${nRugi} rugi)`);
      if (hargaKini < cost) { arah = 'NAIK'; sinyal++; alasan.push('di bawah cost basis holder — area akumulasi historis'); }
    }
    if (premium != null && premium >= 1.8) { arah = 'TURUN'; sinyal += 2; alasan.push(`harga ${r1((premium - 1) * 100)}% di atas cost terbobot — area distribusi historis`); }
    if (terkunciPct > 0) alasan.push(`porsi dompet KONTRAK (vesting/terkunci) ${r1(terkunciPct)}% supply terpantau`);
    if (turnoverPct != null) alasan.push(`turnover perkiraan atas total supply ${r2(turnoverPct)}%/24j (suhu ${turnoverPct >= 15 ? 'PANAS' : turnoverPct >= 5 ? 'AKTIF' : 'SEPI'})`);
    suara({
      kunci: 'DOMPET_HOLD', nama: 'DOMPET HOLD TOKEN (sikap holder on-chain)', arah,
      keyakinan: sinyal ? Math.min(60, 25 + sinyal * 10) : null, bobot: 0.45,
      dasar: 'BUKTI (snapshot penambang on-chain)', kehidupan: life.kehidupan, umurMenit: life.umurMenit, alasan,
    });
  }
  // E) ASPEK PASAR — fungsi murni diimpor (tanpa efek samping) → suara siklus
  {
    const f = faseLokal.fase;
    const arah = f === 'DESTRUKSI' ? 'TURUN' : f === 'HILAL_NAIK' || f === 'PARABOLIK' ? 'NAIK' : 'NETRAL';
    suara({
      kunci: 'ASPEK_PASAR', nama: 'ASPEK PASAR (mesin fase siklus supply)', arah: arah as SumberSuara['arah'],
      keyakinan: arah === 'NETRAL' ? null : faseLokal.fase === 'PARABOLIK' ? 70 : 55, bobot: 0.80,
      dasar: 'BUKTI (candle harian sistem + aturan terbuka)', kehidupan: 'HIDUP', umurMenit: 0,
      alasan: [faseLokal.teks],
    });
  }

  // vonis integrasi — massa kep berbobot (formula terbuka)
  let mNaik = 0, mTurun = 0, total = 0;
  for (const s of sumber) {
    if (s.keyakinan == null) continue;
    total += s.bobot;
    if (s.arah === 'NAIK') mNaik += s.bobot * s.keyakinan;
    if (s.arah === 'TURUN') mTurun += s.bobot * s.keyakinan;
  }
  const skor = total > 0 ? r2((mNaik - mTurun) / Math.max(1, mNaik + mTurun)) : null;
  const arahVonis = skor == null ? 'TIDAK-BISA-DINILAI' : skor >= 0.08 ? 'NAIK' : skor <= -0.08 ? 'TURUN' : 'SEIMBANG';
  const perbedaan: string[] = [];
  for (const s of sumber) {
    if (s.keyakinan == null) continue;
    if (arahVonis !== 'TIDAK-BISA-DINILAI' && s.arah !== 'NETRAL' && s.arah !== arahVonis) {
      perbedaan.push(`${s.nama} bilang ${s.arah} (keyakinan ${s.keyakinan}%, bobot ${s.bobot}) — BERBEDA dengan vonis integrasi ${arahVonis}: ditulis apa adanya, TIDAK dipaksa sepaham (L7)`);
    }
  }
  const catatanBissbol = 'BISSBOL dibaca dari snapshot read-only — GET /api/elsa/bissbol adalah operasi mutating (bisa mengunci bola baru), dilarang dari sini (audit 2026-12-04)';
  return {
    sumber,
    vonis: { arah: arahVonis, skor, teks: skor == null ? 'tidak ada sumber hidup — vonis menolak mengarang' : `massa kep NAIK ${Math.round(mNaik)} vs TURUN ${Math.round(mTurun)} (Σ bobot ${r2(total)}) → ${arahVonis}` },
    perbedaan, catatanBissbol,
  };
}

// ---------------- mesin utama ----------------
export async function hitungLMCF(simbolRaw = 'ELSAUSDT'): Promise<LMCFData> {
  const simbol = simbolRaw.toUpperCase();
  const { candle, sumber: sumberCandle } = await ambilHarian(simbol);
  const { harga: hargaKini, sumber: sumberHarga } = await hargaLive(simbol);
  const nowMs = Date.now();

  // struktur siklus — SEMUA memakai fungsi aspek-pasar yang sama (L8: dilarang hitung ganda)
  const pivots = zigzag(candle);
  const stat = statistikLeg(pivots);
  const bt = backtestTangga(pivots, candle);
  const fase = faseKini(pivots, hargaKini, candle);
  const peluangDasar = bt.perTangga[0]?.hitPct ?? null;
  const peta = petaTangga(pivots, candle, hargaKini, stat, peluangDasar);
  const hargaCandle = candle[candle.length - 1].c;
  const harga = hargaKini ?? hargaCandle;
  const dec = simbol === 'ELSAUSDT' ? iramaDiriHarian(candle) : { irama30: null, vonis: 'TIDAK-DIUKUR (bukan koin fokus sistem)' };

  const swings = hitungSwing(pivots);
  const events = hitungEventStruktur(candle, pivots);
  const sr = hitungSR(candle, pivots, harga);
  const legs = hitungLegs(pivots, candle);
  const legKini = legs[legs.length - 1] ?? null;

  // ATH/ATL — gabungan sumber, tidak dirata-rata
  const rank = bacaJson<{ ath: number; athDate: string; atl: number; atlDate: string; sumber: string }>(F_RANK);
  const athCandle = Math.max(...candle.map((x) => x.h));
  const atlCandle = Math.min(...candle.map((x) => x.l));
  const jarakAthAtl = rank?.athDate && rank?.atlDate
    ? Math.round(Math.abs(new Date(rank.athDate).getTime() - new Date(rank.atlDate).getTime()) / HARI_MS)
    : null;
  const kenaikanAtlAth = rank?.ath && rank?.atl ? r1((rank.ath / rank.atl - 1) * 100) : null;
  const penurunanAthAtl = rank?.ath && rank?.atl ? r1((rank.atl / rank.ath - 1) * 100) : null;

  // kalender event (FAKTA ber-sumber) — events.json aspek-pasar + KALENDER TOKENOMIK RESMI
  const evRaw = bacaJson<{ events: { tanggal: string; tipe: string; judul: string; dampak: string }[] }>(F_EVENTS);
  const kalender = [
    ...(evRaw?.events ?? []).map((e) => ({
      ...e, hariMenuju: Math.round((new Date(e.tanggal + 'T00:00:00Z').getTime() - nowMs) / HARI_MS),
    })),
    // tokenomik resmi: tanggal vesting/unlock/listing keras — mengalir ke prediksiWaktu
    // (faktor KALENDER SUPPLY) + petaChart + GRAVITAS rencana (sumber 'kalender…')
    // ditandai tokenomik:true — angka RESMI memimpin atas entri spekulatif (L7 tetap: keduanya ditulis)
    ...peristiwaUntukPeta().map((e) => ({
      tanggal: e.tanggal, tipe: e.tipe, judul: e.judul, dampak: e.dampak,
      hariMenuju: Math.round((new Date(e.tanggal + 'T00:00:00Z').getTime() - nowMs) / HARI_MS),
      tokenomik: true,
    })),
  ];

  // mesin waktu + durasi
  const waktu = prediksiWaktu(candle, pivots, legs, peta, harga, events, kalender);
  const dursNaik = legs.filter((l) => l.arah === 'NAIK').map((l) => l.hari);
  const dursTurun = legs.filter((l) => l.arah === 'TURUN').map((l) => l.hari);
  const legArahKini = legKini?.arah ?? 'NAIK';
  const dursKini = legArahKini === 'NAIK' ? dursNaik : dursTurun;
  const umurLeg = legKini ? Math.round((nowMs - new Date(legKini.akhir + 'T00:00:00Z').getTime()) / HARI_MS) : null;
  const durasiKategori = kategoriDurasi(umurLeg, pctile(dursKini, 0.25), pctile(dursKini, 0.75));

  // kejadian berikutnya = kandidat waktu dengan prob tertinggi yang terukur
  const kandidat = waktu.filter((w) => w.prob != null && !w.kejadian.startsWith('LISTING'));
  const terbaik = kandidat.length ? [...kandidat].sort((a, b) => (b.prob ?? 0) - (a.prob ?? 0))[0] : waktu.find((w) => w.hariTengah != null) ?? null;
  const kejadianBerikut = terbaik ? {
    what: terbaik.kejadian,
    when: { tglTengah: terbaik.tglTengah, tglAwal: terbaik.tglAwal, tglAkhir: terbaik.tglAkhir, hariTengah: terbaik.hariTengah },
    howLong: terbaik.sumber.includes('kalender')
      ? { kategori: 'FAKTA-KALENDER', medianHari: terbaik.hariTengah, rentang: [terbaik.hariAwal, terbaik.hariAkhir] as [Angka, Angka], n: 1 }
      : { kategori: durasiKategori, medianHari: med(dursKini), rentang: [pctile(dursKini, 0.25), pctile(dursKini, 0.75)] as [Angka, Angka], n: dursKini.length },
    whatNext: terbaik.kejadian.startsWith('breakout')
      ? 'setelah breakout: histori menunjukkan distribusi pasca-puncak di bawah (lanjut/rejection/konsolidasi) — sumber: pascaTarget'
      : 'setelah breakdown: histori menunjukkan distribusi pasca-lantai di bawah (recovery/ATL baru/dasar) — sumber: pascaTarget',
    howCertain: { prob: terbaik.prob, n: terbaik.n, level: terbaik.sumber.includes('kalender') ? 'FAKTA-KALENDER (terjadwal, bukan estimasi)' : (terbaik.prob ?? 0) >= 60 ? 'TERUKUR' : (terbaik.prob ?? 0) >= 35 ? 'LEMAH_TETAP_DIJAWAB' : 'TIPIS_JUJUR', dasar: terbaik.bukti },
  } : null;

  // target harga
  const tanggaNaik = peta.hilal.filter((t) => t.status === 'AKTIF').slice(0, 4).map((t) => ({ harga: t.harga, dasar: t.dasar, peluang: t.peluang, jarakPct: r1((t.harga / harga - 1) * 100) }));
  const tanggaTurun = [...peta.lantai.filter((t) => t.status === 'AKTIF'), ...peta.destruksi.filter((t) => t.status === 'AKTIF')].slice(0, 4).map((t) => ({ harga: t.harga, dasar: t.dasar, peluang: t.peluang, jarakPct: r1((t.harga / harga - 1) * 100) }));

  // pattern matching + probabilitas 30 hari
  const pola = patternMatch(candle);
  const pasca = pascaTarget(pivots, candle);
  // JALUR HARGA — rantai waypoint (DITURUNKAN ke X → NAIK ke Y → di Y turun/naik)
  const milestones = hitungMilestones(pivots, rank, athCandle, atlCandle, candle);
  const jalur = hitungJalur(harga, legs, peta, pasca, waktu, nowMs, rank?.ath ?? athCandle, rank?.atl ?? atlCandle, milestones, fase.fase);
  const skenario: { nama: string; prob: number; dasar: string }[] = [];
  {
    const nMirip = pola.kandidat.length;
    if (nMirip >= 3) {
      const pNaik = pola.kandidat.filter((k) => (k.ubah30HariPct ?? 0) > 10).length / nMirip;
      const pTurun = pola.kandidat.filter((k) => (k.ubah30HariPct ?? 0) < -10).length / nMirip;
      const pSisi = Math.max(0, 1 - pNaik - pTurun);
      skenario.push({ nama: 'NAIK >10% (30 hari)', prob: Math.round(pNaik * 100), dasar: `pola mirip: ${pNaik * 100}% dari ${nMirip} window` });
      skenario.push({ nama: 'TURUN >10% (30 hari)', prob: Math.round(pTurun * 100), dasar: `pola mirip: ${pTurun * 100}% dari ${nMirip} window` });
      skenario.push({ nama: 'KONSOLIDASI ±10%', prob: Math.round(pSisi * 100), dasar: `pola mirip: sisa` });
    } else {
      const pAth = pasca.ath.skenario.find((s) => s.nama.includes('ATH_BARU'))?.prob;
      const pAtl = pasca.atl.skenario.find((s) => s.nama.includes('ATL_BARU'))?.prob;
      const dasarTeks = 'fallback pasca-target histori (pola mirip BUKTI KURANG)';
      if (pAth != null) skenario.push({ nama: 'NAIK >10% (30 hari)', prob: Math.round(pAth), dasar: dasarTeks });
      if (pAtl != null) skenario.push({ nama: 'TURUN >10% (30 hari)', prob: Math.round(pAtl), dasar: dasarTeks });
      if (skenario.length) {
        const sisa = Math.max(0, 100 - skenario.reduce((s, x) => s + x.prob, 0));
        skenario.push({ nama: 'KONSOLIDASI ±10%', prob: sisa, dasar: dasarTeks });
      }
    }
  }

  // integrasi 4 tab + walk-forward + ledger MESIN SALAH JALAN
  const integrasi = await kumpulkanSuara(simbol, hargaKini, fase);
  const wf = walkForward(candle, pivots);
  const ledger = ledgerHidup({ lantai: peta.lantai, hilal: peta.hilal }, hargaKini, candle, pivots, waktu, events, wf, tanggaNaik, tanggaTurun);

  // PETA VISUAL (lmcf-v2) — data baku untuk peta parabolik SVG bendera:
  // zigzag historis penuh + close harian + S/R + ATH/ATL + 2 cabang masa
  // depan (waypoint ber-tanggal) + node bersenjata + kalender event.
  // SEMUA dari data yang sudah dihitung — nol hitungan ganda (L8).
  const hariKini = nowMs;
  const akhirCabangMs = (jalur?.cabang ?? []).flatMap((c) => c.titik.map((t) => (t.tglAkhir ?? t.tglTengah) ? new Date((t.tglAkhir ?? t.tglTengah) + 'T00:00:00Z').getTime() : 0));
  const akhirNodeMs = ledger.mesin.rantai.map((n) => new Date(n.tglAkhir + 'T00:00:00Z').getTime());
  const horizonAkhirMs = Math.max(hariKini + 45 * HARI_MS, ...akhirCabangMs, ...akhirNodeMs, 0);
  const horizonDariMs = Math.min(candle[0].t, pivots.length ? pivots[0].t : candle[0].t);
  const petaChart: PetaChart = {
    zigzag: pivots.map((p) => ({ t: ISO(p.t), p: p.p, jenis: p.tipe })),
    closeTail: candle.map((c) => ({ t: ISO(c.t), c: c.c })),
    support: sr.support.map((s) => ({ harga: s.harga, sentuhan: s.sentuhan })),
    resistance: sr.resistance.map((s) => ({ harga: s.harga, sentuhan: s.sentuhan })),
    ath: rank?.ath ? { harga: Math.max(rank.ath, athCandle), tgl: rank.athDate?.slice(0, 10) ?? ISO(athCandle ? Math.max(...candle.filter((c) => c.h === athCandle).map((c) => c.t)) : hariKini), sumber: rank.ath >= athCandle ? `gabungan (${rank.sumber ?? 'coingecko'})` : 'candle lokal' } : null,
    atl: rank?.atl ? { harga: Math.min(rank.atl, atlCandle), tgl: rank.atlDate?.slice(0, 10) ?? '—', sumber: rank.atl <= atlCandle ? `gabungan (${rank.sumber ?? 'coingecko'})` : 'candle lokal' } : null,
    kini: { t: ISO(hariKini), harga, fase: fase.fase },
    horizon: { dari: ISO(horizonDariMs), ke: ISO(horizonAkhirMs) },
    cabang: (jalur?.cabang ?? []).map((c) => ({
      id: c.id, label: c.label, peluangPct: c.peluangPct,
      titik: c.titik.map((t) => ({ langkah: t.langkah, arah: t.arah, harga: t.harga, tgl: t.tglTengah, tglAwal: t.tglAwal, tglAkhir: t.tglAkhir, peluangJalurPct: t.peluangJalurPct, acuanTeks: t.acuan?.teks ?? null })),
    })),
    events: events.map((e) => ({ t: e.t, jenis: e.jenis, arah: e.arah })),
    kalender: kalender.filter((k) => k.hariMenuju >= -3 && k.hariMenuju <= 120).map((k) => ({ t: k.tanggal, judul: k.judul, tipe: k.tipe, dampak: k.dampak })),
    nodes: ledger.mesin.rantai.map((n) => ({ id: n.id, jenis: n.jenis, arah: n.arah, hargaTarget: n.hargaTarget, tglAwal: n.tglAwal, tglAkhir: n.tglAkhir, status: n.status })),
  };

  // RADAR NODE (lmcf-v2) — setiap node bersenjata dijaga hidup: jarak ke
  // pemicu + sisa umur jendela + 4 mesin pengawal (K1-K4) terangkat live.
  const radarNode: NodeRadar[] = ledger.mesin.rantai.map((n) => {
    const sisa = Math.round((new Date(n.tglAkhir + 'T00:00:00Z').getTime() - hariKini) / HARI_MS);
    const lebar = Math.max(1, Math.round((new Date(n.tglAkhir + 'T00:00:00Z').getTime() - new Date(n.tglAwal + 'T00:00:00Z').getTime()) / HARI_MS) + 1);
    const pemicu = n.jenis.includes('BREAKDOWN')
      ? `close harian menembus ke bawah $${n.hargaTarget.toFixed(n.hargaTarget < 0.1 ? 5 : 4)}`
      : n.jenis.includes('BREAKOUT')
        ? `close harian menembus ke atas $${n.hargaTarget.toFixed(n.hargaTarget < 0.1 ? 5 : 4)}`
        : `harga menyentuh $${n.hargaTarget.toFixed(n.hargaTarget < 0.1 ? 5 : 4)}`;
    return {
      id: n.id, jenis: n.jenis, arah: n.arah, hargaTarget: n.hargaTarget,
      jarakPct: harga != null ? r1((n.hargaTarget / harga - 1) * 100) : null,
      tglAwal: n.tglAwal, tglAkhir: n.tglAkhir, sisaHari: sisa, lebarJendelaHari: lebar,
      status: n.status, rantaiDari: n.rantaiDari,
      pemicu,
      mesin: [
        { kode: 'K1', nama: 'PEMBALIK', teks: 'BOS lawan arah setelah emit → GAGAL-ARAH, jalur sisa dihitung ulang dari harga kini' },
        { kode: 'K2', nama: 'TEMUS', teks: `menembus ≥ pita ${ledger.mesin.pitaPct}% → node jadi PERANTARA, magnet struktural berikutnya didaftarkan otomatis` },
        { kode: 'K3', nama: 'UMUR', teks: `lewat ${lebar * 2} hari tanpa sentuh → KEWALUARSA, jarak kematian dicatat untuk kalibrasi` },
        { kode: 'K4', nama: 'KALENDER', teks: 'jendela lewat tanpa kejadian → MELESET, jendela berikutnya dilebar ±' + ledger.mesin.kalibrasi.lebarJendelaHari + ' hari + probabilitas dideflasi' },
      ],
    };
  });
  const radar: Radar = {
    nBersenjata: radarNode.filter((n) => n.status === 'BELUM').length,
    nSelesai: radarNode.filter((n) => n.status !== 'BELUM').length,
    node: radarNode,
    teks: `${radarNode.filter((n) => n.status === 'BELUM').length} node bersenjata dijaga hidup — masing-masing diawasi 4 mesin (K1 arah · K2 tembus · K3 umur · K4 kalender); jarak pemicu + sisa umur jendela diperbarui setiap siklus; kesalahan tidak pernah dihapus (L4)`,
  };

  // memori berkelanjutan
  const memori = {
    teks: `memori ${simbol}: ${legs.filter((l) => l.arah === 'NAIK').length} leg naik + ${legs.filter((l) => l.arah === 'TURUN').length} leg turun + ${events.length} event struktur tersimpan; ledger ${ledger.skor.total} prediksi (tepat ${ledger.skor.tepat} · tembus ${ledger.skor.tembus} · meleset ${ledger.skor.meleset} · kewaluarsa ${ledger.skor.kewaluarsa} · gagal-arah ${ledger.skor.gagalArah} · belum ${ledger.skor.belum}); walk-forward ${wf.nUji} titik uji; mesin salah-jalan pita ${ledger.mesin.pitaPct}%`,
    nLegNaik: legs.filter((l) => l.arah === 'NAIK').length,
    nLegTurun: legs.filter((l) => l.arah === 'TURUN').length,
    nEventStruktur: events.length,
  };
  tulisAtom(F_MEM, JSON.stringify({ at: new Date().toISOString(), simbol, ...memori, walkForward: wf, akurasi: ledger.skor }) + '\n');

  // volatilitas + volume kini
  const ret14 = candle.slice(-14).map((x, i, arr) => i ? (x.c / arr[i - 1].c - 1) * 100 : 0).slice(1);
  const volat14 = Math.sqrt(ret14.reduce((s, x) => s + x * x, 0) / Math.max(1, ret14.length));
  const vol7 = candle.slice(-7).reduce((s, x) => s + x.v, 0) / 7;
  const vol30 = candle.slice(-30).reduce((s, x) => s + x.v, 0) / 30;

  const kejujuran = [
    'LMCF membaca candle harian sistem (candle tutup — tanggal terakhir bisa tertinggal ≤1-2 hari); harga live venue diutamakan bila tersedia.',
    'Semua estimasi tanggal = distribusi histori koin ini sendiri (median/p25/p75) — n kecil ditulis; n<2 = NULL "BUKTI KURANG" (L1/L2).',
    'Kemiripan pola ≠ kepastian; LL≠ATL; HH≠ATH; CHoCH ≠ pasti balik; support/resistance tidak selalu bertahan (L3/L5).',
    'Integrasi membaca snapshot read-only (bissbol/radar-roso/dompet) + satu fetch wallstreet TTL 300 dtk — tab sumber tidak disentuh, tidak ada hitungan ganda (L8).',
    'Prediksi hidup dikunci dulu di db/elsa/lmcf/prediksi.jsonl baru diadili harga; kesalahan tidak pernah dihapus (L4).',
    'Walk-forward hanya melihat data ≤ t prediksi (L6); akurasi arah + kesalahan waktu/harga dilaporkan apa adanya.',
    'SideWAYS bukan tanda pump — aturan fase aspek-pasar berlaku juga di sini (hukum pemilik).',
    'Jalur harga = rantai waypoint bersyarat: peluang jalur = produk peluang langkah (ditulis eksplisit); cabang TURUN-dulu dan NAIK-dulu ditampilkan berdua, tidak dipaksa satu (L3/L5/L7).',
    'Tiap waypoint diberi ACUAN REKOR (ATL/ATH/lantai/puncak ke-N) — jelas level itu diturunkan/dinaikkan "untuk capai apa"; menembus rekor = rekor baru (ordinal +1), dilarang mengarang ordinal (L1/L2).',
    'MESIN SALAH JALAN (msj-v1) menjawab 4 kasus: arah-salah → GAGAL-ARAH berbasis BOS; lebih-curam → TEMBUS → rantai magnet struktural; ATH/ATL gagal → umur 2× jendela; hari-tak-datang → jendela berikutnya dilebar kesalahan terukur + probabilitas dideflasi — peta bukan takdir, dia rencana yang punya cabang mati terdaftar.',
  ];

  return {
    at: new Date().toISOString(),
    simbol,
    mode: 'PENUH',
    modeTeks: 'LMCF PENUH — semua mesin hidup (histori, struktur, waktu, durasi, pola, integrasi, belajar)',
    sumberCandle,
    nCandle: candle.length,
    rentangHari: { dari: ISO(candle[0].t), ke: ISO(candle[candle.length - 1].t) },
    hargaKini, sumberHarga, hargaCandle,
    kondisi: {
      fase: fase.fase, faseTeks: fase.teks,
      ddDariAthPct: r1((harga / athCandle - 1) * 100),
      naikDariAtlPct: r1((harga / atlCandle - 1) * 100),
      posisiRangePct: r1(((harga - atlCandle) / Math.max(athCandle - atlCandle, 1e-9)) * 100),
      volat14Pct: r2(volat14), volRatio: vol30 > 0 ? r2(vol7 / vol30) : null,
      iramaDiri: { irama30: dec.irama30, vonis: dec.vonis },
    },
    athAtl: {
      athCandle, atlCandle,
      athCG: rank?.ath ? { harga: rank.ath, tgl: rank.athDate?.slice(0, 10) ?? '—', sumber: rank.sumber ?? 'coingecko' } : null,
      atlCG: rank?.atl ? { harga: rank.atl, tgl: rank.atlDate?.slice(0, 10) ?? '—', sumber: rank.sumber ?? 'coingecko' } : null,
      jarakHariAthAtl: jarakAthAtl, kenaikanAtlAthPct: kenaikanAtlAth, penurunanAthAtlPct: penurunanAthAtl,
      sumberTeks: 'ATH/ATL CandleGeko (gabungan venue, ber-tanggal) + ATH/ATL candle lokal sistem — ditulis BERDUA, tidak dirata-rata',
    },
    struktur: {
      swings: swings.slice(-8).reverse(),
      events: events.slice(-6).reverse(),
      support: sr.support, resistance: sr.resistance,
      teks: `tren struktur: ${events.length ? `${events[events.length - 1].jenis} ${events[events.length - 1].arah} pada ${events[events.length - 1].t}` : 'belum ada tembusan struktural terukur'}; ${swings.length} swing teridentifikasi`,
    },
    siklus: {
      posisiTeks: legKini
        ? `leg ${legKini.arah} berjalan: $${legKini.mulaiHarga} (${legKini.mulai}) → $${legKini.akhirHarga} (${legKini.akhir}) ${legKini.pct}% · ${legKini.hari} hari · nasib ${legKini.nasib}`
        : 'belum ada leg struktural terukur',
      legs: legs.slice(-8).reverse(),
      durasiNaik: { p25: pctile(dursNaik, 0.25), p50: med(dursNaik), p75: pctile(dursNaik, 0.75), n: dursNaik.length },
      durasiTurun: { p25: pctile(dursTurun, 0.25), p50: med(dursTurun), p75: pctile(dursTurun, 0.75), n: dursTurun.length },
    },
    kejadianBerikut,
    waktu,
    durasi: {
      kategori: durasiKategori, hariBerjalan: umurLeg, medianHistoris: med(dursKini),
      p25: pctile(dursKini, 0.25), p75: pctile(dursKini, 0.75), n: dursKini.length,
      teks: umurLeg == null || med(dursKini) == null ? 'BUKTI KURANG — leg berjalan belum terukur'
        : `leg ${legArahKini} berumur ${umurLeg} hari; histori leg sejenis median ${med(dursKini)} hari (p25 ${pctile(dursKini, 0.25)} · p75 ${pctile(dursKini, 0.75)}, n=${dursKini.length}) → ${durasiKategori === 'FAST' ? 'FAST — lebih cepat dari karakter historis' : durasiKategori === 'SLOW' ? 'SLOW — lebih lama dari karakter historis; pola lama bisa kehilangan relevansi (perubahan karakter pasar)' : 'NORMAL — dalam rentang historis umum'}`,
    },
    harga: {
      targetNaik: tanggaNaik, targetTurun: tanggaTurun,
      potensiNaikPct: tanggaNaik.length ? tanggaNaik[0].jarakPct : null,
      potensiTurunPct: tanggaTurun.length ? tanggaTurun[0].jarakPct : null,
      kedalamanKoreksiMedianPct: stat.medDestruksi,
    },
    jalur,
    salahJalan: ledger.mesin,
    petaChart,
    radar,
    praKejadian: praKejadian(candle, swings, events, harga),
    pascaTarget: pasca,
    pola,
    probabilitas: {
      skenario,
      metrik: {
        nPrediksi: ledger.skor.total,
        akurasiPct: ledger.skor.akurasiPct,
        errWaktuMedianHari: ledger.skor.errWaktuMedianHari,
        errHargaMedianPct: ledger.skor.errHargaMedianPct,
        kalibrasiTeks: ledger.skor.akurasiPct == null ? 'BELUM TERKALIBRASI — ledger masih muda; probabilitas 30 hari hanya dari histori struktur, diberi label jujur'
          : `kalibrasi hidup (msj-v1): ${ledger.skor.tepat} tepat + ${ledger.skor.tembus} tembus / ${ledger.skor.meleset} meleset + ${ledger.skor.kewaluarsa} kewaluarsa + ${ledger.skor.gagalArah} gagal-arah (akurasi ${ledger.skor.akurasiPct}%) · kesalahan waktu median ${ledger.skor.errWaktuMedianHari} hari · jendela emisi dilebar ±${ledger.mesin.kalibrasi.lebarJendelaHari} hari`,
      },
    },
    integrasi: { at: new Date().toISOString(), ...integrasi, bobotTeks: 'bobot: radar-roso 0.90 · wallstreet 0.85 · aspek-pasar 0.80 · bissbol 0.70 · dompet-hold 0.45 (pendukung) — massa kep = Σ bobot×keyakinan; threshold ±0.08' },
    belajar: { prediksi: ledger, walkForward: wf, memori },
    laporan: {
      what: kejadianBerikut?.what ?? 'belum bisa dinilai — BUKTI KURANG',
      when: kejadianBerikut ? `${kejadianBerikut.when.tglTengah ?? '—'} (awal ${kejadianBerikut.when.tglAwal ?? '—'} · akhir ${kejadianBerikut.when.tglAkhir ?? '—'})` : '—',
      howLong: kejadianBerikut ? `${kejadianBerikut.howLong.kategori}${kejadianBerikut.howLong.medianHari != null ? ` — ${kejadianBerikut.howLong.medianHari} hari` : ''}` : '—',
      whatNext: kejadianBerikut?.whatNext ?? '—',
      howCertain: kejadianBerikut ? `${kejadianBerikut.howCertain.prob ?? '—'}% (n=${kejadianBerikut.howCertain.n}, ${kejadianBerikut.howCertain.level})` : '—',
      jalur: jalur?.teksUtama ?? 'belum bisa disusun — tangga aktif/bukti kurang',
    },
    formula: {
      struktur: 'zigzag 15% (imported aspek-pasar — logika sama, dilarang hitung ganda) → swing HH/HL/LH/LL dari pivot berurutan; BOS/CHoCH dari penembusan close level pivot (state-machine tren)',
      siklus: 'leg = pasangan pivot berurutan; ekstensi = kelipatan rentang leg yang tersapu; nasib = perbandingan pivot setara berikutnya',
      waktu: 'target HILAL/LANTAI aktif → k relatif rentang leg → distribusi hari-ke-touch seluruh leg sejenis historis → p25/median/p75 = tglAwal/Tengah/Akhir; prob = hit-rate leg sejenis',
      durasi: 'kategori FAST (<p25) / NORMAL (p25-p75) / SLOW (>p75) dari umur leg berjalan vs histori leg sejenis',
      harga: 'tangga naik/turun = petaTangga aspek-pasar (fib + ekstensi + peluang 0.72^i dari backtest)',
      jalur: 'waypoint = tangga aktif (petaTangga) → pasangan leg historis TURUN→NAIK/NAIK→TURUN (peluang menyapu level = empiris) → pasca-target; tiap waypoint diberi ACUAN REKOR (ATL/ATH/lantai/puncak ke-N) agar jelas "untuk capai apa"; tangga ATL→ATH + penanda harga kini dirender; peluang jalur = produk peluang bersyarat; 2 cabang ditulis berdua',
      milestone: 'rekor = ATH/ATL dua sumber (candle lokal + gabungan venue, ambil yang ekstrem, sebut sumber) + pivot zigzag berurutan (puncak/lantai ke-N kronologis); acuan = retest (±2%) / menembus rekor (ordinal +1) / antara dua rekor',
      praKejadian: '7 ciri pra-turun + 6 ciri pra-naik diukur dari swing/volume/volatilitas/event struktur (21 hari)',
      pascaTarget: 'setiap puncak/lantai struktur historis dibedah 30 hari ke depannya → distribusi skenario + median hari',
      pola: '6 fitur window 14 hari (posisi range, dd-ATH, volatilitas, rasio volume, amplitudo, durasi dari puncak) vs seluruh window historis; kesamaan dinormalisasi std per fitur; nasib 30 hari kelompok mirip',
      probabilitas: 'skenario 30 hari = distribusi nasib pola mirip (fallback pasca-target); kalibrasi dari ledger hidup',
      walkForward: 'tiap pivot historis: potong data ≤ t → aturan prediksi SAMA dengan mesin hidup → bandingkan pivot aktual (arah/waktu/harga)',
      ledger: 'prediksi dikunci sebelum kejadian (id jenis|level); MESIN SALAH JALAN (msj-v1): TEPAT = sentuh dalam pita · TEMBUS = menembus ≥ pita (walk-forward errHarga) → rantai magnet struktural berikutnya · GAGAL-ARAH = BOS lawan arah setelah emit (bukti candle) · MELESET = jendela lewat · KEWALUARSA = >2× jendela; setiap kematian mencatat resHarga + jarak → kalibrasi',
      petaChart: 'peta SVG bendera = zigzag penuh (pivot aspek-pasar, sama logika — nol hitungan ganda) + close harian + zona S/R + garis ATH/ATL gabungan (ambil ekstrem dua sumber, sebut sumber) + garis SEKARANG + 2 cabang waypoint ber-tanggal (tglTengah = titik, tglAwal→tglAkhir = jendela keyakinan) + node bersenjata + kalender event FAKTA; skala harga logaritmik (standar kripto); area kanan garis kini = PROYEKSI (belum terjadi, L1)',
      radar: 'radar node = node status BELUM dari ledger hidup; tiap node → jarakPct = (target/harga kini − 1)×100 + sisaHari = tglAkhir − hari ini + 4 mesin pengawal terangkat (K1 PEMBALIK · K2 TEMUS pita walk-forward · K3 UMUR 2× jendela · K4 KALENDER lebar kesalahan terukur); node selesai tidak dihapus — jadi pelajaran (L4)',
      salahJalan: '4 kasus pemilik → 4 mesin: K1 arah-salah → PEMBALIK (BOS lawan arah = GAGAL-ARAH, jalur sisa recompute); K2 lebih-curam → TEMBUS (node jadi PERANTARA, magnet berikutnya dari tangga terukur dgn jendela distribusi leg); K3 ATH/ATL gagal/baru → UMUR (2× jendela) + rekor ordinal+1 + tangga ekstensi di atas/bawah rekor; K4 hari-tak-datang → KALIBRASI (jendela emisi dilebar ±errWaktu terukur, probabilitas dideflasi akurasi hidup); semua ambang dari data koin sendiri — dilarang angka karangan',
      integrasi: 'bissbol/radar-roso/dompet = snapshot read-only; wallstreet = 1 fetch TTL 300 dtk; aspek = fungsi murni diimpor; massa kep = Σ bobot×keyakinan',
    },
    kejujuran,
  };
}
