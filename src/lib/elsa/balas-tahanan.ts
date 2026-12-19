// ============================================================
// MICAPROFITA-ELSA · BALAS TAHANAN V1 (mandat ketahanan pemilik
// 2026-12-19 — standar CIA/FBI/NASA: "cakupan informasi seluas
// mungkin dengan konsumsi bandwidth pengguna seminimal mungkin").
//
// Satu pintu respons JSON untuk endpoint berat:
//   1. KOMPRESI GZIP DI LEVEL ROUTE — mode dev Next TIDAK mengompresi
//      (terukur: /api/elsa 1.225.734 B mentah, Accept-Encoding diabaikan).
//      Helper ini mengompres sendiri bila klien mau gzip → kuota
//      pengguna turun ~85% tanpa menyentuh satu pun call-site UI.
//      Browser mendekompres transparan (content-encoding standar).
//   2. ETAG + 304 — payload identik = respons TANPA BADAN (0 byte).
//      Klien (perisai + cache HTTP browser) otomatis kirim
//      If-None-Match; server jawab 304 → informasi tetap segar,
//      bandwidth hampir nol.
//   3. KEPALA JUJUR — Cache-Control: no-cache (selalu revalidasi,
//      bukan sok segar), Vary: Accept-Encoding, x-elsa-etag untuk
//      klien non-HTTP-cache.
// ============================================================
import zlib from 'node:zlib';
import crypto from 'node:crypto';

const GZIP_MIN_B = 1024; // di bawah ini, biaya gzip > hematnya

function etagDari(teks: string): string {
  return '"' + crypto.createHash('sha1').update(teks).digest('hex').slice(0, 24) + '"';
}

function ifNoneMatchCocok(inm: string | null, etag: string): boolean {
  if (!inm) return false;
  return inm
    .split(',')
    .map((s) => s.trim())
    .some((s) => s === etag || s === 'W/' + etag || s === '*');
}

export async function balasTahanan(
  req: Request,
  payload: unknown,
  opsi?: { status?: number; boleh304?: boolean; headerTambahan?: Record<string, string> }
): Promise<Response> {
  const teks = JSON.stringify(payload);
  const etag = etagDari(teks);
  const status = opsi?.status ?? 200;

  // --- 304: payload sama persis — jawab tanpa badan (0 byte) ---
  if (opsi?.boleh304 !== false && status === 200 && ifNoneMatchCocok(req.headers.get('if-none-match'), etag)) {
    return new Response(null, {
      status: 304,
      headers: { ETag: etag, Vary: 'Accept-Encoding', 'Cache-Control': 'no-cache', 'x-elsa-perisai': 'etag-304' },
    });
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ETag: etag,
    Vary: 'Accept-Encoding',
    'Cache-Control': 'no-cache',
    'x-elsa-etag': etag,
    'x-elsa-bahan': `byte=${teks.length}`,
    ...(opsi?.headerTambahan ?? {}), // telemetri jujur opsional (mis. x-elsa-sandi)
  };

  // --- gzip di level route: satu-satunya jalan kompresi di mode dev ---
  const enc = (req.headers.get('accept-encoding') ?? '').toLowerCase();
  if (enc.includes('gzip') && teks.length >= GZIP_MIN_B) {
    try {
      const buf = await new Promise<Buffer>((resolve, reject) =>
        zlib.gzip(Buffer.from(teks, 'utf8'), { level: 6 }, (err, hasil) => (err ? reject(err) : resolve(hasil)))
      );
      headers['Content-Encoding'] = 'gzip';
      headers['x-elsa-bahan'] = `byte=${teks.length} terkirim=${buf.length}`;
      return new Response(buf as unknown as BodyInit, { status, headers });
    } catch {
      /* gzip gagal — jatuh ke teks polos, jangan pernah gagalkan respons */
    }
  }
  return new Response(teks, { status, headers });
}
