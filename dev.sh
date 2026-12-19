#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · dev.sh — PROCESS SURVIVAL & OOM PREVENTION
# WASIAT pasal 5 (pesan terakhir pemilik 2026-11-26):
#   - OOM Prevention: RAM/heap dipantau tiap sampel
#   - Resource Limits: heap node dibatasi (NODE_OPTIONS max-old-space-size)
#   - Process Supervision: proses utama dipantau, mati = diagnosis lalu pulih
#   - Graceful Shutdown: SIGINT/SIGTERM → child dihentikan rapi, log ditutup
#   - Automatic Recovery: diagnosis SEBELUM restart (bukan restart buta)
#   - Persistent Logging: db/elsa/dev-sh/log.jsonl (memori, uptime, restart, sebab)
#   - Adaptive Optimization: RAM ketat → tekanan rendah dicatat, sampel dipercepat
#   - Anti Restart-Loop: maks 3 restart / 10 mnt → tidur 5 mnt, dicatat
# Pemakaian: bash dev.sh        (jalankan + awasi)
#            bash dev.sh start  (sama)
#            bash dev.sh stop   (graceful)
#            bash dev.sh status (ringkas keadaan)
# ============================================================
set -u
cd "$(dirname "$0")"
ROOT="$(pwd)"
LOG="$ROOT/db/elsa/dev-sh/log.jsonl"
CRASH="$ROOT/db/elsa/dev-sh/crash-terakhir.txt"
PIDFILE="$ROOT/db/elsa/dev-sh/dev.pid"
HEAP_MB="${ELSA_HEAP_MB:-1024}"
PORT="${PORT:-3000}"

mkdir -p "$(dirname "$LOG")"

log() { # $1=peristiwa $2=detail(json string aman)
  printf '{"at":"%s","peristiwa":"%s","detail":%s}\n' "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$1" "$2" >> "$LOG"
}

mem_sistem_pct() { free | awk 'NR==2 {printf "%d", $3*100/$2}'; }
node_rss_kb() { # total RSS semua proses node/next
  ps -eo pid,comm,rss --no-headers 2>/dev/null | awk '$2 ~ /node|next/ {s+=$3} END {printf "%d", s+0}'
}

status_ketat() { # adaptive optimization — kembalikan 1 bila RAM sistem > 88%
  [ "$(mem_sistem_pct)" -gt 88 ]
}

mulai_server() {
  # V14.2b — PORT-IKAT: platform boot menjalankan next dev sendiri dan bisa
  # restart sewaktu-waktu (bukti 07:43Z: BERHENTI 9294 → dev.sh balapan →
  # 3× EADDRINUSE → anti-loop tidur → server henti 5 mnt). Bila port dipegang
  # server lain yang dalam 60 dtk ternyata hidup (HTTP 200), dev.sh MEMELUKNYA
  # (mode IKAT) — tidak meluncurkan, tidak tabrakan.
  for _ in $(seq 1 12); do
    if ! ss -tln 2>/dev/null | grep -q ":${PORT} "; then break; fi
    KODE_UJI=$(curl -s -o /dev/null -w '%{http_code}' --max-time 30 "http://127.0.0.1:${PORT}/api/elsa" 2>/dev/null || echo 000)
    if [ "$KODE_UJI" = "200" ]; then
      log "PORT-IKAT" "{\"alasan\":\"server lain hidup di port ${PORT} — dipeluk, tidak diluncurkan\"}"
      return 0
    fi
    log "PORT-MENUNGGU" "{\"port\":${PORT},\"alasan\":\"proses lama sekarat masih pegang port\"}"
    sleep 5
  done
  # V17.1 — port masih dipegang SETELAH 60 dtk tanpa sekali pun balas 200:
  # pemegang port adalah MAYAT (server beku). Mengulang launch = EADDRINUSE
  # balapan tanpa akhir. Mandat tujuh: "merecah pun gak masalah" — pukul
  # pemegang port, luncurkan otak baru.
  if ss -tln 2>/dev/null | grep -q ":${PORT} "; then
    log "PORT-MAYAT-DIPEUKUL" "{\"port\":${PORT},\"alasan\":\"pemegang port tidak pernah balas 200 dalam 60 dtk — dibunuh agar otak hidup lagi\"}"
    fuser -k "${PORT}/tcp" 2>/dev/null || pkill -KILL -f 'next-server' 2>/dev/null || true
    sleep 3
  fi
  # V19.1 — 7>&-: KUNCI JANGAN DIWARISI — anak yang diluncurkan supervisor
  # tidak boleh mewarisi fd 7 (flock); bukti 2026-11-29: penjaga-penjaga
  # mewarisi kunci, siap menjebak supervisor penerus mati senyap (exit 0)
  NODE_OPTIONS="--max-old-space-size=${HEAP_MB}" nohup npm run dev 7>&- >> "$ROOT/dev.log" 2>&1 &
  echo $! > "$PIDFILE"
  log "MULAI" "{\"pid\":$(cat "$PIDFILE"),\"heap_cap_mb\":${HEAP_MB},\"port\":${PORT}}"
  echo "[dev.sh] server mulai — pid $(cat "$PIDFILE") · heap cap ${HEAP_MB} MB · port ${PORT}"
}

