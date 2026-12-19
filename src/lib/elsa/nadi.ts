// ============================================================
// MICAPROFITA-ELSA · NADI & GUDANG HIDUP — tab yang dulu MAYAT.
// (keluhan pemilik, 2026-11-26): "pertumbuhan, nadi gudang, briefing
//  guru mereka gak miliki neuron sehingga amigdala mereka mati!"
// Dulu tab "Nadi & Gudang" hanya tiga kartu teks statis ("ledger,
// buku cuan, events… persisten di db/elsa") — tidak satu pun angka
// berubah, tidak satu pun jantung dipantau. Kini organ ini MENGGALI
// SELURUH GUDANG tiap 5 menit:
//   1) JANTUNG DIPANTAU — semua jantung dibaca state file-nya: detak ke
//      berapa, kapan terakhir, umur denyut. Jantung yang telat melewati
//      batas toleransinya di-ALARM-kan "AMIGDALA TIDUR".
//   2) GUDANG DIGALI — inventaris file nyata db/elsa + db.
//   3) DENYUT NADI — tiap galinya dicatat (diary) + otonomi; guru
//      menerima alarm kalau ada jantung mati.
// V8 — TIGA INDRA BARU (keluhan pemilik 2026-11-26: "nadi & gudang
//   saat ini terlalu tenang dan 'teratur'… hanya menampilkan angka rapi
//   tanpa pernah memberikan peringatan yang menyakitkan. Ia menenangkan,
//   padahal justru saat itulah bahaya sedang mengendap"):
//   4) ARITMIA — denyut yang hidup harus bisa merasakan denyut tak
//      beraturan: interval tiap jantung dicatat; jantung yang BERHENTI
//      LALU MENGGELISAH (interval terakhir ≫ median) diadili ARITMIA/KRAM
//      — denyut mati berkedok dengdek tak boleh lolos.
//   5) DEATH-WATCH POSISI — tekanan mendadak + tanda kematian dini:
//      uPnl posisi dompet diukur dari tape nyata, tesis rencana arena
//      diadili (posisi hidup TANPA rencana aktif = MAYAT BERJALAN),
//      kecepatan harga 10 menit terakhir dipantau (TEKANAN MENDEDAK).
//   6) GUDANG BERNYAWA vs MAYAT — stok yang masih bernyawa (<24j),
//      zombie (24–72j), dan MAYAT (>72j tak tersentuh) dilabeli nyata:
//      data mayat yang menenangkan adalah bahaya yang mengendap.
// ============================================================
import fs from 'fs';
import { catatOtonomi } from './otonomi';

const DIR_NADI = '/home/z/my-project/db/elsa/nadi-gudang';
const FILE_DENYUT = `${DIR_NADI}/denyut.json`;
const FILE_STATE = `${DIR_NADI}/nadi-state.json`; // aritmia: interval jantung
const FILE_TOKO = '/home/z/my-project/db/elsa/toko.json';
const FILE_DOMPET = '/home/z/my-project/db/elsa/dompet.json';
const FILE_TAPE = '/home/z/my-project/db/elsa_tape.json';
const JEDA_MS = 5 * 60_000;
const CAP_RIWAYAT = 120;

type Rec = Record<string, unknown>;
const n = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const s = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null);

function baca<T>(fp: string): T | null {
  try {
    if (!fs.existsSync(fp)) return null;
    return JSON.parse(fs.readFileSync(fp, 'utf8')) as T;
  } catch { return null; }
}
function tulis(fp: string, v: unknown): void {
  try {
    fs.mkdirSync(DIR_NADI, { recursive: true });
    fs.writeFileSync(fp, JSON.stringify(v));
  } catch { /* abai */ }
}

