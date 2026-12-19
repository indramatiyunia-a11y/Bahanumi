// ============================================================
// MICAPROFITA-ELSA · OTAK PRADUGA PARABOLIK (praduga-v1)
// Modul generik multi-koin: pemindai leg hidup ≥2x (NAIK & TURUN)
// + tangga Fibonacci scale-free TANPA PLAFON / TANPA LANTAI
// + kalibrasi peluang dari riwayat leg aset itu sendiri
// + bedah kejadian + vonis "lanjut atau tidak" berdampingan dgn
// vonis teknis (H5 — dua otak boleh beda pendapat, ditulis berdua).
//
// LUKA KELAHIRAN (contoh kasus, terverifikasi dari candle nyata
// venue, bukan batasan sistem): sebuah leg di masa lalu — dasar
// ≈ $1.18 → puncak ≈ $11.8 (faktor ~×10, +900% dalam 2 hari;
// satu bar 4h = +81.8%) sementara magnet peta arah
// (puncak 90 hari, cluster likuidasi, POC) hanya berani klaim
// bekas — akar: SEMUA magnet peta menatap ke BELAKANG; leg hidup
// tidak punya magnet maju. Pelajaran permanen (hukum 25):
// setiap leg parabolik ≥2x WAJIB mendapat tangga scale-free
// Fibonacci tanpa plafon dan tanpa lantai.
//
// HUKUM PERINTAH: H1 dilarang menulis plafon/lantai · H2 praduga
// jalan apa pun arah dominan · H3 peluang HANYA dari riwayat aset
// itu sendiri (sampel <3 leg = NULL + kalimat jujur) · H4 meleset
// ≥1.5x wajib diukir (dedupe per hari puncak/dasar) · H5 dua otak
// ditulis berdua.
// ============================================================
import { Candle, mean } from './indicators';

// ---------------- tipe publik ----------------
export type LegAktif = {
  arah: 'NAIK' | 'TURUN';
  dasarHari: string; dasar: number;
  puncakHari: string; puncak: number;
  faktor: number;           // puncak/dasar (≥2 = leg hidup)
  pctLeg: number;           // (faktor-1)*100 utk naik; (1-faktor)*100 utk turun
  hariAktif: number;        // hari dari dasar → puncak
  pctPerHari: number;       // kecepatan terukur dalam leg
  masihJalan: boolean;      // puncak segar (umur ≤3 hari) ATAU belum menua >12%
  distPuncakPct: number | null;  // harga kini vs puncak (naik)
  distDasarPct: number | null;   // harga kini vs dasar (turun)
};

export type AnakTangga = {
  harga: number;
  jenis: 'fibo-dasar' | 'ekstensi-puncak' | 'fibo-puncak' | 'ekstensi-dasar';
  rasio: number;            // kelipatan terhadap dasar/puncak
  jarakPct: number;         // dari harga kini
  etaHari: number;          // decay 0.72 per anak tangga (J2 — asumsi eksplisit: parabola melambat)
  etaTanggal: string;
  peluang: number | null;   // H3 — hanya dari riwayat aset itu sendiri; NULL bila sampel <3 leg
  peluangSumber: string;    // bucket mana yang dipakai
};

export type BarisLegRiwayat = {
  arah: 'NAIK' | 'TURUN';
  mulaiHari: string; mulaiHarga: number;
  akhirHari: string; akhirHarga: number;
  faktor: number;
  nasib: 'LANJUT' | 'MENUA' | 'BERBALIK' | 'BERJALAN';
  ekstensiTercapai: string[]; // level di atas puncak / di bawah dasar yang tersapu ≤30 hari
};

export type KalibrasiData = {
  nLegNaik: number; nLegTurun: number;
  baseRateNaikLanjut: number | null;   // share leg naik yang LANJUT
  baseRateTurunLanjut: number | null;
  hitRatesNaik: { level: string; hit: number; n: number; rate: number | null }[];
  hitRatesTurun: { level: string; hit: number; n: number; rate: number | null }[];
  jujur: string;            // H3 — kalimat jujur bila sampel <3
  riwayat: BarisLegRiwayat[]; // leg ≥2x terurut waktu (maks 10 terakhir)
};

export type BedahKejadian = {
  arah: 'NAIK' | 'TURUN';
  dasarHari: string; dasar: number;
  puncakHari: string; puncak: number;
  faktor: number;
  klaimPeta: number;         // klaim tertinggi/terendah peta arah saat leg mulai (hi90/lo90)
  klaimPetaSumber: string;
  melesetFaktor: number;     // realisasi ÷ klaim — H4: ≥1.5x = luka permanen
  barBrutal: { hari: string; dariOpen: number; keClose: number; pct: number; frame: string } | null;
  puncakLive: number | null; // high hari ini dari candle 1h
  puncakLivePct: number | null;
};

export type LukaPraduga = {
  diukir: string;
  koin: string; arah: 'NAIK' | 'TURUN';
  dasarHari: string; puncakHari: string;
  dasar: number; puncak: number; faktor: number;
  klaimPeta: number; melesetFaktor: number;
  teks: string;
};

export type VonisPraduga = {
  arah: 'NAIK' | 'TURUN' | 'TANPA_LEG';
  kode: 'LANJUT_PARABOLIK' | 'BOCAH_DUA_SISI' | 'MENUA' | 'REBOUND' | 'TANPA_LEG';
  teks: string;
  skor: number;              // 0..100 dari 4 rantai bukti
  bukti: { b: string; v: number; ket: string }[];
};

export type PradugaData = {
  at: string;
  simbol: string;
  venue: string;
  sumber: string;
  hargaKini: number;
  ubah24jPct: number | null;
  legNaik: LegAktif | null;
  legTurun: LegAktif | null;
  tanggaNaik: AnakTangga[];
  tanggaTurun: AnakTangga[];
  kalibrasi: KalibrasiData;
  bedah: BedahKejadian | null;
  vonis: VonisPraduga;
  vonisTeknisKasar: { kode: string; teks: string }; // H5 — otak teknis kasar, ditulis berdua dgn otak parabola
  luka: LukaPraduga[];
  kejujuran: string[];
};

