// ============================================================
// MICAPROFITA-ELSA · API BISSBOL ARENA — GET /api/elsa/bissbol
// (bissbol-v2 PENGAWAS DUA SISI, hukum 43) — sinar cahaya SEBELUM harga terjadi.
//
// LIMA LAPORAN (internal self-fetch, preseden siklus-runtime.ts):
//   1. /api/elsa            → REZIM + ARENA HARI INI + PETA WAKTU
//   2. /api/elsa/wallstreet → WALLSTREET (negative-sum)
//   3. /api/elsa/radar-roso → RADAR ROSO (aksi likuidasi terencana)
// Lalu otak murni bissbol.ts menyintesis → SATU LEMPARAN PASTI.
//
// SINAR PRA-KEJADIAN: tiap lemparan DIKUNCI ke
//   db/elsa/bissbol/lemparan.json  (hash chain + waktu kunci + harga kunci)
// SEBELUM harga bergerak, lalu DIADILI dari candle MENIT nyata
// (Bybit → MEXC cadangan): STRIKE / FOUL / WILD_PITCH / HOMERUN / BALL.
// WILD PITCH = PALING FATAL (v2): pagar lawan ditembus sebelum target —
// klaim dibantah aksi; siren pengawas dua sisi menyala tiap segarkan.
//
// TANGGA ANTI-MATI (hukum 33/35/36): sumber mati dinyatakan per-sumber
// (suara MATI tetap tercatat) → snapshot disk kesan-terakhir.json —
// usang berapapun lebih baik daripada bisu; lemparan tak pernah diarang.
// ============================================================
import { NextResponse } from 'next/server';
import fs from 'node:fs';
import {
  hitungBissbol, adiliLemparan, papanSkorDari, kunciLemparanBaru, hitungPengawas,
  type MasukanBissbol, type BarisRekamB, type BissbolData, type LemparanKunciB, type SumberTambang,
} from '@/lib/elsa/bissbol';
import { panenTambang } from '@/lib/elsa/bissbol-tambang';

export const dynamic = 'force-dynamic';

const BASE = 'http://127.0.0.1:3000';
const F_GUDANG = '/home/z/my-project/db/elsa/bissbol/lemparan.json';
const F_SNAP = '/home/z/my-project/db/elsa/bissbol/kesan-terakhir.json';

const cacheTTL = new Map<string, { at: number; val: unknown }>();
const TTL = 45_000;

function bacaJson<T>(fp: string): T | null {
  try {
    if (!fs.existsSync(fp)) return null;
    return JSON.parse(fs.readFileSync(fp, 'utf8')) as T;
  } catch {
    return null;
  }
}

async function ambilJson<T>(url: string, timeoutMs: number): Promise<T> {
  const r = await fetch(`${BASE}${url}`, { signal: AbortSignal.timeout(timeoutMs), cache: 'no-store' });
  if (!r.ok) throw new Error(`HTTP ${r.status} ${url}`);
  return (await r.json()) as T;
}

// ---- candle menit: Bybit 1m → LAPISAN CADANGAN MEXC 1m ----
async function candleMenit(): Promise<{ data: MasukanBissbol['candle1m']; sumber: string }> {
  try {
    const r = await fetch('https://api.bybit.com/v5/market/kline?category=spot&symbol=ELSAUSDT&interval=1&limit=240', { signal: AbortSignal.timeout(12_000) });
    const j = (await r.json()) as { result?: { list?: string[][] } };
    const data = (j.result?.list ?? [])
      .map((a) => ({ t: Number(a[0]), o: parseFloat(a[1]), h: parseFloat(a[2]), l: parseFloat(a[3]), c: parseFloat(a[4]), v: parseFloat(a[5]) }))
      .filter((c) => c.t > 0 && c.c > 0)
      .sort((a, b) => a.t - b.t);
    if (data.length) return { data, sumber: `Bybit 1m fresh ${data.length} candle (BUKTI venue)` };
  } catch { /* cadangan menyusul */ }
  try {
    const j = await fetch('https://api.mexc.com/api/v3/klines?symbol=ELSAUSDT&interval=1m&limit=240', { signal: AbortSignal.timeout(12_000) }).then((r) => r.json()) as (string | number)[][];
    const data = (Array.isArray(j) ? j : [])
      .map((a) => ({ t: Number(a[0]), o: Number(a[1]), h: Number(a[2]), l: Number(a[3]), c: Number(a[4]), v: Number(a[5]) }))
      .filter((c) => c.t > 0 && c.c > 0)
      .sort((a, b) => a.t - b.t);
    if (data.length) return { data, sumber: `LAPISAN CADANGAN MEXC 1m fresh ${data.length} candle (Bybit ditolak)` };
  } catch { /* diakui */ }
  return { data: [], sumber: 'candle menit tak terbaca — adili menunggu (bukan mengarang)' };
}

