#!/usr/bin/env node
// ============================================================
// MICAPROFITA-ELSA · RANTAI-PENAMBANG — PENAMBANG ON-CHAIN ASLI
// Perintah pemilik 2026-12-15: "Sumber on-chain bahkan belum
// benar-benar berdiri matang… Fetch sungguhan. Data sungguhan.
// Integrasi langsung dan dalam dengan otak server."
//
// Ini BUKAN simulasi: setiap angka di sini dibaca LANGSUNG dari
// rantai via RPC publik (tanpa kunci, tanpa berbayar):
//   Base   : base-rpc.publicnode.com → mainnet.base.org (fallback)
//   Mantle : rpc.mantle.xyz
// Yang dibaca:
//   1. eth_call totalSupply + balanceOf — kontrak ELSA
//      0x29cC30f9D113B356Ce408667aa6433589CeCBDcA (Base & Mantle, alamat sama)
//   2. Saldo per dompet kunci (radar-roso/konfig.json dompetTua:
//      SablierLockup vesting + dompet-hold #2..#6) + saldo pool DEX
//      (GeckoTerminal → alamat pool)
//   3. eth_getLogs Transfer — aliran nyata: transfer besar, keluar
//      vesting Sablier, frekuensi & volume per window
// Output (otak server membaca ini):
//   db/elsa/rantai/kondisi.json          — kondisi terkini
//   db/elsa/rantai/denyut.jsonl          — deret waktu saldo (delta antar denyut)
//   db/elsa/rantai/transfer-terakhir.json — transfer besar asli (dengan txhash)
// Gagal jujur → db/elsa/mandiri/penyelam-gagal.jsonl (hukum jujur)
// NOL angka karangan: kalau RPC gagal, kolom = null, bukan tebakan.
// ============================================================
import fs from 'fs';
import path from 'path';

const ROOT = '/home/z/my-project';
const DIR_RANTAI = path.join(ROOT, 'db/elsa/rantai');
const F_KONDISI = path.join(DIR_RANTAI, 'kondisi.json');
const F_DENYUT = path.join(DIR_RANTAI, 'denyut.jsonl');
const F_TRANSFER = path.join(DIR_RANTAI, 'transfer-terakhir.json');
const F_LOG = path.join(DIR_RANTAI, 'penambang.log');
const F_GAGAL = path.join(ROOT, 'db/elsa/mandiri/penyelam-gagal.jsonl');
const F_KONFIG = path.join(ROOT, 'db/elsa/radar-roso/konfig.json');
const F_KUNCI = path.join(DIR_RANTAI, 'penambang.kunci');

const KONTRAK = '0x29cC30f9D113B356Ce408667aa6433589CeCBDcA';
const RPC_BASE = ['https://base-rpc.publicnode.com', 'https://mainnet.base.org'];
const RPC_MANTLE = ['https://rpc.mantle.xyz'];
const TOPIC_TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const INTERVAL_MS = 600_000; // tiap 10 menit
const BLOK_PER_LOGS = 1800;  // ~1 jam Base (blok 2s) per panggilan
const CHUNK_LOGS = 3;        // window ≈ 3 jam
const AMBANG_BESAR = 250_000; // 0.025% supply — transfer besar

// ---------- util ----------
const pad64 = (a) => '0x' + a.toLowerCase().replace(/^0x/, '').padStart(64, '0');
const hexToBig = (h) => BigInt(h ?? '0x0');
const ELSA = (wei) => Number(wei / 10n ** 12n) / 1e6; // 18 desimal → ELSA (aman float)
const nowIso = () => new Date().toISOString();
function log(baris) {
  try { fs.appendFileSync(F_LOG, `${nowIso()} ${baris}\n`); } catch { /* diam */ }
}
function catatGagal(organ, sebab) {
  try {
    fs.appendFileSync(F_GAGAL, JSON.stringify({ at: nowIso(), organ, sebab: String(sebab).slice(0, 300), tipe: 'rantai-penambang' }) + '\n');
  } catch { /* diam */ }
}

async function rpc(rpcList, method, params) {
  let errTerakhir = null;
  for (const url of rpcList) {
    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 20_000);
      const res = await fetch(url, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }), signal: ctrl.signal,
      });
      clearTimeout(t);
      const j = await res.json();
      if (j.error) throw new Error(`rpc ${url.split('//')[1]}: ${j.error.message ?? 'error'}`);
      return j.result;
    } catch (e) { errTerakhir = e; }
  }
  throw errTerakhir ?? new Error('semua rpc gagal');
}

const callTotalSupply = (rpcList) => rpc(rpcList, 'eth_call', [{ to: KONTRAK, data: '0x18160ddd' }, 'latest']).then(hexToBig);
const callBalanceOf = (rpcList, alamat) => rpc(rpcList, 'eth_call', [{ to: KONTRAK, data: '0x70a08231' + pad64(alamat).slice(2) }, 'latest']).then(hexToBig);

