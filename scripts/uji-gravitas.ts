// UJI GRAVITAS — adjudikasi F1-F4 + pasal + anti-mati (ledger uji di /tmp, ledger hidup TIDAK disentuh)
// Jalankan: cd /home/z/my-project && bun scripts/uji-gravitas.ts
import fs from 'node:fs';

const F_UJI = '/tmp/gravity-uji-ledger.jsonl';
process.env.GRT_F_UKUR = F_UJI;
const HARI = 86_400_000;
const kini = Date.now();

// 4 kasus sintetis deterministik terhadap candle nyata (F1 ber-anchored hargaEmit):
const kasus = [
  { id: 'UJI|TEPAT', at: new Date(kini - 3 * HARI).toISOString(), arah: 'TURUN', harga: 0.5, hargaEmit: 0.082, pagarPct: 15, bandBawah: 0.001, bandAtas: 0.999, tglTengah: new Date(kini - 2 * HARI).toISOString().slice(0, 10), tglAwal: null, tglAkhir: new Date(kini + 5 * HARI).toISOString().slice(0, 10), status: 'BELUM' },   // low hari itu di dalam band lebar → TEPAT
  { id: 'UJI|TEMBUS-OVERSHOOT', at: new Date(kini - 3 * HARI).toISOString(), arah: 'TURUN', harga: 0.9, hargaEmit: 0.082, pagarPct: 15, bandBawah: 0.5, bandAtas: 0.95, tglTengah: new Date(kini - 2 * HARI).toISOString().slice(0, 10), tglAwal: null, tglAkhir: new Date(kini + 5 * HARI).toISOString().slice(0, 10), status: 'BELUM' }, // low ~0.08 < 0.5 → TEMBUS + overshoot besar
  { id: 'UJI|GAGAL-ARAH', at: new Date(kini - 3 * HARI).toISOString(), arah: 'NAIK', harga: 0.2, hargaEmit: 0.14, pagarPct: 15, bandBawah: 0.15, bandAtas: 0.25, tglTengah: new Date(kini - 1 * HARI).toISOString().slice(0, 10), tglAwal: null, tglAkhir: new Date(kini + 5 * HARI).toISOString().slice(0, 10), status: 'BELUM' }, // pagar bawah lahir 0.14×0.85=0.119 — empat tutup terakhir (0.105-0.113) semua di bawahnya → 2 berturut → GAGAL-ARAH (F1)
  { id: 'UJI|KEWALUARSA', at: new Date(kini - 3 * HARI).toISOString(), arah: 'TURUN', harga: 0.011, hargaEmit: 0.1, pagarPct: 15, bandBawah: 0.01, bandAtas: 0.012, tglTengah: new Date(kini - 2 * HARI).toISOString().slice(0, 10), tglAwal: null, tglAkhir: new Date(kini - 4 * HARI).toISOString().slice(0, 10), status: 'BELUM' }, // jendela lewat >buffer, tak tersentuh, tutup tak lewat pagar 0.115 → KEWALUARSA (F3/F4)
];
fs.writeFileSync(F_UJI, kasus.map((k) => JSON.stringify(k)).join('\n') + '\n');

const { hitungGravitas } = await import('../src/lib/elsa/gravitas');
const g = await hitungGravitas();

console.log('MODE:', g.mode, '| harga kini:', g.hargaKini, '| nCandle:', g.nCandle);
console.log('PASAL BERLAKU:', g.pasal.length, '| medan: CM', g.medan.massa.cm30, 'G', g.medan.massa.gpct, '| orbit', g.medan.orbit.status, '| E', g.medan.elastisitas.medE, '| horizon', g.medan.horizon.length);
console.log('--- ADJUDIKASI 4 KASUS UJI ---');
let lolos = 0;
const harap: Record<string, string> = { 'UJI|TEPAT': 'TEPAT', 'UJI|TEMBUS-OVERSHOOT': 'TEMBUS', 'UJI|GAGAL-ARAH': 'GAGAL-ARAH', 'UJI|KEWALUARSA': 'KEWALUARSA' };
const ujiRows = g.akurasi.ledger.filter((b) => b.id.startsWith('UJI|'));
for (const b of ujiRows) {
  const harapS = harap[b.id];
  const cocok = harapS !== undefined && b.status === harapS;
  if (cocok) lolos++;
  console.log(`${cocok ? '✓' : '✗'} ${b.id}: status=${b.status} (harap ${harapS ?? '—'})${b.overshootPct !== null ? ` overshoot=${b.overshootPct}%` : ''}${b.errWaktuHari !== null ? ` errWaktu=${b.errWaktuHari}h` : ''}${b.catatan ? ` — ${b.catatan.slice(0, 90)}` : ''}`);
}
if (ujiRows.length !== 4) console.log(`⚠ hanya ${ujiRows.length}/4 kasus uji ditemukan di ledger`);
console.log(`--- VERDIK: ${lolos}/4 KASUS BENAR ---`);
console.log('GAGAL (F1-F4):', g.gagal.map((f) => f.kode).join(' · '));
console.log('MEDAN TERSATU suara:', g.medanTersatu.suara.length, '| audit rows:', g.medanTersatu.audit.length, '| perbedaan:', g.medanTersatu.perbedaan.length);
console.log('FORMULA terbuka:', Object.keys(g.formula).length, '| kejujuran:', g.kejujuran.length);
console.log('IRAMA 7h:', g.medan.irama.map((x) => `${x.hari} $${x.medJt}jt(n=${x.n})`).join(' '));
console.log('AKSI LEDGER:', g.akurasi.aksi.slice(0, 6).join(' | '));