// ---------------- util ----------------
const hari = (t: number) => new Date(t).toISOString().slice(0, 10);
const r2 = (v: number) => Math.round(v * 100) / 100;
const r7 = (v: number) => Math.round(v * 1e7) / 1e7;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
function tanggalDari(hariDari: number): string {
  return new Date(Date.now() + Math.max(1, Math.round(hariDari)) * 86_400_000).toISOString().slice(0, 10);
}

// ---------------- lapisan venue (multi-koin, J6) ----------------
// Bybit dulu (koin tempur utama) → Gate.io → MEXC. Semua candle nyata (J5).
type VenueCandle = { cs: Candle[]; venue: string };

async function ambilBybit(symbol: string, interval: 'D', limit: number): Promise<Candle[]> {
  const url = `https://api.bybit.com/v5/market/kline?category=spot&symbol=${symbol}&interval=${interval}&limit=${limit}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`bybit ${res.status}`);
  const j = await res.json();
  if (j.retCode !== 0) throw new Error(`bybit retCode ${j.retCode}`);
  const list: string[][] = j.result?.list ?? [];
  return list
    .map((r) => ({ t: Number(r[0]), o: Number(r[1]), h: Number(r[2]), l: Number(r[3]), c: Number(r[4]), v: Number(r[5]) }))
    .sort((a, b) => a.t - b.t);
}

function gateKontinitas(rows: string[][]): Candle[] {
  // Gate v4: [t, qvol, X, H, L, Y, bvol] — docs menyebut X=open,Y=close tetapi
  // kontinuitas harga buktikan sebaliknya utk beberapa pair. Diukur DUA hipotesis,
  // pilih yang close→open antar bar paling menyambung (tanpa asumsi karangan, J5).
  if (!rows.length) throw new Error('gate kosong');
  const skor = (io: number, ic: number) => {
    let s = 0;
    for (let i = 1; i < rows.length; i++) {
      const o = Number(rows[i][io]);
      const cPrev = Number(rows[i - 1][ic]);
      const skala = Math.max(o, cPrev, 1e-9);
      s += Math.abs(o - cPrev) / skala;
    }
    return s / Math.max(1, rows.length - 1);
  };
  const pakaiOpenIdx = skor(2, 5) <= skor(5, 2) ? 2 : 5;
  const pakaiCloseIdx = pakaiOpenIdx === 2 ? 5 : 2;
  const cs: Candle[] = rows.map((r) => {
    const o = Number(r[pakaiOpenIdx]);
    const c = Number(r[pakaiCloseIdx]);
    const hi = Math.max(o, c, Number(r[3]), Number(r[4]));
    const lo = Math.min(o, c, Number(r[3]), Number(r[4]));
    return { t: Number(r[0]) * 1000, o, h: hi, l: lo, c, v: Number(r[6]) || 0 };
  });
  return cs;
}

async function ambilGate(symbol: string, limit: number): Promise<Candle[]> {
  const pair = symbol.replace(/USDT$/i, '') + '_USDT';
  const url = `https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=${pair}&interval=1d&limit=${limit}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`gate ${res.status}`);
  const j = (await res.json()) as string[][];
  if (!Array.isArray(j) || !j.length) throw new Error('gate kosong');
  return gateKontinitas(j);
}

async function ambilMexc(symbol: string, limit: number): Promise<Candle[]> {
  const url = `https://api.mexc.com/api/v3/klines?symbol=${symbol}&interval=1d&limit=${limit}`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error(`mexc ${res.status}`);
  const j = (await res.json()) as (string | number)[][];
  if (!Array.isArray(j) || !j.length) throw new Error('mexc kosong');
  return j.map((r) => ({ t: Number(r[0]), o: Number(r[1]), h: Number(r[2]), l: Number(r[3]), c: Number(r[4]), v: Number(r[5]) }));
}

async function tickerKini(symbol: string, venue: string): Promise<{ harga: number; ubah24jPct: number | null }> {
  try {
    if (venue === 'bybit') {
      const res = await fetch(`https://api.bybit.com/v5/market/tickers?category=spot&symbol=${symbol}`, { cache: 'no-store' });
      const j = await res.json();
      const row = j.result?.list?.[0];
      if (row) return { harga: Number(row.lastPrice), ubah24jPct: Number(row.price24hPcnt) * 100 };
    } else if (venue === 'gate') {
      const pair = symbol.replace(/USDT$/i, '') + '_USDT';
      const res = await fetch(`https://api.gateio.ws/api/v4/spot/tickers?currency_pair=${pair}`, { cache: 'no-store' });
      const j = await res.json();
      if (Array.isArray(j) && j[0]) return { harga: Number(j[0].last), ubah24jPct: j[0].change_percentage !== undefined ? Number(j[0].change_percentage) : null };
    } else if (venue === 'mexc') {
      const res = await fetch(`https://api.mexc.com/api/v3/ticker?symbol=${symbol}`, { cache: 'no-store' });
      const j = await res.json();
      if (Array.isArray(j) && j[0]) return { harga: Number(j[0].lastPrice), ubah24jPct: j[0].priceChangePercent !== undefined ? Number(j[0].priceChangePercent) : null };
    }
  } catch { /* harga kini dari candle harian terakhir */ }
  return { harga: 0, ubah24jPct: null };
}

// cache memori + file: leg & kalibrasi mahal dihitung, denyut halaman sering
type CacheEntry = { at: number; data: PradugaData };
const memCache = new Map<string, CacheEntry>();
const TTL_MS = 120_000;
function fileCachePath(simbol: string) {
  return `${process.env.ELSA_DB_DIR ?? '/home/z/my-project/db'}/elsa_cache_PRADUGA_${simbol.replace(/[^A-Z0-9]/gi, '_')}.json`;
}

