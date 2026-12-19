#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · uji-F-observer.sh — PENGAMAT KEBANGKITAN
# Menyaksikan (tanpa ikut menolong!): berapa detik lamanya otak
# 5-menit (cron Watchdog Otak di luar sandbox) membangkitkan
# segalanya setelah kematian total uji F. DILARANG membangkitkan
# apa pun di sini — kita mengukur, bukan menolong.
# Output: /tmp/uji-F-observer.out + record uji F di uji-kematian.jsonl
# ============================================================
set -u
cd "$(dirname "$0")/.."
UK="db/elsa/mandiri/uji-kematian.jsonl"
MATI=$(cat /tmp/uji-F.matidtk 2>/dev/null || echo 0)
DB0=$(cat /tmp/uji-F.dbfile 2>/dev/null || echo 0)
BATAS=600   # 10 menit — jika lebih, otak cron dianggap gagal detak ini
MULAI=$(date +%s)
URL_RESMI="https://preview-chat-c3b5f2b2-c986-494c-a24f-cf4a781efc30.space-z.ai"

echo "[pengamat] kematian epoch=$MATI — polling 15 dtk, batas ${BATAS} dtk"
while true; do
  SEKARANG=$(date +%s); T=$(( SEKARANG - MATI ))
  KODE=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 http://127.0.0.1:3000/api/elsa 2>/dev/null | head -n1 || echo 000)
  PENJAGA=$(pgrep -fc 'scripts/(watchdog|anti-mati|siklus-mandiri|permenit-supervisor|pantau-permenit|pelindung-db)\.sh' 2>/dev/null | head -n1 || echo 0)
  echo "[pengamat] t=${T}s kode=$KODE penjaga=$PENJAGA"
  if [ "$KODE" = "200" ] && [ "$PENJAGA" -ge 4 ]; then
    DBN=$(find db/elsa -type f 2>/dev/null | wc -l)
    NADI=$(python3 -c "import json;d=json.load(open('db/elsa/mandiri/nadi-prev.json'));print(d.get('status','?'),d.get('urlAktif','?'))" 2>/dev/null || echo '?')
    JANGKAR=$(cat db/elsa/mandiri/jangkar-nafas.json 2>/dev/null | tr -d "\n" | sed "s/\"/'/g" || echo "?")
    # atribusi penyelamat: ≤120 dtk = jangkar-nafas (8 dtk denyut);
    # lebih = otak 5-menit cron (jangkar gagal/ikut mati)
    if [ "$T" -le 120 ]; then
      STATUS="BANGKIT-OLEH-JANGKAR-NAFAS"
    else
      STATUS="BANGKIT-OLEH-OTAK-5MENIT"
    fi
    printf '{"at":"%s","uji":"G","korban":"semua proses ELSA (server+supervisor+6 penjaga)","cara":"SIGKILL total — simulasi pembunuh massal","detikBangkit":%d,"status":"%s","bukti":{"kode":200,"penjaga":%d,"db_file_sebelum":%s,"db_file_sesudah":%s,"db_utuh":"%s","nadi":"%s","jangkar":"%s","link_sama_versi_lama":"%s"}}\n' \
      "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$T" "$STATUS" "$PENJAGA" "$DB0" "$DBN" \
      "$( [ "$DBN" -ge "$DB0" ] && echo YA || echo CEK )" "$NADI" "$JANGKAR" \
      "$( printf '%s' "$NADI" | grep -q "$URL_RESMI" && echo YA || echo TIDAK )" >> "$UK"
    echo "[pengamat] BANGKIT pada t=${T}s (${STATUS}) — db=$DB0→$DBN nadi=$NADI"
    exit 0
  fi
  if [ $T -ge $BATAS ]; then
    printf '{"at":"%s","uji":"G","korban":"semua proses ELSA","cara":"SIGKILL total","detikBangkit":%d,"status":"BELUM-BANGKIT-dalam-%d-dtk","bukti":{"kode":"%s","penjaga":%s,"catatan":"kejujuran: jangkar dan detak cron sama-sama belum membangkitkan — penyelidikan wajib"}}\n' \
      "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$T" "$BATAS" "$KODE" "$PENJAGA" >> "$UK"
    echo "[pengamat] BELUM BANGKIT setelah ${BATAS} dtk — tercatat jujur"
    exit 1
  fi
  sleep 15
done
