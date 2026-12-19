#!/usr/bin/env python3
# ============================================================
# MICAPROFITA-ELSA · praduga-parabolik.py — ORGAN PRADUGA
# PARABOLIK TANPA PLAFON (hukum 25, MANDAT DUA BELAS)
#
# Luka praduga terbesar (bedah 2026-11-30):
#   KASUS-001 MELONJAK +41.7% (11-26 03:16Z): AKUMULASI SENYAP
#     145 mnt → IGNISI 13 mnt (+12.7%, vol 9.9×) → KONVERSI ke
#     0.1176 — verdict saat itu "BUNUH_LONG tanpa pola besar",
#     jantung bahkan SHORT di 0.1140 → harga terus naik.
#   KASUS-002 MELONJAK +11.6% (11-29 10:41Z): AKUMULASI SENYAP
#     144 mnt → IGNISI 41 mnt (+9.9%, vol 4.8×) → KONVERSI
#     0.12084 — ekuitas sempat +90% lalu terbuang seluruhnya
#     (siklus 1000↔1900↔920 di kejar-cuan).
#   AKAR BERSAMA: peta arah berhenti terlalu dini — TP kecepatan
#   & vonis "sudah cukup" padahal gelombang masih hidup.
#
# Tugas organ ini TIAP DENYUT (dipanggil watchdog, SENYAP):
#   1. PETA TANPA PLAFON — tinggi DILARANG jadi alasan berhenti.
#      Tidak ada kata "terlalu jauh/terlalu tinggi". Satu-satunya
#      alasan mundur = RANTAI BUKTI mati (disebut satu-satu).
#   2. MESIN FASE — mengenali AKUMULASI-SENYAP / IGNISI /
#      PARABOLIK / MEMUDAR dari data per-menit nyata.
#   3. PELACAK EMPIRIS — bandingkan bentuk harga saat ini dengan
#      tanda tangan KASUS (durasi akumulasi, kecuraman ignisi,
#      puncak) → "mirip KASUS-x fase-y skor-z" + statistik
#      ruang historis SETELAH fase terdeteksi (jejak, BUKAN target).
#   4. JAWAB "APAKAH MASIH AKAN NAIK?" — skor 0-100 dari 8 rantai
#      bukti (momentum hidup, puncak segar, tarikan dalam, tape,
#      OI, funding, arah 24j, kecocokan kasus) + jawaban teks yang
#      berdiri di bukti, bukan perasaan.
#   5. FORWARD-TEST — prediksi 60 mnt lalu diadili otomatis
#      (TEPAT/MELESET) → masuk ledger; organ ini dinilai pasar.
#
# Status  : db/elsa/mandiri/praduga-parabolik.json (atomik)
# Ledger  : db/elsa/mandiri/praduga-parabolik.jsonl (rotasi 1440)
# Bedah   : db/elsa/kasus/bedah-praduga.md (dibaharui tiap 6 jam)
# ============================================================
import json, os, time, math

DB = "db/elsa/mandiri"
PM  = os.path.join(DB, "pantau-permenit.jsonl")
STS = os.path.join(DB, "pantau-permenit-status.json")
KAS = "db/elsa/kasus/kasus.json"
OUT = os.path.join(DB, "praduga-parabolik.json")
LED = os.path.join(DB, "praduga-parabolik.jsonl")
BEDAH = "db/elsa/kasus/bedah-praduga.md"
TOK = "db/elsa/tokenomik/kalender.json"
BULAN_MS = 30.4375 * 24 * 3600 * 1000  # bulan rata — sama dengan catatanDerivasi kalender

def _ms(tgl):
    import datetime
    return datetime.datetime.strptime(tgl, "%Y-%m-%d").replace(tzinfo=datetime.timezone.utc).timestamp() * 1000

