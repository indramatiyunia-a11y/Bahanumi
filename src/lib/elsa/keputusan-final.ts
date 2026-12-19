// ============================================================
// MICAPROFITA-ELSA · MESIN KEPUTUSAN FINAL (radar-roso-v3, hukum 42)
// v4.2 (2026-12-17, SIDANG GABUNGAN — telaah perintah pemilik: "kenapa
//    keputusan rata-rata hanya 60%, tak pernah nembus 99? apakah masih
//    ada keraguan pada tab-tab? atau masih ada dewan tab yang kurang?
//    kita harus miliki kekompakan bila tidak kita malah dirombak!"):
//    telaah hidup membuktikan dewan 14 kursi (AR-E1..E14) TAK PERNAH
//    dihitung keputusan final — 7 kursi NETRAL bobot 0.82, kursi terberat
//    (E13) suara 0.00, kompak 31/100, keyakinan terdampar 58. Kini kursi
//    dipanggil: KETAATAN DEWAN (kompak searah vonis final) masuk formula
//    keyakinan bobot 0.20, pembangkang terberat & kursi bisu jadi
//    pembatal terukur. Negara TIDAK lagi membiarkan parlemennya diam.
// v4 (2026-12-17, DOKTRIN NEGARA — perintah pemilik: "semua tab ini
//    kalau dijabarkan layaknya sebuah negara — harus saling dukung
//    mendukung, jadi pasar bukan mempermainkan kita"): kursi intelijen
//    dibuka — MOSSAD kini DIBACA balik oleh pemerintah (dulu hanya
//    menulis laporan untuk lemari arsip). Sumbangannya: blok artiData
//    intelijen, keyakinan berbobot mata terbuka (K10), pembatal dari
//    perintah agent (PK-xx) + penawar perbudakan.
// Perintah pemilik 2026-12-02:
//   "ada keputusan final di paling bawah — yakni dari semua itu
//    MAKA akan gimana, dan kemudian akan gimana gitu loh!!
//    Bukan serta merta penjelasan — harus ada intinya gimana
//    data ini. Dan senantiasa canggih dan fresh!!"
// TUGAS: membaca TIGA organ (radar.json, likuidasi-nadi.json,
// dalang.json) dan MENYINTESIS-nya jadi satu keputusan akhir:
//   1. VONIS   — "dari semua itu, MAKA ..." (wajib jawab, tak menggantung)
//   2. ARTI    — apa artinya data ini (blok -> makna -> implikasi)
//   3. AKAN    — "kemudian gimana, kemudian gimana" (rantai bila->maka)
//   4. LANGKAH — sikap sekarang + zona + target + invalidasi
//   5. PEMBATAL— apa yang membalik keputusan (syarat gugur)
//   6. KESEGARAN — umur tiap organ vs siklusnya; usang = vonis
//      diturunkan jujur (BUTA), tidak pernah mengarang.
// ATURAN DISIPLIN v3 tetap berlaku: FAKTA (bisa dibuka ulang) vs
// PERKIRAAN (rumus di samping); NULL jujur; vonis tak menggantung.
// ============================================================

import type { IntelMossad } from './mossad-intel';
import type { IntelDewan, KursiDewan } from './dewan-intel';

// ---- bentuk input (subset yang dipakai; organ boleh punya field lebih) ----
type Sumber = { nama: string; status: string; ms: number; hasil: string; at: string };
type F1 = {
  skor: number; arah: string; kepercayaan: number; bbm: number;
  tekananAtas: number; tekananBawah: number;
  terms: { kunci: string; nama: string; term: number; w: number; dasar: string; rumus: string }[];
};
type F2 = {
  magnetAtas: { harga: number; jarakPct: number; fuelUsd: number | null; dasar: string };
  magnetBawah: { harga: number; jarakPct: number; fuelUsd: number | null; dasar: string };
  amunisiAtasUsd: number; amunisiBawahUsd: number; episode: number;
  poc: { harga: number; volumeUsd: number } | null;
  targetSerok: { arah: string; harga: number; fuel: number; dasar: string; jarakPct: number };
};
type Strip = {
  hargaSpotTerakhir: number | null; chg24j: number | null;
  fundingKini: number | null; fundingMean: number | null;
  deltaOI12j: number | null; lsrAkun: number | null; bidImbalance: number | null;
  oiUsd: number | null; liqLong24jUsd: number; liqShort24jUsd: number;
};
type F3 = { jenisVonisSisi: string; skor: { korbanShort: number; untungShort: number; korbanLong: number; untungLong: number }; teknikJawab: string };
type F5 = {
  daftar: { nama: string; status: string; arah: string }[];
  pemicuTerbakar: string[]; pemicuTersenjata: string[]; koinsidenTangga: number; arahKoinsiden: string;
};
export type MasukanKeputusan = {
  koin: string;
  radar: { at: string; sumber: Sumber[]; strip: Strip; f1: F1 } | null;
  likuidasi: {
    at: string; koneksi: string; kejadianKoin: number; sambungUlang: number;
    klasterTerakhir: { sisi: string; usd: number; harga: number; waktu: string; dasar: string } | null;
    f2: F2 | null;
  } | null;
  dalang: {
    at: string; mode?: string;
    vonis: { dorong: string; teknik: string; alasan: string };
    tahapan: { tahapKini: string };
    aksiHariIni: string;
    f3: F3 | null; f5: F5 | null;
    f4: { daftar: { siapa: string; statusPerilaku: string }[]; jenisTangga: string } | null;
  } | null;
  umurDetik: { radar: number | null; likuidasi: number | null; dalang: number | null };
  mossad?: IntelMossad | null;
  dewan?: IntelDewan | null;
};

