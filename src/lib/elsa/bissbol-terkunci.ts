// ============================================================
// MICAPROFITA-ELSA · HUKUM LABEL TERKUNCI (bissbol-v5, hukum 43)
// Perintah pemilik 2026-12-03:
//   "Ada satu hal lemparan final terkesan TIDAK JUJUR — saat kuamati
//    dia labeli NAIK tapi belum kena ke harga, apaningga dia sudah
//    rubah ke TURUN. Bukannya ini fenomena yang cukup bahaya?? Selayaknya
//    gak bisa DEMIKIAN kan. Harusnya dia benar-benar bisa klaim dengan
//    pasti, bukan main merubah-memainkan label — berarti label dia
//    berbah, gak professional menurutku! Ini mungkin bug atau apa —
//    coba telaah lagi lebih dalam!"
//
// TELAAH MENEMUKAN 3 AKAR LABEL BERBAH (semua dari kode + riwayat live):
//   AKAR 1 — TAMPILAN TIDAK TERKUNCI: selama bola di udara (terbuka
//     BERJALAN), tampilan LEMPARAN FINAL diambil dari SINTESIS SEGAR
//     yang dihitung ulang tiap 45 dtk. Voter berubah → label tayang
//     NAIK→TURUN padahal bola terkunci masih NAIK. INI BUG UTAMA.
//   AKAR 2 — TARGET DI LUAR JANGKAUAN: fallback target 1.35×jangkauan
//     sejam (melebihi jangkauan 60 menit) → 3 dari 6 lemparan live gugur
//     BALL "kurang tenaga" → langsung dikunci lemparan baru arah bebas →
//     dari mata pemilik = "label NAIK belum kena target sudah TURUN".
//   AKAR 3 — KONSUMEN TIPIS: kepastian 28% = massa voter nyaris seimbang,
//     arah berbalik tiap segarkan; tanpa penguncian tampilan, tiap
//     pergeseran tipis tampil sebagai "label berubah".
//
// JAWABAN V5 — SATU HUKUM, TIGA PENGUNCI:
//   ① SELAMA BOLA DI UDARA, LEMPARAN FINAL TAYANG = BOLA TERKUNCI
//     (arah/jenis/target/zona/pagar/waktu-kunci tidak pernah diubah oleh
//     re-sintesis). Sintesis segar tetap dihitung untuk PENGAWASAN dan
//     ditayangkan sebagai "PROYEKSI BOLA BERIKUTNYA — BUKAN LEMPARAN";
//     setiap simpangannya terhadap label terkunci DIHITUNG & DICATAT.
//   ② ARAH HANYA BOLEH BERGANTI LEWAT PENGADILAN BOLA: STRIKE / FOUL /
//     WILD PITCH / HOMERUN / BALL — kejadian harga nyata, bukan ganti
//     suasana hati voter. Pengadilan dari candle menit, di rekam.
//   ③ TARGET BARU WAJIB DALAM JANGKAUAN SEJAM (≤ reachH) — lemparan yang
//     targetnya mustahil dicapai 60 menit TIDAK BOLEH LAHIR, supaya BALL
//     churn (dan flip ikutannya) ditekan dari akarnya.
// Kepastian kini bola terkunci juga dihitung ulang tiap segarkan
// (kepastianKini) dengan formula v5 penuh: DUA-PILAR + KALIBRASI-REKAM.
// ============================================================
import type {
  BissbolData, BarisRekamB, MasukanBissbol,
  ZonaMarahB, JalurB, BabakB, SkenarioLawanB, KepastianRinciB, DasarB, ArahVote,
} from './bissbol';

// ---- util lokal (duplikat kecil agar tidak ada siklus import runtime) ----
const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));
const r2 = (x: number): number => Math.round(x * 100) / 100;
const r4 = (x: number): number => Math.round(x * 10000) / 10000;
const fmtH = (v: number | null | undefined): string =>
  v == null || !Number.isFinite(v) ? '—' : `$${v >= 1 ? v.toFixed(4) : v.toFixed(5)}`;
const wib = (iso: string): string => new Date(iso).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' });

export const JENIS_TEKS: Record<BissbolData['lemparan']['jenis'], string> = {
  FASTBALL: 'lurus tanpa dip panjang — momentum langsung menuju target; jangan menunggu umpan',
  CURVEBALL: 'lekuk dulu: umpan melawan arah (pemanting) SEBELUM harga ditegakkan searah lemparan — jangan ikut panik',
  SLIDER: 'geser samping dulu di tengah zona — tenaga berkumpul pelan, breakout di babak 2-3',
  SPLITTER: 'jatuh cepat lalu dipanting — panen bawah aktif; darah panik jadi bensin',
  KNUCKLEBALL: 'kacau dua sisi — bentrokan sumber tinggi; zona tetap dijawab tapi kepastian turun jujur',
};

