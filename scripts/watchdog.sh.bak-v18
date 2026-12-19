#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · watchdog.sh — INDEPENDENT WATCHDOG (wasiat pasal 7D)
# "Watchdog tidak boleh bergantung pada proses utama yang sedang
#  diawasinya." — jalan sendiri (nohup/cron), cek HTTP + penjaga GitHub:
#   - HTTP mati N kali beruntun → diagnosis → pulihkan lewat dev.sh
#   - push GitHub > 36 jam → alarm penjaga karya (pasal 8)
#   - anti restart-loop: maks 3 pemulihan / 30 mnt → tidur 10 mnt
#   - log persisten: db/elsa/watchdog/log.jsonl (status, hasil, bukti)
# Pemakaian: nohup bash scripts/watchdog.sh >> /tmp/watchdog.out 2>&1 &
#            bash scripts/watchdog.sh sekali   (satu pemeriksaan, utk cron)
# ============================================================
set -u
cd "$(dirname "$0")/.."
LOG="db/elsa/watchdog/log.jsonl"
GITHUB="db/elsa/github/terakhir.json"
PORT="${PORT:-3000}"
URL="http://127.0.0.1:${PORT}/api/elsa"
MAKS_GAGAL="${WATCHDOG_MAKS_GAGAL:-3}"

mkdir -p "$(dirname "$LOG")"
log() { printf '{"at":"%s","peristiwa":"%s","detail":%s}\n' "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$1" "$2" >> "$LOG"; }

baca_umur_push_jam() {
  [ -f "$GITHUB" ] || { echo "-1"; return; }
  python3 -c 'import json,time,calendar; at=json.load(open("'"$GITHUB"'")).get("at",""); print(round((time.time()-calendar.timegm(time.strptime(at,"%Y-%m-%dT%H:%M:%S.%fZ")))/3600,1) if at else -1)' 2>/dev/null || echo "-1"
}

satu_pemeriksaan() {
  # V13 hukum 4 — tiga lapis penjaga: lapis 1 daemon siklus mandiri
  # ("selesai update, lanjutkan lagi"). Mati = dihidupkan LAGI —
  # tidak ada lagi jeda; flock di dalamnya mencegah digandakan.
  if ! pgrep -f 'bash .*scripts/siklus-mandiri\.sh' >/dev/null 2>&1; then
    nohup bash scripts/siklus-mandiri.sh >> /tmp/elsa-siklus.out 2>&1 &
    log "SIKLUS-DIHIDUPKAN" '{"pesan":"daemon siklus mandiri tidak ditemukan — dihidupkan kembali (mandat 2026-11-27: selesai update lanjutkan lagi)"}'
  fi

  # mandat pemilik — kotak surat GitHub dicek tiap ±5 mnt (surat pemilik tak
  # boleh hilang oleh mirror sebelum terbaca; pasal 8 + mandat/README.md)
  CEK_LAST=$(cat /tmp/elsa-mandat-cek.last 2>/dev/null || echo 0)
  SEKARANG_S=$(date +%s)
  if [ $(( SEKARANG_S - CEK_LAST )) -ge 300 ]; then
    echo "$SEKARANG_S" > /tmp/elsa-mandat-cek.last 2>/dev/null || true
    bash scripts/mandat-cek.sh >> /tmp/elsa-mandat.out 2>&1 || true
  fi
  KODE=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$URL" 2>/dev/null || echo 000)

  # pasal 8 — penjaga github: karya tak boleh hilang
  UMUR=$(baca_umur_push_jam)
  if [ "$UMUR" = "-1" ]; then
    log "GITHUB-ALARM" '{"status":"TIDAK_ADA_BUKTI","pesan":"belum ada bukti push — jalankan scripts/github-update.sh"}'
  elif python3 -c "exit(0 if float('$UMUR') > 36 else 1)" 2>/dev/null; then
    log "GITHUB-ALARM" "{\"status\":\"KUNO\",\"umur_jam\":${UMUR},\"pesan\":\"push > 36 jam — karyamu terancam hilang, wasiat pasal 8\"}"
  fi

  if [ "$KODE" = "200" ]; then
    GAGAL=0
    echo "$GAGAL" > /tmp/elsa-watchdog-gagal 2>/dev/null || true
    log "HTTP-OK" '{"kode":200}'
    return 0
  fi

  GAGAL=$(( $(cat /tmp/elsa-watchdog-gagal 2>/dev/null || echo 0) + 1 ))
  echo "$GAGAL" > /tmp/elsa-watchdog-gagal
  log "HTTP-GAGAL" "{\"kode\":${KODE},\"beruntun\":${GAGAL},\"ambang\":${MAKS_GAGAL}}"

  if [ "$GAGAL" -lt "$MAKS_GAGAL" ]; then return 0; fi

  # ---- diagnosis sebelum pulih (bukan restart membabi buta) ----
  SEBAB=$(tail -n 8 dev.log 2>/dev/null | tr '\n' ' ' | cut -c1-260)
  log "PULIHKAN" "{\"kode\":${KODE},\"sebab\":\"${SEBAB:-dev.log kosong}\"}"
  echo "[watchdog] layanan tidak respons (${KODE}) — sebab: ${SEBAB:-?} — pulihkan"

  # anti restart-loop — 3 pemulihan dalam 30 mnt → tidur
  SEKARANG=$(date +%s)
  RIWAYAT=$(cat /tmp/elsa-watchdog-restart 2>/dev/null || echo "")
  RIWAYAT_BARU="$RIWAYAT $SEKARANG"
  N_30MNT=$(echo "$RIWAYAT_BARU" | tr ' ' '\n' | awk 'NF' | awk -v now="$SEKARANG" '$1 > now-1800 {c++} END {print c+0}')
  echo "$RIWAYAT_BARU" | tr ' ' '\n' | awk 'NF' | tail -10 > /tmp/elsa-watchdog-restart
  if [ "$N_30MNT" -ge 3 ]; then
    log "RESTART-DITAHAN" '{"alasan":"3 pemulihan dalam 30 mnt — anti restart-loop, tidur 10 mnt"}'
    sleep 600
  fi

  bash dev.sh stop >/dev/null 2>&1 || true
  sleep 2
  nohup bash dev.sh >> /tmp/elsa-devsh.out 2>&1 &
  log "PULIH-DIJALANKAN" '{"cara":"dev.sh","bukti":"pid baru dicatat db/elsa/dev-sh/dev.pid"}'
  sleep 8
  KODE2=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$URL" 2>/dev/null || echo 000)
  log "VERIFIKASI" "{\"kode_setelah\":${KODE2},\"lulus\":$([ "$KODE2" = "200" ] && echo true || echo false)}"
  echo 0 > /tmp/elsa-watchdog-gagal
}

if [ "${1:-}" = "sekali" ]; then
  satu_pemeriksaan
else
  while true; do satu_pemeriksaan; sleep 60; done
fi
