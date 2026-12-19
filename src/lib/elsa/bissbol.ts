// ============================================================
// MICAPROFITA-ELSA · BISSBOL ARENA (bissbol-v1, hukum 43)
// Perintah pemilik 2026-12-03:
//   "Disini kita akan buat tab baru yakni BISSBOL ARENA — kita untuk
//    mengambil keputusan PASTI dari hasil dimana laporan diambil dari
//    rezim, arena hari ini, peta waktu, wallstreet, radar roso.
//    Sehingga arah jelasnya kita bisa tau tembak kemana dulu
//    fenomenanya, apakah harga justru di sekian menit kemudian akan
//    kemana, dan rentang sejam kemudian akan berapa, dan kita tau
//    pergejolakan harga itu gmn. Layaknya permainan bissbol — apakah
//    lemparan yang dilempar akan kemana kita bisa, dan disinilah
//    tuntutannya: kita harus jelas arah akan dimainkan ke berapa
//    SEBELUM harga kena. Dan sangat fatal kalau ternyata harga
//    melonjak dari target yang ditentukan. Misal arah turun maka
//    harus turun, dan saat terkena wajib sangat cekat menentukan.
//    Bissbol arena ini ibaratnya kaya sinar cahaya — sebelum harga
//    itu terjadi kita harus bisa tangkap. Pasar bisa kaya seolah
//    rezim bilang naik padahal arah sebenarnya DITURUNKAN, dan rezim
//    bilang naik tapi peta bilang diturunkan — disinilah perananya
//    Bissbol Arena: keputusan yang lebih terjamin. Kita tau pergerakan
//    yang pasti akan terjadi, bukannya masih bertanya dan bentrokan."
//
// V4 (perintah pemilik 2026-12-03): "misal kita kasih label turun ternyata saat
//   kemunculan label itu ternyata masih saja naik lagi gmn... label turun ke
//   0.0090 dan harga saat ini 0.00945, eh ternyata selama proses perjalanan
//   malah ke 0.00985 — gmn, memang batas Pagar nya misal 0.0010... makanya
//   benar-benar dia memanfaatkan semua formula dari banyak tab, bukan hanya
//   salah satu. kalau masih di bawah 70% berarti masih ada formula yang kurang
//   — gali sumber daya lagi lebih luas, tentu diizinkan"
// JAWABAN V4:
//   1. ZONA MARAH TERUKUR + JALUR 2 TAHAP — penyusupan ke arah lawan DI BAWAH
//      pagar = perjalanan SAH (label tetap sah, bukan kegagalan; contoh pemilik:
//      label turun $0.0090, harga menyusup $0.00985 dengan pagar $0.0010 = masih
//      sah). Gugur HANYA bila MENEMBUS pagar (WILD PITCH) atau macet 60 menit (BALL).
//   2. KONSENSUS KEP-BERBOBOT + KELUARGA — kekuatan keyakinan ikut mengangkat
//      suara (bukan hanya jumlah suara); 23 voter dikelompokkan 7 keluarga
//      (AKSI > STRUKTUR > SINTESIS > NARASI > GRAVITASI/TURUNAN > IKLIM).
//   3. 18 SUMBER TAMBANG (+6 baru: swing · fibonacci · bollinger · wick ·
//      funding-arus · tebar venue) → semua formula dari banyak tab dipakai.
//   4. KEPASTIAN V4 = peluang menang lemparan: konsensus berlapis + kelengkapan
//      + kesegaran + AKSI-memimpin + level-bukti + jangkauan-tenaga +
//      zona-marah-lega − penalti; komponen yang kurang DISEBUT di FORMULA KURANG.
//
// AMANDEMEN bissbol-v5 HUKUM LABEL TERKUNCI (perintah pemilik 2026-12-03):
//   "Ada satu hal lemparan final terkesan TIDAK JUJUR — saat kuamati dia
//    labeli NAIK tapi belum kena ke harga, apaningga dia sudah rubah ke
//    TURUN. Bukannya ini fenomena yang cukup bahaya?? Selayaknya gak bisa
//    DEMIKIAN kan. Harusnya dia benar-benar bisa klaim dengan pasti, bukan
//    main merubah-memainkan label — berarti label dia berbah, gak
//    professional menurutku! Ini mungkin bug atau apa — coba telaah lagi
//    lebih dalam!"
// TELAAH Dalam MENEMUKAN 3 AKAR LABEL BERBAH (bug terkonfirmasi):
//   AKAR 1 (utama) — selama bola di udara, tayangan LEMPARAN FINAL diambil
//     dari SINTESIS SEGAR (dihitung ulang tiap 45 dtk) — voter bergeser tipis
//     → label tayang NAIK→TURUN padahal bola terkunci masih NAIK.
//   AKAR 2 — fallback target 1.35×jangkauan sejam = mustahil dicapai 60 menit
//     → BALL churn (3 dari 6 lemparan live) → kunci ulang arah bebas.
//   AKAR 3 — kepastian tipis (28%) = arah mudah berbalik tiap segarkan.
// JAWABAN V5 (otak pasangan: bissbol-terkunci.ts):
//   1. HUKUM LABEL TERKUNCI — selama bola di udara, LEMPARAN FINAL tayang =
//      bola terkunci (arah/jenis/target/zona/pagar/waktu-kunci FIKS);
//      sintesis segar tetap dihitung untuk pengawasan dan ditayangkan sebagai
//      PROYEKSI BOLA BERIKUTNYA — BUKAN LEMPARAN; simpangannya dicatat.
//   2. ARAH BARU HANYA LEWAT PENGADILAN BOLA (STRIKE/BALL/WILD PITCH/HOMERUN
//      dari candle menit nyata) — bukan ganti suasana hati voter.
//   3. TARGET BARU WAJIB DALAM JANGKAUAN SEJAM (≤ reachH) — anti BALL churn.
//   4. KEPASTIAN V5 += DUA-PILAR +5 (AKSI & STRUKTUR searah) +
//      KALIBRASI-REKAM ±5 (strike-rate rekam riil) + kepastianKini bola
//      terkunci dihitung ulang tiap segarkan.
//
// TUGAS: MENYINTESIS LIMA LAPORAN (rezim · arena hari ini · peta waktu ·
// wallstreet · radar roso) menjadi SATU LEMPARAN PASTI:
//   1. PANGLIMA SUMBER — 5 laporan jadi 5 suara berarah + keyakinan +
//      bobot + kesegaran; yang mati/usang DINYATAKAN, tidak diarang.
//   2. WASIT BENTROKAN — konflik antar laporan diadili dengan 4 aturan:
//      AKSI > NARASI (uang menang atas kata-kata) · SEGAR > LAYU ·
//      BUKTI > ASUMSI · WASIT TAK PERNAH MENOLAK MEMUTUS.
//   3. LEMPARAN — arah pasti + JENIS lemparan (FASTBALL/CURVEBALL/
//      SLIDER/SPLITTER/KNUCKLEBALL) + TARGET UTAMA (ke berapa) +
//      ZONA STRIKE 1 jam (rentang sejam) + 3 BABAK (menit 0-15/15-30/
//      30-60) + PERGEJOLAKAN (benteng perang) + PAGAR FATAL (melonjak
//      dari target = fatal, diperingatkan SEBELUM terjadi) + SAAT KENA
//      (aksi cekat, dinyatakan lebih dulu).
//   4. SINAR CAHAYA PRA-KEJADIAN — tiap lemparan DIKUNCI (hash +
//      waktu kunci + harga kunci) SEBELUM harga bergerak, lalu DIADILI
//      dari candle menit nyata: STRIKE / FOUL / WILD_PITCH / HOMERUN / BALL.
//   5. KEPUTUSAN FINAL DI PALING BAWAH — "dari semua itu MAKA akan
//      gimana, dan KEMUDIAN akan gimana" — bukan penjelasan, INTINYA.
//
// AMANDEMEN bissbol-v2 PENGAWAS DUA SISI (perintah pemilik 2026-12-03):
//   "paling fatal semisal harga marah turun dari yang ditentukan di zona
//    BISSBOL arena — intinya kita benar-benar harus paham SEMUA arah,
//    kalau naik ya naik kalau turun ya turun; jangan sampai kita klaim
//    naik ternyata tiba-tiba harga menyentuh pagar — bukannya ini bahaya
//    juga; BISSBOL itu kita yang paham betul, makanya kuinta benar-benar
//    canggih."
//   6. WILD PITCH — vonis PALING FATAL: pagar lawan DITEMBUS sebelum
//      target = klaim dibantah aksi (bukan sekadar gugur/FOUL). Dua sisi
//      fatal kini setara diawasi: melonjak melampaui target = HOMERUN
//      (fatal kedua) · harga marah menembus pagar lawan = WILD PITCH
//      (paling fatal).
//   7. SIREN PAGAR + KLAIM RETAK — bola di udara DIJAGA hidup: sisa
//      jarak ke pagar (≤60% WASPADA · ≤30% ATAU kecepatan 10-mnt ≥ sisa
//      jarak = SIAGA · ditembus = RETAK); harga yang menyimpang dari
//      harga-kunci menuju pagar ≥40% tanpa kembali = KLAIM RETAK —
//      dinyatakan DINI sebelum pagar pecah, bukan sesudah.
// DISIPLIN: harga & level dari bukti venue/candle; fallback dilabel
// ASUMSI; NULL jujur; lemparan tanpa arah = bola mati = DILARANG.
// ============================================================

import { sha256Hex, kanonikal } from './prareg';
// v5: HUKUM LABEL TERKUNCI + pembangun perjalanan bersama (sintesis segar &
// bola terkunci memakai logika perjalanan YANG SAMA — satu sumber kebenaran)
import { angkatLemparanTerkunci, zonaMarahDari, jalurDari, babakDari, saatKenaDari, JENIS_TEKS } from './bissbol-terkunci';

// ---------------- bentuk ----------------
export type ArahVote = 'NAIK' | 'TURUN' | 'NETRAL';
export type DasarB = 'BUKTI' | 'CAMPURAN' | 'ASUMSI';

// bissbol-v3: SUMBER TAMBANG — 12 voter data pasar nyata (endpoint publik venue)
export type SumberTambang = {
  kunci: string;
  nama: string;
  keluarga: 'TAPE' | 'BUKU' | 'TURUNAN' | 'IKLIM' | 'STRUKTUR' | 'GRAVITASI' | 'KALIBRASI';
  arah: ArahVote;
  kekuatan: number;             // 0..96
  bobot: number;
  dasar: DasarB;
  detail: string;
  levelBawah: number | null;    // dinding/dukungan bawah (kandidat pagar lawan)
  levelAtas: number | null;     // dinding/resisten atas (kandidat target)
  gagal: string | null;
};

export type SumberBissbol = {
  kunci: 'REZIM' | 'ARENA' | 'PETA' | 'WALLSTREET' | 'RADAR_ROSO';
  nama: string;
  peran: 'NARASI' | 'PETA' | 'AKSI' | 'LIKUIDASI' | 'SINTESIS';
  arah: ArahVote;
  keyakinan: number;            // 0..100
  bobot: number;                // bobot dasar wasit (ternyata)
  bobotEfektif: number;         // bobot × kesegaran × dasar
  kehidupan: 'HIDUP' | 'LAYU' | 'USANG' | 'MATI';
  umurMenit: number;
  dasar: DasarB;
  zona: { dari: number | null; ke: number | null; teks: string };
  suara: string;                // kenapa memilih arah itu
  gagal: string | null;
};

export type BentrokanB = {
  a: string; b: string; arahA: ArahVote; arahB: ArahVote;
  kepA: number; kepB: number; putusan: string;
};

export type WasitB = {
  skor: number;                 // −100..+100 berbobot (legacy v3, tetap tayang)
  skorKep: number;              // v4: −1..+1 massa kep-berbobot (kekuatan keyakinan ikut)
  massaKepNaik: number;         // v4: Σ(bobot_efektif × kekuatan) voter NAIK hidup
  massaKepTurun: number;        // v4: Σ(bobot_efektif × kekuatan) voter TURUN hidup
  keluarga: KeluargaB[];        // v4: 7 keluarga voter + arah + skor masing-masing
  bobotNaik: number; bobotTurun: number; bobotNetral: number; totalEfektif: number;
  nSetuju: number;
  nVoter: number;
  voterTambangTeks: string;
  bentrokan: BentrokanB[];
  aturan: string[];
  vonis: string;
};

// v4: keluarga voter — sintesis berlapis (formula dari banyak tab, bukan salah satu)
export type KeluargaB = {
  kunci: string;
  nama: string;
  bobotKeluarga: number;
  arah: ArahVote;
  skor: number | null;          // −1..+1 massa kep keluarga (null = tak ada voter arah hidup)
  anggotaHidup: number;
  anggota: number;
};

// v4: zona marah terukur — penyusupan ke arah lawan DI BAWAH pagar = perjalanan SAH
export type ZonaMarahB = {
  arahLawan: 'NAIK' | 'TURUN';
  dari: number | null;          // harga kini saat lemparan dikunci
  ke: number | null;            // pagar lawan (batas zona marah)
  lebarPct: number | null;      // lebar zona marah dalam %
  lebarAbs: number | null;      // lebar zona marah absolut (contoh pemilik: 0.0010)
  teks: string;
};

// v4: jalur perjalanan 2 tahap — izin marah → penyelesaian → 2 cara gugur saja
export type JalurB = { tahap1: string; tahap2: string; gugur: string; dasar: DasarB };

export type BabakB = {
  babak: 1 | 2 | 3;
  jendela: string;
  prediksi: string;
  level: number | null;
  dasar: DasarB;
  tandaKalah: string;
};

export type LemparanKunciB = {
  id: string;
  waktuKunci: string;
  hargaKunci: number;
  arah: 'NAIK' | 'TURUN';
  jenis: string;
  targetUtama: number;
  targetJauh: number | null;
  zonaBawah: number;
  zonaAtas: number;
  pagarLawan: number;
  pagarMelampaui: number;
  kepastian: number;
  targetDasar?: DasarB;       // v5: dasar level target saat dikunci (untuk kepastianKini)
  pagarDasar?: DasarB;        // v5: dasar level pagar saat dikunci
  hash: string;
  prev: string;
};

export type BarisRekamB = LemparanKunciB & {
  waktuAdili: string | null;
  hasil: 'STRIKE' | 'FOUL' | 'WILD_PITCH' | 'HOMERUN' | 'BALL' | 'BERJALAN';
  catatan: string;
  simpangan?: number;         // v5: berapa kali re-sintesis berbalik dari label terkunci (diuji-nyata kecenderungan, tidak mengubah label)
};

