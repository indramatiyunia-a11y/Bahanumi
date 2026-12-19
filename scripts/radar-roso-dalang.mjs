#!/usr/bin/env node
// ============================================================
// MICAPROFITA-ELSA · ORGAN 3: radar-roso-dalang (v3, hukum 42)
// OTAK DALANG: DISKRIMINASI NIAT (F3), TANGGA LEPAS DOMPET (F4),
// PAPAN PEMICU (F5), VONIS DALANG (BAGIAN 8), PLAYBOOK TAHAPAN +
// AKSI PER $1.000 (BAGIAN 9), KEJUJURAN + REGISTRI ORGAN (BAGIAN 11).
// Siklus 300s. Output: db/<koin>/radar-roso/dalang.json + pid-dalang
// Pemakaian: node scripts/radar-roso-dalang.mjs [KOIN]  (SUKU=1 → uji)
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import {
  bacaKonfig, tulisAtom, dirKoin, tidur, ambilJson, ukur, rpcList,
  hitungF3, hitungF5, jangkarPsikologis, angka, pctStr, fmtUsd, clamp,
} from './radar-roso-lib.mjs';

// FOKUS SATU JALUR: koin yang dipelajari = ELSA (perintah pemilik 2026-12-02 —
// "koin lain itu beda jalur"). Argumen selain ELSA ditolak oleh seedKonfig.
const KOIN = (process.argv[2] ?? 'ELSA').toUpperCase();
const DIR = dirKoin(KOIN);
const F_DALANG = path.join(DIR, 'dalang.json');
const F_PID = path.join(DIR, 'pid-dalang');
const F_STATE = path.join(DIR, 'dompet-state.json');
const F_LOCK = path.join(DIR, 'dalang.lock');
const SIKLUS_MS = 300_000;
const SUKU = process.env.SUKU === '1';
const K = [1.5, 2, 2.25, 3]; // FAKTA v3: target lepas = harga beli × k

fs.mkdirSync(DIR, { recursive: true });
// singleton: lockfile + cek pid hidup — organ yang hidup tidak digandakan,
// lock usang (pid sudah mati) diambil alih
if (fs.existsSync(F_LOCK)) {
  try {
    const pidLama = Number(fs.readFileSync(F_LOCK, 'utf8').trim());
    if (pidLama && pidLama !== process.pid) {
      process.kill(pidLama, 0);
      console.log(`[dalang ${KOIN}] sudah hidup (pid ${pidLama}) — keluar tanpa menggandakan`);
      process.exit(0);
    }
  } catch { /* pid mati — lock usang, ambil alih */ }
  fs.rmSync(F_LOCK, { force: true });
}
try {
  fs.writeFileSync(F_LOCK, String(process.pid), { flag: 'wx' });
} catch {
  console.log(`[dalang ${KOIN}] kunci diambil proses lain — keluar`);
  process.exit(0);
}

const konfig = bacaKonfig(KOIN);
fs.writeFileSync(F_PID, String(process.pid));
console.log(`[dalang ${KOIN}] organ 3 hidup pid=${process.pid} siklus=${SIKLUS_MS / 1000}s`);

const RPCS = rpcList(konfig.rantai); // ELSA = Base
async function rpcRantai(method, params) {
  for (const url of RPCS) {
    try {
      const r = await fetch(url, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
        signal: AbortSignal.timeout(9000),
      });
      const j = await r.json();
      if (j.result != null) return j.result;
    } catch { /* venue berikutnya */ }
  }
  throw new Error(`RPC ${konfig.rantai} gagal semua`);
}

function bacaJson(fp) {
  try { return JSON.parse(fs.readFileSync(fp, 'utf8')); } catch { return null; }
}
function pidHidup(fp) {
  try {
    const pid = Number(fs.readFileSync(fp, 'utf8').trim());
    process.kill(pid, 0);
    return true;
  } catch { return false; }
}

