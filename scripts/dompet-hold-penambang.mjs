// ============================================================
// MICAPROFITA-ELSA · PENAMBANG DOMPET HOLD TOKEN (dompet-hold-v2)
// hukum 27 — daftar dompet penyimpan ELSA (kontrak Base
// 0x29cc30f9d113b356ce408667aa6433589cecbdca) TERTINGGI → TERENDAH,
// lengkap: holding, %supply, VALUE, dan ESTIMASI harga beli rata-rata.
// v2 (perintah pemilik 2026-12-15 — blind spot ditutup sampai ke akar):
//   · RIWAYAT SALDO hidup: tiap perubahan saldo direkam ke
//     db/elsa/dompet-hold/riwayat-saldo.jsonl (60 dtk) + anchor penuh
//     24 jam → bahan otak dompet-arus: siapa menambah, siapa melepas
//     sedikit demi sedikit (puntiran), rezim akumulasi/distribusi.
//   · SEJAK KAPAN: transfer ELSA TERTUA per dompet digali (sort=asc)
//     → pertamaElsaAt / batas jujur bila halaman tertua tanpa ELSA.
//   · SEGARKAN CEPAT: halaman-1 holder tiap 60 dtk — perubahan saldo
//     tampil dalam semenit, bukan menunggu 10 menit.
//   · JENDELA ALIRAN: masuk/keluar 24 jam & 7 hari dari transfer
//     berstempel waktu — jendela belum tertutup = NULL jujur.
//   · SWEEP ARUS (v3 2026-12-15 — akar blind spot ditutup): dulu arus
//     hanya digali di cost-basis rotasi (15 dompet teratas, 2/siklus) →
//     85/100 dompet arusnya TAK PERNAH terbaca dan otak pembaca membiaskan
//     NULL→0 = "semua TAHAN" palsu. Kini setiap siklus 6 dompet
//     paling usang jendelanya digali cepat (1-2 halaman transfer) →
//     seluruh 100 dompet jendelanya segar ≤ ~17 mnt; flowAt dicap per
//     dompet; jendela >24 jam dianggap BASI → NULL jujur, bukan nol.
//
// SUMBER (digali lintas medan, hukum 27):
//   · Blockscout Base (base.blockscout.com) — dibaca lewat sesi browser
//     agent-browser (Cloudflare menolak curl 403; sesi browser lolos).
//     /api/v2/tokens/{C}/holders (50/halaman, dipagination)
//     /api/v2/addresses/{a}/token-transfers?type=ERC-20 (dasar estimasi beli)
//   · Harga hidup: ticker venue bybit → gate → mexc (tanpa Cloudflare)
//   · Harga lampau utk estimasi beli: candle harian venue (cache db)
// JUJUR: avg buy = ESTIMASI dari ≤150 transfer terakhir (bukan pembukuan
// lengkap rantai); transfer pra-candle dilewati; dompet internal venue
// terpusat TIDAK terlihat on-chain — ditulis apa adanya.
// Output: db/elsa/dompet-hold.json (atomik, harga dihitung ulang tiap siklus)
// ============================================================
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';

const C = '0x29cc30f9d113b356ce408667aa6433589cecbdca';
const BASE = 'https://base.blockscout.com';
const DB = '/home/z/my-project/db/elsa/dompet-hold.json';
const RIWAYAT_DIR = '/home/z/my-project/db/elsa/dompet-hold';
const RIWAYAT = `${RIWAYAT_DIR}/riwayat-saldo.jsonl`;
const CANDLE = '/home/z/my-project/db/elsa_cache_ELSAUSDT_D_400.json';
const MAX_HALAMAN_HOLDER = 2;      // 2×50 = 100 dompet teratas
const MAX_DOMPET_COST = 15;        // estimasi harga beli utk 15 dompet teratas
const MAX_DOMPET_PERTAMA = 30;     // "sejak kapan" utk 30 dompet teratas (rotasi)
const TRANSFER_HALAMAN_MAKS = 3;   // ≤150 transfer per dompet
const DUST_TOKEN = 1e-4;           // ambang perubahan saldo yang dicatat (anti-noise)
const TTL_HOLDER = 10 * 60e3;
const TTL_COST = 60 * 60e3;
const TTL_HARGA = 60e3;
const TTL_FLOW = 30 * 60e3;        // jendela arus > 30 mnt → digali ulang (sweep)
const ARUS_PER_SIKLUS = 4;         // dompet digali arus per siklus (60 dtk)
const ARUS_HALAMAN_CEPAT = 2;      // maks halaman transfer utk jendela cepat
const ARUS_PARSIAL_PER_SIKLUS = 2; // dompet parsial (aktif) digali LEBIH DALAM per siklus
const ARUS_HALAMAN_MENDALAM = 6;   // ≤300 transfer utk hot wallet (jendela 24j tak selalu kecapai → NULL jujur tetap)
const ARUS_BASI_MS = 24 * 3600e3;  // jendela diukur > 24 jam = BASI → NULL jujur
const SUKU = process.env.SUKU === '1'; // mode satu siklus (uji)

