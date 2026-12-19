#!/usr/bin/env node
// ============================================================
// MICAPROFITA-ELSA · ORGAN 1: radar-roso (radar-roso-v3, hukum 42)
// Siklus 300s — strip pasar derivatif (BAGIAN 2) + 12 sumber
// (BAGIAN 1) + MESIN ARAH/ARUS V1 (F1, BAGIAN 3).
// Output: db/<koin>/radar-roso/radar.json + pid
// Pemakaian: node scripts/radar-roso.mjs [KOIN]   (SUKU=1 → satu siklus uji)
// ============================================================
import fs from 'node:fs';
import path from 'node:path';
import {
  bacaKonfig, tulisAtom, tanamTemplate, dirKoin, tidur, rpcList,
  ambilJson, ukur, hitungF1, pocDariCandle, angka, pctStr, fmtUsd, clamp, seedKonfig, median,
} from './radar-roso-lib.mjs';

// FOKUS SATU JALUR: koin yang dipelajari = ELSA (perintah pemilik 2026-12-02 —
// "koin lain itu beda jalur"). Argumen selain ELSA ditolak oleh seedKonfig.
const KOIN = (process.argv[2] ?? 'ELSA').toUpperCase();
const DIR = dirKoin(KOIN);
const F_RADAR = path.join(DIR, 'radar.json');
const F_PID = path.join(DIR, 'pid');
const F_LOCK = path.join(DIR, 'radar.lock');
const F_NADI = path.join(DIR, 'likuidasi-nadi.json');
const SIKLUS_MS = 300_000;
const SUKU = process.env.SUKU === '1';

// singleton — organ yang hidup tidak digandakan (flock gaya siklus-mandiri)
fs.mkdirSync(DIR, { recursive: true });
// mode SUKU=1 = uji satu siklus: TIDAK memegang lock/pid (radar utama tetap hidup)
if (!SUKU) {
if (fs.existsSync(F_LOCK)) {
  try {
    const pidLama = Number(fs.readFileSync(F_LOCK, 'utf8').trim());
    if (pidLama && pidLama !== process.pid) {
      process.kill(pidLama, 0);
      console.log(`[radar-roso ${KOIN}] sudah hidup (pid ${pidLama}) — keluar tanpa menggandakan`);
      process.exit(0);
    }
  } catch { /* pid mati — lock usang, ambil alih */ }
  fs.rmSync(F_LOCK, { force: true });
}
try {
  fs.writeFileSync(F_LOCK, String(process.pid), { flag: 'wx' });
} catch {
  console.log(`[radar-roso ${KOIN}] kunci diambil proses lain — keluar`);
  process.exit(0);
}
}

const konfig = bacaKonfig(KOIN);
tanamTemplate(KOIN);
if (!SUKU) fs.writeFileSync(F_PID, String(process.pid));
console.log(`[radar-roso ${KOIN}] organ 1 hidup pid=${process.pid} siklus=${SIKLUS_MS / 1000}s${SUKU ? ' (MODE UJI SUKU — tanpa lock)' : ''}`);

// simbol multi-venue v5 (perintah pemilik 2026-12-18: "Masukkan Bybit.
// Masukkan Bitget. Masukkan sumber-sumber lain"): gabung seed + konfig di
// disk — konfig lama tanpa kunci baru tetap jalan (fallback seed)
const S = { ...seedKonfig(KOIN).simbol, bybitFutures: `${KOIN}USDT`, bybitSpot: `${KOIN}USDT`, bitget: `${KOIN}USDT`, ...konfig.simbol };
const RPCS = rpcList(konfig.rantai); // ELSA = Base

async function rpcRantai(method, params) {
  let err;
  for (const url of RPCS) {
    try {
      const r = await fetch(url, {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
        signal: AbortSignal.timeout(9000),
      });
      const j = await r.json();
      if (j.result != null) return j.result;
      err = new Error(j.error?.message ?? 'hasil kosong');
    } catch (e) { err = e; }
  }
  throw err ?? new Error(`RPC ${konfig.rantai} gagal semua`);
}

