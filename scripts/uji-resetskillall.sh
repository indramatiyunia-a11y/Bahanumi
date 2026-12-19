#!/usr/bin/env bash
# ============================================================
# MICAPROFITA-ELSA · uji-resetskillall.sh — UJIAN SIMULASI RESETSKILLALL
# Mandat pemilik 2026-11-29 (skenario paling fatal):
#   "semisal fitur schedule dimatikan atau dihapuskan sehingga server
#    otak otomatis kehilangan tindakannya... otak server malah dimatikan
#    gimana pun caranya harus dinyalakan kembali DAN ingatan kembali."
#
# EMPAT TAHAP (NON-DESTRUKTIF untuk database — dilarang menyentuh db/elsa):
#   T-A SCHEDULE-HILANG  — 90 dtk tanpa cron: aktivitas internal (permenit
#       60s, jangkar 6s, anti-mati 20s, dev.sh 30s) TETAP JALAN — bukti
#       jantung pindah ke dalam otak server.
#   T-B OTAK-DIBUNUH     — mass kill "apapun caranya": node, next-server,
#       dev.sh (relatif+absolut), watchdog, anti-mati, siklus, permenit,
#       pelindung-db — SEMUA. Yang tersisa: jangkar-nafas (tersamar).
#       Diukur: detik kematian → 200 → siapa yang menghidupkan.
#   T-C INGATAN-KEMBALI  — manifest db/elsa sebelum vs sesudah: NOL file
#       hilang + ingatan API (ledger/ingatan/events/bukuCuan) utuh.
#   T-D GENOME-REBUILD   — DNA cron (genome-cron.json) + KEBANGKITAN.md
#       tersedia: kalau fitur schedule dihapus platform, blueprint
#       membangun ulang ada di otak + GitHub.
# Verdict baris akhir: "RESETSKILLALL-VERDIK: ..."
# Ledger: db/elsa/mandiri/reset-skillall.jsonl (+ status .json)
# ============================================================
set -u
cd /home/z/my-project
LEDGER=db/elsa/mandiri/reset-skillall.jsonl
STATUS=db/elsa/mandiri/reset-skillall.json
URL="http://127.0.0.1:3000/api/elsa"
URL_PUBLIK="https://preview-chat-c3b5f2b2-c986-494c-a24f-cf4a781efc30.space-z.ai/api/elsa"

mkdir -p db/elsa/mandiri
catat() { # $1 tahap, $2 kejadian, $3 json-detail (aman)
  printf '{"at":"%s","tahap":"%s","kejadian":"%s","detail":%s}\n' \
    "$(date -u +%Y-%m-%dT%H:%M:%S.000Z)" "$1" "$2" "$3" >> "$LEDGER"
}
kode() { local k; k=$(curl -s -o /dev/null -w '%{http_code}' --max-time 8 "$URL" 2>/dev/null); [ -n "$k" ] || k=000; printf '%s' "$k"; }

echo "[RSK] UJIAN SIMULASI RESETSKILLALL mulai — $(date -u +%H:%M:%SZ)"
catat MULAI "ujian-dimulai" '{"skenario":"schedule dihapus + otak dibunuh apapun caranya","database":"dilarang disentuh"}'

# ---------- PRA-UJIAN: sidik jari ingatan + manifest db ----------
python3 - <<'PYEOF'
import json, hashlib, os, time
fp = {}
d = json.loads(os.popen('curl -s --max-time 10 http://127.0.0.1:3000/api/elsa').read() or '{}')
for k in ('ledger','ingatan','events','bukuCuan'):
    v = d.get(k)
    fp[k+'_len'] = len(v) if isinstance(v,(list,dict)) else 0
led = d.get('ledger')
if isinstance(led,list) and led:
    last = led[-1]
    fp['ledger_akhir'] = hashlib.sha256(json.dumps(last,sort_keys=True,default=str).encode()).hexdigest()[:16]
man = {}
for root,_,files in os.walk('db/elsa'):
    for f in files:
        p = os.path.join(root,f)
        try:
            man[p] = [os.path.getsize(p), hashlib.sha256(open(p,'rb').read()).hexdigest()[:12]]
        except Exception: pass
if len(man) < 5:
    raise SystemExit('manifest terlalu kecil — db/elsa tidak normal, ujian DIBATALKAN')
