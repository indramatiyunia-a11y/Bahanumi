// ============================================================
// MICAPROFITA-ELSA · KOLEKTOR LIKUIDASI RIIL (E11 + F2, mandat
// pemilik 2026-12-18): "Peta likuidasi yang dipakai sekarang
// masih berupa tebakan... Wajib cari dan integrasikan sumber
// derivatif yang menyediakan ... data likuidasi AKTUAL... Bangun
// pembandingan antar-exchange." + mandat F2: "Nadi Likuidasi
// belum memiliki WebSocket likuidasi Bybit sebagai pembanding
// Gate.io... Jangan menunggu API key diberikan."
//
// KOLEKTOR TANPA-KUNCI (probe nyata 2026-12-18, scripts/
// probe-ws-likuidasi.mjs + probe-ws-retest2.mjs):
//   1. Bybit WS wss://stream.bybit.com/v5/public/linear
//      topik allLiquidation.ELSAUSDT — [ACK success:true] publik
//      tanpa auth; S=Buy = short dilikuidasi (dipaksa beli),
//      Sell = long dilikuidasi.
//   2. Binance WS wss://fstream.binance.com elsauadst@forceOrder —
//      koneksi [OPEN stabil]; S=SELL = long dilikuidasi.
//   3. Gate REST /futures/usdt/liq_orders — [200] polling 5 menit;
//      side = sisi posisi yang dilikuidasi; size dalam kontrak
//      (quanto 10 ELSA).
//   DITOLAK JUJUR (probe, tidak dipaksakan):
//   OKX [51014 "Index doesn't exist" — ELSA TIDAK terdaftar OKX],
//   Bitget WS [30016 — tak ada kanal likuidasi publik],
//   Binance REST fapi [418 geo-blok — WS-nya tetap hidup].
//
// PEMULIHAN OTOMATIS: reconnect backoff eksponensial 1s→60s,
// keep-alive ping sesuai aturan tiap venue, denyut persisten
// db/elsa/likuidasi-riil/denyut.json — venue mati detak ini
// mencoba hidup lagi detak berikutnya, tanpa menunggu orang.
// ============================================================
import fs from 'node:fs';

const DIR = '/home/z/my-project/db/elsa/likuidasi-riil';
const F_KEJADIAN = `${DIR}/kejadian.jsonl`;
const F_DENYUT = `${DIR}/denyut.json`;
const SIMBOL = 'ELSAUSDT';
const KONTRAK_GATE = 'ELSA_USDT';
const QUANTO_GATE = 10; // 1 kontrak Gate = 10 ELSA (resmi)
const MAKS_BARIS = 2000;
const MAKS_DUPES = 5000;

export type KejadianLiq = { atMs: number; venue: string; sisi: 'long' | 'short'; harga: number; koin: number; usd: number };

type StatusVenue = { status: 'HIDUP' | 'MATI' | 'MENUNGGU'; jenis: 'WS' | 'POLL-REST'; lastMsgAt: string | null; lastErr: string | null; nEvent: number; nReconnect: number; nGagal: number };
type DenyutFile = { at: string; venue: Record<string, StatusVenue> };

const denyut: DenyutFile = { at: new Date().toISOString(), venue: {} };
const venueB = (v: string): StatusVenue => (denyut.venue[v] ??= { status: 'MENUNGGU', jenis: 'WS', lastMsgAt: null, lastErr: null, nEvent: 0, nReconnect: 0, nGagal: 0 });

const dedupeSet = new Set<string>();
function sudahAda(kunci: string): boolean {
  if (dedupeSet.has(kunci)) return true;
  dedupeSet.add(kunci);
  if (dedupeSet.size > MAKS_DUPES) {
    const buang = dedupeSet.size - MAKS_DUPES;
    let i = 0;
    for (const k of dedupeSet) { dedupeSet.delete(k); if (++i >= buang) break; }
  }
  return false;
}

function tulisKejadian(k: KejadianLiq): void {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.appendFileSync(F_KEJADIAN, JSON.stringify(k) + '\n');
    denyut.venue[k.venue].nEvent++;
    denyut.venue[k.venue].status = 'HIDUP';
    denyut.venue[k.venue].lastMsgAt = new Date(k.atMs).toISOString();
  } catch { /* disk penuh — denyut berikutnya mencoba */ }
}

function tulisDenyut(): void {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    denyut.at = new Date().toISOString();
    fs.writeFileSync(F_DENYUT, JSON.stringify(denyut));
  } catch { /* abai */ }
}

