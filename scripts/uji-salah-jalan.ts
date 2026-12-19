// ============================================================
// UJI MESIN SALAH JALAN (msj-v1) — 4 mesin diadili harga NYATA ELSA/USDT
// Ledger uji TERPISAH (LMCF_F_PRED/LMCF_F_MEM) — ledger hidup tidak disentuh.
// Skenario (target dipilih agar TERKENA candle nyata 30 hari terakhir):
//   U1 TEMBUS : TURUN target $0.0720 (lantai-3), emit 30 hari lalu —
//               harga nyata sempat 0.05669 (11-19) → overPct 21.3% ≥ pita 17.8%
//               → TEMBUS + rantai magnet struktural berikutnya (0.05669)
//   U2 KEWALUARSA : NAIK target $0.15 (tak pernah tersentuh sejak emit —
//               maksimum harga sejak 08-26 = 0.1164), emit 100 hari lalu,
//               jendela 10 hari → umur > 2× jendela → mati + jarak dicatat
//   U3 MELESET : TURUN target $0.0750, emit 5 hari lalu (11-29, SETELAH
//               BOS BULLISH 11-28 sehingga tak ada pembalik lawan),
//               jendela berakhir 1 hari lalu, harga tak pernah turun ke situ
//               → MELESET + jarak
//   U4 BELUM  : NAIK target $0.13 (hilal), emit 1 hari lalu — tak ada
//               BOS BEARISH setelah emit → TIDAK dibunuh palsu (negatif kontrol)
// Verdik: LULUS bila 4 status sesuai + rantai U1 lahir + ledger hidup utuh.
// ============================================================
process.env.LMCF_F_PRED = '/home/z/my-project/db/elsa/lmcf/prediksi-uji.jsonl';
process.env.LMCF_F_MEM = '/home/z/my-project/db/elsa/lmcf/memori-uji.json';
const fs = require('fs');
const hari = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
const baris = [
  { id: 'LMCF|BREAKDOWN_LANTAI|0.07200|uji-tembus', at: hari(30), jenis: 'BREAKDOWN_LANTAI', hargaTarget: 0.072, hargaEmit: 0.0855, tglTengah: hari(24).slice(0, 10), tglAwal: hari(27).slice(0, 10), tglAkhir: hari(20).slice(0, 10), status: 'BELUM', atAdili: null, errWaktuHari: null },
  { id: 'LMCF|BREAKOUT_HILAL|0.15000|uji-umur', at: hari(100), jenis: 'BREAKOUT_HILAL', hargaTarget: 0.15, hargaEmit: 0.0855, tglTengah: hari(95).slice(0, 10), tglAwal: hari(100).slice(0, 10), tglAkhir: hari(90).slice(0, 10), status: 'BELUM', atAdili: null, errWaktuHari: null },
  { id: 'LMCF|BREAKDOWN_LANTAI|0.07500|uji-meleset', at: hari(5), jenis: 'BREAKDOWN_LANTAI', hargaTarget: 0.075, hargaEmit: 0.0855, tglTengah: hari(3).slice(0, 10), tglAwal: hari(5).slice(0, 10), tglAkhir: hari(1).slice(0, 10), status: 'BELUM', atAdili: null, errWaktuHari: null },
  { id: 'LMCF|BREAKOUT_HILAL|0.13050|uji-belum', at: hari(1), jenis: 'BREAKOUT_HILAL', hargaTarget: 0.1305, hargaEmit: 0.0855, tglTengah: hari(-4).slice(0, 10), tglAwal: hari(0).slice(0, 10), tglAkhir: hari(-9).slice(0, 10), status: 'BELUM', atAdili: null, errWaktuHari: null },
];
fs.writeFileSync(process.env.LMCF_F_PRED, baris.map((b) => JSON.stringify(b)).join('\n') + '\n');

(async () => {
  const { hitungLMCF } = await import('/home/z/my-project/src/lib/elsa/lmcf');
  const d = await hitungLMCF('ELSAUSDT');
  const sj = d.salahJalan;
  const cari = (frasa: string) => sj.rantai.find((n) => n.id.includes(frasa));
  const u1 = cari('0.07200'), u1c = sj.rantai.find((n) => n.rantaiDari?.includes('0.07200'));
  const u2 = cari('0.15000'), u3 = cari('0.07500'), u4 = cari('0.13050');
  const hidup = fs.readFileSync('/home/z/my-project/db/elsa/lmcf/prediksi.jsonl', 'utf8');
  const cek: [string, boolean, string][] = [
    ['U1 TEMBUS', u1?.status === 'TEMBUS', `status=${u1?.status} overshoot=${u1?.overshootPct}%`],
    ['U1 rantai lahir', !!u1c && u1c.status === 'BELUM', u1c ? `magnet=$${u1c.hargaTarget.toFixed(5)} jendela ${u1c.tglAwal}→${u1c.tglAkhir}` : 'tidak lahir'],
    ['U2 KEWALUARSA', u2?.status === 'KEWALUARSA', `status=${u2?.status} jarak=${u2?.jarakKematianPct}%`],
    ['U3 MELESET', u3?.status === 'MELESET', `status=${u3?.status} jarak=${u3?.jarakKematianPct}%`],
    ['U4 tak dibunuh palsu', u4?.status === 'BELUM', `status=${u4?.status}`],
    ['ledger hidup utuh', hidup.includes('0.06480') && hidup.includes('0.13050'), 'node hidup 0.0648/0.1305 tetap ada'],
    ['pita dari walk-forward', sj.pitaPct === 17.8, `pita=${sj.pitaPct}%`],
  ];
  let lulus = true;
  console.log('=== UJI MESIN SALAH JALAN (msj-v1) ===');
  for (const [nama, ok, bukti] of cek) { console.log(`${ok ? 'PASS' : 'GAGAL'} — ${nama} · ${bukti}`); if (!ok) lulus = false; }
  console.log('kalibrasi:', sj.kalibrasi.teks);
  console.log(`UJI-MSJ-VERDIK: ${lulus ? 'LULUS' : 'GAGAL'} — 4 mesin diadili harga nyata; ledger hidup tidak tersentuh`);
  process.exit(lulus ? 0 : 1);
})();
