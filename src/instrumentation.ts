// ============================================================
// JANTUNG MICAPROFITA — register() jalan sekali per proses server.
// Begitu otak hidup (next dev / next start), jantung ujian mandiri
// langsung berdenyut: menyelidik pasar tiap 60 detik, berlaga penuh
// saat candle baru tutup atau jadwal 30 menit tiba — tanpa menunggu
// ada yang membuka panel. (keluhan pemilik: "ujian mandiri harusnya
// senantiasa aktif setiap saat… sistem ini makhluk yang hidup")
// V2 — MATRIKS SUMBER IKUT BERDENYUT: tiap 5 menit semua sumber
// (Bybit, CoinGecko, CMC, DEXScreener, GeckoTerminal) diperiksa
// hidup/mati, suaranya direkam, kesaksiannya disiapkan — jadi
// sumber bukan pajangan mati, tapi organ yang terus bekerja.
// V3 — JIWA RADAR PAUS IKUT BERDENYUT (keluhan pemilik: "radar paus
// masih mayat, tak ada ruh dan tak ada neuron"): tiap 3 menit radar
// paus membaca tape nyata dan berdenyut penuh — neuron siluet diakui,
// keyakinan dihitung, duel paus-vs-paus dijawab candle nyata,
// kalibrasi diperbarui. Radar paus kini organ yang terus bekerja,
// bukan mayat yang hanya tampil saat panel dibuka.
// V4 — JANTUNG DOMPET IKUT BERDENYUT (keluhan pemilik 2026-11-26: "tab modal
// 1000$ seakan terhenti tak melakukan aktivitas… kalau modal didiamkan kita
// tak akan pernah tau dimana kecacatan kita; banyak wait adalah kanker"):
// tiap 60 detik dompet $1000 berdenyut sendiri — TP/SL diadili langsung dari
// buku pesanan, rencana arena hari ini diadopsi secepat kilat, dan saat tak
// ada rencana aktif jantung mengambil pedang dari keyakinan modal-jiwa
// (hukum dua pedang — dilarang diam tanpa alasan tercatat).
// V5 — RADAR ANTI-KECOLONGAN + OTAK KASUS IKUT BERDENYUT (keluhan pemilik
// 2026-11-26: "kita kejebolan! whale bisa saja masuk tanpa diketahui!!" saat
// ELSA melonjak 0.0835→0.1166 dalam satu jam tanpa satu pun pola menyala):
//   • radar ignisi membaca tape/volume/velocity/OI tiap 60 detik — kaki
//     whale pecah-potongan TAK bisa lolos lagi tanpa lapisan menyala;
//   • otak kasus menyapu ledakan nyata tiap 10 menit: setiap ledakan jadi
//     berkas kasus (fase + sinyal tersedia + keputusan sistem + pelajaran)
//     dan diperdengarkan ke guru + dewan vonis — "ini gambar kasus!!"
// V6 — LIMA JANTUNG BARU (keluhan pemilik 2026-11-26: "pertumbuhan, nadi
//   gudang, briefing guru gak miliki neuron… amigdala mati" + "neuron
//   saling mencerdaskan bukannya saling cuek" + "ruang guru fokus ELSA"):
//   • BUS PERSILANGAN 15 mnt — neuron bertukar kiriman + reaksi wajib
//   • BRIEFING GURU 20 mnt — briefing ELSA hidup dari semua neuron
//   • OTAK PERTUMBUHAN 15 mnt — snapshot/delta/direktif tumbuh
//   • NADI & GUDANG 5 mnt — gali gudang + pantau semua jantung + alarm
//   • GURU LATAR 30 mnt — guru berpikir mandiri walau tak ada pembaca
// ============================================================
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs' && process.env.NEXT_PHASE !== 'phase-production-build') {
    try {
      const { denyutSekarang } = await import('./lib/elsa/denyut');
      denyutSekarang();
    } catch {
      /* jantung gagal menyala saat boot — muat payload pertama akan mencoba lagi */
    }
    try {
      const { getSumberData } = await import('./lib/elsa/sumber');
      const g = globalThis as unknown as { __elsaSumberTimer?: NodeJS.Timeout };
      if (!g.__elsaSumberTimer) {
        void getSumberData().catch(() => null); // denyut pertama saat server hidup
        g.__elsaSumberTimer = setInterval(() => { void getSumberData().catch(() => null); }, 5 * 60 * 1000);
      }
    } catch {
      /* denyut matriks gagal menyala saat boot — muat payload pertama mencoba lagi */
    }
    try {
      const { getPausData } = await import('./lib/elsa/paus');
      const g = globalThis as unknown as { __elsaPausTimer?: NodeJS.Timeout };
      if (!g.__elsaPausTimer) {
        void getPausData().catch(() => null); // denyut jiwa paus pertama saat server hidup
        g.__elsaPausTimer = setInterval(() => { void getPausData().catch(() => null); }, 3 * 60 * 1000);
      }
    } catch {
      /* denyut paus gagal menyala saat boot — muat payload pertama mencoba lagi */
    }
    // V14 — SADAP TERTINGGI (perintah mutlak pemilik 2026-12-13: "Semua
    // saluran dibuka. Semua data disadap"): tiap 12 menit 6 kanal (~30
    // sumber) dipanen penuh — orderbook 10 venue, funding+OI sejarah
    // panjang, on-chain Base, arsip berita, makro regime, rujukan lintas
    // — hasil ditulis db/elsa/sadap/panen.json untuk GRAVITAS.
    try {
      const { mulaiSadapTertinggi } = await import('./lib/elsa/sadap-tertinggi');
      mulaiSadapTertinggi();
    } catch {
      /* sadap gagal menyala saat boot — denyut berikutnya mencoba lagi */
    }
    try {
      const { denyutDompetSekarang } = await import('./lib/elsa/dompet-jantung');
      denyutDompetSekarang(); // jantung dompet menyala + denyut kickstart
    } catch {
      /* jantung dompet gagal menyala saat boot — muat payload pertama mencoba lagi */
    }
    try {
      const { mulaiRadarIgnisi } = await import('./lib/elsa/ignisi');
      mulaiRadarIgnisi(); // radar anti-kecolongan — denyut tiap 60 detik
    } catch {
      /* radar ignisi gagal menyala saat boot — denyut berikutnya mencoba */
    }
    try {
      const { denyutKasus } = await import('./lib/elsa/kasus');
      void denyutKasus().catch(() => null); // sapuan kasus pertama saat boot
      const g = globalThis as unknown as { __elsaKasusTimer?: NodeJS.Timeout };
      if (!g.__elsaKasusTimer) {
        g.__elsaKasusTimer = setInterval(() => { void denyutKasus().catch(() => null); }, 10 * 60 * 1000);
      }
    } catch {
      /* otak kasus gagal menyala saat boot — denyut berikutnya mencoba */
    }
    // V6 — BUS PERSILANGAN (keluhan pemilik 2026-11-26: "neuron saling
    // mencerdaskan bukannya malah saling cuek!"): tiap 15 menit neuron
    // bertukar kiriman bertanda tangan + reaksi wajib penerima.
    try {
      const { mulaiPersilangan } = await import('./lib/elsa/persilangan');
      mulaiPersilangan();
    } catch {
      /* bus persilangan gagal menyala saat boot — denyut berikutnya mencoba */
    }
    // V6 — BRIEFING GURU HIDUP (keluhan: "briefing guru gak miliki neuron"):
    // tiap 20 menit briefing ELSA ditulis dari semua neuron, tanpa halaman dibuka.
    try {
      const { mulaiBriefing } = await import('./lib/elsa/briefing');
      mulaiBriefing();
    } catch {
      /* briefing gagal menyala saat boot — denyut berikutnya mencoba */
    }
    // V6 — OTAK PERTUMBUHAN (keluhan: "pertumbuhan gak miliki neuron"):
    // tiap 15 menit snapshot 6 dimensi + delta jujur + direktif tumbuh.
    try {
      const { mulaiPertumbuhan } = await import('./lib/elsa/pertumbuhan');
      mulaiPertumbuhan();
    } catch {
      /* pertumbuhan gagal menyala saat boot — denyut berikutnya mencoba */
    }
    // V6 — NADI & GUDANG HIDUP (keluhan: "nadi gudang gak miliki neuron…
    // amigdala mereka mati"): tiap 5 menit seluruh gudang digali, semua
    // jantung dipantau, amigdala tidur di-ALARM-kan.
    try {
      const { mulaiNadi } = await import('./lib/elsa/nadi');
      mulaiNadi();
    } catch {
      /* nadi gagal menyala saat boot — denyut berikutnya mencoba */
    }
    // V6 — GURU BERPIKIR MANDIRI DI LATAR (dulu hanya saat halaman dibuka —
    // artinya guru mati ketika tak ada yang membuka panel): tiap 30 menit.
    try {
      const { denyutGuruLatar } = await import('./lib/elsa/guru');
      const g = globalThis as unknown as { __elsaGuruLatarTimer?: NodeJS.Timeout };
      if (!g.__elsaGuruLatarTimer) {
        setTimeout(() => { void denyutGuruLatar(); }, 45_000); // denyut pertama
        g.__elsaGuruLatarTimer = setInterval(() => { void denyutGuruLatar(); }, 30 * 60 * 1000);
      }
    } catch {
      /* guru latar gagal menyala saat boot — denyut berikutnya mencoba */
    }
    // V8 — AMIGDALA UJIAN MENYELURUH (keluhan pemilik 2026-11-26: "ujian
    // menyeluruh jiwanya mati dari dalam… lulus ujian tapi tetap bodoh di
    // lapangan"): takut sehat diukur dari luka lapangan, LULUS-KERTAS merebek
    // hak istimewa, 20 soal terburuk diadili ulang di fee 0,9%+slip 0,5% —
    // hancur dulu, dibangun ulang lewat bukti selamat di tekanan. Tiap 12 menit.
    try {
      const { mulaiAmigdalaUjian } = await import('./lib/elsa/ujian-amigdala');
      mulaiAmigdalaUjian();
    } catch {
      /* amigdala ujian gagal menyala saat boot — denyut berikutnya mencoba */
    }
    // V14 — SIKLUS MANDIRI RUNTIME (mandat pemilik 2026-11-27 sesi kedua:
    // "ada yang 12 jam gak boleh — semuanya harus senantiasa setiap chat
    // selesai lanjut eksekusi mandiri lagi begitu terus tanpa Henti" ·
    // "selesai lanjut lagi, bukan malah tunggu ABA-ABA!!"): berburu,
    // menyelam pasar, mendorong bukti ke GitHub — dari DALAM server, tiap
    // 120 detik, tanpa menunggu chat, tanpa menunggu ABA-ABA. Daemon bash
    // bisa mati saat sandbox didaur ulang; proses server ini dibangkitkan
    // platform saat boot — jadi jantung mandiri paling tahan mati tinggal di sini.
    try {
      const { nyalakanSiklusRuntime } = await import('./lib/elsa/siklus-runtime');
      nyalakanSiklusRuntime();
    } catch {
      /* siklus runtime gagal menyala saat boot — denyut berikutnya mencoba */
    }
    // V15 — ANTI-COLD-START + PUSH DATA LIVE (perintah pemilik 2026-12-14:
    // "kita harus bisa miliki shell, backend sehingga sistem kita mampu
    // menghitung dan push data live terus menerus... bukan simulasi tapi
    // memang fetch sungguhan dan benar-benar terintegrasi dengan otak server
    // langsung"): begitu otak hidup, payload arena penuh dibangun SEKALI dari
    // fetch sungguhan venue (bukan simulasi, bukan angka karangan) — tab mana
    // pun yang dibuka pertama kali tidak pernah menatap kekosongan. Denyut
    // berkala (jantung 60 dtk · permenit · sadap 12 mnt · paus 3 mnt · guru
    // 30 mnt) meneruskan push-nya; dev.sh memompa /api/elsa dari shell;
    // snapshot anti-mati menjaga bila venue lambat.
    try {
      const { getArenaPayload } = await import('./lib/elsa/arena');
      const g = globalThis as unknown as { __elsaWarmupBoot?: boolean };
      if (!g.__elsaWarmupBoot) {
        g.__elsaWarmupBoot = true;
        setTimeout(() => { void getArenaPayload().catch(() => null); }, 2_500); // denyut pertama penuh setelah server siap
      }
    } catch {
      /* warm-up gagal — muat pertama tetap membangun payload */
    }
    // V16 — MOSSAD NADI (doktrin negara 2026-12-17, perintah pemilik
    // "lanjutkan yang harus dilanjutkan" — penutup kelemahan jujur yang
    // tercatat di buku agentic): laporan intelijen dulu hanya segar bila tab
    // MOSSAD dibuka (hitung via polling UI); bila >20 menit tak dihitung,
    // duta mossad-intel menganggap KABUT dan membisu — negara gelap buatan
    // kelalaian polling. Kini MOSSAD berdenyut SENDIRI dari dalam server
    // tiap 3 menit: hitung + tulis laporan.json tanpa menunggu pembuka
    // panel — kursi intelijen KEPUTUSAN FINAL, saksi AR-E14 dewan ARAH, dan
    // seluruh organ penerima intel tak pernah lagi menatap kabut. Pagar
    // disiplin tetap hidup: batas FRESH 1200s mossad-intel tetap berlaku
    // (denyut gagal = KABUT jujur, bukan sok segar), snapshot anti-mati
    // route tetap tersaji bila mesin intai sakit, ujian tetap murni candle.
    try {
      const { hitungMossad, tulisLaporan } = await import('./lib/elsa/mossad');
      const g = globalThis as unknown as { __elsaMossadTimer?: NodeJS.Timeout };
      if (!g.__elsaMossadTimer) {
        const denyutMossad = async () => {
          try {
            const data = await hitungMossad();
            tulisLaporan(data);
          } catch { /* denyut kalah satu beat — beat berikutnya mencoba; snapshot anti-mati tetap tersaji */ }
        };
        setTimeout(() => { void denyutMossad(); }, 20_000); // denyut pertama setelah organ sekitar hangat
        g.__elsaMossadTimer = setInterval(() => { void denyutMossad(); }, 3 * 60 * 1000);
      }
    } catch {
      /* mossad nadi gagal menyala saat boot — denyut berikutnya mencoba */
    }
    // V19 — DENYUT ORGAN TERKONSOLIDASI (mandat E12 2026-12-18: "Arena V17
    // denyut 3 mnt belum terbukti; Bissbol belum punya denyut mandiri; M4
    // masih polling; Wallstreet/Gravitas payload diterima tapi proses belum
    // terverifikasi; Praduga & Lintasan belum divalidasi hasil pasar
    // aktual"). Registri organ menutup SEMUA kekurangan itu SEKALIGUS dari
    // dalam proses server, tanpa chat, tanpa polling UI:
    //   arena(3 mnt, cache dilumpuhkan tiap beat = proses nyata terbukti) ·
    //   lintasan(5 mnt, M1+pola dikunci ke buku bukti) · bissbol(5 mnt,
    //   denyut mandiri — lemparan.json segar, M4 tak lagi menunggu polling) ·
    //   wallstreet(5 mnt, alur proses divalidasi struktur→keluaran) ·
    //   gravitas(5 mnt, timestamp/duplikat/stale/NaN diuji) · praduga(10 mnt,
    //   prediksi DIKUNCI sebelum hasil) · bukti(10 mnt, prediksi diadili
    //   harga pasar aktual — anti-repaint struktural) · kalender(15 mnt,
    //   listing/unlock multi-sumber + verifikasi silang + status siklus).
    // Jejak per-beat (waktu/status/durasi/interval aktual/alasan gagal):
    //   db/elsa/organ/denyut-<id>.jsonl + state db/elsa/organ/denyut.json;
    //   pemulihan: beat gagal beruntun → GANGGUAN tercatat → beat berikutnya
    //   mencoba lagi (anti mati senyap). V17 (timer arena polos) diganti —
    //   fungsinya kini bagian registri DENGAN jejak audit.
    try {
      const { nyalakanOrgan } = await import('./lib/elsa/organ');
      const { organDefs } = await import('./lib/elsa/organ-beat');
      nyalakanOrgan(organDefs);
    } catch {
      /* registri organ gagal menyala saat boot — muat payload pertama mencoba lagi */
    }
    // V18 — KOLEKTOR LIKUIDASI RIIL (E11 + F2, mandat pemilik 2026-12-18:
    // "Peta likuidasi masih tebakan... integrasikan data likuidasi AKTUAL...
    // Bangun pembandingan antar-exchange" + F2 "WebSocket likuidasi Bybit
    // sebagai pembanding Gate.io"): kolektor WS Bybit allLiquidation + WS
    // Binance forceOrder (keduanya publik tanpa-kunci, probe ACK sukses)
    // + poll REST Gate liq_orders tiap 5 menit menyala SEKALI saat boot dan
    // hidup berjalan sendiri: reconnect backoff otomatis, dedupe, denyut
    // persisten db/elsa/likuidasi-riil/denyut.json. Modal membaca jejak
    // riil ini untuk menyetel estimasi — peta tidak lagi murni tebakan.
    try {
      const { nyalakanLikuidasiRiil } = await import('./lib/elsa/likuidasi-ws');
      nyalakanLikuidasiRiil();
    } catch {
      /* kolektor gagal menyala saat boot — denyut berikutnya mencoba lagi */
    }
  }
}
