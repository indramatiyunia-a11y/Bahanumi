// ============================================================
// MICAPROFITA-ELSA · OTAK LINTASAN — pembaca pola urutan magnet.
// (keluhan pemilik 2026-11-25): "formulanya seolah mentah — harusnya
//  bisa paham targetnya justru akan diarahkan ke mana. Magnet ada
//  kesekian, tapi mana DULU yang akan ditarik? Akankah kesana lalu
//  turunkan, atau dari sana naik lagi, atau malah turun? harusnya
//  kita TAHU, bukan justru masih bertanya 'hmm naik turun ya'.
//  Kita masih terasa seperti BAYI, bukan sistem neuron yang nyata,
//  karena paham bisa membaca SUATU POLA."
// Diagnosa jujur: peta-waktu mengurutkan waypoint pakai JARAK
//   terdekat dulu (mentah), dan modal-jiwa hanya menghakimi SATU
//   magnet portal satu-satu. Tidak ada otak yang menjawab URUTAN
//   dan BENTUK LINTASAN (naik-dulu-lalu-turun? turun-dulu-lalu-naik?)
// v1 memasang EMPAT organ:
//   1. FORMULA TARIKAN (terbuka) — tiap magnet dinilai daya tariknya,
//      bukan jaraknya saja:
//        T = 100×(0.26·kerapatanKorban + 0.22·gravitasi(jarak)
//              + 0.16·arahBensin + 0.12·sisiSesak + 0.10·arahOI
//              + 0.08·posisiWhale + 0.06·usiaDinding)
//      URUTAN M1→M2→… = sort TARIKAN lintas DUA sisi. M1 = magnet
//      yang paling dulu DITARIK — dengan rantai bukti per komponen.
//   2. POLA LINTASAN BERNAMA (pola yang bisa dibaca & dibuktikan
//      salah) — dari M1 + keadaan bensin/whale/funding:
//        SAPU-NAIK-LALU-ANTUK      (sentuh atas → bensin habis → antuk)
//        SISIR-NAIK-BERANTAI       (kaskade magnet atas, bensin padat)
//        SAPU-TURUN-LALU-REBOUND   (sentuh bawah → akumulasi menampung → mantul)
//        JATUH-BERANTAI            (kaskade magnet bawah, korban long beruntun)
//        GANTUNG-DUA-SISI          (tarikan dua sisi hampir sama — whip)
//      tiap pola = PREDIKSI DUA-KAKI yang bisa diadili candle 1j:
//      KAKI-1 urutan (M1 tersentuh SEBELUM magnet lawan), KAKI-2
//      lanjutan (ke M2 berantai / antuk ke level balik / rebound).
//   3. KEYAKINAN TERBUKA + KALIBRASI — tiap prediksi lahir dengan
//      formula keyakinan terbuka:
//        K = clamp(0.25 + 0.20·marginTarikan + 0.18·konsistensi
//                  + 0.15·akurasiPola + 0.12·buktiNyata
//                  + 0.10·kesegaran, 0.05, 0.92)
//      dan DIJAWAB candle 1j nyata: DITEPATI / GAGAL / URUT_SALAH /
//      MELEWAT (konservatif). Janji urutan yang tak terwujud = salah.
//   4. NEURON KEPAHAMAN PER POLA — n/benar/akurasi tiap pola tumbuh;
//      pola yang sering salah DIDISKON dari keyakinan baru dan dari
//      suara dewan. Kesaksian lintasan duduk di kursi AR-E12.
// Hukum jujur: urutan salah = SALAH penuh; MELEWAT dihitung salah;
//   pola muda (<4 sampel) tidak boleh memodulasi; magnet mentah
//   (belum pernah diuji harga) lebih kuat dari dinding bekas gigit.
//
// v2 PEMBACA-ARUS (keluhan pemilik 2026-12-14): "Tampaknya akan tembak
//   ke m1, namun yang terjadi malah turun dulu ke m3, baru kemudian
//   loncat ke m1. Atau sebaliknya. Arus di antara level-level itu
//   seringkali justru mengaburkan segalanya… masih terlalu sering
//   terlambat dalam membedakan mana arus yang sungguhan dan mana yang
//   hanya jebakan sementara." Diagnosa akar (jujur):
//     ① otak lintasan DIBERI MAKAN candle HARIAN padahal janjinya
//       mengadili candle 1j — sapuan intraday ke m3 tak kasat mata;
//     ② tidak ada pembaca arus antar-level: magnet dinilai tarikannya
//       tapi TIDAK dinilai ARUSNYA — fatamorgana & jebakan sementara
//       tampil sekelas dengan arus sungguhan;
//     ③ jalur mampir (turun dulu ke m3, baru loncat ke m1) tidak pernah
//       DIUMUMKAN SEBELUM kejadian — saat terjadi, prediksi lurus
//       ditandai URUT_SALAH, padahal itu bentuk arus yang seharusnya
//       diprediksi.
//   v2 memasang DUA organ baru + satu perbaikan pengadilan:
//   ORGAN 5 — PEMBACA-ARUS per magnet (dari candle 1j NYATA):
//     ARUS-NYATA        = bukti arus menuju level nyata (tembus/arus masuk)
//     ARUS-LEMAH        = bukti tipis dua arah — jujur, tidak dipaksakan
//     JEBAKAN-SEMENTARA = sering DITUSUK lalu TUTUP BALIK (sweep) —
//                         likuiditas dipanen lalu harga menolak lanjut
//     FATAMORGANA       = tampak menarik tapi tak terjangkau / bensin
//                         habis di belakangnya — didiskon keras dari T
//     tarikanKoreksi = T × koreksi(status) — URUTAN M1..Mn yang TAMPIL
//     memakai tarikan koreksi, jadi urutan yang diperdebatkan kini
//     urutan yang ditopang arus, bukan sekadar angka mentah.
//   ORGAN 6 — PETA JALUR antar-level:
//     LURUS        : harga → M1 langsung (pLurus)
//     MAMPIR-DULU  : harga → m-mampir (sisi lawan terdekat yang layak)
//                    → M1 (pMampir) — persis "turun dulu ke m3 baru
//                    loncat ke m1", diumumkan SEBELUM kejadian dengan
//                    peluang + rantai bukti, dan DIADILI candle 1j:
//                    DITEPATI / JALUR-SALAH / MELEWAT. Otak belajar
//                    dari rekam jejak jalur (kepahaman JALUR:).
//   PERBAIKAN PENGADILAN: prediksi pola & jalur kini diadili candle 1j
//     nyata (candles1h) — sapuan intraday tidak lagi mengaburkan.
// ============================================================
import fs from 'fs';
import type { Candle } from './indicators';
import { ema } from './indicators';
import type { Magnet } from './peta-waktu';

// ELSA_DIR_LINTASAN: pintu uji — pengujian memakai ingatan terpisah
// supaya ingatan hidup produksi TIDAK tersentuh fixture uji.
const DIR_LINTASAN = process.env.ELSA_DIR_LINTASAN || '/home/z/my-project/db/elsa/lintasan';
const FILE_STATE = `${DIR_LINTASAN}/neuron.json`;
const JAM = 3_600_000;
const CAP_TERBUKA = 6;
const CAP_JALUR_TERBUKA = 4; // v2: prediksi jalur terbuka max 4 — bentuk jalur diawasi, tidak menumpuk
const CAP_SELESAI = 60;
const CAP_DIARY = 40;
const POLA_MIN = 4; // akurasi pola baru boleh memodulasi setelah ≥4 sampel

export type SisiMagnet = 'ATAS' | 'BAWAH';

export type MagnetBerat = {
  harga: number; jenis: string; sisi: SisiMagnet; usd: number;
  jarakPct: number; tarikan: number;
  tarikanKoreksi: number;                      // v3: T × koreksiArus × koreksiBursa × koreksiKalender × koreksiGravitas — inilah yang mengurutkan
  komponen: { kerapatan: number; gravitasi: number; arahBensin: number; sisiSesak: number; arahOI: number; whale: number; usiaDinding: number };
  bukti: string[]; narasi: string;
  // v3 PENGAYAAN — faktor koreksi terpisah, tiap faktor tampil di papan dengan rumusnya
  koreksiArus: number; koreksiBursa: number; koreksiKalender: number; koreksiGravitas: number;
  buktiV3: string[];
};

export type PolaLintasan = {
  pola: string; judul: string; arahPertama: 'NAIK' | 'TURUN';
  marginTarikan: number;                       // tarikan M1 − tarikan lawan (poin)
  M1: { harga: number; jenis: string; sisi: SisiMagnet; tarikan: number; usd: number };
  lawan: { harga: number; jenis: string; tarikan: number } | null; // magnet sisi berlawanan terdekat (adil: kalau lawan kena dulu = urutan salah)
  lanjutan: { tipe: 'LANJUT_KE' | 'ANTUK_KE' | 'REBOUND_KE'; harga: number; label: string; dasar: string[] } | null;
  rantai: string[];                            // cerita pola — BUKAN "hmm naik turun"
  alasanTidakLain: string;                     // kenapa BUKAN pola lain
};

export type KeyakinanLintasan = {
  id: string; at: string; pola: string; arahPertama: 'NAIK' | 'TURUN';
  m1: { harga: number; jenis: string; sisi: SisiMagnet; tarikan: number };
  lawan: { harga: number; jenis: string } | null;
  lanjutan: { tipe: string; harga: number; label: string } | null;
  deadlineAt: string;
  keyakinan: number;
  komponen: { marginTarikan: number; konsistensi: number; akurasiPola: number; buktiNyata: number; kesegaran: number };
  dasar: string; aturan: string[];
  status: 'TERBUKA' | 'DITEPATI' | 'GAGAL' | 'URUT_SALAH' | 'MELEWAT';
  dijawabAt?: string; kaki1At?: string; hargaAkhir?: number; cerita?: string;
};

export type KesaksianLintasan = { dari: string; vote: 'NAIK' | 'TURUN' | 'NETRAL'; kekuatan: number; cara: string };

// ---------------- v2 ORGAN 5 — tipe PEMBACA-ARUS ----------------
export type StatusArus = 'ARUS-NYATA' | 'ARUS-LEMAH' | 'JEBAKAN-SEMENTARA' | 'FATAMORGANA';

export type ArusMagnet = {
  harga: number; jenis: string; sisi: SisiMagnet;
  status: StatusArus;
  tarikan: number;            // T mentah (formula v1)
  tarikanKoreksi: number;     // T × koreksi — inilah yang menentukan urutan tampil
  koreksi: number;            // faktor koreksi (1 = utuh, 0.85 jebakan, 0.6 fatamorgana)
  bukti: string[];            // rantai bukti dari angka candle 1j NYATA
  ukur: { sentuhan1h: number; sweep1h: number; tembus1h: number; arusMasuk: number; jarakAtr: number; bensinSisaPct: number | null };
};

export const ARUS_DEFS: Record<StatusArus, string> = {
  'ARUS-NYATA': 'arus sungguhan menuju level — ada bukti tembusan/arus masuk yang diukur dari candle 1j',
  'ARUS-LEMAH': 'bukti arus tipis dua arah — jujur: belum bisa disebut nyata, belum bisa disebut jebakan',
  'JEBAKAN-SEMENTARA': 'level sering DITUSUK lalu TUTUP BALIK (sweep) — likuiditas dipanen, harga menolak lanjut; target sentuh-lalu-balik, bukan tembak-lalu-terus',
  'FATAMORGANA': 'tampak menarik dari jauh tapi tak terjangkau dalam jendela 24 jam / bensin di belakangnya habis — didiskon keras dari tarikan',
};

// ---------------- v2 ORGAN 6 — tipe PETA JALUR ----------------
export type JalurBaca = {
  jalurUtama: 'LURUS' | 'MAMPIR';
  M1: { harga: number; jenis: string; sisi: SisiMagnet; tarikan: number; tarikanKoreksi: number; arus: StatusArus };
  mampir: { harga: number; jenis: string; sisi: SisiMagnet; tarikanKoreksi: number; jarakPct: number; arus: StatusArus } | null;
  pLurus: number; pMampir: number;
  buktiLurus: string[];       // kenapa langsung M1
  buktiMampir: string[];      // kenapa mampir dulu ke m ("turun dulu ke m3")
  alasanTidakLain: string;
};

export type KeyakinanJalur = {
  id: string; at: string; jalur: 'LURUS' | 'MAMPIR';
  m1: { harga: number; jenis: string; sisi: SisiMagnet; tarikanKoreksi: number };
  mampir: { harga: number; jenis: string; sisi: SisiMagnet } | null;
  lawan: { harga: number; jenis: string } | null;
  pUtama: number;
  deadlineAt: string;
  keyakinan: number;
  dasar: string;
  status: 'TERBUKA' | 'DITEPATI' | 'JALUR-SALAH' | 'MELEWAT';
  dijawabAt?: string; cerita?: string;
};

export const JALUR_DEFS: Record<string, string> = {
  'LURUS': 'harga menempuh M1 TANPA mampir ke sisi lawan — arus satu arah, sapuan lawan tidak layak',
  'MAMPIR-DULU': 'harga MAMPIR dulu ke magnet sisi lawan (m3) menyapu likuiditasnya, BARU loncat ke M1 — bentuk arus "turun dulu ke m3, baru ke m1" yang dulu selalu mengelabui',
};

export type LintasanJiwa = {
  at: string; denyutKe: number;
  harga: number;
  urutan: MagnetBerat[];                       // M1..Mn — urutan DITARIK dulu
  tarikanAtas: number; tarikanBawah: number;
  pola: PolaLintasan | null;
  arus: ArusMagnet[];                          // v2: verdict arus per magnet (dari candle 1j)
  jalur: JalurBaca | null;                     // v2: peta jalur antar-level (LURUS vs MAMPIR-DULU)
  papan: PapanUrutan;                          // v3: papan urutan — satu lembar cerita, bukan teka-teki
  keyakinanTerbuka: KeyakinanLintasan[];
  keyakinanSelesai: KeyakinanLintasan[];
  jalurTerbuka: KeyakinanJalur[];              // v2: prediksi jalur yang diawasi
  jalurSelesai: KeyakinanJalur[];              // v2: riwayat jalur dijawab candle 1j
  jalurKalibrasi: { nTerjawab: number; nBenar: number; akurasi: number }; // v2: rapor bentuk jalur
  kalibrasi: { nTerjawab: number; nBenar: number; akurasi: number };
  kepahaman: { kunci: string; judul: string; n: number; benar: number; akurasi: number }[];
  kesaksian: KesaksianLintasan[];
  diary: { at: string; teks: string }[];
  vitamin: { aktif: boolean; teks: string };
  jujur: string[];
};

export const POLA_DEFS: Record<string, string> = {
  'SAPU-NAIK-LALU-ANTUK': 'harga DITARIK ke magnet atas dulu, lalu bensin naik habis di situ — antuk turun ke level balik (sapu likuidasi dulu, baru markdown)',
  'SISIR-NAIK-BERANTAI': 'magnet atas beruntun padat — harga disisir naik dari M1 ke M2 (bensin short belum terbakar habis)',
  'SAPU-TURUN-LALU-REBOUND': 'harga DITARIK ke magnet bawah dulu (sapu long), lalu akumulasi menampung — rebound naik',
  'JATUH-BERANTAI': 'magnet bawah beruntun — jebol M1 lalu kaskade ke M2 (korban long di bawahnya menyesatkan harga)',
  'GANTUNG-DUA-SISI': 'tarikan dua sisi hampir sama kuat — harga mundur-maju (whip): sisi lebih kuat disentuh dulu lalu tertarik balik',
};

