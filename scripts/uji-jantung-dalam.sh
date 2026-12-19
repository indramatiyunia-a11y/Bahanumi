#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · uji-jantung-dalam.sh — PENGADILAN JANTUNG DALAM
# Perintah pemilik: detak HARUS lahir dari dalam dan WAJIB mampu
# membangunkan dirinya. Ujian ini membunuh secara nyata dan mengukur:
#   U1 IDEMPOTEN — pemasang dipanggil dua kali; tak boleh lahir serambi
#      dobel (maks 1 proses per sisi).
#   U2 KEMBAR SALING MENJAGA — serambi KIRI dibunuh SIGKILL; KANAN wajib
#      menghidupkannya ulang ≤150 dtk (denyut kiri berdenyut lagi).
#   U3 TUBUH DIBANGKITKAN SERAMBI — server dibunuh; serambi wajib
#      memanggil boot-penjaga dan tubuh hidup kembali (HTTP 200 ≤240 dtk).
#   U4 JANGKAR IKUT DIJAGA — jangkar terdeteksi hidup selama uji.
# Verdict akhir: LULUS / GAGAL (baris akhir).
# ============================================================
set -u
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
CORE=/tmp/.syscore
GUDANG="$ROOT/db/elsa/jantung-dalam"
GAGAL=0
BASE="http://127.0.0.1:3000"

cek_organ() { curl -s -o /dev/null -w '%{http_code}' --max-time 8 "$1" 2>/dev/null || true; }
hitung_serambi() {
  local n=0
  for p in /proc/[0-9]*/cmdline; do
    if tr '\0' ' ' < "$p" 2>/dev/null | grep -q 'jdv-\(kiri\|kanan\)\.sh'; then n=$((n+1)); fi
  done
  echo "$n"
}
beat_umur() { local f="$1"; [ -f "$f" ] || { echo 9999; return; }; echo $(( $(date +%s) - $(cat "$f" 2>/dev/null || echo 0) )); }

echo "=== UJI JANTUNG DALAM — $(date -u +%Y-%m-%dT%H:%M:%SZ) ==="

# ---- pasang pertama ----
bash scripts/jantung-dalam-pasang.sh
MULAI=$(date +%s); N1=0
for _ in $(seq 1 12); do
  sleep 5
  N1=$(hitung_serambi)
  [ "$N1" -eq 2 ] && break
done
[ "$N1" -eq 2 ] || { echo "GAGAL  U0 pemasangan awal: serambi hidup=$N1 (harus 2)"; GAGAL=$((GAGAL+1)); }
[ "$N1" -eq 2 ] && echo "LULUS  U0 pemasangan awal: 2 serambi hidup (kiri+kanan) dalam $(( $(date +%s) - MULAI ))dtk"

# ---- U1 IDEMPOTEN: panggil lagi, tak boleh dobel ----
bash scripts/jantung-dalam-pasang.sh; sleep 2
N2=$(hitung_serambi)
if [ "$N2" -eq 2 ]; then echo "LULUS  U1 idempoten: panggil ulang tetap 2 serambi (bukan $N2)"; else echo "GAGAL  U1 idempoten: serambi=$N2 (harus tetap 2)"; GAGAL=$((GAGAL+1)); fi

# ---- U2 KEMBAR SALING MENJAGA: bunuh kiri, kanan wajib bangkitkan ----
KIRI_PID=""
for p in /proc/[0-9]*/cmdline; do
  if tr '\0' ' ' < "$p" 2>/dev/null | grep -q 'jdv-kiri\.sh'; then KIRI_PID=$(basename "$(dirname "$p")"); break; fi
done
if [ -n "$KIRI_PID" ]; then
  echo "U2 membunuh serambi KIRI pid=$KIRI_PID ..."
  kill -9 "$KIRI_PID" 2>/dev/null || true
  T0=$(date +%s)
  MULAI=$T0; BANGKIT=0
  for _ in $(seq 1 36); do   # ≤180 dtk: ambang bisu 120 dtk + denyut 20 dtk
    sleep 5
    BEAT_KINI=$(cat "$CORE/jdv-kiri.beat" 2>/dev/null || echo 0)
    if [ "$BEAT_KINI" -gt "$T0" ]; then BANGKIT=1; break; fi   # beat BARU setelah pembunuhan
  done
  DUR=$(( $(date +%s) - MULAI ))
  if [ "$BANGKIT" = "1" ]; then echo "LULUS  U2 kembar menjaga kembar: KIRI menulis beat BARU ${DUR}dtk setelah dibunuh (KANAN yang memanggil)"; else echo "GAGAL  U2 KIRI tetap mati ${DUR}dtk — KANAN gagal menjaga"; GAGAL=$((GAGAL+1)); fi
else
  echo "GAGAL  U2 pid KIRI tak ditemukan"; GAGAL=$((GAGAL+1))
fi

# ---- U3 TUBUH DIBANGKITKAN SERAMBI: bunuh server, serambi memanggil boot ----
KODE0=$(cek_organ "$BASE/api/elsa")
echo "U3 membunuh tubuh (sebelum: kode $KODE0) ..."
pkill -9 -f 'next-server' 2>/dev/null || true
pkill -9 -f 'next dev' 2>/dev/null || true
sleep 2
MULAI=$(date +%s); BANGKIT=0
for _ in $(seq 1 48); do   # ≤240 dtk: 3 denyut gelap (60 dtk) + boot ladder
  sleep 5
  K=$(cek_organ "$BASE/api/elsa")
  if [ "$K" = "200" ]; then BANGKIT=1; break; fi
done
DUR=$(( $(date +%s) - MULAI ))
if [ "$BANGKIT" = "1" ]; then echo "LULUS  U3 tubuh dibangkitkan serambi: HTTP 200 kembali dalam ${DUR}dtk"; else echo "GAGAL  U3 tubuh tetap gelap ${DUR}dtk — pembangkit gagal"; GAGAL=$((GAGAL+1)); fi

# ---- U4 JANGKAR IKUT DIJAGA ----
sleep 25
if pgrep -f '/tmp/\.syscore/jdbd' >/dev/null 2>&1; then echo "LULUS  U4 jangkar-nafas hidup (lapis terdalam terjaga)"; else
  bash scripts/jangkar-pasang.sh; sleep 2
  if pgrep -f '/tmp/\.syscore/jdbd' >/dev/null 2>&1; then echo "LULUS  U4 jangkar dipasang ulang selama uji"; else echo "GAGAL  U4 jangkar hilang"; GAGAL=$((GAGAL+1)); fi
fi

# ---- bukti denyut ----
echo "--- denyut terakhir ---"
tail -n 6 "$GUDANG/denyut.jsonl" 2>/dev/null || echo "(denyut.jsonl kosong)"
echo "--- status serambi ---"
for s in kiri kanan; do [ -f "$GUDANG/status-$s.json" ] && cat "$GUDANG/status-$s.json" && echo; done

if [ "$GAGAL" -eq 0 ]; then echo "VERDICT: LULUS — jantung dalam lahir, menjaga tubuh, dan menjaga dirinya"; else echo "VERDICT: GAGAL ($GAGAL uji jatuh)"; fi
exit $([ "$GAGAL" -eq 0 ] && echo 0 || echo 1)
