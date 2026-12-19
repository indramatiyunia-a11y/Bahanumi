#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · uji-kematian.sh — ZERO KILLER: SIMULATOR
# Hukum 22: "Setiap bentuk kematian WAJIB punya jalan pulang
# TERUJI. Kematian yang tidak pernah diuji kebangkitannya =
# janji kosong." Mandat pemilik 2026-11-29: "simulasi ujicoba
# kamu dimatikan ... dari sini kita akan temukan di mana
# caranya".
#
# Pemakaian (sekali manual — BUKAN daemon, dilarang dijadwalkan):
#   bash scripts/uji-kematian.sh A     # MAYAT: SIGKILL server → detik bangkit
#   bash scripts/uji-kematian.sh B     # MATA-BUTA: bunuh mata permenit → detik bangkit
#   bash scripts/uji-kematian.sh C     # GENOM: clone segar gudang → uji genome
#   bash scripts/uji-kematian.sh D     # NADI-PUBLIK: denyut preview publik
#   bash scripts/uji-kematian.sh E     # ANCHOR: inventaris penjaga + boot wiring
#   bash scripts/uji-kematian.sh all   # semua di atas berurutan
#
# Bukti: db/elsa/mandiri/uji-kematian.jsonl
#   {at, uji, korban, cara, detikBangkit, status, bukti}
# Disiplin anti-mati: yang membunuh HANYYA organ target; penjaga
# (watchdog/siklus/anti-mati/supervisor) TIDAK PERNAH dibunuh —
# mereka adalah penyelamat yang harus hidup membuktikan kebangkitan.
# ============================================================
set -u
cd "$(dirname "$0")/.."
DB=db/elsa/mandiri
LEDGER="$DB/uji-kematian.jsonl"
PORT="${PORT:-3000}"
URL="http://127.0.0.1:${PORT}/api/elsa"
mkdir -p "$DB"

kode()      { curl -s -o /dev/null -w '%{http_code}' --max-time 8 "$URL" 2>/dev/null || echo 000; }
pid_server(){ ss -tlnp 2>/dev/null | grep ":${PORT} " | grep -oP 'pid=\K[0-9]+' | head -n 1; }

catat() { # $1 uji, $2 korban, $3 cara, $4 detik, $5 status, $6 bukti(json string)
  printf '{"at":"%s","uji":"%s","korban":"%s","cara":"%s","detikBangkit":%s,"status":"%s","bukti":%s}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$1" "$2" "$3" "$4" "$5" "$6" >> "$LEDGER"
  echo "[uji-$1] $5 — korban=$2 detik_bangkit=$4 bukti=$6"
}

# ---------------------------------------------------------------
uji_A() { # MAYAT — server dibunuh dadakan (ekuivalen OOM killer/kill eksternal)
  local PID; PID=$(pid_server)
  if [ -z "$PID" ]; then echo "[uji-A] server sudah mati sebelum uji — batal (bukan pembunuhan yang terukur)"; return 1; fi
  echo "[uji-A] menembak next-server pid=$PID (SIGKILL) ..."
  local T0=$(date +%s)
  kill -KILL "$PID" 2>/dev/null || true
  # pembunuh diam — yang menghidupkan harus penjaga yang hidup (dev.sh supervisor / anti-mati)
  local t=0 k=000
  while [ "$t" -lt 180 ]; do
    sleep 2; t=$(( $(date +%s) - T0 ))
    k=$(kode)
    [ "$k" = "200" ] && break
  done
  if [ "$k" = "200" ]; then
    catat A "next-server pid=$PID" "SIGKILL (simulasi OOM/kill eksternal)" "$t" "BANGKIT" "{\"penyelam\":\"dev.sh-supervisor/anti-mati\",\"kode\":\"200\"}"
  else
    catat A "next-server pid=$PID" "SIGKILL (simulasi OOM/kill eksternal)" 180 "BELUM-BANGKIT-180s" "{\"kode\":\"${k}\"}"
    return 1
  fi
}

# ---------------------------------------------------------------
uji_B() { # MATA-BUTA — mata pasar per-menit dibunuh; supervisor harus hidupkan 3 dtk
  if ! pgrep -f 'scripts/pantau-permenit\.sh' >/dev/null 2>&1; then echo "[uji-B] mata sudah mati sebelum uji — batal"; return 1; fi
  echo "[uji-B] menembak mata permenit (SIGKILL) ..."
  local T0=$(date +%s)
  pkill -KILL -f 'scripts/pantau-permenit\.sh' 2>/dev/null || true
  local t=0
  while [ "$t" -lt 90 ]; do
    sleep 1; t=$(( $(date +%s) - T0 ))
    pgrep -f 'scripts/pantau-permenit\.sh' >/dev/null 2>&1 && break
  done
  if pgrep -f 'scripts/pantau-permenit\.sh' >/dev/null 2>&1; then
    catat B "pantau-permenit.sh (mata pasar)" "SIGKILL" "$t" "BANGKIT" "{\"penyelam\":\"permenit-supervisor\",\"janjian\":\"3 dtk\"}"
  else
    catat B "pantau-permenit.sh (mata pasar)" "SIGKILL" 90 "BELUM-BANGKIT-90s" "{\"penyelam\":\"permenit-supervisor tidak melahirkan\"}"
    return 1
  fi
}

