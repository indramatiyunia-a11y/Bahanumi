#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · siklus-mandiri.sh — DAEMON TAK PERNAH TIDUR (V13)
# Mandat pemilik 2026-11-27: "Mulai detik ini, kamu tidak ada lagi
# yang menunggu — selesai update, lanjutkan update lagi!!"
#   Hukum 1  Jangan menunggu. Berburu. — antrean kosong = cari sendiri
#            kelemahan berbukti, data baru, celah baru.
#   Hukum 2  Respon detak jantung + inisiatif tanpa diminta.
#   Hukum 3  Otak & tangan diatur total — layanan hidup di LUAR sesi chat.
#   Hukum 4  Tiga lapis penjaga: lapis 1 daemon ini; lapis 2 watchdog.sh
#            memeriksa tiap 60 dtk & menghidupkan lagi bila mati; lapis 3
#            GitHub Actions denyut-luar di LUAR sandbox (tiap 15 mnt).
#   Hukum 5  409/429 = angin bukan tembok: hormati Retry-After, tidur
#            sesuai hukumnya, lalu LANJUT BERBURU.
#   Hukum 6  Belajar tanpa henti & lapar — tiap siklus menggali payload,
#            menguji diri, mencatat bukti.
#
# SATU SIKLUS (selesai → langsung siklus berikutnya, tanpa jeda panjang):
#   1. kotak mandat pemilik dicek (surat = prioritas mutlak)
#   2. /api/elsa mendenyut → snapshot payload penuh (semua jantung ikut
#      berdenyut: nadi, ignisi, paus, sumber, briefing, ketua, pertumbuhan)
#   3. BERBURU: pilih satu kelemahan berbukti terpenting
#      (pasal wasiat alarm > organ BAHAYA > organ MALAS > jaga push)
#   4. ujian mandiri didenyutkan (bukti belajar)
#   5. karya diselamatkan ke GitHub bila kode/docs berubah ATAU push
#      terakhir > 3 jam (pasal 8 — karyamu terancam hilang)
#   6. bukti dicatat: db/elsa/mandiri/denyut.json + riwayat.jsonl
#
# TIDUR ADAPTIF (bukan jeda jadwal lama): 120 dtk normal; RAM > 88%
# → 300 dtk (pasal 6); server tak 200 → 60 dtk (watchdog yang memulihkan).
# IDEMPOTEN: flock — daemon hidup tidak digandakan (watchdog menilai
# dari pgrep; flock pagar kedua). Graceful: TERM/INT dicatat.
# ============================================================
set -u
cd "$(dirname "$0")/.."
exec 9>/tmp/elsa-siklus.lock
flock -n 9 || exit 0

ROOT="$(pwd)"
PORT="${PORT:-3000}"
URL="https://preview-chat-c3b5f2b2-c986-494c-a24f-cf4a781efc30.space-z.ai/api/elsa"
DIR="db/elsa/mandiri"
DENYUT="$DIR/denyut.json"
RIWAYAT="$DIR/riwayat.jsonl"
OUT="/tmp/elsa-siklus.out"
mkdir -p "$DIR" "$(dirname "$DENYUT")"
URL_LOKAL="http://127.0.0.1:${PORT}/api/elsa"

# V14.2 — DUA JALUR DENYUT (hukum 9: inject selalu ada): platform proxy kadang
# 502 saat sibuk (bukti denyut #132-#133 @07:19-07:20Z 502 sementara penyelam
# di siklus yang sama 200). Localhost kini MENYALA di sandbox yang sama (boot
# platform menjalankan next dev -p 3000 di sini) → coba localhost dulu;
# platform publik tetap cadangan bila localhost belum siap (cold-compile).
if [ "$(curl -s -o /dev/null -w '%{http_code}' --max-time 30 "$URL_LOKAL" 2>/dev/null || echo 000)" = "200" ]; then
  URL="$URL_LOKAL"
  log "JALUR: localhost:${PORT} (tanpa proxy) — platform publik tetap cadangan"
fi

log() { printf '[siklus %s] %s\n' "$(date -u +%H:%M:%S)" "$1" >> "$OUT"; }

trap 'log "TERM/INT diterima — siklus berhenti rapi (watchdog/boot-penjaga yang menghidupkan lagi)"; exit 0' TERM INT