async function stripPasar(catatan) {
  // ---- 1) Gate futures kontrak: funding indicative, mark, index, OI users
  const gKontrak = await ukur('1. Gate futures kontrak (funding, OI, mark)', async () => {
    const { j, ms, at } = await ambilJson(`https://api.gateio.ws/api/v4/futures/usdt/contracts/${S.gateFutures}`);
    return `mark ${j.mark_price ?? 'NULL'} · index ${j.index_price ?? 'NULL'} · funding indicative ${pctStr(Number(j.funding_rate_indicative ?? 0) * 100, 4)} · komisi long ${j.long_users ?? 'NULL'} / short ${j.short_users ?? 'NULL'} user — sumber Gate v4 ditarik ${at} (${ms}ms)`;
  });

  // ---- 2) Gate contract_stats 5m
  const gStats5m = await ukur('2. Gate contract_stats 5m (OI, LSR, likuidasi)', async () => {
    const { j, at } = await ambilJson(`https://api.gateio.ws/api/v4/futures/usdt/contract_stats?contract=${S.gateFutures}&interval=5m&limit=6`);
    if (!j.length) throw new Error('kosong');
    // baris interval muda bisa 0 — ambil baris terakhir yang benar-benar terisi (FAKTA)
    const r = [...j].reverse().find((x) => Number(x.lsr_taker) > 0) ?? j[j.length - 1];
    lsrTaker5m = Number(r.lsr_taker); lsrAkun5m = Number(r.lsr_account);
    return `OI ${angka(Number(r.open_interest))} koin / ${fmtUsd(Number(r.open_interest_usd))} · lsr_taker ${angka(r.lsr_taker, 2)} · lsr_akun ${angka(r.lsr_account, 3)} · top L/S ${angka(r.top_long_size)} / ${angka(r.top_short_size)} · liq L/S ${fmtUsd(Number(r.long_liq_usd_new || 0))}/${fmtUsd(Number(r.short_liq_usd_new || 0))} — ditarik ${at}`;
  });

  // ---- 3) Gate contract_stats 1h (riwayat panjang → delta OI 12j)
  const gStats1h = await ukur('3. Gate contract_stats 1h (riwayat panjang)', async () => {
    const { j, at } = await ambilJson(`https://api.gateio.ws/api/v4/futures/usdt/contract_stats?contract=${S.gateFutures}&interval=1h&limit=14`);
    if (!j.length) throw new Error('kosong');
    const kini = j[j.length - 1];
    const lama = j.find((x) => Date.now() / 1000 - Number(x.time) >= 12 * 3600) ?? j[0];
    oiKini = Number(kini.open_interest); oiUsdKini = Number(kini.open_interest_usd);
    topLong = Number(kini.top_long_size); topShort = Number(kini.top_short_size);
    if (lama && Number(lama.open_interest) > 0) deltaOI12j = ((oiKini - Number(lama.open_interest)) / Number(lama.open_interest)) * 100;
    return `${j.length} titik 1j · OI ${angka(oiKini)} · delta 12j ${pctStr(deltaOI12j, 1)} — ditarik ${at}`;
  });

  // ---- 4) Gate funding history (100 titik)
  const gFunding = await ukur('4. Gate funding history (100 titik)', async () => {
    const { j, at } = await ambilJson(`https://api.gateio.ws/api/v4/futures/usdt/funding_rate?contract=${S.gateFutures}&limit=100`);
    if (!j.length) throw new Error('kosong');
    const pairs = j.map((x) => ({ r: Number(x.r), t: Number(x.t) })).filter((p) => Number.isFinite(p.r) && Number.isFinite(p.t)).sort((a, b) => a.t - b.t);
    fundingKini = pairs[pairs.length - 1].r;
    fundingMean = pairs.reduce((s, p) => s + p.r, 0) / pairs.length;
    fundingRiwayat = pairs.slice(-6).map((p) => `${p.r}@${new Date(p.t * 1000).toISOString().slice(0, 16)}`).join(' ');
    return `${pairs.length} titik · kini ${pctStr(fundingKini * 100, 4)} · rata ${pctStr(fundingMean * 100, 4)} — ditarik ${at}`;
  });

  // ---- 5) Gate spot order book (dinding, imbalance)
  const gOb = await ukur('5. Gate spot order book (dinding, imbalance)', async () => {
    const { j, at } = await ambilJson(`https://api.gateio.ws/api/v4/spot/order_book?currency_pair=${S.gateSpot}&limit=20`);
    const bid = (j.bids ?? []).reduce((s, [_, v]) => s + Number(_) * Number(v), 0);
    const ask = (j.asks ?? []).reduce((s, [_, v]) => s + Number(_) * Number(v), 0);
    if (bid + ask <= 0) throw new Error('kosong');
    bidImbalance = (bid - ask) / (bid + ask);
    return `bid ${fmtUsd(bid)} vs ask ${fmtUsd(ask)} · imbalance ${bidImbalance.toFixed(3)} — ditarik ${at}`;
  });

  // ---- 6) Gate spot ticker (harga acuan)
  const gTicker = await ukur('6. Gate spot ticker (harga acuan)', async () => {
    const { j, at } = await ambilJson(`https://api.gateio.ws/api/v4/spot/tickers?currency_pair=${S.gateSpot}`);
    if (!j.length) throw new Error('kosong');
    hargaSpot = Number(j[0].last);
    chg24j = Number(j[0].change_percentage);
    return `last ${angka(hargaSpot, 5)} · 24j ${pctStr(chg24j, 2)} · hi/lo ${angka(Number(j[0].high_24h), 5)}/${angka(Number(j[0].low_24h), 5)} · vol ${fmtUsd(Number(j[0].quote_volume))} — ditarik ${at}`;
  });

  // ---- 7) BingX perp OI + premium lintas venue
  const gBingx = await ukur('7. BingX perp OI (premium lintas venue)', async () => {
    const a = await ambilJson(`https://open-api.bingx.com/openApi/swap/v2/quote/premiumIndex?symbol=${S.bingx}`);
    const b = await ambilJson(`https://open-api.bingx.com/openApi/swap/v2/quote/openInterest?symbol=${S.bingx}`);
    markFutures = Number(a.j.data?.markPrice);
    const oi = Number(b.j.data?.openInterest);
    if (hargaSpot && markFutures) premiumBingxPct = ((markFutures - hargaSpot) / hargaSpot) * 100;
    return `mark ${angka(markFutures, 5)} (premium spot ${pctStr(premiumBingxPct, 2)}) · OI ${angka(oi, 0)} koin · funding ${pctStr(Number(a.j.data?.lastFundingRate ?? 0) * 100, 4)} — ditarik ${a.at}`;
  });

  // ---- 8) MEXC spot (premium lintas venue)
  const gMexc = await ukur('8. MEXC spot (premium lintas venue)', async () => {
    const { j, at } = await ambilJson(`https://api.mexc.com/api/v3/ticker/price?symbol=${S.mexc}`);
    const p = Number(j.price);
    if (!p) throw new Error('kosong');
    mexcHarga = p;
    const prem = hargaSpot ? ((p - hargaSpot) / hargaSpot) * 100 : null;
    return `harga ${angka(p, 5)} · premium vs Gate ${pctStr(prem, 2)} — ditarik ${at}`;
  });

  // ---- 9) Rantai Base (kontrak + totalSupply via eth_call)
  const gRantai = await ukur(`9. Rantai ${konfig.rantai} (saldo & usia dompet)`, async () => {
    if (!konfig.kontrak) throw new Error('kontrak NULL jujur — isi konfig.json');
    const code = await rpcRantai('eth_getCode', [konfig.kontrak, 'latest']);
    if (!code || code === '0x') throw new Error('bukan kontrak');
    const sup = await rpcRantai('eth_call', [{ to: konfig.kontrak, data: '0x18160ddd' }, 'latest']); // totalSupply()
    const total = parseInt(sup, 16) / Math.pow(10, konfig.desimal);
    return `kontrak hidup di ${konfig.rantai} · totalSupply ${angka(total / 1e9, 2)}M ${KOIN} (FAKTA rantai) · dompet tua ${(konfig.dompetTua.length)} terdaftar — ${new Date().toISOString()}`;
  });

  // ---- 10) Explorer on-chain TANPA KUNCI (perintah pemilik 2026-12-18:
  // "jangan menunggu API key ... API publik ... Penyedia data lain"):
  // DexScreener pasangan DEX ELSA — likuiditas + agresor beli/jual 24j per pair
  // = arus on-chain BUKTI, mandiri dari semua CEX; holder BscScan hanya ikut
  // bila key sudah ada (bukan lagi prasyarat jalan)
  const gHolder = await ukur('10. On-chain tanpa kunci (DexScreener arus DEX + holder BscScan bila key)', async () => {
    const { j, at } = await ambilJson(`https://api.dexscreener.com/latest/dex/tokens/${konfig.kontrak}`);
    const pairs = (j.pairs ?? []).filter((p) => p && Number(p.liquidity?.usd) >= 5000).slice(0, 8);
    if (!pairs.length) throw new Error('pasangan DEX likuid >= $5rb tidak ada');
    let holderTeks = '';
    const key = process.env.BSCSCAN_API_KEY ?? '';
    if (key) {
      try {
        const h = await ambilJson(`https://api.bscscan.com/api?module=token&action=tokenholderlist&contractaddress=${konfig.kontrak}&page=1&offset=20&apikey=${key}`);
        if (h.j.status === '1') holderTeks = ` · holder top ${(h.j.result ?? []).length} tergali (FAKTA BscScan)`;
      } catch { holderTeks = ' · holder BscScan gagal — diakui'; }
    } else {
      holderTeks = ' · holder per-key masih NULL jujur — pintu DexScreener cukup untuk jalan';
    }
    for (const p of pairs) {
      const buys = Number(p.txns?.h24?.buys ?? 0), sells = Number(p.txns?.h24?.sells ?? 0);
      const tot = buys + sells;
      if (tot <= 0) continue;
      const imb = (buys - sells) / tot;
      dexSampel.push({ venue: `dex-${p.dexId}-${p.chainId}`, v: imb });
      dexPairs.push({ dex: p.dexId, rantai: p.chainId, liqUsd: Math.round(Number(p.liquidity.usd)), priceUsd: Number(p.priceUsd), buys24h: buys, sells24h: sells, flowImb: Number(imb.toFixed(3)) });
    }
    if (!dexSampel.length) throw new Error('pasangan DEX ada tapi tak ada arus 24j');
    return `${dexPairs.length} pasangan DEX (likuid >= $5rb) · arus beli/jual 24j: ${dexPairs.map((d) => `${d.dex}-${d.rantai} ${d.buys24h}/${d.sells24h} liq ${fmtUsd(d.liqUsd)} @ ${d.priceUsd ?? 'NULL'}`).join(' | ')}${holderTeks} — ditarik ${at}`;
  });

  // ---- 11) Pendengar WS likuidasi multi-venue (status dari organ 2 v4)
  const gWs = await ukur('11. Pendengar WS likuidasi multi-venue (Gate + Bybit allLiquidation)', async () => {
    const fp = path.join(DIR, 'likuidasi-nadi.json');
    if (!fs.existsSync(fp)) throw new Error('nadi likuidasi belum lahir — organ 2 belum bernapas');
    const j = JSON.parse(fs.readFileSync(fp, 'utf8'));
    const umur = Date.now() - new Date(j.at).getTime();
    if (umur > 4 * 60_000) throw new Error(`nadi ${Math.round(umur / 60000)} mnt usang — organ 2 mati`);
    if (j.koneksi !== 'MENDENGAR') throw new Error(`koneksi ${j.koneksi}`);
    const v = j.venue ?? {};
    const oc = j.oiCliff ?? {};
    return `venue hidup ${j.venueHidup ?? '?'}/2 (gate ${v.gate?.koneksi ?? 'NULL'} · bybit ${v.bybit?.koneksi ?? 'NULL'}) · kejadian gate ${v.gate?.kejadianKoin ?? '?'} + bybit ${v.bybit?.kejadianKoin ?? '?'} · ${j.pesanTotal} pesan · sambung ulang ${j.sambungUlang} · klaster terakhir ${j.klasterTerakhir ? `${j.klasterTerakhir.sisi} ${fmtUsd(j.klasterTerakhir.usd)} @ ${angka(j.klasterTerakhir.harga, 5)} (${j.klasterTerakhir.venue ?? '?'}/${j.klasterTerakhir.dasar ?? '?'})` : 'NULL'} · OI cliff gate ${oc.gate?.drop5mPct ?? 'NULL'}% bybit ${oc.bybit?.drop5mPct ?? 'NULL'}%${oc.bakarMassal ? ' — BAKAR MASSAL (INDIKASI)' : ''}`;
  });

  // ---- 12) Sumber gelap terjadwal (lapisan-4)
  const gGelap = await ukur('12. Sumber gelap terjadwal (lapisan-4 blog/mirror)', async () => {
    const hidup = [];
    for (const s of konfig.sumberGelap ?? []) {
      if (!s.url) { hidup.push(`${s.nama}: URL kosong — NULL jujur`); continue; }
      try {
        const r = await fetch(s.url, { signal: AbortSignal.timeout(9000) });
        hidup.push(`${s.nama}: HTTP ${r.status} (${r.ok ? 'HIDUP' : 'DITOLAK'})`);
      } catch (e) { hidup.push(`${s.nama}: MATI (${e.message.slice(0, 40)})`); }
    }
    if (!hidup.length) throw new Error('daftar gelap kosong');
    return hidup.join(' · ');
  });

  // ================= PROBE MULTI-VENUE v5 =================
  // perintah pemilik 2026-12-18: "Radar Roso tidak boleh lagi dihitung dari
  // sumber yang terbatas ... Masukkan Bybit. Masukkan Bitget. Masukkan
  // sumber-sumber lain yang relevan dan signifikan. Semakin banyak venue
  // yang masuk ke dalam perhitungan, semakin kecil ruang blind spot dan
  // manipulasi lokal." Setiap term F1 kini memungut sampel PER VENUE dan
  // memakai MEDIAN — satu venue disekat/429/digiring tak lagi memutar radar.

  // ---- 13) Bybit funding history (100 titik — satuan resmi)
  const bFunding = await ukur('13. Bybit funding history (multi-venue)', async () => {
    const { j, at } = await ambilJson(`https://api.bybit.com/v5/market/funding/history?category=linear&symbol=${S.bybitFutures}&limit=100`);
    const list = (j.result?.list ?? []).map((x) => ({ r: Number(x.fundingRate), t: Number(x.fundingRateTimestamp) }))
      .filter((p) => Number.isFinite(p.r) && Number.isFinite(p.t)).sort((a, b) => a.t - b.t);
    if (!list.length) throw new Error('kosong');
    const d = list[list.length - 1].r - list.reduce((s, p) => s + p.r, 0) / list.length;
    if (Number.isFinite(d)) fundingSampel.push({ venue: 'bybit', v: d });
    return `${list.length} titik · kini ${pctStr(list[list.length - 1].r * 100, 4)} · deviasi vs rata ${pctStr(d * 100, 4)} — ditarik ${at}`;
  });

  // ---- 14) Bybit OI history 1h (delta 12 jam — satuan resmi)
  const bOi = await ukur('14. Bybit OI history 1h (delta 12 jam)', async () => {
    const { j, at } = await ambilJson(`https://api.bybit.com/v5/market/open-interest?category=linear&symbol=${S.bybitFutures}&intervalTime=1h&limit=14`);
    const list = (j.result?.list ?? []).map((x) => ({ oi: Number(x.openInterest), t: Number(x.timestamp) }))
      .filter((p) => Number.isFinite(p.oi) && p.oi >= 0).sort((a, b) => a.t - b.t);
    if (!list.length) throw new Error('kosong');
    const kini = list[list.length - 1].oi;
    const lama = list.find((x) => Date.now() - x.t >= 12 * 3600_000) ?? list[0];
    if (lama.oi > 0) {
      const d = ((kini - lama.oi) / lama.oi) * 100;
      deltaOISampel.push({ venue: 'bybit', v: d });
    }
    return `${list.length} titik · OI ${angka(kini, 0)} koin · delta 12j ${pctStr(lama.oi > 0 ? ((kini - lama.oi) / lama.oi) * 100 : null, 1)} — ditarik ${at}`;
  });

  // ---- 15) Bybit account-ratio (LSR akun satuan RESMI — kalibrasi t3)
  const bLsr = await ukur('15. Bybit long-short account ratio (satuan resmi)', async () => {
    const { j, at } = await ambilJson(`https://api.bybit.com/v5/market/account-ratio?category=linear&symbol=${S.bybitFutures}&period=5min&limit=1`);
    const row = j.result?.list?.[0];
    const beli = Number(row?.buyRatio ?? row?.buyAccountRatio), jual = Number(row?.sellRatio ?? row?.sellAccountRatio);
    if (!(jual > 0) || !Number.isFinite(beli)) throw new Error('rasio NULL');
    const lsr = beli / jual;
    if (Number.isFinite(lsr)) lsrSampel.push({ venue: 'bybit', v: lsr });
    return `akun long ${(beli * 100).toFixed(1)}% vs short ${(jual * 100).toFixed(1)}% → LSR ${lsr.toFixed(3)} (satuan resmi Bybit) — ditarik ${at}`;
  });

  // ---- 16) Bybit recent-trade (jejak TAKER asli — satuan resmi t4)
  const bTrade = await ukur('16. Bybit recent-trade linear (taker sungguhan)', async () => {
    const { j, at } = await ambilJson(`https://api.bybit.com/v5/market/recent-trade?category=linear&symbol=${S.bybitFutures}&limit=1000`);
    const list = j.result?.list ?? [];
    let beli = 0, tot = 0;
    for (const x of list) {
      const v = Number(x.size) * Number(x.price ?? 0);
      if (!Number.isFinite(v) || v <= 0) continue;
      tot += v;
      if ((x.side ?? '').toUpperCase() === 'BUY') beli += v;
    }
    if (tot <= 0) throw new Error('kosong');
    const rasio = beli / tot;
    takerSampel.push({ venue: 'bybit', v: rasio, sah: true });
    return `${list.length} jejak terakhir · taker-beli ${(rasio * 100).toFixed(1)}% dari volume USD (satuan resmi) — ditarik ${at}`;
  });

  // ---- 17) Bybit ticker spot+futures (momentum venue + mark premium)
  const bTicker = await ukur('17. Bybit ticker spot+futures (chg24j, mark)', async () => {
    const a = await ambilJson(`https://api.bybit.com/v5/market/tickers?category=spot&symbol=${S.bybitSpot}`);
    const b = await ambilJson(`https://api.bybit.com/v5/market/tickers?category=linear&symbol=${S.bybitFutures}`);
    const sp = a.j.result?.list?.[0], fp = b.j.result?.list?.[0];
    bybitHargaSpot = Number(sp?.lastPrice) || null;
    bybitMarkFutures = Number(fp?.markPrice) || bybitHargaSpot;
    let chg = sp?.price24hPcnt != null ? Number(sp.price24hPcnt) * 100 : null;
    if (!Number.isFinite(chg) && fp?.price24hPcnt != null) chg = Number(fp.price24hPcnt) * 100;
    if (Number.isFinite(chg)) momentumSampel.push({ venue: 'bybit', v: chg });
    return `spot ${angka(bybitHargaSpot, 5)} · chg24j ${pctStr(chg, 2)} · mark futures ${angka(bybitMarkFutures, 5)} — ditarik ${a.at}`;
  });

  // ---- 18) Bybit spot order book (imbalance venue)
  const bOb = await ukur('18. Bybit spot order book (imbalance)', async () => {
    const { j, at } = await ambilJson(`https://api.bybit.com/v5/market/orderbook?category=spot&symbol=${S.bybitSpot}&limit=50`);
    const bids = Array.isArray(j.result?.b) ? j.result.b : [], asks = Array.isArray(j.result?.a) ? j.result.a : [];
    const bid = bids.reduce((s, [p, v]) => s + Number(p) * Number(v), 0);
    const ask = asks.reduce((s, [p, v]) => s + Number(p) * Number(v), 0);
    if (bid + ask <= 0) throw new Error('kosong');
    const imb = (bid - ask) / (bid + ask);
    imbSampel.push({ venue: 'bybit', v: imb });
    return `bid ${fmtUsd(bid)} vs ask ${fmtUsd(ask)} · imbalance ${imb.toFixed(3)} — ditarik ${at}`;
  });

  // ---- 19) Bitget funding history + OI (satuan resmi)
  const bgFund = await ukur('19. Bitget funding history + OI (multi-venue)', async () => {
    const h = await ambilJson(`https://api.bitget.com/api/v2/mix/market/history-fund-rate?symbol=${S.bitget}&productType=USDT-FUTURES&limit=100`);
    const list = (h.j.data ?? []).map((x) => ({ r: Number(x.fundingRate), t: Number(x.fundingTime) }))
      .filter((p) => Number.isFinite(p.r) && Number.isFinite(p.t)).sort((a, b) => a.t - b.t);
    if (!list.length) throw new Error('kosong');
    const d = list[list.length - 1].r - list.reduce((s, p) => s + p.r, 0) / list.length;
    if (Number.isFinite(d)) fundingSampel.push({ venue: 'bitget', v: d });
    const o = await ambilJson(`https://api.bitget.com/api/v2/mix/market/open-interest?symbol=${S.bitget}&productType=USDT-FUTURES`);
    const oiRow = (o.j.data?.openInterestList ?? []).find((x) => x.symbol === S.bitget);
    bitgetOiKoin = oiRow ? Number(oiRow.size) : null;
    return `${list.length} titik funding · deviasi vs rata ${pctStr(d * 100, 4)} · OI ${angka(bitgetOiKoin, 0)} koin — ditarik ${h.at}`;
  });

  // ---- 20) Bitget futures order book + ticker (imbalance venue, chg24j)
  // catatan: pair SPOT ELSAUSDT tak ada di Bitget (400 "does not exist") —
  // jadi imbalance dipungut dari book futures Bitget (bukti venue, dilabel)
  const bgOb = await ukur('20. Bitget futures order book + ticker (imbalance, chg24j)', async () => {
    const a = await ambilJson(`https://api.bitget.com/api/v2/mix/market/orderbook?symbol=${S.bitget}&productType=USDT-FUTURES&limit=50`);
    const bid = (Array.isArray(a.j.data?.bids) ? a.j.data.bids : []).reduce((s, [p, v]) => s + Number(p) * Number(v), 0);
    const ask = (Array.isArray(a.j.data?.asks) ? a.j.data.asks : []).reduce((s, [p, v]) => s + Number(p) * Number(v), 0);
    if (bid + ask <= 0) throw new Error('kosong');
    const imb = (bid - ask) / (bid + ask);
    imbSampel.push({ venue: 'bitget-futures', v: imb });
    let chg = null;
    try {
      const b = await ambilJson(`https://api.bitget.com/api/v2/mix/market/tickers?symbol=${S.bitget}&productType=USDT-FUTURES`);
      const row = (b.j.data ?? []).find((x) => x.symbol === S.bitget);
      const raw = Number(row?.change24h);
      if (Number.isFinite(raw)) chg = Math.abs(raw) <= 3 ? raw * 100 : raw; // Bitget kirim desimal ATAU persen
    } catch { /* chg NULL jujur */ }
    if (Number.isFinite(chg)) momentumSampel.push({ venue: 'bitget', v: chg });
    return `bid ${fmtUsd(bid)} vs ask ${fmtUsd(ask)} · imbalance ${imb.toFixed(3)} (book futures) · chg24j ${pctStr(chg, 2)} — ditarik ${a.at}`;
  });

  // ---- 21) BingX funding history (deviasi venue)
  const bxFund = await ukur('21. BingX funding history (multi-venue)', async () => {
    const { j, at } = await ambilJson(`https://open-api.bingx.com/openApi/swap/v2/quote/fundingRate?symbol=${S.bingx}&limit=32`);
    const list = (j.data ?? []).map((x) => ({ r: Number(x.fundingRate), t: Number(x.fundingTime) }))
      .filter((p) => Number.isFinite(p.r) && Number.isFinite(p.t)).sort((a, b) => a.t - b.t);
    if (!list.length) throw new Error('kosong');
    const d = list[list.length - 1].r - list.reduce((s, p) => s + p.r, 0) / list.length;
    if (Number.isFinite(d)) fundingSampel.push({ venue: 'bingx', v: d });
    return `${list.length} titik · deviasi vs rata ${pctStr(d * 100, 4)} — ditarik ${at}`;
  });

  // rakit sampel lintas-venue (dipanggil SETELAH semua probe):
  //   likuidasi: Gate stats + klaster WS organ 2 (bila ada kejadian)
  //   premium: BingX/MEXC/Bybit mark vs MEDIAN harga spot lintas venue
  //   momentum: Gate chg24j + Bybit + Bitget (median di lib)
  function rakitSampel() {
    // likuidasi — sumber WS nadi (klaster amunisi atas/bawah)
    try {
      if (fs.existsSync(F_NADI)) {
        const nadi = JSON.parse(fs.readFileSync(F_NADI, 'utf8'));
        const f2n = nadi.f2 ?? {};
        const atas = Number(f2n.amunisiAtasUsd ?? 0), bawah = Number(f2n.amunisiBawahUsd ?? 0);
        const tot = atas + bawah;
        if (tot > 0) likuidasiSampel.push({ venue: 'ws-nadi', v: (bawah - atas) / tot });
      }
    } catch { /* nadi tak terbaca — NULL jujur */ }
    // premium vs median harga spot lintas venue (bukan lagi vs Gate tunggal)
    const hargaRef = median([hargaSpot, mexcHarga, bybitHargaSpot].filter((x) => Number.isFinite(Number(x))));
    if (hargaRef) {
      if (Number.isFinite(markFutures)) premiumSampel.push({ venue: 'bingx-mark', v: ((markFutures - hargaRef) / hargaRef) * 100 });
      if (Number.isFinite(mexcHarga)) premiumSampel.push({ venue: 'mexc', v: ((mexcHarga - hargaRef) / hargaRef) * 100 });
      if (Number.isFinite(bybitMarkFutures)) premiumSampel.push({ venue: 'bybit-mark', v: ((bybitMarkFutures - hargaRef) / hargaRef) * 100 });
    }
    // momentum venue Gate (yang lain masuk di probe masing-masing)
    if (Number.isFinite(chg24j)) momentumSampel.push({ venue: 'gate', v: chg24j });
    // lsr venue Gate (lsr_account rasio — sah)
    if (Number.isFinite(lsrAkun5m)) lsrSampel.push({ venue: 'gate', v: lsrAkun5m });
    // deltaOI venue Gate
    if (Number.isFinite(deltaOI12j)) deltaOISampel.push({ venue: 'gate', v: deltaOI12j });
    // taker skew Gate (lsr_taker — satuan ditebak, sah=false → CAMPURAN)
    if (Number.isFinite(lsrTaker5m)) {
      const r = lsrTaker5m > 3 ? lsrTaker5m / 100 : lsrTaker5m / (1 + lsrTaker5m);
      takerSampel.push({ venue: 'gate-lsr_taker', v: r, sah: false });
    }
    // imb venue Gate (masuk di probe 5 lewat state bidImbalance)
    if (Number.isFinite(bidImbalance)) imbSampel.push({ venue: 'gate', v: bidImbalance });
    // funding deviasi Gate
    if (Number.isFinite(fundingKini) && Number.isFinite(fundingMean)) fundingSampel.push({ venue: 'gate', v: fundingKini - fundingMean });
    // likuidasi Gate stats 1h (sumber kedua selain WS nadi)
    const totLiqG = liqLongUsd + liqShortUsd;
    if (totLiqG > 0) likuidasiSampel.push({ venue: 'gate', v: (liqShortUsd - liqLongUsd) / totLiqG });
  }

  rakitSampel(); // rakit sampel lintas venue SETELAH semua probe selesai
  catatan.push(...[gKontrak, gStats5m, gStats1h, gFunding, gOb, gTicker, gBingx, gMexc, gRantai, gHolder, gWs, gGelap,
    bFunding, bOi, bLsr, bTrade, bTicker, bOb, bgFund, bgOb, bxFund]);
  return { gStats5m, gTicker };
}