// ================= F4 — TANGGA LEPAS DOMPET =================
async function tanggaDompet(harga, f2) {
  const prev = bacaJson(F_STATE) ?? {};
  const rows = [];
  const sumberProbe = await ukur(`9. Rantai ${konfig.rantai} (saldo & usia dompet)`, async () => {
    if (!konfig.kontrak) throw new Error('kontrak NULL jujur');
    const rows = [];
    for (const d of konfig.dompetTua) {
      const hex = '0x70a08231' + '000000000000000000000000' + d.alamat.slice(2).toLowerCase();
      const res = await rpcRantai('eth_call', [{ to: konfig.kontrak, data: hex }, 'latest']);
      const saldo = parseInt(res, 16) / Math.pow(10, konfig.desimal);
      const saldoLama = prev[d.alamat]?.saldo;
      const status = saldoLama == null ? 'PROYEK'
        : saldo > saldoLama * 1.0001 ? 'AKUMULASI'
        : saldo < saldoLama * 0.9999 ? 'DISTRIBUSI' : 'KOKOH';
      rows.push({ alamat: d.alamat, saldo, status });
    }
    return rows;
  });

  const daftar = (sumberProbe.status === 'HIDUP' ? sumberProbe.hasil : []).map((r) => {
    const d = konfig.dompetTua.find((x) => x.alamat === r.alamat);
    const hargaBeli = d.avgBuy ?? null; // NULL jujur bila belum diisi pemilik
    const jenis = hargaBeli != null ? 'FAKTA' : 'PERKIRAAN';
    const targetLepas = hargaBeli != null
      ? K.map((k) => ({ k, harga: hargaBeli * k }))
      : jangkarPsikologis(harga).slice(0, 3).map((h, i) => ({ k: null, harga: h }));
    const targetSerok = f2?.magnetAtas?.jarakPct != null && Math.abs(f2.magnetAtas.jarakPct) <= Math.abs(f2.magnetBawah?.jarakPct ?? Infinity)
      ? f2.magnetAtas?.harga : f2?.magnetBawah?.harga ?? null;
    return {
      siapa: d.label ? `${r.alamat.slice(0, 10)}… (${d.label})` : `${r.alamat.slice(0, 10)}…`,
      alamat: r.alamat,
      saldo: r.saldo,
      pctSupply: konfig.supplyToken ? (r.saldo / konfig.supplyToken) * 100 : null,
      dariKapan: prev[r.alamat]?.dari ?? null, // usia NULL jujur sampai getLogs usia dijalankan
      hargaBeli,
      jenisLabel: jenis,
      targetLepas,
      targetSerok,
      statusPerilaku: r.status,
    };
  });

  tulisAtom(F_STATE, Object.fromEntries((sumberProbe.status === 'HIDUP' ? sumberProbe.hasil : []).map((r) => [r.alamat, { saldo: r.saldo, status: r.status, at: new Date().toISOString() }])));

  const jenisTangga = daftar.some((d) => d.jenisLabel === 'FAKTA') ? 'FAKTA-BASIS-RANTAI'
    : daftar.length ? 'PERKIRAAN-JANGKAR-PSIKOLOGIS' : 'NULL-JUJUR-BELUM-TERGALI';
  return {
    daftar: daftar.sort((a, b) => (b.saldo ?? 0) - (a.saldo ?? 0)),
    jenisTangga,
    jangkar: jangkarPsikologis(harga),
    sumber: sumberProbe,
    catatan: daftar.length
      ? 'usia dompet (dari kapan) NULL jujur — penggalian getLogs usia menyusul; harga beli dari konfig.avgBuy pemilik'
      : 'dompet tua belum terdaftar — isi konfig.json dompetTua:[{alamat,label,avgBuy}] untuk mengaktifkan F4; rumus sudah hidup, NULL jujur',
  };
}

// ================= BAGIAN 9 — TAHAPAN AGENDA =================
function tahapan({ strip, f1, f2, f5 }) {
  const jarakAtas = f2?.magnetAtas?.jarakPct;
  const jarakBawah = f2?.magnetBawah?.jarakPct;
  const tangga = [
    { tahap: 'MEREDAH', teks: 'sumbu atas menyala — short orang sedang dibakar sebagai bensin naik', aktif: false, tandaHidup: f2?.targetSerok?.arah === 'ATAS' && f5.koinsidenTangga >= 2 && f1.skor > 0 },
    { tahap: 'MENARIK-PEMUAT', teks: 'magnet atas tersentuh — muatan dilepas di klaster likuidasi', aktif: false, tandaHidup: jarakAtas != null && Math.abs(jarakAtas) <= konfig.ambang.magnetTerbakarPct },
    { tahap: 'SEROK', teks: 'magnet bawah tersentuh dan dinding bid menampung — darah panik dipungut', aktif: false, tandaHidup: jarakBawah != null && Math.abs(jarakBawah) <= konfig.ambang.magnetTerbakarPct && (strip.bidImbalance ?? 0) > 0 },
    { tahap: 'MENYIAPKAN', teks: 'pemicu masih dingin — bahan bakar sedang disusun tanpa korek', aktif: false, tandaHidup: f5.koinsidenTangga === 0 && Math.abs(f1.skor) < 10 },
    { tahap: 'SELESAI', teks: 'serok usai — harga kembali menapak POC, siklus disusun ulang dari dasar', aktif: false, tandaHidup: f2?.poc && hargaDalam(f2.poc.harga, strip.hargaSpotTerakhir, 0.01) && (jarakBawah == null || Math.abs(jarakBawah) > konfig.ambang.magnetTerbakarPct) },
  ];
  const aktifIdx = tangga.findIndex((t) => t.aktif);
  const tahapKini = aktifIdx >= 0 ? tangga[aktifIdx].tahap
    : f1.skor >= 0 ? 'MEREDAH' : 'MENYIAPKAN'; // fallback sisi terkuat — vonis tak menggantung
  return { tahapKini, tangga, ruteNaik: 'short orang dipasang -> jadikan korban -> akumulasi spot otomatis -> harga naik -> serok di magnet atas.', ruteTurun: 'long orang ramai -> buat likuidasi long palsu -> harga ditekan -> serok di magnet bawah.' };
}
function hargaDalam(centang, harga, toleransi) { return centang != null && harga != null && Math.abs(centang - harga) / harga <= toleransi; }

