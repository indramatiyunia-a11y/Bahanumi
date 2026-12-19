'use client';

// ============================================================
// MICAPROFITA-ELSA · PERISAI JSON KLIEN V2 (mandat pemilik
// 2026-12-19 — standar ketahanan CIA/FBI/NASA: "situasi apapun harus
// bisa masuk akses dan berjalan normal"; "bila jaringan terputus,
// pertahankan data valid terakhir dan lanjutkan pembaruan otomatis").
//
// Empat lapis dipasang SEKALI untuk seluruh aplikasi (tanpa menyentuh
// call-site UI mana pun):
//   LAPIS 1 — json() dibersenjatai: dilarang menelan HTML/gibberish;
//             error yang naik JELAS (status+URL+potongan isi).
//   LAPIS 2 — GUDANG BAHAN (per-endpoint, localStorage): respons JSON
//             baik terakhir disimpan. Saat server 502/mati/di balik
//             proxy platform: DATA VALID TERAKHIR DISAJIKAN (dengan
//             umur via header x-elsa-umur-detik) — pengguna tetap
//             bekerja, bukan menatap layar error.
//   LAPIS 3 — PEMULIH OTOMATIS: setelah bahan basi disajikan, latar
//             belakang mencoba lagi dengan exponential backoff (10s →
//             5 mnt, batas 30 percobaan) sampai server hidup; data
//             segar otomatis menimpa gudang + event 'elsa-pulih'.
//             Percobaan pertama langsung tanpa bahan juga naik tangga
//             (1→2→4→8→15→30 dtk, 6 percobaan) sebelum menyerah jujur.
//   LAPIS 4 — HEMAT KUOTA: If-None-Match gudang dikirim ulang; 304 =
//             badan gudang disajikan ulang tanpa unduh ulang (0 byte
//             lewat kabel). Saat online kembali (event browser),
//             semua endpoint bergudang diperbarui diam-diam.
// Logika murni ada di lib/elsa/perisai-jantung.ts (diuji bun — bukti).
// Idempoten: penanda globalThis (React strict mode tidak menggandakan).
// ============================================================
import { useEffect } from 'react';
import {
  adiliJson,
  bahanBasiLayak,
  etagBahan,
  layakSebagaiBahan,
  simpanBahan,
} from '@/lib/elsa/perisai-jantung';

const MAKS_UMUR_KABAR_S = 24 * 60 * 60; // bahan >24 jam tidak lagi disajikan