function simpanBaca(): KejadianLiq[] {
  try {
    if (!fs.existsSync(F_KEJADIAN)) return [];
    const baris = fs.readFileSync(F_KEJADIAN, 'utf8').trim().split('\n').filter(Boolean).slice(-MAKS_BARIS);
    const out: KejadianLiq[] = [];
    for (const b of baris) {
      try {
        const j = JSON.parse(b) as KejadianLiq;
        if (j.atMs > 0 && j.harga > 0 && j.koin > 0) out.push(j);
      } catch { /* baris korup dilewati */ }
    }
    return out;
  } catch { return []; }
}

// PEMBACAAN PUBLIK untuk modal.ts — kejadian riil + denyut kolektor
export function bacaKolektorLikuidasi(): { at: string; venue: Record<string, StatusVenue> } {
  return JSON.parse(JSON.stringify(denyut));
}
export function bacaKejadianRiil(): KejadianLiq[] {
  return simpanBaca();
}

// ---------------- kolektor 1: Bybit WS allLiquidation ----------------
let bybitWs: WebSocket | null = null;
let bybitBackoff = 1000;
let bybitPing: ReturnType<typeof setInterval> | null = null;

function bukaBybit(): void {
  if (globalThis.__elsaLiqBybitAktif) return;
  globalThis.__elsaLiqBybitAktif = true;
  const sambung = () => {
    try {
      const ws = new WebSocket('wss://stream.bybit.com/v5/public/linear');
      bybitWs = ws;
      const st = venueB('bybit-ws');
      ws.onopen = () => {
        ws.send(JSON.stringify({ op: 'subscribe', args: [`allLiquidation.${SIMBOL}`] }));
        st.status = 'MENUNGGU'; st.lastErr = null;
        if (bybitPing) clearInterval(bybitPing);
        bybitPing = setInterval(() => { try { ws.send(JSON.stringify({ op: 'ping' })); } catch { /* pong menyusul reconnect */ } }, 20_000);
      };
      ws.onmessage = (ev) => {
        try {
          const j = JSON.parse(String(ev.data)) as { topic?: string; data?: { T: number; S: string; v: string; P: string }[]; retMsg?: string; success?: boolean };
          if (j.success === false || j.retMsg) { st.lastErr = `retMsg ${j.retMsg ?? ''}`.slice(0, 120); }
          for (const d of j.data ?? []) {
            const harga = Number(d.P), koin = Number(d.v), atMs = Number(d.T);
            if (!(harga > 0) || !(koin > 0) || !(atMs > 0)) continue; // pintu kualitas
            const kunci = `bybit|${atMs}|${harga}|${koin}`;
            if (sudahAda(kunci)) continue;
            tulisKejadian({ atMs, venue: 'bybit', sisi: d.S === 'Buy' ? 'short' : 'long', harga, koin, usd: Math.round(harga * koin) });
          }
        } catch { /* payload aneh dilewati */ }
      };
      ws.onerror = () => { st.lastErr = 'ws error'; };
      ws.onclose = () => {
        if (bybitPing) { clearInterval(bybitPing); bybitPing = null; }
        st.status = 'MATI'; st.nReconnect++;
        st.nGagal++;
        setTimeout(() => { globalThis.__elsaLiqBybitAktif = false; bukaBybit(); }, bybitBackoff); // PEMULIHAN OTOMATIS
        bybitBackoff = Math.min(60_000, bybitBackoff * 2);
        tulisDenyut();
      };
      // sukses subscribe → backoff reset saat pesan data pertama datang
      const reset = setInterval(() => { if (st.nEvent > 0) bybitBackoff = 1000; }, 60_000);
      reset.unref?.();
    } catch {
      globalThis.__elsaLiqBybitAktif = false;
      setTimeout(bukaBybit, 30_000);
    }
  };
  sambung();
}

// ---------------- kolektor 2: Binance WS forceOrder ----------------
let binanceWs: WebSocket | null = null;
let binanceBackoff = 1000;
let binancePing: ReturnType<typeof setInterval> | null = null;

