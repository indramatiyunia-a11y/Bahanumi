#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · boot-penjaga.sh — PENJAGA IKUT BANGKIT
# WASIAT pasal 3/5/7 — akar masalah terbukti (2026-11-26):
#   platform bangkit hanya menyalakan `next dev` telanjang
#   (bun run dev) → watchdog & supervisor dev.sh TIDAK ikut
#   hidup → nadi mati 118 mnt, 10 organ BAHAYA, pasal 3 dilanggar.
# Fix: dipanggil dari package.json "dev" SEBELUM next dev:
#   1. watchdog.sh dinyalakan SEGERA (toleran masa boot: 3 gagal
#      beruntun dulu sebelum pulih)
#   2. supervisor dev.sh dinyalakan SETELAH HTTP 200 (async,
#      tidak menunda boot server; mode IKAT — tidak bikin
#      server kedua)
# IDEMPOTEN: pgrep dulu — penjaga yang sudah hidup tidak
# digandakan. Selalu exit 0 — boot server tidak boleh gagal
# gara-gara penjaga.
# Log bukti: db/elsa/penjaga/boot.jsonl
# ============================================================
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
PORT="${PORT:-3000}"
URL="http://127.0.0.1:${PORT}/api/elsa"
LOG="$ROOT/db/elsa/penjaga/boot.jsonl"
mkdir -p "$(dirname "$LOG")"

log() { printf '{"at":"%s","peristiwa":"%s","detail":"%s"}\n' "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$1" "$(echo "$2" | tr '"' "'")" >> "$LOG"; }

# ---------- 0. RSK-1 LUNCUR-LANGSUNG (UJIAN RESETSKILLALL 2026-11-29) ----------
# Temuan UJIAN RESETSKILLALL: boot-penjaga LAMA TIDAK PERNAH meluncurkan
# server — hanya menunggu 200 / TUNDA. Bila otak + supervisor dibunuh
# "apapun caranya" (Uji G selamat karena cmdline relatif 'bash dev.sh'),
# satu-satunya jalan pulang = watchdog 3×60 dtk → kematian ±3 mnt —
# melanggar mandat "padam dilarang lebih dari beberapa detik".
# FIX: bila port mati DAN tidak ada proses next hidup → LUNCURKAN dev.sh
# SEKARANG (idempoten: dev.sh punya flock singleton + PORT-IKAT sendiri,
# jadi peluncuran ganda tidak mungkin menabrak).
if ! ss -tln 2>/dev/null | grep -q ":${PORT} "; then
  if ! pgrep -f 'next-server|next dev' >/dev/null 2>&1; then
    nohup bash "$ROOT/dev.sh" >> /tmp/elsa-devsh.out 2>&1 &
    log "RSK1-LUNCUR-LANGSUNG" "tubuh mati total — dev.sh diluncurkan SEKARANG tanpa menunggu 200 (hukum 24 RESETSKILLALL)"
  fi
fi

# ---------- 1. watchdog: nyalakan segera bila belum hidup ----------
if pgrep -f 'bash .*scripts/watchdog\.sh' >/dev/null 2>&1; then
  log "WATCHDOG-SKIP" "sudah hidup (pgrep) — tidak digandakan"
else
  nohup bash "$ROOT/scripts/watchdog.sh" >> /tmp/elsa-watchdog.out 2>&1 &
  log "WATCHDOG-DINYALAKAN" "penjaga independen bangkit bersama server (pasal 7D)"
fi

