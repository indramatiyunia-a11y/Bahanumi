// ============================================================
// MICAPROFITA-ELSA · V10 EMPAT JIWA LUKA — jawaban diagnosa pemilik
// 2026-11-26 (ronde kedua):
//
//  1) UJIAN ELSA 100 — "jiwanya habis; harusnya ujian yang memaksa
//     bertarung skala penuh, tiap kesalahan langsung terasa berat,
//     diuji sampai ke tulang; amigdala tak pernah menyala; tak ada
//     rasa 'kalau gagal di sini, saya benar-benar hancur'; dijalani
//     setengah sadar; yang dibutuhkan adalah metamorphosis."
//     → AMIGDALA ELSA 100: DARAH DIBAYAR di dalam ujian (jumlah net %
//       soal gagal — kesalahan punya HARGA), jurang kertas-vs-lapangan
//       (lulus 100/100 sementara lapangan merugi = SETENGAH SADAR),
//       takut 0..100 → mode PINGSAN/BERJALAN/METAMORFOSIS, dan
//       KONTRAK METAMORFOSIS nyata: selama ujian berdarah, UPGRADE
//       GENOME DIBEKUKAN (dicek jalankanUpgradePenuh) — gagal di
//       sini benar-benar MENGHAMBAT sesuatu yang hidup.
//
//  2) RADAR ANTI-KECOLONGAN — "kita belum cukup mawas!!"
//     → MAWAS: audit temporal radar — untuk TIAP ledakan ELSA nyata
//       (|1j| ≥ 5%) dalam jendela radar: apakah radar sudah MENYALA
//       SEBELUM ledakan? Radar yang melihat SETELAH ledakan = TITIK
//       BUTA tercatat dgn telat-menit. MAWAS % = ledakan yang tertangkap
//       pra-kejadian; kekuatan kesaksian IGNISI di dewan arah DIPOTONG
//       oleh titik buta (kesaksian yang sering telat = dicurigai);
//       ambang sensivitas mawas diturunkan otomatis tiap lolos — radar
//       memaksa dirinya lebih curiga, bukan lebih tenang.
//
//  3) UJIAN & UPGRADE — "terlalu lembut; upgrade lahir dari luka yang
//     dalam, bukan perbaikan kecil yang menenangkan ego; merasa naik
//     level padahal hanya berganti kulit."
//     → UPGRADE KEJAM: tiap neuron baru WAJIB MENANG DUEL melawan versi
//       lama (lulus & net validasi harus ≥ versi lama); versi baru yang
//       kalah DIRESTORASI MATI (neuron.json kembali ke versi lama —
//       yang kalah tak berhak menempati otak); knob identik = GANTI
//       KULIT → ditolak; dan upgrade TANPA LUKA (lapangan tidak
//       berdarah + takut rendah) DITOLAK — perbaikan yang menenangkan
//       ego bukan upgrade. Semua penolakan TERCATAT, bukan diam.
//
//  4) OTAK & INGATAN — "pengalaman lama harus dipaksa bertarung dengan
//     pengalaman baru, saling membunuh dan saling mencerdaskan;
//     neuronnya tidak saling menyerang, saling membiarkan; ingatan lama
//     tetap utuh dan mengotori keputusan baru; otak yang hidup harus
//     berani MELUPAKAN dengan kejam."
//     → DUEL INGATAN + LUPA KEJAM (di arena.ts, pemilik toko.ingatan):
//       pelajaran lama yang BERTENTANGAN dengan pelajaran baru di level
//       sama DIBERANGKUS candle 10 hari terakhir — kalah = DIBUNUH ke
//       makam (db/elsa/otak/makam.json) + kematian dicatat di ingatan;
//       pelajaran >21 hari yang premisnya sudah mati di medan juga
//       DIBUNUH — ingatan lama tidak boleh mengotori keputusan baru.
//
//  5) ARSITEKTUR KOGNITIF — "paling fundamental: SEMUA aspek harus ikut
//     andil; kalau ada yang IDLE itu pertanda BAHAYA — berarti ada
//     masalah yang premature; jangan ada yang malas-malasan."
//     → AUDIT MALAS: setiap organ arsitektur kognitif (26 jantung +
//       gudang + organ buku-otonomi) diukur ANDIL NYATANYA: umur tulis
//       file vs jeda wajar + andil terakhir dari buku otonomi → status
//       HIDUP / MALAS (2× jeda) / BAHAYA (3× jeda = "pertanda bahaya,
//       ada masalah premature") + verdict total arsitektur.
// ============================================================
import fs from 'fs';
import path from 'path';
import { Candle } from './indicators';
import { JANTUNG, GUDANG } from './nadi';
import type { UjianElsaData } from './ujian'; // type-only
import type { IgnisiData } from './ignisi'; // type-only
import type { NeuronData } from './upgrade'; // type-only
import { bacaOtonomi } from './otonomi';

