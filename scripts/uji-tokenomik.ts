// ============================================================
// UJI KALENDER TOKENOMIK RESMI — "angka ber-tanggal keras menggantikan
// tebakan mentah" (perintah pemilik 2026-12-13). Setiap uji menagih
// kejujuran: sumber ber-URL, tingkat terdaftar, aritmetika derivasi cocok
// istilah vesting RESMI, model beredar diadili silang agregator, API hidup.
// ============================================================
import fs from 'fs';
import { bacaKalenderTokenomik, tekananSupply, peristiwaUntukPeta, peristiwaDalamJendela, ringkasTokenomik, F_KALENDER } from '../src/lib/elsa/tokenomik';

let lulus = 0, gagalN = 0;
function hakim(nama: string, ok: boolean, bukti: string) {
  if (ok) { lulus++; console.log(`  LULUS  ${nama} — ${bukti}`); }
  else { gagalN++; console.log(`  GAGAL  ${nama} — ${bukti}`); }
}

async function main() {
  console.log('=== UJI KALENDER TOKENOMIK RESMI ===');
  const k = bacaKalenderTokenomik();

  // U1 — file kalender ada & terbaca
  hakim('U1 kalender.json ada & JSON sah', k !== null, `${F_KALENDER} · dibuat ${k?.dibuat ?? '—'}`);
  if (!k) { console.log(`HASIL: ${lulus} LULUS / ${gagalN} GAGAL`); process.exit(1); }

  // U2 — alokasi jumlah 100% & token cocok persen×1e9
  const persen = k.alokasi.reduce((s, a) => s + a.persen, 0);
  const tokenCocok = k.alokasi.every((a) => Math.abs(a.token - (a.persen / 100) * 1e9) < 1);
  hakim('U2 alokasi = 100% & token cocok persen', Math.abs(persen - 100) < 0.001 && tokenCocok, `Σ persen ${persen}% · ${k.alokasi.length} bucket`);

  // U3 — total = maks = 1e9 (on-chain totalSupply diverifikasi 2026-12-13)
  hakim('U3 pasokan total=maks=1.000.000.000', k.pasokan.total === 1e9 && k.pasokan.maks === 1e9, `total ${k.pasokan.total.toLocaleString('en-US')} · maks ${k.pasokan.maks.toLocaleString('en-US')}`);

  // U4 — kontrak cocok dengan sadap-tertinggi (satu identitas di seluruh tubuh)
  const sadapSrc = fs.readFileSync('/home/z/my-project/src/lib/elsa/sadap-tertinggi.ts', 'utf8');
  const kontrakSadap = sadapSrc.match(/KONTRAK_BASE = '(0x[0-9a-fA-F]+)'/)?.[1];
  hakim('U4 kontrak identik dengan SADAP TERTINGGI', kontrakSadap === k.identitas.kontrakBase, `${k.identitas.kontrakBase.slice(0, 10)}… = sadap ${kontrakSadap?.slice(0, 10)}…`);

  // U5 — setiap peristiwa bawa tanggal sah + sumberUrl + tingkat terdaftar
  const ENUM = ['RESMI', 'TERVERIFIKASI', 'PERKIRAAN'];
  const TEPE = ['UNLOCK', 'VESTING', 'LISTING', 'DISTRIBUSI', 'TGE', 'LAIN'];
  const sah = k.peristiwa.every((e) => Number.isFinite(new Date(`${e.tgl}T00:00:00Z`).getTime()) && /^https?:\/\//.test(e.sumberUrl) && ENUM.includes(e.tingkat) && TEPE.includes(e.tipe) && e.kejadian.length > 5);
  hakim('U5 peristiwa lengkap (tgl sah+URL+tingkat+tipe)', sah, `${k.peristiwa.length} peristiwa · RESMI ${k.peristiwa.filter((e) => e.tingkat === 'RESMI').length} · TERVERIFIKASI ${k.peristiwa.filter((e) => e.tingkat === 'TERVERIFIKASI').length} · PERKIRAAN ${k.peristiwa.filter((e) => e.tingkat === 'PERKIRAAN').length}`);

  // U6 — aritmetika derivasi cocok istilah vesting (rumus dihitung ulang, bukan dipercaya; toleransi pembulatan <1 token)
  const kom = k.derivasi.find((d) => d.nama.startsWith('Komunitas'));
  const fon = k.derivasi.find((d) => d.nama.startsWith('Foundation'));
  const ins = k.derivasi.find((d) => d.nama.startsWith('Insider'));
  const dekat = (a: number | undefined, b: number) => a !== undefined && Math.abs(a - b) < 1;
  const cocokDer = dekat(kom?.nilai, (400e6 - 80e6) / 48) && dekat(fon?.nilai, (344.9e6 - 68.98e6) / 24) && dekat(ins?.nilai, 175.1e6 / 24);
  hakim('U6 derivasi vesting = aritmetika istilah RESMI', cocokDer, `Komunitas ${(kom?.nilai / 1e6).toFixed(3)}M (harap ${(320e6 / 48 / 1e6).toFixed(3)}M) · Foundation ${(fon?.nilai / 1e6).toFixed(3)}M (harap ${(275.92e6 / 24 / 1e6).toFixed(3)}M) · Insider ${(ins?.nilai / 1e6).toFixed(3)}M (harap ${(175.1e6 / 24 / 1e6).toFixed(3)}M) per bulan`);

  // U7 — tekananSupply: komponen aktif + langkah cliff 2027-01-20 di depan
  const t = tekananSupply();
  const aktifHarap = t?.komponenAktif.length === 2; // Komunitas + Foundation (Insider belum mulai)
  const langkahHarap = t?.langkahBerikut.tgl === '2027-01-20' && (t?.langkahBerikut.hariMenuju ?? 0) > 0;
  hakim('U7 tekanan kini 2 komponen aktif + langkah cliff 2027-01-20', aktifHarap && langkahHarap && Math.abs((t?.perBulanToken ?? 0) - 18163333) < 1, `${t?.komponenAktif.map((x) => x.nama).join(' + ')} = ${Math.round((t?.perBulanToken ?? 0) / 1e6 * 100) / 100}M ELSA/bulan (${t?.perBulanPctTotal}%) · langkah ${t?.langkahBerikut.tgl} dalam ${t?.langkahBerikut.hariMenuju} hari → ${Math.round((t?.langkahBerikut.perBulanTokenSetelah ?? 0) / 1e6 * 100) / 100}M/bulan`);

  // U8 — model beredar diadili silang agregator (deviasi ke CoinGecko tercetak, toleransi 6%)
  const dev = t?.adilanSilang.vsCoinGecko;
  hakim('U8 model beredar diadili silang CoinGecko (|dev| <6%)', dev !== null && Math.abs(dev) < 6, `model ${Math.round((t?.modelBeredar ?? 0) / 1e6 * 100) / 100}M vs CG 306.68M → dev ${dev}% · vs Dropstab ${t?.adilanSilang.vsDropstab}% (konflik agregator dinyatakan, tidak disembunyikan)`);

  // U9 — peristiwa dalam jendela: cliff 2027-01-20 masuk jendela 90 hari
  const j90 = peristiwaDalamJendela(90);
  hakim('U9 jendela 90 hari memuat cliff insider', j90.some((e) => e.tgl === '2027-01-20' && e.tipe === 'VESTING'), j90.map((e) => `${e.tgl} ${e.tipe}`).join(', ') || 'kosong');

  // U10 — peristiwaUntukPeta: bentuk KalenderPeta (tanggal+tipe+judul+dampak) semuanya datang
  const peta = peristiwaUntukPeta();
  const semuanyaDatang = peta.every((e) => new Date(`${e.tanggal}T00:00:00Z`).getTime() >= Date.now() - 86400e3);
  hakim('U10 peristiwaUntukPeta lengkap & semuanya datang', peta.length >= 4 && semuanyaDatang, `${peta.length} peristiwa depan: ${peta.map((e) => `${e.tanggal} ${e.tipe}`).join(', ')}`);

  // U11 — ringkas satu baris membawa angka, bukan teks kosong
  const rk = ringkasTokenomik();
  hakim('U11 ringkasTokenomik berangka', /M ELSA\/bulan/.test(rk) && rk.length > 40, rk.slice(0, 120));

  // U12 — API route hidup di tubuh (HTTP 200 + keadaan HIDUP + snapshot tersimpan)
  let apiOk = false, apiBukti = '';
  try {
    const r = await fetch('http://127.0.0.1:3000/api/elsa/tokenomik', { signal: AbortSignal.timeout(15000) });
    const j = (await r.json()) as { keadaan?: string; ringkas?: string; jendela90Hari?: unknown[] };
    apiOk = r.status === 200 && j.keadaan === 'HIDUP' && Array.isArray(j.jendela90Hari);
    apiBukti = `HTTP ${r.status} · keadaan ${j.keadaan} · ${j.ringkas?.slice(0, 90)}`;
  } catch (e) { apiBukti = `fetch gagal: ${e instanceof Error ? e.message : '—'} (server dev mungkin mati — bukti file tetap dihitung)`; }
  hakim('U12 API /api/elsa/tokenomik hidup', apiOk, apiBukti);

  // U13 — integrasi LMCF: sumber kalender tokenomik terimpor di lmcf.ts + peta parabolik py menelan kalender
  const lmcfSrc = fs.readFileSync('/home/z/my-project/src/lib/elsa/lmcf.ts', 'utf8');
  const pySrc = fs.readFileSync('/home/z/my-project/scripts/praduga-parabolik.py', 'utf8');
  const lmcfOk = lmcfSrc.includes("from './tokenomik'") && lmcfSrc.includes('peristiwaUntukPeta()');
  const pyOk = pySrc.includes('kalender_tokenomik()') && pySrc.includes('"kalenderTokenomik"');
  let pyJalan = false;
  try { const st = JSON.parse(fs.readFileSync('/home/z/my-project/db/elsa/mandiri/praduga-parabolik.json', 'utf8')); pyJalan = st.kalenderTokenomik?.modelBeredar !== undefined; } catch { /* bedah lama */ }
  hakim('U13 tanam di LMCF + Peta Parabolik', lmcfOk && pyOk, `lmcf import ${lmcfOk ? 'ya' : 'TIDAK'} · py kalender_tokenomik ${pyOk ? 'ya' : 'TIDAK'} · praduga-parabolik.json berkalenderTokenomik ${pyJalan ? 'ya' : 'BELUM (menunggu denyut organ)'}`);

  console.log(`\n=== HASIL: ${lulus} LULUS / ${gagalN} GAGAL ===`);
  process.exit(gagalN > 0 ? 1 : 0);
}
void main().then(() => process.exit(0));
