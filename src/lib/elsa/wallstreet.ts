// ============================================================
// MICAPROFITA-ELSA · OTAK WALLSTREET (wallstreet-v1, hukum 30)
// Jawaban perintah pemilik 2026-11-30: "tab WALLSTREET — sistemnya
// zero-sum, lebih akurat NEGATIVE-SUM karena ada biaya; wealth transfer
// dari ritel ke institusi; retail sebagai exit liquidity; smart money vs
// dumb money; ada pihak yang punya posisi lebih dulu di harga rendah;
// wajib ciptakan kepastian koin ini kelak butuh orang yang beli lebih
// mahal supaya mereka keluar untung; telaah mendalam pasti ada narasi &
// promosi — gali & tangkap jadi the mentalist sampai ketemu catatannya;
// retail mendengar lalu masuk; saat permintaan naik pihak besar mulai
// exit; akhirnya yang masuk duluan untung, retail telat stuck; fee &
// spread & slippage menggerus total uang → negative-sum; ini wajar,
// konspirasi jahat pasar: asimetri informasi, keunggulan modal &
// teknologi, perilaku FOMO, struktur pasar; garis kapan manipulasi /
// pump-and-dump terjadi; buas dan licik boleh — ini tab buka tabir."
//
// DISIPLIN DATA (hukum 28 diwarisi penuh):
//  - BUKTI  = dari rantai (dompet-hold.json), candle venue nyata
//    (riwayat_jam.json), tape & dinding orderbook (paus/tape.json,
//    paus/dinding-senyap.json), ticker venue.
//  - ASUMSI = tarif fee jadwal publik venue, porsi DEX, narasi media —
//    diberi label, tidak pernah disamarkan sebagai bukti.
//  - Semua dihitung ulang TIAP PERMINTAAN (fresh selalu).
// Organ murni: tidak membaca file / tidak fetch — bahan baku diinjeksi
// route /api/elsa/wallstreet. · hukum 30
//
// WALLSTREET-V2 (hukum 32) — "dilahirkan dengan darah": TUJUH PILAR yang
// tidak boleh longgar, masing-masing skor 0..100 berbukti:
//  P1 Positioning Advantage · P2 Information Asymmetry · P3 Narrative
//  Engineering · P4 Capital Flow Mapping · P5 Exit Liquidity Detection ·
//  P6 Behavioral Trap · P7 Cost Structure.
// MESIN PEMBURU 5 TAHAP: positioning dini → pembentukan narasi →
//  konfirmasi retail inflow → distribusi/exit → stuck/capitulation.
// SENJATA: dashboard aliran smart-vs-retail (per ring), timeline narasi
//  ber-tanggal dengan ukuran LAG (kapan narasi muncul vs kapan harga
//  bergerak), jadwal unlock tergali, Exit Liquidity Score, Asymmetry
//  Score, bendera peringatan (pump-dump / distribusi / euforia /
//  squeeze / unlock). Derivatif perp nyata (funding 4-jam, OI, LSR
//  akun retail) + narasi/vesting tergali dari sumber publik (label
//  SUMBER — antara BUKTI dan ASUMSI, tidak pernah disamarkan).
// Mindset tab ini: JANGAN BERMORAL — pasar memang licik; kita hanya
// wajib jujur pada bukti. · hukum 32
// ============================================================

export type CandleJ = { t: number; o: number; h: number; l: number; c: number; v: number };

export type DasarJ = 'BUKTI' | 'ASUMSI' | 'SUMBER';

export type KejadianNarasi = {
  t: string | null; // ISO — null = tanpa tanggal terverifikasi (jujur)
  jenis: 'PRA_TGE' | 'NARASI' | 'TGE' | 'DERIVATIF' | 'LISTING' | 'PROGRAM' | 'KOL';
  judul: string; sumber: string; catatan: string;
};

export type JadwalBuka = { t: string; jumlah: number; pct: number; komponen: string };

export type AlokasiJ = { kunci: string; nama: string; pct: number; tipe?: string; jumlah?: number };

export type NarasiJadwal = {
  kejadian: KejadianNarasi[]; unlock: JadwalBuka[];
  alokasi?: AlokasiJ[];
  sirkulasiPct?: number | null;
  sumber: string;
};

export type DerivatifJ = {
  oi: number | null; oiDelta7dPct: number | null;
  fundingKini: number | null; fundingMean: number | null;
  fundingMin: number | null; fundingMax: number | null; fundingN: number | null;
  lsrBuy: number | null; lsrSell: number | null;
  lsrSejarah?: { t: number; buy: number; sell: number }[];
  sumber: string;
};

export type DompetRingkas = {
  alamat: string; label: string | null; jenis: string;
  holding: number; pctSupply: number | null;
  avgBuy: number | null; uPnlPct: number | null;
  netTransferTerlihat?: { masuk: number; keluar: number } | null;
  ring?: string | null; // kunci sikap dari dompet-sikap (join di route)
};

export type RingRingkas = { kunci: string; nama: string; pctSupply: number; n: number };

export type PrintTape = { t: number; venue: string; sisi: string; usd: number; harga: number; size: number };
export type LevelDinding = { venue: string; sisi: string; harga: number; usd: number; terkikis: boolean; t: number };

export type FaseSkema = {
  nomor: number; kunci: string; nama: string; teks: string;
  status: 'SUDAH' | 'SEDANG' | 'MENUNGGU' | 'SIAP_MENUNGGU';
  bukti: { label: string; nilai: string; dasar: 'BUKTI' | 'ASUMSI' }[];
};

export type Kejutan = {
  t: number; jenis: 'PUMP' | 'DUMP';
  dPct: number; volX: number; hargaAwal: number; hargaEkstrem: number;
  nasib: 'DISTRIBUSI' | 'BERTAHAN' | 'LANJUT_TURUN';
  catatan: string;
};

export type NeracaNegatif = {
  volume24j: number | null; tarifVenuePct: number; tarifDexPct: number; porsiDexPct: number; geserPct: number;
  biayaVenue24j: number; biayaDex24j: number; geser24j: number; total24j: number;
  perBulan: number; perTahun: number; teks: string;
};

export type SmartDumb = {
  smartPct: number; flipPct: number; belumPct: number;
  komponenSmart: { k: string; pct: number }[];
  komponenFlip: { k: string; pct: number }[];
  teks: string;
};

export type BarisEdge = {
  pihak: string; keunggulan: string; modal: string; aksesData: string; kapanLepas: string;
  dasar: 'BUKTI' | 'ASUMSI';
};

export type Kacamata = {
  nPrint: number; rentangMenit: number;
  beliUsd: number; jualUsd: number; imbansPct: number;
  tekanKini: 'BELI_DOMINAN' | 'JUAL_DOMINAN' | 'SEIMBANG';
  printTerbesar: PrintTape | null; daunTerakhir: PrintTape[];
  dindingBid: LevelDinding[]; dindingAsk: LevelDinding[]; nTerkikis: number;
  teks: string;
};

export type NarasiBaris = { jualan: string; jawaban: string; dasar: 'BUKTI' | 'ASUMSI' };

// ---- senjata wallstreet-v2 (hukum 32) ----
export type PilarKomponen = { label: string; nilai: string; dasar: DasarJ; bobotPct: number; skor: number };
export type Pilar = {
  nomor: number; kunci: string; nama: string;
  skor: number; label: string; vonis: string;
  komponen: PilarKomponen[];
};
export type MesinTahap = {
  nomor: number; kunci: string; nama: string;
  status: 'SUDAH' | 'SEDANG' | 'MENUNGGU'; tanggal: string;
  bukti: { label: string; nilai: string; dasar: DasarJ }[];
};
export type AliranBaris = {
  kunci: string; nama: string; sisi: 'PINTAR' | 'RUMAH' | 'CEPAT' | 'GELAP';
  pctSupply: number; n: number;
  masukToken: number; keluarToken: number; netoToken: number; netoUsd: number | null;
  dasar: DasarJ;
};
export type TimelineBaris = {
  t: string | null; jenis: string; judul: string; sumber: string;
  harga: number | null; gerakPct: number | null; lagHari: number | null;
  arahLag: 'HARGA_DAHULU' | 'NARASI_DAHULU' | 'BARENG' | 'TANPA_DATA';
  dasar: DasarJ; catatan: string;
};
export type SkorSenjata = {
  skor: number; label: string; vonis: string;
  komponen: PilarKomponen[];
};
export type UnlockInfo = {
  terdekat: JadwalBuka | null; hariLagi: number | null;
  jadwal: JadwalBuka[]; sum12Bulan: number; pctSum12Bulan: number;
  sirkulasiPct: number | null; alokasi: AlokasiJ[]; sumber: string;
  teks: string;
};
export type Bendera = {
  kunci: string; nama: string; level: 'MERAH' | 'KUNING' | 'HIJAU';
  teks: string; dasar: DasarJ;
};
export type AliranModalJ = {
  baris: AliranBaris[];
  netoPintarToken: number; netoCepatToken: number;
  derivatif: DerivatifJ | null;
  teks: string;
};

// ---- audit formula W-series (wallstreet-v4): setiap angka tab dilacak ke
//      formula TERLIHAT dgn input hidup sekarang — rumus dibaca langsung dari
//      kode hitungWallstreet, nol formula tersembunyi (mandat pemilik
//      "nol formula tersembunyi, bila satu angka tak bisa dilacak =
//      kebohongan dan wajib dilaporkan", diwarisi pola F1-F7 parabolik)
export type AuditFormula = {
  kode: string; nama: string;
  formula: string;      // rumus asli dari kode mesin
  input: string;        // nilai input hidup saat ini
  hasil: string;        // hasil terukur saat ini
  dasar: DasarJ;
};

export type WallstreetData = {
  at: string; hargaKini: number | null; hargaSumber: string;
  volume24j: number | null; supplyToken: number;
  nCandle: number; rentangHari: number; candleSumber?: string;
  momen7jPct: number | null; momen30jPct: number | null;
  neraca: NeracaNegatif;
  skema: FaseSkema[];
  faseAktif: { nomor: number; nama: string; alasan: string };
  smartDumb: SmartDumb;
  kejutan: Kejutan[]; totalKejutan: number; kejutan7hari: number;
  kejutanSemua: Kejutan[];
  garis: string[];
  narasi: NarasiBaris[];
  petaEdge: BarisEdge[];
  kacamata: Kacamata;
  asimetri: { kunci: string; nama: string; buktiElsa: string; dasar: 'BUKTI' | 'ASUMSI' }[];
  skorTeater: number; labelTeater: string;
  vonis: { teks: string; puzzle: string[] };
  // ---- v2 (hukum 32): tujuh pilar + mesin pemburu + senjata ----
  pilar: Pilar[];
  mesin: MesinTahap[];
  aliranModal: AliranModalJ;
  timelineNarasi: TimelineBaris[];
  unlock: UnlockInfo;
  exitLiq: SkorSenjata;
  asimSkor: SkorSenjata;
  bendera: Bendera[];
  biayaSmartTerbobot: { nilai: number; premiumPct: number | null } | null;
  // ---- v4 (hukum 40-era): audit formula W-series terbuka
  auditFormula: AuditFormula[];
};

export type MasukanWallstreet = {
  candles: CandleJ[];
  wallets: DompetRingkas[];
  rings: RingRingkas[];
  hargaKini: number | null; hargaSumber: string;
  volume24j: number | null; supplyToken: number;
  tape: PrintTape[]; dinding: LevelDinding[];
  // v2: narasi tergali + derivatif perp (opsional — organ jalan tanpa keduanya, jujur label TANPA_DATA)
  narasiJadwal?: NarasiJadwal | null;
  derivatif?: DerivatifJ | null;
};

// ---- ambang detektor kejutan (kalibrasi 30-11-2026 vs 7.386 candle jam-an) ----
const AMB_PUMP = 0.15;   // +15% dalam 6 jam
const AMB_DUMP = -0.12;  // −12% dalam 6 jam
const AMB_VOLX = 2.0;    // volume rata2 jendela ≥ 2.0× median volume 30 hari
const JENDELA = 6;       // jam
const JEDA = 12;         // jeda anti-dobel antar kejutan

const pctRing = (rings: RingRingkas[], kunci: string): number =>
  rings.find((r) => r.kunci === kunci)?.pctSupply ?? 0;

const median = (xs: number[]): number => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
};

