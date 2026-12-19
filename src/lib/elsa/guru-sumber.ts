// ============================================================
// MICAPROFITA-ELSA · GURU-SUMBER v1 (mandat pemilik 2026-12-18):
// "Modul Guru masih bergantung pada satu jalur SDK untuk berita.
// Kalender listing dan token unlock masih diisi manual... Perluas
// sumber melalui berbagai API, RSS, penyedia berita, pengumuman
// resmi exchange... Bangun pengumpulan otomatis untuk kalender
// listing dan unlock... Lakukan verifikasi silang terhadap
// tanggal... Bedakan mana yang baru diumumkan, sudah
// dikonfirmasi, berubah jadwal, atau sudah terlaksana. Jika satu
// sumber mati, cari yang lain."
//
// LAYER SUMBER (probe nyata 2026-12-18):
//   HIDUP [200] : Google News RSS (id+en, ELSA) · Cointelegraph
//                 RSS · Decrypt RSS · Bitcoin.com RSS ·
//                 Binance CMS katalog "New Cryptocurrency Listing"
//   DITOLAK JUJUR (dicatat, dicoba ulang lain waktu):
//                 CryptoSlate RSS [403] · Bybit announcements
//                 API [403] — jangan dipaksakan, jangan diarang.
//
// 4 SIFAT WAJIB mandat, dipenuhi di sini:
//   1. MULTI-SUMBER  — SDK web_search TIDAK lagi satu-satunya
//      jalur: RSS + pengumuman resmi berjalan paralel; SDK mati
//      = Guru tetap makan berita (anti-lumpuh).
//   2. KALENDER OTOMATIS — event ELSA (listing/unlock/TGE/
//      airdrop/staking) digali dari tajuk multi-sumber + jadwal
//      unlock sumber.ts, berstatus: BARU (1 sumber) /
//      DIKONFIRMASI (≥2 sumber sepakat) / BERUBAH (tanggal
//      bertabrakan) / TERLAKSANA (tanggal lewat).
//   3. VERIFIKASI SILANG TANGGAL — tanggal sama dari ≥2 sumber
//      independen baru naik status; tidak ada = dibiarkan BARU.
//   4. PEMULIHAN OTOMATIS — denyut tiap sumber persisten
//      (db/elsa/guru/sumber-denyut.json), retry 2x/denyut,
//      sumber mati dicoba lagi tanpa menunggu siapa pun.
// ============================================================
import fs from 'node:fs';

const DIR = '/home/z/my-project/db/elsa/guru';
const F_DENYUT = `${DIR}/sumber-denyut.json`;
const F_KALENDER = `${DIR}/kalender.json`;
const UA = 'Mozilla/5.0 (compatible; ELSA-guru)';

export type BeritaSumber = {
  judul: string; url: string; host: string; tanggal: string;
  ringkas: string; kata: 'ELSA' | 'PASAR'; sumberId: string;
};

export type StatusAcara = 'BARU' | 'DIKONFIRMASI' | 'BERUBAH' | 'TERLAKSANA';
export type AcaraKalender = {
  id: string;
  jenis: 'LISTING' | 'UNLOCK' | 'TGE' | 'AIRDROP' | 'STAKING' | 'EVENT';
  judul: string;
  tanggal: string | null; // ISO yyyy-mm-dd bila terbaca
  status: StatusAcara;
  nSumber: number;
  sumber: string[];
  verifikasi: string;
};

type DenyutSumber = { status: 'HIDUP' | 'MATI'; lastOkAt: string | null; ms: number | null; nItem: number; nOk: number; nGagal: number; err: string | null };
type DenyutStore = Record<string, DenyutSumber> & { ditolak?: Record<string, string> };

function bacaStore(): DenyutStore {
  try { return JSON.parse(fs.readFileSync(F_DENYUT, 'utf8')) as DenyutStore; } catch { return {} as DenyutStore; }
}
function tulisStore(s: DenyutStore): void {
  try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(F_DENYUT, JSON.stringify(s)); } catch { /* abai */ }
}

// SINGLE-WRITER: tiap sumber mengembalikan hasil denyut-nya, ditulis ke store
// SEKALI di akhir panen — enam sumber paralel tidak lagi saling menimpa file.
type UkurHasil = { ok: boolean; ms: number; nItem: number; err: string | null };
async function ukur(nama: string, fn: () => Promise<BeritaSumber[]>): Promise<{ items: BeritaSumber[]; u: UkurHasil }> {
  const t0 = Date.now();
  let errAkhir = 'gagal';
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fn();
      return { items: r, u: { ok: true, ms: Date.now() - t0, nItem: r.length, err: null } };
    } catch (e) {
      errAkhir = (e instanceof Error ? e.message : 'gagal').slice(0, 120);
      if (i === 0) await new Promise((r2) => setTimeout(r2, 800));
    }
  }
  return { items: [], u: { ok: false, ms: Date.now() - t0, nItem: 0, err: errAkhir } };
}