const arahLawanDari = (ar: 'NAIK' | 'TURUN'): 'NAIK' | 'TURUN' => (ar === 'NAIK' ? 'TURUN' : 'NAIK');

// ============================================================
// PEMBANGUN PERJALANAN — dipakai sintesis segar DAN bola terkunci
// (satu sumber kebenaran untuk zona marah / jalur / babak / saat-kena,
// supaya bola terkunci dan sintesis segar tidak pernah beda logika)
// ============================================================
export function zonaMarahDari(ar: 'NAIK' | 'TURUN', pagar: number | null, harga: number | null): ZonaMarahB {
  const arahLawan = arahLawanDari(ar);
  if (harga != null && pagar != null) {
    const lebarPct = (Math.abs(pagar - harga) / harga) * 100;
    return {
      arahLawan, dari: r4(harga), ke: r4(pagar),
      lebarPct: r2(lebarPct), lebarAbs: r4(Math.abs(pagar - harga)),
      teks: `ZONA MARAH ${arahLawan} TERUKUR: perjalanan BOLEH menyusup ${arahLawan === 'NAIK' ? 'naik' : 'turun'} dari ${fmtH(harga)} hingga pagar ${fmtH(pagar)} (lebar ${lebarPct.toFixed(2)}% ≈ ${fmtH(Math.abs(pagar - harga))}) — label ${ar} TETAP SAH di dalam zona ini. Contoh pemilik: label TURUN ke $0.0090, harga $0.00945 menyusup dulu ke $0.00985 dengan pagar lebar $0.0010 = MASIH SAH — bukan kegagalan lemparan, jangan panik, jangan balik arah; baru MENEMBUS pagar = WILD PITCH (gugur)`,
    };
  }
  return {
    arahLawan, dari: null, ke: pagar, lebarPct: null, lebarAbs: null,
    teks: 'zona marah menunggu data hidup — level pagar dinyatakan di atas, tidak dikarang',
  };
}

export function jalurDari(
  ar: 'NAIK' | 'TURUN', target: number | null, pagar: number | null, lampaui: number | null,
  zona: { bawah: number | null; atas: number | null }, pagarDasar: DasarB, targetDasar: DasarB,
): JalurB {
  if (target != null && pagar != null) {
    return {
      tahap1: `TAHAP 1 — IZIN MARAH (menit 0–25): harga diperbolehkan menyusup ke zona marah ${arahLawanDari(ar)} sampai pagar ${fmtH(pagar)} — wasit TIDAK memvonis gugur selama harga di dalam zona; penyusupan ${arahLawanDari(ar) === 'NAIK' ? 'naik dulu' : 'turun dulu'} di bawah pagar = perjalanan SAH, bukan tanda lemparan salah — pemilik: "kasih label turun ternyata masih naik lagi gmn — nah ini dijawab: di bawah pagar itu masih sah"`,
      tahap2: `TAHAP 2 — PENYELESAIAN (menit 15–60): dari titik mana pun di dalam zona, tenaga lemparan meneruskan ${ar} ke target ${fmtH(target)} — STRIKE saat zona strike ${fmtH(zona.bawah)}–${fmtH(zona.atas)} tersentuh; saat kena wajib BERTINDAK CEKAT (melonjak melampaui ${fmtH(lampaui)} = HOMERUN, fatal yang sudah diperingatkan)`,
      gugur: `HANYA 2 CARA GUGUR: ① MENEMBUS pagar ${fmtH(pagar)} = WILD PITCH — klaim dibantah aksi, bola mati, lemparan baru dikunci otomatis searah skenario lawan ${arahLawanDari(ar)} ② 60 menit macet tanpa menyentuh apa pun = BALL — kurang tenaga. Di luar dua itu: SEMUA adalah perjalanan sah label ${ar} — termasuk harga yang ${ar === 'NAIK' ? 'turun dulu' : 'naik dulu'} sebelum berangkat`,
      dasar: pagarDasar === 'BUKTI' && targetDasar === 'BUKTI' ? 'BUKTI' : pagarDasar === 'ASUMSI' ? 'ASUMSI' : 'CAMPURAN',
    };
  }
  return { tahap1: 'zona menunggu data hidup — dilarang mengarang', tahap2: 'menunggu harga hidup', gugur: '—', dasar: 'ASUMSI' as DasarB };
}