// --- UJI ORGAN v3 "HIDUP" (traektori dompet · lintas exchange · amunisi · konsensus harga) ---
console.log('--- UJI ORGAN v3 HIDUP ---');
let v3 = 0;
const t = g.dompetTraektori, l = g.lintasExchange, a = g.amunisi;
// V3-1: traektori hidup — ada baris dompet, sejak kapan terbaca, klasifikasi sah
const klasSah = ['MENAMBAH-AMUNISI', 'DISTRIBUSI-PERLAHAN', 'PANEN-KELUAR', 'TAHAN', 'BARU-POSISI', 'KONTRAK-PASIF', 'KONTRAK-MENYALURKAN', 'KONTRAK-MENYERAP', 'ARUS-TAK-TERBACA'];
const tOK = t.baris.length > 0 && t.baris.every((b) => klasSah.includes(b.klasifikasi) && b.alamat.length > 10) && t.baris.some((b) => b.sejakKapan !== null) && t.jejakSumber.length > 10;
console.log(`${tOK ? '✓' : '✗'} V3-1 traektori: ${t.baris.length} dompet tampil · menambah ${t.ringkas.nMenambah} · distribusi ${t.ringkas.nDistribusi} · panen ${t.ringkas.nPanen} · tahan ${t.ringkas.nTahan} · baru ${t.ringkas.nBaru} · kontrak-salur ${t.ringkas.nKontrakMenyalurkan} · lantang ${t.ringkas.lantang} · sejak-kapan terbaca ${t.baris.filter((b) => b.sejakKapan !== null).length}/${t.baris.length}`);
if (tOK) v3++;
// V3-2: jejak abadi ditulis (append-only)
const jejakDompet = fs.existsSync('/home/z/my-project/db/elsa/gravitas/dompet-jejak.jsonl') ? fs.readFileSync('/home/z/my-project/db/elsa/gravitas/dompet-jejak.jsonl', 'utf8').trim().split('\n').filter(Boolean).length : 0;
const jejakVenue = fs.existsSync('/home/z/my-project/db/elsa/gravitas/venue-jejak.jsonl') ? fs.readFileSync('/home/z/my-project/db/elsa/gravitas/venue-jejak.jsonl', 'utf8').trim().split('\n').filter(Boolean).length : 0;
const jOK = jejakDompet > 0;
console.log(`${jOK ? '✓' : '✗'} V3-2 jejak abadi: dompet-jejak.jsonl ${jejakDompet} baris · venue-jejak.jsonl ${jejakVenue} baris (append-only, jeda 60/30 mnt)`);
if (jOK) v3++;
// V3-3: lintas exchange — ≥2 venue, konsensus median, deviasi terhitung, nol NaN
const devSah = l.venue.filter((v) => v.deviasiPct !== null).every((v) => Number.isFinite(v.deviasiPct as number));
const lOK = l.konsensus.nVenue >= 2 && l.konsensus.harga !== null && devSah && l.venue.length > 0;
console.log(`${lOK ? '✓' : '✗'} V3-3 lintas: ${l.konsensus.nVenue} venue hidup · konsensus $${l.konsensus.harga} · spread ${l.konsensus.spreadPct}% · ambang ekstrem ${l.ambangDevPct}% · peristiwa ${l.peristiwa.length} · vonis perbedaan ${l.perbedaanPerlakuan.length} · venue: ${l.venue.slice(0, 6).map((v) => `${v.nama} ${v.deviasiPct !== null ? `${v.deviasiPct > 0 ? '+' : ''}${v.deviasiPct}%` : '—'}(${v.landasan})`).join(' · ')}`);
if (lOK) v3++;
// V3-4: harga multi-venue — bukan venue tunggal; venue yang lulus ≥ 2 (multi-sumber wajib)
const hOK = (g.hargaVenues?.length ?? 0) >= 2 && g.sumberHarga?.includes('median') === true;
console.log(`${hOK ? '✓' : '✗'} V3-4 konsensus harga: ${g.sumberHarga} · venues: ${(g.hargaVenues ?? []).map((v) => `${v.sumber} $${v.harga}`).join(' · ')}`);
if (hOK) v3++;
// V3-5: amunisi — jalur bermuara ELSA disebut nama, tak ada muara lain
const aOK = a.jalur.length > 0 && a.jalur.every((j) => j.muara === 'ELSA') && a.jalur.some((j) => j.jenis === 'JALUR-BELI');
console.log(`${aOK ? '✓' : '✗'} V3-5 amunisi: ${a.jalur.length} jalur · ${a.jalur.map((j) => j.jenis).join(', ')}`);
if (aOK) v3++;
console.log(`--- VERDIK v3: ${v3}/5 ORGAN HIDUP ---`);