// ================= BAGIAN 9 — AKSI PER $1.000 =================
function aksiPerRibuan({ strip, f1, f2, f5, tahap }) {
  const h = strip.hargaSpotTerakhir;
  if (h == null || f2?.targetSerok?.harga == null) return 'NULL jujur — harga/target belum terbaca dari sumber hidup';
  const naik = f2.targetSerok.arah === 'ATAS';
  const jarak = f2.targetSerok.jarakPct;
  const zona = naik ? `${angka(h * 0.97, 5)} — ${angka(h, 5)}` : `${angka(h, 5)} — ${angka(h * 1.03, 5)}`;
  const invalidasi = naik ? angka((f2.magnetBawah?.harga ?? h * 0.93) * 0.99, 5) : angka((f2.magnetAtas?.harga ?? h * 1.07) * 1.01, 5);
  return [
    `tahap ${tahap} · arah ${f2.targetSerok.arah} · pemicu senjata ${f5.pemicuTersenjata.length + f5.pemicuTerbakar.length} (koinsiden ${f5.koinsidenTangga})`,
    `split 2 masuk @ zona ${zona} (FAKTA harga kini ${angka(h, 5)})`,
    `target serok ${angka(f2.targetSerok.harga, 5)} = ${pctStr(jarak)} dari harga; fuel ${fmtUsd(f2.targetSerok.fuel)}`,
    `invalidasi di ${invalidasi} (menembus klaster lawan = tekanan menang)`,
    `ekspektasi terukur: BBM ${f1.bbm}/100 · kepercayaan ${f1.kepercayaan}% — bila fuel tipis, sikap tunggu sebelum sumbu`,
  ].join(' | ');
}

// ================= BAGIAN 8 — VONIS DALANG =================
function vonisDalang({ strip, f1, f2, f3, f5, tangga }) {
  const arahF1 = f1.arah.startsWith('DORONG NAIK') || f1.arah === 'CONDONG-NAIK' ? 'NAIK' : 'TURUN';
  let dorong = f1.arah;
  let alasan;
  const koinsidenArah = f5.arahKoinsiden;
  if (f5.koinsidenTangga >= 2 && koinsidenArah !== arahF1) {
    dorong = koinsidenArah === 'NAIK' ? 'CONDONG-NAIK' : 'CONDONG-BAWAH';
    alasan = `papan pemicu koinsiden ${f5.koinsidenTangga} ke arah ${koinsidenArah} (${[...f5.pemicuTerbakar, ...f5.pemicuTersenjata].join(', ')}) melawan arus F1 ${f1.arah} (skor ${f1.skor}, BBM ${f1.bbm}) — vonis condong mengikuti pemicu, masuk penuh menunggu pemicu 3`;
  } else {
    alasan = `F1 ${f1.arah} skor ${f1.skor} (BBM ${f1.bbm}, kepercayaan ${f1.kepercayaan}%) — funding ${pctStr((strip.fundingKini ?? 0) * 100, 3)} vs rata ${pctStr((strip.fundingMean ?? 0) * 100, 3)}, delta OI 12j ${pctStr(strip.deltaOI12j, 1)}, LSR akun ${angka(strip.lsrAkun, 2)}, imbalance ${strip.bidImbalance != null ? strip.bidImbalance.toFixed(2) : 'NULL'}; target serok ${f2?.targetSerok ? `${angka(f2.targetSerok.harga, 5)} (${pctStr(f2.targetSerok.jarakPct)})` : 'NULL'} — niat sisi: ${f3.jenisVonisSisi}`;
  }
  return {
    dorong, teknik: f3.teknikJawab, alasan,
    targetSerok: f2?.targetSerok ?? null,
    kejujuran: [
      `F1 dasar sumber: ${f1.terms.filter((t) => t.dasar === 'BUKTI').length}/${f1.terms.length} term BUKTI — sisanya ASUMSI/CAMPURAN dilabel`,
      `bobot F1 (w1..w7) PERKIRAAN awal — di konfig.json, siap kalibrasi ulang pemilik`,
      `magnet ${f2?.amunisiAtasUsd || f2?.amunisiBawahUsd ? 'BUKTI dari kejadian WS' : 'PERKIRAAN jangkar (WS senyap)'} — diakui`,
      `F4 ${tangga.jenisTangga} — harga beli rantai belum tergali penuh`,
    ],
  };
}

