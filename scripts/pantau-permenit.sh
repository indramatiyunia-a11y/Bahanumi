#!/usr/bin/env bash
# ============================================================
# GOLDEN ELSA · PANTAU-PERMENIT (V17) — MATA YANG TIDAK PERNAH KEDIP
# V17 (mandat tujuh 2026-11-28): menit-menitan hidup DI OTAK SERVER;
# GitHub hanyalah gudang salinan. Mata yang melihat server bisu WAJIB
# membangunkan otaknya sendiri (OTAK-DIBANGKITKAN) — otak tidak boleh
# tidur selagi mata terbuka. Target mutlak $100.000.000 ikut ditulis
# tiap menit (tonggak + cuanTotalPct dari kejar-cuan.json).
# Mandat pemilik 2026-11-27 (ke-enam): "harus ada yang setiap menit
# untuk pasar — pantau, pelajari, apakah berjalan, hasilnya gimana,
# kalau ternyata loss atau ternyata ada apa." + "fokus di koin lu,
# jangan ke koin manapun."
#
# TUGAS: tiap 60 DETIK, khusus ELSA/USDT, tanpa kuota, di dalam server:
#   1. PASAR (Bybit publik, langsung — tanpa lewat platform):
#      harga, ubah24j, funding, OI, momentum kline 1m, tape paus.
#   2. POSISI (localhost /api/elsa): PnL mengambang, ROE, ekuitas hidup.
#   3. PEMBELAJARAN per menit: bandingkan dengan menit lalu →
#      LOSS-NGECANG / CUAN-NGECANG / GERAK-KERAS / PAUS-LEWAT /
#      FUNDING-GESER / OI-GESER / MENGAMATI — ditulis ke jsonl.
#   4. BUKTI: db/elsa/mandiri/pantau-permenit.jsonl (rotasi 1440 menit
#      = satu hari penuh) + pantau-permenit-status.json (atomik, dibaca
#      endpoint /api/elsa/permenit).
# HUKUM: tidak boleh mati (semua gagal ditangkap); satu instansi (kunci
# dipegang supervisor lewat flock(1) -o — V22.1); tidak mengarang (angka
# hanya dari API hidup); ELSA/USDT SAJA.
# ============================================================
set -u
cd "$(dirname "$0")/.."
# V22.1 — RACUN FD-WARISAN GENERASI II DIMUSNAHKAN: dulu `exec 9>lock;
# flock -n 9` di sini — anak-anak (python/curl) MEWARISI fd 9; mata
# ditembak → python yatim tetap pegang kunci → mata penerus exit 0
# instan ×3 (bukti uji-B 2026-11-29T03:54:43-49Z: tiga baris kode=0).
# Kini singleton dipegang supervisor: flock(1) -o (fd tidak diwarisi).

SYMBOL="ELSAUSDT"
BYBIT="https://api.bybit.com"
URL_LOKAL="http://127.0.0.1:${PORT:-3000}/api/elsa"
DB="db/elsa/mandiri"
F_JSONL="$DB/pantau-permenit.jsonl"
F_STATUS="$DB/pantau-permenit-status.json"
mkdir -p "$DB"

# --- state menit lalu (harga, pnl, funding, oi) ---
S_HARGA=""; S_PNL=""; S_FUND=""; S_OI=""
DETAK_N=0

catat() { # $1=json satu baris
  printf '%s\n' "$1" >> "$F_JSONL"
  # rotasi: simpan 1440 menit terakhir (1 hari) — riwayat tidak boleh gemuk
  local n
  n=$(wc -l < "$F_JSONL" 2>/dev/null || echo 0)
  if [ "$n" -gt 1440 ]; then
    tail -n 1440 "$F_JSONL" > "$F_JSONL.tmp" && mv "$F_JSONL.tmp" "$F_JSONL"
  fi
}

pembanding() { # $1 nilai baru, $2 nilai lalu, $3 ambang → +1/-1/0
  python3 - "$1" "$2" "$3" <<'PY'
import sys
try: b, l, t = float(sys.argv[1]), float(sys.argv[2]), float(sys.argv[3])
except Exception: print(0); raise SystemExit
print(1 if b > l + t else (-1 if b < l - t else 0))
PY
}