// --- UJI BELANJA EMAS (titik buta pemilik ditutup: jalur + golden range + material) ---
console.log('--- UJI BELANJA EMAS ---');
let emas = 0;
const b = g.belanja;
// EM1: tiap pasal DINAIKKAN ber-jendela harus punya uji tenaga
const pasalNaikJendela = g.pasal.filter((p) => p.jenis === 'DINAIKKAN' && (p.tglAkhir ?? p.tglTengah) && p.status !== 'TEPAT' && p.status !== 'TEMBUS');
const ujiCukup = pasalNaikJendela.every((p) => b.ujiLesu.some((u) => u.id === p.id));
const ujiTenagaOK = pasalNaikJendela.length === 0 || ujiCukup;
console.log(`${ujiTenagaOK ? '✓' : '✗'} EM1 uji tenaga: ${b.ujiLesu.length}/${pasalNaikJendela.length} pasal NAIK ber-jendela diuji — vonis: ${b.ujiLesu.map((u) => u.vonis).join(', ') || '—'}`);
if (ujiTenagaOK) emas++;
// EM2: zona emas konfluensi ≥1 anggota + di bawah harga kini + peluang terukur atau NULL jujur
const zonaOK = b.zona !== null && b.zona.anggota.length >= 1 && b.zona.tengah < (g.hargaKini ?? Infinity) && (b.zona.peluangSentuh14d !== null || b.zona.peluangTeks.includes('BUKTI KURANG'));
console.log(`${zonaOK ? '✓' : '✗'} EM2 zona emas: ${b.zona ? `$${b.zona.bawah.toFixed(5)}–$${b.zona.atas.toFixed(5)} (tengah $${b.zona.tengah.toFixed(5)}, ${b.zona.anggota.length} konfluensi, skor ${b.zona.skor}, peluang ${b.zona.peluangSentuh14d?.pct ?? 'NULL'}%)` : 'NULL'}`);
if (zonaOK) emas++;
// EM3: perbandingan material konsisten (zona < kini → laba emas > laba kini) + tangga berpeluang
const pb = b.perbandingan;
const konsisten = pb !== null && (pb.selisihLabaPct ?? 0) > 0 && b.tangga.length >= 3 && b.tangga.every((t) => t.koinPer100 > 0) && b.planB.length > 20;
console.log(`${konsisten ? '✓' : '✗'} EM3 material: laba kini ${pb?.kini.labaPct}% vs emas ${pb?.emas.labaPct}% → selisih +${pb?.selisihLabaPct} poin; tangga ${b.tangga.length} anak; plan B ${b.planB.length} karakter`);
if (konsisten) emas++;
console.log(`--- VERDIK EMAS: ${emas}/3 MESIN BELANJA BENAR ---`);

if (lolos === 4 && emas === 3 && v3 === 5) console.log('UJI-GRAVITAS-VERDIK: LULUS — 4 mesin gagal + 3 mesin belanja emas + 5 organ v3 (traektori · jejak abadi · lintas exchange · konsensus harga · amunisi) bekerja, pasal hidup, ledger teradili harga nyata');
else { console.log(`UJI-GRAVITAS-VERDIK: GAGAL (kasus ${lolos}/4 · emas ${emas}/3 · v3 ${v3}/5)`); process.exit(1); }
