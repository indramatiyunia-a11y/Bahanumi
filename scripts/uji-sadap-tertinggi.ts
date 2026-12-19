// ============================================================
// UJI SADAP TERTINGGI — jaring sadap terlebar dites JARINGAN NYATA
// (perintah mutlak pemilik 2026-12-13). Semua kegagalan sumber
// dinyatakan jujur per sumber — nol angka karangan (G1/G5).
// ============================================================
import fs from 'fs';
import { sadapTertinggi, bacaPanen } from '../src/lib/elsa/sadap-tertinggi';

let lulus = 0, gagalN = 0;
function hakim(nama: string, ok: boolean, bukti: string) {
  if (ok) { lulus++; console.log(`  LULUS  ${nama} — ${bukti}`); }
  else { gagalN++; console.log(`  GAGAL  ${nama} — ${bukti}`); }
}
async function main() {
  console.log('=== UJI SADAP TERTINGGI (jaringan nyata) ===');
  const t0 = Date.now();
  const p = await sadapTertinggi('UJI');
  console.log(`panen ${p.at} · durasi ${p.durasiMs}ms · jalan ${p.jalan}\n`);

  // U1 — 6 kanal semuanya dipanen
  const kodeK = Object.keys(p.kanal).sort().join(',');
  hakim('U1 enam kanal dipanen', kodeK === 'A,B,C,D,E,F', `kanal=${kodeK}`);

  // U2 — sumber per kanal: jumlah + enum status + kejujuran
  let nSumber = 0, nHidup = 0, nJujur = 0, pelanggaran: string[] = [];
  const ENUM = ['HIDUP', 'TIDAK_TERDAFTAR', 'TERKUNCI-KEY', 'BLOKIR', 'MATI'];
  for (const k of Object.values(p.kanal)) {
    for (const s of k.sumber) {
      nSumber++;
      if (s.status === 'HIDUP') nHidup++;
      if (ENUM.includes(s.status)) nJujur++; else pelanggaran.push(`${s.id} status=${s.status}`);
      if ((s.status === 'MATI' || s.status === 'BLOKIR') && !s.gagal) pelanggaran.push(`${s.id} MATI tanpa alasan`);
      if (s.status === 'HIDUP' && !s.lihat) pelanggaran.push(`${s.id} HIDUP tanpa lihat`);
    }
  }
  hakim('U2 status semua sumber jujur', pelanggaran.length === 0, `${nSumber} sumber (${nHidup} hidup, ${nSumber - nHidup} mati/terkunci/blokir dengan alasan)${pelanggaran.length ? ' · pelanggaran: ' + pelanggaran.join('; ') : ''}`);

  // U3 — jaring lebar: minimal 25 sumber terdaftar (dari ~6 sebelumnya)
  hakim('U3 jaring melebar ≥25 sumber', nSumber >= 25, `${nSumber} sumber terdaftar`);

  // U4 — orderbook multivenue hidup dengan angka nyata
  const A = p.kanal.A;
  const venueHidup = A.sumber.filter((s) => s.status === 'HIDUP');
  const adaAngka = venueHidup.every((s) => s.angka.bidUsd1pct !== null && s.angka.mid !== null);
  hakim('U4 orderbook multivenue nyata', venueHidup.length >= 3 && adaAngka, `${venueHidup.length} venue hidup (${venueHidup.map((s) => s.nama).join(', ')}) · semua punya mid+depth`);

  // U5 — funding+OI sejarah panjang
  const B = p.kanal.B;
  const b1 = B.sumber.find((s) => s.id === 'B1'), b2 = B.sumber.find((s) => s.id === 'B2');
  const nPrint = b1?.angka.nPrint ?? 0, nTitik = b2?.angka.nTitik ?? 0;
  hakim('U5 funding sejarah ≥100 print', nPrint >= 100, `${nPrint} print (${b1?.angka.spanHari ?? '—'} hari · interval terukur ${b1?.angka.intervalJam ?? '—'} jam)`);
  hakim('U6 OI sejarah ≥200 titik 1h', nTitik >= 200, `${nTitik} titik (≈${Math.round(nTitik / 24)} hari)`);

  // U7 — formula deterministik: panen diulang dari cache → nilai sama persis
  const p2 = await sadapTertinggi('UJI');
  hakim('U7 formula deterministik (cache)', p2.panen.nilai === p.panen.nilai && p2.panen.vonis === p.panen.vonis, `nilai ${p.panen.nilai} = ${p2.panen.nilai} · vonis "${p.panen.vonis}"`);

  // U8 — gerbang regime tercetak
  hakim('U8 gerbang regime', p.gate.regime.length > 0 && p.gate.faktorNaik > 0 && p.gate.faktorTurun > 0, `REGIME=${p.gate.regime} F_NAIK=${p.gate.faktorNaik} F_TURUN=${p.gate.faktorTurun} — ${p.gate.teks.slice(0, 90)}`);

  // U9 — persistensi: panen.json + riwayat.jsonl + buku-tanda.json
  const F1 = fs.readFileSync('/home/z/my-project/db/elsa/sadap/panen.json', 'utf8');
  const F2 = fs.readFileSync('/home/z/my-project/db/elsa/sadap/riwayat.jsonl', 'utf8').trim().split('\n');
  const F3 = fs.readFileSync('/home/z/my-project/db/elsa/sadap/buku-tanda.json', 'utf8');
  const panenKembali = JSON.parse(F1) as typeof p;
  hakim('U9 persistensi panen+riwayat+tanda', panenKembali.panen.nilai === p.panen.nilai && F2.length >= 1 && F3.includes('G7'), `panen.json cocok · riwayat ${F2.length} baris · buku-tanda deklarasi G7 ada`);

  // U10 — bacaPanen kehidupan
  const baca = bacaPanen();
  hakim('U10 bacaPanen HIDUP', baca.kehidupan === 'HIDUP' && baca.data !== null, `usia ${baca.usia !== null ? Math.round(baca.usia / 60000) : '—'} mnt`);

  // U11 — kanal F deviasi nyata
  const F = p.kanal.F;
  hakim('U11 rujukan lintas ≥2 hidup + deviasi', F.nHidup >= 2 && /median/.test(F.teks), `${F.nHidup} sumber hidup · ${F.teks.slice(0, 140)}`);

  // U12 — CIAPAN-SENDIRI: C7 DEX inventori via RPC Base (perintah pemilik
  // 2026-12-14: "kalau perlu menciptakan sendiri... sadapasi diizinkan") —
  // wajib hidup dengan inventori nyata dari eth_call, bukan angka karangan
  const C7 = p.kanal.C.sumber.find((s) => s.id === 'C7');
  hakim('U12 ciapan-sendiri RPC (C7) hidup + inventori nyata', C7?.status === 'HIDUP' && (C7.angka.depthUsd ?? 0) > 0, C7 ? `C7 ${C7.status} · ${(C7.lihat || '').slice(0, 150)}` : 'C7 hilang');

  // U13 — venue diperlebar (perintah pemilik: sumber exchange banyak — tak
  // berdiri di satu acuan) — kanal A ≥14 venue terdaftar, ≥8 hidup
  hakim('U13 venue diperlebar ≥14 terdaftar & ≥8 hidup', A.nTotal >= 14 && A.nHidup >= 8, `${A.nTotal} venue terdaftar · ${A.nHidup} hidup · ${A.nama}`);

  // RINGKASAN
  console.log('\n=== PAPAN SADAP ===');
  for (const k of Object.values(p.kanal)) {
    console.log(`  [${k.kode}] ${k.nama}: arah=${k.arah} kep=${k.keyakinan ?? '—'} hidup=${k.nHidup}/${k.nTotal} ${k.buktiKurang ? '(BUKTI KURANG)' : ''}`);
    console.log(`        ${k.teks.slice(0, 160)}`);
  }
  console.log(`  PANEN TOTAL: arah=${p.panen.arah} kep=${p.panen.keyakinan ?? '—'} nilai=${p.panen.nilai} → ${p.panen.vonis}`);
  console.log(`  suara searah=${p.panen.suaraSearah} lawan=${p.panen.suaraLawan} buktiKurang=[${p.panen.buktiKurang.join(',')}]`);
  console.log(`\n=== HASIL: ${lulus} LULUS / ${gagalN} GAGAL (${Math.round((Date.now() - t0) / 1000)} dtk) ===`);
  process.exit(gagalN === 0 ? 0 : 1);
}
void main().then(() => undefined).catch((e) => { console.error('UJI GAGAL TOTAL:', e instanceof Error ? e.message : e); process.exit(1); });
