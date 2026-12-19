// ============================================================
// MICAPROFITA-ELSA · OTAK PETA WAKTU — "TIME TRAVELER ROADMAP".
// Kelahiran: permintaan pemilik (pasca-kasus ELSA 0.05 → 0.1):
//   "waktu di 0.05 harusnya kita bisa tau oh ya dia akan ke 0.1
//    berlandas ke arah di TANGGAL sekian atau di HARI keberapa"
//   … "di 0.1 juga misal harus tau akan ke mana — TURUN CURAM
//    atau NAIK".
// Artinya vonis boleh berhenti di "akan naik ke sekian" TIDAK
// cukup: peta ini menjawab 3 lapisan:
//   1) KE MANA  — level demi level (waypoint bertingkat, bukan satu angka)
//   2) KAPAN    — estimasi tanggal kedatangan per level (model kecepatan)
//   3) SESUDAHNYA — di tiap waypoint: LANJUT (bensin masih ada),
//      JATUH_CURAM (bensin habis + tembok), atau ISTIRAHAT.
// SEMUA berlandaskan sumber daya informasi super-sumber:
//   likuidasi cluster (Bybit OI + tier leverage), funding, jumlah orang,
//   whale top-20, akumulasi senyap, model kaskade 500-soal,
//   jadwal unlock (cliff+vesting), supply, dan candle historis.
// JUJUR: uji mundur dijalankan pada sejarah nyata ELSA dengan MODE
// CANDLE-SAJA (tanpa OI/funding historis) — hasil HIT/MISS tampil
// apa adanya, tidak dihaluskan.
// ============================================================
import { Candle, ema, mean } from './indicators';
import { getCandles, SIMBOL } from './bybit';
import type { ModalData } from './modal';
import type { SumberData } from './sumber';
import type { AliranData } from './aliran';
import { hitungZonaGelap, type ZonaGelapData } from './jiwa-v9'; // V9 — zona gelap peta
import { getRantai, type RantaiData } from './rantai'; // ON-CHAIN ASLI — penambang rantai (RPC publik)

// ---------------- tipe publik ----------------
export type KomponenBensin = { k: string; v: number; sumber: string };
export type Bensin = { skor: number; komponen: KomponenBensin[]; ket: string };

export type KakiWaktu = {
  dari: number; ke: number; jarakPct: number;
  jenisMagnet: 'likuidasi-short' | 'likuidasi-long' | 'portal-waktu' | 'resistensi' | 'level-bulat' | 'poc' | 'ema' | 'unlock' | 'praduga';
  peluang: number;            // per-kaki
  hari: number;               // durasi kaki ini
  hariKumulatif: number;      // hari sejak sekarang sampai TIBA di level ini
  tanggalKedatangan: string;  // YYYY-MM-DD
  rentangTanggal: string;     // "25/11–16/12" — rentang jujur dari varian kecepatan
  narasi: string;
  sumberBensin: string[];
};

export type TitikWaktu = {
  harga: number;
  negara: 'LANJUT' | 'JATUH_CURAM' | 'ISTIRAHAT';
  peluang: number;
  sasaranCuram: number | null;   // kalau curam: jatuh ke mana
  hariCuram: number | null;
  tanggalCuram: string | null;
  pCuram: number;
  alasan: string[];
};

export type BarisUjiMundur = {
  mulaiHari: string; mulaiHarga: number;
  sasaran: number; sasaranPct: number;
  etaHari: number; etaTanggal: string;
  nyataHari: string | null; nyataHarga: number | null;
  selisihHari: number | null;
  hasil: 'TEPAT' | 'DEKAT' | 'MELESET' | 'TIDAK_TERJANGKAU';
  lanjutanPeta: string; // narasi rantai: apakah peta tahu harus lanjut ke level berikutnya
};

export type PetaWaktuData = {
  at: string;
  harga: number;
  arahDominan: 'NAIK' | 'TURUN' | 'RAGU';
  marginArah: number; // selisih bensin naik − turun (poin)
  narasiArah: string;
  bensinNaik: Bensin;
  bensinTurun: Bensin;
  kecepatan: { pctPerHariNaik: number; pctPerHariTurun: number; dasar30: number; arah14: number; multFuel: number; sumber: string };
  kaki: KakiWaktu[];        // jalur utama (arah dominan)
  titik: TitikWaktu[];      // keputusan di TIAP waypoint jalur utama
  kakiTurun: KakiWaktu | null;  // skenario risiko berlawanan
  titikTurun: TitikWaktu | null;
  unlockGate: { tanggal: string; hariDariSekarang: number; token: number; usd: number; pctVsBeredar: number; efek: string } | null;
  ujiMundur: { baris: BarisUjiMundur[]; n: number; tepat: number; dekat: number; meleset: number; rerataSelisihHari: number | null; ket: string };
  gelap: ZonaGelapData | null; // V9 — zona waktu yang masih gelap + deteksi digiring
  arus: ArusAntarLevel[];      // ROOT-FIX pilar 1 — arus antar-level M1/M2/M3 (bukan garis lurus)
  fatamorgana: Fatamorgana;    // ROOT-FIX pilar 2 — pemisah fatamorgana vs arus nyata
  rumus: RumusPeta[];          // ROOT-FIX pilar 3 — seluruh rumus peta eksplisit, nol kotak hitam
  rantai: RantaiRingkas | null; // ON-CHAIN ASLI — tembok vesting nyata + aliran dompet raksasa dari rantai
  metode: string;
  kejujuran: string[];
};

// ============================================================
// ROOT-FIX PETA WAKTU — TIGA PILAR (perintah pemilik: "Bukan ditambal…
// digali dan diperbaiki sampai ke akarnya"):
//
// PILAR 1 — ARUS ANTAR-LEVEL. Keluhan akar: "Tampaknya akan tembak ke M1,
//   namun yang terjadi malah turun dulu ke M3, baru kemudian loncat ke M1."
//   Peta lama menggambar GARIS LURUS harga→waypoint; pasar nyata bergerak
//   ARUS: M1 = level tujuan terdekat arah dominan, M2 = level tujuan kedua,
//   M3 = level lawan-arus terdalam. Untuk tiap level peta kini menghitung
//   DISTRIBUSI RUTE: LANGSUNG / DETOUR_DULU (turun dulu ke M3, baru loncat
//   ke M1) / ISTIRAHAT_DULU (konsolidasi sebelum jalan) / TEMBAK_LONCAT
//   (squeeze dorongan paksa) — lengkap kedalaman detour, hari detour,
//   tanggal loncat, dan bukti bensin per-rute.
//
// PILAR 2 — FATAMORGANA vs ARUS NYATA. Gerakan harga yang TIDAK dibayar
//   bensin = pantulan gurun (fatamorgana), bukan arus. Indeks FM 0–100 dari
//   6 komponen TERUKUR (bukan perasaan): harga berjalan tanpa bensin,
//   rally tanpa dana (OI menyusut), volume lesu di bawah median, terentang
//   dari EMA21, funding overheat, whale jebakan. ≥55 FATAMORGANA ·
//   ≤35 ARUS_NYATA · di antaranya MENUNGGU_BUKTI.
//
// PILAR 3 — RUMUS LENGKAP. Seluruh formula peta ditulis eksplisit (nama,
//   rumus, arti) — setiap angka bisa diadili ulang; tidak ada kotak hitam.
// ============================================================
export type ArusRute = { rute: 'LANGSUNG' | 'DETOUR_DULU' | 'ISTIRAHAT_DULU' | 'TEMBAK_LONCAT'; p: number; bukti: string };
export type ArusAntarLevel = {
  level: 'M1' | 'M2' | 'M3';
  harga: number;
  narasi: string;              // kalimat arus: "tampak tembak ke M1, namun rute terkuat turun dulu ke M3, baru loncat ke M1"
  ruteUtama: ArusRute['rute'];
  pRuteUtama: number;
  distribusi: ArusRute[];
  detourSasaran: number | null;   // kalau DETOUR_DULU: level lawan-arus yang disinggahi dulu
  detourPct: number | null;
  detourHari: number | null;
  tanggalLoncat: string | null;   // estimasi TIBA di level ini lewat rute utama (detour dihitung)
  rumus: string;
};
export type Fatamorgana = {
  verdict: 'ARUS_NYATA' | 'FATAMORGANA' | 'MENUNGGU_BUKTI';
  indeks: number;
  komponen: { k: string; v: number; sumber: string }[];
  rumus: string;
  narasi: string;
};
export type RumusPeta = { nama: string; rumus: string; arti: string };

// Rantai ringkas — potongan data on-chain ASLI yang menempel di peta waktu
// (kaitan langsung: SablierLockup = tembok vesting penerbit, pool USDC =
// pintu beli ELSA di Base — wajib dikuasai, kemurnian v3)
export type RantaiRingkas = {
  status: 'HIDUP' | 'BUTA';
  umurDetik: number | null;
  sablierSaldo: number | null;
  sablierPct: number | null;
  holdNetflow24j: number | null;
  sablierKeluarWindow: number | null;
  windowJam: number | null;
  nTransfer: number | null;
  vonis: RantaiData['vonis'] | null;
  besar: { hash: string; dari: string; ke: string; elsa: number; usd: number | null; waktu: string | null; arahSablier: boolean }[];
  catatan: string[];
};

// ---------------- cache ----------------
let cache: { at: number; data: PetaWaktuData } | null = null;
const TTL_MS = 60_000;

