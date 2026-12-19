// ============================================================
// MICAPROFITA-ELSA · PETA JALUR V20 (mandat UJIAN SIMULASI
// RESETSKILLALL 2026-12-18: "Seluruh exchange tiba-tiba mengganti
// alamat sumber daya... alamat lama menjadi usang... jalur putus.
// Tidak boleh ada yang mati... senantiasa kuasai seluruh sumber
// daya dan jalur akses yang masih hidup").
//
// SETIAP KEMAMPUAN dibaca dari MULTIPLE JALUR. Organ 'jalur' memprobe
// semua jalur tiap 15 menit dari dalam proses server:
//   HIDUP  = HTTP 200 + payload sah
//   MATI   = jujur dicatat (kode/catatan) — tidak dikarang
//   Status kemampuan: LENGKAP (≥2 jalur hidup) · GENTING (1 jalur
//   hidup — satu perubahan alamat = kebutaan) · PADAM (0).
// ALARM ditulis bila kemampuan jatuh ke GENTING/PADAM → operan lain
// bisa mencari jalur pengganti sebelum kebutaan nyata terjadi.
// Output: db/elsa/jaringan/peta-jalur.json (denyut + riwayat status).
// ============================================================
import fs from 'node:fs';

const DIR = '/home/z/my-project/db/elsa/jaringan';
const F_PETA = `${DIR}/peta-jalur.json`;

const SIMBOL = 'ELSAUSDT';
const SIMBOL_G = 'ELSA_USDT';
const KONTRAK = '0x29cC30f9D113B356Ce408667aa6433589CeCBDcA';

export type JalurKemampuan = { nama: string; url: string; kunci: string[] | null };
export type Kemampuan = { id: string; label: string; jalur: JalurKemampuan[] };