// ---------------- S1 · PEMINDAI LEG (jendela 14 hari) ----------------
export function deteksiLeg(cs: Candle[], hargaKini: number): { naik: LegAktif | null; turun: LegAktif | null } {
  const win = cs.slice(-14);
  if (win.length < 4) return { naik: null, turun: null };
  let naik: LegAktif | null = null;
  let turun: LegAktif | null = null;

  // leg naik: dasar = low terendah, puncak = high tertinggi SETELAH dasar
  let iDasar = 0;
  for (let i = 1; i < win.length; i++) if (win[i].l < win[iDasar].l) iDasar = i;
  let iPuncak = iDasar;
  for (let i = iDasar + 1; i < win.length; i++) if (win[i].h > win[iPuncak].h) iPuncak = i;
  const dasarN = win[iDasar].l;
  const puncakN = win[iPuncak].h;
  if (puncakN / dasarN >= 2.0) {
    const hariAktif = Math.max(1, iPuncak - iDasar);
    const umurPuncak = win.length - 1 - iPuncak;
    naik = {
      arah: 'NAIK', dasarHari: hari(win[iDasar].t), dasar: r7(dasarN),
      puncakHari: hari(win[iPuncak].t), puncak: r7(puncakN),
      faktor: r2(puncakN / dasarN), pctLeg: r2((puncakN / dasarN - 1) * 100),
      hariAktif, pctPerHari: r2(((puncakN / dasarN - 1) * 100) / hariAktif),
      masihJalan: umurPuncak <= 3 || hargaKini >= puncakN * 0.88,
      distPuncakPct: r2((hargaKini / puncakN - 1) * 100), distDasarPct: null,
    };
  }

  // leg turun: puncak = high tertinggi, dasar = low terendah SETELAH puncak
  let iPk = 0;
  for (let i = 1; i < win.length; i++) if (win[i].h > win[iPk].h) iPk = i;
  let iDs = iPk;
  for (let i = iPk + 1; i < win.length; i++) if (win[i].l < win[iDs].l) iDs = i;
  const puncakT = win[iPk].h;
  const dasarT = win[iDs].l;
  if (puncakT / dasarT >= 2.0 && iDs > iPk) {
    const hariAktif = Math.max(1, iDs - iPk);
    const umurDasar = win.length - 1 - iDs;
    turun = {
      arah: 'TURUN', dasarHari: hari(win[iDs].t), dasar: r7(dasarT),
      puncakHari: hari(win[iPk].t), puncak: r7(puncakT),
      faktor: r2(puncakT / dasarT), pctLeg: r2((1 - dasarT / puncakT) * 100),
      hariAktif, pctPerHari: r2(((1 - dasarT / puncakT) * 100) / hariAktif),
      masihJalan: umurDasar <= 3 || hargaKini <= dasarT * 1.12,
      distPuncakPct: null, distDasarPct: r2((hargaKini / dasarT - 1) * 100),
    };
  }
  return { naik, turun };
}

