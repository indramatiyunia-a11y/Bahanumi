// UJI ANTI-MATI PAPAN SKOR (bissbol) — 2026-12-04
// Temuan pemilik: papan skor MATI — "harga sudah berjalan dan waktu sudah
// berjalan sedangkan catatan dia hanya mentok di 01:00". Penyebab: bola yang
// jendela 60 menitnya tak terjangkau riwayat candle hidup (240 menit) diadili
// BERJALAN SELAMANYA ("jendela 60 menit belum tertutup" padahal jendela sudah
// lewat 17 jam). Uji ini membuktikan invariant baru:
//   I1  bola lebih tua dari riwayat hidup + arsip venue ada  → vonis NYATA (≠ BERJALAN)
//   I2  jendela tertutup waktu nyata + tanpa candle apa pun  → BALL konservatif (bukan BERJALAN)
//   I3  jendela masih terbuka + belum ada candle setelah kunci → BERJALAN sah
//   I4  jendela terbuka + candle berjalan + tak menyentuh apa pun → BERJALAN sah
//   I5  jendela terbuka + target tersentuh → STRIKE (perilaku lama utuh)
//   I6  REPLAY BOLA ZOMBI NYATA L-1796322089585 dengan ARSIP Bybit periode bola
import { adiliLemparan, type BarisRekamB } from '../src/lib/elsa/bissbol';

type Cand = { t: number; o: number; h: number; l: number; c: number; v: number };
const M = 60_000;
let gagal = 0;
function adil(nama: string, harapan: string, dapat: { hasil: string; catatan: string }, harapanCatatan?: RegExp) {
  const ok = dapat.hasil === harapan && (!harapanCatatan || harapanCatatan.test(dapat.catatan));
  if (!ok) gagal++;
  console.log(`${ok ? 'LULUS' : 'GAGAL'}  ${nama} → ${dapat.hasil} | ${dapat.catatan.slice(0, 90)}`);
}

function bolaSebagian(p: Partial<BarisRekamB>): BarisRekamB {
  const kini = Date.now();
  return {
    id: 'UJI-ANTI-MATI', waktuKunci: new Date(kini - 30 * M).toISOString(), hargaKunci: 0.081,
    arah: 'TURUN', jenis: 'FASTBALL', targetUtama: 0.0795, targetJauh: null,
    zonaBawah: 0.0793, zonaAtas: 0.0825, pagarLawan: 0.0822, pagarMelampaui: 0.0789,
    kepastian: 70, hash: 'uji', prev: '', waktuAdili: null, hasil: 'BERJALAN',
    catatan: 'bola uji', ...p,
  };
}
const deret = (mulaiMs: number, n: number, fn: (i: number, base: Cand) => void): Cand[] => {
  const out: Cand[] = [];
  for (let i = 0; i < n; i++) {
    const base: Cand = { t: mulaiMs + i * M, o: 0.081, h: 0.0812, l: 0.0808, c: 0.081, v: 1000 };
    fn(i, base); out.push(base);
  }
  return out;
};

// I2 — jendela tertutup waktu nyata, tanpa candle apa pun → BALL konservatif
adil('I2 jendela lewat + nol candle → BALL (bukan menggantung)',
  'BALL', adiliLemparan(bolaSebagian({ waktuKunci: new Date(Date.now() - 3 * 60 * M).toISOString() }), []));

// I3 — jendela terbuka, belum ada candle setelah kunci → BERJALAN sah
adil('I3 jendela terbuka + nol candle → BERJALAN sah',
  'BERJALAN', adiliLemparan(bolaSebagian({}), []));

// I4 — jendela terbuka, candle berjalan, tak menyentuh apa pun → BERJALAN sah
const hidup = deret(Date.now() - 20 * M, 20, (i, b) => { b.l = 0.0804; b.h = 0.0816; });
adil('I4 jendela terbuka + candle netral → BERJALAN sah',
  'BERJALAN', adiliLemparan(bolaSebagian({}), hidup));

// I5 — jendela terbuka, target TURUN tersentuh → STRIKE (perilaku lama utuh)
const kena = deret(Date.now() - 20 * M, 20, (i, b) => { if (i === 12) { b.l = 0.0794; b.c = 0.0800; } });
adil('I5 jendela terbuka + target kena → STRIKE',
  'STRIKE', adiliLemparan(bolaSebagian({}), kena));

// I6 — REPLAY BOLA ZOMBI NYATA + ARSIP Bybit periode bola (18:21–19:21 UTC, 3 Des 2026)
const zombi: BarisRekamB = {
  id: 'L-1796322089585', waktuKunci: '2026-12-03T18:21:29.585Z', hargaKunci: 0.086925,
  arah: 'TURUN', jenis: 'CURVEBALL', targetUtama: 0.0866, targetJauh: null,
  zonaBawah: 0.0866, zonaAtas: 0.0882, pagarLawan: 0.088, pagarMelampaui: 0.0859,
  kepastian: 89, targetDasar: 'BUKTI', pagarDasar: 'ASUMSI',
  hash: '4de89874fcd43271648be58b0d2f5e6bcefb46ae35cfd74cddb42e2516616bec',
  prev: '43cc8cef1035ccb758eb336e81616af985605156eda1d9108ff01125f6869592',
  waktuAdili: null, hasil: 'BERJALAN', catatan: 'bola di udara — dikunci SEBELUM harga bergerak (hash + waktu kunci)',
};
async function replay() {
  const kunciMs = new Date(zombi.waktuKunci).getTime();
  const akhir = kunciMs + 60 * M;
  const umurJam = Math.round(((Date.now() - kunciMs) / M / 60) * 10) / 10;
  const arsip: Cand[] = [];
  try {
    const r = await fetch(`https://api.bybit.com/v5/market/kline?category=spot&symbol=ELSAUSDT&interval=1&start=${kunciMs}&end=${akhir + M}&limit=64`, { signal: AbortSignal.timeout(15_000) });
    const j = (await r.json()) as { result?: { list?: string[][] } };
    for (const a of j.result?.list ?? []) arsip.push({ t: Number(a[0]), o: parseFloat(a[1]), h: parseFloat(a[2]), l: parseFloat(a[3]), c: parseFloat(a[4]), v: parseFloat(a[5]) });
    arsip.sort((a, b) => a.t - b.t);
  } catch (e) { console.log('arsip Bybit gagal diambil:', (e as Error).message.slice(0, 60)); }
  console.log(`REPLAY bola zombi ${zombi.id} — umur ${umurJam} jam, arsip Bybit ${arsip.length} candle periode bola`);
  if (arsip.length) {
    const v = adiliLemparan(zombi, arsip);
    const ok = v.hasil !== 'BERJALAN';
    if (!ok) gagal++;
    console.log(`${ok ? 'LULUS' : 'GAGAL'}  I6 bola zombi diadili → ${v.hasil} | ${v.catatan.slice(0, 140)}`);
  } else {
    const v = adiliLemparan(zombi, []);
    const ok = v.hasil === 'BALL' && /ANTI-MATI/.test(v.catatan);
    if (!ok) gagal++;
    console.log(`${ok ? 'LULUS' : 'GAGAL'}  I6 arsip tak terjangkau → fallback ${v.hasil} (konservatif, bukan BERJALAN)`);
  }
}
void replay().then(() => {
  console.log(gagal === 0 ? '\nSEMUA UJI LULUS — papan skor tidak bisa mati lagi' : `\n${gagal} UJI GAGAL`);
  process.exit(gagal === 0 ? 0 : 1);
});