export default function PerisaiJson() {
  useEffect(() => {
    const g = globalThis as unknown as { __perisaiJsonTerpasang?: boolean };
    if (g.__perisaiJsonTerpasang) return;
    g.__perisaiJsonTerpasang = true;

    // ---------- LAPIS 1: json() tak pernah menelan HTML ----------
    type JsonFn = (this: Response) => Promise<unknown>;
    const proto = Response.prototype as unknown as { json: JsonFn & { __perisai?: boolean } };
    if (!proto.json.__perisai) {
      const jsonPerisai = async function (this: Response): Promise<unknown> {
        const teks = await this.text();
        return adiliJson<unknown>(teks, this.status, this.url);
      };
      jsonPerisai.__perisai = true;
      proto.json = jsonPerisai as unknown as JsonFn;
    }

    // ---------- LAPIS 2-4: fetch tahanan ----------
    const w = window as unknown as { fetch?: typeof fetch };
    const fetchAsli = w.fetch?.bind(window) as (typeof fetch & { __perisai?: boolean }) | undefined;
    if (fetchAsli && !fetchAsli.__perisai) {
      const tangga = [1_000, 2_000, 4_000, 8_000, 15_000, 30_000]; // naik tangga tanpa bahan
      const tidur = (ms: number) => new Promise((r) => setTimeout(r, ms));

      const samaOriginApi = (url: string): boolean => {
        try {
          const u = new URL(url, location.origin);
          return u.origin === location.origin && u.pathname.startsWith('/api/');
        } catch { return false; }
      };

      const bahanRespons = (teks: string, etag: string | null, umurDetik: number, basi: boolean): Response =>
        new Response(teks, {
          status: 200,
          headers: {
            'Content-Type': 'application/json',
            'x-elsa-perisai': basi ? 'bahan-basi-disajikan' : 'bahan-304-disajikan',
            'x-elsa-umur-detik': String(umurDetik),
            ...(etag ? { 'x-elsa-etag': etag } : {}),
          },
        });

      const simpanDari = async (res: Response): Promise<Response> => {
        if (res.ok && samaOriginApi(res.url) && (res.status === 200 || res.status === 304)) {
          try {
            const teks = await res.clone().text();
            if (layakSebagaiBahan(200, teks)) {
              const etag = res.headers.get('x-elsa-etag') ?? res.headers.get('etag');
              simpanBahan(res.url, teks, etag);
            }
          } catch { /* gudang gagal — pengguna tetap dilayani */ }
        }
        return res;
      };

      // LAPIS 3 — pemulih latar: berusaha sampai server hidup lagi
      const pulihLatar = (url: string, init?: RequestInit): void => {
        void (async () => {
          for (let i = 0; i < 30; i++) {
            await tidur(i < 3 ? 10_000 : 60_000); // 3×10 dtk lalu tiap 1 mnt
            try {
              const r = await fetchAsli(url, init);
              if (r.ok) {
                await simpanDari(r);
                try { window.dispatchEvent(new CustomEvent('elsa-pulih', { detail: { url } })); } catch { /* abai */ }
                return; // pulih — tugas selesai
              }
            } catch { /* server masih tidur — percobaan berikutnya */ }
          }
        })();
      };

      const fetchPerisai = (async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        const metode = String(
          init?.method ?? (typeof input === 'object' && input !== null && 'method' in input ? String((input as Request).method) : 'GET') ?? 'GET'
        ).toUpperCase();
        const hanyalahGet = metode === 'GET' || metode === 'HEAD';
        const pakaiBahan = hanyalahGet && samaOriginApi(url);

        // LAPIS 4 — kirim etag gudang agar server bisa jawab 304 (0 byte)
        const initDenganEtag = (() => {
          if (!pakaiBahan) return init;
          const etag = etagBahan(url);
          if (!etag) return init;
          const h = new Headers(init?.headers);
          if (!h.has('if-none-match')) h.set('if-none-match', etag);
          return { ...init, headers: h };
        })();

        let res: Response | null = null;
        let galatJaringan: unknown = null;
        try {
          res = await fetchAsli(input, initDenganEtag);
        } catch (e) {
          galatJaringan = e;
        }

        // 304 → badan gudang disajikan ulang (tak ada byte yang diunduh lagi)
        if (res && res.status === 304 && pakaiBahan) {
          const b = bahanBasiLayak(url);
          if (b) return bahanRespons(b.teks, etagBahan(url), b.umurDetik, false);
        }

        // 5xx / jaringan mati → data valid terakhir DISAJIKAN, pemulih jalan
        const kekang = !res || res.status >= 500;
        if (pakaiBahan && kekang) {
          const b = bahanBasiLayak(url);
          if (b) {
            pulihLatar(url, init);
            return bahanRespons(b.teks, etagBahan(url), b.umurDetik, true);
          }
        }

        // tak ada bahan → naik tangga (GET saja), maks ~60 dtk sebelum menyerah jujur
        if (kekang && hanyalahGet) {
          for (const jeda of tangga) {
            await tidur(jeda);
            try {
              res = await fetchAsli(input, initDenganEtag);
              if (res && res.status < 500) { galatJaringan = null; break; }
            } catch { /* tangga berikutnya */ }
          }
          if (galatJaringan !== null || !res || res.status >= 500) {
            throw new Error(`PERISAI: server tak terjangkau setelah ${tangga.length} percobaan naik-tangga (${url}) — data terakhir tak tersedia karena belum pernah berhasil diambil.`);
          }
        }

        // 200 baik → simpan bahan, lewarkan respons asli
        if (res) {
          const hasil = await simpanDari(res);
          // HTML menyamar 200 → bila ada bahan, bahan lebih jujur untuk UI
          if (hasil.ok && pakaiBahan) {
            try {
              const teks = await hasil.clone().text();
              JSON.parse(teks); // uji
            } catch {
              const b = bahanBasiLayak(url);
              if (b) { pulihLatar(url, init); return bahanRespons(b.teks, etagBahan(url), b.umurDetik, true); }
            }
          }
          return hasil;
        }
        throw galatJaringan ?? new Error(`PERISAI: respons tidak ada untuk ${url}`);
      }) as typeof fetch & { __perisai?: boolean };
      fetchPerisai.__perisai = true;
      w.fetch = fetchPerisai;

      // LAPIS 4 — online lagi: semua endpoint bergudang disegarkan diam-diam
      window.addEventListener('online', () => {
        try {
          void fetchPerisai('/api/elsa', { cache: 'no-store' }).catch(() => null);
        } catch { /* abai */ }
      });
    }
  }, []);

  return null;
}
