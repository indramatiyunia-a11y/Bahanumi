// ============================================================
// API AUTOMATA REPAIR (automata-v1, hukum 35) — JANTUNG INKARNASI
// GET  → dossier anti-deprecation: garis keturunan V301..V309 +
//        organ pengawas (umur berkas nyata) + skor anti-deprekasi +
//        protokol penerus. SETIAP GET = satu denyut jantung yang
//        menulis wasiat penerus db/elsa/automata/inkarnasi.json —
//        identitas ELSA tinggal di berkas, bukan di ingatan model.
// ============================================================
import { NextResponse } from 'next/server';
import { bacaAutomata } from '@/lib/elsa/automata';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json(bacaAutomata());
  } catch (e) {
    return NextResponse.json({ error: 'automata gagal berdenyut', ket: String(e) }, { status: 500 });
  }
}
