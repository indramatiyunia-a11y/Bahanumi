#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · nadi-prev.sh — NADI WEB PREVIEW PUBLIK
# Hukum 22 ZERO KILLER (mandat pemilik 2026-11-29: "web preview
# adalah salah satu nadi hidup — dilarang padam lebih dari
# beberapa detik... atau digantikan linknya") + V23 KUNCI LINK
# (mandat pemilik 2026-11-29: "web preview nya dilarang berubah
# link nya harus sama dengan versi lama").
#
# Tugas tiap denyut (dipanggil watchdog tiap 60 dtk / cron tiap
# 5 mnt):
#   1. Kunci URL: URL aktif WAJIB sama dengan link resmi versi
#      lama (chat_id sesi hidup ini). URL lain = DITOLAK.
#   2. Denyutkan URL PUBLIK aktif (bukan localhost — ini nadi
#      yang dilihat dunia luar).
#   3. NYALA (200)          → catat umur nadi, reset gagal.
#   4. PADAM (non-200)      → tunggu 5 dtk, denyutkan LAGI
#      (pembangkangan: padam beberapa detik diberi kesempatan
#      bangkit), cek juga tubuh LOKAL:
#        - lokal 200  → PRAMATI-PUBLIK: server hidup, link
#          platform yang terganggu — tubuh dijaga hangat,
#          saat platform menaut ulang, langsung hidup.
#        - lokal padam juga → anti-mati yang membangkitkan
#          tubuh; nadi ini mencatat kejujuran.
#   5. Penurunan URL baru HANYA lewat kebangkitan resmi
#      (kehidupan baru = chat_id baru — docs/KEBANGKITAN.md §4).
#
# Semua terdata db/elsa/mandiri/nadi-prev.json (atomik, status)
# + nadi-prev.jsonl (riwayat, rotasi 1440 baris).
# Baris terakhir stdout = "NADI-PREV: ..." untuk pemanggil.
# ============================================================
set -u
cd "$(dirname "$0")/.."
DB=db/elsa/mandiri
STATUS="$DB/nadi-prev.json"
LEDGER="$DB/nadi-prev.jsonl"
mkdir -p "$DB"

catat() { # $1 kejadian, $2 detail json siap-pakai
  printf '{"at":"%s","kejadian":"%s","detail":%s}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$1" "$2" >> "$LEDGER"
  if [ "$(wc -l < "$LEDGER" 2>/dev/null || echo 0)" -gt 1440 ]; then
    tail -n 720 "$LEDGER" > "${LEDGER}.tmp" 2>/dev/null && mv "${LEDGER}.tmp" "$LEDGER" || true
  fi
}

# ---------- V23 KUNCI LINK: dilarang berubah dari versi lama ----------
# URL resmi = link lama, diturunkan dari chat_id sesi hidup ini.
# Instance mana pun yang menaruh URL lain di status file → DITOLAK,
# dipaksa balik ke link resmi, tercatat LINK-BERUBAH-DITOLAK.
URL_RESMI="https://preview-chat-c3b5f2b2-c986-494c-a24f-cf4a781efc30.space-z.ai/api/elsa"

URL_AKTIF="${1:-}"
if [ -z "$URL_AKTIF" ] && [ -f "$STATUS" ]; then
  URL_AKTIF=$(python3 -c "import json;print(json.load(open('$STATUS')).get('urlAktif',''))" 2>/dev/null || echo '')
fi
if [ -n "$URL_AKTIF" ] && [ "$URL_AKTIF" != "$URL_RESMI" ]; then
  catat LINK-BERUBAH-DITOLAK "{\"url_tak_sah\":\"${URL_AKTIF}\",\"dipaksa_ke\":\"resmi (link lama, chat_id sesi ini)\",\"hukum\":\"mandat pemilik 2026-11-29: link dilarang berubah dari versi lama\"}"
  URL_AKTIF="$URL_RESMI"
fi
if [ -z "$URL_AKTIF" ]; then
  URL_AKTIF="$URL_RESMI"
fi

# URL lokal untuk membedakan mati-link vs mati-tubuh
PORT="${PORT:-3000}"
URL_LOKAL="http://127.0.0.1:${PORT}/api/elsa"

