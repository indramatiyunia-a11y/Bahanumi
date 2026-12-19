#!/usr/bin/env bash
# MICAPROFITA-ELSA · .zscripts/watchdog.sh — pintu masuk Watchdog Otak
# (bocoran pemilik 2026-11-28: "Watchdog Otak ELSA/USDT — pastikan server
#  hidup", custom tiap 5 menit). Shim ini menunjuk organ asli yang ter-harden:
# scripts/watchdog.sh mode sekali-cepat (cek HTTP sabar + salakan dev.sh +
# tunggu siap + verdict mesin WD-VERDIK + skill-naik per detak).
exec bash /home/z/my-project/scripts/watchdog.sh sekali-cepat