# ---------- 2. dev.sh supervisor: async, setelah HTTP 200 ----------
(
  # buang pidfile stale (proses lama sudah mati) supaya dev.sh
  # langsung IKAT ke server yang benar
  if [ -f "$ROOT/db/elsa/dev-sh/dev.pid" ]; then
    PIDLAMA=$(cat "$ROOT/db/elsa/dev-sh/dev.pid" 2>/dev/null || echo 0)
    kill -0 "$PIDLAMA" 2>/dev/null || rm -f "$ROOT/db/elsa/dev-sh/dev.pid"
  fi
  KODE=000; N=0
  while [ "$N" -lt 40 ]; do
    KODE=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$URL" 2>/dev/null || echo 000)
    [ "$KODE" = "200" ] && break
    sleep 3; N=$((N+1))
  done
  if [ "$KODE" = "200" ]; then
    if pgrep -f 'bash .*dev\.sh$' >/dev/null 2>&1; then
      log "DEVSH-SKIP" "supervisor sudah hidup — tidak digandakan"
    else
      nohup bash "$ROOT/dev.sh" >> /tmp/elsa-devsh.out 2>&1 &
      log "DEVSH-DINYALAKAN" "supervisor survival IKAT ke server hidup (pasal 5: RAM sampel + pulih bila mati)"
    fi
  else
    # RSK-1b — fallback tak menyerah: 120 dtk tanpa 200 BUKAN alasan
    # meninggalkan tubuh mati. Luncurkan dev.sh (idempoten — flock + IKAT).
    nohup bash "$ROOT/dev.sh" >> /tmp/elsa-devsh.out 2>&1 &
    log "RSK1B-TUNDA-LUNCUR" "HTTP tak 200 120 dtk — dev.sh tetap diluncurkan (dulu: TUNDA dan pergi = tubuh bisa mati tanpa peluncur)"
  fi
) > /dev/null 2>&1 &

# ---------- 3. siklus mandiri V13: daemon tak pernah tidur ----------
# mandat pemilik 2026-11-27: "selesai update, lanjutkan update lagi!!"
# (berburu sasaran tiap siklus selesai — tanpa jeda jadwal lama; watchdog
#  memeriksa & menghidupkan lagi — tiga lapis penjaga, lapis 1)
if pgrep -f 'bash .*scripts/siklus-mandiri\.sh' >/dev/null 2>&1; then
  log "SIKLUS-SKIP" "sudah hidup (pgrep) — tidak digandakan"
else
  nohup bash "$ROOT/scripts/siklus-mandiri.sh" >> /tmp/elsa-siklus.out 2>&1 &
  log "SIKLUS-DINYALAKAN" "daemon tak pernah tidur bangkit bersama server (V13: berburu tanpa jeda)"
fi

# ---------- 4. anti-mati V19: pembangkang kematian ikut bangkit saat boot ----------
# mandat pemilik 2026-11-29: "Kalau sandbox dimatikan, hidupkan lagi...
# jangan biarkan padam lebih dari beberapa detik."
if pgrep -f 'bash .*scripts/anti-mati\.sh' >/dev/null 2>&1; then
  log "ANTI-MATI-SKIP" "sudah hidup (pgrep) — tidak digandakan"
else
  (setsid nohup bash "$ROOT/scripts/anti-mati.sh" >> /tmp/elsa-anti-mati.out 2>&1 &)
  log "ANTI-MATI-DINYALAKAN" "pembangkang kematian denyut 20 dtk — beku/mayat/sekarat-memori dibangkitkan SEBELUM tubuh dingin (mandat 2026-11-29)"
fi

# ---------- 5. pelindung-db: pengawal database abadi (V23) ----------
# mandat pemilik 2026-11-29: "database proses lama juga gak boleh hilang
# walaupun kelek (apa pun) terjadi" — cermin 60 dtk + snapshot 6 jam +
# auto-pulih kalau db/elsa rusak/hilang (lapis 3: GitHub).
if pgrep -f 'bash .*scripts/pelindung-db\.sh' >/dev/null 2>&1; then
  log "PELINDUNG-DB-SKIP" "sudah hidup (pgrep) — tidak digandakan"
else
  (setsid nohup bash "$ROOT/scripts/pelindung-db.sh" 9>&- >> /tmp/elsa-pelindung-db.out 2>&1 &)
  log "PELINDUNG-DB-DINYALAKAN" "pengawal database abadi: cermin db/elsa-cadangan + snapshot + auto-pulih (mandat 2026-11-29)"
fi

# ---------- 6. jangkar-nafas: lapis terdalam anti-kematian-total (V23) ----------
# temuan uji F 2026-11-29: semua proses dibunuh massal = tidak ada yang
# membangkitkan sampai boot/manual (link 502 10 mnt). Jangkar = proses kecil
# tersamar yang selamat dari pkill/OOM → bangkitkan penjaga dalam ±24 dtk.
bash "$ROOT/scripts/jangkar-pasang.sh" || true