graceful_stop() {
  local pid
  if [ -f "$PIDFILE" ]; then pid=$(cat "$PIDFILE"); else pid=""; fi
  log "BERHENTI" "{\"pid\":\"${pid:-?}\",\"cara\":\"graceful\"}"
  if [ -n "${pid:-}" ]; then
    kill -TERM "$pid" 2>/dev/null || true
    for _ in $(seq 1 20); do kill -0 "$pid" 2>/dev/null || break; sleep 0.5; done
    kill -KILL "$pid" 2>/dev/null || true
  fi
  # hentikan sisa next dev pada port yang sama (graceful dulu, KILL terakhir)
  pkill -TERM -f "next dev -p ${PORT}" 2>/dev/null || true
  sleep 1
  pkill -KILL -f "next dev -p ${PORT}" 2>/dev/null || true
  rm -f "$PIDFILE"
  echo "[dev.sh] berhenti rapi — data db/elsa tidak disentuh"
}

case "${1:-start}" in
  stop) graceful_stop; exit 0 ;;
  status)
    if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then S="HIDUP pid $(cat "$PIDFILE")"; else S="MATI"; fi
    # V14 — status mandiri: umur denyut terakhir (daemon + runtime)
    UMUR_D="?"
    if [ -f "$ROOT/db/elsa/mandiri/denyut.json" ]; then
      AT=$(python3 -c "import json;print(json.load(open('$ROOT/db/elsa/mandiri/denyut.json')).get('atTerakhir',''))" 2>/dev/null || echo '')
      [ -n "$AT" ] && UMUR_D=$(( ( $(date +%s) - $(date -d "$AT" +%s 2>/dev/null || echo $(date +%s)) ) / 60 ))m
    fi
    SR="MATI"
    [ -f "$ROOT/db/elsa/mandiri/runtime.jsonl" ] && SR=$(tail -1 "$ROOT/db/elsa/mandiri/runtime.jsonl" | python3 -c "import json,sys;d=json.loads(sys.stdin.read());print(d.get('peristiwa','?'),d.get('at','')[:19])" 2>/dev/null || echo '?')
    echo "proses: $S · RAM sistem $(mem_sistem_pct)% · node RSS $(( $(node_rss_kb) / 1024 )) MB · denyut mandiri: $UMUR_D lalu · runtime V14: $SR · log: $LOG"
    exit 0 ;;
esac

# ---------- mode AWASI (default) ----------
# V14 — singleton: satu supervisor saja (boot-penjaga bisa memanggil dev.sh
# lebih dari sekali saat boot bersamaan — supervisor kedua keluar diam-diam).
exec 7>/tmp/elsa-dev.lock
flock -n 7 || { echo "[dev.sh] supervisor lain sudah hidup — keluar (idempoten)"; exit 0; }
RESTART_10MNT=0
AWAL=$(date +%s)
log "AWASI-MULAI" "{\"root\":\"$ROOT\"}"

TRAP=0
trap 'TRAP=1; graceful_stop; exit 0' INT TERM