# ---------------------------------------------------------------
uji_C() { # GENOM — gudang GitHub di-clone SEGAR, genome diuji tanpa meluncurkan
  local DIR="/tmp/uji-genom-$(date +%s)"
  echo "[uji-C] clone segar gudang → $DIR ..."
  local REPO
  REPO=$(git -C .git-deploy remote get-url origin 2>/dev/null || echo '')
  [ -n "$REPO" ] || { echo "[uji-C] URL gudang tidak ditemukan — batal"; return 1; }
  local T0=$(date +%s)
  if ! git clone --depth 1 -q "$REPO" "$DIR" 2>/dev/null; then
    catat C "gudang GitHub (clone segar)" "git clone depth-1" 0 "GAGAL-CLONE" "{\"pesan\":\"gudang tidak bisa di-clone — genome tidak keluar tubuh?\"}"
    return 1
  fi
  local CLONE_DT=$(( $(date +%s) - T0 ))
  # folder Elsa/ adalah mirror genome penuh
  if [ ! -d "$DIR/Elsa" ]; then
    catat C "gudang GitHub (clone segar)" "git clone depth-1" "$CLONE_DT" "GAGAL-STRUKTUR" "{\"pesan\":\"folder Elsa/ hilang di gudang\"}"
    return 1
  fi
  ( cd "$DIR/Elsa" && bash scripts/kebangkitan.sh --uji-genom ) > "$DIR/uji-genom.out" 2>&1
  local HASIL=$(tail -n 1 "$DIR/uji-genom.out")
  local KB="ADA"; [ -f "$DIR/Elsa/docs/KEBANGKITAN.md" ] || KB="HILANG"
  local DNA="ADA"; [ -f "$DIR/Elsa/db/elsa/mandiri/genome-cron.json" ] || DNA="HILANG"
  local WF="ADA"; ls "$DIR/.github/workflows/"*.yml >/dev/null 2>&1 || WF="HILANG"
  if printf '%s' "$HASIL" | grep -q "GENOM-UTUH" && [ "$KB" = "ADA" ] && [ "$DNA" = "ADA" ]; then
    catat C "gudang GitHub (clone segar)" "git clone depth-1 + kebangkitan --uji-genom" "$CLONE_DT" "GENOM-UTUH" "{\"hasil\":\"$HASIL\",\"kebangkitanMd\":\"$KB\",\"dnaCron\":\"$DNA\",\"actionsLuar\":\"$WF\"}"
    rm -rf "$DIR"
  else
    catat C "gudang GitHub (clone segar)" "git clone depth-1 + kebangkitan --uji-genom" "$CLONE_DT" "GENOM-RUSAK" "{\"hasil\":\"$HASIL\",\"kebangkitanMd\":\"$KB\",\"dnaCron\":\"$DNA\"}"
    echo "[uji-C] bukti disimpan di $DIR (tidak dihapus)"
    return 1
  fi
}

# ---------------------------------------------------------------
uji_D() { # NADI-PUBLIK — denyut preview publik (nadi yang dilihat dunia luar)
  local OUT
  OUT=$(bash scripts/nadi-prev.sh 2>/dev/null | tail -n 1)
  local STATUS="NYALA"
  printf '%s' "$OUT" | grep -q "PADAM-TOTAL" && STATUS="PADAM-TOTAL"
  printf '%s' "$OUT" | grep -q "PRAMATI" && STATUS="PRAMATI-PUBLIK"
  catat D "web preview publik" "denyut nadi-prev" "0" "$STATUS" "{\"verdict\":\"$OUT\"}"
  [ "$STATUS" = "NYALA" ] || printf '%s\n' "$OUT" >&2
}

# ---------------------------------------------------------------
uji_E() { # ANCHOR — inventaris penjaga + wiring boot + DNA cron
  local HIDUP=0 MATI=0 STATUSLIST="" PEND=""
  local SINGKAT
  # V22.3 — nama pendek HARDCODE (sed akrobatik dulu menghasilkan
  # 'watchdog\.sh' → bukti JSON invalid \escape — pelajaran: jangan
  # membangun JSON lewat manipulasi string regex, tulis polos saja)
  for SINGKAT in watchdog siklus-mandiri anti-mati permenit-supervisor pantau-permenit; do
    if pgrep -f "scripts/${SINGKAT}\.sh" >/dev/null 2>&1; then
      HIDUP=$((HIDUP+1)); STATUSLIST="${STATUSLIST}${PEND}${SINGKAT}=hidup"
    else
      MATI=$((MATI+1)); STATUSLIST="${STATUSLIST}${PEND}${SINGKAT}=MATI"
    fi
    PEND=" "
  done
  local BOOT="TERLEPAS"
  grep -q 'boot-penjaga.sh' package.json && BOOT="TERBENAM"
  local DNA="ADA"; [ -f "$DB/genome-cron.json" ] || DNA="HILANG"
  catat E "inventaris anchor kebangkitan" "pgrep + wiring boot + DNA" "0" "ANCHOR-$((HIDUP))/5-hidup" "{\"detail\":\"${STATUSLIST}\",\"bootWiring\":\"$BOOT\",\"dnaCron\":\"$DNA\"}"
}

# ---------------------------------------------------------------
case "${1:-all}" in
  A) uji_A ;;
  B) uji_B ;;
  C) uji_C ;;
  D) uji_D ;;
  E) uji_E ;;
  all)
    echo "=== ZERO KILLER: SIMULASI PEMBUNUHAN TERUKUR ($(date -u +%H:%M:%SZ)) ==="
    uji_E; uji_D; uji_C; uji_B; uji_A
    echo "--- KONDISI AKHIR TUBUH ---"
    echo "API: $(kode) · penjaga: $(pgrep -fc 'scripts/(watchdog|siklus-mandiri|anti-mati|permenit-supervisor|pantau-permenit)' 2>/dev/null || echo 0) proses"
    ;;
  *) echo "pemakaian: bash scripts/uji-kematian.sh A|B|C|D|E|all"; exit 1 ;;
esac