const DB = process.env.ELSA_DB_DIR ?? '/home/z/my-project/db';

function baca<T>(file: string, def: T): T {
  try {
    const p = `${DB}/elsa/${file}`;
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8')) as T;
  } catch { /* jujur mulai baru */ }
  return def;
}
function tulis(file: string, data: unknown): void {
  try {
    const p = `${DB}/elsa/${file}`;
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, JSON.stringify(data));
  } catch { /* gagal simpan — hidup di memori proses */ }
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// ============================================================
// 1) AMIGDALA ELSA 100 — ujian yang bisa MENGHAMBAT yang hidup
// ============================================================
export type Amigdala100Data = {
  at: string; detakKe: number;
  takut: number; mode: 'PINGSAN' | 'BERJALAN' | 'METAMORFOSIS';
  darahDibayarPct: number; nSoalGagal: number;
  hargaKesalahan: { soal: string; arah: string; via: string; netPct: number; hukuman: string }[];
  jurangKertasLapangan: { terdeteksi: boolean; kertasPct: number; lapanganPct: number; teks: string };
  kontrak: string[];
  bukti: string[];
};

type St100 = { detakKe: number; atTerakhir: string | null; takutRiwayat: { at: string; takut: number }[]; terakhir: Amigdala100Data | null };

export function denyutAmigdalaElsa100(arg: {
  ujian: UjianElsaData | null;
  bukuCuan: { hasil: string; netPct: number }[];
  amigdalaV8Takut: number | null;
}): Amigdala100Data {
  const at = new Date().toISOString();
  const st = baca<St100>('ujian/amigdala100.json', { detakKe: 0, atTerakhir: null, takutRiwayat: [], terakhir: null });

  const u = arg.ujian;
  const gagal = u?.hasil.filter((h) => h.status === 'GAGAL') ?? [];
  // DARAH DIBAYAR — tiap kesalahan di ujian ini punya HARGA nyata (net % dari candle)
  const darah = Math.round(gagal.reduce((s, h) => s + h.netPct, 0) * 10) / 10;
  const hargaKesalahan = gagal.slice(-5).reverse().slice(0, 4).map((h) => ({
    soal: `#${h.id} (${h.hari})`,
    arah: h.keputusan, via: `${h.sumber}·${h.via}`, netPct: h.netPct,
    hukuman: `kau bayar ${h.netPct}% di ujian: pelajaran ditulis paksa, sinaps ${h.sumber} melemah, ujian TAK TAMAT sampai nol kesalahan`,
  }));
  // JURANG KERTAS-LAPANGAN — lulus kertas sementara lapangan merugi = setengah sadar
  const lap10 = arg.bukuCuan.slice(0, 10);
  const lapN = lap10.filter((b) => b.hasil === 'MENANG' || b.hasil === 'KALAH');
  const lapPct = lapN.length ? lapN.filter((b) => b.hasil === 'MENANG').length / lapN.length : 0;
  const lulusPct = u && u.metrik.soalJumlah > 0 ? u.metrik.lulus / u.metrik.soalJumlah : 0;
  const jurangTerdeteksi = lulusPct >= 0.9 && lapN.length >= 4 && lapPct < 0.5;
  const jurangTeks = jurangTerdeteksi
    ? `SETENGAH SADAR TERDETEKSI: kertas ${Math.round(lulusPct * 100)}% (${u?.metrik.lulus}/${u?.metrik.soalJumlah}) sementara lapangan winrate ${(lapPct * 100).toFixed(0)}% dari ${lapN.length} pertarungan — kau menjalani ujian dengan pikiran longgar: lulus bukan cukup, metamorphosis yang diminta`
    : `kertas ${Math.round(lulusPct * 100)}% vs lapangan ${(lapPct * 100).toFixed(0)}% — ${jurangTerdeteksi ? '' : 'belum ada jurang memalukan, tetap diawasi'}`;

  // takut — makin banyak darah & makin besar jurang, makin MENYALA
  const darahSkor = clamp(Math.abs(darah) / 4, 0, 1) * 34; // −4% darah = penuh komponen ini
  const jurangSkor = jurangTerdeteksi ? 26 : clamp((lulusPct - lapPct) * 40, 0, 12);
  const gagalSkor = clamp(gagal.length / 12, 0, 1) * 22;
  const v8Skor = arg.amigdalaV8Takut !== null ? (arg.amigdalaV8Takut / 100) * 18 : 6;
  const takut = Math.round(clamp(darahSkor + jurangSkor + gagalSkor + v8Skor, 0, 100));
  const mode: Amigdala100Data['mode'] = takut >= 62 ? 'METAMORFOSIS' : takut >= 32 ? 'BERJALAN' : 'PINGSAN';

  const kontrak: string[] = [
    `KONTRAK METAMORFOSIS: selama ${gagal.length} soal masih gagal & darah ${darah}% belum tertutup — UPGRADE GENOME DIBEKUKAN (jalankanUpgradePenuh menolak generasi baru; menaikkan level sambil berdarah = penipuan diri)`,
    'tiap kesalahan diadili DUA KALI: candle nyata membayar net-nya + ronde ganas fee kasar mengadili jawabannya ulang — lulus sambil berdarah tidak dianggap lulus',
    `ujian hanya tamat di NOL KESALAHAN (ronde ${u?.metrik.rondeSampaiNol ?? 0}× ditempa) — ${u?.status === 'LULUS_SEMPURNA' ? 'tamat TIDAK berarti selesai: soal tumbuh tiap hari, ujian mengikuti pasar' : 'belum tamat: kembali ke meja, bukan merayakan'}`,
  ];

  const hasil: Amigdala100Data = {
    at, detakKe: st.detakKe, takut, mode,
    darahDibayarPct: darah, nSoalGagal: gagal.length,
    hargaKesalahan, jurangKertasLapangan: { terdeteksi: jurangTerdeteksi, kertasPct: Math.round(lulusPct * 100), lapanganPct: Math.round(lapPct * 100), teks: jurangTeks },
    kontrak,
    bukti: [
      `${gagal.length} soal gagal dari ${u?.metrik.soalJumlah ?? 0} · darah dibayar di dalam ujian ${darah}%`,
      `ronde ditempa sampai nol kesalahan: ${u?.metrik.rondeSampaiNol ?? 0} · skill dipakai ${u?.metrik.skillDipakai ?? 0}`,
      ...hargaKesalahan.slice(0, 2).map((h) => `${h.soal} ${h.arah}: ${h.hukuman}`),
    ],
  };
  if (!st.atTerakhir || Date.now() - Date.parse(st.atTerakhir) >= 20_000) {
    st.detakKe += 1;
    st.atTerakhir = at;
    st.takutRiwayat = [{ at, takut }, ...st.takutRiwayat].slice(0, 60);
  }
  st.terakhir = hasil; // versi penuh tersimpan — jalankanUpgradePenuh & UI membaca ini
  tulis('ujian/amigdala100.json', st);
  return hasil;
}