// ---- candle ARSIP: rekonstruksi menit MASA LALU (Bybit start/end → MEXC startTime/endTime) ----
// ANTI-MATI papan skor (2026-12-04): bola yang dikunci lebih lama dari riwayat
// candle hidup (240 menit) dulu tak PERNAH diadili — papan skor mentok di
// 01:00 selagi harga & waktu terus berjalan. Kini periode jendela bola
// DITARIK ULANG dari venue sebagai bukti nyata, bukan dikaburkan dengan
// "belum tertutup". Tanpa mengarang: arsip gagal → vonis konservatif.
async function candleArsip(dari: number, ke: number): Promise<{ data: MasukanBissbol['candle1m']; sumber: string }> {
  const limit = Math.min(1000, Math.max(2, Math.ceil((ke - dari) / 60_000) + 2));
  try {
    const r = await fetch(`https://api.bybit.com/v5/market/kline?category=spot&symbol=ELSAUSDT&interval=1&start=${dari}&end=${ke}&limit=${limit}`, { signal: AbortSignal.timeout(12_000) });
    const j = (await r.json()) as { result?: { list?: string[][] } };
    const data = (j.result?.list ?? [])
      .map((a) => ({ t: Number(a[0]), o: parseFloat(a[1]), h: parseFloat(a[2]), l: parseFloat(a[3]), c: parseFloat(a[4]), v: parseFloat(a[5]) }))
      .filter((c) => c.t > 0 && c.c > 0)
      .sort((a, b) => a.t - b.t);
    if (data.length) return { data, sumber: `ARSIP Bybit 1m ${data.length} candle (rekonstruksi periode bola)` };
  } catch { /* cadangan arsip menyusul */ }
  try {
    const j = await fetch(`https://api.mexc.com/api/v3/klines?symbol=ELSAUSDT&interval=1m&startTime=${dari}&endTime=${ke}&limit=${limit}`, { signal: AbortSignal.timeout(12_000) }).then((r) => r.json()) as (string | number)[][];
    const data = (Array.isArray(j) ? j : [])
      .map((a) => ({ t: Number(a[0]), o: Number(a[1]), h: Number(a[2]), l: Number(a[3]), c: Number(a[4]), v: Number(a[5]) }))
      .filter((c) => c.t > 0 && c.c > 0)
      .sort((a, b) => a.t - b.t);
    if (data.length) return { data, sumber: `ARSIP MEXC 1m ${data.length} candle (Bybit arsip ditolak)` };
  } catch { /* diakui */ }
  return { data: [], sumber: 'arsip candle tak terbaca — adili dari bukti parsial (anti-mati, tanpa mengarang)' };
}

// ---- bentuk ringkas yang dibaca dari /api/elsa ----
type ArenaPayload = {
  meta?: { harga?: number; rezim?: { rezim: string; ket: string } };
  pilihan?: { arah?: 'BUY' | 'SELL'; keyakinan?: number; guard?: string | null; garis?: { entry: number; target: number; stop: number } | null; debat?: { tekanan?: number } | null };
  vonis?: { konsensus?: number | null };
  modal?: { orangLong?: number | null; orangShort?: number | null } | null;
  petaWaktu?: {
    arahDominan?: 'NAIK' | 'TURUN' | 'RAGU'; marginArah?: number;
    bensinNaik?: { skor: number }; bensinTurun?: { skor: number };
    kaki?: { dari: number; ke: number; peluang: number; hari: number }[];
    unlockGate?: { hariDariSekarang: number; efek: string } | null;
    at?: string;
  } | null;
};
type WallstreetPayload = {
  at?: string; hargaKini?: number | null;
  kacamata?: { tekanKini?: 'BELI_DOMINAN' | 'JUAL_DOMINAN' | 'SEIMBANG'; imbansPct?: number | null; dindingAsk?: { level: number }[]; dindingBid?: { level: number }[] };
  faseAktif?: { nomor: number; nama: string } | null;
  exitLiq?: { skor: number } | null;
  bendera?: { level: 'MERAH' | 'KUNING' | 'HIJAU'; nama: string }[];
  biayaSmartTerbobot?: { nilai: number } | null;
  smartDumb?: { smartPct: number } | null;
  kejutan7hari?: number | null;
  kejutanSemua?: { jenis: 'PUMP' | 'DUMP'; nasib: string }[];
};
type RosoPayload = {
  at?: string; mode?: 'PENUH' | 'DEGRADED'; hargaKini?: number | null; agenda?: number;
  arah?: { skor?: number; dorong?: number; seret?: number; keyakinan?: number; zona?: { bawah: number; atas: number; dasar: string }; jamKritis?: { jamUTC: number }[]; sub?: { kunci: string; sisi: string; nilai: number; dasar: string }[] };
  dalang?: { lepasUtama?: number | null; targetSerok?: { dari: number; ke: number } | null; golongan?: { dominan: string } | null; senjata?: { kode: string; status: string }[] };
  siklus?: { fase?: string };
  verdict?: { kode: string };
  pemicuHidup?: boolean;
  sweepRingkas?: { zzPct: number };
};

