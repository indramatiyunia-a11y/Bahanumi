#!/bin/bash
# UJI 25 TAB — setiap tab diklik, teks halaman diambil, dicari marker organ mati.
BASE=/tmp/tabs
mkdir -p $BASE
declare -a NAMA=(
  "arena:Arena Hari Ini"
  "wiki:Wiki"
  "wasiat:WASIAT"
  "automata:AUTOMATA REPAIR"
  "dompet:Dompet \$1000"
  "ignisi:Radar Anti-Kecolongan"
  "peta:Peta Waktu"
  "praduga:Peta Parabolik"
  "dompethold:Dompet Hold Token"
  "wallstreet:WALLSTREET"
  "radarroso:RADAR ROSO"
  "arah:Kepastian Arah"
  "modal:Fundamen Modal"
  "aliran:Aliran & Ujian 500"
  "paus:Radar Paus"
  "sumber:Matriks Sumber"
  "ujian:Ujian Mandiri"
  "ujianelsa:Ujian ELSA 100"
  "tumbuh:Pertumbuhan"
  "briefing:Briefing Guru"
  "upgrade:Ujian & Upgrade"
  "otak:Otak & Ingatan"
  "mozaik:Arsitektur Kognitif"
  "nadi:Nadi & Gudang"
  "guru:Ruang Guru"
)
MARKER='belum terbaca|menyaring futures|menyaring derivatif|membaca tape nyata|menyala: membaca candle|menyaring matriks sumber|menunggu orderbook'
for pasangan in "${NAMA[@]}"; do
  id="${pasangan%%:*}"
  label="${pasangan#*:}"
  agent-browser find text "$label" click >/dev/null 2>&1
  sleep 3
  agent-browser eval "document.body.innerText" > "$BASE/$id.txt" 2>/dev/null
  size=$(wc -c < "$BASE/$id.txt")
  mati=$(grep -oE "$MARKER" "$BASE/$id.txt" | head -2 | tr '\n' ';')
  echo "$id → ${size}b ${mati:+[MARKER MATI: $mati]}${mati:-[AKTIF]}"
done
