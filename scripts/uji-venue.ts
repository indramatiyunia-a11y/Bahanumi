/** UJI VENUE — endpoint mana yang hidup (BUKTI jaringan nyata) */
const endpoints: [string, string][] = [
  ['bybit-ticker-linear', 'https://api.bybit.com/v5/market/tickers?category=linear&symbol=ELSAUSDT'],
  ['gate-contract', 'https://api.gateio.ws/api/v4/futures/usdt/contracts/ELSA_USDT'],
  ['gate-ticker', 'https://api.gateio.ws/api/v4/futures/usdt/tickers?contract=ELSA_USDT'],
  ['gate-stats-15m', 'https://api.gateio.ws/api/v4/futures/usdt/contract_stats?contract=ELSA_USDT&interval=15m'],
  ['bitget-oi', 'https://api.bitget.com/api/v2/mix/market/open-interest?symbol=ELSAUSDT&productType=USDT-FUTURES'],
  ['bitget-funding', 'https://api.bitget.com/api/v2/mix/market/current-fund-rate?symbol=ELSAUSDT&productType=USDT-FUTURES'],
  ['bitget-ticker', 'https://api.bitget.com/api/v2/mix/market/tickers?productType=USDT-FUTURES'],
  ['bitget-candles', 'https://api.bitget.com/api/v2/mix/market/candles?symbol=ELSAUSDT&granularity=1h&limit=48&productType=USDT-FUTURES'],
  ['bitget-trades', 'https://api.bitget.com/api/v2/mix/market/recent-trades?symbol=ELSAUSDT&productType=USDT-FUTURES&limit=100'],
  ['bingx-ticker', 'https://open-api.bingx.com/openApi/swap/v2/quote/ticker?symbol=ELSA-USDT'],
  ['bingx-trades', 'https://open-api.bingx.com/openApi/swap/v2/quote/trades?symbol=ELSA-USDT&limit=100'],
  ['bingx-kline', 'https://open-api.bingx.com/openApi/swap/v2/quote/klines?symbol=ELSA-USDT&interval=1h&limit=48'],
  ['toobit-ticker', 'https://api.toobit.com/quote/v1/ticker/24hr?symbol=ELSAUSDT'],
  ['toobit-kline', 'https://api.toobit.com/quote/v1/klines?symbol=ELSAUSDT&interval=1h&limit=48'],
  ['mexc-spot', 'https://api.mexc.com/api/v3/ticker/24hr?symbol=ELSAUSDT'],
  ['upbit-krw', 'https://api.upbit.com/v1/ticker?markets=KRW-ELSA'],
  ['gate-spot-ticker', 'https://api.gateio.ws/api/v4/spot/tickers?currency_pair=ELSA_USDT'],
  ['gate-spot-candles', 'https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=ELSA_USDT&interval=1h&limit=48'],
  ['coingecko-krw', 'https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=krw'],
];
async function main() {
  for (const [nama, url] of endpoints) {
    const t0 = Date.now();
    try {
      const ac = new AbortController();
      const tmr = setTimeout(() => ac.abort(), 9000);
      const res = await fetch(url, { signal: ac.signal, cache: 'no-store', headers: { accept: 'application/json' } });
      clearTimeout(tmr);
      const txt = await res.text();
      let info = `HTTP ${res.status}`;
      if (res.ok) {
        try {
          const j = JSON.parse(txt);
          const n = Array.isArray(j) ? j.length : j.data?.length ?? Object.keys(j).length;
          info += ` · data ok (${n})`;
        } catch { info += ' · non-json'; }
      }
      console.log(`[HIDUP?] ${nama.padEnd(20)} ${info} (${Date.now() - t0}ms)`);
    } catch (e) {
      console.log(`[MATI]   ${nama.padEnd(20)} ${e instanceof Error ? e.message : e} (${Date.now() - t0}ms)`);
    }
  }
}
main();
