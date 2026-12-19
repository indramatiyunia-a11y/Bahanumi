// ============================================================
// MICAPROFITA-ELSA · BUKTI EMPIRIS V1 (mandat E12 2026-12-18:
// "Praduga prediksi belum divalidasi terhadap hasil pasar aktual;
// Lintasan belum cukup membuktikan data diterima — buktikan
// lintasan sesuai perjalanan harga; JANGAN menilai prediksi dari
// keyakinan internal; pastikan tidak terjadi repaint").
//
// BUKU BESAR APPEND-ONLY db/elsa/bukti/prediksi.jsonl:
//   baris 1 = prediksi DIKUNCI SEBELUM hasil diketahui (hash
//   lock: arah, harga mulai, target/rentang, horizon, jatuh tempo)
//   baris 2 = PENGADILAN (setelah jatuh tempo): harga realisasi,
//   arah kena/gagal, deviasi target, jam sentuh — field prediksi
//   TIDAK PERNAH diubah (anti-repaint struktural).
//
// KALIBRASI db/elsa/bukti/kalibrasi.json: per jenis — n, benar,
// akurasi, rata deviasi — dievaluasi dari harga pasar AKTUAL
// (candle 1j Bybit → Gate → MEXC), bukan dari klaim internal.
// ============================================================
import fs from 'node:fs';
import crypto from 'node:crypto';

const DIR = '/home/z/my-project/db/elsa/bukti';
const F_LEDGER = `${DIR}/prediksi.jsonl`;
const F_KAL = `${DIR}/kalibrasi.json`;
const SIMBOL = 'ELSAUSDT';

export type JenisBukti = 'PRADUGA-ARAH' | 'PRADUGA-TANGGA' | 'LINTASAN-URUTAN' | 'LINTASAN-POLA';

export type EntriBukti = {
  id: string; at: string; jenis: JenisBukti;
  arah: 'NAIK' | 'TURUN' | 'NETRAL';
  hargaMulai: number;
  target: number | null; rentang: [number, number] | null;
  horizonJam: number; jatuhTempo: string;
  keterangan: string; sumber: string; hash: string;
  kind: 'PREDIKSI' | 'PENGADILAN';
  status?: 'TERBUKA';
  hasil?: {
    at: string; hargaRealisasi: number; tercapai: 'DITEPATI' | 'GAGAL' | 'MELEWAT';
    selisihArahPct: number; deviasiTargetPct: number | null;
    sentuhJam: number | null; sumberHarga: string;
  };
};

// ---------------- sumber harga AKTUAL (bukan internal klaim) ----------------
type C1h = { t: number; o: number; h: number; l: number; c: number };

async function candle1h(): Promise<{ data: C1h[]; sumber: string }> {
  try {
    const r = await fetch(`https://api.bybit.com/v5/market/kline?category=spot&symbol=${SIMBOL}&interval=60&limit=200`, { signal: AbortSignal.timeout(12_000), cache: 'no-store' });
    const j = (await r.json()) as { result?: { list?: string[][] } };
    const d = (j.result?.list ?? []).map((a) => ({ t: Number(a[0]), o: parseFloat(a[1]), h: parseFloat(a[2]), l: parseFloat(a[3]), c: parseFloat(a[4]) })).filter((c) => c.t > 0 && c.c > 0).sort((a, b) => a.t - b.t);
    if (d.length) return { data: d, sumber: 'Bybit 1h spot (BUKTI venue)' };
  } catch { /* cadangan menyusul */ }
  try {
    const j = await fetch('https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=ELSA_USDT&interval=1h&limit=200', { signal: AbortSignal.timeout(12_000), cache: 'no-store' }).then((r) => r.json()) as { t?: string; o?: string; h?: string; l?: string; c?: string }[];
    const d = (Array.isArray(j) ? j : []).map((a) => ({ t: Number(a.t) * 1000, o: Number(a.o), h: Number(a.h), l: Number(a.l), c: Number(a.c) })).filter((c) => c.t > 0 && c.c > 0);
    if (d.length) return { data: d, sumber: 'Gate 1h spot (Bybit ditolak)' };
  } catch { /* cadangan terakhir */ }
  try {
    const j = await fetch(`https://api.mexc.com/api/v3/klines?symbol=${SIMBOL}&interval=1h&limit=200`, { signal: AbortSignal.timeout(12_000), cache: 'no-store' }).then((r) => r.json()) as (string | number)[][];
    const d = (Array.isArray(j) ? j : []).map((a) => ({ t: Number(a[0]), o: Number(a[1]), h: Number(a[2]), l: Number(a[3]), c: Number(a[4]) })).filter((c) => c.t > 0 && c.c > 0).sort((a, b) => a.t - b.t);
    if (d.length) return { data: d, sumber: 'MEXC 1h spot (Bybit/Gate ditolak)' };
  } catch { /* diakui jujur */ }
  return { data: [], sumber: 'semua venue 1h menolak — pengadilan ditunda (bukan mengarang)' };
}