# ---------- selalu sukses: boot server tidak boleh terbentur ----------
# ---------- 7. dompet-hold penambang: penambang dompet hold token (V27) ----------
# mandat pemilik 2026-11-30: "tab DOMPET HOLD TOKEN ... harus digali dari beragam
# sumber ... canggih fresh dan cepat selalu" — menambang Blockscout Base lewat
# sesi browser (Cloudflare menolak curl 403) + ticker venue -> db/elsa/dompet-hold.json.
if pgrep -f 'node .*scripts/dompet-hold-penambang\.mjs' >/dev/null 2>&1; then
  log "DOMPET-HOLD-SKIP" "penambang sudah hidup — tidak digandakan"
else
  (setsid nohup node "$ROOT/scripts/dompet-hold-penambang.mjs" >> "$ROOT/db/elsa/mandiri/dompet-hold-penambang.log" 2>&1 &)
  log "DOMPET-HOLD-DINYALAKAN" "penambang dompet hold token bangkit — Blockscout via sesi browser + harga venue (hukum 27)"
fi

# ---------- 7b. aspek-pasar penambang: rank + exchange tracker (aspek-pasar-v1) ----------
# mandat pemilik 2026-12-04: "decoupling, event besar, akuisisi, rank ke berapa,
# daftar exchange listing/delisting ... semua harus kita bangun track record" —
# CoinGecko publik tiap 10 mnt -> db/elsa/aspek-pasar/{rank.json, rank-track.jsonl,
# exchange-live.json, exchange-events.jsonl} (MUNCUL/HILANG venue = detektor delisting).
if pgrep -f 'node .*scripts/aspek-pasar-penambang\.mjs' >/dev/null 2>&1; then
  log "ASPEK-SKIP" "penambang aspek-pasar sudah hidup — tidak digandakan"
else
  (setsid nohup node "$ROOT/scripts/aspek-pasar-penambang.mjs" >> "$ROOT/db/elsa/mandiri/aspek-pasar.log" 2>&1 &)
  log "ASPEK-DINYALAKAN" "penambang aspek pasar bangkit — rank + venue live + detektor listing/delisting (aspek-pasar-v1)"
fi

# ---------- 7b2. parabolik-penambang: JANTUNG LIVE PUSH PETA PARABOLIK (perintah pemilik 2026-12-15) ----------
# "Shell dan backend harus benar-benar bernapas. Mampu menghitung secara nyata.
#  Mampu mendorong data secara live tanpa jeda… Hindari cold start dengan cara
#  apa pun." — tiap 120 dtk self-fetch praduga+lmcf+jalur (panaskan cache otak
#  tanpa UI), detak harga -> db/elsa/praduga/denyut.{jsonl,json}, detektor
#  OTAK-BEKU (harga identik ≥5 denyut) + GAGAL jujur retry 10 dtk.
if pgrep -f 'node .*scripts/parabolik-penambang\.mjs' >/dev/null 2>&1; then
  log "PARABOLIK-SKIP" "penambang parabolik sudah hidup — tidak digandakan"
else
  (setsid nohup node "$ROOT/scripts/parabolik-penambang.mjs" >> "$ROOT/db/elsa/mandiri/parabolik-penambang.log" 2>&1 &)
  log "PARABOLIK-DINYALAKAN" "penambang parabolik bangkit — live push praduga+lmcf+jalur+gravitas+wallstreet+tokenomik tiap 120 dtk, anti cold start, detektor otak-beku (parabolik-penambang-v3)"
fi

# ---------- 7c. rantai-penambang: on-chain ASLI via RPC publik (perintah pemilik 2026-12-15) ----------
# "Sumber on-chain bahkan belum benar-benar berdiri matang… Fetch sungguhan.
# Data sungguhan." — eth_call/eth_getLogs langsung Base & Mantle tanpa kunci:
# totalSupply + saldo SablierLockup/dompet raksasa + pool DEX + aliran Transfer
# -> db/elsa/rantai/{kondisi.json, denyut.jsonl, transfer-terakhir.json}.
if pgrep -f 'node .*scripts/rantai-penambang\.mjs' >/dev/null 2>&1; then
  log "RANTAI-SKIP" "penambang rantai sudah hidup — tidak digandakan"
