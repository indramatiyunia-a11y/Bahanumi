// ============================================================
// MICAPROFITA-ELSA · OTAK OPERASI WALLSTREET (wallstreet-ops-v1, hukum 31)
// Jawaban perintah pemilik 2026-11-30: "wallstreet belum canggih karena
// tidak memberi tahu KITA HARUS GMN — mainnya gmn, manfaatkan hari ini,
// manfaatkan di hari mendatang; hari ini kita lakukan apa; kita ikut
// mainkan pasar ambil keuntungan; kalau kita TAU harga akan ditarik —
// tapi ini harus EMPIRIS bukan tembakan asal tapi memang nyata; di harga
// segitu akan dinaikkan lagi; beli akumulasi sebab akan dinaikkan di
// kemudian hari; intinya kita ambil profit juga — bukan asal dapat
// informasi; manfaatkan informasi wall street untuk kuasai pasar dan
// main pasar; berapa KALI, target harian buat orang raup itu berapa
// sebenarnya; peta parabolik masih praduga tapi di wallstreet bukan
// praduga karena kita sudah gali informasi; kalau masih gak lengkap ya
// lengkapi wallstreet kita."
//
// JAWABAN ORGAN INI (semua EMPIRIS dari candle & rantai, nol tembakan):
//  1. ZONA dari bukti — dasar-dasar DUMP terdahulu = zona akumulasi
//     (tempat panik retail dipungut); puncak-puncak PUMP terdahulu =
//     zona lepas (tempat teater berakhir); lantai 30 hari; dinding
//     BID/ASK terbesar live.
//  2. STATISTIK KEJUTAN — berapa kali per hari, median besarannya,
//     jam UTC sibuk, jeda antar kejutan, nasib 48 jam setelahnya
//     (tarik berapa %, pantul berapa %, berapa jam).
//  3. PERINTAH HARI INI — mode SERANG_AKUMULASI / SIAGA_TAMBAH /
//     AMANKAN berdasar posisi harga vs zona: aksi, entry, target,
//     stop, trigger, pembatal — angka, bukan motivasi.
//  4. TARGET HARIAN — peluang/hari × median swing × tangkap 50% −
//     biaya round-trip × fraksi modal = ekspektasi jujur (bukan gaji).
//  5. EV EMPIRIS 3 strategi — siklus penuh (beli dasar dump → jual
//     puncak pump berikutnya), pungut panik (scalp pantulan), diam
//     saja (perilaku ritel, sebagai kontrol yang membakar) — mean,
//     win rate, kasus, semuanya dari candle nyata.
//  6. BAHAN BAKAR PARABOLIK — peta parabolik berhenti jadi praduga:
//     6 bahan bakar diukur statusnya ADA/SEBAGIAN/BELUM dari data.
//  7. JADWAL D+1..D+7 — matriks kalau-maka dari zona & statistik.
//  8. GALI ORDERS + KELENGKAPAN — keping puzzle yang belum ada
//     didaftarkan sebagai perintah galian (lengkapi wallstreet).
//
// DISIPLIN (hukum 28 diwarisi): BUKTI dari candle/venue/rantai,
// ASUMSI diberi label (tangkap 50%, tarif fee, fraksi modal).
// Organ murni: tidak baca file, tidak fetch — bahan diinjeksi route.
// · hukum 31
// ============================================================

import type { CandleJ, DompetRingkas, RingRingkas, Kejutan, LevelDinding, DasarJ } from './wallstreet';

export type MasukanOps = {
  candles: CandleJ[];
  wallets: DompetRingkas[];
  rings: RingRingkas[];
  hargaKini: number | null;
  volume24j: number | null;
  supplyToken: number;
  kejutanSemua: Kejutan[];
  dinding: LevelDinding[];
  // hukum 32 — keping puzzle yang sudah tergali (dari wallstreet-v2):
  sudahGali?: { vesting: boolean; narasi: boolean; derivatif: boolean };
  unlockTerdekat?: { t: string; jumlah: number; pct: number; hariLagi: number | null } | null;
  nNarasiTergali?: number;
};

export type ZonaBukti = {
  nama: string; rendah: number; tinggi: number;
  dasar: 'BUKTI' | 'ASUMSI'; catatan: string;
};

export type StatKejutan = {
  nPump: number; nDump: number;
  medianPumpPct: number; medianDumpPct: number;
  perHari30: number; medianGapJam: number;
  jamSibuk: { jam: number; n: number }[];
  pumpTarikMedian: number; pumpTarikRate: number; pumpTarikJam: number;
  dumpPantulMedian: number; dumpPantulRate: number; dumpPantulJam: number;
  pumpLanjutRate: number;
};

export type PerintahHariIni = {
  mode: 'SERANG_AKUMULASI' | 'SIAGA_TAMBAH' | 'AMANKAN';
  nama: string; buas: string;
  aksi: string[];
  entry: string; target1: string; target2: string; stop: string;
  trigger: string; batal: string;
  dasar: 'BUKTI' | 'ASUMSI';
};

export type TargetHarian = {
  peluangPerHari: number; medianSwingPct: number;
  tangkapPct: number; biayaRoundTripPct: number;
  netoPerPeluangPct: number; fraksiModalPct: number;
  targetHarianPct: number; perSeribuUsd: number;
  teks: string;
};

export type EvBaris = {
  kunci: string; nama: string; kasus: number; winRate: number;
  medianUntungPct: number; medianRugiPct: number; evPct: number;
  teks: string; dasar: 'BUKTI' | 'ASUMSI';
};

