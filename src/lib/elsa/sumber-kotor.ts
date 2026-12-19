// ============================================================
// MICAPROFITA-ELSA · LAPISAN KOTOR MATRIKS SUMBER (sumber-kotor-v1)
// (keluhan pemilik, 2026-11-26): "Matriks Sumber saat ini terlalu
//  kaku dan 'bersih'. Padahal sumber dana di market itu kotor,
//  berlapis, dan penuh tipu daya. Matriks ini seharusnya bisa
//  memetakan aliran yang saling silang (wash trading, spoofing,
//  transfer antar exchange, dll) secara hidup, bukan cuma
//  menampilkan angka yang terlihat rapi. Karena jiwanya sudah
//  mati, ia malah menenangkan kita dengan data yang 'terlihat
//  logis', padahal justru di situ letak bahayanya."
// Jadi di atas data yang "rapi", kini ada kaca penglihatan KOTOR:
//   1) WASH-CHURN — volume yang berputar makan diri sendiri:
//      beli≈jual nyaris identik + volume jauh melebihi pangkuan
//      likuiditas → volume yang membuat angka "ramai" bisa bohong.
//   2) VENUE-MENCURIGAKAN — sumber itu sendiri menandai venue-nya
//      anomali/trust rendah → volume share dari venue itu DIPOTONG.
//   3) VOLUME-TANPA-PANGKUAN — venue share besar tapi harganya tak
//      mengikuti jangkar (dislokasi lebar) → volume terdeteksi bisa
//      volume lukis (painted volume).
//   4) SPOOFING — dinding orderbook yang MUNDUR tanpa kontak
//      (terdeteksi radar paus, dibaca lintas denlut): kedalaman yang
//      tampak bisa umpan; angka kedalaman ±2% tak boleh dipercaya
//      bulat-bulat.
//   5) PINDAH-KANDANG — premium/discount antar venue bergeser tajam
//      antar denyut + volume share ikut pindah → arus dana lintas
//      kandang (inilah "transfer antar exchange" yang terbaca dari
//      sisi bursa) — arah migrasi dicatat, ini satu-satunya temuan
//      kotor yang MEMBAWA arah.
//   6) HARGA-DITALI — harga bergerak nyaris nol sambil volume
//      bergulir jauh di atas biasa → operator menahan harga; angka
//      "stabil" justru tempat bahaya bersembunyi.
// RACUN MASUK DEWAN: tiap temuan memotong kekuatan kesaksian sumber
// yang tercemar (potongan nyata %) + bentrokan baru — matriks tidak
// lagi menenangkan dengan data rapi; ia membongkar data rapi itu.
// Hukum jujur: tanpa label dompet on-chain, wash trading adalah
// KECURIGAAN berbukti statistik, bukan vonis identitas — diakui.
// ============================================================
import fs from 'fs';
import { catatOtonomi } from './otonomi';
import { berihKemurnian } from './kemurnian';

const DIR_KTR = '/home/z/my-project/db/elsa';
const FILE_KOTOR = `${DIR_KTR}/sumber_kotor.json`;
const CAP_SEJARAH = 48;

export type JenisKotoran = 'WASH-CHURN' | 'VENUE-MENCURIGAKAN' | 'VOLUME-TANPA-PANGKUAN' | 'SPOOFING' | 'PINDAH-KANDANG' | 'HARGA-DITALI';

export type Kotoran = {
  jenis: JenisKotoran;
  venue: string;
  kecurigaan: number; // 0..1
  bukti: string[];
  racun: string; // angka "rapi" apa yang diracuni temuan ini
  arah?: 'NAIK' | 'TURUN'; // hanya PINDAH-KANDANG yang membawa arah
  at: string;
};

export type RacunSumber = { dari: string; potongan: number; alasan: string };

export type KotorData = {
  v: 1;
  at: string; denyutKe: number;
  skor: number; // 0..100 kepadatan kotoran di data "rapi"
  vonis: string;
  temuan: Kotoran[];
  racunKesaksian: RacunSumber[];
  arusKandang: { venue: string; arah: 'MASUK' | 'KELUAR'; premiumLalu: number | null; premiumKini: number; shareLalu: number | null; shareKini: number }[];
  sejarah: { at: string; skor: number }[];
  jujur: string[];
};

type IngatanKotor = {
  v: 1; denyutKe: number; at: string;
  premium: Record<string, number>; // venue → premium % vs jangkar (denyut lalu)
  share: Record<string, number>;   // venue → volume share % (denyut lalu)
  spoof24j: number;                // dinding MUNDUR 24 jam (dari radar paus)
  sejarah: { at: string; skor: number }[];
  berubahDi: string;
};

