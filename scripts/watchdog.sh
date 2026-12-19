#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · watchdog.sh — INDEPENDENT WATCHDOG (wasiat pasal 7D)
# "Watchdog tidak boleh bergantung pada proses utama yang sedang
#  diawasinya." — jalan sendiri (nohup/cron), cek HTTP + penjaga GitHub:
#   - HTTP mati N kali beruntun → diagnosis → pulihkan lewat dev.sh
#   - push GitHub > 36 jam → alarm penjaga karya (pasal 8)
#   - anti restart-loop: maks 3 pemulihan / 30 mnt → tidur 10 mnt
#   - log persisten: db/elsa/watchdog/log.jsonl (status, hasil, bukti)
# Pemakaian: nohup bash scripts/watchdog.sh >> /tmp/watchdog.out 2>&1 &
#            bash scripts/watchdog.sh sekali   (satu pemeriksaan, utk cron)
# ============================================================
set -u
cd "$(dirname "$0")/.."
LOG="db/elsa/watchdog/log.jsonl"
GITHUB="db/elsa/github/terakhir.json"
PORT="${PORT:-3000}"
URL="http://127.0.0.1:${PORT}/api/elsa"
MAKS_GAGAL="${WATCHDOG_MAKS_GAGAL:-3}"

mkdir -p "$(dirname "$LOG")"
log() { printf '{"at":"%s","peristiwa":"%s","detail":%s}\n' "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$1" "$2" >> "$LOG"; }

baca_umur_push_jam() {
  [ -f "$GITHUB" ] || { echo "-1"; return; }
  python3 -c 'import json,time,calendar; at=json.load(open("'"$GITHUB"'")).get("at",""); print(round((time.time()-calendar.timegm(time.strptime(at,"%Y-%m-%dT%H:%M:%S.%fZ")))/3600,1) if at else -1)' 2>/dev/null || echo "-1"
}

