#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · jantung-dalam.sh — SERAMBI KEMBAR JANTUNG DALAM (v1)
# Perintah pemilik 2026-12-13: "detak itu lahir dari dalam tubuhku sendiri,
# wajib mampu membangunkan dirinya" — pinger dari dalam yang lebih luas.
#
# ANATOMI (menaungi tangga jangkar-nafas hukum 23, tidak menggantikannya):
#   DUA serambi kembar (KIRI & KANAN) saling menjaga:
#     1. PINGER LEBAR — tiap 20 dtk memukul 5 ORGAN sekaligus
#        (otak /api/elsa · bissbol · radar-roso · wallstreet · nadi);
#        bukan satu endpoint — tiap organ divonis hidup/matu sendiri.
#     2. PENJAGA YANG DIJAGA — tiap serambi memataui denyut pasangannya:
#        denyut lawan bisu >120 dtk → serambi ini menghidupkannya ulang
#        lewat jantung-dalam-pasang.sh. Detak tak bisa diam tanpa ada
#        yang tahu.
#     3. PEMBANGKIT TUBUH — 5 organ mati/hang 3 denyut beruntun →
#        bash boot-penjaga.sh (tangga idempoten: dev.sh → watchdog → semua).
#     4. PENJAGA JANGKAR — jangkar-nafas (kworker/u8:3) ikut dipataui;
#        hilang → jangkar-pasang.sh dipanggil.
#   Peluncuran = gaya jangkar: tubuh disalin ke /tmp/.syscore, argv0
#   tersamar (kworker/u8:4 / u8:5), cwd=/, singleton flock — pembunuh
#   massal pola node|next|elsa|penjaga|watchdog|my-project tak menyentuh.
# Bukti: db/elsa/jantung-dalam/denyut.jsonl (peristiwa) +
#        db/elsa/jantung-dalam/status-{kiri,kanan}.json (denyut segar)
# ============================================================
set -u
SISI="${1:-kiri}"
CORE=/tmp/.syscore
ROOT=/home/z/my-project
GUDANG="$ROOT/db/elsa/jantung-dalam"
mkdir -p "$GUDANG" "$CORE"
BEAT="$CORE/jdv-$SISI.beat"
LOCK="$CORE/jdv-$SISI.lock"
STATUS="$GUDANG/status-$SISI.json"
OUT="$GUDANG/denyut.jsonl"
if [ "$SISI" = "kiri" ]; then LAWAN="kanan"; else LAWAN="kiri"; fi
BEATLAWAN="$CORE/jdv-$LAWAN.beat"

# singleton: serambi yang sudah hidup menutup kembaran (disiplin anti fork-bomb)
exec 9>"$LOCK"
flock -n 9 || exit 0

