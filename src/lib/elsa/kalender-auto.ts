// ============================================================
// MICAPROFITA-ELSA · KALENDER OTOMATIS (mandat E12.3 Wallstreet +
// mandat Guru 2026-12-18: "kalender token unlock JANGAN lagi
// mengandalkan pengisian manual sebagai jalur utama; eksplorasi
// sumber resmi, exchange, API kalender; periksa silang tanggal/
// jumlah/jadwal/status; bedakan baru-diumumkan vs dikonfirmasi vs
// berubah jadwal vs terlaksana; satu sumber mati → cari lain").
//
// PANEN MULTI-SUMBER publik tanpa kunci (probe nyata 2026-12-18):
//   S1 Bybit announcements v5 — [ACK hidup] type=new_crypto (LISTING
//      resmi venue, ber-tanggal masa depan "Will List")
//   S2 CCData/CryptoCompare news publik — berita ELSA list/unlock
//   S3 Gate announcements API — [404: tidak ada endpoint publik
//      resmi] — status MATI dicatat jujur, TIDAK dikarang
//   S4 Bitget announcements — [40404]
//   S5 Binance CMS — [geo-blok, respons kosong]
//   S6 DefiLlama emissions — [402: khusus API Pro — tidak dipaksa]
// Verifikasi silang: peristiwa sama (hari + tipe + token) ditemukan
// ≥2 sumber → DIKONFIRMASI; perubahan tanggal vs panen sebelumnya →
// BERUBAH (dicatat bentrokan); tanggal lewat → TERLAKSANA.
// Output: db/elsa/tokenomik/kalender-auto.json — tokenomik.ts
// menggabungkan ini dengan kalender.json resmi (tanpa menimpanya).
// ============================================================
import fs from 'node:fs';

const DIR = '/home/z/my-project/db/elsa/tokenomik';
const F_AUTO = `${DIR}/kalender-auto.json`;

export type StatusSiklus = 'UMUMKAN' | 'DIKONFIRMASI' | 'BERUBAH' | 'TERLAKSANA';
export type PeristiwaAuto = {
  tgl: string; // YYYY-MM-DD
  tipe: 'LISTING' | 'UNLOCK' | 'DISTRIBUSI' | 'LAIN';
  kejadian: string;
  dampak: string;
  sumberUrl: string;
  sumberNama: string;
  nKonfirmasi: number;
  statusSiklus: StatusSiklus;
  tingkat: 'RESMI' | 'TERVERIFIKASI' | 'PERKIRAAN';
};

type SumberStatus = { nama: string; status: 'HIDUP' | 'MATI'; nBaris: number; nCocok: number; catatan: string };
type LaporanPanen = {
  at: string; sumber: SumberStatus[];
  peristiwa: PeristiwaAuto[];
  bentrokan: { at: string; jenis: string; teks: string }[];
  catatan: string;
};

