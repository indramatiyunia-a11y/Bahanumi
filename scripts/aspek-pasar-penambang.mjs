// ============================================================
// MICAPROFITA-ELSA · PENAMBANG ASPEK PASAR (aspek-pasar-penambang-v1)
// Tugas (siklus 10 menit, senyap):
//  1. CoinGecko /coins/elsa → db/elsa/aspek-pasar/rank.json
//     (rank, harga, mcap, fdv, sirkulasi, vol24j — FAKTA live)
//  2. rank-track.jsonl — jejak rank per perubahan (maks 500 baris)
//  3. tickers → db/elsa/aspek-pasar/exchange-live.json
//     (daftar venue nyata: CEX/DEX + pasangan + volume + harga)
//  4. exchange-events.jsonl — venue MUNCUL/HILANG vs snapshot lalu
//     = detektor LISTING BARU & DELISTING otomatis (bukan karangan)
// TANPA kunci API berbayar; CoinGecko publik; gagal = diam & coba lagi.
// ============================================================
const ROOT = '/home/z/my-project';
const DIR = `${ROOT}/db/elsa/aspek-pasar`;
const F_RANK = `${DIR}/rank.json`;
const F_RANK_TRACK = `${DIR}/rank-track.jsonl`;
const F_EXCHANGE = `${DIR}/exchange-live.json`;
const F_EXCHANGE_EVENT = `${DIR}/exchange-events.jsonl`;
const URL_CG = 'https://api.coingecko.com/api/v3/coins/elsa?localization=false&tickers=true&market_data=true&community_data=false&developer_data=false';
const SIKLUS_MS = 10 * 60 * 1000;
const MAKS_BARIS = 500;

import fs from 'node:fs';

const jenisVenue = (m) => {
  const n = (m || '').toLowerCase();
  if (/swap|matcha|fluxion|uniswap|pancake|curve|balancer|aerodrome/.test(n)) return 'DEX';
  return 'CEX';
};

