// ============================================================
// MICAPROFITA-ELSA · API KALENDER TOKENOMIK RESMI
// (perintah pemilik 2026-12-13: "Jadwal unlock. Jadwal distribusi.
//  Pengumuman listing. Segala angka yang membawa tanggal pasti.")
//
// GET /api/elsa/tokenomik → kalender resmi ber-tanggal + tekanan supply
//   derivatif + adilan silang model-beredar vs agregator. SEMUA angka
//   dari db/elsa/tokenomik/kalender.json (sumber ber-URL + tingkat
//   RESMI/TERVERIFIKASI/PERKIRAAN) atau aritmetika ber-rumus dari istilah
//   vesting — nol angka karangan (G1/G5). Nol fetch jaringan di sini:
//   kalender = FAKTA tersimpan; pembacaan <10ms; snapshot anti-mati.
// ============================================================
import { NextResponse } from 'next/server';
import {
  bacaKalenderTokenomik, tekananSupply, peristiwaUntukPeta, peristiwaDalamJendela,
  ringkasTokenomik, F_KALENDER,
} from '@/lib/elsa/tokenomik';
import fs from 'node:fs';

export const dynamic = 'force-dynamic';

const F_SNAPSHOT = '/home/z/my-project/db/elsa/tokenomik/kesan-terakhir.json';
const TTL_MS = 300_000;
let cache: { at: number; val: unknown } | null = null;

export async function GET() {
  if (cache && Date.now() - cache.at < TTL_MS) return NextResponse.json(cache.val);
  const kalender = bacaKalenderTokenomik();
  if (!kalender) {
    return NextResponse.json({ keadaan: 'TAK-TERBACA', gagal: `kalender.json tak terbaca di ${F_KALENDER} — bukti kurang, nol angka karangan (G1)`, at: new Date().toISOString() }, { status: 200 });
  }
  const tekanan = tekananSupply();
  const payload = {
    keadaan: 'HIDUP',
    at: new Date().toISOString(),
    ringkas: ringkasTokenomik(),
    identitas: kalender.identitas,
    pasokan: kalender.pasokan,
    alokasi: kalender.alokasi,
    catatanAlokasi: kalender.catatanAlokasi,
    peristiwa: kalender.peristiwa,
    derivasi: kalender.derivasi,
    catatanDerivasi: kalender.catatanDerivasi,
    yangBelumDitemukan: kalender.yangBelumDitemukan,
    tekananSupply: tekanan,
    peristiwaDatang: peristiwaUntukPeta(),
    jendela90Hari: peristiwaDalamJendela(90),
  };
  try {
    fs.mkdirSync('/home/z/my-project/db/elsa/tokenomik', { recursive: true });
    fs.writeFileSync(F_SNAPSHOT, JSON.stringify(payload));
  } catch { /* snapshot gagal — payload tetap dijawab jujur */ }
  cache = { at: Date.now(), val: payload };
  return NextResponse.json(payload);
}