// bissbol-v2: pengawas dua sisi — bola di udara dijaga hidup
export type PengawasB = {
  aktif: boolean;
  lemparanId: string | null;
  klaimArah: 'NAIK' | 'TURUN' | null;
  hargaKunci: number | null;
  pagarLawan: number | null;
  pagarMelampaui: number | null;
  sisaPagarPct: number | null;      // % harga kini ke pagar lawan
  sisaLampauiPct: number | null;    // % harga kini ke pagar melampaui
  veloPagarPct: number | null;      // % per 10-mnt menuju pagar (+ = mendekat)
  siren: 'AMAN' | 'WASPADA' | 'SIAGA' | 'RETAK' | 'TAK_TERBACA';
  klaimRetak: boolean;              // aksi hidup melawan klaim ≥40% jalan ke pagar
  klaimRetakTeks: string;
  teks: string;
  dasar: DasarB;
};

export type PergejolakanB = { zona: string; teks: string; dasar: DasarB };

// bissbol-v3: rincian kepastian terbuka + diagnosa sebab/injeksi + skenario lawan dua arah
export type KepastianRinciB = {
  dasar: number;
  konsensus: { poin: number; teks: string };
  kelengkapan: { poin: number; teks: string };
  kesegaran: { poin: number; teks: string };
  setuju: { poin: number; teks: string };
  aksi: { poin: number; teks: string };         // v4: bonus keluarga AKSI searah (+6)
  level: { poin: number; teks: string };        // v4: bonus target/pagar BUKTI (+6)
  jangkauan: { poin: number; teks: string };    // v4: bonus jangkauan tenaga + zona lega (+14)
  duaPilar?: { poin: number; teks: string };    // v5: bonus AKSI + STRUKTUR searah (+5)
  kalibrasi?: { poin: number; teks: string };   // v5: KALIBRASI-REKAM strike-rate riil (±5)
  penalti: { poin: number; teks: string };
};

export type DiagnosaB = {
  sebab: { faktor: string; nilai: string; teks: string }[];
  injeksi: { kunci: string; nama: string; status: string; potensiPoin: number; teks: string }[];
  formulaKurang: { formula: string; status: string; teks: string }[];  // v4: pasal pemilik — di bawah 70% berarti ada formula kurang
};

export type SkenarioLawanB = {
  arah: 'NAIK' | 'TURUN';
  kepastian: number;            // peluang skenario lawan dari massa voter yang sama
  zonaDari: number | null;      // pagar lawan (pintu masuk skenario lawan)
  zonaKe: number | null;        // level jatuh/naik kedua bila skenario lawan terjadi
  zonaTeks: string;
  pemicu: string;
  aksi: string;
};

export type BissbolData = {
  at: string;
  mode: 'PENUH' | 'DEGRADED';
  modeTeks: string;
  harga: number | null;
  sumber: SumberBissbol[];
  tambang: SumberTambang[];
  wasit: WasitB;
  lemparan: {
    arah: 'NAIK' | 'TURUN';
    jenis: 'FASTBALL' | 'CURVEBALL' | 'SLIDER' | 'SPLITTER' | 'KNUCKLEBALL';
    jenisTeks: string;
    kepastian: number;
    kepastianLevel: 'PASTI_TERUKUR' | 'TERUKUR' | 'LEMAH_TETAP_DIJAWAB';
    kepastianRinci: KepastianRinciB;
    diagnosa: DiagnosaB;
    skenarioLawan: SkenarioLawanB;
    targetUtama: number | null;
    targetUtamaDasar: DasarB;
    targetUtamaTeks: string;
    targetJauh: number | null;
    zonaStrike: { bawah: number; atas: number; dasar: DasarB; teks: string };
    pagarLawan: { level: number | null; teks: string; dasar?: DasarB };
    pagarMelampaui: { level: number | null; teks: string };
    // v5 HUKUM LABEL TERKUNCI — bola di udara menaungi tayangan:
    kepastianSaatKunci?: number;                 // kepastian saat bola dikunci (hash)
    kepastianKini?: number;                      // kepastian bola terkunci diukur KINI
    statusKunci?: { aktif: boolean; id: string; waktuKunci: string; hargaKunci: number; umurMenit: number; sisaMenit: number } | null;
    proyeksiBerikutnya?: { aktif: boolean; arah: 'NAIK' | 'TURUN'; kepastian: number; searahTerkunci: boolean; simpangan: number; teks: string } | null;
    alasanKunci?: string | null;                 // kenapa bola ini lahir (hasil pengadilan bola sebelumnya)
    keluarga: KeluargaB[];        // v4: 7 keluarga voter
    zonaMarah: ZonaMarahB;        // v4: zona penyusupan sah + lebar pagar terukur
    jalur: JalurB;                // v4: jalur perjalanan 2 tahap
    babak: BabakB[];
    pergejolakan: PergejolakanB[];
    saatKena: { kejadian: string; aksi: string }[];
    pengawas: PengawasB;
    formulaTeks: string;
    etaTeks: string;
  };
  rekam: {
    terbuka: BarisRekamB | null;
    papanSkor: {
      n: number; strike: number; foul: number; wildPitch: number; homerun: number; ball: number; berjalan: number;
      strikeRatePct: number | null; teks: string;
    };
    entri: BarisRekamB[];
  };
  keputusanFinal: {
    vonis: string;
    maka: string[];
    kemudian: string[];
    batalJika: string;
    teks: string;
  };
  kejujuran: string[];
};

export type MasukanBissbol = {
  harga: number | null;
  rezim: { rezim: string; ket: string } | null;
  rezimAt: string | null;
  arena: {
    arah: 'BUY' | 'SELL' | null;
    keyakinan: number | null;
    guard: string | null;
    garis: { entry: number; target: number; stop: number } | null;
    vonisTeks: string | null;
    konsensus: number | null;
    debatTekanan: number | null;
    orangLong: number | null;
    orangShort: number | null;
    at: string | null;
  } | null;
  peta: {
    arahDominan: 'NAIK' | 'TURUN' | 'RAGU' | null;
    marginArah: number | null;
    bensinNaik: number | null;
    bensinTurun: number | null;
    kaki0: { dari: number; ke: number; peluang: number; hari: number } | null;
    unlockTekan: boolean;
    unlockHari: number | null;
    at: string | null;
  } | null;
  wallstreet: {
    tekanKini: 'BELI_DOMINAN' | 'JUAL_DOMINAN' | 'SEIMBANG' | null;
    imbansPct: number | null;
    dindingAskAtas: number | null;
    dindingBidBawah: number | null;
    faseAktif: { nomor: number; nama: string } | null;
    exitLiqSkor: number | null;
    benderaMerah: number;
    benderaKuning: number;
    benderaTeks: string[];
    biayaSmart: number | null;
    smartPct: number | null;
    kejutan7: number | null;
    nasibPumpDistribusiPct: number | null;
    at: string | null;
  } | null;
  roso: {
    mode: 'PENUH' | 'DEGRADED';
    arahSkor: number | null;
    dorong: number | null;
    seret: number | null;
    keyakinan: number | null;
    zonaBawah: number | null;
    zonaAtas: number | null;
    zonaDasar: string;
    agenda: number | null;
    verdictKode: string;
    targetLepasUtama: number | null;
    targetSerokDari: number | null;
    targetSerokKe: number | null;
    golongan: string;
    senjataAktif: string | null;
    faseSiklus: string | null;
    jamKritis: number[];
    pemicuHidup: boolean;
    zzPct: number | null;
    sub: { kunci: string; sisi: string; nilai: number; dasar: string }[];
    at: string | null;
  } | null;
  candle1m: { t: number; o: number; h: number; l: number; c: number; v: number }[];
  tambang: SumberTambang[];      // v3: 12 voter tambang (kosong bila modul mati total)
  reachMult: number | null;      // v3: kalibrasi ATR dari tambang KALIBRASI_ATR
  rekam: { terbuka: BarisRekamB | null; entri: BarisRekamB[] };
};

// ---------------- konstanta wasit (formula terbuka) ----------------
// bobot dasar: AKSI likuidasi & aliran > sintesis disiplin > peta > narasi.
// alasan pemilik: "rezim bilang naik padahal arah sebenarnya DITURUNKAN" —
// narasi bisa dipinjam; aksi uang & likuidasi tidak bisa bohong lama.
export const BOBOT_WASIT: Record<SumberBissbol['kunci'], number> = {
  RADAR_ROSO: 0.26,   // AKSI-LIKUIDASI: mesin arah DORONG/SERET — kita pelakunya
  WALLSTREET: 0.22,   // AKSI-ALIRAN: tape, dinding, smart-vs-rumah, pilar
  ARENA: 0.22,        // SINTESIS-DISIPLIN: dewan bukti + debat tim merah + guard
  PETA: 0.18,         // PETA-MAGNET: bensin naik/turun + kaki pertama + gate unlock
  REZIM: 0.12,        // NARASI-LINGKUNGAN: EMA/mom — suara yang bisa TERTINGGAL
};
export const ATURAN_WASIT = [
  'AKSI > NARASI — konflik antara aksi (likuidasi/aliran) vs narasi (rezim/peta): uang yang menang, kata-kata yang kalah',
  'SEGAR > LAYU — laporan tua memotong bobotnya sendiri (10-30 mnt ×0.90 · 30-60 ×0.80 · 60-120 ×0.60 · >120 ×0.40)',
  'BUKTI > ASUMSI — CAMPURAN ×0.85, ASUMSI ×0.65 dari bobot efektif',
  'WASIT TAK PERNAH MENOLAK MEMUTUS — skor tipis pun dijawab dengan kecenderungan; lemparan tanpa arah = bola mati = dilarang',
  'ZONA MARAH SAH (v4) — penyusupan ke arah lawan DI BAWAH pagar = perjalanan sah, label tetap sah (contoh pemilik: label turun $0.0090, harga menyusup $0.00985 dengan pagar $0.0010 = masih sah); hanya PENEMBUSAN pagar yang memvonis WILD PITCH',
  'LABEL TERKUNCI (v5) — selama bola di udara, LEMPARAN FINAL tayang = bola terkunci; re-sintesis hanya PROYEKSI bola berikutnya (simpangan dicatat) dan TIDAK PERNAH mengubah label; arah baru hanya lewat pengadilan bola (STRIKE/BALL/WILD PITCH/HOMERUN) — jawaban pemilik: "harusnya dia benar-benar bisa klaim dengan pasti, bukan main merubah-memainkan label"',
  'TENAGA SEJAM (v5) — target baru WAJIB dalam jangkauan sejam (≤ reachH): lemparan yang targetnya mustahil dicapai 60 menit TIDAK BOLEH lahir (akar kedua label berbah: fallback target 1.35×jangkauan → BALL churn → kunci ulang arah bebas)',
];

// v4: KELUARGA VOTER — semua formula dari banyak tab dipakai, dikelompokkan,
// keluarga aksi-uang paling berat, narasi/kata-kata paling ringan.
export const KELUARGA_VOTER: Record<string, string> = {
  // laporan internal
  RADAR_ROSO: 'AKSI', WALLSTREET: 'AKSI', ARENA: 'SINTESIS', PETA: 'NARASI', REZIM: 'NARASI',
  // tambang — aksi uang
  TAPE_AGGRESOR: 'AKSI', DELTA_ALIRAN: 'AKSI', WICK_TOLAK: 'AKSI', BUKU_MENDALAM: 'AKSI',
  // tambang — tulang tren
  STRUKTUR_MTF: 'STRUKTUR', MOMENTUM_RSI: 'STRUKTUR', BOLLINGER_POSISI: 'STRUKTUR', STRUKTUR_SWING: 'STRUKTUR',
  // tambang — tarikan level (gravitasi: penentu ZONA, bukan penentu arah)
  VWAP_SESI: 'GRAVITASI', GRAVITASI_POC: 'GRAVITASI', FIBONACCI_SWING: 'GRAVITASI', RENTANG_24J: 'GRAVITASI',
  // tambang — posisi bersama
  TURUNAN_OI: 'TURUNAN', LONGSHORT_5M: 'TURUNAN', FUNDING_ARUS: 'TURUNAN',
  // tambang — angin pasar
  IKLIM_DIRI: 'IKLIM', TEBAR_VENUE: 'IKLIM',
  // meteran
  KALIBRASI_ATR: 'KALIBRASI',
};
export const NAMA_KELUARGA: Record<string, string> = {
  AKSI: 'AKSI (uang bergerak)', STRUKTUR: 'STRUKTUR (tulang tren)', GRAVITASI: 'GRAVITASI (tarikan level)',
  TURUNAN: 'TURUNAN (posisi bersama)', IKLIM: 'IKLIM (angin pasar)', SINTESIS: 'SINTESIS (dewan disiplin)',
  NARASI: 'NARASI (kata-kata)', KALIBRASI: 'KALIBRASI (meteran)',
};
export const BOBOT_KELUARGA: Record<string, number> = {
  AKSI: 1.30, STRUKTUR: 1.05, SINTESIS: 0.85, NARASI: 0.75, GRAVITASI: 0.60, TURUNAN: 0.60, IKLIM: 0.50, KALIBRASI: 0,
};

// ---------------- util ----------------
const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
const r2 = (x: number): number => Math.round(x * 100) / 100;
const r4 = (x: number): number => Math.round(x * 10000) / 10000;
const umurMenitDari = (at: string | null): number => {
  if (!at) return 9999;
  const ms = Date.now() - new Date(at).getTime();
  return Number.isFinite(ms) ? Math.max(0, Math.round(ms / 60000)) : 9999;
};
const kesegaranFaktor = (mnt: number): number =>
  mnt < 10 ? 1.0 : mnt < 30 ? 0.9 : mnt < 60 ? 0.8 : mnt < 120 ? 0.6 : 0.4;
const kehidupanDari = (mnt: number): SumberBissbol['kehidupan'] =>
  mnt < 30 ? 'HIDUP' : mnt < 120 ? 'LAYU' : mnt < 720 ? 'USANG' : 'USANG';
const dasarMult = (d: DasarB): number => (d === 'BUKTI' ? 1.0 : d === 'CAMPURAN' ? 0.85 : 0.65);
const arahLetter = (a: ArahVote): string => (a === 'NAIK' ? 'NAIK' : a === 'TURUN' ? 'TURUN' : 'NETRAL');
const fmtH = (v: number | null | undefined): string =>
  v == null || !Number.isFinite(v) ? '—' : `$${v >= 1 ? v.toFixed(4) : v.toFixed(5)}`;