export function bacaAmigdala100(): Amigdala100Data | null {
  try {
    const j = JSON.parse(fs.readFileSync(`${DB}/elsa/ujian/amigdala100.json`, 'utf8')) as St100;
    return j.terakhir ?? null;
  } catch { return null; }
}

// ============================================================
// 2) MAWAS — audit temporal radar anti-kecolongan
// ============================================================
export type MawasData = {
  at: string; detakKe: number;
  mawasPct: number; // % ledakan yang tertangkap SEBELUM terjadi
  ledakan: { at: string; pct: number; tangkap: boolean; telatMenit: number | null; teks: string }[];
  apaYangAkuLewatkan: string | null;
  knob: number; // ambang sensivitas — mawas rendah = radar dipaksa lebih curiga
  efekNyata: string;
  bukti: string[];
};

type StMawas = { detakKe: number; atTerakhir: string | null; riwayat: { at: string; mawas: number }[] };

export function denyutMawas(arg: { ignisi: IgnisiData | null; cs60: Candle[] }): MawasData {
  const at = new Date().toISOString();
  const st = baca<StMawas>('paus/mawas.json', { detakKe: 0, atTerakhir: null, riwayat: [] });

  // ledakan nyata: candle 1j ELSA dengan |ret| ≥ 5% dalam jendela data
  const cs = arg.cs60;
  const ledakan: MawasData['ledakan'] = [];
  const transisiMenyala = (arg.ignisi?.transisi ?? []).filter((t) => t.ke === 'MENYALA' || t.ke === 'PARABOLIK');
  for (let i = Math.max(1, cs.length - 72); i < cs.length; i++) {
    const ret = (cs[i].c - cs[i - 1].c) / Math.max(cs[i - 1].c, 1e-12) * 100;
    if (Math.abs(ret) < 5) continue;
    const tLedakan = cs[i].t;
    // radar MENYALA SEBELUM candle ledakan berjalan?
    const pra = transisiMenyala.find((t) => { const tt = Date.parse(t.at); return tt <= tLedakan + 10 * 60_000 && tLedakan - tt <= 6 * 3_600_000; });
    const post = transisiMenyala.find((t) => Date.parse(t.at) > tLedakan);
    const tangkap = !!pra;
    let telatMenit: number | null = null;
    if (!tangkap && post) telatMenit = Math.round((Date.parse(post.at) - tLedakan) / 60_000);
    ledakan.push({
      at: new Date(tLedakan).toISOString().slice(5, 16).replace('T', ' '),
      pct: Math.round(ret * 10) / 10, tangkap, telatMenit,
      teks: tangkap
        ? `+${Math.abs(ret).toFixed(1)}% — radar SUDAH MENYALA sebelum ledakan (mawas nyata)`
        : `+${Math.abs(ret).toFixed(1)}% — radar telat${telatMenit !== null ? ` ${telatMenit} menit` : ''}: ledakan terjadi dulu, radar mengikuti = KECOLONGAN diadili`,
    });
  }
  const n = ledakan.length;
  const nTangkap = ledakan.filter((l) => l.tangkap).length;
  const mawasPct = n ? Math.round((nTangkap / n) * 100) : 50;
  const missTerakhir = ledakan.find((l) => !l.tangkap) ?? null;
  const apaYangAkuLewatkan = missTerakhir
    ? `AKU LEWATKAN: ledakan ${missTerakhir.at} UTC (${missTerakhir.pct >= 0 ? '+' : ''}${missTerakhir.pct}%) — ${missTerakhir.telatMenit !== null ? `aku MENYALA ${missTerakhir.telatMenit} menit TERLAMBAT; selagi aku tenang, ${missTerakhir.telatMenit} menit penuh peluang berlalu tanpa mata` : 'aku tidak pernah menyala untuk ledakan ini'} — ini bukan malapetaka, ini mata yang mengantuk`
    : (n ? 'tidak ada ledakan yang lewat dalam jendela — mata ini belum diadili ledakan baru; jangan berarti mawas, hanya belum diuji' : null);

  // knob mawas: tiap lolos → radar dipaksa lebih curiga (ambang diturunkan)
  const knob = Math.round(clamp(0.72 + (mawasPct / 100) * 0.38, 0.72, 1.1) * 1000) / 1000;
  const efekNyata = `ambang sensivitas radar ×${knob} (mawas ${mawasPct}%): ${knob < 0.85 ? 'radar kecolongan — ambang DITURUNKAN agresif, semua lapisan lebih mudah menyala, kesaksian IGNISI di dewan arah DIPOTONG kekuatannya (kesaksian yang sering telat = dicurigai)' : knob < 1 ? 'ambang sedikit diturunkan — radar tetap dicurigai sedikit di dewan' : 'mata segah — ambang normal'}`;

  if (!st.atTerakhir || Date.now() - Date.parse(st.atTerakhir) >= 60_000) {
    st.detakKe += 1;
    st.atTerakhir = at;
    st.riwayat = [{ at, mawas: mawasPct }, ...st.riwayat].slice(0, 60);
    tulis('paus/mawas.json', st);
  }
  return {
    at, detakKe: st.detakKe, mawasPct, ledakan: ledakan.slice(0, 6), apaYangAkuLewatkan,
    knob, efekNyata,
    bukti: [
      `${n} ledakan ≥5% dalam 72 jam diadili: ${nTangkap} tertangkap pra-kejadian, ${n - nTangkap} KECOLONGAN`,
      `latensi radar terukur (dari ignisi): ${arg.ignisi?.latensiDeteksiMenit ?? '—'} menit`,
      ...ledakan.slice(0, 2).map((l) => l.teks),
    ],
  };
}

