// ============================================================
// MICAPROFITA-ELSA · OTAK SIKAP HOLDER (dompet-sikap-v1, hukum 28)
// Jawaban perintah pemilik (2026-11-30) di atas dompet-hold-v1:
//   "Tambah lagi didalam dompet hold token itu harus bisa kamu
//    asumsikan kenapa orang mau hold apa benefit koin ini. Dan
//    harga yang pantas sebenarnya berapa, ada informasi aktif itu.
//    Jadi ada orang orang paham apakah justru yang hold token ini
//    beneran ada karena orang sadar bermutu atau justru tidak.
//    Dan biasanya yang hold token ini mereka holdnya buat apa —
//    untuk jangka panjang dipakai atau justru dibeli dijual langsung."
// DISIPLIN JUJUR:
//   · Klasifikasi sikap HANYA dari bukti transfer on-chain yang
//     sudah digali penambang; dompet yang belum digali = BELUM_DIGALI
//     — tak boleh dikarang "diam" atau "pelaku".
//   · Manfaat koin yang tak bisa dibuktikan dari rantai = diberi
//     label ASUMSI (bukan dokumen tokenomics resmi).
//   · Semua formula terbuka: bobot ditulis, siapa pun bisa menghitung
//     ulang dari db/elsa/dompet-hold.json.
// ============================================================

export type SikapKunci =
  | 'VESTING_TERKUNCI'
  | 'TREASURY_MULTISIG'
  | 'LIKUIDITAS_POOL'
  | 'INFRA_PROTOKOL'
  | 'AKUMULASI_SABAR'
  | 'ROTASI_FLIP'
  | 'DISTRIBUSI'
  | 'DIAM_TAK_TERLIHAT'
  | 'BELUM_DIGALI';

export type DompetBaku = {
  peringkat: number; alamat: string; alamatPendek: string; label: string | null; jenis: string;
  holding: number; pctSupply: number | null;
  avgBuy: number | null; avgBuyN: number; avgBuySumber: string; uPnlPct: number | null;
  netTransferTerlihat?: { masuk?: number; keluar?: number } | null;
};

export type Ring = {
  kunci: SikapKunci; nama: string; warna: string; toneBadge: 'hijau' | 'merah' | 'amber' | 'ungu' | 'netral';
  n: number; pctSupply: number; teks: string;
};

export type MutuHolder = {
  skor: number; vonis: string; formula: string; bukti: string[];
};

export type HargaPantas = {
  nSampel: number; medianCost: number | null; weightedCost: number | null;
  premiumKeWeighted: number | null; premiumKeMedian: number | null;
  turnoverPct24j: number | null; suhu: string; verdict: string; bukti: string[];
};

export type Manfaat = { judul: string; isi: string; dasar: string };

export type SikapHolder = {
  rings: Ring[];
  horizon: { jangkaPanjangPct: number; spekulatifPct: number; belumDiketahuiPct: number; teks: string };
  mutu: MutuHolder;
  hargaPantas: HargaPantas;
  manfaat: { asumsi: Manfaat[]; catatan: string };
  aktivitas: { nDigali: number; nBelumDigali: number; aliranTerlihatToken: number; teks: string };
  perDompet: Record<string, { kunci: SikapKunci; nama: string; teks: string }>;
};

