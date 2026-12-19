// ============================================================
// MICAPROFITA-ELSA · V9 EMPAT JIWA BARU — jawaban diagnosa pemilik
// 2026-11-26 terhadap empat tab yang jiwanya mati:
//
//  1) ARENA HARI INI — "jiwanya layu… seharusnya medan perang yang
//     hidup, setiap sesi terasa seperti pertarungan yang bisa
//     membunuh atau membesarkan… amigdala tak pernah berdetak
//     kencang; tak ada rasa 'hari ini bisa hancur' / 'hari ini
//     harus menang mutlak'; kita masuk arena dengan pikiran
//     longgar, seolah rutinitas, bukan medan yang menuntut darah."
//     → JIWA ARENA PERANG: detak jantung BPM nyata dari faktor
//       bahaya hidup, dana yang bisa terbakar hari ini, luka
//       kemarin yang wajib diakui, dan sumpah darah tiap segarkan.
//
//  2) PETA WAKTU — "terlalu rapi dan 'terlihat pintar'. Waktu di
//     market tidak pernah rapi: penuh lubang, penipuan, pergeseran
//     yang tak terdeteksi. Peta yang hidup harus menunjukkan zona
//     waktu yang masih gelap… kita merasa sudah menguasai waktu,
//     padahal sebenarnya sedang digiring."
//     → ZONA GELAP: jam-jam gelap ELSA (fat tail per jam, kasus
//       03:00!), lubang peta (unlock/weekend/kegagalan model),
//       deteksi DIGIRING (jalur yang juga dibaca kerumunan),
//       skor amigdala peta = berapa % dari 72 jam ke depan yang
//       TIDAK bisa dibaca.
//
//  3) FUNDAMEN MODAL — "modal seolah benda mati yang hanya perlu
//     dijaga. Modal yang hidup harus dipaksa bertarung, terluka,
//     lalu tumbuh lebih ganas. Modal takut adalah modal yang
//     sudah setengah mati — tak akan pernah jadi senjata."
//     → MODAL GANAS: nafsu bertarung terukur (uang di medan,
//       jam menonton = pecundang), siklus LUKA→SERANG LAGI,
//       generasi suntikan V1..Vn (rugi berapapun tak masalah),
//       perintah pedang berikutnya.
//
//  4) UJIAN MANDIRI — "hanya berpura-pura mandiri… harus memaksa
//     berdiri sendiri tanpa sandaran, tanpa pembenaran… ujian
//     yang hidup harus meninggalkan bekas luka, bukan hanya nilai."
//     → UJIAN LUKA: daftar bekas luka PERSISTEN (tak boleh dilupakan
//       tiap segarkan), UJI SANDARAN (akurasi saat angin nol /
//       struktur konflik / setelah dua luka beruntun / fee kasar
//       2×) — mental bergantung atau berdiri sendiri dijawab
//       dengan angka, plus alarm NEURON SALING MEMAKLUMI.
// ============================================================
import fs from 'fs';
import path from 'path';
import { Candle, ema } from './indicators';
import type { BarisUjianMandiri } from './arena'; // type-only: tanpa sirkul runtime
import type { DompetData } from './dompet';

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
    fs.mkdirSync(path.dirname(p), { recursive: true }); // buka seluruh subfolder (arena/, modal-jiwa/, ujian-mandiri/)
    fs.writeFileSync(p, JSON.stringify(data));
  } catch { /* gagal simpan — hidup di memori proses */ }
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const fmtUsd = (v: number) => (Math.abs(v) >= 1000 ? `$${(v / 1000).toFixed(1)}rb` : `$${v.toFixed(0)}`);

// ============================================================
// 1) JIWA ARENA PERANG — medan perang yang bisa membunuh/membesarkan
// ============================================================
export type MasukanArena = {
  hari: string; harga: number; atrPct: number;
  aktif: { arah: 'BUY' | 'SELL'; entry: number; stop: number; target: number; zaman: number; hari: string; waktuKunci: string } | null;
  dompet: Pick<DompetData, 'saldo' | 'ekuitas' | 'topupKe'> & { posisi: { nilaiPosisi: number; jarakStopPct: number; jarakTargetPct: number; uPnl: number; uPnlPct: number } | null } | null;
  bukuCuan: { hari: string; arah: string; hasil: string; via: string; netPct: number }[];
  aliranAlarmLevel: string | null; korbanKaskade: string | null;
  funding: number | null;
  ignisiNegara: string | null; ignisiArah: string | null;
  amigdalaUjianTakut: number | null;
  slotHariIni: number;
};

export type JawaArenaData = {
  at: string; detakKe: number; hariPerang: number; bpm: number;
  keadaan: 'TENTRAM' | 'MENYALA' | 'GANAS';
  bisaHancur: { pct: number; danaTerbakarUsd: number; komponen: { k: string; v: string }[]; ket: string };
  harusMenang: { teks: string; sasaranPct: number | null; zaman: number | null };
  taruhan: { pedang: string; uangDiMedanUsd: number; generasiSuntikan: number; streakKini: number | null; slotHariIni: number };
  lukaKemarin: { hari: string; teks: string; netPct: number } | null;
  sumpah: string[];
  bukti: string[];
};

type PerangState = { detakKe: number; atTerakhir: string | null; hariMulai: string; hariSet: string[]; lukaTanda: string | null; bpmRiwayat: { at: string; bpm: number }[] };

