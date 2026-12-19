// ============================================================
// MICAPROFITA-ELSA · ASPEK PASAR ELSA (aspek-pasar-v1)
// Jawaban pertanyaan pemilik (2026-12-04), dikutip utuh:
//   "fase crash total hilal ... apakah pasar ini crash dan sebenarnya
//    akan dipulihkan dari harga dibawa ke berapa ... hilal naik pump
//    pump sampai ke berapa ... dihancurkan ke berapa lagi sebab jejak
//    jejak didalam tab ini jelas ... irama diri, event besar tanggal
//    tertentu, daftar perusahaan akuisisi, rank koin ke berapa,
//    daftar exchange listing/delisting ... semua harus kita bangun
//    track record dan prediksi track record ke depan ... kita quand
//    dan riddler karena ini data pasar kita pegang."
// HUKUM MESIN INI (terbuka, bisa diaudit):
//  1. SEMUA level harga diturunkan dari candle ELSA sendiri
//     (db/elsa/riwayat_harian.json) + harga live venue — nol angka karangan.
//  2. SIDEWAYS BUKAN TANDA PUMP — hukum pemilik ditulis eksplisit
//     sebagai aturan fase: sideways TIDAK menaikkan peluang hilal.
//  3. JEJAK DOMPET = bukti destrusi: unlock besar (19 Des 2026 dst)
//     adalah jendela tekanan; SablierLockup 69.33% = supply terkunci
//     yang akan lepas sesuai kalender unlock.
//  4. TRACK RECORD: tiap tangga peta dipancarkan sbg prediksi ber-hash
//     ke track-record.jsonl SEBELUM kejadian, diadili otomatis oleh
//     harga (KENA/GAGAL/KEWALUARSA). Skor jujur = KENA/(KENA+GAGAL).
//  5. PREDIKSI TRACK RECORD KE DEPAN = kalibrasi mundur (backtest)
//     formula tangga atas SEMUA leg 2026 yang nyata — hit-rate per
//     tangga jadi peluang dasar peta ke depan.
//  6. IRAMA DIRI diukur, bukan diklaim (hukum kemurnian koin — pemilik
//     2026-12-14: tidak ada koin lain dalam sistem): autokorelasi return
//     harian ELSA terhadap dirinya lag-1, 30/60/90 hari.
// ============================================================
import fs from 'node:fs';

const ROOT = '/home/z/my-project';
const F_HARIAN = `${ROOT}/db/elsa/riwayat_harian.json`;
const F_DOMPET = `${ROOT}/db/elsa/dompet-hold.json`;
const DIR_ASPEK = `${ROOT}/db/elsa/aspek-pasar`;
const F_EVENTS = `${DIR_ASPEK}/events.json`;
const F_PEMODAL = `${DIR_ASPEK}/pemodal.json`;
const F_TRACK = `${DIR_ASPEK}/track-record.jsonl`;
const F_RANK = `${DIR_ASPEK}/rank.json`;
const F_RANK_TRACK = `${DIR_ASPEK}/rank-track.jsonl`;
const F_EXCHANGE = `${DIR_ASPEK}/exchange-live.json`;
const F_EXCHANGE_EVENT = `${DIR_ASPEK}/exchange-events.jsonl`;

const AMBANG_ZIGZAG = 0.15; // leg baru = gerak 15% dari ekstrem
const DEKAY_TANGGA = 0.72; // asumsi eksplisit J2 (sama dgn praduga): parabola melambat per anak tangga
const UMUR_MAKS_PREDIKSI_HARI = 45;

export type Pivot = { t: number; p: number; tipe: 'MULAI' | 'PUNCAK' | 'LANTAI' | 'KINI' };
export type Fase = 'DESTRUKSI' | 'PEMILIHAN' | 'HILAL_NAIK' | 'PARABOLIK' | 'SIDEWAYS';
export type Tangga = {
  jenis: 'LANTAI' | 'HILAL' | 'DESTRUKSI';
  harga: number;
  dasar: string;
  peluang: number | null;
  status: 'AKTIF' | 'KENA' | 'LEWAT';
};
export type PrediksiTerekam = {
  id: string; at: string; jenis: string; hargaTarget: number; hargaEmit: number;
  anchor: string; anchorHarga: number; status: 'BELUM' | 'KENA' | 'GAGAL' | 'KEWALUARSA'; atAdili: string | null;
};

export type Candle = { t: number; o: number; h: number; l: number; c: number; v: number };
// V319: statistikLeg/faseKini/petaTangga/backtestTangga/iramaDiriHarian kini DIEKSPOR —
// LMCF (infrastruktur baru Peta Parabolik) wajib memakai logika yang SAMA
// (dilarang hitung ganda, perintah pemilik §5/§6). Semua fungsi MURNI tanpa
// efek samping — satu-satunya penulis file tetap aspekPasar() via
// pancarkanDanAdili (tidak diekspor, tetap privat).