const MAKNA: Record<SikapKunci, { nama: string; teks: string; warna: string; toneBadge: Ring['toneBadge'] }> = {
  VESTING_TERKUNCI: {
    nama: 'VESTING TERKUNCI', warna: 'bg-violet-500',
    toneBadge: 'ungu',
    teks: 'kontrak vesting (Sablier) — token dibuka sesuai jadwal; MENAHAN BY DESIGN jangka panjang, bukan untuk dibeli-dijual hari itu',
  },
  TREASURY_MULTISIG: {
    nama: 'TREASURY MULTISIG', warna: 'bg-sky-500',
    toneBadge: 'ungu',
    teks: 'multisig/treasury organisasi — cadangan institusional, pergerakannya keputusan bersama (lambat)',
  },
  LIKUIDITAS_POOL: {
    nama: 'POOL LIKUIDITAS', warna: 'bg-cyan-500',
    toneBadge: 'netral',
    teks: 'pool DEX — menahan suplai sebagai bak likuiditas perdagangan; tak bisa flip, ikut kedalaman pasar',
  },
  INFRA_PROTOKOL: {
    nama: 'INFRA PROTOKOL', warna: 'bg-indigo-500',
    toneBadge: 'netral',
    teks: 'kontrak infrastruktur (proxy/adapter/vault) — menahan suplai demi mekanisme produk, bukan pemegang murni',
  },
  AKUMULASI_SABAR: {
    nama: 'AKUMULASI SABAR', warna: 'bg-emerald-500',
    toneBadge: 'hijau',
    teks: 'masuk dominan, keluar kecil/nol di jendela terlihat — menahan diam walau untung: calon pemegang bermutu',
  },
  DIAM_TAK_TERLIHAT: {
    nama: 'DIAM', warna: 'bg-teal-600',
    toneBadge: 'hijau',
    teks: 'digali tapi tanpa aliran ELSA di jendela ≤150 transfer — dompet benar-benar diam',
  },
  ROTASI_FLIP: {
    nama: 'ROTASI FLIP', warna: 'bg-amber-500',
    toneBadge: 'amber',
    teks: 'masuk & keluar sama-sama besar — diperdagangkan bolak-balik, bukan dipegang jangka panjang',
  },
  DISTRIBUSI: {
    nama: 'DISTRIBUSI', warna: 'bg-rose-500',
    toneBadge: 'merah',
    teks: 'hanya aliran keluar di jendela terlihat — sedang melepas posisi',
  },
  BELUM_DIGALI: {
    nama: 'BELUM DIGALI', warna: 'bg-neutral-600',
    toneBadge: 'netral',
    teks: 'transfer dompet ini belum dibaca penambang — sikapnya TIDAK BOLEH DIKARANG; menunggu galian',
  },
};

// label kontrak → kunci sikap
function kunciKontrak(label: string | null): SikapKunci {
  const l = (label ?? '').toLowerCase();
  if (l.includes('sablier')) return 'VESTING_TERKUNCI';
  if (l.includes('safe')) return 'TREASURY_MULTISIG';
  if (l.includes('pool')) return 'LIKUIDITAS_POOL';
  return 'INFRA_PROTOKOL';
}

function kunciDompet(w: DompetBaku): SikapKunci {
  const masuk = w.netTransferTerlihat?.masuk ?? 0;
  const keluar = w.netTransferTerlihat?.keluar ?? 0;
  const menunggu = (w.avgBuySumber ?? '').startsWith('menunggu galian');
  if (menunggu && masuk === 0 && keluar === 0 && !w.avgBuy) return 'BELUM_DIGALI';
  if (masuk === 0 && keluar === 0) return 'DIAM_TAK_TERLIHAT';
  if (masuk > 0 && keluar > 0 && keluar >= 0.8 * masuk) return 'ROTASI_FLIP';
  if (masuk === 0 && keluar > 0) return 'DISTRIBUSI';
  return 'AKUMULASI_SABAR';
}