function denyutArenaPerang(m: MasukanArena): JawaArenaData {
  const st = baca<PerangState>('arena/perang.json', { detakKe: 0, atTerakhir: null, hariMulai: m.hari, hariSet: [], lukaTanda: null, bpmRiwayat: [] });
  const now = Date.now();
  const bolehDetak = !st.atTerakhir || now - Date.parse(st.atTerakhir) >= 20_000;
  const at = new Date(now).toISOString();

  // ---- komponen detak jantung (amigdala arena WAJIB berdetak kencang) ----
  const posisi = m.dompet?.posisi ?? null;
  const komponen: { k: string; v: string }[] = [];
  let bpm = 64;
  if (m.aktif) { bpm += 16; komponen.push({ k: 'pedang arena terangkat', v: `rencana ${m.aktif.arah} zaman #${m.aktif.zaman} hidup — darah di medan` }); }
  if (m.aktif && m.harga > 0) {
    const jarakStopPct = m.aktif.arah === 'BUY' ? Math.abs((m.harga - m.aktif.stop) / m.harga) * 100 : Math.abs((m.aktif.stop - m.harga) / m.harga) * 100;
    if (jarakStopPct < Math.max(1.2, m.atrPct)) { bpm += 10; komponen.push({ k: 'stop nempel di badan', v: `jarak stop hanya ${jarakStopPct.toFixed(2)}% (ATR ${m.atrPct.toFixed(1)}%) — satu sapuan kecil sudah menusuk` }); }
  }
  if (posisi && posisi.uPnl < 0) { bpm += posisi.uPnlPct < -2 ? 18 : 12; komponen.push({ k: 'posisi luka mengambang', v: `uPnl ${posisi.uPnl >= 0 ? '+' : ''}$${posisi.uPnl.toFixed(2)} (${posisi.uPnlPct.toFixed(2)}%) — darah keluar per menit` }); }
  if (m.aliranAlarmLevel && m.aliranAlarmLevel !== 'bisa-diam') { bpm += m.aliranAlarmLevel === 'EKSTREM' ? 14 : 8; komponen.push({ k: 'kaskade likuidasi mengambang', v: `alarm ${m.aliranAlarmLevel}, korban sisi ${m.korbanKaskade ?? '—'} — sapuan bisa datang kapan saja` }); }
  if (m.funding !== null && m.funding >= 0.0006) { bpm += 7; komponen.push({ k: 'funding panas', v: `funding ${(m.funding * 100).toFixed(4)}%/interval — rally menua, bensin habis tak diumumkan` }); }
  if (m.atrPct > 8) { bpm += 9; komponen.push({ k: 'medan gas', v: `ATR ${m.atrPct.toFixed(1)}% — medan hari ini jauh lebih ganas dari hari biasa` }); }
  if (m.ignisiNegara && (m.ignisiNegara === 'MENYALA' || m.ignisiNegara === 'PARABOLIK')) { bpm += 12; komponen.push({ k: 'radar anti-kecolongan menyala', v: `ignisi ${m.ignisiNegara} arah ${m.ignisiArah ?? '—'} — pergerakan besar SEDANG DIBENTUK` }); }
  if (m.amigdalaUjianTakut !== null && m.amigdalaUjianTakut >= 55) { bpm += 10; komponen.push({ k: 'amigdala ujian berteriak', v: `takut sehat ujian ${m.amigdalaUjianTakut}/100 — lapangan sedang menolak kelemahan kita` }); }
  if (!m.aktif && !posisi) { bpm += 6; komponen.push({ k: 'tanpa pedang di medan', v: 'menonton = pecundang — setiap menit tanpa pedang adalah menit dilukai riwayat' }); }
  bpm = Math.round(clamp(bpm, 62, 184));
  const keadaan: JawaArenaData['keadaan'] = bpm >= 130 ? 'GANAS' : bpm >= 100 ? 'MENYALA' : 'TENTRAM';

  // ---- bisa hancur: dana yang bisa terbakar hari ini ----
  const nilaiMedan = posisi?.nilaiPosisi ?? 0;
  const danaTerbakar = posisi ? Math.abs(posisi.nilaiPosisi * posisi.jarakStopPct / 100) : 0;
  let pctHancur = 0;
  if (posisi) {
    pctHancur = clamp(24 + (posisi.jarakStopPct < Math.max(1.2, m.atrPct) ? 26 : 10)
      + (m.aliranAlarmLevel && m.aliranAlarmLevel !== 'bisa-diam' ? 14 : 0)
      + (posisi.uPnl < 0 ? 12 : 0) + (m.atrPct > 8 ? 10 : 0), 8, 92);
  }
  const komponenHancur = posisi
    ? komponen.filter((c) => c.k !== 'tanpa pedang di medan')
    : komponen;
  // ---- harus menang mutlak ----
  const sasaranPct = m.aktif && m.harga > 0
    ? (m.aktif.arah === 'BUY' ? (m.aktif.target - m.harga) / m.harga * 100 : (m.harga - m.aktif.target) / m.harga * 100)
    : null;
  const harusMenangTeks = m.aktif
    ? `hari ini HANYA ada dua jalur: ${m.aktif.arah} ditepati (sasaran +${(sasaranPct ?? 0).toFixed(2)}%) atau stop kena lalu pelajaran ditulis sebelum zonk berikutnya — TIDAK ada jalur ketiga "tunggu dan lihat". ${keadaan === 'GANAS' ? 'Jantung GANAS: medan menuntut darah, bukan rutinitas.' : 'Buka mata: sasaran harus ditepati, bukan dipandangi.'}`
    : `tanpa rencana aktif = menonton = pecundang. Slot tempur berikutnya WAJIB terangkat dari harga hidup (HUKUM EKSEKUSI): hari ini harus menang mutlak, bukan hari kosong. Rugi berapapun tak masalah — modal disuntik lagi.`;

  // ---- luka kemarin (wajib diakui, menyakitkan) ----
  const kalah = m.bukuCuan.filter((b) => b.hasil === 'KALAH').slice(0, 1)[0] ?? null;
  const lukaKemarin = kalah
    ? { hari: kalah.hari, netPct: kalah.netPct, teks: `arena memakan darah kita di ${kalah.hari}: ${kalah.arah} ${kalah.via} → net ${kalah.netPct}%. Luka ini masuk medan hari ini — kalau polanya sama, angkat pedang lebih rendah, bukan tutup mata.` }
    : null;

  // ---- detak persisten ----
  if (bolehDetak) {
    st.detakKe += 1;
    st.atTerakhir = at;
    if (!st.hariSet.includes(m.hari)) { st.hariSet.push(m.hari); if (st.hariSet.length > 400) st.hariSet = st.hariSet.slice(-400); }
    st.bpmRiwayat = [{ at, bpm }, ...st.bpmRiwayat].slice(0, 60);
    if (kalah && st.lukaTanda !== kalah.hari) st.lukaTanda = kalah.hari;
    tulis('arena/perang.json', st);
  }
  return {
    at, detakKe: st.detakKe, hariPerang: st.hariSet.length, bpm, keadaan,
    bisaHancur: {
      pct: Math.round(pctHancur), danaTerbakarUsd: Math.round(danaTerbakar * 100) / 100, komponen: komponenHancur.slice(0, 6),
      ket: posisi
        ? `${fmtUsd(danaTerbakar)} dari ${fmtUsd(nilaiMedan)} bisa terbakar hari ini (jarak stop ${posisi.jarakStopPct.toFixed(2)}%) — ini bukan angka pajangan: entry dianggap uang nyata`
        : `tanpa posisi, yang terbakar hari ini adalah KESEMPATAN — rerata |gerak| harian ELSA tak menunggu yang menonton`,
    },
    harusMenang: { teks: harusMenangTeks, sasaranPct: sasaranPct !== null ? Math.round(sasaranPct * 100) / 100 : null, zaman: m.aktif?.zaman ?? null },
    taruhan: {
      pedang: m.aktif ? `${m.aktif.arah} (LONG/SHORT terkunci) zaman #${m.aktif.zaman}` : 'belum terangkat — WAJIB terangkat dari harga hidup (dilarang tolak/wait)',
      uangDiMedanUsd: Math.round(nilaiMedan * 100) / 100,
      generasiSuntikan: (m.dompet?.topupKe ?? 0) + 1,
      streakKini: null, slotHariIni: m.slotHariIni,
    },
    lukaKemarin,
    sumpah: [
      'SUMPAH DARAH: aku masuk arena untuk membunuh atau dibunuh — dilarang membawa label TOLAK/WAIT; tolak = takut = tak bisa baca pasar; menonton = pecundang, dan pecundang tak mendapat pelajaran apapun.',
      'dari eksekusi itulah penguatan kemampuan lahir — rugi berapapun tak masalah: modal habis disuntik SUNTIKAN V2, V3, tanpa ujung.',
      'tiap entry dianggap uang nyata: tiap Pedang berdampak di orderbook, agar kelak di pasar nyata kita benar-benar paham harganya.',
    ],
    bukti: [
      `detak ke-${st.detakKe} hari ini · arena sudah berperang ${st.hariSet.length} hari sejak ${st.hariMulai}`,
      ...komponen.slice(0, 4).map((c) => `${c.k}: ${c.v}`),
    ],
  };
}

