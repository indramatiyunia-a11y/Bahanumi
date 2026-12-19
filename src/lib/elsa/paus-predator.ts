// ============================================================
// MICAPROFITA-ELSA · NALURI PREDATOR RADAR PAUS (paus-predator-v1)
// (keluhan pemilik, 2026-11-26): "Radar Paus ini jiwanya sudah mati
//  total. Seharusnya ia hidup sebagai 'pendeteksi pergerakan besar
//  yang SEDANG MEMBENTUK', bukan sekadar menampilkan whale yang
//  sudah lewat atau yang sudah terlalu jelas. Amigdalanya mati,
//  sehingga ia tidak bisa merasakan 'bau' akumulasi atau distribusi
//  yang masih gelap. Akibatnya kita selalu datang terlambat. Radar
//  Paus harus punya naluri predator, bukan cuma jadi papan
//  informasi yang dingin."
// Jadi radar diberi HIDUNG + NALURI:
//   1) BAU (0..100) — aromanya AKUMULASI/DISTRIBUSI yang masih
//      GELAP: belum ada cetakan jelas, tapi arusnya sudah berubah
//      (absorpsi, CVD divergen, OI senyap, TWAP belah, dinding
//      isi-ulang, venue senyap, penempatan net, funding vs kerumunan).
//      Bau MENGENDAP dan MENGUAP seperti bau hewan sungguhan:
//      naik pelan-pelan saat bukti menumpuk, turun cepat saat sumber
//      bau hilang — dilarang on/off kasar seperti lampu.
//   2) FASE BURU — DUDUK (tak ada bau, jujur) → MENCium → MENGEJAR
//      → SERGAP (rencana sergap diterbitkan + kesaksian ke dewan).
//      Bila bau menguap setelah sergap → BAU_HILANG: predator
//      MENYATAKAN kalah buron di diary, bukan mengarang "aman".
//   3) SERGAP — setiap fase SERGAP mencatat sergap nyata (arah,
//      harga, target, batas, horizon 6 jam) dan DIADILI candle
//      harga hidup denyut berikutnya: TEPAT / GAGAL / HAUS.
//      Rekam jejak predator (n/tepat/gagal/akurasi) MENGUBAH
//      ambang sergap sendiri: predator yang sering salah jadi
//      lebih sabar (bau harus lebih pekat baru boleh sergap),
//      predator yang tepat boleh lebih agresif — calibrasi dari
//      medan, bukan angka mati.
//   4) KESAKSIAN — 'RADAR-PAUS:PREDATOR' duduk di dewan AR-E10
//      saat bau ≥ 35: pergerakan besar yang sedang DIBENTUK ikut
//      memutuskan arah SEBELUM ia terlalu jelas (datang lebih awal,
//      bukan menagih balik pergerakan yang sudah lewat).
//   5) DIARY PREDATOR — bicara orang-pertama: "bau naik 12→34
//      AKUMULASI — absorpsi terbaca; aku mulai menguntit" — amigdala
//      yang hidup punya suara, bukan papan info dingin.
// Hukum jujur: bau adalah INFERENSI dari arus, BUKAN fakta cetakan;
// tiap sergap diadili harga nyata dan akurasinya ditampilkan apa
// adanya — termasuk 0%. Dilarang mengarang bau saat data kosong.
// ============================================================
import fs from 'fs';
import { catatOtonomi } from './otonomi';

const DIR_PRD = '/home/z/my-project/db/elsa/paus';
const FILE_PREDATOR = `${DIR_PRD}/predator.json`;
const CAP_DIARY = 40;
const CAP_SERGAP = 12;
const HORIZON_JAM = 6;

export type FasePredator = 'DUDUK' | 'MENCium' | 'MENGEJAR' | 'SERGAP' | 'BAU_HILANG';

export type Serkap = {
  id: string; at: string; arah: 'NAIK' | 'TURUN';
  bauSaat: number; hargaSaat: number;
  targetPct: number; batasPct: number; horizonJam: number;
  pemicu: string; batalBila: string;
  status: 'AKTIF' | 'TEPAT' | 'GAGAL' | 'HAUS';
  selesaiAt?: string; selesaiHarga?: number; cerita?: string;
};

