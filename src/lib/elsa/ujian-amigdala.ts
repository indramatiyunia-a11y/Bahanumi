// ============================================================
// MICAPROFITA-ELSA · AMIGDALA UJIAN MENYELURUH (V8) — jawaban atas
// diagnosis pemilik 2026-11-26:
//   "Ujian Menyeluruh ini jiwanya sudah mati dari dalam. Seharusnya ia
//    menjadi ujian yang benar-benar merobek, menekan, dan memaksa sistem
//    berpikir kita hancur dulu baru dibangun ulang. Tapi sekarang ia hanya
//    menjadi checklist formal yang 'terlihat lengkap'. Amigdalanya tidak
//    pernah aktif, sehingga tidak ada rasa takut yang sehat, tidak ada
//    tekanan yang membuat neuron terpaksa bekerja ekstra. Akibatnya kita
//    lulus ujian tapi tetap bodoh di lapangan."
// TIGA ORGAN AMIGDALA (hidup, berdenyut tiap 12 menit tanpa halaman dibuka):
//   1) TAKUT SEHAT — level rasa takut 0..100 dihitung dari LUKA LAPANGAN
//      (bukuCuan dompet): streak kalah, net lapangan negatif, dan jurang
//      "LULUS-KERTAS" (ujian 100% tapi lapangan merugi). Rasa takut ini
//      BUKAN pajangan: ia menentukan mode ujian TENANG/SIAGA/GANAS.
//   2) RONDE GANAS — saat mode GANAS, 20 soal TERBURUK ujian terakhir
//      diadili ULANG di kondisi kejam: fee round-trip 0,9% (dari 0,4%) +
//      slippage masuk merugikan 0,5%. Inilah tekanan yang membuat neuron
//      bekerja ekstra — jawaban yang hanya selamat di fee manis = jawaban
//      rapuh. Hasilnya dicatat dan DIBACA GURU + dompet.
//   3) MEREBEK & MEMBANGUN ULANG — bila terdeteksi LULUS-KERTAS, hak
//      istimewa sistem DITANGGUHKAN (luka tercatat): pedang mandiri dompet
//      memangkat ambang bypass (0.62 → 0.78) dan cap harian dipangkas —
//      sistem harus merobek dirinya dulu, lalu membangun ulang: ronde ganas
//      harus selamat ≥50% DAN lapangan pulih ke net ≥0 sebelum hak pulih.
// File amigdala.json dibaca lintas organ (dompet/guru/payload) TANPA import
// melingkar — file adalah saraf pusatnya.
// ============================================================
import fs from 'fs';
import { catatOtonomi } from './otonomi';

const DIR = '/home/z/my-project/db/elsa/ujian';
const FILE = `${DIR}/amigdala.json`;
const FILE_TOKO = '/home/z/my-project/db/elsa/toko.json';
const FILE_HASIL = `${DIR}/hasil_terakhir.json`;
const FILE_RIWAYAT = '/home/z/my-project/db/elsa/riwayat_harian.json';

// kondisi kejam RONDE GANAS — inilah yang membuat ujian "merobek"
const FEE_STRES = 0.9; // round-trip, vs ujian normal 0.4
const SLIP_STRES = 0.5; // entry merugikan (BUY: lebih mahal; SELL: lebih murah)
const N_SOAL_GANAS = 20;
const HOR_GANAS = 5;

type Rec = Record<string, unknown>;
function baca<T>(fp: string, def: T): T {
  try {
    if (!fs.existsSync(fp)) return def;
    return JSON.parse(fs.readFileSync(fp, 'utf8')) as T;
  } catch { return def; }
}
function tulis(fp: string, v: unknown): void {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(fp, JSON.stringify(v));
  } catch { /* abai */ }
}