function stripMentah() {
  return {
    hargaSpotTerakhir: hargaSpot, chg24j,
    markFutures: markFutures ?? hargaSpot,
    oiKoin: oiKini, oiUsd: oiUsdKini,
    fundingKini, fundingMean,
    fundingRiwayat,
    lsrTaker: lsrTaker5m, lsrAkun: lsrAkun5m,
    topTraderLong: topLong, topTraderShort: topShort,
    deltaOI12j, takerSkew1j: lsrTaker5m,
    bidImbalance,
    premiumFuturesPct: premiumBingxPct,
    liqLong24jUsd: liqLongUsd, liqShort24jUsd: liqShortUsd,
    // ---- v5 MULTI-VENUE: sampel per venue utk median F1 (perintah pemilik
    // 2026-12-18: "semakin banyak venue yang masuk perhitungan, semakin kecil
    // ruang blind spot dan manipulasi lokal") ----
    fundingSampel, deltaOISampel, lsrSampel, takerSampel, likuidasiSampel, imbSampel, premiumSampel, momentumSampel, dexSampel,
    dexPairs,
    venueLain: { bybitHargaSpot, bybitMarkFutures, bybitOiKoin, bitgetOiKoin, mexcHarga },
    sumberWaktu: new Date().toISOString(),
  };
}

