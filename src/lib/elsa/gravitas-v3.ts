// ============================================================
// MICAPROFITA-ELSA · GRAVITAS v3 "HIDUP" — TIGA ORGAN BARU
// DIBONGKAR & DIBANGUN ULANG 2026-12-15 (mandat pemilik: backend
// gravitas tidak bisa ditambal sulam — bacaan "sejak kapan",
// "masih menambah amunisi atau sudah distribusi perlahan", dan
// perbedaan perlakuan antar exchange wajib hidup & tajam).
// ============================================================
// TIGA ORGAN (semua data NYATA, nol angka karangan — G1):
//   1. TRAEKTORI DOMPET  — per dompet: SEJAK KAPAN memegang
//      (pertamaAktivitasAt on-chain Blockscout), MASIH MENAMBAH
//      AMUNISI / DISTRIBUSI PERLAHAN / PANEN / TAHAN / BARU-POSISI,
//      dari arus 24j + 7h + Δ holding harian dari JEJAK ABADI
//      (dompet-jejak.jsonl — ditulis tiap jam, tak pernah dihapus).
//   2. LINTAS EXCHANGE   — perbedaan perlakuan antar venue: harga
//      per venue dinormalisasi (USDT · USDC Base · KRW→USD via rate
//      nyata), deviasi vs konsensus MEDIAN multi-venue, share volume,
//      peristiwa MUNCUL/HILANG (dugaan delist/listing) dari
//      exchange-events.jsonl, jejak venue abadi (venue-jejak.jsonl).
//      Satu venue = mata tertutup: dilarang.
//   3. AMUNISI MEDAN     — kemurnian v3: setiap jalur pembelian,
//      sumber likuiditas, alat manipulasi yang bermuara ke ELSA
//      DISEBUT NAMANYA (USDT venues, USDC Base DEX, KRW, funding+OI,
//      orderbook 11 venue). Yang tak berhubungan dengan ELSA tidak
//      muncul. Landasan pembayaran (USDT/USDC/KRW) bukan koin lain —
//      setara pengecualian USDT di hukum kemurnian koin.
//
// HUKUM DIRI:
//   V1 nol angka karangan — file tak ada / field null → "BUKTI
//      KURANG" jujur, bukan nilai dipermak.
//   V2 ambang klasifikasi TERUKUR dari lantang sendiri (median arus
//      dompet besar) — bukan magic number.
//   V3 jejak abadi append-only + rotasi ukuran, tak pernah dihapus.
//   V4 venue & landasan disebut utuh — venue tidak disamarkan
//      (kemurnian: yang disembunyikan QA hanya koin bukan-muara).
// ============================================================
import fs from 'node:fs';
import { bacaPanen } from './sadap-tertinggi';

// ---------------- path ----------------
const ROOT = '/home/z/my-project';
const DIR_G = `${ROOT}/db/elsa/gravitas`;
const F_DOMPET = `${ROOT}/db/elsa/dompet-hold.json`;
const F_EXLIVE = `${ROOT}/db/elsa/aspek-pasar/exchange-live.json`;
const F_EXEVENTS = `${ROOT}/db/elsa/aspek-pasar/exchange-events.jsonl`;
const F_KRW = `${ROOT}/db/elsa_krw_rate.json`;
const F_DOMPET_JEJAK = process.env.GRT_F_DOMPET_JEJAK || `${DIR_G}/dompet-jejak.jsonl`;
const F_VENUE_JEJAK = process.env.GRT_F_VENUE_JEJAK || `${DIR_G}/venue-jejak.jsonl`;

// ---------------- util ----------------
const r2 = (v: number) => Math.round(v * 100) / 100;
const r3 = (v: number) => Math.round(v * 1000) / 1000;
type Angka = number | null;

function bacaJson<T>(path: string): T | null {
  try { return JSON.parse(fs.readFileSync(path, 'utf8')) as T; } catch { return null; }
}
function num(v: unknown): number | null {
  return typeof v === 'number' && Number.isFinite(v) ? v : null;
}
function med(a: number[]): Angka {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  return s[Math.floor(s.length / 2)];
}
function pctile(a: number[], q: number): Angka {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  const i = Math.min(s.length - 1, Math.max(0, Math.round((s.length - 1) * q)));
  return s[i];
}
function bacaJsonl<T>(path: string, maksBaris = 60_000): T[] {
  try {
    const isi = fs.readFileSync(path, 'utf8').split('\n').filter(Boolean);
    const pot = isi.length > maksBaris ? isi.slice(-maksBaris) : isi;
    const out: T[] = [];
    for (const l of pot) { try { out.push(JSON.parse(l) as T); } catch { /* baris korup — dilewati */ } }
    return out;
  } catch { return []; }
}
// append + rotasi ukuran (jejak abadi — G4/V3: isinya tak pernah diedit)
function tulisJsonl(path: string, obj: unknown, maksBaris = 120_000): void {
  try {
    fs.mkdirSync(DIR_G, { recursive: true });
    fs.appendFileSync(path, JSON.stringify(obj) + '\n');
    try {
      const isi = fs.readFileSync(path, 'utf8').split('\n').filter(Boolean);
      if (isi.length > maksBaris) {
        fs.writeFileSync(path, isi.slice(-Math.round(maksBaris * 0.75)).join('\n') + '\n');
      }
    } catch { /* rotasi gagal — append tetap sah */ }
  } catch { /* gagal tulis — organ tetap keluar */ }
}
// throttle jejak: baris terakhir < jeda menit → jangan nulis ganda
function tulisJejakTerjadwal(path: string, obj: Record<string, unknown>, jedaMenit: number): boolean {
  try {
    const isi = fs.readFileSync(path, 'utf8').trim().split('\n').filter(Boolean);
    const terakhir = isi.length ? (JSON.parse(isi[isi.length - 1]) as { at?: string }) : null;
    if (terakhir?.at && Date.now() - new Date(terakhir.at).getTime() < jedaMenit * 60_000) return false;
  } catch { /* file belum ada → nulis pertama */ }
  tulisJsonl(path, obj);
  return true;
}

