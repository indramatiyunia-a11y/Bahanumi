// ============================================================
// MICAPROFITA-ELSA · DENYUT ORGAN V19 (mandat E12 2026-12-18:
// "Arena V17 konsistensi denyut 3 menit belum terbukti; Bissbol
// belum punya denyut mandiri; Wallstreet/Gravitas payload diterima
// tapi proses internal belum terverifikasi; Praduga & Lintasan
// belum divalidasi hasil pasar aktual").
//
// SATU REGISTRI DENYUT untuk seluruh organ: tiap organ punya
// interval target, denyut mandiri dari DALAM proses server (tanpa
// chat, tanpa pembuka panel, tanpa polling UI), jejak per-beat
// (waktu eksekusi, status, durasi, interval aktual vs target,
// alasan gagal) di db/elsa/organ/denyut-<id>.jsonl, dan state
// terkonsolidasi db/elsa/organ/denyut.json.
//
// PEMULIHAN: beat gagal beruntun ≥2 → status GANGGUAN + catatan
// pemulihan; beat berikutnya otomatis mencoba lagi (anti mati
// senyap: kegagalan dicatat, bukan ditelan). Anti-overlap: beat
// yang masih jalan tidak dikumpat.
//
// HUKUM: tak ada angka karangan — semua status dibaca dari hasil
// eksekusi nyata; beat yang gagal ditulis gagal.
// ============================================================
import fs from 'node:fs';

const DIR = '/home/z/my-project/db/elsa/organ';
const F_STATE = `${DIR}/denyut.json`;
const MAKS_LOG = 2_500_000; // byte — rotasi jujur: sisakan 800 baris terakhir

export type StatusOrgan = 'HIDUP' | 'GANGGUAN' | 'BARU';

export type StateOrgan = {
  id: string; label: string; intervalTargetMs: number; catatan: string;
  denyutKe: number; nOk: number; nGagal: number; nGagalBeruntun: number;
  status: StatusOrgan;
  atMulai: string; atTerakhirCoba: string | null; atBerhasilTerakhir: string | null;
  durMsTerakhir: number | null; durMsRata: number | null;
  intervalAktualMsTerakhir: number | null;
  errorTerakhir: string | null;
  pemulihan: { at: string; dari: string; ke: string }[];
  ringkasTerakhir: Record<string, unknown> | null;
};

type BarisLog = { at: string; id: string; ok: boolean; durMs: number; intervalAktualMs: number | null; catatan?: string };

// state DIBAGI via globalThis — dev bundler membuat instance modul terpisah
// untuk instrumentation vs route; state tunggal global menjamin route status
// membaca denyut yang sama dengan yang benar-benar berjalan.
const gStore = globalThis as unknown as { __elsaOrganStore?: { state: Record<string, StateOrgan>; jalan: Set<string> } };
const store = gStore.__elsaOrganStore ??= { state: {}, jalan: new Set<string>() };
const state = store.state;
const jalanSekarang = store.jalan;

function logBaris(b: BarisLog): void {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    const f = `${DIR}/denyut-${b.id}.jsonl`;
    fs.appendFileSync(f, JSON.stringify(b) + '\n');
    try {
      const st = fs.statSync(f);
      if (st.size > MAKS_LOG) {
        const baris = fs.readFileSync(f, 'utf8').trim().split('\n').slice(-800);
        fs.writeFileSync(f, baris.join('\n') + '\n');
      }
    } catch { /* rotasi menyusul */ }
  } catch { /* disk penuh — denyut berikutnya mencoba */ }
}

function tulisState(): void {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(F_STATE, JSON.stringify({ at: new Date().toISOString(), organ: Object.values(state) }, null, 1));
  } catch { /* abai — state menyusul */ }
}

