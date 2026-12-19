// ============================================================
// MICAPROFITA-ELSA · OTAK JARINGAN SUMBER E9 (v2, mandat
// 2026-12-18 trace 1a28782ef4a5a4ed): "Sumber (E9) belum
// terintegrasi dengan sejumlah penyedia data penting... Sistem
// wajib secara aktif mengeksplorasi sebanyak mungkin sumber lain
// yang relevan. API publik. WebSocket. Endpoint alternatif.
// Penyedia data independen. Sumber yang bisa diakses tanpa API
// key... Target akhirnya jaringan sumber data yang luas, beragam,
// saling melengkapi, dan tidak bergantung pada satu exchange
// maupun satu penyedia API."
//
// BATAS YANG DIPEGANG: hanya jalur PUBLIK TANPA-KUNCI yang sah.
// Bypass autentikasi / jalur tikus tidak digarap — dan tidak
// perlu: probe nyata 2026-12-18 (scripts/probe-jaringan-e9.mjs)
// membuktikan jalur sah masih lebar.
//
//   SENTIMEN  : Fear & Greed alternative.me — [200] FNG 8 "Extreme Fear"
//   HARGA     : DeFiLlama coins (base:ELSA, confidence 0.999)
//               CoinPaprika ticker elsa-heyelsa (rank 441, vol $23jt)
//   ON-CHAIN  : Blockscout Base token-info + top-holders — [200]
//               (sebelumnya diblok Cloudflare, KINI TERBUKA):
//               69.592 holder, label metadata dompet
//               ("Gate 5"/"Exchange"/"SablierLockup"), supply terbakar
//   BERITA    : Google News RSS (ELSA) · Cointelegraph RSS · Decrypt RSS
//               (padanan CryptoPanic tanpa token)
//   KONTEKS   : DeFiLlama chains (TVL Base)
//   DITOLAK JUJUR (tidak dipaksa): CryptoCompare 401 · CoinCap 401 ·
//               Ankr 403 · CoinLore 404 · CoinDesk RSS 403
//
// TIGA SIFAT WAJIB per mandat, dipenuhi di sini:
//   1. PEMERIKSAAN KUALITAS — tiap payload divalidasi bentuk/rentang;
//      data busuk ditolak jadi MATI, bukan ditelan.
//   2. PEMBANDING & VALIDASI SILANG — harga ketiga/keempat (LLAMA,
//      Paprika) memotong monopoli Bybit/CG; bentrokan otomatis bila
//      selisih melewati ambang.
//   3. PEMULIHAN OTOMATIS — tiap sumber dicoba ulang 2x per detak
//      (jarak 900ms) + denyut riwayat 24 detak persisten; mati satu
//      detak tidak mematikan jaringan, detak berikutnya mencoba lagi.
// ============================================================
import type { BarisMatriks, BentrokanSumber, DetakSumber, SuaraSumber, SumberKesaksian } from './sumber';

// store denyut — bentuk struktur sama dengan sumber.ts (dilempar referensi,
// satu file db/elsa/sumber_denyut.json, tanpa siklus runtime)
type Store = { riwayat: Record<string, DetakSumber[]>; updateTerakhir: string };

export type JaringanDenyut = { id: string; label: string };
export type JaringanHasil = {
  matriks: BarisMatriks[];
  suara: SuaraSumber[];
  kesaksian: SumberKesaksian[];
  bentrokan: BentrokanSumber[];
  catatan: string[];
  denyut: JaringanDenyut[];
};

const KONTRAK = '0x29cC30f9D113B356Ce408667aa6433589CeCBDcA';
const WEI18 = BigInt('1000000000000000000'); // BigInt('…') bukan literal — aman utk target < ES2020
const UA_PROBE = 'Mozilla/5.0 (compatible; ELSA-jaringan)'; // UA yang terbukti menembus Blockscout/Cloudflare
const num = (v: unknown): number | null => {
  const n = typeof v === 'string' ? Number(v) : typeof v === 'number' ? v : NaN;
  return Number.isFinite(n) ? n : null;
};
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const nowIso = () => new Date().toISOString();
const fmtId = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 0 });

