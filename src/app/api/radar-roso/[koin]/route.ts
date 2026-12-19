// ============================================================
// MICAPROFITA-ELSA · API RADAR ROSO v3 — GET /api/radar-roso/[koin]
// (radar-roso-v3, hukum 42) — gabungan tiga organ ELSA:
//   organ 1 radar-roso           (300s) → radar.json
//   organ 2 radar-roso-likuidasi (60s)  → likuidasi-nadi.json
//   organ 3 radar-roso-dalang    (300s) → dalang.json
// ATURAN: API hanya MENYAJIKAN bukti organ — tidak mengarang;
// organ yang belum lahir dilaporkan BANGKIT jujur, usang dilabel.
// SATU JALUR (perintah pemilik 2026-12-02): koin yang dipelajari
// = ELSA. Koin lain = beda jalur → DITOLAK jujur.
// KEPUTUSAN FINAL (perintah pemilik 2026-12-02): "dari semua itu
// MAKA akan gimana, dan kemudian gimana — bukan penjelasan saja,
// harus ada intinya; senantiasa canggih dan fresh" — disintesis
// dari bukti organ oleh src/lib/elsa/keputusan-final.ts.
// ============================================================
import { NextResponse } from 'next/server';
import fs from 'node:fs';
import { hitungKeputusanFinal, type MasukanKeputusan } from '@/lib/elsa/keputusan-final';
import { bacaIntelMossad } from '@/lib/elsa/mossad-intel';
import { bacaDewan } from '@/lib/elsa/dewan-intel';

export const dynamic = 'force-dynamic';

const KOIN_PELAJARAN = 'ELSA'; // satu jalur — beda jalur ditolak

function bacaJson<T>(fp: string): T | null {
  try {
    if (!fs.existsSync(fp)) return null;
    return JSON.parse(fs.readFileSync(fp, 'utf8')) as T;
  } catch {
    return null;
  }
}