// ---------------- S3 · KALIBRASI EMPIRIS — zigzag 2x dari riwayat aset sendiri ----------------
// Mesin scale-free: leg NAIK berakhir bila harga jatuh 45% dari puncak berjalan;
// leg TURUN berakhir bila harga naik 2x dari dasar berjalan. Hanya leg ≥2x dicatat.
export function ujiLegRiwayat(cs: Candle[]): KalibrasiData {
  const legs: { arah: 'NAIK' | 'TURUN'; sIdx: number; sHarga: number; eIdx: number; eHarga: number; faktor: number }[] = [];
  let dir: 0 | 1 | -1 = 0;
  let legLow = cs[0]?.l ?? 0, legLowIdx = 0;
  let legHigh = cs[0]?.h ?? 0, legHighIdx = 0;
  let sIdx = 0, sHarga = cs[0]?.c ?? 0;
  for (let i = 1; i < cs.length; i++) {
    const c = cs[i];
    if (dir === 0) {
      if (c.l < legLow) { legLow = c.l; legLowIdx = i; }
      if (c.h > legHigh) { legHigh = c.h; legHighIdx = i; }
      if (legHigh >= legLow * 2) { dir = 1; sIdx = legLowIdx; sHarga = legLow; }
      else if (legLow <= legHigh * 0.5) { dir = -1; sIdx = legHighIdx; sHarga = legHigh; }
      continue;
    }
    if (dir === 1) {
      if (c.h > legHigh) { legHigh = c.h; legHighIdx = i; }
      if (c.l < legLow) { legLow = c.l; legLowIdx = i; }
      if (c.c <= legHigh * 0.55) {
        const dasarNaik = Math.min(sHarga, legLow); // dasar leg = low terendah sejak mulai (jujur dari data)
        if (legHigh / dasarNaik >= 2) legs.push({ arah: 'NAIK', sIdx, sHarga: dasarNaik, eIdx: legHighIdx, eHarga: legHigh, faktor: legHigh / dasarNaik });
        dir = -1; sIdx = legHighIdx; sHarga = legHigh; legLow = c.l; legLowIdx = i;
      }
      continue;
    }
    if (dir === -1) {
      if (c.l < legLow) { legLow = c.l; legLowIdx = i; }
      if (c.h > legHigh) { legHigh = c.h; legHighIdx = i; }
      if (c.c >= legLow * 2) {
        const puncakTurun = Math.max(sHarga, legHigh); // puncak leg turun = high tertinggi sejak mulai
        if (puncakTurun / legLow >= 2) legs.push({ arah: 'TURUN', sIdx, sHarga: puncakTurun, eIdx: legLowIdx, eHarga: legLow, faktor: puncakTurun / legLow });
        dir = 1; sIdx = legLowIdx; sHarga = legLow; legHigh = c.h; legHighIdx = i;
      }
      continue;
    }
  }

  // nasib post-leg (30 hari setelah akhir leg) + ekstensi yang tersapu
  const riwayat: BarisLegRiwayat[] = legs.map((l) => {
    const hor = Math.min(cs.length, l.eIdx + 31);
    let lanjut = false, berbalik = false;
    const ekst: string[] = [];
    const extNaik: [string, number][] = l.arah === 'NAIK'
      ? [['puncak×1.272', l.eHarga * 1.272], ['puncak×1.618', l.eHarga * 1.618], ['puncak×2.618', l.eHarga * 2.618], ['dasar×3', l.sHarga * 3], ['dasar×5', l.sHarga * 5], ['dasar×8', l.sHarga * 8]]
      : [['dasar×0.786', l.eHarga * 0.786], ['dasar×0.618', l.eHarga * 0.618], ['dasar×0.382', l.eHarga * 0.382], ['puncak×0.5', l.sHarga * 0.5], ['puncak×0.382', l.sHarga * 0.382], ['puncak×0.236', l.sHarga * 0.236]];
    for (let j = l.eIdx + 1; j < hor; j++) {
      const q = cs[j];
      if (l.arah === 'NAIK') {
        if (q.h >= l.eHarga * 1.05) lanjut = true;
        if (q.l <= l.sHarga * 0.9) berbalik = true;
        for (const [nm, lv] of extNaik) if (q.h >= lv && !ekst.includes(nm)) ekst.push(nm);
      } else {
        if (q.l <= l.eHarga * 0.95) lanjut = true;
        if (q.h >= l.eHarga * 1.25) berbalik = true;
        for (const [nm, lv] of extNaik) if (q.l <= lv && !ekst.includes(nm)) ekst.push(nm);
      }
    }
    const berjalan = l.eIdx >= cs.length - 31;
    const nasib: BarisLegRiwayat['nasib'] = berjalan ? 'BERJALAN' : lanjut ? 'LANJUT' : berbalik ? 'BERBALIK' : 'MENUA';
    return {
      arah: l.arah, mulaiHari: hari(cs[l.sIdx].t), mulaiHarga: r7(l.sHarga),
      akhirHari: hari(cs[l.eIdx].t), akhirHarga: r7(l.eHarga), faktor: r2(l.faktor),
      nasib, ekstensiTercapai: ekst,
    };
  });

  const naik = riwayat.filter((r) => r.arah === 'NAIK');
  const turun = riwayat.filter((r) => r.arah === 'TURUN');
  const baseRate = (arr: BarisLegRiwayat[]) => (arr.length ? arr.filter((r) => r.nasib === 'LANJUT').length / arr.length : null);
  const hitRates = (arr: BarisLegRiwayat[], label: 'naik' | 'turun') => {
    const levels = label === 'naik'
      ? ['puncak×1.272', 'puncak×1.618', 'puncak×2.618', 'dasar×3', 'dasar×5', 'dasar×8']
      : ['dasar×0.786', 'dasar×0.618', 'dasar×0.382', 'puncak×0.5', 'puncak×0.382', 'puncak×0.236'];
    return levels.map((lv) => {
      const hit = arr.filter((r) => r.ekstensiTercapai.includes(lv)).length;
      return { level: lv, hit, n: arr.length, rate: arr.length ? r2(hit / arr.length) : null };
    });
  };
  const nN = naik.length, nT = turun.length;
  const jujur = (nN < 3 && nT < 3)
    ? `kalibrasi menunggu sampel: hanya ${nN} leg naik & ${nT} leg turun ≥2x pada 200 hari — peluang anak tangga ditulis NULL (H3), sistem tetap memetakan tangga tanpa plafon`
    : `kalibrasi hidup dari riwayat aset itu sendiri: ${nN} leg naik & ${nT} leg turun ≥2x dalam 200 hari — peluang = base rate ekstensi riwayat terdekat`;
  return {
    nLegNaik: nN, nLegTurun: nT,
    baseRateNaikLanjut: baseRate(naik), baseRateTurunLanjut: baseRate(turun),
    hitRatesNaik: hitRates(naik, 'naik'), hitRatesTurun: hitRates(turun, 'turun'),
    jujur, riwayat: riwayat.slice(-10),
  };
}

// peluang satu anak tangga = hit-rate bucket level terdekat yang sama arah (H3)
function peluangBucket(kal: KalibrasiData, arah: 'NAIK' | 'TURUN', jenis: AnakTangga['jenis'], rasio: number): { p: number | null; sumber: string } {
  const rates = arah === 'NAIK' ? kal.hitRatesNaik : kal.hitRatesTurun;
  const n = arah === 'NAIK' ? kal.nLegNaik : kal.nLegTurun;
  if (n < 3) return { p: null, sumber: 'sampel <3 leg — NULL (H3)' };
  // pasangkan jenis tangga ke level riwayat sejenis (prefiks = jenis, satu kebenaran)
  const kandidat = rates.filter((r) => {
    const ratioLv = Number(r.level.split('×')[1]);
    if (Number.isNaN(ratioLv)) return false;
    const jenisLv: AnakTangga['jenis'] = r.level.startsWith('puncak')
      ? (arah === 'NAIK' ? 'ekstensi-puncak' : 'fibo-puncak')
      : (arah === 'NAIK' ? 'fibo-dasar' : 'ekstensi-dasar');
    return jenisLv === jenis;
  });
  if (!kandidat.length) return { p: null, sumber: 'tanpa bucket sejenis' };
  const terdekat = kandidat.reduce((a, b) => (Math.abs(Number(b.level.split('×')[1]) - rasio) < Math.abs(Number(a.level.split('×')[1]) - rasio) ? b : a));
  return { p: terdekat.rate, sumber: `bucket riwayat ${terdekat.level} (${terdekat.hit}/${terdekat.n} leg tersapu)` };
}