function bacaIngatan(): IngatanKotor {
  const def: IngatanKotor = { v: 1, denyutKe: 0, at: '', premium: {}, share: {}, spoof24j: 0, sejarah: [], berubahDi: '' };
  try {
    if (fs.existsSync(FILE_KOTOR)) {
      const j = JSON.parse(fs.readFileSync(FILE_KOTOR, 'utf8')) as Partial<IngatanKotor>;
      if (j && typeof j.denyutKe === 'number') return { ...def, ...j, premium: j.premium ?? {}, share: j.share ?? {}, sejarah: j.sejarah ?? [] };
    }
  } catch { /* ingatan rusak — mulai baru jujur */ }
  return def;
}
function tulisIngatan(st: IngatanKotor): void {
  try {
    fs.mkdirSync(DIR_KTR, { recursive: true });
    fs.writeFileSync(FILE_KOTOR, JSON.stringify(st));
  } catch { /* gagal simpan — hidup di memori proses */ }
}
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const fmtId = (v: number) => Math.round(v).toLocaleString('id-ID');

export type BahanKotor = {
  tickers: { venue: string; vol24Usd: number; sharePct: number; deviasiPct: number; trust: string; anomali: boolean }[];
  dexPairs: { dex: string; pasangan: string; likuidasiUsd: number; vol24Usd: number; beli: number; jual: number; harga: number }[];
  hargaJangkar: number | null; // harga hidup venue eksekusi
  dislokasiPct: number | null;
};

