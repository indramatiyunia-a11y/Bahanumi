// ============================================================
// MICAPROFITA-ELSA · OTAK RANTAI — pembaca data on-chain ASLI
// Sumber data: db/elsa/rantai/* dari penambang rantai (userspace
// daemon scripts/rantai-penambang.mjs) yang membaca RPC publik
// Base/Mantle langsung — BUKAN agregator, BUKAN karangan.
// Perintah pemilik 2026-12-15: "Fetch sungguhan. Data sungguhan.
// Integrasi langsung dan dalam dengan otak server."
// Jujur: kalau penambang mati / file tak terbaca → status
// diakui (BUTA), bukan angka dibekukan.
// ============================================================
import fs from 'fs';
import path from 'path';

const DIR = '/home/z/my-project/db/elsa/rantai';
const F_KONDISI = path.join(DIR, 'kondisi.json');
const F_DENYUT = path.join(DIR, 'denyut.jsonl');
const F_TRANSFER = path.join(DIR, 'transfer-terakhir.json');
const INTERVAL_MS = 600_000;

export type DompetRantai = { label: string; alamat: string; elsa: number | null; pct: number | null; delta24j: number | null };
export type TransferBesar = { hash: string; dari: string; ke: string; elsa: number; usd: number | null; waktu: string | null; arahSablier: boolean };
export type RantaiData = {
  at: string;
  status: 'HIDUP' | 'BUTA';
  umurDetik: number | null;
  hargaUsd: number | null;
  supplyBase: number | null;
  supplyMantle: number | null;
  sablier: { saldo: number | null; pct: number | null } | null;
  dompetHold: DompetRantai[];
  pool: { nama: string; elsa: number; likuidasiUsd: number; rantai: 'Base' | 'Mantle' }[];
  aliran: {
    windowJam: number | null;
    nTransfer: number | null;
    volElsa: number | null;
    volUsd: number | null;
    sablierKeluar: number | null;
    holdNetflow24j: number | null;
    besar: TransferBesar[];
  } | null;
  vonis: { arah: 'NAIK' | 'TURUN' | 'NETRAL'; kekuatan: number; cara: string };
  catatan: string[];
};

let cache: { at: number; data: RantaiData } | null = null;

type KondisiRantai = {
  at: string;
  hargaUsd: number | null;
  base: { supply: number; dompet: { label: string; alamat: string; elsa: number | null; pct: number | null }[]; pool: { nama: string; alamat: string; elsa: number; likuidasiUsd: number }[] };
  mantle: { supply: number | null; pool: { nama: string; alamat: string; elsa: number; likuidasiUsd: number }[] };
  aliran: { windowJam: number | null; nTransfer: number; volElsa: number; volUsd: number | null; sablierKeluar: number; sablierMasuk: number; ambangBesar: number };
};

function bacaKondisi(): KondisiRantai | null {
  try {
    const j = JSON.parse(fs.readFileSync(F_KONDISI, 'utf8')) as KondisiRantai;
    return j;
  } catch { return null; }
}

/** delta 24 jam tiap dompet hold — dari deret waktu denyut.jsonl (saldo antar denyut) */
function deltaHold24j(): Record<string, number> {
  try {
    const baris = fs.readFileSync(F_DENYUT, 'utf8').trim().split('\n').filter(Boolean);
    const batas = Date.now() - 24 * 3_600_000;
    const window = baris.map((b) => JSON.parse(b) as { at: string; hold: { label: string; elsa: number | null }[] }).filter((r) => Date.parse(r.at) >= batas);
    const out: Record<string, number> = {};
    if (window.length >= 2) {
      const awal = window[0], akhir = window[window.length - 1];
      for (const h of akhir.hold) {
        const a = awal.hold.find((x) => x.label === h.label)?.elsa ?? null;
        if (h.elsa !== null && a !== null) out[h.label] = Math.round((h.elsa - a) * 100) / 100;
      }
    }
    return out;
  } catch { return {}; }
}