export type JantungPantau = {
  id: string;
  nama: string;
  file: string;
  jedaTargetMenit: number; // berapa lama denyut boleh telat
  detakKe: number;
  atTerakhir: string | null;
  umurMenit: number | null;
  hidup: boolean;
  alarm: string | null; // non-null = AMIGDALA TIDUR
  aksiTeks: string;
};
export type BerkasGudang = {
  file: string; // path relatif db/
  ukuranB: number;
  umurTulisMenit: number | null;
  makanSiapa: string;
  berdenyut: boolean; // ditulis <24 jam terakhir
};
export type DenyutNadi = {
  at: string;
  detakKe: number;
  jantung: JantungPantau[];
  gudang: BerkasGudang[];
  alarm: string[]; // daftar amigdala tidur (bahasa jujur)
  cerita: string;
  // V8 — tiga indra baru
  aritmia: AritmiaJantung[]; // denyut tak beraturan yang terasa
  posisi: PosisiDenyut | null; // death-watch posisi dompet
  gudangKlasifikasi: GudangKlasifikasi[]; // bernyawa vs mayat
};
export type NadiGudangData = { at: string; detakKe: number; atTerakhir: string | null; terkini: DenyutNadi | null; riwayat: DenyutNadi[] };

// V8 — ARITMIA: interval antar-detak tiap jantung direkam; jantung yang
// BERHENTI LALU MENGGELISAH (interval terakhir ≫ median) tak boleh lolos
// berkedok "teratur".
export type AritmiaJantung = {
  id: string; nama: string;
  nInterval: number; medianMenit: number; terakhirMenit: number; rasio: number;
  level: 'SEHAT' | 'ARITMIA' | 'KRAM'; ket: string;
};
export type PosisiDenyut = {
  ada: boolean; arah: string; entry: number; mark: number;
  uPnlPct: number | null; jarakStopPct: number | null; jarakTargetPct: number | null;
  umurMenit: number | null; tesis: string; mayatHidup: boolean;
  tekananMendadak: string | null; cerita: string;
};
export type GudangKlasifikasi = {
  file: string; status: 'BERNYAWA' | 'ZOMBIE' | 'MAYAT' | 'KOSONG';
  umurMenit: number | null; makanSiapa: string; ket: string;
};

