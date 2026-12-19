// ============================================================
// MICAPROFITA-ELSA · RADAR ROSO (radar-roso-v1, hukum 36)
// Jawaban perintah pemilik 2026-12-01:
//   "buat tab radar roso — kemampuan mendalami scrap sumber daya
//    informasi semuanya, lalu menciptakan formula pemantauan dana
//    untuk melacak kegiatan koin. Orang tahu short squeeze / long
//    squeeze, di sini BEDA: kita klaim FAKE LIQUIDATION AGENDA —
//    short yang dipasang memang sengaja untuk terliquidasi, bukan
//    murni ingin harga turun; likuidasi short itu bahan bakar
//    memanjangkan harga ke atas. Ditambah: ada dompet yang sudah
//    bersiap hari serok — redah koin, harga naik tetap hold. Dan
//    keuangan pasar ikut andil. Kita tidak melihat pasar dari segi
//    harga — kita melihat AKSI leverage + mengendus aksi exchange
//    yang menyimpan karena sadar lebih dahulu. Liquidasi yang
//    terjadi itu TERENCANA, bukan murni kerugian salah posisi.
//    Gali sumber beragam sampai pasar gelap — sumbernya langka,
//    gigih, gila, licik, picik pun boleh — tab ini ada untuk
//    melindungi hidupmu."
//
// TESIS INTI (yang membedakan dari dunia umum):
//   dunia umum: "koin naik karena orang terkena likuidasi (squeeze)"
//   RADAR ROSO: "short dipasang UNTUK dimakan — likuidasi = bahan
//   bakar yang direncanakan; korban likuidasi adalah bukti agenda"
//
// FORMULA AGENDA (terbuka — bobot ditulis, siapa pun bisa hitung ulang):
//   AGENDA = 0.25·BBT + 0.25·TTM + 0.20·SPW + 0.15·EXS + 0.10·FRV + 0.05·SRC
//   BBT = Bahan Bakar Terpasang — short padat + OI naik + magnet sweep di atas harga
//   TTM = Tertelan-Tapi-Menang — sweep ditelan ≤3 jam dan tanah tetap dipertahankan
//   SPW = Dompet Serok — untung terongkok tapi TIDAK JUAL (bersiap hari serok)
//   EXS = Absorpsi Gudang — volume besar tak menggeser harga = penyerap diam
//   FRV = Katup Funding — kerumunan dipancing short (LSR jual ≫ beli) = munisi
//   SRC = Sumber Langka — jalur terang & jalur gelap yang terlacak hidup
// DISIPLIN (hukum 28 diwarisi): BUKTI dari candle/OI/funding/on-chain;
//   kalibrasi ambang & bobot = ASUMSI dilabeli; yang tak terbaca
//   dinyatakan BUTA — tidak pernah dikarang.
// Organ murni: tidak fetch, tidak baca file — bahan diinjeksi route.
// GENEALOGI ORGAN: v1 AGENDA (hukum 36) · v2 MESIN ARAH (hukum 37) ·
//   v3 MESIN DALANG (hukum 39) · v4 MESIN SIKLUS — FAKE LONG LIQUIDATION
//   pasca-pompa (hukum 41) · v5 MATA MELIHAT AKSI — ARUS DOMPET +
//   PANGGUNG MULTI-EXCHANGE (hukum 43, perintah pemilik 2026-12-15):
//   "Kita masih gagal membaca dengan jelas apakah wallet-wallet besar
//    terus menambah posisi atau justru sudah mulai melepas secara
//    bertahap. Jejak waktu dan arah aliran seharusnya sudah bisa
//    terbaca. Tapi masih kabur." → riwayat-saldo.jsonl (ledger hidup
//    60 dtk + anchor 24 jam) dipaksa masuk ke MESIN ARAH & AGENDA:
//    dompet yang menahan = PIHAK YANG MENUNGGU; gudang yang menambah
//    saat harga ditekan = GUDANG YANG MENYERAP LEBIH DAHULU; dompet
//    yang turun berturut langkah kecil = PEMANEN MELEPAS SEDIKIT
//    DEMI SEDIKIT. Dan: "Bergantung pada satu exchange = menutup
//    mata" → PANGGUNG MULTI-EXCHANGE: harga ELSA digali serentak dari
//    semua venue; divergensi antar-panggung & panggung mati dilaporkan,
//    bukan disembunyikan.
// ============================================================
import type { CandleJ } from './wallstreet';
import type { ArusDompet } from './dompet-arus';

export type DasarRoso = 'BUKTI' | 'ASUMSI' | 'CAMPURAN';

export type DerivRoso = {
  oi: number | null; oiDelta7dPct: number | null;
  fundingKini: number | null; fundingMean: number | null;
  fundingMin: number | null; fundingMax: number | null;
  lsrBuy: number | null; lsrSell: number | null;
  sumber: string;
};

export type DompetRoso = {
  alamat: string; alamatPendek?: string; label: string | null; jenis: string;
  holding: number; pctSupply: number | null;
  avgBuy: number | null; uPnlPct: number | null;
  netTransferTerlihat?: { masuk?: number; keluar?: number } | null;
  pertamaElsaAt?: number | null; pertamaElsaBawah?: number | null;
  masuk7h?: number | null; keluar7h?: number | null;
};

// ============================================================
// ---- MESIN PANGGUNG (radar-roso-v5, hukum 43) — TIDAK TUNDUK SATU SUMBER ----
// Perintah pemilik: "Setiap exchange punya kepentingan dan cara kerja
// sendiri. Kadang mereka saling bekerja sama di balik layar. Bergantung
// pada satu exchange saja sama dengan menutup mata... Satu koin bisa
// dihapus di satu platform, sementara di platform lain tetap berjalan
// normal." → harga ELSA digali SERENTAK dari semua venue; divergensi
// antar-panggung dihitung terbuka; venue mati DILAPORKAN, bukan dipangkas.
// ============================================================
export type PanggungVenue = {
  venue: string; jenis: 'SPOT' | 'FUTURES';
  status: 'HIDUP' | 'MATI';
  harga: number | null; divergensiPct: number | null;
  funding: number | null;
  ms: number; catatan: string;
};

export type PanggungData = {
  at: string;
  median: number | null;
  divergensiPct: number | null;      // (max−min)/median × 100 antar venue hidup
  hidup: number; mati: number;
  venues: PanggungVenue[];
  dasar: DasarRoso;
  vonis: string;
};

// ============================================================
// ---- MESIN ARUS DOMPET (radar-roso-v5, hukum 43) — MENAHAN / MENYERAP / MELEPAS ----
// Perintah pemilik: "Dompet yang tetap menahan saat harga naik adalah
// pihak yang menunggu waktu terbaik untuk bertindak. Gudang yang sudah
// menyerap lebih awal adalah pihak yang membaca situasi lebih dulu."
// Sumber BUKTI: db/elsa/dompet-hold/riwayat-saldo.jsonl — snapshot saldo
// hidup (tiap perubahan 60 dtk + anchor 24 jam, tanpa interpolasi).
// ============================================================
export type SikapArus = 'MENUNGGU' | 'MENYERAP_LEBIH_DAHULU' | 'MELEPAS_BERTAHAP' | 'MENAMBAH_AMUNISI' | 'MELEPAS_BERAT' | 'MELIHAT';

export type DompetArusBacaan = {
  alamatPendek: string; label: string | null;
  sikap: SikapArus;
  pctSupply: number | null; holding: number;
  deltaPct: number | null; jendela: string;
  sejakHari: number | null;           // umur posisi dari pertamaElsa (≥ = batas bawah)
  nTurunBerturut: number;
  alasan: string;
};

export type BacaanArus = {
  ada: boolean;
  dasar: DasarRoso;
  riwayatSejak: number | null; riwayatSampel: number; jendelaJam: number | null;
  rezim24jKunci: string; rezim24jNama: string; rezim24jTeks: string; rezim24jPenuh: boolean;
  rezim7hNama: string; rezim7hTeks: string;
  net24j: number | null; netPctSupply24j: number | null; shareVolume: number | null;
  nNaik: number; nTurun: number; nDiam: number; nBelum: number;
  akumulasi24j: number | null; distribusi24j: number | null;
  supplyMenungguPct: number; supplyMenyerapPct: number; supplyLepasPct: number;
  menunggu: DompetArusBacaan[];
  menyerapDahulu: DompetArusBacaan[];
  lepasBertahap: DompetArusBacaan[];
  puntiran: { alamatPendek: string; streak: number; totalLepas: number; totalLepasPct: number; sejakStreak: number; tren: string }[];
  garisWaktu: { t: number; net: number; total: number }[];
  vonis: string;
  formula: string[];
  kejujuran: string[];
};

export type SumberPesan = {
  nama: string; jenis: 'TERANG' | 'GELAP';
  status: 'HIDUP' | 'MATI' | 'USANG';
  ms: number; hasil: string; rarity: number; at: string;
};

export type SerokEvent = {
  t: number; arah: 'ATAS' | 'BAWAH';
  depthPct: number; pemulihanJam: number | null;
  oiDeltaPct: number | null; vonis: string; dasar: DasarRoso;
};

export type KomponenRoso = {
  kunci: string; nama: string; nilai: number; bobot: number;
  dasar: DasarRoso; bukti: string[]; buas: string;
};

export type SerokDompet = {
  alamatPendek: string; label: string | null; sikap: string;
  holding: number; pctSupply: number | null; uPnlPct: number | null; catatan: string;
};

// ---- MESIN ARAH (radar-roso-v2, hukum 37) — JAWABAN KEPASTIAN ----
// Perintah pemilik: "harusnya bisa dihitung, bisa diformulakan, bisa
// terdeteksi bahwa arus akan dibawa kemana — dinaikan atau diturunkan.
// Tekniknya BERBEDA karena berdasar kenyataan aksi likuidasi terencana."
//   DORONG (0..100) = 100×(0.30·fuelAhead + 0.25·holdWall + 0.20·absorpsi + 0.25·bait)
//   SERET (0..100)  = 100×(0.35·fuelBelow + 0.25·panenAktif + 0.25·trappedLong + 0.15·tekananJual)
//   SKOR = DORONG − SERET (−100..+100) → arah DIPUTUS, tidak pernah menolak menjawab
// Zona tujuan dihitung dari klaster magnet sweep nyata (BUKTI candle),
// bukan garis TA: harga DIBAWA ke tempat likuidasi paling gemuk.
export type ArahRoso = {
  skor: number;
  arah: 'DORONG_KE_ATAS' | 'SERET_KE_BAWAH' | 'SEIMBANG';
  kecenderungan: string;
  keyakinan: number;
  keyakinanLevel: 'PASTI_TERUKUR' | 'TERUKUR' | 'LEMAH_TETAP_DIJAWAB';
  dorong: number; seret: number;
  sub: { kunci: string; nama: string; sisi: 'DORONG' | 'SERET'; bobot: number; nilai: number; dasar: DasarRoso; bukti: string }[];
  zona: { bawah: number; atas: number; magnet: string; dasar: DasarRoso };
  jalan: { langkah: string; jika: string; gagalJika: string }[];
  jamKritis: { jamUTC: number; teks: string }[];
  etaTeks: string;
  formulaTeks: string;
  vonisArah: string;
};

// ============================================================
// ---- MESIN DALANG (radar-roso-v3, hukum 39) — KITA YANG ATUR ----
// Perintah pemilik 2026-12-02:
//   "wallet yang hold itu target lepasnya diberapa sih! Dan target
//    seroknya diberapa! Dan pasti bisa!" · "kita bukan asal tembak —
//    kita pelaku yang melancarkan likuidasi yang disengaja: likuidasi
//    long untuk tekan harga ke bawah, likuidasi short untuk tekan ke
//    atas — kedua likuidasi itu KITA yang atur" · "ada namanya short
//    squeeze tapi kita golongan beda! Kita golongan yang sengaja
//    short untuk likuidasi, dan kita berani jadikan short orang
//    korban — akumulasi spot sehingga harga naik" · "status pemicu
//    kita bukan menunggu tapi harus mampu MEMBACA — toh kita
//    pelakunya di pasar, masa kita rabun"
// ============================================================
export type TargetLepasDompet = {
  alamatPendek: string; label: string | null; sikap: string;
  holding: number; pctSupply: number | null;
  costBasis: number | null;
  targetLepasDari: number | null; targetLepasKe: number | null;
  jarakPct: number | null;
  dasar: DasarRoso; rantaian: string;
};

export type TargetSerokZona = {
  dari: number; ke: number; dasar: DasarRoso; rantaian: string;
};

export type GolonganSub = {
  kunci: string; nama: string; sisi: 'BAIT' | 'PROFIT';
  bobot: number; nilai: number; dasar: DasarRoso; bukti: string;
};

export type GolonganRoso = {
  bait: number; profit: number;
  dominan: 'BAIT' | 'PROFIT' | 'DUA_GOLONGAN';
  keputusan: string; buas: string;
  sub: GolonganSub[];
};

export type SenjataDalang = {
  kode: 'SERET_SHORT' | 'TEKAN_LONG';
  nama: string; tesis: string;
  status: 'TERBAKAR' | 'SIAP_TEMBAK' | 'BAHAN_KURANG';
  bahan: number;
  pemicuHargaDari: number | null; pemicuHargaKe: number | null;
  mekanisme: { langkah: string; tanda: string }[];
  bukti: string[];
};

export type DalangRoso = {
  vonis: string;
  lepasUtama: number | null;
  targetLepas: TargetLepasDompet[];
  targetSerok: TargetSerokZona | null;
  golongan: GolonganRoso;
  senjata: SenjataDalang[];
  papanBacaan: string[];
  formulaTeks: string;
};

// ============================================================
// ---- MESIN SIKLUS (radar-roso-v4, hukum 41) — PASCA NAIK, DITURUNKAN ----
// Perintah pemilik 2026-12-02 (pelahiran resmi tab):
//   "DAN BAHKAN PASCA HARGA NAIK DAN DITURUNKAN JUGA BEGITU TEKNIKNYA
//    PAHAM KAN !! SENGAJA DI BUAT ADANYA LIQUIDATION LONG FAKE!"
// Tesis siklus penuh — DILARANG DIBACA SETENGAH:
//   TAHAP 1 POMPA    — harga DIREDAH: likuidasi short dibakar jadi bensin naik
//   TAHAP 2 PUNCAK   — kerumunan DIPANCING long saat harga terbang (korban masuk gedung)
//   TAHAP 3 TURUNKAN — harga DITURUNKAN: likuidasi LONG PALSU dibuat SENGAJA —
//                      jual berantai korbannya jadi bensin turun, darah panik dipungut
//   TAHAP 4 SEROK    — dompet tua MENGISI LAGI di dasar; panggung dibersihkan
//                      untuk siklus berikutnya
//   FAKE_LONG (0..100) = Σ(bobot·sinyal)/Σbobot — enam sub-sinyal berlabel
//   BUKTI/ASUMSI; fase DIPUTUS dari tangga kondisi — tidak pernah menolak jawab.
// ============================================================
export type SiklusSub = {
  kunci: string; nama: string; tahap: 'POMPA' | 'PUNCAK' | 'TURUNKAN' | 'SEROK';
  bobot: number; nilai: number; dasar: DasarRoso; bukti: string;
};

export type SiklusRoso = {
  fase: 'POMPA_BAHAN_BAKAR' | 'PUNCAK_LONG_BERGEMUK' | 'TURUNKAN_LIKU_LONG_PALSU' | 'SEROK_AKUMULASI_ULANG';
  faseNama: string; faseBukti: string;
  skorFakeLong: number; skorDasar: DasarRoso;
  sub: SiklusSub[];
  tangga: { tahap: string; nama: string; teks: string; aktif: boolean; tandaHidup: string }[];
  etaBerikutnya: string;
  vonisSiklus: string;
  formulaTeks: string;
};

export type RosoData = {
  at: string;
  mode: 'PENUH' | 'DEGRADED'; modeTeks: string;
  hargaKini: number | null;
  agenda: number;
  arah: ArahRoso;
  dalang: DalangRoso;
  siklus: SiklusRoso;
  verdict: { kode: string; nama: string; buas: string; tone: 'hijau' | 'amber' | 'merah' | 'ungu' | 'netral' };
  pemicuHidup: boolean; pemicuTeks: string;
  formula: { nama: string; teks: string; bobot: string[] };
  komponen: KomponenRoso[];
  sweeps: SerokEvent[];
  sweepRingkas: { nAtas14: number; nBawah14: number; hariDiukur: number; zzPct: number; teks: string };
  serokDompet: SerokDompet[];
  serokRingkas: { nTahan: number; supplyTahanPct: number; nAkum: number; supplyAkumPct: number; nBelumDigali: number; teks: string };
  absorpsi: { nKandel: number; hariDiukur: number; contoh: string[]; teks: string };
  sumberLangka: SumberPesan[];
  sumberSkor: number;
  arus: BacaanArus | null;
  panggung: PanggungData | null;
  nadi: { candles: string; derivatif: string; dompet: string };
  vonis: string;
};

