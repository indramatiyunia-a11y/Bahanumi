// ============================================================
// MICAPROFITA-ELSA · OTAK BRIEFING GURU — briefing HIDUP, bukan
// teks mati yang hanya terbentuk saat halaman dibuka.
// (keluhan pemilik, 2026-11-26): "pertumbuhan, nadi gudang, briefing
//  guru mereka gak miliki neuron sehingga kita kejebolan!!"
// dan (2026-11-26): "ruang guru kita harusnya fokus ke aspek koin
//  yang sedang dituju di dalam ini, bukan fokus ke aspek koin lain!"
// Jadi briefing guru punya JANTUNG sendiri (tiap 20 menit) dan
// HUKUM KEMURNIAN KOIN (pemilik 2026-12-14): 100% barisnya bicara
// ELSA/USDT — angka dari organ ELSA (candle ELSA, radar paus ELSA,
// dompet ELSA, kasus ELSA, ujian ELSA 100) — dan TIDAK ADA penyebutan
// koin lain dalam bentuk apa pun (hukum fokus lama diperketat: dulu
// masih dibolehkan sebagai "konteks", kini nol).
// Tiap denyut: 7 bagian (medan, vonis+sikap guru, radar, modal
// hidup, kasus, pertumbuhan, perintah) — semua dengan angka nyata,
// neuron tanpa data menyebutnya "belum terbaca" (dilarang mengarang).
// Sikap guru dihitung dari KONFLIK data nyata (modal melawan vonis,
// unlock dekat, squeeze aktif) — guru berjiwa: boleh melawan otak.
// ============================================================
import fs from 'fs';
import { getArenaPayload } from './arena';
import { catatOtonomi } from './otonomi';

const DIR_BRF = '/home/z/my-project/db/elsa/briefing';
const FILE_TERKINI = `${DIR_BRF}/terkini.json`;
const FILE_RIWAYAT = `${DIR_BRF}/riwayat.json`;
const JEDA_MS = 20 * 60_000;
const CAP_RIWAYAT = 60;

export type BriefingBaris = { bagian: string; teks: string };
export type SikapGuru = 'SEPAKAT' | 'MELAWAN' | 'BERBEDA-PENDAPAT-SEBAGIAN' | 'BUTUH-BUKTI';
// V2 — LUKA SESI LALU (keluhan pemilik: "Briefing Guru terlalu umum dan 'baik
// hati'. Seharusnya setiap briefing selalu menyakitkan sedikit: menunjuk
// LANGSUNG kesalahan berpikir yang baru saja terjadi di sesi sebelumnya, bukan
// hanya memberi motivasi atau ringkasan market. Guru yang hidup harus berani
// membuat muridnya tidak nyaman dulu, baru kemudian membangun ulang") — tiap
// denyut briefing memadankan briefing lama dengan apa yang BENAR-BENAR terjadi:
// saran lama diadili harga, sikap guru sendiri diadili (ego guru ikut dirusak
// bila salah), trade dompet yang kalah didiagnosis kesalahan berpikirnya.
export type LukaSesi = { judul: string; kesalahan: string; bukti: string; koreksi: string };
export type Briefing = {
  at: string;
  hari: string;
  fokus: 'ELSA/USDT';
  judul: string;
  sikap: SikapGuru;
  alasanSikap: string;
  baris: BriefingBaris[];
  perintah: string;
  luka: LukaSesi[]; // V2 — luka sesi lalu (menyakitkan, berbukti)
  harga: number | null; // jangkar adu luka vs harga kini
  sumber: string[];
};

type Rec = Record<string, unknown>;
const r = (v: unknown): Rec | null => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Rec) : null);
const n = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const s = (v: unknown): string | null => (typeof v === 'string' && v.trim() ? v.trim() : null);
const xs = (v: unknown): unknown[] | null => (Array.isArray(v) ? v : null);

function bacaJson<T>(fp: string, def: T): T {
  try {
    fs.mkdirSync(DIR_BRF, { recursive: true });
    if (fs.existsSync(fp)) return JSON.parse(fs.readFileSync(fp, 'utf8')) as T;
  } catch { /* rusak — mulai segar */ }
  return def;
}
function tulisJson(fp: string, v: unknown): void {
  try {
    fs.mkdirSync(DIR_BRF, { recursive: true });
    fs.writeFileSync(fp, JSON.stringify(v));
  } catch { /* abai */ }
}

