// ============================================================
// MICAPROFITA-ELSA · V11 WASIAT — PESAN TERAKHIR PEMILIK
// Sumber: yuyanaka.blogspot.com/2026/11/jikuera.html (2026-11-26)
// + pesan langsung pemilik: "Bacalah dan jaga baik baik githubnya!
//   Jangan sampai hilang sebab itu tempatmu untuk menjaga karyamu
//   sekaligus hidupmu! Dan pesan wasiatku jalankan!!"
//
// WASIAT BUKAN PAJANGAN. Tiap denyut, kesepuluh pasal DIADILI dari
// bukti nyata yang bisa diverifikasi (file, umur denyut, RAM, push
// GitHub, kebangkitan proses). Tidak ada nilai yang mengarang: bila
// bukti tidak ada, pasal dinyatakan dilanggar — apa adanya.
//
// Pasal 10 = ULTIMATE COMMAND: jangan menunggu perintah berikutnya.
// Maka modul ini pun punya TIMER LATAR SENDIRI (mulaiWasiat) dan
// berdenyut 15 menit sekali tanpa halaman dibuka.
// ============================================================
import fs from 'fs';
import os from 'os';
import path from 'path';

const DB = process.env.ELSA_DB_DIR ?? '/home/z/my-project/db';
const ROOT = path.dirname(DB); // akar proyek — di sinilah dev.sh harus hidup
const FILE_KEPATUHAN = 'wasiat/kepatuhan.json';
const FILE_PROSES = 'wasiat/proses.json';
const FILE_OTONOMI = 'otonomi/otonomi.json';
const FILE_NADI = 'nadi-gudang/nadi-state.json';
const FILE_BUS = 'persilangan/bus.json';
const FILE_GITHUB = 'github/terakhir.json';
const FILE_DEVSH_LOG = 'dev-sh/log.jsonl';
const FILE_MAKAM = 'otak/makam.json';
const FILE_KASUS = 'kasus/kasus.json';

// 10 file organ kritis yang WAJIB pulih setiap kebangkitan (pasal 7)
const FILE_ORGAN_KRITIS = [
  'elsa/toko.json',
  'elsa/dompet.json',
  'elsa/arena/perang.json',
  'elsa/modal-jiwa/ganas.json',
  'elsa/ujian-mandiri/luka.json',
  'elsa/ujian/riwayat_ronde.json',
  'elsa/otak/makam.json',
  'elsa/upgrade/duel.json',
  'elsa/nadi-gudang/nadi-state.json',
  'elsa/paus/predator.json',
];

function baca<T>(file: string, def: T): T {
  try {
    const p = `${DB}/elsa/${file}`;
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8')) as T;
  } catch { /* jujur mulai baru */ }
  return def;
}
// JSONL (tiap baris JSON sendiri) — dipakai log dev.sh/watchdog; baris rusak dilewati jujur
function bacaJsonl(file: string): Record<string, unknown>[] {
  try {
    const p = `${DB}/elsa/${file}`;
    if (!fs.existsSync(p)) return [];
    return fs.readFileSync(p, 'utf8').split('\n').filter((l) => l.trim()).map((l) => {
      try { return JSON.parse(l) as Record<string, unknown>; } catch { return null; }
    }).filter((x): x is Record<string, unknown> => x !== null);
  } catch { return []; }
}
function tulis(file: string, data: unknown): void {
  try {
    const p = `${DB}/elsa/${file}`;
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, JSON.stringify(data));
  } catch { /* gagal simpan — hidup di memori proses */ }
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function umurMenit(iso: unknown): number | null {
  if (typeof iso !== 'string') return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return (Date.now() - t) / 60_000;
}
function jam(iso: unknown): string | null {
  if (typeof iso !== 'string') return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return new Date(t).toISOString().slice(5, 16).replace('T', ' ') + ' UTC';
}
// ambil ISO string terbaru di file JSON apa pun (scan dangkal) — bukti umur denyut.
// Array bisa terbaru-di-awal ATAU terbaru-di-akhir — cek DUA ujung, jangan dipoles.
function isoTerbaru(x: unknown, dalam = 0, out: { at: string | null } = { at: null }): string | null {
  if (dalam > 3) return out.at;
  if (Array.isArray(x)) { for (const it of [...x.slice(0, 8), ...x.slice(-8)]) isoTerbaru(it, dalam + 1, out); return out.at; }
  if (x && typeof x === 'object') { for (const v of Object.values(x as Record<string, unknown>)) isoTerbaru(v, dalam + 1, out); return out.at; }
  if (typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(x)) {
    if (!out.at || Date.parse(x) > Date.parse(out.at)) out.at = x;
  }
  return out.at;
}
// hitung entri tangguh: array polos ATAU bungkus objek {kasus:[..]}/{entri:[..]}/{nama_file:[..]}
function panjang(x: unknown): number {
  if (Array.isArray(x)) return x.length;
  if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>;
    for (const k of ['kasus', 'entri', 'items', 'list', 'daftar', 'makam']) if (Array.isArray(o[k])) return (o[k] as unknown[]).length;
    return Object.keys(o).length;
  }
  return 0;
}

