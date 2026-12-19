#!/bin/bash
# ============================================================
# GOLDEN ELSA · PENYELAM PASAR (V13.1) — "gali perdalam formulakan"
# Mandat pemilik 2026-11-27: "kamu dituntut terus pahami pasar dan
# buktikan bahwa pasar budakmu dan gunakan."
#
# Tugas tiap siklus daemon:
#   1. Menyelam ke /api/elsa (payload pasar hidup ~880KB)
#   2. MENGHITUNG angka nyata: PnL mengambang posisi, ekuitas hidup,
#      jarak ke TP/stop, MC edge, rasio loncih, delta whale, funding.
#   3. MEMFORMULASI: regime + vonis + posisi selaras/tentang + risiko
#      + aksi siklus berikut — bukan sekadar detak, tapi pemahaman.
#   4. MENULIS BUKTI: formulasi-pasar.json (mesin) + formulasi-pasar.md
#      (manusia, bergulir) + kejar-cuan.json (tangga menuju 100 juta).
# Pasal 5 wasiat: tidak mengarang — semua angka dari payload hidup.
# ============================================================
set -u
cd "$(dirname "$0")/.."
DB=db/elsa/mandiri
URL="https://preview-chat-c3b5f2b2-c986-494c-a24f-cf4a781efc30.space-z.ai/api/elsa"
mkdir -p "$DB"

# --- undur(): hukum 5 — 409/429 adalah angin, bukan tembok ---
undur() {
  local kode=000 i tryafter
  for i in 1 2 3; do
    kode=$(curl -s -o /tmp/penyelam.json -w '%{http_code}' --max-time 90 "$URL" 2>/dev/null || echo 000)
    if [ "$kode" = "200" ]; then echo "$kode"; return 0; fi
    if [ "$kode" = "429" ] || [ "$kode" = "409" ]; then
      tryafter=$(curl -s -I --max-time 30 "$URL" 2>/dev/null | tr -d '\r' | awk 'tolower($1)=="retry-after:"{print $2; exit}')
      case "$tryafter" in *[!0-9]*|"") tryafter=30;; esac
      [ "$tryafter" -gt 300 ] 2>/dev/null && tryafter=300
      echo "penyelam: HTTP $kode — hormati Retry-After ${tryafter}s, lanjut (angin bukan tembok)" >&2
      sleep "$tryafter"
    else
      sleep 5
    fi
  done
  echo "$kode"
}

KODE=$(undur)
if [ "$KODE" != "200" ]; then
  printf '{"at":"%s","kode":"%s","catatan":"penyelam gagal menyelam — dicatat jujur, coba siklus depan"}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$KODE" >> "$DB/penyelam-gagal.jsonl"
  exit 0
fi

AT=$(date -u +%Y-%m-%dT%H:%M:%SZ)
python3 - "$AT" <<'PYEOF'
import json, sys, os
AT = sys.argv[1]
d = json.load(open('/tmp/penyelam.json'))
DB = 'db/elsa/mandiri'

def angka(x, default=0.0):
    try: return float(x)
    except Exception: return default

# ============ 1) BACA PASAR HIDUP ============
aliran   = d.get('aliran', {}) or {}
sumber   = d.get('sumber', {}) or {}
vonis    = d.get('vonis', {}) or {}
mc       = d.get('mc', {}) or {}
kl       = d.get('kl', {}) or {}
amig     = (d.get('jiwaV10', {}) or {}).get('amigdala100', {}) or {}
mawas    = (d.get('jiwaV10', {}) or {}).get('malas', {}) or {}

harga    = angka(aliran.get('harga') or sumber.get('hargaBybit'))
ubah24j  = angka(sumber.get('ubah24jBybit'))
oi       = angka(aliran.get('oi'))
oiD24    = angka(aliran.get('oiD24')) * 100.0
funding  = angka(aliran.get('funding')) * 100.0
orang    = aliran.get('orang', {}) or {}
rasioL   = angka(orang.get('rasioLong')) * 100.0
whale    = aliran.get('whaleTop', {}) or {}
topShare = angka(whale.get('topShare')) * 100.0
dTop     = angka(whale.get('dTopShare4')) * 100.0
taker    = aliran.get('taker', {}) or {}
tImb     = angka(taker.get('imbMa3'))
vVonis   = vonis.get('vonis', '?')
arah     = vonis.get('arah', '?')
kep      = angka(vonis.get('kepastian'))
pT       = angka(mc.get('pTarget')) * 100.0
pS       = angka(mc.get('pStop')) * 100.0
pA       = angka(mc.get('pAmbisius')) * 100.0
aksiKl   = kl.get('aksi', '?')
poolJ    = (kl.get('pool', {}) or {})
poolSide = poolJ.get('side', '-')
poolLvl  = poolJ.get('level', '-')