export type PredatorData = {
  v: 1;
  at: string; denyutKe: number;
  bau: number; bauLalu: number | null;
  arah: 'AKUMULASI' | 'DISTRIBUSI' | 'SAMAR';
  fase: FasePredator;
  umurDenyut: number; // berapa denyut bau terus tercium
  streakNaik: number; // bau naik berturut-turut (bau menajam)
  ambangSergap: number; // ambang dinamis hasil kalibrasi rekam jejak
  mangsa: string | null; // deskripsi buruan yang diuntit
  sergapPlan: { zona: string; pemicu: string; batalBila: string; horizonJam: number } | null;
  sergapAktif: Serkap[];
  sergapSelesai: Serkap[];
  rekam: { nSergap: number; nTepat: number; nGagal: number; nHaus: number; akurasi: number };
  sumberBau: { sumber: string; sumbang: number; bukti: string }[];
  diary: { at: string; teks: string }[];
  kesaksian: { dari: string; vote: 'NAIK' | 'TURUN' | 'NETRAL'; kekuatan: number; cara: string }[];
  jujur: string[];
};

type BahanPredator = {
  harga: number;
  senyapSkor: number;
  senyapTemuan: { jenis: string; arah: string; kekuatan: number; judul: string; usd: number | null }[];
  netSpotUsd: number;
  longBaruUsd: number;
  shortBaruUsd: number;
  sisiPenempatan: string;
  fundingPct: number;
  kerumunanLongPct: number | null;
  dindingMundur24j: number;
  cetakanPausUsd: number;
};

type StatePredator = PredatorData & { sergapSelesai: Serkap[]; berikutId: number };

