#!/usr/bin/env bash
# PROBE-2: pool DEX ELSA di Base + getReserves via RPC (harga ciapan sendiri)
# + funding history Gate perp + bentuk payload Poloniex penuh.
cd /home/z/my-project
UA='Mozilla/5.0 (compatible; ELSA-SadapTertinggi/1.0)'
KONTRAK=0x29cC30f9D113B356Ce408667aa6433589CeCBDcA
echo "=== GECKOTERMINAL POOLS (cari alamat pool utama + dex id) ==="
GT=$(curl -s --max-time 10 -A "$UA" "https://api.geckoterminal.com/api/v2/networks/base/tokens/$KONTRAK/pools?sort=h24_volume_usd_liquidity_desc")
echo "$GT" | python3 -c '
import json,sys
try:
    d=json.load(sys.stdin)
    for p in d.get("data",[])[:3]:
        a=p.get("attributes",{})
        rel=p.get("relationships",{}).get("dex",{}).get("data",{}).get("id","?")
        print("pool:",a.get("address"),"· dex:",rel,"· harga_usd:",a.get("base_token_price_usd"),"· likuid:",a.get("reserve_in_usd"),"· pooltype:",a.get("pool_created_at") is not None)
except Exception as e: print("PARSE-GAGAL:",e, file=sys.stderr)'
echo "=== GATE FUNDING HISTORY PUBLIK ==="
curl -s --max-time 8 -A "$UA" "https://api.gateio.ws/api/v4/futures/usdt/funding_history?contract=ELSA_USDT&limit=10" | head -c 300; echo
echo "=== GATE TICKER PERP (funding kini + OI) ==="
curl -s --max-time 8 -A "$UA" "https://api.gateio.ws/api/v4/futures/usdt/tickers?contract=ELSA_USDT" | head -c 400; echo
echo "=== POLONIEX BENTUK PENUH ==="
curl -s --max-time 8 -A "$UA" "https://api.poloniex.com/markets/ELSA_USDT/orderBook" | python3 -c '
import json,sys
d=json.load(sys.stdin)
print("keys:",list(d.keys()))
for k in ("bids","asks"):
    v=d.get(k,[])
    print(k,"len:",len(v),"elem0..3:",v[:4])'
echo "=== KUCOIN BENTUK ==="
curl -s --max-time 8 -A "$UA" "https://api.kucoin.com/api/v1/market/orderbook/level2_20?symbol=ELSA-USDT" | python3 -c '
import json,sys
d=json.load(sys.stdin)
r=d.get("data",{})
print("code:",d.get("code"),"keys:",list(r.keys()))
for k in ("bids","asks"):
    v=r.get(k,[])
    print(k,"len:",len(v),"elem0:",v[0] if v else None)'
echo "=== BITRUE BENTUK ==="
curl -s --max-time 8 -A "$UA" "https://openapi.bitrue.com/api/v1/depth?symbol=ELSAUSDT&limit=20" | python3 -c '
import json,sys
d=json.load(sys.stdin)
print("keys:",list(d.keys()))
for k in ("bids","asks"):
    v=d.get(k,[])
    print(k,"len:",len(v),"elem0:",v[0] if v else None)'
echo "=== GATE PERP BENTUK ==="
curl -s --max-time 8 -A "$UA" "https://api.gateio.ws/api/v4/futures/usdt/order_book?contract=ELSA_USDT&limit=10" | python3 -c '
import json,sys
d=json.load(sys.stdin)
print("keys:",list(d.keys()))
for k in ("bids","asks"):
    v=d.get(k,[])
    print(k,"len:",len(v),"elem0:",v[0] if v else None)'
