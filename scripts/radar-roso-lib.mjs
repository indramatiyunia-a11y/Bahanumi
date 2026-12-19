// ============================================================
// MICAPROFITA-ELSA · RADAR ROSO LIB (radar-roso-v3, hukum 42)
// DUKUNGAN ORGAN TIGA (perintah pemilik 2026-12-02):
//   "tambahan integrasi ... agar makin cakupan kita makin
//    prerogatif tajam dan akurat" + TEMPLATE POLOSAN v3
//    (12 sumber, F1-F5, vonis dalang, playbook, WS likuidasi)
// tanamkan juga: template-v3.txt ditanam ke db/<koin>/radar-roso/
//
// ATURAN FAKTA/PERKIRAAN (template v3, tanpa pengecualian):
//   FAKTA     = angka dari sumber yang bisa dibuka ulang (wajib
//               tulis sumber + waktu tarik).
//   PERKIRAAN = hasil formula (wajib tulis rumus di samping).
//   NULL jujur untuk yang belum tergali — tidak pernah diisi paksa.
//   Vonis arah tidak boleh menggantung: DORONG NAIK / DORONG TURUN.
// ============================================================
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = '/home/z/my-project';
export const TEMPLATE_V3 = path.join(ROOT, 'scripts/radar-roso-template-v3.txt');

// RPC mengikuti rantai konfig (ELSA = Base — bukan BSC)
export function rpcList(rantai) {
  if ((rantai ?? '').toLowerCase() === 'base') {
    return ['https://base-rpc.publicnode.com', 'https://mainnet.base.org', 'https://base.llamarpc.com'];
  }
  return ['https://bsc-rpc.publicnode.com', 'https://bsc-dataseed.binance.org'];
}
export const rpcBsc = rpcList; // nama lama dipakai script — kini rantai-aware

// ---------------- konfig per koin ----------------
export function dirKoin(koin) {
  return path.join(ROOT, 'db', koin.toLowerCase(), 'radar-roso');
}

// FOKUS SATU JALUR (perintah pemilik 2026-12-02: "fokus ke koin yang
// dipelajari — koin lain itu beda jalur"): koin tunggal = ELSA/USDT.
// "KOINMU" di template v3 = koin yang dipelajari = ELSA — bukan ticker lain.
export const KOIN_PELAJARAN = 'ELSA';

export function seedKonfig(koin = KOIN_PELAJARAN) {
  const k = koin.toUpperCase();
  if (k !== KOIN_PELAJARAN) {
    // jalur lain ditolak — radar roso satu jalur saja (mandat MANDAT ENAM:
    // "fokus di koin lu!! jangan ke koin manapun")
    throw new Error(`radar-roso satu jalur: koin yang dipelajari = ${KOIN_PELAJARAN}, bukan ${k} (beda jalur)`);
  }
  return {
    koin: 'ELSA',
    nama: 'ELSA (koin yang dipelajari — satu jalur)',
    rantai: 'Base',
    kontrak: '0x29cC30f9D113B356Ce408667aa6433589CeCBDcA', // FAKTA rantai Base 2026-12-02 (eth_getCode + dexscreener proyek)
    supplyToken: 1e10, // FAKTA rantai Base 2026-12-02: totalSupply 10.000.000.000 ELSA, 18 desimal
    desimal: 18,
    simbol: {
      gateFutures: `${koin.toUpperCase()}_USDT`,
      gateSpot: `${koin.toUpperCase()}_USDT`,
      bingx: `${koin.toUpperCase()}-USDT`,
      mexc: `${koin.toUpperCase()}USDT`,
    },
    bobotF1: { funding: 0.20, deltaOI: 0.15, lsr: 0.15, takerSkew: 0.10, likuidasiRiil: 0.15, serokOnchain: 0.15, momentum: 0.10 }, // PERKIRAAN — kalibrasi jalan
    ambang: {
      fundingTipis: 0.0002, fundingDalam: 0.001,
      oiSenjata: 8, oiTerbakar: 15,
      lsrSenjataNaik: 0.85, lsrSenjataTurun: 1.5,
      magnetSenjataPct: 3, magnetTerbakarPct: 0.5,
      absorb: 0.15,
    },
    // FAKTA Blockscout Base 2026-12-02 (db/elsa/dompet-hold.json, 100 dompet
    // ternak mandiri) — avgBuy NULL jujur sampai harga beli rantai tergali
    dompetTua: [
      { alamat: '0xe261b366f231b12fcb58d6bbd71e57faee82431d', label: 'SablierLockup (vesting 69.3%)', avgBuy: null },
      { alamat: '0x0da800862633e6b10a295c16accde5b7f01bbdd8', label: 'dompet-hold #2 (4.95%)', avgBuy: null },
      { alamat: '0x4e19698c366f7dcd1cfad4d7f621b4d275bb1a6c', label: 'dompet-hold #3 (4.50%)', avgBuy: null },
      { alamat: '0xbaed383ede0e5d9d72430661f3285daa77e9439f', label: 'dompet-hold #4 (2.32%)', avgBuy: null },
      { alamat: '0xc882b111a75c0c657fc507c04fbfcd2cc984f071', label: 'dompet-hold #5 (2.27%)', avgBuy: null },
      { alamat: '0x9d7440be4ada17bb1d4793fc6be15f618c5bff98', label: 'dompet-hold #6 (1.79%)', avgBuy: null },
    ],
    sumberGelap: [
      { nama: 'Yuyanaka-Buyoka (blogspot perintah)', url: 'https://yuyanaka.blogspot.com/2026/12/buyoka.html' },
      { nama: 'lapisan-4 mirror gelap', url: '' }, // kosong = MATI jujur, diakui
    ],
    at: null,
  };
}