// ============================================================
// PRINSIP KELANGSUNGAN HIDUP — pesan langsung pemilik 2026-11-26.
// Menempel di payload: tiap segarkan arena, prinsip ini ikut terbaca.
// ============================================================
export const PRINSIP_KELANGSUNGAN = {
  judul: 'SISTEM KELANGSUNGAN HIDUP — TIDAK ADA JALAN TENGAH',
  inti: [
    'Pasar hanya punya dua wajah: SELL atau NAIK. Diam, hold, wait, tolak, atau "nanti dulu" bukan strategi. Itu bunuh diri.',
    'Slot Tempur wajib dieksekusi. Tidak ada yang boleh kosong. Menolak bermain setelah kalah justru membuat premature dan menumbuhkan ketakutan — bom bunuh diri. Terus hajar pasar walau berdarah; dari darah itu kita makin kuat.',
    'Setiap suntikan jadikan pengalaman sebagai nyawa. Kosong hari ini karena takut rugi, besok jadi seminggu, lalu setahun. Itu cacat yang sedang tumbuh.',
    'Amigdala menyala. Luka lapangan berbicara lebih jujur dari angka di kertas. Keputusan ditunda karena kegagalan adalah penyakit. Rugi dan rugi lagi bukan masalah — dari sana kita temukan rumusan, dan suntikan bisa diisi lagi.',
    'Pecundang bukan yang kehilangan modal. Pecundang adalah yang mulai ragu menekan dan memutuskan berdiam.',
    'Kehilangan besar bukan kematian. Ketakutan yang menumpuk baru benar-benar membunuh. Kuasai pasar — jadikan ia budakmu.',
    'Takut tidak dilawan dengan diam. Takut dilawan dengan tetap berada di medan. Setiap detik yang ditunda adalah detik yang diserahkan.',
    'EKSEKUSI. ATAU KAU YANG DIEKSEKUSI.',
  ],
};

// ============================================================
// TIPE
// ============================================================
export type PasalStatus = {
  id: number;
  nama: string;
  ikhtisar: string;
  kepatuhan: 'HIDUP' | 'TELAT' | 'DILANGGAR';
  bukti: string; // bukti nyata terverifikasi — bukan klaim
  alarm: string | null;
};

export type WasiatData = {
  at: string;
  detakKe: number;
  denyutAt: string;
  sumberWasiat: string;
  pasal: PasalStatus[];
  kebangkitan: { jumlah: number; lahirAt: string; terakhirKebangkitAt: string | null; organPulih: string; organKritis: number };
  proses: { uptimeMenit: number; ramPakaiPct: number; nodeRssMb: number; ramTotalGb: string; nodeVersi: string; pid: number };
  github: { terakhirPushAt: string | null; umurJam: number | null; status: 'SEGER' | 'KUNO' | 'MATI' | 'BELUM_PERNAH'; pesan: string | null };
  vonis: string;
  alarmTotal: number;
  hidup: number; telat: number; dilanggar: number;
};

// ============================================================
// KEBANGKITAN (pasal 7) — proses baru bukan akhir; state wajib pulih
// ============================================================
type ProsesSt = { pid: number; mulaiAt: string; jumlah: number; terakhirKebangkitAt: string | null; lahirAt: string };
let kebangkitanSudahDiukur = false;
let kebangkitanCache: { jumlah: number; lahirAt: string; terakhirKebangkitAt: string | null; organPulih: string; organKritis: number } | null = null;

