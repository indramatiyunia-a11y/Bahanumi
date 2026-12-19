// ============================================================
// MICAPROFITA-ELSA · API STATUS ORGAN — GET /api/elsa/organ
// (mandat E12 2026-12-18: standar bukti keberhasilan — waktu
// eksekusi & denyut terakhir, interval target vs realisasi, jumlah
// berhasil/gagal, status scheduler, riwayat pemulihan, kalibrasi
// prediksi vs realisasi pasar, status kalender otomatis).
// ============================================================
import { NextResponse } from 'next/server';
import { daftarOrgan, bacaLogOrgan } from '@/lib/elsa/organ';
import { bacaKalibrasi } from '@/lib/elsa/bukti';
import { bacaKalenderAuto } from '@/lib/elsa/kalender-auto';

export const dynamic = 'force-dynamic';

export async function GET() {
  const organ = daftarOrgan();
  return NextResponse.json({
    at: new Date().toISOString(),
    ringkas: organ.map((o) => ({
      id: o.id, label: o.label, status: o.status,
      intervalTargetMnt: Math.round(o.intervalTargetMs / 60000),
      intervalAktualMntTerakhir: o.intervalAktualMsTerakhir !== null ? Math.round(o.intervalAktualMsTerakhir / 60000 * 10) / 10 : null,
      denyutKe: o.denyutKe, nOk: o.nOk, nGagal: o.nGagal,
      durMsTerakhir: o.durMsTerakhir, durMsRata: o.durMsRata,
      atBerhasilTerakhir: o.atBerhasilTerakhir, umurSejakBerhasilMnt: o.atBerhasilTerakhir ? Math.round((Date.now() - Date.parse(o.atBerhasilTerakhir)) / 60000) : null,
      errorTerakhir: o.errorTerakhir, nPemulihan: o.pemulihan.length,
      catatan: o.catatan,
    })),
    organ, // state penuh (termasuk pemulihan + ringkasTerakhir)
    logTerakhir: Object.fromEntries(organ.map((o) => [o.id, bacaLogOrgan(o.id, 10)])),
    buktiKalibrasi: bacaKalibrasi(),
    kalenderAuto: (() => {
      const k = bacaKalenderAuto();
      return k ? { at: k.at, sumber: k.sumber, nPeristiwa: k.peristiwa.length, peristiwa: k.peristiwa.slice(0, 12), bentrokan: k.bentrokan, catatan: k.catatan } : null;
    })(),
  });
}