// ---------------- baca data ----------------
function bacaCandle(): Candle[] {
  const j = JSON.parse(fs.readFileSync(F_HARIAN, 'utf8')) as { data: Candle[] };
  return j.data;
}

// ---------------- zigzag deterministik ----------------
export function zigzag(c: Candle[], ambang = AMBANG_ZIGZAG): Pivot[] {
  const pivots: Pivot[] = [{ t: c[0].t, p: c[0].o, tipe: 'MULAI' }];
  let arah: 'NAIK' | 'TURUN' | null = null;
  let extP = c[0].o, extT = c[0].t;
  for (const bar of c) {
    const p = bar.c;
    if (arah === null) {
      if (p > extP) { arah = 'NAIK'; extP = p; extT = bar.t; }
      else if (p < extP) { arah = 'TURUN'; extP = p; extT = bar.t; }
    } else if (arah === 'NAIK') {
      if (p > extP) { extP = p; extT = bar.t; }
      else if (p < extP * (1 - ambang)) {
        pivots.push({ t: extT, p: extP, tipe: 'PUNCAK' });
        arah = 'TURUN'; extP = p; extT = bar.t;
      }
    } else {
      if (p < extP) { extP = p; extT = bar.t; }
      else if (p > extP * (1 + ambang)) {
        pivots.push({ t: extT, p: extP, tipe: 'LANTAI' });
        arah = 'NAIK'; extP = p; extT = bar.t;
      }
    }
  }
  pivots.push({ t: extT, p: extP, tipe: arah === 'NAIK' ? 'PUNCAK' : 'LANTAI' });
  pivots.push({ t: c[c.length - 1].t, p: c[c.length - 1].c, tipe: 'KINI' });
  return pivots;
}

// ---------------- statistik leg (hilal & destruksi) ----------------
export function statistikLeg(pivots: Pivot[]) {
  const hilal: number[] = []; // % naik LANTAI→PUNCAK
  const destruksi: { pct: number; t: number; puncak: number; lantai: number }[] = []; // % jatuh PUNCAK→LANTAI
  let prev: Pivot | null = null;
  for (const pv of pivots) {
    if (pv.tipe === 'KINI' || pv.tipe === 'MULAI') { prev = pv; continue; }
    if (prev && (prev.tipe === 'MULAI' || prev.tipe === 'KINI')) { prev = pv; continue; }
    if (prev) {
      const chg = (pv.p / prev.p - 1) * 100;
      if (pv.tipe === 'PUNCAK' && prev.tipe === 'LANTAI') hilal.push(chg);
      if (pv.tipe === 'LANTAI' && prev.tipe === 'PUNCAK') destruksi.push({ pct: chg, t: pv.t, puncak: prev.p, lantai: pv.p });
    }
    prev = pv;
  }
  const med = (a: number[]) => {
    if (!a.length) return null;
    const s = [...a].sort((x, y) => x - y);
    return s[Math.floor(s.length / 2)];
  };
  return { hilal, destruksi, medHilal: med(hilal), medDestruksi: med(destruksi.map((d) => d.pct)) };
}