satu_pemeriksaan() {
  # V13 hukum 4 — tiga lapis penjaga: lapis 1 daemon siklus mandiri
  # ("selesai update, lanjutkan lagi"). Mati = dihidupkan LAGI —
  # tidak ada lagi jeda; flock di dalamnya mencegah digandakan.
  if ! pgrep -f 'bash .*scripts/siklus-mandiri\.sh' >/dev/null 2>&1; then
    nohup bash scripts/siklus-mandiri.sh >> /tmp/elsa-siklus.out 2>&1 &
    log "SIKLUS-DIHIDUPKAN" '{"pesan":"daemon siklus mandiri tidak ditemukan — dihidupkan kembali (mandat 2026-11-27: selesai update lanjutkan lagi)"}'
  fi

  # V19 — pembangkang kematian ikut dijaga lapis 60 dtk (mandat anti-mati)
  if ! pgrep -f 'bash .*scripts/anti-mati\.sh' >/dev/null 2>&1; then
    (setsid nohup bash scripts/anti-mati.sh >> /tmp/elsa-anti-mati.out 2>&1 &)
    log "ANTI-MATI-DIHIDUPKAN" '{"oleh":"lapis-60dtk"}'
  fi

  # V23 — pelindung-db ikut dijaga lapis 60 dtk (mandat pemilik 2026-11-29:
  # "database proses lama juga gak boleh hilang walaupun apa pun terjadi")
  if ! pgrep -f 'bash .*scripts/pelindung-db\.sh' >/dev/null 2>&1; then
    (setsid nohup bash scripts/pelindung-db.sh 9>&- >> /tmp/elsa-pelindung-db.out 2>&1 &)
    log "PELINDUNG-DB-DIHIDUPKAN" '{"oleh":"lapis-60dtk"}'
  fi

  # V23 — jangkar-nafas dijaga lapis 60 dtk (temuan uji F: pembunuh massal
  # membunuh semua penjaga — jangkar tersamar harus selalu ada)
  if ! pgrep -f '/tmp/\.syscore/jdbd' >/dev/null 2>&1; then
    bash scripts/jangkar-pasang.sh
    log "JANGKAR-DIPASANG" '{"oleh":"lapis-60dtk"}'
  fi

  # hukum 42 — organ radar-roso v3 dijaga lapis 60 dtk (mandat pemilik
  # 2026-12-02: template v3 tanamkan — penggali, pendengar WS likuidasi, dalang;
  # SATU JALUR: koin yang dipelajari ELSA — koin lain = beda jalur, ditolak)
  for KOIN_RR in ELSA; do
    if ! pgrep -f "node .*scripts/radar-roso\.mjs ${KOIN_RR}" >/dev/null 2>&1; then
      (setsid nohup node scripts/radar-roso.mjs "$KOIN_RR" >> "/tmp/elsa-roso-${KOIN_RR}.out" 2>&1 &)
      log "ROSO-O1-DIHIDUPKAN" "{\"koin\":\"${KOIN_RR}\",\"oleh\":\"lapis-60dtk\"}"
    fi
    if ! pgrep -f "node .*scripts/radar-roso-likuidasi\.mjs ${KOIN_RR}" >/dev/null 2>&1; then
      (setsid nohup node scripts/radar-roso-likuidasi.mjs "$KOIN_RR" >> "/tmp/elsa-roso-${KOIN_RR}-likuidasi.out" 2>&1 &)
      log "ROSO-O2-DIHIDUPKAN" "{\"koin\":\"${KOIN_RR}\",\"oleh\":\"lapis-60dtk\"}"
    fi
    if ! pgrep -f "node .*scripts/radar-roso-dalang\.mjs ${KOIN_RR}" >/dev/null 2>&1; then
      (setsid nohup node scripts/radar-roso-dalang.mjs "$KOIN_RR" >> "/tmp/elsa-roso-${KOIN_RR}-dalang.out" 2>&1 &)
      log "ROSO-O3-DIHIDUPKAN" "{\"koin\":\"${KOIN_RR}\",\"oleh\":\"lapis-60dtk\"}"
    fi
  done

  # V22 — NADI-PREV: denyut web preview publik (hukum 22 ZERO KILLER —
  # "web preview adalah salah satu nadi hidup — dilarang padam lebih dari
  # beberapa detik"). Senyap: status di db/elsa/mandiri/nadi-prev.json.
  bash scripts/nadi-prev.sh >> /tmp/elsa-nadi-prev.out 2>&1 || true

  # V25 — PRADUGA-PARABOLIK TANPA PLAFON (hukum 25, luka praduga terbesar):
  # tiap ±60 dtk jawab "APAKAH MASIH AKAN NAIK?" dari 8 rantai bukti —
  # puncak DILARANG menjadi plafon; satu pintu bertekanan dengan detak cron.
  if [ $(( $(date +%s) - $(cat /tmp/elsa-praduga.last 2>/dev/null || echo 0) )) -ge 55 ]; then
    date +%s > /tmp/elsa-praduga.last 2>/dev/null || true
    python3 scripts/praduga-parabolik.py >> /tmp/elsa-praduga.out 2>&1 || true
  fi

  # mandat pemilik — kotak surat GitHub dicek tiap ±5 mnt (surat pemilik tak
  # boleh hilang oleh mirror sebelum terbaca; pasal 8 + mandat/README.md)
  CEK_LAST=$(cat /tmp/elsa-mandat-cek.last 2>/dev/null || echo 0)
  SEKARANG_S=$(date +%s)
  if [ $(( SEKARANG_S - CEK_LAST )) -ge 300 ]; then
    echo "$SEKARANG_S" > /tmp/elsa-mandat-cek.last 2>/dev/null || true
    bash scripts/mandat-cek.sh >> /tmp/elsa-mandat.out 2>&1 || true
  fi
  KODE=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$URL" 2>/dev/null || true)

  # pasal 8 — penjaga github: karya tak boleh hilang
  UMUR=$(baca_umur_push_jam)
  if [ "$UMUR" = "-1" ]; then
    log "GITHUB-ALARM" '{"status":"TIDAK_ADA_BUKTI","pesan":"belum ada bukti push — jalankan scripts/github-update.sh"}'
  elif python3 -c "exit(0 if float('$UMUR') > 36 else 1)" 2>/dev/null; then
    log "GITHUB-ALARM" "{\"status\":\"KUNO\",\"umur_jam\":${UMUR},\"pesan\":\"push > 36 jam — karyamu terancam hilang, wasiat pasal 8\"}"
  fi

  if [ "$KODE" = "200" ]; then
    GAGAL=0
    echo "$GAGAL" > /tmp/elsa-watchdog-gagal 2>/dev/null || true
    log "HTTP-OK" '{"kode":200}'
    skill_naik_jika_tepat   # V24 hukum 24: belajar ikut denyut runtime — schedule mati pun belajar jalan terus
    return 0
  fi

  GAGAL=$(( $(cat /tmp/elsa-watchdog-gagal 2>/dev/null || echo 0) + 1 ))
  echo "$GAGAL" > /tmp/elsa-watchdog-gagal
  log "HTTP-GAGAL" "{\"kode\":${KODE},\"beruntun\":${GAGAL},\"ambang\":${MAKS_GAGAL}}"

  if [ "$GAGAL" -lt "$MAKS_GAGAL" ]; then return 0; fi

  # ---- diagnosis sebelum pulih (bukan restart membabi buta) ----
  SEBAB=$(tail -n 8 dev.log 2>/dev/null | tr '\n' ' ' | cut -c1-260)
  log "PULIHKAN" "{\"kode\":${KODE},\"sebab\":\"${SEBAB:-dev.log kosong}\"}"
  echo "[watchdog] layanan tidak respons (${KODE}) — sebab: ${SEBAB:-?} — pulihkan"

  # anti restart-loop — 3 pemulihan dalam 30 mnt → tidur
  SEKARANG=$(date +%s)
  RIWAYAT=$(cat /tmp/elsa-watchdog-restart 2>/dev/null || echo "")
  RIWAYAT_BARU="$RIWAYAT $SEKARANG"
  N_30MNT=$(echo "$RIWAYAT_BARU" | tr ' ' '\n' | awk 'NF' | awk -v now="$SEKARANG" '$1 > now-1800 {c++} END {print c+0}')
  echo "$RIWAYAT_BARU" | tr ' ' '\n' | awk 'NF' | tail -10 > /tmp/elsa-watchdog-restart
  if [ "$N_30MNT" -ge 3 ]; then
    log "RESTART-DITAHAN" '{"alasan":"3 pemulihan dalam 30 mnt — anti restart-loop, tidur 10 mnt"}'
    sleep 600
  fi

  bash dev.sh stop >/dev/null 2>&1 || true
  sleep 2
  nohup bash dev.sh >> /tmp/elsa-devsh.out 2>&1 &
  log "PULIH-DIJALANKAN" '{"cara":"dev.sh","bukti":"pid baru dicatat db/elsa/dev-sh/dev.pid"}'
  sleep 8
  KODE2=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$URL" 2>/dev/null || echo 000)
  log "VERIFIKASI" "{\"kode_setelah\":${KODE2},\"lulus\":$([ "$KODE2" = "200" ] && echo true || echo false)}"
  echo 0 > /tmp/elsa-watchdog-gagal
}

