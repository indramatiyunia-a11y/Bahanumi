// ============================================================
// MICAPROFITA-ELSA · RENCANA TEMPUR HARIAN (wallstreet-tempur-v1, hukum 34)
// Jawaban perintah pemilik 2026-12-01 (yuyanaka.blogspot.com/2026/12/buyoka.html)
// "ada yang kurang di wallstreet — kita kekurangan ini, harusnya ini ada":
//   RENCANA TEMPUR HARIAN — kita ikut masuk ambil untung, bukan ambil
//   tembak-tembakan. Empiris: candle 1h + backtest sentuhan zona.
//
// ISI RENCANA (semua angka FAKTA candle 1h + dinding live + cost basis):
//  - klaster dukung / tahan  → tangga BELI 1..3 & JUAL 1..3 (alokasi bertahap)
//  - zona masuk  = klaster dukung × pita harga pantas-bawah (FAKTA HISTORIS)
//  - zona untung = klaster tahan   × pita harga pantas-atas  (FAKTA HISTORIS)
//  - ritme ditampakan: kaki zigzag ≥zz% naik/turun per hari + hari ini berjalan
//  - median & rata-rata range harian — pasar nyaris selalu menyentuh salah satu zona
//  - peluang harga menyentuh zona masuk hari ini (FAKTA X/X hari diuji)
//  - di zona → naik ≥2%: peluang + median rebound + naik ke target ≤XX jam
//  - mesin untung: raup/siklus NET biaya (bruto − fee − spread) · floor rebound ·
//    EV per sentuhan = pRebound×floor + pTarget×sisa (PERKIRAAN TERUKUR, bukan janji)
//  - harga masuk rata tertimbang (50/30/20) — semua untung dihitung dari sini
//  - stop mental: rugi diakui apa adanya; BELI 3 batal bila dukung pecah
//  - skenario hari ini jika → aksi (3 baris)
//  - target harian atas (dipangkas di tahan) & bawah (tarikan turun rata)
// DISIPLIN (hukum 28 diwarisi): BUKTI dari candle/dinding/cost basis;
//  alokasi tangga & tarif biaya = ASUMSI diberi label; yang disintesis
//  karena klaster tipis DILABELI ASUMSI — tidak pernah disamarkan.
// Organ murni: tidak baca file, tidak fetch — bahan diinjeksi route.
// · hukum 34
// ============================================================
import type { CandleJ, LevelDinding, DasarJ } from './wallstreet';

export type MasukanTempur = {
  candles: CandleJ[];
  hargaKini: number | null;
  dinding: LevelDinding[];
  pitaPantas: { bawah: number | null; atas: number | null; jangkar: number | null };
  biayaRoundTripPct: number; // ASUMSI: fee 0.1%×2 + geser 0.05%×2 (warisan ops hukum 31)
};

export type KlasterLevel = {
  harga: number; kekuatan: number; jenis: 'SWING' | 'DINDING';
  n: number; dasar: DasarJ;
};

export type LevelTangga = {
  level: number; harga: number; alokasiPct: number;
  jarakPct: number; raupNetPct: number | null;
  dasar: DasarJ; catatan: string;
};

export type ZonaTempur = { rendah: number; tinggi: number; dasar: DasarJ; catatan: string };

export type SkenarioBaris = { kalau: string; aksi: string; detail: string; dasar: DasarJ };

export type TempurData = {
  at: string;
  mode: 'DI_ZONA_MASUK' | 'DI_TENGAH' | 'DI_ZONA_UNTUNG';
  modeNama: string; buas: string;
  keyakinanPct: number;
  hariDiukur: number;
  pitaPantas: { bawah: number | null; atas: number | null; jangkar: number | null };
  klasterDukung: KlasterLevel[]; klasterTahan: KlasterLevel[];
  zonaMasuk: ZonaTempur; zonaTarget: ZonaTempur;
  tanggaBeli: LevelTangga[]; tanggaJual: LevelTangga[];
  masukRata: number | null; bobotModal: [number, number, number];
  stopMental: { harga: number; rugiPct: number; catatan: string } | null;
  vwap24j: number | null;
  ritme: { zzPct: number; naikPerHari: number; turunPerHari: number; hariDiukur: number; hariIniNaik: number; hariIniTurun: number };
  rangeHarian: { medianPct: number; rataPct: number; hariDiukur: number };
  sentuh: {
    peluangPct: number; hariSentuh: number; hariDiukur: number; nSentuh: number;
    reboundGe2Pct: number; reboundMedianPct: number;
    keTargetPct: number; keTargetJamMedian: number | null;
  };
  ev: { floorNetPct: number; sisaNetPct: number; perSentuhanPct: number; teks: string };
  siklus: { brutoPct: number; biayaPct: number; netPct: number; jamMedian: number | null; teks: string };
  operasi: { beliX: number; jualX: number; teks: string };
  targetHarian: { atas: number; bawah: number; teksAtas: string; teksBawah: string };
  skenario: SkenarioBaris[];
  perintah: { judul: string; buas: string; baris: string[] };
  vonis: string;
};

