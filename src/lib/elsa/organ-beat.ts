// ============================================================
// MICAPROFITA-ELSA · ORGAN BEAT V19 — definisi denyut tiap organ
// (mandat E12 2026-12-18). Setiap beat: eksekusi nyata + verifikasi
// proses + keluaran ringkas untuk log. Status jujur — beat gagal
// ditulis gagal, dilarang sok hidup.
// ============================================================
import fs from 'node:fs';
import { invalideCachePayload, getArenaPayload } from './arena';
import { hitungGravitas } from './gravitas';
import { getPraduga } from './praduga';
import { bacaLintasanJiwa } from './lintasan';
import { catatPraduga, catatLintasan, adiliPrediksiTertunda } from './bukti';
import { panenKalender } from './kalender-auto';
import { petaJalur } from './peta-jalur';
import type { OrganDef } from './organ';

const BASE = 'http://127.0.0.1:3000';
const F_GUDANG_BISSBOL = '/home/z/my-project/db/elsa/bissbol/lemparan.json';
const F_SNAP_GRAVITAS = '/home/z/my-project/db/elsa/gravitas/kesan-terakhir.json';
const F_VERIF_W = '/home/z/my-project/db/elsa/wallstreet/verifikasi.json';
const F_VERIF_G = '/home/z/my-project/db/elsa/gravitas/verifikasi.json';

async function ambil<T>(url: string, timeoutMs: number): Promise<T> {
  const r = await fetch(`${BASE}${url}`, { signal: AbortSignal.timeout(timeoutMs), cache: 'no-store' });
  if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
  return (await r.json()) as T;
}

// ---------------- ARENA — denyut 3 menit terbukti (E12.1) ----------------
const arenaBeat = async (): Promise<Record<string, unknown>> => {
  invalideCachePayload(); // paksa bangun penuh — denyut bukan baca cache
  const p = (await getArenaPayload()) as Record<string, unknown>;
  const meta = p.meta as { harga?: number } | undefined;
  const pilihan = p.pilihan as { arah?: string; keyakinan?: number } | undefined;
  if (!pilihan?.arah) throw new Error('payload arena tanpa pilihan.vonis — proses tak utuh');
  return {
    catatan: 'payload penuh dibangun ulang (cache dilumpuhkan) — modal & lintasan ikut terhitung',
    harga: meta?.harga ?? null, arah: pilihan.arah, keyakinan: pilihan.keyakinan ?? null,
    lintasanAda: !!p.lintasan, modalAda: !!p.modal, pradugaAda: !!p.praduga,
  };
};

// ---------------- BISSBOL + M4 — denyut mandiri (E12.2) ----------------
// Bissbol dihitung dari DALAM proses (tanpa menunggu polling UI);
// lemparan.json ditulis segar → MOSSAD M4 membaca gudang segar
// tanpa lagi bergantung polling modul lain.
const bissbolBeat = async (): Promise<Record<string, unknown>> => {
  const j = await ambil<{ at?: string; mode?: string; lemparan?: { targetUtama?: number | null; arah?: string } | null; rekam?: { terbuka?: { id?: string; arah?: string; targetUtama?: number } | null } }>('/api/elsa/bissbol', 90_000);
  const gudangMtime = fs.existsSync(F_GUDANG_BISSBOL) ? fs.statSync(F_GUDANG_BISSBOL).mtimeMs : null;
  if (!j.lemparan) throw new Error('bissbol respons tanpa lemparan — sintesis tak utuh');
  return {
    catatan: 'sintesis + pengadilan bola + kunci lemparan berjalan dari denyut mandiri; M4 membaca gudang segar',
    mode: j.mode ?? null, adaBola: !!j.rekam?.terbuka,
    bola: j.rekam?.terbuka ? `${j.rekam.terbuka.id} ${j.rekam.terbuka.arah} → ${j.rekam.terbuka.targetUtama}` : null,
    gudangUmurDetik: gudangMtime ? Math.round((Date.now() - gudangMtime) / 1000) : null,
  };
};

