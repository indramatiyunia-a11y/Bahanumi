// ─── KEMURNIAN ELSA v3 — KETAJAMAN, BUKAN KEBUTAAN (perintah pemilik 2026-12-15) ───────────
// "Selama koin atau aset lain MEMILIKI KAITAN LANGSUNG dengan koin yang dipelajari,
//  itu bukan hanya diperbolehkan — itu wajib diketahui… Selama hasil akhirnya tetap
//  mengarah dan bermuara ke koin yang dituju, maka itu searah. Itu bagian dari medan
//  perang yang sama. Yang dilarang keras: segala sesuatu yang TIDAK memiliki
//  sangkut-paut dengan landasan koin."
//
// DUA GOLONGAN:
//  SEARAH  (wajib diketahui, nama asli tampil): jalur masuk, medium pembelian,
//          sumber likuiditas, alat manipulasi yang bermuara ke ELSA —
//          contoh: "ELSA/USDC" (kuot pool Base), "1 BNB to ELSA" (pintu beli),
//          pair ELSA di venue mana pun.
//  ASING   (dibantai, dibasahi QA/aset-lain): nama/histori/skema/analisis TANPA
//          sangkut-paut ke ELSA — contoh: "Memori iklim BTC" (iklim koin lain).
//
// DETEKSI SEARAH: dalam jendela ±48 karakter dari penyebutan, ada token "ELSA"
// (pasangan, konversi, narasi bermuara). Berkas legasi (riwayat_btc) TETAP
// dibantai apa pun konteksnya — itu iklim koin lain, bukan jalur beli.
// USDT dikecualikan dari leksikon: pasangan tanah ELSA/USDT (hukum 15).
// Angka, alamat kontrak, venue, dan data ELSA sendiri TIDAK pernah disentuh.

import fs from 'fs';
import path from 'path';

// Simbol koin lain — huruf besar, batas kata (landasan bayar ELSA sengaja TIDAK
// di daftar keras: USDT · USDC-Base · KRW — kemurnian v3 mandat pemilik
// 2026-12-15: "aset/koin lain yang berfungsi sebagai jalur pembelian, sumber
// likuiditas, atau alat manipulasi terhadap koin utama wajib dikuasai …
// Termasuk yang tidak lewat USDT" → landasan bayar bermuara ELSA tampil nama
// aslinya, bukan disamarkan; pasangan asing tetap dibantai lewat RX_MAJEMUK_ASING).
// Simbol berisiko bentrok bahasa (DOT, OP, ME, ACT, ALT, TON, NEAR, LINK, UNI, ZK,
// FX, ARC, GAS, SAND, MANA, ETHFI, ADA) ditaruh di LEMAH — hanya dilapor, tak diubah.
const SIMBOL_LAIN = [
  'BTC', 'ETH', 'SOL', 'XRP', 'BNB', 'DOGE', 'SHIB', 'PEPE', 'LTC', 'TRX',
  'AVAX', 'BUSD', 'FDUSD', 'TUSD', 'MATIC', 'ARB', 'WIF', 'ORDI',
  'SUI', 'SEI', 'INJ', 'FET', 'RNDR', 'HYPE', 'JUP', 'WLD', 'ENA', 'TIA',
  'AIXBT', 'VIRTUAL', 'PENGU', 'WBTC', 'WETH', 'AAVE', 'ATOM', 'XLM',
  'XMR', 'EOS', 'ZEC', 'DASH', 'QNT', 'ROSE', 'OCEAN', 'CRV', 'SUSHI',
  'COMP', 'MKR', 'SNX', 'YFI', 'BAL', 'ZRX', 'KNC', 'ENJ', 'CHZ',
  'ALGO', 'ICP', 'FIL', 'THETA', 'VET', 'HBAR', 'EGLD', 'FLOW', 'XTZ', 'CAKE',
  'GALA', 'AXS', 'SAND', 'ENJX', 'STRAX', 'CELO', 'KAVA', 'KSM',
];
// KERETA BAYAR ELSA — tampil nama aslinya di mana pun (hukum 15 + kemurnian v3):
// pasangan tanah (USDT), kuot DEX Base (USDC), pasar fiat terdaftar (KRW).
// Ini BUKAN koin iklim — muara tetap satu: ELSA.
const SIMBOL_LAIN_LEMAH = [
  'DOT', 'OP', 'ME', 'ACT', 'ALT', 'TON', 'NEAR', 'LINK', 'UNI', 'ZK',
  'FX', 'ARC', 'APT', 'STRK', 'MOVE', 'BLUR', 'GMX', 'PENDLE', 'ETHFI', 'PUMP',
  'GAS', 'GMT', 'ADA',
  'GRT', // konflik bahasa dua arah: di luar = koin The Graph; DI SISTEM INI = singkatan pasal GRAVITASI (id "GRT|GRAVITASI|...") — dipakai organ sendiri, hanya dilapor
  'MANA', // konflik bahasa: "DI MANA" = bahasa Indonesia (narasi organ); koin Decentraland tetap termasking lewat NAMA_LAIN 'Decentraland' — hanya dilapor
];
// Nama lengkap koin lain — tak peduli huruf besar/kecil.
const NAMA_LAIN = [
  'Bitcoin', 'Ethereum', 'Solana', 'Dogecoin', 'Shiba Inu', 'Shiba', 'Binance Coin',
  'Polygon', 'Arbitrum', 'Polkadot', 'Avalanche', 'Toncoin', 'Cardano', 'Ripple',
  'Litecoin', 'Monero', 'Stellar', 'Chainlink', 'Uniswap Coin', 'Pepe Coin',
];