// ---------------- S2 · TANGGA SCALE-FREE — TANPA PLAFON / TANPA LANTAI ----------------
export function bangunTangga(leg: LegAktif, hargaKini: number, kal: KalibrasiData): AnakTangga[] {
  const arah = leg.arah;
  const mentah: { harga: number; jenis: AnakTangga['jenis']; rasio: number }[] = [];
  if (arah === 'NAIK') {
    for (const r of [2, 3, 5, 8, 13, 21, 34]) mentah.push({ harga: leg.dasar * r, jenis: 'fibo-dasar', rasio: r });
    for (const r of [1.272, 1.618, 2.618]) mentah.push({ harga: leg.puncak * r, jenis: 'ekstensi-puncak', rasio: r });
  } else {
    for (const r of [0.5, 0.382, 0.236, 0.146, 0.09]) mentah.push({ harga: leg.puncak * r, jenis: 'fibo-puncak', rasio: r });
    for (const r of [0.786, 0.618, 0.382]) mentah.push({ harga: leg.dasar * r, jenis: 'ekstensi-dasar', rasio: r });
  }
  // saring: buang yang terlalu dekat harga kini (±3%) + hanya langkah SEARAH leg
  const saring = mentah.filter((s) => s.harga > 0 && Math.abs(s.harga / hargaKini - 1) * 100 >= 3 && (arah === 'NAIK' ? s.harga > hargaKini : s.harga < hargaKini));
  // urutkan menurut jarak dari harga kini → dedup jarak <3% → maks 8 anak tangga
  saring.sort((a, b) => Math.abs(a.harga / hargaKini - 1) - Math.abs(b.harga / hargaKini - 1));
  const dipilih: typeof saring = [];
  for (const s of saring) {
    if (dipilih.some((d) => Math.abs(d.harga / s.harga - 1) * 100 < 3)) continue;
    dipilih.push(s);
    if (dipilih.length >= 8) break;
  }
  // urut akhir: naik = ascending; turun = descending
  dipilih.sort((a, b) => (arah === 'NAIK' ? a.harga - b.harga : b.harga - a.harga));
  // ETA decay 0.72 per anak tangga (indeks menurut jarak dari harga kini)
  const urutJarak = [...dipilih].sort((a, b) => Math.abs(a.harga / hargaKini - 1) - Math.abs(b.harga / hargaKini - 1));
  return dipilih.map((s) => {
    const i = urutJarak.indexOf(s);
    const jarakPct = Math.abs((s.harga / hargaKini - 1) * 100);
    const eta = Math.max(1, jarakPct / Math.max(leg.pctPerHari * Math.pow(0.72, i), 0.05));
    const { p, sumber } = peluangBucket(kal, arah, s.jenis, s.rasio);
    return {
      harga: r7(s.harga), jenis: s.jenis, rasio: s.rasio, jarakPct: r2(jarakPct),
      etaHari: Math.round(eta * 10) / 10, etaTanggal: tanggalDari(eta),
      peluang: p, peluangSumber: sumber,
    };
  });
}

// ---------------- S4 · BEDAH KEJADIAN — klaim peta vs realisasi ----------------
async function bedahKejadian(cs: Candle[], leg: LegAktif, hargaKini: number, simbol: string, venue: string): Promise<{ bedah: BedahKejadian; lukaBaru: LukaPraduga | null }> {
  const idxHari = (h: string) => cs.findIndex((c) => hari(c.t) === h);
  const idxDasar = Math.max(0, idxHari(leg.dasarHari));
  const idxPuncak = Math.max(0, idxHari(leg.puncakHari));
  // klaim peta arah saat leg mulai = resistensi 90 hari (hi90 sebelum dasar; lo90 sebelum puncak utk turun)
  const win90 = cs.slice(Math.max(0, idxDasar - 90), idxDasar + 1);
  const klaim = leg.arah === 'NAIK' ? Math.max(...win90.map((c) => c.h)) : Math.min(...cs.slice(Math.max(0, idxPuncak - 90), idxPuncak + 1).map((c) => c.l));
  const realisasi = leg.arah === 'NAIK' ? leg.puncak : leg.dasar;
  const meleset = leg.arah === 'NAIK' ? realisasi / klaim : klaim / realisasi;
  const klaimSumber = leg.arah === 'NAIK' ? 'puncak 90 hari sebelum dasar (magnet resistensi peta arah)' : 'dasar 90 hari sebelum puncak (magnet tumpuan peta arah)';

  // bar paling brutal dalam leg: candle 1h venue (J5 — dari candle nyata)
  let barBrutal: BedahKejadian['barBrutal'] = null;
  let puncakLive: number | null = null;
  try {
    const h1 = await ambil1h(simbol, venue, 120);
    if (h1.length) {
      const dlmLeg = h1.filter((c) => c.t >= new Date(leg.dasarHari + 'T00:00:00Z').getTime());
      const kandidat = (dlmLeg.length ? dlmLeg : h1);
      let terbaik: Candle | null = null;
      for (const c of kandidat) {
        const gain = leg.arah === 'NAIK' ? (c.c - c.o) / c.o : (c.o - c.c) / c.o;
        if (!terbaik || gain > (leg.arah === 'NAIK' ? (terbaik.c - terbaik.o) / terbaik.o : (terbaik.o - terbaik.c) / terbaik.o)) terbaik = c;
      }
      if (terbaik) barBrutal = {
        hari: new Date(terbaik.t).toISOString().slice(0, 13).replace('T', ' ') + ':00',
        dariOpen: r7(terbaik.o), keClose: r7(terbaik.c),
        pct: r2(((terbaik.c - terbaik.o) / terbaik.o) * 100), // tanda harga apa adanya: + utk bar hijau, − utk bar merah
        frame: '1h',
      };
      const kini = kandidat[kandidat.length - 1];
      const hariIni = hari(Date.now());
      const barsHariIni = kandidat.filter((c) => hari(c.t) === hariIni);
      if (barsHariIni.length) puncakLive = Math.max(...barsHariIni.map((c) => c.h));
    }
  } catch { /* timeline 1h menyusul — jangan mematikan bedah */ }

  const bedah: BedahKejadian = {
    arah: leg.arah, dasarHari: leg.dasarHari, dasar: leg.dasar,
    puncakHari: leg.puncakHari, puncak: leg.puncak, faktor: leg.faktor,
    klaimPeta: r7(klaim), klaimPetaSumber: klaimSumber,
    melesetFaktor: r2(meleset), barBrutal, puncakLive,
    puncakLivePct: puncakLive ? r2((puncakLive / leg.puncak - 1) * 100) : null,
  };

  // H4 — meleset ≥1.5x WAJIB diukir (luka permanen, dedupe per hari dasar/puncak)
  let lukaBaru: LukaPraduga | null = null;
  if (meleset >= 1.5) {
    lukaBaru = {
      diukir: new Date().toISOString(),
      koin: simbol, arah: leg.arah,
      dasarHari: leg.dasarHari, puncakHari: leg.puncakHari,
      dasar: leg.dasar, puncak: leg.puncak, faktor: leg.faktor,
      klaimPeta: r7(klaim), melesetFaktor: r2(meleset),
      teks: `peta arah hanya berani klaim ${leg.arah === 'NAIK' ? '$' + klaim.toPrecision(5) : '$' + klaim.toPrecision(5)} — realisasi ${leg.arah === 'NAIK' ? 'melampaui' : 'menembus'} ${r2(meleset)}× itu (${leg.arah === 'NAIK' ? 'naik' : 'jatuh'} ×${r2(leg.faktor)}). Setiap magnet peta adalah BEKAS yang menatap ke belakang; leg hidup tidak punya magnet maju — tangga praduga lahir dari luka ini.`,
    };
  }
  return { bedah, lukaBaru };
}