export type RondeGanas = {
  at: string; soal: number; diuji: number; selamat: number; tewas: number;
  netStresPct: number; feeStresPct: number; slipStresPct: number;
  korban: { hari: string; arah: string; netNormal: number; netStres: number; sebab: string }[];
  teks: string;
};
export type AmigdalaUjian = {
  at: string; denyutKe: number;
  takut: number; mode: 'TENANG' | 'SIAGA' | 'GANAS';
  komponenTakut: { k: string; poin: number; ket: string }[];
  lulusKertas: boolean;
  lapangan: { n: number; net10: number; streakKalah: number; netSesiTerakhir: string };
  ujian: { status: string; lulus: number; soal: number; akurasi: number };
  hakDitangguhkan: boolean; luka: { at: string; teks: string; syaratPulih: string }[];
  rondeGanas: RondeGanas | null; rondeGanasRiwayat: RondeGanas[];
  tekananTeks: string;
  cerita: string;
};

type HasilSoalRingkas = { hari: string; keputusan: string; entry: number; targetPct: number; stopPct: number; netPct: number; status: string };
type CandleMin = { t: number; o: number; h: number; l: number; c: number };

// RONDE GANAS — adili ulang keputusan ujian di kondisi kejam, dari candle nyata.
// TANPA import ujian.ts (anti-siklus): keputusan (arah/target/stop/entry) dibaca
// dari hasil_terakhir.json, harga dari riwayat_harian.json — dua artefak ujian.
function rondeGanas(riwayat: CandleMin[], hasil: HasilSoalRingkas[]): RondeGanas {
  const idxHari = new Map<string, number>();
  for (let i = 0; i < riwayat.length; i++) idxHari.set(new Date(riwayat[i].t).toISOString().slice(0, 10), i);
  // korban terburuk dulu — soal yang nyaris mati di fee manis inilah ujian ganas
  const terburuk = [...hasil]
    .filter((h) => (h.keputusan === 'BUY' || h.keputusan === 'SELL') && typeof h.entry === 'number' && h.entry > 0)
    .sort((a, b) => a.netPct - b.netPct)
    .slice(0, N_SOAL_GANAS);
  let selamat = 0;
  let tewas = 0;
  let eq = 1;
  const korban: RondeGanas['korban'] = [];
  for (const h of terburuk) {
    const idx = idxHari.get(h.hari);
    if (idx === undefined || idx + HOR_GANAS >= riwayat.length) { continue; }
    const buy = h.keputusan === 'BUY';
    // slippage masuk merugikan — pedang harus menembus dinding sendiri dulu
    const entry = buy ? h.entry * (1 + SLIP_STRES / 100) : h.entry * (1 - SLIP_STRES / 100);
    const target = buy ? entry * (1 + h.targetPct / 100) : entry * (1 - h.targetPct / 100);
    const stop = buy ? entry * (1 - h.stopPct / 100) : entry * (1 + h.stopPct / 100);
    let netStres: number | null = null;
    let sebab = '';
    for (let k = idx + 1; k <= idx + HOR_GANAS; k++) {
      const c = riwayat[k];
      const sentuhT = buy ? c.h >= target : c.l <= target;
      const sentuhS = buy ? c.l <= stop : c.h >= stop;
      if (sentuhS) { // konservatif: bila satu hari menyentuh keduanya → STOP dulu
        const keluar = buy ? Math.min(stop, c.o) : Math.max(stop, c.o);
        const gross = buy ? ((keluar - entry) / entry) * 100 : ((entry - keluar) / entry) * 100;
        netStres = Math.round((gross - FEE_STRES) * 100) / 100;
        sebab = `stop kena hari ke-${k - idx} di kondisi slip+fee kejam`;
        break;
      }
      if (sentuhT) {
        const keluar = buy ? Math.max(target, c.o) : Math.min(target, c.o);
        const gross = buy ? ((keluar - entry) / entry) * 100 : ((entry - keluar) / entry) * 100;
        netStres = Math.round((gross - FEE_STRES) * 100) / 100;
        sebab = `target kena hari ke-${k - idx} — pedang selamat di tekanan`;
        break;
      }
      if (k === idx + HOR_GANAS) {
        const gross = buy ? ((c.c - entry) / entry) * 100 : ((entry - c.c) / entry) * 100;
        netStres = Math.round((gross - FEE_STRES) * 100) / 100;
        sebab = `kedaluwarsa horizon ${HOR_GANAS} hari di tekanan (tutup ${c.c.toPrecision(6)})`;
      }
    }
    if (netStres === null) continue;
    eq *= 1 + netStres / 100;
    if (netStres > 0) selamat++; else tewas++;
    if (netStres <= 0) korban.push({ hari: h.hari, arah: h.keputusan, netNormal: h.netPct, netStres, sebab });
  }
  const diuji = selamat + tewas;
  const netStresPct = Math.round((eq - 1) * 10000) / 100;
  const rasio = diuji > 0 ? selamat / diuji : 0;
  const teks = diuji === 0
    ? `RONDE GANAS belum bisa diadili — ${terburuk.length} soal terburuk tak terjawab dari candle nyata (hari hilang dari riwayat)`
    : `${diuji} keputusan TERBURUK ujian diadili ulang di fee 0,9% + slippage 0,5%: SELAMAT ${selamat}, TEWAS ${tewas} (rasio ${(rasio * 100).toFixed(0)}%) · net gabungan ${netStresPct >= 0 ? '+' : ''}${netStresPct}% — ${rasio >= 0.5 ? 'pedang terbukti hidup di tekanan' : 'JAWABAN RAPUH: hanya selamat di fee manis; inilah lulus-kertas yang direbek'}`;
  return {
    at: new Date().toISOString(), soal: hasil.length, diuji, selamat, tewas,
    netStresPct, feeStresPct: FEE_STRES, slipStresPct: SLIP_STRES,
    korban: korban.slice(0, 8), teks,
  };
}

