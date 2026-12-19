// ============================================================
// MICAPROFITA-ELSA · TOKENOMIK — KALENDER RESMI KOIN SENDIRI
// (perintah pemilik 2026-12-13: "Angka ber-tanggal yang keras harus
//  menggantikan tebakan mentah… tanpa kalender resmi yang dikuasai,
//  setiap proyeksi waktu hanyalah tebakan yang dibungkus rapi")
// ------------------------------------------------------------
// Tugas modul: SATU pintu baca kalender tokenomik (db/elsa/tokenomik/
// kalender.json — diisi dari dokumen RESMI penerbit + sumber ber-URL)
// dan menghitung derivasi aritmetika dari istilah vesting:
//   1. tekananSupply()     — emisi/bulan AKTIF kini + langkah berikutnya
//                            + model beredar (diadili silang ke agregator)
//   2. peristiwaUntukPeta()— daftar peristiwa ber-tanggal bentuk
//                            KalenderPeta — ditelan LMCF → prediksiWaktu
//                            → faktor KALENDER SUPPLY GRAVITAS + Peta
//                            Parabolik (praduga-parabolik.py baca file
//                            kalender langsung).
// Hukum modul: G1/G5 — semua angka dari kalender.json (tercatat sumbernya)
// atau aritmetika ber-rumus-cetak dari istilah RESMI. Tidak ada fetch
// jaringan di sini — kalender = FAKTA tersimpan, bukan karangan runtime.
// ============================================================
import fs from 'fs';
import { bacaKalenderAuto, type PeristiwaAuto } from './kalender-auto';

export const DIR_TOKENOMIK = '/home/z/my-project/db/elsa/tokenomik';
export const F_KALENDER = `${DIR_TOKENOMIK}/kalender.json`;

export type TingkatKalender = 'RESMI' | 'TERVERIFIKASI' | 'PERKIRAAN';
export type PeristiwaTokenomik = {
  tgl: string;
  tglAkhir: string | null;
  tipe: 'UNLOCK' | 'VESTING' | 'LISTING' | 'DISTRIBUSI' | 'TGE' | 'LAIN';
  kejadian: string;
  jumlah: string | null;
  dampak: string;
  sumberUrl: string;
  tingkat: TingkatKalender;
  // AUTO (mandat E12.3/Guru) — peristiwa hasil panen otomatis multi-sumber
  statusSiklus?: 'UMUMKAN' | 'DIKONFIRMASI' | 'BERUBAH' | 'TERLAKSANA';
  sumberNama?: string;
  nKonfirmasi?: number;
  otomatis?: boolean;
};

/** Panen otomatis (kalender-auto.json) → bentuk PeristiwaTokenomik.
 *  Verifikasi silang ≥2 sumber = TERVERIFIKASI; berita pihak ketiga =
 *  PERKIRAAN; pengumuman resmi venue = RESMI. Tanpa angka karangan:
 *  jumlah tetap null bila sumber tak menyebutnya. */
function autoKePeristiwa(a: PeristiwaAuto): PeristiwaTokenomik {
  const tipe: PeristiwaTokenomik['tipe'] = a.tipe === 'LISTING' || a.tipe === 'UNLOCK' || a.tipe === 'DISTRIBUSI' ? a.tipe : 'LAIN';
  return {
    tgl: a.tgl, tglAkhir: null, tipe,
    kejadian: a.kejadian,
    jumlah: null,
    dampak: `${a.dampak} [AUTO · ${a.sumberNama} · ${a.statusSiklus} · konfirmasi ${a.nKonfirmasi} sumber]`,
    sumberUrl: a.sumberUrl,
    tingkat: a.tingkat,
    statusSiklus: a.statusSiklus,
    sumberNama: a.sumberNama,
    nKonfirmasi: a.nKonfirmasi,
    otomatis: true,
  };
}

/** Gabungan kalender RESMI (kalender.json — dokumen penerbit) + panen
 *  OTOMATIS (kalender-auto.json — exchange announcements + berita).
 *  Manual menang atas duplikat (tgl+tipe sama); tanpa menimpa resmi. */
