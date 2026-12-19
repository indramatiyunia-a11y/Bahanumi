#!/usr/bin/env node
// ============================================================
// MICAPROFITA-ELSA · ORGAN 2: radar-roso-likuidasi (v4 MULTI-VENUE)
// Perintah pemilik 2026-12-18 (trace 1a287065bcf13d95):
//   "Nadi Likuidasi (F2) belum memiliki WebSocket likuidasi Bybit sebagai
//    sumber pembanding terhadap Gate.io ... Perluas cakupan sebanyak mungkin
//    ke berbagai exchange dan sumber data ... Jangan menunggu API key —
//    Cari alternatif secara mandiri. API publik. WebSocket tanpa autentik.
//    Endpoint alternatif. Penyedia data lain."
// Pendengar likuidasi per-order realtime, DUA PINTU tanpa auth:
//   WS1  Gate.io  futures.limit_liquidation   (sisi = PERKIRAAN dari mark)
//   WS2  Bybit    allLiquidation.{simbol}     (sisi = FAKTA venue: S=Buy → long dilikuidasi)
// Plus lensa ketiga yang mandiri: deret OI (Gate contract_stats 5m + Bybit
// ticker openInterestValue) — turun-jatuh OI mendadak = bakar massal tersiar
// INDIKASI meski per-order WS senyap.
// FAKTA probe 2026-12-18 (tanpa karangan):
//   Bybit  ELSAUSDT linear TRADING (allLiquidation publik)  → HIDUP
//   Bitget ELSAUSDT perp normal, TAPI liquidation REST 404 / tak ada kanalan
//          likuidasi publik → kontribusi F1 saja, bukan F2
//   OKX    ELSA-USDT-SWAP tak melisting (51001)             → tak ada pintu
//   HTX    kontrak tak ada (1014) + API likuidasi offline   → tak ada pintu
//   MEXC   contract API ditolak Akamai (Access Denied)      → tak ada pintu
//   BingX  ELSA-USDT hidup, tak sediakan stream likuidasi publik → F1 saja
//   CoinEx 503 saat probe                                   → tak ada pintu
// Siklus tulis 60s; WS hidup terus, sambung ulang dihitung jujur.
// Output: db/<koin>/radar-roso/likuidasi-nadi.json + pid-likuidasi
// Pemakaian: node scripts/radar-roso-likuidasi.mjs [KOIN]  (SUKU=1 → uji)
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import {
  bacaKonfig, seedKonfig, tulisAtom, dirKoin, tidur, ambilJson,
  hitungF2, pocDariCandle, angka, fmtUsd,
} from './radar-roso-lib.mjs';

// FOKUS SATU JALUR: koin yang dipelajari = ELSA (perintah pemilik 2026-12-02)
const KOIN = (process.argv[2] ?? 'ELSA').toUpperCase();
const DIR = dirKoin(KOIN);
const F_NADI = path.join(DIR, 'likuidasi-nadi.json');
const F_PID = path.join(DIR, 'pid-likuidasi');
const F_EPISODE = path.join(DIR, 'episode.json');
const F_LOCK = path.join(DIR, 'likuidasi.lock');
const TULIS_MS = 60_000;
const SUKU = process.env.SUKU === '1';

fs.mkdirSync(DIR, { recursive: true });
// singleton: lockfile + cek pid hidup — organ yang hidup tidak digandakan,
// lock usang (pid sudah mati) diambil alih. SUKU=1 = uji satu tulis: TIDAK
// memegang lock/pid (organ utama tetap hidup) — pola sama dengan organ 1
if (!SUKU) {
if (fs.existsSync(F_LOCK)) {
  try {
    const pidLama = Number(fs.readFileSync(F_LOCK, 'utf8').trim());
    if (pidLama && pidLama !== process.pid) {
      process.kill(pidLama, 0);
      console.log(`[likuidasi ${KOIN}] sudah hidup (pid ${pidLama}) — keluar tanpa menggandakan`);
      process.exit(0);
    }
  } catch { /* pid mati — lock usang, ambil alih */ }
  fs.rmSync(F_LOCK, { force: true });
}
try {
  fs.writeFileSync(F_LOCK, String(process.pid), { flag: 'wx' });
} catch {
  console.log(`[likuidasi ${KOIN}] kunci diambil proses lain — keluar`);
  process.exit(0);
}
}