const bacaBaris = (f) => {
  try {
    const isi = fs.readFileSync(f, 'utf8').trim();
    if (!isi) return [];
    return isi.split('\n').map((l) => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
  } catch { return []; }
};
const tulisBaris = (f, arr) => {
  const tmp = `${f}.tmp`;
  fs.writeFileSync(tmp, arr.slice(-MAKS_BARIS).map((x) => JSON.stringify(x)).join('\n') + '\n');
  fs.renameSync(tmp, f);
};

async function siklus() {
  const r = await fetch(URL_CG, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`CG HTTP ${r.status}`);
  const j = await r.json();
  const md = j.market_data || {};
  const harga = md.current_price?.usd ?? null;
  const rank = j.market_cap_rank ?? null;

  // 1+2 — rank & jejak
  fs.mkdirSync(DIR, { recursive: true });
  const rankBaru = {
    at: new Date().toISOString(), rank, harga,
    mcap: md.market_cap?.usd ?? null, fdv: md.fully_diluted_valuation?.usd ?? null,
    circ: md.circulating_supply ?? null, total: md.total_supply ?? null, vol24j: md.total_volume?.usd ?? null,
    ath: md.ath?.usd ?? null, athDate: md.ath_date?.usd ?? null, atl: md.atl?.usd ?? null, atlDate: md.atl_date?.usd ?? null,
    sumber: 'api.coingecko.com/api/v3/coins/elsa',
  };
  const rankLama = fs.existsSync(F_RANK) ? JSON.parse(fs.readFileSync(F_RANK, 'utf8')) : null;
  fs.writeFileSync(`${F_RANK}.tmp`, JSON.stringify(rankBaru));
  fs.renameSync(`${F_RANK}.tmp`, F_RANK);

  const jejak = bacaBaris(F_RANK_TRACK);
  const hariIni = new Date().toISOString().slice(0, 10);
  const rankBedah = rankLama ? rankLama.rank !== rank : true;
  const jejakTerakhir = jejak[jejak.length - 1];
  if (rankBedah || !jejakTerakhir || jejakTerakhir.at.slice(0, 10) !== hariIni) {
    jejak.push({ at: new Date().toISOString(), rank });
    tulisBaris(F_RANK_TRACK, jejak);
  }

  // 3 — exchange live dari tickers resmi
  const venues = [];
  const lihat = new Set();
  for (const t of j.tickers || []) {
    const m = t.market || {};
    const nama = m.name;
    if (!nama || lihat.has(nama)) continue;
    lihat.add(nama);
    venues.push({
      nama, jenis: jenisVenue(nama),
      pasangan: `${(t.base || '').slice(0, 16)}/${(t.target || '').slice(0, 12)}`,
      volUsd: t.converted_volume?.usd ?? null,
      harga: t.last ?? null,
      trust: t.trust_score ?? null,
    });
  }
  const exBaru = { at: new Date().toISOString(), sumber: 'coingecko tickers (pasar nyata)', venues };
  const exLama = fs.existsSync(F_EXCHANGE) ? JSON.parse(fs.readFileSync(F_EXCHANGE, 'utf8')) : null;
  fs.writeFileSync(`${F_EXCHANGE}.tmp`, JSON.stringify(exBaru));
  fs.renameSync(`${F_EXCHANGE}.tmp`, F_EXCHANGE);

  // 4 — kejadian MUNCUL/HILANG (detektor listing/delisting)
  if (exLama && Array.isArray(exLama.venues)) {
    const setLama = new Set(exLama.venues.map((v) => v.nama));
    const setBaru = new Set(venues.map((v) => v.nama));
    const kejadian = bacaBaris(F_EXCHANGE_EVENT);
    const tambah = [];
    for (const v of venues) if (!setLama.has(v.nama)) tambah.push({ at: new Date().toISOString(), tipe: 'MUNCUL', nama: v.nama, jenis: v.jenis });
    for (const v of exLama.venues) if (!setBaru.has(v.nama)) tambah.push({ at: new Date().toISOString(), tipe: 'HILANG', nama: v.nama, jenis: v.jenis });
    if (tambah.length) {
      tulisBaris(F_EXCHANGE_EVENT, [...kejadian, ...tambah]);
      console.log(`[aspek] kejadian venue: ${tambah.map((k) => `${k.tipe} ${k.nama}`).join(', ')}`);
    }
  }
  console.log(`[aspek] rank #${rank} · ${venues.length} venue (CEX ${venues.filter((v) => v.jenis === 'CEX').length}/DEX ${venues.filter((v) => v.jenis === 'DEX').length}) · harga $${harga}`);
}

const putar = async () => {
  while (true) {
    let sukses = false;
    for (let coba = 0; coba < 4 && !sukses; coba++) {
      try {
        await siklus();
        sukses = true;
      } catch (e) {
        const pesan = e?.message ?? String(e);
        console.log('[aspek] siklus gagal:', pesan);
        if (/429|rate/i.test(pesan)) {
          // rate limit — mundur 70 dtk (maks 3 coba ekstra), jangan paksa
          await new Promise((res) => setTimeout(res, 70000));
        } else {
          break;
        }
      }
    }
    // 5 — denyut LMCF (infrastruktur baru Peta Parabolik, V319): memori siklus
    //     + ledger prediksi diadili harga tetap hidup WALAU tanpa pengunjung UI.
    //     Dilarang menghitung ganda: LMCF membaca file penambang, tidak menambang ulang.
    try {
      const r = await fetch('http://127.0.0.1:3000/api/elsa/lmcf', { signal: AbortSignal.timeout(60000) });
      console.log(`[aspek] lmcf denyut: HTTP ${r.status}`);
    } catch (e) {
      console.log('[aspek] lmcf denyut gagal (server padam?):', e?.message ?? e);
    }
    await new Promise((res) => setTimeout(res, sukses ? SIKLUS_MS : 120000));
  }
};
putar();