type Gudang = { rantai: BarisRekamB[]; terbuka: BarisRekamB | null };

// ============================================================
export async function GET() {
  const hit = cacheTTL.get('bissbol');
  if (hit && Date.now() - hit.at < TTL) return NextResponse.json(hit.val as BissbolData);

  const sekarang = new Date().toISOString();
  const gagalSumber: string[] = [];

  // ---- 1. kumpulkan lima laporan (3 internal fetch paralel + candle menit) ----
  const [aRes, wRes, rRes, cRes] = await Promise.allSettled([
    ambilJson<ArenaPayload>('/api/elsa', 45_000),
    ambilJson<WallstreetPayload>('/api/elsa/wallstreet', 30_000),
    ambilJson<RosoPayload>('/api/elsa/radar-roso', 30_000),
    candleMenit(),
  ]);

  const a = aRes.status === 'fulfilled' ? aRes.value : null;
  if (aRes.status === 'rejected') gagalSumber.push(`arena/rezim/peta: ${aRes.reason instanceof Error ? aRes.reason.message.slice(0, 60) : 'gagal'}`);
  const w = wRes.status === 'fulfilled' ? wRes.value : null;
  if (wRes.status === 'rejected') gagalSumber.push(`wallstreet: ${wRes.reason instanceof Error ? wRes.reason.message.slice(0, 60) : 'gagal'}`);
  const r = rRes.status === 'fulfilled' ? rRes.value : null;
  if (rRes.status === 'rejected') gagalSumber.push(`radar-roso: ${rRes.reason instanceof Error ? rRes.reason.message.slice(0, 60) : 'gagal'}`);
  const cRes0 = cRes.status === 'fulfilled' ? cRes.value : { data: [], sumber: 'candle menit gagal' };

  // ---- 1b. SUMBER TAMBANG (v3): 12 sumber data pasar nyata — injeksi kepastian ----
  const tRes = await panenTambang(cRes0.data).catch((): { tambang: SumberTambang[]; reachMult: number | null } => ({ tambang: [], reachMult: null }));

  // ---- harga kini: median venue (wallstreet) → roso → arena ----
  const harga = w?.hargaKini ?? r?.hargaKini ?? a?.meta?.harga ?? null;

  // ---- 2. gudang lemparan: adili yang terbuka dari candle menit NYATA ----
  const gudang0 = bacaJson<Gudang>(F_GUDANG) ?? { rantai: [], terbuka: null };
  let rantai = gudang0.rantai.slice(-120);
  let terbuka: BarisRekamB | null = gudang0.terbuka;
  const catatanAdili: string[] = [];

  // ---- 2-pre. REKONSTRUKSI ARSIP (anti-mati papan skor) ----
  // Bola yang jendelanya [kunci, kunci+60m] tak terjangkau riwayat candle hidup
  // (240 menit) dulu menyebabkan pengadilan mati total. Kini periode bola
  // ditarik dari arsip venue dan DIGABUNG — vonis tetap dari candle menit nyata.
  let candleAdili = cRes0.data;
  let arsipTeks: string | null = null;
  if (terbuka) {
    const kunciMs = new Date(terbuka.waktuKunci).getTime();
    const akhirJendela = kunciMs + 60 * 60_000;
    const jendelaTerjangkau = candleAdili.some((c) => c.t >= kunciMs && c.t <= akhirJendela);
    if (!jendelaTerjangkau && Date.now() >= akhirJendela) {
      const arsip = await candleArsip(kunciMs, Math.min(akhirJendela + 60_000, Date.now()));
      if (arsip.data.length) {
        const mapa = new Map(candleAdili.map((c) => [c.t, c]));
        for (const c of arsip.data) if (!mapa.has(c.t)) mapa.set(c.t, c);
        candleAdili = [...mapa.values()].sort((a, b) => a.t - b.t);
        arsipTeks = arsip.sumber;
      }
    }
  }

  if (terbuka && candleAdili.length) {
    const vonis = adiliLemparan(terbuka, candleAdili);
    if (vonis.hasil !== 'BERJALAN') {
      const sumberAdili = arsipTeks ? `${vonis.catatan} — ${arsipTeks}` : `${vonis.catatan} — ${cRes0.sumber}`;
      rantai = [...rantai, { ...terbuka, waktuAdili: new Date().toISOString(), hasil: vonis.hasil, catatan: sumberAdili }];
      catatanAdili.push(`lemparan ${terbuka.id} (${terbuka.arah} → ${terbuka.targetUtama}) diadili ${vonis.hasil}: ${vonis.catatan}`);
      terbuka = null;
      // ANTI-MATI FIX: vonis DIPERSIST LANGSUNG — dulu vonis hanya tersimpan bila
      // lemparan baru terkunci di hit yang sama; bila tidak, gudang tak tertulis
      // dan bola yang sama diadili ulang selamanya (papan skor beku).
      try {
        fs.mkdirSync('/home/z/my-project/db/elsa/bissbol', { recursive: true });
        fs.writeFileSync(F_GUDANG, JSON.stringify({ rantai, terbuka: null }, null, 1));
      } catch { /* gudang gagal ditulis — vonis tetap tayang di respons */ }
    } else {
      catatanAdili.push(vonis.catatan);
    }
  } else if (terbuka) {
    catatanAdili.push(`lemparan ${terbuka.id} masih BERJALAN — ${terbuka.catatan || 'bola di udara'}`);
  }
  const terbukaBaris: BarisRekamB | null = terbuka
    ? { ...terbuka, waktuAdili: terbuka.waktuAdili ?? null, hasil: terbuka.hasil ?? 'BERJALAN', catatan: terbuka.catatan || 'bola di udara — dikunci SEBELUM harga bergerak' }
    : null;

  // ---- 3. bentuk masukan organ ----
  const masukan: MasukanBissbol = {
    harga,
    rezim: a?.meta?.rezim ?? null,
    rezimAt: a ? sekarang : null,
    arena: a ? {
      arah: a.pilihan?.arah ?? null,
      keyakinan: a.pilihan?.keyakinan ?? null,
      guard: a.pilihan?.guard ?? null,
      garis: a.pilihan?.garis ? { entry: a.pilihan.garis.entry, target: a.pilihan.garis.target, stop: a.pilihan.garis.stop } : null,
      vonisTeks: null,
      konsensus: a.vonis?.konsensus ?? null,
      debatTekanan: a.pilihan?.debat?.tekanan ?? null,
      orangLong: a.modal?.orangLong ?? null,
      orangShort: a.modal?.orangShort ?? null,
      at: sekarang,
    } : null,
    peta: a?.petaWaktu ? {
      arahDominan: a.petaWaktu.arahDominan ?? null,
      marginArah: a.petaWaktu.marginArah ?? null,
      bensinNaik: a.petaWaktu.bensinNaik?.skor ?? null,
      bensinTurun: a.petaWaktu.bensinTurun?.skor ?? null,
      kaki0: a.petaWaktu.kaki?.[0] ? { dari: a.petaWaktu.kaki[0].dari, ke: a.petaWaktu.kaki[0].ke, peluang: a.petaWaktu.kaki[0].peluang, hari: a.petaWaktu.kaki[0].hari } : null,
      unlockTekan: !!a.petaWaktu.unlockGate && a.petaWaktu.unlockGate.hariDariSekarang <= 14 && (a.petaWaktu.unlockGate.efek ?? '').startsWith('TEMBOK AKTIF'),
      unlockHari: a.petaWaktu.unlockGate?.hariDariSekarang ?? null,
      at: a.petaWaktu.at ?? sekarang,
    } : null,
    wallstreet: w ? (() => {
      const hargaW = w.hargaKini ?? harga;
      const ask = (w.kacamata?.dindingAsk ?? []).map((d) => d.level).filter((x) => hargaW != null && x > hargaW);
      const bid = (w.kacamata?.dindingBid ?? []).map((d) => d.level).filter((x) => hargaW != null && x < hargaW);
      const pump = (w.kejutanSemua ?? []).filter((x) => x.jenis === 'PUMP');
      return {
        tekanKini: w.kacamata?.tekanKini ?? null,
        imbansPct: w.kacamata?.imbansPct ?? null,
        dindingAskAtas: ask.length ? Math.min(...ask) : null,
        dindingBidBawah: bid.length ? Math.max(...bid) : null,
        faseAktif: w.faseAktif ? { nomor: w.faseAktif.nomor, nama: w.faseAktif.nama } : null,
        exitLiqSkor: w.exitLiq?.skor ?? null,
        benderaMerah: (w.bendera ?? []).filter((b) => b.level === 'MERAH').length,
        benderaKuning: (w.bendera ?? []).filter((b) => b.level === 'KUNING').length,
        benderaTeks: (w.bendera ?? []).filter((b) => b.level !== 'HIJAU').map((b) => b.nama),
        biayaSmart: w.biayaSmartTerbobot?.nilai ?? null,
        smartPct: w.smartDumb?.smartPct ?? null,
        kejutan7: w.kejutan7hari ?? null,
        nasibPumpDistribusiPct: pump.length ? Math.round((pump.filter((x) => x.nasib === 'DISTRIBUSI').length / pump.length) * 100) : null,
        at: w.at ?? sekarang,
      };
    })() : null,
    roso: r ? {
      mode: r.mode ?? 'DEGRADED',
      arahSkor: r.arah?.skor ?? null,
      dorong: r.arah?.dorong ?? null,
      seret: r.arah?.seret ?? null,
      keyakinan: r.arah?.keyakinan ?? null,
      zonaBawah: r.arah?.zona?.bawah ?? null,
      zonaAtas: r.arah?.zona?.atas ?? null,
      zonaDasar: r.arah?.zona?.dasar ?? 'ASUMSI',
      agenda: r.agenda ?? null,
      verdictKode: r.verdict?.kode ?? '—',
      targetLepasUtama: r.dalang?.lepasUtama ?? null,
      targetSerokDari: r.dalang?.targetSerok?.dari ?? null,
      targetSerokKe: r.dalang?.targetSerok?.ke ?? null,
      golongan: r.dalang?.golongan?.dominan ?? '—',
      senjataAktif: (r.dalang?.senjata ?? []).find((s) => s.status === 'TERBAKAR')?.kode ?? null,
      faseSiklus: r.siklus?.fase ?? null,
      jamKritis: (r.arah?.jamKritis ?? []).map((x) => x.jamUTC),
      pemicuHidup: !!r.pemicuHidup,
      zzPct: r.sweepRingkas?.zzPct ?? null,
      sub: (r.arah?.sub ?? []).map((x) => ({ kunci: x.kunci, sisi: x.sisi, nilai: x.nilai, dasar: x.dasar })),
      at: r.at ?? sekarang,
    } : null,
    candle1m: cRes0.data,
    tambang: tRes.tambang,
    reachMult: tRes.reachMult,
    rekam: { terbuka: terbukaBaris, entri: rantai },
  };

  // ---- 4. sintesis → satu lemparan (v5: bola terkunci menaungi tayangan di dalam otak) ----
  const fusion = hitungBissbol(masukan);
  if (gagalSumber.length) fusion.modeTeks += ` · gagal dibaca: ${gagalSumber.join(' · ')}`;
  else if (catatanAdili.length) fusion.modeTeks += ` · ${catatanAdili[0]}`;
  if (arsipTeks) fusion.kejujuran.push(`ANTI-MATI: jendela bola tak terjangkau riwayat candle hidup — periode kunci direkonstruksi dari ${arsipTeks}; vonis tetap diadili candle menit NYATA periode itu, papan skor tidak boleh beku`);

  // ---- 4b. HUKUM LABEL TERKUNCI (v5): simpangan re-sintesis dicatat & dipersist ----
  // re-sintesis yang BERBALIK dari bola terkunci HANYA dicatat sebagai proyeksi
  // (bukan lemparan); hitungannya masuk gudang supaya kejujuran bisa diaudit.
  const proy = fusion.lemparan.proyeksiBerikutnya;
  if (proy?.aktif && !proy.searahTerkunci && terbukaBaris) {
    const n = (terbukaBaris.simpangan ?? 0) + 1;
    terbukaBaris.simpangan = n;
    if (fusion.rekam.terbuka) fusion.rekam.terbuka.simpangan = n;
    proy.simpangan = n;
    try {
      fs.writeFileSync(F_GUDANG, JSON.stringify({ rantai, terbuka: terbukaBaris }, null, 1));
      fusion.kejujuran.push(`SIMPANGAN #${n} dicatat ke gudang: re-sintesis ${proy.arah} berbalik dari bola terkunci — tidak mengubah label (v5)`);
    } catch { /* gudang gagal ditulis — simpangan tetap tayang di proyeksi */ }
  }

  // ---- 5. sinar pra-kejadian: kunci lemparan baru bila bola mati ----
  if (!terbukaBaris && fusion.lemparan.targetUtama != null) {
    const prevHash = rantai.length ? rantai[rantai.length - 1].hash : '';
    const kunci: LemparanKunciB | null = kunciLemparanBaru(fusion, prevHash);
    if (kunci) {
      const baris: BarisRekamB = { ...kunci, waktuAdili: null, hasil: 'BERJALAN', catatan: 'bola di udara — dikunci SEBELUM harga bergerak (hash + waktu kunci)' };
      try {
        fs.mkdirSync('/home/z/my-project/db/elsa/bissbol', { recursive: true });
        fs.writeFileSync(F_GUDANG, JSON.stringify({ rantai, terbuka: baris }, null, 1));
        fusion.rekam.terbuka = baris;
        fusion.rekam.papanSkor = papanSkorDari(rantai, baris);
        fusion.lemparan.pengawas = hitungPengawas(baris, fusion.harga, cRes0.data); // v2: siren langsung hidup
        // v5: alasan lahir bola ini dinyatakan — dari pengadilan bola sebelumnya
        const alasanKunci = catatanAdili.length
          ? `lemparan baru KARENA bola sebelumnya diadili: ${catatanAdili[0]}`
          : 'lemparan pertama menyala / bola sebelumnya telah mati — dikunci dari sintesis segar (target dalam jangkauan sejam, v5)';
        fusion.lemparan.alasanKunci = alasanKunci;
        fusion.keputusanFinal.teks = `dari 5 laporan (rezim · arena · peta · wallstreet · radar roso) + 18 sumber tambang pasar nyata (23 voter / 7 keluarga, v4) → 1 lemparan DIKUNCI SEBELUM harga bergerak (hash ${baris.hash.slice(0, 10)} · waktu kunci ${new Date(baris.waktuKunci).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta' })} WIB · harga kunci ${baris.hargaKunci}) — bola lempar SEKARANG, bukan setelah harga kena · ${alasanKunci}`;
        fusion.modeTeks += ` · lemparan baru DIKUNCI: ${baris.id} ${baris.arah} → ${baris.targetUtama} (kepastian ${baris.kepastian}%) · siren pengawas dua sisi menyala`;
      } catch { /* gudang gagal ditulis — lemparan tetap tayang, adili menyusul */ }
    }
  }

  // ---- 6. snapshot anti-mati + cache ----
  try {
    fs.mkdirSync('/home/z/my-project/db/elsa/bissbol', { recursive: true });
    fs.writeFileSync(F_SNAP, JSON.stringify({ at: fusion.at, payload: fusion }, null, 1));
  } catch { /* abai */ }

  cacheTTL.set('bissbol', { at: Date.now(), val: fusion });
  return NextResponse.json(fusion);
}

// ANTI-MATI total: sumber tidak menjawab sama sekali — sajikan snapshot usang
export async function POST() {
  const snap = bacaJson<{ payload: BissbolData }>(F_SNAP);
  if (snap?.payload) {
    const umurMnt = Math.round((Date.now() - new Date(snap.payload.at).getTime()) / 60000);
    return NextResponse.json({
      ...snap.payload,
      mode: 'DEGRADED',
      modeTeks: `snapshot usang ${umurMnt} menit — sumber hidup menolak; sinar tetap mengalir dari wasiat datanya (hukum 43)`,
    });
  }
  return NextResponse.json({ error: 'bissbol belum punya snapshot' }, { status: 503 });
}