function gabunganPeristiwa(): PeristiwaTokenomik[] {
  const k = bacaKalenderTokenomik();
  const manual = k?.peristiwa ?? [];
  const auto = (bacaKalenderAuto()?.peristiwa ?? []).map(autoKePeristiwa);
  const kunciManual = new Set(manual.map((e) => `${e.tgl}|${e.tipe}`));
  const tambahan = auto.filter((e) => e.tipe !== 'LAIN' && !kunciManual.has(`${e.tgl}|${e.tipe}`));
  return [...manual, ...tambahan];
}
export type DerivasiTokenomik = {
  nama: string; rumus: string; nilai: number; satuan: string;
  mulai: string; selesai: string;
};
export type KalenderTokenomik = {
  dibuat: string; hukum: string;
  identitas: Record<string, string>;
  pasokan: {
    total: number; maks: number;
    beredarCoinGecko: number; beredarCoinGeckoPada: string;
    beredarDropstab: number; beredarDropstabPada: string;
    catatanKonflik: string; sumber: string[];
  };
  alokasi: { nama: string; persen: number; token: number; vesting: string; sumber: string }[];
  catatanAlokasi: string;
  peristiwa: PeristiwaTokenomik[];
  derivasi: DerivasiTokenomik[];
  catatanDerivasi: string;
  yangBelumDitemukan: string[];
};

const BULAN_MS = 30.4375 * 24 * 3600 * 1000; // bulan rata — dicetak di catatanDerivasi

export function bacaKalenderTokenomik(): KalenderTokenomik | null {
  try {
    if (!fs.existsSync(F_KALENDER)) return null;
    return JSON.parse(fs.readFileSync(F_KALENDER, 'utf8')) as KalenderTokenomik;
  } catch { return null; } // kalender rusak — jujur null, tak ada angka karangan
}

/** Peristiwa ber-tanggal bentuk kalender LMCF ({tanggal,tipe,judul,dampak}) —
 *  hanya yang datang (>= kini, ambang jendela ditangani pembaca). */
export function peristiwaUntukPeta(): { tanggal: string; tipe: string; judul: string; dampak: string; tingkat: string; sumberUrl: string }[] {
  const k = bacaKalenderTokenomik();
  if (!k) return [];
  const kini = Date.now();
  const out: { tanggal: string; tipe: string; judul: string; dampak: string; tingkat: string; sumberUrl: string }[] = [];
  for (const e of gabunganPeristiwa()) {
    const t = new Date(`${e.tgl}T00:00:00Z`).getTime();
    if (!Number.isFinite(t) || t < kini) continue; // yang sudah lewat tidak masuk peta depan
    const jumlahTxt = e.jumlah ? ` · ${e.jumlah}` : '';
    out.push({
      tanggal: e.tgl, tipe: e.tipe,
      judul: `${e.kejadian}${jumlahTxt}`,
      dampak: `${e.dampak} [${e.tingkat} · ${e.sumberUrl}]`,
      tingkat: e.tingkat, sumberUrl: e.sumberUrl,
    });
  }
  return out.sort((a, b) => a.tanggal.localeCompare(b.tanggal));
}

export type TekananSupply = {
  perBulanToken: number;            // emisi aktif kini (token/bulan)
  perBulanPctTotal: number | null;  // % dari total pasokan per bulan
  komponenAktif: { nama: string; nilai: number; rumus: string; selesai: string }[];
  langkahBerikut: { tgl: string | null; kejadian: string | null; perBulanTokenSetelah: number | null; hariMenuju: number | null };
  modelBeredar: number | null;      // derivasi dari istilah vesting
  adilanSilang: { vsCoinGecko: number | null; vsDropstab: number | null; catatan: string };
  catatan: string;
};

/** Tekanan pasokan kini + langkah berikutnya + model beredar — SEMUA dari
 *  derivasi ber-rumus di kalender.json (mulai/selesai per komponen). */
