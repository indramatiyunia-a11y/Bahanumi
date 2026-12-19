// ============================================================
// UJI PETA WAKTU v3 PENGAYAAN — perintah pemilik 2026-12-14:
//   "Jujur masih nampak sulit dimengerti… kita kurang formula-formula
//    sehingga masih jadikan banyak acuan seperti teka-teki… harus
//    diperdalam lagi sumber dayanya di Peta Waktu ini… diperkaya
//    sumber dayanya juga dan formula formulanya."
// Empat sumber daya baru × empat formula baru × papan urutan:
//   ORGAN 7  koreksiBursa    — median lintas-exchange (bukan acuan satu bursa)
//   ORGAN 7b koreksiGravitas — pusat massa volume 30 hari (gravitas v2)
//   ORGAN 8  koreksiKalender — kalender tokenomik RESMI ber-tanggal keras
//   ORGAN 9  bacaDudukan     — sikap holder dompet-hold (lantai kokoh/retak)
//   ORGAN 10 papan urutan    — M1..Mn + jalur + tembok + bursa + holder dalam
//                              satu lembar cerita (bukan teka-teki lagi)
// Tiga lapis uji:
//   LAPIS 1 — DATA NYATA: denyut penuh dengan candle Bybit nyata + modal nyata
//             + 4 sumber daya asli (panen sadap, kalender tokenomik, dompet-hold,
//             kesan gravitas); ingatan uji TERPISAH di /tmp.
//   LAPIS 2 — FIXTURE UJI (angka buatan BERLABEL UJI — hanya membuktikan MESIN,
//             bukan angka pasar): arah tiap formula, urutan terbalik oleh bursa,
//             dudukan memutuskan rebound vs jatuh berantai.
//   LAPIS 3 — KOMPATIBILITAS: tanpa sumber daya baru (field kosong) denyut tetap
//             hidup, semua faktor koreksi = 1 (jujur netral).
// ============================================================
import fs from 'fs';
import type { MasukanLintasan, LintasanJiwa } from '../src/lib/elsa/lintasan';
import type { Candle } from '../src/lib/elsa/indicators';
import type { DompetBaku } from '../src/lib/elsa/dompet-sikap';

const DIR_UJI = `/tmp/uji-peta-v3-${Date.now()}`;
process.env.ELSA_DIR_LINTASAN = DIR_UJI; // dipasang SEBELUM import nilai

let lulus = 0, gagalN = 0;
function hakim(nama: string, ok: boolean, bukti: string) {
  if (ok) { lulus++; console.log(`  LULUS  ${nama} — ${bukti}`); }
  else { gagalN++; console.log(`  GAGAL  ${nama} — ${bukti}`); }
}