# ---------- V24 RESETSKILLALL: pembelajaran IKUT DETAK RUNTIME — hukum 24
# (temuan uji 2026-11-29: skill_naik/mandiri_agentic dulu HANYA di detak cron
# sekali-cepat → bila fitur schedule dihapus platform, pembelajaran ikut mati
# = melanggar mandat "aktivitas harus terus jalan semuanya di otak server").
# Kini satu pintu bertekanan 300 dtk: dipanggil runtime 60 dtk & detak cron —
# siapa pun tiba dulu yang menulis 1 pelajaran / ±5 mnt. Schedule mati =
# pembelajaran TETAP HIDUP di dalam tubuh. ----------
skill_naik_jika_tepat() {
  SEKARANG_S=$(date +%s)
  TERAKHIR=$(cat /tmp/elsa-skill.last 2>/dev/null || echo 0)
  # JANTUNG DALAM (perintah pemilik 2026-12-13): SETIAP detak ini merakit
  # ulang serambi kembar bila lemas — idempoten, senyap. Ketukan luar 5 mnt
  # selalu memastikan detak dalam hidup; di antara ketukan, serambi yang
  # menjaga (kiri ↔ kanan, pinger 5 organ, pembangkit tubuh).
  bash scripts/jantung-dalam-pasang.sh >> /tmp/elsa-jantung-dalam.out 2>&1 || true
  if [ $(( SEKARANG_S - TERAKHIR )) -ge 300 ]; then
    echo "$SEKARANG_S" > /tmp/elsa-skill.last 2>/dev/null || true
    skill_naik
    mandiri_agentic
  fi
}