const ATURAN_DEFS: Record<string, string> = {
  'FUNDING-PANAS': 'funding ≥ 0,06%/interval — sisi long sesak, magnet bawah (sapu long) lebih dulu ditarik',
  'KERUMUNAN-SESAK': 'rasio akun long ≥ 58% — kerumunan satu arah adalah bensin magnet sisi lawannya',
  'WHALE-ANTI-KERUMUNAN': 'top-20 whale melawan kerumunan (Δtop ≥ 6%) — pemain besar menarik harga ke sisi korban',
  'SPOT-NEGATIF': 'netflow whale spot negatif — pump tanpa dana segar, antuk lebih cepat datang',
  'SPOT-POSITIF': 'netflow whale spot positif — dana segar menopang, rebound lebih berbobot',
  'OI-TUMBUH': 'OI 24j tumbuh — posisi baru nyata menambah bensin kaskade',
  'OI-SURUT': 'OI 24j surut — bensin penutupan; gerak lintasan rapuh',
  'AKUMULASI-SENYAP': 'akumulasi senyap spot terbaca — sapu bawah cenderung REBOUND, bukan jatuh berantai',
  'SQUEEZE-SKOR-TINGGI': 'skor squeeze tinggi — kejaran menutup posisi memaksa harga menyisir magnet atas',
  'MAGNET-MENTAH': 'magnet belum pernah diuji harga (likuiditas belum dipanen) — tarikan lebih kuat dari dinding bekas gigit',
  'BENSIN-TIPIS-DI-ATAS': 'sisa korban short di atas M1 tipis (<30%) — setelah M1 terbakar, dorongan naik habis → antuk',
  'KASKADE-KORBAN': 'model kaskade 500-soal menunjuk sisi korban — urutan magnet mengikuti jadwal likuidasi',
};

type ModalBaca = {
  likuidasi: { totalShortUsd: number; totalLongUsd: number; topShort: { harga: number; usd: number; jarakPct: number }[]; topLong: { harga: number; usd: number; jarakPct: number }[] } | null;
  // E11/F2 — likuidasi RIIL multi-venue (bentuk minimal untuk bukti tambahan)
  likuidasiRiil?: {
    totalRiilUsd: number;
    magnetRiil: { sisi: 'long' | 'short'; harga: number; usd: number; jarakPct: number } | null;
    kalibrasi: { riil24jUsd: number; gateResmi24jUsd: number; rasioRiilVsResmi: number | null };
  } | null;
  funding: { sekarang: number };
  whaleTop: { klasifikasi: string };
  whale: { spotNet: number };
} | null;

export type MasukanLintasan = {
  harga: number;
  magnets: { atas: Magnet[]; bawah: Magnet[] };
  bensinNaik: number; bensinTurun: number;
  modal: ModalBaca;
  oiD24j: number | null; hargaDelta24j: number | null;
  orangRasioLong: number | null;
  squeezeSkor: number; squeezeAktif: boolean;
  akumulasiKlasifikasi: string | null;
  korbanKaskade: 'LONG' | 'SHORT' | null;
  ema21: number;
  candles1d: Candle[];
  candles1h: Candle[]; // v2 PEMBACA-ARUS: mata intraday — sapuan & arus antar-level dibaca di sini (96 candle 1j nyata)
  // v3 PENGAYAAN — perintah pemilik 2026-12-14: "harus diperdalam lagi sumber
  // dayanya… dan formula formulanya". Empat sumber daya baru masuk peta;
  // SEMUA opsional & jujur null bila sumbernya tidak terbaca (tanpa angka karangan).
  bursa?: BursaBaca | null;       // kanal F sadap-tertinggi: median harga lintas-sumber (bukan acuan satu exchange)
  kalender?: KalenderBaca | null; // kalender tokenomik RESMI: peristiwa ber-tanggal keras + tekanan supply/bulan
  holder?: HolderBaca | null;     // sikap holder dompet-hold: terkunci/sabar/flip → dudukan
  gravitas?: GravitasBaca | null; // gravitas v2: arah tarikan pusat massa volume 30 hari
};

export type BursaBaca = {
  medianHarga: number | null; nSumber: number; devPct: number | null;
  arahPanen: 'NAIK' | 'TURUN' | 'NETRAL' | null; keyakinanPanen: number | null;
  teks: string;
};
export type DindingKalender = { tanggal: string; hariMenuju: number; kejadian: string; tipe: string; tingkat: string; dampak: string };
export type KalenderBaca = { dinding: DindingKalender[]; tekananBulanPct: number | null; teks: string };
export type HolderBaca = { terkunciPct: number; sabarPct: number; flipPct: number; teks: string };
export type GravitasBaca = { arah: string; cm30: number | null; gpct: number | null; teks: string };

// ================= v3 PENGAYAAN — perintah pemilik 2026-12-14 =================
// "Jujur masih nampak sulit dimengerti… kita kurang formula-formula sehingga
//  masih jadikan banyak acuan seperti teka-teki… harus diperdalam lagi sumber
//  dayanya di Peta Waktu ini… diperkaya sumber dayanya juga dan formula-
//  formulanya."
// Empat sumber daya baru + empat formula baru + SATU papan urutan:
//   ORGAN 7  — FORMULA ARUS LINTAS-BURSA  (median lintas-exchange, bukan acuan satu bursa)
//   ORGAN 7b — FORMULA GRAVITASI          (pusat massa volume 30 hari, gravitas v2)
//   ORGAN 8  — FORMULA TEMBOK-WAKTU       (kalender tokenomik RESMI ber-tanggal keras)
//   ORGAN 9  — FORMULA DUDUKAN            (sikap holder dompet-hold: lantai kokoh/retak)
//   ORGAN 10 — PAPAN URUTAN               (M1..Mn + jalur + tembok + bursa + holder
//            dalam satu lembar cerita — jawaban "masih sulit dimengerti, masih
//            teka-teki")

// ---------------- ORGAN 7 — FORMULA ARUS LINTAS-BURSA ----------------
// Sumber: kanal F sadap-tertinggi (Bybit, MEXC, CoinGecko, CoinPaprika, …).
// Harga venue DI BAWAH median lintas-bursa = discount → arus naik menuju
// konsensus; DI ATAS median = premium → arus turun. Bukti dari BANYAK bursa,
// bukan acuan satu exchange (perintah pemilik SADAP).
//   devPct = (median lintas-sumber − harga venue) / harga venue × 100
//   faktorBursa(sisi) = clamp(1 + 0.20 × searah/1%, 0.80, 1.20)
//   searah(ATAS) = +devPct ; searah(BAWAH) = −devPct
export function koreksiBursa(m: MasukanLintasan, sisi: SisiMagnet): { faktor: number; bukti: string } {
  const b = m.bursa;
  if (!b || b.devPct === null || !Number.isFinite(b.devPct) || !b.medianHarga || b.nSumber < 2) {
    return { faktor: 1, bukti: 'FORMULA ARUS LINTAS-BURSA: median lintas-sumber tak terbaca (n<2) — faktor ×1.000 (tanpa angka karangan)' };
  }
  const searah = sisi === 'ATAS' ? b.devPct : -b.devPct;
  const faktor = Math.round(clamp(1 + 0.20 * clamp(searah / 1, -1, 1), 0.8, 1.2) * 1000) / 1000;
  const bukti = `FORMULA ARUS LINTAS-BURSA: median ${b.nSumber} sumber $${b.medianHarga.toFixed(5)} vs venue $${m.harga.toPrecision(5)} = dev ${b.devPct >= 0 ? '+' : ''}${b.devPct.toFixed(2)}% → sisi ${sisi.toLowerCase()} ${searah > 0.05 ? 'DITOPANG konsensus lintas-bursa' : searah < -0.05 ? 'DILAWAN konsensus lintas-bursa' : 'netral terhadap konsensus'} (faktor ×${faktor.toFixed(3)})`;
  return { faktor, bukti };
}

// ---------------- ORGAN 7b — FORMULA GRAVITASI (pusat massa 30 hari) ----------------
// Sumber: gravitas v2 (kesan-terakhir). arahTarikan NARIK-ATAS/BAWAH dari
// pusat massa volume 30 hari memperkuat sisi searah dan memangkas sisi lawan:
//   faktorGravitas(sisi) = clamp(1 + 0.12 × searah, 0.88, 1.12)
export function koreksiGravitas(m: MasukanLintasan, sisi: SisiMagnet): { faktor: number; bukti: string } {
  const g = m.gravitas;
  if (!g || !g.arah || g.arah === 'NETRAL-ORBIT') return { faktor: 1, bukti: 'FORMULA GRAVITASI: pusat massa netral/tak terbaca — faktor ×1.000' };
  const searah = (g.arah === 'NARIK-ATAS' && sisi === 'ATAS') || (g.arah === 'NARIK-BAWAH' && sisi === 'BAWAH') ? 1 : -1;
  const faktor = Math.round(clamp(1 + 0.12 * searah, 0.88, 1.12) * 1000) / 1000;
  const bukti = `FORMULA GRAVITASI: ${g.arah} (pusat massa 30h ${g.cm30 !== null ? `$${g.cm30.toFixed(5)}` : '—'}) → sisi ${sisi.toLowerCase()} ${searah > 0 ? 'SEARAH gravitasi' : 'MELAWAN gravitasi'} (faktor ×${faktor.toFixed(3)})`;
  return { faktor, bukti };
}

// ---------------- ORGAN 8 — FORMULA TEMBOK-WAKTU (kalender tokenomik RESMI) ----------------
// Sumber: db/elsa/tokenomik/kalender.json — angka ber-TANGGAL keras dari
// dokumen resmi penerbit (bukan tebakan). UNLOCK/VESTING/DISTRIBUSI = tembok
// jual (menekan ke bawah); LISTING = pintu beli (menopang ke atas).
//   pro     = clamp(1 − hariMenuju/45, 0, 1)          — dekat dinding = kuat
//   tegangan = tekananSupply %/bulan ÷ 2 (clamp 0..1)  — default 0.5 bila tak terbaca
//   kuat    = bearish ? pro × tegangan : pro
//   faktorKalender(sisi) = clamp(1 + 0.18 × searah × kuat, 0.82, 1.18)
export function koreksiKalender(m: MasukanLintasan, sisi: SisiMagnet): { faktor: number; bukti: string } {
  const k = m.kalender;
  if (!k || !k.dinding.length) return { faktor: 1, bukti: 'FORMULA TEMBOK-WAKTU: tidak ada peristiwa keras di jendela 45 hari — faktor ×1.000' };
  const d = k.dinding[0];
  const bearish = /UNLOCK|VESTING|DISTRIBUSI/.test(d.tipe);
  const bullish = d.tipe === 'LISTING';
  if (!bearish && !bullish) return { faktor: 1, bukti: `FORMULA TEMBOK-WAKTU: "${d.kejadian}" (${d.tipe}, ${d.tanggal}) tidak bersifat jual/beli arah — faktor ×1.000` };
  const pro = clamp(1 - d.hariMenuju / 45, 0, 1);
  const tegangan = k.tekananBulanPct !== null ? clamp(k.tekananBulanPct / 2, 0, 1) : 0.5;
  const kuat = bearish ? pro * tegangan : pro;
  const searah = (bearish ? (sisi === 'BAWAH' ? 1 : -1) : (sisi === 'ATAS' ? 1 : -1)) * kuat;
  const faktor = Math.round(clamp(1 + 0.18 * searah, 0.82, 1.18) * 1000) / 1000;
  const bukti = `FORMULA TEMBOK-WAKTU: dinding keras "${d.kejadian}" ${d.tanggal} (${d.hariMenuju} hari, ${d.tingkat}) → sisi ${sisi.toLowerCase()} ${searah > 0 ? 'DITOPANG' : 'DIPANGKAS'} (dekat ${(pro * 100).toFixed(0)}% × tegangan supply ${(tegangan * 100).toFixed(0)}% → faktor ×${faktor.toFixed(3)})`;
  return { faktor, bukti };
}

// ---------------- ORGAN 9 — FORMULA DUDUKAN (sikap holder dompet-hold) ----------------
// Sumber: db/elsa/dompet-hold.json (top-100 dompet, Blockscout Base).
// Supply terkunci (vesting/treasury/pool/infra) + sabar (akumulasi/diam) =
// lantai; flip/distribusi = lantai retak.
//   D = clamp((terkunci% + sabar% − flip%) / 40, −1, +1)
//   D > +0.2 → dudukan kokoh : sapu bawah cenderung DIBELI BALIK (rebound)
//   D < −0.2 → dudukan retak : sapu bawah bisa jadi JATUH BERANTAI
export function bacaDudukan(m: MasukanLintasan): { D: number | null; bukti: string } {
  const h = m.holder;
  if (!h) return { D: null, bukti: 'FORMULA DUDUKAN: sikap holder tak terbaca — dudukan netral (jujur, tanpa angka karangan)' };
  const D = Math.round(clamp((h.terkunciPct + h.sabarPct - h.flipPct) / 40, -1, 1) * 1000) / 1000;
  const bukti = `FORMULA DUDUKAN: terkunci ${h.terkunciPct.toFixed(1)}% + sabar ${h.sabarPct.toFixed(1)}% − flip/distribusi ${h.flipPct.toFixed(1)}% ÷ 40 = ${D >= 0 ? '+' : ''}${D} (${D > 0.2 ? 'DUDUKAN KOKOH — sapu bawah rawan dibeli balik' : D < -0.2 ? 'DUDUKAN RETAK — distribusi menipiskan lantai' : 'DUDUKAN NETRAL'})`;
  return { D, bukti };
}

// ---------------- ORGAN 10 — PAPAN URUTAN (bukan teka-teki lagi) ----------------
// Keluhan pemilik: "masih nampak sulit dimengerti… masih jadikan banyak acuan
// seperti teka-teki". Papan menaruh SEMUA urutan + SEMUA koreksi + SEMUA sumber
// dalam satu lembar yang dibaca seperti cerita: M1 → M2 → M3, jalur, tembok
// waktu, bursa, holder — dan rumus setiap angka.
export type BarisPapan = {
  urutanKe: number; label: string; sisi: SisiMagnet; harga: number; jenis: string;
  tarikanMentah: number; skorFinal: number; arus: StatusArus;
  koreksiArus: number; koreksiBursa: number; koreksiKalender: number; koreksiGravitas: number;
  sisaKorbanBelakangPct: number | null;
  kalimat: string;
};
export type PapanUrutan = {
  at: string;
  baris: BarisPapan[];
  jalurKalimat: string | null;
  tembokKalimat: string | null;
  bursaKalimat: string; holderKalimat: string; gravitasKalimat: string | null;
  cerita: string;
  formula: string[];
};

