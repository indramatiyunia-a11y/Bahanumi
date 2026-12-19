// ============================================================
// MICAPROFITA-ELSA · ORGAN WALLSTREET-SENSOR (wallstreet-sensor-v1, hukum 33)
// Jawaban perintah pemilik 2026-12-01: "masih bisa kena jebakana — sumber
// kita kurang dalam atau aktivitas kita di wallstreet kurang professional;
// kita pemilik wallstreet — tingkatkan infrastrukturnya lebih A1 lagi,
// masa kita kejebolan informasi."
//
// DIAGNOSIS kejebakan (kenapa organ lama bisa tertipu):
//  1. Harga diambil dari venue PERTAMA yang menjawab — tape satu venue
//     bisa dilukis sendirian tanpa kita sadar. → kini: harga = MEDIAN
//     semua venue + premium per venue + spread antar venue dipasang.
//  2. ZERO data DEX (Base) — medan utama ELSA adalah PancakeSwap
//     (likuiditas $600K+, volume $4-5jt/hari, 40-50rb txn/hari) dan organ
//     lama buta total. → kini: pool DEX + tape cetakan DEX live.
//  3. Paus dipantau lewat file tambang harian — gerakan 6-24 jam terakhir
//     tak terlihat. → kini: eth_getLogs rantai Base langsung, dua arah,
//     jendela 24 jam, dipisah vesting terjadwal vs distribusi hidup.
//  4. Sumber bisa MATI/USANG dalam diam — kita percaya data busuk.
//     → kini: SENSUS SUMBER: tiap sumber punya status HIDUP/USANG/LAPAR/
//     MATI + umur + SLA + apa yang ia beri makan; skor kesehatan.
//
// DISIPLIN (hukum 28 diwarisi): BUKTI = rantai/venue/API hidup; ASUMSI =
// pelabelan jujur; organ MURNI — tidak baca file, tidak fetch; bahan baku
// diinjeksi route. Organ lapar: tiap celah sensor adalah BENDERA yang
// dinyalakan, bukan lubang yang disembunyikan. · hukum 33
// ============================================================

export type StatusSumber = 'HIDUP' | 'USANG' | 'LAPAR' | 'MATI';

export type SumberSenso = {
  nama: string;
  status: StatusSumber;
  umurJam: number | null;
  slaJam: number | null;
  memberiMakan: string;
  catatan: string;
  dasar: 'BUKTI' | 'SUMBER' | 'ASUMSI';
};

export type VenueSenso = {
  venue: string;
  harga: number | null;
  bid: number | null;
  ask: number | null;
  spreadPct: number | null;
  vol24: number | null;
  premiumPct: number | null; // diisi mesin: (h - median)/median
};

export type BentrokVenso = {
  median: number | null;
  nVenue: number;
  spreadPct: number | null; // (max-min)/median antar venue
  venueJanggal: string | null; // |premium| > ambang
  dexPremiumPct: number | null; // harga DEX vs median CEX
  putusan: string;
  dasar: 'BUKTI' | 'ASUMSI';
};

export type DexPoolJ = {
  dex: string;
  pool: string;
  harga: number;
  likuiditas: number;
  vol24: number;
  buys24: number | null;
  sells24: number | null;
};

export type DexCetakanJ = { t: number; sisi: 'BELI' | 'JUAL'; usd: number; harga: number };

export type DexSenso = {
  hargaDex: number | null;
  likuiditasUtama: number | null;
  vol24: number;
  buys24: number | null;
  sells24: number | null;
  tekananJualPct: number | null; // sells/(buys+sells) pool utama 24j
  ketidakSeimbanganCetakanUsd: number | null; // Σ beli − Σ jual dari tape segar
  pools: DexPoolJ[];
  cetakan: DexCetakanJ[];
  sumber: string | null;
  dasar: 'BUKTI' | 'ASUMSI';
};

