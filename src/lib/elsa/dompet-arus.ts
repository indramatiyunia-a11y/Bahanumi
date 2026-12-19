// ============================================================
// MICAPROFITA-ELSA · OTAK ARUS DOMPET (dompet-arus-v1)
// Jawaban perintah pemilik (2026-12-15) — blind spot yang lama hidup:
//   "Banyak sumber sebenarnya menyimpan jejak penting: sejak kapan suatu
//    wallet mulai mengumpulkan, dan apakah mereka masih terus menambah
//    amunisi atau justru melepasnya sedikit demi sedikit."
// LIMA PERTANYAAN YANG DIJAWAB DARI BUKTI, BUKAN KARANGAN:
//   1. SEJAK KAPAN   → pertamaElsaAt (transfer ELSA tertua per dompet,
//                      digali penambang sort=asc) + umur posisi.
//   2. MENAMBAH?     → delta saldo dari riwayat-saldo.jsonl (snapshot
//                      hidup tiap 60 dtk + anchor 24 jam).
//   3. MELEPAS?      → delta negatif + streak turun berturut-turut.
//   4. SEDIKIT-SEDIKIT? → detektor PUNTIRAN: turun berturut ≥3 sampel,
//                      tiap langkah kecil — pola pelepasan pelan-pelan.
//   5. SIAPA MENANG  → rezim AKUMULASI vs DISTRIBUSI agregat top-100,
//                      diukur dalam % supply & share dari volume 24 jam.
// DISIPLIN JUJUR:
//   · Sejarah baru mulai direkam saat modul hidup — jendela yang belum
//     tertutup diberi label "sebagian" (bukan dikarang penuh).
//   · Dompet tanpa sejarah = BELUM_TERPANTAU — tak boleh muncul DIAM palsu.
//   · Semua formula terbuka: bobot & ambang ditulis, siapa pun bisa
//     menghitung ulang dari db/elsa/dompet-hold/riwayat-saldo.jsonl.
//   · Angka, alamat, dan waktu TIDAK pernah dikarang.
// ============================================================

export type BarisRiwayat = { at: number; f?: Record<string, number>; c?: Record<string, number> };
export type TitikWaktu = { t: number; total: number; net: number; nNaik: number; nTurun: number };

export type TrenKunci =
  | 'MENAMBAH'        // menambah amunisi berat (≥ +2%)
  | 'NAIK_LEMBUT'     // menambah pelan (+0.3%…+2%)
  | 'DIAM'            // ±0.3% — benar-benar diam
  | 'LEPAS_SEDIKIT'   // melepas sedikit demi sedikit (−0.3%…−2%)
  | 'MELEPAS'         // melepas berat (≤ −2%)
  | 'BELUM_TERPANTAU';

export type TrenDompet = {
  alamat: string;
  terpantauSejak: number | null;
  jendelaHari: number | null;        // rentang sejarah nyata dompet ini (hari)
  delta: number | null;              // token dijendela terpantau
  deltaPct: number | null;
  jendela: '24j' | '7h' | 'sebagian';
  nContoh: number;
  nTurunBerturut: number;
  bleed: boolean;
  tren: TrenKunci;
  trenNama: string;
  alasan: string;
};

export type Rezim = {
  jendela: string;
  net: number | null;                // token bersih top-100
  netPctSupply: number | null;
  perHari: number | null;            // laju bersih % supply PER HARI (dinormalisasi jendela nyata)
  shareVolume: number | null;        // net vs volume 24 jam venue
  kunci: string;
  nama: string;
  teks: string;
  sampelAwal: number | null;         // anchor yang dipakai sebagai dasar
  penuh: boolean;                    // window tertutup penuh oleh sejarah?
};

export type Puntiran = {
  alamat: string; alamatPendek: string;
  streak: number;                    // sampel turun berturut-turut
  totalLepas: number;                // total token yang dilepas dalam streak
  totalLepasPct: number;             // % dari saldo awal streak
  sejakStreak: number;               // mulai streak
  tren: TrenKunci;
};

