#!/usr/bin/env python3
# ============================================================
# MICAPROFITA-ELSA · mandiri-agentic.py — MESIN MANDIRI ARTIFICIAL AGENTIC
# (amanat pemilik 2026-11-28: "Tingkatkan skill setiap waktu, dan pemahaman
#  pasar, MANDIRI ARTIFICIAL AGENTIC")
#
# Otak MENILAI DIRINYA SENDIRI dari datanya, tanpa kuota, tanpa suara:
#   1. baca sejarah pantau-permenit.jsonl (maks 1440 menit terakhir)
#   2. uji-maju (forward test) 5 menit untuk SETIAP jenis pelajaran yang
#      pernah dicatat skill-naik.jsonl: flip momentum, tape berat jual/beli,
#      funding panas, jam terbaik/terburuk pasar
#   3. rumus yang terbukti → dipertahankan & diperkuat; pelajaran tanpa bukti
#      → ditandai LEMAH (dilarang dihafal buta)
#   4. tulis db/elsa/mandiri/mandiri-agentic.json (keadaan resmi) + sejarah
#      mandiri-agentic.jsonl (1 baris per evaluasi, rotasi 720 baris)
#
# Dipanggil scripts/watchdog.sh tiap ±12 detak (per jam). SENYAP: keluaran
# diarahkan ke /tmp/elsa-agentic.out — dilarang mengganggu verdict WD-VERDIK.
# ============================================================
import json, os, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PERMENIT = os.path.join(ROOT, "db/elsa/mandiri/pantau-permenit.jsonl")
SKILL = os.path.join(ROOT, "db/elsa/mandiri/skill-naik.jsonl")
OUT_JSON = os.path.join(ROOT, "db/elsa/mandiri/mandiri-agentic.json")
OUT_JSONL = os.path.join(ROOT, "db/elsa/mandiri/mandiri-agentic.jsonl")

def baca_jsonl(path, maks):
    baris = []
    if not os.path.exists(path):
        return baris
    with open(path) as f:
        for l in f:
            l = l.strip()
            if not l:
                continue
            try:
                baris.append(json.loads(l))
            except Exception:
                continue
    return baris[-maks:]

def rata(v):
    return round(sum(v) / len(v), 4) if v else None

def uji_maju(data):
    # forward5[i] = perubahan harga % dari menit i ke i+5
    fwd = {}
    n = len(data)
    for i in range(n):
        try:
            h0 = float(data[i]["harga"]); h5 = float(data[i + 5]["harga"])
            if h0 > 0:
                fwd[i] = (h5 / h0 - 1.0) * 100.0
        except Exception:
            continue
    return fwd

def kelompok(data, fwd, syarat):
    idx = [i for i, d in enumerate(data) if syarat(d)]
    val = [fwd[i] for i in idx if i in fwd]
    return {"kejadian": len(idx), "teruji": len(val), "rata_maju5m": rata(val)}