export function tekananSupply(nowMs: number = Date.now()): TekananSupply | null {
  const k = bacaKalenderTokenomik();
  if (!k) return null;
  const komponenAktif: { nama: string; nilai: number; rumus: string; selesai: string }[] = [];
  const langkah: { tgl: string; kejadian: string; perBulan: number }[] = [];
  let perBulan = 0;
  for (const d of k.derivasi) {
    const mulai = new Date(`${d.mulai}T00:00:00Z`).getTime();
    const selesai = new Date(`${d.selesai}T00:00:00Z`).getTime();
    if (!Number.isFinite(mulai) || !Number.isFinite(selesai)) continue;
    const tunggal = mulai === selesai; // peristiwa sekali-cair (Likuidasi TGE)
    if (!tunggal && mulai <= nowMs && nowMs <= selesai && d.nilai > 0) {
      perBulan += d.nilai;
      komponenAktif.push({ nama: d.nama, nilai: d.nilai, rumus: d.rumus, selesai: d.selesai });
    }
    // langkah = komponen yang BELUM jalan (mulai di depan) — tekanan naik saat mulai
    if (!tunggal && mulai > nowMs && d.nilai > 0) {
      const sudahJalan = komponenAktif.length > 0 || perBulan > 0;
      langkah.push({ tgl: d.mulai, kejadian: d.nama, perBulan: d.nilai });
      if (!sudahJalan) continue;
    }
  }
  // langkah berikut = tanggal mulai terdekat di depan; tekanan setelah = kini + semua yang mulai <= tanggal itu
  langkah.sort((a, b) => a.tgl.localeCompare(b.tgl));
  const berikut = langkah[0] ?? null;
  const perBulanSetelah = berikut
    ? perBulan + langkah.filter((l) => l.tgl === berikut.tgl).reduce((s, l) => s + l.perBulan, 0)
    : null;
  const hariMenuju = berikut ? Math.ceil((new Date(`${berikut.tgl}T00:00:00Z`).getTime() - nowMs) / (24 * 3600 * 1000)) : null;

  // model beredar — derivasi istilah vesting: TGE sekali-cair + linear per komponen
  let modelBeredar: number | null = null;
  try {
    // sekali-cair di TGE = Likuidasi 100% + 20% Komunitas + 20% Foundation
    const tge = k.peristiwa.find((e) => e.tipe === 'TGE');
    const tgeMs = tge ? new Date(`${tge.tgl}T00:00:00Z`).getTime() : NaN;
    if (Number.isFinite(tgeMs)) {
      const alo = (nama: string) => k.alokasi.find((a) => a.nama.startsWith(nama));
      const kom = alo('Komunitas'), fon = alo('Foundation'), lik = alo('Likuidasi'), ins = alo('Seed');
      const team = alo('Team'), pre = alo('Pre-seed');
      if (kom && fon && lik && ins && team && pre) {
        const bulanTge = Math.max(0, (nowMs - tgeMs) / BULAN_MS);
        // komponen linear dari derivasi (mulai → selesai): akumulasi proporsional
        let linear = 0;
        for (const d of k.derivasi) {
          const mulai = new Date(`${d.mulai}T00:00:00Z`).getTime();
          const selesai = new Date(`${d.selesai}T00:00:00Z`).getTime();
          if (mulai === selesai || !Number.isFinite(mulai) || !Number.isFinite(selesai)) continue;
          const bulanJalan = Math.min(Math.max(0, (nowMs - mulai) / BULAN_MS), Math.max(0, (selesai - mulai) / BULAN_MS));
          linear += d.nilai * bulanJalan;
        }
        // cliff insider: sebelum mulai linear, TIDAK ada cair (sudah dicakup derivasi mulai 2027-01-20)
        const tgeCair = lik.token + kom.token * 0.2 + fon.token * 0.2;
        modelBeredar = Math.round(tgeCair + linear);
        void bulanTge; // bulanTge hanya untuk debug — linear sudah dari mulai/selesai komponen
      }
    }
  } catch { modelBeredar = null; }

  const vsCg = modelBeredar !== null && k.pasokan.beredarCoinGecko > 0
    ? ((modelBeredar - k.pasokan.beredarCoinGecko) / k.pasokan.beredarCoinGecko) * 100 : null;
  const vsDs = modelBeredar !== null && k.pasokan.beredarDropstab > 0
    ? ((modelBeredar - k.pasokan.beredarDropstab) / k.pasokan.beredarDropstab) * 100 : null;

  return {
    perBulanToken: Math.round(perBulan),
    perBulanPctTotal: k.pasokan.total > 0 && perBulan > 0 ? Math.round((perBulan / k.pasokan.total) * 10000) / 100 : null,
    komponenAktif,
    langkahBerikut: {
      tgl: berikut?.tgl ?? null,
      kejadian: berikut ? `${berikut.kejadian} mulai linear — tekanan bulanan ${Math.round(perBulan / 1e6 * 100) / 100}M → ${perBulanSetelah !== null ? Math.round(perBulanSetelah / 1e6 * 100) / 100 : '—'}M ELSA/bulan` : null,
      perBulanTokenSetelah: perBulanSetelah !== null ? Math.round(perBulanSetelah) : null,
      hariMenuju,
    },
    modelBeredar,
    adilanSilang: {
      vsCoinGecko: vsCg !== null ? Math.round(vsCg * 100) / 100 : null,
      vsDropstab: vsDs !== null ? Math.round(vsDs * 100) / 100 : null,
      catatan: `model derivasi ${modelBeredar !== null ? (modelBeredar / 1e6).toFixed(2) + 'M' : '—'} ELSA vs CoinGecko ${(k.pasokan.beredarCoinGecko / 1e6).toFixed(2)}M (${vsCg !== null ? (vsCg >= 0 ? '+' : '') + vsCg.toFixed(2) + '%' : '—'}) vs Dropstab ${(k.pasokan.beredarDropstab / 1e6).toFixed(2)}M (${vsDs !== null ? (vsDs >= 0 ? '+' : '') + vsDs.toFixed(2) + '%' : '—'}) — aggregator tak sepakat, kedua angka dinyatakan (lihat pasokan.catatanKonflik)`,
    },
    catatan: `${komponenAktif.length} komponen linear aktif — per bulan ${perBulan > 0 ? Math.round(perBulan / 1e6 * 100) / 100 + 'M ELSA (' + ((perBulan / k.pasokan.total) * 100).toFixed(2) + '% total/bulan)' : 'nol terukur'}${berikut ? ` · LANGKAH ${berikut.tgl} dalam ${hariMenuju} hari` : ''}. Rumus tiap komponen dicetak di kalender.json derivasi — angka tanpa rumus dilarang (G1).`,
  };
}