export type ArusDompet = {
  at: string;
  riwayatSejak: number | null;
  riwayatSampel: number;
  garisWaktu: TitikWaktu[];
  perDompet: Record<string, TrenDompet>;   // alamat → bacaan tren (menambah/melepas/diam)
  rezim24j: Rezim;
  rezim7h: Rezim;
  akumulasi24j: number | null;       // Σ kenaikan saldo dompet (24j/sebagian)
  distribusi24j: number | null;      // Σ penurunan saldo dompet (24j/sebagian)
  netDompet24j: number | null;
  nNaik: number; nTurun: number; nDiam: number; nBelum: number;
  puntiran: Puntiran[];
  formula: string[];
  kejujuran: string[];
};

const NAMA_TREN: Record<TrenKunci, string> = {
  MENAMBAH: 'MENAMBAH AMUNISI',
  NAIK_LEMBUT: 'NAIK PELAN',
  DIAM: 'DIAM',
  LEPAS_SEDIKIT: 'LEPAS SEDIKIT-SEDIKIT',
  MELEPAS: 'MELEPAS POSISI',
  BELUM_TERPANTAU: 'BELUM TERPANTAU',
};

// ambang tren (% dari saldo sendiri, dijendela terpantau) — formula terbuka
const AMBANG = { berat: 2.0, lembut: 0.3 };
// ambang rezim agregat (% dari seluruh supply, dinormalisasi per hari) — terbuka
const REZIM = { berat: 0.5, lembut: 0.05 };
const EPS = 1e-9;

type Sampel = { t: number; v: number };

/** Lipat baris riwayat → seri waktu per dompet (f = anchor penuh, c = perubahan). */
export function lipatRiwayat(baris: BarisRiwayat[], batasSampel = 1400): Map<string, Sampel[]> {
  const seri = new Map<string, Sampel[]>();
  const tekan = (a: string, t: number, v: number) => {
    let s = seri.get(a);
    if (!s) { s = []; seri.set(a, s); }
    const terakhir = s[s.length - 1];
    if (terakhir && terakhir.t === t) { terakhir.v = v; return; }
    s.push({ t, v });
    if (s.length > batasSampel) s.splice(0, s.length - batasSampel);
  };
  for (const b of baris) {
    if (b.f) for (const [a, v] of Object.entries(b.f)) tekan(a, b.at, v);
    if (b.c) for (const [a, v] of Object.entries(b.c)) tekan(a, b.at, v);
  }
  for (const s of seri.values()) s.sort((x, y) => x.t - y.t);
  return seri;
}

/** Sampel dasar: yang terdekat DI BAWAH target (lebih lama/ sama); bila sejarah
 *  belum mencapai target → sampel TERTUA (jendela jadi "sebagian", jujur). */
function dasarJendela(s: Sampel[], now: number, target: number): { ref: Sampel; penuh: boolean } | null {
  if (!s.length) return null;
  let ref: Sampel | null = null;
  for (const x of s) { if (x.t <= target) ref = x; else break; }
  if (ref) return { ref, penuh: true };
  return { ref: s[0], penuh: false };
}

function klasifikasi(pct: number | null): { tren: TrenKunci; alasan: string } {
  if (pct == null) return { tren: 'BELUM_TERPANTAU', alasan: 'sejarah saldo belum cukup — tak dikarang' };
  if (pct >= AMBANG.berat) return { tren: 'MENAMBAH', alasan: `saldo naik ${pct.toFixed(2)}% dijendela terpantau — masih menambah amunisi` };
  if (pct >= AMBANG.lembut) return { tren: 'NAIK_LEMBUT', alasan: `saldo naik pelan ${pct.toFixed(2)}% — menambah sedikit-sedikit` };
  if (pct > -AMBANG.lembut) return { tren: 'DIAM', alasan: `saldo bergerak ${pct.toFixed(2)}% — di bawah ambang ±0.3%, benar-benar diam` };
  if (pct > -AMBANG.berat) return { tren: 'LEPAS_SEDIKIT', alasan: `saldo turun ${pct.toFixed(2)}% — melepas posisi sedikit demi sedikit` };
  return { tren: 'MELEPAS', alasan: `saldo turun ${pct.toFixed(2)}% — pelepasan berat, distribusi nyata` };
}