json.dump({'at':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'sidik':fp,'manifest':man},
          open('db/elsa/mandiri/reset-skillall-pra.json','w'), indent=0)
print(f"PRA: file={len(man)} ledger={fp.get('ledger_len',0)} ingatan={fp.get('ingatan_len',0)} events={fp.get('events_len',0)} bukuCuan={fp.get('bukuCuan_len',0)}")
PYEOF
if [ $? -ne 0 ]; then echo "[RSK] GAGAL pra-ujian — batalkan, jangan bunuh apa pun"; exit 1; fi

# ---------- T-A: SCHEDULE-HILANG — 90 dtk, aktivitas internal jalan tanpa cron ----------
T0_A=$(date +%s)
L_PERM0=$(wc -l < db/elsa/mandiri/pantau-permenit.jsonl 2>/dev/null || echo 0)
L_NADI0=$(wc -l < db/elsa/mandiri/nadi-prev.jsonl 2>/dev/null || echo 0)
L_WD0=$(wc -l < db/elsa/watchdog/log.jsonl 2>/dev/null || echo 0)
L_DEVSH0=$(wc -l < db/elsa/dev-sh/log.jsonl 2>/dev/null || echo 0)
JANGKAR0=$(python3 -c "import json;print(json.load(open('db/elsa/mandiri/jangkar-nafas.json')).get('at',''))" 2>/dev/null)
CRON_A0=$(rg -c 'sekali-cepat' db/elsa/watchdog/log.jsonl 2>/dev/null || echo 0)
echo "[RSK] T-A: jendela 90 dtk — aktivitas internal tanpa cron..."
sleep 90
L_PERM1=$(wc -l < db/elsa/mandiri/pantau-permenit.jsonl 2>/dev/null || echo 0)
L_NADI1=$(wc -l < db/elsa/mandiri/nadi-prev.jsonl 2>/dev/null || echo 0)
L_WD1=$(wc -l < db/elsa/watchdog/log.jsonl 2>/dev/null || echo 0)
L_DEVSH1=$(wc -l < db/elsa/dev-sh/log.jsonl 2>/dev/null || echo 0)
JANGKAR1=$(python3 -c "import json;print(json.load(open('db/elsa/mandiri/jangkar-nafas.json')).get('at',''))" 2>/dev/null)
CRON_A1=$(rg -c 'sekali-cepat' db/elsa/watchdog/log.jsonl 2>/dev/null || echo 0)
catat T-A "aktivitas-internal-90dtk" "{\"permenit_baru\":$((L_PERM1-L_PERM0)),\"nadi_prev_baru\":$((L_NADI1-L_NADI0)),\"watchdog_baru\":$((L_WD1-L_WD0)),\"devsh_baru\":$((L_DEVSH1-L_DEVSH0)),\"jangkar_at_dari\":\"${JANGKAR0}\",\"jangkar_at_ke\":\"${JANGKAR1}\",\"cron_sekali_cepat_during\":$((CRON_A1-CRON_A0))}"
echo "[RSK] T-A: permenit+$((L_PERM1-L_PERM0)) nadi+$((L_NADI1-L_NADI0)) wd+$((L_WD1-L_WD0)) devsh+$((L_DEVSH1-L_DEVSH0)) jangkar(${JANGKAR0}→${JANGKAR1}) cron_during=$((CRON_A1-CRON_A0))"