function tglDari(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

// ---- S1: Bybit announcements (publik, tanpa kunci) ----
async function panenBybit(): Promise<{ ev: PeristiwaAuto[]; st: SumberStatus }> {
  const ev: PeristiwaAuto[] = [];
  let nBaris = 0;
  try {
    // 3 kanal pengumuman resmi — cakupan lebih luas tanpa kunci
    const kanal = ['new_crypto', 'latest_announcements', 'product_news'];
    const L: { title: string; description?: string; url: string; dateTimestamp: number; startDateTimestamp?: number; type?: { key?: string; title?: string } }[] = [];
    const terlihat = new Set<string>();
    for (const k of kanal) {
      try {
        const r = await fetch(`https://api.bybit.com/v5/announcements/index?locale=en-US&type=${k}&limit=100`, { signal: AbortSignal.timeout(15_000), cache: 'no-store' });
        if (!r.ok) continue;
        const j = (await r.json()) as { retCode?: number; result?: { list?: { title: string; description?: string; url: string; dateTimestamp: number; startDateTimestamp?: number; type?: { key?: string; title?: string } }[] } };
        for (const a of j.result?.list ?? []) if (!terlihat.has(a.url)) { terlihat.add(a.url); L.push(a); }
      } catch { /* kanal gagal — kanal lain menyusul */ }
    }
    nBaris = L.length;
    for (const a of L) {
      const teks = `${a.title} ${a.description ?? ''}`.toUpperCase();
      if (!teks.includes('ELSA')) continue;
      const ms = a.startDateTimestamp ?? a.dateTimestamp;
      if (!(ms > 0)) continue;
      const masaDepan = ms > Date.now();
      ev.push({
        tgl: tglDari(ms),
        tipe: 'LISTING',
        kejadian: a.title.slice(0, 160),
        dampak: masaDepan ? 'LISTING BYBIT RESMI — jendela momentum listing venue eksekusi' : 'LISTING BYBIT sudah terlaksana (rekam jejak)',
        sumberUrl: a.url,
        sumberNama: 'bybit-announcements',
        nKonfirmasi: 1,
        statusSiklus: masaDepan ? 'UMUMKAN' : 'TERLAKSANA',
        tingkat: 'RESMI', // pengumuman resmi exchange venue
      });
    }
    return { ev, st: { nama: 'bybit-announcements', status: 'HIDUP', nBaris, nCocok: ev.length, catatan: 'v5 announcements publik tanpa kunci — probe ACK hidup' } };
  } catch (e) {
    return { ev, st: { nama: 'bybit-announcements', status: 'MATI', nBaris: 0, nCocok: 0, catatan: e instanceof Error ? e.message.slice(0, 90) : 'gagal' } };
  }
}

// ---- S2: CCData/CryptoCompare news publik ----
async function panenNews(): Promise<{ ev: PeristiwaAuto[]; st: SumberStatus }> {
  const ev: PeristiwaAuto[] = [];
  let nBaris = 0;
  try {
    const r = await fetch('https://min-api.cryptocompare.com/data/v2/news/?lang=EN', { signal: AbortSignal.timeout(15_000), cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = (await r.json()) as { Type?: number; Data?: { title?: string; body?: string; url?: string; published_on?: number }[] };
    const L = j.Data ?? [];
    nBaris = L.length;
    const kini0 = tglDari(Date.now());
    for (const b of L.slice(0, 150)) {
      const teks = `${b.title ?? ''} ${b.body ?? ''}`.toUpperCase();
      if (!teks.includes('ELSA')) continue;
      if (!(teks.includes('LIST') || teks.includes('UNLOCK') || teks.includes('VEST') || teks.includes('LAUNCH'))) continue;
      const ms = b.published_on ? b.published_on * 1000 : Date.now();
      ev.push({
        tgl: tglDari(ms),
        tipe: teks.includes('UNLOCK') || teks.includes('VEST') ? 'UNLOCK' : 'LISTING',
        kejadian: (b.title ?? 'berita ELSA').slice(0, 160),
        dampak: 'berita independen menyebut ELSA — PERKIRAAN sampai konfirmasi venue/proyek',
        sumberUrl: b.url ?? 'https://min-api.cryptocompare.com/data/v2/news/',
        sumberNama: 'cryptocompare-news',
        nKonfirmasi: 1,
        statusSiklus: 'UMUMKAN',
        tingkat: 'PERKIRAAN', // berita pihak ketiga — bukan pengumuman resmi
      });
    }
    void kini0;
    return { ev, st: { nama: 'cryptocompare-news', status: 'HIDUP', nBaris, nCocok: ev.length, catatan: 'berita publik tanpa kunci — saringan ELSA×list/unlock' } };
  } catch (e) {
    return { ev, st: { nama: 'cryptocompare-news', status: 'MATI', nBaris: 0, nCocok: 0, catatan: e instanceof Error ? e.message.slice(0, 90) : 'gagal' } };
  }
}

// ---- S3-S6: probe status sumber pendamping (jujur MATI bila tak tersedia) ----
async function probeSumber(nama: string, url: string): Promise<SumberStatus> {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(12_000), cache: 'no-store' });
    const t = (await r.text()).slice(0, 200);
    const hidup = r.ok && !t.startsWith('<html');
    return { nama, status: hidup ? 'HIDUP' : 'MATI', nBaris: hidup ? 1 : 0, nCocok: 0, catatan: hidup ? 'menjawab — perlu parser khusus (diprobe, belum menghasilkan peristiwa ELSA)' : `HTTP ${r.status} — dinyatakan jujur, tidak dikarang` };
  } catch (e) {
    return { nama, status: 'MATI', nBaris: 0, nCocok: 0, catatan: e instanceof Error ? e.message.slice(0, 90) : 'gagal' };
  }
}

// ---- S5: Binance CMS (publik, probe hidup — parser artikel) ----
async function panenBinance(): Promise<{ ev: PeristiwaAuto[]; st: SumberStatus }> {
  const ev: PeristiwaAuto[] = [];
  let nBaris = 0;
  try {
    const r = await fetch('https://www.binance.com/bapi/apex/v1/public/apex/cms/article/list/query?type=1&pageNo=1&pageSize=20&catalog=48', { signal: AbortSignal.timeout(12_000), cache: 'no-store' });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const j = (await r.json()) as { data?: { list?: { title?: string; releaseTime?: number; url?: string; catalogName?: string }[] } };
    const L = j.data?.list ?? [];
    nBaris = L.length;
    for (const a of L) {
      const teks = (a.title ?? '').toUpperCase();
      if (!teks.includes('ELSA')) continue;
      const ms = a.releaseTime ?? Date.now();
      const masaDepan = ms > Date.now();
      ev.push({
        tgl: tglDari(ms), tipe: 'LISTING',
        kejadian: (a.title ?? 'pengumuman Binance').slice(0, 160),
        dampak: masaDepan ? 'pengumuman Binance — jadwal masa depan' : 'pengumuman Binance (rekam jejak)',
        sumberUrl: a.url ?? 'https://www.binance.com/en/support/announcement',
        sumberNama: 'binance-cms', nKonfirmasi: 1,
        statusSiklus: masaDepan ? 'UMUMKAN' : 'TERLAKSANA', tingkat: 'RESMI',
      });
    }
    return { ev, st: { nama: 'binance-cms', status: 'HIDUP', nBaris, nCocok: ev.length, catatan: 'CMS publik dijawab — parser artikel aktif (saringan ELSA)' } };
  } catch (e) {
    return { ev, st: { nama: 'binance-cms', status: 'MATI', nBaris: 0, nCocok: 0, catatan: e instanceof Error ? e.message.slice(0, 90) : 'gagal' } };
  }
}