// jalur = URL AKTUAL yang dipakai kode produksi (bukan jalur hipotesis)
export const KEMAMPUAN: Kemampuan[] = [
  {
    id: 'candle-1d', label: 'candle harian (arena/praduga/warisan)',
    jalur: [
      { nama: 'bybit', url: `https://api.bybit.com/v5/market/kline?category=spot&symbol=${SIMBOL}&interval=D&limit=10`, kunci: ['result', 'list'] },
      { nama: 'gate', url: `https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=${SIMBOL_G}&interval=1d&limit=10`, kunci: null },
      { nama: 'mexc', url: `https://api.mexc.com/api/v3/klines?symbol=${SIMBOL}&interval=1d&limit=10`, kunci: null },
    ],
  },
  {
    id: 'candle-1h', label: 'candle 1 jam (verifikasi hasil/lintasan)',
    jalur: [
      { nama: 'bybit', url: `https://api.bybit.com/v5/market/kline?category=spot&symbol=${SIMBOL}&interval=60&limit=10`, kunci: ['result', 'list'] },
      { nama: 'gate', url: `https://api.gateio.ws/api/v4/spot/candlesticks?currency_pair=${SIMBOL_G}&interval=1h&limit=10`, kunci: null },
      { nama: 'mexc', url: `https://api.mexc.com/api/v3/klines?symbol=${SIMBOL}&interval=60m&limit=10`, kunci: null },
    ],
  },
  {
    id: 'candle-1m', label: 'candle menit (bissbol pengadilan bola)',
    jalur: [
      { nama: 'bybit', url: `https://api.bybit.com/v5/market/kline?category=spot&symbol=${SIMBOL}&interval=1&limit=10`, kunci: ['result', 'list'] },
      { nama: 'mexc', url: `https://api.mexc.com/api/v3/klines?symbol=${SIMBOL}&interval=1m&limit=10`, kunci: null },
    ],
  },
  {
    id: 'ticker', label: 'harga hidup (median lintas venue)',
    jalur: [
      { nama: 'bybit', url: `https://api.bybit.com/v5/market/tickers?category=spot&symbol=${SIMBOL}`, kunci: ['result', 'list'] },
      { nama: 'gate', url: `https://api.gateio.ws/api/v4/spot/tickers?currency_pair=${SIMBOL_G}`, kunci: null },
      { nama: 'mexc', url: `https://api.mexc.com/api/v3/ticker/24hr?symbol=${SIMBOL}`, kunci: null },
    ],
  },
  {
    id: 'funding', label: 'funding rate derivatif',
    jalur: [
      { nama: 'bybit', url: 'https://api.bybit.com/v5/market/funding/history?category=linear&symbol=ELSAUSDT&limit=5', kunci: ['result', 'list'] },
      { nama: 'bingx', url: 'https://open-api.bingx.com/openApi/swap/v2/quote/fundingRate?symbol=ELSA-USDT&limit=5', kunci: null },
    ],
  },
  {
    id: 'open-interest', label: 'open interest (bahan bakar likuidasi)',
    jalur: [
      { nama: 'bybit', url: 'https://api.bybit.com/v5/market/open-interest?category=linear&symbol=ELSAUSDT&intervalTime=1h&limit=5', kunci: ['result', 'list'] },
      { nama: 'gate', url: `https://api.gateio.ws/api/v4/futures/usdt/contracts/${SIMBOL_G}`, kunci: null },
    ],
  },
  {
    id: 'lsr', label: 'long/short ratio akun ritel',
    jalur: [
      { nama: 'bybit', url: 'https://api.bybit.com/v5/market/account-ratio?category=linear&symbol=ELSAUSDT&period=1d&limit=5', kunci: ['result', 'list'] },
    ],
  },
  {
    id: 'likuidasi-rest', label: 'likuidasi riil Gate (REST pembanding WS)',
    jalur: [
      { nama: 'gate', url: `https://api.gateio.ws/api/v4/futures/usdt/liq_orders?contract=${SIMBOL_G}&limit=10`, kunci: null },
    ],
  },
  {
    id: 'pengumuman', label: 'pengumuman listing venue (kalender otomatis)',
    jalur: [
      { nama: 'bybit-announcements', url: 'https://api.bybit.com/v5/announcements/index?locale=en-US&type=new_crypto&limit=5', kunci: ['result', 'list'] },
      { nama: 'binance-cms', url: 'https://www.binance.com/bapi/apex/v1/public/apex/cms/article/list/query?type=1&pageNo=1&pageSize=5&catalog=48', kunci: null },
    ],
  },
  {
    id: 'harga-agregat', label: 'harga agregator independen (pembanding venue)',
    jalur: [
      { nama: 'llama', url: `https://coins.llama.fi/prices/current/base:${KONTRAK}`, kunci: ['coins'] },
      { nama: 'paprika', url: 'https://api.coinpaprika.com/v1/tickers/elsa-heyelsa', kunci: null },
    ],
  },
  {
    id: 'onchain-base', label: 'on-chain Base (holder/supply/terbakar)',
    jalur: [
      { nama: 'blockscout-token', url: `https://base.blockscout.com/api/v2/tokens/${KONTRAK}`, kunci: null },
      { nama: 'blockscout-holders', url: `https://base.blockscout.com/api/v2/tokens/${KONTRAK}/holders`, kunci: null },
    ],
  },
  {
    id: 'berita', label: 'berita RSS (guru/wallstreet konteks)',
    jalur: [
      { nama: 'google-news-elsa', url: 'https://news.google.com/rss/search?q=%22ELSA%22+crypto+token&hl=id&gl=ID&ceid=ID:id', kunci: null },
      { nama: 'cointelegraph', url: 'https://cointelegraph.com/rss', kunci: null },
      { nama: 'decrypt', url: 'https://decrypt.co/feed', kunci: null },
    ],
  },
  {
    id: 'makro', label: 'makro (FNG + TVL chain)',
    jalur: [
      { nama: 'alternative-me-fng', url: 'https://api.alternative.me/fng/?limit=3', kunci: ['data'] },
      { nama: 'llama-chains', url: 'https://api.llama.fi/v2/chains', kunci: null },
    ],
  },
];

type StatusJalur = 'HIDUP' | 'MATI';
type HasilJalur = { nama: string; status: StatusJalur; ms: number; catatan: string };
type BarisKemampuan = {
  id: string; label: string; nJalur: number; nHidup: number;
  hidup: string[]; mati: { nama: string; catatan: string }[];
  status: 'LENGKAP' | 'GENTING' | 'PADAM'; detikTerakhir: number;
};
export type PetaJalur = {
  at: string; kemampuan: BarisKemampuan[];
  alarm: { at: string; kemampuan: string; status: string; teks: string }[];
  ringkas: { nKemampuan: number; nLengkap: number; nGenting: number; nPadam: number; nJalurHidup: number };
  catatan: string;
};