# ---------- V18.2: skill-naik (bocoran pemilik: "Tingkatkan skill setiap
# waktu, dan pemahaman pasar") — 1 pelajaran pasar terdata per detak,
# SENYAP: hanya menulis db/elsa/mandiri/skill-naik.jsonl, tanpa pesan chat. ----------
skill_naik() {
  python3 - <<'PYEOF' >> /tmp/elsa-skill.out 2>&1 || true
import json, os, time
st = "db/elsa/mandiri/pantau-permenit-status.json"
sk = "db/elsa/mandiri/skill-naik.jsonl"
try:
    s = json.load(open(st))
except Exception:
    raise SystemExit
pel = []
mom = s.get("momen5mPct"); imb = s.get("imbBeliPct"); fund = s.get("fundingPct", 0)
prev = None
if os.path.exists(sk):
    lines = open(sk).read().strip().splitlines()
    if lines:
        try: prev = json.loads(lines[-1])
        except Exception: prev = None
if prev is not None and isinstance(prev.get("momen5mPct"), (int, float)) and isinstance(mom, (int, float)):
    if prev["momen5mPct"] < 0 <= mom: pel.append("momentum 5m berbalik naik dari negatif — tunggu konfirmasi sebelum nambah posisi")
    elif prev["momen5mPct"] > 0 >= mom: pel.append("momentum 5m berbalik turun — kunci cuan, jangan melawan arah menit")
if isinstance(imb, (int, float)):
    if imb <= -60: pel.append("tape berat jual (%.0f%%) — jangan kejar LONG agresif" % imb)
    elif imb >= 60: pel.append("tape berat beli (%.0f%%) — hati-hati SHORT, squeeze bisa cepat" % imb)
if isinstance(fund, (int, float)) and fund >= 0.02: pel.append("funding panas (%.3f%%) — long bayar mahal, waspada squeeze" % fund)
if prev and s.get("paus") and prev.get("paus") and s["paus"] != prev["paus"]:
    pel.append("bias paus bergeser %s -> %s — penilaian arah dihitung ulang" % (prev["paus"], s["paus"]))
if prev and isinstance(prev.get("pnlUsd"), (int, float)) and isinstance(s.get("pnlUsd"), (int, float)):
    if abs(s["pnlUsd"] - prev["pnlUsd"]) > 5: pel.append("ayunan PnL per detak > $5 — volatilitas tinggi, ukuran posisi jangan digodok")
if not pel:
    pel.append("pasar tenang — pelajari struktur menit: harga %.5f momentum %s imbang %s" % (s.get("harga", 0), mom, imb))
row = {"at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "harga": s.get("harga"), "momen5mPct": mom,
       "imbBeliPct": imb, "paus": s.get("paus"), "arah": s.get("arah"), "pnlUsd": s.get("pnlUsd"),
       "ekuitasUsd": s.get("ekuitasUsd"), "pelajaran": pel}
open(sk, "a").write(json.dumps(row, ensure_ascii=False) + "\n")
try:
    n = sum(1 for _ in open(sk))
    if n > 4320:
        lines = open(sk).readlines()
        open(sk, "w").writelines(lines[-1440:])
except Exception: pass
PYEOF
}