function bangunPapan(urutanKoreksi: MagnetBerat[], arus: ArusMagnet[], jalur: JalurBaca | null, m: MasukanLintasan, dudukan: { D: number | null; bukti: string }): PapanUrutan {
  const baris: BarisPapan[] = [];
  urutanKoreksi.forEach((u, i) => {
    const a = arus.find((x) => x.harga === u.harga && x.sisi === u.sisi);
    const sisa = a?.ukur.bensinSisaPct ?? null;
    baris.push({
      urutanKe: i + 1,
      label: `M${i + 1}`,
      sisi: u.sisi, harga: u.harga, jenis: u.jenis,
      tarikanMentah: u.tarikan, skorFinal: u.tarikanKoreksi, arus: a?.status ?? 'ARUS-LEMAH',
      koreksiArus: Math.round((a?.koreksi ?? 1) * 1000) / 1000,
      koreksiBursa: u.koreksiBursa, koreksiKalender: u.koreksiKalender, koreksiGravitas: u.koreksiGravitas,
      sisaKorbanBelakangPct: sisa,
      kalimat: `M${i + 1} = $${u.harga.toPrecision(5)} (${u.jenis}, sisi ${u.sisi.toLowerCase()}) — tarikan mentah T ${u.tarikan} → SKOR FINAL ${u.tarikanKoreksi} (arus ${a?.status ?? '—'} ×${(a?.koreksi ?? 1).toFixed(2)} · bursa ×${u.koreksiBursa.toFixed(3)} · kalender ×${u.koreksiKalender.toFixed(3)} · gravitasi ×${u.koreksiGravitas.toFixed(3)})${sisa !== null ? ` · sisa korban di belakangnya ${(sisa * 100).toFixed(0)}%` : ''}`,
    });
  });
  const b = m.bursa, k = m.kalender, h = m.holder, g = m.gravitas;
  const bursaKalimat = b && b.devPct !== null && b.medianHarga
    ? `BURSA: median ${b.nSumber} sumber lintas-exchange $${b.medianHarga.toFixed(5)} vs venue $${m.harga.toPrecision(5)} (dev ${b.devPct >= 0 ? '+' : ''}${b.devPct.toFixed(2)}%) — ${b.devPct > 0.05 ? 'venue DI BAWAH konsensus: arus naik menuju median' : b.devPct < -0.05 ? 'venue DI ATAS konsensus: arus turun menuju median' : 'harga venue rata dengan konsensus lintas-bursa'}`
    : 'BURSA: median lintas-sumber belum terbaca — koreksi bursa jujur netral';
  const tembokKalimat = k && k.dinding.length
    ? `TEMBOOK WAKTU: "${k.dinding[0].kejadian}" ${k.dinding[0].tanggal} (${k.dinding[0].hariMenuju} hari lagi, ${k.dinding[0].tingkat}) — jalur yang melewatinya dipangkas; tekanan supply ${k.tekananBulanPct !== null ? `${k.tekananBulanPct.toFixed(2)}%/bulan` : 'magnitudo default'}`
    : 'TEMBOOK WAKTU: tidak ada peristiwa keras di jendela 45 hari';
  const holderKalimat = h
    ? `HOLDER: terkunci ${h.terkunciPct.toFixed(1)}% · sabar ${h.sabarPct.toFixed(1)}% · flip/distribusi ${h.flipPct.toFixed(1)}% → dudukan D ${dudukan.D ?? '—'} (${(dudukan.D ?? 0) > 0.2 ? 'kokoh — lantai dipertahankan' : (dudukan.D ?? 0) < -0.2 ? 'retak — lantai menipis' : 'netral'})`
    : 'HOLDER: sikap dompet belum terbaca — dudukan jujur netral';
  const gravitasKalimat = g && g.cm30
    ? `GRAVITASI: ${g.arah} — pusat massa volume 30 hari $${g.cm30.toFixed(5)}${g.gpct !== null ? ` (harga ${Math.abs(g.gpct).toFixed(1)}% di ${g.gpct > 0 ? 'atas' : 'bawah'} massa)` : ''}`
    : null;
  const jalurKalimat = jalur
    ? `JALUR: ${jalur.jalurUtama === 'MAMPIR' ? `MAMPIR-DULU p ${(jalur.pMampir * 100).toFixed(0)}% — harga ${jalur.mampir ? `mampir dulu ke ${jalur.mampir.sisi.toLowerCase()} $${jalur.mampir.harga.toPrecision(5)}` : 'mampir ke sisi lawan'} menyapu likuiditasnya, BARU loncat ke M1 $${jalur.M1.harga.toPrecision(5)}` : `LURUS p ${(jalur.pLurus * 100).toFixed(0)}% — harga langsung ke M1 $${jalur.M1.harga.toPrecision(5)} tanpa mampir ke sisi lawan`}`
    : null;
  const cerita = [
    `URUTAN TARIKAN SAAT INI: ${baris.slice(0, 3).map((b2) => `${b2.label} $${b2.harga.toPrecision(5)} (skor ${b2.skorFinal}, arus ${b2.arus})`).join(' → ')}${baris.length > 3 ? ` → ${baris.length - 3} level berikutnya di papan` : ''}.`,
    jalurKalimat ?? '',
    tembokKalimat,
    bursaKalimat,
    holderKalimat,
  ].filter(Boolean).join(' ');
  return {
    at: new Date().toISOString(),
    baris,
    jalurKalimat, tembokKalimat, bursaKalimat, holderKalimat, gravitasKalimat,
    cerita,
    formula: [
      'SKOR FINAL per level = T mentah × koreksiArus (candle 1j) × koreksiBursa (median lintas-exchange) × koreksiKalender (tembok tokenomik resmi) × koreksiGravitas (pusat massa 30 hari)',
      'koreksiBursa = clamp(1 + 0.20 × searah/1%, 0.80–1.20) — venue di bawah median lintas-bursa menopang sisi atas, di atas median menopang sisi bawah',
      'koreksiKalender = clamp(1 + 0.18 × searah × dekat-dinding × tegangan-supply, 0.82–1.18) — UNLOCK/VESTING menekan bawah, LISTING menopang atas',
      'koreksiGravitas = clamp(1 + 0.12 × searah, 0.88–1.12) — NARIK-ATAS memperkuat sisi atas, NARIK-BAWAH memperkuat sisi bawah',
      'dudukan D = clamp((terkunci% + sabar% − flip%)/40, −1..+1) — memutuskan rebound vs jatuh berantai & menyetel peluang jalur mampir',
    ],
  };
}

// ---------------- ingatan lintasan (bertahan restart) ----------------
type LintasanState = {
  v: 1; at: string; denyutKe: number; berikutId: number;
  terbuka: KeyakinanLintasan[]; selesai: KeyakinanLintasan[];
  jalurTerbuka: KeyakinanJalur[]; jalurSelesai: KeyakinanJalur[]; // v2
  kepahaman: Record<string, { n: number; benar: number }>;
  diary: { at: string; teks: string }[];
  tarikanTerakhir: { at: string; atas: number; bawah: number } | null;
};

function bacaState(): LintasanState {
  const def: LintasanState = {
    v: 1, at: '', denyutKe: 0, berikutId: 1,
    terbuka: [], selesai: [], jalurTerbuka: [], jalurSelesai: [], kepahaman: {}, diary: [], tarikanTerakhir: null,
  };
  try {
    fs.mkdirSync(DIR_LINTASAN, { recursive: true });
    if (fs.existsSync(FILE_STATE)) {
      const j = JSON.parse(fs.readFileSync(FILE_STATE, 'utf8')) as Partial<LintasanState> & { v?: number };
      if (j && Array.isArray(j.terbuka)) {
        const campur = { ...def, ...j } as LintasanState;
        campur.kepahaman = campur.kepahaman ?? {};
        campur.diary = Array.isArray(campur.diary) ? campur.diary : [];
        campur.selesai = Array.isArray(campur.selesai) ? campur.selesai : [];
        campur.v = 1;
        return campur;
      }
    }
  } catch { /* ingatan rusak — mulai baru, jujur */ }
  return def;
}

function tulisState(st: LintasanState): void {
  try {
    fs.mkdirSync(DIR_LINTASAN, { recursive: true });
    fs.writeFileSync(FILE_STATE, JSON.stringify(st));
  } catch { /* gagal simpan — jiwa tetap hidup di memori proses */ }
}

function catat(st: LintasanState, teks: string): void {
  st.diary.unshift({ at: new Date().toISOString(), teks });
  if (st.diary.length > CAP_DIARY) st.diary.length = CAP_DIARY;
}

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const log1p = (v: number) => Math.log1p(Math.max(0, v));
const fmtUsd = (v: number) => (v >= 1e6 ? `${(v / 1e6).toFixed(2)} jt` : v >= 1e3 ? `${(v / 1e3).toFixed(0)} rb` : `${Math.round(v)}`);

// usia dinding: berapa kali harga MENYENTUH level di 90 candle terakhir
// (untuk magnet likuidasi: sentuhan = likuiditas sudah dipanen sebagian)
function jumlahSentuhan(list: Magnet[], cs: Candle[], sisi: SisiMagnet): number {
  const win = cs.slice(-90);
  if (!win.length) return 0;
  let n = 0;
  for (const m of list) {
    for (const c of win) {
      if (sisi === 'ATAS' && c.h >= m.harga * 0.997) { n += 1; break; }
      if (sisi === 'BAWAH' && c.l <= m.harga * 1.003) { n += 1; break; }
    }
  }
  return n;
}

// ---------------- ORGAN 1 — FORMULA TARIKAN (terbuka) ----------------
function timbangTarikan(
  list: Magnet[], sisi: SisiMagnet, harga: number,
  m: MasukanLintasan, nSentuh: number,
): MagnetBerat[] {
  const totalBensin = m.bensinNaik + m.bensinTurun;
  const bensinSisi = sisi === 'ATAS' ? m.bensinNaik : m.bensinTurun;
  const bensinSisiPct = totalBensin > 0 ? bensinSisi / totalBensin : 0.5;
  // sisi sesak: funding positif → long membayar → magnet BAWAH kuat; negatif → magnet ATAS kuat
  const funding = m.modal?.funding.sekarang ?? 0;
  const sesakSisi = sisi === 'BAWAH'
    ? clamp((funding / 0.0009) * 0.6 + (m.orangRasioLong !== null ? (m.orangRasioLong - 0.5) * 2.4 : 0), 0, 1)
    : clamp((-funding / 0.0006) * 0.6 + (m.orangRasioLong !== null ? (0.5 - m.orangRasioLong) * 2.4 : 0), 0, 1);
  // arah OI: kombinasi ΔOI & Δharga (peta-waktu logika yang sama)
  let oiSisi = 0.3;
  if (m.oiD24j !== null) {
    const oiNaik = m.oiD24j > 0;
    const hargaNaik = (m.hargaDelta24j ?? 0) > 0;
    if (oiNaik && hargaNaik) oiSisi = sisi === 'ATAS' ? 1 : 0.15;
    else if (oiNaik && !hargaNaik) oiSisi = sisi === 'BAWAH' ? 1 : 0.15;
    else if (!oiNaik && hargaNaik) oiSisi = sisi === 'BAWAH' ? 0.6 : 0.35; // rally tanpa dana — rawan balik
    else oiSisi = sisi === 'ATAS' ? 0.6 : 0.35;
  }
  // whale: klasifikasi searah sisi
  const w = m.modal?.whaleTop.klasifikasi ?? null;
  const whaleSisi = sisi === 'ATAS'
    ? (w === 'PUMP_JUJUR' || w === 'MENGUMPULKAN' ? 0.9 : w === 'JEBAKAN' || w === 'WAR_POSISI' ? 0.1 : 0.4)
    : (w === 'JEBAKAN' || w === 'WAR_POSISI' ? 0.9 : w === 'PUMP_JUJUR' || w === 'MENGUMPULKAN' ? 0.1 : 0.4);
  // usia dinding: magnet MENTAH (0 sentuhan) = kuat; dinding bekas gigit melemah
  const usia = clamp(1 - nSentuh / 6, 0.15, 1);
  // korban kaskade 500-soal
  const kaskadeSisi = m.korbanKaskade
    ? (m.korbanKaskade === 'SHORT' ? (sisi === 'ATAS' ? 1 : 0.25) : (sisi === 'BAWAH' ? 1 : 0.25))
    : 0.4;

  return list.map((mg) => {
    const jarakPct = Math.abs(mg.harga / harga - 1) * 100;
    const kerapatan = clamp(log1p(mg.usd / 5e5) / 3, 0, 1);
    const gravitasi = clamp(1 - jarakPct / 12, 0, 1);
    const komponen = {
      kerapatan, gravitasi,
      arahBensin: bensinSisiPct,
      sisiSesak: sesakSisi,
      arahOI: oiSisi,
      whale: whaleSisi,
      usiaDinding: usia,
    };
    const W = { kerapatan: 0.26, gravitasi: 0.22, arahBensin: 0.16, sisiSesak: 0.12, arahOI: 0.10, whale: 0.08, usiaDinding: 0.06 };
    const tarikan = Math.round(100 * (W.kerapatan * kerapatan + W.gravitasi * gravitasi + W.arahBensin * bensinSisiPct
      + W.sisiSesak * sesakSisi + W.arahOI * oiSisi + W.whale * whaleSisi + W.usiaDinding * usia) * 10) / 10;
    const bukti: string[] = [
      `kerapatan korban ${fmtUsd(mg.usd)} di level ini → ${(kerapatan * 100).toFixed(0)}% (bobot 0.26)`,
      `jarak ${jarakPct.toFixed(2)}% → gravitasi ${(gravitasi * 100).toFixed(0)}% (bobot 0.22)`,
      `bensin ${sisi.toLowerCase()} ${bensinSisi}/${totalBensin} → ${(bensinSisiPct * 100).toFixed(0)}% (bobot 0.16)`,
      funding !== 0 || m.orangRasioLong !== null
        ? `sisi sesak: funding ${(funding * 100).toFixed(4)}%${m.orangRasioLong !== null ? ` · akun long ${(m.orangRasioLong * 100).toFixed(0)}%` : ''} → ${(sesakSisi * 100).toFixed(0)}% (bobot 0.12)`
        : `sisi sesak tak terbaca → default (bobot 0.12)`,
      `arah OI ${m.oiD24j !== null ? `${m.oiD24j > 0 ? '+' : ''}${m.oiD24j}% ΔOI (harga ${(m.hargaDelta24j ?? 0) > 0 ? '+' : ''}${m.hargaDelta24j ?? 0}%)` : 'tidak terbaca'} → ${(oiSisi * 100).toFixed(0)}% (bobot 0.10)`,
      `whale top-20 ${w ?? 'tidak terbaca'} → ${(whaleSisi * 100).toFixed(0)}% (bobot 0.08)`,
      `${nSentuh === 0 ? 'magnet MENTAH — belum pernah diuji harga 90 candle' : `sudah ${nSentuh}× disentuh 90 candle — dinding bekas gigit`} → ${(usia * 100).toFixed(0)}% (bobot 0.06)`,
      kaskadeSisi !== 0.4 ? `kaskade 500-soal korban ${m.korbanKaskade} → ${(kaskadeSisi * 100).toFixed(0)}% konteks` : `kaskade 500-soal netral → konteks tipis`,
    ];
    return {
      harga: mg.harga, jenis: mg.jenis, sisi, usd: mg.usd, jarakPct: Math.round(jarakPct * 100) / 100,
      tarikan, tarikanKoreksi: tarikan,
      koreksiArus: 1, koreksiBursa: 1, koreksiKalender: 1, koreksiGravitas: 1, buktiV3: [], // diisi denyut (v3)
      komponen, bukti, narasi: mg.narasi,
    };
  });
}