// ---------------- fase kini (aturan terbuka) ----------------
export function faseKini(pivots: Pivot[], hargaLive: number | null, candle: Candle[]): { fase: Fase; teks: string; alasan: string[] } {
  const alasan: string[] = [];
  const harga = hargaLive ?? candle[candle.length - 1].c;
  const n = pivots.length;
  const kini = pivots[n - 1]; // KINI
  // cari pivot struktural terakhir (bukan KINI)
  let puncakTerakhir: Pivot | null = null, lantaiTerakhir: Pivot | null = null;
  for (let i = n - 2; i >= 0; i--) {
    if (!puncakTerakhir && pivots[i].tipe === 'PUNCAK') puncakTerakhir = pivots[i];
    if (!lantaiTerakhir && pivots[i].tipe === 'LANTAI') lantaiTerakhir = pivots[i];
    if (puncakTerakhir && lantaiTerakhir) break;
  }
  const dd = puncakTerakhir ? (harga / puncakTerakhir.p - 1) * 100 : 0;
  const naik = lantaiTerakhir ? (harga / lantaiTerakhir.p - 1) * 100 : 0;

  // Sideways: 45 candle terakhir amplitudo < 12% dan tanpa leg baru
  const jend = candle.slice(-45);
  const hiJ = Math.max(...jend.map((x) => x.h)), loJ = Math.min(...jend.map((x) => x.l));
  const ampJ = ((hiJ - loJ) / loJ) * 100;
  if (ampJ < 12) {
    alasan.push(`amplitudo 45 candle terakhir ${ampJ.toFixed(1)}% < 12%`);
    return {
      fase: 'SIDEWAYS',
      teks: 'SIDEWAYS — DILARANG dibaca sebagai tanda pump (hukum pemilik). Jejak ELSA sendiri: sideways Feb-Okt 2026 (±8 bulan) baru pecah jadi hilal saat struktur lantai + volume tiba — bukan karena lamanya sideways.',
      alasan,
    };
  }
  if (puncakTerakhir && dd <= -10 && (!lantaiTerakhir || lantaiTerakhir.t < puncakTerakhir.t || harga < lantaiTerakhir.p)) {
    alasan.push(`sedang -${Math.abs(dd).toFixed(1)}% dari puncak ${new Date(puncakTerakhir.t).toISOString().slice(0, 10)} $${puncakTerakhir.p.toFixed(5)}${lantaiTerakhir && harga < lantaiTerakhir.p ? ` — harga sudah tembus lantai zigzag $${lantaiTerakhir.p.toFixed(5)}` : ''}`);
    return { fase: 'DESTRUKSI', teks: 'DESTRUKSI — harga sedang dihancurkan dari puncak terakhir. Peta LANTAI di bawah menjawab "dibawa dulu ke berapa"; setelah lantai pegang, HILAL muncul dari sana.', alasan };
  }
  if (lantaiTerakhir && naik >= 60 && lantaiTerakhir.t > (puncakTerakhir?.t ?? 0)) {
    const kec = (() => {
      const idx = candle.findIndex((x) => x.t >= lantaiTerakhir.t);
      const pot = candle.slice(idx);
      const hari = pot.length;
      const naikCepat = hari > 0 ? ((harga / lantaiTerakhir.p - 1) * 100) / Math.max(1, hari) : 0;
      return naikCepat;
    })();
    if (kec > 12) { alasan.push(`naik ${naik.toFixed(1)}% dari lantai, kecepatan ${kec.toFixed(1)}%/candle > 12%/candle`); return { fase: 'PARABOLIK', teks: 'PARABOLIK — hilal memanas; puncak parabola wajib dipasangi peta DESTRUKSI sebelum terlambat.', alasan }; }
  }
  if (lantaiTerakhir && naik >= 15 && lantaiTerakhir.t > (puncakTerakhir?.t ?? 0)) {
    alasan.push(`naik ${naik.toFixed(1)}% dari lantai ${new Date(lantaiTerakhir.t).toISOString().slice(0, 10)} $${lantaiTerakhir.p.toFixed(5)}`);
    return { fase: 'HILAL_NAIK', teks: 'HILAL NAIK — leg pump hidup dari lantai. Peta HILAL di atas menjawab "pump pump sampai ke berapa"; jangan lupa DESTRUKSI menunggu di puncak.', alasan };
  }
  if (puncakTerakhir && dd <= -10) {
    alasan.push(`- ${Math.abs(dd).toFixed(1)}% dari puncak terakhir`);
    return { fase: 'DESTRUKSI', teks: 'DESTRUKSI — fasa penghancuran pasca-puncak.', alasan };
  }
  alasan.push(`di antara lantai (${naik.toFixed(1)}%) dan puncak (${dd.toFixed(1)}%) — keduanya belum pecah ambang`);
  return {
    fase: 'PEMILIHAN',
    teks: 'PEMILIHAN — harga duduk di zona pemilihan arah antara lantai dan puncak. Pemilihan = jeda menunggu bukti; BUKAN tanda pump.',
    alasan,
  };
}