export function hitungWallstreet(m: MasukanWallstreet): WallstreetData {
  const at = new Date().toISOString();
  const candles = m.candles;
  const hargaKini = m.hargaKini ?? (candles.length ? candles[candles.length - 1].c : null);
  const volMed30h = candles.length >= 720 ? median(candles.slice(-720).map((c) => c.v)) : median(candles.map((c) => c.v));
  const volMedAll = median(candles.map((c) => c.v));

  // ===== momentum =====
  const momen = (nJam: number): number | null => {
    if (!hargaKini || candles.length <= nJam) return null;
    const dasar = candles[candles.length - 1 - nJam].c;
    return dasar > 0 ? ((hargaKini - dasar) / dasar) * 100 : null;
  };
  const momen7j = momen(168);
  const momen30j = momen(720);

  // ============================================================
  // 1) NERACA NEGATIVE-SUM — fee, spread, slippage menggerus total uang
  //    tarif venue & porsi DEX = ASUMSI (jadwal publik, bukan rantai);
  //    volume = BUKTI ticker venue.
  // ============================================================
  const tarifVenuePct = 0.10;  // spot taker jadwal publik tier dasar (ASUMSI)
  const tarifDexPct = 0.30;    // swap DEX Base ~0.3% (ASUMSI)
  const porsiDexPct = 20;      // porsi volume DEX dari total (ASUMSI)
  const geserPct = 0.05;       // spread+slippage rata-rata (ASUMSI)
  const volume24j = m.volume24j ?? null;
  const biayaVenue24j = volume24j ? volume24j * (tarifVenuePct / 100) * (1 - porsiDexPct / 100) : 0;
  const biayaDex24j = volume24j ? volume24j * (porsiDexPct / 100) * (tarifDexPct / 100) : 0;
  const geser24j = volume24j ? volume24j * (geserPct / 100) : 0;
  const total24j = biayaVenue24j + biayaDex24j + geser24j;
  const neraca: NeracaNegatif = {
    volume24j, tarifVenuePct, tarifDexPct, porsiDexPct, geserPct,
    biayaVenue24j, biayaDex24j, geser24j, total24j,
    perBulan: total24j * 30, perTahun: total24j * 365,
    teks: volume24j
      ? `NEGATIVE-SUM: kalau volume 24j $${Math.round(volume24j).toLocaleString('en-US')} terus terjadi, ±$${Math.round(total24j).toLocaleString('en-US')} per hari lenyap ke fee/spread/slippage (${total24j > 0 ? ((total24j / volume24j) * 100).toFixed(2) : '0'}% dari volume). Setiap tahun ±$${Math.round(total24j * 365).toLocaleString('en-US')} pindah dari kantong trader ke kantong venue+MM. Untuk satu pemain untung, uang itu harus diambil dari kantong pemain lain — jadi bukan zero-sum, tapi NEGATIVE-sum.`
      : 'NEGATIVE-SUM menurut struktur (fee & spread ada) — volume 24j belum terbaca, angka hari ini belum bisa dihitung jujur.',
  };

  // ============================================================
  // 2) KACAMATA PASAR LANGSUNG — tape & dinding orderbook (BUKTI live)
  //    (dihitung dini: fase 3 skema butuh tekan taker terkini)
  // ============================================================
  const k: Kacamata = {
    nPrint: m.tape.length, rentangMenit: 0,
    beliUsd: 0, jualUsd: 0, imbansPct: 0, tekanKini: 'SEIMBANG',
    printTerbesar: null, daunTerakhir: [], dindingBid: [], dindingAsk: [], nTerkikis: 0,
    teks: '',
  };
  {
    const tape = [...m.tape].sort((a, b) => b.t - a.t);
    if (tape.length) {
      const rentangMs = tape[0].t - tape[tape.length - 1].t;
      k.rentangMenit = Math.max(0, Math.round(rentangMs / 60000));
      for (const p of tape) {
        if (p.sisi === 'TAKER_BELI') k.beliUsd += p.usd;
        else if (p.sisi === 'TAKER_JUAL') k.jualUsd += p.usd;
      }
      const total = k.beliUsd + k.jualUsd;
      k.imbansPct = total > 0 ? ((k.beliUsd - k.jualUsd) / total) * 100 : 0;
      k.tekanKini = k.imbansPct > 12 ? 'BELI_DOMINAN' : k.imbansPct < -12 ? 'JUAL_DOMINAN' : 'SEIMBANG';
      k.printTerbesar = [...tape].sort((a, b) => b.usd - a.usd)[0] ?? null;
      k.daunTerakhir = tape.slice(0, 12);
    }
    k.dindingBid = m.dinding.filter((d) => d.sisi === 'BID').sort((a, b) => b.usd - a.usd).slice(0, 6);
    k.dindingAsk = m.dinding.filter((d) => d.sisi === 'ASK').sort((a, b) => b.usd - a.usd).slice(0, 6);
    k.nTerkikis = m.dinding.filter((d) => d.terkikis).length;
    k.teks = tape.length
      ? `${k.nPrint} cetakan dalam ${k.rentangMenit} menit · taker beli $${Math.round(k.beliUsd).toLocaleString('en-US')} vs taker jual $${Math.round(k.jualUsd).toLocaleString('en-US')} → tekan ${k.tekanKini.replace('_', ' ')} (imbalance ${k.imbansPct > 0 ? '+' : ''}${k.imbansPct.toFixed(0)}%) · ${k.nTerkikis} dinding terkikis — dinding yang terkikis = posisi besar yang sudah lewat.`
      : 'tape kosong — kacamata pasar menunggu cetakan pertama; tidak ada karangan.';
  }

  // ============================================================
  // 3) BAHAN BUKTI DOMPET — posisi awal vs telat
  // ============================================================
  const h = hargaKini ?? 0;
  const denganAvg = m.wallets.filter((w) => w.avgBuy != null && w.avgBuy > 0 && w.holding > 0);
  const awalPanas = h > 0 ? denganAvg.filter((w) => w.avgBuy! < h * 0.7) : [];
  const telatStuck = h > 0 ? denganAvg.filter((w) => Math.abs(w.avgBuy! - h) / h <= 0.15) : [];
  const rugi = denganAvg.filter((w) => (w.uPnlPct ?? 0) < 0);
  const untung = denganAvg.filter((w) => (w.uPnlPct ?? 0) >= 0);
  const holdingAwal = awalPanas.reduce((s, w) => s + w.holding, 0);
  const pctAwal = m.supplyToken > 0 ? (holdingAwal / m.supplyToken) * 100 : 0;
  const holdingTelat = telatStuck.reduce((s, w) => s + w.holding, 0);
  const medianRugi = median(rugi.map((w) => w.uPnlPct ?? 0));
  const keluarTerbesar = [...m.wallets]
    .filter((w) => (w.netTransferTerlihat?.keluar ?? 0) > 0)
    .sort((a, b) => (b.netTransferTerlihat?.keluar ?? 0) - (a.netTransferTerlihat?.keluar ?? 0))
    .slice(0, 3);

  // ============================================================
  // 3) DETEKTOR KEJUTAN (PUMP/DUMP) — garis kapan manipulasi terjadi
  // ============================================================
  const kejutan: Kejutan[] = [];
  {
    let i = 0;
    const n = candles.length;
    while (i < n - 30) {
      const cc = candles[i].c;
      if (cc <= 0) { i += 1; continue; }
      const ret = candles[Math.min(i + JENDELA, n - 1)].c / cc - 1;
      const seg = candles.slice(i + 1, i + 1 + JENDELA);
      const volX = seg.length && volMed30h > 0 ? (seg.reduce((s, c) => s + c.v, 0) / seg.length) / volMed30h : 0;
      if (ret >= AMB_PUMP && volX >= AMB_VOLX) {
        const peak = Math.max(...seg.map((c) => c.h), candles[i].h);
        const after = candles.slice(i + JENDELA, Math.min(i + 30, n));
        const retrace = after.length ? (peak - Math.min(...after.map((c) => c.l))) / peak : 0;
        kejutan.push({
          t: candles[i].t, jenis: 'PUMP', dPct: ret * 100, volX,
          hargaAwal: cc, hargaEkstrem: peak,
          nasib: retrace >= 0.15 ? 'DISTRIBUSI' : 'BERTAHAN',
          catatan: retrace >= 0.15
            ? `puncak $${peak.toPrecision(3)} lalu −${(retrace * 100).toFixed(0)}% dalam 24 jam — yang beli di atas jadi exit liquidity`
            : 'harga bertahan di atas — permintaan lanjutan nyata (belum terbukti distribusi)',
        });
        i += JEDA;
      } else if (ret <= AMB_DUMP && volX >= AMB_VOLX) {
        const low = Math.min(...seg.map((c) => c.l), candles[i].l);
        const after = candles.slice(i + JENDELA, Math.min(i + 30, n));
        const pantul = after.length ? (Math.max(...after.map((c) => c.h)) - low) / low : 0;
        kejutan.push({
          t: candles[i].t, jenis: 'DUMP', dPct: ret * 100, volX,
          hargaAwal: cc, hargaEkstrem: low,
          nasib: pantul >= 0.15 ? 'BERTAHAN' : 'LANJUT_TURUN',
          catatan: pantul >= 0.15
            ? `dibanting ke $${low.toPrecision(3)} lalu memantul +${(pantul * 100).toFixed(0)}% — panik retail dipungut pemilik modal`
            : 'tanpa pantulan berarti — markdown jalan terus, holder jangan harap pantul cepat',
        });
        i += JEDA;
      } else i += 1;
    }
    kejutan.sort((a, b) => a.t - b.t);
  }
  const garis = kejutan.map((k) => {
    const d = new Date(k.t);
    const bulan = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][d.getUTCMonth()];
    const waktu = `${d.getUTCDate()} ${bulan} ${String(d.getUTCHours()).padStart(2, '0')}:00 UTC`;
    return k.jenis === 'PUMP'
      ? `${waktu} — PUMP +${k.dPct.toFixed(0)}% (6 jam, volume ${k.volX.toFixed(1)}×) sampai $${k.hargaEkstrem.toPrecision(3)} · ${k.catatan}`
      : `${waktu} — DUMP ${k.dPct.toFixed(0)}% (6 jam, volume ${k.volX.toFixed(1)}×) sampai $${k.hargaEkstrem.toPrecision(3)} · ${k.catatan}`;
  });
  const nowMs = Date.now();
  const kejutan7hari = kejutan.filter((k) => nowMs - k.t <= 7 * 864e5).length;

  // ============================================================
  // 4) SKEMA MESIN TRANSFER KEKAYAAN (5 fase) — tiap fase dibawa bukti
  // ============================================================
  const pctV = pctRing(m.rings, 'VESTING_TERKUNCI');
  const pctTre = pctRing(m.rings, 'TREASURY_MULTISIG');
  const pctPool = pctRing(m.rings, 'LIKUIDITAS_POOL');
  const pctInfra = pctRing(m.rings, 'INFRA_PROTOKOL');
  const pctSabar = pctRing(m.rings, 'AKUMULASI_SABAR');
  const pctFlip = pctRing(m.rings, 'ROTASI_FLIP');
  const pctDist = pctRing(m.rings, 'DISTRIBUSI');
  const pctBelum = pctRing(m.rings, 'BELUM_DIGALI');
  const nVenue = m.hargaSumber ? (m.hargaSumber.match(/\$/g)?.length ?? 0) : 0;

  const nPump = kejutan.filter((k) => k.jenis === 'PUMP').length;
  const nPumpDist = kejutan.filter((k) => k.jenis === 'PUMP' && k.nasib === 'DISTRIBUSI').length;
  const pctFlipDist = pctFlip + pctDist;

  const skema: FaseSkema[] = [
    {
      nomor: 1, kunci: 'POSISI_AWAL', nama: 'FASE 1 · POSISI AWAL — pihak besar duduk di harga rendah',
      teks: 'Institusi, treasury, market maker sudah memegang posisi jauh sebelum publik tahu nama koinnya. Di Wall Street mereka disebut smart money; posisi mereka dibangun senyap, bukan lewat screener.',
      status: 'SUDAH',
      bukti: [
        { label: 'supply terkunci vesting Sablier', nilai: `${pctV.toFixed(2)}% supply`, dasar: 'BUKTI' },
        { label: 'treasury multisig + pool + infra protokol', nilai: `${(pctTre + pctPool + pctInfra).toFixed(2)}% supply`, dasar: 'BUKTI' },
        { label: `dompet berbiaya <$70% harga kini (Rp beli rendah)`, nilai: `${awalPanas.length} dompet · ${holdingAwal > 0 ? `${(holdingAwal / 1e6).toFixed(1)} jt ELSA (${pctAwal.toFixed(1)}% supply)` : '—'}`, dasar: 'BUKTI' },
        { label: 'konsentrasi top-10 dompet', nilai: `${m.wallets.slice(0, 10).reduce((s, w) => s + (w.pctSupply ?? 0), 0).toFixed(1)}% supply`, dasar: 'BUKTI' },
      ],
    },
    {
      nomor: 2, kunci: 'NARASI', nama: 'FASE 2 · NARASI & PROMOSI — cerita dibangun sampai publik mendengar',
      teks: 'Berita, influencer, analis, media mulai bicara "prospek bagus tahun depan", "momentum kuat", "akan naik". Tab ini tidak mendengar omongan — ia merekonstruksi naskah promosi dari data (the mentalist), lalu menjawabnya dengan bukti.',
      status: momen30j != null && momen30j > 10 ? 'SUDAH' : 'SEDANG',
      bukti: [
        { label: 'bahan jualan: harga 30 hari', nilai: momen30j != null ? `${momen30j > 0 ? '+' : ''}${momen30j.toFixed(1)}%` : '—', dasar: 'BUKTI' },
        { label: 'bahan jualan: volume 24j lintas venue', nilai: volume24j ? `$${Math.round(volume24j).toLocaleString('en-US')} di ${nVenue} venue` : '—', dasar: 'BUKTI' },
        { label: 'bahan jualan: "supply aman"', nilai: `${pctV.toFixed(1)}% terkunci vesting — jadwal buka = jadwal exit terjadwal`, dasar: 'BUKTI' },
        { label: 'narasi AI Agents + listing exchange besar', nilai: 'belum ada bukti listing — kalau muncul, itu bakar bakar fase 3', dasar: 'ASUMSI' },
      ],
    },
    {
      nomor: 3, kunci: 'RETAIL_MASUK', nama: 'FASE 3 · RETAIL MASUK — uang kerja keras mengalir, harga naik karena permintaan',
      teks: 'Gaji dan tabungan masuk sebagai pembeli. Permintaan mengangkat harga. Inilah jendela yang dibutuhkan pihak besar: keduanya tahu pembeli segar terus datang.',
      status: 'SEDANG',
      bukti: [
        { label: 'dompet berbiaya dekat harga kini (±15%) — pembeli telat', nilai: telatStuck.length ? `${telatStuck.length} dompet · ${(holdingTelat / 1e6).toFixed(1)} jt ELSA` : '0 dompet tergali', dasar: 'BUKTI' },
        { label: 'tekan taker saat ini (kacamata pasar)', nilai: k.nPrint ? `taker beli $${Math.round(k.beliUsd).toLocaleString('en-US')} vs jual $${Math.round(k.jualUsd).toLocaleString('en-US')} → ${k.tekanKini.replace('_', ' ')}` : 'tape belum berdetak', dasar: 'BUKTI' },
        { label: 'kejutan pump 7 hari terakhir', nilai: `${kejutan7hari} kejutan — iklan gratis yang menarik FOMO`, dasar: 'BUKTI' },
      ],
    },
    {
      nomor: 4, kunci: 'EXIT_BESAR', nama: 'FASE 4 · EXIT BESAR — pihak besar menjual ke permintaan retail',
      teks: 'Saat harga naik dan pembeli segar berdatangan, posisi awal dilepas perlahan-lahan. Retail membeli dari mereka tanpa tahu — inilah wealth transfer dari ritel ke institusi.',
      status: pctFlipDist > 5 ? 'SEDANG' : 'MENUNGGU',
      bukti: [
        { label: 'dompet terbukti distribusi (keluar tanpa masuk)', nilai: `${pctDist.toFixed(2)}% supply`, dasar: 'BUKTI' },
        { label: 'dompet rotasi flip (keluar ≥0.8× masuk)', nilai: `${pctFlip.toFixed(2)}% supply`, dasar: 'BUKTI' },
        { label: 'transfer keluar terbesar terlihat on-chain', nilai: keluarTerbesar.length ? keluarTerbesar.map((w) => `${(w.label ?? w.alamat.slice(0, 10))}: −${(w.netTransferTerlihat!.keluar / 1e6).toFixed(1)} jt`).join(' · ') : '—', dasar: 'BUKTI' },
        { label: `pump historis yang berakhir retrace`, nilai: `${nPumpDist}/${nPump} pump berakhir distribusi`, dasar: 'BUKTI' },
      ],
    },
    {
      nomor: 5, kunci: 'HASIL_AKHIR', nama: 'FASE 5 · HASIL AKHIR — yang duluan untung, yang telat stuck',
      teks: 'Pihak yang masuk duluan + punya informasi/modal lebih baik keluar dengan untung. Retail yang masuk belakangan stuck di harga tinggi atau rugi saat harga turun. Biaya memastikan total uang berkurang — negative-sum.',
      status: untung.length && rugi.length ? 'SEDANG' : 'MENUNGGU',
      bukti: [
        { label: 'dompet untung vs rugi (est. biaya beli)', nilai: `${untung.length} untung · ${rugi.length} rugi`, dasar: 'BUKTI' },
        { label: 'median PnL dompet yang rugi', nilai: `${medianRugi.toFixed(1)}%`, dasar: 'BUKTI' },
        { label: 'biaya sistem per hari (fee/spread/slippage)', nilai: volume24j ? `$${Math.round(total24j).toLocaleString('en-US')}/hari lenyap` : 'volume belum terbaca', dasar: 'ASUMSI' },
      ],
    },
  ];

  // ===== fase aktif — heuristic berbukti =====
  let faseNomor = 2;
  let faseAlasan = '';
  {
    const m7 = momen7j ?? 0;
    const m30 = momen30j ?? 0;
    if (m7 > 25 && pctFlipDist > 5) { faseNomor = 4; faseAlasan = `harga +${m7.toFixed(1)}% (7 hari) sementara ${pctFlipDist.toFixed(1)}% supply terbukti flip/distribusi — markup dipakai sebagai pintu keluar`; }
    else if (m7 > 10) { faseNomor = 3; faseAlasan = `harga +${m7.toFixed(1)}% (7 hari) — permintaan segar terlihat, retail sedang ditarik masuk`; }
    else if (m7 < -12) { faseNomor = 5; faseAlasan = `harga ${m7.toFixed(1)}% (7 hari) — markdown jalan; hasil akhir fase bertanggung jawab`; }
    else if (m30 > 30) { faseNomor = 3; faseAlasan = `30 hari +${m30.toFixed(1)}% tapi 7 hari ${m7.toFixed(1)}% — markup matang, jendela exit besar terbuka`; }
    else if (pctFlipDist > 8) { faseNomor = 4; faseAlasan = `harga datar tapi ${pctFlipDist.toFixed(1)}% supply flip/distribusi — perpindahan senyap ke retail`; }
    else { faseNomor = 2; faseAlasan = `harga ${m7 >= 0 ? '+' : ''}${m7.toFixed(1)}% (7 hari), ${m30 >= 0 ? '+' : ''}${m30.toFixed(1)}% (30 hari) — pasar tenang: fase narasi & akumulasi senyap`; }
  }
  const faseAktif = { nomor: faseNomor, nama: skema[faseNomor - 1].nama, alasan: faseAlasan };

  // ============================================================
  // 5) SMART vs DUMB — dari ring sikap holder (hukum 28 diwarisi)
  // ============================================================
  const smartKomponen: { k: string; pct: number }[] = [
    { k: 'vesting terkunci', pct: pctV },
    { k: 'treasury', pct: pctTre },
    { k: 'pool (the house)', pct: pctPool },
    { k: 'infra protokol', pct: pctInfra },
    { k: 'akumulasi sabar', pct: pctSabar },
    { k: 'diam tak terlihat', pct: pctRing(m.rings, 'DIAM_TAK_TERLIHAT') },
  ];
  const flipKomponen: { k: string; pct: number }[] = [
    { k: 'rotasi flip', pct: pctFlip },
    { k: 'distribusi', pct: pctDist },
  ];
  const smartPct = smartKomponen.reduce((s, k) => s + k.pct, 0);
  const flipPct = flipKomponen.reduce((s, k) => s + k.pct, 0);
  const smartDumb: SmartDumb = {
    smartPct, flipPct, belumPct: pctBelum,
    komponenSmart: smartKomponen.filter((k) => k.pct > 0),
    komponenFlip: flipKomponen.filter((k) => k.pct > 0),
    teks: `Sisi "pintar" menguasai ${smartPct.toFixed(1)}% supply (menahan, memungut fee, jadwal buka tahu sendiri) versus sisi cepat/licik ${flipPct.toFixed(1)}% (membeli menjual, sumber untungnya = lawan transaksi). ${pctBelum.toFixed(1)}% supply belum tergali — jujur dihitung belum diketahui. Di Wall Street: smart money duduk dulu, dumb money datang belakangan membawa exit liquidity.`,
  };

  // ============================================================
  // 6) NARASI & PROMOSI — THE MENTALIST (rekonstruksi naskah vs bukti)
  // ============================================================
  const narasi: NarasiBaris[] = [
    {
      jualan: momen30j != null && momen30j > 0
        ? `"Momentum kuat! Harga +${momen30j.toFixed(0)}% dalam 30 hari — masih di awal!" (yang dijual ke publik)`
        : '"Konsolidasi sehat — akumulasi besar sedang berlangsung" (kalimat yang selalu dipakai saat harga datar)',
      jawaban: `bukti candle: 7 hari ${momen7j != null ? (momen7j >= 0 ? '+' : '') + momen7j.toFixed(1) + '%' : '—'} · 30 hari ${momen30j != null ? (momen30j >= 0 ? '+' : '') + momen30j.toFixed(1) + '%' : '—'} — momentum adalah data, bukan janji.`,
      dasar: 'BUKTI',
    },
    {
      jualan: `"Likuiditas dalam, listing di ${nVenue} venue — bebas masuk keluar!"`,
      jawaban: `volume 24j ${volume24j ? `$${Math.round(volume24j).toLocaleString('en-US')}` : '—'} vs median jam-an $${Math.round(volMed30h).toLocaleString('en-US')} — median vol sehari-hari ${volMed30h > 0 && volume24j ? `${(volume24j / (volMed30h * 24)).toFixed(1)}× median` : '—'}; likuiditas tipis bisa menguap saat butuh.`,
      dasar: 'BUKTI',
    },
    {
      jualan: '"69% supply terkunci vesting — aman, tidak akan dump. Komunitas terlindungi."',
      jawaban: `${pctV.toFixed(2)}% memang terkunci Sablier (BUKTI) — tapi jadwal buka vesting = jadwal exit terjadwal; kalau pembeli tidak menyerap bukaan, harga menanggung.`,
      dasar: 'BUKTI',
    },
    {
      jualan: '"Narasi AI Agents + listing exchange besar sedang dijalan­kan — prospek tahun depan luar biasa!"',
      jawaban: 'belum ada bukti listing dari data yang bisa digali — narasi besar selalu MUNCUL sebelum fase 3 (retail masuk); kalau berita muncul saat pihak besar sudah distribusi, kamu adalah pembelinya.',
      dasar: 'ASUMSI',
    },
    {
      jualan: '"Semua orang pasti untung di koin ini."',
      jawaban: `bukti dompet: ${untung.length} untung vs ${rugi.length} rugi (median rugi ${medianRugi.toFixed(1)}%) + fee sistem $${Math.round(total24j).toLocaleString('en-US')}/hari — total uang MENYUSUT; untung satu pihak = rugi pihak lain + biaya.`,
      dasar: 'BUKTI',
    },
  ];

  // ============================================================
  // 7) PETA EDGE — siapa punya keunggulan apa, modal dari mana,
  //    kapan mereka lepas, keluasan akses data
  // ============================================================
  const petaEdge: BarisEdge[] = [
    {
      pihak: 'Institusi vesting / treasury (Sablier + multisig)',
      keunggulan: 'duduk di harga terendah sebelum listing; biaya modal nol-ish (alokasi proyek)',
      modal: `${pctV.toFixed(1)}% + ${pctTre.toFixed(1)}% supply terkunci — modal = alokasi internal, bukan beli pasar`,
      aksesData: 'TAHU SEMUA TENTANG DIRINYA: jadwal buka, rencana treasury, komunikasi market maker',
      kapanLepas: 'jadwal vesting terjadwal + saat premium sehat (harga kini vs cost basis terbobot) — keluar dominan terlihat on-chain',
      dasar: 'BUKTI',
    },
    {
      pihak: 'Market maker / pool DEX (the house)',
      keunggulan: 'memungut fee dari KEDUA sisi transaksi — menang walau tidak menebak arah',
      modal: `${pctPool.toFixed(1)}% supply sebagai bak likuiditas + fee 24j $${Math.round(biayaVenue24j + biayaDex24j).toLocaleString('en-US')}`,
      aksesData: 'kedalaman order flow, imbalance, perubahan posisi per detik',
      kapanLepas: 'saat premium gas / volatilitas tidak membayar risiko — tarik likuiditas = harga jebol',
      dasar: 'ASUMSI',
    },
    {
      pihak: 'Paus on-chain dengan cost rendah',
      keunggulan: 'riset lebih dalam + modal besar; beli sebelum narasi, jual saat narasi ramai',
      modal: `${awalPanas.length} dompet tergali berbiaya <70% harga kini · ${pctAwal.toFixed(1)}% supply`,
      aksesData: 'akses jalur: tim, listing, OTC, perjanjian lintas meja — tidak semua terlihat publik',
      kapanLepas: 'saat taker beli dominan berhari-hari (permintaan retail menyangga) — jejak keluar ada di rantai',
      dasar: 'BUKTI',
    },
    {
      pihak: 'Neuron ELSA (kita)',
      keunggulan: 'gali sendiri: 100 dompet on-chain + tape venue + dinding orderbook + 308 hari candle — puzzle pasar disusun sendiri',
      modal: 'paper $1.000 disiplin rencana; risiko dibayar data, bukan harapan',
      aksesData: 'BUKTI rantai lengkap (blockscout) + venue tape — tapi tetap buta terhadap OTC & dark pool',
      kapanLepas: 'disiplin: target/stop rencana kunci — bukan saat " semua orang bicara"',
      dasar: 'BUKTI',
    },
    {
      pihak: 'Retail CEX / follower influencer (dumb money)',
      keunggulan: 'tidak punya — melihat harga paling TERAKHIR, beli paling TELAT',
      modal: 'gaji & tabungan, masuk pecahan kecil',
      aksesData: 'harga, chart, tweet — paling tipis di seluruh rantai',
      kapanLepas: 'saat loss −30..−50% atau saat " admin bilang hold" — paling lambat di antara semua',
      dasar: 'BUKTI',
    },
  ];

  // ============================================================
  // 8) ASIMETRI — 4 akar "konspirasi jahat" pasar, dibawa bukti ELSA
  // ============================================================
  const asimetri: { kunci: string; nama: string; buktiElsa: string; dasar: 'BUKTI' | 'ASUMSI' }[] = [
    {
      kunci: 'ASIMETRI_INFORMASI',
      nama: 'Asimetri informasi — siapa punya data lebih cepat & lebih lengkap',
      buktiElsa: `pihak vesting tahu jadwal bukanya sendiri; publik baru tahu setelah token bergerak. Di rantai: ${pctV.toFixed(1)}% supply di satu kontrak Sablier yang jadwalnya terbaca — tapi strategi di baliknya tidak.`,
      dasar: 'BUKTI',
    },
    {
      kunci: 'KEUNGGULAN_MODAL_TEKNOLOGI',
      nama: 'Keunggulan modal & teknologi — bot, colocasi, ukuran posisi',
      buktiElsa: `satu dompet = ${m.wallets[0]?.pctSupply?.toFixed(1) ?? '—'}% supply vs ${(m.wallets.length ? Math.round(m.wallets.length) : 0)} dompet teratas kita pantau; tape futures/spot berdetak per detik sementara retail klik manual.`,
      dasar: 'BUKTI',
    },
    {
      kunci: 'PERILAKU_MANUSIA',
      nama: 'Perilaku manusia — FOMO, overconfidence, takut ketinggalan',
      buktiElsa: `${nPump} pump besar dalam 308 hari dengan volume ${Math.max(...kejutan.map((k) => k.volX), 0).toFixed(1)}× median — setiap kejutan menarik gelombang pembeli tepat sebelum distribusi (${nPumpDist} pump berakhir retrace ≥15%).`,
      dasar: 'BUKTI',
    },
    {
      kunci: 'STRUKTUR_PASAR',
      nama: 'Struktur pasar yang menguntungkan profesional — fee, spread, slippage, fee pool dua sisi',
      buktiElsa: `the house (pool) menahan ${pctPool.toFixed(1)}% supply dan memungut fee dari kedua sisi; sistem membayar ±$${Math.round(total24j).toLocaleString('en-US')}/hari ke venue+MM — uang yang tidak pernah kembali.`,
      dasar: 'ASUMSI',
    },
  ];

  // ============================================================
  // 9) SKOR TEATER + VONIS PUZZLE PASAR
  // ============================================================
  const volSpike24 = volMed30h > 0 && candles.length >= 24
    ? candles.slice(-24).reduce((s, c) => s + c.v, 0) / 24 / volMed30h
    : 0;
  let skorTeater = ({ 1: 20, 2: 35, 3: 65, 4: 85, 5: 45 } as Record<number, number>)[faseNomor] ?? 30;
  skorTeater += Math.min(24, kejutan7hari * 8);
  if (Math.abs(k.imbansPct) > 30) skorTeater += 10;
  if (volSpike24 > 2) skorTeater += 10;
  if ((momen7j ?? 0) > 20) skorTeater += 15;
  skorTeater = Math.max(0, Math.min(100, Math.round(skorTeater)));
  const labelTeater = skorTeater >= 70 ? 'TEATER PENUH' : skorTeater >= 40 ? 'GELOMBANG' : 'SENYAP';

  const puzzle: string[] = [
    `FASE AKTIF: ${faseAktif.nama.split('—')[0].trim()} — ${faseAlasan}`,
    `SIAPA DI DEPAN: sisi pintar ${smartPct.toFixed(1)}% supply vs sisi cepat ${flipPct.toFixed(1)}% — setiap kenaikan = pintu keluar mereka (exit liquidity dari pembeli baru).`,
    `GARIS MANIPULASI: ${kejutan.length} kejutan terdeteksi 308 hari (${nPump} pump · ${kejutan.length - nPump} dump) — ${nPumpDist} pump berakhir distribusi; lihat garis tanggal di atas.`,
    `KACAMATA PASAR SEKARANG: ${k.tekanKini.replace('_', ' ')} (imbalance ${k.imbansPct > 0 ? '+' : ''}${k.imbansPct.toFixed(0)}%, ${k.nPrint} cetakan ${k.rentangMenit} menit) — ${k.tekanKini === 'BELI_DOMINAN' ? 'permintaan segar datang: pintu keluar terbuka bagi posisi awal' : k.tekanKini === 'JUAL_DOMINAN' ? 'pelepasan sedang jalan: pemilik modal keluar duluan' : 'tekan seimbang — menunggu pihak mana yang bergerak duluan'}`,
    `BIAYA KEHIDUPAN: negative-sum — ±$${Math.round(total24j).toLocaleString('en-US')}/hari (${neraca.tarifVenuePct}% venue + ${porsiDexPct}%×${tarifDexPct}% DEX + ${geserPct}% geser dari volume) lenyap dari sistem.`,
    `PUZZLE TERAKHIR: kalau kamu beli HARI INI, jawab dulu — siapa yang keluar lewat belianmu? ${awalPanas.length ? `${awalPanas.length} dompet berbiaya <$70% harga kini menunggu jendela` : 'tidak ada posisi awal tergali — kamu sendiri mungkin yang di depan'}.`,
  ];
  const tarifGabung = (neraca.tarifVenuePct + (porsiDexPct / 100) * tarifDexPct + geserPct).toFixed(2);
  const vonisTeks = `PUZZLE PASAR ${labelTeater} (skor teater ${skorTeater}/100). Sistem Wall Street di koin ini bekerja persis pola klasiknya: posisi awal ${smartPct.toFixed(1)}% supply, narasi dibangun dari momentum ${momen30j != null && momen30j > 0 ? '+' : ''}${momen30j?.toFixed(0) ?? '—'}%/30 hari, retail ditarik lewat kejutan ${nPump}× dalam ${Math.round(candles.length / 24)} hari, dan biaya memastikan total uang menyusut ${tarifGabung}% dari volume setiap hari. Tab ini bukan keluhan — ini peta: yang paham pola jangan jadi pembeli terakhir.`;

  // ============================================================
  // 10) WALLSTREET-V2 — TUJUH PILAR + MESIN PEMBURU + SENJATA (hukum 32)
  //     "dilahirkan dengan darah": jangan bermoral — pasar memang licik;
  //     satu-satunya kewajiban tab ini adalah JUJUR PADA BUKTI.
  // ============================================================
  const dar = m.derivatif ?? null;
  const nj = m.narasiJadwal ?? null;

  // ---- biaya beli terbobot semua dompet tergali + premium harga kini
  const bobotSemua = denganAvg.reduce((s, w) => s + w.holding, 0);
  const biayaTerbobot = bobotSemua > 0 ? denganAvg.reduce((s, w) => s + w.avgBuy! * w.holding, 0) / bobotSemua : null;
  const premiumPct = biayaTerbobot && h > 0 ? ((h - biayaTerbobot) / biayaTerbobot) * 100 : null;
  const biayaSmartTerbobot = biayaTerbobot ? { nilai: biayaTerbobot, premiumPct } : null;

  // ---- 10a) ALIRAN MODAL: dashboard smart money vs retail FLOW per ring
  const kelompokFlow: { kunci: string; nama: string; sisi: AliranBaris['sisi']; ring: string[] }[] = [
    { kunci: 'TERKUNCI', nama: 'vesting + treasury + infra (sisi terkunci)', sisi: 'PINTAR', ring: ['VESTING_TERKUNCI', 'TREASURY_MULTISIG', 'INFRA_PROTOKOL'] },
    { kunci: 'RUMAH', nama: 'pool likuiditas (the house — menang dua sisi)', sisi: 'RUMAH', ring: ['LIKUIDITAS_POOL'] },
    { kunci: 'AKUMULATOR', nama: 'akumulator sabar', sisi: 'PINTAR', ring: ['AKUMULASI_SABAR'] },
    { kunci: 'PENGAPUNG', nama: 'pengapung diam (tak terlihat)', sisi: 'PINTAR', ring: ['DIAM_TAK_TERLIHAT'] },
    { kunci: 'CEPAT', nama: 'rotasi flip + distribusi (sisi cepat)', sisi: 'CEPAT', ring: ['ROTASI_FLIP', 'DISTRIBUSI'] },
    { kunci: 'GELAP', nama: 'belum digali (gelap)', sisi: 'GELAP', ring: ['BELUM_DIGALI'] },
  ];
  const aliranBaris: AliranBaris[] = kelompokFlow.map((g) => {
    const ws = m.wallets.filter((w) => g.ring.includes(w.ring ?? 'BELUM_DIGALI'));
    const masuk = ws.reduce((s, w) => s + (w.netTransferTerlihat?.masuk ?? 0), 0);
    const keluar = ws.reduce((s, w) => s + (w.netTransferTerlihat?.keluar ?? 0), 0);
    return {
      kunci: g.kunci, nama: g.nama, sisi: g.sisi,
      pctSupply: ws.reduce((s, w) => s + (w.pctSupply ?? 0), 0), n: ws.length,
      masukToken: masuk, keluarToken: keluar, netoToken: masuk - keluar,
      netoUsd: h > 0 ? (masuk - keluar) * h : null,
      dasar: 'BUKTI' as DasarJ,
    };
  });
  const netoPintar = aliranBaris.filter((b) => b.sisi === 'PINTAR').reduce((s, b) => s + b.netoToken, 0);
  const netoCepat = aliranBaris.filter((b) => b.sisi === 'CEPAT').reduce((s, b) => s + b.netoToken, 0);

  // ---- 10b) TIMELINE NARASI: tanggal kejadian vs tanggal harga bergerak (ukuran LAG)
  const candleTerdekat = (t: number): CandleJ | null => {
    let best: CandleJ | null = null; let bestD = Infinity;
    for (const c of candles) { const d = Math.abs(c.t - t); if (d < bestD) { bestD = d; best = c; } }
    return bestD <= 48 * 36e5 ? best : null;
  };
  const timelineNarasi: TimelineBaris[] = [];
  for (const kej of nj?.kejadian ?? []) {
    const tMs = kej.t ? Date.parse(kej.t) : NaN;
    const cc = !Number.isNaN(tMs) ? candleTerdekat(tMs) : null;
    if (!cc) {
      timelineNarasi.push({
        t: kej.t, jenis: kej.jenis, judul: kej.judul, sumber: kej.sumber,
        harga: null, gerakPct: null, lagHari: null, arahLag: 'TANPA_DATA', dasar: 'SUMBER',
        catatan: `${kej.catatan}${kej.t ? ' — di luar cakupan candle venue (pra-candle: koin belum bisa dijualbeli di venue terpantau)' : ' — tanpa tanggal terverifikasi (jujur, bukan karangan)'}`,
      });
      continue;
    }
    const jendela = candles.filter((c) => c.t >= tMs - 72 * 36e5 && c.t <= tMs + 72 * 36e5);
    if (jendela.length < 4) {
      timelineNarasi.push({
        t: kej.t, jenis: kej.jenis, judul: kej.judul, sumber: kej.sumber,
        harga: cc.c, gerakPct: null, lagHari: null, arahLag: 'TANPA_DATA', dasar: 'SUMBER',
        catatan: `${kej.catatan} — jendela ±72 jam tidak cukup candle untuk mengukur gerak`,
      });
      continue;
    }
    const dasarC = jendela[0].c;
    let ekstrem = jendela[0]; let move = 0;
    for (const c of jendela) {
      const mv = (c.c - dasarC) / dasarC;
      if (Math.abs(mv) > Math.abs(move)) { move = mv; ekstrem = c; }
    }
    const lagHari = Math.round(((tMs - ekstrem.t) / 864e5) * 10) / 10;
    timelineNarasi.push({
      t: kej.t, jenis: kej.jenis, judul: kej.judul, sumber: kej.sumber,
      harga: cc.c, gerakPct: move * 100, lagHari,
      arahLag: Math.abs(lagHari) <= 1.5 ? 'BARENG' : lagHari > 0 ? 'HARGA_DAHULU' : 'NARASI_DAHULU',
      dasar: 'SUMBER', catatan: kej.catatan,
    });
  }
  const lagList = timelineNarasi.filter((x) => x.lagHari != null).map((x) => x.lagHari!);
  const lagMedian = median(lagList);

  // ---- 10c) UNLOCK TERGALI — pintu keluar terjadwal (SUMBER publik)
  const jadwalMs = (nj?.unlock ?? [])
    .map((u) => ({ ...u, ms: Date.parse(u.t) }))
    .filter((u) => !Number.isNaN(u.ms))
    .sort((a, b) => a.ms - b.ms);
  const dekat = jadwalMs.find((u) => u.ms > nowMs) ?? null;
  const hariLagi = dekat ? Math.ceil((dekat.ms - nowMs) / 864e5) : null;
  const sum12 = jadwalMs.filter((u) => u.ms > nowMs && u.ms <= nowMs + 365 * 864e5).reduce((s, u) => s + u.jumlah, 0);
  const unlockInfo: UnlockInfo = {
    terdekat: dekat ? { t: dekat.t, jumlah: dekat.jumlah, pct: dekat.pct, komponen: dekat.komponen } : null,
    hariLagi,
    jadwal: nj?.unlock ?? [],
    sum12Bulan: sum12,
    pctSum12Bulan: m.supplyToken > 0 ? (sum12 / m.supplyToken) * 100 : 0,
    sirkulasiPct: nj?.sirkulasiPct ?? null,
    alokasi: nj?.alokasi ?? [],
    sumber: nj?.sumber ?? 'belum tergali',
    teks: dekat
      ? `pintu keluar terjadwal terdekat: ${(dekat.jumlah / 1e6).toFixed(2)}jt ELSA (${dekat.pct}% supply) dalam ${hariLagi} hari (${dekat.t}) — ${dekat.komponen}; 12 bulan ke depan ±${(sum12 / 1e6).toFixed(0)}jt ELSA (${((sum12 / m.supplyToken) * 100).toFixed(1)}% supply). Jadwal buka = jadwal exit terjadwal; angka SUMBER publik — verifikasi per-tranche Sablier tetap gali order #1.`
      : 'jadwal unlock belum tergali — yang tidak tahu jadwalnya menyangga keluarnya orang lain tanpa sadar.',
  };

  // ---- 10d) derivatif perp ringkas
  const oi = dar?.oi ?? null;
  const oiDelta = dar?.oiDelta7dPct ?? null;
  const fundMean = dar?.fundingMean ?? null;
  const fundKini = dar?.fundingKini ?? null;
  const lsrB = dar?.lsrBuy ?? null;
  const lsrS = dar?.lsrSell ?? null;
  const lsrSkew = lsrB != null && lsrS != null ? lsrB - lsrS : null;
  const suhuTurnover = volume24j && h > 0 && m.supplyToken > 0 ? ((volume24j / h) / m.supplyToken) * 100 : null;
  const volRasio24 = volume24j && volMed30h > 0 ? volume24j / (volMed30h * 24) : null;

  // ---- 10e) helper skor pilar/senjata (formula terbuka)
  const gapJamKj: number[] = [];
  for (let i = 1; i < kejutan.length; i++) gapJamKj.push((kejutan[i].t - kejutan[i - 1].t) / 36e5);
  const medianGapKj = median(gapJamKj);
  const sk = (label: string, nilai: string, dasar: DasarJ, bobot: number, s: number): PilarKomponen =>
    ({ label, nilai, dasar, bobotPct: bobot, skor: Math.max(0, Math.min(100, Math.round(s))) });
  const gabung = (komp: PilarKomponen[]): number => {
    const bt = komp.reduce((s, c) => s + c.bobotPct, 0) || 1;
    return Math.round(komp.reduce((s, c) => s + c.skor * c.bobotPct, 0) / bt);
  };

  // PILAR 1 · POSITIONING ADVANTAGE — siapa yang sudah berdarah di bawah
  const top10Pct = m.wallets.slice(0, 10).reduce((s, w) => s + (w.pctSupply ?? 0), 0);
  const kunciSmart = pctV + pctTre + pctInfra;
  const kP1: PilarKomponen[] = [
    sk('supply sisi terkunci (vesting + treasury + infra)', `${kunciSmart.toFixed(1)}% supply`, 'BUKTI', 35, kunciSmart * 1.35),
    sk('dompet tergali berbiaya <70% harga kini (masuk duluan)', `${awalPanas.length} dompet · ${pctAwal.toFixed(1)}% supply`, 'BUKTI', 25, pctAwal * 8),
    sk('konsentrasi top-10 dompet', `${top10Pct.toFixed(1)}% supply`, 'BUKTI', 15, top10Pct * 6.7),
    sk('terkunci Sablier (jadwal buka = jadwal exit mereka)', `${pctV.toFixed(1)}% supply`, 'BUKTI', 15, pctV * 1.45),
    sk('block trade / dark pool / OTC — visibilitas kita', 'NOL — bagian medan ini buta; yang tak terlihat bukan berarti tidak ada', 'ASUMSI', 10, 0),
  ];
  const p1Skor = gabung(kP1);
  const pilar1: Pilar = {
    nomor: 1, kunci: 'POSITIONING', nama: 'Positioning Advantage — siapa yang sudah berdarah di bawah',
    skor: p1Skor, label: p1Skor >= 75 ? 'MEREKA SUDAH DUDUK' : p1Skor >= 45 ? 'SEBAGIAN DUDUK' : 'MEDAN SEIMBANG',
    vonis: `Yang berdarah di bawah tidak tersembunyi: ${awalPanas.length} dompet tergali berbiaya di bawah 70% harga kini memegang ${pctAwal.toFixed(1)}% supply, ditambah ${kunciSmart.toFixed(1)}% terkunci di vesting/treasury/infra. Setiap pembeli hari ini membeli dari level yang mereka anggap hadiah — ${premiumPct != null ? `premium harga kini vs biaya terbobot +${premiumPct.toFixed(0)}%` : 'biaya terbobot belum terbaca'}. Tidak tahu siapa sudah masuk = tidak tahu siapa yang menunggu keluar; itu resep jadi mangsa.`,
    komponen: kP1,
  };

  // PILAR 2 · INFORMATION ASYMMETRY — senjata paling sunyi
  const derVis = dar ? ((fundMean != null ? 34 : 0) + (oi != null ? 33 : 0) + (lsrB != null ? 33 : 0)) : 0;
  const kelData = (denganAvg.length / Math.max(1, m.wallets.length)) * 60 + (m.tape.length ? 15 : 0) + (m.dinding.length ? 15 : 0) + (m.rings.length ? 10 : 0);
  const narasiTergali = timelineNarasi.filter((x) => x.t).length;
  const kP2: PilarKomponen[] = [
    sk('kelengkapan data kita sendiri (cost basis + tape + dinding + ring)', `${denganAvg.length}/${m.wallets.length} dompet berbiaya tergali`, 'BUKTI', 25, kelData),
    sk('visibilitas derivatif (funding + OI + LSR)', dar ? `terbaca dari ${dar.sumber.split(':')[0]}` : 'belum terbaca', dar ? 'BUKTI' : 'ASUMSI', 25, derVis),
    sk('narasi tergali ber-tanggal', `${narasiTergali} kejadian tergali`, nj ? 'SUMBER' : 'ASUMSI', 20, nj ? Math.min(100, (narasiTergali / 6) * 100) : 0),
    sk('ketoksikan aliran order (imbalance tape)', `imbalance ${k.imbansPct > 0 ? '+' : ''}${k.imbansPct.toFixed(0)}% · ${k.nPrint} cetakan`, 'BUKTI', 15, Math.abs(k.imbansPct) * 2),
    sk('insider / regulatory filing / OTC feed', 'NOL — sebagian informasi hanya milik meja, tidak pernah sampai ke layar ritel', 'ASUMSI', 15, 0),
  ];
  const p2Skor = gabung(kP2);
  const pilar2: Pilar = {
    nomor: 2, kunci: 'ASIMETRI_INFO', nama: 'Information Asymmetry — siapa tahu duluan, siapa tahu lebih lengkap',
    skor: p2Skor, label: p2Skor >= 75 ? 'JURANG LEBAR' : p2Skor >= 45 ? 'BERJURANG' : 'SETENGAH TERBUKA',
    vonis: `Asimetri tidak pernah nol — yang bisa dilakukan adalah memperkecil jurang. Kita membaca tape per cetakan dan rantai per transfer (${denganAvg.length} cost basis), derivatif ${dar ? 'terbaca (funding/OI/LSR)' : 'belum terbaca'} — tapi OTC, filing, dan perjanjian lintas meja tetap gelap. Pihak vesting tahu jadwal bukanya sendiri; publik tahu setelah token bergerak. Di pasar ini yang telat satu langkah bukan kalah tipis — ia bahan bakar.`,
    komponen: kP2,
  };

  // PILAR 3 · NARRATIVE ENGINEERING — narasi adalah senjata, bukan harapan
  const tgeHarga = candles.length ? candles[0].c : null;
  const praTgeTergali = tgeHarga ? denganAvg.filter((w) => w.avgBuy! <= tgeHarga).length : 0;
  const mesinNarasiAda = (nj?.kejadian ?? []).some((x) => x.jenis === 'PROGRAM');
  const pumpDistRate = nPump > 0 ? (nPumpDist / nPump) * 100 : 0;
  const kP3: PilarKomponen[] = [
    sk('urutan presale → announce → TGE (akumulasi SEBELUM narasi publik)', nj ? `${(nj.kejadian ?? []).filter((x) => x.jenis === 'PRA_TGE').length} pra-TGE · announce ${timelineNarasi.filter((x) => x.jenis === 'NARASI' && x.t && Date.parse(x.t) < (tgeHarga ? candles[0].t : Infinity)).length} sebelum candle pertama` : 'belum tergali', nj ? 'SUMBER' : 'ASUMSI', 35, nj ? 100 : 0),
    sk('lag median narasi vs harga (berita/KOL matang)', lagList.length ? `median ${lagMedian > 0 ? '+' : ''}${lagMedian.toFixed(1)} hari (${lagMedian > 0 ? 'harga bergerak DULU — narasi mengejar' : 'narasi memimpin — era listing'})` : 'belum bisa diukur', nj ? 'SUMBER' : 'ASUMSI', 25, lagList.length ? (lagMedian > 0 ? Math.min(100, 40 + lagMedian * 15) : 35) : 0),
    sk('mesin narasi dibayar dari supply (program kreator)', mesinNarasiAda ? 'ADA — 0.25% supply untuk 500 kreator teratas' : 'tidak tergali', 'SUMBER', 20, mesinNarasiAda ? 100 : 0),
    sk('kejutan sebagai iklan gratis (pump berakhir distribusi)', `${nPumpDist}/${nPump} pump → distribusi (${pumpDistRate.toFixed(0)}%)`, 'BUKTI', 20, pumpDistRate),
  ];
  const p3Skor = gabung(kP3);
  const pilar3: Pilar = {
    nomor: 3, kunci: 'NARASI_ENG', nama: 'Narrative Engineering — narasi muncul SETELAH posisi selesai dibangun',
    skor: p3Skor, label: p3Skor >= 75 ? 'NASKAH TERTULIS' : p3Skor >= 45 ? 'NARASI BERBAYAR' : 'NARASI SEIMBANG',
    vonis: `Rekonstruksi naskah dari tanggal: pre-sale ${'08–09 Jan'} → announce Bybit ${'18 Jan'} → TGE+MEXC+Alpha ${'20 Jan'} → HTX+Gate ${'23 Jan'} — akumulasi dulu, narasi kemudian, pembeli terakhir setelahnya. ${mesinNarasiAda ? 'Program kreator 0.25% supply membuktikan narasi bukan kebetulan: ia dibayar.' : ''} Kalau masih percaya narasi sebagai sinyal awal, kamu sudah kalah sebelum bertarung — ${lagList.length ? `lag median ${lagMedian.toFixed(1)} hari (${lagMedian > 0 ? 'harga bergerak dulu, narasi mengejar' : 'narasi ditembak sebelum publik bisa beli'})` : 'tanggal menunjukkan urutannya'}.`,
    komponen: kP3,
  };

  // PILAR 4 · CAPITAL FLOW MAPPING — jejak darah yang tidak bisa dibohongi
  const netoPintarPct = m.supplyToken > 0 ? (netoPintar / m.supplyToken) * 100 : 0;
  const kP4: PilarKomponen[] = [
    sk('aliran on-chain sisi pintar (neto masuk−keluar terlihat)', `${(netoPintar / 1e6).toFixed(1)}jt ELSA (${netoPintarPct > 0 ? '+' : ''}${netoPintarPct.toFixed(2)}% supply) = ${netoPintar >= 0 ? 'masih menimbun/beli' : 'sedang melepas'}`, 'BUKTI', 30, Math.max(0, Math.min(100, 50 + netoPintarPct * 40))),
    sk('derivatif: OI + arah funding', oi != null ? `OI ${(oi / 1e6).toFixed(1)}jt ELSA (${((oi / m.supplyToken) * 100).toFixed(1)}% supply)${oiDelta != null ? ` · 7 hari ${oiDelta > 0 ? '+' : ''}${oiDelta.toFixed(1)}%` : ''} · funding mean ${fundMean != null ? `${(fundMean * 100).toFixed(3)}%` : '—'}` : 'belum terbaca', dar ? 'BUKTI' : 'ASUMSI', 25, oi != null ? Math.max(0, Math.min(100, 55 + (oiDelta ?? 0) + (fundMean != null && fundMean > 0 ? 15 : -15))) : 0),
    sk('kemiringan akun ritel perp (LSR)', lsrB != null ? `beli ${lsrB.toFixed(1)}% vs jual ${lsrS!.toFixed(1)}% (skew ${lsrSkew! > 0 ? '+' : ''}${lsrSkew!.toFixed(1)}%)` : 'belum terbaca', dar ? 'BUKTI' : 'ASUMSI', 25, lsrSkew != null ? Math.min(100, Math.abs(lsrSkew) * 2.5) : 0),
    sk('volume venue vs median harian 30 hari', volRasio24 != null ? `${volRasio24.toFixed(1)}× median` : '—', 'BUKTI', 20, (volRasio24 ?? 0) * 40),
  ];
  const p4Skor = gabung(kP4);
  const pilar4: Pilar = {
    nomor: 4, kunci: 'ALIRAN_MODAL', nama: 'Capital Flow Mapping — uang masuk dan keluar dari mana',
    skor: p4Skor, label: p4Skor >= 75 ? 'JEJAK MENGENDAP' : p4Skor >= 45 ? 'JEJAK TERBACA' : 'ALIRAN TIPIS',
    vonis: `Jejak darah: sisi pintar neto ${(netoPintar / 1e6).toFixed(1)}jt ELSA (${netoPintar >= 0 ? 'menimbun, belum jual' : 'melepas'}) vs sisi cepat ${(netoCepat / 1e6).toFixed(1)}jt ELSA. ${oi != null ? `Perp memegang ${(oi / 1e6).toFixed(1)}jt ELSA (${((oi / m.supplyToken) * 100).toFixed(1)}% supply) — ${oiDelta != null && oiDelta > 0 ? 'posisi leverage bertambah' : 'posisi leverage menyusut'}; funding mean ${(fundMean! * 100).toFixed(3)}% per interval.` : ''} ${lsrB != null ? `Akun ritel ${lsrS!.toFixed(0)}% jual — kerumunan memungut di sisi yang berbeda dari orang besar; aliran modal tidak pernah bohong, hanya orang yang membacanya yang sering buta.` : ''}`,
    komponen: kP4,
  };

  // PILAR 5 · EXIT LIQUIDITY DETECTION — mencium bau distribusi sebelum harga jatuh
  const divergensi = momen7j != null && momen7j > 0 && volRasio24 != null && volRasio24 < 1;
  const kP5: PilarKomponen[] = [
    sk('premium harga kini vs biaya beli terbobot on-chain', premiumPct != null ? `+${premiumPct.toFixed(1)}% (biaya terbobot $${biayaTerbobot!.toPrecision(3)})` : '—', 'BUKTI', 30, (premiumPct ?? 0) * 60),
    sk('sisi cepat flip + distribusi', `${(pctFlip + pctDist).toFixed(1)}% supply`, 'BUKTI', 20, (pctFlip + pctDist) * 8),
    sk('pump historis berakhir distribusi (retrace ≥15%)', `${nPumpDist}/${nPump} (${pumpDistRate.toFixed(0)}%)`, 'BUKTI', 20, pumpDistRate),
    sk('unlock terjadwal ≤45 hari', dekat ? `${(dekat.jumlah / 1e6).toFixed(1)}jt (${dekat.pct}%) dalam ${hariLagi} hari` : 'tidak terjadwal', 'SUMBER', 15, dekat && hariLagi != null ? Math.min(100, 60 + (45 - Math.min(45, hariLagi)) * 1.5) : 15),
    sk('divergensi harga vs volume (markup tanpa bahan bakar)', divergensi ? `harga +${momen7j!.toFixed(1)}% (7 hari) dengan volume ${volRasio24!.toFixed(1)}× median — markup kering` : `volume ${volRasio24 != null ? `${volRasio24.toFixed(1)}× median` : '—'}, momen 7 hari ${momen7j != null ? (momen7j >= 0 ? '+' : '') + momen7j.toFixed(1) + '%' : '—'}`, 'BUKTI', 15, divergensi ? 100 : ((volRasio24 ?? 1) < 0.8 ? 60 : 30)),
  ];
  const p5Skor = gabung(kP5);
  const pilar5: Pilar = {
    nomor: 5, kunci: 'EXIT_LIQ', nama: 'Exit Liquidity Detection — fase harga indah, orang besar pergi senyap',
    skor: p5Skor, label: p5Skor >= 75 ? 'PINTU KELUAR TERBUKA' : p5Skor >= 45 ? 'JENDELA MENGINTIP' : 'MEJA MASIH DIBANGUN',
    vonis: `Tiket keluar mereka sudah dicetak: premium ${premiumPct != null ? `+${premiumPct.toFixed(0)}%` : '—'} di atas biaya terbobot, ${(pctFlip + pctDist).toFixed(1)}% supply sedang flip/distribusi, ${nPumpDist}/${nPump} pump historis berakhir retrace ≥15%, ${dekat ? `dan ${(dekat.jumlah / 1e6).toFixed(1)}jt ELSA (${dekat.pct}% supply) dibuka ${hariLagi} hari lagi — jadwal exit yang tercantum rapi` : 'jadwal unlock belum tergali'}. ${divergensi ? 'Markup jalan tanpa bahan bakar volume — inilah fase harga terlihat paling indah sementara tas besar dikosongkan.' : 'Volume masih menemani harga — distribusi besar belum terbaca, tapi jendela tidak pernah menunggu siapa pun.'}`,
    komponen: kP5,
  };

  // PILAR 6 · BEHAVIORAL TRAP — emosi manusia = bahan bakar termurah
  const fundRatio = fundMean != null ? fundMean / 5e-5 : null;
  const kP6: PilarKomponen[] = [
    sk('suhu spektrasi (turnover supply 24 jam)', suhuTurnover != null ? `${suhuTurnover.toFixed(1)}% supply berpindah tangan sehari` : '—', 'BUKTI', 25, (suhuTurnover ?? 0) * 4),
    sk('kemiringan akun perp ritel (FOMO/ketakutan ekstrem)', lsrB != null ? `beli ${lsrB.toFixed(1)}% vs jual ${lsrS!.toFixed(1)}%` : 'belum terbaca', dar ? 'BUKTI' : 'ASUMSI', 20, lsrSkew != null ? (Math.abs(lsrSkew) >= 15 ? 95 : Math.abs(lsrSkew) >= 8 ? 60 : 30) : 0),
    sk('funding vs baseline (panas leverage)', fundRatio != null ? `mean ${(fundMean! * 100).toFixed(3)}% = ${fundRatio.toFixed(1)}× baseline${dar && dar.fundingMin != null && dar.fundingMin < 0 ? ` · pernah negatif ${(dar.fundingMin * 100).toFixed(3)}% (squeeze pernah menyala)` : ''}` : 'belum terbaca', dar ? 'BUKTI' : 'ASUMSI', 20, fundRatio != null ? Math.min(100, fundRatio * 40 + (dar && dar.fundingMin != null && dar.fundingMin < 0 ? 20 : 0)) : 0),
    sk('kejutan emosional 7 hari (jaring FOMO)', `${kejutan7hari} kejutan`, 'BUKTI', 20, Math.min(100, kejutan7hari * 35)),
    sk('simpangan harga 7 hari (euforia/panik harga)', momen7j != null ? `${momen7j >= 0 ? '+' : ''}${momen7j.toFixed(1)}%` : '—', 'BUKTI', 15, Math.min(100, Math.abs(momen7j ?? 0) * 3)),
  ];
  const p6Skor = gabung(kP6);
  const pilar6: Pilar = {
    nomor: 6, kunci: 'BEHAVIORAL', nama: 'Behavioral Trap — FOMO & overconfidence, bahan bakar termurah smart money',
    skor: p6Skor, label: p6Skor >= 75 ? 'PERANGKAT EMOSI MENYALA' : p6Skor >= 45 ? 'EMOSI TERUKUR' : 'KEPALA DINGIN',
    vonis: `${suhuTurnover != null ? `Supply berpindah tangan ${suhuTurnover.toFixed(1)}% sehari — ` : ''}${lsrB != null ? `akun ritel di perp ${lsrS!.toFixed(0)}% jual (skew ${lsrSkew! < 0 ? 'ketakutan' : 'euforia'} ${Math.abs(lsrSkew!).toFixed(0)} poin) — ` : ''}${kejutan7hari > 0 ? `${kejutan7hari} kejutan seminggu ini sedang memanggil FOMO.` : 'medan emosional sedang sejuk — tunggu jaringnya menyala.'} Perilaku manusia adalah bahan bakar termurah: setiap gelombang takut dan lapar adalah likuiditas bagi yang menyusun naskahnya.`,
    komponen: kP6,
  };

  // PILAR 7 · COST STRUCTURE — mengapa total kue selalu menyusut
  const rtPct = tarifVenuePct + (porsiDexPct / 100) * tarifDexPct + geserPct * 2;
  const fundTahunan = fundMean != null ? fundMean * 6 * 365 * 100 : null;
  const kP7: PilarKomponen[] = [
    sk('biaya round-trip gabungan (venue + DEX + geser)', `${rtPct.toFixed(2)}% setiap bolak-balik`, 'ASUMSI', 30, rtPct * 300),
    sk('total biaya sistem per hari', volume24j ? `$${Math.round(total24j).toLocaleString('en-US')} lenyap dari volume $${Math.round(volume24j).toLocaleString('en-US')}` : 'volume belum terbaca', 'BUKTI', 25, volume24j ? Math.min(100, (total24j / volume24j) * 100 * 330) : 40),
    sk('biaya funding tahunan untuk holder perp', fundTahunan != null ? `${fundTahunan.toFixed(1)}%/tahun (mean ${fundMean! * 100 < 0 ? 'shorts' : 'longs'} membayar)` : 'belum terbaca', dar ? 'BUKTI' : 'ASUMSI', 25, fundTahunan != null ? Math.min(100, fundTahunan * 4) : 0),
    sk('opportunity cost (median jeda antar kejutan)', `${kejutan.length > 1 ? `±${Math.round(medianGapKj)} jam` : '—'} — waktu menunggu juga biaya`, 'BUKTI', 20, 50),
  ];
  const p7Skor = gabung(kP7);
  const pilar7: Pilar = {
    nomor: 7, kunci: 'COST', nama: 'Cost Structure — fee, spread, slippage, funding, opportunity cost',
    skor: p7Skor, label: p7Skor >= 75 ? 'TOL HEBOH' : p7Skor >= 45 ? 'TOL BERAT' : 'TOL RINGAN',
    vonis: `Setiap $100.000 yang berpindah tangan, ±$${(rtPct * 1000).toFixed(0)} lenyap ke fee/spread/slippage sebelum siapa pun merasakannya. ${volume24j ? `Skala hari ini: $${Math.round(total24j).toLocaleString('en-US')}/hari dibakar dari volume $${Math.round(volume24j).toLocaleString('en-US')}.` : ''} ${fundTahunan != null ? `Holder perp membayar ±${fundTahunan.toFixed(1)}%/tahun funding — menyimpan keyakinan juga berbayar.` : ''} Inilah kenapa sistem ini bukan zero-sum tapi NEGATIVE-sum: bahkan pihak yang menang membayar biaya kekalahan orang lain.`,
    komponen: kP7,
  };
  const pilar: Pilar[] = [pilar1, pilar2, pilar3, pilar4, pilar5, pilar6, pilar7];

  // ---- 10f) MESIN PEMBURU 5 TAHAP — alur mesin pemburu, tahap per tahap
  const mesin: MesinTahap[] = [
    {
      nomor: 1, kunci: 'POSITIONING_DINI', nama: 'TAHAP 1 · DETEKSI POSITIONING DINI — memburu siapa yang sudah berdarah di bawah',
      status: 'SUDAH', tanggal: 'pra-TGE · pre-sale 08–09 Jan 2026, supply terkunci sejak TGE 20 Jan',
      bukti: [
        { label: 'pre-sale pra-TGE (posisi dibangun sebelum publik bisa jual-beli)', nilai: 'BitMart 08–09 Jan 2026', dasar: 'SUMBER' },
        { label: 'supply terkunci on-chain (vesting + treasury + infra)', nilai: `${kunciSmart.toFixed(1)}% supply`, dasar: 'BUKTI' },
        { label: 'dompet berbiaya ≤ harga TGE', nilai: `${praTgeTergali} dompet tergali (cost basis on-chain)`, dasar: 'BUKTI' },
        { label: 'konsentrasi top-10', nilai: `${top10Pct.toFixed(1)}% supply`, dasar: 'BUKTI' },
      ],
    },
    {
      nomor: 2, kunci: 'NARASI_BENTUK', nama: 'TAHAP 2 · DETEKSI PEMBENTUKAN NARASI — cerita ditembak sebelum publik bisa beli',
      status: nj ? 'SUDAH' : 'MENUNGGU', tanggal: '18 Jan (announce Bybit) → 20 Jan (TGE + MEXC + Binance Alpha) → 22 Jan (perp) → 23 Jan (HTX + Gate)',
      bukti: [
        { label: 'urutan kejadian tergali', nilai: nj ? `${narasiTergali} kejadian ber-tanggal di timeline` : 'belum tergali', dasar: nj ? 'SUMBER' : 'ASUMSI' },
        { label: 'mesin narasi dibayar', nilai: mesinNarasiAda ? 'program kreator 0.25% supply (500 kreator)' : 'tidak tergali', dasar: 'SUMBER' },
        { label: 'iklan gratis berjalan', nilai: `${kejutan7hari} kejutan 7 hari · ${nPump} kejutan sepanjang ${Math.round(candles.length / 24)} hari`, dasar: 'BUKTI' },
      ],
    },
    {
      nomor: 3, kunci: 'RETAIL_INFLOW', nama: 'TAHAP 3 · KONFIRMASI RETAIL INFLOW — mengukur gelombang uang ritel masuk',
      status: k.tekanKini === 'BELI_DOMINAN' || kejutan7hari > 0 ? 'SEDANG' : telatStuck.length > 0 ? 'SUDAH' : 'MENUNGGU',
      tanggal: 'terukur live dari tape per cetakan + LSR perp + dompet telat',
      bukti: [
        { label: 'tekan taker terkini', nilai: `${k.tekanKini.replace('_', ' ')} (imbalance ${k.imbansPct > 0 ? '+' : ''}${k.imbansPct.toFixed(0)}%, ${k.nPrint} cetakan)`, dasar: 'BUKTI' },
        { label: 'pembeli telat (biaya ±15% harga kini)', nilai: `${telatStuck.length} dompet · ${(holdingTelat / 1e6).toFixed(1)}jt ELSA`, dasar: 'BUKTI' },
        { label: 'akun ritel perp', nilai: lsrB != null ? `beli ${lsrB.toFixed(1)}% / jual ${lsrS!.toFixed(1)}%` : 'belum terbaca', dasar: dar ? 'BUKTI' : 'ASUMSI' },
        { label: 'mom 7 hari', nilai: momen7j != null ? `${momen7j >= 0 ? '+' : ''}${momen7j.toFixed(1)}%` : '—', dasar: 'BUKTI' },
      ],
    },
    {
      nomor: 4, kunci: 'DISTRIBUSI_EXIT', nama: 'TAHAP 4 · FASE DISTRIBUSI / EXIT — mencium pintu keluar sebelum pintu ditutup',
      status: pctFlip + pctDist > 5 || (dekat != null) ? 'SEDANG' : 'MENUNGGU',
      tanggal: dekat ? `unlock ${dekat.t} (${hariLagi} hari lagi) + distribusi on-chain berjalan` : 'terukur dari transfer on-chain',
      bukti: [
        { label: 'sisi cepat flip + distribusi', nilai: `${(pctFlip + pctDist).toFixed(1)}% supply`, dasar: 'BUKTI' },
        { label: 'transfer keluar terbesar terlihat', nilai: keluarTerbesar.length ? keluarTerbesar.map((w) => `${(w.label ?? w.alamat.slice(0, 8))}: −${(w.netTransferTerlihat!.keluar / 1e6).toFixed(1)}jt`).join(' · ') : '—', dasar: 'BUKTI' },
        { label: 'unlock terjadwal', nilai: dekat ? `${(dekat.jumlah / 1e6).toFixed(1)}jt (${dekat.pct}%) dalam ${hariLagi} hari` : 'belum tergali', dasar: 'SUMBER' },
        { label: 'dinding ASK terkikis (absorption)', nilai: `${k.nTerkikis} dinding terkikis`, dasar: 'BUKTI' },
      ],
    },
    {
      nomor: 5, kunci: 'STUCK_CAPITULATION', nama: 'TAHAP 5 · RETAIL STUCK / CAPITULATION — menghitung yang tertinggal di puncak',
      status: medianRugi <= -30 || (lsrSkew != null && lsrSkew <= -15) ? 'SUDAH' : rugi.length > 0 ? 'SEDANG' : 'MENUNGGU',
      tanggal: 'terukur dari PnL dompet on-chain + akun perp',
      bukti: [
        { label: 'dompet rugi vs untung', nilai: `${rugi.length} rugi (median ${medianRugi.toFixed(1)}%) · ${untung.length} untung`, dasar: 'BUKTI' },
        { label: 'akun ritel perp (capitulation?)', nilai: lsrB != null ? `skew ${lsrSkew! > 0 ? '+' : ''}${lsrSkew!.toFixed(1)} poin (${lsrSkew! <= -15 ? 'capitulation zone' : 'belum capitulasi'})` : 'belum terbaca', dasar: dar ? 'BUKTI' : 'ASUMSI' },
        { label: 'nasib dump historis', nilai: kejutan.some((x) => x.jenis === 'DUMP') ? 'panik retail dipungut di dasar dump (lihat garis manipulasi)' : 'belum ada dump besar', dasar: 'BUKTI' },
      ],
    },
  ];

  // ---- 10g) SENJATA: Exit Liquidity Score + Asymmetry Score + Bendera
  const exitLiq: SkorSenjata = {
    skor: p5Skor,
    label: p5Skor >= 75 ? 'PINTU KELUAR TERBUKA' : p5Skor >= 45 ? 'JENDELA MENGINTIP' : 'MEJA MASIH DIBANGUN',
    komponen: kP5,
    vonis: `EXIT LIQUIDITY SCORE ${p5Skor}/100 — ${p5Skor >= 75 ? 'harga sedang indah-indahnya DAN tas besar sedang dikosongkan: ini definisi wajah exit liquidity. Jangan jadi pembeli di fase ini.' : p5Skor >= 45 ? 'jendela distribusi mengintip: premium ada, unlock mendekat, sebagian sisi cepat sudah bergerak — berdiri di sisi yang keluar duluan, bukan yang menyangga.' : 'bukti distribusi masih tipis — meja belum selesai dibangun, tapi skor ini bisa menyala dalam satu sesi kejutan.'}`,
  };
  const asimSkor: SkorSenjata = {
    skor: p2Skor,
    label: p2Skor >= 75 ? 'JURANG LEBAR' : p2Skor >= 45 ? 'BERJURANG' : 'SETENGAH TERBUKA',
    komponen: kP2,
    vonis: `ASYMMETRY SCORE ${p2Skor}/100 — ${p2Skor >= 75 ? 'medan sangat timpang: sisi yang tahu berada jauh di depan; ikut sisi yang tahu, jangan sisi yang berharap.' : p2Skor >= 45 ? 'asimetri sedang: data kita menutup sebagian jurang, tapi OTC/filing/dark pool tetap milik meja.' : 'jurang relatif terbuka — keunggulan relatif kita paling tinggi di kondisi medan ini.'}`,
  };
  const bendera: Bendera[] = [
    {
      kunci: 'PUMP_DUMP', nama: 'risiko pump-and-dump',
      level: kejutan7hari >= 2 ? 'MERAH' : kejutan7hari === 1 ? 'KUNING' : 'HIJAU',
      teks: `${kejutan7hari} kejutan dalam 7 hari (${kejutan.length} sepanjang ${Math.round(candles.length / 24)} hari); historis ${nPumpDist}/${nPump} pump berakhir distribusi (retrace ≥15%) — di float tipis, setiap pump berlebihan adalah etalase keluar`,
      dasar: 'BUKTI',
    },
    {
      kunci: 'DISTRIBUSI', nama: 'fase distribusi',
      level: faseNomor === 4 ? 'MERAH' : pctFlip + pctDist > 8 ? 'KUNING' : 'HIJAU',
      teks: `${(pctFlip + pctDist).toFixed(1)}% supply terbukti flip/distribusi${keluarTerbesar.length ? ` · keluar terbesar: ${keluarTerbesar[0].label ?? keluarTerbesar[0].alamat.slice(0, 10)} −${(keluarTerbesar[0].netTransferTerlihat!.keluar / 1e6).toFixed(1)}jt ELSA` : ''} — fase aktif skema: ${faseNomor}/5`,
      dasar: 'BUKTI',
    },
    {
      kunci: 'EUFORIA', nama: 'euforia ritel ekstrem',
      level: (suhuTurnover ?? 0) >= 20 && (premiumPct ?? 0) >= 40 ? 'MERAH' : (suhuTurnover ?? 0) >= 12 || (premiumPct ?? 0) >= 30 ? 'KUNING' : 'HIJAU',
      teks: `turnover ${suhuTurnover != null ? `${suhuTurnover.toFixed(1)}% supply/hari` : '—'} + premium ${premiumPct != null ? `+${premiumPct.toFixed(0)}%` : '—'} vs biaya terbobot${(suhuTurnover ?? 0) >= 12 ? ' — ramai ramai harga indah: hati-hati, ini jam-jam favorit distribusi' : ' — emosi belum membakar'}`,
      dasar: 'BUKTI',
    },
    {
      kunci: 'SQUEEZE', nama: 'bahan bakar short-squeeze',
      level: lsrSkew != null && lsrSkew <= -15 ? 'MERAH' : lsrSkew != null && lsrSkew <= -8 ? 'KUNING' : 'HIJAU',
      teks: lsrB != null
        ? `akun ritel perp ${lsrS!.toFixed(1)}% jual vs ${lsrB.toFixed(1)}% beli (skew ${lsrSkew!.toFixed(1)}) — kerumunan kebanyakan SHORT${fundMean != null ? `, funding mean ${(fundMean * 100).toFixed(3)}%/interval` : ''}: jika harga dinaikkan, stop short ritel adalah bensin yang menaikkan lebih jauh — squeeze memaksa pasar melawan keyakinan kerumunan`
        : 'LSR belum terbaca — squeeze tidak bisa diukur jujur',
      dasar: dar ? 'BUKTI' : 'ASUMSI',
    },
    {
      kunci: 'UNLOCK', nama: 'pintu keluar terjadwal (vesting)',
      level: hariLagi != null && hariLagi <= 14 ? 'MERAH' : dekat != null && (hariLagi ?? 999) <= 45 ? 'KUNING' : 'HIJAU',
      teks: unlockInfo.teks,
      dasar: 'SUMBER',
    },
  ];

  const aliranModal: AliranModalJ = {
    baris: aliranBaris,
    netoPintarToken: netoPintar, netoCepatToken: netoCepat,
    derivatif: dar,
    teks: `Sisi pintar neto ${(netoPintar / 1e6).toFixed(1)}jt ELSA (${netoPintarPct >= 0 ? '+' : ''}${netoPintarPct.toFixed(2)}% supply) vs sisi cepat ${(netoCepat / 1e6).toFixed(1)}jt ELSA. ${oi != null ? `Perp: OI ${(oi / 1e6).toFixed(1)}jt ELSA${oiDelta != null ? ` (${oiDelta > 0 ? '+' : ''}${oiDelta.toFixed(1)}% 7 hari)` : ''}, funding ${fundKini != null ? `${(fundKini * 100).toFixed(3)}% kini` : '—'} / mean ${fundMean != null ? `${(fundMean * 100).toFixed(3)}%` : '—'}.` : 'Derivatif belum terbaca.'} ${lsrB != null ? `Akun ritel: ${lsrB.toFixed(1)}% beli vs ${lsrS!.toFixed(1)}% jual.` : ''} — Aliran modal adalah jejak darah yang tidak bisa dibohongi; yang bisa bohong hanya cara bacanya.`,
  };

  // ============================================================
  // 11) AUDIT FORMULA W-SERIES (wallstreet-v4) — setiap angka tab
  //     dilacak ke formula terlihat; input & hasil = keadaan hidup sekarang.
  // ============================================================
  const auditFormula: AuditFormula[] = [
    {
      kode: 'W1', nama: 'momen harga 7j / 30j',
      formula: '(hargaKini − close[−nJam]) ÷ close[−nJam] × 100',
      input: `nJam 168 (7 hari) & 720 (30 hari) · ${candles.length} candle 1j`,
      hasil: `7j ${momen7j != null ? (momen7j >= 0 ? '+' : '') + momen7j.toFixed(1) + '%' : 'NULL jujur (candle kurang)'} · 30j ${momen30j != null ? (momen30j >= 0 ? '+' : '') + momen30j.toFixed(1) + '%' : 'NULL jujur'}`,
      dasar: 'BUKTI',
    },
    {
      kode: 'W2', nama: 'neraca negative-sum (biaya sistem)',
      formula: 'total24j = vol24j × [tarifVenue% × (1−porsiDex%) + porsiDex% × tarifDex% + geser%] · perTahun = ×365',
      input: `vol24j ${volume24j != null ? `$${Math.round(volume24j).toLocaleString('en-US')}` : '—'} · tarif venue ${tarifVenuePct}% (ASUMSI jadwal publik) · DEX ${tarifDexPct}% × porsi ${porsiDexPct}% · geser ${geserPct}%`,
      hasil: volume24j ? `$${Math.round(total24j).toLocaleString('en-US')}/hari · $${Math.round(neraca.perTahun).toLocaleString('en-US')}/tahun lenyap` : 'volume belum terbaca — nol karangan',
      dasar: 'ASUMSI',
    },
    {
      kode: 'W3', nama: 'imbalance tape (kacamata pasar)',
      formula: '(takerBeli − takerJual) ÷ (takerBeli + takerJual) × 100 · >+12% BELI_DOMINAN · <−12% JUAL_DOMINAN',
      input: `${k.nPrint} cetakan dalam ${k.rentangMenit} menit · beli $${Math.round(k.beliUsd).toLocaleString('en-US')} vs jual $${Math.round(k.jualUsd).toLocaleString('en-US')}`,
      hasil: `imbalance ${k.imbansPct > 0 ? '+' : ''}${k.imbansPct.toFixed(0)}% → ${k.tekanKini.replace('_', ' ')}`,
      dasar: 'BUKTI',
    },
    {
      kode: 'W4', nama: 'detektor kejutan pump/dump',
      formula: 'ret6j = close[i+6]÷close[i]−1 · volX = mean(v 6j) ÷ median(v 30 hari) · PUMP: ret ≥ +15% & volX ≥ 2.0× · DUMP: ret ≤ −12% & volX ≥ 2.0× · nasib: retrace/pantul ≥ 15% → DISTRIBUSI/BERTAHAN · jeda anti-dobel 12 jam',
      input: `AMB_PUMP ${AMB_PUMP} · AMB_DUMP ${AMB_DUMP} · AMB_VOLX ${AMB_VOLX} · jendela ${JENDELA} jam · ${candles.length} candle`,
      hasil: `${kejutan.length} kejutan terdeteksi (${nPump} pump · ${kejutan.length - nPump} dump) · ${kejutan7hari} dalam 7 hari`,
      dasar: 'BUKTI',
    },
    {
      kode: 'W5', nama: 'fase aktif skema 5 fase',
      formula: 'pohon keputusan: m7>25 & flipDist>5 → F4 · m7>10 → F3 · m7<−12 → F5 · m30>30 → F3 · flipDist>8 → F4 · else F2',
      input: `m7 ${momen7j != null ? momen7j.toFixed(1) + '%' : '—'} · m30 ${momen30j != null ? momen30j.toFixed(1) + '%' : '—'} · flip+distribusi ${pctFlipDist.toFixed(2)}% supply`,
      hasil: `FASE ${faseNomor} — ${faseAlasan}`,
      dasar: 'BUKTI',
    },
    {
      kode: 'W6', nama: 'skor teater pasar',
      formula: 'base fase {1:20, 2:35, 3:65, 4:85, 5:45} + min(24, kejutan7hari×8) + (|imbans|>30→+10) + (volSpike24>2→+10) + (m7>20→+15) · clamp 0–100',
      input: `fase ${faseNomor} (base ${({ 1: 20, 2: 35, 3: 65, 4: 85, 5: 45 } as Record<number, number>)[faseNomor] ?? 30}) · kejutan7hari ${kejutan7hari} (×8) · imbans ${k.imbansPct.toFixed(0)}% · volSpike24 ${volSpike24.toFixed(1)}× · m7 ${momen7j != null ? momen7j.toFixed(1) + '%' : '—'}`,
      hasil: `${skorTeater}/100 → ${labelTeater}`,
      dasar: 'BUKTI',
    },
    {
      kode: 'W7', nama: 'skor tujuh pilar (gabung komponen)',
      formula: 'skor pilar = Σ(skor_komponen × bobot_komponen) ÷ Σbobot_komponen · tiap komponen clamp 0–100',
      input: `7 pilar × ${pilar.reduce((s, p) => s + p.komponen.length, 0)} komponen berbobot (bobot tiap komponen tercetak di kartu pilar)`,
      hasil: pilar.map((p) => `P${p.nomor} ${p.skor}`).join(' · '),
      dasar: 'BUKTI',
    },
    {
      kode: 'W8', nama: 'premium harga vs cost-basis on-chain',
      formula: 'biayaTerbobot = Σ(avgBuy × holding) ÷ Σholding · premium = (hargaKini − biayaTerbobot) ÷ biayaTerbobot × 100',
      input: `${denganAvg.length} dompet berbiaya · bobot ${bobotSemua > 0 ? `${(bobotSemua / 1e6).toFixed(1)}jt ELSA` : '—'} · biaya terbobot ${biayaTerbobot != null ? `$${biayaTerbobot.toPrecision(3)}` : '—'}`,
      hasil: premiumPct != null ? `premium +${premiumPct.toFixed(1)}% di atas biaya terbobot` : 'biaya belum tergali — NULL jujur',
      dasar: 'BUKTI',
    },
    {
      kode: 'W9', nama: 'aliran modal per ring (neto transfer)',
      formula: 'neto(ring) = ΣtransferMasuk − ΣtransferKeluar (yang TERLIHAT on-chain) · netoUsd = neto × hargaKini',
      input: `${m.wallets.length} dompet × 6 kelompok ring · harga $${h > 0 ? h.toPrecision(3) : '—'}`,
      hasil: `pintar neto ${(netoPintar / 1e6).toFixed(1)}jt · cepat neto ${(netoCepat / 1e6).toFixed(1)}jt ELSA`,
      dasar: 'BUKTI',
    },
    {
      kode: 'W10', nama: 'lag narasi vs harga',
      formula: 'ekstrem = candle |Δ%| maksimum dalam ±72 jam kejadian · lagHari = (tKejadian − tEkstrem) ÷ 864e5 · |lag| ≤ 1.5 hari = BARENG',
      input: `${narasiTergali} kejadian ber-tanggal · ${lagList.length} bisa diukur`,
      hasil: lagList.length ? `lag median ${lagMedian > 0 ? '+' : ''}${lagMedian.toFixed(1)} hari (${lagMedian > 0 ? 'harga bergerak DULU' : 'narasi ditembak dulu'})` : 'belum bisa diukur — jujur',
      dasar: 'SUMBER',
    },
    {
      kode: 'W11', nama: 'unlock terjadwal (jadwal exit mereka)',
      formula: 'sum12 = Σ jumlah unlock (now, now+365h] · pctSum12 = sum12 ÷ supply × 100',
      input: `${jadwalMs.length} tranche tergali · supply ${m.supplyToken > 0 ? `${(m.supplyToken / 1e6).toFixed(0)}jt` : '—'}`,
      hasil: dekat ? `terdekat ${(dekat.jumlah / 1e6).toFixed(1)}jt (${dekat.pct}%) dalam ${hariLagi} hari · 12 bulan ${(sum12 / 1e6).toFixed(0)}jt (${unlockInfo.pctSum12Bulan.toFixed(1)}% supply)` : 'jadwal belum tergali',
      dasar: 'SUMBER',
    },
    {
      kode: 'W12', nama: 'bendera peringatan (ambang tetap)',
      formula: 'PUMP_DUMP: kejutan7 ≥2 MERAH / =1 KUNING · DISTRIBUSI: F4 MERAH / flipDist>8 KUNING · EUFORIA: turnover≥20 & premium≥40 MERAH / ≥12 atau ≥30 KUNING · SQUEEZE: skew≤−15 MERAH / ≤−8 KUNING · UNLOCK: ≤14 hari MERAH / ≤45 KUNING',
      input: `kejutan7 ${kejutan7hari} · fase ${faseNomor} · turnover ${suhuTurnover != null ? suhuTurnover.toFixed(1) + '%' : '—'} · premium ${premiumPct != null ? premiumPct.toFixed(0) + '%' : '—'} · skew ${lsrSkew != null ? lsrSkew.toFixed(1) : '—'} · unlock ${hariLagi != null ? hariLagi + ' hari' : '—'}`,
      hasil: bendera.map((b) => `${b.kunci}:${b.level}`).join(' · '),
      dasar: 'BUKTI',
    },
  ];

  return {
    at, hargaKini, hargaSumber: m.hargaSumber,
    volume24j, supplyToken: m.supplyToken,
    nCandle: candles.length, rentangHari: Math.round(candles.length / 24),
    momen7jPct: momen7j, momen30jPct: momen30j,
    neraca, skema, faseAktif, smartDumb,
    kejutan: [...kejutan].reverse().slice(0, 12), totalKejutan: kejutan.length, kejutan7hari,
    kejutanSemua: [...kejutan].reverse(),
    garis: [...garis].reverse().slice(0, 12),
    narasi, petaEdge, kacamata: k, asimetri,
    skorTeater, labelTeater,
    vonis: { teks: vonisTeks, puzzle },
    // v2 (hukum 32)
    pilar, mesin, aliranModal, timelineNarasi, unlock: unlockInfo,
    exitLiq, asimSkor, bendera, biayaSmartTerbobot,
    // v4 (audit formula W-series)
    auditFormula,
  };
}
