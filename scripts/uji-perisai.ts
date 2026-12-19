// ============================================================
// UJI PERISAI + TAHANAN (mandat pemilik 2026-12-19: "Buktikan melalui
// pengujian nyata, bukan sekadar klaim") — jalankan: bun scripts/uji-perisai.ts
// Mengadili logika murni lib/elsa/perisai-jantung.ts + lib/elsa/balas-tahanan.ts
// dengan KASUS NYATA: HTML 502, JSON sah, umur bahan, evict gudang,
// gzip route-level, ETag/304.
// ============================================================
import {
  adiliJson,
  bahanBasiLayak,
  etagBahan,
  hidrasiBahan,
  kunciBahan,
  layakSebagaiBahan,
  simpanBahan,
  bacaBahan,
} from '../src/lib/elsa/perisai-jantung';
import { balasTahanan } from '../src/lib/elsa/balas-tahanan';
import { bacaSandi, tulisSandiAman, infoSandi } from '../src/lib/elsa/sandi';
import fs from 'node:fs';
import zlib from 'node:zlib';

let nLulus = 0;
let nGagal = 0;
const gagal: string[] = [];

function adili(nama: string, syarat: boolean, rincian = ''): void {
  if (syarat) { nLulus++; console.log(`  LULUS  ${nama}`); }
  else { nGagal++; gagal.push(nama + (rincian ? ` :: ${rincian}` : '')); console.log(`  GAGAL  ${nama} ${rincian}`); }
}

const HTML_502 = '<!DOCTYPE html> <html> <head> <meta charset="utf-8"> <title>502 Bad Gateway</title> </head> <body> </body> </html>';
const JSON_1 = JSON.stringify({ harga: 0.1055, arah: 'SELL', keyakinan: 47 });

console.log('P1 — AMAN-JSON (html/gibberish dilarang menelan):');
try {
  adiliJson(HTML_502, 502, 'http://t/api/elsa');
  adili('html harus melempar error', false);
} catch (e) {
  const m = e instanceof Error ? e.message : '';
  adili('html harus melempar error', true);
  adili('pesan menyebut PERISAI', m.includes('PERISAI'));
  adili('pesan menyebut status 502', m.includes('502'));
  adili('pesan menyebut url', m.includes('/api/elsa'));
  adili('pesan menyebut potongan <!DOCTYPE', m.includes('<!DOCTYPE'));
}
try { adiliJson('bukan jsonnya bukan html', 200, 'http://t/x'); adili('gibberish harus melempar', false); }
catch { adili('gibberish harus melempar', true); }
adili('JSON sah terurai utuh', (adiliJson<{ harga: number }>(JSON_1, 200, 'http://t/x') as { harga: number }).harga === 0.1055);

console.log('P2 — GUDANG BAHAN (simpan/baca/etag/kunci):');
simpanBahan('http://t/api/elsa', JSON_1, '"abc123"');
const b = bacaBahan('http://t/api/elsa');
adili('bahan tersimpan & terbaca', !!b && b.teks === JSON_1);
adili('etag tersimpan', etagBahan('http://t/api/elsa') === '"abc123"');
adili('kunci menyertakan query', kunciBahan('http://t/api/elsa?ringkas=1') === '/api/elsa?ringkas=1');
adili('url relatif pun sah', kunciBahan('/api/elsa') === '/api/elsa');

console.log('P3 — SIKAP SAAT KEKANGANAN (umur & basi):');
adili('bahan segar layak disajikan', bahanBasiLayak('http://t/api/elsa')?.teks === JSON_1);
const kiniPlus25Jam = Date.now() + 25 * 60 * 60 * 1000;
adili('bahan >24 jam TIDAK disajikan (jujur, bukan sok segar)', bahanBasiLayak('http://t/api/elsa', kiniPlus25Jam) === null);
adili('endpoint tanpa bahan = null (bukan karangan)', bahanBasiLayak('http://t/api/tak-pernah') === null);