async function ambil1h(simbol: string, venue: string, limit: number): Promise<Candle[]> {
  if (venue === 'bybit') {
    const url = `https://api.bybit.com/v5/market/kline?category=spot&symbol=${simbol}&interval=60&limit=${limit}`;
    const res = await fetch(url, { cache: 'no-store' });
    const j = await res.json();
    return ((j.result?.list ?? []) as string[][]).map((r) => ({ t: Number(r[0]), o: Number(r[1]), h: Number(r[2]), l: Number(r[3]), c: Number(r[4]), v: Number(r[5]) })).sort((a, b) => a.t - b.t);
  }
  if (venue === 'gate') {
    const pair = simbol.replace(/USDT$/i, '') + '_USDT';
    const url = `https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=${pair}&interval=1h&limit=${limit}`;
    const res = await fetch(url, { cache: 'no-store' });
    const j = (await res.json()) as string[][];
    return gateKontinitas(j);
  }
  const url = `https://api.mexc.com/api/v3/klines?symbol=${simbol}&interval=60m&limit=${limit}`;
  const res = await fetch(url, { cache: 'no-store' });
  const j = (await res.json()) as (string | number)[][];
  return j.map((r) => ({ t: Number(r[0]), o: Number(r[1]), h: Number(r[2]), l: Number(r[3]), c: Number(r[4]), v: Number(r[5]) }));
}

// ---------------- S5 · VONIS LANJUT — 4 rantai bukti ----------------
function vonisLanjut(cs: Candle[], leg: LegAktif, kal: KalibrasiData, hargaKini: number): VonisPraduga {
  // b1 momentum decay: kecepatan 3 hari terakhir vs kecepatan leg
  const tail = cs.slice(-4);
  const moves3 = tail.slice(1).map((c, i) => ((c.c - tail[i].c) / Math.max(tail[i].c, 1e-12)) * 100);
  const mom3 = mean(moves3);
  const rasioDecay = leg.pctPerHari !== 0 ? mom3 / leg.pctPerHari : 0;
  const v1 = leg.arah === 'NAIK' ? clamp01(0.15 + rasioDecay * 0.45) : clamp01(0.15 + (-rasioDecay) * 0.45);

  // b2 posisi relatif
  const dist = leg.arah === 'NAIK' ? (leg.distPuncakPct ?? 0) : (leg.distDasarPct ?? 0);
  const v2 = leg.arah === 'NAIK'
    ? (dist >= -2 ? 1 : dist >= -8 ? 0.6 : dist >= -15 ? 0.25 : 0.1)
    : (dist <= 2 ? 1 : dist <= 8 ? 0.6 : dist <= 15 ? 0.25 : 0.1);

  // b3 base rate riwayat aset itu sendiri
  const base = leg.arah === 'NAIK' ? kal.baseRateNaikLanjut : kal.baseRateTurunLanjut;
  const v3 = base === null ? 0.5 : base;

  // b4 hit-rate ekstensi terdekat di depan harga
  const tangga = bangunTangga(leg, hargaKini, kal);
  const diDepan = tangga.filter((t) => (leg.arah === 'NAIK' ? t.harga > hargaKini : t.harga < hargaKini));
  const terdekat = diDepan[0] ?? tangga[0];
  const v4 = terdekat?.peluang ?? 0.5;

  const bukti = [
    { b: 'b1 momentum decay', v: r2(v1), ket: `kecepatan 3 hari ${r2(mom3)}%/hari vs kecepatan leg ${leg.pctPerHari}%/hari (rasio ${r2(rasioDecay)})` },
    { b: 'b2 posisi relatif', v: r2(v2), ket: leg.arah === 'NAIK' ? `harga ${leg.distPuncakPct}% dari puncak ${leg.puncakHari}` : `harga ${leg.distDasarPct}% dari dasar ${leg.dasarHari}` },
    { b: 'b3 base rate riwayat', v: r2(v3), ket: base === null ? `sampel <3 leg aset ini — netral 0.5 (H3)` : `${Math.round(base * 100)}% leg ${leg.arah} ≥2x pada 200 hari ini lanjut arah` },
    { b: 'b4 hit-rate ekstensi terdekat', v: r2(v4), ket: terdekat ? `${terdekat.peluangSumber} — anak tangga terdekat $${terdekat.harga.toPrecision(5)} (+${terdekat.jarakPct}%)` : 'tangga belum terbentuk' },
  ];
  const skor = Math.round(100 * (v1 * 1.3 + v2 * 1.2 + v3 * 1.4 + v4 * 1.1) / 5.0);
  let kode: VonisPraduga['kode'];
  let teks: string;
  const mati = bukti.filter((b) => b.v <= 0.2).map((b) => b.b);
  if (skor >= 65 && v3 >= 0.5) {
    kode = 'LANJUT_PARABOLIK';
    teks = leg.arah === 'NAIK'
      ? `PARABOLA MASIH DIJALANKAN — skor ${skor}/100 dari bukti riwayat aset ini sendiri; tangga tanpa plafon dibangun ke atas (${diDepan.length} anak tangga di depan, terdekat $${terdekat ? terdekat.harga.toPrecision(5) : '—'}). Tinggi DILARANG dipakai sebagai alasan berhenti (H1); yang mengakhiri parabola hanyalah rantai bukti yang mati.`
      : `KEJATUHAN MASIH BERJALAN — skor ${skor}/100; tangga tanpa lantai menunggu di bawah (${diDepan.length} anak tangga, terdekat $${terdekat ? terdekat.harga.toPrecision(5) : '—'}). Dasar tidak dianggap lantai (H1).`;
  } else if (skor >= 45) {
    kode = 'BOCAH_DUA_SISI';
    teks = `BOCAH DUA SISI — skor ${skor}/100: bukti campur, dua arah sama-sama hidup. Vonis teknis dan vonis parabola BOLEH beda pendapat dan DITULIS BERDUA (H5) — jangan biarkan salah satunya membungkam yang lain.`;
  } else {
    kode = leg.arah === 'NAIK' ? 'MENUA' : 'REBOUND';
    teks = leg.arah === 'NAIK'
      ? `PARABOLA MENUA — skor ${skor}/100; rantai bukti yang lemah: ${mati.length ? mati.join(', ') : '-'}. Ini BUKAN karena tinggi (H1) — karena bensin riwayat aset sendiri sudah surut; tangga ke atas tetap dipetakan tanpa plafon dengan tanda peringatan.`
      : `REBOUND TERDETEKSI — skor ${skor}/100; rantai bukti turun melemah: ${mati.length ? mati.join(', ') : '-'}. BUKAN karena harga rendah (H1) — karena riwayat aset ini menunjukkan kejatuhan kehabisan bensin; tangga ke bawah tetap dipetakan tanpa lantai.`;
  }
  return { arah: leg.arah, kode, teks, skor, bukti };
}

