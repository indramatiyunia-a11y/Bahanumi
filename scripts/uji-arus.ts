// Uji otak dompet-arus dengan data sintetis — pola nyata yang wajib tertangkap
import { hitungArus, type BarisRiwayat } from '../src/lib/elsa/dompet-arus';

const JAM = 3600e3;
const now = Date.now();
const A = '0xaaaa'; // akumulator: naik berat
const B = '0xbbbb'; // lepas sedikit demi sedikit (puntiran): turun kecil berturut
const C = '0xcccc'; // diam
const D = '0xdddd'; // melepas berat
const baris: BarisRiwayat[] = [];
// anchor 30 jam lalu
const f: Record<string, number> = { [A]: 1_000_000, [B]: 2_000_000, [C]: 500_000, [D]: 3_000_000 };
baris.push({ at: now - 30 * JAM, f });
// perubahan tiap jam
for (let h = 29; h >= 0; h--) {
  const t = now - h * JAM;
  const c: Record<string, number> = {};
  c[A] = f[A] + (30 - h) * 40_000;              // menambah terus
  c[B] = f[B] - (30 - h) * 2_000;               // turun kecil konstan 0.1%/jam → puntiran
  if (h % 5 === 0) c[C] = f[C];                  // diam (nilai sama)
  c[D] = h <= 4 ? f[D] - 900_000 : f[D];        // lepas berat sekali (menetap)
  baris.push({ at: t, c });
}
const wallets = [
  { alamat: A, alamatPendek: 'aa…aa', jenis: 'DOMPET', holding: 1_000_000 + 30 * 40_000 },
  { alamat: B, alamatPendek: 'bb…bb', jenis: 'DOMPET', holding: 2_000_000 - 30 * 9_000 },
  { alamat: C, alamatPendek: 'cc…cc', jenis: 'DOMPET', holding: 500_000 },
  { alamat: D, alamatPendek: 'dd…dd', jenis: 'DOMPET', holding: 3_000_000 - 900_000 },
];
const arus = hitungArus(baris, wallets, 1e9, 15_769_073, now);
console.log('sampel:', arus.riwayatSampel, 'titik garis:', arus.garisWaktu.length);
console.log('rezim24j:', arus.rezim24j.kunci, arus.rezim24j.netPctSupply?.toFixed(3) + '%', 'penuh=' + arus.rezim24j.penuh);
console.log('rezim7h :', arus.rezim7h.kunci, arus.rezim7h.netPctSupply?.toFixed(3) + '%');
for (const w of wallets) {
  const t = arus.perDompet[w.alamat];
  console.log(`${w.alamatPendek}: ${t.trenNama} Δ=${t.delta?.toFixed(0)} (${t.deltaPct?.toFixed(2)}%) jendela=${t.jendela} streakTurun=${t.nTurunBerturut} bleed=${t.bleed}`);
}
console.log('puntiran:', arus.puntiran.map((p) => `${p.alamatPendek} streak=${p.streak} lepas=${p.totalLepas.toFixed(0)} (${p.totalLepasPct.toFixed(2)}%)`));
console.log('naik/turun/diam/belum:', arus.nNaik, arus.nTurun, arus.nDiam, arus.nBelum);
console.log('akumulasi/distribusi/net:', arus.akumulasi24j?.toFixed(0), arus.distribusi24j?.toFixed(0), arus.netDompet24j?.toFixed(0));

// ---- uji jujur: sejarah pendek (baru lahir) → semua BERLAH sebagian ----
const barisPendek: BarisRiwayat[] = [{ at: now - 2 * JAM, f: { [A]: 1_000_000, [B]: 2_000_000 } }, { at: now - JAM, c: { [A]: 1_010_000 } }];
const arus2 = hitungArus(barisPendek, [{ alamat: A, alamatPendek: 'aa…aa', jenis: 'DOMPET', holding: 1_010_000 }, { alamat: B, alamatPendek: 'bb…bb', jenis: 'DOMPET', holding: 2_000_000 }], 1e9, null, now);
console.log('\n--- sejarah pendek ---');
console.log('rezim24j:', arus2.rezim24j.kunci, 'penuh=' + arus2.rezim24j.penuh, 'teks:', arus2.rezim24j.teks);
console.log('A:', arus2.perDompet[A].trenNama, arus2.perDompet[A].jendela);
console.log('B:', arus2.perDompet[B].trenNama, arus2.perDompet[B].jendela);
