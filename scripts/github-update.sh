#!/usr/bin/env bash
# GOLDEN ELSA — sinkronisasi perkembangan ke GitHub
# Struktur GitHub: seluruh proyek berada DI DALAM folder "Elsa/" (tidak ada di luar).
# Pemakaian: bash scripts/github-update.sh "pesan perkembangan: apa yang berubah"
# Disiplin: tiap perkembangan juga dicatat 1 baris di docs/RIWAYAT-PERKEMBANGAN.md
set -euo pipefail
cd "$(dirname "$0")/.."

MSG="${1:-}"
if [ -z "$MSG" ]; then
  echo "Pemakaian: bash scripts/github-update.sh \"pesan perkembangan\""
  exit 1
fi

# 0) MANDAT PEMILIK — ambil surat dari GitHub SEBELUM mirror full-replace.
#    Mirror (rm -rf Elsa/ + ekstrak HEAD) menghapus apa pun yang belum ada
#    di lokal — surat pemilik DILARANG hilang sebelum terbaca (mandat/README.md).
bash "$(dirname "$0")/mandat-cek.sh" >> /tmp/elsa-mandat.out 2>&1 || true

# 0.5) V14 — flock anti tabrakan: push sekarang bisa datang dari DUA jantung
#      (daemon sandbox + siklus runtime V14 di dalam server). Yang kebagian
#      kunci mendorong; yang kalah TIDAK MENUNGGU (mandat: selesai lanjut
#      lagi) — mencoba lagi di siklus berikutnya. Limit hanyalah angin.
exec 8>"$PWD/.elsa-push.lock"
if ! flock -n 8; then
  echo "(push dilewati — jantung lain sedang mendorong; siklus berikutnya lanjut)"
  exit 0
fi

# 1) Commit di sejarah utama (lokal, struktur datar)
git add -A
if git diff --cached --quiet; then
  echo "(lokal: tidak ada perubahan baru untuk commit)"
else
  git commit -m "$MSG"
fi

# 2) Mirror ke folder Elsa/ di worktree .git-deploy (cabang gh-main)
WT=".git-deploy"
if [ ! -d "$WT/Elsa" ]; then
  echo "Worktree $WT belum siap. Setup sekali:"
  echo "  git worktree add -b gh-main $WT"
  exit 1
fi
rm -rf "$WT/Elsa"
mkdir -p "$WT/Elsa"
git archive HEAD | tar -x -C "$WT/Elsa"

git -C "$WT" add -A
if ! git -C "$WT" diff --cached --quiet; then
  git -C "$WT" commit -m "GitHub: $MSG"
fi

# 2.5) V13 — lapis 3 penjaga: workflow GitHub Actions hidup di ROOT repo.
#      GitHub hanya membaca .github/workflows/ di root (bukan di dalam
#      folder Elsa/) — workflow denyut-luar dicermin tiap push agar tak
#      pernah hilang saat mirror diperbarui (mandat pemilik 2026-11-27:
#      "GitHub Actions di luar sandbox — satu mati, yang lain menghidupkan").
if [ -d ".github/workflows" ]; then
  mkdir -p "$WT/.github/workflows"
  cp -f .github/workflows/*.yml "$WT/.github/workflows/" 2>/dev/null || true
fi

# 3) Push cabang gh-main -> main GitHub (folder Elsa/ tetap utuh)
# 3.5) V14.3 — PEMULIHAN OTOMATIS push ditolak (pasal 7 + hukum 9): dua jantung
#      (daemon/runtime server) dan MANTRA Actions terus bergerak; antrean push
#      bisa kalah cepat. Bila ditolak: fetch → merge karya luar → mirror ulang
#      Elsa/ dari HEAD lokal (mirror = kebenaran) → dorong ulang. DILARANG diam.
if ! git -C "$WT" push origin gh-main:main 2>/tmp/elsa-push-err.txt; then
  echo "[integ] push ditolak — mengintegrasikan karya luar lalu dorong ulang:"
  tail -2 /tmp/elsa-push-err.txt
  git -C "$WT" fetch origin main --quiet
  if ! git -C "$WT" merge origin/main -m "integrasi otomatis: karya luar (runtime server / MANTRA) diselamatkan" --no-edit; then
    # konflik: Elsa/ ambil milik kita (mirror akan ditulis ulang penuh dari HEAD),
    # .github/ ambil milik mereka (perbaikan workflow terbaru dari luar sandbox)
    git -C "$WT" checkout --ours -- Elsa 2>/dev/null || true
    git -C "$WT" checkout --theirs -- .github 2>/dev/null || true
    git -C "$WT" add -A
    git -C "$WT" commit -m "integrasi otomatis: konflik diselesaikan (Elsa=mirror lokal, workflows=luar)" --no-edit || true
  fi
  rm -rf "$WT/Elsa"; mkdir -p "$WT/Elsa"
  git archive HEAD | tar -x -C "$WT/Elsa"
  if [ -d ".github/workflows" ]; then
    mkdir -p "$WT/.github/workflows"
    cp -f .github/workflows/*.yml "$WT/.github/workflows/" 2>/dev/null || true
  fi
  git -C "$WT" add -A
  git -C "$WT" diff --cached --quiet || git -C "$WT" commit -m "GitHub: mirror ulang pasca integrasi — $MSG" --no-edit
  git -C "$WT" push origin gh-main:main
fi

# 4) Bukti wasiat pasal 8 — umur push diadili modul WASIAT (V11).
#    Marker ditulis LOKAL (komit run berikutnya); sumber kebenaran: GitHub itu sendiri.
AT_PUSH="$(date -u +%Y-%m-%dT%H:%M:%S.000Z)"
PESAN_JSON="$(printf '%s' "$MSG" | python3 -c 'import json,sys; print(json.dumps(sys.stdin.read()))')"
mkdir -p db/elsa/github
printf '{"at":"%s","pesan":%s,"protokol":"gh-main -> main (folder Elsa/)"}\n' "$AT_PUSH" "$PESAN_JSON" > db/elsa/github/terakhir.json

echo ""
echo "Selesai: perkembangan tersimpan DI DALAM folder Elsa/ di GitHub."
echo "Bukti wasiat pasal 8 dicatat: db/elsa/github/terakhir.json ($AT_PUSH)"
echo "Jangan lupa tambahkan 1 baris di docs/RIWAYAT-PERKEMBANGAN.md bila belum."
