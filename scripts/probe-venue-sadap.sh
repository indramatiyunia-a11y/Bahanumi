#!/usr/bin/env bash
# PROBE VENUE/SUMBER KANDIDAT SADAP v2 — jujur: hanya yang menjawab dari
# tubuh ini yang ditanam. Nama|URL dibaca dari baris, HTTP code + 90 byte
# pertama dicetak. Tanpa angka rekaan.
cd /home/z/my-project
while IFS='|' read -r NAMA URL; do
  [ -z "$NAMA" ] && continue
  OUT=$(curl -s --max-time 8 -A 'Mozilla/5.0 (compatible; ELSA-SadapTertinggi/1.0)' -w '\n__%{http_code}__' "$URL" 2>/dev/null | tail -c 400)
  KODE=$(echo "$OUT" | grep -o '__[0-9]*__' | tail -1 | tr -d '_')
  KIRING=$(echo "$OUT" | sed 's/__[0-9]*__//' | tr -d '\n' | head -c 90)
  echo "== $NAMA => HTTP ${KODE:-000} :: ${KIRING}"
done <<'DAFTAR'
KuCoin_spot|https://api.kucoin.com/api/v1/market/orderbook/level2_20?symbol=ELSA-USDT
OKX_spot|https://www.okx.com/api/v5/market/books?instId=ELSA-USDT
Binance_spot|https://api.binance.com/api/v3/depth?symbol=ELSAUSDT&limit=20
BitMart_spot|https://api-cloud.bitmart.com/spot/quotation/v3/books?symbol=ELSA_USDT
DigiFinex_spot|https://openapi.digifinex.com/v3/order/book?symbol=elsa_usdt&limit=20
AscendEX_spot|https://ascendex.com/api/pro/v1/depth?symbol=ELSA/USDT
Poloniex_spot|https://api.poloniex.com/markets/ELSA_USDT/orderBook
Bitrue_spot|https://openapi.bitrue.com/api/v1/depth?symbol=ELSAUSDT&limit=50
CoinW_spot|https://api.coinw.com/api/v1/public?command=poll&symbol=elsa_usdt
Tapbit_spot|https://api.tapbit.com/spot/quote/v1/depth?symbol=ELSAUSDT&limit=50
Gate_perp|https://api.gateio.ws/api/v4/futures/usdt/order_book?contract=ELSA_USDT&limit=50
Gate_perp_info|https://api.gateio.ws/api/v4/futures/usdt/contracts/ELSA_USDT
HTX_perp|https://api.hbdm.com/linear-swap-ex/market/depth?contract_code=ELSA-USDT&type=step0
KuCoin_perp|https://api.kucoin.com/api/v1/contract/orderBook?symbol=ELSAUSDTM
MEXC_perp|https://contract.mexc.com/api/v1/contract/depth?symbol=ELSA_USDT
MEXC_funding_hist|https://contract.mexc.com/api/v1/contract/funding/rate/history?symbol=ELSA_USDT&page_size=50
CoinEx_perp|https://api.coinex.com/futures/v2/market/depth?market=ELSAUSDT&limit=20
CoinEx_funding_hist|https://api.coinex.com/futures/v2/market/funding-history?market=ELSAUSDT&page=1&limit=50
Toobit_funding|https://api.toobit.com/quote/v1/fundingRate?symbol=ELSAUSDT
Bitget_spot|https://api.bitget.com/api/v2/spot/market/orderbook?symbol=ELSAUSDT&type=step0&limit=50
Ourbit_spot|https://api.ourbit.com/api/v3/depth?symbol=ELSAUSDT&limit=50
Superex_spot|https://api.superex.live/api/v3/depth?symbol=ELSAUSDT&limit=50
DAFTAR
echo "=== ON-CHAIN SELF-BUILT ==="
for NAMA_URL in \
  "BaseRPC_mainnet|https://mainnet.base.org" \
  "BaseRPC_llamarpc|https://base.llamarpc.com" \
  "BaseRPC_publicnode|https://base-rpc.publicnode.com"; do
  NAMA="${NAMA_URL%%|*}"; URL="${NAMA_URL#*|}"
  BODY='{"jsonrpc":"2.0","id":1,"method":"eth_blockNumber","params":[]}'
  OUT=$(curl -s --max-time 8 -X POST -H 'Content-Type: application/json' -d "$BODY" "$URL" 2>/dev/null | head -c 120)
  echo "== $NAMA => ${OUT:-TAK-JAWAB}"
done
echo "=== BLOCKSCOUT HOLDERS ==="
curl -s --max-time 8 "https://base.blockscout.com/api/v2/tokens/0x29cC30f9D113B356Ce408667aa6433589CeCBDcA/holders" 2>/dev/null | head -c 200; echo
curl -s --max-time 8 "https://base.blockscout.com/api/v2/tokens/0x29cC30f9D113B356Ce408667aa6433589CeCBDcA/counters" 2>/dev/null | head -c 200; echo
