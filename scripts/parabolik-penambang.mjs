// ============================================================
// MICAPROFITA-ELSA · PENAMBANG PARABOLIK (parabolik-penambang-v4 — jantung live push
// TUJUH endpoint: praduga+lmcf+jalur+gravitas+wallstreet+tokenomik+MOSSAD
// semua dihangatkan; mossad-v1 = agen intelijen pemain tak terlihat,
// perintah pemilik 2026-12-17)
// JANTUNG LIVE PUSH PETA PARABOLIK (perintah pemilik 2026-12-15:
//  "Shell dan backend harus benar-benar bernapas. Mampu menghitung
//   secara nyata. Mampu mendorong data secara live tanpa jeda.
//   Bukan simulasi. Bukan data mainan. Hindari cold start dengan
//   cara apa pun.")
//
// Siklus 120 detik, senyap:
//  1. SELF-FETCH otak server (127.0.0.1:3000):
//     /api/elsa/praduga   → panaskan cache leg/tangga/kalibrasi + tulis gudang
//     /api/elsa/lmcf      → panaskan snapshot siklus hidup (kesan-terakhir)
//     /api/elsa/jalur     → panaskan peta jalur masuk (kesan-terakhir)
//     /api/elsa/gravitas  → panaskan tab GRAVITAS v3 (traektori sejak-kapan,
//                           lintas exchange, amunisi medan — kesan-terakhir
//                           segar ≤120 dtk; penambang-parabolik-v2)
//     /api/elsa/wallstreet → panaskan tab WALLSTREET (7 pilar + mesin pemburu +
//                           senjata + audit W-series — dulu beku 3 hari saat tak
//                           ada pengunjung; kini napas abadi; penambang-v3)
//     /api/elsa/tokenomik → panaskan kalender unlock + tekanan supply
//                           (snapshot kesan-terakhir segar ≤120 dtk; v3)
//     /api/elsa/mossad    → panaskan AGEN INTELIJEN PASAR (kasus giringan
//                           & pengekangan, sidik cetakan besar, tingkat
//                           ancaman — intai pemain tak terlihat; v4)
//     → TANPA UI TERBUKA sekalipun, otak tetap menghitung & mendorong
//       (anti cold start: pengunjung berikutnya menerima angka hangat).
//  2. db/elsa/praduga/denyut.jsonl — detak harga hidup (rotasi 2000 baris):
//     {at, hargaKini, ubah24jPct, vonis, legRingkas, spreadJalur}
//  3. db/elsa/praduga/denyut.json — status atomik anti-beku:
//     NYALA (200) / GAGAL (HTTP jujur + retry 10 dtk — pembangkongan).
//  4. Deteksi BEKU: bila hargaKini identik ≥5 denyut berturut SERTA
//     venue punya perubahan → peringatan "OTAK-BEKU" dicatat jujur.
// TANPA kunci; gagal = jujur dicatat, tidak pernah diam-diam mengarang.
// ============================================================
const ROOT = '/home/z/my-project';
const DIR = `${ROOT}/db/elsa/praduga`;
const F_DENYUT_JSONL = `${DIR}/denyut.jsonl`;
const F_DENYUT = `${DIR}/denyut.json`;
const BASE = 'http://127.0.0.1:3000';
const SIKLUS_MS = 120_000;
const MAKS_BARIS = 2000;

import fs from 'node:fs';