export type PausKejadian = {
  t: number;
  alamat: string;
  label: string;
  arah: 'MASUK' | 'KELUAR';
  token: number;
  usd: number;
  vesting: boolean;
};

export type PausSenso = {
  jendelaJam: number;
  dompetDipantau: number;
  nKejadian: number;
  nTanpaWaktu: number;
  netTokenJam: number; // tanpa vesting terjadwal
  netTokenJendela: number;
  netUsdJam: number;
  netUsdJendela: number;
  brutoMasukJendela: number; // token — churn/rotasi, beda cerita dari neto
  brutoKeluarJendela: number;
  vestingKeluarJendela: number; // klaim/unlock terjadwal — bukan distribusi
  kejadianBesar: PausKejadian[]; // cetakan ≥ ambang
  sumber: string | null;
  dasar: 'BUKTI' | 'ASUMSI';
};

export type BenderaSensor = { kode: string; pesan: string; taraf: 'MERAH' | 'AMBER' };

export type SensorData = {
  sensus: SumberSenso[];
  sensusSkor: number; // 0..100 kesehatan infrastruktur info
  sensusButa: string[]; // mata yang mati/usang — diakui terang-terangan
  venue: VenueSenso[];
  bentrok: BentrokVenso;
  dex: DexSenso;
  paus: PausSenso | null;
  bendera: BenderaSensor[];
  putusan: string[];
};

export type MasukanSensor = {
  kiniMs: number;
  hargaKini: number | null;
  sumberLokal: {
    nama: string; umurJam: number | null; slaJam: number | null;
    memberiMakan: string; hidup: boolean; catatan: string;
    dasar: 'BUKTI' | 'SUMBER' | 'ASUMSI'; lapar?: boolean;
  }[];
  venue: VenueSenso[]; // premiumPct dibiarkan null — mesin yang mengisi
  dexPools: DexPoolJ[];
  dexCetakan: DexCetakanJ[];
  dexSumber: string | null;
  pausKejadian: { t: number; alamat: string; arah: 'MASUK' | 'KELUAR'; token: number; label: string }[] | null;
  pausJendelaJam: number;
  pausDompet: number;
  pausSumber: string | null;
  ambangCetakanUsd: number; // default $2.000
};

const medianOf = (xs: number[]): number | null => {
  const s = [...xs].filter((x) => x > 0).sort((a, b) => a - b);
  if (!s.length) return null;
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};