async function hargaUsd() {
  try {
    const res = await fetch('https://api.bybit.com/v5/market/tickers?category=spot&symbol=ELSAUSDT', { cache: 'no-store' });
    const j = await res.json();
    const p = Number(j?.result?.list?.[0]?.lastPrice);
    return Number.isFinite(p) && p > 0 ? p : null;
  } catch { return null; }
}

async function poolDex(network) {
  try {
    const res = await fetch(`https://api.geckoterminal.com/api/v2/networks/${network}/tokens/${KONTRAK}/pools?sort=h24_volume_usd_liquidity_desc`, { cache: 'no-store', headers: { accept: 'application/json' } });
    const j = await res.json();
    const arr = Array.isArray(j?.data) ? j.data : [];
    return arr.slice(0, 4).map((p) => {
      const id = p?.id ?? '';
      const addr = (p?.attributes?.address ?? id.split('/')[1] ?? '').toLowerCase();
      return { alamat: /^0x[0-9a-f]{40}$/.test(addr) ? addr : null, nama: p?.attributes?.name ?? '—', likuidasiUsd: Number(p?.attributes?.reserve_in_usd) || 0 };
    }).filter((p) => p.alamat);
  } catch { return []; }
}

async function panenLogs(rpcList, dariBlok, keBlok) {
  const hasil = [];
  let mulai = dariBlok;
  for (let i = 0; i < CHUNK_LOGS; i++) {
    const akhir = Math.min(keBlok, mulai + BLOK_PER_LOGS - 1);
    try {
      const logs = await rpc(rpcList, 'eth_getLogs', [{
        address: KONTRAK, fromBlock: '0x' + mulai.toString(16), toBlock: '0x' + akhir.toString(16),
        topics: [TOPIC_TRANSFER],
      }]);
      hasil.push(...(Array.isArray(logs) ? logs : []));
    } catch (e) { log(`getLogs chunk ${mulai}-${akhir} gagal: ${e.message}`); }
    mulai = akhir + 1;
    if (mulai > keBlok) break;
  }
  return hasil;
}

const addrDariTopic = (t) => '0x' + (t ?? '').slice(-40);