async function ambilJsonJ(url: string, timeoutMs = 11_000): Promise<unknown> {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ac.signal, cache: 'no-store', headers: { accept: 'application/json', 'user-agent': UA_PROBE } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

// PEMULIHAN OTOMATIS: 2 percobaan per detak + catat denyut persisten
// (detak SUKSES pun dicatat — riwayat 24 detak jadi rekam kesehatan jujur)
function capStore(store: Store, id: string): void {
  const arr = store.riwayat[id] ?? [];
  if (arr.length > 24) arr.splice(0, arr.length - 24);
}
async function ukurJ<T>(store: Store, id: string, fn: () => Promise<T>): Promise<T | null> {
  const t0 = Date.now();
  for (let i = 0; i < 2; i++) {
    try {
      const r = await fn();
      (store.riwayat[id] ??= []).push({ at: nowIso(), ok: true, ms: Date.now() - t0 });
      capStore(store, id);
      return r;
    } catch {
      if (i === 0) await new Promise((r) => setTimeout(r, 900)); // napas pendek, coba lagi
    }
  }
  (store.riwayat[id] ??= []).push({ at: nowIso(), ok: false, ms: Date.now() - t0 });
  capStore(store, id);
  return null;
}

// ---------------- fetcher 1: Fear & Greed (alternative.me) ----------------
type FngData = { nilai: number; label: string; kemarin: number | null; kemarinLusa: number | null };
async function ambilFng(): Promise<FngData> {
  const j = (await ambilJsonJ('https://api.alternative.me/fng/?limit=3')) as { data?: { value?: string; value_classification?: string }[] };
  const d0 = j.data?.[0];
  const nilai = num(d0?.value);
  if (nilai === null || nilai < 0 || nilai > 100) throw new Error('fng: nilai di luar rentang 0-100');
  return {
    nilai,
    label: d0?.value_classification ?? '—',
    kemarin: num(j.data?.[1]?.value),
    kemarinLusa: num(j.data?.[2]?.value),
  };
}

// ---------------- fetcher 2: DeFiLlama harga on-chain Base ----------------
type LlamaHarga = { harga: number; confidence: number | null };
async function ambilLlamaHarga(): Promise<LlamaHarga> {
  const j = (await ambilJsonJ(`https://coins.llama.fi/prices/current/base:${KONTRAK}`)) as { coins?: Record<string, { price?: number; confidence?: number; symbol?: string }> };
  const c = j.coins?.[`base:${KONTRAK}`];
  const harga = num(c?.price);
  if (harga === null || harga <= 0) throw new Error('llama: harga kosong/negatif');
  if ((c?.symbol ?? 'ELSA') !== 'ELSA') throw new Error('llama: simbol bukan ELSA — payload busuk ditolak');
  return { harga, confidence: num(c?.confidence) };
}

// ---------------- fetcher 3: CoinPaprika ticker (agregator independen) ----------------
type Paprika = { harga: number; vol24: number; mcap: number; chg24: number; chg7d: number; rank: number; beta: number | null; umurMenit: number | null };
async function ambilPaprika(): Promise<Paprika> {
  const j = (await ambilJsonJ('https://api.coinpaprika.com/v1/tickers/elsa-heyelsa')) as {
    rank?: number; beta_value?: number; last_updated?: string;
    quotes?: { USD?: { price?: number; volume_24h?: number; market_cap?: number; percent_change_24h?: number; percent_change_7d?: number } };
  };
  const u = j.quotes?.USD ?? {};
  const harga = num(u.price);
  if (harga === null || harga <= 0) throw new Error('paprika: harga kosong');
  const umurMenit = j.last_updated ? (Date.now() - Date.parse(j.last_updated)) / 60_000 : null;
  if (umurMenit !== null && umurMenit > 720) throw new Error(`paprika: data basi ${Math.round(umurMenit)} menit — ditolak`); // >12h = busuk
  return {
    harga, vol24: num(u.volume_24h) ?? 0, mcap: num(u.market_cap) ?? 0,
    chg24: num(u.percent_change_24h) ?? 0, chg7d: num(u.percent_change_7d) ?? 0,
    rank: num(j.rank) ?? 0, beta: num(j.beta_value), umurMenit: umurMenit === null ? null : Math.max(0, Math.round(umurMenit)),
  };
}

// ---------------- fetcher 4: Blockscout Base (padanan Etherscan tanpa kunci) ----------------
type BsHolder = { hash: string; kontrak: boolean; tags: string[]; jml: number; sharePct: number };
type Blockscout = { holders: number | null; terbakar: number | null; supply: number | null; harga: number | null; top: BsHolder[]; top10Pct: number; whaleNonKontrakPct: number };
async function ambilBlockscout(): Promise<Blockscout> {
  const info = (await ambilJsonJ(`https://base.blockscout.com/api/v2/tokens/${KONTRAK}`)) as {
    total_supply?: string; burned_supply?: string; holders_count?: string | number; exchange_rate?: string;
  };
  const supplyWei = BigInt(info.total_supply ?? '0');
  if (supplyWei <= BigInt(0)) throw new Error('blockscout: total_supply kosong');
  const supply = Number(supplyWei / WEI18); // 18 desimal
  const h = (await ambilJsonJ(`https://base.blockscout.com/api/v2/tokens/${KONTRAK}/holders`)) as {
    items?: { address?: { hash?: string; is_contract?: boolean; metadata?: { tags?: Record<string, unknown>[] } }; value?: string }[];
  };
  const items = h.items ?? [];
  if (!items.length) throw new Error('blockscout: daftar holder kosong');
  const top: BsHolder[] = items.slice(0, 20).map((it) => {
    let jml = 0;
    try { jml = Number(BigInt(it.value ?? '0') / WEI18); } catch { jml = 0; }
    const tags = (it.address?.metadata?.tags ?? [])
      .map((t) => String((t as { display_name?: string; name?: string; text?: string }).display_name ?? (t as { name?: string }).name ?? (t as { text?: string }).text ?? ''))
      .filter((s) => s.length > 0);
    return { hash: (it.address?.hash ?? '').slice(0, 10), kontrak: !!it.address?.is_contract, tags, jml, sharePct: supply > 0 ? (jml / supply) * 100 : 0 };
  });
  const top10 = top.slice(0, 10);
  const top10Pct = top10.reduce((s, x) => s + x.sharePct, 0);
  const whaleNonKontrakPct = top10.filter((x) => !x.kontrak).reduce((s, x) => s + x.sharePct, 0);
  return {
    holders: num(info.holders_count),
    terbakar: info.burned_supply ? Number((BigInt(info.burned_supply) / WEI18)) : null,
    supply,
    harga: num(info.exchange_rate),
    top, top10Pct: Math.round(top10Pct * 100) / 100, whaleNonKontrakPct: Math.round(whaleNonKontrakPct * 100) / 100,
  };
}

// ---------------- fetcher 5: berita publik RSS (padanan CryptoPanic) ----------------
type BeritaItem = { judul: string; at: string };
function parseRss(xml: string, maks: number): BeritaItem[] {
  const out: BeritaItem[] = [];
  const re = /<item>([\s\S]*?)<\/item>/g;
  let m: RegExpExecArray | null;
  const bersih = (s: string) => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/<[^>]+>/g, '').trim();
  while ((m = re.exec(xml)) !== null && out.length < maks) {
    const blok = m[1];
    const judul = bersih(blok.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
    const at = blok.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1]?.trim() ?? '';
    if (judul) out.push({ judul, at });
  }
  return out;
}
// feed RSS = XML, bukan JSON — fetcher teks terpisah (res.json() akan meledak)
async function ambilTeksJ(url: string, timeoutMs = 10_000): Promise<string> {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ac.signal, cache: 'no-store', headers: { accept: 'application/rss+xml, application/xml, text/xml, */*', 'user-agent': UA_PROBE } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}
type Berita = { elsa: BeritaItem[]; pasar: BeritaItem[] };
async function ambilBerita(): Promise<Berita> {
  const [gNews, ct, dc] = await Promise.all([
    ambilTeksJ('https://news.google.com/rss/search?q=%22ELSA%22+crypto+token&hl=id&gl=ID&ceid=ID:id').then((x) => parseRss(x, 10)).catch(() => [] as BeritaItem[]),
    ambilTeksJ('https://cointelegraph.com/rss').then((x) => parseRss(x, 6)).catch(() => [] as BeritaItem[]),
    ambilTeksJ('https://decrypt.co/feed').then((x) => parseRss(x, 6)).catch(() => [] as BeritaItem[]),
  ]);
  if (!gNews.length && !ct.length && !dc.length) throw new Error('rss: ketiga feed gagal');
  return { elsa: gNews, pasar: [...ct, ...dc] };
}