export type BahanBakar = {
  kunci: string; nama: string;
  status: 'ADA' | 'SEBAGIAN' | 'BELUM';
  bukti: string; dasar: 'BUKTI' | 'ASUMSI';
};

export type JadwalHari = { hari: string; kalau: string; lakukan: string; dasar: 'BUKTI' | 'ASUMSI' };

export type GaliOrder = { apa: string; kenapa: string; siapa: string; dasar: 'BUKTI' | 'ASUMSI' | 'SUMBER' | 'TERGALI' };

export type KepingPuzzle = { nama: string; bobot: number; terkumpul: number; dasar: DasarJ; catatan: string };

export type OpsData = {
  at: string;
  zona: {
    akumulasi: ZonaBukti; target: ZonaBukti; lantai: ZonaBukti;
    dindingBid: ZonaBukti | null; dindingAsk: ZonaBukti | null;
    biayaSmart: { nilai: number; n: number; dasar: 'BUKTI' } | null;
  };
  stat: StatKejutan;
  perintah: PerintahHariIni;
  targetHarian: TargetHarian;
  ev: EvBaris[];
  bahanBakar: BahanBakar[];
  jadwal: JadwalHari[];
  gali: GaliOrder[];
  keping: KepingPuzzle[];
  kelengkapan: number;
  vonis: string;
};

// ---- util ----
const med = (xs: number[]): number => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};
const persen = (xs: number[], p: number): number => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const i = Math.min(s.length - 1, Math.max(0, Math.round((p / 100) * (s.length - 1))));
  return s[i];
};
const mean = (xs: number[]): number => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
const rp = (x: number): string => `$${x.toFixed(4)}`;

const pctRing = (rings: RingRingkas[], kunci: string): number =>
  rings.find((r) => r.kunci === kunci)?.pctSupply ?? 0;