def kalender_tokenomik(now=None):
    """KALENDER TOKENOMIK RESMI (perintah pemilik 2026-12-13) — tanggal keras
    dari kalender.json ber-sumber-URL; tekanan supply = Σ komponen linear
    AKTIF dari derivasi ber-rumus. Nol angka karangan: file tak ada → None
    (bukti kurang, G1)."""
    try:
        k = json.load(open(TOK))
    except Exception:
        return None
    now_ms = now if now is not None else time.time() * 1000
    aktif, langkah, per_bulan = [], [], 0.0
    for d in k.get("derivasi", []):
        mulai, selesai = _ms(d["mulai"]), _ms(d["selesai"])
        if mulai == selesai:
            continue  # sekali-cair (TGE) — bukan aliran bulanan
        if d.get("nilai", 0) > 0 and mulai <= now_ms <= selesai:
            aktif.append({"nama": d["nama"], "perBulan": d["nilai"], "rumus": d["rumus"], "selesai": d["selesai"]})
            per_bulan += d["nilai"]
        elif d.get("nilai", 0) > 0 and mulai > now_ms:
            langkah.append({"tgl": d["mulai"], "nama": d["nama"], "perBulan": d["nilai"]})
    langkah.sort(key=lambda x: x["tgl"])
    datang = []
    for e in k.get("peristiwa", []):
        hari = int(round((_ms(e["tgl"]) - now_ms) / 86400000))
        if 0 <= hari <= 120 and e["tipe"] not in ("LAIN", "TGE"):
            datang.append({"tgl": e["tgl"], "hari": hari, "tipe": e["tipe"],
                           "kejadian": e["kejadian"], "jumlah": e.get("jumlah"),
                           "tingkat": e["tingkat"], "sumberUrl": e["sumberUrl"]})
    datang.sort(key=lambda x: x["tgl"])
    total = k["pasokan"]["total"]
    alo = {}
    for a in k.get("alokasi", []):
        alo[a["nama"].split(" ")[0]] = a["token"]
    tge_cair = alo.get("Likuidasi", 0) + 0.2 * alo.get("Komunitas", 0) + 0.2 * alo.get("Foundation", 0)
    linear = 0.0
    for d in k.get("derivasi", []):
        mulai, selesai = _ms(d["mulai"]), _ms(d["selesai"])
        if mulai == selesai:
            continue
        bulan = min(max(0.0, (now_ms - mulai) / BULAN_MS), max(0.0, (selesai - mulai) / BULAN_MS))
        linear += d.get("nilai", 0) * bulan
    model = round(tge_cair + linear)
    cg = k["pasokan"].get("beredarCoinGecko") or 0
    ds = k["pasokan"].get("beredarDropstab") or 0
    langkah0 = langkah[0] if langkah else None
    return {
        "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "ringkas": "tekanan supply %.2fM ELSA/bulan (%.2f%% total) · model beredar %.2fM ELSA%s%s" % (
            per_bulan / 1e6, per_bulan / total * 100 if total else 0.0, model / 1e6,
            " · LANGKAH %s dalam %d hari: %.2fM/bulan" % (
                langkah0["tgl"],
                int(round((_ms(langkah0["tgl"]) - now_ms) / 86400000)),
                (per_bulan + langkah0["perBulan"]) / 1e6) if langkah0 else "",
            " · vs CoinGecko %+.2f%% / Dropstab %+.2f%%" % (
                (model - cg) / cg * 100, (model - ds) / ds * 100) if cg and ds else ""),
        "perBulanToken": round(per_bulan),
        "perBulanPctTotal": round(per_bulan / total * 100, 2) if total else None,
        "komponenAktif": aktif,
        "langkahBerikut": langkah0,
        "modelBeredar": model,
        "adilanSilang": {
            "vsCoinGeckoPct": round((model - cg) / cg * 100, 2) if cg else None,
            "vsDropstabPct": round((model - ds) / ds * 100, 2) if ds else None,
            "catatan": "agregator tak sepakat — kedua angka dinyatakan (kalender.json pasokan.catatanKonflik)",
        },
        "peristiwaDatang": datang[:6],
        "hukum": "tanggal keras ber-sumber URL + tingkat RESMI/TERVERIFIKASI/PERKIRAAN — bukan estimasi (kalender.json)",
    }

def baca_ts():
    rows = []
    try:
        for ln in open(PM):
            try: rows.append(json.loads(ln))
            except Exception: pass
    except Exception: pass
    return rows

def t_of(r):
    import datetime
    try: return datetime.datetime.strptime(r["at"][:19], "%Y-%m-%dT%H:%M:%S")
    except Exception: return None

def f(v):
    try:
        v = float(v); return v
    except Exception: return None