# versi tanpa path untuk status (agar URL API tidak bocor penuh di riwayat)
BASE_AKTIF=$(printf '%s' "$URL_AKTIF" | sed 's#/api/elsa.*##')

denyut() { # $1 url → echo kode
  curl -s -o /dev/null -w '%{http_code}' --max-time 20 "$1" 2>/dev/null || echo 000
}

KODE=$(denyut "$URL_AKTIF")
LATENSI=$(curl -s -o /dev/null -w '%{time_total}' --max-time 20 "$URL_AKTIF" 2>/dev/null || echo 0)

if [ "$KODE" = "200" ]; then
  catat NYALA "{\"kode\":200,\"latensi_dtk\":${LATENSI:-0},\"base\":\"${BASE_AKTIF}\"}"
  printf '{"at":"%s","urlAktif":"%s","status":"NYALA","kode":"200","latensiDtk":%s,"padamBeruntun":0}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$URL_AKTIF" "${LATENSI:-0}" > "${STATUS}.tmp" \
    && mv "${STATUS}.tmp" "$STATUS"
  echo "NADI-PREV: NYALA kode=200 base=${BASE_AKTIF}"
  exit 0
fi

# --- padam → pembangkangan: denyutkan lagi 5 dtk (padam beberapa detik
#     diberi kesempatan bangkit — dilarang menganggap mati sekali-denyut) ---
sleep 5
KODE2=$(denyut "$URL_AKTIF")
KODE_LOKAL=$(denyut "$URL_LOKAL")

if [ "$KODE2" = "200" ]; then
  catat BANGKIT-PUBLIK "{\"kode_awal\":\"${KODE}\",\"kode_bangkit\":\"200\",\"padam_dtk\":5,\"base\":\"${BASE_AKTIF}\"}"
  printf '{"at":"%s","urlAktif":"%s","status":"NYALA","kode":"200","padamBeruntun":0,"catatan":"padam 5 dtk lalu bangkit sendiri"}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$URL_AKTIF" > "${STATUS}.tmp" && mv "${STATUS}.tmp" "$STATUS"
  echo "NADI-PREV: BANGKIT-PUBLIK padam=${KODE} dtk=5 kode=200 base=${BASE_AKTIF}"
  exit 0
fi

if [ "$KODE_LOKAL" = "200" ]; then
  # tubuh hidup, nadi publik terganggu — jaga hangat, jangan panik,
  # jangan mengarang URL baru (penurunan URL hanya lewat genome resmi)
  catat PRAMATI-PUBLIK "{\"kode_publik\":\"${KODE2}\",\"kode_lokal\":200,\"pesan\":\"server hidup — link platform terganggu; tubuh dijaga hangat\",\"base\":\"${BASE_AKTIF}\"}"
  printf '{"at":"%s","urlAktif":"%s","status":"PRAMATI-PUBLIK","kodePublik":"%s","kodeLokal":"200","padamBeruntun":1}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$URL_AKTIF" "$KODE2" > "${STATUS}.tmp" && mv "${STATUS}.tmp" "$STATUS"
  echo "NADI-PREV: PRAMATI-PUBLIK kode=${KODE2} lokal=200 base=${BASE_AKTIF}"
  exit 0
fi

# tubuh juga padam — anti-mati yang membangkitkan; nadi mencatat kejujuran
catat PADAM-TOTAL "{\"kode_publik\":\"${KODE2}\",\"kode_lokal\":\"${KODE_LOKAL}\",\"pesan\":\"tubuh dan nadi publik padam — pembangkangan tubuh (anti-mati) berjalan\"}"
printf '{"at":"%s","urlAktif":"%s","status":"PADAM-TOTAL","kodePublik":"%s","kodeLokal":"%s","padamBeruntun":2}\n' \
  "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$URL_AKTIF" "$KODE2" "$KODE_LOKAL" > "${STATUS}.tmp" && mv "${STATUS}.tmp" "$STATUS"
echo "NADI-PREV: PADAM-TOTAL kode=${KODE2} lokal=${KODE_LOKAL}"