export function hitungSensor(m: MasukanSensor): SensorData {
  // ---- 1) SENSUS SUMBER: tiap mata dinilai, tidak ada yang diam ----
  const sensus: SumberSenso[] = m.sumberLokal.map((s) => ({
    nama: s.nama,
    status: !s.hidup ? 'MATI' : s.lapar ? 'LAPAR' : s.umurJam != null && s.slaJam != null && s.umurJam > s.slaJam ? 'USANG' : 'HIDUP',
    umurJam: s.umurJam,
    slaJam: s.slaJam,
    memberiMakan: s.memberiMakan,
    catatan: s.catatan,
    dasar: s.dasar,
  }));
  const nilai = (st: StatusSumber) => (st === 'HIDUP' ? 1 : st === 'LAPAR' ? 0.5 : st === 'USANG' ? 0.5 : 0);
  const sensusSkor = sensus.length ? Math.round((sensus.reduce((t, s) => t + nilai(s.status), 0) / sensus.length) * 100) : 0;
  const sensusButa = sensus
    .filter((s) => s.status === 'MATI' || s.status === 'USANG')
    .map((s) => `${s.nama} (${s.status}, umur ${s.umurJam != null ? s.umurJam.toFixed(1) + 'j' : '?'} — ${s.memberiMakan} buta)`);

  // ---- 2) BENTROK VENUE: median + premium per venue + spread ----
  const hargaVenue = m.venue.map((v) => v.harga).filter((h): h is number => h != null && h > 0);
  const median = medianOf(hargaVenue);
  const venue: VenueSenso[] = m.venue.map((v) => ({
    ...v,
    premiumPct: v.harga && median ? ((v.harga - median) / median) * 100 : null,
  }));
  const aktif = venue.filter((v) => v.harga != null && v.premiumPct != null);
  const spreadPct = aktif.length >= 2 ? Math.max(...aktif.map((v) => v.premiumPct as number)) - Math.min(...aktif.map((v) => v.premiumPct as number)) : null;
  const janggal = aktif.filter((v) => Math.abs(v.premiumPct as number) > 0.5).sort((a, b) => Math.abs(b.premiumPct as number) - Math.abs(a.premiumPct as number))[0] ?? null;

  // ---- 3) DEX FLOW: medan utama yang dulu tak terlihat ----
  const pools = [...m.dexPools].sort((a, b) => b.likuiditas - a.likuiditas);
  const utama = pools[0] ?? null;
  const vol24 = pools.reduce((t, p) => t + p.vol24, 0);
  const buys24 = utama?.buys24 ?? null;
  const sells24 = utama?.sells24 ?? null;
  const tekananJualPct = buys24 && sells24 && buys24 + sells24 > 0 ? (sells24 / (buys24 + sells24)) * 100 : null;
  const beli = m.dexCetakan.filter((c) => c.sisi === 'BELI').reduce((t, c) => t + c.usd, 0);
  const jual = m.dexCetakan.filter((c) => c.sisi === 'JUAL').reduce((t, c) => t + c.usd, 0);
  const dex: DexSenso = {
    hargaDex: utama?.harga ?? null,
    likuiditasUtama: utama?.likuiditas ?? null,
    vol24,
    buys24,
    sells24,
    tekananJualPct,
    ketidakSeimbanganCetakanUsd: m.dexCetakan.length ? beli - jual : null,
    pools: pools.slice(0, 6),
    cetakan: m.dexCetakan.slice(0, 40),
    sumber: m.dexSumber,
    dasar: pools.length ? 'BUKTI' : 'ASUMSI',
  };
  const dexPremiumPct = utama?.harga && median ? ((utama.harga - median) / median) * 100 : null;

  const bentrok: BentrokVenso = {
    median,
    nVenue: aktif.length,
    spreadPct,
    venueJanggal: janggal ? `${janggal.venue} ${janggal.premiumPct && janggal.premiumPct > 0 ? '+' : ''}${(janggal.premiumPct as number).toFixed(2)}% vs median` : null,
    dexPremiumPct,
    putusan:
      aktif.length < 2
        ? 'hanya satu venue menjawab — tape tunggal, rawan dilukis; seluruh angka harga ditandai ASUMSI'
        : spreadPct != null && spreadPct > 1
          ? `tape BENTROK antar venue (selisih ${spreadPct.toFixed(2)}%) — ada yang dilukis atau jembatan harga patah; eksekusi di venue terdalam, jangan kejar tape yang liar`
          : `tape antar venue sejajar (selisih ${spreadPct != null ? spreadPct.toFixed(2) : '?'}%) — harga median ${median ? `$${median.toPrecision(5)}` : '?'} layak jadi jangkar`,
    dasar: aktif.length >= 2 ? 'BUKTI' : 'ASUMSI',
  };

  // ---- 4) PAUS LANGSUNG: gerakan rantai Base, vesting dipisah dari distribusi ----
  let paus: PausSenso | null = null;
  if (m.pausKejadian && m.pausKejadian.length >= 0 && m.pausSumber) {
    const harga = dex.hargaDex ?? m.hargaKini;
    const kejadian: PausKejadian[] = m.pausKejadian.map((k) => ({
      t: k.t,
      alamat: k.alamat,
      label: k.label || 'tak bernama',
      arah: k.arah,
      token: k.token,
      usd: k.token * (harga ?? 0),
      vesting: (k.label || '').toLowerCase().includes('sablier') || (k.label || '').toLowerCase().includes('vesting'),
    }));
    const j = m.pausJendelaJam;
    const bawah = m.kiniMs - j * 36e5;
    const dalamJendela = kejadian.filter((k) => k.t >= bawah);
    const nTanpaWaktu = kejadian.filter((k) => Number.isNaN(k.t)).length;
    const neto = (jam: number | null, tanpaVesting: boolean) => {
      const batas = jam == null ? bawah : m.kiniMs - jam * 36e5;
      return kejadian
        .filter((k) => k.t >= batas && (!tanpaVesting || !k.vesting))
        .reduce((t, k) => t + (k.arah === 'MASUK' ? k.token : -k.token), 0);
    };
    const netTokenJam = neto(1, true);
    const netTokenJendela = neto(null, true);
    const brutoMasuk = dalamJendela.filter((k) => k.arah === 'MASUK').reduce((t, k) => t + k.token, 0);
    const brutoKeluar = dalamJendela.filter((k) => k.arah === 'KELUAR').reduce((t, k) => t + k.token, 0);
    const vestingKeluarJendela = Math.abs(
      dalamJendela.filter((k) => k.vesting && k.arah === 'KELUAR').reduce((t, k) => t - k.token, 0),
    );
    const besar = kejadian.filter((k) => k.usd >= m.ambangCetakanUsd);
    paus = {
      jendelaJam: j,
      dompetDipantau: m.pausDompet,
      nKejadian: kejadian.length,
      nTanpaWaktu,
      netTokenJam,
      netTokenJendela,
      netUsdJam: netTokenJam * (harga ?? 0),
      netUsdJendela: netTokenJendela * (harga ?? 0),
      brutoMasukJendela: brutoMasuk,
      brutoKeluarJendela: brutoKeluar,
      vestingKeluarJendela,
      kejadianBesar: [...besar].sort((a, b) => b.usd - a.usd).slice(0, 8),
      sumber: m.pausSumber,
      dasar: 'BUKTI',
    };
  }

  // ---- 5) BENDERA: celah sensor = alarm, bukan lubang tersembunyi ----
  const bendera: BenderaSensor[] = [];
  const mati = sensus.filter((s) => s.status === 'MATI');
  const usang = sensus.filter((s) => s.status === 'USANG');
  if (mati.length)
    bendera.push({
      kode: 'SUMBER_MATI',
      pesan: `${mati.map((s) => s.nama).join(', ')} MATI — ${mati[0].memberiMakan} buta; jangan bertarung dengan mata tertutup`,
      taraf: 'MERAH',
    });
  if (usang.length)
    bendera.push({
      kode: 'DATA_USANG',
      pesan: `${usang.map((s) => `${s.nama} (${s.umurJam != null ? s.umurJam.toFixed(0) + 'j' : '?'})`).join(', ')} USANG melewati SLA — angka dari sumber ini takutkan, kurangi ukuran`,
      taraf: 'AMBER',
    });
  if (spreadPct != null && spreadPct > 1)
    bendera.push({ kode: 'TAPE_BENTROK', pesan: `harga antar venue selisih ${spreadPct.toFixed(2)}% — salah satu tape dilukis; median yang jangkar, bukan venue pertama`, taraf: 'AMBER' });
  if (dexPremiumPct != null && Math.abs(dexPremiumPct) > 1.5)
    bendera.push({
      kode: 'DEX_MENGAWALI',
      pesan: `DEX ${dexPremiumPct > 0 ? '+' : ''}${dexPremiumPct.toFixed(2)}% vs CEX — on-chain bergerak dulu; ini jejak darah positioning, bukan noise`,
      taraf: 'AMBER',
    });
  if (paus) {
    if (paus.netUsdJendela < -50000)
      bendera.push({ kode: 'PAUS_DISTRIBUSI', pesan: `paus keluar NETO $${Math.round(Math.abs(paus.netUsdJendela)).toLocaleString('en-US')} dalam ${paus.jendelaJam.toFixed(1)}j (di luar vesting) — distribusi hidup, harga bagus bisa jadi pintu keluar mereka`, taraf: 'MERAH' });
    else if (paus.netUsdJendela > 50000)
      bendera.push({ kode: 'PAUS_AKUMULASI', pesan: `paus masuk NETO +$${Math.round(paus.netUsdJendela).toLocaleString('en-US')} dalam ${paus.jendelaJam.toFixed(1)}j (di luar vesting) — akumulasi terdeteksi langsung dari rantai`, taraf: 'MERAH' });
  }
  if (tekananJualPct != null && tekananJualPct > 58)
    bendera.push({ kode: 'DEX_TEKANAN_JUAL', pesan: `tape DEX 24j: ${tekananJualPct.toFixed(0)}% taker jual — ritel menyerah di rantai sementara harga dijaga; cium bau distribusi`, taraf: 'AMBER' });

  // ---- 6) PUTUSAN profesional: apa yang kini terlihat yang dulu buta ----
  const putusan: string[] = [];
  if (median) putusan.push(`harga jangkar kini MEDIAN ${aktif.length} venue $${median.toPrecision(5)} — bukan venue pertama yang menjawab; satu tape tidak bisa menipu kita lagi (hukum 33).`);
  if (utama)
    putusan.push(`medan utama ELSA di rantai: ${utama.dex} ${utama.pool.slice(0, 10)}… — likuiditas $${Math.round(utama.likuiditas).toLocaleString('en-US')}, vol 24j $${Math.round(utama.vol24).toLocaleString('en-US')}${buys24 != null && sells24 != null ? `, taker ${((buys24 / (buys24 + sells24)) * 100).toFixed(0)}% beli / ${tekananJualPct?.toFixed(0)}% jual` : ''} (BUKTI DexScreener) — dulu buta total, kini terlihat.`);
  if (paus)
    putusan.push(
      `radar ${paus.dompetDipantau} dompet terpasang langsung ke rantai Base (${paus.jendelaJam.toFixed(1)}j, ${paus.nKejadian} kejadian): neto ${paus.netTokenJendela >= 0 ? '+' : ''}${(paus.netTokenJendela / 1e6).toFixed(2)}jt ELSA ($${Math.round(paus.netUsdJendela).toLocaleString('en-US')}) di luar vesting — bruto masuk ${(paus.brutoMasukJendela / 1e6).toFixed(2)}jt vs bruto keluar ${(paus.brutoKeluarJendela / 1e6).toFixed(2)}jt; klaim vesting terjadwal ${(paus.vestingKeluarJendela / 1e6).toFixed(2)}jt — NETO kecil dengan BRUTO besar = rotasi antar dompet, bukan ketenangan.`,
    );
  if (dexPremiumPct != null && Math.abs(dexPremiumPct) > 0.3)
    putusan.push(`DEX ${dexPremiumPct > 0 ? 'mengawali' : 'kalah cepat'} ${Math.abs(dexPremiumPct).toFixed(2)}% vs median CEX — ${dexPremiumPct > 0 ? 'smart money jembatan membeli di rantai dulu, CEX menyusul' : 'CEX lebih tinggi: jual di CEX, beli di DEX = premium tanpa berani'} (BUKTI lintas pasar).`);
  if (janggal) putusan.push(`venue janggal: ${janggal.venue} — premium ekstrem vs median; di situ ada yang dikerjakan. Wallstreet pemilik tidak menelan harga mentah-mentah.`);
  if (sensusButa.length) putusan.push(`mata yang buta kini DINYATAKAN: ${sensusButa.length} sumber (${sensusButa[0].slice(0, 60)}…) — tidak ada lagi lubang yang disembunyikan dari pemilik.`);

  return { sensus, sensusSkor, sensusButa, venue, bentrok, dex, paus, bendera, putusan };
}