async function denyutSekali(
  def: { id: string; label: string; intervalTargetMs: number; catatan: string; beat: () => Promise<Record<string, unknown>> },
): Promise<void> {
  if (jalanSekarang.has(def.id)) return; // anti-overlap — beat sebelumnya masih jalan
  jalanSekarang.add(def.id);
  const s = (state[def.id] ??= {
    id: def.id, label: def.label, intervalTargetMs: def.intervalTargetMs, catatan: def.catatan,
    denyutKe: 0, nOk: 0, nGagal: 0, nGagalBeruntun: 0, status: 'BARU' as StatusOrgan,
    atMulai: new Date().toISOString(), atTerakhirCoba: null, atBerhasilTerakhir: null,
    durMsTerakhir: null, durMsRata: null, intervalAktualMsTerakhir: null,
    errorTerakhir: null, pemulihan: [], ringkasTerakhir: null,
  });
  const t0 = Date.now();
  const intervalAktual = s.atTerakhirCoba ? t0 - Date.parse(s.atTerakhirCoba) : null;
  let ok = true; let catatan = '';
  try {
    const ringkas = await def.beat();
    s.ringkasTerakhir = ringkas;
    catatan = typeof ringkas?.catatan === 'string' ? (ringkas.catatan as string) : '';
  } catch (e) {
    ok = false;
    catatan = e instanceof Error ? e.message.slice(0, 180) : 'gagal tanpa pesan';
  }
  const durMs = Date.now() - t0;
  s.denyutKe++;
  s.atTerakhirCoba = new Date(t0).toISOString();
  s.durMsTerakhir = durMs;
  s.durMsRata = s.durMsRata === null ? durMs : Math.round((s.durMsRata * 0.7 + durMs * 0.3));
  s.intervalAktualMsTerakhir = intervalAktual;
  if (ok) {
    s.nOk++;
    s.nGagalBeruntun = 0;
    s.atBerhasilTerakhir = s.atTerakhirCoba;
    if (s.status !== 'HIDUP') {
      if (s.status === 'GANGGUAN') s.pemulihan.push({ at: s.atTerakhirCoba, dari: 'GANGGUAN', ke: 'HIDUP' });
      s.status = 'HIDUP';
    }
    s.errorTerakhir = null;
  } else {
    s.nGagal++;
    s.nGagalBeruntun++;
    s.errorTerakhir = catatan;
    if (s.nGagalBeruntun >= 2 && s.status !== 'GANGGUAN') {
      s.pemulihan.push({ at: s.atTerakhirCoba, dari: s.status, ke: 'GANGGUAN' });
      s.status = 'GANGGUAN';
    }
  }
  logBaris({ at: s.atTerakhirCoba, id: def.id, ok, durMs, intervalAktualMs: intervalAktual, catatan: catatan || undefined });
  tulisState();
  jalanSekarang.delete(def.id);
}

export type OrganDef = { id: string; label: string; intervalTargetMs: number; catatan: string; beat: () => Promise<Record<string, unknown>>; jedaAwalMs?: number };

const ORGAN: OrganDef[] = [];

export function daftarOrgan(): StateOrgan[] {
  return Object.values(state);
}

export function bacaLogOrgan(id: string, n = 30): BarisLog[] {
  try {
    const f = `${DIR}/denyut-${id}.jsonl`;
    if (!fs.existsSync(f)) return [];
    return fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).slice(-n)
      .map((b) => { try { return JSON.parse(b) as BarisLog; } catch { return null; } })
      .filter((b): b is BarisLog => b !== null);
  } catch { return []; }
}

// ---------------- scheduler mandiri (dipanggil instrumentation) ----------------
export function nyalakanOrgan(defs: OrganDef[]): void {
  const g = globalThis as unknown as { __elsaOrganTimer?: NodeJS.Timeout; __elsaOrganDaftar?: OrganDef[] };
  if (g.__elsaOrganTimer) return; // anti-dob — hot-reload aman
  for (const d of defs) {
    if (!ORGAN.some((o) => o.id === d.id)) ORGAN.push(d);
    if (d.jedaAwalMs === 0) void denyutSekali(d).catch(() => null); // denyut pertama langsung
  }
  g.__elsaOrganDaftar = ORGAN;
  // pusat detak: tiap 20 dtk cek organ jatuh tempo (interval diukur DARI coba terakhir
  // supaya interval aktual dapat diaudit — mandatar E12.1: ketepatan interval tercatat)
  g.__elsaOrganTimer = setInterval(() => {
    const kini = Date.now();
    for (const d of ORGAN) {
      const s = state[d.id];
      const jatuhTempo = !s || !s.atTerakhirCoba || kini - Date.parse(s.atTerakhirCoba) >= d.intervalTargetMs;
      if (jatuhTempo) void denyutSekali(d).catch(() => null);
    }
  }, 20_000);
  tulisState();
}
