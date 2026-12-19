// UJI PANEN BERITA (paksa) — memverifikasi pipeline anti-429 + kemurnian v3
import { panenBerita } from '../src/lib/elsa/guru';
const r = await panenBerita(true);
console.log('JUMLAH:', r.berita.length);
console.log('CATATAN:', r.catatan);
for (const b of r.berita.slice(0, 5)) console.log('-', (b.tanggal || '—').slice(0, 16), '|', b.judul.slice(0, 80), '|', b.host);