function bacaState(): StatePredator {
  const def: StatePredator = {
    v: 1, at: '', denyutKe: 0, bau: 0, bauLalu: null, arah: 'SAMAR', fase: 'DUDUK',
    umurDenyut: 0, streakNaik: 0, ambangSergap: 60, mangsa: null, sergapPlan: null,
    sergapAktif: [], sergapSelesai: [], berikutId: 1,
    rekam: { nSergap: 0, nTepat: 0, nGagal: 0, nHaus: 0, akurasi: 0 },
    sumberBau: [], diary: [], kesaksian: [],
    jujur: ['bau = INFERENSI arus (absorpsi/CVD/OI/TWAP/dinding), bukan fakta cetakan — tiap sergap diadili harga hidup, akurasi ditampilkan apa adanya'],
  };
  try {
    if (fs.existsSync(FILE_PREDATOR)) {
      const j = JSON.parse(fs.readFileSync(FILE_PREDATOR, 'utf8')) as Partial<StatePredator>;
      if (j && typeof j.bau === 'number') return { ...def, ...j, rekam: { ...def.rekam, ...(j.rekam ?? {}) } };
    }
  } catch { /* ingatan rusak — mulai baru jujur */ }
  return def;
}
function tulisState(st: StatePredator): void {
  try {
    fs.mkdirSync(DIR_PRD, { recursive: true });
    fs.writeFileSync(FILE_PREDATOR, JSON.stringify(st));
  } catch { /* gagal simpan — hidup di memori proses */ }
}
const hargaF = (v: number) => (v < 0.1 ? v.toFixed(6) : v.toFixed(4));
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ---------------- hidung: bau mentah dari bukti GELAP ----------------
function hitungBau(b: BahanPredator): { mentah: number; arah: 'AKUMULASI' | 'DISTRIBUSI' | 'SAMAR'; sumber: { sumber: string; sumbang: number; bukti: string }[] } {
  const sumber: { sumber: string; sumbang: number; bukti: string }[] = [];
  let skor = 0;
  let arahSkor = 0; // + akumulasi, − distribusi
  // 1) temuan senyap — inti "arus berubah sambil harga diam" (bukti paling gelap)
  for (const t of b.senyapTemuan.slice(0, 8)) {
    const w = t.kekuatan * 26;
    if (w < 3) continue;
    skor += w;
    if (t.arah === 'NAIK') arahSkor += w;
    else if (t.arah === 'TURUN') arahSkor -= w;
    sumber.push({ sumber: `senyap:${t.jenis}`, sumbang: Math.round(w), bukti: `${t.judul}${t.usd !== null ? ` (~$${Math.round(t.usd).toLocaleString('id-ID')})` : ''}` });
  }
  // 2) dinding yang MUNDUR tanpa kontak = bait/spoof — operasi aktif menyamar
  if (b.dindingMundur24j > 0) {
    const w = Math.min(20, 6 + b.dindingMundur24j * 4);
    skor += w;
    sumber.push({ sumber: 'dinding-bait', sumbang: Math.round(w), bukti: `${b.dindingMundur24j} dinding MUNDUR 24 jam — ada yang menebar umpan di buku` });
  }
  // 3) penempatan net satu sisi (tanpa cetakan dramatis) — arah diam-diam
  const netSpot = b.netSpotUsd;
  if (Math.abs(netSpot) >= 1200) {
    const w = Math.min(14, Math.abs(netSpot) / 700);
    skor += w;
    arahSkor += netSpot > 0 ? w : -w;
    sumber.push({ sumber: 'net-spot', sumbang: Math.round(w), bukti: `net spot ${netSpot > 0 ? '+' : '-'}$${Math.round(Math.abs(netSpot)).toLocaleString('id-ID')} tanpa keributan` });
  }
  const dFut = b.longBaruUsd - b.shortBaruUsd;
  if (Math.abs(dFut) >= 2500 && b.sisiPenempatan !== 'SEIMBANG') {
    const w = Math.min(12, Math.abs(dFut) / 1800);
    skor += w;
    arahSkor += dFut > 0 ? w : -w;
    sumber.push({ sumber: 'penempatan-futures', sumbang: Math.round(w), bukti: `penempatan 4 jam condong ${b.sisiPenempatan} (selisih $${Math.round(Math.abs(dFut)).toLocaleString('id-ID')})` });
  }
  // 4) funding vs kerumunan — paus melawan arus = bau klasik
  if (b.kerumunanLongPct !== null && Math.abs(b.fundingPct) > 0.005) {
    const sesakLong = b.kerumunanLongPct >= 58;
    const f = b.fundingPct > 0;
    if (sesakLong === f) { const w = 8; skor += w; arahSkor -= w; sumber.push({ sumber: 'funding-vs-kerumunan', sumbang: w, bukti: `kerumunan sesak ${b.kerumunanLongPct}% long + funding positif — bensin satu sisi, paus biasanya di sisi lawan` }); }
    else { const w = 5; skor += w; arahSkor += w; sumber.push({ sumber: 'funding-vs-kerumunan', sumbang: w, bukti: `kerumunan di sisi lelah (${b.kerumunanLongPct}% long) — tekanan squeeze condong NAIK` }); }
  }
  // 5) cetakan paus yang BELUM dramatis tapi berulang (bumbu terakhir, bobot kecil)
  if (b.cetakanPausUsd >= 3000 && b.cetakanPausUsd < 25000) {
    const w = 6;
    skor += w;
    sumber.push({ sumber: 'cetakan-berulang', sumbang: w, bukti: `cetakan paus jendela ini $${Math.round(b.cetakanPausUsd).toLocaleString('id-ID')} — belum dramatis, tapi ada` });
  }
  const arah: 'AKUMULASI' | 'DISTRIBUSI' | 'SAMAR' = Math.abs(arahSkor) < Math.max(4, skor * 0.25) ? 'SAMAR' : arahSkor > 0 ? 'AKUMULASI' : 'DISTRIBUSI';
  return { mentah: clamp(Math.round(skor), 0, 100), arah, sumber };
}