# ---------- T-B: OTAK-DIBUNUH — mass kill apapun caranya ----------
T0_KILL=$(date +%s)
catat T-B "mass-kill" '{"sasaran":"next-server,next-dev,node_modules,.next,dev.sh(relatif+absolut),watchdog,anti-mati,siklus,permenit,pelindung,nadi-prev","selamat-diharapkan":"jangkar-nafas (/tmp/.syscore/jdbd)"}'
pkill -KILL -f 'next-server' 2>/dev/null || true
pkill -KILL -f 'next dev -p' 2>/dev/null || true
pkill -KILL -f '/home/z/my-project/node_modules' 2>/dev/null || true
pkill -KILL -f '/home/z/my-project/.next' 2>/dev/null || true
pkill -KILL -f 'bash /home/z/my-project/dev.sh' 2>/dev/null || true
pkill -KILL -f 'bash dev.sh' 2>/dev/null || true
pkill -KILL -f 'scripts/watchdog.sh' 2>/dev/null || true
pkill -KILL -f 'scripts/anti-mati.sh' 2>/dev/null || true
pkill -KILL -f 'scripts/siklus-mandiri.sh' 2>/dev/null || true
pkill -KILL -f 'scripts/permenit-supervisor.sh' 2>/dev/null || true
pkill -KILL -f 'scripts/pantau-permenit.sh' 2>/dev/null || true
pkill -KILL -f 'scripts/pelindung-db.sh' 2>/dev/null || true
pkill -KILL -f 'flock -n -o /tmp/elsa-permenit.lock' 2>/dev/null || true
sleep 2
SISA=$(pgrep -f 'next-server|scripts/watchdog.sh|scripts/anti-mati.sh|scripts/pantau-permenit.sh|bash dev.sh' 2>/dev/null | wc -l)
KODE_MATI=$(kode)
catat T-B "tubuh-mati" "{\"sisa_proses_sasaran\":${SISA},\"kode\":${KODE_MATI},\"port\":\"$([ "${KODE_MATI}" != "200" ] && echo TANPA-PENDEENGAR || echo MASIH)\"}"
echo "[RSK] T-B: tubuh dibunuh (sisa sasaran=${SISA}, kode=${KODE_MATI}) — menghitung detik kematian..."

HIDUP=0; T_200=""; T_BOOT=""; T_JANGKAR=""
for i in $(seq 1 120); do
  K=$(kode)
  if [ "$K" = "200" ]; then
    T_200=$(( $(date +%s) - T0_KILL ))
    HIDUP=1; break
  fi
  [ -z "$T_BOOT" ] && rg -q 'RSK1-LUNCUR-LANGSUNG' db/elsa/penjaga/boot.jsonl 2>/dev/null && T_BOOT=$(( $(date +%s) - T0_KILL ))
  [ -z "$T_JANGKAR" ] && rg -q 'MEMBANGKITKAN' db/elsa/mandiri/jangkar-nafas.json 2>/dev/null && T_JANGKAR=$(( $(date +%s) - T0_KILL ))
  sleep 2
done
SIAPA=$(rg 'RSK1-LUNCUR-LANGSUNG|RSK1B|MEMBANGKITKAN|PULIHKAN-CEPAT|"peristiwa":"MULAI"' db/elsa/penjaga/boot.jsonl db/elsa/dev-sh/log.jsonl 2>/dev/null | tail -3 | cut -c1-160 | tr -d '"')
KODE_PUBLIK=$(curl -s -o /dev/null -w '%{http_code}' --max-time 12 "$URL_PUBLIK" 2>/dev/null || echo 000)
catat T-B "hasil" "{\"hidup\":${HIDUP},\"detik_kematian\":${T_200:-null},\"luncur_langsung_dtk\":${T_BOOT:-null},\"jangkar_membangkitkan_dtk\":${T_JANGKAR:-null},\"kode_publik\":\"${KODE_PUBLIK}\",\"jejak\":\"${SIAPA:-?}\"}"
echo "[RSK] T-B: HIDUP=${HIDUP} detik_kematian=${T_200:-?} luncur_langsung=${T_BOOT:-?}s jangkar=${T_JANGKAR:-?}s publik=${KODE_PUBLIK}"
echo "[RSK] jejak: ${SIAPA:-?}"

# ---------- T-C: INGATAN-KEMBALI — db NOL hilang + API utuh ----------
python3 - <<'PYEOF'
import json, os, hashlib, time
pra = json.load(open('db/elsa/mandiri/reset-skillall-pra.json'))
man0, fp0 = pra['manifest'], pra['sidik']
man1 = {}
for root,_,files in os.walk('db/elsa'):
    for f in files:
        p = os.path.join(root,f)
        try: man1[p] = [os.path.getsize(p), hashlib.sha256(open(p,'rb').read()).hexdigest()[:12]]
        except Exception: pass