/** Streak turun berturut-turut di ujung seri + total & langkah terbesar dalam streak. */
function puntirStreak(s: Sampel[]): { n: number; totalLepas: number; sejak: number | null; langkahMaks: number; saldoAwal: number } {
  if (s.length < 2) return { n: 0, totalLepas: 0, sejak: null, langkahMaks: 0, saldoAwal: 0 };
  let n = 0, lepas = 0, langkahMaks = 0, sejak: number | null = null;
  for (let i = s.length - 1; i > 0; i--) {
    if (s[i].v < s[i - 1].v - EPS) {
      const langkah = s[i - 1].v - s[i].v;
      lepas += langkah;
      if (langkah > langkahMaks) langkahMaks = langkah;
      n++;
      sejak = s[i - 1].t;
    } else break;
  }
  const saldoAwal = s[s.length - 1].v + lepas;
  return { n, totalLepas: lepas, sejak, langkahMaks, saldoAwal };
}

function rezim(net: number | null, supply: number, volume24j: number | null, hari: number, jendela: string, sampelAwal: number | null, penuh: boolean): Rezim {
  const netPctSupply = supply > 0 && net != null ? (net / supply) * 100 : null;
  // laju dinormalisasi per hari: % jendela ÷ panjang jendela nyata (hari)
  const perHari = netPctSupply != null ? netPctSupply / Math.max(hari, 1 / 24) : null;
  const shareVolume = volume24j && volume24j > 0 && net != null ? net / volume24j : null;
  // ambang tetap PER HARI (diuji terhadap laju) — tanpa skala ganda
  const ambangBerat = REZIM.berat;
  const ambangLembut = REZIM.lembut;
  const ketJendela = penuh ? '' : ` (jendela parsial ${hari < 1 ? (hari * 24).toFixed(1) + ' jam' : hari.toFixed(1) + ' hari'} — laju diekstrapolasi per hari)`;
  let kunci = 'NETRAL', nama = 'NETRAL', teks = '';
  if (perHari == null) {
    teks = 'net arus belum bisa dihitung — sejarah belum cukup (jujur: NULL)';
    kunci = 'BELUM_TERUKUR'; nama = 'BELUM TERUKUR';
  } else if (perHari >= ambangBerat) {
    kunci = 'AKUMULASI_MASSAL'; nama = 'AKUMULASI MASSAL';
    teks = `amunisi mengalir masuk: ${netPctSupply!.toFixed(3)}% supply dijendela = ${perHari.toFixed(3)}%/hari (${(perHari / ambangLembut).toFixed(1)}× ambang lembut)${ketJendela} — kekuatan sejati sedang mengumpulkan`;
  } else if (perHari >= ambangLembut) {
    kunci = 'AKUMULASI_LEMBUT'; nama = 'AKUMULASI LEMBUT';
    teks = `arus masuk lembut: ${netPctSupply!.toFixed(3)}% supply dijendela = ${perHari.toFixed(3)}%/hari — pengumpulan pelan tapi terukur${ketJendela}`;
  } else if (perHari <= -ambangBerat) {
    kunci = 'DISTRIBUSI_MASSAL'; nama = 'DISTRIBUSI MASSAL';
    teks = `suplai mengalir keluar berat: ${netPctSupply!.toFixed(3)}% supply dijendela = ${perHari.toFixed(3)}%/hari${ketJendela} — pembagian besar sedang berjalan`;
  } else if (perHari <= -ambangLembut) {
    kunci = 'LEPAS_LEMBUT'; nama = 'LEPAS LEMBUT';
    teks = `arus keluar lembut: ${netPctSupply!.toFixed(3)}% supply dijendela = ${perHari.toFixed(3)}%/hari — pelepasan pelan, wajib diawasi${ketJendela}`;
  } else {
    teks = `net arus ${netPctSupply!.toFixed(3)}% supply dijendela = ${perHari.toFixed(3)}%/hari — di bawah ambang ${ambangLembut.toFixed(3)}%/hari, pasar duduk tenang${ketJendela}`;
  }
  return { jendela, net, netPctSupply, perHari, shareVolume, kunci, nama, teks, sampelAwal, penuh };
}