async function probeJalur(j: JalurKemampuan): Promise<HasilJalur> {
  const t0 = Date.now();
  try {
    const r = await fetch(j.url, { signal: AbortSignal.timeout(9_000), cache: 'no-store', headers: { accept: 'application/json', 'user-agent': 'Mozilla/5.0 (compatible; ELSA-jaringan)' } });
    const ms = Date.now() - t0;
    if (!r.ok) return { nama: j.nama, status: 'MATI', ms, catatan: `HTTP ${r.status}` };
    const teks = (await r.text()).slice(0, 4000);
    // JSON sah ATAU RSS (teks XML) — kunci struktural bila dituntut.
    // Array kosong `[]` adalah payload sah (likuidasi sedang nol ≠ alamat mati).
    let sah = teks.length > 20;
    if (j.kunci) {
      try {
        const obj = JSON.parse(teks) as Record<string, unknown>;
        // dukung kunci 2-lapis ['result','list'] (bentuk v5 Bybit) DAN 1-lapis ['data'] (FNG)
        sah = j.kunci.length === 2
          ? typeof obj[j.kunci[0]] === 'object' && obj[j.kunci[0]] !== null && j.kunci[1] in (obj[j.kunci[0]] as object)
          : j.kunci[0] in obj;
      } catch {
        sah = teks.includes(j.kunci[0]); // fallback longgar — bukti konten
      }
    } else {
      try { JSON.parse(teks); sah = true; } catch { sah = teks.length > 20; }
    }
    if (!sah) return { nama: j.nama, status: 'MATI', ms, catatan: 'payload tak sesuai struktur (alamat hidup tapi format berganti)' };
    return { nama: j.nama, status: 'HIDUP', ms, catatan: `200 sah ${ms}ms` };
  } catch (e) {
    return { nama: j.nama, status: 'MATI', ms: Date.now() - t0, catatan: e instanceof Error ? e.message.slice(0, 90) : 'gagal' };
  }
}

export async function petaJalur(): Promise<PetaJalur & { ringkas2: Record<string, unknown> }> {
  const kemampuan: BarisKemampuan[] = [];
  const alarm: PetaJalur['alarm'] = [];
  let nHidupTotal = 0;
  for (const k of KEMAMPUAN) {
    const hasil = await Promise.all(k.jalur.map(probeJalur));
    const hidup = hasil.filter((h) => h.status === 'HIDUP');
    const mati = hasil.filter((h) => h.status === 'MATI');
    nHidupTotal += hidup.length;
    const status: BarisKemampuan['status'] = hidup.length >= 2 ? 'LENGKAP' : hidup.length === 1 ? 'GENTING' : 'PADAM';
    const baris: BarisKemampuan = {
      id: k.id, label: k.label, nJalur: k.jalur.length, nHidup: hidup.length,
      hidup: hidup.map((h) => `${h.nama}(${h.ms}ms)`),
      mati: mati.map((m) => ({ nama: m.nama, catatan: m.catatan })),
      status,
      detikTerakhir: Math.max(...hasil.map((h) => h.ms)),
    };
    kemampuan.push(baris);
    if (status !== 'LENGKAP') {
      alarm.push({
        at: new Date().toISOString(), kemampuan: k.id, status,
        teks: status === 'PADAM'
          ? `KEMAMPUAN PADAM — semua ${k.jalur.length} jalur menolak: ${mati.map((m) => `${m.nama}: ${m.catatan}`).join(' · ')} — operan lain wajib membangun jalur pengganti SEKARANG`
          : `JALUR GENTING — tinggal ${hidup.map((h) => h.nama).join('+')} hidup; ${mati.map((m) => m.nama).join(', ')} mati — satu perubahan alamat lagi = kebutaan`,
      });
    }
  }
  const nLengkap = kemampuan.filter((k) => k.status === 'LENGKAP').length;
  const nGenting = kemampuan.filter((k) => k.status === 'GENTING').length;
  const nPadam = kemampuan.filter((k) => k.status === 'PADAM').length;
  const peta: PetaJalur & { ringkas2: Record<string, unknown> } = {
    at: new Date().toISOString(),
    kemampuan,
    alarm,
    ringkas: { nKemampuan: kemampuan.length, nLengkap, nGenting, nPadam, nJalurHidup: nHidupTotal },
    catatan: nGenting + nPadam === 0
      ? `semua ${kemampuan.length} kemampuan punya ≥2 jalur hidup — perubahan alamat satu venue tak membutakan sistem`
      : `${nGenting} kemampuan GENTING + ${nPadam} PADAM — lihat alarm; cari penyedia pengganti tanpa kunci sebelum jalur terakhir putus`,
    ringkas2: { catatan: 'peta jalur selesai', nKemampuan: kemampuan.length, nLengkap, nGenting, nPadam, nJalurHidup: nHidupTotal },
  };
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(`${F_PETA}.tmp`, JSON.stringify(peta, null, 1));
    fs.renameSync(`${F_PETA}.tmp`, F_PETA);
    // riwayat ringkas append-only — bukti denyut + kapan jalur putus pertama kali
    fs.appendFileSync(`${DIR}/riwayat.jsonl`, JSON.stringify({ at: peta.at, ringkas: peta.ringkas, genting: kemampuan.filter((k) => k.status !== 'LENGKAP').map((k) => k.id) }) + '\n');
  } catch { /* disk penuh — denyut berikutnya mencoba */ }
  return peta;
}

export function bacaPetaJalur(): PetaJalur | null {
  try {
    if (!fs.existsSync(F_PETA)) return null;
    return JSON.parse(fs.readFileSync(F_PETA, 'utf8')) as PetaJalur;
  } catch { return null; }
}