// JANTUNG registry — file state + toleransi telat (menit)
export const JANTUNG: { id: string; nama: string; file: string; jeda: number; detakKey: string | null; atKey: string; aksiKey?: string; eventDriven?: boolean }[] = [
  { id: 'ujian-mandiri', nama: 'Jantung Ujian Mandiri', file: 'elsa/ujian-mandiri/denyut.json', jeda: 35, detakKey: 'detakKe', atKey: 'atTerakhir', aksiKey: 'pemicuTerakhir' },
  { id: 'dompet-jantung', nama: 'Jantung Dompet $1000', file: 'elsa/dompet-jantung/denyut.json', jeda: 3, detakKey: 'detakKe', atKey: 'atTerakhir', aksiKey: 'aksiTeks' },
  { id: 'ignisi', nama: 'Radar Ignisi (anti-kecolongan)', file: 'elsa/paus/ignisi.json', jeda: 3, detakKey: 'keadaan.denyutKe', atKey: 'at', aksiKey: 'keadaan.negara' },
  { id: 'paus-jiwa', nama: 'Jiwa Radar Paus', file: 'elsa/paus/neuron.json', jeda: 6, detakKey: 'denyutKe', atKey: 'at' },
  { id: 'kasus', nama: 'Otak Kasus', file: 'elsa/kasus/kasus.json', jeda: 120, detakKey: null, atKey: 'kasus.0.atDibuat', eventDriven: true },
  { id: 'sumber', nama: 'Denyut Matriks Sumber', file: 'elsa/sumber_denyut.json', jeda: 10, detakKey: null, atKey: 'updateTerakhir' },
  { id: 'guru', nama: 'Neuron Guru (LLM)', file: 'elsa/guru/pemahaman.json', jeda: 35, detakKey: null, atKey: 'at' },
  { id: 'persilangan', nama: 'Bus Persilangan', file: 'elsa/persilangan/bus.json', jeda: 20, detakKey: 'denyutKe', atKey: 'atTerakhir' },
  { id: 'briefing', nama: 'Briefing Guru', file: 'elsa/briefing/terkini.json', jeda: 25, detakKey: null, atKey: 'at' },
  { id: 'pertumbuhan', nama: 'Otak Pertumbuhan', file: 'elsa/pertumbuhan/neuron.json', jeda: 20, detakKey: 'detakKe', atKey: 'atTerakhir' },
  // V7 — naluri predator radar paus + lapisan kotor matriks sumber (amigdala baru)
  { id: 'paus-predator', nama: 'Naluri Predator Radar Paus', file: 'elsa/paus/predator.json', jeda: 6, detakKey: 'denyutKe', atKey: 'at' },
  { id: 'sumber-kotor', nama: 'Lapisan Kotor Matriks Sumber', file: 'elsa/sumber_kotor.json', jeda: 10, detakKey: 'denyutKe', atKey: 'at' },
  // V9 — empat jiwa baru: arena perang (detak amigdala medan) + modal ganas (siklus luka→serang)
  { id: 'arena-perang', nama: 'Jiwa Arena Perang (V9)', file: 'elsa/arena/perang.json', jeda: 3, detakKey: 'detakKe', atKey: 'atTerakhir' },
  { id: 'modal-ganas', nama: 'Modal Ganas (V9)', file: 'elsa/modal-jiwa/ganas.json', jeda: 30, detakKey: null, atKey: 'denyutAt' },
  // V11 — penjaga wasiat: kepatuhan 10 pasal pesan terakhir pemilik (idle = dilanggar)
  { id: 'wasiat', nama: 'Penjaga Wasiat (V11)', file: 'elsa/wasiat/kepatuhan.json', jeda: 15, detakKey: 'detakKe', atKey: 'denyutAt' },
  // V12 — penjaga mandat: kotak surat pemilik di GitHub Elsa/mandat/ (cek ±5 mnt)
  { id: 'mandat', nama: 'Penjaga Mandat (V12)', file: 'elsa/mandat/denyut.json', jeda: 15, detakKey: 'detakKe', atKey: 'atTerakhir' },
  // V12 — ketua dewan: keputusan vonis persisten tiap perubahan (pemilik: dewan ketua tak boleh mati)
  { id: 'ketua', nama: 'Ketua Dewan (V12)', file: 'elsa/ketua/vonis.json', jeda: 10, detakKey: null, atKey: 'at' },
  // V12 — AGI kurikulum: snapshot P/G/A tiap segarkan (pemilik: pertumbuhan tak boleh mati)
  { id: 'agi-kurikulum', nama: 'AGI Kurikulum (V12)', file: 'elsa/pertumbuhan/agi.json', jeda: 10, detakKey: null, atKey: 'at' },
  // V13 — siklus mandiri: daemon tak pernah tidur (mandat pemilik 2026-11-27:
  // "selesai update, lanjutkan update lagi" — tak ada lagi jeda jadwal lama;
  // tiap denyut = berburu satu sasaran berbukti + ujian mandiri + jaga push)
  { id: 'mandiri', nama: 'Siklus Mandiri (V13)', file: 'elsa/mandiri/denyut.json', jeda: 8, detakKey: 'detakKe', atKey: 'atTerakhir', aksiKey: 'aksiTeks' },
];