// ---- batas usia = 2x siklus organ (di luar itu organ dianggap terkulai) ----
const BATAS = { radar: 620, likuidasi: 130, dalang: 620 };
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const num = (x: unknown, d = 5): string =>
  x == null || !Number.isFinite(Number(x)) ? 'NULL' : String(Number(x) >= 1 ? Number(x).toFixed(Math.min(d, 4)) : Number(x).toPrecision(4));
const usd = (x: unknown): string => {
  const n = Number(x);
  if (x == null || !Number.isFinite(n)) return 'NULL';
  const a = Math.abs(n);
  if (a >= 1e6) return `$${(n / 1e6).toFixed(2)}jt`;
  if (a >= 1e3) return `$${(n / 1e3).toFixed(1)}rb`;
  return `$${n.toFixed(0)}`;
};
const ps = (x: unknown, d = 2): string => {
  const n = Number(x);
  return x == null || !Number.isFinite(n) ? 'NULL' : `${n >= 0 ? '+' : ''}${n.toFixed(d)}%`;
};

export type KeputusanFinal = {
  at: string;
  vonis: { keputusan: string; arah: string; tahap: string; teknik: string; keyakinan: number; rumusKeyakinan: string; dasar: string };
  artiData: { blok: string; makna: string; dasar: string }[];
  akanTerjadi: { urut: number; bila: string; maka: string; dasar: string }[];
  langkahSekarang: { sikap: string; zona: string; targetSerok: string; invalidasi: string; alasan: string };
  pembatal: string[];
  kesegaran: {
    radar: { umurDetik: number | null; batas: number; status: string };
    likuidasi: { umurDetik: number | null; batas: number; status: string };
    dalang: { umurDetik: number | null; batas: number; status: string };
    skor: number; status: string;
  };
  catatanJujur: string[];
};

// sikap per tahap playbook (BAGIAN 9) — keputusan tidak menggantung
const SIKAP: Record<string, string> = {
  'MENYIAPKAN': 'SIAGA — TUNGGU SUMBU (jangan tembak lebih dulu dari mesin)',
  'MEREDAH': 'PENGIKUT — IKUTI BERUANG ASLI setelah sumbu menyala',
  'MENARIK-PEMUAT': 'LEPAS MUATAN — keluar di klaster, jangan rakus di puncak magnet',
  'SEROK': 'PUANG — ambil darah panik di magnet bawah sambil dinding bid menampung',
  'SELESAI': 'DATAR — siklus selesai, susun ulang dari POC, jangan memaksakan',
};