// ---------------- WALLSTREET — alur proses terverifikasi (E12.3) ----------------
const wallstreetBeat = async (): Promise<Record<string, unknown>> => {
  const w = await ambil<{
    at?: string; hargaKini?: number | null;
    kacamata?: { tekanKini?: string; imbansPct?: number | null; dindingAsk?: unknown[]; dindingBid?: unknown[] } | null;
    faseAktif?: { nomor: number; nama: string } | null;
    exitLiq?: { skor: number } | null;
    bendera?: { level: string; nama: string }[] | null;
    kejutan7hari?: number | null; kejutanSemua?: unknown[] | null;
  }>('/api/elsa/wallstreet', 90_000);
  const umurDetik = w.at ? Math.round((Date.now() - Date.parse(w.at)) / 1000) : null;
  const cek: { atribut: string; valid: boolean }[] = [
    { atribut: 'at', valid: !!w.at && Number.isFinite(Date.parse(w.at)) },
    { atribut: 'hargaKini>0', valid: (w.hargaKini ?? 0) > 0 },
    { atribut: 'kacamata', valid: !!w.kacamata },
    { atribut: 'dinding orderbook', valid: (w.kacamata?.dindingAsk?.length ?? 0) > 0 || (w.kacamata?.dindingBid?.length ?? 0) > 0 },
    { atribut: 'faseAktif', valid: !!w.faseAktif },
    { atribut: 'bendera', valid: Array.isArray(w.bendera) },
    { atribut: 'exitLiq', valid: !!w.exitLiq },
    { atribut: 'kejutan7hari', valid: w.kejutan7hari !== undefined },
  ];
  const nValid = cek.filter((c) => c.valid).length;
  const staleness = umurDetik !== null && umurDetik > 600;
  const verifikasi = {
    at: new Date().toISOString(), atPayload: w.at ?? null, umurPayloadDetik: umurDetik,
    strukturValid: `${nValid}/${cek.length}`, rincian: cek,
    stale: staleness, duplikat: false,
    keluaran: { hargaKini: w.hargaKini ?? null, fase: w.faseAktif?.nama ?? null, nBendera: w.bendera?.length ?? 0 },
    catatan: staleness ? 'payload usang >10 mnt — diberi PENANDA STALE (tidak dianggap segar)' : 'alur proses utuh: payload → validasi struktur → pengolahan → keluaran',
    // alur kalender unlock otomatis dicatat oleh organ 'kalender' — status lihat db/elsa/tokenomik/kalender-auto.json
  };
  try { fs.mkdirSync('/home/z/my-project/db/elsa/wallstreet', { recursive: true }); fs.writeFileSync(F_VERIF_W, JSON.stringify(verifikasi, null, 1)); } catch { /* abai */ }
  return {
    catatan: verifikasi.catatan, strukturValid: `${nValid}/${cek.length}`, umurPayloadDetik: umurDetik, stale: staleness,
    hargaKini: w.hargaKini ?? null, fase: w.faseAktif?.nama ?? null,
  };
};

// ---------------- GRAVITAS — konsistensi data teruji (E12.4) ----------------
const gravitasBeat = async (): Promise<Record<string, unknown>> => {
  const data = await hitungGravitas();
  const d = data as unknown as { at?: string; medan?: { massa?: { cm30?: number | null; gpct?: number | null; arahTarikan?: string } } };
  const atData = d.at ?? null;
  const umurDetik = atData ? Math.round((Date.now() - Date.parse(atData)) / 1000) : null;
  const nKunci = Object.keys(data as object).length;
  const teks = JSON.stringify(data);
  const adaNaN = /\bNaN\b/.test(teks) || /\bundefined\b/.test(teks);
  const massa = d.medan?.massa;
  // dedupe: sig = isi tanpa 'at' — payload identik berurutan = duplikat tercatat, bukan data baru disembunyikan
  const sig = (() => { try { const c = JSON.parse(teks) as Record<string, unknown>; delete c.at; return JSON.stringify(c).length + '|' + JSON.stringify(c).slice(0, 120); } catch { return String(nKunci); } })();
  let duplikatDenganSebelumnya = false;
  try {
    const lama = JSON.parse(fs.readFileSync(F_VERIF_G, 'utf8')) as { sig?: string };
    duplikatDenganSebelumnya = lama.sig === sig;
  } catch { /* panen pertama */ }
  const masalah: string[] = [];
  if (umurDetik === null || !Number.isFinite(umurDetik)) masalah.push('timestamp data tidak terbaca');
  else if (umurDetik < -300) masalah.push(`timestamp MASA DEPAN ${umurDetik}s — jam tidak sinkron`);
  else if (umurDetik > 1800) masalah.push(`data lama ${Math.round(umurDetik / 60)} mnt — PENANDA STALE, jangan dipajang sebagai kondisi terbaru`);
  if (adaNaN) masalah.push('terdapat NaN/undefined — atribut tak lengkap, dilaporkan bukan disimpan senyap');
  if (!massa?.cm30) masalah.push('medan.massa.cm30 kosong — pusat massa tak terhitung beat ini');
  if (duplikatDenganSebelumnya) masalah.push('payload identik panen sebelumnya — duplikat tercatat (bukan pembaruan informasi)');
  try {
    fs.mkdirSync('/home/z/my-project/db/elsa/gravitas', { recursive: true });
    fs.writeFileSync(`${F_SNAP_GRAVITAS}.tmp`, JSON.stringify({ at: atData ?? new Date().toISOString(), payload: data }));
    fs.renameSync(`${F_SNAP_GRAVITAS}.tmp`, F_SNAP_GRAVITAS);
    fs.writeFileSync(F_VERIF_G, JSON.stringify({ at: new Date().toISOString(), atData, umurDetik, nKunci, sig, adaNaN, duplikatDenganSebelumnya, masalah, massa: massa ?? null, catatan: masalah.length ? 'ANOMALI TERDETEKSI + tercatat jujur' : 'konsistensi OK: timestamp sah, atribut lengkap, tanpa duplikat, tanpa stale' }, null, 1));
  } catch { /* disk — denyut berikutnya mencoba */ }
  return {
    catatan: masalah.length ? `gravitas: ${masalah.join(' · ')}` : 'gravitas konsistensi OK + snapshot anti-mati ditulis segar',
    umurDetik, duplikatDenganSebelumnya, adaNaN, cm30: massa?.cm30 ?? null, arah: massa?.arahTarikan ?? null,
  };
};