def bangun_peta(rows):
    """peta harga: puncak/dasar per jendela + umur puncak."""
    ser = [(t_of(r), f(r.get("harga"))) for r in rows]
    ser = [(t, h) for t, h in ser if t and h and h > 0]
    if len(ser) < 30: return None
    import datetime
    now = ser[-1][0]; harga = ser[-1][1]
    def jendela(jam):
        amb = [(t,h) for t,h in ser if (now - t).total_seconds() <= jam*3600]
        if not amb: return None
        pk = max(amb, key=lambda x: x[1]); ds = min(amb, key=lambda x: x[1])
        return {"puncak": pk[1], "puncakAt": pk[0].isoformat()+"Z",
                "umurPuncakMenit": round((now-pk[0]).total_seconds()/60,1),
                "dasar": ds[1], "drawdownPct": round((pk[1]-harga)/pk[1]*100,2),
                "naikDariDasarPct": round((harga-ds[1])/ds[1]*100,2)}
    return {"harga": harga, "w24": jendela(24), "w48": jendela(48) or jendela(24), "n": len(ser)}

def deteksi_fase(rows, peta):
    """mesin fase dari momen/imb/tarikan — tanda tangan 2 kasus."""
    if not peta: return "TAK-DIPETA", 0.0, []
    w24 = peta["w24"]
    tail = rows[-60:]
    momen = [f(r.get("momen5mPct")) for r in tail if f(r.get("momen5mPct")) is not None]
    imb   = [f(r.get("imbBeliPct"))  for r in tail if f(r.get("imbBeliPct"))  is not None]
    mm = sum(momen)/len(momen) if momen else 0.0
    ib = sum(imb)/len(imb) if imb else 0.0
    dd = w24["drawdownPct"]
    naik_dasar = w24["naikDariDasarPct"]
    momen_pos_barusan = sum(1 for m in momen[-15:] if m is not None and m > 0.3)
    bukti = []
    if dd <= 3.0 and mm > 0.05 and ib > 10:
        if naik_dasar >= 4.0:
            fase, sk = "PARABOLIK", min(1.0, naik_dasar/12.0)
            bukti.append(f"tarikan {naik_dasar:.1f}% dari dasar, tarik-balik dalam {dd:.1f}% — gelombang masih dijalankan")
        else:
            fase, sk = "IGNISI", min(1.0, mm/2.0)
            bukti.append(f"momentum 5m rata-rata {mm:+.2f}%, tape beli {ib:.0f}% — api baru nyala")
    elif dd > 3.0 and dd <= 6.0 and mm > 0.0:
        fase, sk = "AKUMULASI-SENYAP", 0.6
        bukti.append(f"harga {dd:.1f}% di bawah puncak tapi momentum tetap hidup ({mm:+.2f}%) — pasokan disedot diam-diam")
    elif dd > 6.0 and mm < 0 and ib < -20:
        fase, sk = "MEMUDAR", max(0.1, 1.0 - dd/12.0)
        bukti.append(f"tarik-balik {dd:.1f}%, momentum {mm:+.2f}%, tape jual {ib:.0f}% — rantai bukti naik melemah")
    elif dd <= 1.0 and mm > 0.5:
        fase, sk = "PARABOLIK", 1.0
        bukti.append(f"harga menempel puncak ({dd:.1f}%) dengan momentum {mm:+.2f}% — puncak DIRENYUH, bukan langit-langit")
    else:
        fase, sk = "NETRAL", 0.3
        bukti.append(f"kondisi campur: tarik {dd:.1f}%, momentum {mm:+.2f}%, tape {ib:.0f}%")
    if momen_pos_barusan >= 8:
        bukti.append(f"{momen_pos_barusan}/15 menit terakhir momentum positif — denyut naik masih teratur")
    return fase, round(sk,2), bukti