// state sementara antar probe (diisi stripPasar)
let lsrTaker5m = null, lsrAkun5m = null, liqLongUsd = 0, liqShortUsd = 0;
let hargaSpot = null, chg24j = null, markFutures = null, oiKini = null, oiUsdKini = null, topLong = null, topShort = null;
let deltaOI12j = null, fundingKini = null, fundingMean = null, fundingRiwayat = '', bidImbalance = null, premiumBingxPct = null;
let mexcHarga = null, bybitHargaSpot = null, bybitMarkFutures = null, bybitOiKoin = null, bitgetOiKoin = null;
// sampel multi-venue v5 — dipungut probe 13-21 + rakitSampel, dikonsumsi hitungF1 (median)
// v5.1: RESET tiap siklus (lihat satuSiklus) — dulu bocor: median mencampur strip
// kini dengan sampel jam-jam lalu karena array tak pernah dikosongkan
// v5.2: dexSampel = arus on-chain DEX tanpa kunci (DexScreener) — pintu baru
const fundingSampel = [], deltaOISampel = [], lsrSampel = [], takerSampel = [], likuidasiSampel = [], imbSampel = [], premiumSampel = [], momentumSampel = [], dexSampel = [];
let dexPairs = [];

// BAGIAN 2 juga minat liq USD dari stats 5m — ambil dari probe 2 langsung:
async function pungutLiq(catatan) {
  try {
    const { j } = await ambilJson(`https://api.gateio.ws/api/v4/futures/usdt/contract_stats?contract=${S.gateFutures}&interval=1h&limit=24`);
    const k = j[j.length - 1] ?? {};
    liqLongUsd = Number(k.long_liq_usd_new || k.long_liq_usd || 0);
    liqShortUsd = Number(k.short_liq_usd_new || k.short_liq_usd || 0);
  } catch { /* diakui NULL jujur */ }
}