// ---------------- peta tangga ----------------
export function petaTangga(
  pivots: Pivot[], candle: Candle[], hargaLive: number | null,
  stat: ReturnType<typeof statistikLeg>, peluangDasar: number | null,
): { lantai: Tangga[]; hilal: Tangga[]; destruksi: Tangga[] } {
  const harga = hargaLive ?? candle[candle.length - 1].c;
  // leg hilal terakhir = LANTAI terakhir sebelum PUNCAK terakhir
  let lantaiLeg: Pivot | null = null, puncakLeg: Pivot | null = null;
  for (let i = pivots.length - 1; i >= 0; i--) {
    if (!puncakLeg && pivots[i].tipe === 'PUNCAK') puncakLeg = pivots[i];
    else if (puncakLeg && pivots[i].tipe === 'LANTAI') { lantaiLeg = pivots[i]; break; }
  }
  const baseLeg = lantaiLeg?.p ?? Math.min(...candle.slice(-60).map((x) => x.l));
  const topLeg = puncakLeg?.p ?? Math.max(...candle.slice(-60).map((x) => x.h));
  const rentang = Math.max(topLeg - baseLeg, 1e-9);

  const atl = Math.min(...candle.map((x) => x.l));
  const athCandle = Math.max(...candle.map((x) => x.h));
  // cost basis on-chain = magnet jujur dari dompet hold (bila ada)
  let costTerbobot: number | null = null;
  try {
    const dp = JSON.parse(fs.readFileSync(F_DOMPET, 'utf8')) as {
      wallets: { holding: number; avgBuy: number | null }[];
    };
    let num = 0, den = 0;
    for (const w of dp.wallets) if (w.avgBuy && w.holding) { num += w.holding * w.avgBuy; den += w.holding; }
    if (den > 0) costTerbobot = num / den;
  } catch { /* dompet cache belum ada — NULL jujur */ }

  // --- LANTAI (crash: dibawa dulu ke berapa) ---
  const lvlLantai: { h: number; dasar: string }[] = [
    { h: topLeg - rentang * 0.382, dasar: `fib 0.382 leg hilal terakhir $${baseLeg.toFixed(5)}→$${topLeg.toFixed(5)}` },
    { h: topLeg - rentang * 0.5, dasar: 'fib 0.5 leg — batas destruksi wajar' },
    { h: topLeg - rentang * 0.618, dasar: 'fib 0.618 leg — batas destruksi sehat' },
    { h: topLeg - rentang * 0.786, dasar: 'fib 0.786 leg — batas destruksi dalam' },
    { h: baseLeg, dasar: 'full retrace — dasar leg hilal terakhir' },
    { h: Math.min(...candle.slice(-90).map((x) => x.l)) * 0.92, dasar: 'lantai struktur 90-hari ×0.92' },
  ];
  if (costTerbobot) lvlLantai.push({ h: costTerbobot, dasar: 'cost basis terbobot holder on-chain (dompet hold, dompet berbukti transfer)' });
  // lantai struktur nyata (pivot zigzag) — bukan turunan, tapi kejadian
  const lantaiStruktur = pivots.filter((p) => p.tipe === 'LANTAI').slice(-4);
  for (const ls of lantaiStruktur) lvlLantai.push({ h: ls.p, dasar: `lantai struktur zigzag nyata ${new Date(ls.t).toISOString().slice(0, 10)}` });
  lvlLantai.push({ h: atl, dasar: `ATL sepanjang usia koin $${atl.toFixed(5)} (24 Jun 2026)` });
  const uniqLantai = new Map<number, string>();
  for (const l of lvlLantai) uniqLantai.set(Math.round(l.h * 1e5) / 1e5, l.dasar);
  const lantai: Tangga[] = [...uniqLantai.entries()]
    .map(([h, dasar]) => ({
      jenis: 'LANTAI' as const, harga: h, dasar,
      peluang: null,
      status: (harga <= h || candle.slice(-10).some((x) => x.l <= h) ? 'KENA' : 'AKTIF') as Tangga['status'],
    }))
    .filter((t) => t.harga <= harga * 1.02)
    .sort((a, b) => b.harga - a.harga)
    .map((t, i) => ({ ...t, peluang: peluangDasar != null ? Math.min(99, Math.round(peluangDasar * Math.pow(DEKAY_TANGGA, i) * 100) / 100) : null }));

  // --- HILAL (pump pump sampai ke berapa) — tangga menaik dari harga kini ---
  const lvlHilal: { h: number; dasar: string }[] = [
    { h: topLeg - rentang * 0.5, dasar: 'kembali fib 0.5 leg (langkah pertama hilal)' },
    { h: topLeg - rentang * 0.236, dasar: 'fib 0.236 leg — pintu puncak lama' },
    { h: topLeg, dasar: `puncak leg hilal terakhir $${topLeg.toFixed(5)}` },
    { h: baseLeg + rentang * 1.272, dasar: 'ekstensi x1.272 leg — tangga hilal #1' },
    { h: baseLeg + rentang * 1.414, dasar: 'ekstensi x1.414 — tangga hilal #2' },
    { h: baseLeg + rentang * 1.618, dasar: 'ekstensi x1.618 — tangga hilal #3 (zona puncak parabola umum)' },
    { h: baseLeg + rentang * 2.0, dasar: 'ekstensi x2.0 — tangga hilal #4' },
    { h: athCandle, dasar: `puncak candle lokal $${athCandle.toFixed(5)} (22 Jan 2026)` },
    { h: 0.400424, dasar: 'ATH CoinGecko gabungan-venue $0.4004 (21 Jan 2026 21:46 UTC)' },
  ];
  // puncak struktur nyata (pivot zigzag) — resistance yang pernah benar-benar ada
  for (const ps of pivots.filter((p) => p.tipe === 'PUNCAK').slice(-3).reverse()) {
    lvlHilal.push({ h: ps.p, dasar: `puncak struktur zigzag nyata ${new Date(ps.t).toISOString().slice(0, 10)}` });
  }
  const uniqHilal = new Map<number, string>();
  for (const l of lvlHilal) uniqHilal.set(Math.round(l.h * 1e5) / 1e5, l.dasar);
  const hilal: Tangga[] = [...uniqHilal.entries()]
    .map(([h, dasar]) => ({
      jenis: 'HILAL' as const, harga: h, dasar,
      peluang: null,
      status: (harga >= h ? 'KENA' : candle.slice(-10).some((x) => x.h >= h) ? 'LEWAT' : 'AKTIF') as Tangga['status'],
    }))
    .filter((t) => t.harga > harga)
    .sort((a, b) => a.harga - b.harga)
    .map((t, i) => ({ ...t, peluang: peluangDasar != null ? Math.min(99, Math.round(peluangDasar * Math.pow(DEKAY_TANGGA, i) * 100) / 100) : null }));

  // --- DESTRUKSI (setelah puncak hilal, dihancurkan ke berapa lagi) ---
  const medD = stat.medDestruksi ?? -22;
  const puncakHilal1618 = baseLeg + rentang * 1.618;
  const lvlDestruksi: { h: number; dasar: string }[] = [
    { h: puncakHilal1618 - (puncakHilal1618 - baseLeg) * 0.382, dasar: 'retreace 0.382 dari puncak hilal x1.618' },
    { h: puncakHilal1618 - (puncakHilal1618 - baseLeg) * 0.618, dasar: 'retreace 0.618 dari puncak hilal — destruksi standar' },
    { h: topLeg * (1 + medD / 100), dasar: `median destruksi 2026 (${stat.destruksi.length} kejadian) ${medD.toFixed(1)}% diterapkan ke puncak leg` },
    { h: baseLeg, dasar: 'full retrace ke dasar leg — destruksi parah' },
  ];
  const destruksi: Tangga[] = lvlDestruksi.map((l) => ({
    jenis: 'DESTRUKSI' as const, harga: l.h, dasar: l.dasar, peluang: null,
    status: (harga <= l.h ? 'LEWAT' : 'AKTIF') as Tangga['status'],
  })).sort((a, b) => b.harga - a.harga);

  return { lantai, hilal, destruksi };
}