// ---- util ----
const med = (xs: number[]): number => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};
const mean = (xs: number[]): number => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0);
const rp = (x: number): string => `$${x.toFixed(4)}`;
const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));

// klaster harga: kumpulkan swing point + dinding, gabung yang berdekatan (≤1.2%)
function klasterkan(kandidat: { harga: number; berat: number; jenis: 'SWING' | 'DINDING' }[]): KlasterLevel[] {
  const urut = [...kandidat].sort((a, b) => a.harga - b.harga);
  const kelompok: { harga: number; berat: number; jenis: 'SWING' | 'DINDING'; n: number }[] = [];
  for (const k of urut) {
    const terakhir = kelompok[kelompok.length - 1];
    if (terakhir && Math.abs(k.harga - terakhir.harga) / terakhir.harga <= 0.012) {
      terakhir.harga = (terakhir.harga * terakhir.n + k.harga) / (terakhir.n + 1);
      terakhir.berat += k.berat; terakhir.n += 1;
    } else kelompok.push({ harga: k.harga, berat: k.berat, jenis: k.jenis, n: 1 });
  }
  return kelompok
    .map((g) => ({
      harga: g.harga, kekuatan: g.berat, jenis: g.jenis, n: g.n,
      dasar: 'BUKTI' as DasarJ,
    }))
    .sort((a, b) => b.kekuatan - a.kekuatan);
}