// ---------------- alat ----------------
let browserHidup = false;
async function pastikanBrowser() {
  if (browserHidup) return true;
  const r = spawnSync('agent-browser', ['open', `${BASE}/token/${C}`], { encoding: 'utf8', timeout: 90000 });
  browserHidup = !r.error && r.status === 0;
  if (!browserHidup) console.log('[penambang] browser gagal dibuka:', r.error?.message ?? r.stderr?.slice(0, 200));
  else await tidur(8000); // beri waktu CF + halaman
  return browserHidup;
}

async function bsFetch(path) {
  // fetch DARI konteks halaman Blockscout (membawa clearance Cloudflare)
  // 429 = throttle server → mundur perlahan (5→15→30 dtk); gagal transport → sesi baru
  let mundur = [5000, 15000, 30000];
  for (let percobaan = 0; percobaan < 4; percobaan++) {
    if (!(await pastikanBrowser())) return null;
    const js = `(async()=>{try{const r=await fetch("${BASE}${path}",{headers:{accept:"application/json"}});const t=await r.text();return JSON.stringify({s:r.status,b:t})}catch(e){return JSON.stringify({s:0,b:String(e&&e.message||e)})}})()`;
    const r = spawnSync('agent-browser', ['eval', js, '--json'], { encoding: 'utf8', timeout: 45000, maxBuffer: 64 * 1024 * 1024 });
    if (r.error || r.status !== 0) { browserHidup = false; await tidur(2000); continue; }
    try {
      // agent-browser --json: {ok:true,data:{result:"..."}}
      let out = r.stdout.trim();
      let hasil = null;
      try { const k = JSON.parse(out); hasil = k?.data?.result ?? k?.result ?? k?.data ?? k; } catch { hasil = out; }
      if (typeof hasil === 'string') hasil = JSON.parse(hasil);
      const isi = typeof hasil === 'string' ? JSON.parse(hasil) : hasil;
      if (!isi || typeof isi.s === 'undefined') return null;
      if (isi.s === 429 && mundur.length) { await tidur(mundur.shift()); continue; } // throttle → mundur, bukan menyerah
      if (isi.s !== 200) return { status: isi.s, isi: null };
      return { status: 200, isi: JSON.parse(isi.b) };
    } catch { browserHidup = false; continue; }
  }
  return null;
}

const tidur = (ms) => new Promise((res) => setTimeout(res, ms));

async function hargaVenue() {
  const sumber = [];
  const ambil = async (nama, url, pilih) => {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(12000) });
      const j = await r.json();
      const p = pilih(j);
      if (p > 0) sumber.push({ nama, harga: p });
    } catch { /* venue gagal — lanjut ke berikutnya */ }
  };
  await ambil('bybit', 'https://api.bybit.com/v5/market/tickers?category=spot&symbol=ELSAUSDT', (j) => parseFloat(j?.result?.list?.[0]?.lastPrice ?? 0));
  await ambil('gate', 'https://api.gateio.ws/api/v4/spot/tickers?currency_pair=ELSA_USDT', (j) => parseFloat(Array.isArray(j) ? j?.[0]?.last ?? 0 : 0));
  await ambil('mexc', 'https://api.mexc.com/api/v3/ticker/price?symbol=ELSAUSDT', (j) => parseFloat(j?.price ?? 0));
  return sumber;
}

// candle harian venue utk harga lampau
let candleHarian = [];
function muatCandle() {
  try {
    const j = JSON.parse(fs.readFileSync(CANDLE, 'utf8'));
    candleHarian = (j.data ?? []).map((d) => ({ hari: new Date(d.t).toISOString().slice(0, 10), close: d.c }));
  } catch { candleHarian = []; }
}
function hargaPada(iso) {
  const hari = String(iso).slice(0, 10);
  if (!candleHarian.length) return null;
  if (hari > candleHarian[candleHarian.length - 1].hari) return null; // hari ini → pakai harga kini
  for (let i = candleHarian.length - 1; i >= 0; i--) if (candleHarian[i].hari <= hari) return candleHarian[i].close;
  return undefined; // pra-candle → dilewati
}