export function babakDari(
  ar: 'NAIK' | 'TURUN', jenis: BissbolData['lemparan']['jenis'], targetUtama: number | null,
  pagarLawan: number | null, pagarMelampaui: number | null, zonaStrike: { bawah: number | null; atas: number | null },
  targetDasar: DasarB, harga: number | null, reachH: number, wst: MasukanBissbol['wallstreet'],
  roso: MasukanBissbol['roso'], kepastian: number,
): BabakB[] {
  const jamKritis = roso?.jamKritis ?? [];
  const jamTxt = jamKritis.length ? `${jamKritis.map((j) => `${String(j).padStart(2, '0')}:00 UTC`).join(' · ')}` : 'tidak terbaca';
  const naik = ar === 'NAIK';
  const microNaik = wst?.dindingAskAtas != null && wst.dindingAskAtas > (harga ?? 0) ? wst.dindingAskAtas : r4((harga ?? 0) * (1 + (reachH * 0.35) / 100));
  const microTurun = wst?.dindingBidBawah != null && wst.dindingBidBawah > 0 && wst.dindingBidBawah < (harga ?? 1e12) ? wst.dindingBidBawah : r4((harga ?? 0) * (1 - (reachH * 0.35) / 100));
  const menunggu: BabakB[] = [
    { babak: 1, jendela: 'menit 0–15', prediksi: 'harga kini tidak terbaca dari semua sumber — babak tak bisa diangkakan jujur; lemparan ditahan', level: null, dasar: 'ASUMSI', tandaKalah: '—' },
    { babak: 2, jendela: 'menit 15–30', prediksi: 'menunggu harga hidup — dilarang mengarang angka', level: null, dasar: 'ASUMSI', tandaKalah: '—' },
    { babak: 3, jendela: 'menit 30–60', prediksi: 'menunggu harga hidup — dilarang mengarang angka', level: null, dasar: 'ASUMSI', tandaKalah: '—' },
  ];
  if (harga == null || targetUtama == null || pagarLawan == null) return menunggu;
  const dip = naik ? r4(harga * (1 - (reachH * 0.5) / 100)) : r4(harga * (1 + (reachH * 0.5) / 100));
  const micro = naik ? microNaik : microTurun;
  const microDinding = naik
    ? wst?.dindingAskAtas != null && wst.dindingAskAtas > (harga ?? 0)
    : wst?.dindingBidBawah != null && wst.dindingBidBawah > 0 && wst.dindingBidBawah < (harga ?? 1e12);
  const dasarMicro: DasarB = microDinding ? 'BUKTI' : 'ASUMSI';
  const babak: BabakB[] = [];
  if (jenis === 'KNUCKLEBALL') {
    babak.push({ babak: 1, jendela: 'menit 0–15', prediksi: `KACAU DUA SISI: bentrokan sumber tinggi — harga berayun tanpa komitmen di sekitar ${fmtH(micro)}; kepastian turun jujur (${kepastian}%), zona tetap dijawab, pagar tetap dipasang`, level: micro, dasar: dasarMicro, tandaKalah: `${naik ? 'menembus bawah' : 'menembus atas'} pagar lawan ${fmtH(pagarLawan)} → lemparan gugur, jangan rebutan` });
  } else if (jenis === 'CURVEBALL') {
    babak.push({ babak: 1, jendela: 'menit 0–15', prediksi: `UMPAH DULU: harga dipanting ${naik ? 'turun' : 'naik'} ke ${fmtH(dip)} (menit 2–10) — umpan jualan/belian dari dalang; jangan ikut panik, ini curveball terbaca dari ${(roso?.golongan ?? '').includes('BAIT') ? 'golongan BAIT roso' : 'tape berlawanan arah'}`, level: dip, dasar: 'ASUMSI', tandaKalah: `${naik ? 'dip menembus' : 'lonjakan menembus'} pagar lawan ${fmtH(pagarLawan)} sebelum menit 15 → bukan curveball, lemparan mulai gugur` });
  } else if (jenis === 'SPLITTER') {
    babak.push({ babak: 1, jendela: 'menit 0–15', prediksi: `JATUH CEPAT: harga menghantam ${fmtH(micro)} — panen bawah aktif; darah panik dipungut dalang`, level: micro, dasar: dasarMicro, tandaKalah: `harga menolak jatuh & menembus pagar lawan ${fmtH(pagarLawan)} → lemparan gugur` });
  } else if (jenis === 'SLIDER') {
    babak.push({ babak: 1, jendela: 'menit 0–15', prediksi: `GESER SAMPING: harga bermain di band ${fmtH(zonaStrike.bawah ?? harga)}–${fmtH(zonaStrike.atas ?? harga)} — tenaga berkumpul, tape seimbang (imbalance ${wst?.imbansPct?.toFixed(1) ?? '—'}%)`, level: null, dasar: 'CAMPURAN', tandaKalah: `menembus pagar lawan ${fmtH(pagarLawan)} saat geser → lemparan gugur` });
  } else {
    babak.push({ babak: 1, jendela: 'menit 0–15', prediksi: `LURUS: langsung uji ${fmtH(micro)} tanpa dip panjang — momentum ${naik ? 'beli' : 'jual'} dominan dari tape`, level: micro, dasar: dasarMicro, tandaKalah: `${naik ? 'harga tenggelam ke bawah' : 'harga membuntitik ke atas'} pagar lawan ${fmtH(pagarLawan)} sebelum menit 15 → lemparan gugur` });
  }
  babak.push({ babak: 2, jendela: 'menit 15–30', prediksi: naik ? `UJI BENTENG: dinding/klaster di ${fmtH(micro)} diuji — ditelan → berangkat menuju target ${fmtH(targetUtama)}; gagal ditelan → dipanting kembali tengah zona` : `UJI BENTENG: dukungan di ${fmtH(micro)} diuji — pecah → berangkat menuju target ${fmtH(targetUtama)}; bertahan → pantul ke tengah zona`, level: micro, dasar: dasarMicro, tandaKalah: `OI gugur tajam atau tape berbalik dominan ${naik ? 'jual' : 'beli'} → tenaga lemparan hilang` });
  babak.push({ babak: 3, jendela: 'menit 30–60', prediksi: `SELESAI: target ${fmtH(targetUtama)} dikejar tenaga lemparan${jamKritis.length ? ` — jam kritis historis korban agenda: ${jamTxt} (BUKTI 30 hari roso)` : ''}; bila tak sampai → harga menetap dalam zona strike, lemparan diadili BALL (kurang tenaga)`, level: targetUtama, dasar: targetDasar, tandaKalah: `melonjak MELAMPAUI ${fmtH(pagarMelampaui ?? 0)} → HOMERUN: lemparan terlalu pendek; saat kena target wajib cekat agar tidak jadi korban lompatan` });
  return babak;
}

