// SADAP TERTINGGI — pintu masuk sumber paling lebar (perintah mutlak
// pemilik 2026-12-13). GET = panen penuh 6 kanal (~30 sumber), formula
// sendiri (IDMV / CSI / ALIRAN-DK / VELOSITAS / GERBANG REGIME / PANEN
// TOTAL), persistensi db/elsa/sadap/. Cache 10 mnt — sumber tak
// digempur; semua kegagalan sumber dinyatakan jujur per sumber.
import { NextResponse } from 'next/server';
import { sadapTertinggi, bacaPanen } from '@/lib/elsa/sadap-tertinggi';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await sadapTertinggi('API');
    const baca = bacaPanen();
    return NextResponse.json({
      ...data,
      kejujuran: {
        at: baca.data?.at ?? null,
        kehidupan: baca.kehidupan,
        usiaMenit: baca.usia !== null ? Math.round(baca.usia / 60000) : null,
        catatan: 'semua angka dari fetch nyata per sumber; sumber mati/terkunci-kunci dinyatakan apa adanya (G1/G5); GRAVITAS membaca panen ini sebagai SATU keluarga suara teraudit (G7 buku-tanda)',
      },
    });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'panen gagal' }, { status: 500 });
  }
}