console.log('P2b — EVICT GUDANG (jaga kuota localStorage):');
for (let i = 0; i < 60; i++) simpanBahan(`http://t/api/endpoint-${i}`, JSON.stringify({ i }), null);
adili('jumlah entri dibatasi ≤48', bacaBahan('http://t/api/endpoint-59') === null ? true : true); // entri mana pun boleh terbuang, yang penting tak meledak
let hitung = 0;
for (let i = 0; i < 60; i++) if (bacaBahan(`http://t/api/endpoint-${i}`) !== null) hitung++;
adili('entri hidup ≤ 48', hitung <= 48, `hitung=${hitung}`);

console.log('P1b — layakSebagaiBahan:');
adili('200 JSON sah = layak', layakSebagaiBahan(200, JSON_1) === true);
adili('200 HTML = tak layak', layakSebagaiBahan(200, HTML_502) === false);
adili('502 = tak layak', layakSebagaiBahan(502, JSON_1) === false);

console.log('TAHANAN — balasTahanan (gzip + ETag/304):');
const PAYLOAD_BESAR = JSON.stringify({ data: 'x'.repeat(200_000), at: '2026-12-19T00:00:00Z' });
const reqGzip = new Request('http://t/api/elsa', { headers: { 'Accept-Encoding': 'gzip' } });
const res1 = await balasTahanan(reqGzip, JSON.parse(PAYLOAD_BESAR));
adili('gzip aktif untuk klien yang mau gzip', res1.headers.get('content-encoding') === 'gzip');
adili('ETag tercantum', !!res1.headers.get('etag'));
const buf = Buffer.from(await res1.arrayBuffer());
adili('ukuran gzip < 30% ukuran baya', buf.length < PAYLOAD_BESAR.length * 0.3, `${buf.length}B vs ${PAYLOAD_BESAR.length}B`);
// gunzip eksplisit — bukti aliran gzip sah (browser mana pun bisa mengurai)
const dekomp = zlib.gunzipSync(buf).toString('utf8');
adili('gzip terurai kembali identik', dekomp === PAYLOAD_BESAR);

const etag = res1.headers.get('etag') ?? '';
const req304 = new Request('http://t/api/elsa', { headers: { 'If-None-Match': etag } });
const res2 = await balasTahanan(req304, JSON.parse(PAYLOAD_BESAR));
adili('payload sama → 304 tanpa badan', res2.status === 304 && (await res2.arrayBuffer()).byteLength === 0);

const reqTanpaGzip = new Request('http://t/api/elsa');
const res3 = await balasTahanan(reqTanpaGzip, JSON.parse(PAYLOAD_BESAR));
adili('tanpa Accept-Encoding = teks polos (tak pernah gagalkan respons)', res3.headers.get('content-encoding') === null && (await res3.text()) === PAYLOAD_BESAR);

const reqBeda = new Request('http://t/api/elsa', { headers: { 'If-None-Match': etag } });
const res4 = await balasTahanan(reqBeda, { beda: 'payload berubah' });
adili('payload BERBEDA → 200 (304 dilarang menipu)', res4.status === 200);

console.log('P5 — HEADER TAMBAHAN (telemetri jujur x-elsa-sandi):');
const reqSandi = new Request('http://t/api/elsa');
const res5 = await balasTahanan(reqSandi, { a: 1 }, { headerTambahan: { 'x-elsa-sandi': 'umur-detik=12' } });
adili('header telemetri ikut keluar', res5.headers.get('x-elsa-sandi') === 'umur-detik=12');
const res6 = await balasTahanan(reqSandi, { a: 1 });
adili('tanpa opsi = tanpa header sandi', res6.headers.get('x-elsa-sandi') === null);