// gen tangga kandidat target/pagar — urutkan, ambil terdekat yang layak
const kandidatNaik = (harga: number, xs: (number | null | undefined)[], minJarakPct: number, maxJarakPct?: number): { v: number; }[] => {
  const batas = harga * (1 + minJarakPct / 100);
  const plafon = maxJarakPct != null ? harga * (1 + maxJarakPct / 100) : Infinity;
  return [...new Set(xs.filter((x): x is number => x != null && Number.isFinite(x) && x > harga))]
    .sort((a, b) => a - b)
    .map((v) => ({ v }))
    .filter((k) => k.v >= batas && k.v <= plafon);
};
const kandidatTurun = (harga: number, xs: (number | null | undefined)[], minJarakPct: number, maxJarakPct?: number): { v: number }[] => {
  const batas = harga * (1 - minJarakPct / 100);
  const plafon = maxJarakPct != null ? harga * (1 - maxJarakPct / 100) : -Infinity;
  return [...new Set(xs.filter((x): x is number => x != null && Number.isFinite(x) && x < harga))]
    .sort((a, b) => b - a)
    .map((v) => ({ v }))
    .filter((k) => k.v <= batas && k.v >= plafon);
};

// ---------------- adili lemparan terbuka dari candle menit ----------------
// ANTI-MATI (papan skor mati 2026-12-04, temuan pemilik: "harga sudah berjalan
// dan waktu sudah berjalan sedangkan catatan dia hanya mentok di 01:00"):
// bola lama (lebih tua dari riwayat candle hidup) dulu menggantung BERJALAN
// SELAMANYA karena `jendela` kosong dibaca "belum tertutup". INVARIANT BARU:
// akhir jendela diukur dari waktu NYATA (kunci + 60 menit) — begitu lewat,
// fungsi WAJIB mengeluarkan vonis dari bukti yang ada; BERJALAN hanya sah
// SELAMA jendela masih terbuka. Papan skor tak boleh mati lagi.
export function adiliLemparan(terbuka: BarisRekamB, candle1m: MasukanBissbol['candle1m']): { hasil: BarisRekamB['hasil'] | 'BERJALAN'; catatan: string } {
  const kunci = new Date(terbuka.waktuKunci).getTime();
  const akhirJendela = kunci + 60 * 60_000;
  const jendelaTertutup = Date.now() >= akhirJendela;      // waktu nyata, tak bisa mundur
  const after = candle1m.filter((c) => c.t >= kunci);
  const jendela = after.filter((c) => c.t <= akhirJendela);
  if (jendelaTertutup && jendela.length === 0) {
    // jendela sudah lewat di dunia nyata tapi candle periode itu tak terjangkau
    // sumber mana pun → vonis konservatif dari kekosongan bukti (tanpa mengarang)
    return { hasil: 'BALL', catatan: 'ANTI-MATI: jendela 60 menit sudah lewat menurut waktu nyata tapi candle periode kunci tak terjangkau sumber — diadili BALL konservatif tanpa mengarang sentuhan; bola tidak boleh menggantung selamanya' };
  }
  if (!after.length) return { hasil: 'BERJALAN', catatan: 'candle menit belum tersedia setelah kunci — bola masih di udara' };
  if (jendela.length === 0) return { hasil: 'BERJALAN', catatan: 'jendela 60 menit belum tertutup' };
  const usang = after[after.length - 1].t - kunci;
  // konservatif: satu candle menyentuh dua sisi → diadili KONSERVATIF (bukan membanggakan)
  let kejadian: { hasil: BarisRekamB['hasil']; t: number; catatan: string } | null = null;
  const naik = terbuka.arah === 'NAIK';
  for (const c of jendela) {
    const kenaTarget = naik ? c.h >= terbuka.targetUtama : c.l <= terbuka.targetUtama;
    const kenaLawan = naik ? c.l <= terbuka.pagarLawan : c.h >= terbuka.pagarLawan;
    const kenaLampaui = naik ? c.h >= terbuka.pagarMelampaui : c.l <= terbuka.pagarMelampaui;
    if (kenaTarget && kenaLawan) {
      kejadian = { hasil: 'FOUL', t: c.t, catatan: 'konservatif: satu candle menyentuh target & pagar lawan sekaligus — diadili FOUL (anti-akreditasi pra-kunci)' };
      break;
    }
    if (kenaLawan) {
      // bissbol-v2: WILD PITCH — PALING FATAL (pemilik: "paling fatal semisal harga
      // marah turun dari yang ditentukan"): klaim dibantah aksi, bukan sekadar gugur
      kejadian = { hasil: 'WILD_PITCH', t: c.t, catatan: naik
        ? `PALING FATAL: harga MARAH TURUN menembus pagar lawan ${fmtH(terbuka.pagarLawan)} SEBELUM target ${fmtH(terbuka.targetUtama)} — klaim ${terbuka.arah} DIBANTAH aksi; lemparan salah arah total, bola mati`
        : `PALING FATAL: harga MARAH NAIK menembus pagar lawan ${fmtH(terbuka.pagarLawan)} SEBELUM target ${fmtH(terbuka.targetUtama)} — klaim ${terbuka.arah} DIBANTAH aksi; lemparan salah arah total, bola mati` };
      break;
    }
    if (kenaTarget) {
      // target kena — cek apakah kemudian melonjak melampaui (fatal diperjanjian)
      const lompatCandle = jendela.find((x) => x.t >= c.t && (naik ? x.h >= terbuka.pagarMelampaui : x.l <= terbuka.pagarMelampaui));
      kejadian = lompatCandle
        ? { hasil: 'HOMERUN', t: lompatCandle.t, catatan: `target kena lalu harga MELONJAK melampaui pagar ${fmtH(terbuka.pagarMelampaui)} — fatal yang diperingatkan: saat kena wajib cekat; lemparan terlalu pendek` }
        : { hasil: 'STRIKE', t: c.t, catatan: naik ? `target ${fmtH(terbuka.targetUtama)} tersentuh tanpa pagar lawan pecah — lemparan TEPAT` : `target ${fmtH(terbuka.targetUtama)} tersentuh tanpa pagar lawan ditembus — lemparan TEPAT` };
      break;
    }
    if (kenaLampaui) {
      kejadian = { hasil: 'HOMERUN', t: c.t, catatan: `harga MELONJAK melampaui pagar ${fmtH(terbuka.pagarMelampaui)} tanpa dicatat sentuh target utama (gap/blow) — bola keluar stadion` };
      break;
    }
  }
  if (kejadian) return { hasil: kejadian.hasil, catatan: kejadian.catatan };
  if (jendelaTertutup || usang >= 60 * 60_000 * 0.95) {
    const keluarZona = jendela.some((c) => c.h > terbuka.zonaAtas || c.l < terbuka.zonaBawah);
    return { hasil: 'BALL', catatan: keluarZona
      ? '60 menit berlalu tanpa menyentuh target/pagar — harga keluar zona strike; lemparan kurang tenaga (bukan salah arah)'
      : '60 menit berlalu di dalam zona strike tanpa sentuhan — lemparan kurang tenaga (bukan salah arah)' };
  }
  return { hasil: 'BERJALAN', catatan: 'bola masih di udara — menunggu candle menit berjalan' };
}

// ---------------- papan skor ----------------
export function papanSkorDari(entri: BarisRekamB[], terbuka: BarisRekamB | null): BissbolData['rekam']['papanSkor'] {
  const selesai = entri.filter((e) => e.hasil !== 'BERJALAN');
  const n = selesai.length;
  const strike = selesai.filter((e) => e.hasil === 'STRIKE').length;
  const foul = selesai.filter((e) => e.hasil === 'FOUL').length;
  const wildPitch = selesai.filter((e) => e.hasil === 'WILD_PITCH').length;
  const homerun = selesai.filter((e) => e.hasil === 'HOMERUN').length;
  const ball = selesai.filter((e) => e.hasil === 'BALL').length;
  const rate = n ? Math.round((strike / n) * 100) : null;
  return {
    n, strike, foul, wildPitch, homerun, ball,
    berjalan: terbuka ? 1 : 0,
    strikeRatePct: rate,
    teks: n === 0
      ? 'belum ada lemparan teradili — sinar menyala mulai kunci pertama; papan skor diisi dari candle menit NYATA, bukan janji'
      : `strike ${strike}/${n} (${rate}%) · foul ${foul} · wild-pitch ${wildPitch} · homerun ${homerun} · ball ${ball} — semua diadili dari candle menit nyata setelah waktu kunci`,
  };
}

// ============================================================
// PENGAWAS DUA SISI (bissbol-v2) — bola di udara dijaga hidup.
// Jawaban perintah pemilik: "jangan sampai kita klaim naik ternyata
// tiba-tiba harga menyentuh pagar — bukannya ini bahaya juga":
// klaim yang bertentangan dengan aksi DINYATAKAN DINI (KLAIM RETAK),
// jarak & kecepatan ke kedua pagar diukur dari candle menit NYATA.
// ============================================================
export function hitungPengawas(terbuka: BarisRekamB | null, harga: number | null, candle1m: MasukanBissbol['candle1m']): PengawasB {
  const buta: PengawasB = {
    aktif: false, lemparanId: null, klaimArah: null, hargaKunci: null,
    pagarLawan: null, pagarMelampaui: null, sisaPagarPct: null, sisaLampauiPct: null,
    veloPagarPct: null, siren: 'TAK_TERBACA', klaimRetak: false, klaimRetakTeks: '—',
    teks: 'tidak ada bola di udara — siren menyala otomatis begitu lemparan baru dikunci dari harga kunci', dasar: 'ASUMSI',
  };
  if (!terbuka) return buta;
  const id: PengawasB = {
    aktif: true, lemparanId: terbuka.id, klaimArah: terbuka.arah,
    hargaKunci: terbuka.hargaKunci, pagarLawan: terbuka.pagarLawan,
    pagarMelampaui: terbuka.pagarMelampaui, sisaPagarPct: null, sisaLampauiPct: null,
    veloPagarPct: null, siren: 'TAK_TERBACA', klaimRetak: false,
    klaimRetakTeks: 'harga kini tidak terbaca — siren menunggu candle menit (tidak mengarang)',
    teks: 'bola di udara tapi harga kini tidak terbaca — siren menunggu data hidup', dasar: 'ASUMSI',
  };
  if (harga == null) return id;
  id.dasar = 'BUKTI';
  const naik = terbuka.arah === 'NAIK';
  const sisaPagar = Math.abs(harga - terbuka.pagarLawan);
  const sisaLampaui = terbuka.pagarMelampaui != null ? Math.abs(harga - terbuka.pagarMelampaui) : null;
  id.sisaPagarPct = r2((sisaPagar / harga) * 100);
  id.sisaLampauiPct = sisaLampaui != null ? r2((sisaLampaui / harga) * 100) : null;
  const jarakAwalPagar = Math.abs(terbuka.hargaKunci - terbuka.pagarLawan);
  // kecepatan 10-menit menuju pagar: + = mendekat pagar (angry move)
  const cand = candle1m.slice(-10);
  if (cand.length >= 3) {
    const delta = cand[cand.length - 1].c - cand[0].o;
    const toward = naik ? -delta : delta; // klaim NAIK → harga turun = menuju pagar
    id.veloPagarPct = r2((toward / terbuka.hargaKunci) * 100);
  }
  // progres harga-kunci → pagar (0 = masih di kunci, 1 = sampai pagar)
  const progPagar = jarakAwalPagar > 0 ? clamp((jarakAwalPagar - sisaPagar) / jarakAwalPagar, -1, 1) : 0;
  const retak = naik ? harga <= terbuka.pagarLawan : harga >= terbuka.pagarLawan;
  id.klaimRetak = !retak && progPagar >= 0.4;
  id.klaimRetakTeks = id.klaimRetak
    ? `KLAIM RETAK: klaim ${terbuka.arah} tapi harga sudah berjalan ${(progPagar * 100).toFixed(0)}% dari harga kunci ${fmtH(terbuka.hargaKunci)} menuju pagar ${fmtH(terbuka.pagarLawan)} tanpa kembali — aksi melawan kata-kata; pemilik: "jangan sampai kita klaim naik ternyata tiba-tiba harga menyentuh pagar"`
    : `klaim ${terbuka.arah} masih dijaga aksi — harga tidak menyimpang ≥40% jalan ke pagar (progres ${(progPagar * 100).toFixed(0)}%)`;
  if (retak) {
    id.siren = 'RETAK';
    id.teks = `pagar lawan ${fmtH(terbuka.pagarLawan)} DITEMBUS — WILD PITCH, PALING FATAL: klaim ${terbuka.arah} dibantah aksi; lemparan mati, lemparan baru dikunci otomatis`;
  } else if (id.veloPagarPct != null && id.veloPagarPct >= id.sisaPagarPct) {
    id.siren = 'SIAGA';
    id.teks = `harga MARAH menuju pagar lawan ${fmtH(terbuka.pagarLawan)} — kecepatan ${id.veloPagarPct.toFixed(2)}%/10-mnt ≥ sisa jarak ${id.sisaPagarPct?.toFixed(2)}%: pagar bisa kena <10 mnt; aksi cekat disiapkan SEKARANG, bukan setelah pecah`;
  } else if (jarakAwalPagar > 0 && sisaPagar <= jarakAwalPagar * 0.3) {
    id.siren = 'SIAGA';
    id.teks = `sisa jarak ke pagar lawan ${fmtH(terbuka.pagarLawan)} tinggal ${id.sisaPagarPct?.toFixed(2)}% (≤30% jarak awal) — siren penuh; klaim ${terbuka.arah} diuji keras`;
  } else if (jarakAwalPagar > 0 && sisaPagar <= jarakAwalPagar * 0.6) {
    id.siren = 'WASPADA';
    id.teks = `harga mulai condong ke pagar lawan ${fmtH(terbuka.pagarLawan)} — sisa ${id.sisaPagarPct?.toFixed(2)}% dari jarak awal; siren menyala, pergerakan dipantau candle per menit`;
  } else {
    id.siren = 'AMAN';
    id.teks = `pagar lawan ${fmtH(terbuka.pagarLawan)} masih jauh (sisa ${id.sisaPagarPct?.toFixed(2)}%) — klaim ${terbuka.arah} utuh, bola di udara menuju target ${fmtH(terbuka.targetUtama)}`;
  }
  return id;
}