// ---------------- mata kotor: satu denyut ----------------
let berjalan = false;
export async function denyutKotor(b: BahanKotor): Promise<KotorData> {
  if (berjalan) { const ing = bacaIngatan(); return kosong(ing); }
  berjalan = true;
  try {
    const ing = bacaIngatan();
    const denyutKe = ing.denyutKe + 1;
    const now = new Date().toISOString();
    const temuan: Kotoran[] = [];

    // premium & share kini (untuk deteksi pindah-kandang)
    const premiumKini: Record<string, number> = {};
    const shareKini: Record<string, number> = {};
    for (const t of b.tickers) {
      premiumKini[t.venue] = t.deviasiPct;
      shareKini[t.venue] = t.sharePct;
    }
    void premiumKini; void shareKini;

    // 1) WASH-CHURN di DEX — beli≈jual nyaris identik + volume ≫ likuiditas
    for (const p of b.dexPairs) {
      const tot = p.beli + p.jual;
      if (p.vol24Usd < 5_000 || tot < 40) continue;
      const imb = Math.abs(p.beli - p.jual) / tot;
      const rVolLik = p.likuidasiUsd > 0 ? p.vol24Usd / p.likuidasiUsd : 0;
      if (imb <= 0.06 && rVolLik >= 2.5) {
        temuan.push({
          jenis: 'WASH-CHURN', venue: `${p.dex}:${berihKemurnian(p.pasangan)}`,
          kecurigaan: Math.round(clamp(0.55 + (0.06 - imb) / 0.06 * 0.25 + Math.min(rVolLik / 12, 1) * 0.2, 0.3, 0.95) * 100) / 100,
          bukti: [
            `beli ${p.beli} vs jual ${p.jual} (imbalance ${(imb * 100).toFixed(1)}% — nyaris sempurna simetris)`,
            `vol 24j $${fmtId(p.vol24Usd)} = ${rVolLik.toFixed(1)}× likuiditas $${fmtId(p.likuidasiUsd)} — volume berputar makan dirinya sendiri`,
          ],
          racun: 'tekanan beli on-chain & volume DEX terlihat ramai — ramai itu bisa kepura-puraan',
          at: now,
        });
      }
      // 6) HARGA-DITALI — harga nyaris tak bergerak vs jangkar sambil volume bergulir
      else if (b.hargaJangkar && b.hargaJangkar > 0 && rVolLik >= 6 && Math.abs(p.harga / b.hargaJangkar - 1) * 100 <= 0.35) {
        temuan.push({
          jenis: 'HARGA-DITALI', venue: `${p.dex}:${berihKemurnian(p.pasangan)}`,
          kecurigaan: 0.55,
          bukti: [
            `harga tertal $${p.harga.toFixed(6)} (deviasi ${(Math.abs(p.harga / b.hargaJangkar - 1) * 100).toFixed(2)}% dari jangkar)`,
            `vol 24j $${fmtId(p.vol24Usd)} = ${rVolLik.toFixed(1)}× likuiditas — harga ditahan sambil volume bergulir = tanda operator`,
          ],
          racun: 'angka "harga stabil" yang menenangkan — stabilitas itu bisa hasil penahanan',
          at: now,
        });
      }
    }

    // 2) VENUE-MENCURIGAKAN — sumber sendiri menandai anomali/trust rendah
    for (const t of b.tickers) {
      if (!t.anomali && t.trust !== 'red') continue;
      temuan.push({
        jenis: 'VENUE-MENCURIGAKAN', venue: t.venue,
        kecurigaan: t.anomali ? 0.85 : 0.7,
        bukti: [`sumber CoinGecko menandai venue ini ${t.anomali ? 'ANOMALI' : `trust ${t.trust}`}`, `share volume ${(t.sharePct).toFixed(1)}% dari agregat`],
        racun: `volume share venue ${t.venue} di angka agregat "rapi"`,
        at: now,
      });
    }

    // 3) VOLUME-TANPA-PANGKUAN — share besar tapi harga tak mengikuti jangkar
    if (b.dislokasiPct !== null && b.dislokasiPct >= 4) {
      const besar = b.tickers.filter((t) => t.sharePct >= 20);
      for (const t of besar) {
        temuan.push({
          jenis: 'VOLUME-TANPA-PANGKUAN', venue: t.venue,
          kecurigaan: clamp(0.4 + (b.dislokasiPct - 4) * 0.05, 0.4, 0.8),
          bukti: [`share volume ${t.sharePct.toFixed(1)}% (terbesar agregat)`, `dislokasi harga antar venue ${b.dislokasiPct.toFixed(2)}% — harga venue itu tak menarik pasar searah volumennya`],
          racun: 'kesimpulan "venue terbesar menentukan arah" dari volume yang tak menggerakkan harga',
          at: now,
        });
      }
    }

    // 4) SPOOFING — dinding MUNDUR tanpa kontak (dibaca dari radar paus, lintas denyut)
    if (ing.spoof24j > 0) {
      temuan.push({
        jenis: 'SPOOFING', venue: 'Bybit spot/fut + Gate fut',
        kecurigaan: Math.round(clamp(0.35 + ing.spoof24j * 0.15, 0.35, 0.85) * 100) / 100,
        bukti: [`${ing.spoof24j} dinding orderbook MUNDUR tanpa kontak 24 jam terakhir (pelacakan radar paus)`, 'dinding yang tampak bisa umpan — operator memasang lalu menariknya sebelum digigit'],
        racun: 'angka kedalaman ±2% yang "tebal & aman" — tebal itu bisa bohong',
        at: now,
      });
    }

    // 5) PINDAH-KANDANG — premium & share bergeser bersamaan antar denyut (arus lintas bursa)
    const arusKandang: KotorData['arusKandang'] = [];
    for (const t of b.tickers) {
      const pLalu = ing.premium[t.venue], sLalu = ing.share[t.venue];
      const pKini = t.deviasiPct, sKini = t.sharePct;
      if (pLalu !== undefined && sLalu !== undefined) {
        const dP = pKini - pLalu, dS = sKini - sLalu;
        if (Math.abs(dP) >= 0.9 && Math.abs(dS) >= 3 && Math.sign(dP) === Math.sign(dS)) {
          const masuk = dS > 0;
          arusKandang.push({ venue: t.venue, arah: masuk ? 'MASUK' : 'KELUAR', premiumLalu: pLalu, premiumKini: pKini, shareLalu: sLalu, shareKini: sKini });
          temuan.push({
            jenis: 'PINDAH-KANDANG', venue: t.venue,
            kecurigaan: 0.5,
            arah: masuk ? 'NAIK' : 'TURUN',
            bukti: [`premium ${pLalu >= 0 ? '+' : ''}${pLalu.toFixed(2)}% → ${pKini >= 0 ? '+' : ''}${pKini.toFixed(2)}% dan share volume ${sLalu.toFixed(1)}% → ${sKini.toFixed(1)}%`, `arus dana ${masuk ? 'MENGALIR MASUK' : 'MENGALIR KELUAR'} kandang ini — "transfer antar exchange" yang terbaca dari sisi bursa`],
            racun: masuk ? 'keyakinan searah NAIK layak ditambah tipis' : 'keyakinan searah NAIK wajib dipangkas',
            at: now,
          });
        }
      }
    }

    // skor kotoran gabungan
    const bobotRacun = (t: Kotoran): number => t.kecurigaan * (t.jenis === 'PINDAH-KANDANG' ? 0.4 : 1);
    const skor = clamp(Math.round(temuan.reduce((s, t) => s + bobotRacun(t) * 22, 0)), 0, 100);

    // racun ke kesaksian — potongan nyata per sumber
    const racunMap = new Map<string, RacunSumber>();
    const potong = (dari: string, kc: number, alasan: string) => {
      const lama = racunMap.get(dari);
      racunMap.set(dari, { dari, potongan: Math.round(Math.min(0.45, (lama?.potongan ?? 0) + kc * 0.5) * 100) / 100, alasan: lama ? `${lama.alasan} + ${alasan}` : alasan });
    };
    for (const t of temuan) {
      if (t.jenis === 'WASH-CHURN' || t.jenis === 'HARGA-DITALI') { potong('DEXScreener', t.kecurigaan, `${t.jenis} di ${t.venue}`); potong('GeckoTerminal', t.kecurigaan * 0.6, `${t.jenis} kolam terkait`); }
      else if (t.jenis === 'VENUE-MENCURIGAKAN') { potong('CoinGecko', t.kecurigaan * 0.55, `${t.jenis} (${t.venue})`); potong('CMC data-api', t.kecurigaan * 0.3, 'volume agregat mengandung venue mencurigakan'); }
      else if (t.jenis === 'VOLUME-TANPA-PANGKUAN') { potong('CoinGecko', t.kecurigaan * 0.5, `${t.jenis} (${t.venue})`); potong('Bybit', t.kecurigaan * 0.2, 'jangkar ikut diadili: volume besar tak menggerakkan harga'); }
      else if (t.jenis === 'SPOOFING') { potong('Bybit', t.kecurigaan * 0.6, `${t.jenis} dinding MUNDUR terdeteksi`); }
    }
    const racunKesaksian = [...racunMap.values()];

    const vonis = temuan.length
      ? `data "rapi" hari ini TIDAK rapi: ${temuan.length} lapisan kotoran terbaca (skor ${skor}/100) — ${temuan[0].jenis} di ${temuan[0].venue} terberat (kecurigaan ${(temuan[0].kecurigaan * 100).toFixed(0)}%); kekuatan sumber tercemar dipotong ${(racunKesaksian.reduce((s, r) => Math.max(s, r.potongan), 0) * 100).toFixed(0)}% sebelum masuk dewan`
      : `denyut ke-${denyutKe}: belum ada pola kotoran yang lolos ambang (skor ${skor}/100) — bukan jaminan bersih, ambangnya ketat dan medan bisa berubah denyut berikutnya`;

    const sejarah = [{ at: now, skor }, ...ing.sejarah].slice(0, CAP_SEJARAH);
    const out: KotorData = {
      v: 1, at: now, denyutKe, skor, vonis, temuan: temuan.slice(0, 12), racunKesaksian, arusKandang, sejarah,
      jujur: [
        'tanpa label dompet on-chain (Arkham/Nansen berbayar), WASH-CHURN adalah kecurigaan STATISTIK berbukti (imbalance simetris + vol≫likuiditas), BUKAN vonis identitas pelakunya — diakui terbuka',
        'SPOOFING dibaca dari dinding orderbook yang MUNDUR tanpa kontak (pelacakan lintas denyut radar paus) — operator bisa juga menarik dinding karena alasan sah; kecurigaan, bukan vonis',
        'PINDAH-KANDANG satu-satunya temuan kotor yang MEMBAWA arah (arus masuk/keluar kandang); sisanya hanya meracuni kepercayaan pada angka permukaan',
        'matriks kotor tidak menenangkan: temuan mengubah kesaksian sumber secara NYATA (potongan kekuatan) sebelum masuk dewan verdict',
      ],
    };
    tulisIngatan({ v: 1, denyutKe, at: now, premium: Object.fromEntries(b.tickers.map((t) => [t.venue, t.deviasiPct])), share: Object.fromEntries(b.tickers.map((t) => [t.venue, t.sharePct])), spoof24j: ing.spoof24j, sejarah, berubahDi: skor >= 35 ? now : ing.berubahDi });
    if (skor >= 35 || temuan.length > 0) {
      catatOtonomi({
        mesin: 'SUMBER-KOTOR', pemicu: 'JANTUNG', mandiri: true,
        hasil: `skor kotoran ${skor}/100 — ${temuan.length} lapisan (${[...new Set(temuan.map((t) => t.jenis))].join(', ') || '—'}) · racun: ${racunKesaksian.map((r) => `${r.dari} -${(r.potongan * 100).toFixed(0)}%`).join(', ') || '—'}`,
        bukti: temuan.slice(0, 2).map((t) => `${t.jenis}@${t.venue} ${(t.kecurigaan * 100).toFixed(0)}%`).join(' · ') || 'medan bersih relatif',
      });
    }
    return out;
  } finally {
    berjalan = false;
  }
}
function kosong(ing: IngatanKotor): KotorData {
  return { v: 1, at: ing.at, denyutKe: ing.denyutKe, skor: 0, vonis: 'denyut kotor sedang berjalan — bacaan denyut lalu', temuan: [], racunKesaksian: [], arusKandang: [], sejarah: ing.sejarah, jujur: [] };
}
export function tanamSpoof24j(n: number): void {
  const ing = bacaIngatan();
  ing.spoof24j = Math.max(0, Math.round(n));
  tulisIngatan(ing);
}