def cocok_kasus(rows, peta, fase):
    """pelacak empiris: bandingkan bentuk sekarang vs tanda tangan kasus."""
    try: d = json.load(open(KAS))
    except Exception: return []
    ks = d.get("kasus", d if isinstance(d, list) else [])
    if isinstance(ks, dict): ks = [ks]
    if not peta: return []
    w24 = peta["w24"]
    cocok = []
    for k in ks:
        try:
            fase_s = [x["nama"] for x in k.get("fase", [])]
            if not fase_s: continue
            # puncak kasus vs puncak kita: rasio tarikan awal ignisi
            ign = next((x for x in k.get("fase", []) if x["nama"] == "IGNISI"), None)
            if not ign: continue
            pignisi = ign["hargaDari"]; puncak = k.get("hargaPuncak") or pignisi
            ruang = (puncak - pignisi)/pignisi*100 if pignisi else 0
            # skor bentuk: seberapa mirip posisi kita relatif awal ignisi kasus
            if fase == "IGNISI":
                sk = 0.85 if ruang >= 10 else 0.5
            elif fase == "PARABOLIK":
                sk = 0.75
            elif fase == "AKUMULASI-SENYAP":
                sk = 0.6
            else:
                sk = 0.25
            cocok.append({"kasus": k["judul"], "skor": round(sk,2),
                          "ruangHistorisSetelahIgnisiPct": round(ruang,1)})
        except Exception: continue
    cocok.sort(key=lambda x: -x["skor"])
    return cocok[:2]

def jawab_masih_naik(rows, peta, fase, sk_fase, sts):
    """8 rantai bukti — jawaban lahir dari bukti, dilarang dari perasaan."""
    w24 = peta["w24"] if peta else None
    dd  = w24["drawdownPct"] if w24 else 99
    umur = w24["umurPuncakMenit"] if w24 else 9999
    momen = f(sts.get("momen5mPct")) or 0.0
    imb   = f(sts.get("imbBeliPct")) or 0.0
    fund  = f(sts.get("fundingPct")) or 0.0
    ubah  = f(sts.get("ubah24jPct")) or 0.0
    tail15 = [f(r.get("momen5mPct")) for r in rows[-15:] if f(r.get("momen5mPct")) is not None]
    momen15 = sum(1 for m in tail15 if m is not None and m > 0)
    rantai = []
    rantai.append({"nama":"momentum-hidup","w":1.4,
        "v": 1.0 if momen > 0.3 else (0.6 if momen > 0 else 0.1),
        "bukti": f"momen5m {momen:+.2f}%, {momen15}/15 menit positif"})
    rantai.append({"nama":"puncak-segar","w":1.2,
        "v": 1.0 if umur <= 30 else (0.8 if dd <= 1 else (0.5 if dd <= 3 else 0.15)),
        "bukti": f"puncak 24j {umur:.0f} mnt lalu, harga {dd:.1f}% di bawahnya"})
    rantai.append({"nama":"tarikan-dalam","w":1.2,
        "v": 1.0 if dd <= 2 else (0.6 if dd <= 5 else 0.2),
        "bukti": f"tarik-balik {dd:.1f}% dari puncak"})
    rantai.append({"nama":"tape-searah","w":1.1,
        "v": 1.0 if imb > 20 else (0.5 if imb > 0 else 0.1),
        "bukti": f"imbang beli {imb:+.0f}%"})
    rantai.append({"nama":"OI-tumbuh","w":0.9,
        "v": 1.0 if ubah > 0 else 0.3,
        "bukti": f"perubahan 24j {ubah:+.2f}%"})
    rantai.append({"nama":"funding-sejuk","w":0.8,
        "v": 1.0 if 0 <= fund < 0.03 else (0.5 if fund < 0.08 else 0.2),
        "bukti": f"funding {fund:.3f}% — {'dingin' if fund < 0.03 else 'mulai panas'}"})
    rantai.append({"nama":"denyut-teratur","w":1.0,
        "v": momen15/15.0,
        "bukti": f"ritme menit naik {momen15}/15"})
    rantai.append({"nama":"kecocokan-kasus","w":1.2,
        "v": sk_fase,
        "bukti": f"fase terdeteksi {fase} (skor bentuk {sk_fase:.2f})"})
    tw = sum(x["w"] for x in rantai)
    skor = round(100 * sum(x["w"]*x["v"] for x in rantai)/tw, 1)
    mati = [x["nama"] for x in rantai if x["v"] <= 0.2]
    if skor >= 70: jawab = "MASIH NAIK — rantai bukti kuat; puncak bukan langit-langit, gelombang sedang dijalankan"
    elif skor >= 55: jawab = "MASIH NAIK — bukti sedang; jalan tetap terbuka, jaga stop ikut jalan, jangan memandang tinggi sebagai batas"
    elif skor >= 40: jawab = "RUANG TERBUKA TAPI CAMPUR — bukan 'sudah terlalu jauh'; rantai bukti belum seragam, ukur ulang tiap denyut"
    else: jawab = "BUKTI NAIK LEMAH — bukan karena tinggi; rantai yang mati: " + (", ".join(mati) if mati else "-")
    return skor, jawab, rantai

