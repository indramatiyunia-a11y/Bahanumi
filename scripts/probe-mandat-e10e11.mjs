// PROBE MANDAT E10/E11/MOSSAD/GURU — uji konektivitas endpoint publik tanpa-kunci
// jalur sah saja; hasil jujur HIDUP/DITOLAK dicetak JSON ke stdout.
const UA = 'Mozilla/5.0 (compatible; ELSA-probe/1.0)';
const K = 'ELSAUSDT', KG = 'ELSA_USDT', KO = 'ELSA-USDT-SWAP';
const KONTRAK = '0x29cC30f9D113B356Ce408667aa6433589CeCBDcA';

async function uji(nama, url, opt = {}) {
  const t0 = Date.now();
  try {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), 12000);
    const res = await fetch(url, { signal: ac.signal, headers: { accept: 'application/json, application/xml, text/*, */*', 'user-agent': UA, ...(opt.headers ?? {}) } });
    clearTimeout(t);
    const ms = Date.now() - t0;
    const ct = res.headers.get('content-type') ?? '';
    let body;
    if (ct.includes('json')) body = await res.json();
    else body = (await res.text()).slice(0, 400);
    if (!res.ok) { console.log(JSON.stringify({ nama, status: 'DITOLAK', http: res.status, ms })); return; }
    // ekstrak ringkasan kecil supaya terbaca
    let intip = '';
    if (Array.isArray(body)) intip = `array ${body.length}`;
    else if (body && typeof body === 'object') {
      const b = body;
      if (b.retCode !== undefined) intip = `retCode ${b.retCode} · list ${Array.isArray(b.result?.list) ? b.result.list.length : '?'}${Array.isArray(b.result?.list) && b.result.list.length ? ' · sampel ' + JSON.stringify(b.result.list[0]).slice(0, 160) : ''}`;
      else if (b.items) intip = `items ${b.items.length} · sampel ${JSON.stringify(b.items[0] ?? null).slice(0, 200)}`;
      else if (b.data) intip = `data ${JSON.stringify(b.data).slice(0, 180)}`;
      else intip = JSON.stringify(body).slice(0, 200);
    } else intip = String(body).slice(0, 120);
    console.log(JSON.stringify({ nama, status: 'HIDUP', http: res.status, ms, intip }));
  } catch (e) {
    console.log(JSON.stringify({ nama, status: 'DITOLAK', ms: Date.now() - t0, gagal: (e?.message ?? String(e)).slice(0, 90) }));
  }
}

const urut = [
  // --- E11: likuidasi RIIL multi venue ---
  ['bybit-liq', `https://api.bybit.com/v5/market/liquidation?category=linear&symbol=${K}&limit=50`],
  ['gate-liq-orders', `https://api.gateio.ws/api/v4/futures/usdt/liq_orders?contract=${KG}&limit=50`],
  ['okx-liq-orders', `https://www.okx.com/api/v5/public/liquidation-orders?instType=SWAP&instId=${KO}&state=filled&limit=20`],
  ['binance-forceOrders', `https://fapi.binance.com/fapi/v1/forceOrders?symbol=${K}&limit=50`],
  // --- E10: on-chain identitas & riwayat ---
  ['blockscout-transfers', `https://base.blockscout.com/api/v2/tokens/${KONTRAK}/transfers/?limit=50`],
  ['blockscout-address-tags', `https://base.blockscout.com/api/v2/addresses/0x5270d0d9e5b0ab9c0a1c4a4b2bc0be6d1e6d5d5d`],
  ['blockscout-holders-p2', `https://base.blockscout.com/api/v2/tokens/${KONTRAK}/holders?filter=erc20_address&page=2`],
  // --- MOSSAD: LSR terstruktur + KRW + lintas venue langsung ---
  ['bybit-account-ratio-1h', `https://api.bybit.com/v5/market/account-ratio?category=linear&symbol=${K}&period=1h&limit=30`],
  ['gate-ls-users', `https://api.gateio.ws/api/v4/futures/usdt/contracts/${KG}`],
  ['upbit-ticker-krw', 'https://api.upbit.com/v1/ticker?markets=KRW-ELSA'],
  ['mexc-ticker', 'https://api.mexc.com/api/v3/ticker/24hr?symbol=ELSAUSDT'],
  // --- GURU: berita multi-sumber + pengumuman resmi ---
  ['bybit-announcements', 'https://api.bybit.com/v5/market/announcements?locale=en-US&filterByCategory=listingAnnouncement&limit=20'],
  ['binance-cms-listing', 'https://www.binance.com/bapi/composite/v1/public/cms/article/list/query?type=1&pageNo=1&pageSize=10&catalogId=48'],
  ['rss-cryptoslate', 'https://cryptoslate.com/feed/'],
  ['rss-bitcoincom', 'https://news.bitcoin.com/feed/'],
  ['rss-googlenews-en', 'https://news.google.com/rss/search?q=HeyElsa+ELSA+token&hl=en-US&gl=US&ceid=US:en'],
];
for (const [nama, url] of urut) {
  await uji(nama, url);
  await new Promise((r) => setTimeout(r, 300));
}
console.log('PROBE-SELESAI');