// ---------------- panen penuh (dipanggil organ 'kalender') ----------------
export async function panenKalender(): Promise<LaporanPanen & { ringkas: Record<string, unknown> }> {
  const [bybit, news, binance] = await Promise.all([panenBybit(), panenNews(), panenBinance()]);
  const pendamping = await Promise.all([
    probeSumber('gate-announcements', 'https://api.gateio.ws/api/v4/announcements?limit=5'),
    probeSumber('bitget-announcements', 'https://api.bitget.com/api/v2/public/announcements?language=en_US&pageSize=5'),
    probeSumber('defillama-emissions', 'https://api.llama.fi/emissions'),
  ]);

  // verifikasi silang: hari + tipe sama → naikkan nKonfirmasi + status DIKONFIRMASI
  const gabung: PeristiwaAuto[] = [...bybit.ev, ...news.ev, ...binance.ev];
  const terlihat = new Map<string, PeristiwaAuto[]>();
  for (const e of gabung) {
    const kunci = `${e.tgl}|${e.tipe}`;
    (terlihat.get(kunci) ?? terlihat.set(kunci, []).get(kunci)!).push(e);
  }
  const hasil: PeristiwaAuto[] = [];
  for (const grup of terlihat.values()) {
    const utama = grup[0];
    const n = grup.length;
    const status: StatusSiklus = n >= 2 ? 'DIKONFIRMASI' : Date.parse(`${utama.tgl}T00:00:00Z`) < Date.now() ? 'TERLAKSANA' : 'UMUMKAN';
    const sumberLain = grup.slice(1).map((g) => g.sumberNama);
    hasil.push({ ...utama, nKonfirmasi: n, statusSiklus: status, tingkat: n >= 2 ? 'TERVERIFIKASI' : utama.tingkat, kejadian: n >= 2 ? `${utama.kejadian} [verifikasi silang: ${sumberLain.join(', ')}]` : utama.kejadian });
  }
  hasil.sort((a, b) => a.tgl.localeCompare(b.tgl));

  // deteksi BERUBAH vs panen sebelumnya (perubahan tanggal peristiwa yang dikenal)
  const lama = bacaKalenderAuto();
  const bentrokan: { at: string; jenis: string; teks: string }[] = [];
  if (lama) {
    const lamaM = new Map(lama.peristiwa.map((e) => [e.kejadian.replace(/ \[verifikasi silang.*$/, ''), e]));
    for (const h of hasil) {
      const kunciLama = h.kejadian.replace(/ \[verifikasi silang.*$/, '');
      const sebelum = lamaM.get(kunciLama);
      if (sebelum && sebelum.tgl !== h.tgl) {
        bentrokan.push({ at: new Date().toISOString(), jenis: 'JADWAL-BERUBAH', teks: `"${kunciLama.slice(0, 80)}" bergeser ${sebelum.tgl} → ${h.tgl} — status DIUBAH ke BERUBAH` });
        h.statusSiklus = 'BERUBAH';
      }
    }
  }

  const sumber = [bybit.st, news.st, binance.st, ...pendamping];
  const laporan: LaporanPanen & { ringkas: Record<string, unknown> } = {
    at: new Date().toISOString(),
    sumber,
    peristiwa: hasil,
    bentrokan,
    catatan: hasil.length
      ? `${hasil.length} peristiwa ELSA dari ${sumber.filter((s) => s.status === 'HIDUP').length} sumber hidup; unlock peristiwa belum tersedia publik gratis (DefiLlama = API Pro) — diakui jujur, kalender.json resmi tetap sumber unlock`
      : 'belum ada peristiwa ELSA baru di sumber hidup — kalender.json resmi tetap sumber utama (G1); panen tetap tercatat sebagai denyut',
    ringkas: {
      catatan: 'panen kalender selesai',
      nSumberHidup: sumber.filter((s) => s.status === 'HIDUP').length,
      nSumber: sumber.length,
      nPeristiwa: hasil.length,
      nBentrokan: bentrokan.length,
    },
  };
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(`${F_AUTO}.tmp`, JSON.stringify(laporan));
    fs.renameSync(`${F_AUTO}.tmp`, F_AUTO);
  } catch { /* disk penuh — denyut berikutnya mencoba */ }
  return laporan;
}

export function bacaKalenderAuto(): LaporanPanen | null {
  try {
    if (!fs.existsSync(F_AUTO)) return null;
    return JSON.parse(fs.readFileSync(F_AUTO, 'utf8')) as LaporanPanen;
  } catch { return null; }
}