const konfig = bacaKonfig(KOIN);
// simbol multi-venue v4 (perintah pemilik 2026-12-18): gabung seed + konfig di
// disk — konfig lama tanpa kunci baru tetap jalan (fallback seed), seperti organ 1
const S = { ...seedKonfig(KOIN).simbol, bybitFutures: `${KOIN}USDT`, ...konfig.simbol, bybitFutures: konfig.simbol?.bybitFutures ?? `${KOIN}USDT` };
if (!SUKU) fs.writeFileSync(F_PID, String(process.pid));
console.log(`[likuidasi ${KOIN}] organ 2 hidup pid=${process.pid} — pendengar WS MULTI-VENUE menyala (Gate + Bybit allLiquidation)${SUKU ? ' (MODE UJI SUKU — tanpa lock/pid)' : ''}`);

// ---------- keadaan (BAGIAN 10) ----------
const lahir = new Date().toISOString();
let sambungUlang = 0;          // total sambung ulang semua venue
let koneksi = 'PUTUS';         // agregat utk organ 1 (≥1 venue MENDENGAR = MENDENGAR)
let kejadian = [];             // ring: { t, sisi, harga, usd, venue, sumber, dasar }
let markCache = null;          // mark futures Gate utk menentukan sisi Gate (PERKIRAAN)
const wsGate = { ws: null, koneksi: 'PUTUS', pesanTotal: 0, kejadianKoin: 0, sambungUlang: 0, atTerakhir: null };
const wsBybit = { ws: null, koneksi: 'PUTUS', pesanTotal: 0, kejadianKoin: 0, sambungUlang: 0, atTerakhir: null };
// dedupe Bybit (snapshot ulang saat reconnect tidak boleh digandakan — fuel ganda = karangan)
const bybitSeen = new Map();
const oiRing = { gate: [], bybit: [] }; // deret {t, oiUsd} — lensa bakar massal

// episode persisten: naik saat arah target serok berbalik
function bacaEpisode() {
  try {
    const j = JSON.parse(fs.readFileSync(F_EPISODE, 'utf8'));
    return { nomor: j.episode ?? 1, arah: j.arah ?? null };
  } catch { return { nomor: 1, arah: null }; }
}
function simpanEpisode(ep) { tulisAtom(F_EPISODE, { ...ep, at: new Date().toISOString() }); }

// quanto multiplier kontrak Gate (FAKTA) supaya USD per kejadian terukur benar
async function ambilQuanto() {
  try {
    const { j } = await ambilJson(`https://api.gateio.ws/api/v4/futures/usdt/contracts/${S.gateFutures}`);
    return Number(j.quanto_multiplier ?? 1);
  } catch { return null; }
}
let quanto = await ambilQuanto();
console.log(`[likuidasi ${KOIN}] quanto_multiplier Gate = ${quanto ?? 'NULL (usd pakai size×price, PERKIRAAN)'}`);

// mark price Gate untuk menentukan sisi likuidasi Gate
async function segarkanMark() {
  try {
    const { j } = await ambilJson(`https://api.gateio.ws/api/v4/futures/usdt/tickers?contract=${S.gateFutures}`);
    markCache = Number(j[0]?.mark_price ?? j[0]?.last_price) || null;
  } catch { /* pakai mark lama */ }
}

function dorongKejadian(ev) {
  kejadian.unshift(ev);
  if (kejadian.length > 500) kejadian.length = 500;
}