// ---------------- ORGAN 2 — POLA LINTASAN BERNAMA ----------------
function bacaPola(urutan: MagnetBerat[], m: MasukanLintasan): PolaLintasan | null {
  if (!urutan.length) return null;
  const atasMax = Math.max(...urutan.filter((u) => u.sisi === 'ATAS').map((u) => u.tarikan), 0);
  const bawahMax = Math.max(...urutan.filter((u) => u.sisi === 'BAWAH').map((u) => u.tarikan), 0);
  if (atasMax <= 0 || bawahMax <= 0) return null; // satu sisi kosong — bukan lintasan, cuma satu jalur
  const M1 = urutan[0];
  const sisiLawan: SisiMagnet = M1.sisi === 'ATAS' ? 'BAWAH' : 'ATAS';
  const lawanCand = urutan.filter((u) => u.sisi === sisiLawan).sort((a, b) => b.tarikan - a.tarikan)[0] ?? null;
  const marginTarikan = Math.round((atasMax - bawahMax) * 10) / 10;
  const funding = m.modal?.funding.sekarang ?? 0;
  const totalShort = m.modal?.likuidasi?.totalShortUsd ?? 0;
  const totalLong = m.modal?.likuidasi?.totalLongUsd ?? 0;
  const sisaFuelAtasM1 = M1.sisi === 'ATAS' && totalShort > 0
    ? (m.modal?.likuidasi?.topShort ?? []).filter((t) => t.harga > M1.harga).reduce((s, t) => s + t.usd, 0) / totalShort
    : 1;
  const sisaFuelBawahM1 = M1.sisi === 'BAWAH' && totalLong > 0
    ? (m.modal?.likuidasi?.topLong ?? []).filter((t) => t.harga < M1.harga).reduce((s, t) => s + t.usd, 0) / totalLong
    : 1;
  const akumAktif = !!m.akumulasiKlasifikasi && /AKUMULASI|SENYAP|TANDA/i.test(m.akumulasiKlasifikasi);
  const spotNet = m.modal?.whale.spotNet ?? 0;
  const wkl = m.modal?.whaleTop.klasifikasi ?? '';
  const emaBalik = m.ema21 > 0 ? m.ema21 : M1.harga;
  // E11/F2 — BUKTI LIKUIDASI RIIL: bila magnet riil 24 jam sejajar M1 (±2%),
  // jejak per-order NYATA (WS Bybit/Binance + REST Gate) menguatkan rantai;
  // bila tidak, sumber riil diakui diam — tidak ada yang dikarang.
  const magnetRiil = m.modal?.likuidasiRiil?.magnetRiil ?? null;
  const riilCocok = magnetRiil != null
    && ((M1.sisi === 'ATAS' && magnetRiil.sisi === 'short') || (M1.sisi === 'BAWAH' && magnetRiil.sisi === 'long'))
    && Math.abs(magnetRiil.harga / M1.harga - 1) * 100 <= 2;
  const buktiRiil = riilCocok && magnetRiil
    ? `BUKTI LIKUIDASI RIIL: jejak per-order 24 jam terkonsentrasi di $${magnetRiil.harga.toPrecision(5)} (${magnetRiil.sisi}, +${magnetRiil.jarakPct.toFixed(1)}%) — $${Math.round(magnetRiil.usd).toLocaleString('id-ID')} likuidasi NYATA; M1 bukan tebakan`
    : null;

  // GANTUNG-DUA-SISI: tarikan dua sisi nyaris sama
  if (Math.abs(marginTarikan) <= 8) {
    const lawan = lawanCand!;
    const balik = M1.sisi === 'ATAS'
      ? urutan.filter((u) => u.sisi === 'BAWAH').sort((a, b) => b.tarikan - a.tarikan)[0]
      : urutan.filter((u) => u.sisi === 'ATAS').sort((a, b) => b.tarikan - a.tarikan)[0];
    return {
      pola: 'GANTUNG-DUA-SISI', judul: POLA_DEFS['GANTUNG-DUA-SISI'], arahPertama: M1.sisi === 'ATAS' ? 'NAIK' : 'TURUN',
      marginTarikan, M1: { harga: M1.harga, jenis: M1.jenis, sisi: M1.sisi, tarikan: M1.tarikan, usd: M1.usd },
      lawan: { harga: lawan.harga, jenis: lawan.jenis, tarikan: lawan.tarikan },
      lanjutan: balik ? { tipe: 'REBOUND_KE', harga: balik.harga, label: `magnet sisi ${balik.sisi.toLowerCase()} ${balik.harga.toPrecision(5)}`, dasar: [`tarikan dua sisi cuma beda ${Math.abs(marginTarikan)} poin (<8) — pasar belum memilih sisi; setelah sisi kuat disentuh, sisi lain jadi tujuan balik`] } : null,
      rantai: [
        `tarikan atas ${atasMax.toFixed(1)} vs bawah ${bawahMax.toFixed(1)} — SELISIH TIPIS: ini bukan pasar satu arah, ini pasar mundur-maju`,
        `M1 = magnet ${M1.sisi.toLowerCase()} $${M1.harga.toPrecision(5)} (T ${M1.tarikan}) paling dulu tertarik karena ${M1.bukti[0]}`,
        `setelah M1 disentuh, tarikan berpindah ke sisi ${sisiLawan.toLowerCase()} (likuiditas sisi M1 sudah dipanen) — target balik $${balik?.harga.toPrecision(5) ?? '—'}`,
        `bukan pola berantai: tidak ada sisi dominan — kaskade butuh margin tarikan ≥8 poin`,
        ...(buktiRiil ? [buktiRiil] : []),
      ],
      alasanTidakLain: `margin tarikan ${Math.abs(marginTarikan)} poin < 8 — dua sisi sama kuat, pola berantai dilarang lahir (otak tidak memaksakan arah yang tidak ada buktinya)`,
    };
  }

  if (M1.sisi === 'ATAS') {
    const antukTarget = urutan.filter((u) => u.sisi === 'BAWAH').sort((a, b) => b.tarikan - a.tarikan)[0];
    const M2 = urutan.filter((u) => u.sisi === 'ATAS' && u.harga > M1.harga + 0.001).sort((a, b) => a.harga - b.harga)[0] ?? null;
    const bensinTipis = sisaFuelAtasM1 < 0.30 && totalShort > 0;
    const rallyTua = funding >= 0.0006 || wkl === 'JEBAKAN' || wkl === 'DISTRIBUSI' || m.squeezeAktif === false && (m.modal?.whale.spotNet ?? 0) < -5e4;
    if (bensinTipis || rallyTua) {
      return {
        pola: 'SAPU-NAIK-LALU-ANTUK', judul: POLA_DEFS['SAPU-NAIK-LALU-ANTUK'], arahPertama: 'NAIK',
        marginTarikan, M1: { harga: M1.harga, jenis: M1.jenis, sisi: 'ATAS', tarikan: M1.tarikan, usd: M1.usd },
        lawan: lawanCand ? { harga: lawanCand.harga, jenis: lawanCand.jenis, tarikan: lawanCand.tarikan } : null,
        lanjutan: antukTarget
          ? { tipe: 'ANTUK_KE', harga: antukTarget.harga, label: `magnet bawah $${antukTarget.harga.toPrecision(5)} (${antukTarget.jenis})`, dasar: bensinTipis
              ? [`sisa korban short di atas M1 tinggal ${(sisaFuelAtasM1 * 100).toFixed(0)}% — setelah M1 terbakar, dorongan naik HABIS di level itu`]
              : [funding >= 0.0006 ? `funding ${(funding * 100).toFixed(4)}% — rally menua saat M1 tercapai` : '', `whale top-20 ${wkl} — posisi besar melawan kelanjutan naik`].filter(Boolean) }
          : { tipe: 'ANTUK_KE', harga: Math.round(emaBalik * 1e7) / 1e7, label: `EMA21 $${emaBalik.toPrecision(5)}`, dasar: ['tidak ada magnet bawah dominan — antuk ke EMA21 (mean-reversion standar)'] },
        rantai: [
          `urutan tarikan: M1 magnet ${M1.jenis} $${M1.harga.toPrecision(5)} (T ${M1.tarikan}) ditarik DULU — gravitasi & korban terpadat`,
          `KAKI-1: harga diseret ke atas menyapu ${fmtUsd(M1.usd)} short — bukan karena bullish, tapi karena likuiditas menggantung di situ`,
          `KAKI-2: di M1 bensin naik tinggal ${(sisaFuelAtasM1 * 100).toFixed(0)}%${rallyTua ? ' + rally sudah tua (funding/whale/spot negatif)' : ''} — harga ANTUK turun ke $${(antukTarget?.harga ?? emaBalik).toPrecision(5)}`,
          `jawaban "naik lalu turun, atau turun dulu?" — TURUN DULU TIDAK: tarikan bawah ${bawahMax.toFixed(1)} < atas ${atasMax.toFixed(1)} (selisih ${Math.abs(marginTarikan)} poin), jadi sapu atas yang MULAI dulu, turunnya SETELAHnya`,
          ...(buktiRiil ? [buktiRiil] : []),
        ],
        alasanTidakLain: `bukan SISIR-NAIK-BERANTAI: sisa bensin di atas M1 ${(sisaFuelAtasM1 * 100).toFixed(0)}% ${bensinTipis ? '(<30% — tidak cukup untuk kaki kedua naik)' : 'dan rally tua'} — kaskade butuh bensin padat`,
      };
    }
    return {
      pola: 'SISIR-NAIK-BERANTAI', judul: POLA_DEFS['SISIR-NAIK-BERANTAI'], arahPertama: 'NAIK',
      marginTarikan, M1: { harga: M1.harga, jenis: M1.jenis, sisi: 'ATAS', tarikan: M1.tarikan, usd: M1.usd },
      lawan: lawanCand ? { harga: lawanCand.harga, jenis: lawanCand.jenis, tarikan: lawanCand.tarikan } : null,
      lanjutan: M2
        ? { tipe: 'LANJUT_KE', harga: M2.harga, label: `magnet atas kedua $${M2.harga.toPrecision(5)} (${M2.jenis})`, dasar: [`sisa korban short di atas M1 masih ${(sisaFuelAtasM1 * 100).toFixed(0)}% — bensin kaskade belum habis`, `bensin naik ${m.bensinNaik} vs turun ${m.bensinTurun} — pasar masih menyisir ke atas`] }
        : null,
      rantai: [
        `urutan tarikan: M1 magnet ${M1.jenis} $${M1.harga.toPrecision(5)} (T ${M1.tarikan}) — korban ${fmtUsd(M1.usd)}, magnet ${nSentuhAtas(M1)} dinding`,
        `KAKI-1: harga diseret naik menyapu M1 — squeeze bensinnya ada di sisi short yang tergantung`,
        M2 ? `KAKI-2: setelah M1 terbakar, magnet atas berikutnya $${M2.harga.toPrecision(5)} (T ${M2.tarikan}) jadi tarikan baru — SISIR berlanjut` : `KAKI-2: tidak ada magnet atas kedua — setelah M1 peta berhenti di ISTIRAHAT (bukan fantasi lanjut)`,
        `jawaban "turun dulu?" — TIDAK: tarikan bawah ${bawahMax.toFixed(1)} kalah ${Math.abs(marginTarikan)} poin dari atas, dan bensin bawah bukan sisi yang menyala hari ini`,
        ...(buktiRiil ? [buktiRiil] : []),
      ],
      alasanTidakLain: `bukan SAPU-NAIK-LALU-ANTUK: sisa bensin di atas M1 ${(sisaFuelAtasM1 * 100).toFixed(0)}% (≥30%), funding ${(funding * 100).toFixed(4)}%, whale ${wkl || '—'} — belum ada tanda bensin habis`,
    };
  }

  // M1 BAWAH
  const M2b = urutan.filter((u) => u.sisi === 'BAWAH' && u.harga < M1.harga - 0.001).sort((a, b) => b.harga - a.harga)[0] ?? null;
  const reboundTarget = urutan.filter((u) => u.sisi === 'ATAS').sort((a, b) => a.harga - b.harga)[0];
  const reboundAlasan: string[] = [];
  if (akumAktif) reboundAlasan.push(`akumulasi senyap spot ${m.akumulasiKlasifikasi} — orang besar MENAMPUNG saat harga diseret turun`);
  if (spotNet > 5e4) reboundAlasan.push(`netflow whale spot positif ${fmtUsd(spotNet)} — dana segar masuk, bukan kabur`);
  if (wkl === 'PUMP_JUJUR' || wkl === 'MENGUMPULKAN') reboundAlasan.push(`whale top-20 ${wkl} — pemain besar di sisi beli`);
  // v3 DUDUKAN: holder kokoh → sapu bawah cenderung dibeli balik (rebound),
  // bukan jatuh berantai; dudukan retak → kaskade bawah lebih layak
  const dudukanPola = bacaDudukan(m);
  if (dudukanPola.D !== null && dudukanPola.D > 0.2) reboundAlasan.push(`dudukan holder kokoh (D ${dudukanPola.D}) — ${m.holder?.teks ?? 'supply besar terkunci/sabar'}`);
  const jatuhBerantai = m.korbanKaskade === 'LONG' && !akumAktif && spotNet <= 0 && (dudukanPola.D === null || dudukanPola.D <= 0.2);
  if (jatuhBerantai || (!reboundAlasan.length && sisaFuelBawahM1 > 0.45 && totalLong > 0)) {
    return {
      pola: 'JATUH-BERANTAI', judul: POLA_DEFS['JATUH-BERANTAI'], arahPertama: 'TURUN',
      marginTarikan, M1: { harga: M1.harga, jenis: M1.jenis, sisi: 'BAWAH', tarikan: M1.tarikan, usd: M1.usd },
      lawan: lawanCand ? { harga: lawanCand.harga, jenis: lawanCand.jenis, tarikan: lawanCand.tarikan } : null,
      lanjutan: M2b ? { tipe: 'LANJUT_KE', harga: M2b.harga, label: `magnet bawah kedua $${M2b.harga.toPrecision(5)} (${M2b.jenis})`, dasar: [`sisa korban long di bawah M1 masih ${(sisaFuelBawahM1 * 100).toFixed(0)}% — kaskade level-2 terpasang`, m.korbanKaskade === 'LONG' ? `kaskade 500-soal: korban LONG (hukum kasus: banjir long → harga turun mayoritas)` : ''] } : null,
      rantai: [
        `urutan tarikan: M1 magnet ${M1.jenis} $${M1.harga.toPrecision(5)} (T ${M1.tarikan}) — korban ${fmtUsd(M1.usd)} long menggantung di bawah`,
        `KAKI-1: harga diseret TURUN dulu menyapu long — tarikan bawah ${bawahMax.toFixed(1)} menang ${Math.abs(marginTarikan)} poin dari atas ${atasMax.toFixed(1)}`,
        M2b ? `KAKI-2: jebol M1, korban berikutnya di $${M2b.harga.toPrecision(5)} tersapu (domino likuidasi)` : `KAKI-2: tidak ada magnet bawah kedua — setelah M1 cenderung berhenti/mantul (jujur: peta berhenti di ISTIRAHAT)`,
        `jawaban "naik dulu?" — TIDAK: tidak ada tanda akumulasi menampung (${akumAktif ? 'terdeteksi' : 'tidak terdeteksi'}), spot net ${fmtUsd(spotNet)}${dudukanPola.D !== null ? `, dudukan holder ${dudukanPola.D} (${dudukanPola.D < -0.2 ? 'retak — lantai menipis' : 'netral'})` : ''}`,
        ...(buktiRiil ? [buktiRiil] : []),
      ],
      alasanTidakLain: `bukan SAPU-TURUN-LALU-REBOUND: ${akumAktif ? 'ternyata akumulasi aktif' : 'tidak ada akumulasi senyap, spot net tidak positif, whale tidak di sisi beli'} — sapuan tanpa penampung lanjut jatuh`,
    };
  }
  return {
    pola: 'SAPU-TURUN-LALU-REBOUND', judul: POLA_DEFS['SAPU-TURUN-LALU-REBOUND'], arahPertama: 'TURUN',
    marginTarikan, M1: { harga: M1.harga, jenis: M1.jenis, sisi: 'BAWAH', tarikan: M1.tarikan, usd: M1.usd },
    lawan: lawanCand ? { harga: lawanCand.harga, jenis: lawanCand.jenis, tarikan: lawanCand.tarikan } : null,
    lanjutan: reboundTarget
      ? { tipe: 'REBOUND_KE', harga: reboundTarget.harga, label: `magnet atas terdekat $${reboundTarget.harga.toPrecision(5)} (${reboundTarget.jenis})`, dasar: reboundAlasan }
      : { tipe: 'REBOUND_KE', harga: Math.round(emaBalik * 1e7) / 1e7, label: `EMA21 $${emaBalik.toPrecision(5)}`, dasar: [...reboundAlasan, 'tidak ada magnet atas dominan — rebound dikalibrasi ke EMA21'] },
    rantai: [
      `urutan tarikan: M1 magnet ${M1.jenis} $${M1.harga.toPrecision(5)} (T ${M1.tarikan}) ditarik DULU — ${fmtUsd(M1.usd)} long jadi bensin turun`,
      `KAKI-1: harga diseret turun menyapu M1 — ini sapu likuiditas, bukan patah struktur`,
      `KAKI-2: ${reboundAlasan.length ? reboundAlasan.join('; ') : 'penampung terbaca'} — harga REBOUND ke $${(reboundTarget?.harga ?? emaBalik).toPrecision(5)}`,
      `jawaban "malah turun terus?" — TIDAK: sisa korban long di bawah M1 ${(sisaFuelBawahM1 * 100).toFixed(0)}% + tanda penampung — turunnya BERHENTI di M1`,
      ...(buktiRiil ? [buktiRiil] : []),
    ],
    alasanTidakLain: `bukan JATUH-BERANTAI: ada penampung (${reboundAlasan.join(', ') || 'konteks akumulasi'}) — sapu bawah dengan penampung = bahan bakar rebound, bukan domino`,
  };
}