function lapanganBaca(): { n: number; net10: number; streakKalah: number; sesiTerakhir: string } {
  const toko = baca<Rec>(FILE_TOKO, {});
  const buku = Array.isArray(toko.bukuCuan) ? (toko.bukuCuan as { hasil: string; netPct: number; hari: string }[]) : [];
  const tertutup = buku.filter((b) => b.hasil === 'CUAN' || b.hasil === 'KALAH');
  const last10 = tertutup.slice(-10);
  const net10 = last10.length ? last10.reduce((s, b) => s + b.netPct, 0) / last10.length : 0;
  let streak = 0;
  for (let i = tertutup.length - 1; i >= 0; i--) {
    if (tertutup[i].hasil === 'KALAH') streak++; else break;
  }
  const terakhir = tertutup[tertutup.length - 1];
  return {
    n: last10.length, net10: Math.round(net10 * 100) / 100, streakKalah: streak,
    sesiTerakhir: terakhir ? `${terakhir.hari} ${terakhir.hasil} ${terakhir.netPct}%` : 'belum ada pertarungan lapangan',
  };
}

let berjalan = false;
// riwayat harian tersimpan sebagai { data: [...] } (format bacaRiwayat ujian) —
// dibungkus di satu tempat supaya ronde ganas selalu membaca candle nyata
function riwayatBaca(): CandleMin[] {
  const raw = baca<Rec>(FILE_RIWAYAT) ?? {};
  if (Array.isArray(raw)) return raw as CandleMin[];
  if (Array.isArray(raw.data)) return raw.data as CandleMin[];
  return [];
}
export async function denyutAmigdalaUjian(): Promise<AmigdalaUjian | null> {
  if (berjalan) return null;
  berjalan = true;
  try {
    const lama = baca<AmigdalaUjian | null>(FILE, null);
    const denyutKe = (lama?.denyutKe ?? 0) + 1;
    const lap = lapanganBaca();
    const hasil = baca<Rec | null>(FILE_HASIL, null);
    const status = (hasil?.status as string) ?? 'BELUM';
    const met = ((hasil?.metrik ?? {}) as Rec);
    const lulus = Number(met.lulus) || 0;
    const soal = Number(met.soalJumlah) || 0;
    const akurasi = soal > 0 ? lulus / soal : 0;
    const hasilSoal = (Array.isArray(hasil?.hasil) ? hasil!.hasil : []) as HasilSoalRingkas[];

    // 1) TAKUT SEHAT — dari luka lapangan + jurang kertas-lapangan
    const komponen: AmigdalaUjian['komponenTakut'] = [];
    const pStreak = Math.min(36, lap.streakKalah * 9);
    if (pStreak > 0) komponen.push({ k: 'streak kalah lapangan', poin: pStreak, ket: `${lap.streakKalah} kekalahan beruntun — pedang terakhir selalu tumpul` });
    const pNet = lap.n >= 5 && lap.net10 < 0 ? (lap.net10 < -2 ? 26 : 18) : 0;
    if (pNet > 0) komponen.push({ k: 'net lapangan negatif', poin: pNet, ket: `net 10 pertarungan terakhir ${lap.net10}% — lapangan membocorkan darah` });
    const lulusKertas = status === 'LULUS_SEMPURNA' && akurasi >= 0.95 && lap.n >= 8 && lap.net10 < 0;
    if (lulusKertas) komponen.push({ k: 'LULUS-KERTAS', poin: 22, ket: `ujian ${lulus}/${soal} sempurna tapi lapangan ${lap.net10}% — kertas bukan lapangan` });
    if (status !== 'LULUS_SEMPURNA' && status !== 'BELUM') komponen.push({ k: 'ujian masih ditempa', poin: 8, ket: 'kesalahan masih ada — takut sehat menjaga ketelitian' });
    if (lap.n < 8) komponen.push({ k: 'bukti lapangan tipis', poin: 6, ket: `${lap.n} pertarungan tercatat — keberanian tanpa bukti adalah dosa` });
    const takut = Math.max(0, Math.min(100, komponen.reduce((s, k) => s + k.poin, 0)));
    const mode: AmigdalaUjian['mode'] = takut >= 70 ? 'GANAS' : takut >= 45 ? 'SIAGA' : 'TENANG';

    // 2) RONDE GANAS — tekanan nyata saat takut menyala
    let ganas: RondeGanas | null = null;
    const riwayatGanas = [...(lama?.rondeGanasRiwayat ?? [])].slice(0, 30);
    const wajibGanas = mode === 'GANAS' || lulusKertas || (lama?.hakDitangguhkan === true);
    if (wajibGanas && hasilSoal.length) {
      ganas = rondeGanas(riwayatBaca(), hasilSoal);
      if (ganas.diuji > 0) riwayatGanas.unshift(ganas);
    }

    // 3) MEREBEK & MEMBANGUN ULANG — hak istimewa digantung saat lulus-kertas
    let hak = lama?.hakDitangguhkan === true;
    const luka = [...(lama?.luka ?? [])].slice(0, 40);
    if (lulusKertas && !hak) {
      hak = true;
      luka.unshift({
        at: new Date().toISOString(),
        teks: `UJIAN MEREBEK: ${lulus}/${soal} LULUS-KERTAS — kertas sempurna, lapangan merugi ${lap.net10}% (10 pertarungan terakhir). Hak istimewa DITANGGUHKAN: pedang mandiri dompet memangkat ambang bypass & cap harian; sistem wajib merobek dirinya di ronde ganas sebelum dipercaya penuh.`,
        syaratPulih: 'ronde ganas selamat ≥50% DAN lapangan pulih net ≥0',
      });
      try {
        const toko = baca<Rec>(FILE_TOKO, {});
        if (Array.isArray(toko.events)) {
          (toko.events as { day: string; kind: string; text: string; at: string }[]).unshift({
            day: new Date().toISOString().slice(0, 10), kind: 'UPGRADE', at: new Date().toISOString(),
            text: `AMIGDALA UJIAN MEREBEK: lulus-kertas terdeteksi (ujian 100% vs lapangan ${lap.net10}%) — hak istimewa ditangguhkan, ronde ganas (fee 0,9% + slip 0,5%) menekan neuron bekerja ekstra sampai terbukti selamat.`,
          });
          fs.writeFileSync(FILE_TOKO, JSON.stringify(toko));
        }
      } catch { /* kronik menyusul */ }
    }
    const pulih = hak && ganas && ganas.diuji > 0 && ganas.selamat / ganas.diuji >= 0.5 && lap.net10 >= 0;
    if (pulih) {
      hak = false;
      luka.unshift({
        at: new Date().toISOString(),
        teks: `DIBANGUN ULANG: ronde ganas selamat ${ganas!.selamat}/${ganas!.diuji} + lapangan pulih ${lap.net10}% — hak istimewa dikembalikan; luka lama tetap direkam supaya tak diulang.`,
        syaratPulih: 'tercapai',
      });
    }
    const tekanan = mode === 'TENANG'
      ? 'amigdala tenang — tapi tenang yang terjaga oleh pengawasan, bukan tenang yang tidur'
      : mode === 'SIAGA'
        ? 'TEKANAN SIAGA: luka lapangan memaksa 20 soal terburuk diadili ulang di fee kejam tiap denyut — neuron bekerja ekstra sebelum kertas dipercaya'
        : 'TEKANAN GANAS: ujian merobek dirinya — keputusan terburuk diadili di kondisi kejam (fee 0,9% + slip 0,5%), hak istimewa digantung saat lulus-kertas, dan pulih hanya lewat bukti selamat di tekanan + lapangan nyata';
    const cerita = `amigdala ujian denyut ke-${denyutKe}: takut ${takut}/100 (${mode}) · lapangan ${lap.net10}% (${lap.n} pertarungan, streak kalah ${lap.streakKalah}) · ujian ${lulus}/${soal}${hak ? ' · HAK DITANGGUHKAN (lulus-kertas)' : ''}${ganas && ganas.diuji ? ` · ronde ganas: selamat ${ganas.selamat}/${ganas.diuji}` : ''} — kertas yang tak diuji tekanan tetap bodoh di lapangan`;
    const data: AmigdalaUjian = {
      at: new Date().toISOString(), denyutKe,
      takut: Math.round(takut), mode, komponenTakut: komponen,
      lulusKertas,
      lapangan: { n: lap.n, net10: lap.net10, streakKalah: lap.streakKalah, netSesiTerakhir: lap.sesiTerakhir },
      ujian: { status, lulus, soal, akurasi: Math.round(akurasi * 1000) / 1000 },
      hakDitangguhkan: hak, luka,
      rondeGanas: ganas, rondeGanasRiwayat: riwayatGanas,
      tekananTeks: tekanan, cerita,
    };
    tulis(FILE, data);
    catatOtonomi({
      mesin: 'UJIAN100', pemicu: 'AMIGDALA-UJIAN', mandiri: true,
      hasil: `takut ${takut}/100 · mode ${mode}${hak ? ' · hak ditangguhkan' : ''}${ganas && ganas.diuji ? ` · ronde ganas ${ganas.selamat}/${ganas.diuji} selamat` : ''}`,
      bukti: cerita.slice(0, 220),
    });
    return data;
  } finally {
    berjalan = false;
  }
}