// vonis teknis kasar — H5: otak kedua, ditulis berdampingan (bukan pengganti dewan arah)
function vonisTeknisKasar(cs: Candle[]): { kode: string; teks: string } {
  const closes = cs.map((c) => c.c);
  const e8 = closes.slice(-8).reduce((s, x) => s + x, 0) / 8;
  const e21 = closes.slice(-21).reduce((s, x) => s + x, 0) / 21;
  const mom3 = ((closes[closes.length - 1] - closes[closes.length - 4]) / Math.max(closes[closes.length - 4], 1e-12)) * 100;
  if (closes[closes.length - 1] > e21 && e8 > e21 && mom3 > 0) return { kode: 'NAIK-TEKNIS', teks: `otak teknis kasar: harga di atas SMA21, SMA8>SMA21, momentum 3h ${r2(mom3)}% — tren naik hidup` };
  if (closes[closes.length - 1] < e21 && e8 < e21 && mom3 < 0) return { kode: 'TURUN-TEKNIS', teks: `otak teknis kasar: harga di bawah SMA21, SMA8<SMA21, momentum 3h ${r2(mom3)}% — tren turun hidup` };
  return { kode: 'CAMPUR-TEKNIS', teks: `otak teknis kasar: struktur campur (SMA8 ${r2(e8)} vs SMA21 ${r2(e21)}, momentum 3h ${r2(mom3)}%) — dewan arah penuh tetap hakim utama` };
}

// ---------------- S6 · PERSISTENSI — db/elsa/praduga.json (luka + denyut per koin) ----------------
type PradugaDb = { at: string; koin: Record<string, { at: string; venue: string; hargaKini: number; legRingkas: string; vonis: string; nLuka: number; luka: LukaPraduga[] }> };

async function bacaDb(): Promise<PradugaDb> {
  try {
    const fs = await import('fs');
    const p = `${process.env.ELSA_DB_DIR ?? '/home/z/my-project/db'}/elsa/praduga.json`;
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8')) as PradugaDb;
  } catch { /* db baru */ }
  return { at: new Date().toISOString(), koin: {} };
}

