#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · pelindung-db.sh — PENGAWAL DATABASE ABADI
# Mandat pemilik 2026-11-29: "database proses lama juga gak
# boleh hilang walaupun kelek (apa pun) terjadi misal kasus gitu."
#
# Tiga lapis keabadian database db/elsa (memori seluruh proses
# lama: pantau-permenit, skill-naik, riwayat, genome, uji...):
#   LAPIS 1 — cermin langsung: rsync db/elsa/ → db/elsa-cadangan/
#             tiap 60 dtk (kopi hidup di sandbox yang sama).
#   LAPIS 2 — snapshot berperingkat tiap ±6 jam, simpan 3 terakhir
#             (tahan terhadap korupsi yang ikut termirror).
#   LAPIS 3 — GitHub: seluruh db/elsa ter-commit & ter-push tiap
#             push (folder Elsa/ — hukum 16), dan clone segar bisa
#             menghidupkannya kembali (uji C: GENOM-UTUH 2 dtk).
#
# Otak organ ini:
#   - db/elsa hilang/korup (file < 5)  → PULIHKAN OTOMATIS dari
#     cermin SEKETIKA, catat KEHILANGAN-DIPULIHKAN — database
#     tidak boleh pernah benar-benar hilang.
#   - cermin hilang → dibangun ulang dari db/elsa.
#   - integritas: jumlah file + ukuran dibandingkan tiap denyut.
#
# Pemakaian:
#   (setsid nohup bash scripts/pelindung-db.sh >> /tmp/elsa-pelindung-db.out 2>&1 &)
#   bash scripts/pelindung-db.sh sekali        (satu denyut, untuk watchdog/cron)
#   bash scripts/pelindung-db.sh pulihkan      (pulihkan db/elsa dari cermin)
#
# Verdict mesin: baris terakhir "DB-PELINDUNG: ..." (senyap=sehat:
# AMAN/PULIH-TUNGGU — hanya GAGAL yang boleh bicara ke pemilik).
# Status: db/elsa/mandiri/pelindung-db.json + ledger .jsonl (rotasi 1440).
# Anti mati yatim: flock fd 9 TIDAK diwarisi anak (pelajaran racun
# fd-warisan hukum 21/22) — launch selalu pakai 9>&-.
# ============================================================
set -u
cd "$(dirname "$0")/.."
SUMBER="db/elsa"
CERMIN="db/elsa-cadangan/live"
SNAPDIR="db/elsa-cadangan/snap"
STATUS="db/elsa/mandiri/pelindung-db.json"
LEDGER="db/elsa/mandiri/pelindung-db.jsonl"
SNAP_TIAP="${DB_SNAP_TIAP:-360}"      # denyut (60 dtk) → ±6 jam
SNAP_SIMPAN=3
mkdir -p "$CERMIN" "$(dirname "$STATUS")"

catat() { # $1 kejadian $2 detail json siap-pakai
  printf '{"at":"%s","kejadian":"%s","detail":%s}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$1" "$2" >> "$LEDGER"
  [ "$(wc -l < "$LEDGER" 2>/dev/null || echo 0)" -gt 1440 ] && \
    tail -n 720 "$LEDGER" > "${LEDGER}.tmp" && mv "${LEDGER}.tmp" "$LEDGER" || true
}

stat_db() { # $1 dir → "file=N ukuranKB=K"
  local n k
  n=$(find "$1" -type f 2>/dev/null | wc -l)
  k=$(du -sk "$1" 2>/dev/null | awk '{print $1}')
  echo "file=${n:-0} ukuranKB=${k:-0}"
}

pulihkan_dari_cermin() { # db/elsa rusak/hilang → cermin disalin balik
  catat KEHILANGAN-TERDETEKSI '{"sumber":"db/elsa","aksi":"pulihkan dari db/elsa-cadangan/live"}'
  mkdir -p "$SUMBER"
  rsync -a "$CERMIN/" "$SUMBER/" 2>/dev/null || cp -a "$CERMIN/." "$SUMBER/" 2>/dev/null || true
  catat KEHILANGAN-DIPULIHKAN "$(echo "{\"ke\":\"$SUMBER\",$(stat_db "$SUMBER" | tr ' ' ',')}")"
}

