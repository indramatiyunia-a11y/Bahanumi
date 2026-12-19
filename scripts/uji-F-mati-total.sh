#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · uji-F-mati-total.sh — KEMATIAN TOTAL
# Uji F ZERO KILLER (mandat pemilik 2026-11-29: "setiap 5 menit
# otak server harus aktif terus; database proses lama tidak boleh
# hilang; web preview link lama tidak boleh mati").
#
# Simulasi "sandbox dicabut": SEMUA proses ELSA dibunuh sekali
# jalan — server, supervisor, SEMUA penjaga (watchdog runtime,
# anti-mati, siklus, permenit, pelindung-db). TIDAK ADA yang
# dihidupkan kembali oleh script ini. Satu-satunya jalan pulang:
# OTAK 5-MENIT di luar sandbox (cron job Watchdog Otak).
#
# Yang DIHARAPKAN terbukti:
#   1. otak 5-menit aktif terus → membangkitkan segalanya.
#   2. database db/elsa tetap utuh (file + cermin db/elsa-cadangan).
#   3. preview hidup lagi dengan LINK LAMA yang sama.
#
# Catatan kematian: db/elsa/mandiri/uji-kematian.jsonl (uji F)
# + /tmp/uji-F.matidtk (detik epoch kematian, dibaca pengamat).
# ============================================================
set -u
cd "$(dirname "$0")/.."
UK="db/elsa/mandiri/uji-kematian.jsonl"

catat() { # $1..: uji korban cara detik status bukti_json
  printf '{"at":"%s","uji":"%s","korban":"%s","cara":"%s","detikBangkit":%s,"status":"%s","bukti":%s}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$1" "$2" "$3" "$4" "$5" "$6" >> "$UK"
}

# ---------- 0. prasyarat: semuanya harus hidup sebelum dibunuh ----------
KODE0=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 http://127.0.0.1:3000/api/elsa 2>/dev/null || echo 000)
N0=$(find db/elsa -type f 2>/dev/null | wc -l)
echo "[uji-F] pra-kill: kode=$KODE0 db_file=$N0"

# ---------- 1. bunuh penjaga dulu (agar tidak bangkit di tengah jalan) ----------
pkill -KILL -f 'scripts/watchdog\.s[h]' 2>/dev/null || true
pkill -KILL -f 'scripts/anti-mati\.s[h]' 2>/dev/null || true
pkill -KILL -f 'scripts/siklus-mandiri\.s[h]' 2>/dev/null || true
pkill -KILL -f 'scripts/permenit-supervisor\.s[h]' 2>/dev/null || true
pkill -KILL -f 'scripts/pantau-permenit\.s[h]' 2>/dev/null || true
pkill -KILL -f 'scripts/pelindung-db\.s[h]' 2>/dev/null || true
pkill -KILL -f 'elsa-permenit.loc[k]' 2>/dev/null || true
sleep 1
# ---------- 2. bunuh tubuh: supervisor, npm, next, next-server ----------
pkill -KILL -f 'bash dev\.s[h]' 2>/dev/null || true
pkill -KILL -f 'npm run de[v]' 2>/dev/null || true
pkill -KILL -f 'next dev -p 300[0]' 2>/dev/null || true
pkill -KILL -f 'next-serve[r]' 2>/dev/null || true
pkill -KILL -f 'boot-penjaga\.s[h]' 2>/dev/null || true
pkill -KILL -f 'tee dev\.lo[g]' 2>/dev/null || true

# ---------- 3. verifikasi kematian (10 dtk) ----------
sleep 10
SISA=$(pgrep -fc 'scripts/(watchdog|anti-mati|siklus-mandiri|permenit-supervisor|pantau-permenit|pelindung-db)\.sh' 2>/dev/null | head -n1 || echo 0)
KODE1=$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 http://127.0.0.1:3000/api/elsa 2>/dev/null | head -n1 || echo 000)
MATI_EPOCH=$(date +%s)
echo "$MATI_EPOCH" > /tmp/uji-F.matidtk
echo "$N0" > /tmp/uji-F.dbfile

if [ "$SISA" = "0" ] && [ "$KODE1" != "200" ]; then
  catat F "semua proses ELSA (server+supervisor+6 penjaga)" "SIGKILL total — simulasi sandbox dicabut" "0" "MATI-TOTAL" "{\"kode_sebelum\":\"$KODE0\",\"kode_mati\":\"$KODE1\",\"penjaga_tersisa\":$SISA,\"db_file_sebelum\":$N0,\"db_file_mati\":\"$(find db/elsa -type f 2>/dev/null | wc -l)\",\"penyelamat_tunggu\":\"otak 5-menit cron (Watchdog Otak, di luar sandbox)\"}"
  echo "[uji-F] MATI-TOTAL terkonfirmasi pada epoch=$MATI_EPOCH — menunggu otak 5-menit..."
else
  catat F "semua proses ELSA" "SIGKILL total" "0" "MATI-TIDAK-LENGKAP" "{\"penjaga_tersisa\":$SISA,\"kode\":\"$KODE1\"}"
  echo "[uji-F] PERINGATAN: kematian tidak lengkap (penjaga=$SISA kode=$KODE1)"
fi