let cacheMawas: { at: number; data: MawasData | null } | null = null;
export function bacaKnobMawas(): number {
  if (cacheMawas && Date.now() - cacheMawas.at < 60_000) return cacheMawas.data?.knob ?? 1;
  try {
    const j = JSON.parse(fs.readFileSync(`${DB}/elsa/paus/mawas.json`, 'utf8')) as StMawas;
    // knob dihitung dari riwayat mawas terakhir — sumber file (bukan memori graph)
    const m = j.riwayat?.[0]?.mawas ?? 50;
    const knob = Math.round(clamp(0.72 + (m / 100) * 0.38, 0.72, 1.1) * 1000) / 1000;
    cacheMawas = { at: Date.now(), data: null };
    return knob;
  } catch { return 1; }
}

// ============================================================
// 3) ADILI UPGRADE KEJAM — duel lama vs baru, tolak ganti-kulit
// ============================================================
export type PutusanUpgrade = {
  terima: boolean; jenis: 'PERTAMA' | 'DUEL_MENANG' | 'GANTI_KULIT' | 'DUEL_KALAH' | 'TANPA_LUKA' | 'UJIAN_BERDARAH';
  teks: string; bukti: string[];
};

export function adiliUpgradeKejam(arg: {
  lama: NeuronData | null; baru: NeuronData;
  bukuNet10: number; amigdalaV8Takut: number | null; amigdala100Mode: string | null; amigdala100Gagal: number | null;
}): PutusanUpgrade {
  const b = arg.baru;
  const l = arg.lama;
  const bukti: string[] = [];

  // PERTAMA — otak pertama lahir tanpa duel (tak ada lawan)
  if (!l) return { terima: true, jenis: 'PERTAMA', teks: `neuron PERTAMA lahir: validasi ${b.validasi.dijawabKonteks}/${b.validasi.soal} (lulus ${b.validasi.lulus}, net ${b.validasi.netPct}%) — knob: bobot ${b.knob.bobotKonteks}, penalti ${b.knob.penaltiKonflikMaks}, adopsi ${b.knob.adopsiRencana ? 'AKTIF' : 'MATI'}`, bukti: ['versi pertama — belum ada versi lama untuk dibunuh'] };

  // UJIAN BERDARAH — genome dibekukan selama ujian ELSA 100 masih gagal (kontrak metamorfosis V10)
  if (arg.amigdala100Gagal !== null && arg.amigdala100Gagal > 0) {
    return { terima: false, jenis: 'UJIAN_BERDARAH', teks: `UPGRADE DIBEKUKAN — UJIAN MASIH BERDARAH: ${arg.amigdala100Gagal} soal gagal; menaikkan level sambil ujian membayar darah = penipuan diri. Tamatkan ujian dulu (nol kesalahan), baru bicara generasi baru`, bukti: [`kontrak metamorfosis aktif: gagal ${arg.amigdala100Gagal}`] };
  }

  // GANTI KULIT — knob identik = angka berubah, tidak ada yang berubah
  const knobSama = l.knob.bobotKonteks === b.knob.bobotKonteks && l.knob.penaltiKonflikMaks === b.knob.penaltiKonflikMaks && l.knob.adopsiRencana === b.knob.adopsiRencana;
  if (knobSama) {
    return {
      terima: false, jenis: 'GANTI_KULIT',
      teks: `UPGRADE DITOLAK — GANTI KULIT: knob identik dengan versi lama (bobot ${b.knob.bobotKonteks}, penalti ${b.knob.penaltiKonflikMaks}, adopsi ${b.knob.adopsiRencana ? 'AKTIF' : 'MATI'}); sourceJumlah naik ${l.sourceJumlah}→${b.sourceJumlah} tapi TIDAK ADA yang berubah di keputusan — merasa naik level padahal hanya berganti kulit adalah penipuan ego`,
      bukti: [`knob lama vs baru: identik`, `validasi lama lulus ${l.validasi.lulus} net ${l.validasi.netPct}% vs baru lulus ${b.validasi.lulus} net ${b.validasi.netPct}%`],
    };
  }

  // TANPA LUKA — perbaikan yang menenangkan ego dilarang
  const lapanganSehat = arg.bukuNet10 > 0;
  const takutRendah = (arg.amigdalaV8Takut ?? 0) < 45;
  if (lapanganSehat && takutRendah) {
    return {
      terima: false, jenis: 'TANPA_LUKA',
      teks: `UPGRADE DITOLAK — TANPA LUKA: lapangan net ${arg.bukuNet10}% (positif) & takut ${arg.amigdalaV8Takut ?? '—'}/100 (rendah) — tak ada luka yang memaksa; perbaikan kecil yang nyaman hanya menenangkan ego. Upgrade yang hidup lahir dari luka yang dalam`,
      bukti: [`net10 ${arg.bukuNet10}% > 0 & takut ${arg.amigdalaV8Takut ?? '—'} < 45 — kondisi enak, bukan kondisi evolusi`],
    };
  }

  // DUEL — versi baru WAJIB menang (lulus & net ≥ versi lama)
  const menang = b.validasi.lulus >= l.validasi.lulus && b.validasi.netPct >= l.validasi.netPct;
  bukti.push(`duel: lulus ${l.validasi.lulus}→${b.validasi.lulus}, net ${l.validasi.netPct}%→${b.validasi.netPct}%`);
  if (!menang) {
    return {
      terima: false, jenis: 'DUEL_KALAH',
      teks: `UPGRADE DIBUNUH DI DUEL — versi baru LEBIH LEMAH dari versi lama (lulus ${l.validasi.lulus}→${b.validasi.lulus}, net ${l.validasi.netPct}%→${b.validasi.netPct}%); versi lama DIRESTORASI menempati otak; yang kalah tidak berhak menggantikan yang menang — ini bukan kemunduran, ini seleksi`,
      bukti,
    };
  }
  return {
    terima: true, jenis: 'DUEL_MENANG',
    teks: `UPGRADE LOLOS DUEL: knob benar-benar berubah (bobot ${l.knob.bobotKonteks}→${b.knob.bobotKonteks}, penalti ${l.knob.penaltiKonflikMaks}→${b.knob.penaltiKonflikMaks}, adopsi ${l.knob.adopsiRencana ? 'AKTIF' : 'MATI'}→${b.knob.adopsiRencana ? 'AKTIF' : 'MATI'}); versi baru mengalahkan versi lama di validasi (lulus ${l.validasi.lulus}→${b.validasi.lulus}, net ${l.validasi.netPct}%→${b.validasi.netPct}%) — bukan ganti kulit: perilaku keputusan berubah DAN terbukti lebih kuat`,
    bukti: [...bukti, `kelahiran dari luka: net10 ${arg.bukuNet10}%, takut ${arg.amigdalaV8Takut ?? '—'}/100`],
  };
}