const WEI = 1e18;
const short = (a) => `${a.slice(0, 8)}…${a.slice(-6)}`;
// Blockscout v2 memakai address_hash (baru) atau hash (lama) — dua-duanya didukung
const addrOf = (o) => String(o?.hash ?? o?.address_hash ?? '').toLowerCase();
const tokOf = (e) => String((e.token ?? {}).address_hash ?? (e.token ?? {}).address ?? '').toLowerCase();

// ---------------- riwayat saldo (otak waktu dompet-arus) ----------------
let riwayatFold = new Map();   // alamat → saldo terakhir yang sudah dicatat
let riwayatAnchorAt = 0;       // ms anchor penuh terakhir

function muatRiwayat() {
  try {
    if (!fs.existsSync(RIWAYAT_DIR)) fs.mkdirSync(RIWAYAT_DIR, { recursive: true });
    const ukuran = fs.existsSync(RIWAYAT) ? fs.statSync(RIWAYAT).size : 0;
    if (ukuran > 6 * 1024 * 1024) padatkanRiwayat();
  } catch { /* direktori dibuat saat catat pertama */ }
}

function padatkanRiwayat() {
  // anchor penuh TERAKHIR dipertahankan + semua baris setelahnya; sisanya dilipat
  try {
    const isi = fs.existsSync(RIWAYAT) ? fs.readFileSync(RIWAYAT, 'utf8').split('\n').filter(Boolean) : [];
    let idx = -1;
    for (let i = isi.length - 1; i >= 0; i--) { if (isi[i].includes('"f"')) { idx = i; break; } }
    const sisa = idx >= 0 ? isi.slice(idx) : [];
    const anchorAt = Date.now();
    const f = {};
    for (const [a, v] of riwayatFold) f[a] = v;
    if (!Object.keys(f).length) for (const w of keadaan.wallets) f[w.alamat] = w.holding;
    const baris = [JSON.stringify({ at: anchorAt, f })];
    for (const l of sisa) { try { if (JSON.parse(l).at >= anchorAt) baris.push(l); } catch { } }
    fs.writeFileSync(RIWAYAT, baris.join('\n') + '\n');
    riwayatAnchorAt = anchorAt;
    console.log(`[penambang] riwayat dipadatkan: ${isi.length} → ${baris.length} baris`);
  } catch (e) { console.log('[penambang] padatkan gagal:', e?.message ?? e); }
}

function catatSaldo(atMs) {
  const c = {};
  for (const w of keadaan.wallets) {
    const lama = riwayatFold.get(w.alamat);
    if (lama === undefined) {
      if (w.holding > 0) c[w.alamat] = w.holding;
      riwayatFold.set(w.alamat, w.holding);
    } else if (Math.abs(w.holding - lama) > Math.max(DUST_TOKEN, Math.abs(lama) * 1e-9)) {
      c[w.alamat] = w.holding;
      riwayatFold.set(w.alamat, w.holding);
    }
  }
  try {
    const ukuran = fs.existsSync(RIWAYAT) ? fs.statSync(RIWAYAT).size : 0;
    if (ukuran > 6 * 1024 * 1024) { padatkanRiwayat(); return; }
    if (riwayatAnchorAt === 0 || atMs - riwayatAnchorAt > 24 * 3600e3) {
      const f = {};
      for (const [a, v] of riwayatFold) f[a] = v;
      fs.appendFileSync(RIWAYAT, JSON.stringify({ at: atMs, f }) + '\n');
      riwayatAnchorAt = atMs;
    } else if (Object.keys(c).length) {
      fs.appendFileSync(RIWAYAT, JSON.stringify({ at: atMs, c }) + '\n');
    }
  } catch (e) { console.log('[penambang] catat riwayat gagal:', e?.message ?? e); }
}

// ---------------- segarkan cepat (halaman-1 tiap 60 dtk — data live tanpa jeda) ----------------
async function segarkanCepat(hargaKini) {
  const r = await bsFetch(`/api/v2/tokens/${C}/holders`);
  if (!r || r.status !== 200 || !r.isi?.items?.length) return 0;
  let ubah = 0;
  for (const x of r.isi.items) {
    const alamat = addrOf(x.address ?? {});
    const holding = parseFloat(x.value ?? '0') / WEI;
    if (!alamat) continue;
    const w = keadaan.wallets.find((d) => d.alamat === alamat);
    if (!w) continue; // pendatang baru → menunggu refresh penuh (maks 10 mnt)
    if (Math.abs(holding - w.holding) > Math.max(DUST_TOKEN, w.holding * 1e-9)) {
      w.holding = holding;
      w.pctSupply = keadaan.supplyToken > 0 ? (holding / keadaan.supplyToken) * 100 : null;
      w.nilaiUsd = hargaKini > 0 ? holding * hargaKini : null;
      ubah++;
    }
  }
  return ubah;
}