function nSentuhAtas(m: MagnetBerat): string {
  return m.komponen.usiaDinding >= 0.99 ? 'MENTAH (belum diuji)' : `bekas gigit ${Math.round((1 - m.komponen.usiaDinding) * 6)}×`;
}

// ---------------- v2 ORGAN 5 — PEMBACA-ARUS per magnet (candle 1j NYATA) ----------------
// Diagnosa akar keluhan pemilik: magnet dinilai TARIKANNYA, tidak pernah dinilai
// ARUSNYA — jadi fatamorgana & jebakan sementara tampil sekelas dengan arus
// sungguhan. Organ ini mengukur empat hal dari data intraday nyata:
//   sentuhan : berapa candle 1j menyentuh level (dinding bekas gigit)
//   sweep    : berapa candle DITUSUK (h/l menembus) lalu TUTUP BALIK (c di sisi lain)
//              — likuiditas dipanen dan harga menolak lanjut = jebakan sementara
//   tembus   : berapa candle ditutup MELAMPAUI level — arus sungguhan menembus
//   arusMasuk: tubuh 4 candle terakhir menarik KE level atau MENJAUH (-1..+1)
// lalu memvonis: ARUS-NYATA / ARUS-LEMAH / JEBAKAN-SEMENTARA / FATAMORGANA
// dan mengoreksi tarikan: urutan M1..Mn yang tampil = urutan yang DITOPANG ARUS.
function atr1hPct(cs: Candle[]): number {
  const s = cs.slice(-15);
  if (s.length < 2) return 0;
  const tr = s.slice(1).map((c, i) => Math.max(c.h - c.l, Math.abs(c.c - s[i].c), Math.abs(c.l - s[i].c)) / Math.max(s[i].c, 1e-12) * 100);
  return tr.reduce((a, b) => a + b, 0) / tr.length;
}

export function bacaArus(urutan: MagnetBerat[], m: MasukanLintasan): ArusMagnet[] {
  const cs = m.candles1h.length >= 24 ? m.candles1h.slice(-96) : [];
  const atr = cs.length ? atr1hPct(cs) : 0;
  const totalShort = m.modal?.likuidasi?.totalShortUsd ?? 0;
  const totalLong = m.modal?.likuidasi?.totalLongUsd ?? 0;
  const oiSurut = m.oiD24j !== null && m.oiD24j < 0;

  return urutan.map((u) => {
    const atas = u.sisi === 'ATAS';
    let sentuhan = 0, sweep = 0, tembus = 0;
    for (const c of cs) {
      if (atas) {
        if (c.h >= u.harga * 0.997) sentuhan += 1;
        if (c.h >= u.harga && c.c < u.harga * 0.997) sweep += 1;
        if (c.c >= u.harga) tembus += 1;
      } else {
        if (c.l <= u.harga * 1.003) sentuhan += 1;
        if (c.l <= u.harga && c.c > u.harga * 1.003) sweep += 1;
        if (c.c <= u.harga) tembus += 1;
      }
    }
    // arusMasuk: tubuh 4 candle terakhir — searah level = menuju, melawan = menjauh
    // (dinormalisasi ATR 1j supaya tidak berat sebelah pada candle ber-tubuh lebar)
    const ekor = cs.slice(-4);
    let tubuh = 0;
    for (const c of ekor) tubuh += atas ? (c.c - c.o) : (c.o - c.c);
    const rataTubuh = ekor.length ? tubuh / ekor.length : 0;
    const skala = atr > 0 ? atr : 1; // dinormalisasi ATR 1j — bukan angka rekaan
    const arusMasukN = Math.max(-1, Math.min(1, (rataTubuh / Math.max(u.harga, 1e-12)) / (skala / 100)));
    const jarakPct = u.jarakPct;
    const jarakAtr = atr > 0 ? jarakPct / atr : Infinity;
    // bensin di BELAKANG magnet: korban yang belum terpanen setelah level itu
    const bensinSisaPct = atas
      ? (totalShort > 0 ? (m.modal?.likuidasi?.topShort ?? []).filter((t) => t.harga > u.harga).reduce((s, t) => s + t.usd, 0) / totalShort : null)
      : (totalLong > 0 ? (m.modal?.likuidasi?.topLong ?? []).filter((t) => t.harga < u.harga).reduce((s, t) => s + t.usd, 0) / totalLong : null);

    // ---- vonis arus (urutan pengecekan penting: fatamorgana tak terjangkau dulu) ----
    let status: StatusArus;
    const bukti: string[] = [];
    if (!cs.length) {
      status = 'ARUS-LEMAH';
      bukti.push('candle 1j belum tersedia — organ arus jujur: tidak menebak tanpa data intraday');
    } else if (jarakAtr > 24) {
      status = 'FATAMORGANA';
      bukti.push(`jarak ${jarakPct.toFixed(2)}% = ${jarakAtr.toFixed(0)}× ATR 1j (${atr.toFixed(2)}%) — di luar jangkauan jendela 24 jam: tampak menarik, tak terjangkau`);
    } else if (sweep >= 2 && tembus === 0) {
      status = 'JEBAKAN-SEMENTARA';
      bukti.push(`${sweep}× DITUSUK (h/l menembus level) dan ${sweep}× TUTUP BALIK di 96 candle 1j — likuiditas dipanen, harga menolak menetap di sisi ini`);
      bukti.push(`0× ditutup melampaui level — arus belum pernah sungguh-sungguh melintasi ${u.harga.toPrecision(5)}`);
    } else if (bensinSisaPct !== null && bensinSisaPct < 0.18 && (oiSurut || sweep >= 2)) {
      status = 'FATAMORGANA';
      bukti.push(`sisa korban di belakang level hanya ${(bensinSisaPct * 100).toFixed(0)}% dari total ${atas ? 'short' : 'long'}${oiSurut ? ' + OI 24j surut' : ''}${sweep >= 2 ? ` + ${sweep}× sweep` : ''} — bensin gerak habis di belakangnya`);
    } else if (tembus >= 1 || arusMasukN >= 0.5 || (sweep === 0 && sentuhan === 0 && bensinSisaPct !== null && bensinSisaPct > 0.45)) {
      status = 'ARUS-NYATA';
      if (tembus >= 1) bukti.push(`${tembus}× candle 1j ditutup melampaui level 96 candle terakhir — arus sungguhan pernah melintas`);
      if (arusMasukN >= 0.5) bukti.push(`arus masuk +${(arusMasukN * 100).toFixed(0)}%: tubuh 4 candle terakhir menarik KE level (${(rataTubuh / Math.max(u.harga, 1e-12) * 100).toFixed(3)}%/candle vs ATR 1j ${atr.toFixed(2)}%)`);
      if (tembus === 0 && sweep === 0) bukti.push(`dinding MENTAH (0 sentuhan 1j, 0 sweep) dengan ${(bensinSisaPct! * 100).toFixed(0)}% korban menunggu di belakangnya — likuiditas belum dipanen`);
    } else {
      status = 'ARUS-LEMAH';
      bukti.push(`sentuhan ${sentuhan}×, sweep ${sweep}×, tembus ${tembus}×, arus masuk ${(arusMasukN * 100).toFixed(0)}% — bukti tipis dua arah, tidak dipaksakan`);
    }
    if (bensinSisaPct !== null) bukti.push(`sisa korban di belakang level ${(bensinSisaPct * 100).toFixed(0)}%${jarakAtr !== Infinity ? ` · jarak ${jarakPct.toFixed(2)}% = ${jarakAtr.toFixed(1)}× ATR 1j` : ''}`);

    const koreksi = status === 'ARUS-NYATA' ? 1 : status === 'ARUS-LEMAH' ? 0.9 : status === 'JEBAKAN-SEMENTARA' ? 0.85 : 0.6;
    return {
      harga: u.harga, jenis: u.jenis, sisi: u.sisi, status,
      tarikan: u.tarikan, tarikanKoreksi: Math.round(u.tarikan * koreksi * 10) / 10, koreksi,
      bukti,
      ukur: { sentuhan1h: sentuhan, sweep1h: sweep, tembus1h: tembus, arusMasuk: Math.round(arusMasukN * 100) / 100, jarakAtr: jarakAtr === Infinity ? -1 : Math.round(jarakAtr * 10) / 10, bensinSisaPct: bensinSisaPct === null ? null : Math.round(bensinSisaPct * 1000) / 1000 },
    };
  });
}

// ---------------- v2 ORGAN 6 — PETA JALUR antar-level (LURUS vs MAMPIR-DULU) ----------------
// Menjawab persis keluhan: "tampaknya akan tembak ke m1, namun turun dulu ke m3,
// baru loncat ke m1" — jalur mampir kini DIUMUMKAN SEBELUM kejadian dengan peluang
// dan bukti, dan diadili candle 1j (DITEPATI/JALUR-SALAH/MELEWAT).
function sesakSisiLawanKe(m: MasukanLintasan, sisiMampir: SisiMagnet): number {
  const funding = m.modal?.funding.sekarang ?? 0;
  const rasio = m.orangRasioLong;
  if (sisiMampir === 'BAWAH') return (funding >= 0.0006 || (rasio !== null && rasio >= 0.58)) ? 1 : 0;
  return (funding <= -0.0002 || (rasio !== null && rasio <= 0.42)) ? 1 : 0;
}