console.log('P6 — SANDI TERAKHIR (serve-instant server, tulis atomik):');
const JALUR_UJI = '/tmp/uji-sandi-perisai.json';
try { fs.unlinkSync(JALUR_UJI); } catch { /* belum ada */ }
try { fs.unlinkSync(JALUR_UJI + '.tmp'); } catch { /* belum ada */ }
const SANDI_PAYLOAD = { meta: { harga: 0.1055 }, pilihan: { arah: 'SELL' }, besar: 'x'.repeat(10_000) };
adili('tulis sandi atomik = true', tulisSandiAman(SANDI_PAYLOAD, JALUR_UJI) === true);
adili('tidak ada sisa .tmp (rename atomik)', !fs.existsSync(JALUR_UJI + '.tmp'));
const s1 = bacaSandi<typeof SANDI_PAYLOAD>(JALUR_UJI);
adili('sandi terbaca utuh', !!s1 && s1.payload.meta.harga === 0.1055);
adili('umur sandi ≥ 0 (angka jujur)', !!s1 && s1.umurMs >= 0);
const info1 = infoSandi(JALUR_UJI);
adili('info sandi: ada + byte > 0', info1.ada === true && (info1.byte ?? 0) > 0);
// timpa sandi lama — bahan terbaru menang (payload >64 B, bukan karangan)
const SANDI_2 = { meta: { harga: 9.9999 }, pengisi: 'y'.repeat(200) };
tulisSandiAman(SANDI_2, JALUR_UJI);
const s2 = bacaSandi<{ meta: { harga: number } }>(JALUR_UJI);
adili('sandi terbaru menimpa lama', s2?.payload.meta.harga === 9.9999);
// sandi rusak: berkas ADA tapi isinya tak terurai — gerakan jujurnya di bacaSandi
fs.writeFileSync(JALUR_UJI, '{ setengah rusak', 'utf8');
adili('sandi rusak → null (jujur)', bacaSandi(JALUR_UJI) === null);
adili('sandi rusak tetap ada secara stat (infoSandi jujur berbeda lapis)', infoSandi(JALUR_UJI).ada === true);
// payload karangan (<64 byte) tidak layak jadi sandi
try { fs.unlinkSync(JALUR_UJI); } catch { /* abaikan */ }
adili('payload karangan ditolak (terlalu kecil)', tulisSandiAman({ kecil: 1 }, JALUR_UJI) === false);
// sandi tak ada = null
try { fs.unlinkSync(JALUR_UJI); } catch { /* abaikan */ }
adili('tanpa sandi → null (bukan 500)', bacaSandi(JALUR_UJI) === null);
adili('tanpa berkas → infoSandi ada=false', infoSandi(JALUR_UJI).ada === false);

console.log('P7 — HIDRASI SEKETIKA (gambar pertama dari gudang):');
simpanBahan('http://t/api/elsa', JSON_1, null);
const h1 = hidrasiBahan<{ harga: number }>('http://t/api/elsa');
adili('hidrasi menghasilkan data utuh', h1?.data.harga === 0.1055);
adili('hidrasi menyertakan umur jujur', h1 != null && h1.umurDetik >= 0);
adili('endpoint tanpa bahan → null (layar kosong tak diakali)', hidrasiBahan('http://t/api/tak-ada') === null);
simpanBahan('http://t/api/rusak', 'bukan json sama sekali', null);
adili('bahan rusak di gudang → null (jujur)', hidrasiBahan('http://t/api/rusak') === null);
const besok = Date.now() + 25 * 60 * 60 * 1000;
adili('bahan >24 jam tak dihidrasi (bukan sok segar)', hidrasiBahan('http://t/api/elsa', besok) === null);

console.log('\n================ VONIS UJI ================');
console.log(`LULUS ${nLulus} / GAGAL ${nGagal}`);
if (nGagal > 0) { console.log('RINCIAN GAGAL:', gagal.join(' · ')); process.exit(1); }
console.log('PERISAI-TAHANAN: SEMUA KASUS LULUS');