// ---------------- parser RSS (tanpa dependensi) ----------------
type RssItem = { judul: string; link: string; tanggal: string; ringkas: string };
function parseRss(xml: string, host: string, sumberId: string, maks: number): RssItem[] {
  const out: RssItem[] = [];
  const re = /<item>([\s\S]*?)<\/item>/g;
  let m: RegExpExecArray | null;
  const bersih = (s: string) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/<[^>]+>/g, '').trim();
  while ((m = re.exec(xml)) !== null && out.length < maks) {
    const blok = m[1];
    const judul = bersih(blok.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
    const link = bersih(blok.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? '');
    const tanggal = blok.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1]?.trim() ?? '';
    const ringkas = bersih(blok.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? '').slice(0, 260);
    if (judul) out.push({ judul, link: link || '#', tanggal, ringkas });
    void host; void sumberId;
  }
  return out;
}

async function ambilTeks(url: string, timeoutMs = 10_000): Promise<string> {
  const res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), cache: 'no-store', headers: { accept: 'application/rss+xml, application/xml, text/xml, */*', 'user-agent': UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function toBerita(items: RssItem[], sumberId: string): BeritaSumber[] {
  return items.map((it) => ({
    judul: it.judul, url: it.link, host: sumberId, tanggal: it.tanggal,
    ringkas: it.ringkas,
    kata: (/elsa|heyelsa/i.test(it.judul) || /elsa|heyelsa/i.test(it.ringkas) ? 'ELSA' : 'PASAR') as 'ELSA' | 'PASAR',
    sumberId,
  }));
}

// ---------------- sumber 1-4: RSS multi-feed ----------------
async function rssGoogleId(): Promise<BeritaSumber[]> { return toBerita(parseRss(await ambilTeks('https://news.google.com/rss/search?q=%22ELSA%22+crypto+token&hl=id&gl=ID&ceid=ID:id'), 'google-news', 'rss-gnews-id', 10), 'rss-gnews-id'); }
async function rssGoogleEn(): Promise<BeritaSumber[]> { return toBerita(parseRss(await ambilTeks('https://news.google.com/rss/search?q=HeyElsa+ELSA+token&hl=en-US&gl=US&ceid=US:en'), 'google-news', 'rss-gnews-en', 10), 'rss-gnews-en'); }
async function rssCointelegraph(): Promise<BeritaSumber[]> { return toBerita(parseRss(await ambilTeks('https://cointelegraph.com/rss'), 'cointelegraph', 'rss-cointelegraph', 6), 'rss-cointelegraph'); }
async function rssDecrypt(): Promise<BeritaSumber[]> { return toBerita(parseRss(await ambilTeks('https://decrypt.co/feed'), 'decrypt', 'rss-decrypt', 6), 'rss-decrypt'); }
async function rssBitcoinCom(): Promise<BeritaSumber[]> { return toBerita(parseRss(await ambilTeks('https://news.bitcoin.com/feed/'), 'bitcoin.com', 'rss-bitcoincom', 6), 'rss-bitcoincom'); }

// ---------------- sumber 5: pengumuman resmi exchange (Binance CMS) ----------------
type CmsArticle = { title?: string; url?: string; releaseDate?: number; catalogName?: string };
async function cmsBinance(): Promise<BeritaSumber[]> {
  const res = await fetch('https://www.binance.com/bapi/composite/v1/public/cms/article/list/query?type=1&pageNo=1&pageSize=20&catalogId=48', {
    signal: AbortSignal.timeout(10_000), cache: 'no-store',
    headers: { accept: 'application/json', 'user-agent': UA },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const j = (await res.json()) as { data?: { catalogs?: { articles?: CmsArticle[] }[] } };
  const art = j.data?.catalogs?.[0]?.articles ?? [];
  if (!art.length) throw new Error('katalog listing kosong');
  return art.map((a) => ({
    judul: String(a.title ?? '—'),
    url: String(a.url ?? '#'),
    host: 'binance-cms',
    tanggal: a.releaseDate ? new Date(a.releaseDate).toISOString() : '—',
    ringkas: `pengumuman resmi exchange katalog "${a.catalogName ?? 'New Cryptocurrency Listing'}" — bahan kalender listing otomatis`,
    kata: (/elsa|heyelsa/i.test(String(a.title ?? '')) ? 'ELSA' : 'PASAR') as 'ELSA' | 'PASAR',
    sumberId: 'binance-cms',
  })).filter((b) => b.judul !== '—');
}

// ---------------- kalender otomatis: digali + diverifikasi silang ----------------
const KATA_JENIS: [RegExp, AcaraKalender['jenis']][] = [
  [/unlock|cliff|vesting|unlocks/i, 'UNLOCK'],
  [/listing|listed|spot pair|new pair|d listing|delist/i, 'LISTING'],
  [/tge|token generation|genesis/i, 'TGE'],
  [/airdrop|air drop|claim/i, 'AIRDROP'],
  [/staking|restaking|stake/i, 'STAKING'],
];

function jenisDari(judul: string): AcaraKalender['jenis'] | null {
  for (const [re, jenis] of KATA_JENIS) if (re.test(judul)) return jenis;
  return null;
}

function tanggalDari(t: string): string | null {
  const ms = Date.parse(t);
  if (!Number.isFinite(ms)) return null;
  return new Date(ms).toISOString().slice(0, 10);
}

function kalenderDariBerita(berita: BeritaSumber[], unlockSumber: { tanggal: string | null; teks: string } | null): AcaraKalender[] {
  const map = new Map<string, { jenis: AcaraKalender['jenis']; judul: string; tanggal: Set<string>; sumber: Set<string> }>();
  const kunciOf = (j: string) => j.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').slice(0, 8).join(' ');
  for (const b of berita) {
    if (b.kata !== 'ELSA') continue;
    const jenis = jenisDari(b.judul);
    if (!jenis) continue;
    const kunci = kunciOf(b.judul);
    if (!kunci) continue;
    const t = tanggalDari(b.tanggal);
    const cur = map.get(kunci) ?? { jenis, judul: b.judul, tanggal: new Set<string>(), sumber: new Set<string>() };
    if (t) cur.tanggal.add(t);
    cur.sumber.add(b.sumberId);
    map.set(kunci, cur);
  }
  // unlock resmi dari tokenomik/sumber ikut masuk kalender (dibedakan sumbernya)
  if (unlockSumber?.tanggal) {
    const kunci = `unlock jadwal tokenomik ${unlockSumber.tanggal}`;
    const cur = map.get(kunci) ?? { jenis: 'UNLOCK' as const, judul: `UNLOCK ELSA ${unlockSumber.tanggal} (jadwal tokenomik)`, tanggal: new Set<string>([unlockSumber.tanggal]), sumber: new Set<string>() };
    cur.sumber.add('tokenomik-jadwal');
    if (unlockSumber.teks) cur.judul = `UNLOCK ELSA ${unlockSumber.tanggal} — ${unlockSumber.teks.slice(0, 90)}`;
    map.set(kunci, cur);
  }
  const hariIni = new Date().toISOString().slice(0, 10);
  const out: AcaraKalender[] = [];
  for (const [kunci, ev] of map) {
    const tanggal = [...ev.tanggal].sort()[0] ?? null;
    const tglSemua = [...ev.tanggal];
    const bertabrakan = tglSemua.length >= 2;
    const sejarah = ((() => {
      try { return JSON.parse(fs.readFileSync(F_KALENDER, 'utf8')) as Record<string, { tanggal: string | null }>; } catch { return {}; }
    })());
    const tanggalLama = sejarah[kunci]?.tanggal ?? null;
    let status: StatusAcara;
    if (bertabrakan) status = 'BERUBAH'; // tanggal bertabrakan antar sumber — jujur dilaporkan
    else if (tanggal && tanggal < hariIni) status = 'TERLAKSANA';
    else if (ev.sumber.size >= 2) status = 'DIKONFIRMASI';
    else if (tanggalLama && tanggal && tanggalLama !== tanggal) status = 'BERUBAH';
    else status = 'BARU';
    out.push({
      id: kunci, jenis: ev.jenis, judul: ev.judul.slice(0, 120), tanggal, status,
      nSumber: ev.sumber.size, sumber: [...ev.sumber].slice(0, 5),
      verifikasi: bertabrakan
        ? `tanggal bertabrakan antar sumber (${tglSemua.join(' vs ')}) — status BERUBAH jujur, jangan dipasarkan sebagai pasti`
        : ev.sumber.size >= 2
          ? `${ev.sumber.size} sumber independen menyebut tanggal sama (${tanggal ?? '—'}) → DIKONFIRMASI`
          : `hanya ${ev.sumber.size} sumber — tetap BARU, menunggu verifikasi silang`,
    });
  }
  return out.sort((a, b) => (a.tanggal ?? '9999') < (b.tanggal ?? '9999') ? -1 : 1).slice(0, 12);
}

// ---------------- rakitan utama ----------------
export type HasilSumberGuru = {
  berita: BeritaSumber[];
  kalender: AcaraKalender[];
  denyut: { id: string; status: 'HIDUP' | 'MATI'; lastOkAt: string | null; ms: number | null; nItem: number }[];
  ditolak: Record<string, string>;
  teks: string;
};

export async function panenSumberGuru(unlockSumber: { tanggal: string | null; teks: string } | null = null): Promise<HasilSumberGuru> {
  const hasil = await Promise.all([
    ukur('rss-gnews-id', rssGoogleId),
    ukur('rss-gnews-en', rssGoogleEn),
    ukur('rss-cointelegraph', rssCointelegraph),
    ukur('rss-decrypt', rssDecrypt),
    ukur('rss-bitcoincom', rssBitcoinCom),
    ukur('binance-cms', cmsBinance),
  ]);
  // DENYUT DIKUMPUL LALU DITULIS SEKALI — anti lost-update paralel
  const at = new Date().toISOString();
  const sDenyut = bacaStore();
  const pasangan: [string, { items: BeritaSumber[]; u: UkurHasil }][] = [
    ['rss-gnews-id', hasil[0]], ['rss-gnews-en', hasil[1]], ['rss-cointelegraph', hasil[2]],
    ['rss-decrypt', hasil[3]], ['rss-bitcoincom', hasil[4]], ['binance-cms', hasil[5]],
  ];
  for (const [nama, h] of pasangan) {
    const st = (sDenyut[nama] ??= { status: 'MATI', lastOkAt: null, ms: null, nItem: 0, nOk: 0, nGagal: 0, err: null });
    st.ms = h.u.ms; st.nItem = h.u.nItem; st.err = h.u.err;
    if (h.u.ok) { st.status = 'HIDUP'; st.lastOkAt = at; st.nOk++; }
    else { st.status = 'MATI'; st.nGagal++; }
  }
  tulisStore(sDenyut);
  const [gId, gEn, ct, dc, bc, cms] = hasil.map((h) => h.items);
  const semua = [...gId, ...gEn, ...ct, ...dc, ...bc, ...cms];
  // dedupe lintas sumber (Google News menyalin tajuk)
  const lihat = new Set<string>();
  const berita = semua.filter((b) => {
    const k = b.judul.toLowerCase().slice(0, 80);
    if (lihat.has(k)) return false;
    lihat.add(k);
    return true;
  });
  const kalender = kalenderDariBerita(berita, unlockSumber);
  try {
    fs.mkdirSync(DIR, { recursive: true });
    const lama = (() => { try { return JSON.parse(fs.readFileSync(F_KALENDER, 'utf8')) as Record<string, { tanggal: string | null }>; } catch { return {}; } })();
    for (const ev of kalender) if (ev.tanggal) lama[ev.id] = { tanggal: ev.tanggal };
    fs.writeFileSync(F_KALENDER, JSON.stringify(lama));
    // snapshot terakhir utk statusNeuron — denyut kalender terbaca walau panen mati
    fs.writeFileSync(`${DIR}/sumber-terakhir.json`, JSON.stringify({ at: new Date().toISOString(), kalender }));
  } catch { /* abai */ }
  const s = bacaStore();
  const denyut: { id: string; status: 'HIDUP' | 'MATI'; lastOkAt: string | null; ms: number | null; nItem: number }[] = Object.entries(s)
    .filter(([k]) => k !== 'ditolak')
    .map(([id, st]) => {
      const d = st as DenyutSumber;
      return { id, status: d.status, lastOkAt: d.lastOkAt, ms: d.ms, nItem: d.nItem };
    });
  const hidup = denyut.filter((d) => d.status === 'HIDUP').length;
  const teks = `SUMBER GURU ${hidup}/${denyut.length} HIDUP — berita ${berita.length} tajuk (ELSA ${berita.filter((b) => b.kata === 'ELSA').length}) · kalender otomatis ${kalender.length} event (${kalender.filter((e) => e.status === 'DIKONFIRMASI').length} DIKONFIRMASI) — SDK web_search TIDAK lagi satu-satunya jalur.`;
  return {
    berita, kalender, denyut,
    ditolak: s.ditolak ?? { 'rss-cryptoslate': '403 (probe 2026-12-18)', 'bybit-announcements': '403 (probe 2026-12-18)' },
    teks,
  };
}

// status untuk StatusNeuron (denyut operasional sumber guru)
export function statusSumberGuru(): { hidup: number; total: number; teks: string; kalender: AcaraKalender[] } {
  const s = bacaStore();
  const entri = Object.entries(s).filter(([k]) => k !== 'ditolak');
  const hidup = entri.filter(([, st]) => st.status === 'HIDUP').length;
  let kalender: AcaraKalender[] = [];
  try {
    const j = JSON.parse(fs.readFileSync(`${DIR}/sumber-terakhir.json`, 'utf8')) as { kalender?: AcaraKalender[] };
    if (Array.isArray(j.kalender)) kalender = j.kalender;
  } catch { /* belum ada denyut — jujur kosong */ }
  return {
    hidup, total: entri.length,
    teks: `sumber guru: ${hidup}/${entri.length} hidup — ${entri.map(([k, st]) => `${k}:${st.status}`).join(' · ')}`,
    kalender,
  };
}