// GUDANG inventory — file nyata + siapa yang diberi makan
export const GUDANG: { file: string; makan: string }[] = [
  { file: 'elsa/dompet.json', makan: 'Dompet $1000 · Sinaps DOMPET · Guru' },
  { file: 'elsa/toko.json', makan: 'Arena (buku cuan, events, aktif)' },
  { file: 'elsa/ujian/hasil_terakhir.json', makan: 'Ujian ELSA 100 · Guru · Pertumbuhan' },
  { file: 'elsa/ujian/soal_set.json', makan: 'Ujian ELSA 100 (set soal tumbuh)' },
  { file: 'elsa/ujian-mandiri/daftar.json', makan: 'Daftar hari diadili · Pertumbuhan' },
  { file: 'elsa/riwayat_harian.json', makan: 'Memori candle ELSA (tumbuh sendiri)' },
  { file: 'elsa/paus/ignisi.json', makan: 'Radar ignisi · Dompet · Guru' },
  { file: 'elsa/paus/neuron.json', makan: 'Jiwa paus · Guru · Persilangan' },
  { file: 'elsa/lintasan/neuron.json', makan: 'Otak lintasan · Dompet' },
  { file: 'elsa/modal-jiwa/neuron.json', makan: 'Modal-jiwa (pedang K) · Dompet' },
  { file: 'elsa/paham/neuron.json', makan: 'Otak paham (regime medan) · Guru' },
  { file: 'elsa/kasus/kasus.json', makan: 'Otak kasus · Guru · Dompet' },
  { file: 'elsa/otonomi/otonomi.json', makan: 'Buku nyala mandiri semua mesin' },
  { file: 'elsa/persilangan/bus.json', makan: 'Bus persilangan · Guru · Dompet' },
  { file: 'elsa/briefing/riwayat.json', makan: 'Briefing guru hidup' },
  { file: 'elsa/pertumbuhan/riwayat.json', makan: 'Diary pertumbuhan · Guru' },
  { file: 'elsa/nadi-gudang/denyut.json', makan: 'Nadi & gudang (sendiri)' },
  { file: 'elsa/guru/pemahaman.json', makan: 'Pemahaman mandiri guru' },
  { file: 'elsa/guru/berita.json', makan: 'Mata pasar guru' },
  { file: 'elsa/dompet-jantung/jurnal.json', makan: 'Diary jantung dompet' },
  { file: 'elsa/dompet-jantung/neuron.json', makan: 'Neuron dompet (pelajaran tutup)' },
  { file: 'elsa/ujian-mandiri/denyut.json', makan: 'Jantung ujian mandiri' },
  { file: 'elsa/sumber_denyut.json', makan: 'Denyut matriks sumber' },
  { file: 'elsa/paus/predator.json', makan: 'Naluri predator · Dewan AR-E10 · Briefing' },
  { file: 'elsa/sumber_kotor.json', makan: 'Lapisan kotor · Dewan AR-E9 (racun kesaksian)' },
  { file: 'elsa/arena/perang.json', makan: 'V9 Jiwa Arena Perang (BPM amigdala medan)' },
  { file: 'elsa/modal-jiwa/ganas.json', makan: 'V9 Modal Ganas (siklus luka→serang)' },
  { file: 'elsa/ujian-mandiri/luka.json', makan: 'V9 Ujian Luka (bekas luka persisten)' },
  { file: 'elsa/ujian/amigdala100.json', makan: 'V10 Amigdala ELSA 100 (darah dibayar + kontrak metamorfosis)' },
  { file: 'elsa/paus/mawas.json', makan: 'V10 MAWAS (titik buta radar diadili ledakan)' },
  { file: 'elsa/upgrade/duel.json', makan: 'V10 Duel Upgrade (seleksi kejam versi otak)' },
  { file: 'elsa/otak/makam.json', makan: 'V10 Makam Ingatan (duel + lupa kejam)' },
  { file: 'elsa/wasiat/kepatuhan.json', makan: 'V11 WASIAT (kepatuhan 10 pasal pesan terakhir)' },
  { file: 'elsa/wasiat/proses.json', makan: 'V11 Identitas proses + kebangkitan (pasal 7)' },
  { file: 'elsa/github/terakhir.json', makan: 'V11 Bukti push GitHub (penjaga karya)' },
  { file: 'elsa/mandat/denyut.json', makan: 'V12 Penjaga Mandat (kotak surat pemilik GitHub)' },
  { file: 'elsa/mandat/diproses.jsonl', makan: 'V12 Surat mandat pemilik (diproses + arsip)' },
  { file: 'elsa/ketua/vonis.json', makan: 'V12 Ketua Dewan (keputusan vonis persisten)' },
  { file: 'elsa/pertumbuhan/agi.json', makan: 'V12 AGI Kurikulum (snapshot P/G/A persisten)' },
];

function ambilPath(a: Record<string, unknown>, path: string): unknown {
  let cur: unknown = a;
  for (const seg of path.split('.')) {
    if (cur === null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string, unknown>)[seg];
  }
  return cur;
}

