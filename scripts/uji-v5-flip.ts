// UJI V5 HUKUM LABEL TERKUNCI — replika kejadian yang dilaporkan pemilik:
// "label NAIK tapi belum kena ke harga, dia sudah rubah ke TURUN".
// Skenario: bola terkunci NAIK masih di udara (BERJALAN) + SEMUA voter segar
// dipaksa TURUN kuat (rezim jatuh, arena SELL 90, peta TURUN, wallstreet
// JUAL_DOMINAN, roso seret -70). Harapan v5:
//   1. lemparan tayang TETAP NAIK (bola terkunci menaungi tayangan)
//   2. proyeksiBerikutnya.searahTerkunci = false (simpangan dicatat)
//   3. tidak ada lemparan baru sampai pengadilan bola
import { hitungBissbol, type MasukanBissbol, type BarisRekamB } from '../src/lib/elsa/bissbol';

const terbuka: BarisRekamB = {
  id: 'UJI-V5-NAIK',
  waktuKunci: new Date(Date.now() - 12 * 60000).toISOString(), // umur 12 mnt — masih di udara
  hargaKunci: 0.090455,
  arah: 'NAIK',
  jenis: 'FASTBALL',
  targetUtama: 0.0919,
  targetJauh: null,
  zonaBawah: 0.0889,
  zonaAtas: 0.0921,
  pagarLawan: 0.0886,
  pagarMelampaui: 0.0927,
  kepastian: 70,
  targetDasar: 'BUKTI',
  pagarDasar: 'BUKTI',
  hash: 'uji-hash-naik-0000000000000000000000000000000000000000000000000000',
  prev: '',
  waktuAdili: null,
  hasil: 'BERJALAN',
  catatan: 'bola uji — dikunci sebelum harga bergerak',
};

const m: MasukanBissbol = {
  harga: 0.0907,
  rezim: { rezim: 'JATUH', ket: 'uji: rezim jatuh keras' },
  rezimAt: new Date().toISOString(),
  arena: {
    arah: 'SELL', keyakinan: 92, guard: 'SELL_OVERLOAD',
    garis: { entry: 0.0907, target: 0.0880, stop: 0.0930 },
    vonisTeks: 'uji', konsensus: 88, debatTekanan: 90, orangLong: 70, orangShort: 30,
    at: new Date().toISOString(),
  },
  peta: {
    arahDominan: 'TURUN', marginArah: -45, bensinNaik: 8, bensinTurun: 82,
    kaki0: { dari: 0.0907, ke: 0.0860, peluang: 0.8, hari: 2 },
    unlockTekan: false, unlockHari: null, at: new Date().toISOString(),
  },
  wallstreet: {
    tekanKini: 'JUAL_DOMINAN', imbansPct: -38.0,
    dindingAskAtas: null, dindingBidBawah: 0.0884,
    faseAktif: { nomor: 2, nama: 'DISTRIBUSI' }, exitLiqSkor: 80,
    benderaMerah: 0, benderaKuning: 0, benderaTeks: [],
    biayaSmart: null, smartPct: 30, kejutan7: null, nasibPumpDistribusiPct: 90,
    at: new Date().toISOString(),
  },
  roso: {
    mode: 'PENUH', arahSkor: -70, dorong: 15, seret: 85, keyakinan: 85,
    zonaBawah: 0.0860, zonaAtas: 0.0910, zonaDasar: 'BUKTI',
    agenda: 60, verdictKode: 'SERET_KERAS', targetLepasUtama: null,
    targetSerokDari: 0.0865, targetSerokKe: 0.0860, golongan: 'PANEN',
    senjataAktif: null, faseSiklus: 'TURUN', jamKritis: [], pemicuHidup: true,
    zzPct: 3.0, sub: [], at: new Date().toISOString(),
  },
  candle1m: [],
  tambang: [],
  reachMult: 1.0,
  rekam: { terbuka, entri: [terbuka] },
};

const f = hitungBissbol(m);
const L = f.lemparan;
const gagal: string[] = [];
if (L.arah !== 'NAIK') gagal.push(`label tayang ${L.arah} (harus NAIK — bola terkunci)`);
if (L.targetUtama !== 0.0919) gagal.push(`target tayang ${L.targetUtama} (harus 0.0919 — terkunci)`);
if (!L.statusKunci?.aktif) gagal.push('statusKunci tidak aktif');
const pr = L.proyeksiBerikutnya;
if (!pr?.aktif) gagal.push('proyeksi tidak aktif');
if (pr?.searahTerkunci !== false) gagal.push('proyeksi seharusnya BERBALIK (searahTerkunci=false)');
// simpangan ke-N dideklarasikan di teks (ke-1 pada flip pertama); angka naik dipersist route (§4b route.ts)
if (!/simpangan ke-1/.test(pr?.teks ?? '')) gagal.push(`simpangan tidak dideklarasikan di proyeksi: ${(pr?.teks ?? '').slice(0, 120)}`);
if (!f.keputusanFinal.vonis.includes('TERKUNCI')) gagal.push('keputusanFinal tidak menyatakan TERKUNCI');

console.log('== UJI V5: SEMUA VOTER SEGAR DIPAKSA TURUN, BOLA TERKUNCI NAIK ==');
console.log('sintesis segar      :', pr?.arah, `(kep ${pr?.kepastian}%) — re-sintesis`);
console.log('label tayang        :', L.arah, '→', L.targetUtama, L.statusKunci?.aktif ? `(terkunci ${L.statusKunci.id}, umur ${L.statusKunci.umurMenit} mnt)` : '(TIDAK TERKUNCI)');
console.log('kepastian           : saat kunci', L.kepastianSaatKunci, '→ kini', L.kepastianKini, `(${L.kepastianLevel})`);
console.log('simpangan dicatat   :', pr?.simpangan);
console.log('vonis               :', f.keputusanFinal.vonis.slice(0, 170));
console.log('kejujuran[0]        :', f.kejujuran[0]?.slice(0, 190));
if (gagal.length) { console.log('GAGAL:', gagal.join(' | ')); process.exit(1); }
console.log('LULUS — hukum label terkunci v5: sintesis berbalik TIDAK mengubah label.');