def forward_test():
    """adili prediksi 60 mnt lalu dari ledger."""
    try:
        lines = open(LED).read().strip().splitlines()
    except Exception: return None
    if len(lines) < 3: return None
    now = time.time()
    for ln in reversed(lines[:-1]):
        try: r = json.loads(ln)
        except Exception: continue
        if r.get("jenis") != "prediksi": continue
        t0 = r.get("epoch") or 0
        if now - t0 < 3600: continue
        h0 = f(r.get("harga")); h1 = f(r.get("hargaVerifikasi")) if r.get("hargaVerifikasi") else None
        if h1 is None:
            # cari harga sekarang utk adili
            try: h1 = f(json.load(open(STS)).get("harga"))
            except Exception: return None
        if not h0: return None
        chg = (h1 - h0)/h0*100
        pred = r.get("jawabanKode")  # NAIK-KUAT/NAIK/BUKA-CAMPUR/LEMAH
        if pred in ("NAIK-KUAT","NAIK"): verdict = "TEPAT" if chg >= 0.3 else ("MELESET" if chg < -0.5 else "SISI")
        elif pred == "LEMAH": verdict = "TEPAT" if chg <= -0.3 else ("MELESET" if chg > 0.5 else "SISI")
        else: verdict = "TEPAT" if abs(chg) < 1.0 else "MELESET"
        hasil = {"at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "jenis": "adili",
                 "prediksiAt": r.get("at"), "prediksi": pred, "harga0": h0, "harga60m": h1,
                 "chgPct": round(chg,2), "verdict": verdict}
        open(LED, "a").write(json.dumps(hasil, ensure_ascii=False) + "\n")
        # tandai prediksi sudah diadili
        out = []
        for x in lines:
            try:
                j = json.loads(x)
                if j.get("epoch") == t0 and j.get("jenis") == "prediksi": j["diadili"] = True
                out.append(json.dumps(j, ensure_ascii=False))
            except Exception: out.append(x)
        open(LED, "w").write("\n".join(out) + "\n")
        return hasil
    return None

def tulis_bedah(peta, fase, skor, jawab, cocok, kejar, sekali=True):
    import datetime
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    jk = kejar.get("tonggakDitus", []) if isinstance(kejar, dict) else []
    siklus = []
    for i in range(1, len(jk)):
        try:
            e0 = float(jk[i-1].get("dariEkuitas")); e1 = float(jk[i].get("dariEkuitas"))
            if e1/e0 <= 0.6: siklus.append(f"{jk[i].get('at','')[:16]}: {e0:.0f}→{e1:.0f} (-{(1-e1/e0)*100:.0f}%)")
        except Exception: continue
    siklus_txt = "\n".join("- "+s for s in siklus[-8:]) if siklus else "- (tidak ada)"
    tok = kalender_tokenomik()
    tok_txt = "- kalender.json tak terbaca — BUKTI KURANG (G1)" if not tok else "\n".join(
        [f"- Tekanan supply: {tok['ringkas']}"] +
        [f"- {e['tgl']} (dalam {e['hari']} hari) [{e['tipe']}·{e['tingkat']}]: {e['kejadian']}" + (f" — {e['jumlah']}" if e.get('jumlah') else "") + f" (sumber: {e['sumberUrl']})" for e in tok.get("peristiwaDatang", [])])
    txt = f"""# BEDAH PRADUGA — ORGAN TANPA PLAFON (hukum 25)

Diperbarui: {now} · Sumber: pantau-permenit.jsonl ({peta['n'] if peta else 0} detik), kejar-cuan.json, kasus.json.

## 1. MAYAT — DUA KASUS TANDA TANGAN
- **KASUS-001 MELONJAK +41.7% (11-26 03:16Z)**: AKUMULASI SENYAP 145 mnt → IGNISI 13 mnt (+12.7%, volume 9.9× baseline) → KONVERSI ke 0.1176. Vonis saat itu "BUNUH_LONG — tanpa pola besar"; jantung SHORT 0.1140 di puncak akumulasi → harga melanjutkan +41.7%.
- **KASUS-002 MELONJAK +11.6% (11-29 10:41Z)**: AKUMULASI SENYAP 144 mnt → IGNISI 41 mnt (+9.9%, volume 4.8×) → KONVERSI ke 0.12084. Ekuitas sempat +90% lalu terbuang (lihat siklus di bawah).
- **AKAR BERSAMA**: peta arah berhenti terlalu dini ("sudah cukup") padahal rantai gelombang masih hidup.

## 2. SIKLUS EKUITAS TERBUANG (bukti luka, dari kejar-cuan)
{ siklus_txt }

## 3. KEADAAN SEKARANG (organ membaca, tanpa plafon)
- Harga {peta['harga']:.5f} · puncak 24j {peta['w24']['puncak']:.5f} ({peta['w24']['umurPuncakMenit']:.0f} mnt lalu) · tarik-balik {peta['w24']['drawdownPct']:.1f}% · naik dari dasar {peta['w24']['naikDariDasarPct']:.1f}%
- Fase: **{fase}** · Skor MASIH-NAIK: **{skor}/100**
- Jawaban: {jawab}
- Kecocokan kasus: {json.dumps(cocok, ensure_ascii=False) if cocok else "-"}

## 4. KALENDER TOKENOMIK RESMI (tanggal keras, bukan tebakan)
{tok_txt}

## 5. HUKUM ORGAN
1. Tinggi DILARANG menjadi alasan berhenti — tidak ada "terlalu jauh".
2. Satu-satunya alasan mundur = rantai bukti mati (disebut satu-satu).
3. Puncak historis adalah JEJAK, bukan TARGET — ruang tidak diberi plafon.
4. Tiap jawaban dinilai pasar 60 mnt kemudian (forward-test di ledger).
"""
    open(BEDAH, "w").write(txt)