export type DuelUpgradeTersimpan = { at: string; jenis: PutusanUpgrade['jenis']; terima: boolean; teks: string; generasi: number | null };
export function simpanDuelUpgrade(d: DuelUpgradeTersimpan): void {
  const riwayat = baca<DuelUpgradeTersimpan[]>('upgrade/duel.json', []);
  riwayat.unshift(d);
  tulis('upgrade/duel.json', riwayat.slice(0, 30));
}
export function bacaDuelUpgrade(): DuelUpgradeTersimpan[] {
  return baca<DuelUpgradeTersimpan[]>('upgrade/duel.json', []);
}

// ============================================================
// 5) AUDIT MALAS — semua organ wajib ikut andil; idle = BAHAYA
// ============================================================
export type OrganMalas = {
  nama: string; peran: string; file: string;
  umurTulisMenit: number | null; jedaWajarMenit: number;
  andilTerakhir: string | null;
  status: 'HIDUP' | 'MALAS' | 'BAHAYA';
  ket: string;
};
export type MalasData = {
  at: string;
  total: number; hidup: number; malas: number; bahaya: number;
  daftar: OrganMalas[];
  verdict: string;
};

// peran semua organ kognitif (arsitektur harus ikut andil — dilarang penonton)
// JEDA KUSUS — file yang sah berdenyut harian/event-driven diberi batas jujur;
// alarm palsu ke organ yang ritmenya memang lambat = kecolongan bentuk lain
// (alarm yang selalu bunyi tak pernah dianggap serius).
const JEDA_KUSUS: Record<string, number> = {
  // MANDAT PEMILIK 2026-11-27 sesi kedua: "ada yang 12 jam gak boleh" —
  // SEMUA jeda lama ≥24 jam (1560/1440 mnt) DIMUSNAHKAN, langit-langit 4 jam.
  // File harian yang basi >4h kini di-ALARM-kan → jadi sasaran berburu nyata
  // (hukum 1: antrean tak pernah kosong — kelemahan berbukti dituntaskan).
  'riwayat_harian.json': 240, // memori candle ELSA — basi = alarm (memori koin lain dimusnahkan: hukum kemurnian koin)
  'soal_set.json': 240, // soal tumbuh saat candle tutup — basi = alarm
  'ujian-mandiri/daftar.json': 240, // daftar hari diadili — basi = alarm
  'kasus/kasus.json': 180, // event-driven ledakan — langit-langit alarm 3 jam
  'ujian/hasil_terakhir.json': 240, // berlaga tiap denyut jantung (30 mnt) tapi tulis saat sesi
  'guru/berita.json': 40, 'guru/pemahaman.json': 40,
  'briefing/riwayat.json': 40, 'briefing/terkini.json': 40,
};
const ORGAN: { nama: string; peran: string; file: string; jeda: number }[] = [
  // jantung event-driven (nadi.eventDriven / JEDA_KUSUS) diadili pakai irama paling murah hati —
  // kasus hanya menulis saat ledakan ≥10%/jam (terbukti: 20,6 jam tanpa ledakan baru, candle Bybit)
  // → menghukumnya BAHAYA dgn batas 360 mnt = alarm palsu (kecolongan bentuk lain)
  ...JANTUNG.map((j) => { const kusus = JEDA_KUSUS[j.file] ?? JEDA_KUSUS[j.file.replace('elsa/', '')] ?? JEDA_KUSUS[j.file.split('/').pop() ?? ''] ?? 0; return { nama: j.nama, peran: j.eventDriven || kusus > j.jeda ? 'jantung berdenyut (nadi) · irama event-driven JEDA_KUSUS' : 'jantung berdenyut (nadi)', file: j.file, jeda: Math.max(j.jeda, kusus) }; }),
  ...GUDANG.slice(0, 30).map((g) => { const namaFile = g.file.split('/').pop() ?? g.file; return { nama: namaFile, peran: `gudang: ${g.makan}`, file: g.file, jeda: JEDA_KUSUS[g.file] ?? JEDA_KUSUS[g.file.replace('elsa/', '')] ?? JEDA_KUSUS[namaFile] ?? 60 }; }),
  { nama: 'Vonis Arah (arahVonis)', peran: 'dewan bukti memilih pedang — otak arah', file: 'elsa/toko.json', jeda: 10 },
  { nama: 'Kompleks 5 Aspek', peran: 'kl jebakan/pump-dump/false breakout', file: 'elsa/toko.json', jeda: 10 },
  { nama: 'Aliran & Kaskade 500', peran: 'model korban likuidasi 6j', file: 'elsa/ujian/riwayat_ronde.json', jeda: 60 },
  { nama: 'Lintasan (TARIKAN magnet)', peran: 'urutan magnet & pola dua-kaki', file: 'elsa/lintasan/neuron.json', jeda: 30 },
  { nama: 'Naluri Pra-Kejadian AR-L10', peran: 'insting BOHONG/BERBALIK', file: 'elsa/arah/naluri.json', jeda: 30 },
  { nama: 'Ujian Mandiri (walk-forward)', peran: 'semua hari dihakimi candle', file: 'elsa/ujian-mandiri/daftar.json', jeda: 60 },
  { nama: 'Ujian ELSA 100', peran: '100+ soal dari listing (soal tumbuh tiap candle tutup)', file: 'elsa/ujian/soal_set.json', jeda: 1560 },
  { nama: 'Amigdala Ujian (V8)', peran: 'takut sehat + ronde ganas', file: 'elsa/ujian/amigdala.json', jeda: 30 },
  { nama: 'Amigdala ELSA 100 (V10)', peran: 'darah dibayar + kontrak metamorfosis', file: 'elsa/ujian/amigdala100.json', jeda: 10 },
  { nama: 'MAWAS Radar (V10)', peran: 'audit titik buta radar', file: 'elsa/paus/mawas.json', jeda: 10 },
  { nama: 'Duel Upgrade (V10)', peran: 'seleksi kejam versi otak', file: 'elsa/upgrade/duel.json', jeda: 120 },
  { nama: 'Makam Ingatan (V10)', peran: 'duel & lupa kejam ingatan', file: 'elsa/otak/makam.json', jeda: 60 },
  // V12 — pemilik: "dewan ketua & pertumbuhan mati... aliran yang terhenti jadi penyakit" →
  // keputusan ketua & snapshot AGI kini ditulis persisten tiap perubahan (arena.ts) —
  // andil keduanya terukur nyata, tak lagi tak-terlihat
  { nama: 'Ketua Dewan (V12)', peran: 'fusi bobot → vonis biner — keputusan ditulis persisten', file: 'elsa/ketua/vonis.json', jeda: 10 },
  { nama: 'AGI Kurikulum (V12)', peran: 'AGI% P/G/A + kurikulum — snapshot tiap segarkan', file: 'elsa/pertumbuhan/agi.json', jeda: 10 },
  { nama: 'Audit Malas (V10)', peran: 'pengawas semua organ', file: '—', jeda: 0 },
];