const bacaBaris = (f) => {
  try {
    const isi = fs.readFileSync(f, 'utf8').trim();
    if (!isi) return [];
    return isi.split('\n').map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  } catch { return []; }
};
const tulisBaris = (f, arr) => {
  fs.mkdirSync(DIR, { recursive: true });
  const tmp = `${f}.tmp`;
  fs.writeFileSync(tmp, arr.slice(-MAKS_BARIS).map((x) => JSON.stringify(x)).join('\n') + '\n');
  fs.renameSync(tmp, f);
};
const tulisStatus = (st) => {
  try {
    const tmp = `${F_DENYUT}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(st));
    fs.renameSync(tmp, F_DENYUT);
  } catch { /* status gagal tidak boleh mematikan penambang */ }
};

let padamBeruntun = 0;
let hargaSamaBeruntun = 0;

async function penuh(alamat) {
  const r = await fetch(`${BASE}${alamat}`, { signal: AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error(`HTTP ${r.status}`);
  return r.json();
}

async function siklus() {
  const t0 = Date.now();
  let praduga = null;
  const langkah = [];

  // 1 — praduga (otak parabolik penuh)
  try {
    praduga = await penuh('/api/elsa/praduga');
    langkah.push({ langkah: 'praduga', oke: true, ms: Date.now() - t0 });
  } catch (e) {
    langkah.push({ langkah: 'praduga', oke: false, error: String(e).slice(0, 120) });
  }

  // 2+3+4+5+6 — lmcf & jalur & gravitas & wallstreet & tokenomik & mossad
  // dipanaskan paralel (gagal satu tidak mematikan lain)
  const [lmcf, jalur, gravitas, wallstreet, tokenomik, mossad] = await Promise.allSettled([
    penuh('/api/elsa/lmcf'),
    penuh('/api/elsa/jalur'),
    penuh('/api/elsa/gravitas'),
    penuh('/api/elsa/wallstreet'),
    penuh('/api/elsa/tokenomik'),
    penuh('/api/elsa/mossad'),
  ]);
  langkah.push({ langkah: 'lmcf', oke: lmcf.status === 'fulfilled' });
  langkah.push({ langkah: 'jalur', oke: jalur.status === 'fulfilled' });
  langkah.push({ langkah: 'gravitas', oke: gravitas.status === 'fulfilled' });
  langkah.push({ langkah: 'wallstreet', oke: wallstreet.status === 'fulfilled' });
  langkah.push({ langkah: 'tokenomik', oke: tokenomik.status === 'fulfilled' });
  langkah.push({ langkah: 'mossad', oke: mossad.status === 'fulfilled' });

  const sekarang = new Date().toISOString();
  if (praduga && typeof praduga.hargaKini === 'number') {
    padamBeruntun = 0; // NYALA — reset hitungan padam
    // 2 — detak harga hidup
    const riwayat = bacaBaris(F_DENYUT_JSONL);
    const terakhir = riwayat[riwayat.length - 1];
    const sama = terakhir && terakhir.hargaKini === praduga.hargaKini;
    hargaSamaBeruntun = sama ? hargaSamaBeruntun + 1 : 0;
    const spreadJalur = jalur.status === 'fulfilled' ? (jalur.value?.spreadPct ?? null) : null;
    riwayat.push({
      at: sekarang,
      hargaKini: praduga.hargaKini,
      ubah24jPct: praduga.ubah24jPct ?? null,
      vonis: praduga.vonis?.kode ?? null,
      skor: praduga.vonis?.skor ?? null,
      legNaik: praduga.legNaik ? `${praduga.legNaik.faktor}x` : null,
      legTurun: praduga.legTurun ? `${praduga.legTurun.faktor}x` : null,
      spreadJalur,
      sumber: praduga.venue ?? null,
    });
    tulisBaris(F_DENYUT_JSONL, riwayat);

    // 4 — deteksi OTAK-BEKU (harga beku 5 denyut + ada data luar yang bergerak)
    const beku = hargaSamaBeruntun >= 5;
    tulisStatus({
      at: sekarang, status: 'NYALA', kode: 200,
      latensiMs: Date.now() - t0,
      hargaKini: praduga.hargaKini, ubah24jPct: praduga.ubah24jPct ?? null,
      vonis: praduga.vonis?.kode ?? null,
      umurDataDtk: Math.round((Date.now() - new Date(praduga.at).getTime()) / 1000),
      hargaSamaBeruntun, otakBeku: beku,
      langkah,
      catatan: beku ? 'OTAK-BEKU: harga identik ≥5 denyut — sumber venue wajib diperiksa, kejujuran didepankan' : null,
    });
  } else {
    // GAGAL — jujur satu baris, retry cepat (pembangkongan: padam beberapa detik diberi kesempatan)
    padamBeruntun++;
    tulisStatus({
      at: sekarang, status: 'GAGAL', padamBeruntun,
      sebab: langkah.find((l) => !l.oke)?.error ?? 'praduga tidak mengembalikan harga',
      langkah,
    });
    if (padamBeruntun <= 2) setTimeout(() => void siklus().catch(() => {}), 10_000);
  }
}

const jalan = async () => {
  try { await siklus(); } catch (e) { tulisStatus({ at: new Date().toISOString(), status: 'GAGAL', sebab: String(e).slice(0, 200) }); }
};

const utama = async () => {
  fs.mkdirSync(DIR, { recursive: true });
  tulisStatus({ at: new Date().toISOString(), status: 'BANGKIT', siklusMs: SIKLUS_MS });
  await jalan();
  setInterval(() => void jalan(), SIKLUS_MS);
};
void utama();