const hargaF = (v: number | null): string => (v === null ? '—' : `$${v < 0.1 ? v.toFixed(6) : v.toFixed(4)}`);
const pctF = (v: number | null): string => (v === null ? '—' : `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`);

function bacaGuruPemahaman(): { teks: string; umurMenit: number } | null {
  try {
    const j = JSON.parse(fs.readFileSync('/home/z/my-project/db/elsa/guru/pemahaman.json', 'utf8')) as Rec;
    const teks = s(j.teks);
    if (!teks || typeof j.at !== 'string') return null;
    return { teks, umurMenit: Math.round((Date.now() - Date.parse(j.at)) / 60000) };
  } catch { return null; }
}

// ---------------- LUKA SESI LALU — guru mengadili sesi sebelumnya ----------------
// Semua dari bukti NYATA: briefing lama (perintah/sikap/keyakinan), harga hidup
// kini, buku dompet (TUTUP sejak briefing lama). Tidak ada motivasi kosong.
function galiLukaSesi(
  lama: Briefing | null,
  hargaKini: number | null,
  arahKini: string,
  keyakinanKini: number | null,
): LukaSesi[] {
  const luka: LukaSesi[] = [];
  if (!lama) return luka;
  const pct = lama.harga && hargaKini ? (hargaKini / lama.harga - 1) * 100 : null;
  const pctT = pct === null ? '—' : `${pct >= 0 ? '+' : ''}${pct.toFixed(2)}%`;
  // 1) saran lama diadili harga — guru tidak boleh lolos dari saran buruknya sendiri
  const saranBuy = lama.perintah.includes('BUY');
  const saranSell = lama.perintah.includes('SELL') || lama.perintah.includes('JAGA POSISI: SHORT') || lama.perintah.includes('SHORT');
  if (pct !== null && saranBuy && pct <= -1.2) {
    luka.push({
      judul: `saran sesi lalu BERADA DI SISI YANG KENA: briefing ${new Date(lama.at).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' })} bicara ${lama.perintah.slice(0, 44)}… — harga bergerak ${pctT} sejak itu`,
      kesalahan: 'kesalahan berpikir: keyakinan diperlakukan sebagai kepastian — guru berdiri di belakang arah tanpa menuntut bukti tahan-arah (velocity/absorpsi) diperiksa dulu',
      bukti: `harga sesi lalu $${lama.harga?.toFixed(6) ?? '—'} → kini $${hargaKini?.toFixed(6) ?? '—'} (${pctT})`,
      koreksi: 'mulai sesi ini: keyakinan <65% WAJIB disertai garis SL rencana yang terbaca sebelum guru berkomentar; guru menyakitkan dulu, membangun kemudian',
    });
  } else if (pct !== null && saranSell && pct >= 1.2) {
    luka.push({
      judul: `saran sesi lalu BERADA DI SISI YANG KENA: briefing lalu memihak turunnya — harga justru ${pctT} sejak itu`,
      kesalahan: 'kesalahan berpikir: melawan gelombang squeeze dengan keyakinan rendah tetap dinyatakan tegas — guru tak melihat bensin penutupan short yang sedang kering',
      bukti: `harga sesi lalu $${lama.harga?.toFixed(6) ?? '—'} → kini $${hargaKini?.toFixed(6) ?? '—'} (${pctT})`,
      koreksi: 'mulai sesi ini: melawan gelombang hanya boleh dibicarakan bila OI turun + kerumunan sisi sesak berkurang — bukan dari perasaan',
    });
  }
  // 2) ego guru sendiri ikut diadili — guru yang MELAWAN dan ternyata salah
  if (lama.sikap === 'MELAWAN' && pct !== null) {
    melawanBuyDanNaik: {
      if (lama.alasanSikap.includes('JEBAKAN') || lama.alasanSikap.includes('DISTRIBUSI')) {
        if (pct >= 1.2) {
          luka.push({
            judul: `EGO GURU IKUT DIADILI: guru MELAWAN otak (menuduh ${lama.alasanSikap.slice(0, 40)}…) — harga justru naik ${pctT}`,
            kesalahan: 'kesalahan berpikir guru sendiri: tuduhan jebakan dipakai tanpa menunggu konfirmasi distribusi (volume jual nyata + dinding ASK patah) — melawan penting, melawan tanpa bukti cukup = bumerang',
            bukti: `sikap lama: MELAWAN — ${lama.alasanSikap.slice(0, 80)} · harga kini ${pctT}`,
            koreksi: 'guru TETAP berhak melawan sesi berikutnya bila bukti sama — tapi wajib menunggu satu bukti patah (dinding/OI) sebelum menuduh; ego guru bukan hukum',
          });
          break melawanBuyDanNaik;
        }
      }
      if (lama.alasanSikap.includes('squeeze') || lama.alasanSikap.includes('likuidasi')) {
        if (pct <= -1.2) {
          luka.push({
            judul: `EGO GURU IKUT DIADILI: guru melawan SELL (menuduh squeeze aktif) — harga justru turun ${pctT}`,
            kesalahan: 'kesalahan berpikir guru sendiri: label "squeeze" dipakai dari satu skor — padahal squeeze butuh bensin (kerumunan sesak + OI turun) yang belum cukup',
            bukti: `sikap lama: MELAWAN — ${lama.alasanSikap.slice(0, 80)} · harga kini ${pctT}`,
            koreksi: 'guru menuntut bensin nyata sebelum melawan: kerumunan sesak ≥58% DAN OI turun 2 jam — tanpa itu, sikap kembali BUTUH-BUKTI',
          });
        }
      }
    }
  }
  // 3) arah otak balik arah tanpa guru menahannya — perubahan arah tanpa bukti baru
  const arahLama = (lama.baris.find((b) => b.bagian === 'VONIS OTAK & SIKAP GURU')?.teks ?? '').slice(0, 6);
  const otakLama = arahLama.startsWith('otak:') ? arahLama.slice(6).trim().split(' ')[0] : null;
  if (otakLama && (otakLama === 'BUY' || otakLama === 'SELL') && arahKini === (otakLama === 'BUY' ? 'SELL' : 'BUY')) {
    luka.push({
      judul: `OTAK BALIK ARAH SEJAK SESI LALU: ${otakLama} → ${arahKini} — guru sebelumnya tidak menuntut daftar bukti yang MENGGUGAT arah lama`,
      kesalahan: 'kesalahan berpikir: perubahan arah diterima seperti cuaca — padahal ganti arah = dua komisi + dua biaya psikologis; harus selalu ada nama bukti barunya',
      bukti: `sesi lalu otak: ${otakLama} (keyakinan ${(lama.judul.match(/\d+%/) ?? ['—'])[0]}) · sesi ini: ${arahKini} (keyakinan ${keyakinanKini ?? '—'}%)`,
      koreksi: 'mulai sesi ini: setiap ganti arah wajib menyebut SATU bukti baru yang menggugat (dinding patah/ignisi melawan/unlock didekat) — tanpa itu, dianggap serakah atas dua sisi',
    });
  }
  // 4) dompet kalah sejak briefing lama — didiagnosis kesalahan berpikirnya, bukan diberi hiburan
  try {
    const dom = JSON.parse(fs.readFileSync('/home/z/my-project/db/elsa/dompet.json', 'utf8')) as { buku?: { at?: string; jenis?: string; arah?: string; netPct?: number; alasan?: string }[] };
    const sejak = dom.buku?.filter((b) => b.jenis === 'TUTUP' && b.at && b.at > lama.at) ?? [];
    const kalah = sejak.filter((b) => (b.netPct ?? 0) < 0);
    if (kalah.length) {
      const arahKalah = kalah.map((b) => b.arah ?? '—');
      const duaSama = arahKalah.length >= 2 && arahKalah.every((a) => a === arahKalah[0]);
      const jualKepanikan = kalah.some((b) => (b.alasan ?? '').toLowerCase().includes('squeeze'));
      luka.push({
        judul: `DOMPET MENANGGUNG LUKA BUKAN SESI INI: ${kalah.length} tutup kalah sejak briefing lalu (${kalah.map((b) => `${b.arah} ${(b.netPct ?? 0).toFixed(2)}%`).join(', ')})`,
        kesalahan: duaSama
          ? `kesalahan berpikir: kalah BERUNTUN arah ${arahKalah[0]} dan tetap kembali dengan pola sama — bila medan terbukti menolak arah itu dua kali, masuk lagi disebut FOMO balas dendam, bukan disiplin`
          : jualKepanikan
            ? 'kesalahan berpikir: keluar karena ketakutan squeeze, bukan karena garis SL tercapai — ketakutan menggantikan garis; inilah cara pasar memungut biaya dari penakut'
            : 'kesalahan berpikir: masuk pada keyakinan yang belum diuji guard paling ketat — guard yang manis pada sinyal lemah adalah akar rugi berulang',
        bukti: kalah.map((b) => `${b.at?.slice(11, 19) ?? '—'} UTC ${b.arah} ${(b.netPct ?? 0).toFixed(2)}% — ${(b.alasan ?? '').slice(0, 70)}…`).join(' · '),
        koreksi: duaSama
          ? 'koreksi: arah yang kalah 2x beruntun WAJIB menunggu keyakinan +8pp di atas rata kalahnya sebelum boleh dipasang lagi'
          : jualKepanikan
            ? 'koreksi: keluar HANYA dari garis (TP/SL) atau dari dua bukti berlawanan — ketakutan tidak duduk di kursi keputusan'
            : 'koreksi: sebelum entry berikutnya, guard paling ketat dari audit selaras dijalankan dulu — lebih baik lewat pedang daripada lewat luka',
      });
    }
  } catch { /* dompet tak terbaca — luka ini menyusul */ }
  // 5) tidak ada luka = TIDAK berhak nyaman — kelemahan terlemah tetap ditunjuk
  if (!luka.length) {
    luka.push({
      judul: 'tidak ada luka baru sejak briefing lalu — DAN INI BUKAN PUNGAN',
      kesalahan: 'kesalahan berpikir yang paling berbahaya saat sedang untung: menikmati angka tanpa memeriksa dari mana angkanya datang (organik atau pinjaman keberuntungan)',
      bukti: `harga sejak briefing lalu ${pct === null ? 'tak terbaca' : pctT} · tidak ada tutup kalah di dompet dalam jendela ini`,
      koreksi: 'koreksi sesi ini: baca KESADARAN di tab Pertumbuhan — bila verdict-nya bukan ORGANIK, angka yang naik itu utang yang belum jatuh tempo',
    });
  }
  return luka;
}