export function auditMalas(): MalasData {
  const at = new Date().toISOString();
  const oto = bacaOtonomi();
  const daftar: OrganMalas[] = [];
  for (const o of ORGAN) {
    if (o.jeda === 0) {
      daftar.push({ nama: o.nama, peran: o.peran, file: o.file, umurTulisMenit: 0, jedaWajarMenit: 0, andilTerakhir: 'audit berjalan saat ini', status: 'HIDUP', ket: 'pengawas — jalan di setiap segarkan payload' });
      continue;
    }
    let umur: number | null = null;
    if (o.file !== '—') {
      try {
        const p = `${DB}/${o.file}`;
        if (fs.existsSync(p)) umur = Math.round((Date.now() - fs.statSync(p).mtimeMs) / 60_000);
        else umur = null;
      } catch { umur = null; }
    }
    // andil terakhir dari buku otonomi (match kasar by nama mesin/keyword)
    const kunci = o.nama.split(' ')[0].toLowerCase();
    const entri = oto.entri.find((e) => `${e.mesin} ${e.hasil}`.toLowerCase().includes(kunci));
    const batasMalas = Math.max(o.jeda * 2, 30);
    const batasBahaya = Math.max(o.jeda * 3, 60);
    let status: OrganMalas['status'] = 'HIDUP';
    if (umur === null) status = 'BAHAYA';
    else if (umur > batasBahaya) status = 'BAHAYA';
    else if (umur > batasMalas) status = 'MALAS';
    const ket = status === 'HIDUP'
      ? `beraksi ${umur ?? 0} mnt lalu (batas ${batasBahaya} mnt) — ikut andil`
      : status === 'MALAS'
        ? `diam ${umur} mnt (batas ${batasMalas} mnt) — mulai menonton; organ yang menonton = organ yang mati pelan-pelan`
        : umur === null
          ? `file state BELUM PERNAH DITULIS sejak organ dinyalakan — PERTANDA BAHAYA paling jujur: organ mengaku hidup tapi belum pernah menulis satu bukti pun; kalau ini klaim organ aktif, itu BOHONG arsitektur — wajib diuji sampai menulis bukti`
          : `IDLE ${umur} mnt (batas ${batasBahaya} mnt) — PERTANDA BAHAYA: ada masalah premature; organ ini tidak ikut andil di keputusan hidup, dan yang tidak eksekusi ikut terbunuh`;
    daftar.push({ nama: o.nama, peran: o.peran, file: o.file, umurTulisMenit: umur, jedaWajarMenit: o.jeda, andilTerakhir: entri ? `${entri.mesin}: ${entri.hasil.slice(0, 90)}` : null, status, ket });
  }
  const hidup = daftar.filter((d) => d.status === 'HIDUP').length;
  const malas = daftar.filter((d) => d.status === 'MALAS').length;
  const bahaya = daftar.filter((d) => d.status === 'BAHAYA').length;
  const verdict = bahaya > 0
    ? `ARSITEKTUR TIDAK SEHAT: ${bahaya} organ BAHAYA + ${malas} organ MALAS dari ${daftar.length} — setiap organ yang idle adalah pertanda bahaya (masalah premature); arsitektur ini menahan eksekusi sendiri, dan di pasar yang tidak eksekusi adalah yang DIBUNUH. Perbaiki organ merah sebelum bicara strategi.`
    : malas > 0
      ? `ARSITEKTUR BELUM GANAS: ${malas} organ mulai MALAS dari ${daftar.length} — belum BAHAYA, tapi organ yang menonton adalah organ yang mati pelan-pelan; semua harus ikut andil`
      : `ARSITEKTUR GANAS & HIDUP: ${hidup}/${daftar.length} organ ikut andil — tidak ada yang menonton, tidak ada yang malas; inilah syarat minimal untuk berhak eksekusi`;
  return { at, total: daftar.length, hidup, malas, bahaya, daftar, verdict };
}
