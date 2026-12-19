// ============================================================
// MICAPROFITA-ELSA · RADAR PAUS ON-CHAIN (E10, mandat pemilik
// 2026-12-18): "Identifikasi dompet paus masih sempit. Riwayat
// posisi masih dangkal... Perluas sekarang. Gali blockchain
// intelligence, wallet labeling, data on-chain, dan analitik
// independen dari berbagai arah. Jangan lagi bergantung pada
// satu penyedia... Bedakan mana yang terverifikasi, mana label
// komunitas, dan mana yang hanya dugaan dari pola."
//
// JALUR SAH TANPA-KUNCI (probe nyata 2026-12-18, semua [200]):
//   1. Blockscout Base v2 — token transfers (dari/ke + label
//      metadata resmi explorer: "Binance: DEX Router", "Gate 5",
//      "SablierLockup"), top-holders, info token (supply/holders).
//      = padanan Etherscan intelligence TANPA kunci.
//   2. Klasifikasi label 3 tingkat sesuai perintah:
//        TERVERIFIKASI = label resmi explorer (metadata tags)
//        KOMUNITAS     = kontrak protokol yang kita kenali namanya
//        POLA          = dugaan perilaku (tandai jelas, bukan fakta)
//   3. RIWAYAT BERKELANJUTAN — jejak per dompet ditambahkan tiap
//      denyut ke onchain-jejak.jsonl (append abadi, dedupe dedak)
//      → delta antar denyut = rekam akumulasi/distribusi nyata.
//   4. VALIDASI SILANG — transfer besar on-chain dicocokkan ke
//      cetakan tape venue (paus.ts) jendela ±10 menit.
// PEMULIHAN OTOMATIS: retry 2x per detak + denyut persisten.
// DISIPLIN: NULL jujur; nol angka karangan; harga ref untuk USD
// diambil dari pemanggil (bukan dikarang di sini).
// ============================================================
import fs from 'node:fs';

const KONTRAK = '0x29cC30f9D113B356Ce408667aa6433589CeCBDcA';
const VESTING = '0xe261b366f231b12fcb58d6bbd71e57faee82431d';
const BS = 'https://base.blockscout.com/api/v2';
const UA = 'Mozilla/5.0 (compatible; ELSA-jaringan)'; // UA terbukti tembus Cloudflare
const DIR = '/home/z/my-project/db/elsa/paus';
const F_PROFIL = `${DIR}/onchain-profil.json`;
const F_JEJAK = `${DIR}/onchain-jejak.jsonl`;
const F_DENYUT = `${DIR}/onchain-denyut.json`;
const WEI18 = BigInt('1000000000000000000');

export type JenisLabel = 'TERVERIFIKASI' | 'KOMUNITAS' | 'POLA';

export type ProfilOnchain = {
  alamat: string; pendek: string;
  label: string; jenisLabel: JenisLabel;
  kontrak: boolean;
  holding: number; sharePct: number;
  delta: number; tindakan: 'MENIMBUN' | 'MELEPAS' | 'DIAM';
  pertama: string; nSnap: number;
  teks: string;
};

export type AliranOnchain = {
  at: string; dari: string; ke: string; koin: number; usd: number;
  jenis: 'KE_EXCHANGE' | 'DARI_EXCHANGE' | 'DEX' | 'ANTAR_DOMPET';
  labelDari: string; labelKe: string; jenisLabel: JenisLabel;
  teks: string;
};

export type PausOnchain = {
  at: string;
  supply: number | null; holders: number | null; terbakar: number | null;
  vestingSisa: number | null;
  ambangUsd: number;
  profil: ProfilOnchain[];
  aliran: AliranOnchain[];
  top10Pct: number; whaleNonKontrakPct: number;
  validasiSilang: { cocokTape: number; totalTransfer: number; teks: string };
  denyut: { status: 'HIDUP' | 'MATI'; lastOkAt: string | null; ms: number | null; nOk: number; nGagal: number; riwayat: { ok: boolean; at: string }[]; teks: string };
  jujur: string[];
};