export function hitungKeputusanFinal(m: MasukanKeputusan): KeputusanFinal {
  const at = new Date().toISOString();

  // ============ 1) KESEGARAN DULU — keputusan basi = keputusan bohong ============
  const satu = (u: number | null, batas: number) => ({
    umurDetik: u, batas,
    status: u == null ? 'BELUM-LAHIR' : u <= batas ? 'FRESH' : 'USANG',
  });
  const kesegaran: KeputusanFinal['kesegaran'] = {
    radar: satu(m.umurDetik.radar, BATAS.radar),
    likuidasi: satu(m.umurDetik.likuidasi, BATAS.likuidasi),
    dalang: satu(m.umurDetik.dalang, BATAS.dalang),
    skor: 0, status: 'USANG',
  };
  const nilaiOrgan = (o: { status: string }) => o.status === 'FRESH' ? 100 : o.status === 'BELUM-LAHIR' ? 0 : 25;
  kesegaran.skor = Math.round((nilaiOrgan(kesegaran.radar) * 0.35 + nilaiOrgan(kesegaran.likuidasi) * 0.3 + nilaiOrgan(kesegaran.dalang) * 0.35));
  kesegaran.status = kesegaran.skor >= 80 ? 'FRESH' : kesegaran.skor >= 50 ? 'BAKU' : 'USANG';

  const organButa = [kesegaran.radar, kesegaran.likuidasi, kesegaran.dalang].filter((o) => o.status !== 'FRESH').length;
  const PENUH = m.radar && m.likuidasi?.f2 && m.dalang?.vonis && m.dalang.mode !== 'MENUNGGU-ORGAN-AWAL';

  // ============ BUKA JUJUR: organ belum lengkap = TUNGGU-BUKTI, bukan karangan ============
  if (!PENUH) {
    return {
      at,
      vonis: {
        keputusan: `MAKA: TUNGGU-BUKTI — ${organButa} organ radar masih buta/usang (penggali ${kesegaran.radar.status}, nadi WS ${kesegaran.likuidasi.status}, dalang ${kesegaran.dalang.status}). Radar roso tidak mengarang keputusan dari data kosong: begitu organ menulis bukti (siklus 300s/60s), keputusan final langsung menjawab DORONG NAIK/DORONG TURUN dengan rantai "kemudian gimana".`,
        arah: 'TUNGGU-BUKTI', tahap: 'MENUNGGU-ORGAN', teknik: 'NULL jujur',
        keyakinan: 0, rumusKeyakinan: 'keyakinan = 0 selama organ belum lengkap (NULL jujur, bukan angka karangan)', dasar: 'PERKIRAAN',
      },
      artiData: [
        { blok: 'organ', makna: `organ yang menyala: penggali ${kesegaran.radar.status} · nadi WS ${kesegaran.likuidasi.status} · dalang ${kesegaran.dalang.status} — yang belum lahir dilaporkan jujur, bukan diisi paksa`, dasar: 'FAKTA' },
        ...(m.mossad?.status === 'FRESH' && m.mossad.arah ? [{
          blok: `MOSSAD intelijen (${m.mossad.agent ?? 'agent'} · umur ${m.mossad.umurDetik ?? '?'}s)`,
          makna: `organ radar boleh buta, agen intelijen TETAP BERMATA: musuh ${m.mossad.arketipe ?? 'tak terbaca'} · ancaman ${m.mossad.ancamanBand ?? 'NULL'} · pengendali klaim arah ${m.mossad.arah} (keyakinan ${m.mossad.keyakinan ?? 'NULL'}%) · perintah ${m.mossad.perintahKode ?? '—'} — tapi vonis final tetap TUNGGU-BUKTI: intelijen tak menggantikan bukti organ, ia hanya menandai ke mana bukti akan datang`,
          dasar: 'FAKTA' as const,
        }] : []),
      ],
      akanTerjadi: [
        { urut: 1, bila: 'organ 1 penggali menulis radar.json (siklus 300s)', maka: 'F1 menjawab arah DORONG NAIK/TURUN — tidak menggantung', dasar: 'FAKTA' },
        { urut: 2, bila: 'organ 2 nadi WS menangkap kejadian likuidasi', maka: 'F2 membangun klaster magnet & target serok ber-angka', dasar: 'FAKTA' },
        { urut: 3, bila: 'organ 3 dalang membaca keduanya', maka: 'vonis + tahapan + keputusan final ini terisi penuh', dasar: 'FAKTA' },
      ],
      langkahSekarang: { sikap: 'TUNGGU-BUKTI — nyalakan organ (boot-penjaga bagian 8 / watchdog 60s)', zona: 'NULL jujur', targetSerok: 'NULL jujur', invalidasi: 'NULL jujur', alasan: 'tanpa bukti tidak ada langkah — hukum 42' },
      pembatal: ['organ lengkap & fresh = keputusan final terisi — pembatal tidak relevan sebelum itu'],
      kesegaran,
      catatanJujur: ['keputusan final menolak mengarang dari organ kosong — ini penegakan disiplin v3, bukan kegagalan'],
    };
  }

  const strip = m.radar!.strip;
  const f1 = m.radar!.f1;
  const f2 = m.likuidasi!.f2!;
  const dalang = m.dalang!;
  const f3 = dalang.f3;
  const f5 = dalang.f5;
  const h = strip.hargaSpotTerakhir ?? f2.hargaKini ?? null;

  // ---- v4.2 SIDANG GABUNGAN: ketaatan dewan 14 kursi ke vonis final ----
  // kompak = 100 × porsiBobotSearah × (0.4 + 0.6 × kekuatanRataSearah)
  //   - seluruh kursi searah & kencang  -> ~94-100 (kompak penuh)
  //   - separuh kursi bisu/melawan      -> rendah (keyakinan dihukum)
  //   - dewan melawan vonis final       -> ~0 (dua pemerintah beda arah)
  const dewan = m.dewan;
  const dewanHidup = dewan?.status === 'FRESH' && dewan.kursi.length > 0;
  const dorongAwal = dalang.vonis.dorong;
  const arahFinalDir = /NAIK/.test(dorongAwal) ? 'NAIK' : /TURUN/.test(dorongAwal) ? 'TURUN' : null;
  let kompak: number | null = null;
  let kompakRincian: { searah: number; melawan: number; bisu: number; total: number; kekuatanSearah: number } | null = null;
  let pembangkang: KursiDewan[] = [];
  let bisuTerbesar: KursiDewan | null = null;
  let kursiBisuN = 0;
  if (dewanHidup && dewan && arahFinalDir) {
    const total = dewan.kursi.reduce((s, k) => s + k.bobot, 0);
    const searah = dewan.kursi.filter((k) => k.vote === arahFinalDir).reduce((s, k) => s + k.bobot, 0);
    const melawan = dewan.kursi.filter((k) => k.vote !== 'NETRAL' && k.vote !== arahFinalDir).reduce((s, k) => s + k.bobot, 0);
    const bisu = dewan.kursi.filter((k) => k.vote === 'NETRAL').reduce((s, k) => s + k.bobot, 0);
    kursiBisuN = dewan.kursi.filter((k) => k.vote === 'NETRAL').length;
    const suaraSearah = dewan.kursi.filter((k) => k.vote === arahFinalDir);
    const kekuatanSearah = searah > 0 ? suaraSearah.reduce((s, k) => s + k.bobot * k.kekuatan, 0) / searah : 0;
    const satuan = total > 0 ? searah / total : 0;
    kompak = Math.round(clamp(100 * satuan * (0.4 + 0.6 * kekuatanSearah), 0, 100));
    kompakRincian = { searah, melawan, bisu, total, kekuatanSearah };
    pembangkang = dewan.kursi
      .filter((k) => k.vote !== 'NETRAL' && k.vote !== arahFinalDir)
      .sort((a, b) => b.bobot * b.kekuatan - a.bobot * a.kekuatan)
      .slice(0, 2);
    const bisuList = dewan.kursi.filter((k) => k.vote === 'NETRAL');
    bisuTerbesar = bisuList.length ? [...bisuList].sort((a, b) => b.bobot - a.bobot)[0] : null;
  }

  // ============ 2) ARTI DATA — "apa artinya data ini" ============
  const artiData: KeputusanFinal['artiData'] = [];
  // F1 arus
  {
    const ramai = f1.skor > 0 ? 'short' : 'long';
    artiData.push({
      blok: `F1 arus (${f1.arah} · skor ${f1.skor} · BBM ${f1.bbm}/100 · kepercayaan ${f1.kepercayaan}%)`,
      makna: `kerumunan paling ramai = sisi ${ramai} = bahan bakar berikutnya: arus mendorong harga ke ${f1.arah === 'DORONG NAIK' || f1.arah === 'CONDONG-NAIK' ? 'ATAS' : 'BAWAH'} (tekanan atas ${f1.tekananAtas} vs bawah ${f1.tekananBawah} sinyal)`,
      dasar: f1.terms.filter((t) => t.dasar === 'BUKTI').length >= Math.ceil(f1.terms.length / 2) ? 'FAKTA' : 'CAMPURAN',
    });
  }
  // F2 magnet & fuel
  {
    const fuel = f2.targetSerok.fuel;
    artiData.push({
      blok: `F2 magnet (target serok ${num(f2.targetSerok.harga)} · ${ps(f2.targetSerok.jarakPct)} · episode ${f2.episode})`,
      makna: `mesin menarik harga ke ${f2.targetSerok.arah} menuju ${num(f2.targetSerok.harga)} — fuel di sana ${usd(fuel)} (${f2.targetSerok.dasar}); amunisi atas ${usd(f2.amunisiAtasUsd)} vs bawah ${usd(f2.amunisiBawahUsd)}${f2.poc ? `, gravitasi volume di POC ${num(f2.poc.harga)}` : ''}`,
      dasar: f2.targetSerok.dasar === 'BUKTI' ? 'FAKTA' : 'PERKIRAAN',
    });
  }
  // F3 niat
  if (f3) {
    const s = f3.skor;
    artiData.push({
      blok: `F3 niat (${f3.jenisVonisSisi} · korbanShort ${s.korbanShort}/4 · korbanLong ${s.korbanLong}/4)`,
      makna: f3.jenisVonisSisi.includes('UMPU')
        ? `posisi lawan itu UMPAN yang dipasang — ${f3.jenisVonisSisi === 'SHORT-UMPU-LIKUIDASI' ? 'short dibangun murah untuk dibakar sebagai bensin naik' : 'long ramai untuk diseret turun lewat likuidasi long palsu'}; teknik jawab: ${f3.teknikJawab}`
        : `posisi lawan lahir dari untung murni (panik/momentum), bukan umpan terpasang — jangan overbaca agenda; sikap: ${f3.teknikJawab}`,
      dasar: 'CAMPURAN',
    });
  }
  // F5 sumbu
  if (f5) {
    artiData.push({
      blok: `F5 sumbu (koinsiden ${f5.koinsidenTangga} ke ${f5.arahKoinsiden})`,
      makna: f5.pemicuTerbakar.length || f5.pemicuTersenjata.length
        ? `pemicu yang menyala: ${[...f5.pemicuTerbakar, ...f5.pemicuTersenjata].join(', ') || '—'} — ${f5.koinsidenTangga >= 2 ? `koinsiden ${f5.koinsidenTangga} pemicu searah ${f5.arahKoinsiden} = sumbu nyaris terbakar` : 'satu sumbu menyala, sisanya dingin'}`
        : 'semua pemicu masih DINGIN — bahan bakar disusun tanpa korek: keputusan berhenti di SIAGA',
      dasar: 'FAKTA',
    });
  }
  // WS denyut
  {
    const k = m.likuidasi!.klasterTerakhir;
    artiData.push({
      blok: `WS likuidasi (${m.likuidasi!.koneksi} · ${m.likuidasi!.kejadianKoin} kejadian)`,
      makna: m.likuidasi!.koneksi === 'MENDENGAR'
        ? `pendengar per-order hidup — klaster terakhir ${k ? `${k.sisi} ${usd(k.usd)} @ ${num(k.harga)}` : 'senyap (pasar belum membunuh siapa pun)'}: likuidasi nyata masuk radar dalam detik, bukan menunggu laporan`
        : `koneksi PUTUS (${m.likuidasi!.sambungUlang} sambung ulang) — klaster magnet mundur ke jangkar psikologis PERKIRAAN, diakui jujur`,
      dasar: 'FAKTA',
    });
  }
  // MOSSAD intelijen (v4 — doktrin negara: saling dukung mendukung)
  const mossad = m.mossad;
  const mossadHidup = mossad?.status === 'FRESH';
  if (mossadHidup && mossad) {
    const gerbangTeks = mossad.gerbangBawah != null && mossad.sentuhanBawah != null && mossad.sentuhanBawah > 0
      ? `gerbang bawah ${num(mossad.gerbangBawah)} dijaga (${mossad.sentuhanBawah}× disentuh lalu ditolak)`
      : mossad.gerbangAtas != null && mossad.sentuhanAtas != null && mossad.sentuhanAtas > 0
        ? `gerbang atas ${num(mossad.gerbangAtas)} dijaga (${mossad.sentuhanAtas}× disentuh lalu ditolak)`
        : 'tidak ada gerbang yang dijaga tangan besar saat ini';
    artiData.push({
      blok: `MOSSAD intelijen (${mossad.agent ?? 'agent'} · musuh ${mossad.arketipe ?? 'tak terbaca'} · umur ${mossad.umurDetik ?? '?'}s · mata ${mossad.mataTerbuka}/${mossad.mataTotal})`,
      makna: `${mossad.vonisKalimat ?? 'agent tanpa vonis'} — ancaman ${mossad.ancamanBand ?? 'NULL'} (skor ${mossad.ancamanSkor ?? 'NULL'}) · ${gerbangTeks} · Teri ${mossad.teriLabel ?? 'NULL'} (panik ${mossad.teriPanik ?? 'NULL'}/100) · venue: ${mossad.venueSisiTeks ?? 'NULL'} · perintah lapangan ${mossad.perintahKode ?? '—'}${mossad.opresAkurasi != null ? ` · akurasi OPRES ${mossad.opresAkurasi}% dari ${mossad.opresDinilai} op diadili` : ' · OPRES belum ada op selesai'}${mossad.terperbudak ? ` · ⚠ DIGIRING: ${mossad.tandaPerbudakan ?? 'tanda NULL'} — penawar: ${mossad.penawarPerbudakan ?? 'NULL'}` : ''}`,
      dasar: 'FAKTA',
    });
  }
  // SIDANG GABUNGAN (v4.2) — dewan 14 kursi dipanggil ke sidang final (telaah
  // pemilik: "keraguan pada tab-tab? dewan tab yang kurang? harus kekompakan")
  if (dewanHidup && dewan && kompakRincian && kompak != null) {
    const r = kompakRincian;
    const pct = (x: number) => (r.total > 0 ? Math.round((x / r.total) * 100) : 0);
    artiData.push({
      blok: `SIDANG GABUNGAN (dewan ${dewan.totalKursi} kursi · vonis dewan ${dewan.vonisDewan ?? '?'} · kepastian dewan ${dewan.kepastianDewan ?? '?'}% · ${dewan.versi ?? '?'})`,
      makna: `ketaatan dewan ke vonis final ${dorongAwal}: kompak ${kompak}/100 — bobot searah ${pct(r.searah)}%, melawan ${pct(r.melawan)}%, bisu (NETRAL) ${pct(r.bisu)}% dari ${r.total.toFixed(2)} bobot${pembangkang.length ? ` · pembangkang terberat: ${pembangkang.map((p) => `${p.id} ${p.label} ${p.vote}`).join(' & ')}` : ''}${bisuTerbesar ? ` · kursi bisu terbesar: ${bisuTerbesar.id} ${bisuTerbesar.label} (bobot ${bisuTerbesar.bobot.toFixed(2)}, kekuatan ${bisuTerbesar.kekuatan.toFixed(2)})` : ''} — dewan kompak = sumbangan keyakinan; dewan bisu/melawan = keyakinan dihukum jujur (bila tak kompak, negara dirombak)`,
      dasar: 'FAKTA',
    });
  }

  // F4 dompet tua
  if (dalang.f4) {
    const status = dalang.f4.daftar.map((d) => d.statusPerilaku);
    const dominan = [...new Set(status)].sort((a, b) => status.filter((s) => s === b).length - status.filter((s) => s === a).length)[0];
    artiData.push({
      blok: `F4 dompet tua (${dalang.f4.daftar.length} dompet · ${dalang.f4.jenisTangga})`,
      makna: dalang.f4.daftar.length
        ? `pemegang besar ${dalang.f4.daftar.slice(0, 2).map((d) => d.siapa).join(' & ')}… terpantau ${dominan} — target lepas & serok mereka menopang arah keputusan (harga beli ${dalang.f4.jenisTangga === 'FAKTA-BASIS-RANTAI' ? 'FAKTA rantai' : 'belum tergali — jangkar PERKIRAAN'})`
        : 'dompet tua belum terdaftar aktif — tangga lepas menunggu getLogs, NULL jujur',
      dasar: dalang.f4.jenisTangga === 'FAKTA-BASIS-RANTAI' ? 'FAKTA' : 'PERKIRAAN',
    });
  }

  // ============ 3) AKAN TERJADI — "kemudian gimana, kemudian gimana" ============
  const akanTerjadi: KeputusanFinal['akanTerjadi'] = [];
  let urut = 0;
  const push = (bila: string, maka: string, dasar: string) => akanTerjadi.push({ urut: ++urut, bila, maka, dasar });

  const magA = f2.magnetAtas, magB = f2.magnetBawah;
  push(
    `harga menyentuh magnet atas ${num(magA.harga)} (${ps(magA.jarakPct)})`,
    `klaster short di situ terbakar — serok atas: muatan dilepas di klaster, bukan ditahan puncak (ambang magnet ${ps(-0.5)} = TERBAKAR)`,
    magA.dasar === 'BUKTI' ? 'FAKTA' : 'PERKIRAAN',
  );
  push(
    `magnet atas DITOLAK (sumbu atas gagal, harga ditutup kembali di bawah ${num(f2.targetSerok.arah === 'ATAS' ? magA.harga * 0.985 : h ?? magA.harga)})`,
    `gravitasi berbalik ke magnet bawah ${num(magB.harga)} (${ps(magB.jarakPct)}) — likuidasi long palsu jalan menekan harga, darah panik dipungut di sana`,
    'PERKIRAAN',
  );
  if (strip.fundingKini != null && strip.fundingMean != null) {
    push(
      `funding kini ${ps(strip.fundingKini * 100, 3)} membalik melewati rata ${ps(strip.fundingMean * 100, 3)}`,
      `bensin arah kini berbalik sisi — agenda kebalik mengikuti kerumunan yang baru ramai; vonis F1 dihitung ulang siklus berikut`,
      'FAKTA',
    );
  }
  if (strip.deltaOI12j != null) {
    push(
      `delta OI 12j ${ps(strip.deltaOI12j, 1)} berbalik gugur melewati −3%`,
      `posisi dilepas lebih cepat dari yang dibangun = likuidasi ditutup — sumbu padam, tahap mundur ke MENYIAPKAN (hukum: OI gugur = radar menahan)`,
      'PERKIRAAN',
    );
  }
  push(
    `WS menangkap likuidasi ${m.likuidasi!.kejadianKoin ? 'berikutnya' : 'pertama'} (per-order realtime)`,
    `pemicu SEROK-MAGNET naik kelas DINGIN→SENJATA→TERBAKAR — keputusan final bergeser dari TUNGGU ke PENGIKUT otomatis pada segarkan berikutnya`,
    'FAKTA',
  );
  if (f5 && (f5.koinsidenTangga >= 1)) {
    push(
      `koinsiden pemicu naik ${f5.koinsidenTangga} → ${f5.koinsidenTangga + 1} ke ${f5.arahKoinsiden}`,
      `dalang melapor sumbu terbakar penuh — tahap ${dalang.tahapan.tahapKini} maju ke MEREDAH/SEROK sesuai arah ${f5.arahKoinsiden}`,
      'PERKIRAAN',
    );
  }

  // ============ 4) VONIS — "dari semua itu, MAKA ..." ============
  const dorong = dalang.vonis.dorong;
  const tahap = dalang.tahapan.tahapKini;
  const teknik = dalang.vonis.teknik;
  const tSerok = f2.targetSerok;

  // v4: kursi intelijen — bila MOSSAD hidup, 15% keyakinan diserap dari agen
  // (dibobot mata terbuka K10 oleh mossad-intel); bila tidak, formula lama.
  const mossadHidupVonis = m.mossad?.status === 'FRESH';
  const mossadKeyakinan = mossadHidupVonis ? clamp(m.mossad?.keyakinan ?? 0, 0, 100) : null;
  // v4.2: lima varian formula — bobot selalu berjumlah 1.00, kompak masuk
  // hanya bila dewan FRESH & arah final terbaca (NULL jujur, bukan nol palsu).
  const keyakinan = mossadHidupVonis && mossadKeyakinan != null && kompak != null
    ? Math.round(clamp(
      0.28 * f1.kepercayaan + 0.20 * clamp(f1.bbm, 0, 100) + 0.18 * kesegaran.skor + 0.14 * mossadKeyakinan + 0.20 * kompak, 0, 100))
    : kompak != null
      ? Math.round(clamp(
        0.32 * f1.kepercayaan + 0.23 * clamp(f1.bbm, 0, 100) + 0.20 * kesegaran.skor + 0.25 * kompak, 0, 100))
      : mossadHidupVonis && mossadKeyakinan != null
        ? Math.round(clamp(
          0.35 * f1.kepercayaan + 0.25 * clamp(f1.bbm, 0, 100) + 0.25 * kesegaran.skor + 0.15 * mossadKeyakinan, 0, 100))
        : Math.round(clamp(
          0.4 * f1.kepercayaan + 0.3 * clamp(f1.bbm, 0, 100) + 0.3 * kesegaran.skor, 0, 100));
  const keputusanTeks =
    `Dari semua itu MAKA: ${dorong} — harga diperlakukan menuju target serok ${num(tSerok.harga)} (${ps(tSerok.jarakPct)}, fuel ${usd(tSerok.fuel)}), tahap playbook ${tahap}, teknik ${teknik}. ` +
    `Kemudian: bila sumbu ${[...(f5?.pemicuTerbakar ?? []), ...(f5?.pemicuTersenjata ?? [])].slice(0, 2).join('+') || 'SEROK-MAGNET'} menyala penuh, ikuti mesin — jangan mendahului; bila magnet ditolak, arah berbalik ke ${num(magB.harga)} seperti rantai di bawah. ` +
    `Intinya: data ini artinya kerumunan ${f1.skor > 0 ? 'short' : 'long'} adalah bahan bakar yang sedang disusun — sikap sekarang ${SIKAP[tahap] ?? 'SIAGA'}.`;

  // ============ 5) LANGKAH SEKARANG ============
  const zona = h != null
    ? (tSerok.arah === 'ATAS'
      ? `${num(h * 0.97)} — ${num(h)} (buy-in bertahap di bawah harga)`
      : `${num(h)} — ${num(h * 1.03)} (short-cover/penghindaran di atas harga)`)
    : 'NULL jujur';
  const invalidasi = h != null
    ? (tSerok.arah === 'ATAS'
      ? `${num((magB.harga ?? h * 0.93) * 0.99)} — menembus magnet bawah = tekanan turun menang`
      : `${num((magA.harga ?? h * 1.07) * 1.01)} — menembus magnet atas = tekanan naik menang`)
    : 'NULL jujur';

  const pembatal: string[] = [
    `harga menembus dan bertahan di ${tSerok.arah === 'ATAS' ? `bawah ${num((magB.harga ?? h ?? 0) * 0.99)}` : `atas ${num((magA.harga ?? h ?? 0) * 1.01)}`} → vonis ${dorong} GUGUR, arah dibalik`,
  ];
  if (strip.fundingKini != null && strip.fundingMean != null) pembatal.push(`funding membalik melewati rata (${ps(strip.fundingMean * 100, 3)}) → bensin arah kini tukar sisi`);
  if (strip.deltaOI12j != null) pembatal.push(`OI gugur >3% dalam 12j → sumbu padam, keputusan mundur ke SIAGA`);
  pembatal.push(`organ jadi USANG (penggali >${BATAS.radar}s · nadi >${BATAS.likuidasi}s · dalang >${BATAS.dalang}s) → keputusan turun ke TUNGGU-BUKTI jujur, tidak dipertahankan`);
  if (m.likuidasi!.koneksi !== 'MENDENGAR') pembatal.push('WS tetap PUTUS → klaster magnet hanya PERKIRAAN — keputusan menyusut ke arah kasar');
  // v4 pembatal dari agen intelijen (dua arah, tanpa beku)
  if (mossadHidup && m.mossad) {
    if (m.mossad.perintahCabut) pembatal.push(`MOSSAD ${m.mossad.perintahKode ?? 'PK'} dicabut: ${m.mossad.perintahCabut} → suara intelijen ditarik, keyakinan kembali ke formula organ`);
    if (m.mossad.terperbudak) pembatal.push(`MOSSAD tandai ${m.mossad.tandaPerbudakan ?? 'PERBUDAKAN'} → aksi tiba-tiba melawan klaim kita; vonis GUGUR bila ${m.mossad.balikArahBila ?? 'balikArah NULL'}`);
    if (m.mossad.mataTotal > 0 && m.mossad.mataTerbuka === 0) pembatal.push('seluruh mata intelijen TERTUTUP → suara MOSSAD sunam dari keyakinan (rabun jujur, bukan sok yakin)');
  }
  // v4.2 pembatal dari dewan 14 kursi (sidang gabungan — tanpa kompak, dirombak)
  if (dewanHidup && dewan && kompakRincian) {
    const r = kompakRincian;
    const pctMelawan = r.total > 0 ? Math.round((r.melawan / r.total) * 100) : 0;
    if (pctMelawan >= 30) pembatal.push(`dewan terbelah: ${pctMelawan}% bobot melawan vonis ${dorong}${pembangkang.length ? ` (${pembangkang.map((p) => `${p.id} ${p.label} ${p.vote}`).join(' & ')})` : ''} → bila pembangkang menguat melewati searah, vonis GUGUR jujur`);
    if (kompak != null && kompak < 25) pembatal.push(`ketaatan dewan ${kompak}/100 < 25 — negara tak kompak saat ini (kursi bisu ${kursiBisuN}/${dewan.totalKursi}): keputusan mudah dirombak pasar, skala sikap wajib dikecilkan`);
    if (dewan.arahDewan && arahFinalDir && dewan.arahDewan !== arahFinalDir) pembatal.push(`dewan arena vonis ${dewan.vonisDewan ?? dewan.arahDewan} melawan vonis final ${dorong} — dua pemerintah beda arah = tahan panas, tunggu salah satu menyerah sebelum menambah risiko`);
    if (dewan.kepastianDewan != null && dewan.kepastianDewan < 40) pembatal.push(`kepastian ketua dewan ${dewan.kepastianDewan}% < 40 — ketua sendiri ragu: vonis final dijaga skala kecil sampai ketua tegas`);
  }

  return {
    at,
    vonis: {
      keputusan: keputusanTeks,
      arah: dorong, tahap, teknik,
      keyakinan,
      rumusKeyakinan: mossadHidupVonis && mossadKeyakinan != null && kompak != null
        ? `keyakinan = 0.28×kepercayaanF1(${f1.kepercayaan}) + 0.20×BBM(${f1.bbm}) + 0.18×kesegaran(${kesegaran.skor}) + 0.14×intelijenMOSSAD(${mossadKeyakinan}) + 0.20×ketaatanDewan(${kompak}) = ${keyakinan} — PERKIRAAN, rumus terbuka (v4.2 sidang gabungan)`
        : kompak != null
          ? `keyakinan = 0.32×kepercayaanF1(${f1.kepercayaan}) + 0.23×BBM(${f1.bbm}) + 0.20×kesegaran(${kesegaran.skor}) + 0.25×ketaatanDewan(${kompak}) = ${keyakinan} — PERKIRAAN, rumus terbuka (v4.2, kursi intelijen tutup)`
          : mossadHidupVonis && mossadKeyakinan != null
            ? `keyakinan = 0.35×kepercayaanF1(${f1.kepercayaan}) + 0.25×BBM(${f1.bbm}) + 0.25×kesegaran(${kesegaran.skor}) + 0.15×intelijenMOSSAD(${mossadKeyakinan}) = ${keyakinan} — PERKIRAAN, rumus terbuka`
            : `keyakinan = 0.4×kepercayaanF1(${f1.kepercayaan}) + 0.3×BBM(${f1.bbm}) + 0.3×kesegaran(${kesegaran.skor}) = ${keyakinan} — PERKIRAAN, rumus terbuka`,
      dasar: 'CAMPURAN',
    },
    artiData,
    akanTerjadi,
    langkahSekarang: {
      sikap: SIKAP[tahap] ?? 'SIAGA',
      zona,
      targetSerok: `${num(tSerok.harga)} (${ps(tSerok.jarakPct)}) · fuel ${usd(tSerok.fuel)} · ${tSerok.dasar}`,
      invalidasi,
      alasan: dalang.aksiHariIni,
    },
    pembatal,
    kesegaran,
    catatanJujur: [
      `keputusan disintesis dari ${m.radar!.sumber.filter((s) => s.status === 'HIDUP').length}/${m.radar!.sumber.length} sumber hidup — API tidak mengarang angka baru`,
      'keyakinan adalah PERKIRAAN berformula; bukti FAKTA hanya dari organ yang bisa dibuka ulang',
      `batas kesegaran = 2× siklus organ (radar 620s · nadi 130s · dalang 620s) — kini ${kesegaran.radar.umurDetik ?? 'NULL'}/${kesegaran.likuidasi.umurDetik ?? 'NULL'}/${kesegaran.dalang.umurDetik ?? 'NULL'}s`,
      m.mossad?.status === 'FRESH'
        ? `kursi intelijen MOSSAD hidup (umur ${m.mossad.umurDetik ?? '?'}s ≤ 1200s) — doktrin negara: saling dukung mendukung`
        : 'kursi intelijen MOSSAD tak segar/tutup — keyakinan memakai formula organ murni (NULL jujur)',
      dewanHidup && dewan && kompak != null
        ? `sidang gabungan: dewan ${dewan.totalKursi} kursi dihitung ke keyakinan (kompak ${kompak}/100, bisu ${kursiBisuN} kursi) — telaah pemilik 2026-12-17: keyakinan lama 58-60 bukan kebetulan, dewan memang tak pernah dipanggil; 99 jujur hanya mungkin saat seluruh negara satu suara, 99 palsu dilarang`
        : 'dewan arena tak tersidang/tak terbaca — keyakinan final jalan tanpa ketaatan dewan (NULL jujur, bukan kompak palsu)',
    ],
  };
}