export function saatKenaDari(ar: 'NAIK' | 'TURUN', targetUtama: number | null, pagarLawan: number | null, pagarMelampaui: number | null): { kejadian: string; aksi: string }[] {
  const naik = ar === 'NAIK';
  if (targetUtama != null) {
    return [
      { kejadian: `target utama ${fmtH(targetUtama)} TERSENTUH`, aksi: 'BERTINDAK CEKAT di harga itu — jangan tunggu candle tutup, jangan tunggu konfirmasi: harga yang melonjak MELAMPAUI target = fatal (pagar melampaui ' + fmtH(pagarMelampaui) + ') — pemilik: "saat terkena wajib sangat cekat menentukan"' },
      { kejadian: `harga MARAH TURUN menembus pagar lawan ${fmtH(pagarLawan)} SEBELUM target (melawan klaim NAIK)`, aksi: 'WILD PITCH — PALING FATAL: klaim dibantah aksi; jangan rebutan, jangan tangkap pisau jatuh, jangan menunggu bounce; bola mati, lemparan baru otomatis dikunci — pemilik: "paling fatal semisal harga marah turun dari yang ditentukan"' },
      { kejadian: `harga MARAH NAIK menembus pagar lawan ${fmtH(pagarLawan)} SEBELUM target (melawan klaim TURUN)`, aksi: 'WILD PITCH — PALING FATAL: klaim dibantah aksi; jangan rebutan, jangan kejar piston naik, jangan menunggu drop; bola mati, lemparan baru otomatis dikunci' },
      { kejadian: 'siren KLAIM RETAK: harga menyimpang ≥40% jalan ke pagar tanpa kembali', aksi: 'aksi hidup melawan kata-kata — perlakukan klaim sebagai retak: ketatkan disiplin, siapkan aksi cekat di pagar, jangan menunggu vonis candle' },
      { kejadian: '30 menit macet di tengah zona strike', aksi: 'tenaga lemparan hilang — perlakukan sebagai BALL: posisi netral, tidak menambah, tidak memburu' },
      ...(pagarMelampaui != null ? [{ kejadian: `harga MELONJAK melampaui ${fmtH(pagarMelampaui)}`, aksi: 'HOMERUN — JANGAN BURU di harga yang sudah terbang; lemparan dinyatakan terlalu pendek, tunggu zona serok/lepas berikutnya untuk lemparan baru' }] : []),
    ];
  }
  return [{ kejadian: 'lemparan belum bisa dibentuk', aksi: 'dilarang menebak — tunggu harga hidup & sumber pulih (kejujuran di atas)' }];
}

// ============================================================
// ANGKAT LEMPARAN TERKUNCI (v5) — bola di udara menaungi tampilan.
// Dipanggil di akhir hitungBissbol: mengunci lemparan tayang ke bola
// yang masih di udara, menghitung kepastian kini, dan menayangkan
// sintesis segar sebagai PROYEKSI — bukan lemparan.
// ============================================================
export type KonteksTerkunci = {
  harga: number | null;
  reachH: number;
  konGab: number;        // konsensus berlapis 0..1 (sintesis segar)
  kelengkapan: number;   // 0..1
  kesegaran: number;     // 0..1
  setujuRasio: number;   // 0..1
  wst: MasukanBissbol['wallstreet'];
  roso: MasukanBissbol['roso'];
};

