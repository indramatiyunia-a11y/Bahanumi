// ============================================================
// MICAPROFITA-ELSA · PERISAI JANTUNG V2 — logika murni ketahanan
// klien (mandat pemilik 2026-12-19: "situasi apapun harus bisa masuk
// akses dan berjalan normal"; "2 bit per detik pun informasi paling
// penting tetap sampai"). Dipakai perisai-json.tsx; DIUJI NYATA oleh
// scripts/uji-perisai.ts (bun) — bukti, bukan klaim.
//
// Tiga kemampuan:
//   P1 AMAN-JSON   — teks diadili sebelum dipakai: JSON sah = dipakai;
//                    HTML/gibberish = error JELAS (status+url+potongan).
//   P2 GUDANG BAHAN — respons baik terakhir per-endpoint disimpan
//                    (localStorage bila ada; Node/pengujian = memori).
//   P3 SIKAP SAAAT  — server 502/mati/HTML: bahan baik terakhir
//      KEKANGANAN    DISAJIKAN (dengan umur) — pengguna tetap punya
//                    data valid, bukan layar error; latar belakang
//                    terus mencoba sampai pulih (exponential backoff).
//   P4 HEMAT KUOTA  — if-none-match disimpan + dikirim ulang; 304 =
//                    badan cached disajikan ulang (0 byte lewat jaringan).
// ============================================================

const AWALAN_KUNCI = 'elsa-bahan:v2:';
const MAKS_ENTRI = 48;
const MAKS_UMUR_BASIK_MS = 24 * 60 * 60 * 1000; // bahan >24 jam tak lagi disajikan

type Bahan = { etag: string | null; teks: string; at: number };

// Penyimpan: localStorage di browser; memori di Node/uji (isolasi antar-panggilan via peta)
let memori: Map<string, Bahan> | null = null;
function gudang(): Map<string, Bahan> {
  if (memori) return memori;
  try {
    if (typeof localStorage !== 'undefined') {
      const proxy = {
        entri: new Map<string, Bahan>(),
        muat(): Map<string, Bahan> {
          try {
            const n = Number(localStorage.getItem(AWALAN_KUNCI + '#count') ?? '0');
            for (let i = 0; i < n; i++) {
              const k = localStorage.getItem(AWALAN_KUNCI + '#k' + i);
              const v = localStorage.getItem(AWALAN_KUNCI + '#v' + i);
              if (k && v) {
                try {
                  const b = JSON.parse(v) as Bahan;
                  if (b && typeof b.at === 'number' && typeof b.teks === 'string') this.entri.set(k, b);
                } catch { /* baris rusak dilewati */ }
              }
            }
          } catch { /* privat mode — tetap hidup dengan entri kosong */ }
          return this.entri;
        },
        simpan(): void {
          try {
            let i = 0;
            for (const [k, v] of this.entri) {
              localStorage.setItem(AWALAN_KUNCI + '#k' + i, k);
              localStorage.setItem(AWALAN_KUNCI + '#v' + i, JSON.stringify(v));
              i++;
            }
            localStorage.setItem(AWALAN_KUNCI + '#count', String(i));
          } catch { /* kuota penuh — buang tertua lalu coba sekali lagi */
            const pertama = this.entri.keys().next();
            if (!pertama.done) this.entri.delete(pertama.value);
            try {
              let i2 = 0;
              for (const [k, v] of this.entri) {
                localStorage.setItem(AWALAN_KUNCI + '#k' + i2, k);
                localStorage.setItem(AWALAN_KUNCI + '#v' + i2, JSON.stringify(v));
                i2++;
              }
              localStorage.setItem(AWALAN_KUNCI + '#count', String(i2));
            } catch { /* biarkan — pengguna tetap dilayani dari memori hidup */ }
          }
        },
      };
      proxy.muat();
      memori = proxy.entri;
      (proxy.entri as unknown as { __simpan?: () => void }).__simpan = () => proxy.simpan();
      return memori;
    }
  } catch { /* lingkungan tanpa storage */ }
  memori = new Map();
  return memori;
}

function simpanGudang(g: Map<string, Bahan>): void {
  const f = (g as unknown as { __simpan?: () => void }).__simpan;
  if (f) f();
}

export function kunciBahan(url: string): string {
  try {
    const u = new URL(url, 'http://x'); // URL relatif pun sah
    return u.pathname + (u.search ?? '');
  } catch {
    return url;
  }
}

export function simpanBahan(url: string, teks: string, etag: string | null): void {
  if (!teks || teks.length > 4_000_000) return; // jaga kuota — bahan raksasa tak disimpan
  const g = gudang();
  const k = kunciBahan(url);
  g.set(k, { etag, teks, at: Date.now() });
  // buang entri tertua bila melampaui batas
  while (g.size > MAKS_ENTRI) {
    let tertua: string | null = null;
    let atTertua = Infinity;
    for (const [kk, vv] of g) if (vv.at < atTertua) { atTertua = vv.at; tertua = kk; }
    if (tertua) g.delete(tertua); else break;
  }
  simpanGudang(g);
}

export function bacaBahan(url: string): Bahan | null {
  return gudang().get(kunciBahan(url)) ?? null;
}

export function etagBahan(url: string): string | null {
  return bacaBahan(url)?.etag ?? null;
}

/** Bahan layak disajikan saat kekanganan? (umur < MAKS_UMUR_BASIK_MS) */
export function bahanBasiLayak(url: string, kini = Date.now()): { teks: string; umurDetik: number } | null {
  const b = bacaBahan(url);
  if (!b) return null;
  const umur = kini - b.at;
  if (umur < 0 || umur > MAKS_UMUR_BASIK_MS) return null;
  return { teks: b.teks, umurDetik: Math.round(umur / 1000) };
}

/** P1 — adili isi respons sebelum dipakai UI. */
export function adiliJson<T>(teks: string, status: number, url: string): T {
  let parsed: unknown;
  try {
    parsed = JSON.parse(teks);
  } catch {
    const potongan = teks.trim().slice(0, 120).replace(/\s+/g, ' ');
    const html = /^\s*<!doctype\s+html/i.test(teks) || /^\s*<html/i.test(teks);
    throw new Error(
      html
        ? `PERISAI: server balas HTML, bukan JSON — status ${status} ${url}. Server kemungkinan baru bangun/restart atau jalurnya salah; data terakhir tetap disajikan dari gudang bahan. Awal isi: "${potongan}"`
        : `PERISAI: server balas bukan JSON — status ${status} ${url}. Awal isi: "${potongan}"`
    );
  }
  return parsed as T;
}

/**
 * HIDRASI SEKETIKA (mandat kecepatan 2026-12-19): saat aplikasi baru menyala,
 * bahan baik terakhir dari gudang disajikan sebagai gambar pertama (stale-while-
 * revalidate klien) — pengguna melihat data dulu, bukan layar kosong; unduhan
 * segar menyusul di belakangnya. JSON rusak di gudang = null (jujur).
 */
export function hidrasiBahan<T>(url: string, kini = Date.now()): { data: T; umurDetik: number } | null {
  const b = bahanBasiLayak(url, kini);
  if (!b) return null;
  try {
    return { data: JSON.parse(b.teks) as T, umurDetik: b.umurDetik };
  } catch {
    return null;
  }
}

/** Status layak disimpan sebagai bahan baik? (200 dengan JSON sah) */
export function layakSebagaiBahan(status: number, teks: string): boolean {
  if (status !== 200) return false;
  try { JSON.parse(teks); return true; } catch { return false; }
}
