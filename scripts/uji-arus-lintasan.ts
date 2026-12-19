// ============================================================
// UJI PEMBACA-ARUS v2 — otak lintasan dengan mata intraday.
// (keluhan pemilik 2026-12-14: "tampaknya akan tembak ke m1, namun
//  turun dulu ke m3, baru loncat ke m1… mana arus yang sungguhan dan
//  mana yang hanya jebakan sementara")
// Tiga lapis uji:
//   LAPIS 1 — DATA NYATA: denyut penuh dengan candle Bybit nyata
//             (D + 1j) + modal nyata; ingatan uji TERPISAH di /tmp —
//             ingatan hidup produksi tidak tersentuh.
//   LAPIS 2 — FIXTURE UJI (candle buatan BERLABEL UJI, hanya untuk
//             membuktikan mesin; bukan angka pasar): deteksi
//             JEBAKAN-SEMENTARA / FATAMORGANA / ARUS-NYATA, peta
//             jalur MAMPIR-DULU, dan pengadilan jalur (DITEPATI /
//             JALUR-SALAH) dengan candle masa-depan sintetis.
//   LAPIS 3 — API HIDUP: /api/elsa memuat field arus & jalur.
// ============================================================
import fs from 'fs';
// tipe di-import statis (terhapus saat runtime — TIDAK memuat modul sebelum env dipasang)
import type { MasukanLintasan, LintasanJiwa } from '../src/lib/elsa/lintasan';
import type { Candle } from '../src/lib/elsa/indicators';

const DIR_UJI = `/tmp/uji-lintasan-${Date.now()}`;
// PENTING: env dibaca lintasan.ts saat modul dimuat — pasang SEBELUM import nilai
process.env.ELSA_DIR_LINTASAN = DIR_UJI;

let lulus = 0, gagalN = 0;
function hakim(nama: string, ok: boolean, bukti: string) {
  if (ok) { lulus++; console.log(`  LULUS  ${nama} — ${bukti}`); }
  else { gagalN++; console.log(`  GAGAL  ${nama} — ${bukti}`); }
}