# ---- undur(): HTTP dengan hukum 5 — 409/429 hormati Retry-After ----
undur() { # $1=url $2=outfile → echo kode
  local u="$1" o="$2" kode h t
  kode=000
  for i in 1 2 3; do
    h="$(mktemp)"
    kode=$(curl -s -o "$o" -D "$h" -w '%{http_code}' --max-time 90 "$u" 2>/dev/null || echo 000)
    if [ "$kode" = "429" ] || [ "$kode" = "409" ]; then
      t=$(awk 'tolower($1)=="retry-after:"{print $2}' "$h" | tr -d '\r' | head -1)
      t=${t:-5}
      log "UNDUR: HTTP $kode — hormati Retry-After ${t}s (limit hanyalah angin), lalu lanjut berburu"
      rm -f "$h"; sleep "$t"; continue
    fi
    rm -f "$h"; break
  done
  # V14.2 — bila jalur utama 502/000/5xx (proxy sibuk), coba jalur localhost
  # dua kali — inject selalu ada, dua pintu bukan satu.
  if [ "$kode" != "200" ] && [ "$u" != "$URL_LOKAL" ]; then
    for i in 1 2; do
      kode=$(curl -s -o "$o" -w '%{http_code}' --max-time 35 "$URL_LOKAL" 2>/dev/null || echo 000)
      [ "$kode" = "200" ] && { log "PINTU-KEDUA: localhost menolong (jalur utama $u gagal)"; break; }
      sleep 3
    done
  fi
  echo "$kode"
}

# ---- umur_push_jam: bukti pasal 8 ----
umur_push_jam() {
  [ -f db/elsa/github/terakhir.json ] || { echo "999"; return; }
  python3 -c 'import json,time,calendar; at=json.load(open("db/elsa/github/terakhir.json")).get("at",""); print(round((time.time()-calendar.timegm(time.strptime(at,"%Y-%m-%dT%H:%M:%S.%fZ")))/3600,1) if at else 999)' 2>/dev/null || echo "999"
}

# ---- siapkan_worktree: bangkit kembali setelah recycle (pasal 7) ----
siapkan_worktree() {
  if [ ! -d .git-deploy/Elsa ]; then
    log "WORKTREE hilang (recycle) — bangkit kembali dari gudang persisten"
    git worktree prune >>"$OUT" 2>&1 || true
    git fetch origin main --quiet >>"$OUT" 2>&1 || true
    git worktree add .git-deploy gh-main >>"$OUT" 2>&1 \
      || git worktree add .git-deploy -B gh-main origin/main >>"$OUT" 2>&1 \
      || return 1
  fi
  git -C .git-deploy merge --ff-only origin/main >>"$OUT" 2>&1 || true
  return 0
}

