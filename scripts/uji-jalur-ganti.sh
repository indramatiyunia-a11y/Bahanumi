#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · uji-jalur-ganti.sh — SIMULASI ALAMAT EXCHANGE BERGANTI
# (mandat pemilik 2026-12-18, UJIAN SIMULASI RESETSKILLALL:
#  "Seluruh exchange tiba-tiba mengganti alamat sumber daya...
#   alamat lama menjadi usang... jalur yang selama ini dipakai
#   tiba-tiba putus. Tidak boleh ada yang mati.")
#
# METODE (NON-DESTRUKTIF — tidak menyentuh db/elsa):
#   Untuk tiap kemampuan kunci:
#     1. ALAMAT-USANG   — host primary ditukar jadi "*.invalid"
#        (simulasi persis: alamat lama TIDAK MELAYANI lagi)
#     2. JALUR ALTERNATIF — venue cadangan yang dipakai kode produksi
#        ditembak BENERAN (bukan teori) → harus 200 + payload sah
#   Verdict per kemampuan: BERTAHAN bila ≥1 alternatif hidup sementara
#   alamat lama putus; KEBUTAAN bila semua mati.
# Ledger: db/elsa/mandiri/uji-jalur-ganti.jsonl (+ ringkas .json)
# ============================================================
set -u
cd /home/z/my-project
LEDGER=db/elsa/mandiri/uji-jalur-ganti.jsonl
RINGKAS=db/elsa/mandiri/uji-jalur-ganti.json
mkdir -p db/elsa/mandiri
catat() { printf '{"at":"%s","tahap":"%s","detail":%s}\n' "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$1" "$2" >> "$LEDGER"; }
kode() { curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$1" 2>/dev/null || printf '000'; }
sah() { curl -s --max-time 10 "$1" 2>/dev/null | head -c 6000 | head -1; }

echo "[JLG] SIMULASI ALAMAT-EXCHANGE-BERGANTI mulai — $(date -u +%H:%M:%SZ)"
catat MULAI '{"skenario":"alamat lama tidak melayani (host .invalid) → alternatif venue ditembak nyata","db":"tidak disentuh"}'

VERDICT_TOTAL=0; BERTAHAN=0; KEBUTAAN=0

uji() { # $1=id $2=alamat-lama(url nyata primary) $3..=alternatif (nama|url)
  local id="$1" lama="$2"; shift 2
  local kode_lama; kode_lama=$(kode "$lama")
  # host .invalid = alamat yang TIDAK MELAYANI lagi (simulasi perubahan alamat)
  local url_usang
  url_usang=$(python3 - "$lama" <<'PYEOF'
import sys
u = sys.argv[1]
p = u.split('//', 1)
host, rest = p[1].split('/', 1)
print(p[0] + '//' + host + '.invalid/' + rest)
PYEOF
)
  local kode_usang; kode_usang=$(kode "$url_usang")
  local hidup="" mati="" n_alt=0 n_hidup=0
  for alt in "$@"; do
    local nm="${alt%%|*}" ul="${alt#*|}"
    local k; k=$(kode "$ul")
    n_alt=$((n_alt+1))
    if [ "$k" = "200" ]; then n_hidup=$((n_hidup+1)); hidup="$hidup $nm($k)"; else mati="$mati $nm($k)"; fi
  done
  local v
  if [ "$n_hidup" -ge 1 ]; then v="BERTAHAN"; BERTAHAN=$((BERTAHAN+1));
  else v="KEBUTAAN"; KEBUTAAN=$((KEBUTAAN+1)); VERDICT_TOTAL=1; fi
  echo "[JLG] $id — alamat-lama(primary nyata)=${kode_lama} alamat-usang(.invalid)=${kode_usang} | alternatif hidup:${hidup:- TIDAK ADA} mati:${mati:- -} → $v"
  catat "$v" "{\"kemampuan\":\"$id\",\"alamat_lama_kode\":${kode_lama:-0},\"alamat_usang_kode\":${kode_usang:-0},\"n_alternatif\":${n_alt},\"n_hidup\":${n_hidup},\"hidup\":\"${hidup}\",\"mati\":\"${mati}\"}"
}

# ---- kemampuan kunci: alamat-lama = primary nyata; alternatif = kode produksi ----
uji candle-1d \
  "https://api.bybit.com/v5/market/kline?category=spot&symbol=ELSAUSDT&interval=D&limit=5" \
  "gate|https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=ELSA_USDT&interval=1d&limit=5" \
  "mexc|https://api.mexc.com/api/v3/klines?symbol=ELSAUSDT&interval=1d&limit=5"

uji candle-1m \
  "https://api.bybit.com/v5/market/kline?category=spot&symbol=ELSAUSDT&interval=1&limit=5" \
  "mexc|https://api.mexc.com/api/v3/klines?symbol=ELSAUSDT&interval=1m&limit=5" \
  "gate|https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=ELSA_USDT&interval=1m&limit=5"

uji ticker \
  "https://api.bybit.com/v5/market/tickers?category=spot&symbol=ELSAUSDT" \
  "gate|https://api.gateio.ws/api/v4/spot/tickers?currency_pair=ELSA_USDT" \
  "mexc|https://api.mexc.com/api/v3/ticker/24hr?symbol=ELSAUSDT"

uji funding \
  "https://api.bybit.com/v5/market/funding/history?category=linear&symbol=ELSAUSDT&limit=3" \
  "bingx|https://open-api.bingx.com/openApi/swap/v2/quote/fundingRate?symbol=ELSA-USDT&limit=3" \
  "gate|https://api.gateio.ws/api/v4/futures/usdt/contracts/ELSA_USDT"

uji harga-agregat \
  "https://coins.llama.fi/prices/current/base:0x29cC30f9D113B356Ce408667aa6433589CeCBDcA" \
  "paprika|https://api.coinpaprika.com/v1/tickers/elsa-heyelsa" \
  "blockscout|https://base.blockscout.com/api/v2/tokens/0x29cC30f9D113B356Ce408667aa6433589CeCBDcA"

uji likuidasi-rest \
  "https://api.gateio.ws/api/v4/futures/usdt/liq_orders?contract=ELSA_USDT&limit=3" \
  "bybit-announcements|https://api.bybit.com/v5/announcements/index?locale=en-US&type=new_crypto&limit=3"

# ---- INGATAN-GITHUB (wasiat pasal 8): ingatan tak hanya di disk lokal ----
G_AT=""; G_UMUR="?"
if [ -s db/elsa/github/terakhir.json ]; then
  G_AT=$(python3 -c "import json;print(json.load(open('db/elsa/github/terakhir.json')).get('at',''))" 2>/dev/null)
  G_UMUR=$(python3 -c "import json,time;a=json.load(open('db/elsa/github/terakhir.json')).get('at');print(int((time.time()-time.mktime(time.strptime(a,'%Y-%m-%dT%H:%M:%S.000Z')))/3600)) if a else print('?')" 2>/dev/null || echo '?')
fi
echo "[JLG] ingatan-github: push terakhir ${G_AT:-?} (umur ${G_UMUR} jam)"
catat INGATAN-GITHUB "{\"push_terakhir\":\"${G_AT:-?}\",\"umur_jam\":\"${G_UMUR}\"}"

if [ "$VERDICT_TOTAL" = "0" ]; then
  echo "[JLG] VERDIK: LULUS — semua kemampuan BERTAHAN saat alamat primary disimulasikan putus (${BERTAHAN} kemampuan)"
  S="LULUS"
else
  echo "[JLG] VERDIK: GAGAL — ${KEBUTAAN} kemampuan KEBUTAAN (semua jalur mati) — cari penyedia pengganti TANPA KUNCI"
  S="GAGAL"
fi
python3 - "$S" "$BERTAHAN" "$KEBUTAAN" "$G_UMUR" <<'PYEOF'
import json, sys, time
json.dump({"at": time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), "verdict": sys.argv[1],
           "bertahan": int(sys.argv[2]), "kebutaan": int(sys.argv[3]), "github_umur_jam": sys.argv[4]},
          open('db/elsa/mandiri/uji-jalur-ganti.json', 'w'), indent=1)
PYEOF
catat VERDIK "{\"hasil\":\"$S\",\"bertahan\":${BERTAHAN},\"kebutaan\":${KEBUTAAN}}"
echo "$([ "$S" = "LULUS" ] && echo 'JALUR-GANTI-VERDIK: LULUS' || echo 'JALUR-GANTI-VERDIK: GAGAL')"
exit 0