// ---------------- fetcher 6: TVL rantai Base (konteks ekosistem) ----------------
async function ambilTvlBase(): Promise<number> {
  const j = (await ambilJsonJ('https://api.llama.fi/v2/chains')) as { name?: string; tvl?: number }[];
  const base = j.find((c) => c.name === 'Base');
  const tvl = num(base?.tvl);
  if (tvl === null || tvl <= 0) throw new Error('llama-chains: Base tidak ditemukan');
  return tvl;
}

// ---------------- rakitan utama ----------------
export async function ambilJaringan(
  store: Store,
  pembanding: { btHarga: number | null; cgHarga: number | null; cgVolTotal: number },
): Promise<JaringanHasil> {
  const [fng, llama, paprika, bsc, berita, tvl] = await Promise.all([
    ukurJ(store, 'fng', ambilFng),
    ukurJ(store, 'llama', ambilLlamaHarga),
    ukurJ(store, 'paprika', ambilPaprika),
    ukurJ(store, 'blockscout', ambilBlockscout),
    ukurJ(store, 'rss', ambilBerita),
    ukurJ(store, 'tvl-base', ambilTvlBase),
  ]);

  // ===== SUARA — tiap sumber bicara apa yang ia LIHAT =====
  const suara: SuaraSumber[] = [];
  if (fng) suara.push({
    dari: 'Fear & Greed (alternative.me)', at: nowIso(),
    teks: `iklim pasar ${fng.nilai}/100 "${fng.label}" (3 hari: ${fng.kemarinLusa ?? '—'} → ${fng.kemarin ?? '—'} → ${fng.nilai}) — indeks pasar-besar (BTC), pembanding iklim bukan sinyal khusus ELSA`,
  });
  if (paprika) suara.push({
    dari: 'CoinPaprika (agregator independen)', at: nowIso(),
    teks: `rank #${paprika.rank}: harga $${paprika.harga.toFixed(5)} (24j ${paprika.chg24 >= 0 ? '+' : ''}${paprika.chg24.toFixed(2)}%, 7d ${paprika.chg7d >= 0 ? '+' : ''}${paprika.chg7d.toFixed(2)}%) · vol 24j $${fmtId(Math.round(paprika.vol24))} · mcap $${fmtId(paprika.mcap)} · beta ${paprika.beta ?? '—'} (umur data ${paprika.umurMenit ?? '?'} menit)`,
  });
  if (llama) suara.push({
    dari: 'DeFiLlama (harga on-chain Base)', at: nowIso(),
    teks: `harga ELSA dari likuiditas DEX Base $${llama.harga.toFixed(5)} (confidence ${llama.confidence ?? '—'}) — pembanding ketiga mandiri dari Bybit maupun CoinGecko`,
  });
  if (bsc) suara.push({
    dari: 'Blockscout Base (padanan Etherscan)', at: nowIso(),
    teks: `${bsc.holders !== null ? fmtId(bsc.holders) + ' holder' : 'jumlah holder NULL'} · top-1 ${bsc.top[0]?.tags.length ? `[${bsc.top[0].tags.join('/')} ]` : 'tanpa label'} pegang ${bsc.top[0]?.sharePct.toFixed(1)}% · whale non-kontrak top-10 = ${bsc.whaleNonKontrakPct.toFixed(1)}% supply · terbakar ${bsc.terbakar !== null ? fmtId(bsc.terbakar) : 'NULL'} ELSA`,
  });
  if (berita) {
    const contoh = berita.elsa.slice(0, 2).map((b) => `"${b.judul.slice(0, 70)}"`).join(' · ');
    suara.push({
      dari: 'Berita publik RSS (Google News/CT/Decrypt)', at: nowIso(),
      teks: `sorotan ELSA: ${berita.elsa.length} tajuk Google News${contoh ? ` — ${contoh}` : ''} · iklim pasar: ${berita.pasar.length} tajuk Cointelegraph/Decrypt terbaru — judul dibaca, vonis tidak dikarang`,
    });
  }
  if (tvl) suara.push({
    dari: 'DeFiLlama (TVL rantai)', at: nowIso(),
    teks: `TVL Base $${fmtId(Math.round(tvl))} — kolam likuiditas ekosistem rantai tempat ELSA hidup`,
  });

  // ===== KESAKSIAN — voto masuk dewan AR-E9 (arah.ts) =====
  const kesaksian: SumberKesaksian[] = [];
  if (fng) {
    if (fng.nilai <= 20) kesaksian.push({ dari: 'Fear-Greed', vote: 'TURUN', kekuatan: 4, cara: `pasar risk-off ekstrem (FNG ${fng.nilai} "${fng.label}", 3 hari ${fng.kemarinLusa ?? '—'}→${fng.kemarin ?? '—'}→${fng.nilai}) — altcoin kering likuiditas saat iklim begitu; indeks BTC-pasar-besar, pembanding iklim bukan sinyal harga ELSA` });
    else if (fng.nilai >= 75) kesaksian.push({ dari: 'Fear-Greed', vote: 'NAIK', kekuatan: 3, cara: `euforia pasar (FNG ${fng.nilai} "${fng.label}") — arus likuiditas risk-on; kekuatan rendah: euforia juga tanda puncak, bukan izin serobot` });
    else kesaksian.push({ dari: 'Fear-Greed', vote: 'NETRAL', kekuatan: 2, cara: `iklim pasar sedang (FNG ${fng.nilai} "${fng.label}") — tidak menekan arah ELSA` });
  }
  if (paprika) {
    const skor = clamp(paprika.chg7d / 10, -1, 1) * 0.6 + clamp(paprika.chg24 / 6, -1, 1) * 0.4;
    const vote = skor > 0.22 ? 'NAIK' : skor < -0.22 ? 'TURUN' : 'NETRAL';
    kesaksian.push({
      dari: 'CoinPaprika', vote, kekuatan: Math.round((vote === 'NETRAL' ? 2 : 2.5 + Math.abs(skor) * 6) * 10) / 10,
      cara: `agregator independen (bukan Gate/CG/Bybit): 24j ${paprika.chg24 >= 0 ? '+' : ''}${paprika.chg24.toFixed(2)}% · 7d ${paprika.chg7d >= 0 ? '+' : ''}${paprika.chg7d.toFixed(2)}% · vol $${fmtId(Math.round(paprika.vol24))} — momentum agregat lintas venue versi penyedia ketiga`,
    });
  }
  if (bsc && bsc.top10Pct > 0) {
    const gateDiTop = bsc.top.slice(0, 10).find((x) => x.tags.some((t) => /gate|exchange/i.test(t)));
    const sablier = bsc.top.slice(0, 10).find((x) => x.tags.some((t) => /sablier/i.test(t)));
    const caraDasar = `konsentrasi on-chain (padanan Bubblemaps tanpa kunci): top-10 = ${bsc.top10Pct.toFixed(1)}% supply · whale non-kontrak ${bsc.whaleNonKontrakPct.toFixed(1)}%${sablier ? ` · SablierLockup ${sablier.sharePct.toFixed(1)}% (vesting terkunci, bukan jual-segera)` : ''}${gateDiTop ? ` · dompet exchange ${gateDiTop.tags[0]} ${gateDiTop.sharePct.toFixed(1)}%` : ''}`;
    if (bsc.whaleNonKontrakPct > 35) kesaksian.push({ dari: 'Blockscout-holders', vote: 'TURUN', kekuatan: 6, cara: `${caraDasar} — segelintir whale anonim menahan supply ekstrem: guncangan harga gampang dipicu satu dompet` });
    else if (bsc.whaleNonKontrakPct > 25) kesaksian.push({ dari: 'Blockscout-holders', vote: 'TURUN', kekuatan: 4, cara: `${caraDasar} — konsentrasi whale non-kontrak tinggi: waspadai lepasan blok` });
    else kesaksian.push({ dari: 'Blockscout-holders', vote: 'NETRAL', kekuatan: 2, cara: `${caraDasar} — konsentrasi whale non-kontrak dalam batas wajar` });
  }

  // ===== BENTROKAN — validasi silang antar penyedia harga/volume =====
  const bentrokan: BentrokanSumber[] = [];
  if (paprika?.harga && pembanding.cgHarga) {
    const dev = (paprika.harga / pembanding.cgHarga - 1) * 100;
    if (Math.abs(dev) >= 3) bentrokan.push({
      topik: 'HARGA-AGREGATOR', sumber: ['CoinPaprika (agregator independen)', 'CoinGecko (agregat)'],
      selisihPct: Math.round(dev * 100) / 100,
      putusan: `penyedia ketiga tidak sepakat dengan CG ${Math.abs(dev).toFixed(2)}% — agregator telat/beda venue sampel; harga venue eksekusi (Bybit) tetap jangkar, dislokasi agregat diawasi`,
    });
  }
  if (llama?.harga && pembanding.btHarga) {
    const dev = (llama.harga / pembanding.btHarga - 1) * 100;
    if (Math.abs(dev) >= 3) bentrokan.push({
      topik: 'HARGA-ONCHAIN-VS-VENUE', sumber: ['DeFiLlama (on-chain Base)', 'Bybit (venue eksekusi)'],
      selisihPct: Math.round(dev * 100) / 100,
      putusan: `harga dari likuiditas DEX Base beda ${Math.abs(dev).toFixed(2)}% vs venue eksekusi — kalau bertahan, cek harga Spot Gate juga (dislokasi DEX/CEX = arus keluar-masuk rantai)`,
    });
  }
  if (paprika?.vol24 && pembanding.cgVolTotal > 0) {
    const dev = (paprika.vol24 / pembanding.cgVolTotal - 1) * 100;
    if (Math.abs(dev) >= 50) bentrokan.push({
      topik: 'VOLUME-AGREGATOR', sumber: ['CoinPaprika (agregator independen)', 'CoinGecko tickers (jumlah venue)'],
      selisihPct: Math.round(dev * 100) / 100,
      putusan: `volume 24j dua penyedia beda ${Math.abs(dev).toFixed(2)}% — pencucian volume/beda cakupan venue dicurigai; lapisan kotor memutuskan kepercayaan, bukan angka tunggal`,
    });
  }

  // ===== MATRIKS — baris baru kategori ada =====
  const matriks: BarisMatriks[] = [
    { kategori: 'ON-CHAIN', sumber: 'Blockscout Base (padanan Etherscan tanpa kunci)', status: bsc ? 'HIDUP' : 'MATI',
      apa: 'jumlah holder, top-20 holder + label metadata dompet (Gate/Exchange/Sablier), supply terbakar, harga on-chain',
      catatan: bsc ? `${bsc.holders !== null ? fmtId(bsc.holders) + ' holder' : 'NULL'} — pintu yang dulu diblok Cloudflare KINI TERBUKA (reprobe 2026-12-18, UA sesuai probe); label metadata = padanan parsial Arkham/Nansen` : 'gagal kali ini (403/timeout) — retry 2x per detak, denyut dicatat, detak berikutnya mencoba' },
    { kategori: 'HARGA-VOLUME', sumber: 'Fear & Greed (alternative.me, tanpa kunci)', status: fng ? 'HIDUP' : 'MATI',
      apa: 'indeks sentimen pasar-besar 0-100 + klasifikasi',
      catatan: fng ? `FNG ${fng.nilai} "${fng.label}" — pembanding iklim, bukan sinyal khusus ELSA` : 'gagal kali ini' },
    { kategori: 'HARGA-VOLUME', sumber: 'CoinPaprika (agregator independen)', status: paprika ? 'HIDUP' : 'MATI',
      apa: 'harga, vol, mcap, perubahan 24j/7d, rank, beta — penyedia ketiga selain CoinGecko/CMC',
      catatan: paprika ? `rank #${paprika.rank}, vol $${fmtId(Math.round(paprika.vol24))} — validasi silang aggregator, data basi >12 jam ditolak` : 'gagal kali ini' },
    { kategori: 'HARGA-VOLUME', sumber: 'DeFiLlama (harga on-chain + TVL rantai)', status: llama || tvl ? 'HIDUP' : 'MATI',
      apa: 'harga dari likuiditas DEX Base (confidence) + TVL ekosistem Base',
      catatan: `${llama ? `harga $${llama.harga.toFixed(5)} (conf ${llama.confidence ?? '—'})` : 'harga NULL'} · ${tvl ? `TVL Base $${fmtId(Math.round(tvl))}` : 'TVL NULL'}` },
    { kategori: 'HARGA-VOLUME', sumber: 'Berita publik RSS (padanan CryptoPanic tanpa token)', status: berita ? 'HIDUP' : 'MATI',
      apa: 'sorotan ELSA (Google News) + iklim pasar (Cointelegraph, Decrypt)',
      catatan: berita ? `${berita.elsa.length} tajuk ELSA + ${berita.pasar.length} tajuk pasar — judul dibaca apa adanya, sentimen tidak dikarang; CryptoPanic sendiri tetap butuh token (jujur)` : 'ketiga feed gagal kali ini' },
  ];

  // ===== CATATAN JUJUR =====
  const catatan: string[] = [];
  catatan.push(
    `JARINGAN E9 v2 (mandat 2026-12-18): +6 sumber publik tanpa kunci — Blockscout Base (holder & label), Fear&Greed, CoinPaprika, DeFiLlama (harga on-chain + TVL), RSS berita. DITOLAK JUJUR saat probe (tidak dipaksa): CryptoCompare 401 · CoinCap 401 · Ankr 403 · CoinLore 404 · CoinDesk RSS 403 — pintu itu dicatat, dicoba ulang lain waktu, bukan ditunggu`,
  );
  catatan.push(
    'PEMULIHAN OTOMATIS: tiap sumber jaringan dicoba ulang 2x per detak (jarak 900ms) + denyut riwayat 24 detak persisten (db/elsa/sumber_denyut.json); payload divalidasi bentuk/rentang — data busuk ditolak, bukan ditelan; harga basi >12 jam ditolak',
  );
  if (bsc) catatan.push(
    `BLIND SPOT MENYEMPIT: jumlah holder (${fmtId(bsc.holders ?? 0)}) + label dompet (Gate/Exchange/Sablier) yang dulu buta kini terbaca tanpa kunci — padanan Etherscan top-holder hidup; sisa buta jujur: label Arkham/Nansen penuh, graf dompet Bubblemaps resmi, pasar OTC`,
  );

  const denyut: JaringanDenyut[] = [
    { id: 'fng', label: 'Fear & Greed (alternative.me)' },
    { id: 'llama', label: 'DeFiLlama (harga on-chain Base)' },
    { id: 'paprika', label: 'CoinPaprika (agregator independen)' },
    { id: 'blockscout', label: 'Blockscout Base (padanan Etherscan)' },
    { id: 'rss', label: 'Berita publik RSS (Google News/CT/Decrypt)' },
    { id: 'tvl-base', label: 'DeFiLlama (TVL rantai Base)' },
  ];
  return { matriks, suara, kesaksian, bentrokan, catatan, denyut };
}