function galiliJantung(now: number): { jantung: JantungPantau[]; alarm: string[] } {
  const jantung: JantungPantau[] = [];
  const alarm: string[] = [];
  for (const j of JANTUNG) {
    const full = `/home/z/my-project/db/${j.file}`;
    const d = baca<Rec>(full);
    const detak = j.detakKey ? (n(ambilPath(d ?? {}, j.detakKey)) ?? 0) : (d ? 1 : 0);
    const atRaw = j.atKey ? ambilPath(d ?? {}, j.atKey) : null;
    const at = typeof atRaw === 'string' && atRaw ? atRaw : null;
    const umur = at ? Math.round((now - Date.parse(at)) / 60000) : null;
    const tidur = umur === null || umur > j.jeda;
    const aksi = j.aksiKey ? (s(ambilPath(d ?? {}, j.aksiKey)) ?? '—') : '—';
    const alarmTeks = tidur
      ? j.eventDriven
        ? `AMIGDALA TENANG (event-driven): ${j.nama} tak menulis berkas ${umur === null ? 'sepanjang catatan tersedia' : `${umur} menit`} — organ ini hanya menulis SAAT PERISTIWA (kasus baru); pindaian tetap berjalan latar. Pantau terus bila melewati ${j.jeda} mnt`
        : `AMIGDALA TIDUR: ${j.nama} tak berdenyut ${umur === null ? 'sepanjang catatan tersedia' : `${umur} menit`} (batas ${j.jeda} mnt) — kecolongan berbahaya lahir dari jantung mati yang tak terdengar`
      : null;
    if (alarmTeks) alarm.push(alarmTeks);
    jantung.push({
      id: j.id, nama: j.nama, file: j.file, jedaTargetMenit: j.jeda,
      detakKe: detak, atTerakhir: at, umurMenit: umur, hidup: !tidur, alarm: alarmTeks,
      aksiTeks: aksi,
    });
  }
  return { jantung, alarm };
}

function galiliGudang(now: number): BerkasGudang[] {
  const out: BerkasGudang[] = [];
  for (const g of GUDANG) {
    const full = `/home/z/my-project/db/${g.file}`;
    try {
      if (!fs.existsSync(full)) {
        out.push({ file: g.file, ukuranB: 0, umurTulisMenit: null, makanSiapa: g.makan, berdenyut: false });
        continue;
      }
      const st = fs.statSync(full);
      const umur = Math.round((now - st.mtimeMs) / 60000);
      out.push({
        file: g.file, ukuranB: st.size, umurTulisMenit: umur,
        makanSiapa: g.makan, berdenyut: umur <= 24 * 60,
      });
    } catch {
      out.push({ file: g.file, ukuranB: 0, umurTulisMenit: null, makanSiapa: g.makan, berdenyut: false });
    }
  }
  return out;
}

let berjalan = false;

// ---------------- V8 INDRA 1: ARITMIA ----------------
type StateAritmia = { hearts: Record<string, { lastAt: string | null; intervals: number[] }> };
function median(a: number[]): number {
  if (!a.length) return 0;
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor((s.length - 1) / 2)];
}
function galiliAritmia(now: number, jantung: JantungPantau[]): { aritmia: AritmiaJantung[]; alarm: string[] } {
  const stRaw = baca<StateAritmia>(FILE_STATE);
  const st: StateAritmia = stRaw ?? { hearts: {} };
  if (!st.hearts) st.hearts = {};
  const out: AritmiaJantung[] = [];
  const alarm: string[] = [];
  for (const j of jantung) {
    if (!j.atTerakhir) continue;
    const h = (st.hearts[j.id] ??= { lastAt: null, intervals: [] });
    if (h.lastAt && h.lastAt !== j.atTerakhir) {
      const iv = (Date.parse(j.atTerakhir) - Date.parse(h.lastAt)) / 60000;
      if (iv > 0 && Number.isFinite(iv)) {
        h.intervals.push(Math.round(iv * 10) / 10);
        if (h.intervals.length > 14) h.intervals = h.intervals.slice(-14);
      }
    }
    h.lastAt = j.atTerakhir;
    const ivs = h.intervals;
    const medianM = median(ivs.slice(0, -1));
    const terakhir = ivs.length ? ivs[ivs.length - 1] : 0;
    const rasio = medianM > 0 ? terakhir / medianM : 1;
    let level: AritmiaJantung['level'] = 'SEHAT';
    let ket = ivs.length < 3
      ? 'interval baru direkam — nadi mulai mengenali ritme jantung ini'
      : `ritme stabil: median ${medianM.toFixed(1)} mnt, detak terakhir ${terakhir.toFixed(1)} mnt`;
    if (ivs.length >= 3 && medianM > 0 && rasio >= 2.8) {
      level = 'ARITMIA';
      ket = `DENYUT TIDAK BERATURAN: jantung BERHENTI lalu menggelisah — detak terakhir ${terakhir.toFixed(1)} mnt vs median ${medianM.toFixed(1)} mnt (rasio ${rasio.toFixed(1)}×). Denyut mati berkedok dengdek adalah bahaya yang mengendap`; 
      alarm.push(`ARITMIA: ${j.nama} — ${ket}`);
    }
    if (j.umurMenit !== null && j.umurMenit > j.jedaTargetMenit * 1.5) {
      level = 'KRAM';
      ket = `JANTUNG KRAM: tak berdenyut ${j.umurMenit} mnt (batas ${j.jedaTargetMenit} mnt ×1.5) — otot jantung kaku, darah tak mengalir`;
      alarm.push(`KRAM: ${j.nama} — ${ket}`);
    }
    out.push({ id: j.id, nama: j.nama, nInterval: ivs.length, medianMenit: Math.round(medianM * 10) / 10, terakhirMenit: Math.round(terakhir * 10) / 10, rasio: Math.round(rasio * 100) / 100, level, ket });
  }
  tulis(FILE_STATE, st);
  return { aritmia: out, alarm };
}