// ---------------- catat prediksi (dipanggil organ praduga/lintasan) ----------------
function muatLedger(): EntriBukti[] {
  try {
    if (!fs.existsSync(F_LEDGER)) return [];
    return fs.readFileSync(F_LEDGER, 'utf8').trim().split('\n').filter(Boolean).slice(-1200)
      .map((b) => { try { return JSON.parse(b) as EntriBukti; } catch { return null; } })
      .filter((b): b is EntriBukti => b !== null);
  } catch { return []; }
}

function tulisEntri(e: EntriBukti): void {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.appendFileSync(F_LEDGER, JSON.stringify(e) + '\n');
  } catch { /* disk penuh — berikutnya mencoba */ }
}

export async function catatPraduga(d: { at: string; hargaKini: number; vonis: { arah: 'NAIK' | 'TURUN' | 'TANPA_LEG'; kode: string; skor: number }; tanggaNaik: { harga: number; etaHari: number; jenis: string; peluang: number | null }[]; tanggaTurun: { harga: number; etaHari: number; jenis: string; peluang: number | null }[] }): Promise<void> {
  const jamKunci = new Date().toISOString().slice(0, 13); // satu kunci per jam — anti banjir
  const entri: EntriBukti[] = [];
  // 1) arah vonis parabola — diadili 12 jam
  if (d.vonis.arah !== 'TANPA_LEG' && d.vonis.skor > 0 && d.hargaKini > 0) {
    const id = crypto.createHash('sha256').update(`PRADUGA-ARAH|${d.vonis.arah}|${d.hargaKini.toFixed(5)}|${jamKunci}`).digest('hex').slice(0, 16);
    entri.push({
      id, at: d.at, jenis: 'PRADUGA-ARAH', arah: d.vonis.arah, hargaMulai: d.hargaKini, target: null, rentang: null,
      horizonJam: 12, jatuhTempo: new Date(Date.parse(d.at) + 12 * 3600_000).toISOString(),
      keterangan: `vonis ${d.vonis.kode} skor ${d.vonis.skor}/100 — dikunci SEBELUM harga 12 jam diketahui`,
      sumber: 'praduga.getPraduga (candle venue nyata)', hash: crypto.createHash('sha256').update(`${id}|${d.vonis.kode}|${d.vonis.skor}`).digest('hex').slice(0, 16), kind: 'PREDIKSI', status: 'TERBUKA',
    });
  }
  // 2) tangga terdekat (level + ETA) — diadili dengan sentuh level
  const tanggaArah = d.tanggaNaik.length ? 'NAIK' : d.tanggaTurun.length ? 'TURUN' : null;
  if (tanggaArah && d.hargaKini > 0) {
    const t = (tanggaArah === 'NAIK' ? d.tanggaNaik : d.tanggaTurun)[0];
    if (t?.harga > 0 && Math.abs((t.harga - d.hargaKini) / d.hargaKini) * 100 > 0.4) { // target beda nyata
      const hJ = Math.min(72, Math.max(6, Math.round(t.etaHari * 24)));
      const id = crypto.createHash('sha256').update(`PRADUGA-TANGGA|${tanggaArah}|${t.harga.toFixed(5)}|${jamKunci}`).digest('hex').slice(0, 16);
      entri.push({
        id, at: d.at, jenis: 'PRADUGA-TANGGA', arah: tanggaArah, hargaMulai: d.hargaKini, target: t.harga, rentang: null,
        horizonJam: hJ, jatuhTempo: new Date(Date.parse(d.at) + hJ * 3600_000).toISOString(),
        keterangan: `anak tangga ${t.jenis} $${t.harga} — peluang ${t.peluang !== null ? Math.round(t.peluang * 100) + '%' : 'NULL (sampel <3 leg)'} · ETA decay 0,72 (J2)`,
        sumber: 'praduga.bangunTangga (Fibonacci scale-free)', hash: crypto.createHash('sha256').update(`${id}|${t.jenis}|${t.harga}`).digest('hex').slice(0, 16), kind: 'PREDIKSI', status: 'TERBUKA',
      });
    }
  }
  const bukaAda = new Set(muatLedger().filter((x) => x.kind === 'PREDIKSI' && x.status === 'TERBUKA').map((x) => `${x.jenis}|${x.arah}|${x.target?.toFixed(5) ?? '-'}`));
  const hashPernahP = new Set(muatLedger().map((x) => x.hash));
  for (const e of entri) {
    if (hashPernahP.has(e.hash)) continue;
    const kunci = `${e.jenis}|${e.arah}|${e.target?.toFixed(5) ?? '-'}`;
    if (bukaAda.has(kunci)) continue; // prediksi serupa masih terbuka — jangan duplikat
    tulisEntri(e);
  }
}