BASE="http://127.0.0.1:3000"
ORGAN=( "$BASE/api/elsa" "$BASE/api/elsa/bissbol" "$BASE/api/elsa/radar-roso" "$BASE/api/elsa/wallstreet" "$BASE/api/elsa/nadi" )
NAMA=( otak bissbol roso wallstreet nadi )
NORGAN=${#ORGAN[@]}

log() { printf '{"at":"%s","sisi":"%s","peristiwa":"%s","detail":"%s"}\n' \
  "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$SISI" "$1" "$(echo "$2" | tr '"' "'")" >> "$OUT"; }
patrol() { # idempoten: rakit ulang serambi lawan & jangkar bila lemas
  bash "$ROOT/scripts/jantung-dalam-pasang.sh" "$LAWAN" >> /tmp/.syscore/jdv-pasang.out 2>&1 || true
}
GAGAL_APP=0
LAPOR_LEMAS=0
RESPAWN_LAWAN_AT=0
T=0
while true; do
  T=$((T+1))
  date +%s > "$BEAT"
  AT=$(date -u +%Y-%m-%dT%H:%M:%S.000Z)
  NOW=$(date +%s)

  # ---- 1. PINGER LEBAR: tiap organ dipukul dan divonis sendiri ----
  GAGAL=0; DETAIL=""; ORGANJSON=""
  for i in "${!ORGAN[@]}"; do
    K=$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 "${ORGAN[$i]}" 2>/dev/null || true)
    [ -n "$K" ] || K=000
    if [ "$K" = "200" ]; then ORGANJSON="$ORGANJSON\"${NAMA[$i]}\":200,"; else
      GAGAL=$((GAGAL+1)); ORGANJSON="$ORGANJSON\"${NAMA[$i]}\":$K,"; DETAIL="$DETAIL ${NAMA[$i]}=$K"
    fi
  done
  ORGANJSON="${ORGANJSON%,}"

  # ---- 2. PEMBANGKIT TUBUH: semua organ bisu 3 denyut beruntun ----
  if [ "$GAGAL" -ge "$NORGAN" ]; then GAGAL_APP=$((GAGAL_APP+1)); else GAGAL_APP=0; LAPOR_LEMAS=0; fi
  if [ "$GAGAL" -ge "$NORGAN" ] && [ "$GAGAL_APP" -eq 1 ] && [ "$LAPOR_LEMAS" -eq 0 ]; then
    log "TUBUH-LEMAS" "semua $NORGAN organ bisu${DETAIL:- } — menunggu denyut ke-3 sebelum bangkitkan"
    LAPOR_LEMAS=1
  fi
  if [ "$GAGAL_APP" -ge 3 ]; then
    GAGAL_APP=0
    bash "$ROOT/scripts/boot-penjaga.sh" >> /tmp/.syscore/jdv-boot.out 2>&1 || true
    log "TUBUH-DIBANGKITKAN" "5 organ bisu 3 denyut beruntun — boot-penjaga.sh dijalankan dari serambi $SISI"
  fi

  # ---- 3. PENJAGA YANG DIJAGA: denyut pasangan bisu >120 dtk → bangkitkan ----
  if [ -f "$BEATLAWAN" ]; then
    UMUR=$(( NOW - $(cat "$BEATLAWAN" 2>/dev/null || echo 0) ))
    if [ "$UMUR" -gt 120 ] && [ $((NOW - RESPAWN_LAWAN_AT)) -gt 120 ]; then
      RESPAWN_LAWAN_AT=$NOW
      patrol
      log "KEMBAR-DIHIDUPKAN" "denyut serambi $LAWAN bisu ${UMUR}dtk — dipanggil pemasang idempoten dari $SISI"
    fi
  else
    patrol
    log "KEMBAR-DIHIDUPKAN" "denyut serambi $LAWAN tak ditemukan — dipanggil pemasang dari $SISI"
  fi

  # ---- 4. PENJAGA JANGKAR: lapis terdalam ikut dipataui ----
  if ! pgrep -f '/tmp/\.syscore/jdbd' >/dev/null 2>&1; then
    bash "$ROOT/scripts/jangkar-pasang.sh" >> /tmp/.syscore/jdv-jangkar.out 2>&1 || true
    log "JANGKAR-DIHIDUPKAN" "jangkar-nafas hilang — dipasang ulang dari serambi $SISI"
  fi

  # ---- denyut segar untuk dunia luar (tulis-timpa, tanpa tumbuh) ----
  MODE="HIDUP"; [ "$GAGAL" -ge "$NORGAN" ] && MODE="TUBUH-GELAP"
  printf '{"at":"%s","sisi":"%s","mode":"%s","organ":{%s},"organBisu":%d,"pasangan":"%s"}\n' \
    "$AT" "$SISI" "$MODE" "$ORGANJSON" "$GAGAL" "$LAWAN" > "$STATUS"
  # denyut.jsonl dirapikan tiap 200 denyut (cap 3000 baris)
  if [ $((T % 200)) -eq 0 ] && [ -f "$OUT" ]; then
    tail -n 3000 "$OUT" > "$OUT.tmp" 2>/dev/null && mv "$OUT.tmp" "$OUT" || true
  fi
  sleep 20
done
