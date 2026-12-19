// ============================================================
// MICAPROFITA-ELSA · DEWAN-INTEL (dewan-intel v1) — DUTA DEWAN 14 KURSI
// Lahir 2026-12-17 dari telaah perintah pemilik:
//   "kenapa keputusan Entei rata-rata hanya sekitar 60% dan tak pernah
//    nembus ke arah 99%? apakah masih ada keraguan pada tab-tab kita?
//    atau masih ada dewan tab yang kurang? ... Kita harus bisa miliki
//    kekompakan bila tidak kita malah dirombak!!"
// TELAAH JUJUR (bukti hidup 2026-12-17): dewan 14 kursi (AR-E1..E14)
// bicara di arena TAPI keputusan final TIDAK PERNAH menghitung suaranya
// — keyakinan final = 0.35×kepercayaanF1 + 0.25×BBM + 0.25×kesegaran +
// 0.15×MOSSAD. Dewan pura-pura tidak ada. Bukti saat telaah: 7 dari 14
// kursi NETRAL (bobot 0.82 — separuh negara bisu), kursi terberat
// (E13 ignisi, bobot 0.16) suara 0.00, kompak searah 31/100, keyakinan
// final 58. Keraguan bukan rasa — ia STRUKTUR: negara punya dua
// parlemen yang tak pernah bersidang gabungan.
// TUGAS DEWAN-INTEL: satu pintu ke vonis dewan arena (payload cache
// in-process 60 dtk — tanpa hitung ulang jaringan bila cache hangat),
// lalu keputusan final v4.2 menghitung KETAATAN DEWAN (kompak searah
// vonis final) dan menyebut pembangkang terberat + kursi bisu terbesar.
// DISIPLIN: NULL jujur bila arena tak hidup; timeout 8s → KABUT jujur;
// nol angka karangan; koin tunggal ELSA/USDT (hukum 15).
// ============================================================
import { getArenaPayload } from './arena';

export type KursiDewan = {
  id: string;
  label: string;
  vote: 'NAIK' | 'TURUN' | 'NETRAL';
  kekuatan: number;
  bobot: number;
};

export type IntelDewan = {
  at: string;
  umurDetik: number | null;
  status: 'FRESH' | 'KABUT' | 'TERTUTUP';
  alasan: string | null;
  versi: string | null;
  lapisan: string | null;
  vonisDewan: 'BUY' | 'SELL' | null;
  arahDewan: 'NAIK' | 'TURUN' | null;
  kepastianDewan: number | null;
  konsensusDewan: number | null;
  kursi: KursiDewan[];
  totalKursi: number;
};

export const NULL_DEWAN: IntelDewan = {
  at: '',
  umurDetik: null,
  status: 'TERTUTUP',
  alasan: 'arena tak hidup — dewan tak tersidang (NULL jujur)',
  versi: null,
  lapisan: null,
  vonisDewan: null,
  arahDewan: null,
  kepastianDewan: null,
  konsensusDewan: null,
  kursi: [],
  totalKursi: 0,
};

const num = (x: unknown): number | null =>
  x == null || !Number.isFinite(Number(x)) ? null : Number(x);
const str = (x: unknown): string | null =>
  typeof x === 'string' && x.trim() ? x.trim() : null;
const voteOf = (x: unknown): KursiDewan['vote'] | null => {
  const s = str(x)?.toUpperCase();
  return s === 'NAIK' || s === 'TURUN' || s === 'NETRAL' ? s : null;
};
const arahOf = (x: unknown): 'NAIK' | 'TURUN' | null => {
  const s = str(x)?.toUpperCase();
  return s === 'NAIK' || s === 'TURUN' ? s : null;
};

type VonisArena = {
  versi?: unknown;
  vonis?: unknown;
  arah?: unknown;
  kepastian?: unknown;
  konsensus?: unknown;
  lapisan?: unknown;
  bukti?: unknown;
};

/**
 * Satu pintu dewan untuk seluruh organ negara ELSA.
 * Sumber = payload arena (cache in-process 60 dtk milik getArenaPayload —
 * dewan TIDAK dihitung ulang di sini, ia MEMBACA vonis yang sudah berdiri;
 * disiplin kesegaran dijamin konstruksi cache, bukan angka karangan).
 * Bila arena sedang berat, 8 dtk melewati batas → KABUT jujur, radar-roso
 * tetap cepat (dewan tidak boleh memegang sandung pemerintah).
 */
export async function bacaDewan(): Promise<IntelDewan> {
  try {
    const payload = (await Promise.race([
      getArenaPayload(),
      new Promise<null>((res) => setTimeout(() => res(null), 8000)),
    ])) as Record<string, unknown> | null;

    if (!payload) {
      return {
        ...NULL_DEWAN,
        status: 'KABUT',
        alasan: 'sidang dewan melewati batas 8s — arena sedang berat (KABUT jujur, bukan angka karangan)',
      };
    }

    const af = (payload.vonis ?? payload.arahFull) as VonisArena | undefined;
    if (!af) return { ...NULL_DEWAN, status: 'KABUT', alasan: 'payload arena tanpa vonis dewan — kursi tak terbaca' };

    const mentah = Array.isArray(af.bukti) ? (af.bukti as Record<string, unknown>[]) : [];
    const kursi: KursiDewan[] = [];
    for (const b of mentah) {
      const vote = voteOf(b?.vote);
      const kekuatan = num(b?.kekuatan);
      const bobot = num(b?.bobot);
      const id = str(b?.id);
      const label = str(b?.label);
      if (!id || !vote || kekuatan == null || bobot == null) continue; // kursi cacat dilewati jujur
      kursi.push({ id, label: label ?? id, vote, kekuatan, bobot });
    }

    if (!kursi.length) {
      return {
        ...NULL_DEWAN,
        status: 'KABUT',
        alasan: 'vonis arena ada tapi tak ada kursi yang terbaca — dewan dilaporkan bisu, bukan dikarang',
      };
    }

    const vonisDewanRaw = str(af.vonis)?.toUpperCase();
    return {
      at: new Date().toISOString(), // waktu PEMBACAAN — umur dijamin cache 60s, bukan angka karangan
      umurDetik: null,
      status: 'FRESH',
      alasan: null,
      versi: str(af.versi),
      lapisan: str(af.lapisan),
      vonisDewan: vonisDewanRaw === 'BUY' || vonisDewanRaw === 'SELL' ? vonisDewanRaw : null,
      arahDewan: arahOf(af.arah),
      kepastianDewan: num(af.kepastian),
      konsensusDewan: num(af.konsensus),
      kursi,
      totalKursi: kursi.length,
    };
  } catch (e) {
    return {
      ...NULL_DEWAN,
      status: 'KABUT',
      alasan: `pintu dewan gagal dibaca: ${e instanceof Error ? e.message.slice(0, 80) : 'galat tak diketahui'}`,
    };
  }
}