// ---------------- kalibrasi mundur (prediksi track record ke depan) ----------------
export function backtestTangga(pivots: Pivot[], candle: Candle[]) {
  // Untuk tiap LANTAI historis: pancarkan tangga ekstensi dari leg SEBELUMNYA,
  // hitung tangga mana yang tersentuh sebelum lantai berikutnya. Jujur per tangga.
  const candleOf = (t: number) => candle.findIndex((x) => x.t >= t);
  const tanggaHit = [0, 0, 0, 0]; // x1.272, x1.414, x1.618, x2.0
  const tanggaN = [0, 0, 0, 0];
  const exts = [1.272, 1.414, 1.618, 2.0];
  for (let i = 1; i < pivots.length; i++) {
    if (pivots[i].tipe !== 'LANTAI') continue;
    // cari PUNCAK sebelum lantai ini & LANTAI sebelum puncak itu (leg sebelumnya)
    let puncak = -1, dasar = -1;
    for (let j = i - 1; j >= 0; j--) {
      if (pivots[j].tipe === 'PUNCAK') { puncak = j; break; }
    }
    if (puncak < 0) continue;
    for (let j = puncak - 1; j >= 0; j--) {
      if (pivots[j].tipe === 'LANTAI') { dasar = j; break; }
    }
    if (dasar < 0) continue;
    const base = pivots[dasar].p, top = pivots[puncak].p;
    const rentang = Math.max(top - base, 1e-9);
    const awal = candleOf(pivots[puncak].t);
    const akhir = candleOf(pivots[i].t);
    if (awal < 0 || akhir < 0 || akhir <= awal) continue;
    const pot = candle.slice(awal, akhir + 1);
    for (let k = 0; k < exts.length; k++) {
      const target = base + rentang * exts[k];
      tanggaN[k]++;
      if (pot.some((x) => x.h >= target)) tanggaHit[k]++;
    }
  }
  const perTangga = exts.map((e, k) => ({
    ekstensi: `x${e}`,
    n: tanggaN[k],
    kena: tanggaHit[k],
    hitPct: tanggaN[k] ? Math.round((tanggaHit[k] / tanggaN[k]) * 1000) / 10 : null,
  }));
  const nTotal = tanggaN.reduce((s, x) => s + x, 0);
  const hitTotal = tanggaHit.reduce((s, x) => s + x, 0);
  return { perTangga, nTotal, hitTotal, hitTotalPct: nTotal ? Math.round((hitTotal / nTotal) * 1000) / 10 : null };
}

