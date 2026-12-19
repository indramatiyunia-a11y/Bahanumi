// ============================================================
// KESEGARAN — bukti anti-beku (perintah pemilik 2026-12-15:
// "Kalau sistem menampilkan sesuatu yang beku, berarti sistem itu sudah
// berbohong… tidak ada lagi grafik yang membeku").
//
// Setiap lapisan data mencatat ASAL & UMUR datanya: venue mana, kapan
// diambil, dari kanal apa (venue segar / venue cadangan / cache usang).
// Strip kesegaran di header membaca registry ini — angka beku TIDAK
// MUNGKIN tersembunyi lagi: umur > ambang menyala BEKU di depan mata.
// Tanpa angka karangan: yang tidak tercatat memang tak tampil.
// ============================================================

export type KanalKesegaran = 'SEGAR' | 'CADANGAN' | 'USANG';

export type KesegaranEntri = {
  organ: string;   // 'candle-D-200', 'ticker', …
  venue: string;   // 'bybit', 'mexc-cadangan', 'cache-usang'
  kanal: KanalKesegaran;
  at: number;      // epoch ms saat data terakhir BERHASIL diambil
  jumlah: number;  // jumlah baris/candle yang dibawa
};

export type KesegaranVonis = {
  verdict: 'SEHAT' | 'WASPADA' | 'BEKU';
  terburukUsiaDetik: number;
  terburukOrgan: string | null;
  entri: (KesegaranEntri & { usiaDetik: number; beku: boolean })[];
  at: string;
  ambangDetik: number;
};

const AMBANG_BEKU_DETIK = 180; // >3 menit tanpa data segar dari venue = BEKU
const AMBANG_WASPADA_DETIK = 90;

type Reg = { m: Map<string, KesegaranEntri> };
function reg(): Reg {
  const g = globalThis as unknown as { __elsaKesegaran?: Reg };
  if (!g.__elsaKesegaran) g.__elsaKesegaran = { m: new Map() };
  return g.__elsaKesegaran;
}

/** Catat satu pengambilan data. Dipanggil lapisan data SETIAP kali venue/cache diambil. */
export function catatKesegaran(organ: string, venue: string, kanal: KanalKesegaran, at: number, jumlah: number): void {
  if (!organ || !venue) return;
  reg().m.set(organ, { organ, venue, kanal, at, jumlah });
}

/** Baca seluruh registry dengan umur terhitung + vonis keseluruhan. */
export function bacaKesegaran(): KesegaranVonis {
  const kini = Date.now();
  const entri = [...reg().m.values()]
    .map((e) => ({ ...e, usiaDetik: Math.max(0, Math.round((kini - e.at) / 1000)), beku: e.kanal !== 'SEGAR' || kini - e.at > AMBANG_BEKU_DETIK * 1000 }))
    .sort((a, b) => b.usiaDetik - a.usiaDetik);
  const terburuk = entri[0] ?? null;
  const nBeku = entri.filter((e) => e.beku).length;
  const verdict: KesegaranVonis['verdict'] =
    entri.length === 0 ? 'BEKU' : nBeku === 0 ? 'SEHAT' : nBeku >= 2 || (terburuk?.usiaDetik ?? 0) > AMBANG_WASPADA_DETIK * 6 ? 'BEKU' : 'WASPADA';
  return {
    verdict,
    terburukUsiaDetik: terburuk?.usiaDetik ?? 0,
    terburukOrgan: terburuk?.organ ?? null,
    entri,
    at: new Date().toISOString(),
    ambangDetik: AMBANG_BEKU_DETIK,
  };
}

export const LEGENDA_KESEGARAN = 'SEGAR = dari venue utama <ambang · CADANGAN = venue cadangan (MEXC/Gate/Bitget) · USANG = cache terselamatkan — angka beku tidak pernah tampil sebagai segar';