// ---------------- V8 INDRA 2: DEATH-WATCH POSISI ----------------
function tapeHarga(): { mark: number | null; tekanan: string | null } {
  const t = baca<Rec>(FILE_TAPE) ?? {};
  const lin = Array.isArray(t.tape_linear) ? (t.tape_linear as { at: number; price: number; size: number; side: string }[]) : [];
  if (!lin.length) return { mark: null, tekanan: null };
  const batas = Date.now() - 10 * 60_000;
  const win = lin.filter((x) => x.at >= batas);
  const mark = lin[0].price; // tape terbaru di depan (unshift)
  if (win.length >= 4) {
    const awal = win[win.length - 1].price;
    const akhir = win[0].price;
    if (awal > 0) {
      const v = ((akhir - awal) / awal) * 100;
      if (Math.abs(v) >= 1.2) return { mark, tekanan: `TEKANAN MENDEDAK: harga ${v >= 0 ? '+' : ''}${v.toFixed(2)}% dalam 10 menit terakhir (${win.length} laku) — denyut tak beraturan di badan posisi; periksa stop SEKARANG, bukan nanti` };
    }
  }
  return { mark, tekanan: null };
}
function galiliPosisi(now: number): PosisiDenyut | null {
  const d = baca<Rec>(FILE_DOMPET) ?? {};
  const p = (d.posisi ?? null) as Rec | null;
  const toko = baca<Rec>(FILE_TOKO) ?? {};
  const aktif = (toko.aktif ?? null) as Rec | null;
  const { mark, tekanan } = tapeHarga();
  if (!p || typeof p !== 'object') {
    if (tekanan) return { ada: false, arah: '—', entry: 0, mark: mark ?? 0, uPnlPct: null, jarakStopPct: null, jarakTargetPct: null, umurMenit: null, tesis: 'tanpa posisi', mayatHidup: false, tekananMendadak: tekanan, cerita: tekanan };
    return null;
  }
  const entry = n(p.entryVwap) ?? n(p.midMasuk) ?? 0;
  const arah = s(p.arah) ?? '—';
  const stop = n(p.stop);
  const target = n(p.target);
  const buka = Date.parse(s(p.waktuBuka) ?? '') || now;
  const umur = Math.round((now - buka) / 60000);
  const uPnl = mark !== null && entry > 0
    ? (arah === 'LONG' ? ((mark - entry) / entry) * 100 : ((entry - mark) / entry) * 100)
    : null;
  const jarakS = stop !== null && mark !== null && mark > 0
    ? (arah === 'LONG' ? ((mark - stop) / mark) * 100 : ((stop - mark) / mark) * 100)
    : null;
  const jarakT = target !== null && mark !== null && mark > 0
    ? (arah === 'LONG' ? ((target - mark) / mark) * 100 : ((mark - target) / mark) * 100)
    : null;
  // tesis: posisi hidup harus punya alasan hidup — rencana arena aktif searah hari ini
  const hariKini = new Date(now).toISOString().slice(0, 10);
  const tesisHidup = aktif && (s(aktif.hari) === hariKini);
  const tesis = tesisHidup
    ? `tesis hidup: rencana arena #${(aktif as Rec).hari === hariKini ? '' : ''}${(aktif as Rec).hari} ${s(aktif.arah)} masih berdiri di belakang posisi ini`
    : `TESIS MATI: posisi ${arah} masih digantung TANPA rencana arena aktif — alasan hidupnya sudah tiada; posisi tanpa tesis adalah MAYAT BERJALAN (justru saat ia menenangkan, bahaya mengendap)`;
  const mayat = !tesisHidup || (uPnl !== null && uPnl <= -1.8);
  const cerita = `${arah} @ ${entry.toPrecision(6)} · mark ${mark !== null ? mark.toPrecision(6) : '—'} · uPnl ${uPnl !== null ? `${uPnl >= 0 ? '+' : ''}${uPnl.toFixed(2)}%` : '—'} · jarak stop ${jarakS !== null ? `${jarakS.toFixed(2)}%` : '—'} / target ${jarakT !== null ? `${jarakT.toFixed(2)}%` : '—'} · umur ${umur} mnt — ${mayat ? 'TANDA KEMATIAN DINI MENYALA' : 'denyut posisi masih hidup'}${tekanan ? ` · ${tekanan}` : ''}`;
  return { ada: true, arah, entry, mark: mark ?? entry, uPnlPct: uPnl !== null ? Math.round(uPnl * 100) / 100 : null, jarakStopPct: jarakS !== null ? Math.round(jarakS * 100) / 100 : null, jarakTargetPct: jarakT !== null ? Math.round(jarakT * 100) / 100 : null, umurMenit: umur, tesis, mayatHidup: mayat, tekananMendadak: tekanan, cerita };
}