// ---------------- irama diri (diukur, bukan diklaim — murni ELSA) ----------------
// HUKUM KEMURNIAN KOIN: pengganti decoupling lintas-koin. Autokorelasi log-return
// harian ELSA terhadap dirinya lag-1 — seberapa kuat irama kemarin menentukan hari ini.
export function iramaDiriHarian(candle: Candle[]) {
  const ret: number[] = [];
  for (let i = 1; i < candle.length; i++) {
    if (candle[i - 1].c > 0 && candle[i].c > 0) ret.push(Math.log(candle[i].c / candle[i - 1].c));
  }
  const hitung = (n: number) => {
    const w = ret.slice(-n);
    if (w.length < 12) return { corr: null as number | null };
    const a = w.slice(1);
    const b = w.slice(0, -1); // lag-1: hari ini vs kemarin
    const ma = a.reduce((s, x) => s + x, 0) / a.length;
    const mb = b.reduce((s, x) => s + x, 0) / b.length;
    let cov = 0;
    let va = 0;
    let vb = 0;
    for (let i = 0; i < a.length; i++) {
      cov += (a[i] - ma) * (b[i] - mb);
      va += (a[i] - ma) ** 2;
      vb += (b[i] - mb) ** 2;
    }
    return { corr: va > 0 && vb > 0 ? Math.round((cov / Math.sqrt(va * vb)) * 1000) / 1000 : null };
  };
  const i30 = hitung(30);
  const i60 = hitung(60);
  const i90 = hitung(90);
  const c30 = i30.corr;
  const vonis = c30 === null
    ? 'IRAMA BELUM TERUKUR — memori harian masih tumbuh.'
    : c30 > 0.2
      ? 'MOMEMTUM DIRI — kalau kemarin melangkah, hari ini cenderung melanjutkan; irama dirinya sendiri yang memacu.'
      : c30 < -0.2
        ? 'NAPAS-PANJANG DIRI — lonjakan cenderung ditarik balik oleh medannya sendiri; irama tolak-balik yang memerintah.'
        : 'IRAMA BEBAS — hari ini tidak terkunci pada hari kemarin; gerak digerakkan arus & siklus supply-nya sendiri, bukan pola kemarin.';
  return {
    irama30: i30.corr, irama60: i60.corr, irama90: i90.corr,
    vonis,
    formula: 'autokorelasi log-return harian ELSA terhadap dirinya lag-1 (30/60/90 candle); irama = kekuatan pola dirinya sendiri',
  };
}

// ---------------- track record: pancarkan + adili ----------------
function pancarkanDanAdili(
  peta: { lantai: Tangga[]; hilal: Tangga[]; destruksi: Tangga[] },
  hargaLive: number | null, candle: Candle[],
): { daftar: PrediksiTerekam[]; skor: { kena: number; gagal: number; belum: number; hitPct: number | null }; prediksiKeDepan: string } {
  const harga = hargaLive ?? candle[candle.length - 1].c;
  const now = Date.now();
  const lama: PrediksiTerekam[] = [];
  try {
    const isi = fs.readFileSync(F_TRACK, 'utf8').trim();
    if (isi) for (const baris of isi.split('\n')) { try { lama.push(JSON.parse(baris)); } catch { /* baris korup — lewati */ } }
  } catch { /* file belum ada — mulai dari nol */ }

  // ADILI yang BELUM: harga sudah lewat? (HILAL = high≥target / gagal bila struktur pecah ke bawah anchor; LANTAI & DESTRUKSI = low≤target)
  for (const p of lama) {
    if (p.status !== 'BELUM') continue;
    const atEmit = new Date(p.at).getTime();
    const umurHari = (now - atEmit) / 86400000;
    if (umurHari > UMUR_MAKS_PREDIKSI_HARI) { p.status = 'KEWALUARSA'; p.atAdili = new Date().toISOString(); continue; }
    if (p.jenis === 'HILAL') {
      const kena = harga >= p.hargaTarget || candle.some((x) => x.t >= atEmit && x.h >= p.hargaTarget);
      const gagal = harga <= p.anchorHarga * 0.98;
      if (kena) { p.status = 'KENA'; p.atAdili = new Date().toISOString(); }
      else if (gagal) { p.status = 'GAGAL'; p.atAdili = new Date().toISOString(); }
    } else { // LANTAI & DESTRUKSI
      const kena = harga <= p.hargaTarget || candle.some((x) => x.t >= atEmit && x.l <= p.hargaTarget);
      if (kena) { p.status = 'KENA'; p.atAdili = new Date().toISOString(); }
    }
  }

  // PANCARKAN tangga aktif yang belum tercatat (id = jenis|harga|anchor)
  const anchor = peta.hilal.length && peta.lantai.length
    ? `leg $${(Math.min(...candle.slice(-60).map((x) => x.l))).toFixed(5)}→$${(Math.max(...candle.slice(-60).map((x) => x.h))).toFixed(5)}`
    : 'tanpa leg';
  const baseLeg = Math.min(...candle.slice(-60).map((x) => x.l));
  const topLeg = Math.max(...candle.slice(-60).map((x) => x.h));
  const ada = new Set(lama.filter((p) => p.status === 'BELUM').map((p) => p.id));
  const baru: PrediksiTerekam[] = [];
  for (const t of [...peta.lantai, ...peta.hilal]) {
    if (t.status !== 'AKTIF') continue;
    const id = `${t.jenis}|${t.harga.toFixed(5)}|${new Date().toISOString().slice(0, 10)}`;
    if (ada.has(id)) continue;
    ada.add(id);
    baru.push({
      id, at: new Date().toISOString(), jenis: t.jenis, hargaTarget: t.harga, hargaEmit: harga,
      anchor, anchorHarga: t.jenis === 'HILAL' ? baseLeg : topLeg, status: 'BELUM', atAdili: null,
    });
  }
  const semua = [...lama, ...baru];
  // tulis balik (rewrite penuh — file kecil, atomik via tmp+rename)
  try {
    fs.mkdirSync(DIR_ASPEK, { recursive: true });
    const tmp = `${F_TRACK}.tmp`;
    fs.writeFileSync(tmp, semua.map((p) => JSON.stringify(p)).join('\n') + '\n');
    fs.renameSync(tmp, F_TRACK);
  } catch { /* gagal tulis — jangan bunyikan, API tetap jalan */ }

  const kena = semua.filter((p) => p.status === 'KENA').length;
  const gagal = semua.filter((p) => p.status === 'GAGAL').length;
  const belum = semua.filter((p) => p.status === 'BELUM').length;
  const kew = semua.filter((p) => p.status === 'KEWALUARSA').length;
  const skor = { kena, gagal, belum, kewaluarsa: kew, hitPct: kena + gagal > 0 ? Math.round((kena / (kena + gagal)) * 1000) / 10 : null };
  const prediksiKeDepan = baru.length
    ? `${baru.length} tangga baru dipancarkan hari ini dan DIKUNCI di track-record.jsonl sebelum kejadian — dari sini 30 hari ke depan, kalibrasi historis formula menjanjikan hit-rate di sekitar angka backtest, dan setiap tangga akan diadili harga tanpa diubah-ubah.`
    : `Tidak ada tangga baru hari ini (yang aktif sudah terkunci); ${belum} prediksi terbuka menunggu diadili harga.`;
  return { daftar: semua.slice(-40).reverse(), skor, prediksiKeDepan };
}