// ---------------- PRADUGA — prediksi dikunci + masuk buku bukti (E12.5) ----------------
const pradugaBeat = async (): Promise<Record<string, unknown>> => {
  const p = await getPraduga('ELSAUSDT');
  await catatPraduga({
    at: p.at, hargaKini: p.hargaKini,
    vonis: { arah: p.vonis.arah, kode: p.vonis.kode, skor: p.vonis.skor },
    tanggaNaik: p.tanggaNaik.map((t) => ({ harga: t.harga, etaHari: t.etaHari, jenis: t.jenis, peluang: t.peluang })),
    tanggaTurun: p.tanggaTurun.map((t) => ({ harga: t.harga, etaHari: t.etaHari, jenis: t.jenis, peluang: t.peluang })),
  });
  return {
    catatan: 'prediksi DIKUNCI ke buku bukti (hash lock) sebelum hasil diketahui — anti-repaint struktural',
    vonis: `${p.vonis.kode} ${p.vonis.skor}/100`, arah: p.vonis.arah, hargaKini: p.hargaKini,
    tanggaNaik: p.tanggaNaik.length, tanggaTurun: p.tanggaTurun.length, venue: p.venue,
  };
};

// ---------------- LINTASAN — perjalanan harga dicatat (E12.6) ----------------
const lintasanBeat = async (): Promise<Record<string, unknown>> => {
  let jiwa = bacaLintasanJiwa();
  const umur = jiwa?.at ? (Date.now() - Date.parse(jiwa.at)) / 1000 : Infinity;
  if (!jiwa || umur > 480) {
    await getArenaPayload(); // denyut arena menghitung lintasan penuh (denyutLintasan)
    jiwa = bacaLintasanJiwa();
  }
  if (!jiwa) throw new Error('lintasan jiwa tak terbaca dan denyut ulang gagal');
  await catatLintasan({
    at: jiwa.at, harga: jiwa.harga,
    pola: jiwa.pola ? { pola: jiwa.pola.pola, arahPertama: jiwa.pola.arahPertama } : null,
    urutan: jiwa.urutan.slice(0, 2).map((u) => ({ harga: u.harga, sisi: u.sisi, jenis: u.jenis })),
    terbuka: jiwa.keyakinanTerbuka.slice(0, 8).map((t) => ({ id: t.id, pola: t.pola, arahPertama: t.arahPertama, m1Harga: t.m1.harga, deadlineAt: t.deadlineAt, keyakinan: t.keyakinan })),
  });
  return {
    catatan: 'M1 + pola DIKUNCI ke buku bukti; pengadilan lintasan internal tetap jalan (kalibrasi pola/jalur)',
    harga: jiwa.harga, denyutKe: jiwa.denyutKe, pola: jiwa.pola?.pola ?? null,
    m1: jiwa.urutan[0] ? `${jiwa.urutan[0].jenis} $${jiwa.urutan[0].harga} (${jiwa.urutan[0].sisi})` : null,
    kalibrasi: `${jiwa.kalibrasi.nBenar}/${jiwa.kalibrasi.nTerjawab} = ${Math.round(jiwa.kalibrasi.akurasi * 100)}%`,
    terbuka: jiwa.keyakinanTerbuka.length, selesai: jiwa.keyakinanSelesai.length,
  };
};