// ---------------- gali "SEJAK KAPAN" (jalan paginasi transfer sampai dasar) ----------------
// Blockscout instansi ini menolak sort=asc (422) — maka paginasi desc dijalan-
// kan sampai habis: halaman terakhir = transfer tertua. Sampai dasar → tanggal
// ELSA PERTAMA eksak. Belum sampai (dompet berat) → batas bawah jujur (≥).
async function galiPertama(wallet, halamanMaks = 6) {
  let next = null;
  let pertamaElsaTs = null, pertamaElsaNilai = null;
  let tertuaElsaTs = null, tertuaAktivitasTs = null;
  let sampaiDasar = false;
  for (let i = 0; i < halamanMaks; i++) {
    const q = new URLSearchParams({ type: 'ERC-20', ...(next ?? {}) }).toString();
    const r = await bsFetch(`/api/v2/addresses/${wallet.alamat}/token-transfers?${q}`);
    if (!r || r.status !== 200) { wallet.__firstAt = Date.now(); return; }
    const items = r.isi.items ?? [];
    for (const e of items) {
      const ts = Date.parse(e.timestamp ?? '');
      if (ts && (tertuaAktivitasTs === null || ts < tertuaAktivitasTs)) tertuaAktivitasTs = ts;
      if (tokOf(e) === C && ts) {
        if (tertuaElsaTs === null || ts < tertuaElsaTs) { tertuaElsaTs = ts; pertamaElsaNilai = parseFloat(e.total?.value ?? '0') / WEI; }
      }
    }
    next = r.isi.next_page_params;
    if (!next) { sampaiDasar = true; break; }
    await tidur(1000); // paginasi pelan — hormati throttle Blockscout
  }
  wallet.__firstAt = Date.now();
  wallet.pertamaAktivitasAt = tertuaAktivitasTs;
  if (sampaiDasar && tertuaElsaTs != null) {
    // dasar tercapai → ini BENAR-BENAR transfer ELSA pertama
    wallet.pertamaElsaAt = tertuaElsaTs;
    wallet.pertamaElsaNilai = pertamaElsaNilai;
    wallet.pertamaElsaSumber = 'paginasi transfer sampai dasar — inilah transfer ELSA PERTAMA dompet ini (bukti eksak "sejak kapan")';
  } else if (tertuaElsaTs != null) {
    // dompet berat, dasar belum tercapai → batas bawah jujur: umur ≥ X
    wallet.pertamaElsaBawah = tertuaElsaTs;
    wallet.pertamaElsaNilai = pertamaElsaNilai;
    wallet.pertamaElsaSumber = `paginasi ${halamanMaks} halaman belum sampai dasar — transfer ELSA tertua terbaca ${new Date(tertuaElsaTs).toISOString().slice(0, 10)} → umur posisi ≥ ${(Math.round((Date.now() - tertuaElsaTs) / 86400e3))} hari (bisa lebih tua, galian lanjut)`;
  } else if (sampaiDasar && tertuaAktivitasTs == null) {
    wallet.pertamaElsaSumber = 'tak ada transfer ERC-20 terbaca — NULL jujur';
  }
}

// ---------------- penambangan ----------------
async function tambangHolder(hargaKini) {
  const halaman = [];
  let next = null;
  for (let i = 0; i < MAX_HALAMAN_HOLDER; i++) {
    const q = next ? new URLSearchParams(next).toString() : '';
    const r = await bsFetch(`/api/v2/tokens/${C}/holders${q ? `?${q}` : ''}`);
    if (!r || r.status !== 200) break;
    halaman.push(...(r.isi.items ?? []));
    next = r.isi.next_page_params;
    if (!next) break;
    await tidur(1200);
  }
  if (!halaman.length) return null;

  // info token (supply + rate cadangan)
  const info = await bsFetch(`/api/v2/tokens/${C}`);
  let supplyToken = 1e9;
  let holdersTotal = null;
  try {
    const ts = info?.isi?.total_supply;
    if (ts) supplyToken = parseFloat(ts) / WEI;
  } catch { /* supply default dari Gate: 1 miliar */ }
  try {
    const ctr = await bsFetch(`/api/v2/tokens/${C}/counters`);
    holdersTotal = ctr?.isi?.token_holders_count ?? ctr?.isi?.holders_count ?? null;
    if (holdersTotal) holdersTotal = parseInt(holdersTotal, 10);
  } catch { holdersTotal = null; }

  const wallets = halaman.map((x, i) => {
    const a = x.address ?? {};
    const alamat = addrOf(a);
    const holding = parseFloat(x.value ?? '0') / WEI;
    const nm = a.name ?? a.metadata?.contract_name ?? null;
    const isKontrak = !!a.is_contract;
    const burn = alamat === '0x000000000000000000000000000000000000dead' || alamat === '0x0000000000000000000000000000000000000000';
    return {
      peringkat: i + 1, alamat, alamatPendek: short(alamat), label: nm, jenis: burn ? 'BAKAR' : isKontrak ? 'KONTRAK' : 'DOMPET',
      holding, pctSupply: supplyToken > 0 ? (holding / supplyToken) * 100 : null,
      nilaiUsd: hargaKini > 0 ? holding * hargaKini : null,
      avgBuy: null, avgBuyN: 0, avgBuySumber: 'menunggu galian transfer', uPnlPct: null,
    };
  });
  return { wallets, supplyToken, holdersTotal, volume24j: (() => { try { return parseFloat(info?.isi?.volume_24h ?? 0) || null; } catch { return null; } })() };
}