function bukaBinance(): void {
  if (globalThis.__elsaLiqBinanceAktif) return;
  globalThis.__elsaLiqBinanceAktif = true;
  const sambung = () => {
    try {
      const ws = new WebSocket('wss://fstream.binance.com/stream?streams=elsausdt@forceOrder');
      binanceWs = ws;
      const st = venueB('binance-ws');
      ws.onopen = () => {
        st.status = 'MENUNGGU'; st.lastErr = null;
        if (binancePing) clearInterval(binancePing);
        binancePing = setInterval(() => { try { ws.send('ping'); } catch { /* pong menyusul */ } }, 24_000);
      };
      ws.onmessage = (ev) => {
        const s = String(ev.data);
        if (s === 'pong') return;
        try {
          const j = JSON.parse(s) as { data?: { e?: string; o?: { S?: string; q?: string; p?: string; ap?: string; z?: string; T?: number } } };
          const o = j.data?.o;
          if (!o) return;
          const harga = Number(o.ap ?? o.p), koin = Number(o.q ?? o.z), atMs = Number(o.T);
          if (!(harga > 0) || !(koin > 0) || !(atMs > 0)) return;
          const kunci = `binance|${atMs}|${harga}|${koin}`;
          if (sudahAda(kunci)) return;
          tulisKejadian({ atMs, venue: 'binance', sisi: o.S === 'SELL' ? 'long' : 'short', harga, koin, usd: Math.round(harga * koin) });
        } catch { /* payload aneh dilewati */ }
      };
      ws.onerror = () => { st.lastErr = 'ws error'; };
      ws.onclose = () => {
        if (binancePing) { clearInterval(binancePing); binancePing = null; }
        st.status = 'MATI'; st.nReconnect++; st.nGagal++;
        setTimeout(() => { globalThis.__elsaLiqBinanceAktif = false; bukaBinance(); }, binanceBackoff);
        binanceBackoff = Math.min(60_000, binanceBackoff * 2);
        tulisDenyut();
      };
    } catch {
      globalThis.__elsaLiqBinanceAktif = false;
      setTimeout(bukaBinance, 30_000);
    }
  };
  sambung();
}

// ---------------- kolektor 3: Gate REST polling liq_orders ----------------
let gateDedupeTerkunci = 0; // atMs terakhir yang sudah diproses
async function pollGate(): Promise<void> {
  const st = venueB('gate-rest');
  st.jenis = 'POLL-REST';
  try {
    const res = await fetch(`https://api.gateio.ws/api/v4/futures/usdt/liq_orders?contract=${KONTRAK_GATE}&limit=100`, {
      signal: AbortSignal.timeout(10_000), cache: 'no-store',
      headers: { accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const j = (await res.json()) as { time?: number; time_ms?: number; size?: number; price?: string; side?: string }[];
    if (!Array.isArray(j)) throw new Error('payload bukan array');
    st.status = 'HIDUP'; st.lastErr = null;
    for (const l of j) {
      const atMs = Number(l.time_ms ?? (Number(l.time ?? 0) * 1000));
      const harga = Number(l.price ?? 0);
      const koin = Number(l.size ?? 0) * QUANTO_GATE;
      if (!(atMs > 0) || !(harga > 0) || !(koin > 0)) continue;
      if (atMs <= gateDedupeTerkunci) continue; // polling naik — hanya yang lebih baru
      const kunci = `gate|${atMs}|${harga}|${koin}`;
      if (sudahAda(kunci)) continue;
      tulisKejadian({ atMs, venue: 'gate', sisi: l.side === 'long' ? 'long' : 'short', harga, koin, usd: Math.round(harga * koin) });
    }
    const maks = j.reduce((m, l) => Math.max(m, Number(l.time_ms ?? 0)), gateDedupeTerkunci);
    gateDedupeTerkunci = Math.max(gateDedupeTerkunci, maks);
  } catch (e) {
    st.nGagal++;
    st.status = 'MATI';
    st.lastErr = (e instanceof Error ? e.message : 'gagal').slice(0, 120);
  }
  tulisDenyut();
}

// ---------------- nyalakan semua kolektor (dipanggil instrumentation) ----------------
export function nyalakanLikuidasiRiil(): void {
  const g = globalThis as unknown as { __elsaLiqRiilTimer?: NodeJS.Timeout; __elsaLiqRiilGate?: NodeJS.Timeout };
  if (g.__elsaLiqRiilTimer) return; // anti-dob (hot-reload aman)
  bukaBybit();
  bukaBinance();
  void pollGate(); // poll pertama langsung
  g.__elsaLiqRiilGate = setInterval(() => { void pollGate(); }, 5 * 60_000);
  g.__elsaLiqRiilTimer = setInterval(tulisDenyut, 60_000); // denyut registry tiap 1 menit
}

// kontrol higiene: tutup koneksi (dipakai uji)
export function matikanLikuidasiRiil(): void {
  try { bybitWs?.close(); binanceWs?.close(); } catch { /* abai */ }
}