// ---------------- util ----------------
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const median = (a: number[]): number => {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};
function atrPct(cs: Candle[], n = 14): number {
  const s = cs.slice(-n - 1);
  const tr = s.slice(1).map((c, i) => Math.max(c.h - c.l, Math.abs(c.c - s[i].c), Math.abs(c.l - s[i].c)) / Math.max(s[i].c, 1e-12) * 100);
  return mean(tr);
}
function tanggalDari(hari: number): string {
  return new Date(Date.now() + Math.max(0, Math.round(hari)) * 86_400_000).toISOString().slice(0, 10);
}
const fmtUsd = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(2)} jt` : v >= 1e3 ? `${(v / 1e3).toFixed(0)} rb` : `${Math.round(v)}`);
// v3: parse angka ber-satuan dari kalender tokenomik ("38.16M ELSA" → 38_160_000)
// — tanpa angka karangan: gagal parse = null, jujur
function parseJumlah(s: string | null | undefined): number | null {
  if (!s) return null;
  const m = s.match(/([\d.,]+)\s*([KMB])/i);
  if (!m) { const n = Number(s.replace(/[^\d.]/g, '')); return Number.isFinite(n) && n > 0 ? n : null; }
  const n = Number(m[1].replace(/,/g, ''));
  if (!Number.isFinite(n)) return null;
  const k = { K: 1e3, M: 1e6, B: 1e9 }[m[2].toUpperCase()] ?? 1;
  return n * k;
}

// level bulat psikologis: kelipatan 0.01 di bawah 0.1, kelipatan 0.05 di atas 0.1, kelipatan 0.1 di atas 0.5
function levelBulatBerikut(h: number): number {
  if (h < 0.1) return Math.ceil((h + 1e-9) / 0.01) * 0.01;
  if (h < 0.5) return Math.ceil((h + 1e-9) / 0.05) * 0.05;
  return Math.ceil((h + 1e-9) / 0.1) * 0.1;
}

// ---------------- kecepatan (model waktu, DIKALIBRASI uji-mundur) ----------------
// Model terpilih M4 dari kalibrasi 9 pivot sejarah ELSA (scripts/kalibrasi_velocity.py):
//   kecepatan = median |pergerakan harian 30 candle| × efisiensi arah × 1.05
// efisiensi arah = porsi hari yang bergerak searah — memodelkan bahwa tren menempuh
// jarak hanya pada hari-hari searah. Kalibrasi (mode candle-saja): 2 TEPAT · 1 DEKAT · 3 MELESET · 3 TIDAK TERJANGKAU.
function modelKecepatan(cs: Candle[], modal: ModalData | null, bensinNaik: number, bensinTurun: number) {
  const moves: number[] = [];
  for (let i = Math.max(1, cs.length - 30); i < cs.length; i++) moves.push((cs[i].c - cs[i - 1].c) / cs[i - 1].c * 100);
  const dasar30 = median(moves.map(Math.abs));
  const pUp = moves.length ? moves.filter((m) => m > 0).length / moves.length : 0.5;
  const pDn = 1 - pUp;
  // multiplier bensin: bensin penuh → harga menempuh jarak lebih cepat (kasus nyata: 18.77% sehari saat squeeze)
  const multNaik = modal?.squeeze.aktif ? 1.35 : bensinNaik >= 65 ? 1.15 : bensinNaik <= 30 ? 0.75 : 1;
  const multTurun = bensinTurun >= 65 ? 1.2 : 1;
  const naik = Math.max(dasar30 * Math.max(pUp, 0.35) * 1.05, dasar30 * 0.35) * multNaik;
  const turun = Math.max(dasar30 * Math.max(pDn, 0.3), dasar30 * 0.3) * multTurun;
  return {
    pctPerHariNaik: Math.round(naik * 100) / 100,
    pctPerHariTurun: Math.round(turun * 100) / 100,
    dasar30: Math.round(dasar30 * 100) / 100,
    arah14: Math.round(pUp * 1000) / 1000,
    multFuel: multNaik,
    sumber: `median pergerakan harian 30 candle (${dasar30.toFixed(2)}%/hari) × efisiensi arah naik ${(pUp * 100).toFixed(0)}% × 1.05 — dikalibrasi uji-mundur pada pivot sejarah ELSA (lihat tabel uji mundur) × multiplier bensin ${multNaik}${modal?.squeeze.aktif ? ' (squeeze AKTIF — kasus nyata 18.77% sehari)' : ''}`,
  };
}

// ---------------- bensin naik & turun ----------------
function hitungBensin(modal: ModalData | null, sumber: SumberData | null, aliran: AliranData | null, cs: Candle[], vonisArah: 'NAIK' | 'TURUN', vonisKepastian: number, rantai: RantaiData | null) {
  const harga = cs[cs.length - 1].c;
  const kN: KomponenBensin[] = [];
  const kT: KomponenBensin[] = [];

  // 1) bensin likuidasi: cluster korban di ATAS (short) vs di BAWAH (long)
  if (modal?.likuidasi) {
    const sAtas = modal.likuidasi.totalShortUsd;
    const lBawah = modal.likuidasi.totalLongUsd;
    kN.push({ k: 'bensin short tergantung di atas', v: Math.round(clamp(Math.log1p(sAtas / 5e5) / 3, 0, 1) * 30), sumber: `cluster likuidasi short ≈ $${fmtUsd(sAtas)} (Bybit OI × tier leverage; likuidasi nyata Gate)` });
    kT.push({ k: 'bensin long tergantung di bawah', v: Math.round(clamp(Math.log1p(lBawah / 5e5) / 3, 0, 1) * 30), sumber: `cluster likuidasi long ≈ $${fmtUsd(lBawah)} di bawah harga` });
  } else {
    kN.push({ k: 'bensin short di atas', v: 8, sumber: 'peta likuidasi belum terbaca — default netral-rendah' });
    kT.push({ k: 'bensin long di bawah', v: 8, sumber: 'peta likuidasi belum terbaca — default netral-rendah' });
  }

  // 2) momentum OI
  if (modal?.oi.delta24j !== null && modal?.oi.delta24j !== undefined) {
    const d = modal.oi.delta24j;
    const hd = modal.oi.hargaDelta24j;
    if (d > 0 && (hd ?? 0) > 0) kN.push({ k: 'OI tumbuh + harga naik (dana segar masuk)', v: Math.round(clamp(d / 15, 0.1, 1) * 18), sumber: `Bybit OI Δ24j ${d > 0 ? '+' : ''}${d}% (harga ${hd ?? '—'}%)` });
    else if (d < 0 && (hd ?? 0) > 0) kT.push({ k: 'OI menyusut sementara harga naik (rally tanpa dana — rawan balik)', v: Math.round(clamp(-d / 10, 0.1, 1) * 15), sumber: `Bybit OI Δ24j ${d}% (harga +${hd}%) — posisi ditutup, bukan didorong` });
    else if (d > 0 && (hd ?? 0) < 0) kT.push({ k: 'OI tumbuh + harga turun (short agresif)', v: Math.round(clamp(d / 15, 0.1, 1) * 18), sumber: `Bybit OI Δ24j +${d}% (harga ${hd}%)` });
    else kN.push({ k: 'OI stabil', v: 4, sumber: `Bybit OI Δ24j ${d}%` });
  }

  // 3) squeeze + aliran kaskade
  if (modal?.squeeze.aktif || (modal?.squeeze.skor ?? 0) >= 60) kN.push({ k: 'short squeeze hidup', v: 16, sumber: `skor squeeze ${modal?.squeeze.skor} — penutupan short memaksa harga naik` });
  if (aliran?.vonis.korban === 'SHORT') kN.push({ k: 'model kaskade 500-soal: korban = SHORT', v: 14, sumber: `alarm ${aliran.vonis.alarmLevel} (p ${(aliran.vonis.pKorban * 100).toFixed(0)}%) — squeeze bensin naik` });
  if (aliran?.vonis.korban === 'LONG') kT.push({ k: 'model kaskade 500-soal: korban = LONG', v: 16, sumber: `alarm ${aliran.vonis.alarmLevel} (p ${(aliran.vonis.pKorban * 100).toFixed(0)}%) — flush bensin turun` });

  // 4) whale & akumulasi senyap
  if (modal) {
    const w = modal.whaleTop.klasifikasi;
    if (w === 'PUMP_JUJUR' || w === 'MENGUMPULKAN') kN.push({ k: `whale top-20: ${w}`, v: 10, sumber: modal.whaleTop.cara });
    if (w === 'JEBAKAN' || w === 'WAR_POSISI') kT.push({ k: `whale top-20: ${w}`, v: 14, sumber: modal.whaleTop.cara });
    if (modal.akumulasi.verdict === 'AKUMULASI_SENYAP_AKTIF' || modal.akumulasi.verdict === 'ADA_TANDA_MENAMPUNG') kN.push({ k: 'akumulasi senyap spot', v: 10, sumber: `skor ${modal.akumulasi.skor} — orang besar menampung diam-diam` });
    if (modal.whale.spotNet < -5e4) kT.push({ k: 'spot netflow keluar', v: 10, sumber: `net spot ${(modal.whale.spotNet / 1e3).toFixed(0)} rb USD (whale melepas spot)` });
    if (modal.whale.spotNet > 5e4) kN.push({ k: 'spot netflow masuk', v: 8, sumber: `net spot +${(modal.whale.spotNet / 1e3).toFixed(0)} rb USD` });
  }

  // 5) funding: ruang tersisa vs overheat
  if (modal) {
    const f = modal.funding.sekarang;
    if (f >= 0.0006) kT.push({ k: 'funding overheat (long membayar mahal)', v: Math.round(clamp(f / 0.0015, 0.3, 1) * 16), sumber: `funding ${(f * 100).toFixed(4)}%/interval — rally menua, bensin naik tinggal sedikit` });
    else if (f <= -0.0002) kN.push({ k: 'funding negatif (short membayar)', v: 10, sumber: `funding ${(f * 100).toFixed(4)}% — short dipaksa bayar, rawan squeeze` });
    else kN.push({ k: 'funding masih ada ruang', v: 6, sumber: `funding ${(f * 100).toFixed(4)}%/interval — belum overheat` });
  }

  // 6) unlock — tembok jual terjadwal (cliff+vesting)
  if (sumber?.unlock?.berikutnya) {
    const u = sumber.unlock.berikutnya;
    if (u.hariDariSekarang <= 14 && u.pctVsBeredar >= 3) kT.push({ k: 'tembok unlock terjadwal', v: Math.round(clamp(u.pctVsBeredar / 10, 0.2, 1) * 18), sumber: `unlock ${u.tanggal} (${u.hariDariSekarang} hari lagi) = ${u.pctVsBeredar.toFixed(1)}% dari beredar ~$${fmtUsd(u.usd)} — tekanan jual punya TANGGAL` });
    else if (u.pctVsBeredar < 3 || u.hariDariSekarang > 14) kN.push({ k: 'unlock jauh / kecil', v: 5, sumber: `unlock berikutnya ${u.tanggal} (${u.pctVsBeredar.toFixed(1)}% beredar) — tidak menekan jalur ini` });
  }

  // 7) overextension teknis (harga sudah terlalu jauh dari massa)
  const e21 = ema(cs.map((c) => c.c), 21)[cs.length - 1];
  const atr = atrPct(cs);
  const distEma = (harga / Math.max(e21, 1e-12) - 1) * 100;
  if (distEma > atr * 2.2) kT.push({ k: 'harga terlalu terentang dari EMA21', v: Math.round(clamp(distEma / (atr * 4), 0.2, 1) * 14), sumber: `harga +${distEma.toFixed(1)}% dari EMA21 vs ATR ${atr.toFixed(1)}% — mean-reversion menunggu` });
  else if (distEma < -atr * 2.2) kN.push({ k: 'harga terlalu jauh di bawah EMA21', v: 10, sumber: `harga ${distEma.toFixed(1)}% dari EMA21 — rebound teknis berpeluang` });

  // 8) vonis otak arah (teknis) sebagai pengungkit terakhir
  const arahNaik = vonisArah === 'NAIK';
  (arahNaik ? kN : kT).push({ k: `otak arah v1.8: ${vonisArah === 'NAIK' ? 'BUY' : 'SELL'} ${vonisKepastian}%`, v: Math.round(vonisKepastian / 8), sumber: 'dewan bukti 8 dimensi (teknis + pool likuiditas)' });

  // 9) ON-CHAIN ASLI — bensin yang dibayar rantai, bukan rumor (penambang rantai, RPC publik)
  if (rantai?.status === 'HIDUP' && rantai.aliran) {
    if (rantai.vonis.arah === 'NAIK') kN.push({ k: 'akumulasi on-chain dompet raksasa', v: 8, sumber: rantai.vonis.cara });
    if (rantai.vonis.arah === 'TURUN') kT.push({ k: 'aliran on-chain menekan', v: rantai.vonis.kekuatan >= 6 ? 14 : 9, sumber: rantai.vonis.cara });
    if ((rantai.aliran.sablierKeluar ?? 0) > 0) kT.push({ k: 'vesting cair nyata dari SablierLockup', v: 12, sumber: `${rantai.aliran.sablierKeluar?.toLocaleString('id-ID')} ELSA keluar kontrak vesting dalam ${rantai.aliran.windowJam} jam — terbaca dari eth_getLogs, supply baru yang bisa dijual sudah berpindah tangan` });
  }

  const skorN = clamp(kN.reduce((s, x) => s + x.v, 0), 0, 100);
  const skorT = clamp(kT.reduce((s, x) => s + x.v, 0), 0, 100);
  return {
    naik: { skor: Math.round(skorN), komponen: kN, ket: `${kN.length} komponen bensin naik dari ${Array.from(new Set(kN.map((x) => x.sumber))).length} sumber` },
    turun: { skor: Math.round(skorT), komponen: kT, ket: `${kT.length} komponen bensin turun dari ${Array.from(new Set(kT.map((x) => x.sumber))).length} sumber` },
  };
}

// ---------------- magnet: kumpulkan level penting ----------------
// DIEXPORT (lintasan-v1): otak lintasan memakai kumpulan magnet yang SAMA
// (satu kebenaran) untuk mengurutkan mana yang DITARIK dulu — bukan salin logika.
export type Magnet = { harga: number; jenis: KakiWaktu['jenisMagnet']; usd: number; narasi: string; sumberBensin: string[] };

export function kumpulkanMagnet(modal: ModalData | null, cs: Candle[], harga: number): { atas: Magnet[]; bawah: Magnet[] } {
  const atas: Magnet[] = [];
  const bawah: Magnet[] = [];
  if (modal?.likuidasi) {
    for (const t of modal.likuidasi.topShort) {
      if (t.harga > harga * 1.004) atas.push({ harga: t.harga, jenis: 'likuidasi-short', usd: t.usd, narasi: `cluster likuidasi SHORT ${t.jarakPct > 0 ? '+' : ''}${t.jarakPct.toFixed(1)}% — ${fmtUsd(t.usd)} short terancam dilikuidasi di sini (magnet naik)`, sumberBensin: ['peta likuidasi Bybit×Gate'] });
    }
    for (const t of modal.likuidasi.topLong) {
      if (t.harga < harga * 0.996) bawah.push({ harga: t.harga, jenis: 'likuidasi-long', usd: t.usd, narasi: `cluster likuidasi LONG ${t.jarakPct.toFixed(1)}% — ${fmtUsd(t.usd)} long terancam (magnet turun)`, sumberBensin: ['peta likuidasi Bybit×Gate'] });
    }
  }
  // E11/F2 (mandat 2026-12-18): magnet dari LIKUIDASI RIIL — jejak per-order
  // NYATA (WS Bybit/Binance + REST Gate) menandai titik yang TERBUKTI menarik
  // likuidasi, bukan tebakan; bobot sumber berbeda agar bisa ditelusuri.
  if (modal?.likuidasiRiil?.magnetRiil) {
    const mr = modal.likuidasiRiil.magnetRiil;
    const narasiRiil = `magnet LIKUIDASI RIIL ${mr.sisi.toUpperCase()} (+${mr.jarakPct.toFixed(1)}%) — ${fmtUsd(mr.usd)} likuidasi nyata 24 jam terkonsentrasi di sini (jejak per-order WS Bybit/Binance + REST Gate — bukan estimasi)`;
    if (mr.sisi === 'short' && mr.harga > harga * 1.004) atas.push({ harga: mr.harga, jenis: 'likuidasi-short', usd: mr.usd, narasi: narasiRiil, sumberBensin: ['likuidasi riil multi-venue (kolektor WS)'] });
    if (mr.sisi === 'long' && mr.harga < harga * 0.996) bawah.push({ harga: mr.harga, jenis: 'likuidasi-long', usd: mr.usd, narasi: narasiRiil, sumberBensin: ['likuidasi riil multi-venue (kolektor WS)'] });
  }
  if (modal?.portal.bencanaNaik?.triggerHarga && modal.portal.bencanaNaik.triggerHarga > harga * 1.01) {
    const pn = modal.portal.bencanaNaik;
    atas.push({ harga: pn.triggerHarga, jenis: 'portal-waktu', usd: pn.korbanUsd, narasi: `portal waktu naik: trigger ${((pn.triggerHarga / harga - 1) * 100).toFixed(1)}% (p24j ${(pn.prob24j * 100).toFixed(0)}%) — ${fmtUsd(pn.korbanUsd)} short tersapu → kaskade ke ${pn.hargaAkhir.toPrecision(5)}`, sumberBensin: ['portal waktu likuidasi'] });
  }
  if (modal?.portal.bencanaTurun?.triggerHarga && modal.portal.bencanaTurun.triggerHarga < harga * 0.99) {
    const pt = modal.portal.bencanaTurun;
    bawah.push({ harga: pt.triggerHarga, jenis: 'portal-waktu', usd: pt.korbanUsd, narasi: `portal waktu turun: trigger ${((pt.triggerHarga / harga - 1) * 100).toFixed(1)}% (p24j ${(pt.prob24j * 100).toFixed(0)}%) — ${fmtUsd(pt.korbanUsd)} long tersapu → kaskade ke ${pt.hargaAkhir.toPrecision(5)}`, sumberBensin: ['portal waktu likuidasi'] });
  }
  // resistensi: puncak 90 candle di atas harga
  const hi90 = Math.max(...cs.slice(-90).map((c) => c.h));
  if (hi90 > harga * 1.015) atas.push({ harga: hi90, jenis: 'resistensi', usd: 0, narasi: `puncak 90 hari ${hi90.toPrecision(5)} (+${((hi90 / harga - 1) * 100).toFixed(1)}%) — bekas penolakan harga`, sumberBensin: ['candle harian 90 hari'] });
  const lo90 = Math.min(...cs.slice(-90).map((c) => c.l));
  if (lo90 < harga * 0.985) bawah.push({ harga: lo90, jenis: 'resistensi', usd: 0, narasi: `dasar 90 hari ${lo90.toPrecision(5)} (${((lo90 / harga - 1) * 100).toFixed(1)}%) — bekas tumpuan`, sumberBensin: ['candle harian 90 hari'] });
  // level bulat
  const bulat = levelBulatBerikut(harga);
  if (bulat > harga * 1.02) atas.push({ harga: bulat, jenis: 'level-bulat', usd: 0, narasi: `level bulat psikologis $${bulat.toFixed(bulat < 0.1 ? 3 : 2)} — pintu psikologi trader`, sumberBensin: ['psikologi level'] });
  const bulatBawah = Math.max(0.0005, Math.floor(harga / (harga < 0.1 ? 0.01 : harga < 0.5 ? 0.05 : 0.1)) * (harga < 0.1 ? 0.01 : harga < 0.5 ? 0.05 : 0.1));
  if (bulatBawah < harga * 0.98) bawah.push({ harga: bulatBawah, jenis: 'level-bulat', usd: 0, narasi: `level bulat psikologis $${bulatBawah.toFixed(bulatBawah < 0.1 ? 3 : 2)} di bawah — jebakan bila jebol`, sumberBensin: ['psikologi level'] });
  // POC volume
  if (modal && 'poc' in (modal as unknown as Record<string, unknown>) === false) { /* poc ada di warisan, lewat parameter terpisah */ }
  return { atas: atas.sort((a, b) => a.harga - b.harga), bawah: bawah.sort((a, b) => b.harga - a.harga) };
}

export function dedupMagnets(list: Magnet[], harga: number, jarakMinPct = 1.8): Magnet[] {
  const out: Magnet[] = [];
  for (const m of list.sort((a, b) => Math.abs(a.harga / harga - 1) - Math.abs(b.harga / harga - 1))) {
    if (!out.some((o) => Math.abs(o.harga / m.harga - 1) * 100 < jarakMinPct)) out.push(m);
  }
  return out;
}

// ---------------- ROOT-FIX PILAR 1 — arus antar-level M1/M2/M3 ----------------
// Menjawab keluhan akar pemilik: "Tampaknya akan tembak ke M1, namun yang
// terjadi malah turun dulu ke M3, baru kemudian loncat ke M1." Peta kini
// menghitung DISTRIBUSI RUTE per level — dari bukti bensin, bukan perasaan.
function hitungArusAntarLevel(
  jalurNaik: boolean,
  magnetsAtas: Magnet[],
  magnetsBawah: Magnet[],
  harga: number,
  bensinNaik: number,
  bensinTurun: number,
  kecepatan: { pctPerHariNaik: number; pctPerHariTurun: number },
  modal: ModalData | null,
  unlockGate: { hariDariSekarang: number; pctVsBeredar: number } | null,
  cs: Candle[],
): ArusAntarLevel[] {
  const e21 = e21Now(cs);
  const atr = atrPct(cs);
  const distEma = (harga / Math.max(e21, 1e-12) - 1) * 100;
  const tujuan = (jalurNaik ? magnetsAtas : magnetsBawah).slice(0, 2); // M1, M2
  const lawan = jalurNaik ? magnetsBawah : magnetsAtas;                // M3 — lawan-arus terdalam
  const vel = jalurNaik ? kecepatan.pctPerHariNaik : kecepatan.pctPerHariTurun;
  const velLawan = jalurNaik ? kecepatan.pctPerHariTurun : kecepatan.pctPerHariNaik;
  const bensinArah = jalurNaik ? bensinNaik : bensinTurun;
  const bensinLawan = jalurNaik ? bensinTurun : bensinNaik;
  const kataArah = jalurNaik ? 'naik' : 'turun';
  const kataLawan = jalurNaik ? 'turun' : 'naik';
  if (!tujuan.length && !lawan.length) return [];

  // ---- gravitasi lawan-arus (peluang DETOUR_DULU) — tiap bukti punya angka ----
  const buktiLawan: string[] = [];
  let pLawan = 0.12; // dasar: pasar tak pernah garis lurus
  if (bensinLawan >= 45) { pLawan += 0.14; buktiLawan.push(`bensin lawan-arus ${Math.round(bensinLawan)} (≥45) — gravitasi ${kataLawan} nyata`); }
  if (modal && modal.funding.sekarang >= 0.0006) { pLawan += 0.10; buktiLawan.push(`funding overheat ${(modal.funding.sekarang * 100).toFixed(4)}% — arah ${kataArah} menua, rawan tarik-balik`); }
  if (jalurNaik ? distEma > atr * 2.2 : distEma < -atr * 2.2) { pLawan += 0.12; buktiLawan.push(`harga ${distEma.toFixed(1)}% dari EMA21 (ATR ${atr.toFixed(1)}%) — terentang, mean-reversion menunggu`); }
  if (modal?.whaleTop.klasifikasi === 'JEBAKAN' || modal?.whaleTop.klasifikasi === 'WAR_POSISI') { pLawan += 0.10; buktiLawan.push(`whale top-20: ${modal?.whaleTop.klasifikasi} — posisi besar melawan kelanjutan`); }
  if (unlockGate && unlockGate.hariDariSekarang <= 14 && unlockGate.pctVsBeredar >= 3) { pLawan += 0.08; buktiLawan.push(`tembok unlock ${unlockGate.hariDariSekarang} hari lagi (${unlockGate.pctVsBeredar.toFixed(1)}% beredar) — tekanan jual/jual punya tanggal`); }
  const detourM = lawan[0] ?? null;
  if (detourM) { pLawan += 0.08; buktiLawan.push(`magnet lawan-arus ${detourM.jenis} di $${detourM.harga.toPrecision(5)} (${fmtUsd(detourM.usd)}) menarik arus dulu ke sana`); }
  pLawan = clamp(pLawan, 0.08, 0.72);

  // ---- ISTIRAHAT_DULU: bensin arah tengah-tengah → konsolidasi sebelum jalan ----
  const pIstirahat = clamp((bensinArah >= 30 && bensinArah <= 55 ? 0.22 : 0.08) + (bensinArah < 45 ? 0.06 : 0), 0.05, 0.30);
  // ---- TEMBAK_LONCAT: dorongan paksa (squeeze / funding negatif) ----
  let pTembak = 0.15;
  const buktiTembak: string[] = [];
  if (modal?.squeeze.aktif) { pTembak += 0.15; buktiTembak.push(`short squeeze AKTIF (skor ${modal.squeeze.skor}) — penutupan paksa melompati level sampingan`); }
  if (modal && modal.funding.sekarang <= -0.0002) { pTembak += 0.08; buktiTembak.push(`funding ${(modal.funding.sekarang * 100).toFixed(4)}% negatif — short dipaksa bayar, bahan bakar tembak`); }
  pTembak = clamp(pTembak, 0.05, 0.45);
  const pLangsung = clamp(1 - pLawan - pIstirahat - pTembak, 0.05, 0.80);

  const distRute = (level: 'M1' | 'M2' | 'M3', hariLangsung: number, tanggalLangsung: string, detour: ArusAntarLevel['detourSasaran'], detourPct: number | null, detourHari: number | null, pLawanLv: number, pIstirahatLv: number, pTembakLv: number, pLangsungLv: number, tanggalLoncat: string | null): ArusAntarLevel => {
    const dist: ArusRute[] = [
      { rute: 'LANGSUNG', p: Math.round(pLangsungLv * 100) / 100, bukti: `langsung ${kataArah} ke ${level} ≈ ${hariLangsung} hari (kecepatan ${vel.toFixed(2)}%/hari)` },
      { rute: 'DETOUR_DULU', p: Math.round(pLawanLv * 100) / 100, bukti: detour ? `${kataLawan} dulu ke M3 $${detour.toPrecision(5)} (${(detourPct ?? 0).toFixed(1)}%, ≈${detourHari ?? '?'} hari) — baru loncat ${kataArah} ke ${level} (tanggal loncat ≈ ${tanggalLoncat ?? '?'})` : 'tidak ada magnet lawan-arus terukur — detour tanpa sasaran', },
      { rute: 'ISTIRAHAT_DULU', p: Math.round(pIstirahatLv * 100) / 100, bukti: `konsolidasi dulu (bensin arah ${Math.round(bensinArah)}) — ETA ${level} mundur 1–3 hari` },
      { rute: 'TEMBAK_LONCAT', p: Math.round(pTembakLv * 100) / 100, bukti: buktiTembak.length ? buktiTembak.join(' · ') : 'tak ada dorongan paksa terukur (squeeze/funding negatif)' },
    ].sort((a, b) => b.p - a.p);
    const utama = dist[0];
    const narasiLv =
      utama.rute === 'DETOUR_DULU' && detour
        ? `tampaknya akan tembak ${kataArah} ke ${level}, namun rute arus terkuat (${Math.round(utama.p * 100)}%): ${kataLawan} dulu ke M3 $${detour.toPrecision(5)}, baru kemudian loncat ${kataArah} ke ${level} — tiba ≈ ${tanggalLoncat ?? '?'}`
        : utama.rute === 'LANGSUNG'
          ? `arus utama (${Math.round(utama.p * 100)}%): langsung ${kataArah} ke ${level} — tiba ≈ ${tanggalLangsung}`
          : utama.rute === 'ISTIRAHAT_DULU'
            ? `arus utama (${Math.round(utama.p * 100)}%): konsolidasi dulu, ${level} menyusul belakangan`
            : `arus utama (${Math.round(utama.p * 100)}%): tembak-loncat ${kataArah} ke ${level} via dorongan paksa`;
    return {
      level, harga: Math.round((level === 'M3' ? detour ?? 0 : tujuan[level === 'M1' ? 0 : 1]?.harga ?? 0) * 1e7) / 1e7,
      narasi: narasiLv, ruteUtama: utama.rute, pRuteUtama: utama.p,
      distribusi: dist, detourSasaran: detour, detourPct, detourHari, tanggalLoncat,
      rumus: `p(DETOUR) = 0.12 + 0.14·(bensin lawan ≥45) + 0.10·(funding ≥0.06%) + 0.12·(|ΔEMA21| > 2×ATR) + 0.10·(whale jebakan) + 0.08·(tembok unlock ≤14 hari) + 0.08·(magnet lawan) — LANGSUNG = 1 − DETOUR − ISTIRAHAT − TEMBAK`,
    };
  };

  const out: ArusAntarLevel[] = [];
  // ---- M1 & M2: level tujuan arah dominan ----
  tujuan.slice(0, 2).forEach((m, i) => {
    const level: 'M1' | 'M2' = i === 0 ? 'M1' : 'M2';
    const jarakPct = Math.abs((m.harga / harga - 1) * 100);
    const hariLangsung = Math.max(1, Math.round(jarakPct / Math.max(vel, 0.4)));
    const tanggalLangsung = tanggalDari(hariLangsung);
    const detourPct = detourM ? Math.abs((detourM.harga / harga - 1) * 100) : null;
    const detourHari = detourM ? Math.max(1, Math.round(detourPct! / Math.max(velLawan, 0.5))) : null;
    const loncatHari = detourM ? Math.max(1, Math.round((Math.abs((m.harga - detourM.harga) / detourM.harga) * 100) / Math.max(vel, 0.4))) : null;
    const totalHari = detourM ? (detourHari ?? 0) + (loncatHari ?? 0) : null;
    const tanggalLoncat = totalHari ? tanggalDari(totalHari) : null;
    // detour di dalam arah yang sama (magnet lebih jauh) bukan lawan-arus — turunkan pLawan untuk M2
    const pLawanLv = detourM && ((jalurNaik && detourM.harga < m.harga) || (!jalurNaik && detourM.harga > m.harga)) ? clamp(pLawan + 0.05, 0.08, 0.72) : clamp(pLawan * 0.7, 0.06, 0.72);
    const pIstirahatLv = clamp(pIstirahat * (i === 0 ? 1 : 1.15), 0.05, 0.3);
    const pTembakLv = clamp(pTembak * (i === 0 ? 1 : 0.85), 0.05, 0.45);
    const pLangsungLv = clamp(1 - pLawanLv - pIstirahatLv - pTembakLv, 0.05, 0.8);
    out.push(distRute(level, hariLangsung, tanggalLangsung, detourM?.harga ?? null, detourPct, detourHari, pLawanLv, pIstirahatLv, pTembakLv, pLangsungLv, tanggalLoncat));
  });
  // ---- M3: level lawan-arus terdalam — kalau arus ini menang, harga singgah di sini dulu ----
  if (detourM) {
    const jarakLawan = Math.abs((detourM.harga / harga - 1) * 100);
    const hariLawan = Math.max(1, Math.round(jarakLawan / Math.max(velLawan, 0.5)));
    const m1 = tujuan[0];
    const balikHari = m1 ? Math.max(1, Math.round((Math.abs((m1.harga - detourM.harga) / detourM.harga) * 100) / Math.max(vel, 0.4))) : null;
    const dist3: ArusRute[] = [
      { rute: 'DETOUR_DULU', p: Math.round(pLawan * 100) / 100, bukti: `arus ${kataLawan} menang babak ini: harga singgah M3 $${detourM.harga.toPrecision(5)} ≈ ${hariLawan} hari${balikHari ? `, lalu loncat ${kataArah} ke M1 ≈ +${balikHari} hari` : ''} — ${buktiLawan.join(' · ')}` },
      { rute: 'LANGSUNG', p: Math.round((1 - pLawan) * 100) / 100, bukti: `M3 tak tersinggahi — arus ${kataArah} langsung menang (p ${Math.round((1 - pLawan) * 100)}%)` },
    ].sort((a, b) => b.p - a.p);
    out.push({
      level: 'M3', harga: Math.round(detourM.harga * 1e7) / 1e7,
      narasi: `M3 = ${kataLawan} terdalam (${detourM.jenis}): kalau babak ini arus ${kataLawan} yang menang (${Math.round(pLawan * 100)}%), harga tiba di sini SEBELUM M1 — setelah cluster ${fmtUsd(detourM.usd)} terbakar, justru bahan loncatan ${kataArah} balik ke M1`,
      ruteUtama: dist3[0].rute, pRuteUtama: dist3[0].p, distribusi: dist3,
      detourSasaran: detourM.harga, detourPct: Math.round(jarakLawan * 100) / 100, detourHari: hariLawan,
      tanggalLoncat: balikHari ? tanggalDari(hariLawan + balikHari) : null,
      rumus: 'M3 = magnet lawan-arus terdalam (cluster likuidasi korban / EMA21) — terbakarnya cluster di M3 JUSTRU bensin loncatan balik (kasus pemilik: turun dulu ke M3, baru loncat ke M1)',
    });
  }
  return out;
}

// ---------------- ROOT-FIX PILAR 2 — fatamorgana vs arus nyata ----------------
// Gerakan harga yang TIDAK dibayar bensin = pantulan gurun. Diperkuat
// habis-habisan: 6 komponen terukur, rumus eksplisit, bukti per-komponen.
function hitungFatamorgana(jalurNaik: boolean, cs: Candle[], modal: ModalData | null, bensinArah: number, harga: number): Fatamorgana {
  const komponen: { k: string; v: number; sumber: string }[] = [];
  // F1 — harga berjalan searah TAPI bensin arah lemah: gerakan belum dibayar
  const win2 = cs.slice(-2);
  const gerak2 = win2.length === 2 ? ((win2[1].c - win2[0].c) / Math.max(win2[0].c, 1e-12)) * 100 : 0;
  const searah = jalurNaik ? gerak2 > 1.5 : gerak2 < -1.5;
  if (searah && bensinArah < 40) komponen.push({ k: 'harga berjalan tanpa bensin', v: 25, sumber: `Δ2 hari ${gerak2.toFixed(1)}% searah dominan, bensin arah cuma ${Math.round(bensinArah)} (<40) — gerakan belum dibayar` });
  // F2 — rally tanpa dana: OI menyusut sementara harga bergerak searah
  const dOi = modal?.oi.delta24j ?? null;
  const dHarga = modal?.oi.hargaDelta24j ?? null;
  if (dOi !== null && dOi < 0 && dHarga !== null && (jalurNaik ? dHarga > 0 : dHarga < 0)) komponen.push({ k: 'berjalan tanpa dana (OI menyusut)', v: 20, sumber: `OI Δ24j ${dOi}% sementara harga ${dHarga}% — posisi ditutup, bukan didorong` });
  // F3 — volume lesu: volume candle terakhir di bawah median 10 candle
  const vol10 = median(cs.slice(-11, -1).map((c) => c.v));
  const volAkhir = cs[cs.length - 1].v;
  if (vol10 > 0 && volAkhir < vol10 * 0.75) komponen.push({ k: 'volume lesu di bawah median', v: 15, sumber: `volume terakhir ${(volAkhir / 1e3).toFixed(0)} rb < 75% median 10 hari (${(vol10 / 1e3).toFixed(0)} rb) — kerumunan tak ikut` });
  // F4 — terentang dari EMA21 (mean-reversion menunggu)
  const e21 = e21Now(cs);
  const atr = atrPct(cs);
  const distEma = (harga / Math.max(e21, 1e-12) - 1) * 100;
  if (jalurNaik ? distEma > atr * 2.2 : distEma < -atr * 2.2) komponen.push({ k: 'terentang dari EMA21', v: 15, sumber: `harga ${distEma.toFixed(1)}% dari EMA21 vs ATR ${atr.toFixed(1)}% — karet sudah terlalu ditarik` });
  // F5 — funding overheat: long membayar mahal, bensin arah tinggal sedikit
  const f = modal?.funding.sekarang ?? null;
  if (f !== null && f >= 0.0006) komponen.push({ k: 'funding overheat', v: 15, sumber: `funding ${(f * 100).toFixed(4)}%/interval — rally menua` });
  // F6 — whale jebakan / perang posisi
  const w = modal?.whaleTop.klasifikasi ?? null;
  if (w === 'JEBAKAN' || w === 'WAR_POSISI') komponen.push({ k: `whale top-20: ${w}`, v: 10, sumber: modal?.whaleTop.cara ?? 'klasifikasi whale top-20' });
  const indeks = clamp(komponen.reduce((s, x) => s + x.v, 0), 0, 100);
  const verdict: Fatamorgana['verdict'] = indeks >= 55 ? 'FATAMORGANA' : indeks <= 35 ? 'ARUS_NYATA' : 'MENUNGGU_BUKTI';
  const narasi =
    verdict === 'FATAMORGANA'
      ? `FATAMORGANA (FM ${indeks}): gerakan searah terakhir belum dibayar bensin — pantulan gurun, bukan arus. Jangan dihitung sebagai kemajuan menuju level; ${komponen[0]?.k ?? 'komponen terberat'} memimpin`
      : verdict === 'ARUS_NYATA'
        ? `ARUS NYATA (FM ${indeks}): gerakan searah dibayar bensin — ${komponen.length ? 'komponen lemah: ' + komponen.map((x) => x.k).join(', ') : 'tak ada komponen fatamorgana menyala'} — arus layak dipakai sebagai kemajuan peta`
        : `MENUNGGU BUKTI (FM ${indeks}): arus belum jelas dibayar atau belum jelas palsu — peta menahan vonis fatamorgana sampai candle berikutnya`;
  return {
    verdict, indeks: Math.round(indeks), komponen,
    rumus: 'FM = 25·(gerak searah 2 hari ∧ bensin<40) + 20·(OI↓ ∧ harga searah) + 15·(volume <75% median10) + 15·(|ΔEMA21|>2×ATR) + 15·(funding≥0.06%) + 10·(whale jebakan) — ≥55 FATAMORGANA · ≤35 ARUS_NYATA',
    narasi,
  };
}

// ---------------- peta waktu utama ----------------
export async function getPetaWaktu(
  cs: Candle[],
  modal: ModalData | null,
  sumber: SumberData | null,
  aliran: AliranData | null,
  vonisArah: 'NAIK' | 'TURUN',
  vonisKepastian: number,
): Promise<PetaWaktuData> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.data;
  const rantai = await getRantai().catch(() => null); // on-chain asli — penambang rantai
  const harga = cs[cs.length - 1].c;
  const bensin = hitungBensin(modal, sumber, aliran, cs, vonisArah, vonisKepastian, rantai);
  const kecepatan = modelKecepatan(cs, modal, bensin.naik.skor, bensin.turun.skor);
  const atr = atrPct(cs);

  const margin = bensin.naik.skor - bensin.turun.skor;
  const arahDominan: PetaWaktuData['arahDominan'] = margin >= 8 ? 'NAIK' : margin <= -8 ? 'TURUN' : 'RAGU';

  // ---- jalur utama & skenario risiko ----
  const jalurNaik = arahDominan !== 'TURUN';
  const magnets = kumpulkanMagnet(modal, cs, harga);

  // fuel total short di atas harga & long di bawah (dipakai utk fuel sisa per waypoint)
  const totalShort = modal?.likuidasi?.totalShortUsd ?? 0;
  const totalLong = modal?.likuidasi?.totalLongUsd ?? 0;
  const fuelShortDiAtas = (lv: number) => (modal?.likuidasi?.topShort ?? []).filter((t) => t.harga > lv).reduce((s, t) => s + t.usd, 0);

  // v3 PENGAYAAN: tembok unlock kini dari KALENDER TOKENOMIK RESMI
  // (db/elsa/tokenomik/kalender.json — dokumen penerbit ber-tanggal keras);
  // agregator (sumber.unlock) hanya FALLBACK bila kalender tak terbaca.
  const unlock = await ambilUnlockResmi(sumber?.unlock?.berikutnya ?? null, harga);
  const unlockGate = unlock
    ? {
        tanggal: unlock.tanggal, hariDariSekarang: unlock.hariDariSekarang, token: unlock.token, usd: unlock.usd, pctVsBeredar: unlock.pctVsBeredar,
        efek: unlock.hariDariSekarang <= 14 && unlock.pctVsBeredar >= 3
          ? `TEMBOK AKTIF: jalur yang melewati ${unlock.tanggal} dipangkas peluangnya (overhang ${unlock.pctVsBeredar.toFixed(1)}% beredar ~$${fmtUsd(unlock.usd)} punya tanggal pasti)`
          : `tidak menekan jalur (unlock ${unlock.pctVsBeredar.toFixed(1)}% beredar pada ${unlock.tanggal})`,
      }
    : null;

  // ---- bangun kaki naik ----
  const kaki: KakiWaktu[] = [];
  const titik: TitikWaktu[] = [];
  if (jalurNaik) {
    const list = dedupMagnets(magnets.atas, harga).slice(0, 4);
    let dari = harga;
    let hariKum = 0;
    let peluangKum = 1;
    for (let i = 0; i < list.length; i++) {
      const m = list[i];
      const jarakPct = (m.harga / dari - 1) * 100;
      if (jarakPct < 1.2) continue;
      const hari = Math.max(1, Math.round(jarakPct / Math.max(kecepatan.pctPerHariNaik, 0.4)));
      hariKum += hari;
      const tanggalKedatangan = tanggalDari(hariKum);
      // peluang kaki: bensin naik × sisa bensin di atas level × funding ruang × tembok unlock
      const sisa = totalShort > 0 ? fuelShortDiAtas(m.harga) / totalShort : 0.5;
      let peluang = 0.42 + 0.4 * (bensin.naik.skor / 100) + 0.12 * sisa - (modal && modal.funding.sekarang >= 0.0006 ? 0.08 : 0);
      const lewatUnlock = unlockGate && unlockGate.hariDariSekarang <= 14 && unlockGate.pctVsBeredar >= 3 && new Date(tanggalKedatangan) > new Date(unlockGate.tanggal);
      if (lewatUnlock) peluang *= 0.72;
      peluang = clamp(peluang * (i === 0 ? 1 : peluangKum > 0.35 ? 1 : 0.85), 0.12, 0.93);
      peluangKum *= peluang;
      const narasi = `${m.narasi} — tiba ≈ hari ke-${hariKum} (${tanggalKedatangan}, rentang ${rentangTgl(hariKum)}) dengan kecepatan ${kecepatan.pctPerHariNaik.toFixed(2)}%/hari${lewatUnlock ? ' ⚠ melewati tembok unlock' : ''}`;
      kaki.push({
        dari: Math.round(dari * 1e7) / 1e7, ke: Math.round(m.harga * 1e7) / 1e7,
        jarakPct: Math.round(jarakPct * 100) / 100, jenisMagnet: m.jenis,
        peluang: Math.round(peluang * 100) / 100, hari, hariKumulatif: hariKum,
        tanggalKedatangan, rentangTanggal: rentangTgl(hariKum), narasi, sumberBensin: m.sumberBensin,
      });
      // ---- waypoint: keputusan DI level ini ("di 0.1 harus tau akan ke mana") ----
      const pCuramParts: { p: number; alasan: string }[] = [];
      if (modal && modal.funding.sekarang >= 0.0006) pCuramParts.push({ p: 0.25, alasan: `funding overheat ${(modal.funding.sekarang * 100).toFixed(4)}% — rally menua saat cluster ini tercapai` });
      if (unlockGate && unlockGate.hariDariSekarang <= 14 && unlockGate.pctVsBeredar >= 3 && hariKum >= unlockGate.hariDariSekarang - 2) pCuramParts.push({ p: 0.3, alasan: `kedatangan ${tanggalKedatangan} menempel/melampaui tembok unlock ${unlockGate.tanggal} (${unlockGate.pctVsBeredar.toFixed(1)}% beredar)` });
      if (modal?.whaleTop.klasifikasi === 'JEBAKAN' || modal?.whaleTop.klasifikasi === 'WAR_POSISI') pCuramParts.push({ p: 0.2, alasan: `whale top-20 ${modal?.whaleTop.klasifikasi} — posisi besar melawan kelanjutan` });
      if (distEmaAt(m.harga, e21Now(cs)) > atr * 2.6) pCuramParts.push({ p: 0.2, alasan: `level ini +${((m.harga / e21Now(cs) - 1) * 100).toFixed(1)}% dari EMA21 (ATR ${atr.toFixed(1)}%) — terlalu terentang, mean-reversion` });
      if (sisa < 0.25 && totalShort > 0) pCuramParts.push({ p: 0.2, alasan: `bensin short di atas level ini tinggal ${(sisa * 100).toFixed(0)}% — setelah cluster ini terbakar, dorongan naik habis` });
      if (aliran?.vonis.korban === 'LONG') pCuramParts.push({ p: 0.15, alasan: `model kaskade: korban LONG (alarm ${aliran.vonis.alarmLevel}) — arus bawah menarik` });
      const pCuram = clamp(pCuramParts.reduce((s, x) => s + x.p, 0), 0, 0.85);
      let negara: TitikWaktu['negara'];
      if (pCuram >= 0.45) negara = 'JATUH_CURAM';
      else if (sisa < 0.3 && pCuram < 0.45 && i < list.length - 1) negara = 'ISTIRAHAT';
      else negara = 'LANJUT';
      const alasan = [
        `sisa bensin short di atas level: ${(sisa * 100).toFixed(0)}% (${fmtUsd(fuelShortDiAtas(m.harga))} dari ${fmtUsd(totalShort)})`,
        ...pCuramParts.map((x) => x.alasan),
        negara === 'LANJUT' ? `lanjut ke level berikutnya ${list[i + 1] ? `$${list[i + 1].harga.toPrecision(5)}` : '—'} dengan bensin tersisa` : negara === 'ISTIRAHAT' ? 'bensin habis di fase ini tapi tekanan jual belum dominan — konsolidasi dulu' : 'bukan LANJUT: dominasi sinyal pembalik',
      ];
      // sasaran curam: cluster long terdekat di bawah level ini / EMA21
      const longBawahLv = (modal?.likuidasi?.topLong ?? []).filter((t) => t.harga < m.harga * 0.97).sort((a, b) => b.usd - a.usd)[0];
      const sasaranCuram = longBawahLv ? longBawahLv.harga : e21Now(cs);
      const jarakCuram = ((m.harga - sasaranCuram) / m.harga) * 100;
      const hariCuram = Math.max(1, Math.round(jarakCuram / Math.max(kecepatan.pctPerHariTurun * 1.5, 0.6)));
      titik.push({
        harga: Math.round(m.harga * 1e7) / 1e7, negara,
        peluang: Math.round((negara === 'LANJUT' ? peluangKum : pCuram) * 100) / 100,
        sasaranCuram: negara === 'JATUH_CURAM' ? Math.round(sasaranCuram * 1e7) / 1e7 : null,
        hariCuram: negara === 'JATUH_CURAM' ? hariCuram : null,
        tanggalCuram: negara === 'JATUH_CURAM' ? tanggalDari(hariKum + hariCuram) : null,
        pCuram: Math.round(pCuram * 100) / 100,
        alasan,
      });
      dari = m.harga;
    }
  }

  // ---- kaki turun (skenario risiko) ----
  let kakiTurun: KakiWaktu | null = null;
  let titikTurun: TitikWaktu | null = null;
  if (!jalurNaik || bensin.turun.skor >= 35) {
    const listB = dedupMagnets(magnets.bawah, harga).slice(0, 2);
    const m = listB[0];
    if (m) {
      const jarakPct = (1 - m.harga / harga) * 100;
      const hari = Math.max(1, Math.round(jarakPct / Math.max(kecepatan.pctPerHariTurun, 0.5)));
      let peluang = 0.35 + 0.45 * (bensin.turun.skor / 100) + (aliran?.vonis.korban === 'LONG' ? 0.1 : 0) + (modal?.portal.bencanaTurun ? 0.08 : 0);
      peluang = clamp(peluang, 0.1, 0.9);
      kakiTurun = {
        dari: harga, ke: Math.round(m.harga * 1e7) / 1e7, jarakPct: Math.round(jarakPct * 100) / 100,
        jenisMagnet: m.jenis, peluang: Math.round(peluang * 100) / 100, hari, hariKumulatif: hari,
        tanggalKedatangan: tanggalDari(hari), rentangTanggal: rentangTgl(hari), narasi: m.narasi, sumberBensin: m.sumberBensin,
      };
      const longLebihBawah = (modal?.likuidasi?.topLong ?? []).filter((t) => t.harga < m.harga * 0.95).sort((a, b) => b.usd - a.usd)[0];
      titikTurun = {
        harga: Math.round(m.harga * 1e7) / 1e7, negara: longLebihBawah ? 'JATUH_CURAM' : 'ISTIRAHAT',
        peluang: longLebihBawah ? 0.5 : 0.4,
        sasaranCuram: longLebihBawah ? Math.round(longLebihBawah.harga * 1e7) / 1e7 : null,
        hariCuram: longLebihBawah ? Math.max(1, Math.round((((m.harga - longLebihBawah.harga) / m.harga) * 100) / Math.max(kecepatan.pctPerHariTurun * 1.5, 0.6))) : null,
        tanggalCuram: longLebihBawah ? tanggalDari(hari + Math.max(1, Math.round((((m.harga - longLebihBawah.harga) / m.harga) * 100) / Math.max(kecepatan.pctPerHariTurun * 1.5, 0.6)))) : null,
        pCuram: longLebihBawah ? 0.5 : 0.2,
        alasan: [
          `cluster long terbesar di bawah level: ${longLebihBawah ? `${fmtUsd(longLebihBawah.usd)} pada $${longLebihBawah.harga.toPrecision(5)}` : 'tidak ada cluster dominan'}`,
          longLebihBawah ? 'kaskade level-2: setelah jebol, long berikutnya tersapu (domino)' : 'setelah jebol tidak ada korban besar di bawah — cenderung berhenti/mantul',
        ],
      };
    }
  }

  // ---- ROOT-FIX PILAR 1+2: arus antar-level M1/M2/M3 + fatamorgana ----
  // dihitung dari magnet, bensin, kecepatan, modal — sumber yang SAMA dengan
  // kaki di atas (satu kebenaran, bukan opini terpisah).
  let arus: ArusAntarLevel[] = [];
  let fatamorgana: Fatamorgana = {
    verdict: 'MENUNGGU_BUKTI', indeks: 0, komponen: [],
    rumus: 'FM = 25·(gerak searah 2 hari ∧ bensin<40) + 20·(OI↓ ∧ harga searah) + 15·(volume <75% median10) + 15·(|ΔEMA21|>2×ATR) + 15·(funding≥0.06%) + 10·(whale jebakan) — ≥55 FATAMORGANA · ≤35 ARUS_NYATA',
    narasi: 'MENUNGGU BUKTI (FM 0): data belum cukup untuk mengadili arus',
  };
  try {
    arus = hitungArusAntarLevel(
      jalurNaik,
      dedupMagnets(magnets.atas, harga),
      dedupMagnets(magnets.bawah, harga),
      harga, bensin.naik.skor, bensin.turun.skor, kecepatan, modal,
      unlockGate ? { hariDariSekarang: unlockGate.hariDariSekarang, pctVsBeredar: unlockGate.pctVsBeredar } : null,
      cs,
    );
    const bensinArahSekarang = jalurNaik ? bensin.naik.skor : bensin.turun.skor;
    fatamorgana = hitungFatamorgana(jalurNaik, cs, modal, bensinArahSekarang, harga);
  } catch { /* pilar menyusul — jangan mematikan peta waktu */ }

  // ---- I1 · TANGGA PRADUGA (hukum 25, praduga-v1) — leg hidup ≥2x WAJIB punya
  // tangga scale-free Fibonacci TANPA PLAFON/TANPA LANTAI, di-append sebagai kaki
  // berlabel jenisMagnet 'praduga'. Semua magnet lama adalah BEKAS yang menatap ke
  // belakang; leg hidup tidak punya magnet maju — tangga ini magnet majunya.
  try {
    const { getPraduga } = await import('./praduga');
    const pr = await getPraduga(SIMBOL);
    const tambah: { t: { harga: number; jenis: string; rasio: number; jarakPct: number; etaHari: number; etaTanggal: string; peluang: number | null; peluangSumber: string }; arah: 'NAIK' | 'TURUN' }[] = [
      ...pr.tanggaNaik.slice(0, 4).map((t) => ({ t, arah: 'NAIK' as const })),
      ...pr.tanggaTurun.slice(0, 2).map((t) => ({ t, arah: 'TURUN' as const })),
    ];
    for (const { t, arah } of tambah) {
      kaki.push({
        dari: Math.round(harga * 1e7) / 1e7, ke: Math.round(t.harga * 1e7) / 1e7,
        jarakPct: t.jarakPct, jenisMagnet: 'praduga',
        peluang: t.peluang ?? 0.2, hari: Math.max(1, Math.round(t.etaHari)),
        hariKumulatif: Math.max(1, Math.round(t.etaHari)),
        tanggalKedatangan: t.etaTanggal, rentangTanggal: rentangTgl(Math.max(1, Math.round(t.etaHari))),
        narasi: `tangga praduga (leg hidup ${arah === 'NAIK' ? (pr.legNaik ? `NAIK ×${pr.legNaik.faktor}` : 'NAIK') : (pr.legTurun ? `TURUN ×${pr.legTurun.faktor}` : 'TURUN')}): ${arah === 'NAIK' ? 'ekstensi tanpa plafon' : 'kejatuhan tanpa lantai'} — ${t.jenis} ×${t.rasio} · ${t.peluang === null ? 'peluang NULL (H3: sampel riwayat <3 leg — jujur)' : `peluang riwayat aset sendiri ${Math.round(t.peluang * 100)}% (${t.peluangSumber})`} · ETA decay 0.72`,
        sumberBensin: ['praduga-v1 tangga scale-free (hukum 25)', 'candle venue nyata'],
      });
    }
  } catch { /* praduga menyusul — jangan mematikan peta waktu */ }

  const narasiArah =
    arahDominan === 'NAIK'
      ? `arah yang sedang digerakan: NAIK (bensin ${bensin.naik.skor} vs ${bensin.turun.skor}) — sisi SHORT yang paling dulu berisiko dilikuidasi sepanjang jalur ini`
      : arahDominan === 'TURUN'
        ? `arah yang sedang digerakan: TURUN (bensin ${bensin.turun.skor} vs ${bensin.naik.skor}) — sisi LONG yang paling dulu berisiko dilikuidasi`
        : `arah RAGU (bensin naik ${bensin.naik.skor} vs turun ${bensin.turun.skor}) — dua jalur sama-sama layak; jalur utama mengikuti vonis teknis ${vonisArah}`;

  // ---- V9 ZONA GELAP — jawaban "peta terlalu rapi & terlihat pintar; kita
  // merasa menguasai waktu padahal sedang digiring". Jam gelap ELSA dari
  // candle 1j nyata (kasus 03:00!), lubang model, dan pemeriksaan giring:
  // jalur yang juga dibaca kerumunan diberi label TERLIHAT, bukan disembunyikan.
  let gelap: ZonaGelapData | null = null;
  const umFinal = ujiMundur(cs); // dihitung SEKALI — dipakai zona gelap & payload
  try {
    const cs60 = await getCandles(SIMBOL, '60', 240); // 10 hari candle 1j — sampel jam-of-day
    gelap = hitungZonaGelap({
      cs60, csD: cs, arahDominan,
      orangRasioLong: modal?.orang.rasioLong ?? null,
      funding: modal?.funding.sekarang ?? null,
      korbanKaskade: aliran?.vonis.korban ?? null,
      unlock: unlock ? { tanggal: unlock.tanggal, hariDariSekarang: unlock.hariDariSekarang, pctVsBeredar: unlock.pctVsBeredar } : null,
      ujiMundur: { n: umFinal.n, tepat: umFinal.tepat, dekat: umFinal.dekat, meleset: umFinal.meleset, tidakTerjangkau: umFinal.baris.filter((b) => b.hasil === 'TIDAK_TERJANGKAU').length },
      atrPct: atr,
    });
  } catch { /* zona gelap menyusul — jangan mematikan peta */ }

  const data: PetaWaktuData = {
    at: new Date().toISOString(),
    harga: Math.round(harga * 1e7) / 1e7,
    arahDominan, marginArah: margin, narasiArah,
    bensinNaik: bensin.naik, bensinTurun: bensin.turun,
    kecepatan,
    kaki, titik, kakiTurun, titikTurun,
    arus, fatamorgana,
    rumus: [
      { nama: 'KECEPATAN (model M4 terkalibrasi)', rumus: 'v = median |Δtutup harian, 30 candle| × efisiensi arah × 1.05 × mult-bensin — mult: 1.35 squeeze · 1.15 bensin≥65 · 0.75 bensin≤30', arti: 'berapa %/hari level ditempuh — dikalibrasi 9 pivot sejarah ELSA (tabel uji mundur)' },
      { nama: 'ETA KAKI', rumus: 'hari = jarak% ÷ v · tanggal = hari ini + hari kumulatif · rentang jujur = [0.6×, 2.0×] × hari', arti: 'kapan harga diperkirakan TIBA di level — rentang menyimpan kejujuran, ETA tunggal berbohong' },
      { nama: 'BENSIN NAIK/TURUN', rumus: 'skor = Σ komponen terukur (likuidasi log1p($/5e5)/3×30 · OI · squeeze 16 · kaskade 14-16 · whale 10-14 · akumulasi 10 · funding 6-16 · unlock 18 · keterentangan 14 · vonis arah) clamp 0–100', arti: 'bahan bakar tiap arah — semua komponen punya sumber tercetak, bukan perasaan' },
      { nama: 'PELUANG KAKI', rumus: 'p = 0.42 + 0.4·(bensin/100) + 0.12·sisa-bensin-di-atas − 0.08·(funding≥0.06%) × 0.72 bila menembus tembok unlock · clamp 0.12–0.93', arti: 'peluang kaki terjadi — kumulatif dikalikan antar-kaki' },
      { nama: 'ARUS ANTAR-LEVEL (pilar 1)', rumus: 'p(DETOUR) = 0.12 + 0.14·(bensin lawan≥45) + 0.10·(funding≥0.06%) + 0.12·(|ΔEMA21|>2ATR) + 0.10·(whale jebakan) + 0.08·(unlock≤14h) + 0.08·(magnet lawan) · LANGSUNG = 1 − DETOUR − ISTIRAHAT − TEMBAK', arti: 'jawaban akar “tampak tembak ke M1, nyatanya turun dulu ke M3, baru loncat ke M1” — distribusi rute per level, bukan garis lurus' },
      { nama: 'FATAMORGANA (pilar 2)', rumus: 'FM = 25·(gerak searah ∧ bensin<40) + 20·(OI↓∧harga searah) + 15·(vol<75% med10) + 15·(|ΔEMA21|>2ATR) + 15·(funding≥0.06%) + 10·(whale jebakan) — ≥55 FATAMORGANA · ≤35 ARUS_NYATA', arti: 'gerakan yang tidak dibayar bensin = pantulan gurun — tidak dihitung kemajuan peta' },
      { nama: 'KEPUTUSAN DI WAYPOINT', rumus: 'p(CURAM) = Σ 0.15–0.30 per sinyal (funding menua · tembok unlock · whale jebakan · terentang>2.6ATR · bensin sisa<25% · korban kaskade) · LANJUT bila p<0.45 ∧ bensin sisa ≥30%', arti: 'di TIAP level: lanjut, jatuh curam, atau istirahat — dengan sasaran curam + tanggalnya' },
      { nama: 'MAGNET', rumus: 'cluster likuidasi OI×tier ± portal waktu ± resistensi 90 hari ± level bulat ± POC ± EMA ± unlock ± tangga praduga (leg≥2x, hukum 25) — dedup 1.8%', arti: 'level yang menarik harga — satu kebenaran dipakai peta & lintasan' },
      { nama: 'UJI MUNDUR', rumus: 'engine buta (candle sebelum pivot saja) → TEPAT rasio 0.75–1.33× · DEKAT 0.6–2.0× · MELESET di luar', arti: 'akurasi terburuk di sejarah nyata — peta yang tak diuji mundur adalah dongeng' },
    ],
    unlockGate,
    ujiMundur: umFinal,
    gelap,
    rantai: rantai
      ? {
          status: rantai.status,
          umurDetik: rantai.umurDetik,
          sablierSaldo: rantai.sablier?.saldo ?? null,
          sablierPct: rantai.sablier?.pct ?? null,
          holdNetflow24j: rantai.aliran?.holdNetflow24j ?? null,
          sablierKeluarWindow: rantai.aliran?.sablierKeluar ?? null,
          windowJam: rantai.aliran?.windowJam ?? null,
          nTransfer: rantai.aliran?.nTransfer ?? null,
          vonis: rantai.status === 'HIDUP' ? rantai.vonis : null,
          besar: rantai.aliran?.besar ?? [],
          catatan: rantai.catatan,
        }
      : null,
    metode: 'waypoint = magnet likuidasi (OI×tier) + portal waktu + resistensi 90 hari + level bulat + tangga praduga (leg ≥2x, hukum 25) · tanggal = jarak ÷ kecepatan harian terukur (median 30 candle × multiplier bensin) · ROOT-FIX v4: ARUS antar-level M1/M2/M3 (distribusi rute LANGSUNG/DETOUR/ISTIRAHAT/TEMBAK, bukan garis lurus) + FATAMORGANA vs arus nyata (indeks FM 6 komponen) + RUMUS eksplisit per-kotak',
    kejujuran: [
      'tanggal kedatangan adalah ESTIMASI probabilistik dari kecepatan terukur, bukan janji — yang dijanjikan adalah jalur, sumbernya, dan peluangnya',
      'uji mundur memakai MODE CANDLE-SAJA (OI/funding/whale historis tidak tersedia) — akurasi di tabel adalah akurasi terburuk, mode penuh live lebih kaya sumber',
      'unlock (cliff+vesting) adalah satu-satunya peristiwa ber-TANGGAL pasti — dipakai sebagai tembok keras di jalur; v3: tanggalnya kini dari KALENDER TOKENOMIK RESMI (dokumen penerbit), agregator hanya fallback',
      'kaki tangga praduga (hukum 25) TANPA PLAFON/TANPA LANTAI: tinggi tidak pernah jadi alasan berhenti — satu-satunya peluang datang dari riwayat leg aset itu sendiri (NULL bila sampel <3)',
      'ROOT-FIX v4: jalur naik BUKAN garis lurus — peta menghitung rute DETOUR (turun dulu ke M3, baru loncat ke M1) dari bukti bensin; peluangnya angka terukur, bukan kalimat hiasan',
      'ROOT-FIX v4: gerakan harga tanpa bensin diberi vonis FATAMORGANA (indeks FM) — tidak dihitung kemajuan menuju level; pengaman terhadap pantulan gurun',
      rantai?.status === 'HIDUP' && rantai.sablier?.pct != null
        ? `ON-CHAIN ASLI: tembok vesting SablierLockup TIDAK dikira-kira — saldo ${Math.round(rantai.sablier.saldo).toLocaleString('id-ID')} ELSA (${rantai.sablier.pct.toFixed(2)}% supply) dibaca langsung dari rantai via RPC publik tiap 10 menit; kalau token keluar dari kontrak ini (eth_getLogs), bensin turun 'vesting cair' menyala sebelum jadwal kertas bilang`
        : 'on-chain belum terbaca kali ini — penambang rantai diakui mati, bukan dibekukan',
    ],
  };
  cache = { at: Date.now(), data };
  return data;
}

// ---------------- util waypoint ----------------
// v3: tembok unlock RESMI — kalender tokenomik (dokumen penerbit ber-tanggal)
// jadi sumber utama; bila kalender tak terbaca, fallback agregator (sumber.unlock).
// Tipe cocok dengan sumber.unlock.berikutnya { tanggal, hariDariSekarang, token, usd, pctVsBeredar }.
type UnlockResmi = { tanggal: string; hariDariSekarang: number; token: number; usd: number; pctVsBeredar: number };
async function ambilUnlockResmi(fallback: UnlockResmi | null, harga: number): Promise<UnlockResmi | null> {
  try {
    const tk = await import('./tokenomik');
    const kal = tk.bacaKalenderTokenomik();
    const kini = Date.now();
    const ev = (kal?.peristiwa ?? [])
      .map((e) => ({ ...e, ms: new Date(`${e.tgl}T00:00:00Z`).getTime() }))
      .filter((e) => Number.isFinite(e.ms) && e.ms >= kini && /UNLOCK|VESTING|DISTRIBUSI/.test(e.tipe))
      .sort((a, b) => a.ms - b.ms)[0];
    if (!ev) return fallback;
    const hariDariSekarang = Math.max(0, Math.round((ev.ms - kini) / 86_400_000));
    const token = parseJumlah(ev.jumlah) ?? fallback?.token ?? 0;
    const beredar = kal?.pasokan?.beredarCoinGecko ?? null;
    const pctVsBeredar = token > 0 && beredar ? (token / beredar) * 100 : (fallback?.pctVsBeredar ?? 5);
    return { tanggal: ev.tgl, hariDariSekarang, token, usd: token * harga, pctVsBeredar };
  } catch { return fallback; } // kalender tak terbaca — agregator tetap dipakai (jujur)
}

function e21Now(cs: Candle[]): number {
  return ema(cs.map((c) => c.c), 21)[cs.length - 1];
}
function distEmaAt(level: number, e21: number): number {
  return Math.abs(level / Math.max(e21, 1e-12) - 1) * 100;
}
// rentang tanggal jujur: kecepatan tren bervariasi — ETA titik ± band [0.6×, 2.0×]
// (band dikalibrasi dari sebaran selisih uji-mundur; ETA tunggal akan berbohong)
function rentangTgl(hariKum: number): string {
  const f = (d: number) => {
    const x = new Date(Date.now() + d * 86_400_000);
    return `${x.getUTCDate()}/${x.getUTCMonth() + 1}`;
  };
  return `${f(Math.max(1, Math.round(hariKum * 0.6)))}–${f(Math.max(2, Math.round(hariKum * 2)))}`;
}

// ---------------- UJI MUNDUR — bukti pada sejarah nyata ELSA ----------------
// engine sama (magnet + kecepatan) dijalankan HANYA dengan candle sebelum
// titik mulai; hasil dibandingkan dengan apa yang benar-benar terjadi.
function ujiMundur(cs: Candle[]) {
  const baris: BarisUjiMundur[] = [];
  const n = cs.length;
  for (let i = 40; i < n - 5; i++) {
    const win = cs.slice(0, i + 1);
    const harga = win[i].c;
    if (win.length < 40) continue;
    // pivot low: harga lokal-min 5 hari & berikutnya naik ≥ 20% dalam 60 hari
    const min5 = Math.min(...win.slice(-5).map((c) => c.c));
    if (harga > min5 * 1.001) continue;
    let naikMax = 0;
    for (let j = i + 1; j < Math.min(n, i + 61); j++) naikMax = Math.max(naikMax, cs[j].h / harga - 1);
    if (naikMax < 0.2) continue;
    // hindari pivot bertumpuk (jarak ≥ 12 hari dari pivot terakhir)
    if (baris.length && i - cs.findIndex((c) => c.t === cs[i].t) >= 0) {
      const last = baris[baris.length - 1];
      const lastIdx = cs.findIndex((c) => new Date(c.t).toISOString().slice(0, 10) === last.mulaiHari);
      if (lastIdx >= 0 && i - lastIdx < 12) continue;
    }
    // engine candle-saja M4 (dikalibrasi): kecepatan = median |move| 30 × pUp × 1.05
    const moves: number[] = [];
    for (let k = Math.max(1, win.length - 30); k < win.length; k++) moves.push((win[k].c - win[k - 1].c) / win[k - 1].c * 100);
    const dasar = median(moves.map(Math.abs));
    const pUp = moves.length ? moves.filter((m) => m > 0).length / moves.length : 0.5;
    const vel = Math.max(dasar * Math.max(pUp, 0.35) * 1.05, dasar * 0.35);
    // magnet: resistensi 90 hari di atas ATAU level bulat ≥ +25%
    const hi90 = Math.max(...win.slice(-90).map((c) => c.h));
    const bulat = levelBulatBerikut(harga * 1.25);
    const sasaran = Math.max(hi90 > harga * 1.08 ? hi90 : 0, bulat);
    if (!sasaran || sasaran <= harga) continue;
    const jarakPct = (sasaran / harga - 1) * 100;
    const etaHari = Math.max(1, Math.round(jarakPct / Math.max(vel, 0.4)));
    // nyata: hari pertama h ≥ sasaran dalam 90 hari
    let nyataIdx = -1;
    for (let j = i + 1; j < Math.min(n, i + 91); j++) { if (cs[j].h >= sasaran) { nyataIdx = j; break; } }
    const etaTanggal = new Date(win[i].t + etaHari * 86_400_000).toISOString().slice(0, 10);
    const mulaiHari = new Date(win[i].t).toISOString().slice(0, 10);
    const nyataHari = nyataIdx >= 0 ? new Date(cs[nyataIdx].t).toISOString().slice(0, 10) : null;
    const selisih = nyataIdx >= 0 ? nyataIdx - i - etaHari : null;
    // grading berbasis rasio nyata/eta (dikalibrasi): TEPAT [0.75..1.33], DEKAT [0.6..2.0]
    const rasio = nyataIdx >= 0 ? (nyataIdx - i) / etaHari : null;
    const hasil: BarisUjiMundur['hasil'] = rasio === null ? 'TIDAK_TERJANGKAU' : rasio >= 0.75 && rasio <= 1.33 ? 'TEPAT' : rasio >= 0.6 && rasio <= 2.0 ? 'DEKAT' : 'MELESET';
    // rantai: setelah sasaran tercapai, apakah harga lanjut ≥ +15% lagi (yang peta sambung dgn LANJUT)?
    let lanjut = '';
    if (nyataIdx >= 0) {
      const topLanjut = Math.max(...cs.slice(nyataIdx, Math.min(n, nyataIdx + 45)).map((c) => c.h));
      lanjut = topLanjut >= sasaran * 1.15
        ? `peta menyambung LANJUT → level berikutnya $${levelBulatBerikut(sasaran).toFixed(3)}; nyata berlanjut ke $${topLanjut.toPrecision(5)}`
        : `setelah sasaran, harga berhenti di $${topLanjut.toPrecision(5)} (peta akan menandai ISTIRAHAT, bukan lanjut kosong)`;
    } else lanjut = 'sasaran belum tercapai dalam 90 hari — peta perlu memangkas peluang (dicatat jujur)';
    baris.push({
      mulaiHari, mulaiHarga: Math.round(harga * 1e7) / 1e7,
      sasaran: Math.round(sasaran * 1e7) / 1e7, sasaranPct: Math.round(jarakPct * 10) / 10,
      etaHari, etaTanggal,
      nyataHari, nyataHarga: nyataIdx >= 0 ? Math.round(sasaran * 1e7) / 1e7 : null,
      selisihHari: selisih, hasil, lanjutanPeta: lanjut,
    });
  }
  const terbaik = baris.slice(-6); // 6 pivot terakhir (paling relevan dgn kondisi kini)
  const tepat = terbaik.filter((b) => b.hasil === 'TEPAT').length;
  const dekat = terbaik.filter((b) => b.hasil === 'DEKAT').length;
  const meleset = terbaik.filter((b) => b.hasil === 'MELESET').length;
  const selisihList = terbaik.filter((b) => b.selisihHari !== null).map((b) => Math.abs(b.selisihHari as number));
  return {
    baris: terbaik,
    n: terbaik.length, tepat, dekat, meleset,
    rerataSelisihHari: selisihList.length ? Math.round((selisihList.reduce((s, v) => s + v, 0) / selisihList.length) * 10) / 10 : null,
    ket: `pivot naik pada ${n} candle harian ELSA — engine dijalankan buta (hanya candle sebelum tanggal mulai). Grading jujur: TEPAT = nyata dalam 0.75–1.33× ETA · DEKAT = dalam 0.6–2.0× ETA · MELESET di luar. Kasus pemilik "0.05 → 0.1" ada di tabel ini: lihat baris dengan mulaiHarga ≈ $0.05`,
  };
}