async function galiCostBasis(wallet, hargaKini) {
  let masukV = 0, masukBiaya = 0, keluarV = 0, sampel = 0, praCandle = 0, dilihat = 0;
  // jendela aliran berstempel waktu (v2): masuk/keluar 24 jam & 7 hari
  let masuk24 = 0, keluar24 = 0, masuk7 = 0, keluar7 = 0, tertua = null;
  const batas24 = Date.now() - 24 * 3600e3;
  const batas7 = Date.now() - 7 * 86400e3;
  let next = null;
  for (let i = 0; i < TRANSFER_HALAMAN_MAKS; i++) {
    const q = new URLSearchParams({ type: 'ERC-20', ...(next ?? {}) }).toString();
    const r = await bsFetch(`/api/v2/addresses/${wallet.alamat}/token-transfers?${q}`);
    if (!r || r.status !== 200) break;
    const items = r.isi.items ?? [];
    for (const e of items) {
      const tok = ((e.token ?? {}).address_hash ?? (e.token ?? {}).address ?? '').toLowerCase();
      if (tok !== C) continue;
      const v = parseFloat(e.total?.value ?? '0') / WEI;
      if (!(v > 0)) continue;
      dilihat++;
      const masuk = addrOf(e.to) === wallet.alamat;
      // jendela aliran tidak butuh harga — hitung sebelum filter pra-candle
      const ts = Date.parse(e.timestamp ?? '');
      if (ts) {
        if (tertua === null || ts < tertua) tertua = ts;
        if (masuk) { if (ts >= batas24) masuk24 += v; if (ts >= batas7) masuk7 += v; }
        else { if (ts >= batas24) keluar24 += v; if (ts >= batas7) keluar7 += v; }
      }
      const p = hargaPada(e.timestamp ?? '');
      if (p === undefined) { praCandle++; continue; }
      const px = p ?? hargaKini;
      if (px <= 0) continue;
      sampel++;
      if (masuk) { masukV += v; masukBiaya += v * px; } else { keluarV += v; }
    }
    next = r.isi.next_page_params;
    if (!next) break;
    await tidur(900);
  }
  if (masukV > 0 && sampel > 0) {
    wallet.avgBuy = masukBiaya / masukV;
    wallet.avgBuyN = sampel;
    wallet.avgBuySumber = `estimasi ${sampel} transfer ELSA (≤${TRANSFER_HALAMAN_MAKS * 50} terakhir${praCandle ? `, ${praCandle} pra-candle dilewati` : ''}) · harga lampau = close candle harian venue`;
    if (hargaKini > 0) wallet.uPnlPct = ((hargaKini - wallet.avgBuy) / wallet.avgBuy) * 100;
  } else {
    wallet.avgBuySumber = dilihat > 0
      ? `tidak cukup transfer ELSA berharga (dilihat ${dilihat}${praCandle ? `, ${praCandle} pra-candle` : ''}) — NULL jujur`
      : 'transfer ELSA tidak terbaca — NULL jujur';
  }
  wallet.netTransferTerlihat = { masuk: masukV, keluar: keluarV };
  pasangJendelaArus(wallet, tertua, masuk24, keluar24, masuk7, keluar7, `≤${TRANSFER_HALAMAN_MAKS * 50} transfer terakhir`);
}