async function satuSiklus() {
  const t0 = new Date().toISOString();
  // v5.1 WAJIB: reset sampel tiap siklus — median lintas venue membaca strip
  // KINI, bukan campuran basi antar-siklus (bug v5: array tak pernah kosong)
  for (const a of [fundingSampel, deltaOISampel, lsrSampel, takerSampel, likuidasiSampel, imbSampel, premiumSampel, momentumSampel, dexSampel]) a.length = 0;
  dexPairs = [];
  const catatan = [];
  const stripBagian = await stripPasar(catatan);
  if (!stripBagian.gTicker.status.includes('HIDUP')) catatan.push({
    nama: 'harga acuan', status: 'MATI', hasil: 'Gate ticker gagal — F1 turun ke ASUMSI', at: t0,
  });
  await pungutLiq(catatan);
  const strip = stripMentah();

  // deret OI + POC (untuk panel & F2 organ 2 menyusul)
  let poc = null;
  try {
    const { j } = await ambilJson(`https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=${S.gateSpot}&interval=1h&limit=200`);
    const candles = j.map((a) => ({ t: Number(a[0]), o: Number(a[5]), h: Number(a[3]), l: Number(a[4]), c: Number(a[2]), v: Number(a[1]) }))
      .filter((c) => c.c > 0).sort((a, b) => a.t - b.t);
    poc = pocDariCandle(candles);
    tulisAtom(path.join(DIR, 'oi-deret.json'), { at: t0, poc, candles: candles.slice(-200) });
  } catch { /* diakui */ }

  const f1 = hitungF1({ strip, bobot: konfig.bobotF1 });

  const liputanVenue = f1.terms.map((x) => `${x.kunci}=${x.nVenue ?? 0}`).join(' · ');
  const payload = {
    at: t0, koin: KOIN, organ: 'radar-roso-v3-organ1',
    klaim: konfig.kontrak ? `MEKANIK DALANG — koin ${konfig.nama} (${konfig.rantai}) kontrak ${konfig.kontrak}` : 'kontrak NULL jujur — isi konfig.json',
    sumber: catatan,
    strip,
    f1,
    poc,
    catatanJujur: [
      `F1 v5 MULTI-VENUE (perintah pemilik 2026-12-18 — "semakin banyak venue, semakin kecil ruang blind spot"): setiap term = MEDIAN sampel lintas venue, liputan venue ${liputanVenue} — satu venue disekat/429/digiring TIDAK lagi bisa memutar radar`,
      'sampel di-reset tiap siklus — median membaca strip KINI, bukan campuran basi antar-siklus (perbaikan bug v5)',
      'DexScreener (tanpa kunci) = arus on-chain DEX beli/jual 24j masuk serokOnchain bobot 0.2 — pasangan tipis harga terdistorsi (mis. Mantle +31%) TIDAK masuk median premium, cukup jadi kesaksian arus',
      'taker skew kini dari jejak trade resmi (Bybit recent-trade taker sungguhan, satuan sah) — lsr_taker Gate tinggal sampel punggungan berlabel CAMPURAN',
      'LSR akun = median satuan resmi (Bybit account-ratio + Gate lsr_account) — bukan lagi tebakan',
      'delta OI 12j = median (Gate contract_stats 1h + Bybit open-interest history)',
      'likuidasi = median (Gate stats + klaster WS organ 2 bila ada kejadian); premium = median (BingX/MEXC/Bybit mark vs median harga spot lintas venue)',
      'delta OI 12j dari rentang titik 1j pertama yang >= 12 jam — bisa mundur lebih tua',
      'dompet tua & harga beli rantai belum tergali sampai pemilik mengisi konfig.dompetTua — NULL jujur',
    ],
  };
  tulisAtom(F_RADAR, payload);
  const hidup = catatan.filter((c) => c.status === 'HIDUP').length;
  console.log(`[radar-roso ${KOIN}] radar.json ditulis — sumber ${hidup}/${catatan.length} HIDUP · F1 ${f1.arah} skor ${f1.skor} · BBM ${f1.bbm}`);
}

if (SUKU) {
  await satuSiklus();
} else {
  for (;;) {
    try { await satuSiklus(); } catch (e) { console.log(`[radar-roso ${KOIN}] siklus gagal: ${e.message} — tetap hidup`); }
    await tidur(SIKLUS_MS);
  }
}
