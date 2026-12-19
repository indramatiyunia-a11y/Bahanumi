#!/bin/bash
# ============================================================
# UJI KETAHANAN-KECEPATAN NYATA (mandat pemilik 2026-12-19 —
# "Buktikan melalui pengujian nyata, bukan sekadar klaim").
# Menembak URL PREVIEW ASLI yang dipakai pemilik (jalur yang sama
# yang pernah 502), dua putaran + jeda 65 dtk untuk membuktikan
# SANDI TERAKHIR: setelah TTL cache 60 dtk kedaluwarsa, permintaan
# berikutnya WAJIB disajikan seketika dari disk (header x-elsa-sandi),
# bukan menggantung pada hitung ulang berat.
# Bukti ditulis: db/elsa/mandiri/uji-ketahanan-cepat.jsonl
# ============================================================
set -u
BASE="https://preview-chat-c3b5f2b2-c986-494c-a24f-cf4a781efc30.space-z.ai"
LOG="/home/z/my-project/db/elsa/mandiri/uji-ketahanan-cepat.jsonl"
TMPD=$(mktemp -d)
catat() { # $1 jalur  $2 fase  $3 http  $4 laluDetik  $5 byte  $6 sandiUmur
  printf '{"at":"%s","jalur":"%s","fase":"%s","http":%s,"laluDetik":%s,"byte":%s,"sandiUmurDetik":%s}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$1" "$2" "$3" "$4" "$5" "$6" >> "$LOG"
}

ukur() { # $1 jalur  $2 fase  $3 simpanHeader(ya/tidak)
  local hdr="$TMPD/h.txt"
  local metrik
  metrik=$(curl -sS -o /dev/null -D "$hdr" --max-time 240 \
    -H 'Accept-Encoding: gzip' -w '%{http_code} %{time_total} %{size_download}' \
    "$BASE$1" 2>"$TMPD/err.txt") || { echo "GAGAL-KURIR: $(cat "$TMPD/err.txt")"; return; }
  local http=$(echo "$metrik" | cut -d' ' -f1)
  local lalu=$(echo "$metrik" | cut -d' ' -f2)
  local byte=$(echo "$metrik" | cut -d' ' -f3)
  local sandi="null"
  if [ "$3" = "ya" ]; then
    local v=$(rg -o -i 'x-elsa-sandi: umur-detik=([0-9]+)' -r '$1' "$hdr" | tail -1)
    [ -n "${v:-}" ] && sandi="$v"
  fi
  catat "$1" "$2" "$http" "$lalu" "$byte" "$sandi"
  echo "[$2] $1 → HTTP $http · ${lalu}s · ${byte}B · sandi=$sandi"
}

echo "=== PUTARAN 1 — dingin (kompilasi + bangun pertama) ==="
ukur "/api/elsa?ringkas" "dingin-ringkas" "ya"
ukur "/api/elsa" "dingin-penuh" "ya"

echo "=== jeda 65 dtk — cache memori 60 dtk kedaluwarsa (sandi wajib maju) ==="
sleep 65

echo "=== PUTARAN 2 — hangat setelah TTL kedaluwarsa (BUKTI serve-instant) ==="
ukur "/api/elsa" "sandi-terakhir" "ya"
ukur "/api/elsa?ringkas" "sandi-ringkas" "ya"

echo "=== KESEHATAN — bukti tiap organ + arenaSandi ==="
ukur "/api/elsa/kesehatan" "kesehatan" "tidak"
curl -sS --max-time 120 -H 'Accept-Encoding: gzip' "$BASE/api/elsa/kesehatan" \
  | gunzip -q 2>/dev/null | python3 -c "
import json,sys
try:
  d=json.load(sys.stdin)
  o=d.get('organ',{})
  print('kesimpulan:', d.get('kesimpulan'), '| organ:', o.get('jumlah'), 'semuaHidup:', o.get('semuaHidup'))
  print('arenaSandi:', d.get('arenaSandi'))
  print('server:', d.get('server'))
except Exception as e:
  print('kesehatan tak terurai:', e)
"
rm -rf "$TMPD"
echo "=== bukti tersimpan di $LOG ==="