// ================= REGISTRI ORGAN (BAGIAN 11) =================
function registri() {
  const organ = (nama, siklus, pidFile, output) => ({
    nama, siklus: `${siklus}s`, pid: pidFile, pidHidup: pidHidup(pidFile), output,
  });
  return {
    organ1: organ('radar-roso', 300, path.join(DIR, 'pid'), 'db/' + KOIN.toLowerCase() + '/radar-roso/radar.json'),
    organ2: organ('radar-roso-likuidasi', 60, path.join(DIR, 'pid-likuidasi'), 'db/' + KOIN.toLowerCase() + '/radar-roso/likuidasi-nadi.json'),
    organ3: organ('radar-roso-dalang', 300, path.join(DIR, 'pid-dalang'), 'db/' + KOIN.toLowerCase() + '/radar-roso/dalang.json'),
    api: `GET /api/radar-roso/${KOIN.toLowerCase()} — gabungan organ di atas`,
    tabUi: 'page.tsx -> TabRadarRoso -> LAPISAN v3 (mesin arah, vonis agenda, tahapan + aksi, bakar-bahan, strip derivatif, deret OI + likuidasi, kejadian likuidasi + bukti agenda, penunggu serok, otak dalang, kejujuran radar)',
  };
}

async function satuSiklus() {
  const t0 = new Date().toISOString();
  const radar = bacaJson(path.join(DIR, 'radar.json'));
  const nadi = bacaJson(path.join(DIR, 'likuidasi-nadi.json'));
  if (!radar?.strip || !nadi?.f2) {
    const payload = {
      at: t0, koin: KOIN, organ: 'radar-roso-v3-organ3',
      mode: 'MENUNGGU-ORGAN-AWAL',
      pesan: 'organ 1/2 belum menulis output — dalang menunggu bukti, tidak mengarang (hukum 42)',
      registri: registri(),
    };
    tulisAtom(F_DALANG, payload);
    return;
  }
  const strip = radar.strip;
  const f2 = nadi.f2;
  const f1 = radar.f1;
  const harga = strip.hargaSpotTerakhir ?? f2.hargaKini;

  const f3 = hitungF3({ strip, f2, konfig });
  const f5 = hitungF5({ strip, f2, konfig });
  const tangga = await tanggaDompet(harga, f2);
  const tahap = tahapan({ strip, f1, f2, f5 });
  const vonis = vonisDalang({ strip, f1, f2, f3, f5, tangga });
  const aksi = aksiPerRibuan({ strip, f1, f2, f5, tahap: tahap.tahapKini });

  const payload = {
    at: t0, koin: KOIN, organ: 'radar-roso-v3-organ3',
    klaim: 'MEKANIK DALANG — kita pelaku, bukan penonton. Likuidasi long menekan turun, likuidasi short menekan naik — kedua likuidasi itu yang kita atur.',
    f3, f5, f4: tangga,
    vonis,
    tahapan: tahap,
    aksiHariIni: aksi,
    kejujuranRadar: [
      ...radar.catatanJujur ?? [],
      ...nadi.catatanJujur ?? [],
      'vonis selalu dijawab (DORONG/CONDONG) — tidak ada jawaban menggantung; yang lemah dilabel',
    ],
    registri: registri(),
  };
  tulisAtom(F_DALANG, payload);
  console.log(`[dalang ${KOIN}] dalang.json ditulis — vonis ${vonis.dorong} · tahap ${tahap.tahapKini} · teknik ${vonis.teknik}`);
}

if (SUKU) {
  await satuSiklus();
} else {
  for (;;) {
    try { await satuSiklus(); } catch (e) { console.log(`[dalang ${KOIN}] siklus gagal: ${e.message} — tetap hidup`); }
    await tidur(SIKLUS_MS);
  }
}