const RX_SIMBOL = new RegExp(`\\b(${SIMBOL_LAIN.join('|')})\\b`, 'g');
const RX_NAMA = new RegExp(`\\b(${NAMA_LAIN.join('|')})\\b`, 'gi');
// Referensi berkas legasi koin iklim lama (riwayat_btc.json — sudah dimusnahkan v1):
// SELALU dibantai apa pun konteks — itu iklim koin lain, bukan jalur beli.
const RX_LEGASI = /riwayat_btc/gi;

// KATA MAJEMUK PASANGAN ASING (luka v3 nyata 2026-12-15: kunci "BTCUSDT" di
// praduga.json era multi-koin lolos uji karena \bBTC\b tidak menangkap kata
// majemuk "BTCUSDT"). Kini: token huruf besar berakhiran kuot (USDT/USDC/KRW/…)
// yang simbolnya BUKAN ELSA = keras apa pun konteksnya — pasangan asing bukan
// jalur beli ELSA (jalur asli ELSA: USDT, USDC-Base, KRW). ELSAUSDT imun.
const KUOT_MAJEMUK = ['USDT', 'USDC', 'KRW', 'FDUSD', 'BUSD', 'TUSD', 'USDE', 'USD1'];
const RX_MAJEMUK_ASING = new RegExp(`\\b(?!ELSA)([A-Z]{2,10})(?:${KUOT_MAJEMUK.join('|')})\\b`, 'g');

const JENDELA_SEARAH = 48;
const RX_ELSA = /elsa/i;

/** Apakah penyebutan pada posisi ini SEARAH (bermuara ke ELSA dalam jendela ±48 char)? */
function searah(isi: string, mulai: number, akhir: number): boolean {
  const kiri = isi.slice(Math.max(0, mulai - JENDELA_SEARAH), mulai);
  const kanan = isi.slice(akhir, Math.min(isi.length, akhir + JENDELA_SEARAH));
  return RX_ELSA.test(kiri) || RX_ELSA.test(kanan);
}

/** Ganti hanya kemunculan yang TIDAK searah; yang searah dibiarkan nama aslinya. */
function basahTeks(isi: string, rx: RegExp, ganti: string): string {
  let out = '';
  let terakhir = 0;
  for (const m of isi.matchAll(rx)) {
    const mulai = m.index ?? 0;
    const akhir = mulai + m[0].length;
    if (searah(isi, mulai, akhir)) continue; // jalur langsung ke ELSA — wajib diketahui
    out += isi.slice(terakhir, mulai) + ganti;
    terakhir = akhir;
  }
  out += isi.slice(terakhir);
  return out;
}

/** Basahi satu teks: koin asing tanpa sangkut-paut → "QA"/"aset-lain"; jalur searah utuh.
 *  Kata majemuk pasangan asing (BTCUSDT → QAUSDT): kuot asli dipertahankan, simbol asing dibasahi.
 *  Angka, alamat, venue, dan pasangan ELSA sendiri tidak pernah disentuh. */
export function berihKemurnian(teks: string): string {
  if (!teks || typeof teks !== 'string') return teks;
  const tanpaLegasi = teks.replace(RX_LEGASI, 'riwayat-legasi');
  const tanpaMajemuk = tanpaLegasi.replace(RX_MAJEMUK_ASING, 'QA$1');
  return basahTeks(basahTeks(tanpaMajemuk, RX_NAMA, 'aset-lain'), RX_SIMBOL, 'QA');
}

/** Basahi objek bersarang: hanya nilai string yang dibasahi; angka/kunci utuh. */
export function berihKemurnianDeep<T>(v: T): T {
  if (typeof v === 'string') return berihKemurnian(v) as unknown as T;
  if (Array.isArray(v)) return v.map((x) => berihKemurnianDeep(x)) as unknown as T;
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) out[k] = berihKemurnianDeep(x);
    return out as unknown as T;
  }
  return v;
}