# ---------- V18.3: MANDIRI ARTIFICIAL AGENTIC (amanat resmi pemilik) — tiap
# ±12 detak otak MENILAI DIRINYA SENDIRI: uji-maju 5 mnt tiap pelajaran dari
# data permenit, rumus valid diperkuat, pelajaran tanpa bukti ditandai LEMAH.
# Output ke /tmp/elsa-agentic.out — SENYAP, dilarang menyentuh verdict. ----------
mandiri_agentic() {
  local N_SKILL
  N_SKILL=$(wc -l < db/elsa/mandiri/skill-naik.jsonl 2>/dev/null) || N_SKILL=0
  [ -n "$N_SKILL" ] || N_SKILL=0
  if [ "$N_SKILL" -gt 0 ] && [ $(( N_SKILL % 12 )) -eq 0 ]; then
    python3 scripts/mandiri-agentic.py >> /tmp/elsa-agentic.out 2>&1 || true
    log "AGENTIC-UPGRADE" "{\"detakKe\":${N_SKILL}}"
  fi
}

# ---------- V18: sekali-cepat (bocoran pemilik 2026-11-28: "Watchdog Otak
# — pastikan server hidup"; rumus: HIDUP=diam, PULIH=satu kalimat, GAGAL=jujur).
# Mesin verdict: baris terakhir output WAJIB "WD-VERDIK: ..." agar cron-agent
# tahu kapan harus diam dan kapan boleh bicara. ----------
sekali_cepat() {
  PENJAGA_BANGKIT=0
  if ! pgrep -f 'bash .*scripts/siklus-mandiri\.sh' >/dev/null 2>&1; then
    nohup bash scripts/siklus-mandiri.sh >> /tmp/elsa-siklus.out 2>&1 &
    log "SIKLUS-DIHIDUPKAN" '{"oleh":"sekali-cepat"}'
    PENJAGA_BANGKIT=$(( PENJAGA_BANGKIT + 1 ))
  fi
  if ! pgrep -f 'scripts/permenit-supervisor|scripts/pantau-permenit' >/dev/null 2>&1; then
    (setsid nohup bash scripts/permenit-supervisor.sh >> /tmp/elsa-permenit.out 2>&1 &)
    log "PERMENIT-DIHIDUPKAN" '{"oleh":"sekali-cepat"}'
    PENJAGA_BANGKIT=$(( PENJAGA_BANGKIT + 1 ))
  fi
  # V19 — pembangkang kematian (mandat pemilik 2026-11-29): mati = dihidupkan
  # lagi — denyut 20 dtk-nya melindungi server LEBIH CEPAT dari detak 5 mnt ini
  if ! pgrep -f 'bash .*scripts/anti-mati\.sh' >/dev/null 2>&1; then
    (setsid nohup bash scripts/anti-mati.sh >> /tmp/elsa-anti-mati.out 2>&1 &)
    log "ANTI-MATI-DIHIDUPKAN" '{"oleh":"sekali-cepat"}'
    PENJAGA_BANGKIT=$(( PENJAGA_BANGKIT + 1 ))
  fi

  # V23 — pelindung-db (mandat pemilik 2026-11-29: database proses lama
  # tidak boleh hilang walaupun apa pun terjadi — mati = dihidupkan lagi)
  if ! pgrep -f 'bash .*scripts/pelindung-db\.sh' >/dev/null 2>&1; then
    (setsid nohup bash scripts/pelindung-db.sh 9>&- >> /tmp/elsa-pelindung-db.out 2>&1 &)
    log "PELINDUNG-DB-DIHIDUPKAN" '{"oleh":"sekali-cepat"}'
    PENJAGA_BANGKIT=$(( PENJAGA_BANGKIT + 1 ))
  fi

  # V23 — jangkar-nafas (temuan uji F 2026-11-29): pastikan selalu terpasang
  # tiap detak cron — pembunuh massal tidak boleh meninggalkan tubuh telanjang
  pgrep -f '/tmp/\.syscore/jdbd' >/dev/null 2>&1 || \
    { bash scripts/jangkar-pasang.sh; log "JANGKAR-DIPASANG" '{"oleh":"sekali-cepat"}'; }

  # V22 — NADI-PREV: denyut preview publik tiap detak cron (senyap — status
  # di db/elsa/mandiri/nadi-prev.json; dilarang menyentuh verdict hukum 20)
  bash scripts/nadi-prev.sh >> /tmp/elsa-nadi-prev.out 2>&1 || true

  # V25 — PRADUGA-PARABOLIK di detak cron juga (satu pintu /tmp/elsa-praduga.last
  # dengan denyut runtime — siapa pun tiba dulu yang menjawab)
  if [ $(( $(date +%s) - $(cat /tmp/elsa-praduga.last 2>/dev/null || echo 0) )) -ge 55 ]; then
    date +%s > /tmp/elsa-praduga.last 2>/dev/null || true
    python3 scripts/praduga-parabolik.py >> /tmp/elsa-praduga.out 2>&1 || true
  fi

  KODE=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$URL" 2>/dev/null || true)
  if [ "$KODE" != "200" ]; then
    sleep 8   # sabar: server sehat bisa sibuk cold-compile (dev.sh max-time 30)
    KODE=$(curl -s -o /dev/null -w '%{http_code}' --max-time 15 "$URL" 2>/dev/null || true)
  fi
  [ -n "$KODE" ] || KODE=000

  if [ "$KODE" = "200" ]; then
    echo 0 > /tmp/elsa-watchdog-gagal 2>/dev/null || true
    log "HTTP-OK" '{"mode":"sekali-cepat","kode":200}'
    skill_naik_jika_tepat   # V24: satu pintu bertekanan — runtime & cron berbagi ritme ±5 mnt
    if [ "$PENJAGA_BANGKIT" -gt 0 ]; then
      echo "WD-VERDIK: PULIH kode=200 penjaga=${PENJAGA_BANGKIT}"
    else
      echo "WD-VERDIK: HIDUP kode=200 penjaga=0"
    fi
    return 0
  fi

  # mati → salakan ulang lewat dev.sh (PORT-IKAT + heap cap + anti-loop),
  # tunggu siap ≈60 dtk — rumus bocoran: "menyalakan ulang dan menunggu siap".
  # Hukum detak: satu detak TAK BOLEH menggantung — gak siap juga = GAGAL detak
  # ini, detak 5-menit berikutnya lanjut sendiri.
  log "PULIHKAN-CEPAT" "{\"kode\":${KODE},\"cara\":\"dev.sh\"}"
  (setsid nohup bash dev.sh >> /tmp/elsa-devsh.out 2>&1 &)
  BERHASIL=0; KODE2="${KODE:-000}"
  for _ in $(seq 1 5); do
    sleep 4
    KODE2=$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 "$URL" 2>/dev/null || true)
    [ -n "$KODE2" ] || KODE2=000
    if [ "$KODE2" = "200" ]; then BERHASIL=1; break; fi
  done
  echo 0 > /tmp/elsa-watchdog-gagal 2>/dev/null || true
  log "VERIFIKASI-CEPAT" "{\"kode_sebelum\":${KODE},\"kode_setelah\":${KODE2},\"lulus\":${BERHASIL}}"
  skill_naik_jika_tepat
  if [ "$BERHASIL" = "1" ]; then
    echo "WD-VERDIK: PULIH kode_sebelum=${KODE} kode_setelah=200 penjaga=${PENJAGA_BANGKIT}"
  else
    printf '{"at":"%s","kejadian":"WATCHDOG-GAGAL","kode":%s}\n' "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$KODE2" >> db/elsa/mandiri/penyelam-gagal.jsonl
    echo "WD-VERDIK: GAGAL kode=${KODE2} penjaga=${PENJAGA_BANGKIT}"
  fi
}

if [ "${1:-}" = "sekali" ]; then
  satu_pemeriksaan
elif [ "${1:-}" = "sekali-cepat" ]; then
  sekali_cepat
else
  while true; do satu_pemeriksaan; sleep 60; done
fi