export function angkatLemparanTerkunci(f: BissbolData, terbuka: BarisRekamB, ctx: KonteksTerkunci): BissbolData {
  const T = terbuka;
  const arah: 'NAIK' | 'TURUN' = T.arah;
  const naik = arah === 'NAIK';
  const harga = ctx.harga;
  const umurMenit = Math.max(0, Math.round((Date.now() - new Date(T.waktuKunci).getTime()) / 60000));
  const sisaMenit = Math.max(0, 60 - umurMenit);
  const arahLawan = arahLawanDari(arah);
  const searahProyeksi = f.lemparan.arah === arah;
  const simpanganSebelumnya = T.simpangan ?? 0;
  const jenis = (T.jenis in JENIS_TEKS ? T.jenis : 'FASTBALL') as BissbolData['lemparan']['jenis'];

  // ---------- kepastian KINI untuk bola terkunci (formula v5 penuh) ----------
  const massaNaik = f.wasit.massaKepNaik ?? 0;
  const massaTurun = f.wasit.massaKepTurun ?? 0;
  const jarakTargetPct = harga != null ? (Math.abs(T.targetUtama - harga) / harga) * 100 : null;
  const lebarZonaPct = harga != null ? (Math.abs(T.pagarLawan - harga) / harga) * 100 : null;
  const bonusTenaga = jarakTargetPct != null && jarakTargetPct > 0 ? r2(8 * clamp(ctx.reachH / jarakTargetPct, 0, 1)) : 0;
  const zonaLega = lebarZonaPct != null ? lebarZonaPct >= ctx.reachH * 0.55 : false;
  const keluargaAKSI = f.lemparan.keluarga.find((k) => k.kunci === 'AKSI');
  const keluargaSTR = f.lemparan.keluarga.find((k) => k.kunci === 'STRUKTUR');
  const aksiSearah = !!keluargaAKSI && keluargaAKSI.arah === arah && keluargaAKSI.anggotaHidup >= 3;
  const duaPilarSearah = aksiSearah && !!keluargaSTR && keluargaSTR.arah === arah && keluargaSTR.anggotaHidup >= 2;
  const bonusAksi = aksiSearah ? 6 : 0;
  const bonusDuaPilar = duaPilarSearah ? 5 : 0;
  const dasarLevel = (d?: DasarB): number => (d === 'BUKTI' ? 3 : d === 'CAMPURAN' ? 1 : 0);
  const dasarLevelTerekam = T.targetDasar != null && T.pagarDasar != null;
  const bonusLevel = dasarLevel(T.targetDasar) + dasarLevel(T.pagarDasar);
  const selesaiRekam = f.rekam.entri.filter((e) => e.hasil !== 'BERJALAN');
  const nRekam = selesaiRekam.length;
  const strikeRekam = selesaiRekam.filter((e) => e.hasil === 'STRIKE').length;
  const wpRekam = selesaiRekam.filter((e) => e.hasil === 'WILD_PITCH').length;
  const rateRekam = nRekam ? strikeRekam / nRekam : null;
  let bonusKalibrasi = 0;
  if (nRekam >= 3 && rateRekam != null) {
    if (rateRekam >= 0.6) bonusKalibrasi = 5;
    else if (rateRekam < 0.35) bonusKalibrasi = -4;
  }
  if (wpRekam >= 2 && nRekam >= 5) bonusKalibrasi = -5;
  const penaltiBentrokan = Math.min(6, f.wasit.bentrokan.length * 2);
  const penaltiKnuckle = jenis === 'KNUCKLEBALL' ? 4 : 0;
  const penaltiTotal = penaltiBentrokan + penaltiKnuckle;
  const kepastianKini = clamp(Math.round(
    28 + 34 * ctx.konGab + 14 * ctx.kelengkapan + 8 * ctx.kesegaran + 4 * ctx.setujuRasio
    + bonusAksi + bonusDuaPilar + bonusLevel + bonusTenaga + (zonaLega ? 6 : 0) + bonusKalibrasi - penaltiTotal,
  ), 5, 97);
  const kepastianLevel: BissbolData['lemparan']['kepastianLevel'] = kepastianKini >= 70 ? 'PASTI_TERUKUR' : kepastianKini >= 50 ? 'TERUKUR' : 'LEMAH_TETAP_DIJAWAB';

  const keluargaTeks = f.lemparan.keluarga.filter((k) => k.skor != null).map((k) => `${k.kunci} ${k.arah} ${(k.skor! * 100).toFixed(0)}%`).join(' · ');
  const kepastianRinci: KepastianRinciB = {
    dasar: 28,
    konsensus: { poin: r2(34 * ctx.konGab), teks: `konsensus berlapis ${(ctx.konGab * 100).toFixed(0)}% diukur KINI untuk bola terkunci ${arah} — massa kep NAIK ${massaNaik.toFixed(0)} vs TURUN ${massaTurun.toFixed(0)}; keluarga: ${keluargaTeks || '—'}` },
    kelengkapan: { poin: r2(14 * ctx.kelengkapan), teks: `kelengkapan ${(ctx.kelengkapan * 100).toFixed(0)}% voter hidup saat ini — diukur untuk bola terkunci, bukan saat kunci` },
    kesegaran: { poin: r2(8 * ctx.kesegaran), teks: `kesegaran ${(ctx.kesegaran * 100).toFixed(0)}% voter hidup kini` },
    setuju: { poin: r2(4 * ctx.setujuRasio), teks: `${f.wasit.nSetuju}/${f.wasit.nVoter} voter searah kini` },
    aksi: { poin: bonusAksi, teks: aksiSearah ? `keluarga AKSI searah bola terkunci ${arah} kini — uang masih menjaga klaim (+6)` : `keluarga AKSI ${keluargaAKSI?.arah ?? '—'} tidak searah bola terkunci ${arah} — aksi mulai menurunkan kepastian kini (jujur)` },
    level: { poin: bonusLevel, teks: dasarLevelTerekam ? `dasar level terkunci: target ${T.targetDasar} + pagar ${T.pagarDasar} (+3 per BUKTI, +1 per CAMPURAN)` : 'hash lemparan lama: dasar level tidak tercatat — bonus level 0 jujur (lemparan baru sejak v5 mencatatnya)' },
    jangkauan: { poin: bonusTenaga, teks: `jarak kini→target terkunci ${jarakTargetPct != null ? jarakTargetPct.toFixed(2) + '%' : '—'} vs jangkauan sejam ${ctx.reachH.toFixed(2)}% → tenaga +${r2(bonusTenaga)} · lebar zona marah ${lebarZonaPct != null ? lebarZonaPct.toFixed(2) + '%' : '—'} ${zonaLega ? '(lega +6)' : '(sempit +0)'}` },
    penalti: { poin: -r2(penaltiTotal), teks: `bentrokan internal kini ${f.wasit.bentrokan.length} pasang (−${r2(penaltiBentrokan)})${penaltiKnuckle ? ' · jenis terkunci KNUCKLEBALL −4' : ''}` },
    duaPilar: { poin: bonusDuaPilar, teks: duaPilarSearah ? `DUA-PILAR penuh: AKSI + STRUKTUR sama-sama searah ${arah} (+5) — uang dan tulang tren menjaga bola terkunci` : `pilar STRUKTUR ${keluargaSTR?.arah ?? '—'} belum searah ${arah} — DUA-PILAR +5 belum masuk (formula v5 baru)` },
    kalibrasi: { poin: bonusKalibrasi, teks: `KALIBRASI-REKAM: ${nRekam} lemparan teradili, strike ${strikeRekam} (${rateRekam != null ? (rateRekam * 100).toFixed(0) + '%' : '—'}) · wild-pitch ${wpRekam} → ${nRekam < 3 ? 'rekam masih pendek (n<3) — bonus 0 jujur' : bonusKalibrasi > 0 ? 'strike rate ≥60% → +5 (targeting terbukti)' : bonusKalibrasi < 0 ? 'rekam buruk (rate <35% atau wild-pitch ≥2) → penalti jujur' : 'netral'}` },
  };

  // ---------- proyeksi bola berikutnya (sintesis segar — BUKAN lemparan) ----------
  const proyeksiTeks = searahProyeksi
    ? `re-sintesis kini ${f.lemparan.arah} (${f.lemparan.kepastian}%) SEARAH bola terkunci ${arah} — label dijaga aksi; tidak ada lemparan baru sampai bola sekarang diadili`
    : `re-sintesis kini ${f.lemparan.arah} (${f.lemparan.kepastian}%) BERBALIK dari label terkunci ${arah} — HUKUM LABEL TERKUNCI: label TIDAK diubah; simpangan ke-${simpanganSebelumnya + 1} dicatat; arah baru hanya lahir lewat pengadilan bola (STRIKE/BALL/WILD PITCH/HOMERUN), bukan ganti suasana hati voter`;

  // ---------- skenario lawan untuk bola terkunci ----------
  const bLawan = naik ? massaTurun : massaNaik;
  const bKita = naik ? massaNaik : massaTurun;
  const kepastianLawan = clamp(Math.round((bLawan / Math.max(bLawan + bKita, 1e-4)) * 100 * 0.8), 4, 55);
  const skenarioLawan: SkenarioLawanB = {
    arah: arahLawan, kepastian: kepastianLawan,
    zonaDari: T.pagarLawan, zonaKe: null,
    zonaTeks: `skenario lawan bola terkunci: menembus pagar ${fmtH(T.pagarLawan)} = WILD PITCH — bola mati, lemparan baru dikunci otomatis searah ${arahLawan} dari sintesis yang SAAT ITU hidup`,
    pemicu: `harga ${arahLawan === 'TURUN' ? 'MARAH TURUN menembus' : 'MARAH NAIK menembus'} pagar ${fmtH(T.pagarLawan)} SEBELUM target ${fmtH(T.targetUtama)}`,
    aksi: arahLawan === 'TURUN'
      ? 'skenario TURUN sudah dinyatakan SEKARANG — bila terjadi: WILD PITCH, klaim NAIK dibantah aksi; bola mati; jangan rebutan, jangan tangkap pisau jatuh; lemparan baru dikunci otomatis searah TURUN'
      : 'skenario NAIK sudah dinyatakan SEKARANG — bila terjadi: WILD PITCH, klaim TURUN dibantah aksi; bola mati; jangan kejar piston naik; lemparan baru dikunci otomatis searah NAIK',
  };

  const zonaStrikeTer = { bawah: T.zonaBawah, atas: T.zonaAtas, dasar: (T.targetDasar ?? 'CAMPURAN') as DasarB, teks: `rentang sejam bola terkunci ${fmtH(T.zonaBawah)}–${fmtH(T.zonaAtas)} (dikunci ${wib(T.waktuKunci)} WIB pada ${fmtH(T.hargaKunci)} — zona tidak berubah selama bola di udara)` };
  const pagarMelampaui = T.pagarMelampaui;

  // ---------- keputusan final untuk bola terkunci ----------
  const jarakPct = harga != null ? ((naik ? T.targetUtama - harga : harga - T.targetUtama) / harga) * 100 : null;
  const maka = [
    `bola TERKUNCI ${arah} menuju ${fmtH(T.targetUtama)}${jarakPct != null ? ` (jarak kini ${jarakPct.toFixed(2)}%)` : ''} — dikunci ${wib(T.waktuKunci)} WIB pada harga ${fmtH(T.hargaKunci)}; label TIDAK berubah selama bola di udara (hukum label terkunci v5)`,
    `babak 1 (0–15 mnt): ${f.lemparan.babak[0]?.prediksi ?? '—'}`,
    `babak 2 (15–30 mnt): ${f.lemparan.babak[1]?.prediksi ?? '—'}`,
    `babak 3 (30–60 mnt): ${f.lemparan.babak[2]?.prediksi ?? '—'}`,
  ];
  const kemudian = [
    `KARENA ITU: ${naik ? 'jangan kejar di atas' : 'jangan kejar di bawah'} — tunggu harga datang ke zona strike ${fmtH(T.zonaBawah)}–${fmtH(T.zonaAtas)}`,
    `saat target ${fmtH(T.targetUtama)} kena → BERTINDAK CEKAT saat itu juga (melonjak melampaui ${fmtH(pagarMelampaui)} = fatal, sudah dipasang pagar)`,
    `penyusupan ${naik ? 'TURUN ke bawah' : 'NAIK ke atas'} SELAMA belum menembus pagar ${fmtH(T.pagarLawan)} = ZONA MARAH, perjalanan SAH — label ${arah} tetap sah, jangan panik, jangan balik arah`,
    `bila harga MARAH ${naik ? 'turun menembus' : 'naik menembus'} pagar lawan ${fmtH(T.pagarLawan)} dulu → WILD PITCH, PALING FATAL: klaim dibantah aksi — batal, jangan rebutan, tunggu lemparan baru`,
    searahProyeksi
      ? `re-sintesis kini searah bola terkunci (${f.lemparan.arah}) — label dijaga aksi; tidak ada lemparan baru sampai bola mati`
      : `re-sintesis kini BERBALIK (${f.lemparan.arah}) — dicatat sebagai simpangan & PROYEKSI, BUKAN lemparan: label terkunci tidak pernah diubah; arah baru hanya lewat pengadilan bola`,
    `bila 60 menit tak terjadi apa-apa → BALL: harga kurang tenaga; lemparan baru dikunci dari pengadilan, bukan dari kejenuhan tayangan`,
  ];
  const keputusanFinal: BissbolData['keputusanFinal'] = {
    vonis: `LEMPARAN FINAL TERKUNCI: ${arah} menuju ${fmtH(T.targetUtama)} — bola di udara ${umurMenit} menit (sisa ${sisaMenit} mnt) · kepastian saat kunci ${T.kepastian}% → kini ${kepastianKini}% (${kepastianLevel}) · jenis ${jenis} · zona strike ${fmtH(T.zonaBawah)}–${fmtH(T.zonaAtas)} · zona marah ${arahLawan} sampai ${fmtH(T.pagarLawan)} · HUKUM LABEL TERKUNCI v5: label TIDAK diubah oleh re-sintesis`,
    maka,
    kemudian,
    batalJika: `penguncatan otomatis DUA SISI (bola terkunci): ① harga ${naik ? 'marah TURUN menembus' : 'marah NAIK menembus'} ${fmtH(T.pagarLawan)} SEBELUM target ${fmtH(T.targetUtama)} = WILD PITCH — PALING FATAL (klaim dibantah aksi) ② harga melonjak melampaui ${fmtH(pagarMelampaui)} = HOMERUN (fatal kedua) ③ 60 menit macet = BALL — semua diadili dari candle menit; DI LUAR tiga itu, label ${arah} tetap sah walau re-sintesis berbalik`,
    teks: `bola terkunci (hash ${T.hash.slice(0, 10)} · waktu kunci ${wib(T.waktuKunci)} WIB · harga kunci ${fmtH(T.hargaKunci)}) — tampilan LEMPARAN FINAL mengikuti bola INI sampai pengadilan mematikannya; re-sintesis kini ${f.lemparan.arah} (${f.lemparan.kepastian}%) ditayangkan sebagai proyeksi bola berikutnya, bukan perubahan label`,
  };

  // ---------- rangkai keluaran terkunci ----------
  const kejujuranTerkunci = [
    `HUKUM LABEL TERKUNCI (v5): LEMPARAN FINAL tayang = bola terkunci ${T.id} (${arah} → ${fmtH(T.targetUtama)}, dikunci ${wib(T.waktuKunci)} WIB pada ${fmtH(T.hargaKunci)}) — re-sintesis kini ${f.lemparan.arah} (${f.lemparan.kepastian}%) ${searahProyeksi ? 'searah: label dijaga aksi' : `BERBALIK: dicatat simpangan ke-${simpanganSebelumnya + 1}, TIDAK mengubah label; ganti arah hanya lewat pengadilan bola`}`,
  ];
  const modeTeksTerkunci = `${f.modeTeks} · LABEL TERKUNCI v5: tayangan mengikuti bola ${T.id} (${arah} → ${fmtH(T.targetUtama)}, umur ${umurMenit} mnt)`;

  return {
    ...f,
    modeTeks: modeTeksTerkunci,
    lemparan: {
      ...f.lemparan,
      arah, jenis, jenisTeks: JENIS_TEKS[jenis],
      kepastian: kepastianKini,
      kepastianLevel,
      kepastianSaatKunci: T.kepastian,
      kepastianKini,
      kepastianRinci,
      statusKunci: { aktif: true, id: T.id, waktuKunci: T.waktuKunci, hargaKunci: T.hargaKunci, umurMenit, sisaMenit },
      proyeksiBerikutnya: {
        aktif: true, arah: f.lemparan.arah, kepastian: f.lemparan.kepastian,
        searahTerkunci: searahProyeksi, simpangan: simpanganSebelumnya, teks: proyeksiTeks,
      },
      targetUtama: T.targetUtama,
      targetUtamaDasar: (T.targetDasar ?? 'CAMPURAN') as DasarB,
      targetUtamaTeks: `${fmtH(T.targetUtama)} — target TERKUNCI (dikunci ${wib(T.waktuKunci)} WIB pada harga ${fmtH(T.hargaKunci)}) — tidak berubah selama bola di udara`,
      targetJauh: T.targetJauh,
      zonaStrike: zonaStrikeTer,
      pagarLawan: { level: T.pagarLawan, dasar: (T.pagarDasar ?? 'CAMPURAN') as DasarB, teks: `pagar lawan bola terkunci ${fmtH(T.pagarLawan)} — ditembus SEBELUM target = WILD PITCH (klaim ${arah} dibantah aksi); diukur candle menit` },
      pagarMelampaui: { level: pagarMelampaui, teks: `bola terkunci melonjak MELAMPAUI ${fmtH(pagarMelampaui)} = HOMERUN — fatal diperjanjian sebelum terjadi` },
      zonaMarah: zonaMarahDari(arah, T.pagarLawan, harga),
      jalur: jalurDari(arah, T.targetUtama, T.pagarLawan, pagarMelampaui, zonaStrikeTer, (T.pagarDasar ?? 'CAMPURAN') as DasarB, (T.targetDasar ?? 'CAMPURAN') as DasarB),
      babak: babakDari(arah, jenis, T.targetUtama, T.pagarLawan, pagarMelampaui, zonaStrikeTer, (T.targetDasar ?? 'CAMPURAN') as DasarB, harga, ctx.reachH, ctx.wst, ctx.roso, kepastianKini),
      saatKena: saatKenaDari(arah, T.targetUtama, T.pagarLawan, pagarMelampaui),
      skenarioLawan,
    },
    keputusanFinal,
    kejujuran: [...kejujuranTerkunci, ...f.kejujuran],
  };
}