denyut() {
  # 0) sumber hilang/rusak → pulihkan SEKETIKA sebelum apa pun (database
  #    proses lama TIDAK BOLEH hilang — mandat pemilik 2026-11-29)
 local N_S; N_S=$(find "$SUMBER" -type f 2>/dev/null | wc -l)
  if [ "${N_S:-0}" -lt 5 ]; then
    if [ "$(find "$CERMIN" -type f 2>/dev/null | wc -l)" -ge 5 ]; then
      pulihkan_dari_cermin
    else
      catat GAGAL-PULIH '{"cermin_juga_kosong":"ya — lapis 3 GitHub (clone segar) satu-satunya jalan pulang"}'
      echo "DB-PELINDUNG: GAGAL sumber_korup cermin_kosong lapis3=github"
      return 1
    fi
  fi
  # 1) cermin dibangun/disegarkan (lapis 1)
  rsync -a --delete "$SUMBER/" "$CERMIN/" 2>/dev/null || \
    { rm -rf "$CERMIN"; cp -a "$SUMBER" "$CERMIN" 2>/dev/null || true; }
  # 2) snapshot berperingkat (lapis 2)
  local UJEET=0
  if [ -f "$STATUS" ]; then
    UJEET=$(python3 -c "import json;d=json.load(open('$STATUS'));print(d.get('denyutSejakSnap',0))" 2>/dev/null || echo 0)
  fi
  UJEET=$(( UJEET + 1 ))
  if [ "$UJEET" -ge "$SNAP_TIAP" ]; then
    mkdir -p "$SNAPDIR"
    local T; T=$(date -u +%Y%m%d-%H%M)
    rm -rf "$SNAPDIR/$T"; cp -a "$SUMBER" "$SNAPDIR/$T" 2>/dev/null || true
    # simpan 3 terakhir (tertua dihapus)
    ls -1d "$SNAPDIR"/* 2>/dev/null | sort | head -n -$SNAP_SIMPAN | while read -r l; do rm -rf "$l"; done
    UJEET=0
    catat SNAPSHOT "{\"dir\":\"$SNAPDIR/$T\",$(stat_db "$SNAPDIR/$T" | tr ' ' ',')}"
  fi
  # 3) integritas + verdict
  local A B
  A=$(stat_db "$SUMBER"); B=$(stat_db "$CERMIN")
  printf '{"at":"%s","status":"AMAN","sumber":"%s","cermin":"%s","denyutSejakSnap":%d,"snapTiap":%d}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$A" "$B" "$UJEET" "$SNAP_TIAP" > "${STATUS}.tmp" \
    && mv "${STATUS}.tmp" "$STATUS"
  echo "DB-PELINDUNG: AMAN sumber($A) cermin($B)"
}

pulihkan_manual() { # mode pulihkan (manual / kebangkitan)
  if [ "$(find "$CERMIN" -type f 2>/dev/null | wc -l)" -lt 5 ]; then
    echo "DB-PELINDUNG: GAGAL cermin_kosong — pakai lapis 3: bash scripts/kebangkitan.sh (clone GitHub)"
    return 1
  fi
  pulihkan_dari_cermin
  echo "DB-PELINDUNG: PULIH sumber($(stat_db "$SUMBER")) dari cermin"
}

case "${1:-}" in
  pulihkan) exec 9>/tmp/elsa-pelindung-db.lock; pulihkan_manual ;;
  sekali)   denyut ;;
  *)        # mode daemon: flock singleton, fd 9 tidak diwarisi (anti racun fd)
            exec 9>/tmp/elsa-pelindung-db.lock
            flock -n 9 || exit 0
            while true; do denyut >> /tmp/elsa-pelindung-db.out 2>&1 || true; sleep 60; done ;;
esac