// ---------------- V8 INDRA 3: GUDANG BERNYAWA vs MAYAT ----------------
function klasifikasiGudang(now: number, gudang: BerkasGudang[]): GudangKlasifikasi[] {
  return gudang.map((g) => {
    const umur = g.umurTulisMenit;
    let status: GudangKlasifikasi['status'] = 'KOSONG';
    let ket = 'berkas tak pernah lahir — organ ini belum pernah menulis apapun';
    if (umur !== null) {
      if (umur <= 24 * 60) { status = 'BERNYAWA'; ket = `stok BERNYAWA: ditulis ${umur} mnt lalu — data yang memberi makan ${g.makanSiapa}`; }
      else if (umur <= 72 * 60) { status = 'ZOMBIE'; ket = `stok ZOMBIE: tak tersentuh ${Math.round(umur / 60)} jam — masih ada napas tapi tak ada yang memberi makan darinya; ingat ini, jangan ditenangkan oleh angkanya`; }
      else { status = 'MAYAT'; ket = `stok MAYAT: tak tersentuh ${(umur / 1440).toFixed(1)} hari — data mayat yang tampil rapi adalah bahaya yang mengendap; organ pembuatnya wajib dibangunkan atau dinyatakan mati`; }
    }
    return { file: g.file, status, umurMenit: umur, makanSiapa: g.makanSiapa, ket };
  });
}