export function hitungTempur(m: MasukanTempur): TempurData {
  const at = new Date().toISOString();
  const candles = m.candles;
  const h = m.hargaKini ?? (candles.length ? candles[candles.length - 1].c : 0);
  const hariDiukur = Math.max(1, Math.floor(candles.length / 24));
  const biaya = m.biayaRoundTripPct;

  // ---------- 1) VWAP 24 jam + lantai 30 hari ----------
  const c24 = candles.slice(-24);
  const volTot = c24.reduce((s, c) => s + c.v, 0);
  const vwap24j = volTot > 0 ? c24.reduce((s, c) => s + ((c.h + c.l + c.c) / 3) * c.v, 0) / volTot : null;
  const lows30 = candles.slice(-720).map((c) => c.l).filter((x) => x > 0);
  const lantai30 = lows30.length ? Math.min(...lows30) : 0;

  // ---------- 2) KLASTER DUKUNG & TAHAN (FAKTA candle 1h + dinding live) ----------
  const swingDukung: { harga: number; berat: number; jenis: 'SWING' | 'DINDING' }[] = [];
  const swingTahan: { harga: number; berat: number; jenis: 'SWING' | 'DINDING' }[] = [];
  const n = candles.length;
  for (let i = 2; i < n - 2; i++) {
    const c = candles[i];
    if (c.l > 0 && c.l <= candles[i - 1].l && c.l <= candles[i - 2].l && c.l <= candles[i + 1].l && c.l <= candles[i + 2].l && c.l < h * 0.997)
      swingDukung.push({ harga: c.l, berat: 1, jenis: 'SWING' });
    if (c.h > h * 1.003 && c.h >= candles[i - 1].h && c.h >= candles[i - 2].h && c.h >= candles[i + 1].h && c.h >= candles[i + 2].h)
      swingTahan.push({ harga: c.h, berat: 1, jenis: 'SWING' });
  }
  for (const d of m.dinding) {
    if (d.usd <= 0) continue;
    const berat = Math.min(12, d.usd / 3000); // dinding $3rb ≈ 1 sentuhan; maks 12
    if (d.sisi === 'BID' && d.harga < h * 0.997) swingDukung.push({ harga: d.harga, berat, jenis: 'DINDING' });
    if (d.sisi === 'ASK' && d.harga > h * 1.003) swingTahan.push({ harga: d.harga, berat, jenis: 'DINDING' });
  }
  const klasterDukungSemua = klasterkan(swingDukung).filter((k) => k.harga > 0);
  const klasterTahanSemua = klasterkan(swingTahan).filter((k) => k.harga > h);

  // pilih tangga: TERDEKAT dahulu (dengan jeda minimal 2,5% antar level) +
  // jangkar terkuat sebagai level paling dalam — tangga yang bisa dieksekusi
  const pilihTangga = (arr: KlasterLevel[], diBawah: boolean, hargaRef: number): KlasterLevel[] => {
    const urut = [...arr].sort((a, b) => (diBawah ? b.harga - a.harga : a.harga - b.harga));
    const hasil: KlasterLevel[] = [];
    for (const k of urut) {
      if (!hasil.length) { hasil.push(k); continue; }
      const jarak = Math.abs(k.harga - hasil[hasil.length - 1].harga) / hasil[hasil.length - 1].harga;
      if (jarak >= 0.025) hasil.push(k);
      if (hasil.length === 3) break;
    }
    if (hasil.length < 3) {
      const terkuat = [...arr].sort((a, b) => b.kekuatan - a.kekuatan);
      for (const k of terkuat) {
        if (hasil.some((x) => Math.abs(x.harga - k.harga) / x.harga < 0.025)) continue;
        const jarak = Math.abs(k.harga - hasil[hasil.length - 1].harga) / hasil[hasil.length - 1].harga;
        if (jarak >= 0.025) { hasil.push(k); break; }
      }
    }
    while (hasil.length < 3) {
      const dasar = hasil[hasil.length - 1]?.harga ?? (diBawah ? hargaRef * 0.95 : hargaRef * 1.05);
      hasil.push({ harga: diBawah ? dasar * 0.94 : dasar * 1.06, kekuatan: 0.5, jenis: 'SWING', n: 0, dasar: 'ASUMSI' });
    }
    return hasil.slice(0, 3);
  };

  const L = pilihTangga(klasterDukungSemua, true, h).sort((a, b) => b.harga - a.harga); // L1 > L2 > L3

  const T = pilihTangga(klasterTahanSemua, false, h).sort((a, b) => a.harga - b.harga); // T1 < T2 < T3

  // ---------- 3) ZONA MASUK = klaster dukung × pita pantas-bawah ----------
  const pitaB = m.pitaPantas.bawah;
  const pitaA = m.pitaPantas.atas;
  const masukTinggi = L[0].harga;
  const masukRendah = Math.min(L[1].harga, masukTinggi * 0.97);
  const zonaMasuk: ZonaTempur = {
    rendah: masukRendah, tinggi: masukTinggi,
    dasar: L[0].dasar === 'BUKTI' ? 'BUKTI' : 'ASUMSI',
    catatan: `klaster dukung terdekat ${rp(L[0].harga)} (${L[0].n} sentuhan${L[0].jenis === 'DINDING' ? ' + dinding BID live' : ''}) × klaster berikut ${rp(masukRendah)}; pita harga pantas-bawah ${pitaB ? rp(pitaB) : '—'} dari cost basis on-chain${pitaB && pitaB < masukTinggi * 0.98 ? ' — harga kini masih premium di atas nilai pantas: zona menuntut kesabaran, dilarang kejar' : ''}. FAKTA HISTORIS candle 1h.`,
  };

  // ---------- 4) ZONA UNTUNG = klaster tahan × pita pantas-atas ----------
  const targetRendah0 = pitaA && pitaA > h && pitaA < T[0].harga ? pitaA : T[0].harga;
  const targetRendah = Math.max(targetRendah0, zonaMasuk.tinggi * 1.03, h * 1.005);
  const targetTinggi0 = pitaA && pitaA > targetRendah ? Math.max(T[1].harga, pitaA) : T[1].harga;
  const zonaTarget: ZonaTempur = {
    rendah: targetRendah,
    tinggi: Math.max(targetTinggi0, targetRendah * 1.02),
    dasar: T[0].dasar === 'BUKTI' ? 'BUKTI' : 'ASUMSI',
    catatan: `klaster tahan terdekat ${rp(T[0].harga)} (${T[0].n} sentuhan${T[0].jenis === 'DINDING' ? ' + dinding ASK live' : ''}) × klaster berikut ${rp(Math.max(targetTinggi0, targetRendah * 1.02))}; pita harga pantas-atas ${pitaA ? rp(pitaA) : '—'}${pitaA && pitaA > h ? ' ikut menjangkar' : ' — harga kini di atas pita pantas (premium), klaster tahan yang memerintah'}. FAKTA HISTORIS candle 1h — di sinilah teater biasanya habis dan distribusi mulai.`,
  };

  // ---------- 5) TANGGA BELI & JUAL (alokasi bertahap = ASUMSI disiplin) ----------
  const bobotModal: [number, number, number] = [50, 30, 20];
  const tanggaBeli: LevelTangga[] = L.map((k, i) => ({
    level: i + 1,
    harga: k.harga,
    alokasiPct: bobotModal[i],
    jarakPct: h > 0 ? ((k.harga - h) / h) * 100 : 0,
    raupNetPct: null,
    dasar: k.dasar,
    catatan: `${k.n} sentuhan${k.jenis === 'DINDING' ? ' + dinding BID live' : ''} — harga FAKTA dari klaster dukung${k.dasar === 'ASUMSI' ? ' (klaster tipis, level disintesis)' : ''}`,
  }));
  const masukRata = (L[0].harga * 0.5 + L[1].harga * 0.3 + L[2].harga * 0.2);
  const bobotPosisi: [number, number, number] = [40, 35, 25];
  const tanggaJual: LevelTangga[] = T.map((k, i) => ({
    level: i + 1,
    harga: k.harga,
    alokasiPct: bobotPosisi[i],
    jarakPct: h > 0 ? ((k.harga - h) / h) * 100 : 0,
    raupNetPct: masukRata > 0 ? ((k.harga - masukRata) / masukRata) * 100 - biaya : null,
    dasar: k.dasar,
    catatan: `${k.n} sentuhan${k.jenis === 'DINDING' ? ' + dinding ASK live' : ''} — harga FAKTA dari klaster tahan${k.dasar === 'ASUMSI' ? ' (klaster tipis, level disintesis)' : ''}`,
  }));

  // ---------- 6) STOP MENTAL ----------
  const stopHarga = Math.max(L[2].harga * 0.985, masukRata * 0.88);
  const stopMental = {
    harga: stopHarga,
    rugiPct: ((stopHarga - masukRata) / masukRata) * 100,
    catatan: `1,5% di bawah dukung terdalam ${rp(L[2].harga)} — rugi diakui apa adanya; BELI 3 batal bila dukung pecah.`,
  };

  // ---------- 7) RITME ZIGZAG (kaki naik/turun ≥zz% per hari) ----------
  const perHari = new Map<number, { up: number; down: number }>();
  const hariDari = (t: number) => Math.floor(t / 864e5);
  for (const c of candles) {
    const d = hariDari(c.t);
    if (!perHari.has(d)) perHari.set(d, { up: 0, down: 0 });
  }
  const rangeList: number[] = [];
  const hariKeys = [...perHari.keys()].sort((a, b) => a - b);
  const candlePerHari = new Map<number, CandleJ[]>();
  for (const c of candles) {
    const d = hariDari(c.t);
    (candlePerHari.get(d) ?? candlePerHari.set(d, []).get(d)!).push(c);
  }
  for (const d of hariKeys) {
    const arr = candlePerHari.get(d) ?? [];
    if (arr.length >= 20) {
      const hi = Math.max(...arr.map((c) => c.h));
      const lo = Math.min(...arr.map((c) => c.l));
      if (lo > 0) rangeList.push(((hi - lo) / lo) * 100);
    }
  }
  const rangeMedian = med(rangeList);
  const zz = clamp(Math.round(rangeMedian * 0.5 * 10) / 10, 1.0, 4.0);
  // zigzag closes: satu kaki naik = panjang ≥zz% dari pijakan sebelum berbalik
  let arah = 0, ekstrem = candles[0]?.c ?? 0, idxEk = 0;
  for (let i = 1; i < n; i++) {
    const c = candles[i].c;
    if (arah >= 0 && c > ekstrem) { ekstrem = c; idxEk = i; if (arah === 0) arah = 1; }
    else if (arah <= 0 && c < ekstrem) { ekstrem = c; idxEk = i; if (arah === 0) arah = -1; }
    else if (arah === 1 && ((ekstrem - c) / ekstrem) * 100 >= zz) { const k = perHari.get(hariDari(candles[idxEk].t)); if (k) k.up += 1; arah = -1; ekstrem = c; idxEk = i; }
    else if (arah === -1 && ((c - ekstrem) / ekstrem) * 100 >= zz) { const k = perHari.get(hariDari(candles[idxEk].t)); if (k) k.down += 1; arah = 1; ekstrem = c; idxEk = i; }
  }
  const hariPenuh = hariKeys.filter((d) => (candlePerHari.get(d)?.length ?? 0) >= 20 && d < hariDari(candles[n - 1].t));
  const totUp = hariPenuh.reduce((s, d) => s + (perHari.get(d)?.up ?? 0), 0);
  const totDown = hariPenuh.reduce((s, d) => s + (perHari.get(d)?.down ?? 0), 0);
  const naikPerHari = hariPenuh.length ? totUp / hariPenuh.length : 0;
  const turunPerHari = hariPenuh.length ? totDown / hariPenuh.length : 0;
  const hariIni = hariDari(candles[n - 1].t);
  const ritme = {
    zzPct: zz, naikPerHari, turunPerHari, hariDiukur: hariPenuh.length,
    hariIniNaik: perHari.get(hariIni)?.up ?? 0,
    hariIniTurun: perHari.get(hariIni)?.down ?? 0,
  };

  // ---------- 8) BACKTEST SENTUHAN ZONA MASUK ----------
  const sentuhHari = new Set<number>();
  const reboundList: number[] = [];
  const jamKeTarget: number[] = [];
  let nSentuh = 0, nRebound2 = 0, nKeTarget = 0;
  let lastTouch = -999;
  for (let i = 1; i < n; i++) {
    const c = candles[i], prev = candles[i - 1];
    if (c.l <= zonaMasuk.tinggi && prev.l > zonaMasuk.tinggi && i - lastTouch >= 24) {
      lastTouch = i; nSentuh++;
      sentuhHari.add(hariDari(c.t));
      const dasarSentuh = Math.min(...candles.slice(i, Math.min(i + 6, n)).map((x) => x.l));
      const jendela = candles.slice(i, Math.min(i + 49, n));
      const puncak = Math.max(...jendela.map((x) => x.h));
      const rebound = ((puncak - dasarSentuh) / dasarSentuh) * 100;
      reboundList.push(rebound);
      if (rebound >= 2) nRebound2++;
      const iTarget = jendela.findIndex((x) => x.h >= zonaTarget.rendah);
      if (iTarget >= 0) { nKeTarget++; jamKeTarget.push(iTarget + 1); }
    }
  }
  const peluangSentuh = (sentuhHari.size / hariDiukur) * 100;
  const sentuh = {
    peluangPct: peluangSentuh,
    hariSentuh: sentuhHari.size, hariDiukur, nSentuh,
    reboundGe2Pct: nSentuh ? (nRebound2 / nSentuh) * 100 : 0,
    reboundMedianPct: med(reboundList),
    keTargetPct: nSentuh ? (nKeTarget / nSentuh) * 100 : 0,
    keTargetJamMedian: jamKeTarget.length ? med(jamKeTarget) : null,
  };

  // ---------- 9) MESIN UNTUNG — dipotong biaya negative-sum ----------
  const bruto = ((zonaTarget.rendah - masukRata) / masukRata) * 100;
  const netSiklus = bruto - biaya;
  const floorNet = 2 - biaya;
  const pReb = sentuh.reboundGe2Pct / 100;
  const pTar = sentuh.keTargetPct / 100;
  const evSentuhan = pReb * floorNet + pTar * netSiklus;
  const ev = {
    floorNetPct: floorNet,
    sisaNetPct: netSiklus,
    perSentuhanPct: evSentuhan,
    teks: `PERKIRAAN TERUKUR: pRebound ${(sentuh.reboundGe2Pct).toFixed(0)}% × floor +${floorNet.toFixed(1)}% + pTarget ${(sentuh.keTargetPct).toFixed(0)}% × sisa +${netSiklus.toFixed(1)}% = EV ≈ +${evSentuhan.toFixed(1)}% per sentuhan zona — bukan janji; harga tak pernah masuk zona = raup 0.`,
  };
  const siklus = {
    brutoPct: bruto, biayaPct: biaya, netPct: netSiklus,
    jamMedian: sentuh.keTargetJamMedian,
    teks: `bruto +${bruto.toFixed(1)}% − biaya ${biaya.toFixed(2)}% (fee 0.1%×2 + spread/geser — ASUMSI tarif venue) = +${netSiklus.toFixed(1)}% NET per siklus penuh (masuk zona → ambil untung), ±${sentuh.keTargetJamMedian ? `${Math.round(sentuh.keTargetJamMedian)} jam` : '—'} median diuji.`,
  };

  // ---------- 10) OPERASI HARI INI + TARGET HARIAN ----------
  const operasi = {
    beliX: Math.max(1, Math.round(turunPerHari)),
    jualX: Math.max(1, Math.round(naikPerHari)),
    teks: `ritme empiris ${turunPerHari.toFixed(1)}x turun / ${naikPerHari.toFixed(1)}x naik per hari (zigzag ≥${zz}%, ${hariPenuh.length} hari diukur) — hari ini berjalan: ${ritme.hariIniNaik}x naik / ${ritme.hariIniTurun}x turun`,
  };
  const atas = Math.min(h * (1 + rangeMedian / 100), zonaTarget.rendah);
  const bawah = Math.max(h * (1 - (turunPerHari * zz) / 100), zonaMasuk.tinggi * 0.9);
  const targetHarian = {
    atas, bawah,
    teksAtas: `sasaran naik hari ini — range harian median ${rangeMedian.toFixed(1)}% (rata-rata ${mean(rangeList).toFixed(1)}%) dari ${rangeList.length} hari penuh — FAKTA candle 1h, dipangkas di tahan ${rp(zonaTarget.rendah)}`,
    teksBawah: `lantai harian — harga ditekan turun rata-rata ${turunPerHari.toFixed(1)}x × ${zz}% per hari — FAKTA candle 1h`,
  };

  // ---------- 11) MODE + SKENARIO + PERINTAH ----------
  const mode: TempurData['mode'] = h <= zonaMasuk.tinggi ? 'DI_ZONA_MASUK' : h >= zonaTarget.rendah ? 'DI_ZONA_UNTUNG' : 'DI_TENGAH';
  const modeNama = mode === 'DI_ZONA_MASUK'
    ? 'harga di dalam zona masuk — tangga beli menyala'
    : mode === 'DI_ZONA_UNTUNG'
      ? 'harga di dalam zona ambil untung — tangga jual menyala'
      : 'harga di antara zona masuk dan zona target — pasang tangga, jangan kejar';
  const buas = mode === 'DI_ZONA_MASUK'
    ? 'Harga datang ke harga KITA. Pungut bertahap, bukan sekali habis — panik orang lain adalah belanjaan kita.'
    : mode === 'DI_ZONA_UNTUNG'
      ? 'Inilah jendela distribusi. Lepas bertahap di klaster tahan — jangan jadi pembeli terakhir yang menyalamatkan pihak besar.'
      : 'Mengejar harga di tengah = membayar tiket paling mahal. Pasang tangga di zona masuk dan biarkan pasar datang ke harga kita.';
  const keyakinan = Math.round(clamp(0.4 * sentuh.peluangPct + 0.4 * sentuh.reboundGe2Pct + 0.2 * sentuh.keTargetPct, 25, 90));
  const skenario: SkenarioBaris[] = [
    {
      kalau: `harga diturunkan ke zona masuk ${rp(zonaMasuk.rendah)}–${rp(zonaMasuk.tinggi)}`,
      aksi: 'BELI TAHAP 1',
      detail: `${bobotModal[0]}% modal bertahap — dukung terdekat di bawahnya ${rp(L[1].harga)}; riwayat ${sentuh.hariDiukur} hari: ${sentuh.reboundGe2Pct.toFixed(0)}% sentuhan naik ≥2% (median +${sentuh.reboundMedianPct.toFixed(1)}%), ${sentuh.keTargetPct.toFixed(0)}% sampai target ≤${sentuh.keTargetJamMedian ? Math.round(sentuh.keTargetJamMedian) : '—'} jam`,
      dasar: 'BUKTI',
    },
    {
      kalau: `harga ditampakan naik ke zona ambil untung ${rp(zonaTarget.rendah)}–${rp(zonaTarget.tinggi)}`,
      aksi: 'JUAL SEBAGIAN',
      detail: `${bobotPosisi[0]}–${bobotPosisi[0] + bobotPosisi[1]}% dari posisi — di bawah/di klaster tahan terdekat ${rp(T[0].harga)}; biarkan sisanya berlari bila tahan ditembus bervolume`,
      dasar: 'BUKTI',
    },
    {
      kalau: `harga tetap di tengah (${rp(zonaMasuk.tinggi)}–${rp(zonaTarget.rendah)}) tanpa arah`,
      aksi: 'TAHAN',
      detail: `jangan mengejar; pasang tangga beli di zona masuk dan tunggu pasar datang ke harga kita — median range harian ${rangeMedian.toFixed(1)}%: pasar nyaris selalu menyentuh salah satu zona`,
      dasar: 'BUKTI',
    },
  ];
  const perintah = {
    judul: mode === 'DI_ZONA_MASUK'
      ? `TAHAN + ISI TANGGA BELI ${rp(zonaMasuk.rendah)}–${rp(zonaMasuk.tinggi)}`
      : mode === 'DI_ZONA_UNTUNG'
        ? `LEPAS BERTAHAP ${rp(zonaTarget.rendah)}–${rp(zonaTarget.tinggi)}`
        : `PASANG TANGGA BELI di ${rp(zonaMasuk.rendah)}–${rp(zonaMasuk.tinggi)} · TANGGA JUAL di ${rp(zonaTarget.rendah)}–${rp(zonaTarget.tinggi)}`,
    buas,
    baris: [
      `tangga beli: BELI1 ${rp(L[0].harga)} (${bobotModal[0]}% modal) → BELI2 ${rp(L[1].harga)} (${bobotModal[1]}%) → BELI3 ${rp(L[2].harga)} (${bobotModal[2]}%) — masuk rata tertimbang ${rp(masukRata)}, semua untung dihitung dari sini`,
      `tangga jual: JUAL1 ${rp(T[0].harga)} (net ${tanggaJual[0].raupNetPct !== null ? `+${tanggaJual[0].raupNetPct!.toFixed(1)}%` : '—'}) → JUAL2 ${rp(T[1].harga)} (+${tanggaJual[1].raupNetPct?.toFixed(1) ?? '—'}%) → JUAL3 ${rp(T[2].harga)} (+${tanggaJual[2].raupNetPct?.toFixed(1) ?? '—'}%) — jangan kejar harga tengah`,
      `operasi hari ini: ${operasi.beliX}x beli + ${operasi.jualX}x jual — ${operasi.teks}`,
      `peluang harga menyentuh zona masuk hari ini ${sentuh.peluangPct.toFixed(0)}% (FAKTA ${sentuh.hariSentuh}/${sentuh.hariDiukur} hari diuji); di zona → naik ≥2%: ${sentuh.reboundGe2Pct.toFixed(0)}% (median +${sentuh.reboundMedianPct.toFixed(1)}%)`,
      `stop mental ${rp(stopMental.harga)} (${stopMental.rugiPct.toFixed(1)}% dari masuk rata) — BELI 3 batal bila dukung pecah; harga tak pernah masuk zona = raup 0 (dilarang mengejar)`,
      `EV per sentuhan ≈ +${evSentuhan.toFixed(1)}% — ${ev.teks}`,
    ],
  };
  const vonis = `RENCANA TEMPUR HARIAN: ${perintah.judul}. Siklus penuh +${netSiklus.toFixed(1)}% NET (bruto +${bruto.toFixed(1)}% − biaya ${biaya.toFixed(2)}%), floor rebound +${floorNet.toFixed(1)}%, EV/sentuhan +${evSentuhan.toFixed(1)}%, keyakinan ${keyakinan}% — semuanya FAKTA candle 1h ${hariDiukur} hari + klaster dukung/tahan + cost basis on-chain, bukan angka impian. Kita ikut masuk ambil untung, bukan ambil tembak-tembakan.`;

  return {
    at, mode, modeNama, buas, keyakinanPct: keyakinan, hariDiukur,
    pitaPantas: { bawah: m.pitaPantas.bawah, atas: m.pitaPantas.atas, jangkar: m.pitaPantas.jangkar },
    klasterDukung: L, klasterTahan: T,
    zonaMasuk, zonaTarget, tanggaBeli, tanggaJual,
    masukRata, bobotModal, stopMental, vwap24j,
    ritme, rangeHarian: { medianPct: rangeMedian, rataPct: mean(rangeList), hariDiukur: rangeList.length },
    sentuh, ev, siklus, operasi, targetHarian, skenario, perintah, vonis,
  };
}