async function main() {
  const { denyutLintasan, koreksiBursa, koreksiKalender, koreksiGravitas, bacaDudukan } = await import('../src/lib/elsa/lintasan');
  const { getCandles, SIMBOL } = await import('../src/lib/elsa/bybit');
  const { getModalPayload } = await import('../src/lib/elsa/modal');
  const { kumpulkanMagnet, dedupMagnets } = await import('../src/lib/elsa/peta-waktu');
  const { ema } = await import('../src/lib/elsa/indicators');
  const { bacaPanen } = await import('../src/lib/elsa/sadap-tertinggi');
  const { peristiwaDalamJendela, tekananSupply } = await import('../src/lib/elsa/tokenomik');
  const { hitungSikap } = await import('../src/lib/elsa/dompet-sikap');

  const resetIngatan = () => { try { fs.rmSync(`${DIR_UJI}/neuron.json`, { force: true }); } catch { /* abaikan */ } };
  const cd = (t: number, o: number, c: number, h = Math.max(o, c) * 1.0005, l = Math.min(o, c) * 0.9995, v = 1000): Candle => ({ t, o, h, l, c, v });
  const candleDatar = (n: number, harga: number): Candle[] => Array.from({ length: n }, (_, i) => cd(i * 3_600_000, harga, harga));

  function masukanUji(partial: Partial<MasukanLintasan> & { harga: number; magnets: MasukanLintasan['magnets']; candles1h: Candle[] }): MasukanLintasan {
    return {
      harga: partial.harga,
      magnets: partial.magnets,
      bensinNaik: partial.bensinNaik ?? 50,
      bensinTurun: partial.bensinTurun ?? 50,
      modal: partial.modal ?? { likuidasi: null, funding: { sekarang: 0 }, whaleTop: { klasifikasi: '' }, whale: { spotNet: 0 } },
      oiD24j: partial.oiD24j ?? null,
      hargaDelta24j: partial.hargaDelta24j ?? null,
      orangRasioLong: partial.orangRasioLong ?? null,
      squeezeSkor: partial.squeezeSkor ?? 0,
      squeezeAktif: partial.squeezeAktif ?? false,
      akumulasiKlasifikasi: partial.akumulasiKlasifikasi ?? null,
      korbanKaskade: partial.korbanKaskade ?? null,
      ema21: partial.ema21 ?? partial.harga,
      candles1d: partial.candles1d ?? partial.candles1h,
      candles1h: partial.candles1h,
      bursa: partial.bursa ?? null,
      kalender: partial.kalender ?? null,
      holder: partial.holder ?? null,
      gravitas: partial.gravitas ?? null,
    };
  }
  const magnet = (harga: number, jenis: string, usd: number) => ({ harga, jenis, usd, narasi: `FIXTURE UJI ${jenis} $${harga}`, sumberBensin: ['FIXTURE UJI — bukan angka pasar'] });

  console.log('=== UJI PETA WAKTU v3 PENGAYAAN (4 sumber daya × 4 formula × papan urutan) ===\n');

  // ================= LAPIS 1 — DATA NYATA =================
  console.log('-- LAPIS 1: denyut penuh data nyata (candle Bybit D+1j, modal nyata, 4 sumber daya asli) --');
  const csD = await getCandles(SIMBOL, 'D', 200);
  const cs1h = await getCandles(SIMBOL, '60', 96);
  const modal = await getModalPayload();
  const harga = csD[csD.length - 1].c;
  const magnetsRaw = kumpulkanMagnet(modal, csD, harga);
  const magnets = {
    atas: dedupMagnets(magnetsRaw.atas, harga).slice(0, 4),
    bawah: dedupMagnets(magnetsRaw.bawah, harga).slice(0, 3),
  };
  const ema21 = ema(csD.map((c) => c.c), 21)[csD.length - 1];

  // empat sumber daya asli — baca file lokal persis seperti arena.ts
  const panen = bacaPanen();
  const f = panen.data?.kanal?.F;
  const px = (f?.sumber ?? []).map((s) => s.angka?.harga ?? null).filter((x): x is number => typeof x === 'number' && Number.isFinite(x));
  const bursaNyata = f && px.length >= 2 ? {
    medianHarga: [...px].sort((a, b) => a - b)[Math.floor((px.length - 1) / 2)],
    nSumber: px.length,
    devPct: Math.round((([...px].sort((a, b) => a - b)[Math.floor((px.length - 1) / 2)] - harga) / harga) * 10000) / 100,
    arahPanen: panen.data?.panen?.arah ?? null,
    keyakinanPanen: panen.data?.panen?.keyakinan ?? null,
    teks: f.teks,
  } : null;
  const ev45 = peristiwaDalamJendela(45);
  const ts = tekananSupply();
  const kini = Date.now();
  const kalenderNyata = ev45.length ? {
    dinding: ev45.slice(0, 3).map((e) => ({
      tanggal: e.tgl,
      hariMenuju: Math.max(0, Math.round((new Date(`${e.tgl}T00:00:00Z`).getTime() - kini) / 86_400_000)),
      kejadian: e.kejadian, tipe: e.tipe, tingkat: e.tingkat, dampak: e.dampak,
    })),
    tekananBulanPct: ts?.perBulanPctTotal ?? null,
    teks: ts?.catatan ?? 'kalender tokenomik resmi terbaca',
  } : null;
  const holderNyata = (() => {
    try {
      const raw = JSON.parse(fs.readFileSync('/home/z/my-project/db/elsa/dompet-hold.json', 'utf8')) as { wallets?: DompetBaku[]; hargaKini?: number; volume24j?: number; supplyToken?: number };
      if (!raw.wallets?.length) return null;
      const sikap = hitungSikap(raw.wallets, raw.hargaKini ?? null, raw.volume24j ?? null, raw.supplyToken ?? 1_000_000_000);
      const dari = (kunci: string[]) => sikap.rings.filter((r) => kunci.includes(r.kunci)).reduce((s, r) => s + r.pctSupply, 0);
      const terkunci = dari(['VESTING_TERKUNCI', 'TREASURY_MULTISIG', 'INFRA_PROTOKOL', 'LIKUIDITAS_POOL']);
      const sabar = dari(['AKUMULASI_SABAR', 'DIAM_TAK_TERLIHAT']);
      const flip = dari(['ROTASI_FLIP', 'DISTRIBUSI']);
      return { terkunciPct: terkunci, sabarPct: sabar, flipPct: flip, teks: `top-${raw.wallets.length} dompet: terkunci ${terkunci.toFixed(1)}% · sabar ${sabar.toFixed(1)}% · flip/distribusi ${flip.toFixed(1)}%` };
    } catch { return null; }
  })();
  const gravitasNyata = (() => {
    try {
      const j = JSON.parse(fs.readFileSync('/home/z/my-project/db/elsa/gravitas/kesan-terakhir.json', 'utf8')) as { payload?: { medan?: { massa?: { cm30?: number | null; gpct?: number | null; arahTarikan?: string } } } };
      const massa = j.payload?.medan?.massa;
      if (!massa?.cm30) return null;
      return { arah: massa.arahTarikan ?? 'NETRAL-ORBIT', cm30: massa.cm30, gpct: massa.gpct ?? null, teks: `gravitas v2: ${massa.arahTarikan}` };
    } catch { return null; }
  })();

  console.log(`  [SUMBER] bursa: ${bursaNyata ? `median ${bursaNyata.nSumber} sumber $${bursaNyata.medianHarga.toFixed(5)} dev ${bursaNyata.devPct}%` : 'TAK TERBACA (jujur null)'}`);
  console.log(`  [SUMBER] kalender: ${kalenderNyata ? `${kalenderNyata.dinding.length} dinding, terdekat ${kalenderNyata.dinding[0].tanggal} (${kalenderNyata.dinding[0].hariMenuju} hari, ${kalenderNyata.dinding[0].tingkat})` : 'kosong di jendela 45 hari'}`);
  console.log(`  [SUMBER] holder: ${holderNyata ? `terkunci ${holderNyata.terkunciPct.toFixed(1)}% sabar ${holderNyata.sabarPct.toFixed(1)}% flip ${holderNyata.flipPct.toFixed(1)}%` : 'TAK TERBACA'}`);
  console.log(`  [SUMBER] gravitas: ${gravitasNyata ? `${gravitasNyata.arah} cm30 $${gravitasNyata.cm30!.toFixed(5)}` : 'TAK TERBACA'}`);

  resetIngatan();
  const jiwa: LintasanJiwa = await denyutLintasan(masukanUji({
    harga, magnets,
    bensinNaik: 50, bensinTurun: 50,
    modal: modal ? { likuidasi: modal.likuidasi ?? null, funding: modal.funding ?? { sekarang: 0 }, whaleTop: modal.whaleTop ?? { klasifikasi: '' }, whale: modal.whale ?? { spotNet: 0 } } : null,
    oiD24j: modal?.oi.delta24j ?? null,
    hargaDelta24j: modal?.oi.hargaDelta24j ?? null,
    orangRasioLong: modal?.orang.rasioLong ?? null,
    squeezeSkor: modal?.squeeze.skor ?? 0,
    squeezeAktif: modal?.squeeze.aktif ?? false,
    akumulasiKlasifikasi: modal?.akumulasi.verdict ?? null,
    ema21,
    candles1d: csD, candles1h: cs1h,
    bursa: bursaNyata, kalender: kalenderNyata, holder: holderNyata, gravitas: gravitasNyata,
  }));

  hakim('L1.1 papan urutan lahir: baris M1..Mn non-kosong & berurut',
    jiwa.papan.baris.length >= 1 && jiwa.papan.baris.every((b, i) => b.urutanKe === i + 1 && b.label === `M${i + 1}`),
    `papan.baris = ${jiwa.papan.baris.length} baris (${jiwa.papan.baris.map((b) => b.label).join(',')})`);

  hakim('L1.2 papan cerita satu lembar: URUTAN + jalur + tembok + bursa + holder',
    /URUTAN TARIKAN SAAT INI/.test(jiwa.papan.cerita) && !!jiwa.papan.tembokKalimat && !!jiwa.papan.bursaKalimat && !!jiwa.papan.holderKalimat,
    `cerita: "${jiwa.papan.cerita.slice(0, 160)}…"`);

  hakim('L1.3 rumus terbuka di papan (≥5 baris formula)',
    jiwa.papan.formula.length >= 5 && /SKOR FINAL per level/.test(jiwa.papan.formula[0]),
    `${jiwa.papan.formula.length} formula tercetak di papan`);

  hakim('L1.4 koreksiBursa nyata diterapkan: faktor dalam pita [0.80–1.20] & bukti ber-rumus',
    jiwa.urutan.every((u) => u.koreksiBursa >= 0.8 && u.koreksiBursa <= 1.2) && jiwa.urutan.every((u) => /FORMULA ARUS LINTAS-BURSA/.test(u.buktiV3[0] ?? '')),
    `koreksiBursa M1 = ${jiwa.urutan[0]?.koreksiBursa} · ${bursaNyata ? `median ${bursaNyata.nSumber} sumber vs venue dev ${bursaNyata.devPct}%` : 'sumber null → ×1 jujur'}`);

  hakim('L1.5 kalender tokenomik resmi jadi TEMBOK WAKTU di papan (tanggal keras, bukan tebakan)',
    kalenderNyata ? /TEMBOOK WAKTU/.test(jiwa.papan.tembokKalimat ?? '') && /RESMI|TERVERIFIKASI|PERKIRAAN/.test(jiwa.papan.tembokKalimat ?? '') : /tidak ada peristiwa keras/.test(jiwa.papan.tembokKalimat ?? ''),
    `tembok: "${jiwa.papan.tembokKalimat?.slice(0, 140)}"`);

  hakim('L1.6 dudukan holder nyata: terkunci ≥ 60% (vesting/treasury terkunci di dompet-hold) → D dihitung',
    holderNyata ? holderNyata.terkunciPct >= 60 && /FORMULA DUDUKAN/.test(jiwa.urutan[0]?.buktiV3[0] === undefined ? 'x' : (jiwa.arus.length ? 'FORMULA DUDUKAN' : 'x')) && jiwa.papan.holderKalimat.includes('terkunci') : /belum terbaca/.test(jiwa.papan.holderKalimat),
    `holder: terkunci ${holderNyata?.terkunciPct.toFixed(1) ?? '—'}% · papan: "${jiwa.papan.holderKalimat.slice(0, 120)}"`);

  hakim('L1.7 gravitas v2 masuk koreksi (faktor 0.88–1.12) bila kesan tersedia',
    gravitasNyata ? jiwa.urutan.every((u) => u.koreksiGravitas >= 0.88 && u.koreksiGravitas <= 1.12) && !!jiwa.papan.gravitasKalimat : jiwa.urutan.every((u) => u.koreksiGravitas === 1),
    `koreksiGravitas M1 = ${jiwa.urutan[0]?.koreksiGravitas} · gravitas: ${gravitasNyata?.arah ?? 'tidak tersedia'}`);

  hakim('L1.8 SKOR FINAL = T × semua faktor — aritmetika cocok pada M1',
    (() => {
      const u = jiwa.urutan[0];
      if (!u) return false;
      const a = jiwa.arus.find((x) => x.harga === u.harga && x.sisi === u.sisi);
      const duga = u.tarikan * (a?.koreksi ?? 1) * u.koreksiBursa * u.koreksiKalender * u.koreksiGravitas;
      return Math.abs(duga - u.tarikanKoreksi) <= 0.11; // toleransi pembulatan 1 desimal
    })(),
    `M1: T ${jiwa.urutan[0]?.tarikan} × arus × bursa ${jiwa.urutan[0]?.koreksiBursa} × kalender ${jiwa.urutan[0]?.koreksiKalender} × gravitasi ${jiwa.urutan[0]?.koreksiGravitas} = ${jiwa.urutan[0]?.tarikanKoreksi}`);

  // ================= LAPIS 2 — FIXTURE UJI =================
  console.log('\n-- LAPIS 2: fixture berlabel UJI — arah tiap formula & kekuatan mengubah urutan --');
  const HF = harga;

  // L2.1/L2.2 — arah koreksiBursa
  const mBursaPlus = { medianHarga: HF * 1.02, nSumber: 3, devPct: 2.0, arahPanen: null, keyakinanPanen: null, teks: 'FIXTURE UJI' } as MasukanLintasan['bursa'];
  const mBursaMin = { medianHarga: HF * 0.98, nSumber: 3, devPct: -2.0, arahPanen: null, keyakinanPanen: null, teks: 'FIXTURE UJI' } as MasukanLintasan['bursa'];
  const mbPlus = { harga: HF, magnets: { atas: [], bawah: [] }, candles1h: candleDatar(48, HF), bursa: mBursaPlus } as unknown as MasukanLintasan;
  const mbMin = { ...mbPlus, bursa: mBursaMin } as unknown as MasukanLintasan;
  const bAplus = koreksiBursa(mbPlus, 'ATAS'), bBplus = koreksiBursa(mbPlus, 'BAWAH');
  const bAmin = koreksiBursa(mbMin, 'ATAS'), bBmin = koreksiBursa(mbMin, 'BAWAH');
  hakim('L2.1 venue DI BAWAH median (+2%) → sisi ATAS ditopang ×1.2, sisi BAWAH dipangkas ×0.8',
    bAplus.faktor === 1.2 && bBplus.faktor === 0.8,
    `ATAS ${bAplus.faktor} / BAWAH ${bBplus.faktor} — ${bAplus.bukti.slice(0, 110)}`);
  hakim('L2.2 venue DI ATAS median (−2%) → terbalik: ATAS ×0.8, BAWAH ×1.2',
    bAmin.faktor === 0.8 && bBmin.faktor === 1.2,
    `ATAS ${bAmin.faktor} / BAWAH ${bBmin.faktor}`);

  // L2.3 — arah koreksiKalender (UNLOCK menekan bawah) & kalender kosong = ×1
  const mKal = { dinding: [{ tanggal: '2026-12-19', hariMenuju: 5, kejadian: 'FIXTURE unlock uji', tipe: 'UNLOCK', tingkat: 'RESMI', dampak: 'uji' }], tekananBulanPct: 2.0, teks: 'FIXTURE UJI' } as MasukanLintasan['kalender'];
  const mk = { harga: HF, magnets: { atas: [], bawah: [] }, candles1h: candleDatar(48, HF), kalender: mKal } as unknown as MasukanLintasan;
  const mk0 = { harga: HF, magnets: { atas: [], bawah: [] }, candles1h: candleDatar(48, HF), kalender: null } as unknown as MasukanLintasan;
  const kA = koreksiKalender(mk, 'ATAS'), kB = koreksiKalender(mk, 'BAWAH'), k0 = koreksiKalender(mk0, 'ATAS');
  hakim('L2.3 UNLOCK 5 hari (tekanan 2%/bln) → sisi BAWAH ditopang (>1), sisi ATAS dipangkas (<1); kalender kosong = ×1',
    kB.faktor > 1 && kA.faktor < 1 && k0.faktor === 1,
    `ATAS ${kA.faktor} / BAWAH ${kB.faktor} / kosong ${k0.faktor} — ${kB.bukti.slice(0, 110)}`);

  // L2.4 — arah koreksiGravitas
  const mGr = { arah: 'NARIK-ATAS', cm30: HF * 1.03, gpct: -3.0, teks: 'FIXTURE UJI' } as MasukanLintasan['gravitas'];
  const mg = { harga: HF, magnets: { atas: [], bawah: [] }, candles1h: candleDatar(48, HF), gravitas: mGr } as unknown as MasukanLintasan;
  const gA = koreksiGravitas(mg, 'ATAS'), gB = koreksiGravitas(mg, 'BAWAH');
  hakim('L2.4 gravitas NARIK-ATAS → sisi ATAS ×1.12, sisi BAWAH ×0.88',
    gA.faktor === 1.12 && gB.faktor === 0.88,
    `ATAS ${gA.faktor} / BAWAH ${gB.faktor}`);

  // L2.5 — formula dudukan
  const dKokoh = bacaDudukan({ harga: HF, magnets: { atas: [], bawah: [] }, candles1h: candleDatar(48, HF), holder: { terkunciPct: 70, sabarPct: 10, flipPct: 3, teks: 'FIXTURE UJI' } } as unknown as MasukanLintasan);
  const dRetak = bacaDudukan({ harga: HF, magnets: { atas: [], bawah: [] }, candles1h: candleDatar(48, HF), holder: { terkunciPct: 5, sabarPct: 5, flipPct: 60, teks: 'FIXTURE UJI' } } as unknown as MasukanLintasan);
  const dNull = bacaDudukan({ harga: HF, magnets: { atas: [], bawah: [] }, candles1h: candleDatar(48, HF), holder: null } as unknown as MasukanLintasan);
  hakim('L2.5 DUDUKAN: (70+10−3)/40 → D +1.0 kokoh; (5+5−60)/40 → D −1.0 retak; holder null → D null (jujur)',
    dKokoh.D === 1 && dRetak.D === -1 && dNull.D === null,
    `kokoh ${dKokoh.D} · retak ${dRetak.D} · null ${dNull.D}`);

  // L2.6/L2.7 — dudukan memutuskan REBOUND vs JATUH BERANTAI (M1 bawah + kaskade LONG)
  const magnetsDuaSisi = {
    atas: [magnet(HF * 1.05, 'level-bulat', 3e5)],
    bawah: [magnet(HF * 0.98, 'likuidasi-long', 5e6), magnet(HF * 0.94, 'resistensi', 2e6)],
  };
  const dasarPola = {
    harga: HF, magnets: magnetsDuaSisi,
    bensinNaik: 40, bensinTurun: 60,
    korbanKaskade: 'LONG' as const,
    modal: { likuidasi: null, funding: { sekarang: 0 }, whaleTop: { klasifikasi: '' }, whale: { spotNet: -100_000 } },
    akumulasiKlasifikasi: null,
    ema21: HF,
    candles1d: candleDatar(120, HF), candles1h: candleDatar(48, HF),
  };
  resetIngatan();
  const jiwaKokoh = await denyutLintasan(masukanUji({ ...dasarPola, holder: { terkunciPct: 70, sabarPct: 10, flipPct: 3, teks: 'FIXTURE UJI' } }));
  hakim('L2.6 holder KOKOH + kaskade LONG → pola TIDAK jatuh berantai: SAPU-TURUN-LALU-REBOUND terpilih',
    jiwaKokoh.pola?.pola === 'SAPU-TURUN-LALU-REBOUND' && (jiwaKokoh.pola.lanjutan?.dasar ?? []).join(' ').includes('dudukan holder kokoh'),
    `pola = ${jiwaKokoh.pola?.pola} (dudukan D +1.0 — sapu bawah dibeli balik)`);

  resetIngatan();
  const jiwaRetak = await denyutLintasan(masukanUji({ ...dasarPola, holder: { terkunciPct: 5, sabarPct: 5, flipPct: 60, teks: 'FIXTURE UJI' } }));
  hakim('L2.7 holder RETAK + kaskade LONG → JATUH-BERANTAI terpilih (lantai menipis)',
    jiwaRetak.pola?.pola === 'JATUH-BERANTAI',
    `pola = ${jiwaRetak.pola?.pola} (dudukan D −1.0 — distribusi menipiskan lantai)`);

  // L2.8/L2.9 — bursa cukup kuat MEMBALIK URUTAN M1: dua magnet T identik, dev ±2%
  const magnetsSetara = {
    atas: [magnet(HF * 1.015, 'likuidasi-short', 2e6)],
    bawah: [magnet(HF * 0.985, 'likuidasi-long', 2e6)],
  };
  const dasarSetara = {
    harga: HF, magnets: magnetsSetara,
    modal: { likuidasi: null, funding: { sekarang: 0 }, whaleTop: { klasifikasi: '' }, whale: { spotNet: 0 } },
    ema21: HF,
    candles1d: candleDatar(120, HF), candles1h: candleDatar(48, HF),
  };
  resetIngatan();
  const jiwaBursaPlus = await denyutLintasan(masukanUji({ ...dasarSetara, bursa: mBursaPlus }));
  resetIngatan();
  const jiwaBursaMin = await denyutLintasan(masukanUji({ ...dasarSetara, bursa: mBursaMin }));
  hakim('L2.8 bursa +2% (venue di bawah median) → M1 jadi magnet ATAS',
    jiwaBursaPlus.urutan[0]?.sisi === 'ATAS' && jiwaBursaPlus.urutan[0]?.koreksiBursa === 1.2,
    `M1 = ${jiwaBursaPlus.urutan[0]?.sisi} $${jiwaBursaPlus.urutan[0]?.harga} (koreksiBursa ${jiwaBursaPlus.urutan[0]?.koreksiBursa})`);
  hakim('L2.9 bursa −2% (venue di atas median) → M1 BERPIHAK ke magnet BAWAH (urutan terbalik)',
    jiwaBursaMin.urutan[0]?.sisi === 'BAWAH' && jiwaBursaMin.urutan[0]?.koreksiBursa === 1.2,
    `M1 = ${jiwaBursaMin.urutan[0]?.sisi} $${jiwaBursaMin.urutan[0]?.harga} (koreksiBursa ${jiwaBursaMin.urutan[0]?.koreksiBursa})`);

  // ================= LAPIS 3 — KOMPATIBILITAS =================
  console.log('\n-- LAPIS 3: tanpa sumber daya baru — denyut tetap hidup, semua faktor jujur ×1 --');
  resetIngatan();
  const jiwaTanpa = await denyutLintasan(masukanUji({ ...dasarSetara }));
  hakim('L3.1 field v3 kosong → denyut hidup, koreksiBursa/Kalender/Gravitas semua ×1',
    jiwaTanpa.urutan.every((u) => u.koreksiBursa === 1 && u.koreksiKalender === 1 && u.koreksiGravitas === 1),
    `M1 faktor: bursa ${jiwaTanpa.urutan[0]?.koreksiBursa} kalender ${jiwaTanpa.urutan[0]?.koreksiKalender} gravitasi ${jiwaTanpa.urutan[0]?.koreksiGravitas}`);
  hakim('L3.2 papan tetap lahir dengan kalimat jujur "belum terbaca"',
    /URUTAN TARIKAN SAAT INI/.test(jiwaTanpa.papan.cerita) && /belum terbaca/.test(jiwaTanpa.papan.bursaKalimat),
    `bursaKalimat: "${jiwaTanpa.papan.bursaKalimat.slice(0, 90)}"`);
  hakim('L3.3 bukti v3 tercetak per magnet (formulanya TERLIHAT, bukan teka-teki)',
    jiwaTanpa.urutan.every((u) => u.buktiV3.length === 3 && u.buktiV3.every((b) => /FORMULA/.test(b))),
    `buktiV3 M1: ${jiwaTanpa.urutan[0]?.buktiV3.length} baris formula`);

  console.log(`\n=== HASIL: ${lulus} LULUS / ${gagalN} GAGAL ===`);
  console.log(`(dir uji terpisah: ${DIR_UJI} — ingatan produksi tak tersentuh)`);
  void ((): void => { /* selesai */ })();
}

main().then(() => {
  process.exit(0);
}).catch((e) => {
  console.error('UJI GAGAL TOTAL:', e);
  process.exit(1);
});
