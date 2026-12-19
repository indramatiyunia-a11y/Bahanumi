// ============================================================
// MICAPROFITA-ELSA · PERISAI API V1 — catch-all JSON (mandat
// pemilik 2026-12-18: "jangan sampai kasus ini terjadi Error:
// Unexpected token '<', \"<!DOCTYPE \"... is not valid JSON").
//
// Akar masalah (bukti log dev): agent luar menembak jalur karangan
// (GET /api/eul 404, GET /api/bluai 404) — jalur tanpa route dijawab
// Next dengan HALAMAN HTML 404 → pemanggil yang memanggil .json()
// meledak "Unexpected token '<'". Kini SEMUA jalur /api/* tanpa
// route cocok dijawab JSON jujur + petunjuk peta jalur hidup —
// HTML tidak pernah lagi keluar dari /api, apa pun metodenya.
// Route statis selalu menang atas catch-all, jadi rute resmi tidak
// tersentuh sama sekali.
// ============================================================
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

function jawab(req: Request): NextResponse {
  let jalur = 'tak-diketahui';
  try {
    jalur = new URL(req.url).pathname;
  } catch { /* url rusak — tetap jawab JSON */ }
  return NextResponse.json(
    {
      ok: false as const,
      error: 'JALUR_API_TIDAK_DIKENAL',
      jalur,
      metode: req.method,
      at: new Date().toISOString(),
      penjelasan:
        'Jalur ini tidak punya route di server. Respons HTML 404 lama sudah diganti JSON ini agar parser klien tidak pernah lagi menelan "<!DOCTYPE" sebagai JSON. Periksa ejaan jalur, atau buka peta jalur hidup.',
      petaJalurHidup: '/api/elsa/jalur',
      contohJalurSah: [
        '/api',
        '/api/elsa',
        '/api/elsa/nadi',
        '/api/elsa/bissbol',
        '/api/elsa/wallstreet',
        '/api/elsa/gravitas',
        '/api/elsa/praduga',
        '/api/elsa/radar-roso',
        '/api/elsa/jalur',
      ],
    },
    {
      status: 404,
      headers: { 'x-elsa-perisai': 'catch-all-json' },
    },
  );
}

export async function GET(req: Request): Promise<NextResponse> {
  return jawab(req);
}
export async function POST(req: Request): Promise<NextResponse> {
  return jawab(req);
}
export async function PUT(req: Request): Promise<NextResponse> {
  return jawab(req);
}
export async function PATCH(req: Request): Promise<NextResponse> {
  return jawab(req);
}
export async function DELETE(req: Request): Promise<NextResponse> {
  return jawab(req);
}
export async function HEAD(req: Request): Promise<NextResponse> {
  return jawab(req);
}
export async function OPTIONS(req: Request): Promise<NextResponse> {
  return jawab(req);
}