while true; do
  AT=$(date -u +%Y-%m-%dT%H:%M:%SZ)
  TAGS=""
  KODE_LOKAL="000"
  HARGA=""; D24=""; FUND=""; OI=""; MOM5=""; PAUS=""; IMB=""
  PNL=""; ROE=""; EKUITAS=""; ARAH=""; ADA=""

  # ---------- 1) PASAR: Bybit publik langsung (spot+linear) ----------
  T=$(curl -s --max-time 10 "$BYBIT/v5/market/tickers?category=linear&symbol=$SYMBOL" 2>/dev/null || echo '')
  if [ -n "$T" ]; then
    read -r HARGA D24 FUND OI <<< "$(printf '%s' "$T" | python3 -c '
import json,sys
try:
  r=json.load(sys.stdin)["result"]["list"][0]
  print(r.get("lastPrice",""), float(r.get("price24hPcnt",0))*100, float(r.get("fundingRate",0))*100, r.get("openInterest",""))
except Exception: print("","","","")
' 2>/dev/null)"
  fi

  # momentum 5 menit: kline 1m terakhir 6
  K=$(curl -s --max-time 10 "$BYBIT/v5/market/kline?category=linear&symbol=$SYMBOL&interval=1&limit=6" 2>/dev/null || echo '')
  if [ -n "$K" ] && [ -n "$HARGA" ]; then
    MOM5=$(printf '%s' "$K" | python3 -c '
import json,sys
try:
  ls=json.load(sys.stdin)["result"]["list"]  # tertua→terbaru
  o=float(ls[0][1]); c=float(ls[-1][2])
  print(round((c-o)/o*100,3) if o else 0)
except Exception: print(0)
' 2>/dev/null)
  fi

  # tape paus: trade publik terakhir 50, total sisi beli vs jual ≥ $2000
  TR=$(curl -s --max-time 10 "$BYBIT/v5/market/recent-trade?category=linear&symbol=$SYMBOL&limit=50" 2>/dev/null || echo '')
  if [ -n "$TR" ]; then
    read -r PAUS IMB <<< "$(printf '%s' "$TR" | python3 -c '
import json,sys
try:
  ls=json.load(sys.stdin)["result"]["list"]
  beli=jual=0.0; besar=None
  for t in ls:
    v=float(t.get("size",0))*float(t.get("price",0) or 0)
    s=t.get("side","")
    if v>=2000:
      besar=f"{s} ${v:,.0f}"; break
    if s=="Buy": beli+=v
    elif s=="Sell": jual+=v
  tot=beli+jual
  imb=round((beli-jual)/tot*100,1) if tot else 0
  print(besar or "BIAS-BAJA", imb)
except Exception: print("BIAS-BAJA",0)
' 2>/dev/null)"
  fi

  # ---------- 2) POSISI: localhost /api/elsa (hukum 5) ----------
  # V17.1 — maksimal 2×20 dtk: server beku tidak boleh memperlambat mata;
  # kegagalan HTTP → dompet dibaca LANGSUNG dari file (bukti menit tetap ada).
  KODE_LOKAL="000"
  for _coba in 1 2; do
    KODE_LOKAL=$(curl -s -o /tmp/permenit-elsa.json -w '%{http_code}' --max-time 20 "$URL_LOKAL" 2>/dev/null)
    KODE_LOKAL=${KODE_LOKAL:-000}
    [ "$KODE_LOKAL" = "200" ] && break
    sleep 3
  done
  if [ "$KODE_LOKAL" = "200" ]; then
    read -r ADA ARAH PNL ROE EKUITAS HLOKAL <<< "$(python3 -c '
import json
try:
  d=json.load(open("/tmp/permenit-elsa.json"))
  dp=d.get("dompet",{}) or {}
  ps=dp.get("posisi",{}) or {}
  ada=bool(ps.get("arah"))
  print("YA" if ada else "TIDAK", ps.get("arah",""), ps.get("uPnl",""), ps.get("uPnlPct",""), dp.get("ekuitas",""), dp.get("mark",""))
except Exception: print("TIDAK","","","","","")
' 2>/dev/null)"
    # harga cadangan dari dompet.mark bila Bybit publik terganggu
    [ -z "$HARGA" ] && [ -n "$HLOKAL" ] && HARGA="$HLOKAL"
  fi
  # V17.1 — SERVER BISU/BEKU: PnL tetap dihitung dari FILE dompet.json (saldo +
  # posisi) dan mark Bybit — mata tidak boleh buta hanya karena otak tersendat.
  if [ "$KODE_LOKAL" != "200" ] && [ -n "$HARGA" ]; then
    read -r ADA ARAH PNL ROE EKUITAS <<< "$(python3 - "$HARGA" <<'PYF'
import json,sys
try:
  d=json.load(open('db/elsa/dompet.json')); p=d.get('posisi',{}) or {}
  arah=(str(p.get('arah') or '')).upper()
  if arah not in ('LONG','SHORT'):
    print('TIDAK','','','',''); raise SystemExit
  qty=float(p.get('qty',0) or 0); entry=float(p.get('entryVwap',0) or 0)
  mark=float(sys.argv[1])
  kur=d.get('kurva') or []
  dasar=float(kur[-1].get('ekuitas',0) or 0) if kur else float(d.get('saldo',0) or 0)
  if qty<=0 or entry<=0:
    print('TIDAK','','','',''); raise SystemExit
  tanda=1 if arah=='LONG' else -1
  pnl=(mark-entry)*qty*tanda; notional=entry*qty
  print('YA',arah,round(pnl,2),round(pnl/notional*100,2),round(dasar+pnl,2))
except Exception:
  print('TIDAK','','','','')
PYF
)"
  fi

  # ---------- 3) PEMBELAJARAN: bandingkan dengan menit lalu ----------
  KEJADIAN="MENGAMATI"
  if [ -n "$PNL" ] && [ -n "$S_PNL" ]; then
    D_PNL=$(pembanding "$PNL" "$S_PNL" 0.3)
    [ "$D_PNL" = "1" ] && { KEJADIAN="CUAN-NGECANG+$(python3 -c "print(round($PNL-$S_PNL,2))")"; TAGS="$TAGS CUAN"; }
    [ "$D_PNL" = "-1" ] && { KEJADIAN="LOSS-NGECANG-$(python3 -c "print(round(abs($PNL-$S_PNL),2))")"; TAGS="$TAGS LOSS"; }
  fi
  if [ -n "$HARGA" ] && [ -n "$S_HARGA" ]; then
    DH=$(pembanding "$HARGA" "$S_HARGA" 0)
    if [ "$DH" != "0" ]; then
      PCT=$(python3 -c "print(round(($HARGA-$S_HARGA)/$S_HARGA*100,3))" 2>/dev/null || echo 0)
      if python3 -c "exit(0 if abs($PCT)>=0.3 else 1)" 2>/dev/null; then
        KEJADIAN="$KEJADIAN|GERAK-KERAS-${PCT}%"; TAGS="$TAGS KERAS"
      fi
      # kejujuran arah: SHORT + harga naik = posisi TENTANG arus
      if [ "$ARAH" = "SHORT" ] && [ "$DH" = "1" ]; then TAGS="$TAGS SHORT-TENTANG"; fi
      if [ "$ARAH" = "LONG" ] && [ "$DH" = "-1" ]; then TAGS="$TAGS LONG-TENTANG"; fi
    fi
  fi
  [ -n "$PAUS" ] && [ "$PAUS" != "BIAS-BAJA" ] && { KEJADIAN="$KEJADIAN|PAUS-LEWAT($PAUS)"; TAGS="$TAGS PAUS"; }
  if [ -n "$FUND" ] && [ -n "$S_FUND" ]; then
    DF=$(pembanding "$FUND" "$S_FUND" 0.0005)
    [ "$DF" != "0" ] && { KEJADIAN="$KEJADIAN|FUNDING-GESER"; TAGS="$TAGS FUND"; }
  fi
  if [ -n "$OI" ] && [ -n "$S_OI" ]; then
    DOI=$(pembanding "$OI" "$S_OI" 0)
    if [ "$DOI" != "0" ] && python3 -c "exit(0 if abs($OI-$S_OI)/max($S_OI,1)*100>=2 else 1)" 2>/dev/null; then
      KEJADIAN="$KEJADIAN|OI-GESER"; TAGS="$TAGS OI"
    fi
  fi
  [ "$KODE_LOKAL" != "200" ] && { KEJADIAN="$KEJADIAN|SERVER-BISU($KODE_LOKAL)"; TAGS="$TAGS BISU"; }
  # V17 — mata membangunkan otaknya (idempoten: dev.sh singleton flock + PORT-IKAT)
  if [ "$KODE_LOKAL" != "200" ]; then
    (setsid nohup bash "$PWD/dev.sh" >> /tmp/elsa-devsh.out 2>&1 &)
    KEJADIAN="$KEJADIAN|OTAK-DIBANGKITKAN"; TAGS="$TAGS BANGUN"
  fi
  TAGS=$(echo "$TAGS" | xargs); [ -z "$TAGS" ] && TAGS="TENANG"

  # V17 — tonggak tangga cuan (target mutlak $100.000.000, mandat tujuh)
  # sumber utama: formulasi-pasar.json tanggaCuan (penyelam); cadangan cuanTotalPct: kejar-cuan.json (runtime)
  TONGGAK=""; KE_TONGGAK=""; CUAN_PCT=""
  read -r TONGGAK KE_TONGGAK CUAN_PCT <<< "$(python3 -c "