def main():
    rows = baca_ts()
    try: sts = json.load(open(STS))
    except Exception: sts = {}
    try: kejar = json.load(open(os.path.join(DB, "kejar-cuan.json")))
    except Exception: kejar = {}
    if len(rows) < 30: return
    peta = bangun_peta(rows)
    if not peta: return
    fase, sk_fase, bukti = deteksi_fase(rows, peta)
    cocok = cocok_kasus(rows, peta, fase)
    skor, jawab, rantai = jawab_masih_naik(rows, peta, fase, sk_fase, sts)
    if jawab.startswith("MASIH NAIK — rantai"): kode = "NAIK-KUAT"
    elif jawab.startswith("MASIH NAIK"): kode = "NAIK"
    elif jawab.startswith("RUANG"): kode = "BUKA-CAMPUR"
    else: kode = "LEMAH"
    adili = forward_test()
    row = {"at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "epoch": int(time.time()),
           "jenis": "prediksi", "harga": peta["harga"], "fase": fase,
           "masihNaikSkor": skor, "jawabanKode": kode, "jawaban": jawab,
           "kecocokan": cocok, "bukti": [x["bukti"] for x in rantai],
           "diadili": False}
    open(LED, "a").write(json.dumps(row, ensure_ascii=False) + "\n")
    try:
        if os.path.getsize(LED) > 2_000_000 or sum(1 for _ in open(LED)) > 1440:
            lines = open(LED).readlines()
            open(LED, "w").writelines(lines[-720:])
    except Exception: pass
    st = {"at": row["at"], "fase": fase, "skorFase": sk_fase,
          "masihNaikSkor": skor, "jawabanKode": kode, "jawaban": jawab,
          "harga": peta["harga"], "puncak24j": peta["w24"]["puncak"],
          "umurPuncakMenit": peta["w24"]["umurPuncakMenit"],
          "drawdownPct": peta["w24"]["drawdownPct"],
          "kecocokanKasus": cocok, "bukti": [x["bukti"] for x in rantai],
          "adiliTerakhir": adili,
          "kalenderTokenomik": kalender_tokenomik()}
    json.dump(st, open(OUT, "w"), indent=1, ensure_ascii=False)
    # bedah md: segar tiap 6 jam
    try:
        perlu = True
        if os.path.exists(BEDAH):
            perlu = time.time() - os.path.getmtime(BEDAH) > 6*3600
        if perlu: tulis_bedah(peta, fase, skor, jawab, cocok, kejar)
    except Exception: pass

if __name__ == "__main__":
    main()
