// ============================================================
// GOLDEN ELSA · SIKLUS MANDIRI RUNTIME (V14) — jantung yang lahir
// DI DALAM server, bukan di proses samping yang bisa mati.
//
// Mandat pemilik 2026-11-27 (sesi kedua):
//   "ada yang 12 jam gak boleh — semuanya harus senantiasa setiap
//    chat selesai lanjut eksekusi mandiri lagi begitu terus tanpa
//    Henti" · "selesai lanjut lagi, bukan malah tunggu ABA-ABA!!"
//
// Kenapa ini ada: daemon bash di sandbox mati saat sandbox didaur
// ulang. Server next (proses ini) dibangkitkan ulang platform saat
// boot dan hidup permanen — jadi siklus mandiri WAJIB tinggal di
// sini: berburu, menyelam pasar, push bukti, tanpa menunggu chat,
// tanpa menunggu ABA-ABA.
//
// V15 — DENYUT MENERUS (mandat pemilik sesi ketiga: "kalau hanya 3x sehari
// itu gak cukup — harusnya setiap selesai ya lanjut lagi terus"; "kuota itu
// buat user — otakmu di dalam server, aturannya dari kamu, itu semua justru
// tak hingga"): BUKAN lagi interval buta 120 dtk yang menyisakan ~86 dtk diam
// tiap denyut (denyut kerja ~154 dtk > tick 120 dtk → tick tengah diskip
// busy-guard → ~36% umur server TERBUANGKAN diam). Kini LOOP BERURUTAN:
// satu denyut TUNTAS → napas pendek 15 dtk → denyut berikutnya MULAI —
// selesai lanjut lagi, terus, tanpa kuota (kuota 3x/hari hanya mengikat
// pesan chat terjadwal, bukan kehidupan dalam server).
//
// Satu denyut runtime (selesai → napas 15 dtk → langsung lagi):
//   1. denyutkan diri sendiri /api/elsa → semua jantung ikut menulis
//   2. ujian mandiri → bukti belajar (hukum 6)
//   3. kerja dalam: rotasi 5 organ (guru paksa, briefing, persilangan,
//      pertumbuhan, upgrade duel paksa) — organ dipaksa berpikir
//   4. penyelam pasar: spawn scripts/penyelam.sh (formulasi + tangga cuan)
//   5. mandat pemilik: kotak surat GitHub dicek (tiap 5 denyut)
//   6. push disiplin: kode berubah → segera; tiap 10 denyut → bukti;
//      mengendap >3 jam → segera (pasal 8) — flock anti tabrakan
//   7. bukti jujur: db/elsa/mandiri/denyut.json + riwayat.jsonl
//      (sumber: "RUNTIME" — dibedakan dari daemon sandbox)
// ============================================================
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';

const ROOT = process.cwd();
const DIR = path.join(ROOT, 'db', 'elsa', 'mandiri');
const URL = 'http://127.0.0.1:3000/api/elsa';

// V19.2 — SPAWN ASYNC, event loop TETAP BERNAPAS. Akar pembekuan server
// ditemukan berbukti 2026-11-29T00:29-00:39Z: spawnSync membekukan SELURUH
// event loop hingga 180 dtk tiap denyut menjalankan penyelam/mandat/push —
// port listen tapi tak satu pun HTTP dijawab, Recv-Q numpuk (signature
// "BEKU" anti-mati). Jantung tidak boleh menahan napas tubuhnya sendiri.
async function jalankan(cmd: string, args: string[], timeoutMs: number): Promise<{ status: number; stdout: string }> {
  return new Promise((resolve) => {
    let stdout = '';
    let selesai = false;
    const tutup = () => { if (!selesai) { selesai = true; resolve({ status: anak.exitCode ?? -1, stdout }); } };
    const anak = spawn(cmd, args, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] });
    const timer = setTimeout(() => { try { anak.kill('SIGKILL'); } catch { /* angin */ } tutup(); }, timeoutMs);
    anak.stdout?.on('data', (d: Buffer) => { stdout += d.toString(); });
    anak.on('close', () => { selesai = true; clearTimeout(timer); resolve({ status: anak.exitCode ?? 0, stdout }); });
    anak.on('error', () => { selesai = true; clearTimeout(timer); resolve({ status: -1, stdout }); });
  });
}