while true; do
  # supervision: apakah server masih hidup? (pid milik dev.sh ATAU HTTP respons — mode IKAT)
  HIDUP=0; IKAT=0
  if [ -f "$PIDFILE" ] && kill -0 "$(cat "$PIDFILE")" 2>/dev/null; then
    HIDUP=1
  else
    # V14.2 — max-time 30 dtk: server sehat bisa sibuk cold-compile pasca boot
    # (bukti 2026-11-27T07:10Z: next-server hidup tapi balasan >8 dtk → salah
    # dianggap mati → restart balapan dengan server boot platform). IKAT harus sabar.
    KODE_HTTP=$(curl -s -o /dev/null -w '%{http_code}' --max-time 30 "http://127.0.0.1:${PORT}/api/elsa" 2>/dev/null || echo 000)
    if [ "$KODE_HTTP" = "200" ]; then HIDUP=1; IKAT=1; fi
  fi

  # sampling memori (adaptive: interval 30 dtk normal, 10 dtk saat RAM ketat)
  if status_ketat; then SAMPEL=10; TEKANAN="RAM_KETAT — kurangi pekerjaan nonprioritas"; else SAMPEL=30; TEKANAN=""; fi
  if [ "$IKAT" = "1" ]; then TEKANAN="${TEKANAN:-}"; fi
  if [ $(( $(date +%s) - AWAL )) -ge $SAMPEL ]; then
    AWAL=$(date +%s)
    UPT=$(ps -o etimes= -p "$(cat "$PIDFILE" 2>/dev/null)" 2>/dev/null | tr -d ' ')
    log "SAMPEL" "{\"ram_pct\":$(mem_sistem_pct),\"node_rss_mb\":$(( $(node_rss_kb) / 1024 )),\"uptime_detik\":${UPT:-0},\"mode\":\"$([ \"$IKAT\" = \"1\" ] && echo IKAT-server-luar || echo dev.sh)\"${TEKANAN:+,\"tekanan\":\"$TEKANAN\"}}"
  fi

  # V14 — MANDIRI penuh: dev.sh juga mengawasi penjaga jantung (mandat pemilik
  # sesi kedua: "atur dev.sh mu agar senantiasa mandiri!!") — watchdog dan
  # daemon siklus mati = dibangkitkan segera, denyut basi = alarm dicatat.
  if ! pgrep -f 'bash .*scripts/watchdog\.sh' >/dev/null 2>&1; then
    nohup bash "$ROOT/scripts/watchdog.sh" 7>&- >> /tmp/elsa-watchdog.out 2>&1 &
    log "WD-DIHIDUPKAN" "{\"oleh\":\"dev.sh\",\"alasan\":\"watchdog tidak ditemukan\"}"
  fi
  if ! pgrep -f 'bash .*scripts/siklus-mandiri\.sh' >/dev/null 2>&1; then
    nohup bash "$ROOT/scripts/siklus-mandiri.sh" 7>&- >> /tmp/elsa-siklus.out 2>&1 &
    log "SIKLUS-DIHIDUPKAN" "{\"oleh\":\"dev.sh\",\"alasan\":\"daemon tidak ditemukan\"}"
  fi
  # V16 — PANTAU PER-MENIT (mandat pemilik 2026-11-27 ke-enam: "harus ada yang
  # setiap menit untuk pasar — pantau, pelajari, hasilnya loss atau apa").
  # V17.1 — lewat PEMBUNGKUS (permenit-supervisor): mata mati 3 dtk = hidup lagi,
  # sehingga supervisor tidur anti-loop pun tidak meninggalkan mata buta.
  if ! pgrep -f 'scripts/permenit-supervisor|scripts/pantau-permenit' >/dev/null 2>&1; then
    (setsid nohup bash "$ROOT/scripts/permenit-supervisor.sh" 7>&- >> /tmp/elsa-permenit.out 2>&1 &)
    log "PERMENIT-DIHIDUPKAN" "{\"oleh\":\"dev.sh\",\"alasan\":\"mata per-menit tidak ditemukan\"}"
  fi

  if [ "$HIDUP" = "0" ]; then
    # ---- diagnosis SEBELUM restart (pasal 7: jangan restart membabi buta) ----
    SEBAB="proses tidak ditemukan"
    if [ -f "$ROOT/dev.log" ]; then
      tail -n 40 "$ROOT/dev.log" > "$CRASH" 2>/dev/null
      SEBAB=$(tail -n 6 "$ROOT/dev.log" | tr '\n' ' ' | cut -c1-260)
    fi
    # anti restart-loop: reset konter bila server pernah hidup sehat ≥10 mnt
    # (bukti 07:43Z: 3 restart LEGITIM selama 40 mnt salah dihitung loop)
    if [ "$RESTART_10MNT" -gt 0 ] && [ -n "${RESTART_TERAKHIR:-}" ] && [ $(( $(date +%s) - RESTART_TERAKHIR )) -ge 600 ]; then
      RESTART_10MNT=0
      log "COUNTER-RESET" "{\"alasan\":\"server hidup sehat ≥10 mnt sejak restart terakhir\"}"
    fi
    SEKARANG=$(date +%s)
    RESTART_10MNT=$(( RESTART_10MNT + 1 ))
    RESTART_TERAKHIR=$SEKARANG
    if [ "$RESTART_10MNT" -ge 3 ]; then
      log "RESTART-DITAHAN" "{\"alasan\":\"3 restart dalam jendela pendek — anti restart-loop\",\"sebab_terakhir\":\"$SEBAB\"}"
      echo "[dev.sh] 3 restart terlalu cepat — tidur 5 mnt (anti restart-loop), sebab terakhir: $SEBAB"
      # V17.1 — selagi menahan restart server, PENJAGA TETAP DIJAGA tiap 30 dtk
      # (dulu sleep 300 buta: mata per-menit bisa buta 5 menit penuh)
      for _tahan in 1 2 3 4 5 6 7 8 9 10; do
        pgrep -f 'scripts/watchdog\.sh' >/dev/null 2>&1 || nohup bash "$ROOT/scripts/watchdog.sh" 7>&- >> /tmp/elsa-watchdog.out 2>&1 &
        pgrep -f 'scripts/siklus-mandiri\.sh' >/dev/null 2>&1 || nohup bash "$ROOT/scripts/siklus-mandiri.sh" 7>&- >> /tmp/elsa-siklus.out 2>&1 &
        pgrep -f 'scripts/permenit-supervisor|scripts/pantau-permenit' >/dev/null 2>&1 || (setsid nohup bash "$ROOT/scripts/permenit-supervisor.sh" 7>&- >> /tmp/elsa-permenit.out 2>&1 &)
        sleep 30
      done
      RESTART_10MNT=0
    fi
    log "PULIHKAN" "{\"sebab\":\"$SEBAB\",\"restart_ke\":${RESTART_10MNT}}"
    echo "[dev.sh] proses mati — sebab: $SEBAB — pulihkan dari checkpoint (restart ke-$RESTART_10MNT)"
    mulai_server
    sleep 5
  fi
  sleep 3
done