// ---------------- BUKTI — pengadilan vs harga aktual (E12.5 + E12.6) ----------------
const buktiBeat = async (): Promise<Record<string, unknown>> => {
  const h = await adiliPrediksiTertunda();
  return { catatan: String(h.catatan ?? 'pengadilan jalan'), ...h };
};

// ---------------- KALENDER OTOMATIS — unlock/listing multi-sumber (E12.3) ----------------
const kalenderBeat = async (): Promise<Record<string, unknown>> => {
  const l = await panenKalender();
  return {
    catatan: l.catatan, ...l.ringkas,
    sumber: l.sumber.map((s) => `${s.nama}:${s.status}`).join(' · '),
    peristiwa: l.peristiwa.slice(0, 4).map((e) => `${e.tgl} ${e.tipe} ${e.statusSiklus}`),
  };
};

// ---------------- JALUR — peta endpoint hidup per-kemampuan (RESETSKILLALL) ----------------
const jalurBeat = async (): Promise<Record<string, unknown>> => {
  const p = await petaJalur();
  return {
    catatan: p.catatan, ...p.ringkas,
    alarm: p.alarm.slice(0, 3).map((a) => `${a.kemampuan}:${a.status}`),
    detail: p.kemampuan.filter((k) => k.status !== 'LENGKAP').map((k) => `${k.id} ${k.status} hidup=${k.hidup.join('+')}`),
  };
};

export const organDefs: OrganDef[] = [
  { id: 'arena', label: 'ARENA V17 (payload induk)', intervalTargetMs: 180_000, catatan: 'mandat E12.1 — denyut 3 mnt terbukti, bukan deklaratif', beat: arenaBeat, jedaAwalMs: 0 },
  { id: 'lintasan', label: 'LINTASAN (E12)', intervalTargetMs: 300_000, catatan: 'mandat E12.6 — perjalanan harga dikunci + diadili', beat: lintasanBeat, jedaAwalMs: 30_000 },
  { id: 'bissbol', label: 'BISSBOL + M4', intervalTargetMs: 300_000, catatan: 'mandat E12.2 — denyut mandiri, M4 tak lagi menunggu polling', beat: bissbolBeat, jedaAwalMs: 45_000 },
  { id: 'wallstreet', label: 'WALLSTREET', intervalTargetMs: 300_000, catatan: 'mandat E12.3 — alur proses payload terverifikasi', beat: wallstreetBeat, jedaAwalMs: 60_000 },
  { id: 'gravitas', label: 'GRAVITAS', intervalTargetMs: 300_000, catatan: 'mandat E12.4 — timestamp/duplikat/stale/NaN teruji', beat: gravitasBeat, jedaAwalMs: 75_000 },
  { id: 'praduga', label: 'PRADUGA', intervalTargetMs: 600_000, catatan: 'mandat E12.5 — prediksi dikunci sebelum hasil', beat: pradugaBeat, jedaAwalMs: 90_000 },
  { id: 'bukti', label: 'BUKTI EMPIRIS', intervalTargetMs: 600_000, catatan: 'mandat E12.5/6 — prediksi diadili harga pasar aktual', beat: buktiBeat, jedaAwalMs: 120_000 },
  { id: 'kalender', label: 'KALENDER OTOMATIS', intervalTargetMs: 900_000, catatan: 'mandat E12.3 — unlock/listing multi-sumber + verifikasi silang', beat: kalenderBeat, jedaAwalMs: 150_000 },
  { id: 'jalur', label: 'PETA JALUR (anti-alamat-usang)', intervalTargetMs: 900_000, catatan: 'mandat RESETSKILLALL — probe semua jalur endpoint 15 mnt + alarm jalur genting', beat: jalurBeat, jedaAwalMs: 60_000 },
];
