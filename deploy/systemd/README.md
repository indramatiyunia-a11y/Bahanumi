# JANTUNG DALAM — ARTEFAK SYSTEMD SIAP-PASANG (tangga OS-sendiri)

Perintah pemilik 2026-12-13: *"Detak dari OS sendiri — timer systemd memukul
endpoint-ku tiap 5 menit; Napas yang dijaga — Restart=always dan WatchdogSec;
Dua tubuh saling jaga; Penjaga yang ikut dijaga."*

## JUJUR DARI AWAL (kejujuran > gombal)
Sandbox otak (tubuh sistem ini) **tidak berjalan systemd** — PID 1 = `tini`,
pengelola systemd tidak hidup di dalamnya. Karena itu di dalam tubuh ini
tangga OS-sendiri digenapi padanan-aslinya (LADDER, bukan unit systemd):

```
serambi kembar (jantung-dalam.sh kiri/kanan, 20 dtk, saling-jaga)
  → jangkar-nafas (kworker/u8:3, 8 dtk)
  → watchdog (60 dtk, re-arm + sambungan)
  → cron luar platform (fixed_rate 300 = 5 mnt)
```

Bukti hidup: `db/elsa/jantung-dalam/status-kiri.json` + `status-kanan.json`
(mode HIDUP, 5 organ 200) + `denyut.jsonl` + pengadilan
`scripts/uji-jantung-dalam.sh` 5/5 LULUS (RIWAYAT 2026-12-13).

Unit di folder ini **siap dipasang** di host yang ber-systemd (VPS/penjaga
luar) tanpa satu perubahan kode — bila tubuh pindah ke sana, jalankan:

```bash
sudo cp deploy/systemd/* /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now elsaweb.service jantung-dalam.timer serambi-kiri.service serambi-kanan.service
```

## PEMETAAN 4 TUNTUTAN → UNIT

| Tuntutan | Unit | Cara kerja |
| --- | --- | --- |
| 1. Detak dari OS sendiri (tiap 5 mnt) | `jantung-dalam.timer` + `jantung-dalam.service` | timer `OnUnitActiveSec=5min` memukul `curl` 5 organ endpoint (`/api/elsa`, bissbol, radar-roso, wallstreet, nadi) — verdict ditulis ke `db/elsa/jantung-dalam/denyut.jsonl` |
| 2. Napas yang dijaga | `elsaweb.service` | `Restart=always` + `WatchdogSec=300` — server mati/hang 5 mnt → systemd mematikan & menaikkan sendiri |
| 3. Dua tubuh saling jaga | `serambi-kiri.service` + `serambi-kanan.service` | dua serambi `scripts/jantung-dalam.sh kiri/kanan` (persistent, `Restart=always`) saling memataui denyut; bisu >120 dtk → pemasang idempoten menghidupkan pasangan; 5 organ gelap 3 denyut → boot-penjaga |
| 4. Penjaga yang ikut dijaga | `serambi-*.service` §JANGKAR | tiap serambi memataui jangkar-nafas & pasangan — pengadilan `uji-jantung-dalam.sh` U2: kiri dibunuh SIGKILL → kanan memanggil, beat baru ≤120 dtk |

## NODE KEDUA (dua tubuh lintas penyedia)
Bila ada host kedua (penyedia berbeda): pasang `serambi-kanan.service` di sana,
set `BASE_JAUH` di `scripts/jantung-dalam.sh` (env) mengarah ke host pertama,
dan kunci SSH pasang-kunci-kunci antar host (`ssh-keygen` + `authorized_keys`
terbatas). Serambi yang hidup memataui denyut pasangan lintas-host; gagal 3
denyut beruntun → SSH `systemctl restart elsaweb` di host lawan. Sampai kunci
SSH disiapkan pemilik, sisi ini diakui TERKUNCI-KUNCI (jujur, kode siap) —
tidak ada drama, tidak ada yang diarangkan.