// ---------- pendengar WS 1: Gate (sisi PERKIRAAN dari mark) ----------
function sambungGate() {
  try {
    wsGate.ws = new WebSocket('wss://fx-ws.gateio.ws/v4/ws/usdt');
    wsGate.ws.onopen = () => {
      wsGate.koneksi = 'MENDENGAR';
      wsGate.ws.send(JSON.stringify({ time: Math.floor(Date.now() / 1000), channel: 'futures.limit_liquidation', event: 'subscribe', payload: [S.gateFutures] }));
      wsGate.ws.send(JSON.stringify({ time: Math.floor(Date.now() / 1000), channel: 'futures.ping' }));
      console.log(`[likuidasi ${KOIN}] WS Gate MENDENGAR — channel futures.limit_liquidation (${S.gateFutures})`);
    };
    wsGate.ws.onmessage = (ev) => {
      wsGate.pesanTotal++; wsGate.atTerakhir = new Date().toISOString();
      let j;
      try { j = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data)); } catch { return; }
      if (j.channel !== 'futures.limit_liquidation') return;
      const rows = Array.isArray(j.result) ? j.result : j.result ? [j.result] : [];
      for (const r of rows) {
        if (r.contract !== S.gateFutures) continue;
        wsGate.kejadianKoin++;
        const harga = Number(r.price);
        const size = Number(r.size ?? 0);
        const usd = Math.abs(size * (quanto ?? 1) * (harga || markCache || 0));
        // sisi: harga jauh di bawah mark = long yang dilikuidasi (panen bawah);
        // di atas mark = short yang dimakan (serok atas) — inference dilabel PERKIRAAN
        const sisi = markCache && harga
          ? (harga < markCache * 0.997 ? 'LONG' : harga > markCache * 1.003 ? 'SHORT' : 'NULL')
          : 'NULL';
        const dasar = sisi === 'NULL' ? 'ASUMSI' : 'PERKIRAAN';
        dorongKejadian({
          t: Number(r.time) ? Number(r.time) * 1000 : Date.now(),
          sisi, harga, usd: Number(usd.toFixed(2)), venue: 'gate',
          sumber: `Gate WS limit_liquidation size=${size} quanto=${quanto ?? 'NULL'} mark=${markCache ?? 'NULL'}`,
          dasar,
        });
      }
    };
    wsGate.ws.onerror = () => { /* onclose yang menangani */ };
    wsGate.ws.onclose = () => {
      wsGate.koneksi = 'PUTUS';
      wsGate.sambungUlang++; sambungUlang++;
      console.log(`[likuidasi ${KOIN}] WS Gate PUTUS — sambung ulang #${wsGate.sambungUlang}`);
      setTimeout(sambungGate, 5000);
    };
    clearInterval(wsGate.ws._ping);
    wsGate.ws._ping = setInterval(() => {
      if (wsGate.ws.readyState === 1) wsGate.ws.send(JSON.stringify({ time: Math.floor(Date.now() / 1000), channel: 'futures.ping' }));
    }, 20_000);
  } catch {
    wsGate.koneksi = 'PUTUS';
    wsGate.sambungUlang++; sambungUlang++;
    setTimeout(sambungGate, 8000);
  }
}