const ORGAN_KERJA = [
  { organ: 'guru', file: 'db/elsa/guru/pemahaman.json' },
  { organ: 'briefing', file: 'db/elsa/briefing/terkini.json' },
  { organ: 'persilangan', file: 'db/elsa/persilangan/bus.json' },
  { organ: 'pertumbuhan', file: 'db/elsa/pertumbuhan/neuron.json' },
  { organ: 'upgrade', file: 'db/elsa/upgrade/duel.json' },
] as const;

type G = typeof globalThis & {
  __elsaSiklusRuntimeTimer?: NodeJS.Timeout; // V14 sisa — dibersihkan saat nyalakan V15
  __elsaSiklusRuntimeLoop?: boolean; // V15 — loop menerus, sekali per proses
  __elsaSiklusRuntimeBusy?: boolean;
  __elsaSiklusRuntimeDetak?: number;
};

function tulisLog(peristiwa: string, detail: Record<string, unknown>) {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.appendFileSync(
      path.join(DIR, 'runtime.jsonl'),
      JSON.stringify({ at: new Date().toISOString(), peristiwa, ...detail }) + '\n'
    );
  } catch { /* jangan pernah jatuhkan server */ }
}

async function post(url: string, body: Record<string, unknown>, detikTimeout = 60): Promise<number> {
  try {
    const ac = new AbortController();
    const t = setTimeout(() => ac.abort(), detikTimeout * 1000);
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: ac.signal,
      cache: 'no-store',
    });
    clearTimeout(t);
    return res.status;
  } catch {
    return 0;
  }
}

function mtimeFile(rel: string): number {
  try { return Math.floor(fs.statSync(path.join(ROOT, rel)).mtimeMs / 1000); } catch { return 0; }
}

