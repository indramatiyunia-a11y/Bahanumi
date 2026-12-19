// ============================================================
// UJI KEMURNIAN — kejelian permanen: gudang + cermin murni ELSA, nol koin lain
// (hukum kemurnian koin v2 — perintah pemilik 2026-12-14)
// Jalur shell/watchdog:  npx tsx scripts/uji-kemurnian.ts
// Verdict baris akhir:   KEMURNIAN: LULUS|GAGAL keras=N lemah=N
// Cakupan: db/elsa (gudang hidup) + db/elsa-cadangan (cermin + snapshot —
// jalur pulih tak boleh menghidupkan kembali kotoran).
// ============================================================
import { ujiKemurnianGudang } from '../src/lib/elsa/kemurnian';

const hidup = ujiKemurnianGudang('db/elsa', '/home/z/my-project');
const cermin = ujiKemurnianGudang('db/elsa-cadangan', '/home/z/my-project');
for (const t of [...hidup.temuanKeras, ...cermin.temuanKeras]) console.log(`KERAS ${t.file} [${t.simbol}] ×${t.n}`);
for (const t of [...hidup.temuanLemah, ...cermin.temuanLemah]) console.log(`lemah ${t.file} [${t.simbol}] ×${t.n}`);
const keras = hidup.totalPelanggaranKeras + cermin.totalPelanggaranKeras;
console.log(`KEMURNIAN: ${keras === 0 ? 'LULUS' : 'GAGAL'} keras=${keras} lemah=${hidup.totalPeringatanLemah + cermin.totalPeringatanLemah}`);
if (keras !== 0) process.exit(1);