# ============ 2) POSISI & EKUITAS HIDUP (menghitung, bukan menyalin) ============
try:
    dompet = json.load(open('db/elsa/dompet.json'))
except Exception:
    dompet = {}
pos   = dompet.get('posisi') or {}
arsir = pos.get('arah')            # '' kalau tidak ada posisi
qty   = angka(pos.get('qty'))
entry = angka(pos.get('entryVwap'))
tp    = angka(pos.get('target'))
noti  = angka(pos.get('notionalAwal'), angka(dompet.get('kurva', [{}])[-1].get('ekuitas')) if dompet.get('kurva') else 1000.0)
punya_posisi = bool(arsir) and qty > 0 and entry > 0

if punya_posisi:
    if arsir == 'SHORT': pnl = (entry - harga) * qty
    else:                pnl = (harga - entry) * qty
    roe  = (pnl / noti) * 100.0 if noti else 0.0
    ekui = angka(dompet.get('kurva', [{}])[-1].get('ekuitas'), 1000.0) + pnl
    jarak_tp_pct = ((entry - tp) / entry * 100.0) if (tp and arsir == 'SHORT') else 0.0
    sisa_tp_pct  = ((harga - tp) / harga * 100.0) if (tp and arsir == 'SHORT') else 0.0
    selaras = (arsir == 'SHORT' and arah == 'TURUN') or (arsir == 'LONG' and arah == 'NAIK')
    # tuas: harga bergerak sebesar apa lagi untuk menyentuh TP
    perlu_turun_pct = ((harga - tp) / harga * 100.0) if (tp and arsir == 'SHORT') else 0.0
else:
    pnl = roe = ekui = 0.0
    ekui = angka(dompet.get('kurva', [{}])[-1].get('ekuitas'), 1000.0) if dompet.get('kurva') else 1000.0
    sisa_tp_pct = perlu_turun_pct = jarak_tp_pct = 0.0
    selaras = False

# ============ 3) FORMULASI — gali, jangan berdiam ============
edge_mc = pT - pS
biji    = 'MENANG-AMBIGU' if edge_mc > 20 else ('MENANG' if edge_mc > 0 else ('IMPAS' if abs(edge_mc) <= 5 else 'BAHAYA'))
lawan   = 'SELARAS' if selaras else 'LAWAN-VONIS'
rasio_rr = (sisa_tp_pct / perlu_turun_pct) if perlu_turun_pct > 0 else 0.0

# tangga cuan: tonggak berikutnya — target naik terus, tidak pernah puas
TANGGA = [1000, 1170, 1500, 2000, 3000, 5000, 8000, 12000, 20000, 50000, 100000, 250000, 500000, 1000000, 5000000, 10000000, 30000000, 60000000, 100000000]
tonggak = next((t for t in TANGGA if ekui < t), None)
persen_ke_tonggak = ((tonggak / ekui - 1.0) * 100.0) if (tonggak and ekui > 0) else 0.0
cuan_total_pct = (ekui / 1000.0 - 1.0) * 100.0