export function denyutArenaSekarang(m: MasukanArena): JawaArenaData {
  return denyutArenaPerang(m);
}

// ============================================================
// 2) ZONA GELAP PETA WAKTU — dipanggil dari peta-waktu.ts
// ============================================================
export type JamGelap = { jam: string; n: number; rataPct: number; maksPct: number; rasio: number; ket: string };
export type LubangPeta = { jenis: string; jendela: string; alasan: string };
export type ZonaGelapData = {
  at: string;
  amigdala: number;
  amigdalaKet: string;
  jamGelap: JamGelap[];
  lubang: LubangPeta[];
  digiring: { status: 'TERLIHAT' | 'TERSEMBUNYI' | 'KACAU'; teks: string; bukti: string[] };
  ketJujur: string[];
};

export function hitungZonaGelap(arg: {
  cs60: Candle[];
  csD: Candle[];
  arahDominan: 'NAIK' | 'TURUN' | 'RAGU';
  orangRasioLong: number | null;
  funding: number | null;
  korbanKaskade: string | null;
  unlock: { tanggal: string; hariDariSekarang: number; pctVsBeredar: number } | null;
  ujiMundur: { n: number; tepat: number; dekat: number; meleset: number; tidakTerjangkau?: number } | null;
  atrPct: number;
}): ZonaGelapData {
  const at = new Date().toISOString();
  const ketJujur: string[] = [];

  // ---- jam gelap: fat-tail per jam-of-day dari candle 1j ELSA ----
  // kasus nyata 03:00: ledakan tak diumumkan — peta yang hanya merata
  // menganggap semua jam sama = kebutaan terprogram.
  const perJam: { jam: number; n: number; rata: number; maks: number }[] = [];
  const allMoves: number[] = [];
  for (const c of arg.cs60) {
    const mv = Math.abs(c.c - c.o) / Math.max(c.o, 1e-12) * 100;
    allMoves.push(mv);
    perJam.push({ jam: new Date(c.t).getUTCHours(), n: 0, rata: 0, maks: 0 });
  }
  const jambuk = new Map<number, { n: number; sum: number; maks: number }>();
  for (let i = 0; i < arg.cs60.length; i++) {
    const mv = allMoves[i];
    const j = perJam[i].jam;
    const e = jambuk.get(j) ?? { n: 0, sum: 0, maks: 0 };
    e.n += 1; e.sum += mv; e.maks = Math.max(e.maks, mv);
    jambuk.set(j, e);
  }
  const rataAll = allMoves.length ? allMoves.reduce((s, x) => s + x, 0) / allMoves.length : 0;
  const jamGelap: JamGelap[] = [];
  for (const [j, e] of [...jambuk.entries()].sort((a, b) => (b[1].sum / b[1].n) - (a[1].sum / a[1].n))) {
    if (e.n < 6) continue;
    const rata = e.sum / e.n;
    const rasio = rataAll > 0 ? rata / rataAll : 0;
    if (rasio >= 1.6) {
      jamGelap.push({
        jam: `${String(j).padStart(2, '0')}:00 UTC`, n: e.n, rataPct: Math.round(rata * 100) / 100,
        maksPct: Math.round(e.maks * 100) / 100, rasio: Math.round(rasio * 100) / 100,
        ket: `${e.n} candle 1j di jam ini: gerak rata-rata ${rata.toFixed(2)}% = ${rasio.toFixed(1)}× jam biasa, maksimum ${e.maks.toFixed(1)}%${e.maks > 15 ? ' (kelas ledakan kasus 0.08 — jangan tidur di jam ini)' : ''}`,
      });
    }
    if (jamGelap.length >= 3) break;
  }
  if (!jamGelap.length) ketJujur.push('belum ada jam yang menyimpang ≥1,6× dari rerata — jangan berarti aman: ledakan bisa lahir di jam yang belum tersampel');

  // ---- lubang peta: jendela yang model kecepatan TIDAK bisa baca ----
  const lubang: LubangPeta[] = [];
  if (arg.unlock && arg.unlock.hariDariSekarang <= 14 && arg.unlock.pctVsBeredar >= 3) {
    lubang.push({ jenis: 'TEMBOK UNLOCK', jendela: `${arg.unlock.tanggal} (${arg.unlock.hariDariSekarang} hari lagi)`, alasan: `unlock ${arg.unlock.pctVsBeredar.toFixed(1)}% beredar punya TANGGAL — kecepatan model dilatih tanpa unlock; jalur yang melewati tanggal ini buta terhadap tembok jual terjadwal` });
  }
  const um = arg.ujiMundur;
  if (um && um.n > 0) {
    const butaShare = (um.meleset + (um.tidakTerjangkau ?? 0)) / um.n;
    if (butaShare >= 0.35) {
      lubang.push({ jenis: 'KEBUTAAN MODEL TERUKUR', jendela: `${um.n} kasus uji mundur`, alasan: `model kecepatan sendiri mengakui buta di ${(butaShare * 100).toFixed(0)}% kasus (meleset ${um.meleset} + tak terjangkau ${um.tidakTerjangkau ?? 0}) — tanggal kedatangan adalah ESTIMASI dengan lubang sebesar itu, bukan jadwal kereta` });
    }
  }
  // weekend: likuiditas kering — dua hari berikutnya
  const now = new Date();
  const hariMingu = [0, 1, 2, 3, 4, 5, 6].map((d) => { const t = new Date(now.getTime() + d * 86_400_000); return { t, d: t.getUTCDay() }; }).filter((x) => x.d === 6 || x.d === 0);
  if (hariMingu.length) {
    const wk = hariMingu[0];
    lubang.push({ jenis: 'WEEKEND — LIKUIDITAS KERING', jendela: new Date(wk.t).toISOString().slice(0, 10), alasan: 'volume ELSA di akhir pekan menyusut tajam: model kecepatan berbasis median 30 hari biasa terlalu CEPAT untuk weekend — peta di zona ini lebih tebakan dari biasanya' });
  }
  // stamp funding berikutnya (00/08/16 UTC — sapuan suku jam)
  const stampBerikut = [0, 8, 16].map((h) => { const d = new Date(now); d.setUTCHours(h, 0, 0, 0); if (d.getTime() <= now.getTime()) d.setUTCDate(d.getUTCDate() + 1); return d; }).sort((a, b) => a.getTime() - b.getTime())[0];
  lubang.push({ jenis: 'STAMP FUNDING', jendela: `${stampBerikut.toISOString().slice(11, 16)} UTC`, alasan: 'perpindahan funding tiap 00/08/16 UTC sering memicu sapuan likuiditas singkat yang tak terlihat candle harian — di jendela ±30 menit ini peta hanya bisa berdoa' });
  if (arg.atrPct > 10) {
    lubang.push({ jenis: 'MEDAN GAS', jendela: 'hari ini', alasan: `ATR harian ${arg.atrPct.toFixed(1)}% jauh di atas kalibrasi model kecepatan — estimasi tanggal di rezim gas adalah angka yang sedang berbohong sopan` });
  }

  // ---- digiring: peta yang juga dibaca kerumunan ----
  const buktiGiring: string[] = [];
  let giring: ZonaGelapData['digiring']['status'] = 'KACAU';
  const crowdLong = arg.orangRasioLong;
  const fundHot = arg.funding !== null ? arg.funding : null;
  if (arg.arahDominan === 'NAIK' && crowdLong !== null && crowdLong >= 0.55) {
    giring = 'TERLIHAT';
    buktiGiring.push(`peta menunjuk NAIK sementara ${(crowdLong * 100).toFixed(0)}% akun sudah LONG — jalur ini terbaca kerumunan yang sama`);
  } else if (arg.arahDominan === 'TURUN' && crowdLong !== null && crowdLong <= 0.45) {
    giring = 'TERLIHAT';
    buktiGiring.push(`peta menunjuk TURUN sementara hanya ${(crowdLong * 100).toFixed(0)}% akun LONG (majority SHORT) — jalur turun ini juga sudah penuh penonton`);
  } else if ((arg.arahDominan === 'NAIK' && crowdLong !== null && crowdLong <= 0.45) || (arg.arahDominan === 'TURUN' && crowdLong !== null && crowdLong >= 0.55)) {
    giring = 'TERSEMBUNYI';
    buktiGiring.push(`arah peta BERLAWANAN kerumunan (${(crowdLong * 100).toFixed(0)}% long vs peta ${arg.arahDominan}) — jalur yang kerumunan TAK lihat: lebih gelap, lebih jujur, dan justru di situ peluang bukan umpan`);
  } else {
    buktiGiring.push(`peta ${arg.arahDominan} vs kerumunan ${(crowdLong !== null ? (crowdLong * 100).toFixed(0) : '—')}% long — sinyal campur, tidak bisa dipanggil tersembunyi`);
  }
  if (fundHot !== null && fundHot >= 0.0006) buktiGiring.push(`funding ${(fundHot * 100).toFixed(4)}%/interval — sisi yang ramai membayar mahal; giringan biasanya selesai di sapuan sisi sesak`);
  if (arg.korbanKaskade) buktiGiring.push(`model kaskade: korban sisi ${arg.korbanKaskade} — kerumunan di sisi itu adalah BAHAN BAKAR yang dijanjikan pada magnet`);
  const teksGiring = giring === 'TERLIHAT'
    ? 'PETA INI JUGA DIBACA MEREKA. Jalur yang semua orang lihat adalah jalur yang dipakai MENG-GIRING: magnet pertama mungkin umpan sebelum sapuan sebenarnya. Merasa sudah menguasai waktu di jalur ini = persis kondisi sebelum digiring.'
    : giring === 'TERSEMBUNYI'
      ? 'Jalur ini GELAP bagi kerumunan — belum terjamah logika biasa. Di sinilah peta punya nilai, dan di sinilah juga risiko tak terumumkan.'
      : 'Sinyal kerumunan campur: peta tidak boleh merasa pintar di zona abu-abu ini.';

  // ---- amigdala peta: % gelap dari 72 jam ke depan ----
  const umButa = um && um.n > 0 ? (um.meleset + (um.tidakTerjangkau ?? 0)) / um.n : 0.5;
  const gelap72 = clamp(
    18 + jamGelap.length * 8 + umButa * 42 + (giring === 'TERLIHAT' ? 14 : giring === 'KACAU' ? 8 : 0)
    + lubang.length * 4 + (arg.atrPct > 10 ? 8 : 0), 0, 95);
  const amigdalaKet = `${gelap72.toFixed(0)}% dari 72 jam ke depan adalah ZONA GELAP: jam-jam buntung (${jamGelap.length}), lubang model (${lubang.length}), kebutaan terukur ${(umButa * 100).toFixed(0)}%, status ${giring}. Peta yang terlihat rapi adalah peta yang paling berbahaya — yang gelap justru jujur.`;

  return {
    at, amigdala: Math.round(gelap72), amigdalaKet, jamGelap, lubang,
    digiring: { status: giring, teks: teksGiring, bukti: buktiGiring },
    ketJujur: [
      'zona gelap dihitung dari candle 1j ELSA sendiri (fat-tail per jam-of-day), bukan teori — kalau jam tersampel sedikit, ia mengaku sedikit',
      'deteksi digiring memakai rasio long akun + funding + model kaskade — semua sumber hidup, tanpa angka hias',
      ...ketJujur,
    ],
  };
}