async function tulisDb(db: PradugaDb): Promise<void> {
  try {
    const fs = await import('fs');
    const dir = `${process.env.ELSA_DB_DIR ?? '/home/z/my-project/db'}/elsa`;
    fs.mkdirSync(dir, { recursive: true });
    const p = `${dir}/praduga.json`;
    const tmp = `${p}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
    fs.renameSync(tmp, p); // atomik — gudang hanya melihat versi utuh
  } catch { /* persistensi gagal tidak boleh mematikan praduga */ }
}

async function simpanDenyut(d: PradugaData, lukaTerukir: LukaPraduga[]): Promise<void> {
  const db = await bacaDb();
  const sblm = db.koin[d.simbol]?.luka ?? [];
  // dedupe per hari dasar/puncak (H4) — luka yang sama tidak diukir dua kali
  const gabungan = [...sblm];
  for (const l of lukaTerukir) {
    if (!gabungan.some((x) => x.koin === l.koin && x.arah === l.arah && x.dasarHari === l.dasarHari && x.puncakHari === l.puncakHari)) gabungan.push(l);
  }
  const luka = gabungan.slice(-50);
  db.at = d.at;
  db.koin[d.simbol] = {
    at: d.at, venue: d.venue, hargaKini: d.hargaKini,
    legRingkas: d.legNaik ? `${d.legNaik.dasarHari} $${d.legNaik.dasar} → ${d.legNaik.puncakHari} $${d.legNaik.puncak} ×${d.legNaik.faktor}${d.legNaik.masihJalan ? ' (jalan)' : ' (menua)'}` : d.legTurun ? `${d.legTurun.puncakHari} $${d.legTurun.puncak} → ${d.legTurun.dasarHari} $${d.legTurun.dasar} ×${d.legTurun.faktor} turun${d.legTurun.masihJalan ? ' (jalan)' : ''}` : 'tanpa leg ≥2x pada 14 hari',
    vonis: `${d.vonis.kode} ${d.vonis.skor}/100`,
    nLuka: luka.length, luka,
  };
  await tulisDb(db);
}

// ---------------- pintu utama ----------------
export async function getPraduga(simbolRaw: string): Promise<PradugaData> {
  const simbol = simbolRaw.toUpperCase().replace(/[^A-Z0-9]/g, '') + (simbolRaw.toUpperCase().includes('USDT') ? '' : 'USDT');
  const hit = memCache.get(simbol);
  if (hit && Date.now() - hit.at < TTL_MS) return hit.data;

  // lapisan venue: bybit → gate → mexc (semua candle nyata, J5)
  let cs: Candle[] = [];
  let venue = '';
  for (const [nm, fn] of [['bybit', (s: string, n: number) => ambilBybit(s, 'D', n)], ['gate', ambilGate], ['mexc', ambilMexc]] as const) {
    try {
      cs = await fn(simbol, 200);
      if (cs.length >= 30) { venue = nm; break; }
    } catch { /* venue berikutnya */ }
  }
  if (!venue) throw new Error(`praduga: tidak ada venue dengan candle untuk ${simbol}`);

  // harga kini: ticker venue (bisa gagal → candle harian terakhir)
  const tk = await tickerKini(simbol, venue);
  const hargaKini = tk.harga > 0 ? tk.harga : cs[cs.length - 1].c;

  const { naik, turun } = deteksiLeg(cs, hargaKini);
  const kal = ujiLegRiwayat(cs);

  let tanggaNaik: AnakTangga[] = [];
  let tanggaTurun: AnakTangga[] = [];
  let vonis: VonisPraduga = { arah: 'TANPA_LEG', kode: 'TANPA_LEG', teks: 'tidak ada leg ≥2x pada 14 hari — tangga belum lahir; radar tetap menyala dan kalibrasi riwayat tetap hidup', skor: 0, bukti: [] };
  if (naik && naik.masihJalan) { tanggaNaik = bangunTangga(naik, hargaKini, kal); vonis = vonisLanjut(cs, naik, kal, hargaKini); }
  else if (turun && turun.masihJalan) { tanggaTurun = bangunTangga(turun, hargaKini, kal); vonis = vonisLanjut(cs, turun, kal, hargaKini); }
  else if (naik || turun) {
    // leg ada tapi sudah menua — tangga tetap DIPETAKAN dgn tanda peringatan (H2)
    const leg = naik ?? turun!;
    if (naik) tanggaNaik = bangunTangga(naik, hargaKini, kal); else tanggaTurun = bangunTangga(turun!, hargaKini, kal);
    vonis = vonisLanjut(cs, leg, kal, hargaKini);
    vonis.teks = `leg ${leg.arah} ×${leg.faktor} terdeteksi tapi sudah di luar jendela hidup (masihJalan=false) — tangga tetap dipetakan tanpa plafon/lantai (H2: praduga jalan apa pun arah dominan) · ${vonis.teks}`;
  }

  // S4 bedah + luka — pada leg yang aktif / terdeteksi
  let bedah: BedahKejadian | null = null;
  const lukaBaru: LukaPraduga[] = [];
  const legBedah = naik ?? turun;
  if (legBedah) {
    try {
      const b = await bedahKejadian(cs, legBedah, hargaKini, simbol, venue);
      bedah = b.bedah;
      if (b.lukaBaru) lukaBaru.push(b.lukaBaru);
    } catch { /* bedah menyusul */ }
  }

  const data: PradugaData = {
    at: new Date().toISOString(),
    simbol, venue,
    sumber: `candle harian ${cs.length} bar dari ${venue} (bybit→gate→mexc) · harga kini ticker venue · semua angka dari candle nyata (J5)`,
    hargaKini: r7(hargaKini), ubah24jPct: tk.ubah24jPct !== null ? r2(tk.ubah24jPct) : null,
    legNaik: naik, legTurun: turun,
    tanggaNaik, tanggaTurun,
    kalibrasi: kal,
    bedah, vonis,
    vonisTeknisKasar: vonisTeknisKasar(cs),
    luka: (await bacaDb()).koin[simbol]?.luka ?? lukaBaru,
    kejujuran: [
      'H1 — tidak ada plafon untuk kenaikan, tidak ada lantai untuk kejatuhan: tangga dibangun dari Fibonacci scale-free, tinggi/rendah TIDAK PERNAH jadi vonis',
      'H2 — praduga jalan apa pun arah dominan otak teknis; tangga tetap ditulis dengan tanda peringatan',
      'H3 — peluang HANYA dari riwayat leg aset itu sendiri; sampel <3 leg = peluang NULL + kalimat jujur, bukan angka karangan',
      'H4 — meleset ≥1.5x wajib diukir jadi luka permanen, dedupe per hari puncak/dasar',
      'H5 — vonis teknis dan vonis parabola boleh beda pendapat; keduanya tampil bersamaan, tidak saling menutupi',
      'J2 — ETA memakai decay 0.72 per anak tangga: asumsi eksplisit bahwa parabola melambat, bukan janji tanggal',
      'J3 — peluang 0% pada ekstensi ekstrem tetap ditulis (hukum anti-kecolongan)',
      'J5 — semua angka berasal dari candle nyata venue, tidak ada angka karangan',
    ],
  };
  await simpanDenyut(data, lukaBaru);
  memCache.set(simbol, { at: Date.now(), data });
  try {
    const fs = await import('fs');
    fs.writeFileSync(fileCachePath(simbol), JSON.stringify({ at: Date.now(), data }));
  } catch { /* cache file opsional */ }
  return data;
}