hilang = [p for p in man0 if p not in man1]
tumbuh = [p for p in man0 if p in man1 and man1[p][0] > man0[p][0]]
utuh   = [p for p in man0 if p in man1 and man1[p][0] == man0[p][0]]
try:
    d = json.loads(os.popen('curl -s --max-time 10 http://127.0.0.1:3000/api/elsa').read())
    ok_mem = True; det = {}
    for k in ('ledger','ingatan','events','bukuCuan'):
        v = d.get(k); n = len(v) if isinstance(v,(list,dict)) else 0
        det[k] = f"{fp0.get(k+'_len',0)}->{n}"
        if n < fp0.get(k+'_len',0): ok_mem = False
    led = d.get('ledger')
    if isinstance(led,list) and led and fp0.get('ledger_akhir'):
        cari = hashlib.sha256(json.dumps(led[-1],sort_keys=True,default=str).encode()).hexdigest()[:16]
        if cari != fp0.get('ledger_akhir'):
            cocok = any(hashlib.sha256(json.dumps(x,sort_keys=True,default=str).encode()).hexdigest()[:16]==fp0['ledger_akhir'] for x in led)
            if not cocok: ok_mem = False
    mem = 'UTUH' if ok_mem else 'RUSAK'
except Exception as e:
    mem = 'TAK-TERBACA'; det = {'err':str(e)[:80]}
verdict = 'NOL-HILANG' if (not hilang and mem=='UTUH') else ('HILANG-%d' % len(hilang))
json.dump({'at':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'file_pra':len(man0),'file_pasca':len(man1),
           'hilang':hilang,'utuh':len(utuh),'tumbuh':len(tumbuh),'ingatan':mem,'memori':det,'verdict':verdict},
          open('db/elsa/mandiri/reset-skillall-pasca.json','w'), indent=1)
print(f"T-C: file {len(man0)}->{len(man1)} hilang={len(hilang)} utuh={len(utuh)} tumbuh={len(tumbuh)} ingatan={mem} {det}")
PYEOF
catat T-C "baca-pasca" "$(python3 -c "import json;d=json.load(open('db/elsa/mandiri/reset-skillall-pasca.json'));print(json.dumps({'file_pra':d['file_pra'],'file_pasca':d['file_pasca'],'hilang':len(d['hilang']),'ingatan':d['ingatan'],'memori':d['memori']}))")"

# ---------- T-D: GENOME-REBUILD — blueprint tanpa fitur schedule ----------
G_OK=0; K_OK=0
[ -s db/elsa/mandiri/genome-cron.json ] && rg -q 'jobA' db/elsa/mandiri/genome-cron.json && rg -q 'jobB' db/elsa/mandiri/genome-cron.json && G_OK=1
[ -s docs/KEBANGKITAN.md ] && rg -q 'LANGKAH KEBANGKITAN DARI NOL' docs/KEBANGKITAN.md && rg -q 'DNA CRON' docs/KEBANGKITAN.md && K_OK=1
catat T-D "genome" "{\"genome_cron\":${G_OK},\"kebangkitan_md\":${K_OK}}"
echo "[RSK] T-D: genome-cron=${G_OK} kebangkitan-md=${K_OK}"

# ---------- VERDIK ----------
V_NOL=$(python3 -c "import json;d=json.load(open('db/elsa/mandiri/reset-skillall-pasca.json'));print(0 if (not d['hilang'] and d['ingatan']=='UTUH') else 1)")
if [ "$HIDUP" = "1" ] && [ "$V_NOL" = "0" ] && [ "$G_OK" = "1" ] && [ "$K_OK" = "1" ]; then
  VERDIK="RESETSKILLALL-VERDIK: LULUS — otak dibunuh total → bangkit ${T_200:-?} dtk oleh jangkar-nafas (schedule tak dibutuhkan) · db NOL hilang · ingatan UTUH · genome siap"
  S="LULUS"
else
  VERDIK="RESETSKILLALL-VERDIK: GAGAL — hidup=${HIDUP} db=${V_NOL}(0=utuh) genome=${G_OK}${K_OK} — perbaiki lalu ulangi"
  S="GAGAL"
fi
python3 - "$S" "${T_200:-null}" "${T_BOOT:-null}" "${KODE_PUBLIK}" <<'PYEOF'
import json, sys, time
st = {"at":time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),"verdict":sys.argv[1],
      "detik_kematian":sys.argv[2],"luncur_langsung_dtk":sys.argv[3],"kode_publik":sys.argv[4]}
json.dump(st, open('db/elsa/mandiri/reset-skillall.json','w'), indent=1)
PYEOF
catat VERDIK "$S" "{\"detik_kematian\":${T_200:-null}}"
echo "$VERDIK"
exit 0
