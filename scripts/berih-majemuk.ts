// ============================================================
// BERIH MAJEMUK — sapuan kata-majemuk pasangan asing (SEKALI jalan)
// (kemurnian v3.1 — perintah pemilik 2026-12-15: "segala yang tidak
//  berkaitan → dilarang muncul", "buang sampai bersih")
//
// LUKA NYATA: era multi-koin lama meninggalkan kunci "BTWUSDT"/"BTCUSDT"
// di db/elsa/praduga.json + baris diagnostik "[bybit-cadangan] BTCUSDT D"
// di db/elsa/dev-sh/log.jsonl — lolos uji v3 karena \bBTC\b tidak
// menangkap kata majemuk. v3.1 (RX_MAJEMUK_ASING) menutup kelas ini.
//
// Tindakan (nol angka disentuh — kunci warisan DIBUANG, bukan diedit;
// baris log era-garbage DIHAPUS; sisanya dibasahi mesin kemurnian):
//   1) praduga.json: kunci koin ≠ ELSAUSDT dibuang (dua domain + snap)
//   2) dev-sh/log.jsonl: baris ber-majemuk-asing dibuang
//   3) sapu teks penuh berihKemurnianDeep (v3.1) dua domain
//   4) vonis akhir ujiKemurnianGudang dua domain
// ============================================================
import fs from 'fs';
import path from 'path';
import { berihKemurnianDeep, berihKemurnian, ujiKemurnianGudang } from '../src/lib/elsa/kemurnian';

const AKAR = '/home/z/my-project/db/elsa';
const AKAR_CERMIN = '/home/z/my-project/db/elsa-cadangan';
const RX_MAJEMUK_ASING = /\b(?!ELSA)([A-Z]{2,10})(?:USDT|USDC|KRW|FDUSD|BUSD|TUSD|USDE|USD1)\b/;

const pra = ujiKemurnianGudang('db/elsa', '/home/z/my-project');
console.log(`KEMURNIAN-PRA-BERIH: ${pra.vonis} keras=${pra.totalPelanggaranKeras} lemah=${pra.totalPeringatanLemah}`);

function catat(tag: string, pesan: string) { console.log(`[berih-majemuk] ${tag}: ${pesan}`); }

// ── 1) praduga.json: kunci koin warisan ≠ ELSAUSDT dibuang habis
let kunciDibuang = 0;
function sapuPraduga(dir: string) {
  let daftar: fs.Dirent[] = [];
  try { daftar = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const ent of daftar) {
    const penuh = path.join(dir, ent.name);
    let st: fs.Stats;
    try { st = fs.statSync(penuh); } catch { continue; }
    if (st.isDirectory()) { sapuPraduga(penuh); continue; }
    if (ent.name !== 'praduga.json') continue;
    try {
      const ujud = JSON.parse(fs.readFileSync(penuh, 'utf8'));
      if (ujud && ujud.koin && typeof ujud.koin === 'object') {
        for (const k of Object.keys(ujud.koin)) {
          if (k !== 'ELSAUSDT') { delete ujud.koin[k]; kunciDibuang++; }
        }
        fs.writeFileSync(penuh, JSON.stringify(berihKemurnianDeep(ujud)));
      }
    } catch { /* bukan json utuh — lewati */ }
  }
}
sapuPraduga(AKAR);
sapuPraduga(AKAR_CERMIN);
catat('kunci', `kunci koin warisan dibuang: ${kunciDibuang}`);

// ── 2) dev-sh/log.jsonl: baris ber-majemuk-asing dibuang (era garbage)
let barisDibuang = 0;
function sapuLogDev(dir: string) {
  let daftar: fs.Dirent[] = [];
  try { daftar = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
  for (const ent of daftar) {
    const penuh = path.join(dir, ent.name);
    let st: fs.Stats;
    try { st = fs.statSync(penuh); } catch { continue; }
    if (st.isDirectory()) { sapuLogDev(penuh); continue; }
    if (ent.name !== 'log.jsonl' || !penuh.includes('/dev-sh/')) continue;
    try {
      const asli = fs.readFileSync(penuh, 'utf8');
      const bersih = asli.split('\n').filter((ln) => {
        if (!ln.trim()) return true;
        if (RX_MAJEMUK_ASING.test(ln)) { barisDibuang++; return false; }
        return true;
      }).join('\n');
      if (bersih !== asli) fs.writeFileSync(penuh, bersih);
    } catch { /* lewati */ }
  }
}
sapuLogDev(AKAR);
sapuLogDev(AKAR_CERMIN);
catat('log', `baris log era-garbage dibuang: ${barisDibuang}`);

// ── 3) sapu teks penuh (v3.1) — residu majemuk dalam nilai string ikut dibasahi
let berkasBerubah = 0;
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
    if (baru !== asli) { fs.writeFileSync(penuh, baru); berkasBerubah++; }
  }
}
sapuDir(AKAR);
sapuDir(AKAR_CERMIN);
catat('sapu', `${berkasBerubah} berkas dibasahi ulang (mesin v3.1)`);

// ── 4) vonis akhir dua domain
const vonis = ujiKemurnianGudang('db/elsa', '/home/z/my-project');
const vonisCermin = ujiKemurnianGudang('db/elsa-cadangan', '/home/z/my-project');
const kerasTotal = vonis.totalPelanggaranKeras + vonisCermin.totalPelanggaranKeras;
console.log(`KEMURNIAN: ${kerasTotal === 0 ? 'LULUS' : 'GAGAL'} keras=${kerasTotal} lemah=${vonis.totalPeringatanLemah + vonisCermin.totalPeringatanLemah}`);
for (const t of [...vonis.temuanKeras, ...vonisCermin.temuanKeras]) console.log(`  keras ${t.file} [${t.simbol}] ×${t.n}`);
