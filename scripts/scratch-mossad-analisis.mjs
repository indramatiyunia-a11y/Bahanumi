// SCRATCH kalibrasi MOSSAD — semua angka dari data nyata, dicetak untuk dicek
import fs from 'node:fs';

const now = Date.now();
// ---- TAPE ----
const tape = JSON.parse(fs.readFileSync('/home/z/my-project/db/elsa/paus/tape.json', 'utf8'));
const c = tape.cetakan ?? [];
const ts = c.map((x) => x.t).sort((a, b) => a - b);
console.log('n cetakan:', c.length);
console.log('usia data tape (mnt):', ((now - ts[ts.length - 1]) / 60000).toFixed(1));
console.log('rentang tape (jam):', ((ts[ts.length - 1] - ts[0]) / 3600e3).toFixed(1));
const sisi = {};
const venue = {};
for (const x of c) { sisi[x.sisi] = (sisi[x.sisi] ?? 0) + 1; venue[x.venue] = (venue[x.venue] ?? 0) + 1; }
console.log('sisi:', sisi, 'venue:', venue);

// jendela 60 mnt terakhir
const w60 = c.filter((x) => x.t >= now - 3600e3);
console.log('cetakan 60mnt:', w60.length);
const usd60 = w60.map((x) => x.usd).sort((a, b) => a - b);
const med = usd60.length ? usd60[Math.floor(usd60.length / 2)] : 0;
console.log('median usd 60mnt:', med);
const ambang = Math.max(5 * med, 1000);
const besar = w60.filter((x) => x.usd >= ambang);
const beli = besar.filter((x) => x.sisi === 'TAKER_BELI').reduce((s, x) => s + x.usd, 0);
const jual = besar.filter((x) => x.sisi === 'TAKER_JUAL').reduce((s, x) => s + x.usd, 0);
console.log('ambang besar (5x median):', ambang, 'n besar:', besar.length, 'usd beli:', beli.toFixed(0), 'usd jual:', jual.toFixed(0));
const imbSemua = w60.reduce((s, x) => s + (x.sisi === 'TAKER_BELI' ? x.usd : -x.usd), 0) / Math.max(1, w60.reduce((s, x) => s + x.usd, 0));
console.log('imb agresor semua 60mnt:', imbSemua.toFixed(3));
const hargaAwal = w60.length ? w60[0].harga : null, hargaAkhir = w60.length ? w60[w60.length - 1].harga : null;
console.log('drift 60mnt %:', hargaAwal && hargaAkhir ? (((hargaAkhir - hargaAwal) / hargaAwal) * 100).toFixed(3) : '-');

// ---- LEMPARAN ----
const lp = JSON.parse(fs.readFileSync('/home/z/my-project/db/elsa/bissbol/lemparan.json', 'utf8'));
const r = lp.rantai ?? [];
const dinilai = r.filter((x) => x.waktuAdili);
console.log('lemparan:', r.length, 'dinilai:', dinilai.length);
const dari = {};
for (const x of dinilai) dari[x.hasil] = (dari[x.hasil] ?? 0) + 1;
console.log('hasil dinilai:', dari);
const n30 = dinilai.slice(-30);
const dari30 = {};
for (const x of n30) dari30[x.hasil] = (dari30[x.hasil] ?? 0) + 1;
console.log('hasil 30 terakhir:', dari30);
for (const h of ['WILD_PITCH', 'BALL']) {
  const smp = dinilai.filter((x) => x.hasil === h).slice(-2);
  for (const s of smp) console.log(`  ${h} contoh:`, s.id, s.arah, 'hKunci', s.hargaKunci, 'target', s.targetUtama, '|', (s.catatan ?? '').slice(0, 120));
}

// ---- KLINE bybit 1m ----
const res = await fetch('https://api.bybit.com/v5/market/kline?category=spot&symbol=ELSAUSDT&interval=1&limit=240', { signal: AbortSignal.timeout(12000) });
const j = await res.json();
const list = (j.result?.list ?? []).map((rr) => ({ t: Number(rr[0]), o: +rr[1], h: +rr[2], l: +rr[3], c: +rr[4], v: +rr[5] })).sort((a, b) => a.t - b.t);
console.log('kline 1m n:', list.length, 'usia candle terakhir (mnt):', ((now - list[list.length - 1].t) / 60000).toFixed(1));
const k60 = list.slice(-60), k180 = list.slice(0, 180);
const range = (arr) => (Math.max(...arr.map((x) => x.h)) - Math.min(...arr.map((x) => x.l))) / (arr.reduce((s, x) => s + x.c, 0) / arr.length) * 100;
console.log('range 60mnt %:', range(k60).toFixed(3), 'baseline range per-60 %:', (range(k180) / 3).toFixed(3));