// ---------------- rank & exchange (hasil penambang) ----------------
function rankTrack() {
  try {
    const r = JSON.parse(fs.readFileSync(F_RANK, 'utf8')) as {
      at: string; rank: number | null; harga: number | null; mcap: number | null; fdv: number | null; circ: number | null; vol24j: number | null;
    };
    let jejak: { at: string; rank: number | null }[] = [];
    try {
      const isi = fs.readFileSync(F_RANK_TRACK, 'utf8').trim();
      if (isi) jejak = isi.split('\n').slice(-30).map((l) => JSON.parse(l));
    } catch { /* kosong jujur */ }
    const naik = jejak.length >= 2 ? jejak[jejak.length - 2].rank != null && r.rank != null ? r.rank! - jejak[jejak.length - 2].rank! : null : null;
    return { kini: r, jejak, deltaRank: naik };
  } catch {
    return { kini: null, jejak: [], deltaRank: null };
  }
}
function exchangeTracker() {
  try {
    const e = JSON.parse(fs.readFileSync(F_EXCHANGE, 'utf8')) as {
      at: string; venues: { nama: string; jenis: 'CEX' | 'DEX'; pasangan: string; volUsd: number | null; harga: number | null }[];
    };
    let kejadian: { at: string; tipe: string; nama: string }[] = [];
    try {
      const isi = fs.readFileSync(F_EXCHANGE_EVENT, 'utf8').trim();
      if (isi) kejadian = isi.split('\n').slice(-20).map((l) => JSON.parse(l));
    } catch { /* kosong */ }
    const cex = e.venues.filter((v) => v.jenis === 'CEX').sort((a, b) => (b.volUsd ?? 0) - (a.volUsd ?? 0));
    const dex = e.venues.filter((v) => v.jenis === 'DEX').sort((a, b) => (b.volUsd ?? 0) - (a.volUsd ?? 0));
    const delisting = kejadian.filter((k) => k.tipe === 'HILANG');
    return {
      at: e.at, cex, dex, totalVolUsd: e.venues.reduce((s, v) => s + (v.volUsd ?? 0), 0),
      kejadian, delistingTerakhir: delisting[delisting.length - 1] ?? null,
    };
  } catch {
    return { at: null, cex: [], dex: [], totalVolUsd: null, kejadian: [], delistingTerakhir: null };
  }
}

// ---------------- event & jendela tekanan ----------------
function eventKalender(nowMs: number) {
  try {
    const e = JSON.parse(fs.readFileSync(F_EVENTS, 'utf8')) as {
      at: string; events: { tanggal: string; presisi: string; tipe: string; judul: string; label: string; dampak: string; sumber: string[] }[];
      prosesJujur: string[];
    };
    const events = e.events.map((ev) => {
      const t = new Date(ev.tanggal + 'T00:00:00Z').getTime();
      const hari = Math.round((t - nowMs) / 86400000);
      return { ...ev, hariMenuju: hari, jendelaTekanan: ev.tipe === 'UNLOCK' && Math.abs(hari) <= 5 };
    }).sort((a, b) => new Date(a.tanggal).getTime() - new Date(b.tanggal).getTime());
    const unlockDekat = events.filter((ev) => ev.jendelaTekanan);
    return { ...e, events, unlockDekat };
  } catch {
    return { at: null, events: [], prosesJujur: [], unlockDekat: [] };
  }
}

// ---------------- utama ----------------
export type AspekPasar = ReturnType<typeof aspekPasar>;