export function bacaJalur(
  urutanKoreksi: MagnetBerat[],
  arus: ArusMagnet[],
  st: LintasanState,
  m: MasukanLintasan,
): JalurBaca | null {
  if (!urutanKoreksi.length) return null;
  const M1 = urutanKoreksi[0];
  const arusDari = (harga: number, sisi: SisiMagnet) => arus.find((a) => a.harga === harga && a.sisi === sisi);
  const arusM1 = arusDari(M1.harga, M1.sisi);
  const sisiMampir: SisiMagnet = M1.sisi === 'ATAS' ? 'BAWAH' : 'ATAS';
  const bensinSisiMampirPct = m.bensinNaik + m.bensinTurun > 0
    ? (sisiMampir === 'ATAS' ? m.bensinNaik : m.bensinTurun) / (m.bensinNaik + m.bensinTurun)
    : 0.5;

  // kandidat mampir: sisi lawan, DEKAT (≤4%), tarikan koreksi layak (≥50% M1), bukan fatamorgana
  const kandidat = urutanKoreksi
    .filter((u) => u.sisi === sisiMampir && u.tarikanKoreksi >= 0.5 * M1.tarikanKoreksi && u.jarakPct <= 4)
    .filter((u) => arusDari(u.harga, u.sisi)?.status !== 'FATAMORGANA');
  const mampir = kandidat.length
    ? [...kandidat].sort((a, b) => (b.tarikanKoreksi - a.tarikanKoreksi) || (a.jarakPct - b.jarakPct))[0]
    : null;
  const arusMampir = mampir ? arusDari(mampir.harga, mampir.sisi) : undefined;

  const akurasiJalur = (jenis: string): { a: number | null; n: number } => {
    const kp = st.kepahaman[`JALUR:${jenis}`];
    if (!kp || kp.n < POLA_MIN || kp.n === 0) return { a: null, n: kp?.n ?? 0 };
    return { a: kp.benar / kp.n, n: kp.n };
  };

  let buktiMampir: string[] = [];
  let pMampir = 0;
  if (mampir && arusMampir) {
    const dekat = Math.max(0, Math.min(1, 1 - mampir.jarakPct / 4));
    const arusKeMampir = Math.max(0, arusMampir.ukur.arusMasuk);
    const mentah = arusMampir.ukur.sweep1h === 0 && arusMampir.ukur.sentuhan1h === 0 ? 1 : 0.3;
    const ekonomi = M1.jarakPct > 2 * mampir.jarakPct ? 1 : 0.25;
    pMampir = 0.20
      + 0.22 * bensinSisiMampirPct
      + 0.14 * sesakSisiLawanKe(m, sisiMampir)
      + 0.12 * dekat
      + 0.12 * arusKeMampir
      + 0.10 * ekonomi
      + 0.10 * mentah;
    if (arusMampir.status === 'JEBAKAN-SEMENTARA') pMampir *= 0.65; // sudah dipanen — tidak dikunjungi lagi
    // v3 DUDUKAN: holder kokoh → sapu bawah dibeli balik lalu lanjut (mampir naik);
    // holder retak → mampir bawah berisiko jadi jatuh berantai (mampir turun)
    const dudJalur = bacaDudukan(m);
    if (mampir.sisi === 'BAWAH' && dudJalur.D !== null) {
      if (dudJalur.D > 0.2) { pMampir = clamp(pMampir * 1.1, 0.05, 0.85); }
      else if (dudJalur.D < -0.2) { pMampir = clamp(pMampir * 0.88, 0.05, 0.85); }
    }
    // kepahaman jalur (≥4 sampel) memodulasi — bentuk jalur yang sering salah didiskon
    const rep = akurasiJalur('MAMPIR');
    if (rep.a !== null) pMampir *= 0.75 + 0.5 * rep.a;
    pMampir = Math.round(Math.max(0.05, Math.min(0.85, pMampir)) * 100) / 100;
    buktiMampir = [
      `bensin sisi ${sisiMampir.toLowerCase()} ${(bensinSisiMampirPct * 100).toFixed(0)}% dari total bensin — korban di arah mampir masih padat (bobot 0.22)`,
      `${sesakSisiLawanKe(m, sisiMampir) ? 'sisi sesak: funding/kerumunan menunjuk sapuan dulu ke ' + sisiMampir.toLowerCase() + ' (bobot 0.14)' : 'sisi tidak sesak — sapuan lawan tidak dipaksa (bobot 0.14)'}`,
      `mampir dekat: ${mampir.jarakPct.toFixed(2)}% dari harga (bobot 0.12 × ${(dekat * 100).toFixed(0)}%)`,
      `arus masuk ke mampir ${(arusMampir.ukur.arusMasuk * 100).toFixed(0)}% (tubuh 4 candle 1j terakhir) (bobot 0.12)`,
      `${M1.jarakPct > 2 * mampir.jarakPct ? `M1 ${M1.jarakPct.toFixed(2)}% jauhnya > 2× jarak mampir — ekonomi jalur: sapu yang dekat dulu (bobot 0.10)` : 'jarak M1 tak jauh lebih panjang dari mampir — ekonomi jalur netral (bobot 0.10)'}`,
      `${mentah === 1 ? 'mampir MENTAH (0 sentuhan/0 sweep 1j) — likuiditas belum dipanen (bobot 0.10)' : 'mampir bekas digigit — sebagian likuiditas sudah dipanen (bobot 0.10 × 0.3)'}`,
      arusMampir.status === 'JEBAKAN-SEMENTARA' ? '⚠ mampir sendiri jebakan sementara (sudah sering ditusuk-tutup-balik) — peluang dipangkas ×0.65' : `arus mampir: ${arusMampir.status}`,
      dudJalur.D !== null && mampir.sisi === 'BAWAH' && dudJalur.D > 0.2 ? `dudukan holder kokoh (D ${dudJalur.D}) — sapu bawah cenderung dibeli balik lalu lanjut ke M1 (modulasi ×1.10)` : dudJalur.D !== null && mampir.sisi === 'BAWAH' && dudJalur.D < -0.2 ? `dudukan holder retak (D ${dudJalur.D}) — mampir bawah berisiko jadi jatuh berantai, bukan mampir rebound (modulasi ×0.88)` : `dudukan holder ${dudJalur.D ?? 'tak terbaca'} — modulasi tidak menyala`,
      rep.a !== null ? `rekam jejak jalur MAMPIR: ${(rep.a * 100).toFixed(0)}% benar dari ${rep.n} sampel — modulasi ×${(0.75 + 0.5 * rep.a).toFixed(2)}` : `rekam jejak jalur MAMPIR belum cukup (${rep.n}/4 sampel) — belum memodulasi`,
    ];
  }
  const pLurus = Math.round((1 - pMampir) * 100) / 100;

  const buktiLurus = [
    `tarikan koreksi M1 ${M1.tarikanKoreksi} (arus ${arusM1?.status ?? '—'}) vs lawan ${sisiMampir.toLowerCase()} ${Math.max(...urutanKoreksi.filter((u) => u.sisi === sisiMampir).map((u) => u.tarikanKoreksi), 0)} — selisih menopang arus langsung`,
    mampir ? `lawan terdekat ${mampir.jarakPct.toFixed(2)}% dengan arus ${arusMampir?.status} — bukan sisi yang menyala` : `tidak ada magnet sisi ${sisiMampir.toLowerCase()} layak mampir (jarak >4% / tarikan koreksi <50% M1 / fatamorgana)`,
    `arus masuk ke M1 ${(arusM1?.ukur.arusMasuk ?? 0) * 100 >= 0 ? '+' : ''}${((arusM1?.ukur.arusMasuk ?? 0) * 100).toFixed(0)}% — tubuh candle 1j terakhir ${((arusM1?.ukur.arusMasuk ?? 0) >= 0 ? 'searah' : 'melawan')} M1`,
  ];

  const jalurUtama: 'LURUS' | 'MAMPIR' = pMampir > 0.5 ? 'MAMPIR' : 'LURUS';
  return {
    jalurUtama,
    M1: { harga: M1.harga, jenis: M1.jenis, sisi: M1.sisi, tarikan: M1.tarikan, tarikanKoreksi: M1.tarikanKoreksi, arus: arusM1?.status ?? 'ARUS-LEMAH' },
    mampir: mampir && arusMampir ? { harga: mampir.harga, jenis: mampir.jenis, sisi: mampir.sisi, tarikanKoreksi: mampir.tarikanKoreksi, jarakPct: mampir.jarakPct, arus: arusMampir.status } : null,
    pLurus, pMampir,
    buktiLurus, buktiMampir,
    alasanTidakLain: jalurUtama === 'MAMPIR'
      ? `bukan LURUS: ${pMampir >= 0.5 ? `peluang mampir ${(pMampir * 100).toFixed(0)}% > 50% — bensin sisi mampir padat dan/atau sisi sesak; pasar biasanya menyapu dulu yang dekat` : ''} — tapi tetap diadili: kalau harga langsung ke M1 tanpa mampir, prediksi ini ditandai JALUR-SALAH`
      : `bukan MAMPIR: ${mampir ? `peluang mampir hanya ${(pMampir * 100).toFixed(0)}% (bensin/arus sisi mampir lemah${arusMampir?.status === 'JEBAKAN-SEMENTARA' ? ', mampir sudah dipanen' : ''})` : 'tidak ada kandidat mampir layak'} — kalau harga malah mampir dulu, prediksi ini ditandai JALUR-SALAH`,
  };
}

// ---------------- v2 — adili prediksi jalur terbuka (candle 1j nyata) ----------------
function jawabJalurTerbuka(st: LintasanState, cs: Candle[], now: number): string[] {
  const acara: string[] = [];
  for (const b of st.jalurTerbuka) {
    if (b.status !== 'TERBUKA') continue;
    const mulai = Date.parse(b.at);
    const batas = Date.parse(b.deadlineAt);
    const win = cs.filter((c) => c.t > mulai);
    if (!win.length) continue;
    const kena = (harga: number, arah: 'ATAS' | 'BAWAH') => win.find((c) => (arah === 'ATAS' ? c.h >= harga : c.l <= harga));
    const tM1 = kena(b.m1.harga, b.m1.sisi);
    const tMampir = b.mampir ? kena(b.mampir.harga, b.mampir.sisi) : null;
    const sisiLawan: 'ATAS' | 'BAWAH' = b.m1.sisi === 'ATAS' ? 'BAWAH' : 'ATAS';
    const tLawan = b.lawan && (!b.mampir || Math.abs(b.lawan.harga - b.mampir.harga) / Math.max(b.mampir.harga, 1e-12) >= 0.002)
      ? kena(b.lawan.harga, sisiLawan)
      : null;

    let status: KeyakinanJalur['status'] | null = null;
    let cerita = '';
    if (b.jalur === 'MAMPIR') {
      if (tMampir && tM1 && tMampir.t < tM1.t && (!tLawan || tMampir.t <= tLawan.t)) {
        status = 'DITEPATI';
        cerita = `JALUR MAMPIR TERBAYAR: harga MAMPIR dulu ke ${b.mampir!.jenis} $${b.mampir!.harga.toPrecision(5)} (${new Date(tMampir.t).toLocaleString('id-ID')}), BARU loncat ke M1 $${b.m1.harga.toPrecision(5)} (${new Date(tM1.t).toLocaleString('id-ID')}) — bentuk "mampir dulu, baru loncat" yang dulu mengelabui kini diprediksi SEBELUM kejadian`;
      } else if (tM1 && (!tMampir || tM1.t < tMampir.t)) {
        status = 'JALUR-SALAH';
        cerita = `JALUR SALAH: harga langsung ke M1 $${b.m1.harga.toPrecision(5)} TANPA mampir ke ${b.mampir ? `$${b.mampir.harga.toPrecision(5)}` : 'sisi lawan'}${tMampir ? ` (mampir baru tersentuh setelahnya)` : ''} — prediksi MAMPIR-DULU gagal, bentuk arus dibaca keliru`;
      } else if (tLawan && (!tMampir || tLawan.t < tMampir.t) && (!tM1 || tLawan.t < tM1.t)) {
        status = 'JALUR-SALAH';
        cerita = `JALUR SALAH: harga lari ke magnet jauh ${b.lawan!.jenis} $${b.lawan!.harga.toPrecision(5)} lebih dulu — bukan mampir dekat, bukan M1`;
      } else if (now > batas) {
        status = 'MELEWAT';
        cerita = `kedaluwarsa 24j: ${tMampir ? 'mampir tersentuh tapi M1 tak kunjung loncat' : 'tidak ada yang terwujud'} — dihitung SALAH konservatif`;
      }
    } else {
      if (tM1 && (!tMampir || tM1.t < tMampir.t) && (!tLawan || tM1.t < tLawan.t)) {
        status = 'DITEPATI';
        cerita = `JALUR LURUS TERBAYAR: harga menuju M1 $${b.m1.harga.toPrecision(5)} TANPA mampir ke sisi lawan (${new Date(tM1.t).toLocaleString('id-ID')}) — arus satu arah terbaca benar`;
      } else if (tMampir && (!tM1 || tMampir.t < tM1.t)) {
        status = 'JALUR-SALAH';
        cerita = `JALUR SALAH: harga MAMPIR dulu ke ${b.mampir!.jenis} $${b.mampir!.harga.toPrecision(5)} sebelum M1 — bentuk mampir yang kini bisa dibaca, tapi kali ini prediksi LURUS keliru`;
      } else if (tLawan && (!tM1 || tLawan.t < tM1.t)) {
        status = 'JALUR-SALAH';
        cerita = `JALUR SALAH: harga lari ke ${b.lawan!.jenis} $${b.lawan!.harga.toPrecision(5)} lebih dulu — langsung melawan prediksi LURUS`;
      } else if (now > batas) {
        status = 'MELEWAT';
        cerita = `kedaluwarsa 24j tanpa sentuhan M1 $${b.m1.harga.toPrecision(5)} — dihitung SALAH konservatif`;
      }
    }
    if (status) {
      b.status = status;
      b.dijawabAt = new Date(now).toISOString();
      b.cerita = cerita;
      nilaiKepahaman(st, `JALUR:${b.jalur}`, status === 'DITEPATI');
      acara.push(`${b.id} (jalur ${b.jalur}) ${status}`);
    }
  }
  const selesaiBaru = st.jalurTerbuka.filter((b) => b.status !== 'TERBUKA');
  if (selesaiBaru.length) {
    st.jalurSelesai = [...selesaiBaru, ...st.jalurSelesai].slice(0, 40);
    st.jalurTerbuka = st.jalurTerbuka.filter((b) => b.status === 'TERBUKA');
    for (const a of acara) catat(st, a);
  }
  return acara;
}

