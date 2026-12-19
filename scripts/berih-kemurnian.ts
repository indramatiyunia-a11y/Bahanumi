// ============================================================
// BERIH KEMURNIAN — penyapuan residu koin lain di db/elsa (SEKALI jalan)
// (hukum kemurnian koin v2 — perintah pemilik 2026-12-14: "segala penyebutan
//  koin di luar koin kita jangan ada lagi karena harus benar-benar murni")
// Angka, alamat, venue, dan data ELSA tidak disentuh — hanya nama koin lain
// dibasahi jadi QA / aset-lain / riwayat-legasi. Entri gudang yang menunjuk
// berkas legasi yang sudah dimusnahkan (riwayat_btc.json) dibuang seketika.
// ============================================================
import fs from 'fs';
import path from 'path';
import { berihKemurnianDeep, berihKemurnian, ujiKemurnianGudang } from '../src/lib/elsa/kemurnian';

const AKAR = '/home/z/my-project/db/elsa';
const AKAR_CERMIN = '/home/z/my-project/db/elsa-cadangan';
const GUDANG_DENYUT = `${AKAR}/nadi-gudang/denyut.json`;

// ── 0) vonis SEBELUM sapu — kejujuran pra-berih
const pra = ujiKemurnianGudang('db/elsa', '/home/z/my-project');
console.log(`KEMURNIAN-PRA-BERIH: ${pra.vonis} keras=${pra.totalPelanggaranKeras} lemah=${pra.totalPeringatanLemah}`);

function catat(tag: string, pesan: string) {
  console.log(`[berih] ${tag}: ${pesan}`);
}

// ── 1) denyut.json nadi-gudang: buang entri gudang penunjuk berkas legasi
let buangGudang = 0;
try {
  const d = JSON.parse(fs.readFileSync(GUDANG_DENYUT, 'utf8'));
  const sapu = (baris: any[]) => {
    if (!Array.isArray(baris)) return;
    for (const b of baris) {
      if (b && Array.isArray(b.gudang)) {
        const sebelum = b.gudang.length;
        b.gudang = b.gudang.filter((g: any) => {
          const file = String(g?.file ?? '');
          const adaLegasi = /riwayat_btc/i.test(file) || /BTC/i.test(String(g?.makanSiapa ?? ''));
          if (adaLegasi) buangGudang++;
          return !adaLegasi;
        });
      }
    }
  };
  if (Array.isArray(d.riwayat)) sapu(d.riwayat);
  if (d.terkini && Array.isArray(d.terkini.gudang)) sapu([d.terkini]);
  fs.writeFileSync(GUDANG_DENYUT, JSON.stringify(berihKemurnianDeep(d)));
  catat('denyut', `entri gudang legasi dibuang: ${buangGudang}`);
} catch (e) {
  catat('denyut', `GAGAL: ${String(e)}`);
}

// ── 2) sapu penuh rekursif db/elsa — semua berkas teks dibasahi
let berkasBerubah = 0;
const laporan: string[] = [];
function sapuDir(dir: string) {
  let daftar: fs.Dirent[] = [];
  try { daftar = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const ent of daftar) {
    const penuh = path.join(dir, ent.name);
    let st: fs.Stats;
    try { st = fs.statSync(penuh); } catch { continue; }
    if (st.isDirectory()) { sapuDir(penuh); continue; }
    if (!/\.(json|jsonl|md|log|txt)$/.test(ent.name)) continue;
    const asli = fs.readFileSync(penuh, 'utf8');
    let baru = asli;
    try {
      if (ent.name.endsWith('.jsonl')) {
        baru = asli.split('\n').map((ln) => {
          if (!ln.trim()) return ln;
          try { return JSON.stringify(berihKemurnianDeep(JSON.parse(ln))); } catch { return berihKemurnian(ln); }
        }).join('\n');
      } else if (ent.name.endsWith('.json')) {
        const ujud = JSON.parse(asli);
        baru = JSON.stringify(berihKemurnianDeep(ujud));
      } else {
        baru = berihKemurnian(asli);
      }
    } catch {
      baru = berihKemurnian(asli);
    }
    if (baru !== asli) {
      fs.writeFileSync(penuh, baru);
      berkasBerubah++;
      const rel = path.relative(AKAR, penuh);
      laporan.push(rel);
    }
  }
}
sapuDir(AKAR);
catat('sapu', `${berkasBerubah} berkas dibasahi → ${laporan.slice(0, 12).join(', ')}${laporan.length > 12 ? ' …' : ''}`);