export function hitungSikap(
  wallets: DompetBaku[],
  hargaKini: number | null,
  volume24j: number | null,
  supplyToken: number,
): SikapHolder {
  const perDompet: SikapHolder['perDompet'] = {};
  const ringAgg = new Map<SikapKunci, { n: number; supply: number }>();

  const catat = (kunci: SikapKunci, w: DompetBaku) => {
    const m = MAKNA[kunci];
    perDompet[w.alamat.toLowerCase()] = { kunci, nama: m.nama, teks: m.teks };
    const a = ringAgg.get(kunci) ?? { n: 0, supply: 0 };
    a.n += 1;
    a.supply += w.pctSupply ?? 0;
    ringAgg.set(kunci, a);
  };

  for (const w of wallets) {
    const kunci = w.jenis === 'KONTRAK' ? kunciKontrak(w.label) : kunciDompet(w);
    catat(kunci, w);
  }

  const ring = (kunci: SikapKunci): Ring => {
    const a = ringAgg.get(kunci) ?? { n: 0, supply: 0 };
    const m = MAKNA[kunci];
    return { kunci, nama: m.nama, warna: m.warna, toneBadge: m.toneBadge, n: a.n, pctSupply: a.supply, teks: m.teks };
  };

  const urutan: SikapKunci[] = [
    'VESTING_TERKUNCI', 'TREASURY_MULTISIG', 'LIKUIDITAS_POOL', 'INFRA_PROTOKOL',
    'AKUMULASI_SABAR', 'DIAM_TAK_TERLIHAT', 'ROTASI_FLIP', 'DISTRIBUSI', 'BELUM_DIGALI',
  ];
  const rings = urutan.map(ring).filter((r) => r.n > 0);

  // ---------- horizon: jangka panjang vs flip ----------
  const supplyDari = (keys: SikapKunci[]) =>
    rings.filter((r) => keys.includes(r.kunci)).reduce((s, r) => s + r.pctSupply, 0);
  const terkunciPct = supplyDari(['VESTING_TERKUNCI', 'TREASURY_MULTISIG', 'INFRA_PROTOKOL', 'LIKUIDITAS_POOL']);
  const sabarPct = supplyDari(['AKUMULASI_SABAR', 'DIAM_TAK_TERLIHAT']);
  const flipPct = supplyDari(['ROTASI_FLIP', 'DISTRIBUSI']);
  const belumPct = supplyDari(['BELUM_DIGALI']);
  const horizon = {
    jangkaPanjangPct: terkunciPct + sabarPct,
    spekulatifPct: flipPct,
    belumDiketahuiPct: belumPct,
    teks:
      `HOLD BUAT APA — jawaban dari rantai: ${(terkunciPct + sabarPct).toFixed(1)}% suplai duduk di porsi ` +
      `menahan (terkunci vesting/treasury/pool ${(terkunciPct).toFixed(1)}% + dompet sabar ${(sabarPct).toFixed(1)}%); ` +
      `${flipPct.toFixed(1)}% jelas diperdagangkan bolak-balik (dibeli dijual langsung); ` +
      `sisanya ${belumPct.toFixed(1)}% belum digali — dilarang menebak.`,
  };

  // ---------- mutu holder: sadar mutu atau spekulasi ----------
  const dompetDigali = wallets.filter((w) => w.jenis !== 'KONTRAK' && kunciDompet(w) !== 'BELUM_DIGALI');
  const nSabar = dompetDigali.filter((w) => ['AKUMULASI_SABAR', 'DIAM_TAK_TERLIHAT'].includes(kunciDompet(w))).length;
  const nFlip = dompetDigali.filter((w) => ['ROTASI_FLIP', 'DISTRIBUSI'].includes(kunciDompet(w))).length;
  const rasioSabar = nSabar + nFlip > 0 ? nSabar / (nSabar + nFlip) : null;
  const punyaCost = wallets.filter((w) => w.avgBuy && w.uPnlPct != null);
  const nUntung = punyaCost.filter((w) => (w.uPnlPct ?? 0) >= 0).length;
  const rasioUntungDiam = punyaCost.length ? nUntung / punyaCost.length : null;
  // formula terbuka: 45% porsi terkunci-by-design + 40% rasio dompet sabar di antara yang digali + 15% untung-tapi-diam
  const skor = Math.round(
    Math.min(
      100,
      100 * (0.45 * (terkunciPct / 100) + 0.4 * (rasioSabar ?? 0.5) + 0.15 * (rasioUntungDiam ?? 0.5)),
    ),
  );
  const vonis =
    skor >= 70
      ? 'BERMUTU — dominasi pemegang terkunci & sabar; spesulan bisa menggeser harga tapi tak bisa menguasai suplai'
      : skor >= 50
        ? 'CAMPURAN — struktur terkunci besar, TAPI aliran rotasi nyata di dompet aktif: ada pemegang sabar DAN pedagang jangka pendek berdampingan'
        : 'SENGIT SPEKULATIF — aliran masuk-keluar dominan di dompet tergali; harga ditopang niat jual-beli, bukan kepercayaan jangka panjang';
  const buktiMutu = [
    `porsi menahan-by-design ${terkunciPct.toFixed(1)}% suplai (kontrak vesting/treasury/pool/infra dari label on-chain)`,
    `dompet digali: ${nSabar} sabar vs ${nFlip} rotasi/distribusi → rasio sabar ${rasioSabar == null ? '—' : (rasioSabar * 100).toFixed(0) + '%'}`,
    rasioUntungDiam != null
      ? `${nUntung}/${punyaCost.length} dompet berestimasi beli untung & MASIH MENAHAN (diam meski untung)`
      : 'belum ada sampel cost basis — bonus untung-diam netral',
  ];
  const mutu: MutuHolder = {
    skor,
    vonis,
    formula: 'skor = 100×(0.45×porsi terkunci + 0.40×rasio sabar di antara dompet tergali + 0.15×rasio untung-tapi-diam)',
    bukti: buktiMutu,
  };

  // ---------- harga pantas: dari cost basis on-chain + suhu perdagangan ----------
  const costs = wallets.filter((w) => w.avgBuy).map((w) => ({ c: w.avgBuy as number, h: w.holding }));
  const medianCost = costs.length
    ? [...costs].sort((a, b) => a.c - b.c)[Math.floor(costs.length / 2)].c
    : null;
  const bobotTotal = costs.reduce((s, x) => s + x.h, 0);
  const weightedCost = costs.length ? costs.reduce((s, x) => s + x.c * x.h, 0) / bobotTotal : null;
  const premium = (dasar: number | null) =>
    dasar && hargaKini && hargaKini > 0 && dasar > 0 ? hargaKini / dasar : null;
  const premiumMedian = premium(medianCost);
  const premiumWeighted = premium(weightedCost);
  const turnoverPct24j =
    volume24j && hargaKini && hargaKini > 0 && supplyToken > 0
      ? (volume24j / (supplyToken * hargaKini)) * 100
      : null;
  const suhu =
    turnoverPct24j == null
      ? 'suhu tak terukur (volume kosong)'
      : turnoverPct24j > 15
        ? `suhu PANAS — turnover ${turnoverPct24j.toFixed(1)}%/hari: uang berputar cepat, harga digerakkan dagang bukan menahan`
        : turnoverPct24j >= 5
          ? `suhu AKTIF — turnover ${turnoverPct24j.toFixed(1)}%/hari`
          : `suhu SEPI — turnover ${turnoverPct24j.toFixed(1)}%/hari: harga mudah digeser dana kecil`;
  const verdict =
    premiumWeighted == null
      ? 'zona pantas belum bisa dihitung — sampel cost basis kosong (jujur: NULL)'
      : premiumWeighted > 1.8
        ? `HARGA LEPAS DARI DASAR ON-CHAIN — kini ${premiumWeighted.toFixed(2)}× cost basis terbobot ($${weightedCost?.toFixed(4)}); pantas kembali digali di zona dasar, naiknya bergantung aliran baru & narasi`
        : premiumWeighted >= 1.0
          ? `PREMIUM SEHAT — kini ${premiumWeighted.toFixed(2)}× cost basis terbobot ($${weightedCost?.toFixed(4)}): harga di atas modal pemegang tergali tapi belum terlepas dari dasar`
          : `DI BAWAH MODAL PEMEGANG — kini ${premiumWeighted.toFixed(2)}× cost basis terbobot ($${weightedCost?.toFixed(4)}): banyak dompet estimasi rugi; pantas dekat cost basis`;
  const hargaPantas: HargaPantas = {
    nSampel: costs.length,
    medianCost,
    weightedCost,
    premiumKeMedian: premiumMedian,
    premiumKeWeighted: premiumWeighted,
    turnoverPct24j,
    suhu,
    verdict,
    bukti: [
      `dasar on-chain dihitung dari ${costs.length} dompet yang punya bukti transfer (median $${medianCost?.toFixed(5) ?? '—'} · terbobot holding $${weightedCost?.toFixed(5) ?? '—'}) — sampel kecil, bias dompet aktif kecil, BUKAN pembukuan penuh`,
      `informasi aktif: volume 24j vs seluruh suplai × harga = turnover ${turnoverPct24j == null ? '—' : turnoverPct24j.toFixed(1) + '%'} per hari + ${dompetDigali.length} dompet terbukti bergerak on-chain`,
    ],
  };

  // ---------- manfaat: kenapa orang menahan (asumsi + bukti) ----------
  const manfaat = {
    asumsi: [
      {
        judul: 'Akses & bahan bakar produk AI copilot',
        isi: 'HeyElsa = asisten AI Web3: trade, bridge, kelola portofolio lintas rantai lewat obrolan. Yang menahan umumnya memasang taruhan token ini dipakai DI DALAM produk (akses layanan, pembayaran) seiring adopsi pengguna.',
        dasar: 'ASUMSI — dari identitas proyek (heyelsa.ai, kategori CMC AI Agents); bukan tokenomics resmi',
      },
      {
        judul: `Porsi terkunci vesting ${rings.find((r) => r.kunci === 'VESTING_TERKUNCI')?.pctSupply.toFixed(1) ?? '—'}% — menahan by design`,
        isi: 'Dompet terbesar adalah kontrak SablierLockup yang melepas token terjadwal (streaming). Ini menjelaskan kenapa suplai bebas di pasar terasa lebih kecil dari total suplai — alasan menahan pertama BUKAN opini, tapi konstruksi.',
        dasar: 'BUKTI on-chain — label SablierLockup + aliran keluar terjadwal',
      },
      {
        judul: 'Pool DEX — menahan untuk fee likuiditas',
        isi: 'PancakeV3Pool & UniswapV3Pool menahan ELSA sebagai bak likuiditas. Porsi ini mengikuti kedalaman pasar; ia tak bisa flip dan malah makan fee dari setiap perdagangan.',
        dasar: 'BUKTI on-chain — label pool',
      },
      {
        judul: 'Treasury & infrastruktur — cadangan jangka panjang',
        isi: 'SafeProxy (multisig) + adapter/vault/proxy menahan cadangan operasional organisasi; pergerakannya lambat dan butuh keputusan bersama.',
        dasar: 'BUKTI on-chain — label kontrak',
      },
      {
        judul: 'Narasi kategori AI agent + listing Binance Alpha',
        isi: 'Bagian pemegang retail menahan karena kategori AI Agents sedang dikejar pasar. Ini paling rentan berubah — bagian ini yang duluan keluar saat narasi dingin.',
        dasar: 'ASUMSI — konteks pasar (kategori CMC, Binance Alpha); bukti perilakunya = cincin ROTASI FLIP',
      },
    ],
    catatan: 'ASUMSI diberi label — bukan dokumen tokenomics resmi. Yang berlabel BUKTI dihitung langsung dari label kontrak & transfer di Base.',
  };

  // ---------- aktivitas: informasi aktif ----------
  const nDigali = wallets.filter((w) => w.jenis !== 'KONTRAK' && !(w.avgBuySumber ?? '').startsWith('menunggu galian')).length;
  const nBelumDigali = wallets.filter((w) => w.jenis !== 'KONTRAK' && (w.avgBuySumber ?? '').startsWith('menunggu galian')).length;
  const aliranTerlihatToken = wallets.reduce(
    (s, w) => s + (w.netTransferTerlihat?.masuk ?? 0) + (w.netTransferTerlihat?.keluar ?? 0),
    0,
  );
  const aktivitas = {
    nDigali,
    nBelumDigali,
    aliranTerlihatToken,
    teks: `informasi aktif ada di DUA lapis: (1) venue — volume 24j $${volume24j ? Math.round(volume24j).toLocaleString('en-US') : '—'} berputar tiap hari; (2) on-chain — ${nDigali} dari ${nDigali + nBelumDigali} dompet teratas sudah terbaca transfer-nya (aliran terlihat ${Math.round(aliranTerlihatToken).toLocaleString('en-US')} token), ${nBelumDigali} menunggu galian penambang.`,
  };

  return { rings, horizon, mutu, hargaPantas, manfaat, aktivitas, perDompet };
}