// ============================================================
// OTAK BISSBOL — fusion lima laporan → satu lemparan
// ============================================================
export function hitungBissbol(m: MasukanBissbol): BissbolData {
  const at = new Date().toISOString();
  const harga = m.harga;
  const kejujuran: string[] = [];
  const zzPct = clamp(m.roso?.zzPct ?? 3.0, 1.2, 5.0); // median range harian (BUKTI roso) — fallback dilabel
  if (m.roso?.zzPct == null) kejujuran.push('zz harian tidak terbaca dari radar roso — fallback 3.0% dilabel ASUMSI');
  const reachMult = clamp(m.reachMult ?? 1, 0.82, 1.24); // v3: kalibrasi volatilitas ATR (tambang)
  const reachH = clamp(zzPct * 0.45, 0.6, 6.0) * reachMult; // jangkauan sejam × kalibrasi ATR

  // ---------- 1. PANGLIMA SUMBER: 5 laporan → 5 suara ----------
  const sumber: SumberBissbol[] = [];

  // --- REZIM (NARASI) ---
  if (m.rezim) {
    const r = m.rezim.rezim;
    const arah: ArahVote = r === 'TREND_NAIK' ? 'NAIK' : r === 'TREND_TURUN' || r === 'JATUH' ? 'TURUN' : 'NETRAL';
    const kep = r === 'JATUH' ? 70 : r.startsWith('TREND') ? 55 : 30;
    const mnt = umurMenitDari(m.rezimAt);
    sumber.push({
      kunci: 'REZIM', nama: 'REZIM (Arena Hari Ini)', peran: 'NARASI',
      arah, keyakinan: kep, bobot: BOBOT_WASIT.REZIM,
      bobotEfektif: BOBOT_WASIT.REZIM * kesegaranFaktor(mnt) * dasarMult('BUKTI'),
      kehidupan: kehidupanDari(mnt), umurMenit: mnt, dasar: 'BUKTI',
      zona: { dari: null, ke: null, teks: 'rezim tidak memberi level — narasi lingkungan saja' },
      suara: `${r}: ${m.rezim.ket} — narasi lingkungan dari EMA21/EMA50 + mom20 (bisa TERTINGGAL dari aksi, diperingatkan pemilik)`,
      gagal: null,
    });
  } else {
    sumber.push({
      kunci: 'REZIM', nama: 'REZIM (Arena Hari Ini)', peran: 'NARASI',
      arah: 'NETRAL', keyakinan: 0, bobot: BOBOT_WASIT.REZIM, bobotEfektif: 0,
      kehidupan: 'MATI', umurMenit: 9999, dasar: 'ASUMSI',
      zona: { dari: null, ke: null, teks: '—' }, suara: 'laporan rezim gagal dibaca — suara dinyatakan MATI, tidak diarang', gagal: 'payload arena tidak terbaca',
    });
  }

  // --- ARENA HARI INI (SINTESIS) ---
  if (m.arena && m.arena.arah) {
    const mnt = umurMenitDari(m.arena.at);
    const kep = clamp(Math.round(m.arena.keyakinan ?? 40), 5, 97);
    sumber.push({
      kunci: 'ARENA', nama: 'ARENA HARI INI (otak utama)', peran: 'SINTESIS',
      arah: m.arena.arah === 'BUY' ? 'NAIK' : 'TURUN',
      keyakinan: kep, bobot: BOBOT_WASIT.ARENA,
      bobotEfektif: BOBOT_WASIT.ARENA * kesegaranFaktor(mnt) * dasarMult('BUKTI'),
      kehidupan: kehidupanDari(mnt), umurMenit: mnt, dasar: 'BUKTI',
      zona: m.arena.garis
        ? { dari: m.arena.garis.stop, ke: m.arena.garis.target, teks: `garis pedang: entry ${fmtH(m.arena.garis.entry)} → target ${fmtH(m.arena.garis.target)} / pelindung ${fmtH(m.arena.garis.stop)}` }
        : { dari: null, ke: null, teks: 'tanpa garis pedang aktif' },
      suara: `dewan bukti memilih ${m.arena.arah} (keyakinan ${kep}%, konsensus ${m.arena.konsensus ?? '—'}, guard ${m.arena.guard ?? '—'}, tekanan tim merah ${m.arena.debatTekanan ?? '—'})`,
      gagal: null,
    });
  } else {
    sumber.push({
      kunci: 'ARENA', nama: 'ARENA HARI INI (otak utama)', peran: 'SINTESIS',
      arah: 'NETRAL', keyakinan: 0, bobot: BOBOT_WASIT.ARENA, bobotEfektif: 0,
      kehidupan: 'MATI', umurMenit: 9999, dasar: 'ASUMSI',
      zona: { dari: null, ke: null, teks: '—' }, suara: 'laporan arena gagal dibaca — suara MATI dinyatakan', gagal: 'pilihan/vonis arena tidak terbaca',
    });
  }

  // --- PETA WAKTU (PETA) ---
  if (m.peta && m.peta.arahDominan) {
    const mnt = umurMenitDari(m.peta.at);
    const margin = m.peta.marginArah ?? 0;
    const kep = clamp(Math.round(30 + Math.abs(margin) * 1.2 - (m.peta.unlockTekan && m.peta.arahDominan === 'NAIK' ? 10 : 0)), 20, 85);
    sumber.push({
      kunci: 'PETA', nama: 'PETA WAKTU (time traveler)', peran: 'PETA',
      arah: m.peta.arahDominan === 'RAGU' ? 'NETRAL' : m.peta.arahDominan,
      keyakinan: m.peta.arahDominan === 'RAGU' ? 30 : kep,
      bobot: BOBOT_WASIT.PETA,
      bobotEfektif: BOBOT_WASIT.PETA * kesegaranFaktor(mnt) * dasarMult(m.peta.kaki0 ? 'CAMPURAN' : 'ASUMSI'),
      kehidupan: kehidupanDari(mnt), umurMenit: mnt, dasar: m.peta.kaki0 ? 'CAMPURAN' : 'ASUMSI',
      zona: m.peta.kaki0
        ? { dari: m.peta.kaki0.dari, ke: m.peta.kaki0.ke, teks: `kaki pertama ${fmtH(m.peta.kaki0.dari)} → ${fmtH(m.peta.kaki0.ke)} (peluang ${(m.peta.kaki0.peluang * 100).toFixed(0)}%, ~${m.peta.kaki0.hari} hari)` }
        : { dari: null, ke: null, teks: 'kaki pertama tidak terbaca' },
      suara: `bensin NAIK ${m.peta.bensinNaik?.toFixed(0) ?? '—'} vs TURUN ${m.peta.bensinTurun?.toFixed(0) ?? '—'} (margin ${margin >= 0 ? '+' : ''}${margin.toFixed(0)})${m.peta.unlockTekan ? ` · GATE UNLOCK menekan jalur naik (H-${m.peta.unlockHari ?? '?'} hari)` : ''}`,
      gagal: null,
    });
  } else {
    sumber.push({
      kunci: 'PETA', nama: 'PETA WAKTU (time traveler)', peran: 'PETA',
      arah: 'NETRAL', keyakinan: 0, bobot: BOBOT_WASIT.PETA, bobotEfektif: 0,
      kehidupan: 'MATI', umurMenit: 9999, dasar: 'ASUMSI',
      zona: { dari: null, ke: null, teks: '—' }, suara: 'laporan peta waktu gagal dibaca — suara MATI dinyatakan', gagal: 'petaWaktu tidak terbaca',
    });
  }

  // --- WALLSTREET (AKSI-ALIRAN) ---
  if (m.wallstreet && m.wallstreet.tekanKini) {
    const w = m.wallstreet;
    const mnt = umurMenitDari(w.at);
    const imba = Math.abs(w.imbansPct ?? 0);
    const kep = clamp(Math.round(38 + imba * 1.5 + (w.exitLiqSkor != null && w.exitLiqSkor >= 70 ? 5 : 0) - (w.benderaMerah >= 2 ? 10 : 0)), 15, 80);
    sumber.push({
      kunci: 'WALLSTREET', nama: 'WALLSTREET (negative-sum)', peran: 'AKSI',
      arah: w.tekanKini === 'BELI_DOMINAN' ? 'NAIK' : w.tekanKini === 'JUAL_DOMINAN' ? 'TURUN' : 'NETRAL',
      keyakinan: w.tekanKini === 'SEIMBANG' ? 25 : kep,
      bobot: BOBOT_WASIT.WALLSTREET,
      bobotEfektif: BOBOT_WASIT.WALLSTREET * kesegaranFaktor(mnt) * dasarMult('BUKTI'),
      kehidupan: kehidupanDari(mnt), umurMenit: mnt, dasar: 'BUKTI',
      zona: { dari: w.dindingBidBawah, ke: w.dindingAskAtas, teks: `dinding BID ${fmtH(w.dindingBidBawah)} ↔ dinding ASK ${fmtH(w.dindingAskAtas)} (BUKTI orderbook)` },
      suara: `tape ${w.tekanKini} (imbalance ${w.imbansPct?.toFixed(1) ?? '—'}%) · fase ${w.faseAktif ? `${w.faseAktif.nomor} ${w.faseAktif.nama}` : '—'} · bendera MERAH ${w.benderaMerah}/KUNING ${w.benderaKuning}${w.biayaSmart ? ` · biaya beli sisi pintar ${fmtH(w.biayaSmart)}` : ''}`,
      gagal: null,
    });
    if (w.benderaMerah >= 2) kejujuran.push(`wallstreet membenderai ${w.benderaMerah} MERAH — keyakinan sumber ini dipotong (bendera: ${w.benderaTeks.slice(0, 2).join(' · ')})`);
  } else {
    sumber.push({
      kunci: 'WALLSTREET', nama: 'WALLSTREET (negative-sum)', peran: 'AKSI',
      arah: 'NETRAL', keyakinan: 0, bobot: BOBOT_WASIT.WALLSTREET, bobotEfektif: 0,
      kehidupan: 'MATI', umurMenit: 9999, dasar: 'ASUMSI',
      zona: { dari: null, ke: null, teks: '—' }, suara: 'laporan wallstreet gagal dibaca — suara MATI dinyatakan', gagal: 'wallstreet tidak terbaca',
    });
  }

  // --- RADAR ROSO (AKSI-LIKUIDASI) ---
  if (m.roso && m.roso.arahSkor != null) {
    const r = m.roso;
    const mnt = umurMenitDari(r.at);
    const skor = r.arahSkor ?? 0;
    const arah: ArahVote = skor >= 10 ? 'NAIK' : skor <= -10 ? 'TURUN' : skor > 0 ? 'NAIK' : skor < 0 ? 'TURUN' : 'NETRAL';
    const kep = clamp(Math.round(r.keyakinan ?? (Math.abs(skor) * 0.6 + 20)), 10, 90);
    sumber.push({
      kunci: 'RADAR_ROSO', nama: 'RADAR ROSO (mesin arah likuidasi)', peran: 'LIKUIDASI',
      arah, keyakinan: skor === 0 ? 15 : kep,
      bobot: BOBOT_WASIT.RADAR_ROSO,
      bobotEfektif: BOBOT_WASIT.RADAR_ROSO * kesegaranFaktor(mnt) * dasarMult(r.mode === 'PENUH' ? 'BUKTI' : 'CAMPURAN'),
      kehidupan: kehidupanDari(mnt), umurMenit: mnt, dasar: r.mode === 'PENUH' ? 'BUKTI' : 'CAMPURAN',
      zona: { dari: r.zonaBawah, ke: r.zonaAtas, teks: `zona magnet roso ${fmtH(r.zonaBawah)} ↔ ${fmtH(r.zonaAtas)}${r.targetLepasUtama ? ` · lepas utama ${fmtH(r.targetLepasUtama)}` : ''}${r.targetSerokDari ? ` · serok ${fmtH(r.targetSerokDari)}–${fmtH(r.targetSerokKe)}` : ''}` },
      suara: `DORONG ${r.dorong?.toFixed(0) ?? '—'} vs SERET ${r.seret?.toFixed(0) ?? '—'} → SKOR ${skor >= 0 ? '+' : ''}${skor.toFixed(0)} (${r.verdictKode}) · agenda ${r.agenda?.toFixed(0) ?? '—'} · golongan ${r.golongan}${r.senjataAktif ? ` · senjata ${r.senjataAktif}` : ''}${r.pemicuHidup ? ' · PEMICU HIDUP' : ''}`,
      gagal: null,
    });
  } else {
    sumber.push({
      kunci: 'RADAR_ROSO', nama: 'RADAR ROSO (mesin arah likuidasi)', peran: 'LIKUIDASI',
      arah: 'NETRAL', keyakinan: 0, bobot: BOBOT_WASIT.RADAR_ROSO, bobotEfektif: 0,
      kehidupan: 'MATI', umurMenit: 9999, dasar: 'ASUMSI',
      zona: { dari: null, ke: null, teks: '—' }, suara: 'laporan radar roso gagal dibaca — suara MATI dinyatakan', gagal: 'radar roso tidak terbaca',
    });
  }

  // ---------- 2. WASIT V3: 5 laporan + 12 sumber tambang = 17 VOTER ----------
  const tambang = m.tambang ?? [];
  const voterTambang = tambang.map((t) => {
    const hidupT = t.gagal == null && t.kekuatan > 0;
    return {
      kunci: t.kunci, nama: t.nama, arah: t.arah, keyakinan: t.kekuatan,
      bobot: t.bobot,
      bobotEfektif: hidupT && t.arah !== 'NETRAL' ? t.bobot * dasarMult(t.dasar) : 0,
      hidup: hidupT && t.dasar !== 'ASUMSI', segar: hidupT ? 1 : 0, isTambang: true,
    };
  });
  const voterLaporan = sumber.map((s) => ({
    kunci: s.kunci as string, nama: s.nama, arah: s.arah, keyakinan: s.keyakinan,
    bobot: s.bobot, bobotEfektif: s.bobotEfektif,
    hidup: s.kehidupan !== 'MATI', segar: kesegaranFaktor(s.umurMenit), isTambang: false,
  }));
  const voters = [...voterLaporan, ...voterTambang];
  const totalEfektif = voters.reduce((s, x) => s + x.bobotEfektif, 0);
  const bobotNaik = voters.filter((x) => x.arah === 'NAIK').reduce((s, x) => s + x.bobotEfektif, 0);
  const bobotTurun = voters.filter((x) => x.arah === 'TURUN').reduce((s, x) => s + x.bobotEfektif, 0);
  const bobotNetral = voters.filter((x) => x.arah === 'NETRAL').reduce((s, x) => s + x.bobotEfektif, 0);
  const totalArah = voters.filter((x) => x.arah !== 'NETRAL').reduce((s, x) => s + x.bobotEfektif, 0);
  const totalBobotSemua = voters.reduce((s, x) => s + x.bobot, 0);
  const skorMentah = voters.reduce((s, x) => s + x.bobotEfektif * (x.arah === 'NAIK' ? x.keyakinan : x.arah === 'TURUN' ? -x.keyakinan : 0), 0);
  const skor = totalEfektif > 0 ? r2(skorMentah / totalEfektif) : 0;
  const tNaik = voterTambang.filter((x) => x.arah === 'NAIK').length;
  const tTurun = voterTambang.filter((x) => x.arah === 'TURUN').length;
  const tLain = voterTambang.filter((x) => x.arah === 'NETRAL' || !x.hidup).length;
  const tHidup = voterTambang.filter((x) => x.hidup).length;
  const voterTambangTeks = `tambang ${tHidup}/${voterTambang.length} hidup — ${tNaik} NAIK · ${tTurun} TURUN · ${tLain} netral/mati`;
  if (tambang.length && tHidup <= Math.ceil(voterTambang.length * 0.5)) kejujuran.push(`sumber tambang lemah: hanya ${tHidup}/${voterTambang.length} hidup — kepastian dibatasi kelengkapan data (lihat diagnosa); injeksinya tercantum jujur`);

  // ---------- WASIT V4: massa KEP-BERBOBOT + KELUARGA (formula dari banyak tab) ----------
  // kekuatan keyakinan ikut mengangkat suara: voter kep 90 mengalahkan voter kep 30
  // padahal bobot sama — ini formula yang kurang di v3 (konsensus lama hanya
  // menghitung jumlah bobot, sehingga TAPE 48 dan IKLIM DIRI 90 dihitung setara).
  const massaKepNaik = voters.filter((x) => x.arah === 'NAIK' && x.hidup).reduce((s, x) => s + x.bobotEfektif * x.keyakinan, 0);
  const massaKepTurun = voters.filter((x) => x.arah === 'TURUN' && x.hidup).reduce((s, x) => s + x.bobotEfektif * x.keyakinan, 0);
  const massaKep = massaKepNaik + massaKepTurun;
  const skorKep = massaKep > 0 ? r2(((massaKepNaik - massaKepTurun) / massaKep) * 100) / 100 : 0; // −1..+1
  const konKep = massaKep > 0 ? Math.abs(massaKepNaik - massaKepTurun) / massaKep : 0;
  const keluargaKeys = ['AKSI', 'STRUKTUR', 'GRAVITASI', 'TURUNAN', 'IKLIM', 'SINTESIS', 'NARASI'] as const;
  const keluarga: KeluargaB[] = keluargaKeys.map((k) => {
    const anggota = voters.filter((x) => (KELUARGA_VOTER[x.kunci] ?? 'NARASI') === k);
    const nK = anggota.filter((x) => x.arah === 'NAIK' && x.hidup).reduce((s, x) => s + x.bobotEfektif * x.keyakinan, 0);
    const tK = anggota.filter((x) => x.arah === 'TURUN' && x.hidup).reduce((s, x) => s + x.bobotEfektif * x.keyakinan, 0);
    const totK = nK + tK;
    const sk = totK > 0 ? (nK - tK) / totK : null;
    return {
      kunci: k, nama: NAMA_KELUARGA[k] ?? k, bobotKeluarga: BOBOT_KELUARGA[k] ?? 0,
      arah: sk == null ? 'NETRAL' as ArahVote : sk >= 0.10 ? 'NAIK' as ArahVote : sk <= -0.10 ? 'TURUN' as ArahVote : 'NETRAL' as ArahVote,
      skor: sk == null ? null : r2(sk * 100) / 100,
      anggotaHidup: anggota.filter((x) => x.hidup).length,
      anggota: anggota.length,
    };
  });
  const konFamNum = keluarga.reduce((s, k) => s + k.bobotKeluarga * (k.skor ?? 0), 0);
  const konFamDen = keluarga.reduce((s, k) => s + k.bobotKeluarga * (k.skor != null ? Math.abs(k.skor) : 0), 0);
  const konFam = konFamDen > 0 ? Math.abs(konFamNum) / konFamDen : 0;
  const konGab = clamp(0.55 * konKep + 0.45 * konFam, 0, 1);

  const AKSI = ['RADAR_ROSO', 'WALLSTREET'];
  const NARASI = ['REZIM', 'PETA'];
  const bentrokan: BentrokanB[] = [];
  const aturan: string[] = [];
  for (let i = 0; i < sumber.length; i++) {
    for (let j = i + 1; j < sumber.length; j++) {
      const a = sumber[i], b = sumber[j];
      if (a.arah === 'NETRAL' || b.arah === 'NETRAL' || a.arah === b.arah) continue;
      if (a.keyakinan < 40 || b.keyakinan < 40) continue;
      const aksiMenangA = AKSI.includes(a.kunci) && NARASI.includes(b.kunci);
      const aksiMenangB = AKSI.includes(b.kunci) && NARASI.includes(a.kunci);
      let putusan: string;
      if (aksiMenangA || aksiMenangB) {
        const aksi = aksiMenangA ? a : b;
        const narasi = aksiMenangA ? b : a;
        putusan = `AKSI > NARASI: ${aksi.nama} (bobot efektif ${aksi.bobotEfektif.toFixed(2)}) mengalahkan ${narasi.nama} (${narasi.bobotEfektif.toFixed(2)}) — uang & likuidasi menang atas kata-kata`;
        if (!aturan.some((x) => x.startsWith('AKSI > NARASI'))) aturan.push('AKSI > NARASI diaktifkan — narasi tertinggal dari aksi; wasit mengikuti uang');
      } else {
        const menang = a.bobotEfektif * a.keyakinan >= b.bobotEfektif * b.keyakinan ? a : b;
        const kalah = menang === a ? b : a;
        putusan = `timbang berbobot: ${menang.nama} (bobot efektif ${menang.bobotEfektif.toFixed(2)} × kep ${menang.keyakinan}%) mengalahkan ${kalah.nama} (${kalah.bobotEfektif.toFixed(2)} × kep ${kalah.keyakinan}%)`;
      }
      bentrokan.push({ a: a.nama, b: b.nama, arahA: a.arah, arahB: b.arah, kepA: a.keyakinan, kepB: b.keyakinan, putusan });
    }
  }
  if (bentrokan.length) aturan.push(`${bentrokan.length} bentrokan diadili — setiap pasangan dijawab putusannya, tidak ada pertanyaan menggantung`);

  const nVoter = voters.length;
  const nSetuju = (() => {
    const arahFavor: ArahVote = skorKep >= 0 ? 'NAIK' : 'TURUN';
    return voters.filter((x) => x.arah === arahFavor).length;
  })();

  // ---------- 3. LEMPARAN: arah pasti (tak pernah menolak) — V4 kep-berbobot ----------
  let arahLemparan: 'NAIK' | 'TURUN';
  let alasanArah: string;
  if (skorKep >= 0.10) arahLemparan = 'NAIK';
  else if (skorKep <= -0.10) arahLemparan = 'TURUN';
  else {
    // skor kep tipis: tiebreak v4 1) keluarga AKSI (uang bergerak, kep-berbobot), 2) arah skorKep
    const akK = keluarga.find((k) => k.kunci === 'AKSI');
    if (akK && akK.arah !== 'NETRAL') arahLemparan = akK.arah;
    else arahLemparan = skorKep >= 0 ? 'NAIK' : 'TURUN';
    alasanArah = `skor kep tipis ${(skorKep * 100).toFixed(0)}% — tiebreak keluarga AKSI (${akK ? akK.arah : '—'}, massa kep ${akK?.anggotaHidup ?? 0} voter hidup); wasit tetap memutus`;
    aturan.push(alasanArah);
  }
  const jenisBentrokan = bentrokan.length >= 2 && konGab < 0.35;

  // target & pagar (dari kandidat bukti)
  let targetUtama: number | null = null;
  let targetUtamaDasar: DasarB = 'ASUMSI';
  let targetUtamaTeks = '';
  let targetJauh: number | null = null;
  let pagarLawan: number | null = null;
  let pagarLawanTeks = '';
  let pagarLawanDasar: DasarB = 'ASUMSI';
  const roso = m.roso;
  const wst = m.wallstreet;
  const imbaPct = (w: MasukanBissbol['wallstreet']): number => Math.abs(w?.imbansPct ?? 0);

  // v3: kandidat level dari tambang (POC · VWAP · dinding dalam · ekstrem 24j) — BUKTI pasar
  const tambangKandidat: { v: number; dasar: DasarB; asal: string }[] = [];
  for (const t of tambang) {
    if (t.gagal == null) {
      if (t.levelAtas != null) tambangKandidat.push({ v: t.levelAtas, dasar: t.dasar, asal: `${t.nama} — level atas (BUKTI pasar)` });
      if (t.levelBawah != null) tambangKandidat.push({ v: t.levelBawah, dasar: t.dasar, asal: `${t.nama} — level bawah (BUKTI pasar)` });
    }
  }
  const cekTambang = (v: number): { dasar: DasarB; asal: string } | null => {
    const tK = tambangKandidat.find((tk) => Math.abs(tk.v - v) < 1e-9);
    return tK ? { dasar: tK.dasar, asal: tK.asal } : null;
  };

  if (harga != null) {
    if (arahLemparan === 'NAIK') {
      // v5: target WAJIB dalam jangkauan sejam (minJarak 0.35×reachH, PLAFON reachH)
      const k = kandidatNaik(harga, [roso?.zonaAtas, roso?.targetLepasUtama, wst?.dindingAskAtas, m.peta?.kaki0?.ke, ...tambangKandidat.map((x) => x.v)], reachH * 0.35, reachH);
      const sumberK = (v: number): { dasar: DasarB; asal: string } => {
        if (roso?.zonaAtas != null && Math.abs(v - roso.zonaAtas) < 1e-9) return { dasar: 'BUKTI', asal: 'klaster magnet roso (BUKTI candle)' };
        if (roso?.targetLepasUtama != null && Math.abs(v - roso.targetLepasUtama) < 1e-9) return { dasar: 'BUKTI', asal: 'target lepas dompet tua (BUKTI perilaku hold)' };
        if (wst?.dindingAskAtas != null && Math.abs(v - wst.dindingAskAtas) < 1e-9) return { dasar: 'BUKTI', asal: 'dinding ASK orderbook (BUKTI venue)' };
        const tK = cekTambang(v); if (tK) return tK;
        if (m.peta?.kaki0?.ke != null && Math.abs(v - m.peta.kaki0.ke) < 1e-9) return { dasar: 'CAMPURAN', asal: 'kaki pertama peta waktu (CAMPURAN)' };
        return { dasar: 'ASUMSI', asal: 'fallback ritme zz' };
      };
      if (k.length >= 1) {
        targetUtama = r4(k[0].v);
        const s1 = sumberK(k[0].v);
        targetUtamaDasar = s1.dasar;
        targetUtamaTeks = `${fmtH(targetUtama)} — ${s1.asal}`;
        if (k.length >= 2) {
          targetJauh = r4(k[1].v);
          targetUtamaTeks += `; target jauh ${fmtH(targetJauh)} — ${sumberK(k[1].v).asal}`;
        }
      } else {
        // v5 anti-BALL-churn: fallback target DALAM jangkauan sejam (0.9×reachH),
        // bukan 1.35×reachH yang mustahil dicapai 60 menit (akar label berbah)
        targetUtama = r4(harga * (1 + (reachH * 0.9) / 100));
        targetUtamaDasar = 'ASUMSI';
        targetUtamaTeks = `${fmtH(targetUtama)} — fallback ritme zz DALAM JANGKAUAN SEJAM (ASUMSI dilabel)`;
        kejujuran.push('tak ada magnet/dinding/target-lepas di atas harga yang cukup jauh — target dari ritme zz dalam jangkauan sejam, dilabel ASUMSI (v5 anti-BALL churn)');
      }
      const kP = kandidatTurun(harga, [roso?.zonaBawah, wst?.dindingBidBawah, roso?.targetSerokKe, ...tambangKandidat.map((x) => x.v)], reachH * 0.45, reachH * 1.5);
      if (kP.length >= 1) {
        pagarLawan = r4(kP[0].v);
        pagarLawanDasar = 'BUKTI';
        pagarLawanTeks = pagarLawanTeks || `pagar lawan ${fmtH(pagarLawan)} — ` + (roso?.zonaBawah != null && Math.abs(pagarLawan - roso.zonaBawah) < 1e-9 ? 'zona panen/klaster bawah roso (BUKTI candle)' : wst?.dindingBidBawah != null && Math.abs(pagarLawan - wst.dindingBidBawah) < 1e-9 ? 'dinding BID orderbook (BUKTI venue)' : roso?.targetSerokKe != null && Math.abs(pagarLawan - roso.targetSerokKe) < 1e-9 ? 'zona serok dompet tua (BUKTI on-chain)' : (cekTambang(pagarLawan)?.asal ?? 'level bukti terdekat (BUKTI pasar)'));
      } else {
        pagarLawan = r4(harga * (1 - (reachH * 1.2) / 100));
        pagarLawanTeks = `pagar lawan ${fmtH(pagarLawan)} — fallback ritme zz (ASUMSI dilabel)`;
        kejujuran.push('tak ada dukungan nyata di bawah harga — pagar lawan dari ritme zz, dilabel ASUMSI');
      }
    } else {
      // v5: target WAJIB dalam jangkauan sejam (minJarak 0.35×reachH, PLAFON reachH)
      const k = kandidatTurun(harga, [roso?.zonaBawah, roso?.targetSerokKe, wst?.dindingBidBawah, m.peta?.kaki0?.ke, ...tambangKandidat.map((x) => x.v)], reachH * 0.35, reachH);
      const sumberK = (v: number): { dasar: DasarB; asal: string } => {
        if (roso?.zonaBawah != null && Math.abs(v - roso.zonaBawah) < 1e-9) return { dasar: 'BUKTI', asal: 'klaster panen bawah roso (BUKTI candle)' };
        if (roso?.targetSerokKe != null && Math.abs(v - roso.targetSerokKe) < 1e-9) return { dasar: 'BUKTI', asal: 'zona serok dompet tua (BUKTI on-chain)' };
        if (wst?.dindingBidBawah != null && Math.abs(v - wst.dindingBidBawah) < 1e-9) return { dasar: 'BUKTI', asal: 'dinding BID orderbook (BUKTI venue)' };
        const tK = cekTambang(v); if (tK) return tK;
        if (m.peta?.kaki0?.ke != null && Math.abs(v - m.peta.kaki0.ke) < 1e-9) return { dasar: 'CAMPURAN', asal: 'kaki pertama peta waktu (CAMPURAN)' };
        return { dasar: 'ASUMSI', asal: 'fallback ritme zz' };
      };
      if (k.length >= 1) {
        targetUtama = r4(k[0].v);
        const s1 = sumberK(k[0].v);
        targetUtamaDasar = s1.dasar;
        targetUtamaTeks = `${fmtH(targetUtama)} — ${s1.asal}`;
        if (k.length >= 2) {
          targetJauh = r4(k[1].v);
          targetUtamaTeks += `; target jauh ${fmtH(targetJauh)} — ${sumberK(k[1].v).asal}`;
        }
      } else {
        // v5 anti-BALL-churn: fallback target DALAM jangkauan sejam (0.9×reachH)
        targetUtama = r4(harga * (1 - (reachH * 0.9) / 100));
        targetUtamaDasar = 'ASUMSI';
        targetUtamaTeks = `${fmtH(targetUtama)} — fallback ritme zz DALAM JANGKAUAN SEJAM (ASUMSI dilabel)`;
        kejujuran.push('tak ada magnet/dinding/serok di bawah harga yang cukup jauh — target dari ritme zz dalam jangkauan sejam, dilabel ASUMSI (v5 anti-BALL churn)');
      }
      const kP = kandidatNaik(harga, [roso?.zonaAtas, wst?.dindingAskAtas, roso?.targetLepasUtama, ...tambangKandidat.map((x) => x.v)], reachH * 0.45, reachH * 1.5);
      if (kP.length >= 1) {
        pagarLawan = r4(kP[0].v);
        pagarLawanDasar = 'BUKTI';
        pagarLawanTeks = `pagar lawan ${fmtH(pagarLawan)} — ` + (roso?.zonaAtas != null && Math.abs(pagarLawan - roso.zonaAtas) < 1e-9 ? 'klaster short atas roso (BUKTI candle)' : wst?.dindingAskAtas != null && Math.abs(pagarLawan - wst.dindingAskAtas) < 1e-9 ? 'dinding ASK orderbook (BUKTI venue)' : roso?.targetLepasUtama != null && Math.abs(pagarLawan - roso.targetLepasUtama) < 1e-9 ? 'target lepas dompet tua (BUKTI perilaku hold)' : (cekTambang(pagarLawan)?.asal ?? 'level bukti terdekat (BUKTI pasar)'));
      } else {
        pagarLawan = r4(harga * (1 + (reachH * 1.2) / 100));
        pagarLawanTeks = `pagar lawan ${fmtH(pagarLawan)} — fallback ritme zz (ASUMSI dilabel)`;
        kejujuran.push('tak ada resistance nyata di atas harga — pagar lawan dari ritme zz, dilabel ASUMSI');
      }
    }
  }

  const pagarMelampaui = targetUtama != null ? r4(arahLemparan === 'NAIK' ? targetUtama * (1 + (reachH * 0.85) / 100) : targetUtama * (1 - (reachH * 0.85) / 100)) : null;

  // zona strike 1 jam
  const zonaStrike = (() => {
    if (harga == null || targetUtama == null || pagarLawan == null) return { bawah: null, atas: null, dasar: 'ASUMSI' as DasarB, teks: 'harga kini tidak terbaca — zona strike dinyatakan buta' };
    const jarakT = Math.abs(targetUtama - harga);
    const jarakP = Math.abs(pagarLawan - harga);
    const atas = arahLemparan === 'NAIK' ? targetUtama + jarakT * 0.15 : pagarLawan + jarakP * 0.15;
    const bawah = arahLemparan === 'NAIK' ? pagarLawan + jarakP * 0.15 : targetUtama - jarakT * 0.15;
    const dasar: DasarB = targetUtamaDasar === 'BUKTI' ? 'BUKTI' : 'CAMPURAN';
    return { bawah: r4(bawah), atas: r4(atas), dasar, teks: `rentang sejam ${fmtH(bawah)}–${fmtH(atas)} (bracket jalan lemparan: dari harga ${fmtH(harga)} menuju target ${fmtH(targetUtama)}, dipagari lawan ${fmtH(pagarLawan)})` };
  })();

  // ---------- KEPASTIAN V4 — peluang menang lemparan (journey-aware, 23 voter) ----------
  // dasar 28 + konsensus berlapis 34 (55%×kep-berbobot + 45%×keluarga)
  // + kelengkapan 14 + kesegaran 8 + kesepakatan 4
  // + AKSI-memimpin 6 + level-bukti 6 + jangkauan-tenaga 8 + zona-marah-lega 6
  // − penalti (bentrokan internal ≤6 · knuckleball −4 · target ASUMSI −4), clamp 5..97
  const jarakTargetPct = targetUtama != null && harga != null ? (Math.abs(targetUtama - harga) / harga) * 100 : null;
  const lebarZonaPct = pagarLawan != null && harga != null ? (Math.abs(pagarLawan - harga) / harga) * 100 : null;
  const dalamJangkauan = jarakTargetPct != null ? jarakTargetPct <= reachH : false;
  // v4: bonus tenaga PROPORTIONAL — makin dekat target relatif jangkauan sejam, makin
  // pasti kena: 8 poin penuh saat jarak ≤ jangkauan, menurun linear (8×jangkauan÷jarak)
  const bonusTenaga = jarakTargetPct != null && jarakTargetPct > 0 ? r2(8 * clamp(reachH / jarakTargetPct, 0, 1)) : 0;
  const zonaLega = lebarZonaPct != null ? lebarZonaPct >= reachH * 0.55 : false;
  const aksiK = keluarga.find((k) => k.kunci === 'AKSI');
  const aksiSearah = !!aksiK && aksiK.arah === arahLemparan && aksiK.anggotaHidup >= 3;
  const bonusAksi = aksiSearah ? 6 : 0;
  // v5 formula baru 1 — DUA-PILAR: uang (AKSI) DAN tulang tren (STRUKTUR)
  // sama-sama searah lemparan → +5; satu pilar saja tidak cukup.
  const strukturK = keluarga.find((k) => k.kunci === 'STRUKTUR');
  const duaPilarSearah = aksiSearah && !!strukturK && strukturK.arah === arahLemparan && strukturK.anggotaHidup >= 2;
  const bonusDuaPilar = duaPilarSearah ? 5 : 0;
  // v5 formula baru 2 — KALIBRASI-REKAM: sistem mengukur dirinya sendiri dari
  // rekam pengadilan nyata (strike-rate riil, bukan janji): ≥60% dari ≥3
  // lemparan → +5; rate <35% → −4; WILD PITCH ≥2 → −5 (targeting rusak).
  const selesaiRekam = m.rekam.entri.filter((e) => e.hasil !== 'BERJALAN');
  const nRekam = selesaiRekam.length;
  const strikeRekam = selesaiRekam.filter((e) => e.hasil === 'STRIKE').length;
  const wpRekam = selesaiRekam.filter((e) => e.hasil === 'WILD_PITCH').length;
  const rateRekam = nRekam ? strikeRekam / nRekam : null;
  let bonusKalibrasi = 0;
  if (nRekam >= 3 && rateRekam != null) {
    if (rateRekam >= 0.6) bonusKalibrasi = 5;
    else if (rateRekam < 0.35) bonusKalibrasi = -4;
  }
  if (wpRekam >= 2 && nRekam >= 5) bonusKalibrasi = -5;
  const bonusLevel = (targetUtamaDasar === 'BUKTI' ? 3 : 0) + (pagarLawanDasar === 'BUKTI' ? 3 : 0);
  const bonusJangkauan = bonusTenaga + (zonaLega ? 6 : 0);
  const penaltiBentrokan = Math.min(6, bentrokan.length * 2);
  const penaltiLain = (jenisBentrokan ? 4 : 0) + (targetUtamaDasar === 'ASUMSI' ? 4 : 0);
  const penaltiTotal = penaltiBentrokan + penaltiLain;
  const kepastianDari = (bN: number, bT: number, kel2: number, seg2: number, set2: number): number => {
    const tot2 = bN + bT;
    const kon2 = tot2 > 0 ? Math.abs(bN - bT) / tot2 : 0;
    const konGab2 = clamp(0.55 * kon2 + 0.45 * konFam, 0, 1);
    return clamp(Math.round(28 + 34 * konGab2 + 14 * kel2 + 8 * seg2 + 4 * set2 + bonusAksi + bonusDuaPilar + bonusKalibrasi + bonusLevel + bonusJangkauan - penaltiTotal), 5, 97);
  };
  const kelengkapan = totalBobotSemua > 0 ? voters.reduce((s, x) => s + (x.hidup ? x.bobot : 0), 0) / totalBobotSemua : 0;
  const hidupVoters = voters.filter((x) => x.hidup);
  const kesegaran = hidupVoters.length ? hidupVoters.reduce((s, x) => s + x.segar, 0) / hidupVoters.length : 0;
  const setujuRasio = nSetuju / Math.max(nVoter, 1);
  const kepastian = kepastianDari(massaKepNaik, massaKepTurun, kelengkapan, kesegaran, setujuRasio);
  const kepastianLevel: BissbolData['lemparan']['kepastianLevel'] = kepastian >= 70 ? 'PASTI_TERUKUR' : kepastian >= 50 ? 'TERUKUR' : 'LEMAH_TETAP_DIJAWAB';
  const keluargaTeks = keluarga.filter((k) => k.skor != null).map((k) => `${k.kunci} ${k.arah} ${(k.skor! * 100).toFixed(0)}%`).join(' · ');
  const kepastianRinci: KepastianRinciB = {
    dasar: 28,
    konsensus: { poin: r2(34 * konGab), teks: `konsensus berlapis ${(konGab * 100).toFixed(0)}% = 55%×kep-berbobot ${(konKep * 100).toFixed(0)}% + 45%×keluarga ${(konFam * 100).toFixed(0)}% — massa kep NAIK ${massaKepNaik.toFixed(0)} vs TURUN ${massaKepTurun.toFixed(0)} (kekuatan keyakinan ikut dihitung, v3 tidak); keluarga: ${keluargaTeks || '—'}` },
    kelengkapan: { poin: r2(14 * kelengkapan), teks: `kelengkapan ${(kelengkapan * 100).toFixed(0)}% — ${hidupVoters.length}/${nVoter} voter hidup (5 laporan + ${voterTambang.length} tambang)` },
    kesegaran: { poin: r2(8 * kesegaran), teks: `kesegaran ${(kesegaran * 100).toFixed(0)}% — rata-rata faktor umur voter hidup (tambang selalu segar)` },
    setuju: { poin: r2(4 * setujuRasio), teks: `${nSetuju}/${nVoter} voter searah arah lemparan` },
    aksi: { poin: bonusAksi, teks: aksiSearah ? `keluarga AKSI searah ${arahLemparan} (${aksiK?.anggotaHidup ?? 0} voter hidup: tape/delta/buku/wick/roso/wallstreet) — uang bergerak memimpin lemparan (+6)` : `keluarga AKSI ${aksiK?.arah ?? '—'} tidak searah lemparan ${arahLemparan} — bonus aksi 0 (jujur; bila aksi berbalik, +6 langsung masuk)` },
    level: { poin: bonusLevel, teks: `target ${targetUtamaDasar} + pagar ${pagarLawanDasar} — level bukti pasar nyata (+3 per level BUKTI)` },
    jangkauan: { poin: bonusJangkauan, teks: `jarak target ${jarakTargetPct != null ? jarakTargetPct.toFixed(2) + '%' : '—'} vs jangkauan sejam ${reachH.toFixed(2)}% → tenaga +${r2(bonusTenaga)} (proporsional 8×jangkauan÷jarak, penuh +8 saat dalam jangkauan${dalamJangkauan ? ' — KENA' : ''}) · lebar zona marah ${lebarZonaPct != null ? lebarZonaPct.toFixed(2) + '%' : '—'} ${zonaLega ? '(lega: perjalanan dua sisi terakomodasi +6)' : '(sempit: penyusupan lawan mudah menembus +0)'}` },
    duaPilar: { poin: bonusDuaPilar, teks: duaPilarSearah ? `DUA-PILAR penuh: keluarga AKSI + STRUKTUR sama-sama searah ${arahLemparan} (+5) — uang dan tulang tren searah (formula v5)` : `STRUKTUR ${strukturK?.arah ?? '—'} belum searah lemparan ${arahLemparan} — DUA-PILAR +5 belum masuk (formula v5 baru)` },
    kalibrasi: { poin: bonusKalibrasi, teks: `KALIBRASI-REKAM: ${nRekam} lemparan teradili, strike ${strikeRekam} (${rateRekam != null ? (rateRekam * 100).toFixed(0) + '%' : '—'}) · wild-pitch ${wpRekam} → ${nRekam < 3 ? 'rekam masih pendek (n<3) — bonus 0 jujur' : bonusKalibrasi > 0 ? 'strike rate ≥60% → +5 (targeting terbukti)' : bonusKalibrasi < 0 ? 'rekam buruk (rate <35% atau wild-pitch ≥2) → penalti jujur' : 'netral'}` },
    penalti: { poin: -r2(penaltiTotal), teks: `bentrokan internal ${bentrokan.length} pasang (−${r2(penaltiBentrokan)})${jenisBentrokan ? ' · KNUCKLEBALL −4' : ''}${targetUtamaDasar === 'ASUMSI' ? ' · target ASUMSI −4' : ''}` },
  };

  // ---------- DIAGNOSA KEPASTIAN (v4): sebab keraguan + injeksi + FORMULA KURANG ----------
  const sebabDiagnosa: DiagnosaB['sebab'] = [];
  if (konGab < 0.62) {
    const lemah = voters.filter((x) => x.arah === 'NETRAL' || !x.hidup);
    sebabDiagnosa.push({
      faktor: 'konsensus berlapis tipis', nilai: `${(konGab * 100).toFixed(0)}% — hanya +${r2(34 * konGab)} dari 34 poin`,
      teks: `massa kep NAIK ${massaKepNaik.toFixed(0)} vs TURUN ${massaKepTurun.toFixed(0)}; keluarga: ${keluargaTeks || '—'}; ${lemah.length} voter netral/mati (${lemah.slice(0, 5).map((x) => x.kunci).join(', ')}) tidak menggalang — kepastian tinggi butuh massa arah padat`,
    });
  }
  if (kelengkapan < 0.85) {
    const matiList = voters.filter((x) => !x.hidup);
    sebabDiagnosa.push({ faktor: 'kelengkapan data', nilai: `${(kelengkapan * 100).toFixed(0)}% — hanya +${r2(14 * kelengkapan)} dari 14 poin`, teks: `${matiList.length} voter mati/NULL: ${matiList.map((x) => x.kunci).join(', ') || '—'} — setiap voter mati memangkas dasar kepastian` });
  }
  if (kesegaran < 0.85) sebabDiagnosa.push({ faktor: 'kesegaran laporan', nilai: `${(kesegaran * 100).toFixed(0)}%`, teks: 'ada laporan internal berumur — SEGAR > LAYU memotong bobotnya sendiri' });
  if (bentrokan.length > 0) sebabDiagnosa.push({ faktor: 'bentrokan antar laporan internal', nilai: `${bentrokan.length} pasang (−${r2(penaltiBentrokan)})`, teks: bentrokan.map((x) => `${x.a} vs ${x.b}`).join(' · ') + ' — diadili wasit, tetap dipotong dari kepastian (jujur)' });
  if (targetUtamaDasar === 'ASUMSI') sebabDiagnosa.push({ faktor: 'target dari ritme', nilai: 'ASUMSI (−4 poin)', teks: 'tak ada magnet/dinding/target-lepas nyata yang cukup jauh di arah lemparan — target dari ritme zz, bukan bukti level' });

  const injeksiDiagnosa: DiagnosaB['injeksi'] = [];
  const kandidatInjeksi = voters.filter((x) => !x.hidup || (x.isTambang && x.arah === 'NETRAL'));
  for (const v of kandidatInjeksi) {
    const bK = v.bobot * Math.max(v.keyakinan, 45);   // sim: hidup & searah dengan kekuatan wajar
    const bN2 = massaKepNaik + (arahLemparan === 'NAIK' ? bK : 0);
    const bT2 = massaKepTurun + (arahLemparan === 'TURUN' ? bK : 0);
    const kel2 = v.hidup ? kelengkapan : clamp(kelengkapan + v.bobot / Math.max(totalBobotSemua, 1e-4), 0, 1);
    const seg2 = v.hidup ? kesegaran : (kesegaran * hidupVoters.length + 1) / (hidupVoters.length + 1);
    const set2 = (nSetuju + 1) / Math.max(nVoter, 1);
    const baru = kepastianDari(bN2, bT2, kel2, seg2, set2);
    const delta = Math.max(0, baru - kepastian);
    if (delta >= 0.5) injeksiDiagnosa.push({
      kunci: v.kunci, nama: v.nama,
      status: !v.hidup ? (v.isTambang ? 'NULL — endpoint venue gagal' : 'MATI — laporan internal gagal') : 'NETRAL — hidup tapi tidak memilih arah',
      potensiPoin: r2(delta),
      teks: `bila ${v.kunci} dihidupkan & searah ${arahLemparan} (bobot ${v.bobot.toFixed(2)}): kepastian +${r2(delta)} poin — ${v.isTambang ? 'injeksi endpoint venue langsung' : 'pulihkan laporan internal ini'}`,
    });
  }
  injeksiDiagnosa.sort((a, b) => b.potensiPoin - a.potensiPoin);

  // FORMULA KURANG (v4 — pasal pemilik: "kalau masih di bawah 70% berarti masih
  // ada formula yang kurang"): tiap komponen kepastian yang belum penuh DISEBUT.
  const formulaKurang: DiagnosaB['formulaKurang'] = [];
  if (kepastian < 70) {
    if (konGab < 0.35) formulaKurang.push({ formula: 'KONSENSUS BERLAPIS (maks +34)', status: `konGab ${(konGab * 100).toFixed(0)}% < 35%`, teks: `massa kep-berbobot belum padat (NAIK ${massaKepNaik.toFixed(0)} vs TURUN ${massaKepTurun.toFixed(0)}); keluarga: ${keluargaTeks || '—'} — voter netral/mati di sisi ini adalah formula yang kurang (lihat injeksi di bawah)` });
    if (!aksiSearah) formulaKurang.push({ formula: 'AKSI-MEMIMPIN (+6)', status: `keluarga AKSI ${aksiK?.arah ?? '—'} ≠ lemparan ${arahLemparan}`, teks: 'tape/delta/buku/wick belum searah lemparan — bila keluarga AKSI berbalik searah, +6 poin langsung masuk' });
    if (bonusLevel < 6) formulaKurang.push({ formula: 'LEVEL-BUKTI (+6)', status: `target ${targetUtamaDasar} · pagar ${pagarLawanDasar}`, teks: 'dinding orderbook/klaster candle belum mengunci KEDUA pagar — penuh +6 saat keduanya BUKTI pasar nyata' });
    if (bonusTenaga < 8) formulaKurang.push({ formula: 'JANGKAUAN-TENAGA (maks +8, proporsional)', status: `jarak ${jarakTargetPct != null ? jarakTargetPct.toFixed(2) + '%' : '—'} vs jangkauan ${reachH.toFixed(2)}% → +${r2(bonusTenaga)}`, teks: 'target belum sepenuhnya dalam jangkauan sejam — tenaga bonus naik otomatis saat harga mendekat ke magnet / kalibrasi ATR ekspansi' });
    if (!zonaLega) formulaKurang.push({ formula: 'ZONA-MARAH-LEGA (+6)', status: `lebar ${lebarZonaPct != null ? lebarZonaPct.toFixed(2) + '%' : '—'} < ambang ${(reachH * 0.55).toFixed(2)}%`, teks: 'zona marah sempit — perjalanan dua sisi (contoh pemilik: menyusup dulu ke $0.00985 sebelum turun ke $0.0090) belum terakomodasi pagar lega' });
    if (!duaPilarSearah) formulaKurang.push({ formula: 'DUA-PILAR (+5)', status: `AKSI ${aksiK?.arah ?? '—'} · STRUKTUR ${strukturK?.arah ?? '—'} vs lemparan ${arahLemparan}`, teks: 'pilar uang & tulang tren belum sama-sama searah — bila keduanya menyetujui lemparan, +5 masuk (formula v5 baru)' });
    if (bonusKalibrasi <= 0) formulaKurang.push({ formula: 'KALIBRASI-REKAM (±5)', status: `strike rate ${nRekam ? (rateRekam! * 100).toFixed(0) + '%' : '—'} dari ${nRekam} lemparan teradili`, teks: nRekam < 3 ? 'rekam pengadilan masih pendek (n<3) — penuh +5 saat strike rate ≥60% dari ≥3 lemparan; sistem mengukur dirinya dari rekam NYATA (formula v5 baru)' : 'strike rate belum ≥60% — targeting diuji tiap lemparan; WILD PITCH ≥2 memotong −5' });
  }
  const diagnosa: DiagnosaB = { sebab: sebabDiagnosa, injeksi: injeksiDiagnosa.slice(0, 6), formulaKurang };

  // ---------- SKENARIO LAWAN (v3 amandemen dua arah): lawan dinyatakan SEKARANG ----------
  const arahLawan: 'NAIK' | 'TURUN' = arahLemparan === 'NAIK' ? 'TURUN' : 'NAIK';
  const bobotLawanKep = arahLemparan === 'NAIK' ? massaKepTurun : massaKepNaik;
  const bobotKitaKep = arahLemparan === 'NAIK' ? massaKepNaik : massaKepTurun;
  const kepastianLawan = clamp(Math.round((bobotLawanKep / Math.max(bobotLawanKep + bobotKitaKep, 1e-4)) * 100 * 0.8), 4, 55);
  const zonaLawan = (() => {
    if (harga == null || pagarLawan == null) return { dari: pagarLawan, ke: null as number | null, teks: 'level skenario lawan menunggu data hidup — tidak dikarang' };
    const xsLawan = [...(arahLawan === 'NAIK' ? [roso?.zonaAtas, roso?.targetLepasUtama, wst?.dindingAskAtas] : [roso?.zonaBawah, roso?.targetSerokKe, wst?.dindingBidBawah]), ...tambangKandidat.map((x) => x.v)];
    const minPct = (Math.abs(harga - pagarLawan) / harga) * 100 + reachH * 0.25;
    const k2 = arahLawan === 'NAIK' ? kandidatNaik(harga, xsLawan, minPct) : kandidatTurun(harga, xsLawan, minPct);
    const ke = k2.length ? r4(k2[0].v) : null;
    return { dari: pagarLawan, ke, teks: ke != null ? `bila klaim ${arahLemparan} dibantah: menembus ${fmtH(pagarLawan)} → ${arahLawan === 'NAIK' ? 'terbang' : 'jatuh'} menuju ${fmtH(ke)} (level bukti kedua)` : `bila klaim ${arahLemparan} dibantah: menembus ${fmtH(pagarLawan)} — level kedua tak terbaca; WILD PITCH langsung` };
  })();
  const skenarioLawan: SkenarioLawanB = {
    arah: arahLawan, kepastian: kepastianLawan,
    zonaDari: zonaLawan.dari, zonaKe: zonaLawan.ke, zonaTeks: zonaLawan.teks,
    pemicu: `harga ${arahLawan === 'TURUN' ? 'MARAH TURUN menembus' : 'MARAH NAIK menembus'} pagar ${fmtH(zonaLawan.dari)} SEBELUM target ${fmtH(targetUtama)}`,
    aksi: arahLawan === 'TURUN'
      ? 'skenario TURUN sudah dinyatakan SEKARANG — bila terjadi: WILD PITCH, klaim NAIK dibantah aksi; bola mati; jangan rebutan, jangan tangkap pisau jatuh; lemparan baru dikunci otomatis searah TURUN ke zona di atas'
      : 'skenario NAIK sudah dinyatakan SEKARANG — bila terjadi: WILD PITCH, klaim TURUN dibantah aksi; bola mati; jangan kejar piston naik; lemparan baru dikunci otomatis searah NAIK ke zona di atas',
  };

  // ---------- ZONA MARAH TERUKUR + JALUR PERJALANAN (v4, pembangun bersama v5) ----------
  // "label turun ke 0.0090 dan harga saat ini 0.00945, eh ternyata selama proses
  // perjalanan malah ke 0.00985 — gmn, memang batas Pagar nya misal 0.0010":
  // penyusupan ke arah lawan DI BAWAH pagar = perjalanan SAH (label tetap sah),
  // bukan kegagalan lemparan; gugur HANYA bila menembus pagar / macet 60 menit.
  // v5: pembangun dipindah ke bissbol-terkunci.ts supaya bola terkunci dan
  // sintesis segar memakai logika perjalanan YANG SAMA.
  const zonaMarah: ZonaMarahB = zonaMarahDari(arahLemparan, pagarLawan, harga);
  const jalur: JalurB = jalurDari(arahLemparan, targetUtama, pagarLawan, pagarMelampaui, zonaStrike, pagarLawanDasar, targetUtamaDasar);

  // jenis lemparan
  const jenis: BissbolData['lemparan']['jenis'] = (() => {
    if (jenisBentrokan) return 'KNUCKLEBALL';
    const naik = arahLemparan === 'NAIK';
    const golBait = (roso?.golongan ?? '').includes('BAIT');
    const lawanDominan = naik ? (wst?.tekanKini === 'JUAL_DOMINAN') : (wst?.tekanKini === 'BELI_DOMINAN');
    const panenAktif = !naik && (roso?.sub ?? []).some((x) => x.kunci.includes('panen') && x.nilai >= 40);
    const dorongKencang = naik && (roso?.dorong ?? 0) >= 55 && (wst?.tekanKini === 'BELI_DOMINAN');
    if (golBait || lawanDominan) return 'CURVEBALL';
    if (panenAktif) return 'SPLITTER';
    if (dorongKencang) return 'FASTBALL';
    if ((wst?.tekanKini ?? 'SEIMBANG') === 'SEIMBANG' && imbaPct(wst) < 8) return 'SLIDER';
    return 'FASTBALL';
  })();

  // v5: jenisTeks dipindah ke bissbol-terkunci.ts (JENIS_TEKS) — satu sumber kebenaran

  // ---------- 4. BABAK (menit 0-15 / 15-30 / 30-60) — pembangun bersama v5 ----------
  const jamKritis = roso?.jamKritis ?? [];
  const jamTxt = jamKritis.length ? `${jamKritis.map((j) => `${String(j).padStart(2, '0')}:00 UTC`).join(' · ')}` : 'tidak terbaca';
  const babak: BabakB[] = babakDari(arahLemparan, jenis, targetUtama, pagarLawan, pagarMelampaui, zonaStrike, targetUtamaDasar, harga, reachH, wst, roso, kepastian);

  // ---------- 5. PERGEJOLAKAN (benteng perang) ----------
  const pergejolakan: PergejolakanB[] = [];
  if (roso?.zonaAtas != null) pergejolakan.push({ zona: `BENTENG ATAS ${fmtH(roso.zonaAtas)}`, teks: `munisi short & klaster likuidasi atas — fuelAhead ${(roso.sub.find((x) => x.kunci.includes('fuelAhead'))?.nilai ?? 0).toFixed(0)}/100 (roso ${roso.sub.find((x) => x.kunci.includes('fuelAhead'))?.dasar ?? 'ASUMSI'})`, dasar: 'BUKTI' });
  if (roso?.zonaBawah != null) pergejolakan.push({ zona: `BENTENG BAWAH ${fmtH(roso.zonaBawah)}`, teks: `klaster panen long di bawah — fuelBelow ${(roso.sub.find((x) => x.kunci.includes('fuelBelow'))?.nilai ?? 0).toFixed(0)}/100 · trappedLong ${(roso.sub.find((x) => x.kunci.includes('trappedLong'))?.nilai ?? 0).toFixed(0)}/100`, dasar: 'BUKTI' });
  if (m.arena?.orangLong != null) pergejolakan.push({ zona: 'SISI TERJEBAK', teks: `long ${m.arena.orangLong.toFixed(1)}% vs short ${m.arena.orangShort?.toFixed(1) ?? '—'}% akun ritel — sisi terjebak adalah bensin pergejolakan (BUKTI venue)`, dasar: 'BUKTI' });
  if (wst?.dindingAskAtas != null && wst?.dindingBidBawah != null) pergejolakan.push({ zona: `GELANGGANG ${fmtH(wst.dindingBidBawah)}–${fmtH(wst.dindingAskAtas)}`, teks: `dinding BID/ASK orderbook = pagar beton pergejolakan; tape ${wst.tekanKini ?? '—'} (imbalance ${wst.imbansPct?.toFixed(1) ?? '—'}%)`, dasar: 'BUKTI' });
  if (!pergejolakan.length) pergejolakan.push({ zona: 'BENTENG TIDAK TERBACA', teks: 'semua sumber benteng gagal dibaca — pergejolakan dinyatakan buta, dilarang mengarang', dasar: 'ASUMSI' });

  // ---------- 6. SAAT KENA (aksi cekat dinyatakan lebih dulu) — pembangun bersama v5 ----------
  const saatKena: { kejadian: string; aksi: string }[] = saatKenaDari(arahLemparan, targetUtama, pagarLawan, pagarMelampaui);

  // ---------- wasit vonis ----------
  const vonisWasit = totalEfektif === 0
    ? 'SEMUA SUMBER MATI — wasit dinyatakan BUTA jujur; tidak ada lemparan diarang (anti-mati: snapshot usang ditayangkan, bukan karangan)'
      : `WASIT memutuskan ${arahLetter(arahLemparan)} — skor kep-berbobot ${skorKep >= 0 ? '+' : ''}${(skorKep * 100).toFixed(0)}% (massa kep NAIK ${massaKepNaik.toFixed(0)} vs TURUN ${massaKepTurun.toFixed(0)}) · skor legacy ${skor >= 0 ? '+' : ''}${skor.toFixed(1)}; ${nSetuju}/${nVoter} voter searah (tambang: ${tNaik} NAIK · ${tTurun} TURUN · ${tLain} lain); ${bentrokan.length} bentrokan internal diadili; keluarga: ${keluarga.filter((k) => k.skor != null).map((k) => `${k.kunci} ${k.arah}`).join(' · ')}`;

  // ---------- 7. REKAM (sinar pra-kejadian) + PENGAWAS DUA SISI ----------
  const terbuka = m.rekam.terbuka;
  const pengawas = hitungPengawas(terbuka, harga, m.candle1m);
  const papanSkor = papanSkorDari(m.rekam.entri, terbuka);

  // ---------- 8. KEPUTUSAN FINAL (paling bawah) ----------
  const maka: string[] = [];
  const kemudian: string[] = [];
  if (targetUtama != null && harga != null && pagarLawan != null) {
    const jarakPct = (((arahLemparan === 'NAIK' ? targetUtama - harga : harga - targetUtama) / harga) * 100);
    maka.push(`harga akan dimainkan ${arahLemparan} menuju ${fmtH(targetUtama)} (jarak ${jarakPct.toFixed(2)}%) dalam rentang ≤60 menit — jenis lemparan ${jenis}: ${JENIS_TEKS[jenis]}`);
    maka.push(`babak 1 (0–15 mnt): ${babak[0].prediksi}`);
    maka.push(`babak 2 (15–30 mnt): ${babak[1].prediksi}`);
    maka.push(`babak 3 (30–60 mnt): ${babak[2].prediksi}`);
    kemudian.push(`KARENA ITU: ${arahLemparan === 'NAIK' ? 'jangan kejar di atas' : 'jangan kejar di bawah'} ${fmtH(r4(arahLemparan === 'NAIK' ? harga * (1 + reachH * 0.25 / 100) : harga * (1 - reachH * 0.25 / 100)))} — tunggu harga datang ke zona`);
    kemudian.push(`saat target ${fmtH(targetUtama)} kena → BERTINDAK CEKAT saat itu juga (melonjak melampaui ${fmtH(pagarMelampaui)} = fatal, sudah dipasang pagar)` );
    kemudian.push(`penyusupan ${arahLemparan === 'NAIK' ? 'TURUN ke bawah' : 'NAIK ke atas'} SELAMA belum menembus pagar ${fmtH(pagarLawan)} = ZONA MARAH, perjalanan SAH — label ${arahLemparan} tetap sah, jangan panik, jangan balik arah; contoh pemilik: label turun ke $0.0090, harga menyusup dulu ke $0.00985 dengan pagar $0.0010 = masih sah (v4)`);
    kemudian.push(`bila harga MARAH ${arahLemparan === 'NAIK' ? 'turun menembus' : 'naik menembus'} pagar lawan ${fmtH(pagarLawan)} dulu → WILD PITCH, PALING FATAL: klaim dibantah aksi — batal, jangan rebutan, tunggu lemparan baru`);
    kemudian.push(`siren dua sisi hidup: harga menyimpang ≥40% jalan ke pagar = KLAIM RETAK dinyatakan DINI; kecepatan menuju pagar ≥ sisa jarak = SIAGA — aksi disiapkan SEBELUM pecah, bukan sesudah`);
    kemudian.push(`bila 60 menit tak terjadi apa-apa → BALL: harga kurang tenaga; nyalakan ulang pembacaan, jangan paksa`);
  } else {
    maka.push('lemparan belum bisa dibentuk jujur — harga/level tidak terbaca dari sumber manapun');
    kemudian.push('KARENA ITU: menunggu bukan menjual — lemparan baru otomatis dikunci begitu data hidup kembali');
  }
  const keputusanFinal: BissbolData['keputusanFinal'] = {
    vonis: totalEfektif === 0
      ? 'WASIT BUTA — semua sumber mati; lemparan ditahan jujur, tanpa karangan'
      : `LEMPARAN FINAL: ${arahLetter(arahLemparan)} menuju ${fmtH(targetUtama)} — kepastian ${kepastian}% (${kepastianLevel}) · jenis ${jenis} · zona strike ${fmtH(zonaStrike.bawah)}–${fmtH(zonaStrike.atas)} · zona marah ${arahLawan} sampai ${fmtH(pagarLawan)} (lebar ${lebarZonaPct != null ? lebarZonaPct.toFixed(2) + '%' : '—'}, label tetap sah di dalamnya) · wasit: ${nSetuju}/${nVoter} voter searah (tambang ${tHidup}/${voterTambang.length} hidup), ${bentrokan.length} bentrokan diadili · skenario lawan ${skenarioLawan.arah} ${kepastianLawan}% dinyatakan`,
    maka,
    kemudian,
    batalJika: pagarLawan != null && targetUtama != null
      ? `penguncatan otomatis DUA SISI: ① harga ${arahLemparan === 'NAIK' ? 'marah TURUN menembus' : 'marah NAIK menembus'} ${fmtH(pagarLawan)} SEBELUM target ${fmtH(targetUtama)} = WILD PITCH — PALING FATAL (klaim dibantah aksi) ② harga melonjak melampaui ${fmtH(pagarMelampaui ?? 0)} = HOMERUN (fatal kedua) — keduanya diadili dari candle menit` : 'penguncatan menunggu data hidup',
    teks: `dari 5 laporan (rezim · arena · peta · wallstreet · radar roso) + ${voterTambang.length} sumber tambang pasar nyata = ${nVoter} voter / 7 keluarga → 1 lemparan dikunci SEBELUM harga bergerak (hash ${terbuka?.hash.slice(0, 10) ?? 'menunggu'} · waktu kunci ${terbuka ? new Date(terbuka.waktuKunci).toLocaleTimeString('id-ID') + ' WIB' : 'berikutnya'}) — bola lempar SEKARANG, bukan setelah harga kena`,
  };

  const mode: BissbolData['mode'] = totalEfektif === 0 ? 'DEGRADED' : 'PENUH';
  const modeTeks = mode === 'DEGRADED'
    ? 'sumber mati — lemparan ditahan; sinar dari snapshot usang tetap ditayangkan (tidak bisu, tidak diarang)'
    : `sinar menyala: ${sumber.filter((x) => x.kehidupan !== 'MATI').length}/5 laporan hidup + tambang ${tHidup}/${voterTambang.length} (umur laporan ${sumber.map((x) => `${x.kunci}:${x.umurMenit}m`).join(' · ')})`;

  const formulaTeks = `V5 — HUKUM LABEL TERKUNCI: selama bola di udara, LEMPARAN FINAL tayang = bola terkunci (arah/jenis/target/zona/pagar/waktu-kunci FIKS, hash tercatat); sintesis segar tetap dihitung untuk pengawasan dan ditayangkan sebagai PROYEKSI BOLA BERIKUTNYA — BUKAN LEMPARAN (simpangan dicatat, label TIDAK pernah diubah); arah baru hanya lewat pengadilan bola dari candle menit (STRIKE/BALL/WILD PITCH/HOMERUN); TARGET BARU WAJIB dalam jangkauan sejam (anti BALL churn — akar kedua label berbah); KEPASTIAN V5 = V4 + DUA-PILAR +5 (AKSI & STRUKTUR searah) + KALIBRASI-REKAM ±5 (strike-rate rekam nyata ≥60% dari ≥3 lemparan → +5, rate <35% → −4, WILD PITCH ≥2 → −5) + kepastianKini bola terkunci dihitung ulang tiap segarkan; kepastian saat kunci vs kini ditayangkan keduanya. Sebelumnya — V4: ${nVoter} VOTER (5 laporan + ${voterTambang.length} tambang) dikelompokkan 7 KELUARGA (AKSI 1.30 · STRUKTUR 1.05 · SINTESIS 0.85 · NARASI 0.75 · GRAVITASI 0.60 · TURUNAN 0.60 · IKLIM 0.50). SKOR WASIT V4 = massa kep-berbobot Σ(bobot_efektif × kekuatan × ±arah) ÷ massa arah — kekuatan keyakinan ikut mengangkat suara (v3 hanya menghitung jumlah bobot); ≥+10% NAIK, ≤−10% TURUN, di luar itu tiebreak keluarga AKSI. KEPASTIAN V4 = 28 + 34×konsensus berlapis (55%×|kep-NAIK−kep-TURUN|÷massa-kep + 45%×kesepakatan antar-keluarga) + 14×kelengkapan + 8×kesegaran + 4×(setuju/${nVoter}) + AKSI-memimpin 6 + level-bukti 6 + jangkauan-tenaga 8 + zona-marah-lega 6 − penalti (bentrokan internal ≤6 · KNUCKLEBALL −4 · target ASUMSI −4), clamp 5..97 — komponen penuh bisa renang 70%+; komponen yang kurang DISEBUT di panel FORMULA KURANG (pasal pemilik: di bawah 70% berarti ada formula kurang). TARGET/PAGAR = magnet/klaster/dinding/POC/VWAP/fib/swing TERDEKAT dari laporan + ${voterTambang.length} tambang, target dipagari jangkauan sejam; jangkauan = zz ${zzPct.toFixed(1)}% × 0.45 × kalibrasi ATR ×${reachMult.toFixed(2)}. ZONA MARAH TERUKUR: lebar = jarak harga→pagar lawan — penyusupan ke arah lawan DI BAWAH pagar = perjalanan SAH, label tetap sah (contoh pemilik: label turun $0.0090, harga menyusup $0.00985 dengan pagar $0.0010 = masih sah); JALUR 2 TAHAP: izin marah → penyelesaian ke target; gugur hanya WILD PITCH (menembus pagar) atau BALL (60 menit macet). SKENARIO LAWAN: massa kep lawan → peluang lawan + zona jatuh/naik kedua dinyatakan SEBELUM terjadi. PENGAWAS DUA SISI v2 tetap: HOMERUN (melonjak melampaui) · WILD PITCH (marah menembus pagar) · siren · KLAIM RETAK.`;

  const keluaran: BissbolData = {
    at, mode, modeTeks,
    harga,
    sumber,
    tambang,
    wasit: { skor, skorKep, massaKepNaik: r2(massaKepNaik), massaKepTurun: r2(massaKepTurun), keluarga, bobotNaik: r2(bobotNaik), bobotTurun: r2(bobotTurun), bobotNetral: r2(bobotNetral), totalEfektif: r2(totalEfektif), nSetuju, nVoter, voterTambangTeks, bentrokan, aturan, vonis: vonisWasit },
    lemparan: {
      arah: arahLemparan,
      jenis,
      jenisTeks: JENIS_TEKS[jenis],
      kepastian,
      kepastianLevel,
      kepastianRinci,
      diagnosa,
      skenarioLawan,
      targetUtama,
      targetUtamaDasar,
      targetUtamaTeks,
      targetJauh,
      zonaStrike: zonaStrike.bawah != null && zonaStrike.atas != null ? zonaStrike as { bawah: number; atas: number; dasar: DasarB; teks: string } : { bawah: 0, atas: 0, dasar: 'ASUMSI', teks: zonaStrike.teks },
      pagarLawan: { level: pagarLawan, teks: pagarLawanTeks || 'pagar lawan tidak terbentuk — menunggu data hidup', dasar: pagarLawanDasar },
      pagarMelampaui: { level: pagarMelampaui, teks: pagarMelampaui != null ? `melonjak MELAMPAUI ${fmtH(pagarMelampaui)} = HOMERUN (fatal diperjanjian sebelum terjadi)` : '—' },
      keluarga,
      zonaMarah,
      jalur,
      babak,
      pergejolakan,
      saatKena,
      pengawas,
      formulaTeks,
      etaTeks: jamKritis.length ? `jam kritis korban agenda historis: ${jamTxt} (BUKTI roso 30 hari)` : 'jam kritis tidak terbaca dari roso — ETA dari babak, bukan takhayul',
    },
    rekam: { terbuka, papanSkor, entri: [...m.rekam.entri].slice(-10).reverse() },
    keputusanFinal,
    kejujuran,
  };

  // ---------- 9. HUKUM LABEL TERKUNCI (v5) — bola di udara menaungi tayangan ----------
  // Jawaban pemilik: "harusnya dia benar-benar bisa klaim dengan pasti, bukan
  // main merubah-memainkan label" — selama bola terkunci masih BERJALAN,
  // lemparan tayang = bola terkunci; sintesis segar hanya PROYEKSI.
  const t5 = m.rekam.terbuka && (m.rekam.terbuka.hasil ?? 'BERJALAN') === 'BERJALAN' ? m.rekam.terbuka : null;
  if (t5 && t5.targetUtama > 0) {
    const umurK = Math.max(0, Math.round((Date.now() - new Date(t5.waktuKunci).getTime()) / 60000));
    if (umurK <= 65) {
      return angkatLemparanTerkunci(keluaran, t5, { harga, reachH, konGab, kelengkapan, kesegaran, setujuRasio, wst, roso });
    }
    keluaran.kejujuran.push(`bola terkunci ${t5.id} umur ${umurK} menit (>60+5 toleransi) — menunggu candle menit untuk diadili BALL; tayangan sementara pakai sintesis segar, lemparan baru TIDAK diarang sebelum pengadilan (hukum label terkunci v5)`);
  }
  return keluaran;
}