export async function denyutNadi(): Promise<DenyutNadi | null> {
  if (berjalan) return null;
  berjalan = true;
  try {
    const now = Date.now();
    const lama = baca<NadiGudangData>(FILE_DENYUT);
    const detakKe = (lama?.detakKe ?? 0) + 1;
    const { jantung, alarm } = galiliJantung(now);
    const gudang = galiliGudang(now);
    // V8 — tiga indra baru: aritmia, death-watch posisi, gudang bernyawa vs mayat
    const { aritmia: aritmiaList, alarm: alarmAritmia } = galiliAritmia(now, jantung);
    alarm.push(...alarmAritmia);
    const posisi = galiliPosisi(now);
    if (posisi?.mayatHidup) alarm.push(`MAYAT HIDUP DI NADI: ${posisi.cerita} — ${posisi.tesis}`);
    if (posisi?.tekananMendadak) alarm.push(posisi.tekananMendadak);
    const gudangKlas = klasifikasiGudang(now, gudang);
    const nMayat = gudangKlas.filter((g) => g.status === 'MAYAT').length;
    const nZombie = gudangKlas.filter((g) => g.status === 'ZOMBIE').length;
    if (nMayat) alarm.push(`GUDANG MAYAT: ${nMayat} berkas tak tersentuh >72 jam (${gudangKlas.filter((g) => g.status === 'MAYAT').map((g) => g.file.split('/').pop()).join(', ')}) — stok mati yang tampil rapi menenangkan kita, di situ letak bahayanya`);
    const nHidup = jantung.filter((j) => j.hidup).length;
    const nGudangHidup = gudang.filter((g) => g.berdenyut).length;
    const cerita = alarm.length
      ? `galian ke-${detakKe}: ${nHidup}/${jantung.length} jantung hidup, ${nGudangHidup}/${gudang.length} berkas gudang berdenyut 24 jam — ${alarm.length} PERINGATAN MENYAKITKAN (amigdala tidur / aritmia / mayat). Nadi yang bekerja adalah vitamin otak: tanpa galian ini kecolongan datang diam-diam.`
      : `galian ke-${detakKe}: SEMUA ${jantung.length}/${jantung.length} jantung hidup · ${nGudangHidup}/${gudang.length} berkas gudang berdenyut · ${nZombie} zombie, 0 mayat — amigdala tiap organ menyala; nadi mendengar semuanya.`;
    const denyut: DenyutNadi = { at: new Date(now).toISOString(), detakKe, jantung, gudang, alarm, cerita, aritmia: aritmiaList, posisi, gudangKlasifikasi: gudangKlas };
    const data: NadiGudangData = {
      at: denyut.at, detakKe, atTerakhir: denyut.at, terkini: denyut,
      riwayat: [denyut, ...(lama?.riwayat ?? [])].slice(0, CAP_RIWAYAT),
    };
    tulis(FILE_DENYUT, data);
    catatOtonomi({
      mesin: 'NADI', pemicu: 'JANTUNG', mandiri: true,
      hasil: `galian ke-${detakKe}: ${nHidup}/${jantung.length} jantung hidup${alarm.length ? ` — ${alarm.length} amigdala tidur` : ''}`,
      bukti: alarm.length ? alarm[0] : `jantung ${jantung.map((j) => `${j.id}:${j.umurMenit ?? '?'}m`).join(' · ')}`.slice(0, 200),
    });
    return denyut;
  } finally {
    berjalan = false;
  }
}

export function mulaiNadi(): void {
  const g = globalThis as { __elsaNadiTimer?: NodeJS.Timeout; __elsaNadiAwal?: boolean };
  if (g.__elsaNadiAwal) return;
  g.__elsaNadiAwal = true;
  setTimeout(() => { void denyutNadi(); }, 15_000);
  g.__elsaNadiTimer = setInterval(() => { void denyutNadi(); }, JEDA_MS);
}

export function bacaNadiGudang(): NadiGudangData {
  const d = baca<NadiGudangData>(FILE_DENYUT);
  if (d) return d;
  // belum pernah berdenyut — galikan sekali (sinkron, file kecil)
  const now = Date.now();
  const { jantung, alarm } = galiliJantung(now);
  const gudang = galiliGudang(now);
  const { aritmia: aritmiaList, alarm: alarmAritmia } = galiliAritmia(now, jantung);
  alarm.push(...alarmAritmia);
  const posisi = galiliPosisi(now);
  if (posisi?.mayatHidup) alarm.push(`MAYAT HIDUP DI NADI: ${posisi.cerita} — ${posisi.tesis}`);
  const denyut: DenyutNadi = {
    at: new Date(now).toISOString(), detakKe: 0, jantung, gudang, alarm,
    cerita: 'nadi belum berdenyut jadwal — galian pertama langsung saat dibaca (jujur dilabel)',
    aritmia: aritmiaList, posisi, gudangKlasifikasi: klasifikasiGudang(now, gudang),
  };
  return { at: denyut.at, detakKe: 0, atTerakhir: null, terkini: denyut, riwayat: [denyut] };
}