export function hitungOps(m: MasukanOps): OpsData {
  const at = new Date().toISOString();
  const candles = m.candles;
  const h = m.hargaKini ?? (candles.length ? candles[candles.length - 1].c : 0);
  const kejutan = [...m.kejutanSemua].sort((a, b) => a.t - b.t);
  const nowMs = Date.now();

  // peta t -> index candle (untuk ukur nasib 48 jam setelah kejutan)
  const idxCandle = new Map<number, number>();
  candles.forEach((c, i) => { if (!idxCandle.has(c.t)) idxCandle.set(c.t, i); });
  const iOf = (t: number): number => idxCandle.get(t) ?? -1;

  // ============================================================
  // 1) ZONA DARI BUKTI — bukan garis karangan
  // ============================================================
  const dumpSemua = kejutan.filter((k) => k.jenis === 'DUMP');
  const pumpSemua = kejutan.filter((k) => k.jenis === 'PUMP');
  const dalam60h = (k: Kejutan) => nowMs - k.t <= 60 * 864e5;
  const dasarDump = (dumpSemua.filter(dalam60h).length >= 2 ? dumpSemua.filter(dalam60h) : dumpSemua)
    .map((k) => k.hargaEkstrem);
  const puncakPump = (pumpSemua.filter(dalam60h).length >= 2 ? pumpSemua.filter(dalam60h) : pumpSemua)
    .map((k) => k.hargaEkstrem);

  const lows30 = candles.slice(-720).map((c) => c.l).filter((x) => x > 0);
  const lantaiNilai = lows30.length ? Math.min(...lows30) : (dasarDump.length ? Math.min(...dasarDump) : h * 0.85);

  const zonaAkumulasi: ZonaBukti = dasarDump.length >= 2
    ? {
        nama: 'ZONA AKUMULASI — dasar-dasar DUMP terdahulu (p25–p50)',
        rendah: persen(dasarDump, 25), tinggi: persen(dasarDump, 50),
        dasar: 'BUKTI',
        catatan: `${dasarDump.length} dasar dump terukur ${rp(Math.min(...dasarDump))}–${rp(Math.max(...dasarDump))}: di sinilah panik retail dipungut pemilik modal — kalau harga ditarik ke band ini, itu bukan kecelakaan, itu etalase diskon.`,
      }
    : {
        nama: 'ZONA AKUMULASI — darurat dari lantai 30 hari',
        rendah: lantaiNilai, tinggi: lantaiNilai * 1.08,
        dasar: 'BUKTI',
        catatan: 'kurang dari 2 dasar dump terkalibrasi — band darurat dari lantai 30 hari candle; tetap bukti, hanya lebih kasar.',
      };

  const puncakAtas = puncakPump.filter((p) => p > h);
  const medianPumpPct = med(pumpSemua.map((k) => k.dPct));
  const zonaTarget: ZonaBukti = puncakAtas.length >= 1
    ? {
        nama: 'ZONA LEPAS — puncak-puncak PUMP terdahulu di atas harga kini',
        rendah: persen(puncakAtas, 25), tinggi: puncakAtas.length >= 2 ? persen(puncakAtas, 50) : Math.max(...puncakAtas),
        dasar: 'BUKTI',
        catatan: `${puncakAtas.length} puncak pump di atas kini — di situ teater biasanya habis dan distribusi mulai; yang berani beli di atas zona ini membeli tiket jadi exit liquidity.`,
      }
    : {
        nama: 'ZONA LEPAS — proyeksi separuh median pump (belum pernah tersentuh 60 hari)',
        rendah: h * (1 + (medianPumpPct * 0.5) / 100), tinggi: h * (1 + (medianPumpPct * 0.75) / 100),
        dasar: 'ASUMSI',
        catatan: 'harga kini di atas semua puncak 60 hari — wilayah biru; target memakai separuh median pump historis, dilabeli ASUMSI karena tak ada puncak nyata untuk dipinjam.',
      };

  const zonaLantai: ZonaBukti = {
    nama: 'LANTAI 30 HARI — struktur paling bawah',
    rendah: lantaiNilai, tinggi: lantaiNilai,
    dasar: 'BUKTI',
    catatan: 'terendah 720 candle terakhir; jebol di bawah ini = struktur berubah, bukan diskon.',
  };

  // dinding orderbook terbesar di kedua sisi (BUKTI live)
  const dindingBid = m.dinding.filter((d) => d.sisi === 'BID' && d.harga < h && d.usd > 0)
    .sort((a, b) => b.usd - a.usd)[0] ?? null;
  const dindingAsk = m.dinding.filter((d) => d.sisi === 'ASK' && d.harga > h && d.usd > 0)
    .sort((a, b) => b.usd - a.usd)[0] ?? null;
  const zBid: ZonaBukti | null = dindingBid ? {
    nama: 'DINDING BID terbesar di bawah', rendah: dindingBid.harga, tinggi: dindingBid.harga,
    dasar: 'BUKTI', catatan: `${dindingBid.venue} menaruh $${Math.round(dindingBid.usd).toLocaleString('en-US')} di ${rp(dindingBid.harga)} — bantalan; kalau kikis, harga jatuh ke lantai tanpa rem.`,
  } : null;
  const zAsk: ZonaBukti | null = dindingAsk ? {
    nama: 'DINDING ASK terbesar di atas', rendah: dindingAsk.harga, tinggi: dindingAsk.harga,
    dasar: 'BUKTI', catatan: `${dindingAsk.venue} menjual $${Math.round(dindingAsk.usd).toLocaleString('en-US')} di ${rp(dindingAsk.harga)} — tembok yang harus dibayar mahal untuk lewat; jual sebagian ke arah sini, jangan di bawahnya.`,
  } : null;

  // biaya beli sisi pintar: dompet akumulator (masuk > keluar) yang cost-nya tergali
  const akumTergali = m.wallets.filter((w) => w.avgBuy != null && w.avgBuy > 0
    && (w.netTransferTerlihat?.masuk ?? 0) > (w.netTransferTerlihat?.keluar ?? 0) && w.holding > 0);
  const bobotSmart = akumTergali.reduce((s, w) => s + w.holding, 0);
  const biayaSmart = akumTergali.length
    ? { nilai: akumTergali.reduce((s, w) => s + w.avgBuy! * w.holding, 0) / bobotSmart, n: akumTergali.length, dasar: 'BUKTI' as const }
    : null;

  // ============================================================
  // 2) STATISTIK KEJUTAN + NASIB 48 JAM (semua diukur dari candle)
  // ============================================================
  const tarikList: number[] = []; const tarikJam: number[] = [];
  const pantulList: number[] = []; const pantulJam: number[] = [];
  const lanjutList: boolean[] = [];
  const diamPascaPump: number[] = [];
  const diamPascaDump: number[] = [];
  for (const k of kejutan) {
    const i = iOf(k.t);
    if (i < 0) continue;
    const akhir = Math.min(i + 6, candles.length - 1);
    const after = candles.slice(akhir + 1, Math.min(akhir + 49, candles.length));
    if (!after.length) continue;
    if (k.jenis === 'PUMP') {
      const dasar = Math.min(...after.map((c) => c.l));
      const retrace = ((k.hargaEkstrem - dasar) / k.hargaEkstrem) * 100;
      tarikList.push(retrace);
      tarikJam.push(after.findIndex((c) => c.l === dasar) + 1);
      const tinggi7h = candles.slice(akhir + 1, Math.min(akhir + 169, candles.length)).map((c) => c.h);
      lanjutList.push(tinggi7h.length ? Math.max(...tinggi7h) > k.hargaEkstrem : false);
      diamPascaPump.push(((after[after.length - 1].c / after[0].o) - 1) * 100);
    } else {
      const puncak = Math.max(...after.map((c) => c.h));
      const pantul = ((puncak - k.hargaEkstrem) / k.hargaEkstrem) * 100;
      pantulList.push(pantul);
      pantulJam.push(after.findIndex((c) => c.h === puncak) + 1);
      diamPascaDump.push(((after[after.length - 1].c / after[0].o) - 1) * 100);
    }
  }
  const k30 = kejutan.filter((k) => nowMs - k.t <= 30 * 864e5);
  const gapJam: number[] = [];
  for (let i = 1; i < kejutan.length; i++) gapJam.push((kejutan[i].t - kejutan[i - 1].t) / 36e5);
  const histJam = new Map<number, number>();
  for (const k of kejutan) {
    const j = new Date(k.t).getUTCHours();
    histJam.set(j, (histJam.get(j) ?? 0) + 1);
  }
  const jamSibuk = [...histJam.entries()].sort((a, b) => b[1] - a[1]).slice(0, 3)
    .map(([jam, n]) => ({ jam, n }));

  const stat: StatKejutan = {
    nPump: pumpSemua.length, nDump: dumpSemua.length,
    medianPumpPct, medianDumpPct: med(dumpSemua.map((k) => k.dPct)),
    perHari30: k30.length / 30,
    medianGapJam: med(gapJam),
    jamSibuk,
    pumpTarikMedian: med(tarikList), pumpTarikRate: tarikList.length ? (tarikList.filter((x) => x >= 10).length / tarikList.length) * 100 : 0,
    pumpTarikJam: med(tarikJam),
    dumpPantulMedian: med(pantulList), dumpPantulRate: pantulList.length ? (pantulList.filter((x) => x >= 10).length / pantulList.length) * 100 : 0,
    dumpPantulJam: med(pantulJam),
    pumpLanjutRate: lanjutList.length ? (lanjutList.filter(Boolean).length / lanjutList.length) * 100 : 0,
  };

  // ============================================================
  // 3) PERINTAH HARI INI — posisi harga vs zona menentukan mode
  // ============================================================
  const tangkapPct = 50;            // ASUMSI disiplin: ambil separuh gerakan, bukan seluruhnya
  const biayaRT = 0.30;             // ASUMSI: fee venue 0.1%×2 + geser 0.05%×2
  const fraksiModal = 30;           // ASUMSI: jangan semua amunisi dalam satu peluang
  const target1Pct = stat.medianPumpPct * (tangkapPct / 100);
  const akum = zonaAkumulasi, lepas = zonaTarget;

  let mode: PerintahHariIni['mode'] = 'SIAGA_TAMBAH';
  if (h > 0 && h <= akum.tinggi) mode = 'SERANG_AKUMULASI';
  else if (h > 0 && h >= lepas.rendah) mode = 'AMANKAN';

  const entrySerang = `${rp(Math.max(akum.rendah, lantaiNilai))}–${rp(akum.tinggi)} — pecah 3 batch: batch1 ${rp(akum.tinggi)} (tepi atas), batch2 ${rp(akum.rendah)}, batch3 cadangan kalau ${rp(lantaiNilai)} diuji`;
  const perintah: PerintahHariIni = mode === 'SERANG_AKUMULASI'
    ? {
        mode, nama: 'SERANG · AKUMULASI — harga sedang di dalam zona diskon',
        buas: 'Panik orang lain adalah belanjaan kita. Harga sudah duduk di dasar-dasar dump terdahulu — pungut pelan-pelan, jangan sekali habis.',
        aksi: [
          `beli bertahap di band ${entrySerang}`,
          `pemicu izin masuk: tape taker beli dominan (imbalance > +12%) ATAU dinding BID ${dindingBid ? `${rp(dindingBid.harga)} ($${Math.round(dindingBid.usd).toLocaleString('en-US')}) masih utuh` : 'belum terbaca — masuk pecahan kecil'}`,
          `biaya beli sisi pintar tergali: ${biayaSmartText(biayaSmart)} — kita tidak beli jauh di atas mereka`,
          `catat tiap batch — kalau struktur patah, keluar tanpa drama`,
        ],
        entry: entrySerang,
        target1: `T1 ${rp(h * (1 + target1Pct / 100))} (+${target1Pct.toFixed(1)}% = separuh median pump ${stat.medianPumpPct.toFixed(0)}%) — jual separuh, sisa digratiskan`,
        target2: `T2 ${lepas.rendah > h ? rp(lepas.rendah) : rp(akum.tinggi * 1.5)} — tepi zona lepas/puncak terdahulu`,
        stop: `${rp(lantaiNilai * 0.985)} — 1.5% di bawah lantai 30 hari ${rp(lantaiNilai)}; lantai jebol = keluar SEMUA, struktur sudah bukan yang dulu`,
        trigger: 'harga menyentuh band + tape tidak panik kering',
        batal: `DUMP baru ≤${stat.medianDumpPct.toFixed(0)}% dgn volume ≥2× muncul di bawah stop — mundur, biarkan pisau jatuh dulu`,
        dasar: 'BUKTI',
      }
    : mode === 'AMANKAN'
      ? {
          mode, nama: 'AMANKAN · LEPAS BERTAHAP — harga sudah masuk wilayah puncak terdahulu',
          buas: 'Inilah jendela yang ditunggu pihak besar: permintaan segar menyangga. Kita bukan pembeli terakhir — kita yang menyerahkan tiket.',
          aksi: [
            `jual bertahap 3 batch: batch1 ${rp(lepas.rendah)}, batch2 ${rp(lepas.tinggi)}, batch3 ke arah dinding ASK ${dindingAsk ? rp(dindingAsk.harga) : '(terbaca saat terbentuk)'}`,
            `jangan sekali habis — teater bisa lanjut; sisa posisi digratiskan dengan stop geser ke breakeven`,
            `re-entry hanya kalau harga dipulangkan ke zona akumulasi ${rp(akum.rendah)}–${rp(akum.tinggi)}`,
            `pantau tape: taker beli kering (imbalance < −12%) = pesta selesai, sisa dilepas`,
          ],
          entry: `n/a — yang dieksekusi jual: ${rp(lepas.rendah)}–${rp(lepas.tinggi)}`,
          target1: `re-entry ${rp(akum.tinggi)} (tepi atas zona akumulasi)`,
          target2: `re-entry penuh ${rp(akum.rendah)} (dasar dump p25)`,
          stop: `geser stop posisi sisa ke breakeven — di wilayah ini jangan ada posisi yang boleh berubah jadi bata`,
          trigger: `harga ≥ ${rp(lepas.rendah)} (p25 puncak pump 60 hari)`,
          batal: 'kalau harga kembali turun ke bawah zona ini sebelum batch1 tereksekusi — mode kembali SIAGA, jangan mengejar',
          dasar: 'BUKTI',
        }
      : {
          mode, nama: 'SIAGA · PASANG JARING — harga di tengah, jangan mengejar harga',
          buas: 'Mengejar harga di tengah = membayar tiket paling mahal di pasar. Kita duduk dengan jaring: harga yang datang ke zona kita yang dibeli.',
          aksi: [
            `pasang bid ${rp(akum.tinggi)}–${rp(akum.rendah)} (band akumulasi) — pecah 2 batch, jangan market buy`,
            `amunisi ${fraksiModal}% per peluang, sisanya menunggu — kejar-kejaran milik bot colocated, bukan kita`,
            `waktu paling subur: ${jamSibuk.length ? jamSibuk.map((j) => `${String(j.jam).padStart(2, '0')}:00 UTC (${j.n}×)`).join(', ') : 'belum cukup sampel'} — kejutan historis muncul di jam-jam ini`,
            `jeda median antar kejutan ±${stat.medianGapJam ? Math.round(stat.medianGapJam) : '—'} jam — kesabaran itu posisi, bukan kemunduran`,
          ],
          entry: `${rp(akum.rendah)}–${rp(akum.tinggi)} — hanya di zona, bukan di tengah`,
          target1: `T1 ${rp(akum.tinggi * (1 + target1Pct / 100))} (+${target1Pct.toFixed(1)}% separuh median pump)`,
          target2: `T2 ${lepas.rendah > akum.tinggi ? rp(lepas.rendah) : rp(akum.tinggi * 1.5)} — tepi zona lepas`,
          stop: `${rp(lantaiNilai * 0.985)} — di bawah lantai 30 hari; jebol = batal semua bid`,
          trigger: `harga ditarik ke band + dinding BID ${dindingBid ? rp(dindingBid.harga) : '(live)'} masih menahan`,
          batal: `dinding BID kikis habis ATAU DUMP ≤${stat.medianDumpPct.toFixed(0)}% vol ≥2× muncul — tarik bid, tunggu dasar baru`,
          dasar: 'BUKTI',
        };

  // ============================================================
  // 4) TARGET HARIAN — ekspektasi jujur, bukan gaji
  // ============================================================
  const medianSwing = med(kejutan.map((k) => Math.abs(k.dPct)));
  const netoPerPeluang = medianSwing * (tangkapPct / 100) - biayaRT;
  const targetHarianPct = stat.perHari30 * Math.max(0, netoPerPeluang) * (fraksiModal / 100);
  const perSeribuUsd = 1000 * (targetHarianPct / 100);
  const targetHarian: TargetHarian = {
    peluangPerHari: stat.perHari30, medianSwingPct: medianSwing,
    tangkapPct, biayaRoundTripPct: biayaRT,
    netoPerPeluangPct: netoPerPeluang, fraksiModalPct: fraksiModal,
    targetHarianPct, perSeribuUsd,
    teks: `EMPIRIS ${kejutan.length} kejutan/${Math.round(candles.length / 24)} hari = ${stat.perHari30.toFixed(2)} peluang/hari (30 hari terakhir: ${k30.length} kejutan) × median swing ${medianSwing.toFixed(1)}% × tangkap ${tangkapPct}% (ASUMSI — separuh saja, kita bukan bot) − biaya ${biayaRT}% round-trip (ASUMSI tarif venue) = ${netoPerPeluang >= 0 ? '+' : ''}${netoPerPeluang.toFixed(2)}% neto per peluang, dikerjakan ${fraksiModal}% modal → ekspektasi ±${targetHarianPct.toFixed(2)}%/hari ≈ $${perSeribuUsd.toFixed(2)} per $1.000. INI EKSPEKTASI DENGAN LOSE STREAK — bukan gaji harian; hari tanpa kejutan = nol, dan itu wajar.`,
  };

  // ============================================================
  // 5) EV EMPIRIS 3 STRATEGI — dari pasangan kejutan nyata
  // ============================================================
  // 5a) SIKLUS PENUH: beli dasar dump → jual puncak pump berikutnya (≤14 hari)
  const siklus: number[] = [];
  for (const d of dumpSemua) {
    const next = pumpSemua.find((p) => p.t > d.t && p.t - d.t <= 14 * 864e5);
    if (next) siklus.push(((next.hargaEkstrem - d.hargaEkstrem) / d.hargaEkstrem) * 100);
  }
  // 5b) PUNGUT PANIK: beli dasar dump → lepas di pantulan 48 jam
  const panikNeto = pantulList.map((x) => x * (tangkapPct / 100) - biayaRT);
  // 5c) DIAM SAJA: pegang lewat pump, lihat 48 jam sesudahnya (kontrol ritel)
  const diamNeto = diamPascaPump.map((x) => x - biayaRT);
  const evBaris = (kunci: string, nama: string, neto: number[], teks: string): EvBaris => ({
    kunci, nama, kasus: neto.length,
    winRate: neto.length ? (neto.filter((x) => x > 0).length / neto.length) * 100 : 0,
    medianUntungPct: med(neto.filter((x) => x > 0)),
    medianRugiPct: med(neto.filter((x) => x <= 0)),
    evPct: mean(neto),
    teks, dasar: 'BUKTI',
  });
  const ev: EvBaris[] = [
    evBaris('SIKLUS_PENUH', 'siklus penuh — beli dasar dump, jual puncak pump berikutnya (≤14 hari)',
      siklus.map((x) => x * (tangkapPct / 100) - biayaRT),
      `"beli akumulasi sebab akan dinaikkan di kemudian hari" — diuji pada ${siklus.length} pasangan dump→pump nyata; tangkap ${tangkapPct}% (ASUMSI) − biaya ${biayaRT}%. Ini strategi induk tab ini.`),
    evBaris('PUNGUT_PANIK', 'pungut panik — beli dasar dump, lepas di pantulan 48 jam',
      panikNeto,
      `${pantulList.filter((x) => x >= 10).length}/${pantulList.length} dump memantul ≥10% dalam 48 jam (median ${stat.dumpPantulMedian.toFixed(1)}%, ±${stat.dumpPantulJam ? Math.round(stat.dumpPantulJam) : '—'} jam) — pisau jatuh dipungut, bukan dipeluk.`),
    evBaris('DIAM_AJA', 'diam saja — pegang lewat pump seperti ritel (kontrol yang membakar)',
      diamNeto,
      `48 jam SETELAH pump berakhir: median ${(med(diamPascaPump)).toFixed(1)}% — diam = memberi untung balik ke meja; itulah kenapa perintah hari ini selalu punya target dan stop, bukan doa.`),
  ];

  // ============================================================
  // 6) BAHAN BAKAR PARABOLIK — peta parabolik berhenti jadi praduga
  // ============================================================
  const volMed30h = candles.length >= 720 ? med(candles.slice(-720).map((c) => c.v)) : med(candles.map((c) => c.v));
  const vol24 = m.volume24j;
  const volRasio = vol24 && volMed30h ? vol24 / (volMed30h * 24) : 0;
  const pctV = pctRing(m.rings, 'VESTING_TERKUNCI');
  const pctTre = pctRing(m.rings, 'TREASURY_MULTISIG');
  const pctPool = pctRing(m.rings, 'LIKUIDITAS_POOL');
  const pctInfra = pctRing(m.rings, 'INFRA_PROTOKOL');
  const pctFlip = pctRing(m.rings, 'ROTASI_FLIP');
  const pctDist = pctRing(m.rings, 'DISTRIBUSI');
  const terkunci = pctV + pctTre + pctPool + pctInfra;
  const askAtas20 = m.dinding.filter((d) => d.sisi === 'ASK' && d.harga > h && d.harga < h * 1.2).reduce((s, d) => s + d.usd, 0);
  const bahanBakar: BahanBakar[] = [
    {
      kunci: 'VOL_EKPANSI', nama: 'ekspansi volume (mesin tarik retail)',
      status: volRasio >= 1.5 ? 'ADA' : volRasio >= 1.0 ? 'SEBAGIAN' : 'BELUM',
      bukti: `volume 24j ${vol24 ? `$${Math.round(vol24).toLocaleString('en-US')}` : '—'} = ${volRasio ? `${volRasio.toFixed(1)}× median harian 30 hari` : '—'} — parabola butuh ≥1.5× bertahan`,
      dasar: 'BUKTI',
    },
    {
      kunci: 'FLOAT_TIPIS', nama: 'free float tipis (permintaan kecil bisa mengangkat jauh)',
      status: terkunci >= 70 ? 'ADA' : terkunci >= 50 ? 'SEBAGIAN' : 'BELUM',
      bukti: `${terkunci.toFixed(1)}% supply terkunci (vesting ${pctV.toFixed(1)}% + treasury ${pctTre.toFixed(1)}% + pool ${pctPool.toFixed(1)}% + infra ${pctInfra.toFixed(1)}%) — yang benar-benar beredar jauh lebih kecil dari angka supply`,
      dasar: 'BUKTI',
    },
    {
      kunci: 'SMART_DIAM', nama: 'sisi pintar diam (tidak sedang distribusi ke kita)',
      status: pctFlip + pctDist <= 8 ? 'ADA' : pctFlip + pctDist <= 15 ? 'SEBAGIAN' : 'BELUM',
      bukti: `flip ${pctFlip.toFixed(1)}% + distribusi ${pctDist.toFixed(1)}% = ${(pctFlip + pctDist).toFixed(1)}% supply sedang lepas — di bawah 8% = meja masih utuh`,
      dasar: 'BUKTI',
    },
    {
      kunci: 'JEJAK_LANJUT', nama: 'jejak lanjutan historis (pump di sini bisa lanjut, bukan selalu mati)',
      status: stat.pumpLanjutRate >= 30 ? 'ADA' : stat.pumpLanjutRate >= 15 ? 'SEBAGIAN' : 'BELUM',
      bukti: `${lanjutList.filter(Boolean).length}/${lanjutList.length} pump terbukti bikin puncak baru dalam 7 hari (${stat.pumpLanjutRate.toFixed(0)}%) — sisanya berakhir retrace ${stat.pumpTarikMedian.toFixed(0)}% (median)`,
      dasar: 'BUKTI',
    },
    {
      kunci: 'JALAN_MULUS', nama: 'jalan mulus ke atas (dinding ASK tipis)',
      status: askAtas20 > 0 && askAtas20 < 20000 ? 'ADA' : askAtas20 < 60000 ? 'SEBAGIAN' : 'BELUM',
      bukti: `total dinding ASK dalam +20% ke atas: $${Math.round(askAtas20).toLocaleString('en-US')} — makin tipis makin murah harga naik; makin tebal makin pasti ditahan`,
      dasar: 'BUKTI',
    },
    {
      kunci: 'NARASI_MESIN', nama: 'bahan narasi (cerita untuk menarik pembeli berikutnya)',
      status: candles.length >= 169 && ((candles[candles.length - 1].c / candles[candles.length - 169].c - 1) * 100) > 10 ? 'ADA' : 'SEBAGIAN',
      bukti: 'momen 7/30 hari + kejutan terpasang = bahan jualan mentalist; narasi asli media belum diindex (lihat gali orders)',
      dasar: 'BUKTI',
    },
  ];

  // ============================================================
  // 7) JADWAL D+1..D+7 — matriks kalau-maka dari zona & statistik
  // ============================================================
  const jl = m.unlockTerdekat ?? null;
  const jadwal: JadwalHari[] = [
    {
      hari: 'HARI INI', kalau: `mode ${perintah.mode.replace('_', ' ')} — harga ${rp(h)} vs akumulasi ${rp(akum.rendah)}–${rp(akum.tinggi)} / lepas ${rp(lepas.rendah)}–${rp(lepas.tinggi)}`,
      lakukan: perintah.aksi[0],
      dasar: 'BUKTI',
    },
    {
      hari: 'D+1..D+2', kalau: `harga ditarik ke zona akumulasi (peluang historis ±${stat.perHari30.toFixed(1)}×/hari, jeda ±${stat.medianGapJam ? Math.round(stat.medianGapJam) : '—'} jam)`,
      lakukan: `eksekusi bid bertahap di ${rp(akum.rendah)}–${rp(akum.tinggi)}; batal kalau dinding BID kikis atau dump baru vol ≥2×`,
      dasar: 'BUKTI',
    },
    {
      hari: 'D+1..D+2 (sisi lain)', kalau: `harga dinaikkan ke zona lepas ${rp(lepas.rendah)}–${rp(lepas.tinggi)} (median pump ${stat.medianPumpPct.toFixed(0)}%, ${stat.pumpTarikRate.toFixed(0)}% pump berakhir retrace ≥10% rata-rata ${stat.pumpTarikMedian.toFixed(0)}%)`,
      lakukan: `lepas bertahap ke ${rp(lepas.tinggi)} + dinding ASK; jangan menunggu puncak sempurna — puncak sempurna itu milik penjual pertama`,
      dasar: 'BUKTI',
    },
    {
      hari: 'D+3..D+7', kalau: `bahan bakar parabola menyala: volume ≥1.5× bertahan + dinding ASK kikis + sisi pintar diam`,
      lakukan: `geser stop ke breakeven lalu trailing di bawah dasar harian — biarkan sisa berlari, untung mengambang yang dulu -50% dalam menit tidak boleh terulang`,
      dasar: 'BUKTI',
    },
    {
      hari: 'D+3..D+7 (darurat)',
      kalau: jl
        ? `pintu keluar terjadwal TERDEKAT: ${(jl.jumlah / 1e6).toFixed(1)}jt ELSA (${jl.pct}% supply) dibuka ${jl.hariLagi != null ? `${jl.hariLagi} hari lagi (${jl.t})` : `tanggal ${jl.t}`} (SUMBER publik — verifikasi Sablier masih gali order)`
        : 'bukaan vesting Sablier jatuh di minggu ini (jadwal per tranche belum digali — ASUMSI ada jadwalnya di rantai)',
      lakukan: jl
        ? `berdiri DI DEPAN pintu keluar terjadwal ${jl.t}, bukan di bawahnya: kurangi/aman-kan posisi menjelang ${(jl.jumlah / 1e6).toFixed(1)}jt ELSA masuk pasar — supply baru tanpa pembeli baru = harga yang menanggung`
        : 'berdiri DI DEPAN pintu keluar terjadwal, bukan di bawahnya: kurangi posisi sebelum tranche besar terbuka; jadwalnya wajib digali (lihat gali orders)',
      dasar: jl ? 'BUKTI' : 'ASUMSI',
    },
  ];

  // ============================================================
  // 8) GALI ORDERS + KELENGKAPAN — kalau belum lengkap, lengkapi
  //    (hukum 32: vesting/narasi/derivatif sudah tergali — status
  //    diperbarui, verifikasi on-chain tetap terbuka)
  // ============================================================
  const sg = m.sudahGali ?? { vesting: false, narasi: false, derivatif: false };
  const gali: GaliOrder[] = [
    {
      apa: 'jadwal buka vesting Sablier per tranche (tanggal + jumlah)',
      kenapa: `${pctV.toFixed(1)}% supply punya jadwal exit terjadwal — siapa yang tidak tahu jadwalnya akan jadi penyangga keluarnya orang lain`,
      siapa: sg.vesting
        ? (m.unlockTerdekat
          ? `TERGALI dari sumber publik — terdekat ${(m.unlockTerdekat.jumlah / 1e6).toFixed(1)}jt (${m.unlockTerdekat.pct}%) ${m.unlockTerdekat.hariLagi != null ? `dalam ${m.unlockTerdekat.hariLagi} hari` : `pada ${m.unlockTerdekat.t}`}; verifikasi per-tranche dari kontrak SablierLockup masih terbuka`
          : 'TERGALI dari sumber publik — verifikasi kontrak masih terbuka')
        : 'penambang baca kontrak SablierLockup di Base (blockscout: streams per penerima)',
      dasar: sg.vesting ? 'TERGALI' : 'BUKTI',
    },
    {
      apa: 'identitas dompet BELUM_DIGALI (transfer belum dijejak)',
      kenapa: `${pctRing(m.rings, 'BELUM_DIGALI').toFixed(1)}% supply masih gelap — gelap bagian ini bisa jadi tangan yang memegang pisau`,
      siapa: 'penambang rotasi transfer tertua-dahulu (pattern dompet-hold)',
      dasar: 'BUKTI',
    },
    {
      apa: 'index narasi media (X, CMC, berita listing)',
      kenapa: 'fase 2 skema (narasi & promosi) kini punya tulang: timeline kejadian ber-tanggal sudah ditangkap — lanjutkan memperluas cakupan (X/KOL harian, berita baru)',
      siapa: sg.narasi
        ? `TERGALI SEBAGIAN — ${m.nNarasiTergali ?? 0} kejadian ber-tanggal masuk timeline narasi (pre-sale/announce/TGE/listing/perp/program kreator/KOL); cakupan KOL harian masih tipis`
        : 'riset manual + penambang feed publik',
      dasar: sg.narasi ? 'SUMBER' : 'ASUMSI',
    },
    {
      apa: 'funding rate & open interest futures ELSA',
      kenapa: 'tekanan long/short derivatif memancing squeeze — peluang tarik-harga-terpaksa yang bisa kita tunggu di zona',
      siapa: sg.derivatif
        ? 'TERGALI — Bybit linear ELSAUSDT: funding history 200 titik + OI 1h + LSR akun ritel period 1d (perp hidup sejak 22 Jan 2026)'
        : 'penambang endpoint publik Bybit derivatives',
      dasar: sg.derivatif ? 'TERGALI' : 'ASUMSI',
    },
    {
      apa: 'jejak OTC & dark pool',
      kenapa: 'perjanjian lintas meja tidak pernah muncul di orderbook — jujur: bagian puzzle ini mungkin tidak pernah tergali penuh',
      siapa: 'tidak bisa dipenuhi penuh — dipantau lewat jejak transfer aneh on-chain',
      dasar: 'BUKTI',
    },
  ];

  const avgBuyN = m.wallets.filter((w) => w.avgBuy != null && w.avgBuy > 0).length;
  const keping: KepingPuzzle[] = [
    { nama: 'candle 1j venue', bobot: 15, terkumpul: candles.length ? 15 : 0, dasar: 'BUKTI', catatan: `${candles.length} candle (${Math.round(candles.length / 24)} hari)` },
    { nama: 'cost basis dompet on-chain', bobot: 20, terkumpul: Math.round((avgBuyN / Math.max(1, m.wallets.length)) * 20), dasar: 'BUKTI', catatan: `${avgBuyN}/${m.wallets.length} dompet punya estimasi biaya beli` },
    { nama: 'tape + dinding orderbook live', bobot: 20, terkumpul: m.dinding.length ? 20 : 8, dasar: 'BUKTI', catatan: `${m.dinding.length} level dinding terpantau` },
    { nama: 'sikap & ring holder', bobot: 15, terkumpul: m.rings.length ? 15 : 0, dasar: 'BUKTI', catatan: `${m.rings.length} ring terkomposisi` },
    { nama: 'jadwal vesting per tranche', bobot: 10, terkumpul: sg.vesting ? 8 : 0, dasar: 'SUMBER', catatan: sg.vesting ? (m.unlockTerdekat ? `tergali dari sumber publik (terdekat ${m.unlockTerdekat.hariLagi != null ? `${m.unlockTerdekat.hariLagi} hari lagi` : m.unlockTerdekat.t}, ${(m.unlockTerdekat.jumlah / 1e6).toFixed(1)}jt = ${m.unlockTerdekat.pct}% supply) — 8/10, penuh setelah Sablier terverifikasi` : 'tergali dari sumber publik — 8/10, penuh setelah Sablier terverifikasi') : 'belum digali — gali order #1' },
    { nama: 'index narasi media', bobot: 10, terkumpul: sg.narasi ? 7 : 0, dasar: 'SUMBER', catatan: sg.narasi ? `${m.nNarasiTergali ?? 0} kejadian ber-tanggal masuk timeline (7/10 — cakupan KOL harian lanjut)` : 'belum digali — gali order #3' },
    { nama: 'derivatif (funding + OI)', bobot: 5, terkumpul: sg.derivatif ? 5 : 0, dasar: 'BUKTI', catatan: sg.derivatif ? 'TERGALI — Bybit linear ELSAUSDT (perp hidup sejak 22-01-2026): funding + OI + LSR diukur live' : 'belum digali — gali order #4' },
    { nama: 'OTC & dark pool', bobot: 5, terkumpul: 0, dasar: 'BUKTI', catatan: 'jujur: tidak akan pernah tergali penuh — dipantau dari jejaknya saja' },
  ];
  const kelengkapan = keping.reduce((s, k) => s + k.terkumpul, 0);

  // ============================================================
  // VONIS OPS — buas, singkat, jujur
  // ============================================================
  const evInduk = ev[0];
  const vonis = `OPERASI ${perintah.mode.replace('_', ' ')} @ ${rp(h)}: beli ${perintah.entry.split(' — ')[0]}, target ${perintah.target1.split(' — ')[0]} & ${perintah.target2.split(' — ')[0]}, mati ${perintah.stop.split(' — ')[0]}. ${stat.perHari30.toFixed(1)} peluang/hari, median swing ${medianSwing.toFixed(1)}%, neto ${netoPerPeluang >= 0 ? '+' : ''}${netoPerPeluang.toFixed(2)}%/peluang → ekspektasi ${targetHarianPct.toFixed(2)}%/hari. Siklus penuh terbukti ${evInduk.kasus} kasus, EV ${evInduk.evPct >= 0 ? '+' : ''}${evInduk.evPct.toFixed(2)}%/siklus — ini bukan tembakan, ini statistik pasar yang digali sendiri. Puzzle ${kelengkapan}% lengkap; yang bolong ada namanya dan alamatnya di gali orders — lengkapi, lalu pasar dibaca, bukan ditebak.`;

  return {
    at,
    zona: { akumulasi: zonaAkumulasi, target: zonaTarget, lantai: zonaLantai, dindingBid: zBid, dindingAsk: zAsk, biayaSmart },
    stat, perintah, targetHarian, ev,
    bahanBakar, jadwal, gali, keping, kelengkapan, vonis,
  };
}

// helper kecil: string biaya smart aman dari null
function biayaSmartText(b: { nilai: number; n: number } | null): string {
  return b ? `${rp(b.nilai)} terbobot (${b.n} dompet akumulator)` : 'belum ada dompet akumulator dengan cost tergali';
}