// ============================================================
// ORGAN 1 — TRAEKTORI DOMPET: sejak kapan + masih menambah amunisi?
// ============================================================
export type KlasifikasiDompet =
  | 'MENAMBAH-AMUNISI' | 'DISTRIBUSI-PERLAHAN' | 'PANEN-KELUAR' | 'TAHAN'
  | 'BARU-POSISI' | 'KONTRAK-PASIF' | 'KONTRAK-MENYALURKAN' | 'KONTRAK-MENYERAP'
  | 'ARUS-TAK-TERBACA'; // v3.1: arus belum digali / jendela parsial / jendela basi — nol TIDAK diklaim

export type TraektoriBaris = {
  peringkat: number;
  alamat: string;
  alamatPendek: string;
  label: string;
  jenis: string;
  holding: number;
  pctSupply: Angka;
  nilaiUsd: Angka;
  sejakKapan: string | null;   // tanggal UTC aktivitas ELSA pertama (on-chain)
  umurHari: Angka;             // sejak kapan → umur posisi hari
  umurTeks: string;            // "≥ 60 hari — galian belum sampai dasar" bila paginasi belum dasar
  masuk24j: number;            // ELSA masuk 24 jam terakhir (on-chain) — 0 bila arus tak terbaca (lihat arusTerbaca)
  keluar24j: number;
  masuk7h: number;
  keluar7h: number;
  net24j: number;              // masuk − keluar 24j (hanya bermakna bila arusTerbaca)
  arusTerbaca: boolean;        // false = jendela belum digali / parsial / basi — arus 0 BUKAN bukti diam
  arusUsang: boolean;          // true = jendela diukur > 24 jam lalu (basi) — klasifikasi ditolak
  flowAt: Angka;               // cap waktu pengukuran jendela (ms epoch) — segar ≤ 30 mnt via sweep
  flowSumber: string | null;   // jendela transfer terbaca hingga … (dari penambang)
  dHoldingHarian: Angka;       // Δ holding vs jejak sehari sebelumnya (jejak abadi)
  dHoldingTeks: string;
  avgBuy: Angka;               // cost basis terestimasi (harga lampau venue)
  uPnlPct: Angka;              // untung/rugi % vs avgBuy
  klasifikasi: KlasifikasiDompet;
  dasar: string;               // alasan klasifikasi berangka
};

export type DompetTraektori = {
  at: string;
  sumber: string;
  ringkas: {
    nDompet: number; nKontrak: number;
    nMenambah: number; nDistribusi: number; nPanen: number; nTahan: number; nBaru: number;
    nKontrakMenyalurkan: number;
    nArusTakTerbaca: number;    // v3.1: dompet/kontrak dgn jendela belum digali/parsial/basi — tidak diklaim TAHAN
    amunisiMasuk24j: number;     // Σ ELSA masuk dompet besar 24j
    panenKeluar24j: number;      // Σ ELSA keluar dompet besar 24j
    kontrakMenyalurkan24j: number; // Σ ELSA keluar kontrak (vesting/unlock) 24j
    nilaiTerpantauUsd: Angka;
    top10PctSupply: Angka;
    holdersTotal: Angka;
    lantang: Angka;              // median |net24| dompet besar — lantang kebisingan terukur
  };
  baris: TraektoriBaris[];           // peringkat 1..12 + penambah/distribusi terbesar
  penambahTerbesar: TraektoriBaris[];
  distribusiTerbesar: TraektoriBaris[];
  teks: string;
  jejakSumber: string;
};