// ---------------- otak predator: satu denyut penuh ----------------
let berjalan = false;
export async function denyutPredator(b: BahanPredator): Promise<PredatorData> {
  if (berjalan) return bacaState();
  berjalan = true;
  try {
    const st = bacaState();
    const lama = { ...st };
    const { mentah, arah, sumber } = hitungBau(b);
    const denyutKe = st.denyutKe + 1;

    // kalibrasi ambang dari rekam jejak sendiri: predator salah → sabar; predator tepat → agresif
    const ak = st.rekam.nTepat + st.rekam.nGagal > 0 ? st.rekam.nTepat / (st.rekam.nTepat + st.rekam.nGagal) : 0;
    const ambang = clamp(Math.round(60 - (ak - 0.5) * 16), 50, 70);

    // bau mengendap & menguap seperti bau sungguhan
    let bau: number;
    if (mentah >= st.bau * 0.6) bau = Math.round(Math.min(100, mentah * 0.55 + st.bau * 0.45)); // menumpuk
    else bau = Math.round(st.bau * 0.72); // menguap — bukan lampu on/off
    if (st.bau === 0 && mentah > 0) bau = mentah; // bau pertama masuk langsung
    const streakNaik = bau > st.bau + 2 ? st.streakNaik + 1 : 0;
    const umurDenyut = bau >= 18 ? st.umurDenyut + 1 : 0;

    // fase buru
    let fase: FasePredator;
    if (bau >= ambang) fase = 'SERGAP';
    else if (bau >= 40) fase = 'MENGEJAR';
    else if (bau >= 18) fase = 'MENCium';
    else if (st.fase === 'SERGAP' || st.fase === 'MENGEJAR' || st.fase === 'MENCium') fase = 'BAU_HILANG';
    else fase = 'DUDUK';

    // mangsa + rencana sergap
    const mangsa = bau >= 18
      ? `${arah} gelap sedang DIBENTUK: ${sumber.slice(0, 2).map((s) => s.bukti).join(' · ') || 'arus berubah pelan'} — buruan: ${arah === 'DISTRIBUSI' ? 'tekan turun saat tampungan lemas' : arah === 'AKUMULASI' ? 'lonjakan searah saat tampung selesai' : 'pecahan kepercayaan arah, belum layak diserang'}. Umur bau ${umurDenyut} denyut, tajam ${streakNaik > 0 ? `+${streakNaik}x berturut` : 'stabil'}.`
      : null;
    const sergapPlan = bau >= 40
      ? {
        zona: `$${hargaF(b.harga * 0.985)} – $${hargaF(b.harga * 1.015)} (pita 1,5% sekitar harga hidup)`,
        pemicu: arah === 'DISTRIBUSI'
          ? 'velocity turun ≥0,5%/menit + kerumunan long sesak — sergap SELL saat lampu keluar'
          : arah === 'AKUMULASI'
            ? 'velocity naik ≥0,5%/menit + dinding ASK terbesar patah — sergap BUY saat gelombang keluar'
            : 'satu bukti senyap menajam ≥0,7 kekuatan searah — tanpa itu dilarang sergap',
        batalBila: `bau < 18 dua denyut berturut ATAU harga keluar zona −1,5% melawan arah ATAU umur bau > ${HORIZON_JAM + 2} denyut tanpa pelampiasan`,
        horizonJam: HORIZON_JAM,
      }
      : null;

    // sergap baru bila masuk fase SERGAP dan tidak ada yang aktif searah
    const diary = [...st.diary];
    const sergapAktif = [...st.sergapAktif];
    let berikutId = st.berikutId ?? 1;
    if (fase === 'SERGAP' && arah !== 'SAMAR') {
      const adaAktif = sergapAktif.some((s) => s.status === 'AKTIF' && s.arah === (arah === 'AKUMULASI' ? 'NAIK' : 'TURUN'));
      if (!adaAktif) {
        const ser: Serkap = {
          id: `SERGAP-${String(berikutId).padStart(3, '0')}`,
          at: new Date().toISOString(),
          arah: arah === 'AKUMULASI' ? 'NAIK' : 'TURUN',
          bauSaat: bau, hargaSaat: b.harga,
          targetPct: arah === 'AKUMULASI' ? 2.6 : 2.6,
          batasPct: 1.9, horizonJam: HORIZON_JAM,
          pemicu: sergapPlan?.pemicu ?? '—',
          batalBila: sergapPlan?.batalBila ?? '—',
          status: 'AKTIF',
        };
        berikutId++;
        sergapAktif.unshift(ser);
        diary.unshift({
          at: ser.at,
          teks: `bau ${st.bau}→${bau} ${arah} (denyut ke-${denyutKe}) — melewati ambang sergap ${ambang}: aku MELONCAT. ${ser.id} ${ser.arah} @ $${hargaF(ser.hargaSaat)}, target +${ser.targetPct}%, batas −${ser.batasPct}%, horizon ${ser.horizonJam} jam. Naluri bilang ia terbentuk SEKARANG — bukan setelah terlihat semua orang.`,
        });
      }
    } else if (fase === 'MENGEJAR' && st.fase !== 'MENGEJAR' && st.fase !== 'SERGAP') {
      diary.unshift({ at: new Date().toISOString(), teks: `bau ${st.bau}→${bau} ${arah} — aku mulai MENGUNTIT (denyut ke-${denyutKe}): ${sumber[0]?.bukti ?? 'arus berubah pelan'}. Belum sergap — menunggu bau pekat ≥${ambang}.` });
    } else if (fase === 'MENCium' && st.fase === 'DUDUK') {
      diary.unshift({ at: new Date().toISOString(), teks: `bau pertama tercium ${st.bau}→${bau} ${arah} (denyut ke-${denyutKe}) — hidung menyala: ${sumber[0]?.bukti ?? 'sesuatu bergerak di bawah permukaan'}. Mulai memindai.` });
    } else if (fase === 'BAU_HILANG') {
      diary.unshift({ at: new Date().toISOString(), teks: `bau menguap ${st.bau}→${bau} — AKU MENYATAKAN KEHILANGAN BURON (denyut ke-${denyutKe}). ${st.sergapAktif.some((s) => s.status === 'AKTIF') ? 'Sergap aktif tetap dijaga sampai horizonnya habis — dilarang berpura-pura bau masih ada.' : 'Tidak ada sergap yang tertanggung — kembali duduk, hidung tetap mendekam.'}` });
    } else if (fase === 'DUDUK' && st.fase !== 'DUDUK' && st.fase !== 'BAU_HILANG') {
      diary.unshift({ at: new Date().toISOString(), teks: `medan bau bebas (denyut ke-${denyutKe}) — aku DUDUK dan mengakuinya jujur: tidak ada pergerakan besar sedang dibentuk yang bisa kucium. Duduk bukan kemalasan — ini sabar berdasar bukti.` });
    }

    // sergap aktif DIADILI harga hidup — predator menanggung akibat nalurinya
    const selesai = [...st.sergapSelesai];
    const rekam = { ...st.rekam };
    for (const s of sergapAktif) {
      if (s.status !== 'AKTIF') continue;
      const umurJam = (Date.now() - Date.parse(s.at)) / 3_600_000;
      const naik = s.arah === 'NAIK';
      const pTarget = s.hargaSaat * (1 + (naik ? s.targetPct : -s.targetPct) / 100);
      const pBatas = s.hargaSaat * (1 + (naik ? -s.batasPct : s.batasPct) / 100);
      const kenaTarget = naik ? b.harga >= pTarget : b.harga <= pTarget;
      const kenaBatas = naik ? b.harga <= pBatas : b.harga >= pBatas;
      if (kenaTarget) {
        s.status = 'TEPAT'; s.selesaiAt = new Date().toISOString(); s.selesaiHarga = b.harga;
        s.cerita = `sergap ${s.id} TEPAT dalam ${umurJam.toFixed(1)} jam: harga $${hargaF(s.hargaSaat)} → $${hargaF(b.harga)} (bau ${s.bauSaat}) — naluri predator terbukti baca pembentukan lebih dulu`;
        rekam.nSergap++; rekam.nTepat++;
      } else if (kenaBatas) {
        s.status = 'GAGAL'; s.selesaiAt = new Date().toISOString(); s.selesaiHarga = b.harga;
        s.cerita = `sergap ${s.id} GAGAL dalam ${umurJam.toFixed(1)} jam: harga berbalik ke $${hargaF(b.harga)} melawan arah (bau ${s.bauSaat}) — luka predator diakui: bau ${s.bauSaat} ternyata belum cukup pekat/murni`;
        rekam.nSergap++; rekam.nGagal++;
        diary.unshift({ at: s.selesaiAt, teks: `LUKA: ${s.cerita} — ambang sergap ${ambang}→${clamp(ambang + 3, 50, 70)} diperketat otomatis.` });
      } else if (umurJam >= s.horizonJam) {
        s.status = 'HAUS'; s.selesaiAt = new Date().toISOString(); s.selesaiHarga = b.harga;
        s.cerita = `sergap ${s.id} HAUS (horizon ${s.horizonJam} jam lewat tanpa target/batas): harga berakhir $${hargaF(b.harga)} — pergerakan yang dicium tak pernah lahir; dihitung BUKAN tepat`;
        rekam.nSergap++; rekam.nHaus++;
      }
    }
    rekam.akurasi = rekam.nTepat + rekam.nGagal > 0 ? Math.round((rekam.nTepat / (rekam.nTepat + rekam.nGagal)) * 1000) / 1000 : 0;
    const sergapAktifSisa = sergapAktif.filter((s) => s.status === 'AKTIF');
    const sergapSelesai = [...selesai, ...sergapAktif.filter((s) => s.status !== 'AKTIF')].slice(0, CAP_SERGAP * 2);

    // kesaksian ke dewan AR-E10 — pergerakan yang DIBENTUK ikut memutuskan
    const kesaksian: PredatorData['kesaksian'] = [];
    if (bau >= 35 && arah !== 'SAMAR') {
      const vote = arah === 'AKUMULASI' ? 'NAIK' as const : 'TURUN' as const;
      kesaksian.push({
        dari: 'RADAR-PAUS:PREDATOR', vote,
        kekuatan: Math.round(clamp((bau / 100) * 7, 2, 7) * 10) / 10,
        cara: `bau ${bau}/100 ${arah} sedang dibentuk (umur ${umurDenyut} denyut, tajam ${streakNaik}x) — ${mangsa ?? ''} rekam jejak sergap: ${rekam.nTepat} tepat / ${rekam.nGagal} gagal (akurasi ${(rekam.akurasi * 100).toFixed(0)}%) — datang SEBELUM pergerakan terlalu jelas, bukan menagih balik`,
      });
    }

    if (diary.length > CAP_DIARY) diary.length = CAP_DIARY;
    const out: StatePredator = {
      v: 1, at: new Date().toISOString(), denyutKe,
      bau, bauLalu: st.bau, arah, fase, umurDenyut, streakNaik, ambangSergap: ambang,
      mangsa, sergapPlan, sergapAktif: sergapAktifSisa, sergapSelesai, berikutId,
      rekam,
      sumberBau: sumber.slice(0, 8),
      diary,
      kesaksian,
      jujur: [
        'bau adalah INFERENSI dari arus (absorpsi/CVD/OI-senyap/TWAP/dinding-bait/penempatan net), BUKAN fakta cetakan tunggal — dilarang disebut "pasti"',
        `tiap sergap DIADILI harga hidup denyut berikutnya: ${rekam.nSergap} sergap → ${rekam.nTepat} TEPAT, ${rekam.nGagal} GAGAL, ${rekam.nHaus} HAUS (akurasi ${(rekam.akurasi * 100).toFixed(0)}%) — rekam jejak mengubah ambang sergap sendiri (${ak ? `calibrasi aktif: ambang ${ambang}` : 'belum ada data — ambang default'})`,
        'bau menguap cepat saat bukti hilang (−28%/denyut) dan menumpuk pelan saat bukti datang — seperti bau hewan sungguhan, bukan lampu on/off',
        'predator mengakui BAU_HILANG di diary — kehilangan buron dinyatakan, bukan disembunyikan di balik "aman"',
      ],
    };
    tulisState(out);
    // buku otonomi — naluri predator menyala sendiri
    if (fase !== lama.fase || Math.abs(bau - lama.bau) >= 10) {
      catatOtonomi({
        mesin: 'RADAR-PREDATOR', pemicu: 'JANTUNG', mandiri: true,
        hasil: `bau ${st.bau}→${bau} ${arah} · fase ${lama.fase}→${fase} · sergap aktif ${sergapAktifSisa.length} · rekam ${rekam.nTepat}T/${rekam.nGagal}G (${(rekam.akurasi * 100).toFixed(0)}%)`,
        bukti: sumber.slice(0, 3).map((s) => `${s.sumber}: +${s.sumbang}`).join(' · ') || 'medan bau bebas',
      });
    }
    return out;
  } finally {
    berjalan = false;
  }
}

// bacaan jiwa tersimpan — dipakai UI/payload tanpa denyut ulang
export function bacaPredator(): PredatorData | null {
  const st = bacaState();
  return st.denyutKe > 0 ? st : null;
}