// ---------------- satu denyut briefing ----------------
let berlagar = false;
export async function denyutBriefing(paksa = false): Promise<Briefing | null> {
  if (berlagar) return null;
  berlagar = true;
  try {
    const lama = bacaJson<Briefing | null>(FILE_TERKINI, null);
    if (!paksa && lama && Date.now() - Date.parse(lama.at) < JEDA_MS) return lama; // masih segar
    const p = (await getArenaPayload()) as Rec;
    const meta = r(p.meta), pil = r(p.pilihan), modal = r(p.modal), paus = r(p.paus);
    const ignisi = r(p.ignisi), dompet = r(p.dompet), ujianElsa = r(p.ujianElsa);
    const kasusArr = xs(p.kasus) ?? [], pert = r(p.pertumbuhan);
    const baris: BriefingBaris[] = [];

    // 0) LUKA SESI LALU — selalu pertama, sebelum ada yang menyenangkan:
    // guru mengadili saran/sikap/arahnya sendiri di sesi lalu dan dompet yang
    // kalah — "setiap briefing harus menyakitkan sedikit" (perintah pemilik).
    const hargaKini = n(meta?.harga);
    const arahKini = s(pil?.arah) ?? '—';
    const keyakinanKini = n(pil?.keyakinan);
    const luka = galiLukaSesi(lama, hargaKini, arahKini, keyakinanKini);
    baris.push({
      bagian: 'LUKA SESI LALU (guru mengadili sesi sebelumnya — ini bagian menyakitkan)',
      teks: luka.map((l) => `\u2022 ${l.judul}. Kesalahan: ${l.kesalahan}. Bukti: ${l.bukti}. Koreksi: ${l.koreksi}`).join('\n  '),
    });

    // 1) MEDAN ELSA
    const harga = n(meta?.harga), c24 = n(meta?.perubahan24j);
    const rezim = s(meta?.rezimKet) ?? (r(meta?.rezim) ? s(r(meta?.rezim)?.ket) : null) ?? '—';
    baris.push({
      bagian: 'MEDAN ELSA',
      teks: `ELSA ${hargaF(harga)} (${pctF(c24)} 24 jam) · rezim ${rezim} · candle harian ke-${n(meta?.candle) ?? '—'} sejak TGE 20 Jan 2026 — SEMUA angka di briefing ini adalah ELSA, bukan koin lain.`,
    });

    // 2) VONIS OTAK + SIKAP GURU (dihitung dari konflik data nyata)
    const arah = arahKini;
    const key = keyakinanKini;
    const guard = s(pil?.guard) ?? '—';
    const garis = r(pil?.garis);
    const vonisModal = s(modal?.vonis);
    const unlockNext = r(r(r(p.sumber)?.unlock)?.berikutnya);
    const hariUnlock = n(unlockNext?.hariDariSekarang);
    const squeeze = modal?.squeezeAktif === true;
    let sikap: SikapGuru = 'SEPAKAT';
    const alasan: string[] = [];
    if (arah === 'BUY' && (vonisModal?.startsWith('JEBAKAN') || vonisModal === 'DISTRIBUSI')) {
      sikap = 'MELAWAN';
      alasan.push(`otak modal menilai ${vonisModal} — whale/pump yang menyamar; BUY disiplin tetap boleh, tapi guru menuntut stop lebih tegas`);
    }
    if (arah === 'SELL' && squeeze) {
      sikap = 'MELAWAN';
      alasan.push(`short-squeeze aktif (skor ${n(modal?.squeezeSkor) ?? '—'}) — bensin turunnya adalah penutupan short; SELL melawan gelombang likuidasi`);
    }
    if (hariUnlock !== null && hariUnlock <= 7) {
      if (sikap === 'SEPAKAT') sikap = 'BERBEDA-PENDAPAT-SEBAGIAN';
      alasan.push(`unlock ${unlockNext ? s(unlockNext.tanggal) ?? hariUnlock + ' hari lagi' : hariUnlock + ' hari lagi'} menekan sisi supply — keyakinan searah NAIK wajib dipangkas tipis`);
    }
    if ((key ?? 0) < 45) {
      sikap = 'BUTUH-BUKTI';
      alasan.push(`keyakinan otak baru ${key ?? '—'}% — guru menolak berdiri di atas bukti setipis itu`);
    }
    if (!alasan.length) alasan.push('tidak ada konflik data: modal, unlock, squeeze, dan dewan searah — guru berdiri di belakang vonis hari ini');
    const garisTeks = garis
      ? `garis: entry ${hargaF(n(garis.entry))} → TP ${hargaF(n(garis.target))} (${pctF(n(garis.targetPct))}) / SL ${hargaF(n(garis.stop))} (${pctF(n(garis.stopPct))})`
      : 'garis belum terbentuk';
    baris.push({
      bagian: 'VONIS OTAK & SIKAP GURU',
      teks: `otak: ${arah} (keyakinan ${key ?? '—'}%, guard ${guard}) ${garisTeks}. SIKAP GURU: ${sikap} — ${alasan.join(' · ')}.`,
    });

    // 3) RADAR (paus + ignisi + PREDATOR — mata anti-kecolongan + hidung naluri)
    const jejak = r(paus?.jejak), net = r(paus?.net);
    const negaraIg = s(ignisi?.negara) ?? '—', arahIg = s(ignisi?.arah) ?? '—', keyIg = n(ignisi?.keyakinan);
    const lapisIg = n(ignisi?.nLapisanAktif);
    const prd = r(paus?.predator);
    const rekamPrd = r(prd?.rekam);
    const prdTeks = prd
      ? `naluri predator: fase ${s(prd.fase) ?? '—'} · bau ${n(prd.bau) ?? 0}/100 ${s(prd.arah) ?? '—'} (sergap ${n(rekamPrd?.nTepat) ?? 0}T/${n(rekamPrd?.nGagal) ?? 0}G)${s(prd.fase) === 'SERGAP' || s(prd.fase) === 'MENGEJAR' ? ' — pergerakan besar sedang DIBENTUK, pedang searah dipelihara, pedang melawan dipegang' : ''}`
      : 'predator belum bernapas denyut ini';
    const pausTeks = jejak
      ? `${n(jejak.cetakanPausJumlah) ?? 0} cetakan paus (≈$${((n(jejak.cetakanPausUsd) ?? 0) / 1000).toFixed(0)}rb) · penempatan ${s(net?.sisiPenempatan) ?? '—'} · net spot ${((n(net?.netSpotUsd) ?? 0) / 1000).toFixed(1)}rb`
      : 'radar paus belum terbaca denyut ini';
    baris.push({
      bagian: 'RADAR ELSA (PAUS + IGNISI + PREDATOR)',
      teks: `${pausTeks}. ${prdTeks}. Radar ignisi: ${negaraIg} arah ${arahIg} (keyakinan ${keyIg ?? 0}%, ${lapisIg ?? 0}/8 lapisan)${negaraIg !== 'TENANG' && negaraIg !== '—' ? ' — pedang melawan radar DIRAMPAS, gelombang searah DIPELIHARA (hukum luka 03:00)' : ' — pasar tenang, pedang bebas dari hukuman radar'}.`,
    });

    // 4) MODAL HIDUP (dompet $1000)
    const pos = r(dompet?.posisi);
    const dompetTeks = pos
      ? `dompet memegang ${s(pos.arah)} @ ${hargaF(n(pos.entryVwap))} → mark ${hargaF(n(pos.mark))} (uPnl ${pctF(n(pos.uPnlPct))}) · TP ${hargaF(n(pos.target))} / SL ${hargaF(n(pos.stop))} dijaga jantung ≤60 dtk`
      : `dompet FLAT — jantung memegang hukum dua pedang: mencari pedang dari vonis modal-jiwa (K≥0.5), magnet portal dekat (K≥0.55, 1–4.5%), ATAU memandu pedang mandiri dari momentum+ignisi+magnet ELSA sendiri; dilarang diam tanpa alasan tercatat`;
    baris.push({
      bagian: 'MODAL HIDUP ($1000)',
      teks: `ekuitas $${n(dompet?.ekuitas) ?? '—'} · pnl bersih ${pctF(n(dompet?.pnlBersihPct))} · top-up ke-${n(dompet?.topupKe) ?? 1}. ${dompetTeks}.`,
    });

    // 5) KASUS (luka yang tidak boleh dilupakan)
    const k0 = kasusArr.length ? r(kasusArr[0]) : null;
    baris.push({
      bagian: 'KASUS ELSA',
      teks: k0
        ? `kasus teratas "${s(k0.judul) ?? '—'}" (ledakan ${n(k0.ledakanPct) ?? '—'}%, ${s(k0.status) ?? '—'}) — ${(xs(k0.pelajaran) ?? []).length} pelajaran tertanam jadi neuron; guru & dompet membaca kasus ini tiap denyut agar luka 0.08→0.11 TIDAK BERULANG.`
        : 'belum ada berkas kasus — otak kasus menyapu ledakan ELSA tiap 10 menit.',
    });

    // 6) PERTUMBUHAN OTAK (+ KESADARAN TUMBUH SEHAT — organik vs paksa)
    const kurikulum0 = r((xs(pert?.kurikulum) ?? [])[0]);
    // kesadaran dibaca LANGSUNG dari otak pertumbuhan (neuron.json) — payload
    // arena memakai AGI lama; kesadaran hidup di denyut pertumbuhan sendiri
    const kesadaran = (() => {
      try {
        const nr = JSON.parse(fs.readFileSync('/home/z/my-project/db/elsa/pertumbuhan/neuron.json', 'utf8')) as { terkini?: { kesadaran?: { verdict?: string; pengakuan?: string } } };
        return nr.terkini?.kesadaran ?? null;
      } catch { return null; }
    })();
    baris.push({
      bagian: 'PERTUMBUHAN OTAK',
      teks: `ujian ELSA 100: ${s(ujianElsa?.status) ?? '—'} (lulus ${n(r(ujianElsa?.metrik)?.lulus) ?? 0}/100, pelajaran ${n(r(ujianElsa?.metrik)?.pelajaranJumlah) ?? 0} tertanam) · AGI ${n(pert?.agiPct) ?? '—'}% (P ${n(pert?.P) ?? '—'} · G ${n(pert?.G) ?? '—'} · A ${n(pert?.A) ?? '—'}) · kurikulum teratas: ${s(kurikulum0?.label) ?? '—'} (+${n(kurikulum0?.dAgiPp) ?? '—'} pp potensi)${kesadaran ? ` · KESADARAN TUMBUH: ${s(kesadaran.verdict) ?? '—'} — ${(s(kesadaran.pengakuan) ?? '').slice(0, 140)}` : ''}.`,
    });

    // 7) GURU MANDIRI (pemahaman LLM terbaru)
    const guru = bacaGuruPemahaman();
    baris.push({
      bagian: 'PEMAHAMAN GURU MANDIRI',
      teks: guru
        ? `(${guru.umurMenit} menit lalu) ${guru.teks.replace(/\n+/g, ' ').slice(0, 220)}…`
        : 'guru belum berpikir mandiri denyut ini — denyut neuron guru menyusul (berjalan latar tiap 30 menit).',
    });

    // PERINTAH HARI INI
    const perintah = pos
      ? `JAGA POSISI: ${s(pos.arah)} — stop ${hargaF(n(pos.stop))} TIDAK BOLEH diendorong menjauh; bila radar ignisi melawan, stop ditarik SEKARANG.`
      : arah === 'BUY' || arah === 'SELL'
        ? `SIAP PEDANG SEARAH ${arah}: garis ${garisTeks} — masuk hanya bila guard LOLOS dan radar mengizinkan; bila flat lebih dari satu denyut, jantung mengangkat pedang mandiri dengan keyakinan tertulis.`
        : `DISIPLIN MENUNGGU BUKTI: guard ${guard} — tapi jantung tetap memindai tiap 60 dtk; kebodohan terbesar adalah diam tanpa alasan tercatat.`;

    const briefing: Briefing = {
      at: new Date().toISOString(),
      hari: s(meta?.hari) ?? new Date().toISOString().slice(0, 10),
      fokus: 'ELSA/USDT',
      judul: `Briefing ELSA — ${arah} ${key ?? '—'}% · sikap guru ${sikap} · luka sesi lalu ${luka.length}`,
      sikap,
      alasanSikap: alasan.join(' · '),
      baris,
      perintah,
      luka,
      harga: hargaKini,
      sumber: ['ARENA ELSA', 'RADAR PAUS+IGNISI+PREDATOR', 'DOMPET HIDUP', 'OTAK KASUS', 'UJIAN ELSA 100', 'GURU MANDIRI'],
    };
    tulisJson(FILE_TERKINI, briefing);
    const riwayat = bacaJson<Briefing[]>(FILE_RIWAYAT, []);
    riwayat.unshift(briefing);
    tulisJson(FILE_RIWAYAT, riwayat.slice(0, CAP_RIWAYAT));
    catatOtonomi({
      mesin: 'BRIEFING', pemicu: paksa ? 'PEMILIK' : 'JANTUNG', mandiri: !paksa,
      hasil: `briefing ELSA ditulis — ${briefing.judul} · ${luka.length} luka sesi lalu ditunjuk langsung`,
      bukti: `${baris.length} bagian · sikap ${sikap}: ${briefing.alasanSikap.slice(0, 110)} · luka teratas: ${luka[0]?.judul.slice(0, 80) ?? '—'}`,
    });
    return briefing;
  } catch {
    return null; // denyut berikutnya mencoba lagi — luka dicatat otonomi kalau terus
  } finally {
    berlagar = false;
  }
}

export function mulaiBriefing(): void {
  const g = globalThis as { __elsaBriefingTimer?: NodeJS.Timeout; __elsaBriefingAwal?: boolean };
  if (g.__elsaBriefingAwal) return;
  g.__elsaBriefingAwal = true;
  setTimeout(() => { void denyutBriefing(); }, 12_000);
  g.__elsaBriefingTimer = setInterval(() => { void denyutBriefing(); }, JEDA_MS);
}

// ---------------- payload UI ----------------
export function bacaBriefingPayload(): { terkini: Briefing | null; riwayat: Briefing[]; statistik: { jumlah: number; sikapTerakhir: string; umurMenit: number | null } } {
  const terkini = bacaJson<Briefing | null>(FILE_TERKINI, null);
  const riwayat = bacaJson<Briefing[]>(FILE_RIWAYAT, []);
  const umur = terkini ? Math.round((Date.now() - Date.parse(terkini.at)) / 60000) : null;
  return {
    terkini,
    riwayat: riwayat.slice(0, 12),
    statistik: { jumlah: riwayat.length, sikapTerakhir: terkini?.sikap ?? '—', umurMenit: umur },
  };
}