export type KemurnianTemuan = { file: string; simbol: string; n: number };
export type KemurnianVonis = {
  vonis: 'LULUS' | 'GAGAL';
  totalPelanggaranKeras: number;
  totalPeringatanLemah: number;
  temuanKeras: KemurnianTemuan[];
  temuanLemah: KemurnianTemuan[];
  berkasImun: string[];
  at: string;
};

/** Uji kejelian v3: pindai gudang — LULUS bila nol koin asing TANPA sangkut-paut ke ELSA. */
export function ujiKemurnianGudang(akarGudang = 'db/elsa', akarProyek = process.cwd()): KemurnianVonis {
  const temuanKeras: Record<string, KemurnianTemuan> = {};
  const temuanLemah: Record<string, KemurnianTemuan> = {};
  const berkasImun = ['penyelam-gagal.jsonl']; // log kegagalan penyelam: jujur apa adanya
  const jalan = (dir: string) => {
    let daftar: string[] = [];
    try { daftar = fs.readdirSync(dir, { withFileTypes: true }).map((e) => e.name); } catch { return; }
    for (const namaBerkas of daftar) {
      const penuh = path.join(dir, namaBerkas);
      let stat: fs.Stats;
      try { stat = fs.statSync(penuh); } catch { continue; }
      if (stat.isDirectory()) { jalan(penuh); continue; }
      if (!/\.(json|jsonl|md|log|txt)$/.test(namaBerkas)) continue;
      const rel = path.relative(akarProyek, penuh).split(path.sep).join('/');
      if (berkasImun.some((b) => rel.endsWith(b))) continue;
      let isi = '';
      try { isi = fs.readFileSync(penuh, 'utf8'); } catch { continue; }
      const rxSimbol = new RegExp(`\\b(${SIMBOL_LAIN.join('|')})\\b`, 'g');
      const rxNama = new RegExp(`\\b(${NAMA_LAIN.join('|')})\\b`, 'gi');
      const rxLegasi = new RegExp(RX_LEGASI.source, 'gi');
      const rxLemah = new RegExp(`\\b(${SIMBOL_LAIN_LEMAH.join('|')})\\b`, 'g');
      const rxMajemuk = new RegExp(RX_MAJEMUK_ASING.source, 'g');
      // keras: hanya kemunculan ASING (tanpa ELSA dalam jendela) + legasi/majemuk apa pun konteksnya
      for (const [rx, wadah, teks, khususSearah] of [
        [rxSimbol, temuanKeras, 'simbol-asing', true],
        [rxNama, temuanKeras, 'nama-asing', true],
        [rxLegasi, temuanKeras, 'legasi', false],
        [rxMajemuk, temuanKeras, 'pasangan-majemuk-asing', false],
        [rxLemah, temuanLemah, 'simbol-lemah', true],
      ] as [RegExp, Record<string, KemurnianTemuan>, string, boolean][]) {
        let n = 0;
        let contoh = '';
        for (const m of isi.matchAll(rx)) {
          const mulai = m.index ?? 0;
          if (khususSearah && searah(isi, mulai, mulai + m[0].length)) continue; // searah = sah
          n++;
          if (!contoh) contoh = m[0];
        }
        if (n > 0) {
          const kunci = `${rel}#${teks}`;
          const ada = wadah[kunci];
          if (ada) { ada.n += n; }
          else wadah[kunci] = { file: rel, simbol: contoh, n };
        }
      }
    }
  };
  jalan(path.isAbsolute(akarGudang) ? akarGudang : path.join(akarProyek, akarGudang));
  const keras = Object.values(temuanKeras);
  const lemah = Object.values(temuanLemah);
  return {
    vonis: keras.length === 0 ? 'LULUS' : 'GAGAL',
    totalPelanggaranKeras: keras.reduce((s, t) => s + t.n, 0),
    totalPeringatanLemah: lemah.reduce((s, t) => s + t.n, 0),
    temuanKeras: keras,
    temuanLemah: lemah,
    berkasImun,
    at: new Date().toISOString(),
  };
}

export const LEGENDA_QA = 'QA = koin asing tanpa sangkut-paut ke ELSA (dibasahi); jalur searah — pasangan, kuot pool, pintu beli ELSA — tampil nama aslinya (kemurnian v3: ketajaman, bukan kebutaan) · kereta bayar ELSA (USDT · USDC-Base · KRW) = landasan bermuara ELSA, tampil utuh di mana pun (mandat pemilik 2026-12-15: jalur tidak-lewat-USDT wajib dikuasai & disebut nama) · pasangan majemuk asing (BTCUSDT dst) = keras tanpa ampun (v3.1)'