export async function catatLintasan(j: { at: string; harga: number; pola: { pola: string; arahPertama: 'NAIK' | 'TURUN' } | null; urutan: { harga: number; sisi: 'ATAS' | 'BAWAH'; jenis: string }[] | null; terbuka?: { id: string; pola: string; arahPertama: 'NAIK' | 'TURUN'; m1Harga: number; deadlineAt: string; keyakinan: number }[] }): Promise<void> {
  if (!(j.harga > 0)) return;
  const jamKunci = new Date().toISOString().slice(0, 13);
  const entri: EntriBukti[] = [];
  const sudahPernah = new Set(muatLedger().map((x) => x.id));
  const hashPernah = new Set(muatLedger().map((x) => x.hash));
  // 0) salinan BUKTI prediksi pola lintasan yang TERBUKA — audit empiris
  //    independen (bukti menilai dari harga aktual, bukan kalibrasi internal)
  for (const t of j.terbuka ?? []) {
    if (sudahPernah.has(`pol-${t.id}`)) continue;
    const hJ = Math.min(72, Math.max(2, Math.round((Date.parse(t.deadlineAt) - Date.parse(j.at)) / 3_600_000) || 6));
    entri.push({
      id: `pol-${t.id}`, at: j.at, jenis: 'LINTASAN-POLA', arah: t.arahPertama, hargaMulai: j.harga, target: null, rentang: null,
      horizonJam: hJ, jatuhTempo: t.deadlineAt,
      keterangan: `pola ${t.pola} (M1 $${t.m1Harga}) keyakinan ${Math.round(t.keyakinan * 100)}% — salinan bukti independen prediksi internal lintasan`,
      sumber: 'lintasan.keyakinanTerbuka', hash: crypto.createHash('sha256').update(`pol-${t.id}|${t.pola}`).digest('hex').slice(0, 16), kind: 'PREDIKSI', status: 'TERBUKA',
    });
  }
  // 1) M1 — magnet pertama yang DIKLAIM ditarik duluan — diadili sentuh 6 jam
  const m1 = j.urutan && j.urutan.length > 0 ? j.urutan[0] : undefined;
  if (m1 && m1.harga > 0 && Math.abs((m1.harga - j.harga) / j.harga) * 100 > 0.4) {
    const arah = m1.sisi === 'ATAS' ? 'NAIK' : 'TURUN';
    const id = crypto.createHash('sha256').update(`LINTASAN-URUTAN|${arah}|${m1.harga.toFixed(5)}|${jamKunci}`).digest('hex').slice(0, 16);
    entri.push({
      id, at: j.at, jenis: 'LINTASAN-URUTAN', arah, hargaMulai: j.harga, target: m1.harga, rentang: null,
      horizonJam: 6, jatuhTempo: new Date(Date.parse(j.at) + 6 * 3600_000).toISOString(),
      keterangan: `M1 ${m1.jenis} $${m1.harga} (${m1.sisi}) — klaim DITARIK DULU; dikunci sebelum perjalanan harga`,
      sumber: 'lintasan.denyutLintasan (TARIKAN terbuka)', hash: crypto.createHash('sha256').update(`${id}|${m1.jenis}`).digest('hex').slice(0, 16), kind: 'PREDIKSI', status: 'TERBUKA',
    });
  }
  // 2) pola — arah gerak pertama — diadili 12 jam
  if (j.pola) {
    const id = crypto.createHash('sha256').update(`LINTASAN-POLA|${j.pola.pola}|${j.pola.arahPertama}|${j.harga.toFixed(5)}|${jamKunci}`).digest('hex').slice(0, 16);
    entri.push({
      id, at: j.at, jenis: 'LINTASAN-POLA', arah: j.pola.arahPertama, hargaMulai: j.harga, target: null, rentang: null,
      horizonJam: 12, jatuhTempo: new Date(Date.parse(j.at) + 12 * 3600_000).toISOString(),
      keterangan: `pola ${j.pola.pola} — arah pertama ${j.pola.arahPertama}; dikunci sebelum hasil`,
      sumber: 'lintasan.bacaPola', hash: crypto.createHash('sha256').update(`${id}|${j.pola.pola}`).digest('hex').slice(0, 16), kind: 'PREDIKSI', status: 'TERBUKA',
    });
  }
  const bukaAda = new Set(muatLedger().filter((x) => x.kind === 'PREDIKSI' && x.status === 'TERBUKA').map((x) => `${x.jenis}|${x.arah}|${x.target?.toFixed(5) ?? '-'}`));
  for (const e of entri) {
    if (hashPernah.has(e.hash)) continue; // kunci kuat — hash konten, bukan hanya id
    if (sudahPernah.has(e.id)) continue; // salinan pol- sudah pernah dicatat
    if (e.jenis === 'LINTASAN-POLA' && e.id.startsWith('pol-')) { tulisEntri(e); continue; }
    if (bukaAda.has(`${e.jenis}|${e.arah}|${e.target?.toFixed(5) ?? '-'}`)) continue;
    tulisEntri(e);
  }
}

