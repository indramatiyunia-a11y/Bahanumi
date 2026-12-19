// ============================================================
// MICAPROFITA-ELSA · MOSSAD-INTEL (mossad-intel v1) — DUTA INTELIJEN
// Lahir 2026-12-17 dari doktrin negara pemilik:
//   "Ingat semua tab ini kalau dijabarkan layaknya sebuah negara!
//    Makanya harus saling dukung mendukung — jadi pasar bukan
//    mempermainkan kita."
// DIAGNOSIS JUJUR (audit infrastruktur): MOSSAD-v4 sudah MENEGUK 10+
// organ (radar-roso, dalang, bissbol, paus tape, aspek-pasar, venue
// lintas, dompet rantai) TAPI TIDAK ADA SATU organ pun yang MEMBACA
// balik laporannya — grep membuktikan 'mossad' hanya dirujuk 3 file:
// mossad.ts, page.tsx, route-nya sendiri. Intelijen yang ditulis tapi
// tak diserap = lemari arsip, bukan agen. MOSSAD-INTEL membalik arah
// pintu: dari "MOSSAD membaca negara" menjadi "negara membaca MOSSAD".
// PEMBACA (konsumen pertama, disambung hari ini):
//   1. KEPUTUSAN FINAL (pemerintah)  — vonis + keyakinan + pembatal
//   2. ARAH BRAIN (dewan kepastian)  — kursi saksi ke-14 (AR-E14)
// DISIPLIN: NULL jujur bila laporan kosong/usang; nol angka karangan;
// koin tunggal ELSA/USDT (hukum 15); dua arah buy/sell tanpa beku.
// ============================================================
import fs from 'node:fs';
import type { SumberKesaksian } from './sumber';

const ROOT = '/home/z/my-project';
const F_LAPORAN = `${ROOT}/db/elsa/mossad/laporan.json`;
const F_OPRES = `${ROOT}/db/elsa/mossad/opres.jsonl`;

// laporan MOSSAD ditulis ulang tiap hitung (UI memandu); batas = 2× iramanya
const BATAS_FRESH_DETIK = 1200;
const BATAS_KABUT_DETIK = 3600;

export type IntelMossad = {
  at: string;
  umurDetik: number | null;
  status: 'FRESH' | 'KABUT' | 'TERTUTUP';
  agent: string | null;
  hargaKini: number | null;
  arah: 'NAIK' | 'TURUN' | null;
  keyakinan: number | null;
  ancamanSkor: number | null;
  ancamanBand: string | null;
  arketipe: string | null;
  vonisKalimat: string | null;
  perintahKode: string | null;
  perintahTeks: string | null;
  perintahCabut: string | null;
  goyanganKemana: string | null;
  goyanganSasaran: number | null;
  goyanganJarakPct: number | null;
  goyanganDiapakan: string | null;
  balikArahBila: string | null;
  terperbudak: boolean | null;
  tandaPerbudakan: string | null;
  penawarPerbudakan: string | null;
  aksiTibaTiba: string | null;
  tierMusuh: string | null;
  gerbangBawah: number | null;
  sentuhanBawah: number | null;
  gerbangAtas: number | null;
  sentuhanAtas: number | null;
  teriPanik: number | null;
  teriLabel: string | null;
  venueSisi: string | null;
  venueSisiTeks: string | null;
  mataTerbuka: number;
  mataTotal: number;
  opresAkurasi: number | null;
  opresDinilai: number;
};

const NULL_INTEL: IntelMossad = {
  at: '', umurDetik: null, status: 'TERTUTUP', agent: null, hargaKini: null,
  arah: null, keyakinan: null, ancamanSkor: null, ancamanBand: null,
  arketipe: null, vonisKalimat: null, perintahKode: null, perintahTeks: null,
  perintahCabut: null, goyanganKemana: null, goyanganSasaran: null,
  goyanganJarakPct: null, goyanganDiapakan: null, balikArahBila: null,
  terperbudak: null, tandaPerbudakan: null, penawarPerbudakan: null,
  aksiTibaTiba: null, tierMusuh: null, gerbangBawah: null, sentuhanBawah: null,
  gerbangAtas: null, sentuhanAtas: null, teriPanik: null, teriLabel: null,
  venueSisi: null, venueSisiTeks: null, mataTerbuka: 0, mataTotal: 0,
  opresAkurasi: null, opresDinilai: 0,
};

