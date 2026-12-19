#!/usr/bin/env python3
# patch-otak-versi-v310.py — naikkan OTAK_VERSI V309-ELSA → V310-ELSA
# (radar-roso-v1 · RADAR ROSO FAKE LIQUIDATION AGENDA, hukum 36) dengan
# pola byte-patch aman: marker unik + md5 sebelum/sesudah + tulis atomik.
import hashlib, os, tempfile

FP = '/home/z/my-project/src/lib/elsa/arena.ts'
raw = open(FP, 'rb').read()
md5_awal = hashlib.md5(raw).hexdigest()

LAMA = "OTAK_VERSI = 'V309-ELSA \u00b7 automata-v1 (AUTOMATA REPAIR".encode('utf-8')
BARU = ("OTAK_VERSI = 'V310-ELSA \u00b7 radar-roso-v1 (RADAR ROSO \u2014 mata yang melihat AKSI bukan harga: "
        "tesis FAKE LIQUIDATION AGENDA \u2014 short yang dipasang memang sengaja untuk terliquidasi, likuidasi "
        "adalah bahan bakar pemanjangan harga, korban likuidasi adalah bukti agenda bukan cerita kalah-menang \u00b7 "
        "formula terbuka AGENDA = 0.25\u00b7BBT + 0.25\u00b7TTM + 0.20\u00b7SPW + 0.15\u00b7EXS + 0.10\u00b7FRV + 0.05\u00b7SRC \u00b7 "
        "detektor korban: sweep atas ditelan \u22643 jam tanah dipertahankan + panen bawah dikembalikan \u226560% \u00b7 "
        "dompet serok TAHAN-SAAT-NAIK & AKUMULASI-DIAM dari dompet-hold on-chain \u00b7 absorpsi gudang: volume besar "
        "tak menggeser harga \u00b7 katup funding: LSR skew + funding negatif = bait dipasang \u00b7 sumber langka jalur "
        "terang & gelap: blogspot perintah buyoka, DexScreener rantai Base, RPC vesting langsung rantai, Bybit linear \u00b7 "
        "tangga anti-mati venue\u2192cache miner anti-dob\u2192snapshot disk \u00b7 pemicu hidup: candle terakhir menelan short "
        "& tanah bertahan \u00b7 organ murni radar-roso.ts \u00b7 api/elsa/radar-roso \u00b7 tab RADAR ROSO \u00b7 hukum 36) "
        "\u00b7 automata-v1 (AUTOMATA REPAIR").encode('utf-8')

if raw.count(LAMA) == 0 and b"V310-ELSA" in raw:
    print("sudah terpatch — OTAK_VERSI V310 (radar-roso-v1, hukum 36) aktif; tidak ada aksi")
    raise SystemExit(0)
assert raw.count(LAMA) == 1, f"marker OTAK_VERSI V309 tidak unik: {raw.count(LAMA)}"
patched = raw.replace(LAMA, BARU)

dirn = os.path.dirname(FP)
fd, tmp = tempfile.mkstemp(dir=dirn, suffix='.tmp')
with os.fdopen(fd, 'wb') as f:
    f.write(patched)
os.replace(tmp, FP)

recheck = open(FP, 'rb').read()
lama_penuh = "OTAK_VERSI = 'V309-ELSA \u00b7 automata-v1".encode('utf-8')
assert b"V310-ELSA" in recheck and BARU in recheck and lama_penuh not in recheck, "verifikasi gagal"
print("md5 awal :", md5_awal)
print("md5 akhir:", hashlib.md5(recheck).hexdigest())
print("OK — OTAK_VERSI V309 → V310 (radar-roso-v1, hukum 36)")