export async function GET(_req: Request, ctx: { params: Promise<{ koin: string }> }) {
  const { koin: mentah } = await ctx.params;
  const koin = mentah.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  if (!koin) return NextResponse.json({ error: 'koin kosong' }, { status: 400 });

  // ---- satu jalur: radar roso hanya menggali koin yang dipelajari ----
  if (koin !== KOIN_PELAJARAN) {
    return NextResponse.json({
      koin,
      mode: 'BEDA-JALUR-DITOLAK',
      pesan: `radar roso satu jalur — koin yang dipelajari = ${KOIN_PELAJARAN}. ${koin} adalah jalur lain dan tidak digali (perintah pemilik 2026-12-02: "fokus ke koin yang dipelajari — koin lain itu beda jalur").`,
      keputusanFinal: null,
    }, { status: 403 });
  }

  const DIR = `/home/z/my-project/db/${koin.toLowerCase()}/radar-roso`;

  const konfig = bacaJson<Record<string, unknown>>(`${DIR}/konfig.json`);
  const radar = bacaJson<Record<string, unknown>>(`${DIR}/radar.json`);
  const likuidasi = bacaJson<Record<string, unknown>>(`${DIR}/likuidasi-nadi.json`);
  const dalang = bacaJson<Record<string, unknown>>(`${DIR}/dalang.json`);

  if (!konfig) {
    return NextResponse.json({
      koin,
      mode: 'BANGKIT',
      pesan: `organ radar-roso ${koin} belum lahir — tidak ada bukti yang dikarang. nyalakan lewat: node scripts/radar-roso.mjs ${KOIN_PELAJARAN} (organ 1), node scripts/radar-roso-likuidasi.mjs ${KOIN_PELAJARAN} (organ 2), node scripts/radar-roso-dalang.mjs ${KOIN_PELAJARAN} (organ 3); atau restart server (boot-penjaga bagian 8).`,
      template: fs.existsSync(`${DIR}/template-v3.txt`) ? 'db/' + koin.toLowerCase() + '/radar-roso/template-v3.txt' : null,
      keputusanFinal: {
        at: new Date().toISOString(),
        vonis: {
          keputusan: 'MAKA: TUNGGU-BUKTI — organ belum lahir, radar tidak mengarang keputusan dari data kosong. Nyalakan organ, keputusan final menjawab sendiri begitu bukti tertulis.',
          arah: 'TUNGGU-BUKTI', tahap: 'MENUNGGU-ORGAN', teknik: 'NULL jujur',
          keyakinan: 0, rumusKeyakinan: 'keyakinan = 0 selama organ belum lahir (NULL jujur)', dasar: 'PERKIRAAN',
        },
        kesegaran: { status: 'BELUM-LAHIR', skor: 0 },
      },
    });
  }

  const umur = (fp: string): number | null => {
    const j = bacaJson<{ at?: string }>(fp);
    if (!j?.at) return null;
    return Math.round((Date.now() - new Date(j.at).getTime()) / 1000);
  };

  // gabungan vonis kepastian (dari organ; API tidak menghitung ulang)
  const radarObj = radar as MasukanKeputusan['radar'];
  const nadiObj = likuidasi as MasukanKeputusan['likuidasi'];
  const dalangObj = dalang as MasukanKeputusan['dalang'];
  const nadiGab = likuidasi as { f2?: { targetSerok?: { arah?: string; harga?: number; jarakPct?: number; fuel?: number; dasar?: string }; episode?: number } } | null;

  // KEPUTUSAN FINAL — disintesis tiap permintaan dari bukti organ terkini
  // (senantiasa fresh: dihitung ulang setiap GET, bukan disimpan basi)
  const keputusanFinal = hitungKeputusanFinal({
    koin,
    radar: radarObj,
    likuidasi: nadiObj,
    dalang: dalangObj,
    umurDetik: {
      radar: umur(`${DIR}/radar.json`),
      likuidasi: umur(`${DIR}/likuidasi-nadi.json`),
      dalang: umur(`${DIR}/dalang.json`),
    },
    // v4 doktrin negara: kursi intelijen MOSSAD — saling dukung mendukung
    mossad: bacaIntelMossad(),
    // v4.2 sidang gabungan: dewan 14 kursi arena dipanggil ke sidang final
    // (telaah pemilik "kenapa keyakinan rata-rata 60, tak pernah 99" — dewan
    // dulu tak pernah dihitung; kini kompak searah vonis final masuk formula)
    dewan: await bacaDewan(),
  });

  return NextResponse.json({
    koin,
    mode: 'PENUH',
    at: new Date().toISOString(),
    konfig,
    gabungan: {
      arah: radarObj?.f1?.arah ?? null,
      skorF1: radarObj?.f1?.skor ?? null,
      bbm: radarObj?.f1?.bbm ?? null,
      kepercayaan: radarObj?.f1?.kepercayaan ?? null,
      vonisDalang: dalangObj?.vonis?.dorong ?? null,
      teknik: dalangObj?.vonis?.teknik ?? null,
      tahapKini: dalangObj?.tahapan?.tahapKini ?? null,
      targetSerok: nadiGab?.f2?.targetSerok ?? null,
      episode: nadiGab?.f2?.episode ?? null,
      keputusanFinal: {
        arah: keputusanFinal.vonis.arah,
        keyakinan: keputusanFinal.vonis.keyakinan,
        kesegaran: keputusanFinal.kesegaran.status,
      },
    },
    umurDetik: {
      radar: umur(`${DIR}/radar.json`),
      likuidasi: umur(`${DIR}/likuidasi-nadi.json`),
      dalang: umur(`${DIR}/dalang.json`),
    },
    radar,
    likuidasi,
    dalang,
    keputusanFinal,
    template: 'db/' + koin.toLowerCase() + '/radar-roso/template-v3.txt',
  });
}