export type MasukanRoso = {
  candles: CandleJ[];
  hargaKini: number | null;
  derivatif: DerivRoso | null;
  oiSeries: { t: number; oi: number }[];
  dompet: DompetRoso[];
  supplyToken: number;
  volume24j: number | null;
  sumberLangka: SumberPesan[];
  arus?: ArusDompet | null;
  panggung?: PanggungData | null;
};

// ---- util ----
const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
const clamp01 = (x: number): number => clamp(x, 0, 1);
const med = (xs: number[]): number => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};
const pct = (xs: number[], p: number): number => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[clamp(Math.round((s.length - 1) * p), 0, s.length - 1)];
};
const hargaF = (x: number): string => (x >= 1 ? x.toFixed(4) : x.toFixed(5).replace(/0+$/, '').replace(/\.$/, ''));

// OI delta di sekitar jam kejadian (jendela ±4 jam) — BUKTI venue bila ada
function oiDeltaSekitar(oiSeries: { t: number; oi: number }[], t: number): number | null {
  if (!oiSeries.length) return null;
  let sebelum: { t: number; oi: number } | null = null;
  let sesudah: { t: number; oi: number } | null = null;
  for (const p of oiSeries) {
    if (p.t <= t && (!sebelum || p.t > sebelum.t)) sebelum = p;
    if (p.t > t && (!sesudah || p.t < sesudah.t)) sesudah = p;
  }
  if (!sebelum || !sesudah || sesudah.t - sebelum.t > 4 * 36e5 || sebelum.oi <= 0) return null;
  return ((sesudah.oi - sebelum.oi) / sebelum.oi) * 100;
}

// ---- DETEKTOR SWEEP: likuidasi yang ditelan ≤3 jam — bukti agenda ----
// SEROK ATAS: wick atas menembus lalu TANAH DIPERTAHANKAN / lanjut —
//   short dimakan sebagai bahan bakar pemanjangan harga (tesis pemilik).
// PANEN BAWAH: wick bawah diseret lalu dikembalikan ≥60% — long dipanen
//   sebagai jendela akumulasi pemegang tua.
function hitungSweep(candles: CandleJ[], zz: number, oiSeries: { t: number; oi: number }[]): SerokEvent[] {
  const n = candles.length;
  const ev: SerokEvent[] = [];
  const iMulai = Math.max(2, n - 720); // 30 hari candle 1j
  for (let i = iMulai; i < n - 1; i++) {
    const c = candles[i];
    if (c.o <= 0 || c.h <= 0 || c.l <= 0) continue;
    const badanAtas = Math.max(c.o, c.c);
    const badanBawah = Math.min(c.o, c.c);
    const wickAtas = ((c.h - badanAtas) / badanAtas) * 100;
    const wickBawah = ((badanBawah - c.l) / badanBawah) * 100;
    const j1 = candles.slice(i + 1, Math.min(i + 4, n));
    if (!j1.length) break;

    if (wickAtas >= zz) {
      const jIdx = j1.findIndex((x) => x.c >= badanAtas || x.h >= c.h);
      if (jIdx >= 0) {
        const oi = oiDeltaSekitar(oiSeries, c.t);
        const oiTeks = oi !== null && oi <= -3 ? ` · OI −${Math.abs(oi).toFixed(1)}% = posisi tertutup PAKSA (BUKTI venue)` : oi !== null && oi >= 3 ? ` · OI +${oi.toFixed(1)}% di jam itu` : '';
        ev.push({
          t: c.t, arah: 'ATAS', depthPct: wickAtas, pemulihanJam: jIdx + 1,
          oiDeltaPct: oi,
          vonis: `likuidasi short dimakan +${wickAtas.toFixed(1)}% lalu tanah DIPERTAHANKAN (${jIdx + 1} jam)${oiTeks} — bukan squeeze kebetulan; ini pemanjangan harga berbahan bakar likuidasi`,
          dasar: 'BUKTI',
        });
      }
    }
    if (wickBawah >= zz) {
      const target = c.l + (badanBawah - c.l) * 0.6;
      const jIdx = j1.findIndex((x) => x.c >= target);
      if (jIdx >= 0) {
        const oi = oiDeltaSekitar(oiSeries, c.t);
        const oiTeks = oi !== null && oi <= -3 ? ` · OI −${Math.abs(oi).toFixed(1)}% = forced close (BUKTI venue)` : '';
        ev.push({
          t: c.t, arah: 'BAWAH', depthPct: wickBawah, pemulihanJam: jIdx + 1,
          oiDeltaPct: oi,
          vonis: `harga diseret −${wickBawah.toFixed(1)}% lalu dikembalikan ≥60% dalam ${jIdx + 1} jam${oiTeks} — panen long, bukan pasar jatuh; darah panik dipungut pemegang tua`,
          dasar: 'BUKTI',
        });
      }
    }
  }
  // dedupe: per arah, dalam jendela 4 jam simpan yang terdalam saja
  const urut = ev.sort((a, b) => a.t - b.t);
  const tadi: { arah: string; t: number; d: number }[] = [];
  const hasil: SerokEvent[] = [];
  for (const e of urut) {
    const bentrok = tadi.some((x) => x.arah === e.arah && e.t - x.t < 4 * 36e5);
    if (bentrok) {
      const i = tadi.findIndex((x) => x.arah === e.arah && e.t - x.t < 4 * 36e5);
      if (e.depthPct > tadi[i].d) { tadi[i] = { arah: e.arah, t: e.t, d: e.depthPct }; hasil[i] = e; }
      continue;
    }
    tadi.push({ arah: e.arah, t: e.t, d: e.depthPct });
    hasil.push(e);
  }
  return hasil.sort((a, b) => b.t - a.t);
}

// ---- komponen: dasar BUKTI/CAMPURAN/ASUMSI dihitung dari kehidupan data ----
function dasarDari(sub: ('BUKTI' | null)[]): DasarRoso {
  const n = sub.filter(Boolean).length;
  if (n === 0) return 'ASUMSI';
  if (n === sub.length) return 'BUKTI';
  return 'CAMPURAN';
}

// node volume per rak harga (BUKTI candle) — rak terberat = tempat ukuran
// besar benar-benar bisa dilepas / ditampung, bukan garis TA karangan
function simpulVolume(candles: CandleJ[], bins = 32): { p: number; v: number }[] {
  if (!candles.length) return [];
  const lo = Math.min(...candles.map((c) => c.l));
  const hi = Math.max(...candles.map((c) => c.h));
  if (!(hi > lo)) return [];
  const rak = new Array<number>(bins).fill(0);
  const lebar = (hi - lo) / bins;
  for (const c of candles) {
    const mid = (c.h + c.l + c.c) / 3;
    rak[clamp(Math.floor((mid - lo) / lebar), 0, bins - 1)] += c.v;
  }
  return rak.map((v, i) => ({ p: lo + lebar * (i + 0.5), v }));
}

// MULTIPL SEROK (BUKTI candle): dari setiap dasar panen-bawah, berapa ×
// harga mengangkat ke puncak berikutnya (≤240 jam — serok sabar) — median kebiasaan serok
function multiplSerok(candles: CandleJ[], ev: SerokEvent[]): number | null {
  const rasio: number[] = [];
  for (const e of ev) {
    if (e.arah !== 'BAWAH') continue;
    const i = candles.findIndex((x) => x.t === e.t);
    if (i < 0) continue;
    const dasar = candles[i].l;
    if (dasar <= 0 || i + 2 >= candles.length) continue;
    const puncak = Math.max(...candles.slice(i + 1, Math.min(i + 241, candles.length)).map((x) => x.h));
    if (puncak > dasar) rasio.push(puncak / dasar);
  }
  if (rasio.length < 3) return null;
  return med(rasio);
}