// ---------------- ORGAN 3+4 — denyut: jawab, lahirkan, kesaksian ----------------
export async function denyutLintasan(m: MasukanLintasan): Promise<LintasanJiwa> {
  const st = bacaState();
  const now = Date.now();
  st.denyutKe += 1;
  st.at = new Date(now).toISOString();
  const jujur: string[] = [];

  // PERBAIKAN PENGADILAN v2: dulu prediksi "diadili candle 1j" tapi diberi makan
  // candle HARIAN — sapuan intraday mengaburkan pengadilan. Kini candle 1j nyata.
  const csAdil = m.candles1h.length >= 24 ? m.candles1h : m.candles1d;

  // 1) jawab keyakinan pola + prediksi jalur terbuka pakai candle 1j nyata
  const acara = jawabTerbuka(st, csAdil, now);
  const acaraJalur = jawabJalurTerbuka(st, csAdil, now);

  // 2) timbang tarikan SEMUA magnet (dua sisi, satu formula)
  const nSentuhAtasL = jumlahSentuhan(m.magnets.atas, m.candles1d, 'ATAS');
  const nSentuhBawahL = jumlahSentuhan(m.magnets.bawah, m.candles1d, 'BAWAH');
  const beratAtas = timbangTarikan(m.magnets.atas, 'ATAS', m.harga, m, nSentuhAtasL);
  const beratBawah = timbangTarikan(m.magnets.bawah, 'BAWAH', m.harga, m, nSentuhBawahL);
  const semua = [...beratAtas, ...beratBawah];
  const urutan = [...semua].sort((a, b) => b.tarikan - a.tarikan).slice(0, 6);
  const tarikanAtas = beratAtas.length ? Math.max(...beratAtas.map((b) => b.tarikan)) : 0;
  const tarikanBawah = beratBawah.length ? Math.max(...beratBawah.map((b) => b.tarikan)) : 0;
  st.tarikanTerakhir = { at: st.at, atas: tarikanAtas, bawah: tarikanBawah };

  // 2b) v2 PEMBACA-ARUS + v3 PENGAYAAN: vonis arus dari candle 1j nyata, lalu
  // tarikan koreksi FINAL = T × arus × bursa × kalender × gravitasi — empat
  // sumber daya baru kini ikut memutuskan urutan M1..Mn
  const arus = bacaArus(semua, m);
  const dudukan = bacaDudukan(m);
  for (const a of arus) {
    const mb = semua.find((x) => x.harga === a.harga && x.sisi === a.sisi);
    if (!mb) continue;
    const bursa = koreksiBursa(m, mb.sisi);
    const kalender = koreksiKalender(m, mb.sisi);
    const gravitas = koreksiGravitas(m, mb.sisi);
    mb.koreksiArus = a.koreksi;
    mb.koreksiBursa = bursa.faktor;
    mb.koreksiKalender = kalender.faktor;
    mb.koreksiGravitas = gravitas.faktor;
    mb.buktiV3 = [bursa.bukti, kalender.bukti, gravitas.bukti];
    mb.tarikanKoreksi = Math.round(mb.tarikan * a.koreksi * bursa.faktor * kalender.faktor * gravitas.faktor * 10) / 10;
  }
  const urutanKoreksi = [...semua].sort((a, b) => b.tarikanKoreksi - a.tarikanKoreksi).slice(0, 6);
  if (urutan[0] && urutanKoreksi[0] && urutan[0].harga !== urutanKoreksi[0].harga) {
    const lama = arus.find((a) => a.harga === urutan[0].harga && a.sisi === urutan[0].sisi);
    catat(st, `M1 BERPINDAH oleh koreksi arus: ${urutan[0].sisi} $${urutan[0].harga.toPrecision(5)} (T ${urutan[0].tarikan}, arus ${lama?.status ?? '—'}) digeser ke ${urutanKoreksi[0].sisi} $${urutanKoreksi[0].harga.toPrecision(5)} (T' ${urutanKoreksi[0].tarikanKoreksi}) — fatamorgana/jebakan tidak boleh jadi M1 hanya karena tarikan mentahnya tinggi`);
  }

  // 3) baca pola lintasan (dari urutan KOREKSI — arus yang memutuskan) + peta jalur
  const pola = bacaPola(urutanKoreksi, m);
  const jalur = bacaJalur(urutanKoreksi, arus, st, m);

  // 4) lahirkan keyakinan baru (anti-dobel 4 jam per M1+polA)
  if (pola && M1Layak(pola)) {
    const aturan: string[] = [`POLA:${pola.pola}`];
    if ((m.modal?.funding.sekarang ?? 0) >= 0.0006) aturan.push('FUNDING-PANAS');
    if ((m.orangRasioLong ?? 0.5) >= 0.58) aturan.push('KERUMUNAN-SESAK');
    if ((m.modal?.whaleTop.klasifikasi ?? '') === 'JEBAKAN' || (m.modal?.whaleTop.klasifikasi ?? '') === 'DISTRIBUSI') aturan.push('WHALE-ANTI-KERUMUNAN');
    if ((m.modal?.whale.spotNet ?? 0) < 0) aturan.push('SPOT-NEGATIF');
    if ((m.modal?.whale.spotNet ?? 0) > 0) aturan.push('SPOT-POSITIF');
    if (m.oiD24j !== null && m.oiD24j > 0) aturan.push('OI-TUMBUH');
    if (m.oiD24j !== null && m.oiD24j < 0) aturan.push('OI-SURUT');
    if (aturan.includes('FUNDING-PANAS') || aturan.includes('KERUMUNAN-SESAK')) aturan.push('KASKADE-KORBAN');
    if (urutanKoreksi[0] && urutanKoreksi[0].komponen.usiaDinding >= 0.99) aturan.push('MAGNET-MENTAH');
    if (pola.pola === 'SAPU-NAIK-LALU-ANTUK') aturan.push('BENSIN-TIPIS-DI-ATAS');
    if (m.squeezeSkor >= 55 || m.squeezeAktif) aturan.push('SQUEEZE-SKOR-TINGGI');
    if (m.akumulasiKlasifikasi && /AKUMULASI|SENYAP/i.test(m.akumulasiKlasifikasi)) aturan.push('AKUMULASI-SENYAP');

    // komponen K terbuka
    const marginNorm = clamp(Math.abs(pola.marginTarikan) / 30, 0, 1);
    const konsistensi = ([
      m.oiD24j !== null, (m.orangRasioLong ?? 0) > 0, m.modal?.likuidasi !== null,
      Math.abs(m.modal?.whale.spotNet ?? 0) > 0, (m.modal?.whaleTop.klasifikasi ?? '') !== '',
      m.korbanKaskade !== null, m.magnets.atas.length + m.magnets.bawah.length >= 3,
    ].filter(Boolean).length) / 7;
    const rep = bacaAkurasiPola(st, pola.pola);
    const akurasiPola = rep.akurasi ?? 0.5;
    const buktiNyata = clamp(log1p(pola.M1.usd / 5e5) / 3, 0, 1);
    const lama = st.terbuka.find((x) => x.pola === pola.pola && Math.abs(x.m1.harga - pola.M1.harga) / pola.M1.harga < 0.002);
    const umurJam = lama ? (now - Date.parse(lama.at)) / JAM : 0;
    const kesegaran = umurJam === 0 ? 1 : Math.max(0, 1 - umurJam / 8);
    const K = Math.max(0.05, Math.min(0.92,
      0.25 + 0.20 * marginNorm + 0.18 * konsistensi + 0.15 * akurasiPola + 0.12 * buktiNyata + 0.10 * kesegaran));

    const id = `L${String(st.berikutId).padStart(3, '0')}`;
    const baru: KeyakinanLintasan = {
      id, at: st.at, pola: pola.pola, arahPertama: pola.arahPertama,
      m1: { harga: pola.M1.harga, jenis: pola.M1.jenis, sisi: pola.M1.sisi, tarikan: pola.M1.tarikan },
      lawan: pola.lawan ? { harga: pola.lawan.harga, jenis: pola.lawan.jenis } : null,
      lanjutan: pola.lanjutan ? { tipe: pola.lanjutan.tipe, harga: pola.lanjutan.harga, label: pola.lanjutan.label } : null,
      deadlineAt: new Date(now + 24 * JAM).toISOString(),
      keyakinan: Math.round(K * 1000) / 1000,
      komponen: {
        marginTarikan: Math.round(marginNorm * 1000) / 1000, konsistensi: Math.round(konsistensi * 1000) / 1000,
        akurasiPola: Math.round(akurasiPola * 1000) / 1000, buktiNyata: Math.round(buktiNyata * 1000) / 1000,
        kesegaran: Math.round(kesegaran * 1000) / 1000,
      },
      dasar: `${pola.pola}: M1 ${pola.M1.sisi} ${pola.M1.harga.toPrecision(5)} (T ${pola.M1.tarikan}) ditarik dulu, lalu ${pola.lanjutan ? `${pola.lanjutan.tipe} ${pola.lanjutan.harga.toPrecision(5)}` : 'berhenti (ISTIRAHAT)'}`,
      aturan: Array.from(new Set(aturan)), status: 'TERBUKA',
    };
    const dobel = st.terbuka.some((x) => x.pola === baru.pola && Math.abs(x.m1.harga - baru.m1.harga) / Math.max(baru.m1.harga, 1e-9) < 0.002 && now - Date.parse(x.at) < 4 * JAM);
    if (!dobel && st.terbuka.length < CAP_TERBUKA) {
      st.terbuka.push(baru);
      catat(st, `${id} LAHIR — ${baru.pola}: urutan M1 ${baru.m1.sisi} $${baru.m1.harga.toPrecision(5)} ditarik dulu (T ${baru.m1.tarikan}, margin ${pola.marginTarikan > 0 ? '+' : ''}${pola.marginTarikan} poin), lalu ${baru.lanjutan ? `${baru.lanjutan.tipe} $${baru.lanjutan.harga.toPrecision(5)}` : 'ISTIRAHAT'}; deadline 24j; K=${baru.keyakinan} (margin ${baru.komponen.marginTarikan} · konsistensi ${baru.komponen.konsistensi} · akurasi-pola ${baru.komponen.akurasiPola} · bukti ${baru.komponen.buktiNyata} · kesegaran ${baru.komponen.kesegaran})`);
    } else if (dobel) {
      catat(st, `${id} ditolak lahir — masih ada prediksi pola sama dengan M1 sama berumur <4 jam (anti-dobel)`);
    } else {
      catat(st, `${id} ditolak lahir — kapasitas keyakinan terbuka penuh (${CAP_TERBUKA}); yang lama diadili dulu`);
    }

    // 4b) v2 PETA JALUR — prediksi jalur LURUS/MAMPIR lahir bersama pola, diumumkan
    // SEBELUM kejadian, diadili candle 1j: mampir-dulu-ke-m3-loncat-ke-m1 bukan lagi
    // kejutan, melainkan bentuk arus yang diprediksi dan diberi rapor.
    if (jalur && st.jalurTerbuka.length < CAP_JALUR_TERBUKA) {
      const pUtama = jalur.jalurUtama === 'MAMPIR' ? jalur.pMampir : jalur.pLurus;
      const kpJ = st.kepahaman[`JALUR:${jalur.jalurUtama}`];
      const akJ = kpJ && kpJ.n >= POLA_MIN ? kpJ.benar / kpJ.n : 0.5; // muda → netral, tidak berani pintar
      const arusM1 = arus.find((a) => a.harga === jalur.M1.harga && a.sisi === jalur.M1.sisi);
      const KJ = Math.max(0.05, Math.min(0.90,
        0.30 + 0.28 * pUtama + 0.16 * konsistensi + 0.16 * akJ + 0.10 * (arusM1?.status === 'ARUS-NYATA' ? 1 : 0.3)));
      const idJ = `J${String(st.berikutId).padStart(3, '0')}`;
      const dobelJ = st.jalurTerbuka.some((x) => x.jalur === jalur.jalurUtama
        && Math.abs(x.m1.harga - jalur.M1.harga) / Math.max(jalur.M1.harga, 1e-9) < 0.002
        && now - Date.parse(x.at) < 4 * JAM);
      if (!dobelJ) {
        st.berikutId += 1;
        const jalurBaru: KeyakinanJalur = {
          id: idJ, at: st.at, jalur: jalur.jalurUtama,
          m1: { harga: jalur.M1.harga, jenis: jalur.M1.jenis, sisi: jalur.M1.sisi, tarikanKoreksi: jalur.M1.tarikanKoreksi },
          mampir: jalur.mampir ? { harga: jalur.mampir.harga, jenis: jalur.mampir.jenis, sisi: jalur.mampir.sisi } : null,
          lawan: pola.lawan ? { harga: pola.lawan.harga, jenis: pola.lawan.jenis } : null,
          pUtama,
          deadlineAt: new Date(now + 24 * JAM).toISOString(),
          keyakinan: Math.round(KJ * 1000) / 1000,
          dasar: jalur.jalurUtama === 'MAMPIR'
            ? `JALUR MAMPIR-DULU (p ${(pUtama * 100).toFixed(0)}%): harga mampir dulu ke ${jalur.mampir ? `${jalur.mampir.sisi.toLowerCase()} $${jalur.mampir.harga.toPrecision(5)}` : 'sisi lawan'} menyapu likuiditasnya, BARU loncat ke M1 ${jalur.M1.sisi.toLowerCase()} $${jalur.M1.harga.toPrecision(5)} — bentuk "turun dulu ke m3, baru loncat ke m1" yang dulu mengelabui`
            : `JALUR LURUS (p ${(pUtama * 100).toFixed(0)}%): harga langsung ke M1 ${jalur.M1.sisi.toLowerCase()} $${jalur.M1.harga.toPrecision(5)} TANPA mampir ke sisi lawan — kalau harga malah mampir dulu, prediksi ditandai JALUR-SALAH`,
          status: 'TERBUKA',
        };
        st.jalurTerbuka.push(jalurBaru);
        catat(st, `${idJ} LAHIR — jalur ${jalur.jalurUtama} (p ${(pUtama * 100).toFixed(0)}%): ${jalur.jalurUtama === 'MAMPIR' ? `mampir ${jalur.mampir ? `$${jalur.mampir.harga.toPrecision(5)}` : 'sisi lawan'} dulu, baru loncat ke M1 $${jalur.M1.harga.toPrecision(5)}` : `langsung ke M1 $${jalur.M1.harga.toPrecision(5)}`}; deadline 24j; K=${jalurBaru.keyakinan} (p ${pUtama} · konsistensi ${konsistensi.toFixed(2)} · akurasi-jalur ${akJ.toFixed(2)} · arus-M1 ${arusM1?.status ?? '—'})`);
      }
    }
  } else if (pola) {
    catat(st, `pola ${pola.pola} terbaca tapi tidak layak lahir — tarikan M1 ${pola.M1.tarikan} < 42 atau margin terlalu tipis; otak menolak menebak tanpa kekuatan`);
  }

  // 5) kalibrasi agregat + kepahaman (pola + jalur)
  const nTerjawab = st.selesai.length;
  const nBenar = st.selesai.filter((b) => b.status === 'DITEPATI').length;
  const nJalurTerjawab = st.jalurSelesai.length;
  const nJalurBenar = st.jalurSelesai.filter((b) => b.status === 'DITEPATI').length;
  const kepahaman = kepahamanList(st);

  // 6) VITAMIN — kesaksian top-2 ke dewan AR-E12
  const kesaksian: KesaksianLintasan[] = [];
  const urutKey = [...st.terbuka].sort((a, b) => b.keyakinan - a.keyakinan).slice(0, 2);
  for (const b of urutKey) {
    const rep = bacaAkurasiPola(st, b.pola);
    const reputasi = rep.akurasi !== null ? Math.max(0.2, Math.min(0.9, rep.akurasi)) : 0.6;
    kesaksian.push({
      dari: `OTAK-LINTASAN:${b.id}`,
      vote: b.arahPertama === 'NAIK' ? 'NAIK' : 'TURUN',
      kekuatan: Math.round(b.keyakinan * (0.45 + 0.55 * reputasi) * 1000) / 1000,
      cara: `${b.pola} — urutan: ${b.m1.sisi} $${b.m1.harga.toPrecision(5)} (T ${b.m1.tarikan}) ditarik DULU sebelum ${b.lawan ? `lawan $${b.lawan.harga.toPrecision(5)}` : '—'}, lalu ${b.lanjutan ? `${b.lanjutan.tipe} $${b.lanjutan.harga.toPrecision(5)}` : 'ISTIRAHAT'} 24j, K=${b.keyakinan}, rekam jejak pola ${rep.akurasi !== null ? `${(rep.akurasi * 100).toFixed(0)}% (${rep.n} sampel)` : `${rep.n} sampel terjawab`} — prediksi urutan+lanjutan yang bisa DIBUKTIKAN salah (bukan "hmm naik turun ya")`,
    });
  }

  // 6b) VITAMIN v2 — kesaksian JALUR ke dewan: bentuk arus antar-level ikut memutuskan
  const jTop = [...st.jalurTerbuka].sort((a, b) => b.keyakinan - a.keyakinan)[0];
  if (jTop) {
    const kpJ = st.kepahaman[`JALUR:${jTop.jalur}`];
    const repJ = kpJ && kpJ.n >= POLA_MIN ? kpJ.benar / kpJ.n : null;
    const reputJ = repJ !== null ? Math.max(0.2, Math.min(0.9, repJ)) : 0.6;
    kesaksian.push({
      dari: `OTAK-LINTASAN-JALUR:${jTop.id}`,
      vote: jTop.m1.sisi === 'ATAS' ? 'NAIK' : 'TURUN',
      kekuatan: Math.round(jTop.keyakinan * (0.45 + 0.55 * reputJ) * 1000) / 1000,
      cara: `jalur ${jTop.jalur} (p ${(jTop.pUtama * 100).toFixed(0)}%, K=${jTop.keyakinan}) — ${jTop.jalur === 'MAMPIR' ? `harga MAMPIR dulu ke ${jTop.mampir ? `${jTop.mampir.sisi.toLowerCase()} $${jTop.mampir.harga.toPrecision(5)}` : 'sisi lawan'} menyapu likuiditasnya, BARU loncat ke M1 $${jTop.m1.harga.toPrecision(5)}` : `langsung ke M1 $${jTop.m1.harga.toPrecision(5)} tanpa mampir`} — bentuk arus antar-level diumumkan SEBELUM kejadian & diadili candle 1j, rekam jejak jalur ${repJ !== null ? `${(repJ * 100).toFixed(0)}% (${kpJ?.n} sampel)` : `${kpJ?.n ?? 0} sampel`}`,
    });
  }

  const vitamin = {
    aktif: kesaksian.length > 0,
    teks: kesaksian.length
      ? `${kesaksian.length} prediksi lintasan bersuara (${kesaksian.map((k) => `${k.dari.replace('OTAK-LINTASAN:', '')}=${k.vote}`).join(', ')}) dikirim ke dewan AR-E12 (bobot 0.09) · ${st.terbuka.length} prediksi pola + ${st.jalurTerbuka.length} prediksi jalur diawasi · jalur utama ${jalur?.jalurUtama ?? '—'}${jalur ? ` (p ${((jalur.jalurUtama === 'MAMPIR' ? jalur.pMampir : jalur.pLurus) * 100).toFixed(0)}%)` : ''} · ${kepahaman.length} pola/aturan/jalur diberi rapor — arus antar-level ikut memutuskan`
      : 'tak ada prediksi lintasan layak saat ini (tarikan tipis / magnet satu sisi kosong) — otak lintasan tetap menimbang dan jujur menunggu, TIDAK memaksakan pola',
  };

  const papan = bangunPapan(urutanKoreksi, arus, jalur, m, dudukan);
  const jiwa: LintasanJiwa = {
    at: st.at, denyutKe: st.denyutKe, harga: m.harga,
    urutan: urutanKoreksi, // v2: urutan tampil = urutan KOREKSI ARUS (M1..Mn ditopang arus, T mentah tetap tampil)
    tarikanAtas: Math.round(tarikanAtas * 10) / 10, tarikanBawah: Math.round(tarikanBawah * 10) / 10,
    pola,
    arus,
    jalur,
    papan, // v3 PENGAYAAN: satu lembar cerita — urutan + jalur + tembok + bursa + holder
    keyakinanTerbuka: st.terbuka,
    keyakinanSelesai: st.selesai.slice(0, 12),
    jalurTerbuka: st.jalurTerbuka,
    jalurSelesai: st.jalurSelesai.slice(0, 12),
    jalurKalibrasi: { nTerjawab: nJalurTerjawab, nBenar: nJalurBenar, akurasi: nJalurTerjawab > 0 ? nJalurBenar / nJalurTerjawab : 0 },
    kalibrasi: { nTerjawab, nBenar, akurasi: nTerjawab > 0 ? nBenar / nTerjawab : 0 },
    kepahaman,
    kesaksian,
    diary: st.diary,
    vitamin,
    jujur: [
      ...jujur,
      'URUT_SALAH dihitung salah penuh (magnet lawan tersentuh dulu = prediksi urutan gagal, bukan "hampir benar")',
      'MELEWAT dihitung SALAH (konservatif) — janji pola yang tak terwujud dianggap kegagalan, bukan dihapus',
      'pola muda (<4 sampel) TIDAK boleh memodulasi keyakinan — otak tidak berani pintar tanpa bukti',
      'magnet MENTAH (belum diuji harga 90 candle) menang atas dinding bekas gigit — likuiditas yang sudah dipanen tak menarik lagi',
      'margin tarikan <8 poin = GANTUNG-DUA-SISI — otak dilarang menebak arah tunggal saat dua sisi sama kuat',
      'v2: arus dibaca dari candle 1j NYATA — sweep (tusuk-lalu-tutup-balik) = jebakan sementara, bukan arus; fatamorgana (jarak >24× ATR 1j / bensin habis di belakangnya) didiskon dari tarikan tampil',
      'v2: urutan M1..Mn yang tampil memakai tarikan KOREKSI arus — debat m1/m2 berakhir pada urutan yang ditopang arus, T mentah tetap tampil apa adanya',
      'v2: jalur mampir (turun dulu ke m3, baru loncat ke m1) diumumkan SEBELUM kejadian & diadili candle 1j — JALUR-SALAH dihitung salah penuh',
      'v3: SKOR FINAL = T × koreksiArus(1j) × koreksiBursa(median lintas-exchange) × koreksiKalender(tokenomik resmi) × koreksiGravitas(pusat massa) — empat sumber daya baru ikut memutuskan urutan, tiap faktor tampil dengan rumusnya di papan',
      'v3: dudukan holder (dompet-hold) memutuskan rebound vs jatuh berantai dan menyetel peluang jalur mampir — D = (terkunci% + sabar% − flip%)/40',
      'v3: papan urutan = M1..Mn + jalur + tembok waktu + bursa + holder dalam satu lembar cerita — peta waktu berhenti menjadi teka-teki',
    ],
  };
  tulisState(st);
  return jiwa;
}