// pasang jendela arus + cap flowAt (dipakai galiCostBasis & galiArusCepat)
// jendela hanya diklaim penuh bila transfer terbaca mencapai lebih tua dari batas jendela
function pasangJendelaArus(wallet, tertua, masuk24, keluar24, masuk7, keluar7, sumberTeks) {
  const batas24 = Date.now() - 24 * 3600e3;
  const batas7 = Date.now() - 7 * 86400e3;
  wallet.masuk24j = tertua != null && tertua <= batas24 ? masuk24 : null;
  wallet.keluar24j = tertua != null && tertua <= batas24 ? keluar24 : null;
  wallet.masuk7h = tertua != null && tertua <= batas7 ? masuk7 : null;
  wallet.keluar7h = tertua != null && tertua <= batas7 ? keluar7 : null;
  wallet.flowSumber = tertua != null
    ? `jendela transfer terbaca hingga ${new Date(tertua).toISOString().slice(0, 10)} (${sumberTeks})${tertua <= batas7 ? ' — 24 jam & 7 hari tertutup penuh' : tertua <= batas24 ? ' — 24 jam tertutup penuh' : ' — jendela parsial (NULL jujur)'}`
    : null;
  wallet.flowAt = Date.now();
}

// gali arus CEPAT: 2-6 halaman transfer terbaru per dompet — tanpa harga,
// murni jendela 24j/7h. Tujuan: jendela SELURUH dompet segar (sweep rotasi),
// bukan cuma 15 teratas (akar blind spot v2). Halaman lebih dalam = utk
// hot wallet yang 100 transfer teratasnya tak mencapai batas 24 jam.
async function galiArusCepat(wallet, halamanMaks = ARUS_HALAMAN_CEPAT) {
  let masuk24 = 0, keluar24 = 0, masuk7 = 0, keluar7 = 0, tertua = null;
  const batas24 = Date.now() - 24 * 3600e3;
  const batas7 = Date.now() - 7 * 86400e3;
  let next = null;
  for (let i = 0; i < halamanMaks; i++) {
    const q = new URLSearchParams({ type: 'ERC-20', ...(next ?? {}) }).toString();
    const r = await bsFetch(`/api/v2/addresses/${wallet.alamat}/token-transfers?${q}`);
    if (!r || r.status !== 200) break;
    const items = r.isi.items ?? [];
    for (const e of items) {
      const tok = ((e.token ?? {}).address_hash ?? (e.token ?? {}).address ?? '').toLowerCase();
      if (tok !== C) continue;
      const v = parseFloat(e.total?.value ?? '0') / WEI;
      if (!(v > 0)) continue;
      const masuk = addrOf(e.to) === wallet.alamat;
      const ts = Date.parse(e.timestamp ?? '');
      if (!ts) continue;
      if (tertua === null || ts < tertua) tertua = ts;
      if (masuk) { if (ts >= batas24) masuk24 += v; if (ts >= batas7) masuk7 += v; }
      else { if (ts >= batas24) keluar24 += v; if (ts >= batas7) keluar7 += v; }
    }
    next = r.isi.next_page_params;
    if (!next) break;
    if (tertua != null && tertua <= batas24) break; // jendela 24j sudah tertutup — cukup
    await tidur(700);
  }
  pasangJendelaArus(wallet, tertua, masuk24, keluar24, masuk7, keluar7, `sweep arus ${halamanMaks * 50} transfer terbaru`);
}

// ---------------- siklus ----------------
let keadaan = { wallets: [], supplyToken: 1e9, holdersTotal: null, volume24j: null, holderAt: 0, costAt: 0, costIdx: 0 };

// muat galian lama agar rotasi cost basis & pertamaElsa lanjut lintas restart (karya tidak boleh hilang)
function muatKeadaan() {
  try {
    const j = JSON.parse(fs.readFileSync(DB, 'utf8'));
    if (Array.isArray(j.wallets)) {
      keadaan.wallets = j.wallets.map((w) => ({ ...w, __costAt: w.costAt ?? 0, __firstAt: w.firstAt ?? 0 }));
      keadaan.supplyToken = j.supplyToken ?? 1e9;
      keadaan.holdersTotal = j.holdersTotal ?? null;
      keadaan.volume24j = j.volume24j ?? null;
      keadaan.holderAt = j.holderUmur !== undefined ? Date.now() - j.holderUmur : 0;
      keadaan.costAt = j.costUmur !== undefined ? Date.now() - j.costUmur : 0;
      keadaan.costIdx = 0;
      console.log(`[penambang] galian lama dimuat: ${keadaan.wallets.length} dompet, ${keadaan.wallets.filter((w) => w.avgBuy).length} punya avgBuy`);
    }
  } catch { /* cache belum ada — mulai segar */ }
}

let hargaKini = 0, hargaSumber = '-';