// ---------------- kunci lemparan baru (sinar pra-kejadian) ----------------
const GENESIS = '0x' + '0'.repeat(64);
export function kunciLemparanBaru(b: BissbolData, prevHash: string): LemparanKunciB | null {
  if (b.harga == null || b.lemparan.targetUtama == null || b.lemparan.pagarLawan.level == null || b.lemparan.pagarMelampaui.level == null) return null;
  const k: Omit<LemparanKunciB, 'hash' | 'prev'> = {
    id: `L-${Date.now()}`,
    waktuKunci: new Date().toISOString(),
    hargaKunci: b.harga,
    arah: b.lemparan.arah,
    jenis: b.lemparan.jenis,
    targetUtama: b.lemparan.targetUtama,
    targetJauh: b.lemparan.targetJauh,
    zonaBawah: b.lemparan.zonaStrike.bawah,
    zonaAtas: b.lemparan.zonaStrike.atas,
    pagarLawan: b.lemparan.pagarLawan.level,
    pagarMelampaui: b.lemparan.pagarMelampaui.level,
    kepastian: b.lemparan.kepastian,
    // v5: dasar level dicatat saat kunci — untuk kepastianKini bola terkunci
    targetDasar: b.lemparan.targetUtamaDasar,
    pagarDasar: b.lemparan.pagarLawan.dasar ?? (b.lemparan.pagarLawan.level != null ? 'CAMPURAN' : undefined) as DasarB | undefined,
  };
  const hash = sha256Hex(kanonikal({ ...k, prev: prevHash }));
  return { ...k, hash, prev: prevHash || GENESIS };
}