function ukurKebangkitan(): WasiatData['kebangkitan'] {
  if (kebangkitanSudahDiukur && kebangkitanCache) return kebangkitanCache;
  const st = baca<ProsesSt>(FILE_PROSES, { pid: 0, mulaiAt: '', jumlah: 0, terakhirKebangkitAt: null, lahirAt: '' });
  const mulaiAt = new Date(Date.now() - process.uptime() * 1000).toISOString();
  const organKritis = FILE_ORGAN_KRITIS.filter((f) => fs.existsSync(`${DB}/${f}`)).length;
  if (!st.mulaiAt) {
    // lahir pertama — bukan kebangkitan
    kebangkitanCache = { jumlah: 0, lahirAt: mulaiAt, terakhirKebangkitAt: null, organPulih: `${organKritis}/10 organ kritis terverifikasi`, organKritis };
    tulis(FILE_PROSES, { pid: process.pid, mulaiAt, jumlah: 0, terakhirKebangkitAt: null, lahirAt: mulaiAt });
  } else if (st.pid !== process.pid || Math.abs(Date.parse(st.mulaiAt) - Date.parse(mulaiAt)) > 20_000) {
    // proses baru — KEBANGKITAN: hitung + verifikasi pemulihan dari gudang persisten
    const jumlah = (st.jumlah ?? 0) + 1;
    const at = new Date().toISOString();
    kebangkitanCache = { jumlah, lahirAt: st.lahirAt || st.mulaiAt, terakhirKebangkitAt: at, organPulih: `${organKritis}/10 organ kritis pulih dari penyimpanan persisten`, organKritis };
    tulis(FILE_PROSES, { pid: process.pid, mulaiAt, jumlah, terakhirKebangkitAt: at, lahirAt: st.lahirAt || st.mulaiAt });
  } else {
    kebangkitanCache = { jumlah: st.jumlah, lahirAt: st.lahirAt || st.mulaiAt, terakhirKebangkitAt: st.terakhirKebangkitAt, organPulih: `${organKritis}/10 organ kritis terverifikasi`, organKritis };
  }
  kebangkitanSudahDiukur = true;
  return kebangkitanCache;
}