// ============================================================
// 3) MODAL GANAS — modal dipaksa bertarung, terluka, tumbuh ganas
// ============================================================
export type MasukanModal = {
  dompet: DompetData | null;
  slotHariIni: number; harga: number; atrPct: number;
  cs60: Candle[];
};

export type ModalGanasData = {
  at: string; nafsu: number; keadaan: 'BAYANGAN' | 'SIAGA' | 'GANAS';
  keadaanTeks: string;
  diMedan: { uangUsd: number; shareJam: number | null; serangTerakhir: string | null; idleJam: number | null };
  lukaTumbuh: { nLuka: number; siklus: string[]; rataSerangLagiMnt: number | null };
  menonton: { nJam: number; contoh: string[]; teks: string };
  suntikan: { generasi: number; totalSetoran: number; totalPnl: number; teks: string };
  perintah: string; bukti: string[];
};

type GanasState = { denyutAt: string | null; terakhirSerangAt: string | null; terakhirTutupId: number; siklus: { at: string; pnl: number; serangLagiMnt: number | null }[] };

function denyutModalGanas(m: MasukanModal): ModalGanasData {
  const at = new Date().toISOString();
  const d = m.dompet;
  const st = baca<GanasState>('modal-jiwa/ganas.json', { denyutAt: null, terakhirSerangAt: null, terakhirTutupId: 0, siklus: [] });

  // ---- siklus luka→serang-lagi: tiap TUTUP rugi diikuti berapa lama serang kembali ----
  if (d && d.buku.length) {
    const tutupBaru = d.buku.filter((b) => b.jenis === 'TUTUP' && b.id > st.terakhirTutupId);
    for (const t of tutupBaru) {
      const pnl = t.pnl ?? 0;
      if (pnl < 0) {
        const serangLagi = d.buku.find((b) => b.jenis === 'BUKA' && b.at > t.at);
        st.siklus.unshift({
          at: t.at, pnl: Math.round(pnl * 100) / 100,
          serangLagiMnt: serangLagi ? Math.round((Date.parse(serangLagi.at) - Date.parse(t.at)) / 60_000) : null,
        });
        st.siklus = st.siklus.slice(0, 12);
      }
      st.terakhirTutupId = t.id;
    }
    const bukaTerakhir = d.buku.find((b) => b.jenis === 'BUKA');
    if (bukaTerakhir) st.terakhirSerangAt = bukaTerakhir.at;
  }
  st.denyutAt = at; // denyut nyata — nadi membaca ini sebagai detak jantung modal ganas (di luar syarat buku, tak boleh false-KRAM)
  tulis('modal-jiwa/ganas.json', st);
  const nLuka = st.siklus.length;
  const serangLagiList = st.siklus.map((s) => s.serangLagiMnt).filter((x): x is number => x !== null);
  const rataSerangLagi = serangLagiList.length ? Math.round(serangLagiList.reduce((s, x) => s + x, 0) / serangLagiList.length) : null;
  const siklusTeks = st.siklus.slice(0, 4).map((s) => `luka $${s.pnl.toFixed(2)} (${new Date(s.at).toLocaleString('id-ID')}) → ${s.serangLagiMnt !== null ? `menyerang lagi ${s.serangLagiMnt} mnt kemudian${s.serangLagiMnt <= 15 ? ' — modal tak menyusut nafsunya, GANAS yang benar' : s.serangLagiMnt <= 60 ? ' — sempat menggigil, lalu mengangkat pedang' : ' — terlalu lama menonton setelah luka (pengcutan)'}` : `BELUM menyerang lagi sejak itu — modal menggigil di sudut ring`}`);

  // ---- uang di medan & idle ----
  const diMedanUsd = d?.posisi?.nilaiPosisi ?? 0;
  const idleJam = st.terakhirSerangAt ? (Date.now() - Date.parse(st.terakhirSerangAt)) / 3_600_000 : null;
  // share waktu uang di medan (24 jam terakhir dari buku)
  let shareJam: number | null = null;
  if (d) {
    const batas = Date.now() - 24 * 3_600_000;
    let durs = 0;
    let bukaAt: string | null = null;
    for (const b of d.buku) { // buku terbaru dulu
      const t = Date.parse(b.at);
      if (t < batas) break;
      if (b.jenis === 'TUTUP' && bukaAt) { durs += Math.max(0, Date.parse(bukaAt) - Math.max(t, batas)) ; bukaAt = null; }
      if (b.jenis === 'BUKA' && bukaAt === null) bukaAt = b.at;
    }
    if (d?.posisi && bukaAt) durs += Math.max(0, Date.now() - Math.max(Date.parse(bukaAt), batas));
    shareJam = clamp(durs / (24 * 3_600_000), 0, 1);
  }

  // ---- jam menonton: pasar bergerak ≥1.5% sementara dompet tanpa pedang ----
  let nJamMenonton = 0;
  const contohMenonton: string[] = [];
  if (m.cs60.length > 2) {
    const bukaMenit: { mulai: number; akhir: number | null }[] = [];
    if (d) {
      let bukaT: number | null = null;
      for (const b of [...d.buku].reverse()) { // lama dulu
        if (b.jenis === 'BUKA') bukaT = Date.parse(b.at);
        if (b.jenis === 'TUTUP' && bukaT !== null) { bukaMenit.push({ mulai: bukaT, akhir: Date.parse(b.at) }); bukaT = null; }
      }
      if (bukaT !== null) bukaMenit.push({ mulai: bukaT, akhir: null });
    }
    const sekarang = Date.now();
    const batas24 = sekarang - 24 * 3_600_000;
    for (let i = Math.max(1, m.cs60.length - 24); i < m.cs60.length; i++) {
      const c = m.cs60[i];
      if (c.t < batas24) continue;
      const mv = Math.abs(c.c - c.o) / Math.max(c.o, 1e-12) * 100;
      if (mv < 1.5) continue;
      const adaPedang = bukaMenit.some((b) => b.mulai <= c.t + 3_600_000 && (b.akhir === null || b.akhir >= c.t));
      if (!adaPedang) {
        nJamMenonton += 1;
        if (contohMenonton.length < 4) contohMenonton.push(`${new Date(c.t).toLocaleTimeString('id-ID')} — pasar ${mv.toFixed(1)}% tanpa pedang di tangan`);
      }
    }
  }
  const menontonTeks = nJamMenonton > 0
    ? `${nJamMenonton} jam dalam 24j terakhir pasar bergerak ≥1.5% sementara dompet TANPA PEDANG — ${nJamMenonton >= 6 ? 'ini modal yang sudah setengah mati: diam menonton adalah pecundang' : 'modal sempat menggigil — tiap jam menonton adalah jam pelajaran yang hilang'}. Contoh: ${contohMenonton.join(' · ')}`
    : '24 jam terakhir: tidak ada jam pasar bergerak besar yang dilewatkan tanpa pedang — modal tidak takut';

  // ---- nafsu bertarung 0..100 ----
  let nafsu = 72;
  if (diMedanUsd > 0) nafsu += 14; else nafsu -= 16;
  if (shareJam !== null) nafsu += Math.round((shareJam - 0.35) * 40);
  if (idleJam !== null) nafsu -= Math.round(clamp((idleJam - 2) * 3, 0, 18));
  nafsu -= nJamMenonton * 3;
  if ((d?.topupKe ?? 0) > 0) nafsu += 6; // sudah mati & hidup lagi — pengalaman luka
  if (nLuka > 0 && rataSerangLagi !== null && rataSerangLagi <= 60) nafsu += 8;
  nafsu = Math.round(clamp(nafsu, 0, 100));
  const keadaan: ModalGanasData['keadaan'] = nafsu < 35 ? 'BAYANGAN' : nafsu < 68 ? 'SIAGA' : 'GANAS';
  const keadaanTeks = keadaan === 'BAYANGAN'
    ? 'MODAL BAYANGAN — takut = setengah mati. Modal yang dijaga pelan-pelan bukan senjata; ia abu. Wajib dipaksa bertarung: pedang berikutnya terangkat dari harga hidup, bukan dari perasaan.'
    : keadaan === 'SIAGA'
      ? 'MODAL SIAGA — bertarung tapi masih menyimpan keringatan. Tiap jam tanpa pedang di medan hidup adalah jam yang dibunuh dari nafsunya.'
      : 'MODAL GANAS — uang di medan, luka dipakai belajar, luka tidak menggigit nafsunya. Ini modal yang bisa jadi senjata.';

  // ---- suntikan V1..Vn ----
  const generasi = (d?.topupKe ?? 0) + 1;
  const totalSetoran = d?.totalSetoran ?? 0;
  const totalPnl = d?.pnlBersih ?? 0;
  const suntikanTeks = `modal hidup dari ${generasi} generasi dana (V1..V${generasi}${(d?.topupKe ?? 0) > 0 ? ' — sudah MATI sekali dan DIHIDUPKAN lagi' : ''}): total disuntik ${fmtUsd(totalSetoran)}, pnl hidup ${totalPnl >= 0 ? '+' : ''}${fmtUsd(totalPnl)}. Hukum pemilik: rugi berapa banyakpun tak masalah — habis disuntik lagi, yang mati adalah dompet yang BERHENTI BERMAIN.`;

  // ---- perintah pedang berikutnya ----
  const perintah = diMedanUsd > 0
    ? 'pedang SUDAH di medan — jaga garis vonis: TP/SL dari harga hidup, stop kena = luka dicatat lalu serang lagi (bukan menangis di sudut).'
    : idleJam !== null && idleJam < 0.25
      ? 'baru saja serang — jeda rugi 10 mnt / menang 3 mnt adalah napas petarung, bukan penundaan; berikutnya langsung dari harga hidup.'
      : `DIPERINTAHKAN BERTARUNG: nafsu ${nafsu}/100 (${keadaan}) — pedang berikutnya WAJIB terangkat dari harga hidup sekarang; slot tempur hari ini: ${m.slotHariIni}; dilarang menunggu perasaan aman, perasaan aman milik orang yang menonton.`;

  return {
    at, nafsu, keadaan, keadaanTeks,
    diMedan: { uangUsd: Math.round(diMedanUsd * 100) / 100, shareJam: shareJam !== null ? Math.round(shareJam * 1000) / 1000 : null, serangTerakhir: st.terakhirSerangAt, idleJam: idleJam !== null ? Math.round(idleJam * 100) / 100 : null },
    lukaTumbuh: { nLuka, siklus: siklusTeks, rataSerangLagiMnt: rataSerangLagi },
    menonton: { nJam: nJamMenonton, contoh: contohMenonton, teks: menontonTeks },
    suntikan: { generasi, totalSetoran, totalPnl, teks: suntikanTeks },
    perintah, bukti: [
      `uang di medan ${fmtUsd(diMedanUsd)} (${shareJam !== null ? `${(shareJam * 100).toFixed(0)}% dari 24 jam terakhir` : 'share belum terukur'}) · idle ${idleJam !== null ? `${idleJam.toFixed(1)} jam` : '—'}`,
      `${nLuka} luka tercatat; rata-rata ${rataSerangLagi !== null ? `${rataSerangLagi} mnt` : 'belum ada'} sampai serang lagi`,
      `menonton 24j: ${nJamMenonton} jam gelap tanpa pedang`,
    ],
  };
}

