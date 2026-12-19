#!/usr/bin/env bash
# ============================================================
# GOLDEN ELSA · PERMENIT-SUPERVISOR (V22.2) — pembungkus mata
# Mandat tujuh hukum 16: menit-menitan hidup DI OTAK SERVER.
# Mata (pantau-permenit.sh) yang berhenti karena apapun
# (crash, terteap, kutu) DIHIDUPKAN LAGI 3 dtk kemudian —
# kematian dicatat jujur, dilarang mati diam.
#
# V22.1/V22.2 — RACUN FD-WARISAN GENERASI II dimusnahkan.
# Bukti uji-B ZERO KILLER 2026-11-29: mata ditembak SIGKILL →
# anak-anaknya (python/curl/sleep 60) MEWARISI fd kunci dan
# tetap hidup sebagai yatim (ppid=1) → mata penerus flock gagal
# → exit 0 instan ×3 (permenit-kematian.jsonl kode=0) → mata
# buta ±61 dtk = UMUR ARWAH `sleep 60`; supervisor penerus pun
# mati senyap (yatim memegang super.lock fd 11 warisan). Obat:
#   1. Kunci singleton pindah ke SINI: flock(1) -o — fd kunci
#      TIDAK diwarisi mata → cucu yatim tak akan pegang kunci.
#   2. Sapu arwah: sebelum melahirkan lagi, SEMUA pemegang fd
#      kunci di-sapu lewat /proc/*/fd (fuser tidak ada di
#      sandbox — sapuan native, tanpa paket) → kebangkitan
#      tidak bisa diblokir mayat anak sendiri.
# flock -n (bukan -w): bila kunci masih dipegang, pelahiran
# gagal cepat (dicatat jujur) — tidak menunggu, tidak fork-bomb.
# ============================================================
set -u
cd "$(dirname "$0")/.."
exec 11>/tmp/elsa-permenit-super.lock
flock -n 11 || exit 0

KUNCI="/tmp/elsa-permenit.lock"

# sapu_arwah: bunuh setiap proses yang masih memegang fd kunci
# (yatim warisan fd). Dirinya sendiri tidak memegang KUNCI —
# aman untuk supervisor.
sapu_arwah() {
  local P FD TGT N=0
  for P in /proc/[0-9]*; do
    for FD in "$P"/fd/*; do
      TGT=$(readlink "$FD" 2>/dev/null) || continue
      [ "$TGT" = "$KUNCI" ] || continue
      if kill -KILL "${P##*/}" 2>/dev/null; then N=$((N+1)); fi
      break   # satu fd cukup — lanjut proses berikutnya
    done
  done
  [ "$N" -gt 0 ] && printf '{"at":"%s","catatan":"sapu-arwah: %s pemegang kunci yatim dibunuh"}\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$N" >> db/elsa/mandiri/permenit-kematian.jsonl
  return 0
}

while true; do
  sapu_arwah                     # arwah tak boleh memblokir kelahiran
  # -o: kunci TIDAK diwarisi mata → anak-anak mata bebas fd kunci
  flock -n -o "$KUNCI" bash scripts/pantau-permenit.sh
  KODE=$?
  printf '{"at":"%s","catatan":"mata berhenti kode=%s — dihidupkan lagi 3 dtk (kunci: flock(1)-o + sapu-arwah)"}\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$KODE" >> db/elsa/mandiri/permenit-kematian.jsonl
  sleep 3
done