import json
try:
  d=json.load(open('db/elsa/mandiri/formulasi-pasar.json')).get('tanggaCuan',{}) or {}
  print(d.get('tonggakBerikut',''), d.get('persenKeTonggak',''), d.get('cuanTotalPct',''))
except Exception: print('','','')
" 2>/dev/null)"
  if [ -z "$CUAN_PCT" ]; then
    CUAN_PCT=$(python3 -c "
import json
try: print(json.load(open('db/elsa/mandiri/kejar-cuan.json')).get('cuanTotalPct',''))
except Exception: print('')
" 2>/dev/null)
  fi

  # ---------- 4) BUKTI ----------
  BARIS=$(python3 - "$AT" "$HARGA" "$D24" "$FUND" "$OI" "$MOM5" "$IMB" "$PAUS" "$ADA" "$ARAH" "$PNL" "$ROE" "$EKUITAS" "$KEJADIAN" "$TAGS" "$KODE_LOKAL" "$TONGGAK" "$KE_TONGGAK" "$CUAN_PCT" 2>/dev/null <<'PY'
import json,sys
v=sys.argv
f=lambda x: (float(x) if x not in ("","None",None) else None)
row={"at":v[1],"harga":f(v[2]),"ubah24jPct":f(v[3]),"fundingPct":f(v[4]),"oi":f(v[5]),
     "momen5mPct":f(v[6]),"imbBeliPct":f(v[7]),"paus":v[8],"posisiAda":v[9]=="YA","arah":v[10],
     "pnlUsd":f(v[11]),"roePct":f(v[12]),"ekuitasUsd":f(v[13]),
     "kejadian":v[14],"tag":v[15],"serverKode":v[16],"fokus":"ELSA/USDT",
     "tonggak":f(v[17]),"keTonggakPct":f(v[18]),"cuanTotalPct":f(v[19]),"targetUsd":100000000}
print(json.dumps(row,separators=(',',':')))
PY
) 
  if [ -n "$BARIS" ]; then
    catat "$BARIS"
    printf '%s\n' "$BARIS" > "$F_STATUS.tmp" && mv "$F_STATUS.tmp" "$F_STATUS"
  else
    catat "$(printf '{"at":"%s","kejadian":"PENCATAT-TERSANDUNG","catatan":"python gagal merakit baris — dicatat jujur, menit depan coba lagi"}' "$AT")"
  fi

  # state untuk menit berikut
  S_HARGA="$HARGA"; S_PNL="$PNL"; S_FUND="$FUND"; S_OI="$OI"

  # ---------- 5) SINK GITHUB TIAP 5 MENIT (mandat ke-7: "di GitHub tidak ada
  # update di folder Elsa" — folder Elsa harus hidup, HANYA di dalam Elsa/) ----------
  DETAK_N=$(( DETAK_N + 1 ))
  if [ $(( DETAK_N % 5 )) -eq 0 ]; then
    (
      exec 8>/tmp/elsa-sink.lock
      flock -n 8 || exit 0  # sink lain/daemon sedang push — biarkan yang itu
      bash scripts/github-update.sh "permenit sink $(date -u +%H:%M)Z — gudang Elsa menerima salinan: harga ${HARGA:-?} pnl ${PNL:-?} ekuitas ${EKUITAS:-?} tonggak ${TONGGAK:-?} cuan ${CUAN_PCT:-?}% (${KEJADIAN%%|*})" >> /tmp/elsa-sink.out 2>&1
    ) &
  fi

  sleep 60
done