const BULAN_S = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function tglPendek(ms: number): string {
  const d = new Date(ms);
  return `${d.getUTCDate()} ${BULAN_S[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

type DompetHoldJson = {
  at?: string; hargaKini?: number; hargaSumber?: string;
  supplyToken?: number; holdersTotal?: number; volume24j?: number;
  nilaiTotalTerpantau?: number; top10PctSupply?: number;
  wallets?: {
    peringkat?: number; alamat?: string; alamatPendek?: string; label?: string; jenis?: string;
    holding?: number; pctSupply?: number; nilaiUsd?: number; avgBuy?: number | null; uPnlPct?: number | null;
    netTransferTerlihat?: { masuk?: number; keluar?: number };
    firstAt?: number; costAt?: number;
    masuk24j?: number | null; keluar24j?: number | null; masuk7h?: number | null; keluar7h?: number | null;
    flowSumber?: string; flowAt?: number; pertamaAktivitasAt?: number | null; pertamaElsaSumber?: string;
  }[];
};

export function dompetTraektori(): DompetTraektori {
  const d = bacaJson<DompetHoldJson>(F_DOMPET);
  const ws = d?.wallets ?? [];
  const kiniMs = Date.now();
  const jejak = bacaJsonl<{ at: string; alamat: string; holding: number }>(F_DOMPET_JEJAK);

  // jejak sehari sebelumnya per alamat: catatan TERAKHIR yang berusia > 20 jam
  const prevJejak = new Map<string, { at: number; holding: number }>();
  for (const j of jejak) {
    const at = new Date(j.at).getTime();
    if (kiniMs - at <= 20 * 3_600_000) continue; // catatan segar = hari ini — bukan pembanding
    const lama = prevJejak.get(j.alamat);
    if (!lama || at > lama.at) prevJejak.set(j.alamat, { at, holding: j.holding });
  }

  // tulis jejak abadi (jeda 60 menit — tidak menulis ganda dalam jam yang sama)
  const jejakDitulis = ws
    .filter((w) => typeof w.alamat === 'string' && typeof w.holding === 'number')
    .map((w) => ({ at: new Date(kiniMs).toISOString(), alamat: w.alamat as string, holding: w.holding as number }));
  let jejakBaru = false;
  for (const j of jejakDitulis) jejakBaru = tulisJejakTerjadwal(F_DOMPET_JEJAK, j, 60) || jejakBaru;

  // lantang kebisingan TERUKUR: median |net24| dompet besar yang punya data arus
  const netAbs: number[] = [];
  for (const w of ws) {
    if ((w.jenis ?? '') !== 'DOMPET') continue;
    const m = num(w.masuk24j) ?? 0, k = num(w.keluar24j) ?? 0;
    if (num(w.masuk24j) === null && num(w.keluar24j) === null) continue;
    const a = Math.abs(m - k);
    if (a > 0) netAbs.push(a);
  }
  const lantang = med(netAbs) ?? null;

  const klasifikasiSatu = (w: NonNullable<DompetHoldJson['wallets']>[number], net: number, dHold: Angka, arusOk: boolean): { k: KlasifikasiDompet; dasar: string } => {
    const jenis = (w.jenis ?? '').toUpperCase();
    const hold = w.holding ?? 0;
    const lant = lantang ?? 0;
    const umurPosisiHari = w.pertamaAktivitasAt ? (kiniMs - w.pertamaAktivitasAt) / 86_400_000 : null;
    // v3.1 — jendela arus belum digali / parsial / basi: arus 0 BUKAN bukti diam.
    // Nol dikarang = pengkhianatan kenyataan; kejujuran dulu, baru klasifikasi.
    if (!arusOk) {
      const alasan = w.flowSumber
        ? w.flowSumber.includes('BASI')
          ? `jendela arus basi (diukur >24 jam lalu) — arus tak terbaca, TAHAN/menambah TIDAK diklaim`
          : `jendela arus parsial (dompet sangat aktif — transfer terbaca tak mencapai batas 24j) — arus tak terbaca, klasifikasi arus ditahan`
        : `jendela arus belum digali penambang (sweep rotasi belum sampai) — arus tak terbaca, bukan arus nol`;
      return { k: 'ARUS-TAK-TERBACA', dasar: `${alasan} · holding ${hold.toLocaleString('id-ID')} dipantau via saldo & jejak harian` };
    }
    if (jenis === 'KONTRAK') {
      if (net < -lant && net < 0) return { k: 'KONTRAK-MENYALURKAN', dasar: `kontrak mengalirkan ELSA keluar ${Math.abs(net).toLocaleString('id-ID')} token/24j (≥ lantang ${lant.toLocaleString('id-ID')}) — jadwal vesting/unlock = pasokan terjadwal` };
      if (net > lant && net > 0) return { k: 'KONTRAK-MENYERAP', dasar: `kontrak menyerap ELSA masuk ${net.toLocaleString('id-ID')} token/24j (≥ lantang) — penguncian/penerimaan program` };
      return { k: 'KONTRAK-PASIF', dasar: `kontrak tanpa arus signifikan 24j (|net| < lantang ${lant.toLocaleString('id-ID')})` };
    }
    if (net > lant && net > 0) return { k: 'MENAMBAH-AMUNISI', dasar: `arus masuk bersih +${net.toLocaleString('id-ID')} token/24j > lantang terukur ${lant.toLocaleString('id-ID')}${dHold !== null && dHold > 0 ? ` · jejak harian +${Math.round(dHold).toLocaleString('id-ID')} token` : ''}` };
    if (net < -lant && net < 0) {
      const dTurun = dHold !== null && dHold < 0 && Math.abs(dHold) > lant;
      return dTurun
        ? { k: 'PANEN-KELUAR', dasar: `arus keluar bersih ${net.toLocaleString('id-ID')} token/24j DAN jejak harian holding turun ${Math.round(Math.abs(dHold as number)).toLocaleString('id-ID')} token — panen aktif, bukan sekadar pindah tangan` }
        : { k: 'DISTRIBUSI-PERLAHAN', dasar: `arus keluar bersih ${net.toLocaleString('id-ID')} token/24j > lantang — holding ${hold.toLocaleString('id-ID')} masih besar, disalurkan pelan-pelan (distribusi, bukan lari)` };
    }
    if (umurPosisiHari !== null && umurPosisiHari < 7) return { k: 'BARU-POSISI', dasar: `posisi baru: aktivitas ELSA pertama ${Math.round(umurPosisiHari * 10) / 10} hari lalu, arus 24j di bawah lantang — menguntit dari awal` };
    return { k: 'TAHAN', dasar: `|arus net 24j ${net.toLocaleString('id-ID')}| ≤ lantang ${lant.toLocaleString('id-ID')} — memegang tanpa menambah/menyalurkan (jendela arus terbaca penuh)` };
  };

  const baris: TraektoriBaris[] = [];
  let nMenambah = 0, nDistribusi = 0, nPanen = 0, nTahan = 0, nBaru = 0, nKontrakMenyalurkan = 0, nArusTakTerbaca = 0;
  let amunisiMasuk24j = 0, panenKeluar24j = 0, kontrakMenyalurkan24j = 0;
  let nDompet = 0, nKontrak = 0;

  for (const w of ws) {
    const jenis = (w.jenis ?? '').toUpperCase();
    if (jenis === 'DOMPET') nDompet++; else nKontrak++;
    const m24 = num(w.masuk24j) ?? 0, k24 = num(w.keluar24j) ?? 0;
    const m7 = num(w.masuk7h) ?? 0, k7 = num(w.keluar7h) ?? 0;
    const net = m24 - k24;
    // v3.1 — kejujuran arus: belum digali (undefined), parsial (null), atau basi
    // (flowAt > 24 jam) = TAK TERBACA. Dilarang membias nol → TAHAN palsu.
    const flowAt = num(w.flowAt);
    const arusUsang = flowAt !== null ? (kiniMs - flowAt) > 24 * 3_600_000 : false;
    const arusTerbaca = num(w.masuk24j) !== null && num(w.keluar24j) !== null && !arusUsang;
    const alamat = w.alamat ?? '';
    const pj = prevJejak.get(alamat);
    const dHold: Angka = pj && kiniMs - pj.at > 20 * 3_600_000
      ? (w.holding ?? 0) - pj.holding
      : null;
    const dTeks = dHold === null
      ? 'jejak belum sehari — mulai hari ini, Δ harian menyala besok'
      : dHold > 0 ? `jejak harian +${Math.round(dHold).toLocaleString('id-ID')} token — MENAMBAH` : dHold < 0 ? `jejak harian −${Math.round(Math.abs(dHold)).toLocaleString('id-ID')} token — BERKURANG` : 'jejak harian 0 — diam';
    const { k, dasar } = klasifikasiSatu(w, net, dHold, arusTerbaca);
    if (!arusTerbaca) nArusTakTerbaca++;
    if (jenis === 'DOMPET') {
      if (k === 'MENAMBAH-AMUNISI') { nMenambah++; amunisiMasuk24j += m24; }
      else if (k === 'DISTRIBUSI-PERLAHAN') { nDistribusi++; panenKeluar24j += Math.abs(k24); }
      else if (k === 'PANEN-KELUAR') { nPanen++; panenKeluar24j += Math.abs(k24); }
      else if (k === 'TAHAN') nTahan++;
      else if (k === 'BARU-POSISI') nBaru++;
    } else if (k === 'KONTRAK-MENYALURKAN') { nKontrakMenyalurkan++; kontrakMenyalurkan24j += Math.abs(k24); }

    const tglPertama = w.pertamaAktivitasAt ?? w.firstAt ?? null;
    const umurHari: Angka = tglPertama ? Math.round(((kiniMs - tglPertama) / 86_400_000) * 10) / 10 : null;
    // kejujuran galian: paginasi belum sampai dasar → umur posisi itu batas bawah
    const sumberPertama = w.pertamaElsaSumber ?? '';
    const batasBawah = /umur posisi ≥ (\d+)/.exec(sumberPertama);
    const umurTeks = batasBawah
      ? `≥ ${batasBawah[1]} hari — galian on-chain belum sampai dasar (${sumberPertama.slice(0, 70)})`
      : umurHari !== null ? `${umurHari} hari sejak aktivitas ELSA pertama terbaca` : 'BUKTI KURANG — aktivitas pertama tak terbaca';

    baris.push({
      peringkat: num(w.peringkat) ?? 0,
      alamat,
      alamatPendek: w.alamatPendek ?? (alamat ? `${alamat.slice(0, 8)}…${alamat.slice(-6)}` : '—'),
      label: w.label ?? '(tanpa label)',
      jenis: jenis || '—',
      holding: w.holding ?? 0,
      pctSupply: num(w.pctSupply),
      nilaiUsd: num(w.nilaiUsd),
      sejakKapan: tglPertama ? tglPendek(tglPertama) : null,
      umurHari,
      umurTeks,
      masuk24j: m24, keluar24j: k24, masuk7h: m7, keluar7h: k7,
      net24j: net,
      arusTerbaca,
      arusUsang,
      flowAt,
      flowSumber: w.flowSumber ?? null,
      dHoldingHarian: dHold,
      dHoldingTeks: dTeks,
      avgBuy: num(w.avgBuy),
      uPnlPct: num(w.uPnlPct),
      klasifikasi: k,
      dasar,
    });
  }

  const urutHold = [...baris].sort((a, b) => b.holding - a.holding);
  const penambahTerbesar = [...baris].filter((b) => b.klasifikasi === 'MENAMBAH-AMUNISI').sort((a, b) => b.net24j - a.net24j).slice(0, 3);
  const distribusiTerbesar = [...baris].filter((b) => b.klasifikasi === 'DISTRIBUSI-PERLAHAN' || b.klasifikasi === 'PANEN-KELUAR').sort((a, b) => a.net24j - b.net24j).slice(0, 3);
  const tampil = [...urutHold.slice(0, 12)];
  for (const p of penambahTerbesar) if (!tampil.some((t) => t.alamat === p.alamat)) tampil.push(p);
  for (const p of distribusiTerbesar) if (!tampil.some((t) => t.alamat === p.alamat)) tampil.push(p);

  const dompetAktif = nMenambah + nDistribusi + nPanen + nTahan + nBaru;
  const klausBasi = nArusTakTerbaca > 0
    ? ` ⚠ ${nArusTakTerbaca}/${ws.length} entitas arusnya TAK TERBACA (jendela belum digali/parsial/basi — sweep penambang mengejar tiap siklus): arus nol pada baris itu BUKAN bukti diam, klasifikasinya ditahan jujur.`
    : '';
  const teks = ws.length === 0
    ? `TRAEKTORI DOMPET: BUKTI KURANG — dompet-hold.json tak terbaca; angka tidak dikarang (V1)`
    : dompetAktif === 0 && nArusTakTerbaca >= ws.length
      ? `TRAEKTORI DOMPET: BUKTI KURANG — ${ws.length} wallet terbaca tapi jendela arus belum digali (sweep penambang jalan); nol tidak dikarang (V1)`
      : `TRAEKTORI ${nDompet} dompet besar + ${nKontrak} kontrak (harga on-chain Blockscout, arus nyata): ` +
        `${nMenambah} MENAMBAH-AMUNISI (Σ +${Math.round(amunisiMasuk24j).toLocaleString('id-ID')} ELSA/24j) · ` +
        `${nDistribusi} DISTRIBUSI-PERLAHAN + ${nPanen} PANEN-KELUAR (Σ −${Math.round(panenKeluar24j).toLocaleString('id-ID')} ELSA/24j) · ` +
        `${nTahan} TAHAN · ${nBaru} posisi baru · kontrak menyalurkan ${Math.round(kontrakMenyalurkan24j).toLocaleString('id-ID')} ELSA/24j (vesting). ` +
        (amunisiMasuk24j > panenKeluar24j
          ? `Amunisi masuk ${Math.round(((amunisiMasuk24j - panenKeluar24j) / Math.max(1, panenKeluar24j)) * 100)}% LEBIH BESAR dari keluar — pengumpulan dominan.`
          : panenKeluar24j > amunisiMasuk24j
            ? `Keluar ${Math.round(((panenKeluar24j - amunisiMasuk24j) / Math.max(1, amunisiMasuk24j)) * 100)}% LEBIH BESAR dari masuk — distribusi dominan; pantau siapa menyerap.`
            : 'Masuk vs keluar setara — keseimbangan, lantang kebisingan menahan klaim.') + klausBasi;

  return {
    at: new Date(kiniMs).toISOString(),
    sumber: `db/elsa/dompet-hold.json @ ${d?.at ?? '—'} (on-chain Base Blockscout, ${d?.hargaSumber ?? 'harga —'})`,
    ringkas: {
      nDompet, nKontrak, nMenambah, nDistribusi, nPanen, nTahan, nBaru, nKontrakMenyalurkan,
      nArusTakTerbaca,
      amunisiMasuk24j: Math.round(amunisiMasuk24j), panenKeluar24j: Math.round(panenKeluar24j),
      kontrakMenyalurkan24j: Math.round(kontrakMenyalurkan24j),
      nilaiTerpantauUsd: num(d?.nilaiTotalTerpantau), top10PctSupply: num(d?.top10PctSupply),
      holdersTotal: num(d?.holdersTotal), lantang: lantang !== null ? Math.round(lantang) : null,
    },
    baris: tampil,
    penambahTerbesar, distribusiTerbesar,
    teks,
    jejakSumber: `jejak abadi db/elsa/gravitas/dompet-jejak.jsonl (${jejak.length} baris${jejakBaru ? ' — baris baru ditulis jeda 60 mnt' : ' — jeda 60 mnt belum habis, tak ditulis ganda'})`,
  };
}

// ============================================================
// ORGAN 2 — LINTAS EXCHANGE: perbedaan perlakuan antar venue
// ============================================================
export type VenueBaris = {
  nama: string;
  jenis: string;
  pasangan: string;
  landasan: 'USDT' | 'USDC' | 'USD' | 'KRW' | 'DEX-QUOTE-LAIN' | 'FIAT-TANPA-RATE';
  harga: Angka;              // harga ternormalisasi USD (null = tak bisa dinormalisasi jujur)
  hargaMentah: Angka;        // harga apa adanya di venue (KRW/THB untuk fiat pair)
  deviasiPct: Angka;         // vs konsensus median
  volUsd: Angka;
  sharePct: Angka;
  devHistoriPct: Angka;      // median |deviasi| venue ini dari jejak abadi
};

export type LintasExchange = {
  at: string;
  sumber: string;
  konsensus: {
    harga: Angka;            // median harga ternormalisasi semua venue
    nVenue: number;
    spreadPct: Angka;        // (termahal − termurah)/median × 100
    venueTermurah: string | null;
    venueTermahal: string | null;
  };
  venue: VenueBaris[];
  peristiwa: { at: string; tipe: string; nama: string; jenis: string; arti: string }[];
  perbedaanPerlakuan: string[];
  ambangDevPct: Angka;       // ambang deviasi ekstrem TERUKUR dari jejak
  rateKrw: Angka;            // rate KRW→USD nyata yang dipakai normalisasi
  jejakSumber: string;
};

// quote DEX Base dikenali dari alamat landasan (USDC native Base)
const USDC_BASE = '0x833589fcd6';
function landasanDari(pasangan: string): { landasan: VenueBaris['landasan']; alamatQuote: string | null } {
  const p = pasangan.toUpperCase();
  if (p.includes('/KRW')) return { landasan: 'KRW', alamatQuote: null };
  if (p.includes('USDT')) return { landasan: 'USDT', alamatQuote: null };
  if (p.includes('USDC')) return { landasan: 'USDC', alamatQuote: null };
  if (/\/USD\b/.test(p)) return { landasan: 'USD', alamatQuote: null }; // fiat dolar langsung — 1:1
  if (/\/(KRW|THB|BRL|IDR|VND|TRY|EUR|INR|PHP|JPY|NGN|ARS|MXN|COP|PEN|CLP|UGX|GHS|ZAR|AUD|GBP|CAD|AED|SAR|RUB|UAH|KZT|HUF|PLN|CZK|RON|SEK|NOK|DKK|CHF|NZD|HKD|SGD|TWD|MYR|MMK|LAK|KHR|BDT|PKR|LKR|NPR|KES|ETB|XAF|XOF|BIF|TZS|RWF|MWK|ZMW|BWP|NAD|MUR|SCR|MGA|AOA|GHS|GMD|SLL|LEO|CDF)\b/.test(p) || /\/[A-Z]{3}\b/.test(p)) {
    return { landasan: 'FIAT-TANPA-RATE', alamatQuote: null }; // fiat tanpa rate lokal — TIDAK DIKONVERSI (G1: nol angka karangan)
  }
  const hexQuote = /\/(0X[0-9A-F]{6,})/.exec(p);
  if (hexQuote) {
    const alamat = hexQuote[1].toLowerCase();
    return { landasan: alamat.startsWith(USDC_BASE) ? 'USDC' : 'DEX-QUOTE-LAIN', alamatQuote: alamat };
  }
  return { landasan: 'USDT', alamatQuote: null };
}

export function lintasExchange(): LintasExchange {
  const d = bacaJson<{ at?: string; sumber?: string; venues?: { nama?: string; jenis?: string; pasangan?: string; volUsd?: number; harga?: number; trust?: number | null }[] }>(F_EXLIVE);
  const krw = bacaJson<{ rate?: number }>(F_KRW)?.rate ?? null;
  const venueMentah = d?.venues ?? [];

  // normalisasi harga per venue — fiat tanpa rate TIDAK DIKONVERSI (harga null jujur)
  const venue: VenueBaris[] = [];
  for (const v of venueMentah) {
    const pasangan = v.pasangan ?? '';
    const { landasan, alamatQuote } = landasanDari(pasangan);
    const hargaMentah = num(v.harga);
    let harga: Angka = hargaMentah;
    if (landasan === 'KRW') harga = hargaMentah !== null && krw ? hargaMentah / krw : null;
    else if (landasan === 'FIAT-TANPA-RATE' || landasan === 'DEX-QUOTE-LAIN') harga = null; // tak bisa dinormalisasi jujur — BUKTI KURANG, bukan dikarang
    venue.push({
      nama: v.nama ?? '—',
      jenis: v.jenis ?? '—',
      pasangan,
      landasan: alamatQuote && landasan === 'DEX-QUOTE-LAIN' ? 'DEX-QUOTE-LAIN' : landasan,
      harga,
      hargaMentah,
      deviasiPct: null,
      volUsd: num(v.volUsd),
      sharePct: null,
      devHistoriPct: null,
    });
  }
  const berharga = venue.filter((v) => v.harga !== null && (v.harga as number) > 0);
  const hargaArr = berharga.map((v) => v.harga as number);
  const konsensusHarga = med(hargaArr);
  if (konsensusHarga !== null) {
    for (const v of berharga) v.deviasiPct = r2(((v.harga as number) - konsensusHarga) / konsensusHarga * 100);
  }
  const totVol = venue.reduce((s, v) => s + (v.volUsd ?? 0), 0);
  for (const v of venue) v.sharePct = totVol > 0 && v.volUsd !== null ? r2((v.volUsd / totVol) * 100) : null;

  // jejak venue abadi (jeda 30 mnt) + deviasi histori per venue
  const jejak = bacaJsonl<{ at: string; nama: string; harga: number; deviasiPct: number | null }>(F_VENUE_JEJAK);
  let jejakBaru = false;
  if (konsensusHarga !== null) {
    for (const v of berharga) {
      jejakBaru = tulisJejakTerjadwal(F_VENUE_JEJAK, { at: new Date().toISOString(), nama: v.nama, harga: v.harga, deviasiPct: v.deviasiPct, volUsd: v.volUsd }, 30) || jejakBaru;
    }
  }
  const devPerVenue = new Map<string, number[]>();
  for (const j of jejak) {
    if (j.deviasiPct === null) continue;
    const arr = devPerVenue.get(j.nama) ?? [];
    arr.push(Math.abs(j.deviasiPct));
    devPerVenue.set(j.nama, arr);
  }
  for (const v of venue) {
    const arr = devPerVenue.get(v.nama);
    if (arr?.length) v.devHistoriPct = r2(med(arr) as number);
  }

  // ambang deviasi ekstrem TERUKUR: p75 |deviasi| histori (fallback: median kini × 1.5, lantai 0.3%)
  const semuaDevAbs = jejak.map((j) => (j.deviasiPct !== null ? Math.abs(j.deviasiPct) : 0)).filter((x) => x > 0);
  const medKini = med(berharga.map((v) => Math.abs(v.deviasiPct ?? 0)).filter((x) => x > 0));
  const ambangDevPct: Angka = (() => {
    const p75h = pctile(semuaDevAbs, 0.75);
    if (p75h !== null && medKini !== null) return r2(Math.max(0.3, Math.max(p75h * 1.5, medKini * 1.5)));
    if (medKini !== null) return r2(Math.max(0.3, medKini * 1.5));
    return null;
  })();

  // peristiwa MUNCUL/HILANG 7 hari (dugaan delist/listing — perbedaan perlakuan nyata)
  const peristiwa: LintasExchange['peristiwa'] = [];
  const eventsRaw = bacaJsonl<{ at: string; tipe: string; nama: string; jenis: string }>(F_EXEVENTS);
  const batas7h = Date.now() - 7 * 86_400_000;
  for (const e of eventsRaw) {
    const at = new Date(e.at).getTime();
    if (!at || at < batas7h) continue;
    peristiwa.push({
      at: e.at, tipe: e.tipe, nama: e.nama, jenis: e.jenis,
      arti: e.tipe === 'HILANG'
        ? `${e.nama} (${e.jenis}) HILANG dari daftar venue — DUGAAN DELIST / DIANGKAT DARI PANGGUNG; venue lain tetap berjalan → perbedaan perlakuan antar exchange NYATA`
        : `${e.nama} (${e.jenis}) MUNCUL di daftar venue — LISTING BARU; panggung bertambah`,
    });
  }

  // vonis perbedaan perlakuan
  const perbedaanPerlakuan: string[] = [];
  for (const p of peristiwa.filter((x) => x.tipe === 'HILANG').slice(-3)) {
    perbedaanPerlakuan.push(`${p.arti} — tercatat ${new Date(p.at).toISOString().slice(0, 16).replace('T', ' ')} UTC`);
  }
  for (const p of peristiwa.filter((x) => x.tipe === 'MUNCUL').slice(-2)) {
    perbedaanPerlakuan.push(`${p.arti} — tercatat ${new Date(p.at).toISOString().slice(0, 16).replace('T', ' ')} UTC`);
  }
  if (ambangDevPct !== null && konsensusHarga !== null) {
    for (const v of berharga) {
      const dev = Math.abs(v.deviasiPct as number);
      if (dev > ambangDevPct) {
        perbedaanPerlakuan.push(`${v.nama}: harga ${v.landasan === 'KRW' ? `${v.hargaMentah} KRW → $${(v.harga as number).toFixed(5)}` : `$${(v.harga as number).toFixed(5)}`} menyimpang ${(v.deviasiPct as number) > 0 ? '+' : ''}${v.deviasiPct}% dari konsensus median $${konsensusHarga.toFixed(5)} — DI ATAS ambang terukur ${ambangDevPct}% → harga di venue ini DIPERLAKUKAN BERBEDA (penyerangan / premium / kutipan basi)`);
      }
    }
  }
  const dominan = [...venue].filter((v) => v.sharePct !== null).sort((a, b) => (b.sharePct as number) - (a.sharePct as number))[0];
  if (dominan && (dominan.sharePct as number) > 40) {
    perbedaanPerlakuan.push(`KETERGANTUNGAN PANGGUNG: ${dominan.nama} menguasai ${dominan.sharePct}% volume lintas venue terbaca — satu panggung dominan = bahaya; multi-sumber wajib, harga konsensus diambil median BUKAN venue tunggal`);
  }
  const hidup = berharga.length;
  const termurah = [...berharga].sort((a, b) => (a.harga as number) - (b.harga as number))[0] ?? null;
  const termahal = [...berharga].sort((a, b) => (b.harga as number) - (a.harga as number))[0] ?? null;
  const spreadPct = termurah && termahal && konsensusHarga ? r2(((termahal.harga as number) - (termurah.harga as number)) / konsensusHarga * 100) : null;

  return {
    at: new Date().toISOString(),
    sumber: `db/elsa/aspek-pasar/exchange-live.json @ ${d?.at ?? '—'} (${d?.sumber ?? 'sumber —'}) · KRW rate ${krw ?? '—'} · peristiwa exchange-events.jsonl`,
    konsensus: {
      harga: konsensusHarga !== null ? Math.round(konsensusHarga * 100000) / 100000 : null,
      nVenue: hidup,
      spreadPct,
      venueTermurah: termurah?.nama ?? null,
      venueTermahal: termahal?.nama ?? null,
    },
    venue,
    peristiwa,
    perbedaanPerlakuan,
    ambangDevPct,
    rateKrw: krw,
    jejakSumber: `jejak abadi db/elsa/gravitas/venue-jejak.jsonl (${jejak.length} baris${jejakBaru ? ' — baris baru ditulis jeda 30 mnt' : ' — jeda 30 mnt belum habis'})`,
  };
}

// ============================================================
// ORGAN 3 — AMUNISI MEDAN: jalur pembelian · sumber likuiditas ·
// alat manipulasi yang bermuara ke ELSA (kemurnian v3, disebut nama)
// ============================================================
export type JalurAmunisi = {
  nama: string;
  jenis: 'JALUR-BELI' | 'JALUR-DILUAR-KEBIASAAN' | 'SUMBER-LIKUIDITAS' | 'ALAT-MANIPULASI';
  muara: string;      // selalu ELSA — kalau bukan, tidak boleh muncul di sini
  bukti: string;      // angka nyata
  hidup: boolean;
};

export type AmunisiMedan = {
  at: string;
  jalur: JalurAmunisi[];
  teks: string;
  sumber: string;
};

export function amunisiMedan(lintas: LintasExchange): AmunisiMedan {
  const jalur: JalurAmunisi[] = [];

  const usdt = lintas.venue.filter((v) => v.landasan === 'USDT' && v.harga !== null);
  const dexUsdc = lintas.venue.filter((v) => v.landasan === 'USDC' && v.harga !== null);
  const nonUsdt = lintas.venue.filter((v) => (v.landasan === 'KRW' || v.landasan === 'USD' || v.landasan === 'FIAT-TANPA-RATE' || v.landasan === 'DEX-QUOTE-LAIN') && v.hargaMentah !== null);

  if (usdt.length) {
    const vol = usdt.reduce((s, v) => s + (v.volUsd ?? 0), 0);
    jalur.push({
      nama: `PASANGAN ELSA/USDT — ${usdt.length} venue: ${usdt.map((v) => v.nama).join(', ')}`,
      jenis: 'JALUR-BELI',
      muara: 'ELSA',
      bukti: `volume terbaca $${Math.round(vol).toLocaleString('id-ID')}/24j lintas venue — jalur beli utama, harga konsensus median diambil dari sini`,
      hidup: true,
    });
  }
  for (const v of dexUsdc) {
    jalur.push({
      nama: `${v.nama} · pasangan on-chain ${v.pasangan}`,
      jenis: 'JALUR-DILUAR-KEBIASAAN',
      muara: 'ELSA',
      bukti: `volUsd $${Math.round(v.volUsd ?? 0).toLocaleString('id-ID')} · harga $${(v.harga as number).toFixed(5)} — jalur beli TIDAK lewat USDT (quote USDC Base), wajib dikuasai (kemurnian v3)`,
      hidup: true,
    });
  }
  for (const v of nonUsdt) {
    jalur.push({
      nama: `${v.nama} · pasangan ${v.pasangan}`,
      jenis: 'JALUR-DILUAR-KEBIASAAN',
      muara: 'ELSA',
      bukti: v.landasan === 'KRW'
        ? `harga ${v.hargaMentah} KRW → $${(v.harga as number).toFixed(5)} (rate ${lintas.rateKrw ?? '—'} dinormalisasi) — jalur di luar kebiasaan, tetap bermuara ke ELSA`
        : v.landasan === 'USD'
          ? `harga $${(v.harga as number).toFixed(5)} langsung dolar fiat — jalur di luar kebiasaan, tetap bermuara ke ELSA`
          : v.landasan === 'DEX-QUOTE-LAIN'
            ? `pair on-chain quote ${v.pasangan.split('/')[1] ?? '—'} — quote belum teridentifikasi (peg tak diverifikasi): dipantau sebagai jalur di luar kebiasaan, harga tak masuk konsensus`
            : `harga mentah ${v.hargaMentah} ${v.pasangan.split('/')[1] ?? ''} — fiat tanpa rate lokal: TAK DIKONVERSI (nol angka karangan), dipantau sebagai jalur di luar kebiasaan`,
      hidup: true,
    });
  }
  const sadap = bacaPanen();
  if (sadap.data && sadap.kehidupan === 'HIDUP') {
    const k = sadap.data.kanal;
    const c1 = k.C?.sumber?.find((s) => s.id === 'C1');
    const liq = num(c1?.angka?.likuidasiUsd);
    if (liq !== null && c1) {
      const buys = num(c1.angka.buys24);
      const sells = num(c1.angka.sells24);
      jalur.push({
        nama: `LIKUIDITAS DEX Base (${c1.nama})`,
        jenis: 'SUMBER-LIKUIDITAS',
        muara: 'ELSA',
        bukti: `likuidasi $${Math.round(liq).toLocaleString('id-ID')} · txn24h ${buys ?? '—'} beli vs ${sells ?? '—'} jual (${c1.lihat.slice(0, 80)}) — kolam tempat harga dilahiri`,
        hidup: true,
      });
    }
    if (k.B?.teks) {
      jalur.push({
        nama: 'FUNDING + OPEN INTEREST sejarah (Bybit/Bitget perp)',
        jenis: 'ALAT-MANIPULASI',
        muara: 'ELSA',
        bukti: k.B.teks.slice(0, 180) + ' — funding & OI = bahan bakar squeeze/likuidasi, posisi dijual untuk dibersihkan',
        hidup: true,
      });
    }
    if (k.A?.teks) {
      jalur.push({
        nama: `BUKU ORDER ${k.A.nHidup ?? '—'} venue (IDMV)`,
        jenis: 'ALAT-MANIPULASI',
        muara: 'ELSA',
        bukti: k.A.teks.slice(0, 180) + ' — dinding order lintas venue = panggung tempat harga didorong',
        hidup: true,
      });
    }
  }
  const teks = jalur.length === 0
    ? 'AMUNISI MEDAN: BUKTI KURANG — tak ada jalur terbaca kini; organ menyala saat venue/on-chain hidup, angka tidak dikarang (V1)'
    : `AMUNISI MEDAN (${jalur.length} jalur bermuara ke ELSA, semua DISEBUT NAMA): ${jalur.filter((j) => j.jenis === 'JALUR-BELI').length} jalur beli · ${jalur.filter((j) => j.jenis === 'JALUR-DILUAR-KEBIASAAN').length} jalur di luar kebiasaan · ${jalur.filter((j) => j.jenis === 'SUMBER-LIKUIDITAS').length} sumber likuiditas · ${jalur.filter((j) => j.jenis === 'ALAT-MANIPULASI').length} alat manipulasi. Yang tidak berhubungan dengan ELSA tidak ditampilkan (kemurnian v3) — landasan pembayaran (USDT/USDC/KRW) bukan koin lain.`;
  return { at: new Date().toISOString(), jalur, teks, sumber: `lintas venue (${lintas.sumber.slice(0, 60)}…) + sadap panen kanal A/B/C READ-ONLY` };
}

export const GRAVITAS_V3_LAHIR = '2026-12-15';