export function hitungArus(
  baris: BarisRiwayat[],
  wallets: { alamat: string; alamatPendek: string; jenis: string; holding: number }[],
  supplyToken: number,
  volume24j: number | null,
  now = Date.now(),
): ArusDompet {
  const seri = lipatRiwayat(baris);
  const sampelTotal = baris.length;
  const riwayatSejak = sampelTotal ? Math.min(...baris.map((b) => b.at)) : null;

  // ---- garis waktu agregat: total top-100 nyata di tiap titik observasi ----
  const garisWaktu: TitikWaktu[] = [];
  const keadaan = new Map<string, number>();
  for (const b of baris) {
    let naik = 0, turun = 0;
    const ubah = b.f ?? b.c ?? {};
    for (const [a, v] of Object.entries(ubah)) {
      const lama = keadaan.get(a);
      if (lama !== undefined) { if (v > lama) naik++; else if (v < lama) turun++; }
      keadaan.set(a, v);
    }
    let total = 0;
    for (const v of keadaan.values()) total += v;
    const net = garisWaktu.length ? total - garisWaktu[garisWaktu.length - 1].total : 0;
    // titik hanya direkam saat ada perubahan nyata (naik/turun) atau titik pertama
    if (!garisWaktu.length || naik || turun) garisWaktu.push({ t: b.at, total, net, nNaik: naik, nTurun: turun });
  }
  if (garisWaktu.length > 700) garisWaktu.splice(0, garisWaktu.length - 700);

  // ---- per dompet: tren + puntiran ----
  const perDompet: Record<string, TrenDompet> = {};
  const daftarPuntiran: Puntiran[] = [];
  let nNaik = 0, nTurun = 0, nDiam = 0, nBelum = 0;
  let akumulasi = 0, distribusi = 0, adaDelta = false;

  for (const w of wallets) {
    const s = seri.get(w.alamat.toLowerCase()) ?? seri.get(w.alamat);
    if (!s || s.length < 2) {
      nBelum++;
      const belum: TrenDompet = {
        alamat: w.alamat, terpantauSejak: s?.[0]?.t ?? null, jendelaHari: null,
        delta: null, deltaPct: null, jendela: 'sebagian', nContoh: s?.length ?? 0,
        nTurunBerturut: 0, bleed: false, tren: 'BELUM_TERPANTAU', trenNama: NAMA_TREN.BELUM_TERPANTAU,
        alasan: 'saldo belum terlihat berubah — riwayat baru dibuka / dompet benar-benar diam',
      };
      perDompet[w.alamat.toLowerCase()] = belum;
      continue;
    }
    const target24 = now - 24 * 3600e3;
    const { ref, penuh } = dasarJendela(s, now, target24);
    const terakhir = s[s.length - 1];
    const delta = terakhir.v - ref.v;
    const deltaPct = ref.v > 0 ? (delta / ref.v) * 100 : null;
    const jendelaHari = (now - s[0].t) / 86400e3;
    const streak = puntirStreak(s);
    const { tren, alasan } = klasifikasi(deltaPct);
    const bleed = tren === 'LEPAS_SEDIKIT' && streak.n >= 3;
    const langkahMaksPct = streak.saldoAwal > 0 ? (streak.langkahMaks / streak.saldoAwal) * 100 : 0;
    const labelJendela = penuh ? '24j' : jendelaHari >= (7 * 24 - 2) ? '7h' : 'sebagian';
    const td: TrenDompet = {
      alamat: w.alamat, terpantauSejak: s[0].t, jendelaHari,
      delta, deltaPct, jendela: labelJendela as TrenDompet['jendela'],
      nContoh: s.length, nTurunBerturut: streak.n, bleed, tren, trenNama: NAMA_TREN[tren], alasan,
    };
    perDompet[w.alamat.toLowerCase()] = td;
    if (tren === 'MENAMBAH' || tren === 'NAIK_LEMBUT') { nNaik++; akumulasi += delta; adaDelta = true; }
    else if (tren === 'MELEPAS' || tren === 'LEPAS_SEDIKIT') { nTurun++; distribusi += Math.abs(delta); adaDelta = true; }
    else nDiam++;
    // puntiran = pola "melepas sedikit demi sedikit": turun berturut ≥3 sampel,
    // tiap langkah kecil (<1% saldo) — pola pada LANGKAH, bukan jumlahnya
    if (streak.n >= 3 && langkahMaksPct < 1.0 && streak.totalLepas > 0) {
      daftarPuntiran.push({
        alamat: w.alamat, alamatPendek: w.alamatPendek,
        streak: streak.n, totalLepas: streak.totalLepas,
        totalLepasPct: streak.saldoAwal > 0 ? (streak.totalLepas / streak.saldoAwal) * 100 : 0,
        sejakStreak: streak.sejak ?? s[0].t, tren,
      });
    }
  }
  daftarPuntiran.sort((a, b) => b.totalLepas - a.totalLepas);

  // ---- rezim agregat: net dari total riil (garis waktu), dua jendela ----
  const totalKini = [...keadaan.values()].reduce((x, y) => x + y, 0);
  const rezimUntuk = (jam: number, label: string): Rezim => {
    const target = now - jam * 3600e3;
    const titik = garisWaktu.length ? garisWaktu[garisWaktu.length - 1] : null;
    let ref: { t: number; total: number } | null = null;
    for (const g of garisWaktu) { if (g.t <= target) ref = g; else break; }
    const penuh = ref != null && riwayatSejak != null && target - riwayatSejak >= 0;
    const dasar = ref ?? (garisWaktu.length ? garisWaktu[0] : null);
    if (!titik || !dasar || supplyToken <= 0) {
      return rezim(null, supplyToken, volume24j, jam / 24, label, dasar?.t ?? null, penuh);
    }
    const hari = Math.max((now - dasar.t) / 86400e3, 1 / 24);
    return rezim(titik.total - dasar.total, supplyToken, volume24j, hari, label, dasar.t, penuh);
  };

  const rezim24j = rezimUntuk(24, '24 jam');
  const rezim7h = rezimUntuk(24 * 7, '7 hari');

  return {
    at: new Date(now).toISOString(),
    riwayatSejak, riwayatSampel: sampelTotal,
    garisWaktu,
    perDompet,
    rezim24j, rezim7h,
    akumulasi24j: adaDelta ? akumulasi : null,
    distribusi24j: adaDelta ? distribusi : null,
    netDompet24j: adaDelta ? akumulasi - distribusi : null,
    nNaik, nTurun, nDiam, nBelum,
    puntiran: daftarPuntiran.slice(0, 8),
    formula: [
      `tren dompet = Δsaldo/Δsaldo_ref ×100 dijendela terpantau (24 jam penuh bila sejarah menutup; bila belum → jendela sebagian, diberi label jujur); ambang: ≥+${AMBANG.berat}% MENAMBAH, +${AMBANG.lembut}%…+${AMBANG.berat}% NAIK PELAN, ±${AMBANG.lembut}% DIAM, −${AMBANG.lembut}%…−${AMBANG.berat}% LEPAS SEDIKIT-SEDIKIT, ≤−${AMBANG.berat}% MELEPAS`,
      `puntiran (melepas sedikit demi sedikit) = streak turun berturut ≥3 sampel dengan tiap langkah <1% dari saldo streak — pola pada LANGKAHNYA, bukan jumlahnya; pelepasan pelan-pelan yang lolos dari pandangan sekilas`,
      `rezim agregat = (total top-100 sekarang − total pada anchor jendela)/supply ×100, dinormalisasi per hari; ambang: ±${REZIM.lembut}%/hari LEMBUT, ±${REZIM.berat}%/hari MASSAL; share volume = net arus / volume 24 jam venue`,
      `garis waktu = Σ saldo nyata per titik observasi (folding riwayat-saldo.jsonl) — tanpa interpolasi, tanpa angka rekaan`,
    ],
    kejujuran: [
      'sejarah saldo direkam hidup sejak modul ini lahir (tiap 60 dtk + anchor 24 jam) — jendela yang belum tertutup diberi label "sebagian", bukan dikarang penuh',
      '"sejak kapan" = transfer ELSA tertua per dompet (digali sort=asc dari Blockscout); bila halaman tertua belum memuat ELSA, umur diberi batas atas (≤) — bukan tanggal rekaan',
      'dompet yang duduk DI DALAM venue terpusat tak terlihat per pemilik — hanya alamat on-chain yang terbaca',
      'puntiran menangkap pola pelepasan pelan yang lolos dari pandangan sekilas — persis blind spot yang diperintahkan ditutup',
    ],
  };
}