const num = (x: unknown): number | null =>
  x == null || !Number.isFinite(Number(x)) ? null : Number(x);
const str = (x: unknown): string | null =>
  typeof x === 'string' && x.trim() ? x.trim() : null;

/** Pembukuan OPRES dibaca langsung dari ledger (append-only) — akurasi pengendali nyata. */
function bacaOpres(): { dinilai: number; tembus: number; tikung: number; sungkem: number; akurasi: number | null } {
  try {
    if (!fs.existsSync(F_OPRES)) return { dinilai: 0, tembus: 0, tikung: 0, sungkem: 0, akurasi: null };
    const baris = fs.readFileSync(F_OPRES, 'utf8').trim().split('\n').filter(Boolean);
    let tembus = 0, tikung = 0, sungkem = 0, dinilai = 0;
    for (const b of baris) {
      try {
        const j = JSON.parse(b);
        const vonis = str(j?.hasil ?? j?.vonis ?? j?.status);
        if (!vonis) continue;
        dinilai++;
        if (vonis.includes('TEMBUS')) tembus++;
        else if (vonis.includes('TIKUNG')) tikung++;
        else if (vonis.includes('SUNGKEM')) sungkem++;
      } catch { /* baris korup dilewati jujur */ }
    }
    const akurasi = dinilai > 0 ? Math.round(((tembus + tikung) / dinilai) * 1000) / 10 : null;
    return { dinilai, tembus, tikung, sungkem, akurasi };
  } catch {
    return { dinilai: 0, tembus: 0, tikung: 0, sungkem: 0, akurasi: null };
  }
}

/** Mata intelijen MOSSAD (K10) — jumlah mata TERBUKA membatasi keyakinan. */
function bacaMata(p: Record<string, unknown>): { terbuka: number; total: number } {
  const daftar = Array.isArray(p.mata) ? (p.mata as Record<string, unknown>[]) : [];
  const total = daftar.length;
  const terbuka = daftar.filter((m) => m?.status === 'TERBUKA').length;
  return { terbuka, total };
}

