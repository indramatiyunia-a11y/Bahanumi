// ============================================================
// MICAPROFITA-ELSA · REKAM JEJAK NALURI (AR-L10) — supaya insting
// pra-kejadian bukan STAMPEL, tiap panggilan hidup DIREKAM lalu
// DIADILI candle nyata 3 hari ke depan:
//   BOHONG   benar bila gerak GAGAL meneruskan arahnya (harga tak
//            maju ≥ 0,5 ATR searah vonis dalam 3 candle) — gerak
//            memang bohong; salah bila harga justru meneruskan.
//   BERBALIK benar bila gerak MELAWAN vonis ≥ 0,8 ATR dalam 3
//            candle — pembalikan memang tercium dulu; salah bila
//            harga meneruskan tanpa berbalik.
//   JUJUR    benar bila harga maju ≥ 0,5 ATR searah vonis.
// File db/elsa/arah/naluri.json dibaca payload + tab Kepastian Arah.
// Dipanggil HANYA dari kunciSlot (hidup) — ujian/riwayat tetap murni
// candle, tanpa bocor.
// ============================================================
import fs from 'fs';

const DIR = '/home/z/my-project/db/elsa/arah';
const FILE = `${DIR}/naluri.json`;
const CAP = 200;

export type RekamNaluri = {
  at: string; hari: string; zaman: number;
  insting: 'JUJUR' | 'BOHONG' | 'BERBALIK';
  tekananBohong: number; tekananBerbalik: number;
  arahVonis: 'BUY' | 'SELL'; arahGerakHarga: 'NAIK' | 'TURUN';
  harga: number; atrPct: number; cara: string;
  status: 'MENUNGGU' | 'BENAR' | 'SALAH' | 'KEDALUARSA';
  dijawabAt?: string; bukti?: string;
};
export type RekamNaluriData = { at: string; rekam: RekamNaluri[] };

function baca(): RekamNaluriData {
  try {
    if (fs.existsSync(FILE)) return JSON.parse(fs.readFileSync(FILE, 'utf8')) as RekamNaluriData;
  } catch { /* abai */ }
  return { at: new Date().toISOString(), rekam: [] };
}
function tulis(d: RekamNaluriData): void {
  try {
    fs.mkdirSync(DIR, { recursive: true });
    fs.writeFileSync(FILE, JSON.stringify({ ...d, at: new Date().toISOString() }));
  } catch { /* abai */ }
}

type CandleMin = { t: number; o: number; h: number; l: number; c: number };

export function catatNaluriHidup(a: {
  hari: string; zaman: number;
  insting: 'JUJUR' | 'BOHONG' | 'BERBALIK';
  tekananBohong: number; tekananBerbalik: number;
  arahVonis: 'BUY' | 'SELL'; arahGerakHarga: 'NAIK' | 'TURUN';
  harga: number; atrPct: number; cara: string;
}): void {
  const d = baca();
  // dedupe: satu snapshot per (hari, zaman, insting) — radar tercatat tiap
  // perubahan konteks tanpa spam tiap refresh
  const head = d.rekam[0];
  if (head && head.hari === a.hari && head.zaman === a.zaman && head.insting === a.insting) return;
  d.rekam.unshift({
    at: new Date().toISOString(), hari: a.hari, zaman: a.zaman,
    insting: a.insting, tekananBohong: a.tekananBohong, tekananBerbalik: a.tekananBerbalik,
    arahVonis: a.arahVonis, arahGerakHarga: a.arahGerakHarga,
    harga: a.harga, atrPct: a.atrPct, cara: a.cara,
    status: 'MENUNGGU',
  });
  tulis({ ...d, rekam: d.rekam.slice(0, CAP) });
}

export function adiliNaluri(cs: CandleMin[]): { n: number; benar: number; salah: number; akurasi: number | null; terkini: RekamNaluri | null; entri: RekamNaluri[] } {
  const d = baca();
  const idxHari = new Map<string, number>();
  for (let i = 0; i < cs.length; i++) idxHari.set(new Date(cs[i].t).toISOString().slice(0, 10), i);
  let berubah = false;
  for (const r of d.rekam) {
    if (r.status !== 'MENUNGGU') continue;
    const idx = idxHari.get(r.hari);
    if (idx === undefined) continue;
    if (idx + 3 >= cs.length) continue; // horizon 3 candle belum penuh
    const atrMove = (r.atrPct / 100) * r.harga;
    const win = cs.slice(idx + 1, idx + 4);
    const searah = r.arahVonis === 'BUY' ? 1 : -1;
    let maju = 0;
    for (const c of win) maju = Math.max(maju, searah === 1 ? (c.h - r.harga) / Math.max(atrMove, 1e-9) : (r.harga - c.l) / Math.max(atrMove, 1e-9));
    let lawan = 0;
    for (const c of win) lawan = Math.max(lawan, searah === 1 ? (r.harga - c.l) / Math.max(atrMove, 1e-9) : (c.h - r.harga) / Math.max(atrMove, 1e-9));
    let benar: boolean;
    let bukti: string;
    if (r.insting === 'BOHONG') {
      benar = maju < 0.5;
      bukti = `gerak ${benar ? 'GAGAL meneruskan' : 'meneruskan'} (maksimum maju ${maju.toFixed(2)} ATR searah vonis dalam 3 candle) — insting ${benar ? 'BENAR: gerak memang bohong' : 'SALAH: gerak justru nyata'}`;
    } else if (r.insting === 'BERBALIK') {
      benar = lawan >= 0.8;
      bukti = `gerak melawan vonis ${lawan.toFixed(2)} ATR dalam 3 candle — insting ${benar ? 'BENAR: pembalikan memang tercium SEBELUM chart jelas' : 'SALAH: harga meneruskan tanpa berbalik'}`;
    } else {
      benar = maju >= 0.5;
      bukti = `gerak maju ${maju.toFixed(2)} ATR searah vonis — insting ${benar ? 'BENAR: gerak jujur terbukti' : 'SALAH: gerak ternyata bohong'}`;
    }
    r.status = benar ? 'BENAR' : 'SALAH';
    r.dijawabAt = new Date().toISOString();
    r.bukti = bukti;
    berubah = true;
  }
  // kedaluwarsa: MENUNGGU lebih dari 7 hari tanpa candle cukup → diadili apa adanya
  for (const r of d.rekam) {
    if (r.status === 'MENUNGGU' && Date.now() - Date.parse(r.at) > 7 * 86400_000) {
      r.status = 'KEDALUARSA';
      r.bukti = 'horizon 3 candle tak terbaca dalam 7 hari — diadili kedaluwarsa (jujur, tidak dihapus)';
      berubah = true;
    }
  }
  if (berubah) tulis(d);
  const dinilai = d.rekam.filter((r) => r.status === 'BENAR' || r.status === 'SALAH');
  const benarN = dinilai.filter((r) => r.status === 'BENAR').length;
  return {
    n: dinilai.length, benar: benarN, salah: dinilai.length - benarN,
    akurasi: dinilai.length ? Math.round((benarN / dinilai.length) * 1000) / 1000 : null,
    terkini: d.rekam[0] ?? null,
    entri: d.rekam.slice(0, 30),
  };
}