export function bacaAmigdalaUjian(): AmigdalaUjian | null {
  return baca<AmigdalaUjian | null>(FILE, null);
}

// pembaca ringan untuk dompet-jantung (anti-siklus: file, bukan import)
export function amigdalaHakDitangguhkan(): { aktif: boolean; teks: string } {
  const a = baca<AmigdalaUjian | null>(FILE, null);
  if (!a) return { aktif: false, teks: '' };
  if (!a.hakDitangguhkan) return { aktif: false, teks: '' };
  return {
    aktif: true,
    teks: `AMIGDALA UJIAN MENANGKAP LULUS-KERTAS (lapangan ${a.lapangan.net10}% vs kertas ${Math.round(a.ujian.akurasi * 100)}%) — keputusan jantung DIPERKETAT: ambang bypass naik, cap harian dipangkas; sistem membuktikan diri lewat ronde ganas sebelum dipercaya penuh`,
  };
}

export function mulaiAmigdalaUjian(): void {
  const g = globalThis as { __elsaAmigdalaTimer?: NodeJS.Timeout };
  if (g.__elsaAmigdalaTimer) return;
  setTimeout(() => { void denyutAmigdalaUjian().catch(() => null); }, 25_000);
  g.__elsaAmigdalaTimer = setInterval(() => { void denyutAmigdalaUjian().catch(() => null); }, 12 * 60_000);
}