/** Peristiwa vesting/unlock ber-tanggal dalam jendela hari — untuk keputusan
 *  dan peta (tipe UNLOCK/VESTING/LISTING/DISTRIBUSI saja; LAIN/TGE historis). */
export function peristiwaDalamJendela(hari: number, nowMs: number = Date.now()): PeristiwaTokenomik[] {
  const k = bacaKalenderTokenomik();
  if (!k) return [];
  const ke = nowMs + hari * 24 * 3600 * 1000;
  return gabunganPeristiwa()
    .filter((e) => {
      const t = new Date(`${e.tgl}T00:00:00Z`).getTime();
      if (!Number.isFinite(t)) return false;
      return t >= nowMs && t <= ke && e.tipe !== 'LAIN' && e.tipe !== 'TGE';
    })
    .sort((a, b) => a.tgl.localeCompare(b.tgl));
}

/** Baris ringkas satu-baris untuk papan/pesan — tanpa kata berlebih. */
export function ringkasTokenomik(): string {
  const t = tekananSupply();
  if (!t) return 'kalender tokenomik tak terbaca — bukti kurang (G1)';
  const langkah = t.langkahBerikut.hariMenuju !== null
    ? ` · langkah ${t.langkahBerikut.tgl} (${t.langkahBerikut.hariMenuju} hari): ${Math.round((t.langkahBerikut.perBulanTokenSetelah ?? 0) / 1e6 * 100) / 100}M/bln`
    : '';
  return `tekanan supply ${Math.round(t.perBulanToken / 1e6 * 100) / 100}M ELSA/bulan (${t.perBulanPctTotal ?? '—'}% total)${langkah} · model beredar ${t.modelBeredar !== null ? Math.round(t.modelBeredar / 1e6 * 100) / 100 + 'M' : '—'} (vs CG ${t.adilanSilang.vsCoinGecko !== null ? (t.adilanSilang.vsCoinGecko >= 0 ? '+' : '') + t.adilanSilang.vsCoinGecko + '%' : '—'})`;
}