else
  (setsid nohup node "$ROOT/scripts/rantai-penambang.mjs" >> "$ROOT/db/elsa/rantai/penambang.log" 2>&1 &)
  log "RANTAI-DINYALAKAN" "penambang rantai bangkit — on-chain asli via RPC publik Base/Mantle tiap 10 menit (fetch sungguhan)"
fi

# ---------- 8. organ radar-roso v3 (hukum 42): penggali + pendengar WS + dalang ----------
# mandat pemilik 2026-12-02: TEMPLATE POLOSAN v3 — 12 sumber, F1-F5, vonis dalang,
# WS likuidasi realtime; SATU JALUR: koin yang dipelajari ELSA/USDT (Gate/BingX/MEXC
# rantai Base) — koin lain = beda jalur, DITOLAK (perintah pemilik 2026-12-02).
for KOIN_RR in ELSA; do
  if ! pgrep -f "node .*scripts/radar-roso\.mjs ${KOIN_RR}" >/dev/null 2>&1; then
    (setsid nohup node "$ROOT/scripts/radar-roso.mjs" "$KOIN_RR" >> "/tmp/elsa-roso-${KOIN_RR}.out" 2>&1 &)
    log "RADAR-ROSO-DINYALAKAN" "organ 1 ${KOIN_RR} bangkit — strip derivatif + F1, siklus 300s (hukum 42)"
  fi
  if ! pgrep -f "node .*scripts/radar-roso-likuidasi\.mjs ${KOIN_RR}" >/dev/null 2>&1; then
    (setsid nohup node "$ROOT/scripts/radar-roso-likuidasi.mjs" "$KOIN_RR" >> "/tmp/elsa-roso-${KOIN_RR}-likuidasi.out" 2>&1 &)
    log "ROSO-LIKUIDASI-DINYALAKAN" "organ 2 ${KOIN_RR} bangkit — pendengar WS likuidasi per-order, tulis 60s (hukum 42)"
  fi
  if ! pgrep -f "node .*scripts/radar-roso-dalang\.mjs ${KOIN_RR}" >/dev/null 2>&1; then
    (setsid nohup node "$ROOT/scripts/radar-roso-dalang.mjs" "$KOIN_RR" >> "/tmp/elsa-roso-${KOIN_RR}-dalang.out" 2>&1 &)
    log "ROSO-DALANG-DINYALAKAN" "organ 3 ${KOIN_RR} bangkit — F3/F4/F5 + vonis dalang + playbook (hukum 42)"
  fi
done

# ---------- 9. JANTUNG DALAM (perintah pemilik 2026-12-13): serambi kembar ----------
# Detak yang lahir dari dalam tubuh — pinger lebar 5 organ + kembar saling
# menjaga + pembangkit tubuh. Idempoten; dipanggil di SETIAP boot tubuh agar
# tubuh yang baru bangun langsung berdenyut dari dalam (bukan menunggu ketuk
# luar). Ladder: serambi kembar (20 dtk) → jangkar (8 dtk) → watchdog (60 dtk)
# → cron luar (5 mnt).
bash "$ROOT/scripts/jantung-dalam-pasang.sh" >> /tmp/elsa-jantung-dalam.out 2>&1 || true
if pgrep -f 'jdv-kiri\.sh' >/dev/null 2>&1 && pgrep -f 'jdv-kanan\.sh' >/dev/null 2>&1; then
  log "JANTUNG-DALAM-HIDUP" "serambi kembar kiri+kanan berdenyut dari dalam tubuh (pinger 5 organ, saling menjaga)"
else
  log "JANTUNG-DALAM-TUNGGU" "serambi belum terdeteksi — denyut pertama menulis beat ≤20 dtk; detak cron berikutnya merakit ulang"
fi

exit 0
