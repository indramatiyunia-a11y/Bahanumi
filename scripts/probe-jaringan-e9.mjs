#!/usr/bin/env node
// PROBE JARINGAN SUMBER E9 — mandat 1a28782ef4a5a4ed
// Uji konektivitas NYATA semua kandidat sumber publik tanpa-kunci sebelum
// integrasi ke sumber.ts. Bukti HTTP, bukan karangan. Timeout 10s per sumber.
const K = '0x29cC30f9D113B356Ce408667aa6433589CeCBDcA'; // kontrak ELSA Base
const UA = { accept: 'application/json', 'user-agent': 'Mozilla/5.0 (compatible; ELSA-probe)' };

async function cek(nama, url, opsi = {}) {
  const t0 = Date.now();
  try {
    const r = await fetch(url, { ...opsi, signal: AbortSignal.timeout(10_000), headers: { ...UA, ...(opsi.headers ?? {}) } });
    const ms = Date.now() - t0;
    const ct = r.headers.get('content-type') ?? '';
    let isi = '';
    if (ct.includes('json')) isi = JSON.stringify(await r.json()).slice(0, 300);
    else isi = (await r.text()).slice(0, 200).replace(/\s+/g, ' ');
    console.log(`${r.ok ? 'OK  ' : 'GAGAL'} ${nama} [${r.status}] ${ms}ms :: ${isi}`);
  } catch (e) {
    console.log(`ERR  ${nama} :: ${e.message.slice(0, 90)}`);
  }
}

async function cekPost(nama, url, body) {
  const t0 = Date.now();
  try {
    const r = await fetch(url, {
      method: 'POST', headers: { ...UA, 'content-type': 'application/json' },
      body: JSON.stringify(body), signal: AbortSignal.timeout(10_000),
    });
    const ms = Date.now() - t0;
    const isi = await r.text();
    console.log(`${r.ok ? 'OK  ' : 'GAGAL'} ${nama} [${r.status}] ${ms}ms :: ${isi.slice(0, 300).replace(/\s+/g, ' ')}`);
  } catch (e) {
    console.log(`ERR  ${nama} :: ${e.message.slice(0, 90)}`);
  }
}

console.log('=== SENTIMEN ===');
await cek('FNG alternative.me', 'https://api.alternative.me/fng/?limit=3');

console.log('=== HARGA PEMBANDING INDEPENDEN ===');
await cek('DeFiLlama coins (base:ELSA)', `https://coins.llama.fi/prices/current/base:${K}`);
await cek('CoinPaprika search ELSA', 'https://api.coinpaprika.com/v1/search?q=elsa&c=currencies&limit=5');
await cek('CryptoCompare min-api price', 'https://min-api.cryptocompare.com/data/price?fsym=ELSA&tsyms=USD');
await cek('CoinLore search', 'https://api.coinlore.net/api/search/?q=elsa');
await cek('CoinCap v3 (tanpa key)', 'https://rest.coincap.io/v3/assets/elsa');

console.log('=== ON-CHAIN EXPLORER (padanan Etherscan/Bubblemaps) ===');
await cek('Blockscout Base stats', 'https://base.blockscout.com/api/v2/stats');
await cek('Blockscout Base holders top', `https://base.blockscout.com/api/v2/tokens/${K}/holders`);
await cek('Blockscout Base token info', `https://base.blockscout.com/api/v2/tokens/${K}`);
await cek('Ankr multichain getTokenHolders', 'https://rpc.ankr.com/multichain');
await cekPost('Ankr ankr_getTokenHolders', 'https://rpc.ankr.com/multichain', {
  jsonrpc: '2.0', id: 1, method: 'ankr_getTokenHolders',
  params: { blockchain: 'base', contractAddress: K, pageSize: 5 },
});

console.log('=== BERITA RSS (padanan CryptoPanic) ===');
await cek('Google News RSS "ELSA crypto"', 'https://news.google.com/rss/search?q=%22ELSA%22+crypto+token&hl=id&gl=ID&ceid=ID:id');
await cek('Cointelegraph RSS', 'https://cointelegraph.com/rss');
await cek('CoinDesk RSS', 'https://www.coindesk.com/arc/outboundfeeds/rss/');
await cek('Decrypt RSS', 'https://decrypt.co/feed');

console.log('=== KONTEKS PASAR ===');
await cek('DeFiLlama chains (Base TVL)', 'https://api.llama.fi/v2/chains');
console.log('probe selesai');