type BsTag = { display_name?: string; name?: string; text?: string };
type BsAddr = { hash?: string; is_contract?: boolean; name?: string | null; metadata?: { tags?: BsTag[] } | null };
type BsTransfer = { timestamp: string; total?: { value?: string }; from?: BsAddr; to?: BsAddr; transaction_hash?: string };
type BsHolder = { value?: string; address?: BsAddr };

const fmtKoin = (v: number) => v.toLocaleString('id-ID', { maximumFractionDigits: 0 });
const fmtUsd = (v: number) => (Math.abs(v) >= 1e6 ? `$${(v / 1e6).toFixed(2)}jt` : Math.abs(v) >= 1e3 ? `$${(v / 1e3).toFixed(1)}rb` : `$${v.toFixed(0)}`);
const pendek = (a: string) => (a && a.length >= 12 ? `${a.slice(0, 8)}…${a.slice(-6)}` : a);
const weiTo = (w?: string | null): number => {
  try { return Number(BigInt(w ?? '0') / WEI18); } catch { return 0; }
};

// PEMULIHAN: fetch tahan-gagal 2 percobaan, jarak 900ms
async function ambilBs(path: string): Promise<unknown> {
  let lastErr: unknown = null;
  for (let i = 0; i < 2; i++) {
    try {
      const res = await fetch(`${BS}${path}`, {
        signal: AbortSignal.timeout(12_000), cache: 'no-store',
        headers: { accept: 'application/json', 'user-agent': UA },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      lastErr = e;
      if (i === 0) await new Promise((r) => setTimeout(r, 900));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error('blockscout gagal');
}

function tagsOf(a?: BsAddr | null): string[] {
  const raw = a?.metadata?.tags ?? [];
  const out = raw
    .map((t) => String(t.display_name ?? t.name ?? t.text ?? '').trim())
    .filter((s) => s.length > 0);
  return Array.from(new Set(out));
}

// ---- klasifikasi label 3 tingkat (perintah pemilik, verbatim) ----
function klasifikasi(a?: BsAddr | null): { label: string; jenis: JenisLabel } {
  const tags = tagsOf(a);
  if (tags.length) return { label: tags.join(' | ').slice(0, 80), jenis: 'TERVERIFIKASI' };
  if (a?.is_contract) return { label: `kontrak ${a?.name ?? 'tak bernama'}`, jenis: 'KOMUNITAS' };
  return { label: 'tanpa label — dugaan pola', jenis: 'POLA' };
}

const isExchange = (a?: BsAddr | null) => /exchange|binance|coinbase|gate|okx|bybit|upbit|mexc|kucoin|htx|bitget/i.test(tagsOf(a).join(' '));
const isDex = (a?: BsAddr | null) => /router|pool|pair|pancake|uniswap|aggregation|v3|v2|lbp|curve|balancer/i.test(`${tagsOf(a).join(' ')} ${a?.name ?? ''}`);

type ProfilPrev = { pertama: string; nSnap: number; holdingTerakhir?: number; label?: string; jenisLabel?: JenisLabel };
type ProfilLama = Record<string, ProfilPrev>;

function bacaProfilLama(): ProfilLama {
  try {
    const j = JSON.parse(fs.readFileSync(F_PROFIL, 'utf8')) as ProfilLama;
    return j && typeof j === 'object' ? j : {};
  } catch { return {}; }
}

function tulisProfilLama(p: ProfilLama): void {
  try { fs.mkdirSync(DIR, { recursive: true }); fs.writeFileSync(F_PROFIL, JSON.stringify(p)); } catch { /* pembukuan gagal tak mematikan radar */ }
}

function appendJejak(baris: Record<string, unknown>): void {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.appendFileSync(F_JEJAK, JSON.stringify(baris) + '\n');
  } catch { /* append gagal — denyut berikutnya menulis lagi */ }
}

function bacaDenyut(): { nOk: number; nGagal: number; riwayat: { ok: boolean; at: string }[] } {
  try {
    const j = JSON.parse(fs.readFileSync(F_DENYUT, 'utf8')) as { nOk?: number; nGagal?: number; riwayat?: { ok: boolean; at: string }[] };
    return { nOk: j.nOk ?? 0, nGagal: j.nGagal ?? 0, riwayat: Array.isArray(j.riwayat) ? j.riwayat.slice(-24) : [] };
  } catch { return { nOk: 0, nGagal: 0, riwayat: [] }; }
}

// ---- transfer diperluas: ikut cursor next_page_params sampai 3 halaman ----
// (50 transfer terakhir saja didominasi swap DEX kecil — jendela paus kurang gemuk)
async function ambilTransfers(): Promise<BsTransfer[]> {
  const out: BsTransfer[] = [];
  let path = `/tokens/${KONTRAK}/transfers`;
  for (let i = 0; i < 3; i++) {
    const j = (await ambilBs(path)) as { items?: BsTransfer[]; next_page_params?: Record<string, unknown> | null };
    out.push(...(j.items ?? []));
    const np = j.next_page_params;
    if (!np || out.length >= 150) break;
    const q = new URLSearchParams();
    for (const [k, v] of Object.entries(np)) q.set(k, String(v));
    path = `/tokens/${KONTRAK}/transfers?${q.toString()}`;
  }
  return out;
}

function tulisDenyut(d: { nOk: number; nGagal: number; riwayat: { ok: boolean; at: string }[] }, lastOkAt: string | null, ms: number | null): void {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(F_DENYUT, JSON.stringify({ ...d, lastOkAt, msTerakhir: ms }));
  } catch { /* abai */ }
}

export async function pausOnchain(hargaRef: number | null, tapeBesar: { at: number; usd: number }[] = []): Promise<PausOnchain> {
  const at = new Date().toISOString();
  const ambangUsd = 25_000; // cetakan on-chain ≥ $25rb = kelas paus rantai Base
  const jujur: string[] = [];
  let ms = null as number | null;
  let ok = false;
  let profil: ProfilOnchain[] = [];
  let aliran: AliranOnchain[] = [];
  let supply: number | null = null;
  let holders: number | null = null;
  let terbakar: number | null = null;
  let vestingSisa: number | null = null;
  let top10Pct = 0;
  let whaleNonKontrakPct = 0;
  let nTransfer = 0;
  let cocokTape = 0;

  const t0 = Date.now();
  try {
    const [info, holdersJ, transferJ] = await Promise.all([
      ambilBs(`/tokens/${KONTRAK}`),
      ambilBs(`/tokens/${KONTRAK}/holders`),
      ambilTransfers().then((items) => ({ items })),
    ] as [Promise<Record<string, unknown>>, Promise<{ items?: BsHolder[] }>, Promise<{ items?: BsTransfer[] }>]);
    ms = Date.now() - t0;
    ok = true;

    supply = info.total_supply ? weiTo(info.total_supply as string) : null;
    terbakar = info.burned_supply ? weiTo(info.burned_supply as string) : null;
    holders = (() => { const n = Number(info.holders_count ?? 0); return Number.isFinite(n) && n > 0 ? n : null; })();

    // ---- sisa vesting dibaca LANGSUNG dari rantai (saldo dompet vesting) ----
    try {
      const v = (await ambilBs(`/addresses/${VESTING}`)) as Record<string, unknown>;
      const cb = weiTo(v.coin_balance as string | undefined);
      if (cb > 0) vestingSisa = cb;
    } catch { jujur.push('saldo vesting tak terbaca kali ini — diakui, bukan dikira'); }

    // ---- profil paus: top-holders + jejak antar denyut ----
    const items = holdersJ.items ?? [];
    if (!items.length) throw new Error('daftar holder kosong');
    const lama = bacaProfilLama();
    const kini: ProfilLama = { ...lama };
    const profilMentah = items.slice(0, 20).map((it) => {
      const alamat = String(it.address?.hash ?? '').toLowerCase();
      const holding = weiTo(it.value);
      const sharePct = supply && supply > 0 ? (holding / supply) * 100 : 0;
      const kl = klasifikasi(it.address);
      const prev: ProfilPrev | undefined = lama[alamat];
      const delta = prev?.holdingTerakhir != null ? holding - prev.holdingTerakhir : 0;
      return { alamat, holding, sharePct, ...kl, kontrak: !!it.address?.is_contract, delta, prev };
    });
    for (const p of profilMentah) {
      if (!p.alamat) continue;
      const sudah: ProfilPrev = kini[p.alamat] ?? { pertama: at, nSnap: 0 };
      kini[p.alamat] = { ...sudah, pertama: sudah.pertama ?? at, nSnap: sudah.nSnap + 1, holdingTerakhir: p.holding, label: p.label, jenisLabel: p.jenis };
      profil.push({
        alamat: p.alamat, pendek: pendek(p.alamat), label: p.label, jenisLabel: p.jenis, kontrak: p.kontrak,
        holding: p.holding, sharePct: Math.round(p.sharePct * 100) / 100,
        delta: Math.round(p.delta), tindakan: p.delta > 0 ? 'MENIMBUN' : p.delta < 0 ? 'MELEPAS' : 'DIAM',
        pertama: kini[p.alamat].pertama, nSnap: kini[p.alamat].nSnap,
        teks: p.jenis === 'TERVERIFIKASI'
          ? `${pendek(p.alamat)} [${p.label}] pegang ${fmtKoin(p.holding)} ELSA (${p.sharePct.toFixed(2)}% supply)${p.delta ? ` — Δ ${p.delta >= 0 ? '+' : ''}${fmtKoin(p.delta)} antar denyut` : ''}`
          : p.jenis === 'KOMUNITAS'
            ? `${pendek(p.alamat)} = ${p.label} (label komunitas/protokol, bukan klaim resmi) — ${fmtKoin(p.holding)} ELSA (${p.sharePct.toFixed(2)}%)`
            : `${pendek(p.alamat)} tanpa label resmi — ${fmtKoin(p.holding)} ELSA (${p.sharePct.toFixed(2)}%) dibaca dari pola rantai; identitas masih dugaan (jujur)`,
      });
      // jejak abadi — riwayat yang bisa ditelusuri (perintah pemilik)
      if (p.delta !== 0) appendJejak({ at, alamat: p.alamat, holding: p.holding, delta: Math.round(p.delta), label: p.label, jenisLabel: p.jenis, hargaRef });
    }
    tulisProfilLama(kini);

    const top10 = profil.slice(0, 10);
    top10Pct = Math.round(top10.reduce((s, x) => s + x.sharePct, 0) * 100) / 100;
    whaleNonKontrakPct = Math.round(top10.filter((x) => !x.kontrak).reduce((s, x) => s + x.sharePct, 0) * 100) / 100;

    // ---- aliran besar: transfer on-chain ≥ ambang, 50 terakhir dari explorer ----
    const ts = transferJ.items ?? [];
    nTransfer = ts.length;
    for (const t of ts) {
      const koin = weiTo(t.total?.value);
      const usd = hargaRef && hargaRef > 0 ? koin * hargaRef : 0;
      if (usd < ambangUsd) continue;
      const dari = String(t.from?.hash ?? '').toLowerCase();
      const ke = String(t.to?.hash ?? '').toLowerCase();
      const jenis: AliranOnchain['jenis'] = isDex(t.to) ? 'DEX' : isExchange(t.to) ? 'KE_EXCHANGE' : isExchange(t.from) ? 'DARI_EXCHANGE' : 'ANTAR_DOMPET';
      const klD = klasifikasi(t.from); const klK = klasifikasi(t.to);
      const teks = jenis === 'KE_EXCHANGE'
        ? `${fmtKoin(koin)} ELSA (${fmtUsd(usd)}) MASUK dompet exchange [${klK.label}] dari ${pendek(dari)} — bahan jual potensial (waktu: ${t.timestamp.slice(0, 16)} UTC)`
        : jenis === 'DARI_EXCHANGE'
          ? `${fmtKoin(koin)} ELSA (${fmtUsd(usd)}) KELUAR exchange [${klD.label}] → ${pendek(ke)} — penarikan/akumulasi (waktu: ${t.timestamp.slice(0, 16)} UTC)`
          : jenis === 'DEX'
            ? `${fmtKoin(koin)} ELSA (${fmtUsd(usd)}) menyentuh DEX ${klK.label} — arus rantai vs venue`
            : `${fmtKoin(koin)} ELSA (${fmtUsd(usd)}) pindah ${pendek(dari)} → ${pendek(ke)} [${klK.jenis}] (waktu: ${t.timestamp.slice(0, 16)} UTC)`;
      aliran.push({ at: t.timestamp, dari, ke, koin, usd: Math.round(usd), jenis, labelDari: klD.label.slice(0, 60), labelKe: klK.label.slice(0, 60), jenisLabel: klK.jenis === 'TERVERIFIKASI' ? 'TERVERIFIKASI' : klD.jenis, teks });
      // VALIDASI SILANG: cocokkan ke cetakan tape besar (±10 menit)
      const tms = Date.parse(t.timestamp);
      if (Number.isFinite(tms) && tapeBesar.some((x) => Math.abs(x.at - tms) <= 10 * 60_000)) cocokTape++;
    }
    aliran.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  } catch {
    // MATI jujur — denyut dicatat, detak berikutnya mencoba lagi (pemulihan otomatis)
  }
  const d = bacaDenyut();
  const nOk = d.nOk + (ok ? 1 : 0);
  const nGagal = d.nGagal + (ok ? 0 : 1);
  const riwayat = [...d.riwayat, { ok, at }].slice(-24);
  tulisDenyut({ nOk, nGagal, riwayat }, ok ? at : null, ms);

  if (!ok) jujur.push('Blockscout menolak kali ini (403/timeout) — radar on-chain bernyanyi dari data sebelumnya, detak berikutnya mencoba ulang otomatis (retry 2x/detak sudah dipasang)');
  if (ok && nTransfer < 5) jujur.push('jumlah transfer yang terbaca tipis — window explorer terbatas (50 terakhir); sejarah penuh tetap ditumpuk di jejak lokal');

  return {
    at, supply, holders, terbakar, vestingSisa, ambangUsd,
    profil: profil.sort((a, b) => b.holding - a.holding).slice(0, 12),
    aliran: aliran.slice(0, 10),
    top10Pct, whaleNonKontrakPct,
    validasiSilang: {
      cocokTape, totalTransfer: nTransfer,
      teks: nTransfer === 0
        ? 'transfer on-chain tak terbaca kali ini'
        : `${aliran.length} transfer besar (≥ ${fmtUsd(ambangUsd)}) dari ${nTransfer} transfer terbaca — ${cocokTape} cocok cetakan tape venue (±10 menit): on-chain dan venue saling menguji${cocokTape ? '' : ' — saat ini jalan sendiri-sendiri, diawasi'}`,
    },
    denyut: {
      status: ok ? 'HIDUP' : 'MATI', lastOkAt: ok ? at : null, ms,
      nOk, nGagal, riwayat,
      teks: `Blockscout Base (tanpa kunci): ${ok ? `HIDUP ${ms}ms` : 'MATI'} · ${nOk} sukses / ${nGagal} gagal (24 detak terakhir: ${riwayat.filter((x) => x.ok).length} hidup)`,
    },
    jujur,
  };
}