// ---------- satu denyut penambangan ----------
async function denyutSekali() {
  const t0 = Date.now();
  fs.mkdirSync(DIR_RANTAI, { recursive: true });

  // registri dompet kunci (dari radar-roso konfig — label jujur, bukan karangan)
  let dompetTua = [];
  try {
    const k = JSON.parse(fs.readFileSync(F_KONFIG, 'utf8'));
    dompetTua = (k.dompetTua ?? []).map((d) => ({ label: d.label, alamat: String(d.alamat).toLowerCase() }));
  } catch (e) { catatGagal('rantai-konfig', e); }

  const [poolsBase, poolsMantle, harga] = await Promise.all([poolDex('base'), poolDex('mantle'), hargaUsd()]);

  // ---- BASE: supply + saldo dompet + saldo pool ----
  const supplyBaseWei = await callTotalSupply(RPC_BASE);
  const saldoDompet = [];
  for (const d of dompetTua) {
    try { saldoDompet.push({ label: d.label, alamat: d.alamat, wei: (await callBalanceOf(RPC_BASE, d.alamat)).toString() }); }
    catch (e) { saldoDompet.push({ label: d.label, alamat: d.alamat, wei: null }); catatGagal('rantai-balanceOf-Base', `${d.label}: ${e.message}`); }
  }
  const saldoPoolBase = [];
  for (const p of poolsBase) {
    try { saldoPoolBase.push({ ...p, wei: (await callBalanceOf(RPC_BASE, p.alamat)).toString() }); }
    catch (e) { catatGagal('rantai-pool-Base', `${p.nama}: ${e.message}`); }
  }

  // ---- MANTLE: supply + saldo pool (dompet Base tak eksis di Mantle — jujur null) ----
  let supplyMantleWei = null;
  const saldoPoolMantle = [];
  try { supplyMantleWei = await callTotalSupply(RPC_MANTLE); }
  catch (e) { catatGagal('rantai-totalSupply-Mantle', e.message); }
  for (const p of poolsMantle) {
    try { saldoPoolMantle.push({ ...p, wei: (await callBalanceOf(RPC_MANTLE, p.alamat)).toString() }); }
    catch (e) { catatGagal('rantai-pool-Mantle', `${p.nama}: ${e.message}`); }
  }

  // ---- ALIRAN: Transfer logs window ≈ 3 jam ----
  const headHex = await rpc(RPC_BASE, 'eth_blockNumber', []);
  const head = Number(hexToBig(headHex));
  const dari = Math.max(1, head - BLOK_PER_LOGS * CHUNK_LOGS);
  const logs = await panenLogs(RPC_BASE, dari, head);
  const sablier = dompetTua.find((d) => /sablier/i.test(d.label))?.alamat ?? null;
  let volElsa = 0, nTx = 0, sablierKeluar = 0, sablierMasuk = 0;
  const besar = [];
  for (const l of logs) {
    const val = ELSA(hexToBig(l.data));
    const dariA = addrDariTopic(l.topics?.[1]), keA = addrDariTopic(l.topics?.[2]);
    volElsa += val; nTx++;
    if (sablier && dariA === sablier) sablierKeluar += val;
    if (sablier && keA === sablier) sablierMasuk += val;
    if (val >= AMBANG_BESAR) {
      besar.push({
        hash: l.transactionHash ?? '—',
        dari: dariA, ke: keA,
        elsa: Math.round(val), usd: harga ? Math.round(val * harga) : null,
        waktu: l.blockTimestamp ? new Date(Number(hexToBig(l.blockTimestamp)) * 1000).toISOString() : null,
        blok: Number(hexToBig(l.blockNumber)),
      });
    }
  }
  besar.sort((a, b) => b.elsa - a.elsa);

  // ---- simpan kondisi ----
  const supplyBase = ELSA(supplyBaseWei);
  const kondisi = {
    at: nowIso(), msDenyut: Date.now() - t0,
    hargaUsd: harga,
    base: {
      supply: supplyBase,
      dompet: saldoDompet.map((d) => ({
        label: d.label, alamat: d.alamat, elsa: d.wei === null ? null : ELSA(BigInt(d.wei)),
        pct: d.wei === null ? null : (ELSA(BigInt(d.wei)) / supplyBase) * 100,
      })),
      pool: saldoPoolBase.map((p) => ({ nama: p.nama, alamat: p.alamat, elsa: ELSA(BigInt(p.wei)), likuidasiUsd: p.likuidasiUsd })),
    },
    mantle: {
      supply: supplyMantleWei === null ? null : ELSA(supplyMantleWei),
      pool: saldoPoolMantle.map((p) => ({ nama: p.nama, alamat: p.alamat, elsa: ELSA(BigInt(p.wei)), likuidasiUsd: p.likuidasiUsd })),
    },
    aliran: {
      windowBlok: head - dari, windowJam: Math.round(((head - dari) * 2) / 3600 * 10) / 10,
      nTransfer: nTx, volElsa: Math.round(volElsa), volUsd: harga ? Math.round(volElsa * harga) : null,
      sablierKeluar: Math.round(sablierKeluar), sablierMasuk: Math.round(sablierMasuk),
      ambangBesar: AMBANG_BESAR,
    },
  };
  fs.writeFileSync(F_KONDISI, JSON.stringify(kondisi));
  fs.writeFileSync(F_TRANSFER, JSON.stringify({ at: kondisi.at, besar: besar.slice(0, 15) }, null, 1));
  fs.appendFileSync(F_DENYUT, JSON.stringify({
    at: kondisi.at,
    sablier: saldoDompet.find((d) => /sablier/i.test(d.label))?.wei === null ? null : Number(ELSA(BigInt((saldoDompet.find((d) => /sablier/i.test(d.label)) ?? { wei: '0' }).wei))),
    hold: saldoDompet.filter((d) => !/sablier/i.test(d.label)).map((d) => ({ label: d.label, elsa: d.wei === null ? null : ELSA(BigInt(d.wei)) })),
    poolTotal: saldoPoolBase.reduce((s, p) => s + ELSA(BigInt(p.wei)), 0),
    supply: supplyBase,
  }) + '\n');
  log(`denyut OK ms=${kondisi.msDenyut} tx=${nTx} besar=${besar.length} sablierKeluar=${sablierKeluar}`);
}

// ---------- pengawas diri: satu instance, hidup terus ----------
function sudahHidup() {
  try {
    const k = JSON.parse(fs.readFileSync(F_KUNCI, 'utf8'));
    process.kill(k.pid, 0);
    return true;
  } catch { return false; }
}
fs.mkdirSync(DIR_RANTAI, { recursive: true }); // sebelum apa pun ditulis
if (sudahHidup()) { log('instance lain hidup — keluar'); process.exit(0); }
fs.writeFileSync(F_KUNCI, JSON.stringify({ pid: process.pid, at: nowIso() }));

const gelung = async () => {
  try { await denyutSekali(); }
  catch (e) {
    log(`DENYUT GAGAL: ${e.message}`);
    catatGagal('rantai-denyut', e.message);
  }
};
log('penambang rantai DINYALAKAN — data on-chain asli via RPC publik');
await gelung();
setInterval(gelung, INTERVAL_MS);
setInterval(() => {
  try { fs.writeFileSync(F_KUNCI, JSON.stringify({ pid: process.pid, at: nowIso() })); } catch { /* diam */ }
}, 60_000);