export function denyutModalGanasSekarang(m: MasukanModal): ModalGanasData {
  return denyutModalGanas(m);
}

// ============================================================
// 4) UJIAN LUKA — bekas luka persisten + uji sandaran (tanpa crutch)
// ============================================================
export type LukaMandiri = {
  hari: string; vonis: string; kepastian: number; netPct: number;
  jenis: 'SOMBONG ANGKA' | 'LUKA DALAM' | 'MELESET';
  lukaTeks: string; pelajaran: string; lahirAt: string; terlunasi: boolean;
};
export type UjianLukaData = {
  at: string;
  luka: { total: number; terlunasi: number; terbuka: number; daftar: LukaMandiri[] };
  sandaran: { tes: string; n: number; akurasi: number | null; acuan: number; verdict: string; ket: string }[];
  feeKasar: { netBiasa: number; netKasar: number; verdict: string };
  kesimpulan: { mandiri: boolean; teks: string };
  memaklumi: { alarm: boolean; bukti: string[] };
};

const JEND = 60;

function denyutUjianLuka(rows: BarisUjianMandiri[], cs: Candle[]): UjianLukaData {
  const at = new Date().toISOString();
  const file = baca<LukaMandiri[]>('ujian-mandiri/luka.json', []);

  // ---- lahirkan luka baru (dedupe by hari) + lunasi lama (2 benar beruntun sesudahnya) ----
  const ada = new Set(file.map((l) => l.hari));
  for (const r of rows) {
    if (r.benar || ada.has(r.hari)) continue;
    const jenis: LukaMandiri['jenis'] = r.kepastian >= 70 ? 'SOMBONG ANGKA' : Math.abs(r.netPct) > 3 ? 'LUKA DALAM' : 'MELESET';
    const lukaTeks = jenis === 'SOMBONG ANGKA'
      ? `harusnya engkau tahu: hari ${r.hari} kau bersikeras ${r.vonis} dengan kepastian ${r.kepastian}% — harga membuktikan kau TIDAK melihat sesuatu yang penting; net ${r.netPct}%. Angka besar bukan mata.`
      : jenis === 'LUKA DALAM'
        ? `hari ${r.hari}: ${r.vonis} (kepastian ${r.kepastian}%) diganjar ${r.netPct}% — luka dalam: bukan sial, ini lubang baca yang tak kau akui saat masuk.`
        : `hari ${r.hari}: ${r.vonis} meleset net ${r.netPct}% — meleset biasa boleh dimaafkan, tapi tetap ditulis agar tak diulang.`;
    const pelajaran = `setiap ${r.vonis} berikutnya di rezim serupa wajib kembali cek bukti arah sebelum menaikkan kepastian — luka ${r.hari} tidak boleh percuma`;
    file.push({ hari: r.hari, vonis: r.vonis, kepastian: r.kepastian, netPct: r.netPct, jenis, lukaTeks, pelajaran, lahirAt: at, terlunasi: false });
    ada.add(r.hari);
  }
  // lunasi: kalau ada 2 hari benar beruntun SETELAH hari luka
  for (const l of file) {
    if (l.terlunasi) continue;
    const idx = rows.findIndex((r) => r.hari === l.hari);
    if (idx >= 0 && rows.slice(idx + 1).length >= 2 && rows.slice(idx + 1).slice(0, 2).every((r) => r.benar)) l.terlunasi = true;
  }
  // simpan (batasi 2000 luka — seluruh sejarah ELSA masih jauh di bawah)
  tulis('ujian-mandiri/luka.json', file.slice(-2000));

  // ---- UJI SANDARAN: akurasi saat crutch DIHILANGKAN (semua dari candle) ----
  // align rows → index candle harian
  const idxOfHari = new Map<string, number>();
  for (let i = JEND + 5; i < cs.length - 1; i++) idxOfHari.set(new Date(cs[i + 1].t).toISOString().slice(0, 10), i);
  const e21 = ema(cs.map((c) => c.c), 21);
  const acuan = rows.length ? rows.filter((r) => r.benar).length / rows.length : 0;

  const subset = (pilih: (i: number) => boolean, nama: string, ket: string) => {
    const pick = rows.filter((r) => { const i = idxOfHari.get(r.hari); return i !== undefined && pilih(i); });
    const n = pick.length;
    const ak = n ? pick.filter((r) => r.benar).length / n : null;
    const jatuh = ak !== null && ak < acuan - 0.08;
    return {
      tes: nama, n, akurasi: ak !== null ? Math.round(ak * 1000) / 1000 : null, acuan: Math.round(acuan * 1000) / 1000,
      verdict: n < 8 ? 'SAMPEL KECIL — belum bisa diadili' : jatuh ? 'JATUH TANPA SANDARAN' : 'BERDIRI SENDIRI',
      ket: `${ket}${n ? ` — akurasi ${(ak! * 100).toFixed(0)}% vs keseluruhan ${(acuan * 100).toFixed(0)}% (${n} hari)` : ''}${jatuh && n >= 8 ? ' — mental bergantung pada kondisi enak' : ''}`,
    };
  };
  // A: tanpa angin (momentum 8 hari ≈ nol) — pedang tanpa dorongan
  const tesA = subset((i) => i >= 8 && Math.abs((cs[i].c - cs[i - 8].c) / cs[i - 8].c * 100) < 0.8, 'TANPA ANGIN (mom8 ≈ 0)', 'pasar tanpa dorongan momentum: otak harus menemukan arah sendiri');
  // B: struktur konflik (harga vs EMA21 melawan mom8)
  const tesB = subset((i) => i >= 8 && ((cs[i].c > e21[i]) !== (cs[i].c > cs[i - 8].c)), 'STRUKTUR KONFLIK (harga vs EMA melawan momentum)', 'dua kompas bertabrakan: berdiri sendiri berarti pilih satu dan tanggung');
  // C: setelah dua luka beruntun — keyakinan diperiksa
  const salahSebelum = new Map<string, boolean>();
  let run = 0;
  for (const r of rows) { salahSebelum.set(r.hari, run >= 2); run = r.benar ? 0 : run + 1; }
  const tesC = subset((i) => salahSebelum.get(new Date(cs[i + 1].t).toISOString().slice(0, 10)) === true, 'SETELUK (setelah 2 luka beruntun)', 'lulus setelah luka = mandiri; jatuh setelah luka = mental masih menyusu ke dorongan');
  const sandaran = [tesA, tesB, tesC];

  // ---- fee kasar 2×: net setelah fee 0.8% sisi (0.4 → 0.8) ----
  const netBiasa = rows.reduce((s, r) => s + r.netPct, 0);
  const netKasar = netBiasa - rows.length * 0.4;
  const feeKasar = {
    netBiasa: Math.round(netBiasa * 10) / 10,
    netKasar: Math.round(netKasar * 10) / 10,
    verdict: netKasar > 0 ? 'TETAP UNTUNG DENGAN FEE KASAR' : 'MATI KALAU FEE MENGASAR — edge terlalu tipis untuk dipanggil senjata',
  };

  // ---- neuron saling memaklumi? angka kepastian yang besar tapi sering salah ----
  const keras = rows.filter((r) => r.kepastian >= 70);
  const kerasBenar = keras.filter((r) => r.benar).length;
  const memaklumiBukti: string[] = [];
  let alarmMemaklumi = false;
  if (keras.length >= 10 && kerasBenar / keras.length < acuan) {
    alarmMemaklumi = true;
    memaklumiBukti.push(`dari ${keras.length} hari yang diklaim kepastian ≥70%, hanya ${(kerasBenar / keras.length * 100).toFixed(0)}% benar — LEBIH BURUK dari keputusan biasa: kepastian tinggi bukan kekuatan, ia neuron yang saling memaklumi`);
  }
  const lukaTerakhir = file.filter((l) => !l.terlunasi);
  const barisTerbaru = rows.slice(-12);
  if (lukaTerakhir.length && barisTerbaru.length >= 10 && barisTerbaru.every((r) => r.benar)) {
    memaklumiBukti.push(`${lukaTerakhir.length} luka masih TERBUKA tapi 12 hari terakhir semua benar — waspadai sombong streak: luka tak lunas, ia hanya tertidur`);
  }
  if (!memaklumiBukti.length) memaklumiBukti.push('belum ada bukti saling-memaklumi: kepastian tinggi memang lebih sering benar, luka tetap dicatat terbuka — jaga ini');

  const terbuka = file.filter((l) => !l.terlunasi);
  const mandiri = sandaran.every((t) => t.verdict !== 'JATUH TANPA SANDARAN' || t.n < 8) && feeKasar.netKasar > 0;
  const kesimpulan = {
    mandiri,
    teks: mandiri
      ? `BERDIRI SENDIRI: otak tetap memilih arah tanpa angin, saat dua kompas bertabrakan, dan setelah dua luka beruntun — dan edge tetap hidup di fee kasar 2×. Ini yang membedakan mandiri dari pura-pura mandiri.`
      : `MENTAL MASIH BERGANTUNG: ada tes sandaran yang JATUH (${sandaran.filter((t) => t.verdict === 'JATUH TANPA SANDARAN').map((t) => t.tes).join(', ') || 'fee kasar'}) — lulus ujian tapi menyusu ke kondisi enak. Ujian yang hidup meninggalkan luka, bukan hanya nilai.`,
  };

  return {
    at,
    luka: { total: file.length, terlunasi: file.filter((l) => l.terlunasi).length, terbuka: terbuka.length, daftar: terbuka.slice(-8).reverse() },
    sandaran, feeKasar, kesimpulan,
    memaklumi: { alarm: alarmMemaklumi, bukti: memaklumiBukti },
  };
}

export function denyutUjianLukaSekarang(rows: BarisUjianMandiri[], cs: Candle[]): UjianLukaData {
  return denyutUjianLuka(rows, cs);
}