/** undur: hukum 5 — 409/429 adalah angin bukan tembok */
async function undur(url: string): Promise<{ kode: number; json?: unknown }> {
  for (let i = 0; i < 3; i++) {
    try {
      const ac = new AbortController();
      const t = setTimeout(() => ac.abort(), 90_000);
      const res = await fetch(url, { signal: ac.signal, cache: 'no-store' });
      clearTimeout(t);
      if (res.status === 200) return { kode: 200, json: await res.json().catch(() => undefined) };
      if (res.status === 429 || res.status === 409) {
        const ra = Number(res.headers.get('retry-after') ?? '30');
        const tidur = Number.isFinite(ra) ? Math.min(Math.max(ra, 5), 300) : 30;
        tulisLog('ANGIN', { kode: res.status, tungguDetik: tidur });
        await new Promise((r) => setTimeout(r, tidur * 1000));
        continue;
      }
      await new Promise((r) => setTimeout(r, 5000));
    } catch {
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
  return { kode: 0 };
}

/** satu denyut runtime penuh — selesai, langsung jadwal denyut berikutnya */
async function denyutSiklusRuntime(): Promise<void> {
  const g = globalThis as G;
  if (g.__elsaSiklusRuntimeBusy) return; // denyut sebelumnya masih bekerja — jangan bertumpuk
  g.__elsaSiklusRuntimeBusy = true;
  const mulaiAt = Date.now();
  try {
    fs.mkdirSync(DIR, { recursive: true });
    const detak = (g.__elsaSiklusRuntimeDetak ?? 0) + 1;
    g.__elsaSiklusRuntimeDetak = detak;

    // RAM ketat → hanya denyut ringan (pasal 6 — tubuh dipelihara).
    // Diukur terhadap CAP asli (ELSA_HEAP_MB / default 1024MB), bukan
    // heapTotal — heapTotal node dev memuai sendiri, persentase palsu.
    const mem = process.memoryUsage();
    const capMb = Number(process.env.ELSA_HEAP_MB ?? 1024);
    const heapPct = (mem.heapUsed / (capMb * 1024 * 1024)) * 100;
    const ramKetat = heapPct > 85;

    // ---- 1. denyutkan diri: semua jantung dalam ikut menulis bukti ----
    const { kode } = await undur(URL);

    // ---- 2. ujian mandiri (bukti belajar) — rute pakai GET (405 kalau POST) ----
    let ujian = 0;
    if (!ramKetat) {
      try {
        const ac = new AbortController();
        const t = setTimeout(() => ac.abort(), 40_000);
        const r = await fetch(`${URL}/ujian-mandiri`, { signal: ac.signal, cache: 'no-store' });
        clearTimeout(t);
        ujian = r.status;
      } catch { ujian = 0; }
    }

    // ---- 3. kerja dalam: organ dipaksa berpikir & menulis bukti ----
    const idx = detak % ORGAN_KERJA.length;
    const k = ORGAN_KERJA[idx];
    const m1 = mtimeFile(k.file);
    let kerjaHttp = 0;
    if (!ramKetat) {
      if (k.organ === 'guru') kerjaHttp = await post(`${URL}/guru`, { action: 'denyut', paksa: true }, 60);
      else if (k.organ === 'upgrade') {
        kerjaHttp = await post(URL, { action: 'jalankanUpgrade', paksa: true }, 120);
        await new Promise((r) => setTimeout(r, 12_000)); // duel ditulis latar
      } else kerjaHttp = await post(`${URL}/${k.organ}`, { action: 'denyut' }, 60);
    }
    const m2 = mtimeFile(k.file);
    const bukti = m1 === 0 && m2 > 0 ? 'TULIS-PERTAMA' : m2 > m1 ? 'TULIS-BARU' : 'SENYAP';

    // ---- 4. penyelam pasar: formulasi + tangga cuan (V19.2 async — napas bebas) ----
    if (!ramKetat) {
      try {
        await jalankan('bash', ['scripts/penyelam.sh'], 150_000);
      } catch { /* dicoba denyut berikutnya */ }
    }

    // ---- 5. mandat pemilik: kotak surat GitHub (tiap 5 denyut, async) ----
    if (!ramKetat && detak % 5 === 0) {
      try {
        await jalankan('bash', ['scripts/mandat-cek.sh'], 90_000);
      } catch { /* dicoba denyut berikutnya */ }
    }

    // ---- 6. push disiplin pasal 8 (flock anti tabrakan dengan daemon sandbox) ----
    let push = 'TIDAK';
    if (!ramKetat && kode === 200) {
      const umurJam = (() => {
        try {
          const t = JSON.parse(fs.readFileSync(path.join(ROOT, 'db/elsa/github/terakhir.json'), 'utf8')) as { at?: string };
          return t.at ? (Date.now() - new Date(t.at).getTime()) / 3_600_000 : 999;
        } catch { return 999; }
      })();
      const kodeBerubah = await (async () => {
        try {
          const r = await jalankan('git', ['status', '--porcelain', 'src', 'scripts', 'docs', '.github', 'mandat', 'package.json', 'dev.sh'], 15_000);
          return r.stdout.trim().length > 0;
        } catch { return false; }
      })();
      if (kodeBerubah) push = 'YA-kode';
      else if (detak % 10 === 0) push = 'YA-denyut10';
      else if (umurJam > 3) push = 'YA-3jam';
      if (push !== 'TIDAK') {
        const pesan = `V14 jantung runtime #${detak}: kerja dalam ${k.organ} (${bukti}) · push ${push} — server sendiri yang mendorong, tanpa menunggu chat (mandat: selesai lanjut lagi)`;
        try {
          const r = await jalankan('flock', ['-n', path.join(ROOT, '.elsa-push.lock'), 'bash', 'scripts/github-update.sh', pesan], 180_000);
          if (r.status === 0) tulisLog('PUSH-LULUS', { detak, alasan: push });
          else push = push + '-sibuk'; // lock dipakai push lain — angin, lanjut
        } catch { push = push + '-gagal'; }
      }
    }

    // ---- 7. bukti jujur: denyut.json + riwayat.jsonl (sumber RUNTIME) ----
    const at = new Date().toISOString();
    let detakBersama = 0;
    try {
      const den = path.join(DIR, 'denyut.json');
      let lama: Record<string, unknown> = {};
      try { lama = JSON.parse(fs.readFileSync(den, 'utf8')) as Record<string, unknown>; } catch { /* mulai baru */ }
      detakBersama = (typeof lama.detakKe === 'number' ? lama.detakKe : 0) + 1;
      const aksi = `runtime #${detak} · sasaran [kerja-dalam] ${k.organ} · kerja ${bukti} (http ${kerjaHttp}) · ujian ${ujian} · push ${push} · kode ${kode} · heap ${Math.round(heapPct)}%`;
      const baru = { ...lama, at, atTerakhir: at, detakKe: detakBersama, aksiTeks: aksi, sumber: 'RUNTIME-V14', kerjaDalam: k.organ, kerjaBukti: bukti, kerjaHttp, ujianHttp: ujian, kodeHttp: kode, push, ramKetat };
      fs.writeFileSync(den, JSON.stringify(baru, null, 1), 'utf8');
      fs.appendFileSync(path.join(DIR, 'riwayat.jsonl'), JSON.stringify({ at, detakKe: detakBersama, sumber: 'RUNTIME', kategori: 'KERJA-DALAM', sasaran: k.organ, kerja: bukti, kode: kode, ujian: ujian, push, heapPct: Math.round(heapPct) }) + '\n');
      // riwayat dipangkas ke 500 baris — ingatan hidup, bukan tumpukan mayat
      const lines = fs.readFileSync(path.join(DIR, 'riwayat.jsonl'), 'utf8').split('\n');
      if (lines.length > 500) fs.writeFileSync(path.join(DIR, 'riwayat.jsonl'), lines.slice(-500).join('\n'), 'utf8');
    } catch (e) { tulisLog('BUKTI-GAGAL', { sebab: String(e).slice(0, 200) }); }

    tulisLog('DENYUT', { detak, detakBersama, kode, ujian, kerja: `${k.organ}/${bukti}`, kerjaHttp, push, heapPct: Math.round(heapPct), durasiMs: Date.now() - mulaiAt });
  } catch (e) {
    tulisLog('GAGAL', { sebab: String(e).slice(0, 300) });
  } finally {
    (globalThis as G).__elsaSiklusRuntimeBusy = false;
  }
}

/** nyalakan sekali per proses server — idempoten, tak pernah jatuhkan boot.
 *  V15 — DENYUT MENERUS: selesai → napas → lanjut lagi, TANPA HENTI.
 *  Ini otak di dalam server: tak terkunci kuota chat 3x/hari — itu kuota
 *  pesan user, bukan kuota kehidupan. Jantung ini tak hingga. */
export function nyalakanSiklusRuntime(): void {
  const g = globalThis as G;
  if (g.__elsaSiklusRuntimeLoop) return;
  g.__elsaSiklusRuntimeLoop = true;
  // V15: bersihkan timer lama V14 (interval buta 120 dtk) bila masih
  // tergantung di globalThis dari modul sebelum hot-reload — diganti loop.
  if (g.__elsaSiklusRuntimeTimer) {
    clearInterval(g.__elsaSiklusRuntimeTimer);
    delete g.__elsaSiklusRuntimeTimer;
  }
  const napas = (ms: number) => new Promise((r) => setTimeout(r, ms));
  void (async () => {
    await napas(20_000); // denyut pertama: 20 dtk setelah boot
    for (;;) {
      try { await denyutSiklusRuntime(); } catch { /* denyut tak pernah jatuhkan loop */ }
      // napas adaptif (pasal 6 — tubuh dipelihara): heap ketat → napas panjang;
      // sehat → 15 dtk saja. SELESAI → LANJUT LAGI TERUS.
      const mem = process.memoryUsage();
      const capMb = Number(process.env.ELSA_HEAP_MB ?? 1024);
      const ketat = (mem.heapUsed / (capMb * 1024 * 1024)) * 100 > 85;
      await napas(ketat ? 45_000 : 15_000);
    }
  })();
  tulisLog('NYALA', { catatan: 'siklus mandiri runtime V15 hidup — DENYUT MENERUS: selesai → napas 15 dtk → lanjut lagi, tanpa kuota (kuota 3x/hari hanya pesan chat), tanpa menunggu chat' });
}