async function main() {
  // nilai di-import dinamis DI DALAM main — setelah env terpasang
  const { denyutLintasan } = await import('../src/lib/elsa/lintasan');
  const { getCandles, SIMBOL } = await import('../src/lib/elsa/bybit');
  const { getModalPayload } = await import('../src/lib/elsa/modal');
  const { kumpulkanMagnet, dedupMagnets } = await import('../src/lib/elsa/peta-waktu');
  const { ema } = await import('../src/lib/elsa/indicators');

  const resetIngatan = () => { try { fs.rmSync(`${DIR_UJI}/neuron.json`, { force: true }); } catch { /* abaikan */ } };
  const cd = (t: number, o: number, c: number, h = Math.max(o, c) * 1.0005, l = Math.min(o, c) * 0.9995, v = 1000): Candle => ({ t, o, h, l, c, v });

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
    };
  }

  console.log('=== UJI PEMBACA-ARUS v2 (otak lintasan) ===\n');

  // ---------------- LAPIS 1 — DATA NYATA ----------------
  console.log('-- LAPIS 1: denyut penuh data nyata (candle Bybit D+1j, modal nyata) --');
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
  const jiwa: LintasanJiwa = await denyutLintasan({
    harga, magnets,
    bensinNaik: 50, bensinTurun: 50,
    modal: modal ? { likuidasi: modal.likuidasi ?? null, funding: modal.funding ?? { sekarang: 0 }, whaleTop: modal.whaleTop ?? { klasifikasi: '' }, whale: modal.whale ?? { spotNet: 0 } } : null,
    oiD24j: modal?.oi.delta24j ?? null,
    hargaDelta24j: modal?.oi.hargaDelta24j ?? null,
    orangRasioLong: modal?.orang.rasioLong ?? null,
    squeezeSkor: modal?.squeeze.skor ?? 0,
    squeezeAktif: modal?.squeeze.aktif ?? false,
    akumulasiKlasifikasi: modal?.akumulasi.verdict ?? null,
    korbanKaskade: null,
    ema21,
    candles1d: csD,
    candles1h: cs1h,
  });

  hakim('U1 denyut nyata hidup: urutan magnet terbaca', jiwa.urutan.length > 0, `${jiwa.urutan.length} magnet (M1 ${jiwa.urutan[0]?.sisi} $${jiwa.urutan[0]?.harga.toPrecision(5)}, T ${jiwa.urutan[0]?.tarikan}→T-koreksi ${jiwa.urutan[0]?.tarikanKoreksi})`);
  hakim('U2 verdict arus menutup SEMUA magnet', jiwa.urutan.every((m) => jiwa.arus.some((a) => a.harga === m.harga && a.sisi === m.sisi)) && jiwa.arus.every((a) => a.bukti.length > 0), `${jiwa.arus.length} verdict arus: ${jiwa.arus.map((a) => `${a.sisi}@${a.harga.toPrecision(5)}=${a.status}`).join(', ')}`);
  const koreksiOk = jiwa.arus.every((a) => a.koreksi > 0 && a.koreksi <= 1 && a.tarikanKoreksi <= a.tarikan + 1e-9);
  hakim('U3 koreksi arus sah (0 < k <= 1, T-koreksi = T x k)', koreksiOk, jiwa.arus.map((a) => `k=${a.koreksi}`).join(' '));
  const ukurOk = jiwa.arus.every((a) => Number.isFinite(a.ukur.sweep1h) && Number.isFinite(a.ukur.tembus1h) && (a.ukur.jarakAtr === -1 || a.ukur.jarakAtr >= 0));
  hakim('U4 ukur arus dari candle 1j nyata (sweep/tembus/jarak-ATR finite)', ukurOk, `candle 1j: ${cs1h.length} bar · ${jiwa.arus.map((a) => `sweep ${a.ukur.sweep1h}/tembus ${a.ukur.tembus1h}`).join(' · ')}`);
  hakim('U5 peta jalur terbaca: p lurus + p mampir ≈ 1', !!jiwa.jalur && Math.abs(jiwa.jalur.pLurus + jiwa.jalur.pMampir - 1) < 0.02, jiwa.jalur ? `jalurUtama=${jiwa.jalur.jalurUtama} pMampir=${jiwa.jalur.pMampir} pLurus=${jiwa.jalur.pLurus} · buktiMampir ${jiwa.jalur.buktiMampir.length} · buktiLurus ${jiwa.jalur.buktiLurus.length}` : 'jalur null');
  const mampirSah = !jiwa.jalur?.mampir || (jiwa.jalur.mampir.sisi !== jiwa.jalur.M1.sisi && jiwa.jalur.mampir.jarakPct <= 4);
  hakim('U6 kandidat mampir sah (sisi lawan, jarak <=4%)', mampirSah, jiwa.jalur?.mampir ? `mampir ${jiwa.jalur.mampir.sisi} $${jiwa.jalur.mampir.harga.toPrecision(5)} @${jiwa.jalur.mampir.jarakPct.toFixed(2)}%` : 'tanpa mampir (jalur lurus)');
  hakim('U7 kesaksian dewan memuat jalur', jiwa.kesaksian.some((k) => k.dari.startsWith('OTAK-LINTASAN-JALUR')) || jiwa.jalurTerbuka.length === 0, `${jiwa.kesaksian.length} kesaksian: ${jiwa.kesaksian.map((k) => k.dari.split(':')[0]).join(', ')}`);

  // ---------------- LAPIS 2 — FIXTURE UJI (berlabel UJI) ----------------
  console.log('\n-- LAPIS 2: fixture uji (candle buatan berlabel UJI — membuktikan mesin, bukan angka pasar) --');

  // F1 — JEBAKAN-SEMENTARA: level atas ditusuk 3x lalu tutup balik, tak pernah ditutup di atasnya
  resetIngatan();
  {
    const H = 0.1;
    const cs: Candle[] = [];
    for (let i = 0; i < 92; i++) cs.push(cd((Date.now() - (92 - i) * 3.6e6), H * 0.9998, H * 1.0002, H * 1.002, H * 0.998));
    // 3 candle sweep: menembus 0.105 lalu tutup balik di bawahnya
    cs[10] = cd(cs[10].t, H * 1.003, H * 0.9998, 0.1051, H * 0.999);
    cs[30] = cd(cs[30].t, H * 1.003, H * 0.9998, 0.1052, H * 0.999);
    cs[50] = cd(cs[50].t, H * 1.003, H * 0.9998, 0.1051, H * 0.999);
    const j = await denyutLintasan(masukanUji({
      harga: H,
      magnets: { atas: [{ harga: 0.105, jenis: 'resistensi', usd: 2e6, narasi: 'UJI', sumberBensin: ['UJI'] }], bawah: [] },
      candles1h: cs,
    }));
    const a = j.arus.find((x) => x.harga === 0.105);
    hakim('F1 level ditusuk-tutup-balik 3x → JEBAKAN-SEMENTARA (koreksi 0.85)', a?.status === 'JEBAKAN-SEMENTARA' && a.koreksi === 0.85, `status=${a?.status} sweep=${a?.ukur.sweep1h} tembus=${a?.ukur.tembus1h} k=${a?.koreksi}`);
  }

  // F2 — FATAMORGANA: jarak 30% ≈ 60x ATR 1j — tak terjangkau jendela 24 jam
  resetIngatan();
  {
    const H = 0.1;
    const cs: Candle[] = [];
    for (let i = 0; i < 96; i++) cs.push(cd((Date.now() - (96 - i) * 3.6e6), H * 0.9998, H * 1.0002, H * 1.003, H * 0.997));
    const j = await denyutLintasan(masukanUji({
      harga: H,
      magnets: { atas: [{ harga: H * 1.30, jenis: 'level-bulat', usd: 2e6, narasi: 'UJI', sumberBensin: ['UJI'] }], bawah: [] },
      candles1h: cs,
    }));
    const a = j.arus.find((x) => Math.abs(x.harga - H * 1.30) < 1e-9);
    hakim('F2 jarak 60x ATR 1j → FATAMORGANA (koreksi 0.6)', a?.status === 'FATAMORGANA' && a.koreksi === 0.6, `status=${a?.status} jarakAtr=${a?.ukur.jarakAtr} k=${a?.koreksi}`);
  }

  // F3 — ARUS-NYATA: pernah ditutup melampaui level + tubuh 4 candle terakhir menuju level
  resetIngatan();
  {
    const H = 0.1;
    const cs: Candle[] = [];
    for (let i = 0; i < 92; i++) cs.push(cd((Date.now() - (92 - i) * 3.6e6), H * 0.9998, H * 1.0002, H * 1.002, H * 0.998));
    for (let i = 0; i < 4; i++) cs.push(cd(Date.now() - (4 - i) * 3.6e6, H * 0.999, H * 1.0015, H * 1.0016, H * 0.9985));
    cs[80] = cd(cs[80].t, H * 1.0002, H * 1.0101, H * 1.0102, H * 0.9995); // pernah ditutup di atas 0.101
    const j = await denyutLintasan(masukanUji({
      harga: H,
      magnets: { atas: [{ harga: 0.101, jenis: 'resistensi', usd: 2e6, narasi: 'UJI', sumberBensin: ['UJI'] }], bawah: [] },
      candles1h: cs,
    }));
    const a = j.arus.find((x) => x.harga === 0.101);
    hakim('F3 tembusan + arus masuk kuat → ARUS-NYATA (koreksi 1.0)', a?.status === 'ARUS-NYATA' && a.koreksi === 1, `status=${a?.status} tembus=${a?.ukur.tembus1h} arusMasuk=${a?.ukur.arusMasuk}`);
  }

  // F4 — PETA JALUR MAMPIR-DULU lahir + diadili DITEPATI (persis "turun dulu ke m3, baru loncat ke m1")
  resetIngatan();
  {
    const H = 0.1;
    const M1 = 0.103, MAMPIR = 0.099;
    const cs: Candle[] = [];
    for (let i = 0; i < 96; i++) cs.push(cd((Date.now() - (96 - i) * 3.6e6), H * 0.9999, H * 1.0001, H * 1.0015, H * 0.9985));
    for (let i = 92; i < 96; i++) cs[i] = cd(cs[i].t, H * 1.0001, H * 0.999, H * 1.0015, H * 0.998); // ekor merah — arus menuju bawah
    const j1 = await denyutLintasan(masukanUji({
      harga: H,
      magnets: {
        atas: [{ harga: M1, jenis: 'likuidasi-short', usd: 6e6, narasi: 'UJI M1', sumberBensin: ['UJI'] }],
        bawah: [{ harga: MAMPIR, jenis: 'likuidasi-long', usd: 1e6, narasi: 'UJI mampir', sumberBensin: ['UJI'] }],
      },
      bensinNaik: 80, bensinTurun: 20,
      modal: { likuidasi: null, funding: { sekarang: 0.0008 }, whaleTop: { klasifikasi: '' }, whale: { spotNet: 0 } },
      candles1h: cs,
    }));
    const jalurMampir = j1.jalur?.jalurUtama === 'MAMPIR' && j1.jalur.mampir?.harga === MAMPIR;
    const lahir = j1.jalurTerbuka.length > 0 && j1.jalurTerbuka[0].jalur === 'MAMPIR';
    hakim('F4a peta jalur memilih MAMPIR-DULU + prediksi lahir', jalurMampir && lahir, `jalurUtama=${j1.jalur?.jalurUtama} pMampir=${j1.jalur?.pMampir} terbuka=${j1.jalurTerbuka.map((b) => `${b.id}:${b.jalur}`).join(',')}`);
    // candle masa-depan: mampir dulu (dip ke 0.099, tutup balik), baru loncat ke M1
    const kini = Date.now();
    const csDepan = [
      cd(kini + 1 * 3.6e6, H * 0.9999, H * 0.997, H * 1.0, MAMPIR * 0.9995),  // mampir: menembus 0.099, tutup balik di atasnya
      cd(kini + 2 * 3.6e6, H * 0.997, H * 1.001, H * 1.0015, H * 0.9965),
      cd(kini + 3 * 3.6e6, H * 1.001, H * 1.004, M1 * 1.0005, H * 1.0005),     // loncat ke M1
      cd(kini + 4 * 3.6e6, H * 1.004, H * 1.003, H * 1.005, H * 1.002),
    ];
    const j2 = await denyutLintasan(masukanUji({
      harga: H * 1.003,
      magnets: {
        atas: [{ harga: M1, jenis: 'likuidasi-short', usd: 6e6, narasi: 'UJI M1', sumberBensin: ['UJI'] }],
        bawah: [{ harga: MAMPIR, jenis: 'likuidasi-long', usd: 1e6, narasi: 'UJI mampir', sumberBensin: ['UJI'] }],
      },
      bensinNaik: 80, bensinTurun: 20,
      modal: { likuidasi: null, funding: { sekarang: 0.0008 }, whaleTop: { klasifikasi: '' }, whale: { spotNet: 0 } },
      candles1h: [...cs, ...csDepan],
    }));
    const selesai = j2.jalurSelesai[0];
    hakim('F4b jalur MAMPIR diadili: mampir→M1 = DITEPATI', selesai?.status === 'DITEPATI' && selesai.jalur === 'MAMPIR', `${selesai?.id ?? '?'} status=${selesai?.status} — ${(selesai?.cerita ?? '').slice(0, 100)}…`);
    hakim('F4c kepahaman jalur tumbuh (JALUR:MAMPIR dicatat)', (j2.kepahaman.find((k) => k.kunci === 'JALUR:MAMPIR')?.n ?? 0) >= 1, `kepahaman=${JSON.stringify(j2.kepahaman.filter((k) => k.kunci.startsWith('JALUR')).map((k) => `${k.kunci}:${k.benar}/${k.n}`))}`);
  }

  // F5 — prediksi MAMPIR diadili JALUR-SALAH bila harga langsung ke M1 tanpa mampir
  resetIngatan();
  {
    const H = 0.1;
    const M1 = 0.103, MAMPIR = 0.099;
    const cs: Candle[] = [];
    for (let i = 0; i < 96; i++) cs.push(cd((Date.now() - (96 - i) * 3.6e6), H * 0.9999, H * 1.0001, H * 1.0015, H * 0.9985));
    for (let i = 92; i < 96; i++) cs[i] = cd(cs[i].t, H * 1.0001, H * 0.999, H * 1.0015, H * 0.998);
    await denyutLintasan(masukanUji({
      harga: H,
      magnets: {
        atas: [{ harga: M1, jenis: 'likuidasi-short', usd: 6e6, narasi: 'UJI M1', sumberBensin: ['UJI'] }],
        bawah: [{ harga: MAMPIR, jenis: 'likuidasi-long', usd: 1e6, narasi: 'UJI mampir', sumberBensin: ['UJI'] }],
      },
      bensinNaik: 80, bensinTurun: 20,
      modal: { likuidasi: null, funding: { sekarang: 0.0008 }, whaleTop: { klasifikasi: '' }, whale: { spotNet: 0 } },
      candles1h: cs,
    }));
    const kini = Date.now();
    const csDepan = [
      cd(kini + 1 * 3.6e6, H * 1.0, H * 1.002, H * 1.0025, H * 0.9995), // NAIK langsung — TIDAK menyentuh 0.099
      cd(kini + 2 * 3.6e6, H * 1.002, H * 1.004, M1 * 1.0005, H * 1.0015), // loncat ke M1
      cd(kini + 3 * 3.6e6, H * 1.004, H * 1.005, H * 1.006, H * 1.003),
    ];
    const j = await denyutLintasan(masukanUji({
      harga: H * 1.004,
      magnets: {
        atas: [{ harga: M1, jenis: 'likuidasi-short', usd: 6e6, narasi: 'UJI M1', sumberBensin: ['UJI'] }],
        bawah: [{ harga: MAMPIR, jenis: 'likuidasi-long', usd: 1e6, narasi: 'UJI mampir', sumberBensin: ['UJI'] }],
      },
      bensinNaik: 80, bensinTurun: 20,
      modal: { likuidasi: null, funding: { sekarang: 0.0008 }, whaleTop: { klasifikasi: '' }, whale: { spotNet: 0 } },
      candles1h: [...cs, ...csDepan],
    }));
    const selesai = j.jalurSelesai[0];
    hakim('F5 jalur MAMPIR tapi harga langsung ke M1 → JALUR-SALAH', selesai?.status === 'JALUR-SALAH', `${selesai?.id ?? '?'} status=${selesai?.status} — ${(selesai?.cerita ?? '').slice(0, 100)}…`);
  }

  // ---------------- LAPIS 3 — API HIDUP ----------------
  console.log('\n-- LAPIS 3: API hidup /api/elsa --');
  try {
    const r = await fetch('http://127.0.0.1:3000/api/elsa', { signal: AbortSignal.timeout(120_000) });
    const kode = r.status;
    const j = kode === 200 ? (await r.json() as Record<string, unknown>) : null;
    const lint = j?.lintasan as Record<string, unknown> | undefined | null;
    hakim('U8 API /api/elsa HTTP 200', kode === 200, `kode=${kode}`);
    hakim('U9 payload API memuat field v2 (arus + jalur)', !!lint && Array.isArray(lint.arus) && 'jalur' in lint && 'jalurTerbuka' in lint && 'jalurKalibrasi' in lint, lint ? `arus=${(lint.arus as unknown[]).length} jalur=${lint.jalur ? String((lint.jalur as Record<string, unknown>).jalurUtama) : 'null'} jalurTerbuka=${(lint.jalurTerbuka as unknown[]).length}` : 'lintasan kosong');
  } catch (e) {
    hakim('U8 API /api/elsa HTTP 200', false, `gagal: ${e instanceof Error ? e.message : e}`);
    hakim('U9 payload API memuat field v2 (arus + jalur)', false, 'tidak terjangkau');
  }

  console.log(`\n=== HASIL: ${lulus} LULUS / ${gagalN} GAGAL ===`);
  if (gagalN > 0) process.exitCode = 1;
}

void main().then(() => { /* selesai — keluar via exitCode */ }).catch((e) => { console.error('UJI JATUH:', e); process.exitCode = 1; });
