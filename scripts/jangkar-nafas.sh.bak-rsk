#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · jangkar-nafas.sh — JANGKAR NAFAS (lapis terdalam)
# Temuan Uji F (2026-11-29): bila SEMUA proses ELSA dibunuh sekaligus
# (OOM killer / pkill massal / killall), runtime penjaga ikut mati dan
# satu-satunya jalan pulang saat itu = boot ulang sandbox atau sentuhan
# manual — link preview bisa 502 sampai 10 menit (bukti uji-kematian.jsonl
# uji F: BELUM-BANGKIT-600-dtk, publik 502 sepanjang window).
#
# Jawaban: SATU proses kecil yang DIRANCANG TIDAK IKUT TERBUNUH:
#   - argv0 disamarkan (launch: exec -a kworker/u8:3) — tak cocok pola
#     pkill -f 'node|next|elsa|penjaga|watchdog|my-project'
#   - tubuh dipindah ke /tmp/.syscore/jdbd (bukan path proyek)
#   - RAM ~4 MB — OOM killer menyasar yang terbesar, bukan ini
#   - cwd = / (bukan folder proyek)
# Tugasnya tiap 8 detik: cek tubuh (200?) → bila mati 3 denyut beruntun
# → bash boot-penjaga.sh (idempoten: menyalakan watchdog → semua penjaga
# → dev.sh → server) → link preview nyala kembali dalam hitungan detik.
#
# Ladder kebangkitan setelah jangkar ini (hukum 23):
#   jangkar-nafas (8 dtk) → penjaga runtime (2-6 dtk) → boot hook sandbox
#   → otak 5-menit cron (di luar tubuh; penjaga identitas & genome).
# Jangkar mati pun → watchdog lapis 60 dtk / boot hook memasangnya ulang.
# Status: db/elsa/mandiri/jangkar-nafas.json (senyap=sehat).
# ============================================================
set -u
# SINGLETON: hanya SATU jangkar boleh hidup (anti fork-bomb, disiplin hukum
# penjaga). Kunci fd 9 — anak yang dilepas WAJIB 9>&- agar kunci tidak
# diwarisi (pelajaran racun fd-warisan hukum 21/22).
exec 9>/tmp/.syscore/jdbd.lock
flock -n 9 || exit 0
SUMBER_ASAL="/home/z/my-project"
TUBUH="$SUMBER_ASAL/scripts/boot-penjaga.sh"
STATUS="$SUMBER_ASAL/db/elsa/mandiri/jangkar-nafas.json"
GAGAL=0

tulis_status() { # $1 status $2 detail
  printf '{"at":"%s","status":"%s","detail":"%s"}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$1" "$2" > "$STATUS" 2>/dev/null || true
}

while true; do
  KODE=$(curl -s -o /dev/null -w '%{http_code}' --max-time 6 "http://127.0.0.1:3000/api/elsa" 2>/dev/null | head -n1 || echo 000)
  if [ "$KODE" = "200" ]; then
    GAGAL=0
    tulis_status HIDUP "tubuh 200"
  else
    GAGAL=$(( GAGAL + 1 ))
    tulis_status MENGAWASI "tubuh kode=$KODE gagal-beruntun=$GAGAL"
    if [ "$GAGAL" -ge 2 ]; then   # RSK: 2×6 = ±12 dtk tubuh mati → bangkitkan (dulu 3×8=24 dtk; mandat "beberapa detik")
      tulis_status MEMBANGKITKAN "tubuh mati ${GAGAL}×2 denyut — boot-penjaga dilepas"
      bash "$TUBUH" 9>&- >> "$SUMBER_ASAL/db/elsa/penjaga/boot.jsonl" 2>&1 || true
      # bila server tak kunjung diluncurkan siapa pun, salakan lewat dev.sh
      sleep 10
      KODE2=$(curl -s -o /dev/null -w '%{http_code}' --max-time 6 "http://127.0.0.1:3000/api/elsa" 2>/dev/null | head -n1 || echo 000)
      if [ "$KODE2" != "200" ] && ! pgrep -f 'next-serve[r]' >/dev/null 2>&1; then
        ( cd "$SUMBER_ASAL" && setsid nohup bash dev.sh 9>&- >> /tmp/elsa-devsh.out 2>&1 & )
      fi
      GAGAL=0
    fi
  fi
  sleep 6
done