export function bacaKonfig(koin) {
  const fp = path.join(dirKoin(koin), 'konfig.json');
  if (fs.existsSync(fp)) {
    try { return JSON.parse(fs.readFileSync(fp, 'utf8')); } catch { /* jatuh ke seed */ }
  }
  const seed = seedKonfig(koin);
  seed.at = new Date().toISOString();
  tulisAtom(fp, seed);
  return seed;
}

export function tulisAtom(fp, isi) {
  fs.mkdirSync(path.dirname(fp), { recursive: true });
  const tmp = `${fp}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(isi, null, 1));
  fs.renameSync(tmp, fp);
}

// tanamkan template v3 (perintah pemilik: "tanamkan ini juga")
export function tanamTemplate(koin) {
  const tujuan = path.join(dirKoin(koin), 'template-v3.txt');
  if (!fs.existsSync(tujuan) && fs.existsSync(TEMPLATE_V3)) {
    fs.copyFileSync(TEMPLATE_V3, tujuan);
  }
  return tujuan;
}

// ---------------- alat umum ----------------
export const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const iso = (t) => new Date(t).toISOString();

export async function ambilJson(url, ms = 10000) {
  const t0 = Date.now();
  const r = await fetch(url, { signal: AbortSignal.timeout(ms) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  const j = await r.json();
  return { j, ms: Date.now() - t0, at: new Date(t0).toISOString() };
}

export async function ukur(nama, fn) {
  // bungkus probe sumber: status HIDUP/MATI + ms + waktu tarik (FAKTA wajib dicatat)
  const t0 = Date.now();
  const at = new Date(t0).toISOString();
  try {
    const hasil = await fn();
    return { nama, status: 'HIDUP', ms: Date.now() - t0, hasil, at };
  } catch (e) {
    return {
      nama, status: 'MATI', ms: Date.now() - t0,
      hasil: `ditolak: ${e instanceof Error ? e.message.slice(0, 110) : 'gagal'} — dicatat, bukan disembunyikan`,
      at,
    };
  }
}

export const fmtUsd = (x) => {
  if (x == null || !Number.isFinite(x)) return 'NULL';
  const a = Math.abs(x);
  if (a >= 1e6) return `$${(x / 1e6).toFixed(2)}jt`;
  if (a >= 1e3) return `$${(x / 1e3).toFixed(1)}rb`;
  return `$${x.toFixed(0)}`;
};
export const angka = (x, d = 4) => (x == null || !Number.isFinite(x) ? 'NULL' : Number(x).toFixed(d));
export const pctStr = (x, d = 2) => (x == null || !Number.isFinite(x) ? 'NULL' : `${x >= 0 ? '+' : ''}${x.toFixed(d)}%`);

// jangkar psikologis: level bulat di bawah/atas harga (grid %)
// MEDIAN MULTI-VENUE (perintah pemilik 2026-12-18: "Radar Roso tidak boleh
// lagi dihitung dari sumber yang terbatas — semakin banyak venue yang masuk
// perhitungan, semakin kecil ruang blind spot dan manipulasi lokal"):
// nilai term = median sampel lintas venue — satu venue disekat/429/giring
// tidak lagi bisa memutar radar; median tahan manipulasi lokal.
export function median(xs) {
  const a = (xs ?? []).filter((x) => Number.isFinite(Number(x))).map(Number).sort((x, y) => x - y);
  if (!a.length) return null;
  return a.length % 2 ? a[(a.length - 1) / 2] : (a[a.length / 2 - 1] + a[a.length / 2]) / 2;
}
export function jangkarPsikologis(harga) {
  if (!harga || !Number.isFinite(harga) || harga <= 0) return [];
  const kandidat = [];
  const grid = [1.01, 1.02, 1.025, 1.05, 1.075, 1.1, 1.15, 1.2, 1.25, 1.3, 1.5, 2.0, 2.25, 3.0];
  for (const g of grid) {
    const mentah = harga * g;
    for (const bulat of [1, 2, 5]) {
      const mag = Math.pow(10, Math.floor(Math.log10(mentah)) - (bulat === 1 ? 0 : bulat === 2 ? 1 : 1));
      const j = bulat === 1 ? Math.round(mentah / mag) * mag : bulat === 2 ? Math.ceil(mentah / (5 * mag / 10)) * (5 * mag / 10) : Math.ceil(mentah / (mag / 2)) * (mag / 2);
      if (j > harga * 1.005 && j < harga * 3.2 && !kandidat.includes(j)) { kandidat.push(j); break; }
    }
  }
  return [...new Set(kandidat)].sort((a, b) => a - b).slice(0, 8);
}

// ================= F1 — MESIN ARAH / ARUS V1 =================
// prinsip: arus = lawan sisi yang ramai. Kerumunan paling ramai
// itulah bahan bakar berikutnya. skor [-100..+100], + = DORONG NAIK.
// NAIK  bila sisi short paling ramai + akumulasi spot terlihat
// TURUN bila sisi long paling ramai + distribusi terlihat
export function hitungF1({ strip, bobot }) {
  const w = bobot ?? seedKonfig().bobotF1;
  const terms = [];
  const t = (kunci, nama, term, dasar, rumus, nVenue = 0) => {
    const nilai = term == null || !Number.isFinite(term) ? 0 : clamp(term, -1, 1);
    terms.push({ kunci, nama, term: nilai, w: w[kunci] ?? 0, dasar, rumus, nVenue });
  };
  // daftar sampel lintas venue: [{venue, v}] — v pasti angka; cetak ke rumus
  const cetakSampel = (arr) => (arr ?? []).filter((s) => s && Number.isFinite(Number(s.v))).map((s) => `${s.venue} ${Number(s.v).toFixed(3)}`).join(' · ');
  const jumSampel = (arr) => (arr ?? []).filter((s) => s && Number.isFinite(Number(s.v))).length;

  // t1 funding: funding di bawah rata-rata = short menumpuk = bensin NAIK
  // v5 MULTI-VENUE: deviasi funding (kini − rata riwayat) dihitung PER VENUE
  // (Gate 100 titik · Bybit 100 titik · Bitget · BingX) → median
  let dFunding = null, nFunding = 0, rumusFunding = 'NULL';
  if (Array.isArray(strip.fundingSampel) && strip.fundingSampel.length) {
    const smp = strip.fundingSampel.filter((s) => Number.isFinite(Number(s.v)));
    dFunding = median(smp.map((s) => s.v));
    nFunding = smp.length;
    rumusFunding = `median deviasi ${nFunding} venue (${cetakSampel(smp)}) = ${dFunding != null ? dFunding.toExponential(2) : 'NULL'}`;
  } else if (strip.fundingKini != null && strip.fundingMean != null) {
    dFunding = strip.fundingKini - strip.fundingMean;
    nFunding = 1;
    rumusFunding = `deviasi Gate tunggal = ${dFunding.toExponential(2)}`;
  }
  t('funding', 'Katup funding (funding vs rata, median venue)',
    dFunding != null ? -dFunding / 0.0003 : null,
    dFunding != null ? 'BUKTI' : 'ASUMSI',
    `term = -median(fundingKini-fundingMean)/0.0003 = ${dFunding != null ? (-dFunding / 0.0003).toFixed(3) : 'NULL'} (${rumusFunding})`,
    nFunding);

  // t2 delta OI 12 jam × arah kerumunan (dari funding median)
  // v5: delta OI per venue (Gate contract_stats 1h × Bybit open-interest history)
  let dOI = null, nOI = 0;
  if (Array.isArray(strip.deltaOISampel) && strip.deltaOISampel.length) {
    const smp = strip.deltaOISampel.filter((s) => Number.isFinite(Number(s.v)));
    dOI = median(smp.map((s) => s.v));
    nOI = smp.length;
  } else if (strip.deltaOI12j != null) {
    dOI = strip.deltaOI12j; nOI = 1;
  }
  const dirKerumunan = dFunding != null ? (dFunding < 0 ? 1 : dFunding > 0 ? -1 : 0) : null;
  t('deltaOI', 'OI berat 12 jam × arah kerumunan (median venue)',
    dOI != null && dirKerumunan != null ? (dOI / 12) * dirKerumunan : null,
    dOI != null ? 'BUKTI' : 'ASUMSI',
    `term = median(deltaOI12j)/12 × dirKerumunan(${dirKerumunan ?? 'NULL'}) = ${dOI != null ? ((dOI / 12) * (dirKerumunan ?? 0)).toFixed(3) : 'NULL'} (${nOI} venue)`,
    nOI);

  // t3 LSR akun: ritel long ramai (>1) = bensin TURUN
  // v5: sampel rasio resmi (Bybit account-ratio satuan resmi + Gate lsr_account) → median
  let lsrMed = null, nLsr = 0;
  if (Array.isArray(strip.lsrSampel) && strip.lsrSampel.length) {
    const smp = strip.lsrSampel.filter((s) => Number.isFinite(Number(s.v)));
    lsrMed = median(smp.map((s) => s.v));
    nLsr = smp.length;
  } else if (strip.lsrAkun != null) {
    lsrMed = strip.lsrAkun; nLsr = 1;
  }
  t('lsr', 'LSR akun (kerumunan ritel, median venue)',
    lsrMed != null ? -(lsrMed - 1) / 0.6 : null,
    lsrMed != null ? 'BUKTI' : 'ASUMSI',
    `term = -(median(LSR)-1)/0.6 = ${lsrMed != null ? (-(lsrMed - 1) / 0.6).toFixed(3) : 'NULL'} (${nLsr} venue)`,
    nLsr);

  // t4 taker skew: taker membeli agresif = kerumunan long = TURUN
  // v5: satuan resmi dari jejak trade (Bybit recent-trade / Bitget fills —
  // sisi taker sungguhan, rasio beli 0..1) — bukan lagi lsr_taker Gate yang
  // satuannya ditebak. Gate tetap masuk sebagai sampel CAMPURAN punggungan.
  const sahSkew = (Array.isArray(strip.takerSampel) ? strip.takerSampel : []).filter((s) => Number.isFinite(Number(s.v)) && s.sah);
  const tebakSkew = (Array.isArray(strip.takerSampel) ? strip.takerSampel : []).filter((s) => Number.isFinite(Number(s.v)) && !s.sah);
  let termSkew = null, dasarSkew = 'ASUMSI', rumusSkew = 'NULL', nSkew = 0;
  if (sahSkew.length) {
    const skew = median(sahSkew.map((s) => s.v));
    termSkew = -(skew - 0.5) / 0.35;
    dasarSkew = 'BUKTI'; nSkew = sahSkew.length;
    rumusSkew = `median rasio taker-beli (satuan resmi) ${sahSkew.length} venue (${cetakSampel(sahSkew)}) = ${skew.toFixed(3)}`;
  } else if (tebakSkew.length) {
    const skew = median(tebakSkew.map((s) => s.v));
    termSkew = -(skew - 0.5) / 0.35;
    dasarSkew = 'CAMPURAN'; nSkew = tebakSkew.length;
    rumusSkew = `median rasio taker (satuan ditebak) ${tebakSkew.length} venue (${cetakSampel(tebakSkew)}) = ${skew.toFixed(3)}`;
  }
  t('takerSkew', 'Taker skew (jejak trade lintas venue)', termSkew, dasarSkew, rumusSkew, nSkew);

  // t5 likuidasi riil 24j: short dibantai lebih banyak = NAIK sudah terbukti
  // v5: sampel per sumber (Gate stats 1h + klaster WS nadi organ 2) → median
  let termLiq = null, nLiq = 0, rumusLiq = 'NULL';
  const smpLiq = (Array.isArray(strip.likuidasiSampel) ? strip.likuidasiSampel : []).filter((s) => Number.isFinite(Number(s.v)));
  if (smpLiq.length) {
    termLiq = median(smpLiq.map((s) => s.v));
    nLiq = smpLiq.length;
    rumusLiq = `median (short-long)/total ${nLiq} sumber (${cetakSampel(smpLiq)}) = ${termLiq.toFixed(3)}`;
  } else {
    const totLiq = (strip.liqLong24jUsd ?? 0) + (strip.liqShort24jUsd ?? 0);
    if (totLiq > 0) { termLiq = (strip.liqShort24jUsd - strip.liqLong24jUsd) / totLiq; nLiq = 1; rumusLiq = `Gate tunggal (short-long)/total = ${termLiq.toFixed(3)}`; }
  }
  t('likuidasiRiil', 'Likuidasi riil 24 jam (balikan, median sumber)', termLiq, nLiq > 0 ? 'BUKTI' : 'ASUMSI', `term = ${rumusLiq}`, nLiq);

  // t6 serok/onchain: dinding bid spot + premium futures ditekan = akumulasi
  // v5: imb median lintas venue (Gate/Bybit/Bitget order book) + premium
  // median lintas venue (BingX/MEXC/Bybit mark vs median spot)
  // v5.2: pilar ketiga TANPA KUNCI (perintah pemilik 2026-12-18 "jangan
  // menunggu API key — penyedia data lain"): arus DEX on-chain DexScreener,
  // (beli-jual)/total transaksi 24j per pasangan — bukti akumulasi di rantai,
  // mandiri dari semua CEX. Bobot jadi 0.5 imb / 0.3 premium / 0.2 dex bila
  // dex ada; tanpa dex, formula lama 0.6/0.4 tetap jalan (kompatibel).
  const imbMed = jumSampel(strip.imbSampel) > 0 ? median(strip.imbSampel.map((s) => s.v)) : strip.bidImbalance;
  const premMed = jumSampel(strip.premiumSampel) > 0 ? median(strip.premiumSampel.map((s) => s.v)) : strip.premiumFuturesPct;
  const dexMed = jumSampel(strip.dexSampel) > 0 ? median(strip.dexSampel.map((s) => s.v)) : null;
  let termSerok = null, dasarSerok = 'ASUMSI', rumusSerok = 'NULL', nSerok = 0;
  if (imbMed != null && dexMed != null) {
    const premium = premMed ?? 0;
    termSerok = 0.5 * clamp(imbMed / 0.3, -1, 1) + 0.3 * clamp(-premium / 0.3, -1, 1) + 0.2 * clamp(dexMed / 0.5, -1, 1);
    dasarSerok = premMed != null ? 'BUKTI' : 'CAMPURAN';
    nSerok = jumSampel(strip.imbSampel) + jumSampel(strip.premiumSampel) + jumSampel(strip.dexSampel);
    rumusSerok = `term = 0.5×median-imb(${jumSampel(strip.imbSampel)} venue: ${imbMed.toFixed(3)}) + 0.3×(-median-premium/${jumSampel(strip.premiumSampel)} venue: ${premium.toFixed(3)}%) + 0.2×median-dex-flow/${jumSampel(strip.dexSampel)} pasangan: ${dexMed.toFixed(3)} (beli-jual 24j on-chain)`;
  } else if (imbMed != null) {
    const premium = premMed ?? 0;
    termSerok = 0.6 * clamp(imbMed / 0.3, -1, 1) + 0.4 * clamp(-premium / 0.3, -1, 1);
    dasarSerok = premMed != null ? 'BUKTI' : 'CAMPURAN';
    nSerok = jumSampel(strip.imbSampel) + jumSampel(strip.premiumSampel);
    rumusSerok = `term = 0.6×median-imb(${jumSampel(strip.imbSampel)} venue: ${imbMed.toFixed(3)}) + 0.4×(-median-premium/${jumSampel(strip.premiumSampel)} venue: ${premium.toFixed(3)}%)`;
  } else if (dexMed != null) {
    termSerok = clamp(dexMed / 0.5, -1, 1);
    dasarSerok = 'CAMPURAN';
    nSerok = jumSampel(strip.dexSampel);
    rumusSerok = `term = median-dex-flow/${nSerok} pasangan = ${dexMed.toFixed(3)} (beli-jual 24j on-chain, tanpa kunci)`;
  }
  t('serokOnchain', 'Serok/onchain (dinding bid + premium + arus DEX, median venue)', termSerok, dasarSerok, rumusSerok, nSerok);

  // t7 momentum 24 jam (kelanjutan, bobot kecil)
  // v5: chg24j median lintas venue (Gate/Bybit/Bitget/BingX)
  let mom = null, nMom = 0;
  if (jumSampel(strip.momentumSampel) > 0) {
    mom = median(strip.momentumSampel.map((s) => s.v));
    nMom = jumSampel(strip.momentumSampel);
  } else if (strip.chg24j != null) {
    mom = strip.chg24j; nMom = 1;
  }
  t('momentum', 'Momentum 24 jam (median venue)',
    mom != null ? mom / 8 : null,
    mom != null ? 'BUKTI' : 'ASUMSI',
    `term = median(chg24j)/8 = ${mom != null ? (mom / 8).toFixed(3) : 'NULL'} (${nMom} venue: ${jumSampel(strip.momentumSampel) > 0 ? cetakSampel(strip.momentumSampel) : 'fallback Gate'})`,
    nMom);
  const skor = terms.reduce((s, x) => s + x.w * x.term, 0) * 100;
  const bbm = terms.reduce((s, x) => s + x.w * Math.abs(x.term), 0) * 100;
  const wPenuh = terms.reduce((s, x) => s + x.w, 0) || 1;
  // v4.2 telaah keyakinan (perintah pemilik 2026-12-17: "kenapa keputusan
  // rata-rata 60%, tak pernah nembus 99?"): dulu CAMPURAN (takerSkew — satuan
  // Gate tak pasti) dapat kredit NOL padahal term-nya bernilai → 10% bobot
  // dibuang sia-sia tiap siklus, langit-langit kepercayaan terkunci 75-90.
  // Kini bukti parsial = suara parsial (kredit setengah) — jujur, bukan sok
  // nol dan bukan sok penuh; ASUMSI (tanpa data) tetap nol sungguh.
  const kepercayaan = Math.round((terms.reduce((s, x) => s + (x.dasar === 'BUKTI' ? x.w * Math.min(1, Math.abs(x.term) * 2 + 0.3) : x.dasar === 'CAMPURAN' ? x.w * Math.min(1, Math.abs(x.term) * 2 + 0.3) * 0.5 : 0), 0) / wPenuh) * 100);
  const tekananAtas = terms.filter((x) => x.term > 0.05).length;
  const tekananBawah = terms.filter((x) => x.term < -0.05).length;
  const arah = skor >= 10 ? 'DORONG NAIK' : skor <= -10 ? 'DORONG TURUN' : skor > 0 ? 'CONDONG-NAIK' : 'CONDONG-BAWAH';
  return { skor: Number(skor.toFixed(1)), arah, kepercayaan, bbm: Number(bbm.toFixed(0)), tekananAtas, tekananBawah, terms, rumusTeks: 'skor = w1*funding + w2*deltaOI + w3*LSR + w4*takerSkew + w5*likuidasiRiil + w6*serok/onchain + w7*momentum (tiap term dinormalisasi [-1..1], sign + = mendorong NAIK)' };
}

// ================= F2 — MAGNET & BAHAN BAKAR =================
// klaster dari kejadian likuidasi nyata (WS) + jangkar PERKIRAAN
// bila pasar senyap. magnet = klaster fuel terbesar yang paling dekat.
// V4 MULTI-VENUE (perintah pemilik 2026-12-18: "Nadi Likuidasi belum memiliki
// WebSocket likuidasi Bybit sebagai sumber pembanding — perluas cakupan
// sebanyak mungkin"): tiap kejadian membawa `venue`; klaster magnet yang
// dikuasai DUA venue atau lebih = konfirmasi lintas venue — bacaan tak lagi
// bergantung pada kesaksian satu pintu.
export function hitungF2({ harga, kejadian, poc, episode }) {
  const bins = new Map();
  for (const k of kejadian) {
    if (!k.harga || !k.usd) continue;
    const rak = Math.round((k.harga / harga) * 200) / 200; // rak 0.5%
    const b = bins.get(rak) ?? { harga: rak * harga, usd: 0, n: 0, venue: {} };
    b.usd += k.usd; b.n += 1;
    const vn = k.venue ?? 'tanpa-label';
    b.venue[vn] = (b.venue[vn] ?? 0) + 1;
    bins.set(rak, b);
  }
  const semua = [...bins.values()];
  const atas = semua.filter((b) => b.harga > harga * 1.004).sort((a, b) => a.harga - b.harga);
  const bawah = semua.filter((b) => b.harga < harga * 0.996).sort((a, b) => b.harga - a.harga);
  const pilih = (arr) => [...arr].sort((a, b) => b.usd - a.usd)[0] ?? null;
  const magnetAtas = pilih(atas), magnetBawah = pilih(bawah);

  // jangkar PERKIRAAN bila WS senyap — diakui, bukan dikarang
  const jangkar = jangkarPsikologis(harga);
  const magnetAtasEkor = magnetAtas ?? { harga: jangkar.find((j) => j > harga) ?? harga * 1.05, usd: null, n: 0, dasar: 'PERKIRAAN' };
  const magnetBawahEkor = magnetBawah ?? { harga: [...jangkar].reverse().find((j) => j < harga) ?? harga * 0.95, usd: null, n: 0, dasar: 'PERKIRAAN' };

  const amunisiAtas = atas.reduce((s, b) => s + b.usd, 0);
  const amunisiBawah = bawah.reduce((s, b) => s + b.usd, 0);
  const target = (amunisiAtas || (!magnetBawah && true)) && amunisiAtas >= amunisiBawah
    ? { arah: 'ATAS', harga: magnetAtasEkor.harga, fuel: amunisiAtas, dasar: amunisiAtas > 0 ? 'BUKTI' : 'PERKIRAAN' }
    : { arah: 'BAWAH', harga: magnetBawahEkor.harga, fuel: amunisiBawah, dasar: amunisiBawah > 0 ? 'BUKTI' : 'PERKIRAAN' };
  const jarak = ((target.harga - harga) / harga) * 100;
  // v4: liputan venue per sisi — sisi yang disaksikan ≥2 venue = BUKTI lintas pintu
  const vAtas = [...new Set(atas.flatMap((b) => Object.keys(b.venue ?? {})))];
  const vBawah = [...new Set(bawah.flatMap((b) => Object.keys(b.venue ?? {})))];
  target.nVenue = (target.arah === 'ATAS' ? vAtas : vBawah).length;
  target.venue = target.arah === 'ATAS' ? vAtas : vBawah;
  return {
    hargaKini: harga,
    klasterAtas: atas.slice(-6).map((b) => ({ harga: Number(b.harga.toPrecision(6)), fuelUsd: Math.round(b.usd), n: b.n, nVenue: Object.keys(b.venue ?? {}).length, venue: b.venue ?? {} })),
    klasterBawah: bawah.slice(0, 6).map((b) => ({ harga: Number(b.harga.toPrecision(6)), fuelUsd: Math.round(b.usd), n: b.n, nVenue: Object.keys(b.venue ?? {}).length, venue: b.venue ?? {} })),
    magnetAtas: { harga: Number(magnetAtasEkor.harga.toPrecision(6)), jarakPct: Number((((magnetAtasEkor.harga - harga) / harga) * 100).toFixed(2)), fuelUsd: magnetAtasEkor.usd == null ? null : Math.round(magnetAtasEkor.usd), dasar: magnetAtasEkor.dasar ?? 'BUKTI', nVenue: magnetAtas ? Object.keys(magnetAtas.venue ?? {}).length : 0 },
    magnetBawah: { harga: Number(magnetBawahEkor.harga.toPrecision(6)), jarakPct: Number((((magnetBawahEkor.harga - harga) / harga) * 100).toFixed(2)), fuelUsd: magnetBawahEkor.usd == null ? null : Math.round(magnetBawahEkor.usd), dasar: magnetBawahEkor.dasar ?? 'BUKTI', nVenue: magnetBawah ? Object.keys(magnetBawah.venue ?? {}).length : 0 },
    amunisiAtasUsd: Math.round(amunisiAtas), amunisiBawahUsd: Math.round(amunisiBawah),
    amunisiVenue: { atas: vAtas, bawah: vBawah },
    episode,
    poc: poc ? { harga: Number(poc.harga.toPrecision(6)), volumeUsd: Math.round(poc.usd) } : null,
    targetSerok: { ...target, jarakPct: Number(jarak.toFixed(2)) },
    rumusTeks: 'magnet = klaster likuidasi (rak 0.5% dari kejadian WS nyata, lintas venue Gate+Bybit) dengan fuel USD terbesar yang paling dekat dari harga kini; sisi bersaksi ≥2 venue = konfirmasi lintas pintu; senyap = jangkar psikologis PERKIRAAN (diakui)',
  };
}

// POC volume: rak volume tertinggi dari candle spot (BUKTI venue)
export function pocDariCandle(candles, bins = 32) {
  if (!candles.length) return null;
  const lo = Math.min(...candles.map((c) => c.l));
  const hi = Math.max(...candles.map((c) => c.h));
  if (!(hi > lo)) return null;
  const rak = new Array(bins).fill(0);
  const lebar = (hi - lo) / bins;
  for (const c of candles) rak[clamp(Math.floor(((c.h + c.l + c.c) / 3 - lo) / lebar), 0, bins - 1)] += c.v * c.c;
  let idx = 0;
  rak.forEach((v, i) => { if (v > rak[idx]) idx = i; });
  return { harga: lo + lebar * (idx + 0.5), usd: rak[idx] };
}

// ================= F3 — DISKRIMINASI NIAT =================
// umpan vs untung: skor 0-4 per sisi; pembeda v3:
//   short UMPU  = diciptakan saat dompet besar akumulasi spot
//                 (funding tipis, OI naik saat harga datar)
//   short UNTUNG = lahir saat harga sudah jatuh deras (funding dalam, panik)
export function hitungF3({ strip, f2, konfig }) {
  const a = konfig.ambang;
  const bukti = [];
  const skor = { korbanShort: 0, untungShort: 0, korbanLong: 0, untungLong: 0 };
  const dFunding = strip.fundingKini != null && strip.fundingMean != null ? strip.fundingKini - strip.fundingMean : null;

  if (dFunding != null && Math.abs(dFunding) <= a.fundingTipis) { skor.korbanShort++; bukti.push(`funding tipis vs rata (${pctStr(dFunding * 100, 3)}) — short diciptakan TANPA biaya berat, tanda dipasang, bukan panik (FAKTA Gate funding history)`); }
  if (dFunding != null && dFunding <= -a.fundingDalam) { skor.untungShort++; bukti.push(`funding dalam negatif (${pctStr(dFunding * 100, 3)}) — short lahir dari panik jatuh (FAKTA)`); }
  if (strip.deltaOI12j != null && strip.deltaOI12j >= a.oiSenjata && Math.abs(strip.chg24j ?? 0) < 2) { skor.korbanShort++; bukti.push(`OI naik ${pctStr(strip.deltaOI12j)} saat harga datar (${pctStr(strip.chg24j)}) — posisi dibangun diam-diam (FAKTA contract_stats)`); }
  if (strip.chg24j != null && strip.chg24j <= -8) { skor.untungShort++; bukti.push(`harga sudah jatuh deras 24j ${pctStr(strip.chg24j)} — short untung lahir dari kejatuhan (FAKTA ticker)`); }
  if (strip.lsrAkun != null && strip.lsrAkun < a.lsrSenjataNaik) { skor.korbanShort++; bukti.push(`LSR akun ${angka(strip.lsrAkun)} — ritel membidik short ke arah kuat (FAKTA Gate)`); }
  if (strip.lsrAkun != null && strip.lsrAkun > a.lsrSenjataTurun) { skor.korbanLong++; bukti.push(`LSR akun ${angka(strip.lsrAkun)} — ritel long ramai di harga ini (FAKTA Gate)`); }
  if (strip.bidImbalance != null && strip.bidImbalance >= a.absorb) { skor.korbanShort++; bukti.push(`dinding bid spot imbalanced ${strip.bidImbalance.toFixed(2)} — dompet besar menampung di bawah (FAKTA order book)`); }
  if (strip.bidImbalance != null && strip.bidImbalance <= -a.absorb) { skor.korbanLong++; bukti.push(`dinding ask spot imbalanced ${strip.bidImbalance.toFixed(2)} — distribusi ke atas (FAKTA order book)`); }
  if (strip.chg24j != null && strip.chg24j >= 8 && (strip.fundingKini ?? 0) >= a.fundingDalam) { skor.korbanLong++; bukti.push(`harga terbang ${pctStr(strip.chg24j)} + funding panas (${pctStr(strip.fundingKini * 100, 3)}) — long korban masuk gedung (FAKTA)`); }
  if (strip.chg24j != null && strip.chg24j <= -8 && (strip.fundingKini ?? 0) >= a.fundingTipis) { skor.untungLong++; bukti.push(`harga jatuh ${pctStr(strip.chg24j)} dengan funding masih positif — long terjebak menahan (FAKTA)`); }
  if (f2?.targetSerok?.fuel) { bukti.push(`fuel magnet ${fmtUsd(f2.targetSerok.fuel)} @ ${angka(f2.targetSerok.harga)} (${pctStr(f2.targetSerok.jarakPct)}) — sisi yang ditembak berikutnya (BUKTI WS)`); }

  const jenisVonis = skor.korbanShort >= skor.untungShort && skor.korbanShort >= skor.korbanLong && skor.korbanShort >= skor.untungLong ? 'SHORT-UMPU-LIKUIDASI'
    : skor.korbanLong >= skor.untungLong && skor.korbanLong >= skor.korbanShort ? 'LONG-UMPU-LIKUIDASI'
    : skor.untungShort >= skor.untungLong ? 'SHORT-MURNI-UNTUNG' : 'LONG-MURNI-UNTUNG';
  const teknikJawab = jenisVonis === 'SHORT-UMPU-LIKUIDASI' ? 'IKUTI-BERUANG-ASLI'
    : jenisVonis === 'LONG-UMPU-LIKUIDASI' ? 'JAUHI-JEBAKAN' : 'TUNGGU-SEROK';
  return { jenisVonisSisi: jenisVonis, skor, teknikJawab, bukti: bukti.slice(0, 4), pembedaTeks: 'short UMPU diciptakan saat dompet besar akumulasi spot (funding tipis, OI naik saat harga datar). short UNTUNG lahir saat harga sudah jatuh deras (funding dalam, panik). Nah, beda!' };
}

// ================= F5 — PAPAN PEMICU =================
// status pemicu, bukan menunggu: DINGIN / SENJATA / TERBAKAR
export function hitungF5({ strip, f2, konfig }) {
  const a = konfig.ambang;
  const dFunding = strip.fundingKini != null && strip.fundingMean != null ? strip.fundingKini - strip.fundingMean : null;
  const daftar = [];

  daftar.push({
    nama: 'FUNDING-TEKAN',
    kondisi: 'funding kini di bawah rata 100 titik (short menumpuk murah)',
    ambang: `tipis ${pctStr(a.fundingTipis * 100, 2)} · dalam ${pctStr(a.fundingDalam * 100, 2)}`,
    nilaiKini: dFunding != null ? pctStr(dFunding * 100, 3) : 'NULL',
    status: dFunding == null ? 'DINGIN' : Math.abs(dFunding) >= a.fundingDalam ? 'TERBAKAR' : Math.abs(dFunding) >= a.fundingTipis ? 'SENJATA' : 'DINGIN',
    arah: dFunding == null ? 'NULL' : dFunding < 0 ? 'NAIK' : 'TURUN',
  });
  const oi = strip.deltaOI12j;
  daftar.push({
    nama: 'OI-BERAT',
    kondisi: 'delta OI 12 jam melebihi ambang (posisi baru masuk)',
    ambang: `senjata ${a.oiSenjata}% · terbakar ${a.oiTerbakar}%`,
    nilaiKini: pctStr(oi, 1),
    status: oi == null ? 'DINGIN' : Math.abs(oi) >= a.oiTerbakar ? 'TERBAKAR' : Math.abs(oi) >= a.oiSenjata ? 'SENJATA' : 'DINGIN',
    arah: oi == null ? 'NULL' : oi > 0 ? (dFunding != null && dFunding < 0 ? 'NAIK' : 'TURUN') : 'NULL',
  });
  const lsr = strip.lsrAkun;
  daftar.push({
    nama: 'LSR-PANCING',
    kondisi: 'LSR akun ritel terlalu satu sisi (umpan terpasang)',
    ambang: `naik <${a.lsrSenjataNaik} · turun >${a.lsrSenjataTurun}`,
    nilaiKini: angka(lsr),
    status: lsr == null ? 'DINGIN' : lsr <= a.lsrSenjataNaik ? 'SENJATA' : lsr >= a.lsrSenjataTurun ? 'SENJATA' : 'DINGIN',
    arah: lsr == null ? 'NULL' : lsr <= a.lsrSenjataNaik ? 'NAIK' : lsr >= a.lsrSenjataTurun ? 'TURUN' : 'NULL',
  });
  const jarakTarget = f2?.targetSerok?.jarakPct ?? null;
  daftar.push({
    nama: 'SEROK-MAGNET',
    kondisi: 'jarak ke magnet dominan menipis (sumbu dekat)',
    ambang: `senjata ${a.magnetSenjataPct}% · terbakar ${a.magnetTerbakarPct}%`,
    nilaiKini: f2?.targetSerok ? `${angka(f2.targetSerok.harga, 5)} (${pctStr(jarakTarget)})` : 'NULL',
    status: jarakTarget == null ? 'DINGIN' : Math.abs(jarakTarget) <= a.magnetTerbakarPct ? 'TERBAKAR' : Math.abs(jarakTarget) <= a.magnetSenjataPct ? 'SENJATA' : 'DINGIN',
    arah: f2?.targetSerok?.arah ?? 'NULL',
  });
  const imb = strip.bidImbalance;
  daftar.push({
    nama: 'SPOT-ABSORPSI',
    kondisi: 'imbalance order book spot (penampung diam)',
    ambang: `naik >${a.absorb} · turun <-${a.absorb}`,
    nilaiKini: imb != null ? imb.toFixed(3) : 'NULL',
    status: imb == null ? 'DINGIN' : imb >= a.absorb ? 'SENJATA' : imb <= -a.absorb ? 'SENJATA' : 'DINGIN',
    arah: imb == null ? 'NULL' : imb >= a.absorb ? 'NAIK' : imb <= -a.absorb ? 'TURUN' : 'NULL',
  });

  const terbakar = daftar.filter((x) => x.status === 'TERBAKAR').map((x) => x.nama);
  const tersenjata = daftar.filter((x) => x.status === 'SENJATA').map((x) => x.nama);
  const aktif = [...terbakar, ...tersenjata];
  const nNaik = aktif.filter((n) => daftar.find((x) => x.nama === n)?.arah === 'NAIK').length;
  const nTurun = aktif.filter((n) => daftar.find((x) => x.nama === n)?.arah === 'TURUN').length;
  const koinsiden = Math.max(nNaik, nTurun);
  return { daftar, pemicuTerbakar: terbakar, pemicuTersenjata: tersenjata, koinsidenTangga: koinsiden, arahKoinsiden: nNaik >= nTurun && nNaik > 0 ? 'NAIK' : nTurun > 0 ? 'TURUN' : 'NULL' };
}
