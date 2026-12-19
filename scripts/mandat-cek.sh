#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · mandat-cek.sh — KOTAK SURAT MANDAT PEMILIK
# Pemilik menulis surat langsung di GitHub: Elsa/mandat/<nama>.md
# Protokol (mandat/README.md):
#   1. cek tiap ±5 mnt (watchdog) + SEBELUM tiap push (github-update.sh
#      — mirror full-replace akan menghapus surat yang belum diambil!)
#   2. surat baru diambil (git show origin/main), dicatat jujur:
#      db/elsa/mandat/diproses.jsonl + arsip db/elsa/mandat/surat/
#   3. isi surat muncul di payload.mandat.terkini — siklus otonom
#      membaca dan mengeksekusinya sebagai arahan pemilik
#   4. surat hilang dari GitHub pada push berikutnya (mirror dari
#      lokal yang tak memuatnya) — kotak kosong = lanjut kembangkan
#   5. dedupe per nama file — tak ada surat dieksekusi dua kali
# Pemakaian: bash scripts/mandat-cek.sh   (idempoten, aman dipanggil
#            berulang; flock — tak boleh ganda)
# ============================================================
set -u
cd "$(dirname "$0")/.."
exec 9>/tmp/elsa-mandat.lock
flock -n 9 || exit 0

MANDAT_DIR="db/elsa/mandat"
mkdir -p "$MANDAT_DIR/surat"
DIPROSES="$MANDAT_DIR/diproses.jsonl"
DENYUT="$MANDAT_DIR/denyut.json"

log_denyut() { # $1 = hasil pemeriksaan (jujur, tanpa karangan)
  python3 - "$DENYUT" "$1" <<'PY'
import json, sys, datetime
p, hasil = sys.argv[1], sys.argv[2]
try:
    d = json.load(open(p, encoding='utf-8'))
except Exception:
    d = {}
at = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.%f')[:-3] + 'Z'
d['at'] = d['atTerakhir'] = at
d['detakKe'] = (d.get('detakKe') or 0) + 1
d['hasil'] = str(hasil)[:220]
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
PY
}

git fetch origin main --quiet 2>/dev/null || { log_denyut "git fetch gagal — kotak surat dilewati jujur, coba lagi denyut berikutnya"; exit 0; }

# daftar surat di origin/main:Elsa/mandat (README.md = dokumentasi, bukan surat)
SURAT=$(git ls-tree -r --name-only origin/main -- Elsa/mandat 2>/dev/null | grep -v 'README\.md$' || true)

N=0; BARU=0; LAMA=0
while IFS= read -r f; do
  [ -z "$f" ] && continue
  N=$((N+1))
  nama=$(basename "$f")
  isi=$(git show "origin/main:$f" 2>/dev/null | head -c 200000 || echo "(isi tak terbaca)")
  HASIL=$(python3 - "$DIPROSES" "$nama" "$isi" "$MANDAT_DIR/surat" <<'PY'
import json, sys, os, datetime
p, nama, isi, arsip = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
at = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.%f')[:-3] + 'Z'
seen = False
if os.path.exists(p):
    for line in open(p, encoding='utf-8'):
        try:
            if json.loads(line).get('file') == nama:
                seen = True
                break
        except Exception:
            pass
if seen:
    print("LAMA")
else:
    entri = {"at": at, "file": nama, "isi": isi[:6000], "status": "CATAT-DIEKSEKUSI"}
    with open(p, 'a', encoding='utf-8') as fh:
        fh.write(json.dumps(entri, ensure_ascii=False, separators=(',', ':')) + "\n")
    with open(os.path.join(arsip, nama), 'w', encoding='utf-8') as fh:
        fh.write(isi)
    print("BARU")
PY
)
  if [ "$HASIL" = "BARU" ]; then BARU=$((BARU+1)); else LAMA=$((LAMA+1)); fi
done <<< "$SURAT"

if [ "$N" = "0" ]; then
  log_denyut "kotak surat bersih (0 surat di GitHub) — lanjut kembangkan otonom"
else
  log_denyut "$N surat di kotak: $BARU baru dicatat & dieksekusi, $LAMA sudah pernah diproses (menunggu terhapus oleh push berikutnya)"
fi