// ---------- pendengar WS 2: Bybit allLiquidation (sisi FAKTA venue) ----------
// v5 public linear, tanpa auth. Record: {T (ms), s, S ('Buy'=long dilikuidasi /
// 'Sell'=short dilikuidasi — FAKTA venue, bukan tebakan), v (size koin), p (bankruptcy price)}
function sambungBybit() {
  try {
    wsBybit.ws = new WebSocket('wss://stream.bybit.com/v5/public/linear');
    wsBybit.ws.onopen = () => {
      wsBybit.koneksi = 'MENDENGAR';
      wsBybit.ws.send(JSON.stringify({ op: 'subscribe', args: [`allLiquidation.${S.bybitFutures}`] }));
      console.log(`[likuidasi ${KOIN}] WS Bybit MENDENGAR — topic allLiquidation.${S.bybitFutures}`);
    };
    wsBybit.ws.onmessage = (ev) => {
      wsBybit.pesanTotal++;
      let j;
      try { j = JSON.parse(typeof ev.data === 'string' ? ev.data : String(ev.data)); } catch { return; }
      if (j.ret_msg === 'pong' || j.op === 'pong' || j.op === 'subscribe') return; // keepalive/ack
      if (j.topic !== `allLiquidation.${S.bybitFutures}`) return;
      wsBybit.atTerakhir = new Date().toISOString();
      const rows = Array.isArray(j.data) ? j.data : [];
      for (const r of rows) {
        const harga = Number(r.p);
        const size = Number(r.v ?? 0);
        const t = Number(r.T) || Date.now();
        // dedupe: snapshot ulang Bybit saat reconnect mengirim kejadian detik terakhir
        const kunci = `${r.T}|${r.v}|${r.p}|${r.S ?? ''}`;
        const pernah = bybitSeen.get(kunci);
        if (pernah !== undefined && t - pernah < 120_000) continue;
        bybitSeen.set(kunci, t);
        if (bybitSeen.size > 2000) {
          for (const [k, tt] of bybitSeen) { if (t - tt > 120_000) bybitSeen.delete(k); }
        }
        wsBybit.kejadianKoin++;
        const usd = Math.abs(size * (harga || 0));
        // S = posisi yang dilikuidasi langsung dari venue — FAKTA, bukan tebakan
        const sisi = r.S === 'Buy' ? 'LONG' : r.S === 'Sell' ? 'SHORT' : 'NULL';
        const dasar = sisi === 'NULL' ? 'ASUMSI' : 'FAKTA-venue';
        dorongKejadian({
          t, sisi, harga, usd: Number(usd.toFixed(2)), venue: 'bybit',
          sumber: `Bybit WS allLiquidation size=${r.v} side=${r.S} p=${r.p}`,
          dasar,
        });
      }
    };
    wsBybit.ws.onerror = () => { /* onclose yang menangani */ };
    wsBybit.ws.onclose = () => {
      wsBybit.koneksi = 'PUTUS';
      wsBybit.sambungUlang++; sambungUlang++;
      console.log(`[likuidasi ${KOIN}] WS Bybit PUTUS — sambung ulang #${wsBybit.sambungUlang}`);
      setTimeout(sambungBybit, 8000);
    };
    clearInterval(wsBybit.ws._ping);
    wsBybit.ws._ping = setInterval(() => {
      if (wsBybit.ws.readyState === 1) wsBybit.ws.send(JSON.stringify({ op: 'ping' }));
    }, 20_000);
  } catch {
    wsBybit.koneksi = 'PUTUS';
    wsBybit.sambungUlang++; sambungUlang++;
    setTimeout(sambungBybit, 8000);
  }
}

// ---------- lensa ketiga mandiri: deret OI (bakar massal tersiar) ----------
// perintah pemilik: "Endpoint alternatif. Penyedia data lain" — turun-jatuh OI
// mendadak adalah jejak likuidasi yang tersiar WALAU per-order WS senyap.
// INDIKASI (OI bisa turun juga karena posisi ditutup sukarela) — dilabel jujur.
async function segarkanOi() {
  const now = Date.now();
  // Gate: contract_stats 5m (open_interest_usd — FAKTA venue)
  try {
    const { j } = await ambilJson(`https://api.gateio.ws/api/v4/futures/usdt/contract_stats?contract=${S.gateFutures}&interval=5m&limit=2`);
    const r = j[j.length - 1];
    const oiUsd = Number(r?.open_interest_usd);
    if (Number.isFinite(oiUsd) && oiUsd > 0) {
      oiRing.gate.push({ t: now, oiUsd });
      if (oiRing.gate.length > 30) oiRing.gate.shift();
    }
  } catch { /* NULL jujur */ }
  // Bybit: ticker linear openInterestValue USD (FAKTA venue)
  try {
    const { j } = await ambilJson(`https://api.bybit.com/v5/market/tickers?category=linear&symbol=${S.bybitFutures}`);
    const row = j.result?.list?.[0];
    const oiUsd = Number(row?.openInterestValue);
    if (Number.isFinite(oiUsd) && oiUsd > 0) {
      oiRing.bybit.push({ t: now, oiUsd });
      if (oiRing.bybit.length > 30) oiRing.bybit.shift();
    }
  } catch { /* NULL jujur */ }
}