/** Satu pintu intelijen untuk seluruh organ negara ELSA. NULL jujur, tak pernah mengarang. */
export function bacaIntelMossad(): IntelMossad {
  try {
    if (!fs.existsSync(F_LAPORAN)) return { ...NULL_INTEL };
    const mentah = JSON.parse(fs.readFileSync(F_LAPORAN, 'utf8')) as Record<string, unknown>;
    const p = (mentah?.payload ?? mentah) as Record<string, unknown>;
    const at = str(p.at) ?? '';
    const umurDetik = at ? Math.round((Date.now() - new Date(at).getTime()) / 1000) : null;
    const status: IntelMossad['status'] =
      umurDetik == null ? 'TERTUTUP'
        : umurDetik <= BATAS_FRESH_DETIK ? 'FRESH'
          : umurDetik <= BATAS_KABUT_DETIK ? 'KABUT' : 'TERTUTUP';
    if (status === 'TERTUTUP') return { ...NULL_INTEL, at, umurDetik, status };

    const ancaman = (p.ancaman ?? {}) as Record<string, unknown>;
    const vonis = (p.vonis ?? {}) as Record<string, unknown>;
    const perintah = (p.perintah ?? {}) as Record<string, unknown>;
    const pengendali = (p.pengendali ?? {}) as Record<string, unknown>;
    const goyangan = (pengendali.goyangan ?? {}) as Record<string, unknown>;
    const antiBudak = (pengendali.antiPerbudakan ?? {}) as Record<string, unknown>;
    const musuh = (p.musuh ?? {}) as Record<string, unknown>;
    const burst = (musuh.aksiTibaTiba ?? {}) as Record<string, unknown>;
    const medan = (p.medan ?? {}) as Record<string, unknown>;
    const teri = (p.teri ?? {}) as Record<string, unknown>;
    const venue = (p.lintasVenue ?? {}) as Record<string, unknown>;
    const mata = bacaMata(p);
    const opres = bacaOpres();
    const arahRaw = str(pengendali.arah)?.toUpperCase();

    return {
      at,
      umurDetik,
      status,
      agent: str(p.agent),
      hargaKini: num(p.hargaKini),
      arah: arahRaw === 'NAIK' || arahRaw === 'TURUN' ? arahRaw : null,
      keyakinan: num(pengendali.keyakinan),
      ancamanSkor: num(ancaman.skor),
      ancamanBand: str(ancaman.band),
      arketipe: str(vonis.arketipe),
      vonisKalimat: str(vonis.kalimat),
      perintahKode: str(perintah.kode),
      perintahTeks: str(perintah.teks),
      perintahCabut: str(perintah.cabutBila),
      goyanganKemana: str(goyangan.kemana),
      goyanganSasaran: num(goyangan.sasaranZona),
      goyanganJarakPct: num(goyangan.jarakPct),
      goyanganDiapakan: str(goyangan.diapakan),
      balikArahBila: str(goyangan.balikArahBila),
      terperbudak: typeof antiBudak.terperbudak === 'boolean' ? antiBudak.terperbudak : null,
      tandaPerbudakan: str(antiBudak.tanda),
      penawarPerbudakan: str(antiBudak.penawar),
      aksiTibaTiba: str(burst.teks),
      tierMusuh: str(musuh.tier),
      gerbangBawah: num(medan.gerbangBawah),
      sentuhanBawah: num(medan.sentuhanBawah),
      gerbangAtas: num(medan.gerbangAtas),
      sentuhanAtas: num(medan.sentuhanAtas),
      teriPanik: num(teri.panik),
      teriLabel: str(teri.label),
      venueSisi: str(venue.sisi),
      venueSisiTeks: str(venue.sisiTeks),
      mataTerbuka: mata.terbuka,
      mataTotal: mata.total,
      opresAkurasi: opres.akurasi,
      opresDinilai: opres.dinilai,
    };
  } catch {
    return { ...NULL_INTEL };
  }
}

/**
 * Kesaksian MOSSAD untuk dewan arah (kursi ke-14, AR-E14).
 * kekuatan = 0.75×keyakinanPengendali + 0.25×rasioMataTerbuka (K10) — rabun
 * mengurangi suara, jujur diakui; NULL bila laporan kabut/tutup.
 */
export function kesaksianMossad(): SumberKesaksian | null {
  const m = bacaIntelMossad();
  if (m.status !== 'FRESH' || !m.arah || m.keyakinan == null) return null;
  const rasioMata = m.mataTotal > 0 ? m.mataTerbuka / m.mataTotal : 0;
  const kekuatan = Math.min(0.95, Math.round((0.75 * (m.keyakinan / 100) + 0.25 * rasioMata) * 100) / 100);
  return {
    dari: 'MOSSAD',
    vote: m.arah,
    kekuatan,
    cara: `intelijen pasar ${m.agent ?? 'MOSSAD'}: musuh ${m.arketipe ?? 'tak terbaca'} · ancaman ${m.ancamanBand ?? 'NULL'} (${m.ancamanSkor ?? 'NULL'}) · goyangan ${m.goyanganKemana ?? 'NULL'} ${m.goyanganJarakPct != null ? `${m.goyanganJarakPct.toFixed(2)}%` : ''} · perintah ${m.perintahKode ?? '—'} · mata ${m.mataTerbuka}/${m.mataTotal} terbuka${m.opresAkurasi != null ? ` · opres ${m.opresAkurasi}%` : ''} (umur ${m.umurDetik ?? '?'}s)`,
  };
}

/** Bentuk daftar siap-pakai untuk arahVonis — undefined bila intel tak segar. */
export function kesaksianMossadList(): SumberKesaksian[] | undefined {
  const k = kesaksianMossad();
  return k ? [k] : undefined;
}