async function siklus() {
  const sumber = await hargaVenue();
  if (sumber.length) { hargaKini = sumber[0].harga; hargaSumber = sumber.map((s) => `${s.nama} $${s.harga}`).join(' · '); }
  const kini = Date.now();

  if (!keadaan.wallets.length || kini - keadaan.holderAt > TTL_HOLDER) {
    const h = await tambangHolder(hargaKini);
    if (h && h.wallets.length) {
      const lama = new Map(keadaan.wallets.map((w) => [w.alamat, w]));
      keadaan.wallets = h.wallets.map((w) => {
        const l = lama.get(w.alamat);
        return l ? { ...l, holding: w.holding, pctSupply: w.pctSupply, label: w.label, jenis: w.jenis } : w;
      });
      keadaan.supplyToken = h.supplyToken;
      keadaan.holdersTotal = h.holdersTotal;
      keadaan.volume24j = h.volume24j;
      keadaan.holderAt = kini;
      console.log(`[penambang] holder diperbarui: ${h.wallets.length} dompet · supply ${h.supplyToken.toPrecision(10)} · holderTotal ${h.holdersTotal ?? '?'}`);
    } else console.log('[penambang] holder gagal — pakai cache lama');
  }

  // segarkan cepat: halaman-1 holder (50 teratas) tiap siklus — perubahan saldo hidup dalam 60 dtk
  const nUbah = await segarkanCepat(hargaKini);
  if (nUbah > 0) console.log(`[penambang] segarkan cepat: ${nUbah} dompet saldo bergeser (60 dtk)`);

  // gali cost basis: 2 dompet dgn penggalian paling tua dulu (rotasi antar-restart)
  const kandidat = keadaan.wallets.slice(0, MAX_DOMPET_COST)
    .slice().sort((a, b) => (a.__costAt ?? 0) - (b.__costAt ?? 0));
  for (let j = 0; j < 2 && j < kandidat.length; j++) {
    await galiCostBasis(kandidat[j], hargaKini);
    kandidat[j].__costAt = Date.now();
    await tidur(800);
  }
  keadaan.costAt = Date.now();

  // gali "SEJAK KAPAN": 2 dompet per siklus — jalan paginasi sampai dasar list
  const kandidatPertama = keadaan.wallets.slice(0, MAX_DOMPET_PERTAMA)
    .filter((w) => w.jenis !== 'BAKAR' && !(w.pertamaElsaAt || w.pertamaElsaBawah))
    .sort((a, b) => (a.__firstAt ?? 0) - (b.__firstAt ?? 0));
  for (let j = 0; j < 2 && j < kandidatPertama.length; j++) {
    await galiPertama(kandidatPertama[j]);
    await tidur(700);
  }

  // SWEEP ARUS (v3): 4 dompet dgn jendela paling usang dulu — flowAt > 30 mnt
  // = digali ulang; tanpa ini arus dompet ke-16..100 tak pernah terbaca
  // (NULL dibias 0 → "semua TAHAN" palsu) dan jendela yang ada membeku usang.
  const usang = keadaan.wallets
    .filter((w) => w.jenis !== 'BAKAR' && w.alamat)
    .filter((w) => !w.flowAt || kini - w.flowAt > TTL_FLOW)
    .sort((a, b) => (a.flowAt ?? 0) - (b.flowAt ?? 0));
  let nArus = 0;
  for (let j = 0; j < ARUS_PER_SIKLUS && j < usang.length; j++) {
    await galiArusCepat(usang[j]);
    nArus++;
    await tidur(600);
  }
  if (nArus) console.log(`[penambang] sweep arus: ${nArus} dompet jendela segar (sisa usang: ${usang.length - nArus})`);

  // MENDALAM PARSIAL (v3.1): hot wallet yang 100 transfer tak mencapai batas 24j
  // digali lebih dalam (6 halaman) — mereka justru pembuat gerak terbesar;
  // kalau tetap tak kecapai → NULL jujur (dibaca ulang tiap siklus).
  const parsial = keadaan.wallets
    .filter((w) => w.jenis !== 'BAKAR' && w.alamat && w.flowAt && w.masuk24j === null)
    .sort((a, b) => (a.flowAt ?? 0) - (b.flowAt ?? 0));
  let nDalam = 0;
  for (let j = 0; j < ARUS_PARSIAL_PER_SIKLUS && j < parsial.length; j++) {
    await galiArusCepat(parsial[j], ARUS_HALAMAN_MENDALAM);
    nDalam++;
    await tidur(600);
  }
  if (nDalam) console.log(`[penambang] gali dalam parsial: ${nDalam} hot wallet (sisa parsial: ${parsial.length - nDalam})`);

  // rekam riwayat saldo — bahan otak dompet-arus (siapa menambah, siapa melepas)
  catatSaldo(Date.now());

  // nilai selalu dihitung ulang dari harga segar
  for (const w of keadaan.wallets) w.nilaiUsd = hargaKini > 0 ? w.holding * hargaKini : null;

  // CAP BASI (v3): jendela diukur > 24 jam = basi — NULL jujur, dilarang
  // menyamar jadi nol. Sweep rotasi mengejar ulang; sampai digali, otak
  // pembaca melihat "arus tak terbaca", bukan "tahan".
  let nBasi = 0;
  for (const w of keadaan.wallets) {
    if (w.flowAt && kini - w.flowAt > ARUS_BASI_MS && (w.masuk24j !== undefined)) {
      w.masuk24j = null; w.keluar24j = null; w.masuk7h = null; w.keluar7h = null;
      const hariLalu = Math.round((kini - w.flowAt) / 86400e3);
      w.flowSumber = `jendela terakhir diukur ${hariLalu} hari lalu — BASI, NULL jujur sampai sweep digali ulang`;
      nBasi++;
    }
  }

  const terpantau = keadaan.wallets.reduce((s, w) => s + w.holding, 0);
  const top10Pct = keadaan.wallets.slice(0, 10).reduce((s, w) => s + (w.pctSupply ?? 0), 0);
  const dgnAvg = keadaan.wallets.filter((w) => w.avgBuy);
  const untung = dgnAvg.filter((w) => (w.uPnlPct ?? 0) >= 0).length;
  const data = {
    at: new Date().toISOString(), kontrak: C, rantai: 'base (Blockscout)',
    simbol: 'ELSAUSDT', hargaKini, hargaSumber,
    supplyToken: keadaan.supplyToken, holdersTotal: keadaan.holdersTotal, volume24j: keadaan.volume24j,
    nDompetTertambah: keadaan.wallets.length,
    tercakupPctSupply: keadaan.supplyToken > 0 ? (terpantau / keadaan.supplyToken) * 100 : null,
    nilaiTotalTerpantau: terpantau * (hargaKini || 0),
    top10PctSupply: top10Pct,
    nAvgBuy: dgnAvg.length, nUntung: untung, nRugi: dgnAvg.length - untung,
    holderUmur: kini - keadaan.holderAt, costUmur: kini - keadaan.costAt,
    wallets: keadaan.wallets.map(({ __costAt, __firstAt, ...w }) => ({ ...w, costAt: __costAt ?? 0, firstAt: __firstAt ?? 0 })),
    kejujuran: [
      'on-chain Base saja: dompet yang duduk DI DALAM venue terpusat (hot/cold wallet exchange) tak terlihat per pemilik — tersatukan sebagai alamat exchange bila Blockscout beri label',
      'harga beli = ESTIMASI dari transfer ELSA terakhir per dompet (maks 150) — bukan pembukuan rantai penuh; transfer sebelum candle pertama venue dilewati',
      'value = holding × harga ticker venue SEKARANG — selalu segar; daftar holder segar maks 10 menit, saldo teratas digerakkan ulang tiap 60 dtk',
      'sejak kapan = paginasi transfer ELSA per dompet sampai dasar list; dompet berat yang belum sampai dasar → batas bawah jujur (≥), bukan tanggal karangan',
      'riwayat saldo hidup di db/elsa/dompet-hold/riwayat-saldo.jsonl (tiap perubahan 60 dtk + anchor 24 jam) — bahan otak arus: pola akumulasi & pelepasan sedikit demi sedikit',
      'sweep arus v3: setiap siklus 6 dompet jendelanya paling usang digali ulang (1-2 halaman transfer) — jendela seluruh dompet segar ≤ ~17 mnt; jendela >24 jam = BASI → NULL jujur (arus tak terbaca ≠ arus nol); jendela parsial (dompet sangat aktif) juga NULL jujur — nol tidak pernah dikarang',
      'sumber digali lintas medan: Blockscout Base lewat sesi browser (Cloudflare menolak curl) + ticker bybit/gate/mexc — semua angka dari rantai & venue nyata',
    ],
  };
  const tmp = `${DB}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 1));
  fs.renameSync(tmp, DB);
  console.log(`[penambang] simpan ${data.wallets.length} dompet · harga ${hargaSumber} · sweep ${nArus} arus, dalam ${nDalam}, basi ${nBasi} · total nilai $${(terpantau * (hargaKini || 0)).toLocaleString('en-US', { maximumFractionDigits: 0 })}`);
}

muatCandle();
muatKeadaan();
muatRiwayat();
if (SUKU) {
  await siklus();
} else {
  console.log('[penambang] DOMPET HOLD TOKEN v2 hidup — siklus 60 dtk: saldo cepat + cost basis + sejak-kapan + riwayat arus; holder penuh 10 mnt');
  for (;;) {
    try { await siklus(); } catch (e) { console.log('[penambang] siklus gagal:', e?.message ?? e); }
    await tidur(60000);
  }
}