function M1Layak(pola: PolaLintasan): boolean {
  return pola.M1.tarikan >= 42;
}

// ---------------- jawab keyakinan terbuka — candle 1j nyata ----------------
function jawabTerbuka(st: LintasanState, cs: Candle[], now: number): string[] {
  const acara: string[] = [];
  for (const b of st.terbuka) {
    if (b.status !== 'TERBUKA') continue;
    const mulai = Date.parse(b.at);
    const batas = Date.parse(b.deadlineAt);
    const win = cs.filter((c) => c.t > mulai);
    if (!win.length) continue;
    const kena = (harga: number, arah: 'ATAS' | 'BAWAH') => win.find((c) => (arah === 'ATAS' ? c.h >= harga : c.l <= harga));
    const m1Kena = kena(b.m1.harga, b.m1.sisi);
    const lawanKena = b.lawan ? kena(b.lawan.harga, b.m1.sisi === 'ATAS' ? 'BAWAH' : 'ATAS') : null;

    if (!m1Kena && lawanKena) {
      // magnet lawan tersentuh dulu — URUTAN SALAH
      b.status = 'URUT_SALAH';
      b.dijawabAt = new Date(lawanKena.t).toISOString();
      b.hargaAkhir = lawanKena.c;
      b.cerita = `URUTAN SALAH: magnet ${b.lawan!.jenis} $${b.lawan!.harga.toPrecision(5)} (${b.m1.sisi === 'ATAS' ? 'bawah' : 'atas'}) tersentuh DULU pada ${new Date(lawanKena.t).toLocaleString('id-ID')} sebelum M1 $${b.m1.harga.toPrecision(5)} — pasar menarik sisi lain; pola ${b.pola} gagal di kaki pertama`;
      for (const k of b.aturan) nilaiKepahaman(st, k, false);
      acara.push(`${b.id} (${b.pola}) URUT_SALAH — magnet lawan ditarik duluan`);
      continue;
    }
    if (m1Kena) {
      // KAKI-1 benar — lanjut adili KAKI-2 dari candle SETELAH sentuhan M1
      b.kaki1At = new Date(m1Kena.t).toISOString();
      const setelah = win.filter((c) => c.t > m1Kena.t);
      const lanj = b.lanjutan;
      const arahLanj: 'ATAS' | 'BAWAH' | null = lanj ? (lanj.tipe === 'ANTUK_KE' ? 'BAWAH' : lanj.tipe === 'REBOUND_KE' ? 'ATAS' : (b.arahPertama === 'NAIK' ? 'ATAS' : 'BAWAH')) : null;
      const lanjKena = lanj && arahLanj ? setelah.find((c) => (arahLanj === 'ATAS' ? c.h >= lanj.harga : c.l <= lanj.harga)) : null;
      const lawanLanj = b.lawan ? setelah.find((c) => (b.m1.sisi === 'ATAS' ? c.l <= b.lawan!.harga : c.h >= b.lawan!.harga)) : null;
      if (lanjKena && (!lawanLanj || lanjKena.t <= lawanLanj.t)) {
        b.status = 'DITEPATI';
        b.dijawabAt = new Date(lanjKena.t).toISOString();
        b.hargaAkhir = lanjKena.c;
        b.cerita = `DUA KAKI TERBAYAR: M1 ${b.m1.sisi} $${b.m1.harga.toPrecision(5)} disentuh ${new Date(m1Kena.t).toLocaleString('id-ID')}, lalu ${b.lanjutan?.tipe ?? 'lanjutan'} $${b.lanjutan?.harga.toPrecision(5)} tercapai pada ${new Date(lanjKena.t).toLocaleString('id-ID')} — pola ${b.pola} terbaca pasar`;
        for (const k of b.aturan) nilaiKepahaman(st, k, true);
        acara.push(`${b.id} (${b.pola}) DITEPATI — ${b.cerita}`);
      } else if (lawanLanj && (!lanjKena || lawanLanj.t < lanjKena.t)) {
        b.status = 'GAGAL';
        b.dijawabAt = new Date(lawanLanj.t).toISOString();
        b.hargaAkhir = lawanLanj.c;
        b.cerita = `KAKI-1 benar (M1 tersentuh), tapi lanjutan GAGAL: harga jebol sampai ${b.lawan!.jenis} $${b.lawan!.harga.toPrecision(5)} pada ${new Date(lawanLanj.t).toLocaleString('id-ID')} sebelum ${b.lanjutan ? b.lanjutan.harga.toPrecision(5) : '—'} — balikan arah ekstrem lebih dulu`;
        for (const k of b.aturan) nilaiKepahaman(st, k, false);
        acara.push(`${b.id} (${b.pola}) GAGAL — kaki-2 terpental ke sisi lawan`);
      } else if (now > batas) {
        b.status = 'MELEWAT';
        b.dijawabAt = new Date(now).toISOString();
        b.hargaAkhir = cs.length ? cs[cs.length - 1].c : b.m1.harga;
        b.cerita = `KAKI-1 benar tapi kedaluwarsa tanpa lanjutan ${b.lanjutan ? `$${b.lanjutan.harga.toPrecision(5)}` : ''} — dihitung SALAH konservatif: pola separuh terwujud tak dianggap menang`;
        for (const k of b.aturan) nilaiKepahaman(st, k, false);
        acara.push(`${b.id} (${b.pola}) MELEWAT — kaki-1 benar, kaki-2 tak terwujud`);
      }
      continue;
    }
    if (now > batas) {
      b.status = 'MELEWAT';
      b.dijawabAt = new Date(now).toISOString();
      b.hargaAkhir = cs.length ? cs[cs.length - 1].c : b.m1.harga;
      b.cerita = `kedaluwarsa 24j tanpa sentuhan M1 $${b.m1.harga.toPrecision(5)} (juga tanpa lawan) — prediksi urutan tidak terwujud, dihitung SALAH konservatif`;
      for (const k of b.aturan) nilaiKepahaman(st, k, false);
      acara.push(`${b.id} (${b.pola}) MELEWAT — M1 tak pernah tertarik`);
    }
  }
  // pindahkan selesai
  const selesaiBaru = st.terbuka.filter((b) => b.status !== 'TERBUKA');
  if (selesaiBaru.length) {
    st.selesai = [...selesaiBaru, ...st.selesai].slice(0, CAP_SELESAI);
    st.terbuka = st.terbuka.filter((b) => b.status === 'TERBUKA');
    for (const a of acara) catat(st, a);
  }
  return acara;
}

// ---------------- kepahaman ----------------
function nilaiKepahaman(st: LintasanState, kunci: string, menang: boolean): void {
  const kp = st.kepahaman[kunci] ?? { n: 0, benar: 0 };
  kp.n += 1;
  if (menang) kp.benar += 1;
  st.kepahaman[kunci] = kp;
}

function kepahamanList(st: LintasanState): LintasanJiwa['kepahaman'] {
  return Object.entries(st.kepahaman)
    .map(([kunci, v]) => ({ kunci, judul: POLA_DEFS[kunci] ?? ATURAN_DEFS[kunci] ?? kunci, n: v.n, benar: v.benar, akurasi: v.n > 0 ? v.benar / v.n : 0 }))
    .sort((a, b) => b.n - a.n);
}

export function bacaAkurasiPola(st: LintasanState, pola: string): { akurasi: number | null; n: number } {
  const kp = st.kepahaman[`POLA:${pola}`];
  if (!kp || kp.n < POLA_MIN || kp.n === 0) return { akurasi: null, n: kp?.n ?? 0 };
  return { akurasi: kp.benar / kp.n, n: kp.n };
}

// ---------------- baca jiwa tersimpan (untuk kesaksian pre-vonis) ----------------
export function bacaLintasanJiwa(): LintasanJiwa | null {
  try {
    const st = bacaState();
    if (!st.terbuka.length && !st.selesai.length && st.denyutKe === 0) return null;
    const urutKey = [...st.terbuka].sort((a, b) => b.keyakinan - a.keyakinan).slice(0, 2);
    const kesaksian: KesaksianLintasan[] = urutKey.map((b) => {
      const kp = st.kepahaman[`POLA:${b.pola}`];
      const rep = kp && kp.n >= POLA_MIN ? kp.benar / kp.n : null;
      const reputasi = rep !== null ? Math.max(0.2, Math.min(0.9, rep)) : 0.6;
      return {
        dari: `OTAK-LINTASAN:${b.id}`,
        vote: b.arahPertama === 'NAIK' ? 'NAIK' : 'TURUN',
        kekuatan: Math.round(b.keyakinan * (0.45 + 0.55 * reputasi) * 1000) / 1000,
        cara: `${b.pola} (tersimpan) — ${b.m1.sisi} $${b.m1.harga.toPrecision(5)} ditarik dulu, lalu ${b.lanjutan ? `${b.lanjutan.tipe} $${b.lanjutan.harga.toPrecision(5)}` : 'ISTIRAHAT'}; K=${b.keyakinan}`,
      };
    });
    const nTerjawab = st.selesai.length;
    const nBenar = st.selesai.filter((b) => b.status === 'DITEPATI').length;
    const nJalurTerjawab = st.jalurSelesai.length;
    const nJalurBenar = st.jalurSelesai.filter((b) => b.status === 'DITEPATI').length;
    return {
      at: st.at, denyutKe: st.denyutKe, harga: st.terbuka[0]?.m1.harga ?? 0,
      urutan: [], tarikanAtas: 0, tarikanBawah: 0, pola: null,
      arus: [], jalur: null, // ingatan tersimpan — denyut penuh membangun ulang arus & jalur
      papan: { at: st.at, baris: [], jalurKalimat: null, tembokKalimat: null, bursaKalimat: 'ingatan tersimpan — papan urutan penuh dibangun di denyut payload berikutnya', holderKalimat: '—', gravitasKalimat: null, cerita: 'papan urutan dibangun penuh saat denyut berikutnya', formula: [] },
      keyakinanTerbuka: st.terbuka,
      keyakinanSelesai: st.selesai.slice(0, 12),
      jalurTerbuka: st.jalurTerbuka,
      jalurSelesai: st.jalurSelesai.slice(0, 12),
      jalurKalibrasi: { nTerjawab: nJalurTerjawab, nBenar: nJalurBenar, akurasi: nJalurTerjawab > 0 ? nJalurBenar / nJalurTerjawab : 0 },
      kalibrasi: { nTerjawab, nBenar, akurasi: nTerjawab > 0 ? nBenar / nTerjawab : 0 },
      kepahaman: kepahamanList(st),
      kesaksian,
      diary: st.diary.slice(0, 8),
      vitamin: { aktif: kesaksian.length > 0, teks: kesaksian.length ? `${kesaksian.length} prediksi lintasan tersimpan bersuara (kesaksian dewan dibaca dari ingatan — denyut penuh menyusul saat payload dibangun)` : 'tidak ada prediksi terbuka' },
      jujur: ['ini ingatan tersimpan — denyut penuh (jawab+lahir) berjalan di denyut payload berikutnya'],
    };
  } catch { return null; }
}

export const JUJUR_LINTASAN = [
  'formula tarikan: T = 100×(0.26 kerapatan korban + 0.22 gravitasi jarak + 0.16 arah bensin + 0.12 sisi sesak + 0.10 arah OI + 0.08 whale + 0.06 usia dinding) — setiap komponen tampil apa adanya',
  'urutan magnet lintas dua sisi dari SATU formula — bukan jarak terdekat, bukan praduga',
  'v2: arus per magnet dibaca dari candle 1j nyata (sentuhan/sweep/tembus/arus-masuk) — fatamorgana & jebakan sementara didiskon, arus nyata yang memutuskan urutan',
  'v2: peta jalur mengumumkan bentuk arus antar-level (LURUS vs MAMPIR-DULU) SEBELUM kejadian dan menyerahkan dirinya sendiri ke pengadilan candle 1j',
  'v3 PENGAYAAN: empat sumber daya baru (sadap lintas-bursa, kalender tokenomik resmi, sikap holder dompet-hold, gravitas pusat massa) × empat formula baru (koreksiBursa, koreksiKalender, koreksiGravitas, dudukan D) — semua rumus terbuka di papan urutan',
  'v3: papan urutan menaruh M1..Mn + jalur + tembok waktu + bursa + holder dalam satu lembar yang dibaca seperti cerita — peta waktu berhenti menjadi teka-teki',
];