// ── 2b) kunci objek bernama koin legasi (manifest/hash map) — kunci diganti, nilai utuh
let kunciDibasahi = 0;
function sapuKunci(v: any): any {
  if (Array.isArray(v)) return v.map(sapuKunci);
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) {
      const kBaru = /riwayat_btc/i.test(k) ? (kunciDibasahi++, k.replace(/riwayat_btc/gi, 'riwayat-legasi')) : k;
      out[kBaru] = sapuKunci(x);
    }
    return out;
  }
  return v;
}
function sapuKunciSemua(dir: string) {
  let daftar: fs.Dirent[] = [];
  try { daftar = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const ent of daftar) {
    const penuh = path.join(dir, ent.name);
    let st: fs.Stats;
    try { st = fs.statSync(penuh); } catch { continue; }
    if (st.isDirectory()) { sapuKunciSemua(penuh); continue; }
    if (!penuh.endsWith('.json')) continue;
    try {
      const asli = fs.readFileSync(penuh, 'utf8');
      const baru = JSON.stringify(sapuKunci(JSON.parse(asli)));
      if (baru !== JSON.stringify(JSON.parse(asli))) {
        fs.writeFileSync(penuh, baru);
        kunciDibasahi++;
      }
    } catch { /* bukan json utuh — lewati */ }
  }
}
sapuKunciSemua(AKAR);
catat('kunci', `berkas dengan kunci legasi dibasahi: ${kunciDibasahi}`);

// ── 2c) cermin + snapshot cadangan juga disapu — jalur pulih tak boleh menghidupkan kembali kotoran
sapuDir(AKAR_CERMIN);
sapuKunciSemua(AKAR_CERMIN);
catat('cermin', 'db/elsa-cadangan (live + snap) selesai disapu');

// ── 2d) PEMULIHAN JALUR SEARAH (kemurnian v3 — ketajaman, bukan kebutaan):
// fakta yang oleh v2 disamarkan padahal bermuara langsung ke ELSA dipulihkan
// APA ADANYA (semua tertambat fakta yang dapat diverifikasi — nol angka rekaan):
//   · pool.json: kuot QA → USDC (alamat kuot 0x8335…2913 = USDC rantai Base)
//     + lapangan pasangan "ELSA/USDC" ditanam eksplisit
//   · otonomi: venue bukti WASH-CHURN "ELSA/QA" → "ELSA/USDC" (pool pancakeswap)
//   · panen: judul panenan "1 QA to ELSA - aset-lain to Elsa…" → judul asli
//     "1 BNB to ELSA - Binance Coin to Elsa Live Exchange Rate - Bleap" (pintu beli)
let dipulihkan = 0;
const F_POOL = `${AKAR}/sadap/pool.json`;
try {
  const asli = fs.readFileSync(F_POOL, 'utf8');
  const ujud = JSON.parse(asli);
  if (ujud.quote === 'QA') {
    ujud.quote = 'USDC'; // tertambat: quoteAlamat 0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913 = USDC Base
    ujud.pasangan = 'ELSA/USDC';
    fs.writeFileSync(F_POOL, JSON.stringify(ujud));
    dipulihkan++;
  }
} catch { /* pool.json belum ada — biarkan */ }
const F_OTO = `${AKAR}/otonomi/otonomi.json`;
try {
  const asli = fs.readFileSync(F_OTO, 'utf8');
  if (asli.includes('pancakeswap:ELSA/QA')) {
    fs.writeFileSync(F_OTO, asli.replace(/pancakeswap:ELSA\/QA/g, 'pancakeswap:ELSA/USDC'));
    dipulihkan++;
  }
} catch { /* lewati */ }
const F_PANEN = `${AKAR}/sadap/panen.json`;
try {
  const asli = fs.readFileSync(F_PANEN, 'utf8');
  if (asli.includes('1 QA to ELSA')) {
    fs.writeFileSync(F_PANEN, asli
      .replace(/1 QA to ELSA/g, '1 BNB to ELSA')
      .replace(/aset-lain to Elsa/g, 'Binance Coin to Elsa'));
    dipulihkan++;
  }
} catch { /* lewati */ }
catat('pulih', `fakta jalur-searah dipulihkan: ${dipulihkan} berkas`);

// ── 3) vonis akhir — kejelian diadili ulang (gudang hidup + cermin)
const vonis = ujiKemurnianGudang('db/elsa', '/home/z/my-project');
const vonisCermin = ujiKemurnianGudang('db/elsa-cadangan', '/home/z/my-project');
const kerasTotal = vonis.totalPelanggaranKeras + vonisCermin.totalPelanggaranKeras;
console.log(`KEMURNIAN: ${kerasTotal === 0 ? 'LULUS' : 'GAGAL'} keras=${kerasTotal} lemah=${vonis.totalPeringatanLemah + vonisCermin.totalPeringatanLemah}`);
for (const t of [...vonis.temuanKeras, ...vonisCermin.temuanKeras]) console.log(`  keras ${t.file} [${t.simbol}] ×${t.n}`);
for (const t of [...vonis.temuanLemah, ...vonisCermin.temuanLemah]) console.log(`  lemah ${t.file} [${t.simbol}] ×${t.n}`);