function ukurTurunOi(ring, menit) {
  // pembanding: titik tertua yang umurnya >= `menit`
  const now = Date.now();
  const acuan = [...ring].reverse().find((x) => now - x.t >= menit * 60_000);
  const kini = ring[ring.length - 1];
  if (!acuan || !kini || acuan.oiUsd <= 0) return null;
  return ((kini.oiUsd - acuan.oiUsd) / acuan.oiUsd) * 100;
}

async function hargaKini() {
  try {
    const { j } = await ambilJson(`https://api.gateio.ws/api/v4/spot/tickers?currency_pair=${S.gateSpot}`);
    return Number(j[0]?.last) || null;
  } catch { return markCache; }
}

async function pocFallback() {
  try {
    const fp = path.join(DIR, 'oi-deret.json');
    if (fs.existsSync(fp)) {
      const j = JSON.parse(fs.readFileSync(fp, 'utf8'));
      if (j.poc) return j.poc;
    }
    const { j } = await ambilJson(`https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=${S.gateSpot}&interval=1h&limit=200`);
    const candles = j.map((a) => ({ t: Number(a[0]), o: Number(a[5]), h: Number(a[3]), l: Number(a[4]), c: Number(a[2]), v: Number(a[1]) })).filter((c) => c.c > 0);
    return pocDariCandle(candles);
  } catch { return null; }
}

