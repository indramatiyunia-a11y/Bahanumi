#!/bin/bash
# Probe CAKUPAN VENUE ELSA perp + sumber likuidasi publik (tanpa API key)
# perintah pemilik 2026-12-18: "Cari pintu lain. Temukan sebanyak mungkin jalur alternatif."
# Semua endpoint publik / tanpa autentik. Hasil = FAKTA, bukan karangan.
P() { echo "===== $1 ====="; curl -sS -m 12 "$2" | head -c ${3:-900}; echo; echo; }

P "1. BYBIT linear instruments (ELSAUSDT)" "https://api.bybit.com/v5/market/instruments-info?category=linear&symbol=ELSAUSDT"
P "2. BYBIT ticker linear (mark, funding)" "https://api.bybit.com/v5/market/tickers?category=linear&symbol=ELSAUSDT"
P "3. OKX instruments SWAP (ELSA-USDT-SWAP)" "https://www.okx.com/api/v5/public/instruments?instType=SWAP&instId=ELSA-USDT-SWAP" 600
P "4. OKX ticker SWAP" "https://www.okx.com/api/v5/market/ticker?instId=ELSA-USDT-SWAP" 600
P "5. HTX linear swap contract (ELSA-USDT)" "https://api.hbdm.com/linear-swap-api/v1/swap_contract_info?contract_code=ELSA-USDT" 700
P "6. HTX likuidasi REST (swap_liquidation_orders)" "https://api.hbdm.com/linear-swap-api/v1/swap_liquidation_orders?contract_code=ELSA-USDT&page_size=5" 700
P "7. BITGET contracts (ELSAUSDT)" "https://api.bitget.com/api/v2/mix/market/contracts?productType=USDT-FUTURES&symbol=ELSAUSDT" 700
P "8. MEXC contract detail (ELSA_USDT)" "https://contract.mexc.com/api/v1/contract/detail?symbol=ELSA_USDT" 700
P "9. MEXC funding rate (ELSA_USDT)" "https://contract.mexc.com/api/v1/contract/funding_rate/ELSA_USDT" 400
P "10. COINEX futures v2 market (ELSAUSDT)" "https://api.coinex.com/v2/futures/market?state=active" 2000
P "11. BINGX ticker (konfirmasi venue lama)" "https://open-api.bingx.com/openApi/swap/v2/quote/premiumIndex?symbol=ELSA-USDT" 400
P "12. GATE contract (venue utama saat ini)" "https://api.gateio.ws/api/v4/futures/usdt/contracts/ELSA_USDT" 600