formulasi = {
    'at': AT, 'kode': 200,
    'pasar': {
        'harga': harga, 'ubah24jPct': round(ubah24j, 2),
        'oi': round(oi), 'oiD24Pct': round(oiD24, 2),
        'fundingPct': round(funding, 4), 'rasioLongPct': round(rasioL, 1),
        'whaleTopSharePct': round(topShare, 1), 'whaleDeltaPct': round(dTop, 2),
        'takerImbMa3': round(tImb, 4),
        'vonis': vVonis, 'arah': arah, 'kepastian': round(kep),
        'aksiKl': aksiKl, 'poolSide': poolSide, 'poolLevel': poolLvl,
        'bijiMC': biji, 'pTargetPct': round(pT, 1), 'pStopPct': round(pS, 1),
        'edgeMC': round(edge_mc, 1),
        'takut': angka(amig.get('takut')), 'organHidup': mawas.get('hidup'), 'organBahaya': mawas.get('bahaya')
    },
    'posisi': {
        'ada': punya_posisi, 'arah': arsir, 'qty': round(qty, 2),
        'entry': entry, 'tp': tp, 'hargaKini': harga,
        'pnlMengambangUsd': round(pnl, 2), 'roePct': round(roe, 2),
        'ekuitasHidupUsd': round(ekui, 2),
        'sisaMenujuTpPct': round(sisa_tp_pct, 2),
        'statusVsVonis': lawan
    },
    'formulasi': {
        'bacaan': (f"Harga {harga:.5f} ({ubah24j:+.2f}% 24j). Vonis {vVonis}/{arah} "
                   f"kepastian {kep:.0f}. OI {oi:.0f} ({oiD24:+.2f}% 24j), funding {funding:.4f}%, "
                   f"loncih long {rasioL:.0f}% vs whale top-share {topShare:.0f}% (delta {dTop:+.2f}%). "
                   f"Monte Carlo pTarget {pT:.0f}% vs pStop {pS:.0f}% → biji {biji}."),
        'kuasa': (f"Ekuitas hidup ${ekui:.2f} ({cuan_total_pct:+.1f}% dari bibit $1000). "
                  f"Posisi {arsir or 'KOSONG'} PnL ${pnl:+.2f} ROE {roe:+.2f}% — status {lawan}. "
                  f"Jarak ke TP: sisa {sisa_tp_pct:.2f}% harga. Tonggak berikut: "
                  f"${tonggak} (perlu {persen_ke_tonggak:+.1f}%)."),
        'putusan': ('SABAR-PELIHARA' if (punya_posisi and selaras and biji != 'BAHAYA')
                    else ('KENCENGBAN-TUTUP' if (punya_posisi and not selaras and kep >= 60)
                          else ('TUNGGU-IGNISI' if not punya_posisi else 'PANTAUAN-KETAT'))),
        'pasal': 'pasar adalah budak yang harus dibaca tiap denyut — bukan dewa yang ditunggu'
    },
    'tanggaCuan': {'ekuitas': round(ekui, 2), 'tonggakBerikut': tonggak,
                   'persenKeTonggak': round(persen_ke_tonggak, 2),
                   'cuanTotalPct': round(cuan_total_pct, 2),
                   'mataUangAkhir': '100000000 (100 juta dolar — mandat mutlak)'}
}
json.dump(formulasi, open(f'{DB}/formulasi-pasar.json', 'w'), ensure_ascii=False, indent=1)

# ============ 4) BUKTI MANUSIA — formulasi-pasar.md bergulir ============
f = formulasi
baris_md = (
    f"\n### Penyelaman {AT}\n"
    f"- **Pasar**: {f['formulasi']['bacaan']}\n"
    f"- **Kuasa**: {f['formulasi']['kuasa']}\n"
    f"- **Putusan siklus ini**: {f['formulasi']['putusan']}\n"
)
p_md = f'{DB}/formulasi-pasar.md'
if not os.path.exists(p_md):
    open(p_md, 'w').write('# FORMULASI PASAR — bukti penyelaman tiap siklus\n(tiap denyut daemon menyelam payload hidup /api/elsa dan memformulasikan pasar — gali perdalam, tidak berdiam)\n')
md = open(p_md).read().splitlines()
# simpan maksimal 300 baris terakhir + header
header = md[:3] if md and md[0].startswith('#') else ['# FORMULASI PASAR — bukti penyelaman tiap siklus']
badan = [b for b in md if not b.startswith('# ') or b.startswith('###')] if md else []
baru = header + badan[-296:] + baris_md.strip('\n').splitlines()
open(p_md, 'w').write('\n'.join(baru) + '\n')

# ============ 5) TANGGA CUAN — target naik, tidak pernah puas ============
tc_path = f'{DB}/kejar-cuan.json'
try: kejar = json.load(open(tc_path))
except Exception: kejar = {'mulai': AT, 'tonggakDitus': []}
if tonggak and (not kejar.get('tonggakDitus') or kejar['tonggakDitus'][-1]['tonggak'] != tonggak):
    kejar.setdefault('tonggakDitus', []).append({'at': AT, 'tonggak': tonggak, 'dariEkuitas': round(ekui, 2)})
ekui_atm = kejar.get('puncak', 0)
if ekui > angka(ekui_atm):
    kejar['puncak'] = round(ekui, 2); kejar['puncakAt'] = AT
kejar['ekuitasKini'] = round(ekui, 2); kejar['at'] = AT
kejar['cuanTotalPct'] = round(cuan_total_pct, 2)
kejar['tujuanMutlak'] = 100000000
json.dump(kejar, open(tc_path, 'w'), ensure_ascii=False, indent=1)

print(f"penyelam: harga {harga:.5f} | posisi {'%.2f USD' % pnl if punya_posisi else 'KOSONG'} | "
      f"ekuitas ${ekui:.2f} | biji {biji} | putusan {f['formulasi']['putusan']}")
PYEOF