// ---------------- pengadilan (dipanggil organ bukti tiap 10 mnt) ----------------
export async function adiliPrediksiTertunda(): Promise<Record<string, unknown>> {
  const ledger = muatLedger();
  const terbuka = ledger.filter((e) => e.kind === 'PREDIKSI' && e.status === 'TERBUKA');
  const kini = Date.now();
  const { data: cs, sumber } = await candle1h();
  if (!cs.length) return { catatan: `pengadilan ditunda — ${sumber}`, nTerbuka: terbuka.length, nDiadili: 0 };
  const hargaKini = cs[cs.length - 1].c;
  let diadili = 0;
  for (const e of terbuka) {
    const tempo = Date.parse(e.jatuhTempo);
    if (kini < tempo) continue; // belum jatuh tempo — jangan adili prematur (anti-kecolongan)
    const atMs = Date.parse(e.at);
    const csJendela = cs.filter((c) => c.t >= atMs - 3_600_000 && c.t <= Math.min(tempo + 3_600_000, kini));
    if (!csJendela.length) continue; // jendela belum terbaca — nanti lagi, jujur
    const hargaAkhir = csJendela[csJendela.length - 1].c;
    const selisihArahPct = ((hargaAkhir - e.hargaMulai) / e.hargaMulai) * 100;
    let sentuhJam: number | null = null;
    let tercapai: 'DITEPATI' | 'GAGAL' | 'MELEWAT';
    let deviasiTargetPct: number | null = null;
    if (e.target !== null) {
      // target level: DITEPATI bila tersentuh dalam jendela; deviasi = harga akhir vs target
      for (const c of csJendela) {
        if ((e.arah === 'NAIK' && c.h >= e.target) || (e.arah === 'TURUN' && c.l <= e.target)) { sentuhJam = c.t; break; }
      }
      deviasiTargetPct = ((hargaAkhir - e.target) / e.target) * 100;
      tercapai = sentuhJam !== null ? 'DITEPATI' : 'MELEWAT';
    } else {
      // arah: selisih ±0,3% ambang jujur (noise di bawah itu tidak diklaim)
      const ambang = 0.3;
      const searah = e.arah === 'NAIK' ? selisihArahPct >= ambang : selisihArahPct <= -ambang;
      const lawan = e.arah === 'NAIK' ? selisihArahPct <= -ambang : selisihArahPct >= ambang;
      tercapai = searah ? 'DITEPATI' : lawan ? 'GAGAL' : 'MELEWAT';
    }
    tulisEntri({
      ...e, kind: 'PENGADILAN',
      hasil: { at: new Date().toISOString(), hargaRealisasi: hargaAkhir, tercapai, selisihArahPct: Math.round(selisihArahPct * 100) / 100, deviasiTargetPct: deviasiTargetPct !== null ? Math.round(deviasiTargetPct * 100) / 100 : null, sentuhJam, sumberHarga: sumber },
    });
    diadili++;
  }
  // kalibrasi per jenis — pasangkan prediksi ↔ pengadilan
  const pengadilan = new Map<string, EntriBukti>();
  for (const b of muatLedger()) if (b.kind === 'PENGADILAN' && b.hasil) pengadilan.set(b.id, b);
  const perJenis: Record<string, { n: number; benar: number; gagal: number; lewat: number; akurasi: number | null; rataDeviasiTargetPct: number | null; rataSelisihArahPct: number | null }> = {};
  for (const p of ledger.filter((x) => x.kind === 'PREDIKSI')) {
    const h = pengadilan.get(p.id);
    if (!h?.hasil) continue;
    const s = (perJenis[p.jenis] ??= { n: 0, benar: 0, gagal: 0, lewat: 0, akurasi: null, rataDeviasiTargetPct: null, rataSelisihArahPct: null });
    s.n++;
    if (h.hasil.tercapai === 'DITEPATI') s.benar++;
    else if (h.hasil.tercapai === 'GAGAL') s.gagal++;
    else s.lewat++;
    s.rataSelisihArahPct = s.rataSelisihArahPct === null ? h.hasil.selisihArahPct : Math.round((s.rataSelisihArahPct * 0.8 + h.hasil.selisihArahPct * 0.2) * 100) / 100;
    if (h.hasil.deviasiTargetPct !== null) s.rataDeviasiTargetPct = s.rataDeviasiTargetPct === null ? h.hasil.deviasiTargetPct : Math.round((s.rataDeviasiTargetPct * 0.8 + h.hasil.deviasiTargetPct * 0.2) * 100) / 100;
  }
  for (const s of Object.values(perJenis)) s.akurasi = s.n > 0 ? Math.round((s.benar / s.n) * 1000) / 10 : null;
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(F_KAL, JSON.stringify({ at: new Date().toISOString(), sumberHarga: sumber, hargaKini, perJenis, catatan: 'akurasi dihitung DARI harga pasar aktual (candle 1j), bukan keyakinan internal; prediksi tidak pernah diubah (anti-repaint)' }, null, 1));
  } catch { /* abai */ }
  return { catatan: `pengadilan jalan — ${sumber}`, nTerbuka: terbuka.length, nDiadili: diadili, nJenis: Object.keys(perJenis).length };
}

export function bacaKalibrasi(): unknown {
  try { return JSON.parse(fs.readFileSync(F_KAL, 'utf8')); } catch { return null; }
}