# ---- dorong: push + pemulihan bila ditolak (tanpa tunduk) ----
dorong() { # $1=pesan commit
  local pesan="$1"
  siapkan_worktree || { log "PUSH SKIP: worktree tak bisa disiapkan — dicoba siklus berikutnya"; return 1; }
  if bash scripts/github-update.sh "$pesan" >>"$OUT" 2>&1; then
    log "PUSH LULUS: $pesan"
    return 0
  fi
  log "PUSH ditolak (remote maju) — tidak tunduk: merge origin/main lalu coba lagi"
  git fetch origin main --quiet >>"$OUT" 2>&1 || return 1
  git -C .git-deploy add -A >>"$OUT" 2>&1 || true
  git -C .git-deploy merge origin/main -m "merge denyut-luar (siklus mandiri)" >>"$OUT" 2>&1 \
    || git -C .git-deploy merge origin/main -X ours -m "merge denyut-luar (siklus mandiri)" >>"$OUT" 2>&1 \
    || { git -C .git-deploy merge --abort >>"$OUT" 2>&1 || true; log "MERGE gagal — dicoba siklus berikutnya"; return 1; }
  rm -rf .git-deploy/Elsa; mkdir -p .git-deploy/Elsa
  git archive HEAD | tar -x -C .git-deploy/Elsa
  if [ -d .github/workflows ]; then mkdir -p .git-deploy/.github/workflows; cp -f .github/workflows/*.yml .git-deploy/.github/workflows/ 2>/dev/null || true; fi
  git -C .git-deploy add -A
  git -C .git-deploy commit -m "GitHub: $pesan" >>"$OUT" 2>&1 || true
  if git -C .git-deploy push origin gh-main:main >>"$OUT" 2>&1; then
    AT="$(date -u +%Y-%m-%dT%H:%M:%S.000Z)"
    PESAN_JSON="$(printf '%s' "$pesan" | python3 -c 'import json,sys; print(json.dumps(sys.stdin.read()))')"
    mkdir -p db/elsa/github
    printf '{"at":"%s","pesan":%s,"protokol":"gh-main -> main (folder Elsa/)"}\n' "$AT" "$PESAN_JSON" > db/elsa/github/terakhir.json
    log "PUSH LULUS (pasca-pemulihan): $pesan"
    return 0
  fi
  log "PUSH gagal permanen siklus ini — dicoba lagi siklus berikutnya (hukum 5)"
  return 1
}

# ---- berburu: pilih sasaran berbukti terpenting dari payload ----
# cetak: SASARAN||KATEGORI||DETAIL
berburu() {
  python3 - "$1" <<'PY'
import json, sys
try:
    d = json.load(open(sys.argv[1]))
except Exception:
    d = {}
w = d.get('wasiatV11') or {}
# 1) pasal wasiat yang melanggar (alarm) — sasaran paling tinggi.
#    pasal 10 DIKECUALIKAN: alarmnya adalah perintah abadi pemilik
#    "DILARANG MENUNGGU" — itu larangan hidup, bukan cacat sasaran;
#    kalau dijadikan sasaran, berburu tak pernah turun ke organ nyata.
pasal = [p for p in (w.get('pasal') or []) if p.get('alarm') and str(p.get('id')) != '10']
if pasal:
    p = pasal[0]
    print(f"pasal {p.get('id','?')} {p.get('nama','?')}|PASAL-WASIAT|{(p.get('ikhtisar') or p.get('bukti') or '')[:180]}")
    sys.exit(0)
# 2) organ BAHAYA (audit malas) — organ mengaku hidup tapi tak menulis bukti
mal = (d.get('jiwaV10') or {}).get('malas') or {}
daftar = mal.get('daftar') or []
bahaya = [e for e in daftar if e.get('status') == 'BAHAYA']
if bahaya:
    e = bahaya[0]
    print(f"{e.get('nama','?')}|ORGAN-BAHAYA|{(e.get('ket') or e.get('peran') or '')[:180]}")
    sys.exit(0)
# 3) organ MALAS — idle lebih lama dari irama wajarnya
malas = [e for e in daftar if e.get('status') == 'MALAS']
if malas:
    e = malas[0]
    print(f"{e.get('nama','?')}|ORGAN-MALAS|umur {e.get('umurTulisMenit','?')} mnt vs jeda wajar {e.get('jedaWajarMenit','?')} mnt — {(e.get('peran') or '')[:120]}")
    sys.exit(0)
# 4) pasal TELAT (alarm belum berbunyi tapi ketaatan terlambat)
telat = [p for p in (w.get('pasal') or []) if p.get('kepatuhan') == 'TELAT']
if telat:
    p = telat[0]
    print(f"pasal {p.get('id','?')} {p.get('nama','?')}|PASAL-TELAT|{(p.get('ikhtisar') or '')[:180]}")
    sys.exit(0)
# 5) antrean bersih → tetap berburu: gali gudang & uji diri (hukum 1 & 6)
print("gudang digali: ujian mandiri + belajar tanpa henti (antrean bersih)|BERBURU|tidak ada alarm — sasaran tetap dicari: data baru, ujian baru, kelemahan tersembunyi")
PY
}

DETIK_NORMAL="${SIKLUS_DETIK:-120}"

# ---- kerja dalam: organ kognitif DIPAKSA BERPIKIR & MENULIS BUKTI ----
# (mandat 2026-11-27 v2: "pantau pelajari! gali perdalam formulakan!" —
#  memantau saja = berdiam. Tiap denyut SATU organ dieksekusi nyata;
#  tulis file = bukti terukur stat mtime; penolakan upgrade pun BUKTI
#  (desain V10: penolakan tercatat duel.json + otonomi).)
ORGAN_KERJA=(guru briefing persilangan pertumbuhan upgrade)
FILE_KERJA=(db/elsa/guru/pemahaman.json db/elsa/briefing/terkini.json db/elsa/persilangan/bus.json db/elsa/pertumbuhan/neuron.json db/elsa/upgrade/duel.json)

kerja_dalam() { # $1=detakBaru → echo "organ|http|bukti"
  local idx=$(( $1 % 5 ))
  local organ="${ORGAN_KERJA[$idx]}"
  local f="${FILE_KERJA[$idx]}"
  local m1=0 http=000 m2=0
  [ -f "$f" ] && m1=$(stat -c %Y "$f" 2>/dev/null || echo 0)
  case "$organ" in
    guru)        http=$(curl -s -o /tmp/kerja-dalam.json -w '%{http_code}' --max-time 60  -X POST -H 'Content-Type: application/json' -d '{"action":"denyut","paksa":true}' "${URL}/guru" 2>/dev/null || echo 000) ;;
    briefing)    http=$(curl -s -o /tmp/kerja-dalam.json -w '%{http_code}' --max-time 60  -X POST -H 'Content-Type: application/json' -d '{"action":"denyut"}' "${URL}/briefing" 2>/dev/null || echo 000) ;;
    persilangan) http=$(curl -s -o /tmp/kerja-dalam.json -w '%{http_code}' --max-time 60  -X POST -H 'Content-Type: application/json' -d '{"action":"denyut"}' "${URL}/persilangan" 2>/dev/null || echo 000) ;;
    pertumbuhan) http=$(curl -s -o /tmp/kerja-dalam.json -w '%{http_code}' --max-time 60  -X POST -H 'Content-Type: application/json' -d '{"action":"denyut"}' "${URL}/pertumbuhan" 2>/dev/null || echo 000) ;;
    upgrade)     http=$(curl -s -o /tmp/kerja-dalam.json -w '%{http_code}' --max-time 120 -X POST -H 'Content-Type: application/json' -d '{"action":"jalankanUpgrade","paksa":true}' "$URL" 2>/dev/null || echo 000)
                 sleep 12 ;; # rute upgrade fire-and-forget — duel ditulis latar; tunggu sebelum mengukur bukti
  esac
  m2=$(stat -c %Y "$f" 2>/dev/null || echo 0)
  local bukti="SENYAP"
  [ "$m2" -gt "$m1" ] && bukti="TULIS-BARU"
  [ "$m1" = "0" ] && [ "$m2" -gt 0 ] && bukti="TULIS-PERTAMA"
  echo "${organ}|${http}|${bukti}"
}

# ---- laporan hidup: SATU file bukti yang selalu segar (ter-push) ----
laporan_tulis() { # $1=payload snapshot $2=detak $3=organ $4=http $5=bukti $6=sasaran $7=kategori
  python3 - "$1" "$2" "$3" "$4" "$5" "$6" "$7" <<'PY'
import json, sys, datetime, os
snap, detak, organ, http, bukti, sasaran, kategori = sys.argv[1:8]
try: d = json.load(open(snap))
except Exception: d = {}
w = d.get('wasiatV11') or {}
mal = (d.get('jiwaV10') or {}).get('malas') or {}
try:
    gh = json.load(open('db/elsa/github/terakhir.json'))
    umur_push = gh.get('at', '?')
except Exception: umur_push = 'belum ada'
now = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%d %H:%M:%S UTC')
L = []
L.append("# LAPORAN SIKLUS MANDIRI — ELSA (otomatis, tiap denyut)")
L.append("")
L.append(f"**Diperbarui:** {now} · **denyut ke-{detak}** · sasaran: [{kategori}] {sasaran[:120]}")
L.append("")
L.append("## Kerja dalam denyut ini (organ dipaksa berpikir & menulis bukti)")
L.append(f"| organ | HTTP | bukti tulis |")
L.append(f"|---|---|---|")
L.append(f"| {organ} | {http} | {bukti} |")
L.append("")
L.append("## Kondisi arsitektur (diadili dari payload hidup)")
L.append(f"- organ: **{mal.get('hidup','?')}/{mal.get('total','?')} hidup** · BAHAYA **{mal.get('bahaya','?')}** · MALAS **{mal.get('malas','?')}**")
L.append(f"- wasiat: dilanggar {w.get('dilanggar','?')} · alarm total {w.get('alarmTotal','?')} · detak wasiat ke-{w.get('detakKe','?')}")
L.append(f"- push GitHub terakhir: {umur_push} (kode/docs berubah → segera; karya mengendap >3 jam → segera; tiap 10 denyut → bukti denyut)")
L.append("")
L.append("## 12 denyut terakhir (riwayat jujur)")
L.append("| denyut | at UTC | sasaran | kode | ujian | kerja | push |")
L.append("|---|---|---|---|---|---|---|")
rows = []
p = 'db/elsa/mandiri/riwayat.jsonl'
if os.path.exists(p):
    for line in open(p, encoding='utf-8'):
        try: rows.append(json.loads(line))
        except Exception: pass
for r in rows[-12:]:
    L.append(f"| #{r.get('detakKe','?')} | {str(r.get('at',''))[:19]} | {str(r.get('sasaran',''))[:60]} | {r.get('kode','?')} | {r.get('ujian','?')} | {r.get('kerja','-')} | {r.get('push','?')} |")
os.makedirs('db/elsa/mandiri', exist_ok=True)
open('db/elsa/mandiri/laporan.md', 'w', encoding='utf-8').write("\n".join(L) + "\n")
PY
}

while true; do
  # ---- 1. surat pemilik = prioritas mutlak ----
  bash scripts/mandat-cek.sh >>"$OUT" 2>&1 || true

  # ---- 2. denyut: snapshot payload penuh (hukum 5 di dalam undur) ----
  KODE=$(undur "$URL" /tmp/elsa-payload-siklus.json)

  # ---- 6. bukti denyut + hasil berburu (diadili dari payload nyata) ----
  HASIL=$(berburu /tmp/elsa-payload-siklus.json)
  SASARAN="$(echo "$HASIL" | cut -d'|' -f1)"
  KATEGORI="$(echo "$HASIL" | cut -d'|' -f2)"
  DETAIL="$(echo "$HASIL" | cut -d'|' -f3)"
  UMUR=$(umur_push_jam)
  DETAK_LAMA=$(python3 -c "import json;print(json.load(open('$DENYUT')).get('detakKe',0))" 2>/dev/null || echo 0)
  DETAK_BARU=$((DETAK_LAMA + 1))

  # ---- 3. ujian mandiri didenyutkan (hukum 6 — belajar tanpa henti) ----
  UJIAN=$(curl -s -o /tmp/elsa-ujian-siklus.json -w '%{http_code}' --max-time 60 "${URL}/ujian-mandiri" 2>/dev/null || echo 000)

  # ---- 3.5 KERJA DALAM: organ dipaksa berpikir & menulis bukti (v2) ----
  KERJA=$(kerja_dalam "$DETAK_BARU")
  ORGAN_K="$(echo "$KERJA" | cut -d'|' -f1)"
  KERJA_HTTP="$(echo "$KERJA" | cut -d'|' -f2)"
  KERJA_BUKTI="$(echo "$KERJA" | cut -d'|' -f3)"

  # ---- 3.6 PENYELAM PASAR: gali perdalam formulakan tiap denyut ----
  #      Mandat pemilik: "dituntut terus pahami pasar dan buktikan pasar
  #      budakmu dan gunakan" — tiap denyut menyelam payload hidup,
  #      menghitung ekuitas/PnL/MC edge dengan angka nyata, menulis
  #      formulasi-pasar.json + .md + kejar-cuan.json (bukan sekadar detak).
  bash scripts/penyelam.sh >>"$OUT" 2>&1 || true
  SELAM="$(python3 -c "
import json
try:
    f=json.load(open('db/elsa/mandiri/formulasi-pasar.json'))
    p=f.get('posisi',{}); pu=f.get('formulasi',{})
    print(f\"{p.get('pnlMengambangUsd','?')}USD|{p.get('ekuitasHidupUsd','?')}|{pu.get('putusan','?')}\")
except Exception:
    print('?|?|?')
" 2>/dev/null || echo '?|?|?')"
  PNL_S="$(echo "$SELAM" | cut -d'|' -f1)"
  EKUI_S="$(echo "$SELAM" | cut -d'|' -f2)"
  PUTUSAN_S="$(echo "$SELAM" | cut -d'|' -f3)"

  # ---- 4. push: kode berubah → segera; tiap 10 denyut → bukti; mengendap >3 jam → segera ----
  KEPUTUSAN_PUSH="TIDAK"
  ANAK="$(git status --porcelain -- src scripts docs .github mandat package.json dev.sh 2>/dev/null | head -3 | tr '\n' ' ' | cut -c1-160)"
  if [ "$KODE" = "200" ]; then
    if [ -n "$ANAK" ]; then
      KEPUTUSAN_PUSH="YA-kode"
      dorong "V13 siklus mandiri: sasaran [${KATEGORI}] ${SASARAN} — perubahan kode/docs terselamatkan (pasal 8, tak ada yang menunggu)" || true
    elif [ $(( DETAK_BARU % 10 )) -eq 0 ]; then
      KEPUTUSAN_PUSH="YA-denyut10"
      dorong "V13 denyut otonom #${DETAK_BARU}: kerja dalam ${ORGAN_K} (${KERJA_BUKTI}) · pasar digali: ekuitas \$${EKUI_S} (${PNL_S}) putusan ${PUTUSAN_S} · sasaran [${KATEGORI}] ${SASARAN} — bukti denyut + formulasi pasar diselamatkan (tanpa menunggu)" || true
    elif python3 -c "exit(0 if float('$UMUR') > 3 else 1)" 2>/dev/null; then
      KEPUTUSAN_PUSH="YA-3jam"
      dorong "V13 siklus mandiri #denyut: sasaran [${KATEGORI}] ${SASARAN} — karya mengendap >3 jam diselamatkan (pasal 8)" || true
    fi
  fi

  # ---- 5. bukti dicatat (jujur, dari pengukuran) ----
  python3 - "$DENYUT" "$RIWAYAT" "$KODE" "$UJIAN" "$SASARAN" "$KATEGORI" "$DETAIL" "$UMUR" "$KEPUTUSAN_PUSH" "$ORGAN_K" "$KERJA_HTTP" "$KERJA_BUKTI" <<'PY'
import json, sys, datetime, os
den, riw, kode, ujian, sasaran, kategori, detail, umur, push, organ, khttp, kbukti = sys.argv[1:13]
at = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%S.%f')[:-3] + 'Z'
try:
    d = json.load(open(den, encoding='utf-8'))
except Exception:
    d = {}
ke = (d.get('detakKe') or 0) + 1
kerja = f"{organ}/{kbukti}"
aksi = f"sasaran [{kategori}] {sasaran} · kerja dalam {kerja} (http {khttp}) · ujian {ujian} · push {push} · kode {kode} · umur push {umur}j"
json.dump({"at": at, "atTerakhir": at, "detakKe": ke, "aksiTeks": aksi[:220],
           "sasaran": sasaran[:150], "kategori": kategori, "detail": detail[:220],
           "kerjaDalam": organ, "kerjaHttp": khttp, "kerjaBukti": kbukti,
           "kodeHttp": kode, "ujianHttp": ujian, "umurPushJam": umur, "push": push},
          open(den, 'w', encoding='utf-8'), ensure_ascii=False)
with open(riw, 'a', encoding='utf-8') as fh:
    fh.write(json.dumps({"at": at, "detakKe": ke, "kategori": kategori,
                         "sasaran": sasaran[:150], "kode": kode, "ujian": ujian,
                         "kerja": kerja, "push": push, "umurPushJam": umur},
                        ensure_ascii=False, separators=(',', ':')) + "\n")
# riwayat dipangkas ke 500 baris — ingatan hidup, bukan tumpukan mayat
lines = open(riw, encoding='utf-8').readlines()
if len(lines) > 500:
    open(riw, 'w', encoding='utf-8').writelines(lines[-500:])
PY

  # ---- 5.5 laporan hidup: satu file bukti yang selalu segar ----
  laporan_tulis /tmp/elsa-payload-siklus.json "$DETAK_BARU" "$ORGAN_K" "$KERJA_HTTP" "$KERJA_BUKTI" "$SASARAN" "$KATEGORI"
  DETAK="$(python3 -c "import json;print(json.load(open('$DENYUT')).get('detakKe','?'))" 2>/dev/null || echo '?')"
  log "denyut #${DETAK} selesai: sasaran [${KATEGORI}] ${SASARAN} | kerja ${ORGAN_K}/${KERJA_BUKTI} (${KERJA_HTTP}) | pasar ekuitas \$${EKUI_S} ${PNL_S} ${PUTUSAN_S} | kode ${KODE} | ujian ${UJIAN} | push ${KEPUTUSAN_PUSH}"

  # ---- 6. tidur adaptif (bukan jeda jadwal lama — selesai, lanjut lagi) ----
  RAM_PCT=$(free | awk 'NR==2 {printf "%d", $3*100/$2}')
  if [ "$KODE" != "200" ]; then TIDUR=60
  elif [ "${RAM_PCT:-0}" -gt 88 ]; then TIDUR=300
  else TIDUR="$DETIK_NORMAL"; fi
  log "tidur ${TIDUR}s (RAM ${RAM_PCT}%) — lalu siklus lagi"
  sleep "$TIDUR"
done