def main():
    data = baca_jsonl(PERMENIT, 1440)
    if len(data) < 20:
        raise SystemExit  # data belum cukup — diam, coba detak berikutnya
    fwd = uji_maju(data)

    f_mom = lambda d: d.get("momen5mPct")
    fl_up = kelompok(data, fwd, lambda d: isinstance(f_mom(d), (int, float)) and f_mom(d) >= 0)
    fl_dn = kelompok(data, fwd, lambda d: isinstance(f_mom(d), (int, float)) and f_mom(d) < 0)
    tape_jual = kelompok(data, fwd, lambda d: isinstance(d.get("imbBeliPct"), (int, float)) and d["imbBeliPct"] <= -60)
    tape_beli = kelompok(data, fwd, lambda d: isinstance(d.get("imbBeliPct"), (int, float)) and d["imbBeliPct"] >= 60)
    funding_panas = kelompok(data, fwd, lambda d: isinstance(d.get("fundingPct"), (int, float)) and d["fundingPct"] >= 0.02)

    # jam terbaik/terburuk (pemahaman pasar waktu)
    per_jam = {}
    for i, d in enumerate(data):
        if i not in fwd:
            continue
        try:
            jam = int(str(d.get("at", ""))[11:13])
        except Exception:
            continue
        per_jam.setdefault(jam, []).append(fwd[i])
    jam_stat = [{"jam": f"{j:02d}", "n": len(v), "rata_maju5m": rata(v)} for j, v in sorted(per_jam.items()) if len(v) >= 5]
    jam_urut = [x for x in sorted(jam_stat, key=lambda x: (x["rata_maju5m"] if x["rata_maju5m"] is not None else -99))]
    jam_terburuk = jam_urut[:1] if jam_urut else []
    jam_terbaik = jam_urut[-1:] if jam_urut else []

    # volatilitas: ayunan PnL antar menit berurutan
    ayun = 0; total = 0
    for a, b in zip(data, data[1:]):
        try:
            d = abs(float(b["pnlUsd"]) - float(a["pnlUsd"])); total += 1
            if d > 5: ayun += 1
        except Exception:
            continue

    def putusan(k, arah_harap):
        # arah_harap: +1 = harap naik, -1 = harap turun
        if not k or k["teruji"] < 5 or k["rata_maju5m"] is None:
            return "BELUM-CUKUP-BUKTI"
        ok = (k["rata_maju5m"] > 0.02) if arah_harap > 0 else (k["rata_maju5m"] < -0.02)
        return "VALID" if ok else "LEMAH"

    evaluasi = {
        "flip_momentum_naik": {**fl_up, "putusan": putusan(fl_up, +1)},
        "flip_momentum_turun": {**fl_dn, "putusan": putusan(fl_dn, -1)},
        "tape_berat_jual": {**tape_jual, "putusan": putusan(tape_jual, -1)},
        "tape_berat_beli": {**tape_beli, "putusan": putusan(tape_beli, +1)},
        "funding_panas": {**funding_panas, "putusan": putusan(funding_panas, -1)},
        "volatilitas_ayun_pnl_gt5": {"banding": total, "kejadian": ayun,
            "rasio": round(ayun / total, 3) if total else None},
        "jam_terbaik": jam_terbaik, "jam_terburuk": jam_terburuk,
    }

    rumus = []
    for nama, kunci, arah in (("momentum naik", "flip_momentum_naik", +1), ("momentum turun", "flip_momentum_turun", -1),
                              ("tape jual berat", "tape_berat_jual", -1), ("tape beli berat", "tape_berat_beli", +1)):
        k = evaluasi[kunci]
        if k["putusan"] == "VALID" and k["rata_maju5m"] is not None:
            rumus.append("%s teruji %dx: rata maju-5m %+.3f%% — pertahankan sebagai sinyal %s"
                         % (nama, k["teruji"], k["rata_maju5m"], "naik" if arah > 0 else "turun"))
    lemah = [kunci for kunci in ("flip_momentum_naik", "flip_momentum_turun",
             "tape_berat_jual", "tape_berat_beli", "funding_panas")
             if evaluasi[kunci]["putusan"] == "LEMAH"]

    skill_n = sum(1 for _ in open(SKILL)) if os.path.exists(SKILL) else 0
    detak_ke = skill_n
    hasil = {
        "at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "detakKe": detak_ke, "menitDianalisis": len(data),
        "evaluasi": evaluasi,
        "rumusTerkonfirmasi": rumus,
        "pelajaranLemah": lemah,
        "sumber": "pantau-permenit.jsonl (uji-maju 5 mnt, tanpa angka rekaan)",
    }

    tmp = OUT_JSON + ".tmp"
    with open(tmp, "w") as f:
        json.dump(hasil, f, ensure_ascii=False, indent=1)
    os.replace(tmp, OUT_JSON)
    with open(OUT_JSONL, "a") as f:
        f.write(json.dumps({"at": hasil["at"], "detakKe": detak_ke,
                            "rumus": len(rumus), "lemah": lemah}, ensure_ascii=False) + "\n")
    try:
        n = sum(1 for _ in open(OUT_JSONL))
        if n > 720:
            lines = open(OUT_JSONL).readlines()
            open(OUT_JSONL, "w").writelines(lines[-360:])
    except Exception:
        pass

if __name__ == "__main__":
    main()