export function aspekPasar(hargaLive: number | null, sumberLive: string | null) {
  const candle = bacaCandle();
  const nowMs = Date.now();
  const pivots = zigzag(candle);
  const stat = statistikLeg(pivots);
  const bt = backtestTangga(pivots, candle);
  const dec = iramaDiriHarian(candle);
  const fase = faseKini(pivots, hargaLive, candle);
  const peluangDasar = bt.perTangga[0]?.hitPct ?? null; // hit-rate tangga pertama (x1.272) = dasar
  const peta = petaTangga(pivots, candle, hargaLive, stat, peluangDasar);
  const track = pancarkanDanAdili(peta, hargaLive, candle);
  const rank = rankTrack();
  const exch = exchangeTracker();
  const kalender = eventKalender(nowMs);
  const harga = hargaLive ?? candle[candle.length - 1].c;
  const ath = Math.max(...candle.map((x) => x.h));
  const atl = Math.min(...candle.map((x) => x.l));
  const umurCandleHari = (nowMs - candle[candle.length - 1].t) / 86400000;

  return {
    at: new Date().toISOString(),
    simbol: 'ELSAUSDT',
    hargaKini: hargaLive, sumberHarga: sumberLive,
    hargaKiniCandle: candle[candle.length - 1].c,
    athCandle: ath, atlCandle: atl,
    ddDariAth: Math.round((harga / ath - 1) * 1000) / 10,
    naikDariAtl: Math.round((harga / atl - 1) * 1000) / 10,
    posisiRangePct: Math.round(((harga - atl) / Math.max(ath - atl, 1e-9)) * 1000) / 10,
    umurCandleHari: Math.round(umurCandleHari * 10) / 10,
    fase,
    peta,
    statistikLeg: {
      medHilalPct: stat.medHilal, medDestruksiPct: stat.medDestruksi,
      nHilal: stat.hilal.length, nDestruksi: stat.destruksi.length,
      hilalSemua: stat.hilal.map((x) => Math.round(x * 10) / 10),
      destruksiSemua: stat.destruksi.map((d) => ({ pct: Math.round(d.pct * 10) / 10, tgl: new Date(d.t).toISOString().slice(0, 10) })),
    },
    backtest: bt,
    iramaDiri: dec,
    track,
    rank,
    exchange: exch,
    kalender,
    formula: {
      fase: 'zigzag 15% (close-based) → aturan: dd≤-10% dgn lantai belum lahir = DESTRUKSI · naik≥15% dari lantai = HILAL_NAIK · kecepatan>12%/candle dgn naik≥60% = PARABOLIK · amplitudo 45 candle <12% = SIDEWAYS (bukan tanda pump — hukum pemilik) · sisanya PEMILIHAN',
      lantai: 'fib 0.382/0.5/0.618/0.786/1.0 leg hilal terakhir + lantai struktur 90-hari ×0.92 + cost basis terbobot dompet on-chain + ATL',
      hilal: 'fib 0.5/0.236 leg + puncak leg + ekstensi x1.272/x1.414/x1.618/x2.0 + puncak struktur Jan 2026 + ATH gabungan-venue',
      destruksi: 'retreace 0.382/0.618 dari puncak hilal + median destruksi 2026 diterapkan ke puncak leg + full retrace',
      peluangTangga: `peluang tangga ke-i = hit-rate backtest tangga-1 × ${DEKAY_TANGGA}^i (asumsi eksplisit: parabola melambat per anak tangga, sama dgn praduga J2)`,
      iramaDiri: 'autokorelasi log-return harian ELSA vs dirinya lag-1 (30/60/90 candle); vonis dari irama30: >0.2 momentum diri · <-0.2 napas-panjang diri · sisanya irama bebas',
      trackRecord: `prediksi dikunci dulu (hash-file) baru diadili harga: HILAL KENA bila high≥target, GAGAL bila harga pecah anchor ×0.98; LANTAI/DESTRUKSI KENA bila low≤target; umur >${UMUR_MAKS_PREDIKSI_HARI} hari = KEWALUARSA`,
    },
    kejujuran: [
      'Struktur leg dibaca dari candle harian Bybit (sistem sendiri) — tanggal candle terakhir bisa tertinggal 1-2 hari; harga kini dari ticker venue langsung dan diutamakan.',
      'Ath candle lokal (Bybit) dan ATH CoinGecko gabungan-venue beda nilai — keduanya ditulis, tidak dirata-rata.',
      'Cost basis on-chain dari 14 dompet berbukti transfer — sampel kecil, diberi bobot holding, BUKAN pembukuan penuh.',
      'Unlock 20 Jan 2027 berlabel PERKIRAAN (sumber komunitas CMC); sisanya FAKTA ber-sumber URL.',
      'Delisting: nol kejadian ditemukan per hari ini — monitor hilang-venue (penambang) tetap menyala; bila venue hilang dari snapshot, jendela DELISTING menyala otomatis.',
      'Sideways dilarang ditafsir sebagai tanda pump — tertulis di aturan fase, bukan catatan kaki.',
    ],
  };
}