export async function getRantai(paksa = false): Promise<RantaiData> {
  if (!paksa && cache && Date.now() - cache.at < 60_000) return cache.data;
  const k = bacaKondisi();
  const now = Date.now();
  if (!k) {
    const data: RantaiData = {
      at: new Date().toISOString(), status: 'BUTA', umurDetik: null, hargaUsd: null,
      supplyBase: null, supplyMantle: null, sablier: null, dompetHold: [], pool: [], aliran: null,
      vonis: { arah: 'NETRAL', kekuatan: 0, cara: 'penambang rantai belum melahirkan data — rantai belum terbaca, diakui buta (bukan dibekukan)' },
      catatan: ['penambang on-chain (scripts/rantai-penambang.mjs) belum menulis kondisi — cek db/elsa/rantai/penambang.log'],
    };
    cache = { at: now, data };
    return data;
  }
  const umur = Math.round((now - Date.parse(k.at)) / 1000);
  const status: RantaiData['status'] = umur < (INTERVAL_MS / 1000) * 3 ? 'HIDUP' : 'BUTA';
  const delta = deltaHold24j();
  const sablierDompet = k.base.dompet.find((d) => /sablier/i.test(d.label)) ?? null;
  const dompetHold: DompetRantai[] = k.base.dompet
    .filter((d) => !/sablier/i.test(d.label))
    .map((d) => ({ ...d, delta24j: delta[d.label] ?? null }));
  let transferBesar: TransferBesar[] = [];
  try {
    const t = JSON.parse(fs.readFileSync(F_TRANSFER, 'utf8')) as { besar?: { hash: string; dari: string; ke: string; elsa: number; usd: number | null; waktu: string | null }[] };
    transferBesar = (t.besar ?? []).map((b) => ({ ...b, arahSablier: !!sablierDompet && (b.dari === sablierDompet.alamat || b.ke === sablierDompet.alamat) }));
  } catch { /* jujur: kosong */ }
  const holdNetflow24j = dompetHold.every((d) => d.delta24j !== null)
    ? Math.round(dompetHold.reduce((s, d) => s + (d.delta24j ?? 0), 0))
    : null;

  // ---- vonis rantai: aliran dompet raksasa + vesting cair nyata ----
  let arah: RantaiData['vonis']['arah'] = 'NETRAL';
  let kekuatan = 2;
  let cara = `aliran rantai 24j tenang — dompet hold net ${holdNetflow24j === null ? 'belum terukur (denyut < 2)' : `${holdNetflow24j >= 0 ? '+' : ''}${holdNetflow24j.toLocaleString('id-ID')} ELSA`}, vesting Sablier keluar ${k.aliran.sablierKeluar} dalam ${k.aliran.windowJam} jam terakhir`;
  const pctSupply = (v: number) => (k.base.supply > 0 ? (v / k.base.supply) * 100 : 0);
  if (k.aliran.sablierKeluar > 0 && pctSupply(k.aliran.sablierKeluar) >= 0.1) {
    arah = 'TURUN'; kekuatan = 6;
    cara = `VESTING CAIR NYATA: ${k.aliran.sablierKeluar.toLocaleString('id-ID')} ELSA keluar SablierLockup dalam ${k.aliran.windowJam} jam (${pctSupply(k.aliran.sablierKeluar).toFixed(2)}% supply) — terbaca langsung dari rantai, bukan jadwal kertas; supply baru yang bisa dijual sudah berada di tangan`;
  } else if (holdNetflow24j !== null && Math.abs(holdNetflow24j) >= k.base.supply * 0.001) {
    if (holdNetflow24j > 0) { arah = 'NAIK'; kekuatan = 4; cara = `dompet raksasa menampung on-chain: net ${holdNetflow24j.toLocaleString('id-ID')} ELSA masuk ke dompet hold dalam 24j (${pctSupply(holdNetflow24j).toFixed(2)}% supply) — akumulasi terbaca dari saldo rantai, bukan rumor`; }
    else { arah = 'TURUN'; kekuatan = 4; cara = `dompet raksasa melepas on-chain: net ${holdNetflow24j.toLocaleString('id-ID')} ELSA keluar dari dompet hold dalam 24j (${pctSupply(-holdNetflow24j).toFixed(2)}% supply) — distribusi terbaca dari saldo rantai`; }
  }

  const data: RantaiData = {
    at: k.at, status, umurDetik: umur,
    hargaUsd: k.hargaUsd,
    supplyBase: k.base.supply,
    supplyMantle: k.mantle.supply,
    sablier: sablierDompet ? { saldo: sablierDompet.elsa, pct: sablierDompet.pct } : null,
    dompetHold,
    pool: [
      ...k.base.pool.map((p) => ({ nama: p.nama, elsa: p.elsa, likuidasiUsd: p.likuidasiUsd, rantai: 'Base' as const })),
      ...k.mantle.pool.map((p) => ({ nama: p.nama, elsa: p.elsa, likuidasiUsd: p.likuidasiUsd, rantai: 'Mantle' as const })),
    ],
    aliran: {
      windowJam: k.aliran.windowJam, nTransfer: k.aliran.nTransfer,
      volElsa: k.aliran.volElsa, volUsd: k.aliran.volUsd,
      sablierKeluar: k.aliran.sablierKeluar,
      holdNetflow24j,
      besar: transferBesar.slice(0, 10),
    },
    vonis: { arah, kekuatan, cara },
    catatan: [
      'semua angka di panel ini dibaca LANGSUNG dari rantai (eth_call/eth_getLogs via RPC publik Base & Mantle — tanpa kunci, tanpa agregator, tanpa angka karangan)',
      'label dompet dari radar-roso konfig (SablierLockup = kontrak vesting penerbit; dompet-hold = pemegang besar terpantau) — saldo aktual kini lebih jujur dari label lama',
      k.mantle.supply !== k.base.supply && k.mantle.supply !== null
        ? `supply Mantle ${k.mantle.supply.toLocaleString('id-ID')} ≠ Base ${k.base.supply.toLocaleString('id-ID')} — dua kontrak, dua angka; jangan digabung buta`
        : 'supply dua rantai identik',
    ],
  };
  cache = { at: now, data };
  return data;
}