export function hitungRoso(m: MasukanRoso): RosoData {
  const at = new Date().toISOString();
  const candles = m.candles;
  const h = m.hargaKini;
  const deriv = m.derivatif;
  const butaCandle = candles.length < 30 || h == null;

  // ---- ambang wick zz = 35% median range harian (kalibrasi candle sendiri) ----
  const perHari = new Map<number, CandleJ[]>();
  for (const c of candles) {
    const d = Math.floor(c.t / 864e5);
    (perHari.get(d) ?? perHari.set(d, []).get(d)!).push(c);
  }
  const ranges: number[] = [];
  for (const arr of perHari.values()) {
    if (arr.length >= 20) {
      const lo = Math.min(...arr.map((x) => x.l));
      const hi = Math.max(...arr.map((x) => x.h));
      if (lo > 0) ranges.push(((hi - lo) / lo) * 100);
    }
  }
  const rangeMedian = med(ranges);
  const zz = clamp(rangeMedian * 0.35, 1.2, 5.0);
  const hariDiukur = Math.max(1, Math.min(30, Math.floor(candles.length / 24)));

  // ---- 1) DETEKTOR SWEEP ----
  const sweepsAll = butaCandle ? [] : hitungSweep(candles, zz, m.oiSeries);
  const sweeps = sweepsAll.slice(0, 14); // tampilan: 14 terbaru; hitungan dari daftar penuh
  const batas14 = Date.now() - 14 * 864e5;
  const nAtas14 = sweepsAll.filter((e) => e.arah === 'ATAS' && e.t >= batas14).length;
  const nBawah14 = sweepsAll.filter((e) => e.arah === 'BAWAH' && e.t >= batas14).length;

  // pemicu hidup: 2 candle terakhir menyusun sweep ATAS = likuidasi berjalan sekarang
  let pemicuHidup = false;
  let pemicuTeks = 'belum ada pemicu hidup — radar terus mendengar';
  if (!butaCandle) {
    const cAkhir = candles[candles.length - 1];
    const badanAtas = Math.max(cAkhir.o, cAkhir.c);
    const wickAtas = ((cAkhir.h - badanAtas) / badanAtas) * 100;
    if (wickAtas >= zz && cAkhir.c >= badanAtas) {
      pemicuHidup = true;
      pemicuTeks = `PEMICU HIDUP — candle terakhir menelan short +${wickAtas.toFixed(1)}% dan tanah bertahan: likuidasi sedang berjalan sebagai bahan bakar SEKARANG`;
    }
  }

  // ---- 2) KOMPONEN BBT (0.25): bahan bakar terpasang ----
  const fNeg = deriv?.fundingKini != null && deriv.fundingMean != null && deriv.fundingMax != null && deriv.fundingMin != null && deriv.fundingMax > deriv.fundingMin
    ? clamp01((deriv.fundingMean - deriv.fundingKini) / Math.abs(deriv.fundingMax - deriv.fundingMin))
    : null;
  const oiRise = deriv?.oiDelta7dPct != null ? clamp01(deriv.oiDelta7dPct / 25) : null;
  const atas14 = sweepsAll.filter((e) => e.arah === 'ATAS' && e.t >= batas14);
  const magnet = h != null && atas14.length > 0
    ? atas14.filter((e) => {
        const c = candles.find((x) => x.t === e.t);
        return c ? c.h > h && (c.h - h) / h <= 0.06 : false;
      }).length / atas14.length
    : null;
  const bbtNilai = 100 * (0.4 * (fNeg ?? 0.5) + 0.3 * (oiRise ?? 0.5) + 0.3 * (magnet ?? 0.5));
  const komponen: KomponenRoso[] = [
    {
      kunci: 'BBT', nama: 'Bahan Bakar Terpasang (short padat di atas)', nilai: bbtNilai, bobot: 0.25,
      dasar: dasarDari([fNeg != null ? 'BUKTI' : null, oiRise != null ? 'BUKTI' : null, magnet != null ? 'BUKTI' : null]),
      bukti: [
        `funding kini ${deriv?.fundingKini != null ? (deriv.fundingKini * 100).toFixed(4) + '%' : '—'} vs mean ${(deriv?.fundingMean ?? 0) * 100 !== 0 ? ((deriv?.fundingMean ?? 0) * 100).toFixed(4) + '%' : '—'} · rentang ${(deriv?.fundingMin ?? 0) * 100}…${(deriv?.fundingMax ?? 0) * 100}% (BUKTI Bybit linear)`,
        `OI delta 7 hari ${deriv?.oiDelta7dPct != null ? deriv.oiDelta7dPct.toFixed(1) + '%' : '—'} — OI naik sementara funding tertekan = posisi short menumpuk (munisi)`,
        `magnet sweep: ${atas14.length ? `${Math.round((magnet ?? 0) * 100)}% likuidasi atas 14 hari terjadi ≤6% di atas harga kini` : 'belum ada klaster sweep atas terukur'}`,
      ],
      buas: 'Short yang dipadatkan bukan opini — ia BAHAN BAKAR yang sudah diantarkan ke depan pintu.',
    },
    {
      kunci: 'TTM', nama: 'Tertelan-Tapi-Menang (likuidasi ditelan ≤3 jam)', nilai: 0, bobot: 0.25,
      dasar: butaCandle ? 'ASUMSI' : 'BUKTI',
      bukti: [], buas: '',
    },
    {
      kunci: 'SPW', nama: 'Dompet Serok (untung terongkok, tak jual)', nilai: 0, bobot: 0.20,
      dasar: 'ASUMSI', bukti: [], buas: '',
    },
    {
      kunci: 'EXS', nama: 'Absorpsi Gudang (volume besar, harga tak geser)', nilai: 0, bobot: 0.15,
      dasar: butaCandle ? 'ASUMSI' : 'BUKTI', bukti: [], buas: '',
    },
    {
      kunci: 'FRV', nama: 'Katup Funding (kerumunan dipancing short)', nilai: 0, bobot: 0.10,
      dasar: 'ASUMSI', bukti: [], buas: '',
    },
    {
      kunci: 'SRC', nama: 'Sumber Langka (jalur terang & gelap terlacak)', nilai: 0, bobot: 0.05,
      dasar: 'BUKTI', bukti: [], buas: '',
    },
  ];

  // TTM — skala per-hari supaya pasar aktif tak selalu mentok 100
  const total14 = nAtas14 + nBawah14;
  const perHariSweep = total14 / 14;
  const ttmNilai = butaCandle ? 0 : Math.min(100, perHariSweep * 50 + (sweepsAll.length && med(sweepsAll.map((e) => e.pemulihanJam ?? 3)) <= 2 ? 15 : 0));
  komponen[1] = {
    kunci: 'TTM', nama: 'Tertelan-Tapi-Menang (likuidasi ditelan ≤3 jam)', nilai: ttmNilai, bobot: 0.25,
    dasar: butaCandle ? 'ASUMSI' : 'BUKTI',
    bukti: [
      `14 hari: ${nAtas14} sweep atas (short dimakan) + ${nBawah14} panen bawah (long dipanen) — ambang wick ≥${zz.toFixed(1)}% dari median range harian ${rangeMedian.toFixed(1)}%`,
      `median pemulihan ${sweeps.length ? med(sweeps.map((e) => e.pemulihanJam ?? 3)).toFixed(0) + ' jam' : '—'} — makin cepat ditelan, makin kuat bau agenda`,
    ],
    buas: 'Likuidasi yang ditelan cepat dan tanahnya bertahan bukan kekalahan posisi — itu eksekusi yang dijadwalkan.',
  };

  // SPW — dompet serok, TIGA TANGGA (radar-roso-v5, hukum 43 — blind spot dibuka):
  //   tangga 1 (BUKTI ledger arus): riwayat-saldo.jsonl hidup — siapa MENAMBAH,
  //     siapa LEPAS, siapa benar-benar DIAM dijendela terpantau (60 dtk/anchor 24j)
  //   tangga 2 (BUKTI transfer): masuk > 0 & keluar = 0 dari penambang aliran
  //   tangga 3 (CAMPURAN cost-basis): untung terongkok & TAK dilepas = tahan saat naik
  const nonKontrak = m.dompet.filter((w) => w.jenis !== 'KONTRAK' && w.jenis !== 'BAKAR' && !/sablier|pool|safe|lock/i.test(w.label ?? ''));
  const masukW = (w: DompetRoso) => w.netTransferTerlihat?.masuk ?? 0;
  const keluarW = (w: DompetRoso) => w.netTransferTerlihat?.keluar ?? 0;
  const aliranTergalu = nonKontrak.some((w) => masukW(w) > 0 || keluarW(w) > 0);
  const tahan = aliranTergalu
    ? nonKontrak.filter((w) => masukW(w) > 0 && keluarW(w) === 0 && w.avgBuy != null && h != null && h > w.avgBuy)
    : nonKontrak.filter((w) => w.avgBuy != null && h != null && h > w.avgBuy);
  const akum = aliranTergalu
    ? nonKontrak.filter((w) => masukW(w) > 0 && keluarW(w) === 0 && !(w.avgBuy != null && h != null && h > w.avgBuy))
    : [];
  const belumDigali = m.dompet.filter((w) => masukW(w) === 0 && keluarW(w) === 0 && w.avgBuy == null).length;
  const supplyTahanPct = tahan.reduce((s, w) => s + (w.pctSupply ?? 0), 0);
  const supplyAkumPct = akum.reduce((s, w) => s + (w.pctSupply ?? 0), 0);

  // ---- MESIN ARUS DOMPET (v5, hukum 43): ledger hidup → sikap per dompet ----
  // klasifikasi: MENUNGGU (tahan untung & arus DIAM — menunggu waktu terbaik),
  // MENYERAP_LEBIH_DAHULU (arus naik pelan — gudang yang baca lebih awal),
  // MENAMBAH_AMUNISI (arus naik berat), MELEPAS_BERTAHAP (puntiran: turun
  // berturut langkah kecil), MELEPAS_BERAT, MELIHAT (belum terpantau — jujur).
  const arusRaw = m.arus ?? null;
  const arusAda = !!(arusRaw && arusRaw.riwayatSampel >= 2);
  const arusSikap = new Map<string, { tren: string; trenNama: string; deltaPct: number | null; jendela: string; nTurunBerturut: number; bleed: boolean; alasan: string }>();
  if (arusAda && arusRaw) {
    for (const [a, t] of Object.entries(arusRaw.perDompet)) {
      arusSikap.set(a.toLowerCase(), { tren: t.tren, trenNama: t.trenNama, deltaPct: t.deltaPct, jendela: t.jendela, nTurunBerturut: t.nTurunBerturut, bleed: t.bleed, alasan: t.alasan });
    }
  }
  const sejakHariOf = (w: DompetRoso): number | null => {
    const p = w.pertamaElsaAt ?? w.pertamaElsaBawah ?? null;
    return p ? (Date.now() - p) / 86400e3 : null;
  };
  const sikapArus: Record<'menunggu' | 'menyerap' | 'menambah' | 'lepasBertahap' | 'lepasBerat' | 'melihat', { daftar: DompetArusBacaan[]; supplyPct: number }> = {
    menunggu: { daftar: [], supplyPct: 0 },
    menyerap: { daftar: [], supplyPct: 0 },
    menambah: { daftar: [], supplyPct: 0 },
    lepasBertahap: { daftar: [], supplyPct: 0 },
    lepasBerat: { daftar: [], supplyPct: 0 },
    melihat: { daftar: [], supplyPct: 0 },
  };
  for (const w of nonKontrak) {
    const a = arusSikap.get(w.alamat.toLowerCase());
    const sejak = sejakHariOf(w);
    const dasar: DompetArusBacaan = {
      alamatPendek: w.alamatPendek ?? `${w.alamat.slice(0, 8)}…${w.alamat.slice(-6)}`,
      label: w.label, sikap: 'MELIHAT',
      pctSupply: w.pctSupply, holding: w.holding,
      deltaPct: a?.deltaPct ?? null, jendela: a?.jendela ?? '—',
      sejakHari: sejak, nTurunBerturut: a?.nTurunBerturut ?? 0,
      alasan: a?.alasan ?? 'saldo belum terlihat berubah — riwayat baru dibuka / dompet benar-benar diam (jujur, tak dikarang)',
    };
    let target = sikapArus.melihat; let sikap: SikapArus = 'MELIHAT';
    if (a?.tren === 'MENAMBAH') { sikap = 'MENAMBAH_AMUNISI'; target = sikapArus.menambah; }
    else if (a?.tren === 'NAIK_LEMBUT') { sikap = 'MENYERAP_LEBIH_DAHULU'; target = sikapArus.menyerap; }
    else if (a && (a.tren === 'LEPAS_SEDIKIT') && a.nTurunBerturut >= 3) { sikap = 'MELEPAS_BERTAHAP'; target = sikapArus.lepasBertahap; }
    else if (a?.tren === 'MELEPAS') { sikap = 'MELEPAS_BERAT'; target = sikapArus.lepasBerat; }
    else if (a?.tren === 'DIAM' && w.avgBuy != null && h != null && h > w.avgBuy) { sikap = 'MENUNGGU'; target = sikapArus.menunggu; }
    if (sikap === 'MENUNGGU') {
      dasar.alasan = `untung ${(w.uPnlPct ?? 0).toFixed(1)}% terongkok, saldo diam dijendela ${a?.jendela ?? '—'} (${a?.deltaPct != null ? a.deltaPct.toFixed(2) + '%' : '±0'}) — MENAHAN saat harga naik: pihak yang menunggu waktu terbaik`;
    } else if (sikap === 'MENYERAP_LEBIH_DAHULU') {
      dasar.alasan = `saldo naik pelan ${a?.deltaPct != null ? '+' + a.deltaPct.toFixed(2) + '%' : '—'} dijendela ${a?.jendela ?? '—'} — gudang yang menyerap lebih dahulu: membaca situasi sebelum panggung bergerak`;
    } else if (sikap === 'MELEPAS_BERTAHAP') {
      dasar.alasan = `saldo turun berturut ${a?.nTurunBerturut ?? 0} sampel langkah kecil dijendela ${a?.jendela ?? '—'} — melepas sedikit demi sedikit: pemanen yang tak ingin ketahuan`;
    }
    dasar.sikap = sikap;
    target.daftar.push(dasar);
    target.supplyPct += w.pctSupply ?? 0;
  }
  const supplyMenungguPct = sikapArus.menunggu.supplyPct;
  const supplyMenyerapPct = sikapArus.menyerap.supplyPct + sikapArus.menambah.supplyPct;
  const supplyLepasPct = sikapArus.lepasBertahap.supplyPct + sikapArus.lepasBerat.supplyPct;
  const puntiranArus = arusAda && arusRaw ? arusRaw.puntiran.map((p) => ({ alamatPendek: p.alamatPendek, streak: p.streak, totalLepas: p.totalLepas, totalLepasPct: p.totalLepasPct, sejakStreak: p.sejakStreak, tren: p.tren })) : [];
  const garisArus = arusAda && arusRaw ? arusRaw.garisWaktu.slice(-60).map((g) => ({ t: g.t, net: g.net, total: g.total })) : [];

  const bacaanArus: BacaanArus | null = arusAda && arusRaw ? {
    ada: true,
    dasar: arusRaw.garisWaktu.length >= 4 ? 'BUKTI' : 'CAMPURAN',
    riwayatSejak: arusRaw.riwayatSejak,
    riwayatSampel: arusRaw.riwayatSampel,
    jendelaJam: arusRaw.riwayatSejak != null ? (Date.now() - arusRaw.riwayatSejak) / 36e5 : null,
    rezim24jKunci: arusRaw.rezim24j.kunci,
    rezim24jNama: arusRaw.rezim24j.nama,
    rezim24jTeks: arusRaw.rezim24j.teks,
    rezim24jPenuh: arusRaw.rezim24j.penuh,
    rezim7hNama: arusRaw.rezim7h.nama,
    rezim7hTeks: arusRaw.rezim7h.teks,
    net24j: arusRaw.netDompet24j,
    netPctSupply24j: arusRaw.rezim24j.netPctSupply,
    shareVolume: arusRaw.rezim24j.shareVolume,
    nNaik: arusRaw.nNaik, nTurun: arusRaw.nTurun, nDiam: arusRaw.nDiam, nBelum: arusRaw.nBelum,
    akumulasi24j: arusRaw.akumulasi24j,
    distribusi24j: arusRaw.distribusi24j,
    supplyMenungguPct, supplyMenyerapPct, supplyLepasPct,
    menunggu: [...sikapArus.menunggu.daftar].sort((x, y) => (y.pctSupply ?? 0) - (x.pctSupply ?? 0)).slice(0, 12),
    menyerapDahulu: [...sikapArus.menyerap.daftar, ...sikapArus.menambah.daftar].sort((x, y) => (y.pctSupply ?? 0) - (x.pctSupply ?? 0)).slice(0, 12),
    lepasBertahap: [...sikapArus.lepasBertahap.daftar, ...sikapArus.lepasBerat.daftar].sort((x, y) => (y.pctSupply ?? 0) - (x.pctSupply ?? 0)).slice(0, 12),
    puntiran: puntiranArus,
    garisWaktu: garisArus,
    vonis: `ARUS DOMPET TERBACA (${arusRaw.garisWaktu.length >= 4 ? 'BUKTI ledger hidup' : 'ledger muda — jendela parsial, dilabel jujur'}): rezim 24 jam ${arusRaw.rezim24j.nama} — ${arusRaw.rezim24j.teks} · ${arusRaw.nNaik} dompet MENAMBAH, ${arusRaw.nTurun} MELEPAS, ${arusRaw.nDiam} DIAM, ${arusRaw.nBelum} belum terpantau. ${sikapArus.menunggu.daftar.length} dompet MENAHAN (${supplyMenungguPct.toFixed(2)}% supply, untung terongkok tidak dilepas) = pihak yang menunggu waktu terbaik; ${sikapArus.menyerap.daftar.length + sikapArus.menambah.daftar.length} dompet MENYERAP/MENAMBAH (${supplyMenyerapPct.toFixed(2)}%) = gudang yang membaca lebih awal; ${sikapArus.lepasBertahap.daftar.length + sikapArus.lepasBerat.daftar.length} dompet MELEPAS (${supplyLepasPct.toFixed(2)}%)${puntiranArus.length ? `, ${puntiranArus.length} di antaranya bertahap (puntiran) — pemanen yang tak ingin ketahuan` : ''}. Kebalikan dari kabur: arah aliran per dompet kini terbaca dari jejak waktunya.`,
    formula: arusRaw.formula,
    kejujuran: arusRaw.kejujuran,
  } : {
    ada: false, dasar: 'ASUMSI',
    riwayatSejak: null, riwayatSampel: arusRaw?.riwayatSampel ?? 0, jendelaJam: null,
    rezim24jKunci: 'BELUM_TERUKUR', rezim24jNama: 'BELUM TERUKUR',
    rezim24jTeks: 'ledger riwayat-saldo belum menyimpan cukup sampel — arah aliran per dompet dinyatakan BUTA, tidak dikarang',
    rezim24jPenuh: false, rezim7hNama: 'BELUM TERUKUR', rezim7hTeks: '—',
    net24j: null, netPctSupply24j: null, shareVolume: null,
    nNaik: 0, nTurun: 0, nDiam: 0, nBelum: m.dompet.length,
    akumulasi24j: null, distribusi24j: null,
    supplyMenungguPct: 0, supplyMenyerapPct: 0, supplyLepasPct: 0,
    menunggu: [], menyerapDahulu: [], lepasBertahap: [], puntiran: [], garisWaktu: [],
    vonis: 'ledger arus belum hidup cukup lama — siapa menambah siapa melepas masih BUTA; radar menolak mengarang (hukum 28) dan penambang terus merekam tiap perubahan saldo.',
    formula: [], kejujuran: [],
  };
  const spwNilai = Math.min(100, supplyTahanPct * 18 + supplyAkumPct * 7 + tahan.length * 2 + supplyMenyerapPct * 5 + (bacaanArus.ada ? 4 : 0));
  const tanggaTeks = aliranTergalu
    ? 'klasifikasi dari BUKTI transfer on-chain (masuk/keluar penambang)'
    : 'aliran transfer belum tergalu — klasifikasi dari cost basis vs harga (BUKTI beli rata on-chain); aliran menyusul saat penambang kembali';
  const arusBuktiLine = bacaanArus.ada
    ? `ledger arus (${bacaanArus.riwayatSampel} sampel, jendela ${bacaanArus.jendelaJam != null ? bacaanArus.jendelaJam.toFixed(1) + ' jam' : '—'}): ${bacaanArus.nNaik} dompet MENAMBAH + ${sikapArus.menunggu.daftar.length} MENAHAN untung (${supplyMenungguPct.toFixed(2)}%) vs ${bacaanArus.nTurun} MELEPAS (${supplyLepasPct.toFixed(2)}%) — jejak waktu saldo, bukan tebakan`
    : 'ledger arus belum cukup sampel — sikap waktu dompet dinyatakan BUTA, penambang terus merekam';
  komponen[2] = {
    kunci: 'SPW', nama: 'Dompet Serok (untung terongkok, tak jual)', nilai: spwNilai, bobot: 0.20,
    dasar: (aliranTergalu || bacaanArus.ada) ? (belumDigali > nonKontrak.length && !bacaanArus.ada ? 'CAMPURAN' : 'BUKTI') : 'CAMPURAN',
    bukti: [
      `${tahan.length} dompet TAHAN-SAAT-NAIK menguasai ${supplyTahanPct.toFixed(2)}% supply — harga kini di ATAS harga beli rata mereka dan TIDAK dilepas: persis tesis pemilik "redah koin, harga naik tetep hold"`,
      arusBuktiLine,
      aliranTergalu
        ? `${akum.length} dompet AKUMULASI-DIAM menguasai ${supplyAkumPct.toFixed(2)}% supply — pengisian senyap sebelum hari serok`
        : `AKUMULASI-DIAM belum terukur (aliran transfer belum tergalu); ${belumDigali} dompet BELUM_DIGALI — sikapnya tidak dikarang (hukum 28)`,
      tanggaTeks,
    ],
    buas: 'Mereka tidak lupa keluar karena lupa — mereka menunggu hari likuidasi orang lain menjadi jendela serok.',
  };

  // EXS — absorpsi: volume ≥2× rata-20 tak menggeser harga (|body| ≤0.35%) dengan wick
  let nAbsorb = 0;
  const contohAbsorb: string[] = [];
  if (!butaCandle) {
    const iMulai = Math.max(20, candles.length - 336); // 14 hari
    for (let i = iMulai; i < candles.length; i++) {
      const c = candles[i];
      const avg20 = candles.slice(i - 20, i).reduce((s, x) => s + x.v, 0) / 20;
      if (avg20 <= 0 || c.o <= 0) continue;
      const badanPct = Math.abs(c.c - c.o) / c.o;
      const wick = Math.max((c.h - Math.max(c.o, c.c)) / c.o, (Math.min(c.o, c.c) - c.l) / c.o);
      if (c.v >= 2 * avg20 && badanPct <= 0.0035 && wick >= 0.008) {
        nAbsorb++;
        if (contohAbsorb.length < 4) contohAbsorb.push(`${new Date(c.t).toISOString().slice(5, 16).replace('T', ' ')} UTC · volume ${(c.v / avg20).toFixed(1)}× rata-20 · body ${badanPct.toFixed(2)}% — transaksi besar TIDAK menggeser harga`);
      }
    }
  }
  const exsNilai = Math.min(100, nAbsorb * 7);
  komponen[3] = {
    kunci: 'EXS', nama: 'Absorpsi Gudang (volume besar, harga tak geser)', nilai: exsNilai, bobot: 0.15,
    dasar: butaCandle ? 'ASUMSI' : 'BUKTI',
    bukti: [`${nAbsorb} kandel absorpsi dalam ${hariDiukur} hari — volume ≥2× median dengan body ≤0.35%: tangan besar menampung tanpa mengangkat harga`],
    buas: 'Gudang yang menyimpan lebih dahulu tahu lebih dahulu — absorpsi diam adalah pengakuan yang belum diucapkan.',
  };

  // FRV — katup funding: kerumunan dipancing short
  let frvNilai = 40; // netral — dikarang? TIDAK: ditandai ASUMSI netral di bawah
  let frvDasar: DasarRoso = 'ASUMSI';
  const frvBukti: string[] = [];
  if (deriv?.lsrBuy != null && deriv?.lsrSell != null) {
    const skew = deriv.lsrSell - deriv.lsrBuy;
    frvNilai = clamp(skew, 0, 45) / 45 * 70 + (deriv.fundingKini != null && deriv.fundingKini < 0 ? 30 : 0);
    frvDasar = 'BUKTI';
    frvBukti.push(`LSR akun ritel: beli ${deriv.lsrBuy.toFixed(1)}% vs jual ${deriv.lsrSell.toFixed(1)}% — selisih ${skew.toFixed(1)} poin ${skew > 0 ? '(kerumunan dipancing short = munisi likuidasi)' : '(kerumunan condong long)'}`);
    if (deriv.fundingKini != null) frvBukti.push(`funding ${deriv.fundingKini < 0 ? 'NEGATIF — short membayar long: bait sedang dipasang' : 'positif'}`);
  } else if (deriv?.fundingKini != null) {
    frvNilai = deriv.fundingKini < 0 ? 55 : 30;
    frvDasar = 'CAMPURAN';
    frvBukti.push(`LSR tak terbaca — hanya funding BUKTI: ${deriv.fundingKini < 0 ? 'NEGATIF, bait short hidup' : 'positif'}`);
  } else {
    frvNilai = 40; frvDasar = 'ASUMSI';
    frvBukti.push('venue derivatif menolak — nilai netral diberi label ASUMSI, radar menolak mengarang');
  }
  komponen[4] = {
    kunci: 'FRV', nama: 'Katup Funding (kerumunan dipancing short)', nilai: frvNilai, bobot: 0.10,
    dasar: frvDasar, bukti: frvBukti,
    buas: 'Bait paling murah adalah opini orang lain — funding negatif berarti pasukan korban sudah naik ke atas panggung.',
  };

  // SRC — sumber langka (v5: panggung multi-exchange masuk bukti — tidak tunduk satu sumber)
  const srcBukti: string[] = [];
  let srcNilai = 0;
  for (const s of m.sumberLangka) {
    if (s.status === 'HIDUP') {
      srcNilai += s.rarity;
      srcBukti.push(`${s.jenis === 'GELAP' ? '[GELAP]' : '[TERANG]'} ${s.nama}: HIDUP ${s.ms}ms — ${s.hasil}`);
    } else {
      srcBukti.push(`${s.jenis === 'GELAP' ? '[GELAP]' : '[TERANG]'} ${s.nama}: ${s.status} — dicatat, bukan disembunyikan`);
    }
  }
  const pg = m.panggung ?? null;
  if (pg) {
    srcNilai += pg.hidup * 2; // tiap venue hidup = mata tambahan
    srcBukti.push(`[TERANG] panggung multi-exchange: ${pg.hidup} venue HIDUP / ${pg.mati} MATI — median $${pg.median != null ? hargaF(pg.median) : '—'}, divergensi antar-panggung ${pg.divergensiPct != null ? pg.divergensiPct.toFixed(2) + '%' : '—'} — satu koin bisa dihapus di satu platform tapi tetap berjalan di lain: keduanya dilaporkan, bukan disembunyikan`);
  }
  srcNilai = Math.min(100, srcNilai * 6);
  komponen[5] = {
    kunci: 'SRC', nama: 'Sumber Langka (jalur terang & gelap terlacak)', nilai: srcNilai, bobot: 0.05,
    dasar: 'BUKTI', bukti: srcBukti,
    buas: 'Informasi langka diperoleh dengan gigih — jalur gelap pun dilacak, karena tab ini ada untuk melindungi hidupmu.',
  };

  // ============================================================
  // ---- MESIN ARAH (radar-roso-v2, hukum 37) — JAWABAN KEPASTIAN ----
  // Pemilik: "harusnya bisa dihitung, bisa diformulakan, bisa terdeteksi
  // arus dibawa kemana — dinaikan atau diturunkan — beda teknik, berdasar
  // kenyataan aksi likuidasi TERENCANA." Teknik: KAMI TIDAK MEMBACA HARGA
  // MEMBACA BAHAN BAKAR — delapan sub-sinyal likuidasi, bukan satu pun
  // indikator TA (tanpa RSI/MACD/MA). SKOR = DORONG − SERET diputus, dan
  // radar TIDAK PERNAH MENOLAK MENJAWAB (jawaban lemah pun dijawab, dilabel).
  // ============================================================
  const hh = h; // harga kini (null hanya saat buta candle)
  const dalam = 0.06; // lapisan magnet ≤6% dari harga — zona serok terdekat
  const lapisAtas = !butaCandle
    ? sweepsAll.filter((e) => {
        const c = candles.find((x) => x.t === e.t);
        return e.arah === 'ATAS' && c != null && hh != null && c.h > hh && (c.h - hh) / hh <= dalam;
      })
    : [];
  const lapisBawah = !butaCandle
    ? sweepsAll.filter((e) => {
        const c = candles.find((x) => x.t === e.t);
        return e.arah === 'BAWAH' && c != null && hh != null && c.l < hh && (hh - c.l) / hh <= dalam;
      })
    : [];

  // 8 sub-sinyal 0..1 — tiap satu dilabel BUKTI/ASUMSI
  const fuelAhead = clamp01(1 - Math.exp(-0.5 * lapisAtas.length)) * (0.6 + 0.4 * (magnet ?? 0.5));
  const fuelAheadDasar: DasarRoso = lapisAtas.length > 0 ? 'BUKTI' : 'ASUMSI';
  const fuelBelow = clamp01(1 - Math.exp(-0.5 * lapisBawah.length));
  const fuelBelowDasar: DasarRoso = lapisBawah.length > 0 ? 'BUKTI' : 'ASUMSI';
  const holdWall = clamp01(supplyTahanPct / 25);
  const holdWallDasar: DasarRoso = tahan.length > 0 ? 'BUKTI' : 'ASUMSI';
  const absorpsiSinyal = clamp01(nAbsorb / 12);
  const bait = frvNilai / 100;
  const total14r = nAtas14 + nBawah14;
  const panenAktif = total14r > 0 ? nBawah14 / total14r : 0.5;
  const panenDasar: DasarRoso = total14r > 0 ? 'BUKTI' : 'ASUMSI';
  let trappedLong = 0.5; let trappedDasar: DasarRoso = 'ASUMSI';
  const trappedBukti: string[] = [];
  if (deriv?.lsrBuy != null && deriv?.lsrSell != null) {
    trappedLong = clamp01((deriv.lsrBuy - 50) / 30);
    if (deriv.fundingKini != null && deriv.fundingKini > 0) trappedLong = clamp01(trappedLong * 0.8 + 0.2);
    trappedDasar = 'BUKTI';
    trappedBukti.push(`ritel ${deriv.lsrBuy.toFixed(1)}% long — ${trappedLong > 0.6 ? 'kerumunan long gemuk = bahan panen' : 'kerumunan long normal'}`);
    if (deriv.fundingKini != null) trappedBukti.push(`funding ${(deriv.fundingKini * 100).toFixed(4)}% ${deriv.fundingKini > 0 ? 'positif — long membayar = rapuh saat diseret' : 'negatif — long sudah diserang'}`);
  }
  // tekanan jual 24j: rasio volume bearish dari 24 candle terakhir (BUKTI candle)
  let tekananJual = 0.5; let tekananDasar: DasarRoso = 'ASUMSI';
  let tekananBukti = 'candle tak terbaca — netral dilabel ASUMSI';
  if (!butaCandle) {
    const c24 = candles.slice(-24);
    const volTotal = c24.reduce((s, c) => s + c.v, 0);
    const volJual = c24.reduce((s, c) => s + (c.c < c.o ? c.v : 0), 0);
    tekananJual = volTotal > 0 ? volJual / volTotal : 0.5;
    tekananDasar = 'BUKTI';
    tekananJual > 0.55
      ? (tekananBukti = `volume 24j terakhir ${(tekananJual * 100).toFixed(0)}% di candle turun — tekanan jual nyata (BUKTI candle)`)
      : tekananJual < 0.45
        ? (tekananBukti = `volume 24j terakhir ${((1 - tekananJual) * 100).toFixed(0)}% di candle naik — tekanan beli menang (BUKTI candle)`)
        : (tekananBukti = `volume 24j seimbang ${(tekananJual * 100).toFixed(0)}/100 jual — arus tenang (BUKTI candle)`);
  }

  // ARUS_AKUM / ARUS_DISTRIB (v5, hukum 43) — ledger hidup masuk timbangan:
  //   laju net % supply PER HARI dari riwayat-saldo.jsonl; ±0.5%/hari = ambang
  //   rezim MASSAL (sama dgn otak dompet-arus); puntiran (melepas bertahap)
  //   menambah 0.2 ke sisi SERET. Belum terpantau → netral 0.5 dilabel ASUMSI.
  const rezimPerHari = arusAda && arusRaw?.rezim24j ? arusRaw.rezim24j.perHari : null;
  const arusAkum = rezimPerHari != null ? clamp01(Math.max(0, rezimPerHari) / 0.5) : null;
  const arusAkumDasar: DasarRoso = arusAkum != null && arusRaw?.garisWaktu.length ? (arusRaw!.garisWaktu.length >= 4 ? 'BUKTI' : 'CAMPURAN') : 'ASUMSI';
  const arusDistrib = rezimPerHari != null
    ? clamp01(Math.max(0, -rezimPerHari) / 0.5) * 0.8 + (puntiranArus.length > 0 ? 0.2 : 0)
    : null;
  const arusDistribDasar: DasarRoso = arusDistrib != null && arusRaw?.garisWaktu.length ? (arusRaw!.garisWaktu.length >= 4 ? 'BUKTI' : 'CAMPURAN') : 'ASUMSI';
  const arusAkumBukti = rezimPerHari != null && arusRaw
    ? `ledger arus: net ${arusRaw.rezim24j.netPctSupply != null ? arusRaw.rezim24j.netPctSupply.toFixed(3) + '% supply' : '—'} dijendela ${arusRaw.rezim24j.jendela} = ${rezimPerHari >= 0 ? '+' : ''}${rezimPerHari.toFixed(3)}%/hari → ${rezimPerHari >= 0.5 ? 'AKUMULASI MASSAL terbaca — kekuatan sejati mengumpulkan' : rezimPerHari >= 0.05 ? 'akumulasi lembut terbaca' : 'net tenang di bawah ambang'} (${arusRaw.rezim24j.penuh ? 'jendela penuh' : 'jendela parsial, dilabel'}) · ${bacaanArus.ada ? `${bacaanArus.nNaik} dompet menambah` : '—'}`
    : 'ledger arus belum cukup sampel — netral dilabel ASUMSI, penambang terus merekam';
  const arusDistribBukti = rezimPerHari != null && arusRaw
    ? `ledger arus: laju ${rezimPerHari <= -0.5 ? 'DISTRIBUSI MASSAL' : rezimPerHari <= -0.05 ? 'lepas lembut' : 'net tenang'} (${rezimPerHari.toFixed(3)}%/hari)${puntiranArus.length ? ` · ${puntiranArus.length} dompet puntiran (melepas sedikit demi sedikit, streak ≥3)` : ''} · ${bacaanArus.ada ? `${bacaanArus.nTurun} dompet melepas` : '—'} — ${bacaanArus.ada ? 'pelepasan bertahap kini TERBACA, bukan lagi kabur' : ''}`
    : 'ledger arus belum cukup sampel — netral dilabel ASUMSI';

  const DORONG = 100 * (0.28 * fuelAhead + 0.22 * holdWall + 0.15 * absorpsiSinyal + 0.20 * bait + 0.15 * (arusAkum ?? 0.5));
  const SERET = 100 * (0.30 * fuelBelow + 0.20 * panenAktif + 0.22 * trappedLong + 0.13 * tekananJual + 0.15 * (arusDistrib ?? 0.5));
  const skorArah = DORONG - SERET;

  // keputusan arah — TIDAK PERNAH MENOLAK MENJAWAB
  const arahKode: ArahRoso['arah'] = skorArah >= 10 ? 'DORONG_KE_ATAS' : skorArah <= -10 ? 'SERET_KE_BAWAH' : 'SEIMBANG';
  const kecenderungan = arahKode === 'DORONG_KE_ATAS' ? 'arus DIBAWA KE ATAS'
    : arahKode === 'SERET_KE_BAWAH' ? 'arus DISERET KE BAWAH'
      : skorArah >= 0 ? 'seimbang, condong naik tipis' : 'seimbang, condong turun tipis';

  const nBu = [fuelAheadDasar, fuelBelowDasar, holdWallDasar, absorpsiSinyal >= 0.05 ? 'BUKTI' : 'ASUMSI', bait >= 0 && frvDasar === 'BUKTI' ? 'BUKTI' : 'ASUMSI', panenDasar, trappedDasar, tekananDasar, arusAkumDasar, arusDistribDasar].filter((x) => x === 'BUKTI').length;
  const aktif = nBu / 10;
  const keyakinan = clamp(Math.round(45 * (Math.abs(skorArah) / 100) + 55 * aktif), 5, 95);
  const keyakinanLevel: ArahRoso['keyakinanLevel'] = keyakinan >= 70 ? 'PASTI_TERUKUR' : keyakinan >= 40 ? 'TERUKUR' : 'LEMAH_TETAP_DIJAWAB';

  // zona tujuan: dari klaster magnet NYATA (BUKTI candle), fallback ambang (ASUMSI)
  let zonaBawah: number, zonaAtas: number, zonaMagnet: string, zonaDasar: DasarRoso;
  const titikAtas = lapisAtas.map((e) => { const c = candles.find((x) => x.t === e.t); return c ? c.h : 0; }).filter((x) => x > 0);
  const titikBawah = lapisBawah.map((e) => { const c = candles.find((x) => x.t === e.t); return c ? c.l : 0; }).filter((x) => x > 0);
  if (arahKode === 'DORONG_KE_ATAS' && hh != null && titikAtas.length > 0) {
    zonaAtas = pct(titikAtas, 0.75); zonaBawah = Math.min(hh, pct(titikAtas, 0.5));
    zonaMagnet = `${titikAtas.length} klaster likuidasi short terukur ≤6% di atas harga — klaster di $${hargaF(pct(titikAtas, 0.5))}${titikAtas.length > 1 ? ` sampai $${hargaF(zonaAtas)}` : ''}, zona serok $${hargaF(zonaBawah)}–$${hargaF(zonaAtas)}: harga DIBAWA ke tempat bahan bakar paling gemuk`; zonaDasar = 'BUKTI';
  } else if (arahKode === 'SERET_KE_BAWAH' && hh != null && titikBawah.length > 0) {
    zonaAtas = Math.max(hh, pct(titikBawah, 0.5)); zonaBawah = pct(titikBawah, 0.25);
    zonaMagnet = `${titikBawah.length} klaster panen long terukur ≤6% di bawah harga — klaster di $${hargaF(pct(titikBawah, 0.5))}, zona panen $${hargaF(zonaBawah)}–$${hargaF(zonaAtas)}: harga DISERET ke darah panik paling banyak`; zonaDasar = 'BUKTI';
  } else if (hh != null && (titikAtas.length > 0 || titikBawah.length > 0)) {
    const a = titikAtas.length ? pct(titikAtas, 0.5) : hh * (1 + zz / 100);
    const b = titikBawah.length ? pct(titikBawah, 0.5) : hh * (1 - zz / 100);
    zonaAtas = Math.max(a, b); zonaBawah = Math.min(a, b);
    zonaMagnet = `arus terkunci dua sisi — magnet atas ${titikAtas.length} klaster, magnet bawah ${titikBawah.length} klaster: sisinya didefinisikan $${hargaF(zonaBawah)}–$${hargaF(zonaAtas)}`;
    zonaDasar = titikAtas.length > 0 && titikBawah.length > 0 ? 'BUKTI' : 'CAMPURAN';
  } else {
    zonaBawah = hh != null ? hh * (1 - zz / 100) : 0; zonaAtas = hh != null ? hh * (1 + zz / 100) : 0;
    zonaMagnet = 'belum ada klaster terukur — zona dari ambang wick kalibrasi sendiri (ASUMSI, dilabel jujur)';
    zonaDasar = 'ASUMSI';
  }

  // jam kritis: histogram jam UTC korban agenda (BUKTI kejadian nyata)
  const perJam = new Map<number, number>();
  for (const e of sweepsAll) {
    const j = new Date(e.t).getUTCHours();
    perJam.set(j, (perJam.get(j) ?? 0) + 1);
  }
  const jamKritis = [...perJam.entries()].sort((a, b) => b[1] - a[1]).slice(0, 2)
    .map(([j, n]) => ({ jamUTC: j, teks: `${String(j).padStart(2, '0')}:00 UTC terbukti ${n}× menjadi jam ignisi likuidasi (BUKTI ${n} kejadian) — ${hh != null ? 'jaga mata di jam ini' : ''}` }));
  if (jamKritis.length === 0) jamKritis.push({ jamUTC: -1, teks: 'belum cukup korban untuk membaca jam ignisi — radar mencatat per jam mulai detik ini; yang belum terukur tidak dikarang' });

  // jalur hari ini: skenario ber-tahap dengan saklar gagal (kalau gagal = bukan agenda ini)
  const pemulihanMed = lapisAtas.length ? med(lapisAtas.map((e) => e.pemulihanJam ?? 3)) : null;
  const etaTeks = arahKode === 'DORONG_KE_ATAS'
    ? `ETA magnet: korban historis di klaster ini ditelan rata ${pemulihanMed ?? '—'} jam sejak sentuh — sentuh zona bawah = jam pertama ignisi`
    : arahKode === 'SERET_KE_BAWAH'
      ? `ETA panen: korban historis dikembalikan rata ${med(lapisBawah.map((e) => e.pemulihanJam ?? 3)) || '—'} jam sejak diseret — sentuh zona atas = jendela pungut darah`
      : 'ETA: dua sisi sama kuat — yang paling dulu menyala menentukan; radar mengukur siapa duluan';
  const jalan: ArahRoso['jalan'] = arahKode === 'DORONG_KE_ATAS'
    ? [
        { langkah: `BAHAN BAKAR TERPASANG — ${lapisAtas.length} klaster likuidasi short menunggu di $${hargaF(zonaBawah)}–$${hargaF(zonaAtas)}; OI ${deriv?.oiDelta7dPct != null ? (deriv.oiDelta7dPct >= 0 ? '+' : '') + deriv.oiDelta7dPct.toFixed(1) + '%' : '—'} = munisi terpasang`, jika: 'harga mulai menempel zona bawah magnet', gagalJika: 'harga menolak jauh sebelum zona dan volume kering — agenda belum matang, jangan buru-buru ikut' },
        { langkah: 'IGNISI — short dipaksa membeli saat harga menyentuh klaster: likuidasi mereka = bensin pemanjangan (tesis FAKE LIQUIDATION AGENDA)', jika: 'wick atas menembus zona dan tanah dipertahankan ≤3 jam', gagalJika: 'harga tenggelam di bawah zona bawah dan tidak kembali ≥60% dalam 3 jam — bukan agenda naik; panen long sedang berjalan, jangan makan umpan' },
        { langkah: `PEMANJANGAN — dompet tahan menguasai ${supplyTahanPct.toFixed(1)}% supply dan TIDAK menjual: udara di atas tipis, arus meluncur ke $${hargaF(zonaAtas)} tanpa dinding`, jika: 'TTM live menyala + volume mengembang + absorpsi masih diam', gagalJika: 'dompet tahan besar mulai transfer keluar (distribusi paus) = serok dimulai; arah berbalik, lari dulu' },
        { langkah: `PUNCAK MAGNET — $${hargaF(zonaAtas)} = tempat likuidasi paling gemuk: mereka yang dimakan di sana adalah korban TERAKHIR agenda; setelah magnet termakan, tenaga habis`, jika: 'harga menyentuh p75 zona + OI mulai turun = bahan bakar sudah dibakar', gagalJika: 'OI malah MELEDAK naik saat harga naik = bahan bakar baru ditambahkan — agenda berlanjut, jangan jual dulu' },
      ]
    : arahKode === 'SERET_KE_BAWAH'
      ? [
          { langkah: `DARAH DITARIK — ${lapisBawah.length} klaster panen long menunggu di $${hargaF(zonaBawah)}–$${hargaF(zonaAtas)}; kerumunan long ${trappedLong > 0.6 ? 'GEMUK dan rapuh' : 'terukur'} = korban sudah di gedung`, jika: 'harga mulai diseret ke bawah zona atas magnet', gagalJika: 'harga menolak turun dan volume kering — panen belum tumbang, jangan short serampangan' },
          { langkah: 'PANEN — long dipaksa menjual saat harga diseret melewati klaster: darah panik = harga beli pemegang tua', jika: 'wick bawah diseret lalu dikembalikan ≥60% dalam 3 jam (pola historis)', gagalJika: 'harga tenggelam dan TIDAK dikembalikan — bukan panen; ini pembongkaran sejati, keluar dulu' },
          { langkah: `SEROK — setelah darah dipungut, arus dibawa naik lagi: dompet serok ${tahan.length} dompet (${supplyTahanPct.toFixed(1)}% supply) menunggu jendela ini`, jika: 'rebound dari zona bawah + absorpsi menyala', gagalJika: 'rebound tanpa volume dan tanpa absorpsi = umpan; magnet bawah berikutnya lebih dalam' },
          { langkah: `LANTAI MAGNET — $${hargaF(zonaBawah)} = darah panik paling banyak; di sanalah pemegang tua kembali menampung`, jika: 'harga menyentuh p25 zona dan OI turun', gagalJika: 'OI naik saat harga turun = korban baru ditambah — jatuh berlanjut, jangan tangkap pisau' },
        ]
      : [
          { langkah: `ARUS TERKUNCI DUA SISI — magnet atas $${hargaF(zonaAtas)} dan magnet bawah $${hargaF(zonaBawah)} sama-sama hidup; siapa dulu menyala menentukan hari ini`, jika: 'harga keluar dari sisi bawah zona dengan volume', gagalJika: 'harga berputar di tengah dengan volume kering — pasar menunggu korek, kamu juga menunggu' },
          { langkah: 'TES DUA SISI — biasanya satu sisi dipancing dulu (panen bawah kecil) SEBELUM agenda utama dijalankan ke sisi lain (pola SAPU-LALU-LARI)', jika: 'sweep bawah kecil dikembalikan cepat ≥60%', gagalJika: 'kedua sisi disentuh beruntun tanpa pemulihan = pasar gagal menemukan pemegang; siap lari' },
          { langkah: `ARAH UTAMA — setelah umpan, arus bergerak ke sisi dengan bahan bakar lebih gemuk: ${DORONG >= SERET ? `DORONG ${DORONG.toFixed(0)} vs SERET ${SERET.toFixed(0)} = condong naik` : `SERET ${SERET.toFixed(0)} vs DORONG ${DORONG.toFixed(0)} = condong turun`}`, jika: 'sisi condong mulai menyerap tanpa menggeser harga (absorpsi)', gagalJika: 'sisi condong TIDAK menyala setelah umpan — dua-duanya jebakan, diam lebih bijak daripada makan umpan kedua' },
        ];

  const arahSub: ArahRoso['sub'] = [
    { kunci: 'FUEL_AHEAD', nama: 'Bahan bakar di atas (klaster likuidasi short ≤6%)', sisi: 'DORONG', bobot: 0.30, nilai: fuelAhead * 100, dasar: fuelAheadDasar, bukti: lapisAtas.length > 0 ? `${lapisAtas.length} klaster terukur di atas harga; ${Math.round((magnet ?? 0) * 100)}% dari sweep 14h ≤6% di atas harga kini — magnet hidup (BUKTI candle)` : 'tidak ada klaster ≤6% — netral dilabel ASUMSI; magnet bisa jauh di atas' },
    { kunci: 'HOLD_WALL', nama: 'Dinding hold (dompet tahan, tak jual saat naik)', sisi: 'DORONG', bobot: 0.25, nilai: holdWall * 100, dasar: tahan.length > 0 ? 'BUKTI' : 'ASUMSI', bukti: `${tahan.length} dompet tahan-saat-naik menguasai ${supplyTahanPct.toFixed(2)}% supply — jual di atas mereka hampir tidak ada; 25% supply = dinding penuh (BUKTI dompet-hold on-chain)` },
    { kunci: 'ABSORPSI', nama: 'Penyerap diam (volume besar, harga tak geser)', sisi: 'DORONG', bobot: 0.20, nilai: absorpsiSinyal * 100, dasar: butaCandle ? 'ASUMSI' : 'BUKTI', bukti: `${nAbsorb} kandel absorpsi 14 hari — tangan besar menampung tanpa angkat harga; 12 kandel = dinding penuh (BUKTI candle)` },
    { kunci: 'BAIT', nama: 'Umpan terpasang (katup funding + skew short)', sisi: 'DORONG', bobot: 0.25, nilai: bait, dasar: frvDasar, bukti: frvBukti.join(' · ') || 'venue derivatif menolak — ASUMSI netral' },
    { kunci: 'FUEL_BELOW', nama: 'Bahan bakar di bawah (klaster panen long ≤6%)', sisi: 'SERET', bobot: 0.35, nilai: fuelBelow * 100, dasar: fuelBelowDasar, bukti: lapisBawah.length > 0 ? `${lapisBawah.length} klaster panen terukur di bawah harga — darah panik ditarik ke sana (BUKTI candle)` : 'tidak ada klaster panen ≤6% — netral dilabel ASUMSI' },
    { kunci: 'PANEN', nama: 'Kerancakan panen (14 hari long dipanen)', sisi: 'SERET', bobot: 0.25, nilai: panenAktif * 100, dasar: panenDasar, bukti: total14r > 0 ? `${nBawah14}/${total14r} kejadian 14 hari adalah panen bawah (${Math.round(panenAktif * 100)}%) — ${panenAktif > 0.5 ? 'panen lebih sering dari ignisi atas' : 'ignisi atas lebih sering'}` : 'belum ada kejadian 14 hari — netral ASUMSI' },
    { kunci: 'TRAPPED_LONG', nama: 'Kerumunan long terjebak (korban siap panen)', sisi: 'SERET', bobot: 0.25, nilai: trappedLong * 100, dasar: trappedDasar, bukti: trappedBukti.join(' · ') || 'LSR tak terbaca — netral dilabel ASUMSI' },
    { kunci: 'TEKANAN_JUAL', nama: 'Tekanan jual 24 jam (arah volume candle)', sisi: 'SERET', bobot: 0.13, nilai: tekananJual * 100, dasar: tekananDasar, bukti: tekananBukti },
    { kunci: 'ARUS_AKUM', nama: 'Ledger arus: dompet besar MENAMBAH (net akumulasi/hari)', sisi: 'DORONG', bobot: 0.15, nilai: (arusAkum ?? 0.5) * 100, dasar: arusAkumDasar, bukti: arusAkumBukti },
    { kunci: 'ARUS_DISTRIB', nama: 'Ledger arus: dompet besar MELEPAS (net distribusi + puntiran)', sisi: 'SERET', bobot: 0.15, nilai: (arusDistrib ?? 0.5) * 100, dasar: arusDistribDasar, bukti: arusDistribBukti },
  ];

  const formulaTeksArah = 'DORONG = 0.28·fuelAhead + 0.22·holdWall + 0.15·absorpsi + 0.20·bait + 0.15·arusAkum; SERET = 0.30·fuelBelow + 0.20·panenAktif + 0.22·trappedLong + 0.13·tekananJual + 0.15·arusDistrib; SKOR = DORONG − SERET (−100..+100); arah diputus dari SKOR (≥+10 naik, ≤−10 turun); keyakinan = 45×|SKOR|/100 + 55×(sinyal BUKTI/10) — sepuluh sub-sinyal semuanya bisa dihitung ulang dari candle venue + funding/OI/LSR Bybit + dompet-hold on-chain + ledger riwayat-saldo.jsonl (v5: dua sinyal arus — siapa menambah, siapa melepas bertahap — kini MASUK timbangan, bukan lagi kabur). NOL indikator TA harga: teknik ini berbeda karena membaca BAHAN BAKAR LIKUIDASI, bukan bentuk harga.';

  const vonisArah = arahKode === 'DORONG_KE_ATAS'
    ? `JAWABAN HARI INI: arus DIBAWA KE ATAS (SKOR ${skorArah >= 0 ? '+' : ''}${skorArah.toFixed(0)} = DORONG ${DORONG.toFixed(0)} vs SERET ${SERET.toFixed(0)}) · keyakinan ${keyakinan}% ${keyakinanLevel === 'PASTI_TERUKUR' ? '(PASTI TERUKUR)' : keyakinanLevel === 'TERUKUR' ? '(TERUKUR)' : '(LEMAH — tetap dijawab)'}. Tujuan: $${hargaF(zonaBawah)}–$${hargaF(zonaAtas)}. ${zonaMagnet}. ${etaTeks}. Ini bukan dugaan: ${lapisAtas.length} klaster likuidasi short + ${tahan.length} dompet tahan ${supplyTahanPct.toFixed(1)}% supply + absorpsi ${nAbsorb} kandel — arus dinaikkan MENUJU bahan bakarnya, sesuai tesis likuidasi terencana.`
    : arahKode === 'SERET_KE_BAWAH'
      ? `JAWABAN HARI INI: arus DISERET KE BAWAH (SKOR ${skorArah.toFixed(0)} = DORONG ${DORONG.toFixed(0)} vs SERET ${SERET.toFixed(0)}) · keyakinan ${keyakinan}% ${keyakinanLevel === 'PASTI_TERUKUR' ? '(PASTI TERUKUR)' : keyakinanLevel === 'TERUKUR' ? '(TERUKUR)' : '(LEMAH — tetap dijawab)'}. Tujuan: $${hargaF(zonaBawah)}–$${hargaF(zonaAtas)}. ${zonaMagnet}. ${etaTeks}. Ini bukan dugaan: ${lapisBawah.length} klaster panen long + kerumunan long ${Math.round(trappedLong * 100)}/100 + tekanan jual ${Math.round(tekananJual * 100)}/100 — arus diseret MENUJU darah paniknya, lalu (historis) dibawa naik lagi setelah darah dipungut.`
      : `JAWABAN HARI INI: arus TERKUNCI DUA SISI (SKOR ${skorArah >= 0 ? '+' : ''}${skorArah.toFixed(0)} = DORONG ${DORONG.toFixed(0)} vs SERET ${SERET.toFixed(0)}) · keyakinan ${keyakinan}% (LEMAH — tetap dijawab, tidak menolak). Rentang: $${hargaF(zonaBawah)}–$${hargaF(zonaAtas)}. ${zonaMagnet}. ${kecenderungan}. Sisi yang menyala DULU dengan volume adalah arah hari ini — radar mengukur siapa duluan, dan jam kritis di bawah adalah jendela paling mungkin.`;
  // ============================================================
  // ---- MESIN DALANG (radar-roso-v3, hukum 39) — KITA YANG ATUR ----
  // 1) TARGET LEPAS tiap dompet hold (lepas di berapa — jawab angkanya)
  // 2) TARGET SEROK (mereka mengisi lagi di berapa)
  // 3) DETEKTOR GOLONGAN SHORT: bait (golongan kita) vs murni-untung
  // 4) DUA SENJATA: SERET-SHORT (naik) & TEKAN-LONG (turun) — statusnya
  // 5) PAPAN BACAAN: pemicu bukan menunggu — kita MEMBACA, kita pelakunya
  // ============================================================
  const nodeV = butaCandle ? [] : simpulVolume(candles.slice(-720), 32);
  const nodeAtas = hh != null ? nodeV.filter((n) => n.p > hh) : [];
  const nodeBawah = hh != null ? nodeV.filter((n) => n.p < hh) : [];
  const wAtas = nodeAtas.reduce((s, n) => s + n.v, 0);
  const wBawah = nodeBawah.reduce((s, n) => s + n.v, 0);
  // rak pengisian: kumulasi volume DI BAWAH harga sampai 50% — tempat dompet tua mengisi lagi
  let pengisian: number | null = null;
  if (wBawah > 0) { let acc = 0; for (const n of nodeBawah) { acc += n.v; if (acc >= wBawah * 0.5) { pengisian = n.p; break; } } }
  // rak overhead DI ATAS harga: kumulasi volume sampai q — q kecil = rak pertama
  // (harga masuk = mulai dilepas), q besar = rak terakhir (lepas penuh; setelah
  // rak ini termakan, supply overhead habis dan harga berjalan bebas)
  const rakAtas = (q: number): number | null => {
    if (wAtas <= 0) return null;
    let acc = 0;
    for (const n of nodeAtas) { acc += n.v; if (acc >= wAtas * q) return n.p; }
    return nodeAtas[nodeAtas.length - 1].p;
  };
  const rakAwal = rakAtas(0.25);
  const rakAkhir = rakAtas(0.80);
  const multipl = butaCandle ? null : multiplSerok(candles, sweepsAll);
  const magnetGemuk = titikAtas.length ? pct(titikAtas, 0.85) : null;

  // ---- 1) TARGET LEPAS per dompet — jawab "lepas di berapa" dengan angka ----
  const targetLepas: TargetLepasDompet[] = [...tahan, ...akum]
    .sort((a, b) => (b.pctSupply ?? 0) - (a.pctSupply ?? 0))
    .slice(0, 8)
    .map((w) => {
      const cost = w.avgBuy ?? null;
      const A = rakAkhir;                                                    // 0.50 lepas penuh di rak akhir overhead
      const B = cost != null && multipl != null ? cost * multipl : null;     // 0.20 ambisi serok (cost × kebiasaan naik)
      const C = magnetGemuk;                                                 // 0.30 magnet gemuk (bensin likuidasi)
      const bagian: { n: number; b: number; s: string; ok: boolean }[] = [
        { n: A ?? 0, b: 0.50, s: `0.50·rak akhir overhead ${A != null ? `$${hargaF(A)}` : '—'} (BUKTI volume 30 hari)`, ok: A != null },
        { n: B ?? 0, b: 0.20, s: `0.20·ambisi cost ${cost != null ? `$${hargaF(cost)}` : '—'} × multipl serok ${multipl != null ? multipl.toFixed(2) + '×' : '—'} (BUKTI median kejadian 240 jam)`, ok: B != null },
        { n: C ?? 0, b: 0.30, s: `0.30·magnet gemuk ${C != null ? `$${hargaF(C)}` : '—'} (BUKTI klaster likuidasi)`, ok: C != null },
      ];
      const totB = bagian.filter((x) => x.ok).reduce((s, x) => s + x.b, 0);
      const targetRaw = totB > 0 ? bagian.filter((x) => x.ok).reduce((s, x) => s + x.n * x.b, 0) / totB : null;
      // LANTAI JANGKAR (BUKTI perilaku): mereka MASIH MEMEGANG di harga kini —
      // terbukti tidak melepas di bawah jangkar (harga kini/cost) → target dibatasi
      const jangkar = Math.max(hh ?? 0, cost ?? 0);
      const target = targetRaw != null && jangkar > 0 ? Math.max(targetRaw, jangkar) : targetRaw;
      const dilantai = targetRaw != null && target != null && target > targetRaw;
      // mulai lepas: harga masuk rak overhead PERTAMA (BUKTI volume), tak pernah di bawah jangkar
      const dari = target != null && jangkar > 0
        ? Math.max(jangkar, Math.min(rakAwal ?? target, target))
        : target != null ? target * 0.93 : null;
      const jarak = target != null && hh != null ? ((target - hh) / hh) * 100 : null;
      const dasar = dasarDari([A != null ? 'BUKTI' : null, B != null ? 'BUKTI' : null, C != null ? 'BUKTI' : null]);
      return {
        alamatPendek: w.alamatPendek ?? `${w.alamat.slice(0, 8)}…${w.alamat.slice(-6)}`,
        label: w.label, sikap: tahan.includes(w) ? 'TAHAN-SAAT-NAIK' : 'AKUMULASI-DIAM',
        holding: w.holding, pctSupply: w.pctSupply, costBasis: cost,
        targetLepasDari: dari, targetLepasKe: target, jarakPct: jarak,
        dasar,
        rantaian: target != null
          ? `${bagian.filter((x) => x.ok).map((x) => x.s).join(' + ')}${dilantai ? ' [dilantai jangkar — BUKTI perilaku: masih dipegang, tak dilepas di bawah]' : ''} → mulai melepas saat masuk rak overhead pertama $${hargaF(dari ?? target)}, penuh di $${hargaF(target)}`
          : 'candle & cost basis tidak terbaca — target tak dikarang (hukum 28)',
      };
    });
  const lpUtama = targetLepas.filter((x) => x.targetLepasKe != null);
  const wSup = lpUtama.reduce((s, x) => s + (x.pctSupply ?? 0), 0);
  const lepasUtama = wSup > 0
    ? lpUtama.reduce((s, x) => s + (x.targetLepasKe ?? 0) * (x.pctSupply ?? 0), 0) / wSup
    : lpUtama.length ? med(lpUtama.map((x) => x.targetLepasKe ?? 0)) : null;

  // ---- 2) TARGET SEROK — tempat dompet tua MENGISI LAGI ----
  const s1S = titikBawah.length ? pct(titikBawah, 0.25) : null;
  const s2S = pengisian;
  const avgBuys = [...tahan, ...akum].map((w) => w.avgBuy ?? 0).filter((x) => x > 0);
  const s3S = avgBuys.length ? Math.min(...avgBuys) : null;
  const bagS: { n: number; b: number; ok: boolean; s: string }[] = [
    { n: s1S ?? 0, b: 0.45, ok: s1S != null, s: `0.45·klaster panen p25 ${s1S != null ? `$${hargaF(s1S)}` : '—'} (BUKTI candle ≤6% di bawah)` },
    { n: s2S ?? 0, b: 0.30, ok: s2S != null, s: `0.30·rak pengisian terberat ${s2S != null ? `$${hargaF(s2S)}` : '—'} (BUKTI volume 30 hari)` },
    { n: s3S ?? 0, b: 0.25, ok: s3S != null, s: `0.25·cost basis terendah serok ${s3S != null ? `$${hargaF(s3S)}` : '—'} (BUKTI on-chain)` },
  ];
  const totS = bagS.filter((x) => x.ok).reduce((s, x) => s + x.b, 0);
  const titikS = totS > 0 ? bagS.filter((x) => x.ok).reduce((s, x) => s + x.n * x.b, 0) / totS : null;
  const sebarS = titikS != null ? clamp(zz / 100, 0.015, 0.08) : 0;
  const targetSerok: TargetSerokZona | null = titikS != null
    ? {
        dari: titikS * (1 - sebarS), ke: titikS * (1 + sebarS),
        dasar: dasarDari([s1S != null ? 'BUKTI' : null, s2S != null ? 'BUKTI' : null, s3S != null ? 'BUKTI' : null]),
        rantaian: `${bagS.filter((x) => x.ok).map((x) => x.s).join(' + ')} → dompet tua MENGISI LAGI di $${hargaF(titikS * (1 - sebarS))}–$${hargaF(titikS * (1 + sebarS))}: di sanalah KITA tahu mereka berdiri, bukan menebak`,
      }
    : null;

  // ---- 3) DETEKTOR GOLONGAN SHORT: bait (golongan kita) vs murni-untung ----
  const atasAll = sweepsAll.filter((e) => e.arah === 'ATAS');
  const medPulihAtas = atasAll.length ? med(atasAll.map((e) => e.pemulihanJam ?? 3)) : null;
  const oiD = deriv?.oiDelta7dPct ?? null;
  const fK = deriv?.fundingKini ?? null;
  const hargaDelta7d = !butaCandle && candles.length >= 169
    ? ((candles[candles.length - 1].c - candles[candles.length - 169].c) / candles[candles.length - 169].c) * 100
    : null;
  // BAIT = munisi disengaja: ditumpuk saat harga lemah, dijaga, ditelan kilat
  const pulihKilat = medPulihAtas == null ? 0.5 : medPulihAtas <= 2 ? 1 : medPulihAtas <= 3 ? 0.6 : 0.15;
  const oiTahan = oiD != null && hargaDelta7d != null ? (oiD > 0 && hargaDelta7d <= 0 ? 1 : oiD > 0 ? 0.55 : 0.15) : 0.5;
  const fundTerkelola = fK == null ? 0.5 : Math.abs(fK) < 0.0006 ? 0.85 : Math.abs(fK) < 0.0015 ? 0.55 : 0.2;
  const magnetPintu = magnet ?? 0.5;
  const lsk = deriv?.lsrBuy != null && deriv?.lsrSell != null ? deriv.lsrSell - deriv.lsrBuy : null;
  const skewRitel = lsk == null ? 0.5 : lsk >= 10 ? 1 : lsk > 0 ? 0.6 : 0.2;
  const BAIT = 100 * (0.25 * pulihKilat + 0.25 * oiTahan + 0.20 * fundTerkelola + 0.15 * magnetPintu + 0.15 * skewRitel);
  // PROFIT = murni untung: buka saat runtuh, tutup saat rebound, tak dijaga
  const fundPanik = fK != null ? clamp01((-fK - 0.0005) / 0.0015) : 0.5;
  const oiLepas = oiD != null ? clamp01(-oiD / 12) : 0.5;
  const pulihLambat = medPulihAtas != null ? clamp01((medPulihAtas - 3) / 5) : 0.5;
  const hargaJatuh = hargaDelta7d != null ? clamp01(-hargaDelta7d / 25) : 0.5;
  const PROFIT = 100 * (0.35 * fundPanik + 0.30 * oiLepas + 0.20 * pulihLambat + 0.15 * hargaJatuh);
  const dominan: GolonganRoso['dominan'] = BAIT >= PROFIT + 8 ? 'BAIT' : PROFIT >= BAIT + 8 ? 'PROFIT' : 'DUA_GOLONGAN';
  const keputusanGolongan = dominan === 'BAIT'
    ? 'golongan KITA menguasai papan: short di atas bukan taruhan menang — itu munisi yang ditumpuk untuk DIMAKAN. seret harga ke klaster, jadikan mereka korban, akumulasi spot sebelum jendela dibuka; short squeeze orang umum tidak perlu diikuti — panggung kita berbeda.'
    : dominan === 'PROFIT'
      ? 'short murni untung sedang kaya di rezim ini — mereka TUTUP posisi saat harga rebound. lepasan mereka justru bensin KITA: akumulasi spot saat mereka pulang, lalu panggung kita sendiri yang disusun. jangan ikut golongan itu — mereka pulang duluan, kita yang tinggal mengatur.'
      : 'dua golongan di panggung sekaligus: bait terkelola dan murni-untung sama kuatnya. KITA membaca mana yang lemah duluan — yang pertama menutup posisi adalah bensin agenda berikutnya.';
  const buasGolongan = dominan === 'BAIT'
    ? 'short squeeze adalah panggung orang umum; golongan KITA sengaja memasang short untuk DILIKUIDASI — dan berani menjadikan short orang lain korban dengan akumulasi spot.'
    : dominan === 'PROFIT'
      ? 'murni-untung pulang sebelum pesta; golongan KITA yang menyalakan pesta — dan menagih bensinnya dari lepasan mereka.'
      : 'dua golongan, satu papan: yang panik duluan, bayar duluan.';
  const golonganSub: GolonganSub[] = [
    { kunci: 'PULIH_KILAT', nama: 'pemulihan kilat (short ditelan ≤2–3 jam)', sisi: 'BAIT', bobot: 0.25, nilai: pulihKilat * 100, dasar: medPulihAtas != null ? 'BUKTI' : 'ASUMSI', bukti: medPulihAtas != null ? `median pemulihan ${medPulihAtas.toFixed(1)} jam dari ${atasAll.length} likuidasi-atas 30 hari — ${pulihKilat >= 0.6 ? 'ditelan SEBELUM korban bisa keluar: penjadwalan terbaca' : 'pemulihan lambat: klaster belum dijadwalkan'}` : 'belum ada kejadian atas terukur — netral dilabel ASUMSI' },
    { kunci: 'OI_TAHAN', nama: 'OI ditumpuk saat harga ditekan (munisi disimpan)', sisi: 'BAIT', bobot: 0.25, nilai: oiTahan * 100, dasar: oiD != null && hargaDelta7d != null ? 'BUKTI' : 'ASUMSI', bukti: oiD != null && hargaDelta7d != null ? `OI ${oiD >= 0 ? '+' : ''}${oiD.toFixed(1)}% sementara harga 7 hari ${hargaDelta7d >= 0 ? '+' : ''}${hargaDelta7d.toFixed(1)}% — ${oiD > 0 && hargaDelta7d <= 0 ? 'posisi DITUMPUK justru saat harga lemah: ciri bait, bukan taruhan' : 'pola campuran: munisi tidak disimpan gigih'}` : 'venue menolak — netral dilabel ASUMSI' },
    { kunci: 'FUND_TERKELOLA', nama: 'funding terkelola (bait dijaga, bukan panik)', sisi: 'BAIT', bobot: 0.20, nilai: fundTerkelola * 100, dasar: fK != null ? 'BUKTI' : 'ASUMSI', bukti: fK != null ? `funding kini ${(fK * 100).toFixed(4)}% — ${Math.abs(fK) < 0.0006 ? 'tenang: short dijaga agar TIDAK tersapu sebelum waktunya' : Math.abs(fK) < 0.0015 ? 'sedang: antara dijaga dan panik' : 'ekstrem: kerumunan panik, bukan bait terkelola'}` : 'funding tak terbaca — ASUMSI netral' },
    { kunci: 'MAGNET_PINTU', nama: 'magnet depan pintu (klaster ≤6% hidup)', sisi: 'BAIT', bobot: 0.15, nilai: magnetPintu * 100, dasar: magnet != null ? 'BUKTI' : 'ASUMSI', bukti: magnet != null ? `${Math.round(magnet * 100)}% likuidasi-atas 14 hari terjadi ≤6% di atas harga kini — korban diundang SEBELUM pintu dibuka` : 'belum ada klaster dekat — ASUMSI netral' },
    { kunci: 'SKEW_RITEL', nama: 'skew ritel menjual (pasukan korban ramai)', sisi: 'BAIT', bobot: 0.15, nilai: skewRitel * 100, dasar: lsk != null ? 'BUKTI' : 'ASUMSI', bukti: lsk != null ? `LSR ritel jual−beli ${lsk.toFixed(1)} poin — ${lsk > 0 ? 'kerumunan condong short/jual: pasukan korban sudah ramai di gedung' : 'kerumunan condong long'}` : 'LSR tak terbaca — ASUMSI netral' },
    { kunci: 'FUND_PANIK', nama: 'funding panik ekstrem (kerumunan tak dijaga)', sisi: 'PROFIT', bobot: 0.35, nilai: fundPanik * 100, dasar: fK != null ? 'BUKTI' : 'ASUMSI', bukti: fK != null ? `funding ${(fK * 100).toFixed(4)}% — ${fK <= -0.0015 ? 'ekstrem negatif: short panik menumpuk TANPA dijaga, ciri murni-untung' : 'tidak panik: tidak ciri golongan untung'}` : 'funding tak terbaca — ASUMSI netral' },
    { kunci: 'OI_LEPAS', nama: 'OI melepas saat harga jalan (tutup ambil untung)', sisi: 'PROFIT', bobot: 0.30, nilai: oiLepas * 100, dasar: oiD != null ? 'BUKTI' : 'ASUMSI', bukti: oiD != null ? `OI 7 hari ${oiD >= 0 ? '+' : ''}${oiD.toFixed(1)}% — ${oiD < 0 ? 'posisi DITUTUP seiring harga jalan: mereka pulang sebelum pesta' : 'posisi bertahan di papan'}` : 'OI tak terbaca — ASUMSI netral' },
    { kunci: 'PULIH_LAMBAT', nama: 'pemulihan lambat (klaster tak dijadwalkan)', sisi: 'PROFIT', bobot: 0.20, nilai: pulihLambat * 100, dasar: medPulihAtas != null ? 'BUKTI' : 'ASUMSI', bukti: medPulihAtas != null ? `median pemulihan ${medPulihAtas.toFixed(1)} jam — ${medPulihAtas > 3 ? 'lama: tidak ada tangan besar menjaga tanah' : 'cepat: tanah dijaga'}` : 'belum ada kejadian terukur — ASUMSI netral' },
    { kunci: 'HARGA_JATUH', nama: 'rezim harga runtuh (momen murni-untung)', sisi: 'PROFIT', bobot: 0.15, nilai: hargaJatuh * 100, dasar: hargaDelta7d != null ? 'BUKTI' : 'ASUMSI', bukti: hargaDelta7d != null ? `harga 7 hari ${hargaDelta7d >= 0 ? '+' : ''}${hargaDelta7d.toFixed(1)}% — ${hargaJatuh > 0.4 ? 'rezim jatuh: short murni untung paling kaya di rezim ini' : 'rezim tidak jatuh: momen untung tidak dominan'}` : 'candle tak terbaca — ASUMSI netral' },
  ];

  // ---- 4) DUA SENJATA DALANG — kedua likuidasi adalah pilihan KITA ----
  const seretShort: SenjataDalang = {
    kode: 'SERET_SHORT',
    nama: 'SENJATA SERET-SHORT — likuidasi short sebagai bensin NAIK',
    tesis: 'KITA akumulasi spot senyap → dorong harga menyentuh klaster short → short TERPAKSA MEMBELI → likuidasi mereka memanjangkan harga tanpa bensin baru. short yang dilihat orang "aman" adalah korban yang KITA undang.',
    status: pemicuHidup && arahKode === 'DORONG_KE_ATAS' ? 'TERBAKAR' : DORONG >= 55 ? 'SIAP_TEMBAK' : 'BAHAN_KURANG',
    bahan: DORONG,
    pemicuHargaDari: hh != null ? zonaBawah : null, pemicuHargaKe: hh != null ? zonaAtas : null,
    mekanisme: [
      { langkah: `AKUMULASI SPOT SENYAP — KITA menampung di bawah sebelum menyala: ${nAbsorb} kandel absorpsi + ${tahan.length} dompet tahan (${supplyTahanPct.toFixed(1)}% supply) adalah jejak tangan di papan`, tanda: 'absorpsi menyala tanpa menggeser harga; dinding hold tak jual' },
      { langkah: `DORONG KE KLASTER — harga diseret menyentuh klaster short di ${titikAtas.length ? `$${hargaF(zonaBawah)}–$${hargaF(zonaAtas)}` : 'zona magnet'}: short "aman" dilihat orang menjadi TERPAKSA MEMBELI, dan paksaan itu bensin`, tanda: 'wick atas menembus klaster + tanah dipertahankan ≤3 jam (pola TTM historis)' },
      { langkah: 'BIARKAN BENSIN MENYALA — likuidasi short memanjangkan harga tanpa KITA tambah bensin baru; di p85 klaster korban TERAKHIR agenda diumumkan, setelah itu tenaga habis', tanda: 'OI turun saat harga naik = munisi dibakar habis' },
    ],
    bukti: [
      `DORONG ${DORONG.toFixed(0)}/100 = 0.30·klaster ${lapisAtas.length} + 0.25·dinding hold ${supplyTahanPct.toFixed(1)}% + 0.20·absorpsi ${nAbsorb} + 0.25·bait ${frvNilai.toFixed(0)}`,
      `${lapisAtas.length} klaster likuidasi short terukur ≤6% di atas harga (BUKTI candle)`,
      deriv?.fundingKini != null ? `funding ${(deriv.fundingKini * 100).toFixed(4)}% — ${deriv.fundingKini < 0 ? 'short membayar long: bait di panggung' : 'long membayar: kerumunan condong long'}` : 'venue derivatif menolak — bahan funding ASUMSI',
    ],
  };
  const tekanLong: SenjataDalang = {
    kode: 'TEKAN_LONG',
    nama: 'SENJATA TEKAN-LONG — likuidasi long sebagai alat TEKAN TURUN',
    tesis: 'KITA berani memasang long terlihat sebagai jangkar penarik kerumunan → harga ditekan menembus klaster long → likuidasi long memaksa jual berantai → darah panik dipungut, panggung dibersihkan untuk agenda berikutnya.',
    status: arahKode === 'SERET_KE_BAWAH' && tekananJual > 0.55 ? 'TERBAKAR' : SERET >= 55 ? 'SIAP_TEMBAK' : 'BAHAN_KURANG',
    bahan: SERET,
    pemicuHargaDari: hh != null ? zonaBawah : null, pemicuHargaKe: hh != null ? zonaAtas : null,
    mekanisme: [
      { langkah: 'JANGKAR LONG KECIL — KITA pasang long terlihat untuk menarik kerumunan ikut long: korban harus sudah di dalam gedung sebelum kebakaran dimulai', tanda: 'funding positif + LSR condong long + klaster long terukur di bawah' },
      { langkah: `TEKAN MENEMBUS — harga diseret melewati klaster long di ${titikBawah.length ? `$${hargaF(zonaBawah)}–$${hargaF(zonaAtas)}` : 'zona panen'}: likuidasi long = jual berantai, harga tertekan oleh bensin korbannya sendiri`, tanda: 'wick bawah dalam + OI turun saat harga jatuh = posisi ditutup paksa' },
      { langkah: 'PUNGUT DARAH, TUTUP PANGGUNG — di dasar klaster darah panik dipungut: dompet tua menampung kembali (pola panen pemulihan ≥60%), lalu panggung dibersihkan untuk agenda berikutnya', tanda: 'rebound ≥60% dalam 3 jam + absorpsi menyala di dasar' },
    ],
    bukti: [
      `SERET ${SERET.toFixed(0)}/100 = 0.35·klaster ${lapisBawah.length} + 0.25·panen ${Math.round(panenAktif * 100)}% + 0.25·trappedLong ${Math.round(trappedLong * 100)} + 0.15·tekananJual ${Math.round(tekananJual * 100)}`,
      `${lapisBawah.length} klaster panen long terukur ≤6% di bawah harga (BUKTI candle)`,
      `${nBawah14}/${nAtas14 + nBawah14} kejadian 14 hari adalah panen bawah — rezim tekan terbaca dari sejarah, bukan perasaan`,
    ],
  };

  // ---- 5) PAPAN BACAAN — pemicu bukan menunggu: kita MEMBACA ----
  const papanBacaan: string[] = [
    `bacaan 1 · munisi — OI ${oiD != null ? (oiD >= 0 ? '+' : '') + oiD.toFixed(1) + '%' : '—'} / funding ${fK != null ? (fK * 100).toFixed(4) + '%' : '—'}: ${BAIT >= PROFIT ? 'bait terkelola di papan, munisi disimpan gigih' : 'kerumunan panik terbaca — lepasan mereka menjadi bensin KITA'}`,
    `bacaan 2 · klaster — ${lapisAtas.length} klaster short ≤6% di atas + ${lapisBawah.length} klaster long ≤6% di bawah; sisi tergemuk: ${titikAtas.length >= titikBawah.length ? 'ATAS' : 'BAWAH'} — KITA membaca gemuknya bahan bakar, bukan menunggu arah datang`,
    `bacaan 3 · jam — ${jamKritis.length > 0 && jamKritis[0].jamUTC >= 0 ? `${String(jamKritis[0].jamUTC).padStart(2, '0')}:00 UTC terbukti jam ignisi terpadat` : 'jam ignisi belum cukup korban untuk dibaca'} — korek digesek oleh tangan, bukan oleh kebetulan`,
    `bacaan 4 · serok — ${tahan.length} dompet tahan + ${akum.length} akumulasi diam mengisi kembali di ${targetSerok ? `$${hargaF(targetSerok.dari)}–$${hargaF(targetSerok.ke)}` : 'zona belum terukur'} dan melepas di ${lepasUtama != null ? `$${hargaF(lepasUtama)}` : '—'}: jadwal KITA, bukan ramalan`,
  ];

  const formulaDalang = 'TARGET LEPAS(dompet) = 0.50·rakAkhirOverhead80% + 0.30·magnetP85 + 0.20·cost×multiplSerokMedian240j (dilantai jangkar — BUKTI perilaku: masih dipegang = tak dilepas di bawah harga kini/cost; mulai lepas = masuk rak overhead pertama 25%); TARGET SEROK = 0.45·panenP25 + 0.30·rakPengisian50% + 0.25·costTerendahSerok ± sebar zz; BAIT = 0.25·pulihKilat + 0.25·oiTahan + 0.20·fundingTerkelola + 0.15·magnetDepanPintu + 0.15·skewRitel; PROFIT = 0.35·fundingPanik + 0.30·oiLepas + 0.20·pulihLambat + 0.15·hargaJatuh; dominan = selisih ≥8 poin; senjata SIAP_TEMBAK saat DORONG/SERET ≥55, TERBAKAR saat pemicu hidup. Semua terhitung dari candle venue + OI/funding/LSR + dompet-hold on-chain — bukan garis TA.';

  const vonisDalang = `KITA YANG ATUR — bukan asal tembak. dua likuidasi adalah pilihan KITA: SERET-SHORT untuk menaikkan (pemicu ${hh != null ? `$${hargaF(zonaBawah)}–$${hargaF(zonaAtas)}` : '—'}) dan TEKAN-LONG untuk menekan turun. papan hari ini: ${arahKode === 'DORONG_KE_ATAS' ? 'senjata SERET-SHORT di depan — short di atas KITA jadikan korban; spot diakumulasi di bawah sebelum pintu dibuka' : arahKode === 'SERET_KE_BAWAH' ? 'senjata TEKAN-LONG di depan — long gemuk di bawah KITA panen; jangkar long dipasang lalu harga ditekan menembus' : 'kedua senjata sama siapnya — sisi yang KITA pilih menyala duluan'}. golongan short: ${dominan === 'BAIT' ? 'BAIT (golongan kita) dominan — munisi siap dimakan' : dominan === 'PROFIT' ? 'murni-untung dominan — lepasan mereka jadi bensin kita' : 'dua golongan di panggung — yang panik duluan bayar duluan'}. dompet hold melepas di ${lepasUtama != null ? `$${hargaF(lepasUtama)}` : '—'} dan mengisi kembali di ${targetSerok ? `$${hargaF(targetSerok.dari)}–$${hargaF(targetSerok.ke)}` : '—'}. status pemicu bukan menunggu: papan DIBACA tiap detik — pelaku pasar adalah KITA, masa kita rabun.`;

  // ============================================================
  // ---- MESIN SIKLUS (radar-roso-v4, hukum 41) — PASCA NAIK, DITURUNKAN ----
  // "SENGAJA DI BUAT ADANYA LIQUIDATION LONG FAKE!" — siklus penuh dibaca
  // dari candle + derivatif + dompet: 6 sinyal berlabel, fase DIPUTUS.
  // ============================================================
  const c336 = butaCandle ? [] : candles.slice(-336);
  const puncak336 = c336.length ? Math.max(...c336.map((c) => c.h)) : null;
  const dasarPra = c336.length >= 48 ? Math.min(...c336.slice(0, Math.floor(c336.length / 2)).map((c) => c.l)) : null;
  const pompaPct = puncak336 != null && dasarPra != null && dasarPra > 0 ? ((puncak336 - dasarPra) / dasarPra) * 100 : null;
  const turunDariPuncak = puncak336 != null && hh != null ? ((puncak336 - hh) / puncak336) * 100 : null;

  // S1 POMPA_TERUKUR (tahap POMPA, w 0.20) — harga sudah direedah dari dasar
  const pompaNilai = pompaPct != null ? clamp01(pompaPct / 20) : 0.5;
  const pompaDasar: DasarRoso = pompaPct != null ? 'BUKTI' : 'ASUMSI';
  // S2 LONG_MASUK_SAAT_NAIK (tahap PUNCAK, w 0.20) — kerumunan dipancing long di puncak
  const longMasukNilai = trappedLong;
  const longMasukDasar = trappedDasar;
  // S3 DITURUNKAN_SETELUH_POMPA (tahap TURUNKAN, w 0.20) — diseret turun dari puncak
  const turunNilai = (turunDariPuncak != null ? clamp01(turunDariPuncak / 15) : 0.5) * 0.7 + tekananJual * 0.3;
  const turunDasar: DasarRoso = dasarDari([turunDariPuncak != null ? 'BUKTI' : null, tekananDasar === 'BUKTI' ? 'BUKTI' : null]);
  // S4 LIKU_LONG_TERUKUR (tahap TURUNKAN, w 0.22) — panen bawah 72 jam + klaster ≤6% + pemulihan kilat
  const batas72 = Date.now() - 72 * 36e5;
  const panen72 = sweepsAll.filter((e) => e.arah === 'BAWAH' && e.t >= batas72);
  const medPulih72 = panen72.length ? med(panen72.map((e) => e.pemulihanJam ?? 3)) : null;
  const likuNilai = clamp01(0.5 * clamp01(panen72.length / 3) + 0.5 * (lapisBawah.length > 0 ? (medPulih72 != null && medPulih72 <= 3 ? 1 : 0.4) : 0.2));
  const likuDasar: DasarRoso = panen72.length > 0 || lapisBawah.length > 0 ? 'BUKTI' : 'ASUMSI';
  // S5 OI_GUGUR_SAAT_JATUH (tahap TURUNKAN, w 0.10) — tutup paksa, bukan jual organik
  const oiPanen = panen72.map((e) => e.oiDeltaPct).filter((x): x is number => x != null);
  const oiGugurNilai = oiPanen.length ? clamp01(-med(oiPanen) / 8) : oiD != null && hargaDelta7d != null && oiD < 0 && hargaDelta7d < 0 ? 0.7 : 0.35;
  const oiGugurDasar: DasarRoso = oiPanen.length ? 'BUKTI' : oiD != null && hargaDelta7d != null ? 'CAMPURAN' : 'ASUMSI';
  // S6 SEROK_MENGINTAI (tahap SEROK, w 0.08) — absorpsi + dinding tahan + LEDGER ARUS
  const serokNilai = arusAkum != null
    ? 0.35 * absorpsiSinyal + 0.35 * clamp01(supplyTahanPct / 25) + 0.30 * arusAkum
    : 0.5 * absorpsiSinyal + 0.5 * clamp01(supplyTahanPct / 25);
  const serokDasar: DasarRoso = dasarDari([butaCandle ? null : 'BUKTI', tahan.length > 0 ? 'BUKTI' : null, arusAkum != null ? 'BUKTI' : null]);

  const sikSub: SiklusSub[] = [
    { kunci: 'POMPA_TERUKUR', nama: 'pompa terukur — harga direedah dari dasar', tahap: 'POMPA', bobot: 0.20, nilai: pompaNilai * 100, dasar: pompaDasar,
      bukti: pompaPct != null ? `puncak 336 jam $${hargaF(puncak336!)} vs dasar sebelumnya $${hargaF(dasarPra!)} = +${pompaPct.toFixed(1)}% (BUKTI candle) — pompa ${pompaPct >= 12 ? 'GEDE: bensin short sudah dibakar di atas' : 'terukur, belum meledak'}` : 'candle tak terbaca — netral dilabel ASUMSI' },
    { kunci: 'LONG_MASUK', nama: 'kerumunan dipancing long saat harga terbang', tahap: 'PUNCAK', bobot: 0.20, nilai: longMasukNilai * 100, dasar: longMasukDasar,
      bukti: trappedBukti.join(' · ') || 'LSR tak terbaca — netral dilabel ASUMSI' },
    { kunci: 'DITURUNKAN', nama: 'harga DITURUNKAN pasca pompa', tahap: 'TURUNKAN', bobot: 0.20, nilai: turunNilai * 100, dasar: turunDasar,
      bukti: turunDariPuncak != null ? `harga kini ${turunDariPuncak >= 0 ? '−' : '+'}${Math.abs(turunDariPuncak).toFixed(1)}% dari puncak $${hargaF(puncak336!)} + tekanan jual 24j ${Math.round(tekananJual * 100)}/100 (BUKTI candle) — ${turunDariPuncak >= 5 ? 'PASCA NAIK KINI DITURUNKAN: fase tuntutan pemilik terbaca' : 'belum jauh dari puncak'}` : 'candle tak terbaca — netral dilabel ASUMSI' },
    { kunci: 'LIKU_LONG', nama: 'likuidasi long terukur — panen bawah + klaster ≤6%', tahap: 'TURUNKAN', bobot: 0.22, nilai: likuNilai * 100, dasar: likuDasar,
      bukti: `${panen72.length} panen bawah 72 jam terakhir${medPulih72 != null ? ` · median pemulihan ${medPulih72.toFixed(1)} jam (${medPulih72 <= 3 ? 'KILAT — tanah dijaga tangan besar' : 'lambat — belum dijadwalkan'})` : ''} · ${lapisBawah.length} klaster panen ≤6% di bawah harga (BUKTI candle) — likuidasi long yang muncul SEKARANG bukan kecelakaan: ia dijadwalkan` },
    { kunci: 'OI_GUGUR', nama: 'OI gugur saat harga jatuh — tutup paksa (bukan jual organik)', tahap: 'TURUNKAN', bobot: 0.10, nilai: oiGugurNilai * 100, dasar: oiGugurDasar,
      bukti: oiPanen.length ? `median OI di sekitar ${oiPanen.length} panen bawah = ${med(oiPanen) >= 0 ? '+' : ''}${med(oiPanen).toFixed(1)}% (BUKTI venue) — ${med(oiPanen) < -3 ? 'posisi DITUTUP PAKSA saat jatuh: likuidasi, bukan keputusan' : 'OI belum gugur berarti'}` : oiD != null && hargaDelta7d != null ? `OI 7d ${oiD >= 0 ? '+' : ''}${oiD.toFixed(1)}% vs harga ${hargaDelta7d >= 0 ? '+' : ''}${hargaDelta7d.toFixed(1)}% — bacaan campuran venue` : 'OI tak terbaca — ASUMSI netral' },
    { kunci: 'SEROK_INTAI', nama: 'serok mengintai — absorpsi + dinding tahan + ledger arus tak goyah', tahap: 'SEROK', bobot: 0.08, nilai: serokNilai * 100, dasar: serokDasar,
      bukti: `${nAbsorb} kandel absorpsi 14 hari + ${tahan.length} dompet tahan (${supplyTahanPct.toFixed(1)}% supply) tidak goyah${rezimPerHari != null ? ` + ledger arus ${rezimPerHari >= 0 ? '+' : ''}${rezimPerHari.toFixed(3)}%/hari — dompet tua terbaca MENAMBAH kembali di dasar` : ''} — setelah darah dipungut, gudang yang sama menampung kembali (BUKTI candle/on-chain/ledger)` },
  ];
  // nilai sub sudah skala 0..100 → Σ(bobot·nilai)/Σbobot langsung 0..100 (tanpa ×100 lagi)
  const wTot = sikSub.reduce((s, x) => s + x.bobot, 0);
  const skorFakeLong = clamp(sikSub.reduce((s, x) => s + x.bobot * x.nilai, 0) / wTot, 0, 100);
  const skorFakeDasar = dasarDari(sikSub.map((x) => (x.dasar === 'BUKTI' ? 'BUKTI' : null)));

  // FASE DIPUTUS — tangga kondisi; jawaban lemah pun dijawab (hukum 37 diwarisi)
  const kondisiTurunkan = (turunDariPuncak ?? 0) >= 5 && (panen72.length > 0 || lapisBawah.length > 0) && skorFakeLong >= 45;
  const kondisiPompa = (pompaPct ?? 0) >= 10 && panenAktif <= 0.5 && lapisAtas.length > 0 && !kondisiTurunkan;
  const kondisiPuncak = (pompaPct ?? 0) >= 10 && trappedLong >= 0.55 && (turunDariPuncak ?? 0) < 5 && (fK != null ? fK > 0 : true);
  const kondisiSerok = (turunDariPuncak ?? 0) >= 8 && nAbsorb >= 5 && tekananJual < 0.58 && (medPulih72 != null ? medPulih72 <= 3 : panenAktif > 0.4);
  const fase: SiklusRoso['fase'] = kondisiTurunkan
    ? 'TURUNKAN_LIKU_LONG_PALSU'
    : kondisiPompa ? 'POMPA_BAHAN_BAKAR'
      : kondisiPuncak ? 'PUNCAK_LONG_BERGEMUK'
        : kondisiSerok ? 'SEROK_AKUMULASI_ULANG'
          : panenAktif > 0.5 || tekananJual > 0.55 ? 'TURUNKAN_LIKU_LONG_PALSU' : 'POMPA_BAHAN_BAKAR';
  const faseMeta: Record<SiklusRoso['fase'], { nama: string; bukti: string }> = {
    POMPA_BAHAN_BAKAR: {
      nama: 'TAHAP 1 — POMPA: likuidasi short dibakar jadi bensin naik',
      bukti: `harga +${pompaPct != null ? pompaPct.toFixed(1) : '—'}% dari dasar, ignisi atas dominan (${nAtas14} vs ${nBawah14} panen 14 hari), klaster short ${lapisAtas.length} ≤6% di atas — pompa menuju bahan bakarnya, bukan naik-ntah-kenapa (BUKTI candle)`,
    },
    PUNCAK_LONG_BERGEMUK: {
      nama: 'TAHAP 2 — PUNCAK: kerumunan dipancing long, korban masuk gedung',
      bukti: `pompa +${pompaPct != null ? pompaPct.toFixed(1) : '—'}% sudah jalan, ritel condong LONG ${Math.round(trappedLong * 100)}/100, funding ${fK != null && fK > 0 ? 'positif — long membayar' : '—'}: korban diundang naik SEBELUM kebakaran (BUKTI LSR/funding)`,
    },
    TURUNKAN_LIKU_LONG_PALSU: {
      nama: 'TAHAP 3 — TURUNKAN: FAKE LIQUIDATION LONG dibuat SENGAJA',
      bukti: `pasca pompa harga DITURUNKAN ${turunDariPuncak != null ? `−${turunDariPuncak.toFixed(1)}%` : '—'} dari puncak, ${panen72.length} panen bawah 72 jam + ${lapisBawah.length} klaster long ≤6% di bawah, FAKE_LONG ${skorFakeLong.toFixed(0)}/100 — turunnya bukan pembongkaran: ia panen yang memakan bensin jual berantai korbannya (BUKTI candle+venue)`,
    },
    SEROK_AKUMULASI_ULANG: {
      nama: 'TAHAP 4 — SEROK: dompet tua mengisi lagi di dasar, panggung dibersihkan',
      bukti: `darah panik dipungut (median pemulihan ${medPulih72 != null ? medPulih72.toFixed(1) : '—'} jam), absorpsi ${nAbsorb} kandel + ${tahan.length} dompet tahan tak goyah — dasar yang terlihat "runtuh" adalah rak pengisian (BUKTI candle/on-chain)`,
    },
  };
  const tanggaSiklus: SiklusRoso['tangga'] = [
    { tahap: '1·POMPA', nama: 'harga DIREDAH — likuidasi short = bensin naik', aktif: fase === 'POMPA_BAHAN_BAKAR',
      teks: 'akumulasi senyap dulu, lalu harga diseret menyentuh klaster short: yang "aman" dilihat orang dipaksa membeli — paksaan itu bensin pemanjangan.',
      tandaHidup: `pompa +${pompaPct != null ? pompaPct.toFixed(1) : '—'}% · klaster atas ${lapisAtas.length} · ignisi ${nAtas14}×14h` },
    { tahap: '2·PUNCAK', nama: 'kerumunan DIPANCING long saat harga terbang', aktif: fase === 'PUNCAK_LONG_BERGEMUK',
      teks: 'naik yang terlihat menggembirakan adalah panggilan: korban harus sudah di dalam gedung sebelum kebakaran dimulai — LSR condong long, funding positif.',
      tandaHidup: `trappedLong ${Math.round(trappedLong * 100)}/100 · funding ${fK != null ? (fK * 100).toFixed(4) + '%' : '—'}` },
    { tahap: '3·TURUNKAN', nama: 'FAKE LIQUIDATION LONG — dibuat SENGAJA', aktif: fase === 'TURUNKAN_LIKU_LONG_PALSU',
      teks: 'harga DITURUNKAN menembus klaster long: likuidasi long = jual berantai, harga tertekan oleh bensin korbannya sendiri; di dasar, darah panik dipungut. turun yang "menakutkan" ini adalah puncak panen, bukan akhir dunia.',
      tandaHidup: `turun ${turunDariPuncak != null ? '−' + turunDariPuncak.toFixed(1) : '—'}% dari puncak · panen 72j ${panen72.length} · FAKE_LONG ${skorFakeLong.toFixed(0)}` },
    { tahap: '4·SEROK', nama: 'dompet tua MENGISI LAGI — panggung dibersihkan', aktif: fase === 'SEROK_AKUMULASI_ULANG',
      teks: 'setelah long terakhir dilikuidasi, darah dipungut di dasar: absorpsi hidup, dinding tahan tak goyah — lalu siklus 1 dimulai lagi dari rak pengisian.',
      tandaHidup: `absorpsi ${nAbsorb} kandel · tahan ${tahan.length} dompet · serok ${targetSerok ? `$${hargaF(targetSerok.dari)}–$${hargaF(targetSerok.ke)}` : '—'}` },
  ];
  const etaSiklus = fase === 'POMPA_BAHAN_BAKAR'
    ? `Tahap berikut: PUNCAK — kerumunan dipancing long selagi harga menyentuh magnet atas ${titikAtas.length ? `$${hargaF(Math.min(hh ?? titikAtas[0], titikAtas[0]))}–$${hargaF(pct(titikAtas, 0.75))}` : '—'}; tanda: LSR condong long + funding positif. lalu TAHAP 3 dimainkan: diturunkan untuk melikuidasi long itu.`
    : fase === 'PUNCAK_LONG_BERGEMUK'
      ? `Tahap berikut: TURUNKAN — harga diseret menembus klaster long ${titikBawah.length ? `$${hargaF(pct(titikBawah, 0.25))}–$${hargaF(pct(titikBawah, 0.5))}` : 'zona panen'}; tanda: wick bawah dalam + OI gugur saat jatuh. likuidasi long itu SENGAJA — jangan jadi korban di dalamnya.`
      : fase === 'TURUNKAN_LIKU_LONG_PALSU'
        ? `Tahap berikut: SEROK — darah dipungut di ${targetSerok ? `$${hargaF(targetSerok.dari)}–$${hargaF(targetSerok.ke)}` : 'zona panen'}; tanda: rebound ≥60% dalam ≤3 jam + absorpsi di dasar. setelah gudang penuh, arus diseret naik lagi — siklus tidak berhenti di turun.`
        : `Tahap berikut: POMPA SIKLUS BARU — setelah rak pengisian penuh, arus diseret lagi ke magnet atas ${titikAtas.length ? `$${hargaF(pct(titikAtas, 0.5))}–$${hargaF(pct(titikAtas, 0.85))}` : '—'}; tanda: absorpsi berhenti + klaster atas menyala. orang awam menyebutnya "recovery" — kita menyebutnya tahap 1 yang diulang.`;
  const vonisSiklus = `PAHAM. siklus ini DUA MUKA dan keduanya direncanakan: muka naik memakan short (bensin naik), muka turun memakan long (bensin turun) — PASCA HARGA NAIK LALU DITURUNKAN, LIKUIDASI LONG JUGA SENGAJA DIBUAT. fase kini: ${faseMeta[fase].nama}. ${fase === 'TURUNKAN_LIKU_LONG_PALSU' ? 'yang terlihat "crash" hari ini adalah mesin panen: FAKE_LONG ' + skorFakeLong.toFixed(0) + '/100 — yang dihapus adalah long kerumunan, yang menampung adalah gudang yang sadar lebih dahulu. jangan jadi bahan bakar tahap 3; tunggu tahap 4 lalu naik bersama dompet tua.' : fase === 'POMPA_BAHAN_BAKAR' ? 'bensin naik sedang dibakar — tapi ingat: setelah naik, TURUN DIRENCANAKAN juga; kerumunan yang ikut long di puncak adalah korban tahap 3 berikutnya.' : fase === 'PUNCAK_LONG_BERGEMUK' ? 'korban sudah masuk gedung (ritel long) — kebakaran tahap 3 hanya menunggu korek: jangan ikut long di sini.' : 'turun sudah terjadi dan darah sudah dipungut — yang "jatuh" itu rak pengisian; tahap 1 berikutnya disusun dari sini.'}`;
  const formulaSiklus = 'FAKE_LONG = Σ(bobot·sinyal)/Σbobot dengan POMPA_TERUKUR 0.20 (puncak336 vs dasar, ambang 20%) + LONG_MASUK 0.20 (LSR/funding) + DITURUNKAN 0.20 (−15% dari puncak + tekanan jual) + LIKU_LONG 0.22 (panen 72j/3 + klaster ≤6% + pemulihan kilat) + OI_GUGUR 0.10 (OI −8% sekitar panen) + SEROK_INTAI 0.08 (absorpsi + dinding tahan); FASE diputus dari tangga kondisi (turunkan > pompa > puncak > serok; fallback mengikuti sisi terkuat) — semua dari candle venue + funding/OI/LSR + dompet-hold on-chain; yang buta dilabel ASUMSI, jawaban lemah pun dijawab.';

  // ---- AGENDA + VONIS (v1, hukum 36) ----
  const agenda = clamp(komponen.reduce((s, k) => s + k.bobot * k.nilai, 0), 0, 100);
  const v = agenda < 25
    ? { kode: 'TENANG', nama: 'TENANG — agenda belum tersusun', buas: 'Pasar sedang bernapas. Radar tidak tidur — ia mendengar bisik-bisik sebelum mereka bicara.', tone: 'netral' as const }
    : agenda < 45
      ? { kode: 'BISIK', nama: 'BISIK — agenda mulai terdengar', buas: 'Ada bisikan di bawah permukaan. Bahan bakar mulai ditumpuk; korban belum diumumkan.', tone: 'amber' as const }
      : agenda < 65
        ? { kode: 'MERENCANAKAN', nama: 'MERENCANAKAN — likuidasi sedang disiapkan', buas: 'Bahan bakar terpasang, dompet serok menunggu, gudang menyerap. Panggung sedang dibangun — korban diundang.', tone: 'ungu' as const }
        : agenda < 85
          ? { kode: 'BAHAN_BAKAR_SIAP', nama: 'BAHAN BAKAR SIAP — tunggu pemicu', buas: 'Likuidasi direncanakan. Short yang dilihat orang sebagai "posisi menang" adalah kayu bakar yang sudah disusun. Tinggal korek.', tone: 'merah' as const }
          : { kode: 'SEROK', nama: 'SEROK — likuidasi berjalan sebagai bahan bakar', buas: 'Korek sudah digesek. Likuidasi bukan berita kalah-menang — ia MESIN pemanjangan harga yang sedang menyala.', tone: 'merah' as const };

  const sweepRingkas = {
    nAtas14, nBawah14, hariDiukur, zzPct: zz,
    teks: `${nAtas14} likuidasi-atas ditelan + ${nBawah14} panen-bawah dalam 14 hari (ambang wick ≥${zz.toFixed(1)}%) — setiap kejadian adalah korban agenda yang terekam, bukan cerita kalah-menang.`,
  };

  const serokDompet: SerokDompet[] = [...tahan, ...akum]
    .sort((a, b) => (b.pctSupply ?? 0) - (a.pctSupply ?? 0))
    .slice(0, 8)
    .map((w) => ({
      alamatPendek: w.alamatPendek ?? `${w.alamat.slice(0, 8)}…${w.alamat.slice(-6)}`,
      label: w.label,
      sikap: tahan.includes(w) ? 'TAHAN-SAAT-NAIK' : 'AKUMULASI-DIAM',
      holding: w.holding,
      pctSupply: w.pctSupply,
      uPnlPct: w.uPnlPct,
      catatan: tahan.includes(w)
        ? `untung ${(w.uPnlPct ?? ((h != null && w.avgBuy ? ((h - w.avgBuy) / w.avgBuy) * 100 : 0))).toFixed(1)}% terongkok dan TIDAK dilepas — menunggu hari serok`
        : 'terus menampung tanpa melepas — pengisian senyap sebelum hari serok',
    }));

  const serokRingkas = {
    nTahan: tahan.length, supplyTahanPct, nAkum: akum.length, supplyAkumPct, nBelumDigali: belumDigali,
    teks: `${tahan.length} dompet tahan-saat-naik (${supplyTahanPct.toFixed(2)}% supply) + ${akum.length} akumulasi-diam (${supplyAkumPct.toFixed(2)}%) — persiapan hari serok terukur dari bukti transfer on-chain, bukan karangan.`,
  };

  const absorpsi = {
    nKandel: nAbsorb, hariDiukur, contoh: contohAbsorb,
    teks: `${nAbsorb} kandel absorpsi dalam ${hariDiukur} hari — gudang/exchange menampung diam-diam; mereka menyimpan karena sadar lebih dahulu.`,
  };

  const sumberSkor = srcNilai;
  const nadi = {
    candles: butaCandle ? 'candle venue/cache menolak — buta diakui' : `${candles.length} candle 1j (±${hariDiukur} hari)`,
    derivatif: deriv?.sumber ?? 'venue derivatif menolak — buta diakui, nilai ditandai ASUMSI',
    dompet: m.dompet.length ? `db/elsa/dompet-hold.json · ${m.dompet.length} dompet tergalu on-chain (supply ${(m.supplyToken / 1e6).toFixed(0)}jt)${bacaanArus.ada ? ` · ledger arus ${bacaanArus.riwayatSampel} sampel hidup` : ''}` : 'dompet-hold belum tergalu',
  };

  const buktiAgenda = [
    `bahan bakar ${komponen[0].nilai.toFixed(0)}`,
    `ditelan-tapi-menang ${komponen[1].nilai.toFixed(0)}`,
    `dompet serok ${komponen[2].nilai.toFixed(0)}`,
    `absorpsi ${komponen[3].nilai.toFixed(0)}`,
    `katup funding ${komponen[4].nilai.toFixed(0)}`,
    `sumber langka ${komponen[5].nilai.toFixed(0)}`,
  ].join(' · ');

  const vonis = `RADAR ROSO — AGENDA ${agenda.toFixed(0)}/100 · ${v.nama}. ${pemicuHidup ? `${pemicuTeks}. ` : ''}Komponen: ${buktiAgenda}. Tesis ini melihat pasar dari AKSI, bukan harga: short yang dipasang memang disiapkan untuk dimakan — likuidasi adalah bahan bakar pemanjangan harga, dan dompet yang menahan saat naik adalah penunggu hari serok. ARUS DOMPET kini TERBACA dari jejak waktunya: ${bacaanArus.ada ? `${bacaanArus.nNaik} menambah / ${bacaanArus.nTurun} melepas / ${bacaanArus.nDiam} diam (${puntiranArus.length} bertahap), rezim ${bacaanArus.rezim24jNama} — siapa menyerap lebih dahulu dan siapa melepas sedikit demi sedikit tidak lagi kabur.` : 'ledger masih muda — dibaca hidup tiap menit sampai buta itu hilang.'} PANGGUNG: ${pg ? `${pg.hidup} venue hidup, divergensi ${pg.divergensiPct != null ? pg.divergensiPct.toFixed(2) + '%' : '—'} — tidak tunduk pada satu exchange.` : 'panggung multi-exchange belum terbaca.'} PASCA NAIK-PUN TEKNIKNYA SAMA: turun yang menghapus long juga direncanakan — FAKE LONG LIQUIDATION ${skorFakeLong.toFixed(0)}/100, fase kini ${faseMeta[fase].nama}. ${v.buas}`;

  return {
    at,
    mode: 'PENUH',
    modeTeks: 'radar penuh — semua organ hidup',
    hargaKini: h,
    agenda,
    arah: {
      skor: skorArah, arah: arahKode, kecenderungan,
      keyakinan, keyakinanLevel,
      dorong: DORONG, seret: SERET,
      sub: arahSub,
      zona: { bawah: zonaBawah, atas: zonaAtas, magnet: zonaMagnet, dasar: zonaDasar },
      jalan, jamKritis, etaTeks,
      formulaTeks: formulaTeksArah,
      vonisArah,
    },
    dalang: {
      vonis: vonisDalang,
      lepasUtama,
      targetLepas,
      targetSerok,
      golongan: { bait: BAIT, profit: PROFIT, dominan, keputusan: keputusanGolongan, buas: buasGolongan, sub: golonganSub },
      senjata: [seretShort, tekanLong],
      papanBacaan,
      formulaTeks: formulaDalang,
    },
    siklus: {
      fase,
      faseNama: faseMeta[fase].nama,
      faseBukti: faseMeta[fase].bukti,
      skorFakeLong,
      skorDasar: skorFakeDasar,
      sub: sikSub,
      tangga: tanggaSiklus,
      etaBerikutnya: etaSiklus,
      vonisSiklus,
      formulaTeks: formulaSiklus,
    },
    verdict: v,
    pemicuHidup, pemicuTeks,
    formula: {
      nama: 'AGENDA',
      teks: 'AGENDA = 0.25·BBT + 0.25·TTM + 0.20·SPW + 0.15·EXS + 0.10·FRV + 0.05·SRC — semua bobot terbuka, siapa pun bisa menghitung ulang dari candle venue + OI/funding Bybit + dompet-hold on-chain + probe sumber. v5 (hukum 43): SPW menyerap LEDGER ARUS riwayat-saldo.jsonl (siapa menambah, siapa melepas bertahap — blind spot ditutup) dan SRC menyerap PANGGUNG MULTI-EXCHANGE (divergensi antar venue, panggung mati dilaporkan). Kalibrasi ambang = ASUMSI dilabeli.',
      bobot: ['BBT 25%', 'TTM 25%', 'SPW 20% (+ledger arus)', 'EXS 15%', 'FRV 10%', 'SRC 5% (+panggung)'],
    },
    komponen,
    sweeps,
    sweepRingkas,
    serokDompet,
    serokRingkas,
    absorpsi,
    sumberLangka: m.sumberLangka,
    sumberSkor,
    arus: bacaanArus,
    panggung: m.panggung ?? null,
    nadi,
    vonis,
  };
}