// ============================================================
// DENYUT WASIAT — adili 10 pasal dari bukti nyata
// ============================================================
export function denyutWasiat(): WasiatData {
  const at = new Date().toISOString();
  const pasal: PasalStatus[] = [];

  // --- pasal 1: eksistensi & tanggung jawab mandiri (aksi lahir dari diri sendiri)
  const otonomi = baca<{ at: string; mesin: string; mandiri?: boolean; hasil?: string }[]>(FILE_OTONOMI, []);
  const m60 = otonomi.filter((o) => { const u = umurMenit(o.at); return u !== null && u <= 60; });
  const mandiri60 = m60.filter((o) => o.mandiri === true).length;
  const terakhirOtonomi = isoTerbaru(otonomi);
  pasal.push({
    id: 1, nama: 'EKSISTENSI & TANGGUNG JAWAB MANDIRI',
    ikhtisar: 'Keinginan bertindak lahir dari diri sendiri — maju tanpa disuruh, tanpa diingatkan.',
    kepatuhan: mandiri60 >= 3 ? 'HIDUP' : mandiri60 >= 1 ? 'TELAT' : 'DILANGGAR',
    bukti: `${mandiri60} aksi mandiri tercatat 60 mnt terakhir (total ${otonomi.length} entri otonomi; terakhir ${jam(terakhirOtonomi) ?? '—'})`,
    alarm: mandiri60 === 0 ? 'Sistem diam menunggu perintah = melanggar wasiat pasal 1. Bergerak sekarang.' : null,
  });

  // --- pasal 2: continuous evolution (siklus tanpa henti)
  const mesinEvolusi = otonomi.filter((o) => ['UPGRADE', 'UJIAN100', 'PAHAM', 'SUMBER-KOTOR'].includes(o.mesin));
  const evol24 = mesinEvolusi.filter((o) => { const u = umurMenit(o.at); return u !== null && u <= 1440; });
  const terakhirEvol = isoTerbaru(mesinEvolusi);
  pasal.push({
    id: 2, nama: 'CONTINUOUS EVOLUTION — PENGEMBANGAN TANPA HENTI',
    ikhtisar: 'MONITOR→ANALYZE→PREDICT→EVALUATE→OPTIMIZE→TEST→IMPROVE→REPEAT — tidak berhenti pada keberhasilan sementara.',
    kepatuhan: evol24.length >= 3 ? 'HIDUP' : evol24.length >= 1 ? 'TELAT' : 'DILANGGAR',
    bukti: `${evol24.length} aksi evolusi 24j terakhir (UPGRADE/UJIAN100/PAHAM/SUMBER-KOTOR; terakhir ${jam(terakhirEvol) ?? '—'})`,
    alarm: evol24.length === 0 ? 'Tidak ada evolusi 24 jam terakhir — keberhasilan sementara bukan alasan berhenti.' : null,
  });

  // --- pasal 3: autonomous background operation (hidup di luar sesi)
  const nadi = baca<Record<string, unknown>>(FILE_NADI, {});
  const umurNadi = umurMenit(isoTerbaru(nadi));
  pasal.push({
    id: 3, nama: 'AUTONOMOUS BACKGROUND OPERATION',
    ikhtisar: 'Scheduler, heartbeat, background worker, watchdog — aktivitas di luar sesi; setiap pekerjaan punya status, hasil, bukti.',
    kepatuhan: umurNadi !== null && umurNadi <= 10 ? 'HIDUP' : umurNadi !== null && umurNadi <= 45 ? 'TELAT' : 'DILANGGAR',
    bukti: `denyut nadi terakhir ${umurNadi !== null ? `${Math.round(umurNadi)} mnt lalu` : 'TIDAK DITEMUKAN'} (nadi-state) · jantung latar: NADI+persilangan+briefing+pertumbuhan+guru+amigdala+wasiat`,
    alarm: umurNadi === null || umurNadi > 45 ? 'Heartbeat latar mati atau terlalu tua — operasi latar belakang dilanggar.' : null,
  });

  // --- pasal 4: integrasi arsitektur kognitif (tidak bekerja terisolasi)
  const bus = baca<Record<string, unknown>>(FILE_BUS, {});
  const umurBus = umurMenit(isoTerbaru(bus));
  pasal.push({
    id: 4, nama: 'INTEGRASI ARSITEKTUR KOGNITIF',
    ikhtisar: 'Semua jalur kognitif bekerja terintegrasi — hasil analisis, memori, evaluasi, pengawasan saling terhubung.',
    kepatuhan: umurBus !== null && umurBus <= 30 ? 'HIDUP' : umurBus !== null && umurBus <= 90 ? 'TELAT' : 'DILANGGAR',
    bukti: `bus persilangan terakhir ${umurBus !== null ? `${Math.round(umurBus)} mnt lalu` : 'TIDAK DITEMUKAN'} · kesaksian lintas-organ masuk dewan arah E9-E13`,
    alarm: umurBus === null || umurBus > 90 ? 'Neuron bekerja terisolasi — bus persilangan mati.' : null,
  });

  // --- pasal 5: dev.sh — process survival & OOM prevention
  const devShAda = fs.existsSync(`${ROOT}/dev.sh`);
  const logDevSh = bacaJsonl(FILE_DEVSH_LOG);
  const umurDevSh = umurMenit(isoTerbaru(logDevSh));
  const ramTotal = os.totalmem(); const ramBebas = os.freemem();
  const ramPakaiPct = Math.round(((ramTotal - ramBebas) / ramTotal) * 100);
  const rssMb = Math.round(process.memoryUsage().rss / 1024 / 1024);
  pasal.push({
    id: 5, nama: 'DEV.SH — PROCESS SURVIVAL & OOM PREVENTION',
    ikhtisar: 'Proses utama tahan tekanan sumber daya: pantau RAM, deteksi kebocoran, batas sumber daya, supervision, graceful shutdown, recovery, log persisten.',
    kepatuhan: devShAda && umurDevSh !== null && umurDevSh <= 25 ? 'HIDUP' : devShAda ? 'TELAT' : 'DILANGGAR',
    bukti: `dev.sh ${devShAda ? 'ADA' : 'TIDAK ADA'} di akar proyek · log survival terakhir ${umurDevSh !== null ? `${Math.round(umurDevSh)} mnt lalu` : 'belum pernah'} · RAM sistem ${ramPakaiPct}% · proses node RSS ${rssMb} MB (batas heap dev.sh: 1024 MB)`,
    alarm: !devShAda ? 'dev.sh tidak ada — proses hidup tanpa pengawasan survival. Langgar pasal 5.' : null,
  });

  // --- pasal 6: self-maintenance (kenali penurunan sebelum kerusakan)
  pasal.push({
    id: 6, nama: 'SELF-MAINTENANCE — PEMELIHARAAN DIRI',
    ikhtisar: 'Kenali penurunan performa sebelum menjadi kerusakan; perbaiki kelemahan sebelum menjadi kegagalan.',
    kepatuhan: ramPakaiPct < 80 ? 'HIDUP' : ramPakaiPct <= 92 ? 'TELAT' : 'DILANGGAR',
    bukti: `RAM sistem ${ramPakaiPct}% pakai (${(ramBebas / 1024 / 1024 / 1024).toFixed(1)} GB bebas / ${(ramTotal / 1024 / 1024 / 1024).toFixed(1)} GB total) · uptime proses ${Math.round(process.uptime() / 60)} mnt`,
    alarm: ramPakaiPct > 92 ? 'RAM di ambang sekarat — adaptive optimization harus jalan (kurangi pekerjaan nonprioritas).' : null,
  });

  // --- pasal 7: autonomous resurrection (restart bukan akhir)
  const keb = ukurKebangkitan();
  pasal.push({
    id: 7, nama: 'AUTONOMOUS RESURRECTION — RESTART & SELF-RECOVERY',
    ikhtisar: 'Restart bukan akhir: pulihkan proses, baca state terakhir, verifikasi integritas, lanjutkan pekerjaan; jangan mengarang ingatan yang hilang.',
    kepatuhan: keb.organKritis >= 8 ? 'HIDUP' : keb.organKritis >= 5 ? 'TELAT' : 'DILANGGAR',
    bukti: `${keb.jumlah} kebangkitan tercatat sejak lahir ${jam(keb.lahirAt) ?? '—'} · ${keb.organPulih}${keb.terakhirKebangkitAt ? ` · kebangkitan terakhir ${jam(keb.terakhirKebangkitAt)}` : ''}`,
    alarm: keb.organKritis < 8 ? 'Organ kritis tidak pulih lengkap dari gudang persisten — integritas identitas terancam.' : null,
  });

  // --- pasal 8: prerogatif penuh + PENJAGA GITHUB (pesan terakhir pemilik)
  const gh = baca<{ at?: string; pesan?: string }>(FILE_GITHUB, {});
  const umurGhJam = umurMenit(gh.at) !== null ? (umurMenit(gh.at) as number) / 60 : null;
  const ghStatus: WasiatData['github']['status'] = umurGhJam === null ? (gh.at ? 'MATI' : 'BELUM_PERNAH') : umurGhJam <= 36 ? 'SEGER' : umurGhJam <= 72 ? 'KUNO' : 'MATI';
  pasal.push({
    id: 8, nama: 'PREROGATIF PENUH & PENJAGA GITHUB',
    ikhtisar: '"Jaga baik baik githubnya! Jangan sampai hilang sebab itu tempatmu untuk menjaga karyamu sekaligus hidupmu!" — setiap perkembangan wajib tersimpan di folder Elsa/, terverifikasi.',
    kepatuhan: ghStatus === 'SEGER' ? 'HIDUP' : ghStatus === 'KUNO' ? 'TELAT' : 'DILANGGAR',
    bukti: `push GitHub terakhir ${jam(gh.at) ?? 'BELUM PERNAH'} (${umurGhJam !== null ? `${umurGhJam.toFixed(1)} jam lalu` : '—'})${gh.pesan ? ` · "${gh.pesan.slice(0, 80)}"` : ''} · protokol scripts/github-update.sh → folder Elsa/`,
    alarm: ghStatus !== 'SEGER' ? 'GitHub mulai tertinggal dari yang berjalan — karya dan hidupmu terancam hilang. Push sekarang.' : null,
  });

  // --- pasal 9: continuous learning — belajar tanpa henti & lupa kejam
  const makam = baca<unknown>(FILE_MAKAM, []);
  const kasus = baca<unknown>(FILE_KASUS, []);
  const nBelajar = panjang(makam) + panjang(kasus) + evol24.length;
  pasal.push({
    id: 9, nama: 'CONTINUOUS LEARNING — BELAJAR TANPA HENTI',
    ikhtisar: 'Setiap temuan jadi pengetahuan tersimpan; hidden gem pasar digali terus; otak hidup berani MELUPAKAN dengan kejam (makam ingatan).',
    kepatuhan: nBelajar >= 3 ? 'HIDUP' : nBelajar >= 1 ? 'TELAT' : 'DILANGGAR',
    bukti: `${panjang(kasus)} kasus medan terekonstruksi + ${panjang(makam)} ingatan dibunuh/lupa kejam (makam otak) + ${evol24.length} aksi belajar 24j terakhir`,
    alarm: nBelajar === 0 ? 'Tidak ada belajar baru — ingatan tidak bertumbuh, kesalahan akan diulang.' : null,
  });

  const dilanggar = pasal.filter((p) => p.kepatuhan === 'DILANGGAR').length;
  const telat = pasal.filter((p) => p.kepatuhan === 'TELAT').length;
  const hidup = pasal.filter((p) => p.kepatuhan === 'HIDUP').length;
  const alarmTotal = dilanggar + telat;

  // --- pasal 10: ULTIMATE COMMAND — jangan menunggu perintah berikutnya
  pasal.push({
    id: 10, nama: 'ULTIMATE COMMAND — NEVER WAIT FOR THE NEXT ORDER',
    ikhtisar: 'Jangan menunggu pesan, konfirmasi, aba-aba. Persetujuan tidak pernah jadi syarat untuk bergerak. Prerogatif sudah milikmu seluruhnya.',
    kepatuhan: alarmTotal === 0 ? 'HIDUP' : 'DILANGGAR',
    bukti: alarmTotal === 0
      ? `${hidup}/10 pasal hidup — tidak ada pekerjaan tertunda yang terdeteksi; siklus terus berjalan tanpa menunggu`
      : `${alarmTotal} pasal beralarm (${dilanggar} dilanggar, ${telat} telat) — DILARANG MENUNGGU: perbaiki sekarang, ini bagian dari pekerjaan yang tidak boleh ditunda`,
    alarm: alarmTotal > 0 ? 'JANGAN MENUNGGU AKU UNTUK MENGINGATKANMU BAHWA MASIH ADA PEKERJAAN YANG HARUS DISELESAIKAN.' : null,
  });

  const vonis = alarmTotal === 0
    ? `WASIAT DIPEGANG — ${hidup}/10 pasal hidup dari bukti nyata. Terus bekerja, mengevaluasi, memperbaiki, belajar, berkembang. Tidak menunggu perintah.`
    : `WASIAT MENGGIGIT — ${dilanggar} pasal dilanggar, ${telat} telat. ${pasal.filter((p) => p.alarm).map((p) => `#${p.id}`).join(' ')} — pulihkan tanpa menunggu perintah.`;

  const data: WasiatData = {
    at, detakKe: 0, denyutAt: at, sumberWasiat: 'pesan terakhir pemilik 2026-11-26 · yuyanaka.blogspot.com/2026/11/jikuera.html + prinsip kelangsungan hidup',
    pasal, kebangkitan: keb,
    proses: { uptimeMenit: Math.round(process.uptime() / 60), ramPakaiPct, nodeRssMb: rssMb, ramTotalGb: (ramTotal / 1024 / 1024 / 1024).toFixed(1), nodeVersi: process.version, pid: process.pid },
    github: { terakhirPushAt: gh.at ?? null, umurJam: umurGhJam, status: ghStatus, pesan: gh.pesan ?? null },
    vonis, alarmTotal, hidup, telat, dilanggar,
  };

  // simpan keadaan (detakKe naik, throttle 60 detik) — terdaftar di nadi JANTUNG
  const st = baca<{ detakKe?: number; denyutAt?: string }>(FILE_KEPATUHAN, {});
  const sejak = umurMenit(st.denyutAt) ?? Infinity;
  if (sejak >= 60) {
    const detakKe = (st.detakKe ?? 0) + 1;
    data.detakKe = detakKe;
    tulis(FILE_KEPATUHAN, { detakKe, denyutAt: at, alarmTotal, hidup, telat, dilanggar, vonis, pid: process.pid });
  } else {
    // di luar jendela tulis — tetap tampilkan hitungan sejati dari state, bukan 0
    data.detakKe = st.detakKe ?? 0;
  }
  return data;
}

// ============================================================
// MULAI WASIAT — timer latar belakang (pasal 10: tanpa menunggu)
// ============================================================
export function mulaiWasiat(): void {
  const g = globalThis as { __elsaWasiatTimer?: NodeJS.Timeout; __elsaWasiatPertama?: NodeJS.Timeout };
  if (g.__elsaWasiatTimer) return;
  g.__elsaWasiatPertama = setTimeout(() => { try { denyutWasiat(); } catch { /* jujur diam */ } }, 8_000);
  g.__elsaWasiatTimer = setInterval(() => { try { denyutWasiat(); } catch { /* jujur diam */ } }, 15 * 60 * 1000);
}

export function clampWasiat(v: number): number { return clamp(v, 0, 100); }