async function satuTulis() {
  await segarkanMark();
  const harga = await hargaKini();
  if (!harga) { console.log(`[likuidasi ${KOIN}] harga NULL — tulis nadi ditunda`); return null; }
  await segarkanOi();
  const ep = bacaEpisode();
  const k24 = kejadian.filter((k) => Date.now() - k.t < 24 * 3600e3);
  const f2 = hitungF2({ harga, kejadian: k24, poc: await pocFallback(), episode: ep.nomor });
  // episode naik bila arah target serok berbalik
  if (ep.arah && f2.targetSerok.arah !== ep.arah) { ep.nomor += 1; simpanEpisode({ nomor: ep.nomor, arah: f2.targetSerok.arah }); }
  else simpanEpisode({ nomor: ep.nomor, arah: f2.targetSerok.arah });

  // bakar massal tersiar (INDIKASI): OI jatuh ≥2% dalam 5-10 menit di venue mana pun
  const dGate = ukurTurunOi(oiRing.gate, 5);
  const dBybit = ukurTurunOi(oiRing.bybit, 5);
  const bakar = dGate != null && dGate <= -2 || dBybit != null && dBybit <= -2;
  const oiCliff = {
    gate: { oiUsd: oiRing.gate[oiRing.gate.length - 1]?.oiUsd ?? null, drop5mPct: dGate != null ? Number(dGate.toFixed(2)) : null, nSampel: oiRing.gate.length },
    bybit: { oiUsd: oiRing.bybit[oiRing.bybit.length - 1]?.oiUsd ?? null, drop5mPct: dBybit != null ? Number(dBybit.toFixed(2)) : null, nSampel: oiRing.bybit.length },
    bakarMassal: bakar,
    dasar: 'INDIKASI',
    bukti: bakar
      ? `OI turun mendadak (Gate ${dGate != null ? dGate.toFixed(2) + '%' : 'NULL'} · Bybit ${dBybit != null ? dBybit.toFixed(2) + '%' : 'NULL'} dalam 5m) — bakar massal tersiar walau per-order WS senyap; INDIKASI (posisi juga bisa ditutup sukarela)`
      : null,
  };

  const venueHidup = [wsGate, wsBybit].filter((v) => v.koneksi === 'MENDENGAR').length;
  koneksi = venueHidup > 0 ? 'MENDENGAR' : 'PUTUS';
  const terakhir = kejadian[0] ?? null;
  const payload = {
    at: new Date().toISOString(), koin: KOIN, organ: 'radar-roso-v4-organ2',
    koneksi,
    venueHidup,
    venue: {
      gate: { koneksi: wsGate.koneksi, pesanTotal: wsGate.pesanTotal, kejadianKoin: wsGate.kejadianKoin, sambungUlang: wsGate.sambungUlang, atTerakhir: wsGate.atTerakhir },
      bybit: { koneksi: wsBybit.koneksi, pesanTotal: wsBybit.pesanTotal, kejadianKoin: wsBybit.kejadianKoin, sambungUlang: wsBybit.sambungUlang, atTerakhir: wsBybit.atTerakhir },
    },
    kejadianKoin: wsGate.kejadianKoin + wsBybit.kejadianKoin,
    pesanTotal: wsGate.pesanTotal + wsBybit.pesanTotal,
    sambungUlang,
    sejakLahir: lahir,
    klasterTerakhir: terakhir ? { venue: terakhir.venue, sisi: terakhir.sisi, usd: terakhir.usd, harga: terakhir.harga, waktu: new Date(terakhir.t).toISOString(), dasar: terakhir.dasar } : null,
    kejadian: kejadian.slice(0, 30),
    f2,
    oiCliff,
    hargaKini: harga,
    catatanJujur: [
      'sisi kejadian Gate ditentukan dari harga vs mark (PERKIRAAN) — Gate tidak menandai sisi; sisi kejadian Bybit = FAKTA venue (S=Buy → long dilikuidasi)',
      'usd Bybit = size×bankruptcy price (linear perp, size koin); usd Gate = size×quanto×harga',
      'dedupe Bybit: snapshot ulang saat reconnect tak digandakan (kunci T|v|p|S, jendela 120s)',
      'oiCliff bakarMassal = INDIKASI (OI turun bisa pula posisi ditutup sukarela) — bukan karangan, dilabel',
      'FAKTA probe 2026-12-18: Bitget tak sediakan likuidasi publik (REST 404) · OKX/HTX/MEXC/CoinEx tak melisting atau menolak · BingX tak sediakan stream likuidasi — kontribusi mereka di F1, bukan F2',
      'klaster hanya dari kejadian yang tersiar kedua WS; likuidasi venue lain (tak sediakan publik) tak terlihat — NULL jujur',
    ],
  };
  tulisAtom(F_NADI, payload);
  console.log(`[likuidasi ${KOIN}] nadi ditulis — venue hidup ${venueHidup}/2 (gate ${wsGate.kejadianKoin} + bybit ${wsBybit.kejadianKoin} kejadian) · target ${f2.targetSerok.arah} @ ${angka(f2.targetSerok.harga, 5)} (${f2.targetSerok.nVenue} venue) · ep ${f2.episode}`);
  return payload;
}

if (SUKU) {
  await segarkanMark();
  sambungGate();
  sambungBybit();
  console.log(`[likuidasi ${KOIN}] SUKU uji — menunggu 15s agar dua WS mengakui subscribe ...`);
  await tidur(15_000);
  const hasil = await satuTulis();
  console.log(`[likuidasi ${KOIN}] SUKU selesai — koneksi gate=${wsGate.koneksi} bybit=${wsBybit.koneksi} · kejadian gate=${wsGate.kejadianKoin} bybit=${wsBybit.kejadianKoin}`);
  wsGate.ws?.close(); wsBybit.ws?.close();
  clearInterval(wsGate.ws?._ping); clearInterval(wsBybit.ws?._ping);
  process.exit(0);
} else {
  sambungGate();
  sambungBybit();
  for (;;) {
    try { await satuTulis(); } catch (e) { console.log(`[likuidasi ${KOIN}] tulis gagal: ${e.message} — tetap hidup`); }
    await tidur(TULIS_MS);
  }
}
