'use client';

// ============================================================
// MICAPROFITA · GERBANG PENGUNJUNG (gerbang-v1, hukum 29)
// Jawaban perintah pemilik (2026-11-30):
//   "saat masuk pertama kali ditampilkan layaknya tab browser (kayak
//    chrome) berisi tab situs koin yang dipelajari + info & lamanya
//    diskusi, user bisa search bebas kaya browser umumnya, ada menu
//    koin situs-situsnya — klik tab dialihkan ke laman itu. Uniknya:
//    kalau menulis MICAPROFITA di search bar (WAJIB huruf besar semua)
//    lalu klik OK — pindah tab ke laman resmi MICAPROFITA, dan tahap
//    akhir: kode/password untuk masuk = 20030303. Benar = masuk;
//    salah = tidak bisa masuk. Tanpa panduan apapun. Ini pembeda
//    untuk USER saja — proses peningkatan & organ internal ELSA
//    HARUS terus berjalan dan berkembang (API & jantung tak disentuh).
// DISIPLIN:
//   · Kata kunci & sandi hanya hidup di lapisan tampilan pengunjung;
//     seluruh API /api/elsa/* tetap terbuka bagi organ internal.
//   · Tidak ada petunjuk apapun di dalam gerbang — tampil seperti
//     penjelajah web biasa.
//   · Semua tautan situs = pola URL nyata (situs proyek, penjelajah
//     rantai, venue, pencarian); tak ada tautan karangan.
// ============================================================
import React, { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { RangkaIsi } from './rangka';

type Tahap = 'memuat' | 'browser' | 'pindah' | 'kunci' | 'lolos';

type Situs = {
  kunci: string; nama: string; url: string; huruf: string; warna: string;
  ringkas: string; diskusi: string[]; suhu: number; umur: string;
};

// Situs koin yang dipelajari (ELSA = HeyElsa, Base) — URL pola nyata
const SITUS: Situs[] = [
  {
    kunci: 'heyelsa', nama: 'HeyElsa', url: 'https://heyelsa.ai', huruf: 'H', warna: 'bg-cyan-500',
    ringkas: 'Situs resmi proyek — AI crypto copilot: trade, bridge, dan kelola portofolio lintas rantai (Base, Solana, dan rantai besar lainnya) cukup lewat obrolan; menghubungkan sumber on-chain + off-chain untuk data token dan tren pasar.',
    diskusi: [
      'keterpakaian asisten AI lintas rantai dalam keseharian trader',
      'kategori CMC: AI & Big Data + AI Agents — kategori yang sedang dikejar pasar',
      'tercatat di Binance Alpha; audit CertiK rating 4.0',
    ],
    suhu: 58, umur: 'diskusi hidup sejak karya proyek diumumkan',
  },
  {
    kunci: 'blockscout', nama: 'Blockscout Base', url: 'https://base.blockscout.com/token/0x29cC30f9D113B356Ce408667aa6433589CeCBDcA', huruf: 'B', warna: 'bg-emerald-500',
    ringkas: 'Penjelajah rantai Base — kontrak ELSA 0x29cC…bdca, supply 1.000.000.000 token (18 desimal). Galian 2026-11-30: ±69 ribu holder on-chain; dompet terbesar = kontrak vesting Sablier yang menahan 69,3% supply.',
    diskusi: [
      'vesting terkunci 69,3% supply di kontrak Sablier — menahan by design',
      'dompet sabar (masuk dominan, keluar kecil) vs dompet rotasi terbaca transfer',
      'top-10 dompet menguasai ±88,7% supply — struktur kepemilikan memanjang',
    ],
    suhu: 47, umur: 'diskusi rantai sejak kontrak hidup di Base',
  },
  {
    kunci: 'cmcx', nama: 'CoinMarketCap', url: 'https://coinmarketcap.com/community/search/top/?q=HeyElsa', huruf: 'C', warna: 'bg-amber-500',
    ringkas: 'Profil & komunitas pasar — peringkat CMC #466 (snapshot 2026-11-24). Peringatan identitas yang sering muncul di diskusi: ada token BERBEDA dengan ticker sama di venue lain ("THE•TICKER•IS•ELSA" memecoin) — ticker sama, proyek beda.',
    diskusi: [
      'peringkat #466 dan kategori AI Agents',
      'kekeliruan token kembar ber-ticker sama — pengalaman yang sering dibagikan',
      'rating audit CertiK 4.0 dibahas sebagai modal kepercayaan',
    ],
    suhu: 55, umur: 'diskusi komunitas sejak halaman koin dibuka',
  },
  {
    kunci: 'bybit', nama: 'Bybit', url: 'https://www.bybit.com/en/trade/spot/ELSA/USDT', huruf: 'Y', warna: 'bg-orange-500',
    ringkas: 'Venue perdagangan utama pasangan ELSAUSDT — spot & perp linear; sumber harga hidup bagi pembaca pasar. Volume 24 jam berputar cepat relatif terhadap seluruh supply.',
    diskusi: [
      'likuiditas spot ELSA/USDT dan perilaku perp linear',
      'funding rate & rasio long-short sebagai termometer sisi taker',
      'turnover harian tinggi — medan digerakkan perdagangan, bukan menahan',
    ],
    suhu: 72, umur: 'diskusi aktif sejak listing spot',
  },
  {
    kunci: 'gate', nama: 'Gate', url: 'https://www.gate.io/trade/ELSA_USDT', huruf: 'G', warna: 'bg-violet-500',
    ringkas: 'Venue kedua — spot ELSA_USDT + perp quanto; harga historis perp-nya sejalan dengan spot Bybit sehingga sering dipakai lintas-cek. Di venue ini pula token kembar ber-ticker sama berada — wajib cek identitas sebelum memperdagangkan.',
    diskusi: [
      'pasangan ELSA_USDT dan perp quanto sebagai lintas-cek harga',
      'kehati-hatian identitas token kembar di daftar pencarian',
      'premium/discount lintas venue dibandingkan pembaca arus',
    ],
    suhu: 51, umur: 'diskusi sejak pasangan dibuka',
  },
  {
    kunci: 'mexc', nama: 'MEXC', url: 'https://www.mexc.com/exchange/ELSA_USDT', huruf: 'M', warna: 'bg-sky-500',
    ringkas: 'Venue cadangan — spot ELSAUSDT; dipakai sebagai pembanding harga saat likuiditas venue utama menipis dan sebagai sumber ticker ketiga untuk validasi silang.',
    diskusi: [
      'pembanding harga lintas venue saat venue utama menipis',
      'validasi silang tiga ticker (bybit · gate · mexc)',
      'kedalaman pasar di jam sepi',
    ],
    suhu: 44, umur: 'diskusi sejak pasangan terdaftar',
  },
];

const CATATAN_SIKAP = 'indeks suhu & umur diskusi = bacaan editorial halaman ini, bukan angka rantai.';

export function Gerbang({ children }: { children: React.ReactNode }) {
  // automata-v1 (hukum 35): PINTU BERTAHAN — /bertahan dilewati gerbang
  // tanpa syarat: pintu darurat hanya membawa informasi (tanpa satu pun
  // kata rahasia), supaya sinyal 15 kb/detik sekalipun pemilik tetap
  // menerima status hidup. Gerbang penuh tetap menjaga arena.
  const pathname = usePathname();
  const pintuBertahan = typeof pathname === 'string' && pathname.startsWith('/bertahan');
  const [tahap, setTahap] = useState<Tahap>('memuat');
  const [aktif, setAktif] = useState('pencarian');
  const [query, setQuery] = useState('');
  const [terakhir, setTerakhir] = useState<string | null>(null);
  const [sandi, setSandi] = useState('');
  const [gagalN, setGagalN] = useState(0);
  const [goyang, setGoyang] = useState(false);
  const [pasar, setPasar] = useState<{ harga: number | null; volume: number | null; holder: number | null; at: string } | null>(null);
  const timerPindah = useRef<ReturnType<typeof setTimeout> | null>(null);

  // pulihkan sesi: tab yang sama yang pernah lolos = langsung masuk
  useEffect(() => {
    try {
      if (window.sessionStorage.getItem('micaprofita-gerbang-lolos') === '1') setTahap('lolos');
      else setTahap('browser');
    } catch {
      setTahap('browser');
    }
    return () => {
      if (timerPindah.current) clearTimeout(timerPindah.current);
    };
  }, []);

  // judul tab browser ikut tahap — jangan bocorkan nama laman sebelum lolos.
  // (dipakai sebagai <title> hoistable React 19 — cara deklaratif, bukan imperatif)
  const judul =
    tahap === 'lolos' ? 'MICAPROFITA · Arena ELSA — Cyborg Pemburu Profit Harian'
    : tahap === 'kunci' || tahap === 'pindah' ? 'MICAPROFITA'
    : 'Tab Baru';

  // strip pasar hidup untuk halaman mulai & tab venue (API publik organ)
  useEffect(() => {
    if (tahap !== 'browser') return;
    fetch('/api/elsa/dompet-hold')
      .then((r) => r.json())
      .then((j) => {
        if (j && !j.error) {
          setPasar({
            harga: j.hargaKini ?? null,
            volume: j.volume24j ?? null,
            holder: j.holdersTotal ?? null,
            at: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
          });
        }
      })
      .catch(() => { /* strip pasar hanya pelengkap — gagal diam */ });
  }, [tahap]);

  const jalankanPencarian = (q: string) => {
    const bersih = q.trim();
    if (!bersih) return;
    if (bersih === 'MICAPROFITA') {
      // kata kunci pertama — huruf besar semua → pindah tab ke laman resmi
      setAktif('micaprofita');
      setTahap('pindah');
      if (timerPindah.current) clearTimeout(timerPindah.current);
      timerPindah.current = setTimeout(() => setTahap('kunci'), 1100);
      return;
    }
    // pencarian biasa — layaknya penjelajah umum
    setTerakhir(bersih);
    setAktif('hasil');
    setQuery('');
  };

  const cobaMasuk = () => {
    if (sandi.trim() === '20030303') {
      // kata kunci kedua benar → simpan sesi tab ini, buka laman utama
      try { window.sessionStorage.setItem('micaprofita-gerbang-lolos', '1'); } catch { /* sesi privat */ }
      setTahap('lolos');
      return;
    }
    // salah = tidak bisa masuk — ditolak, tanpa bantuan
    setGagalN((n) => n + 1);
    setGoyang(true);
    setTimeout(() => setGoyang(false), 500);
    setSandi('');
  };

  // tahan-lemot: tahap 'memuat' TIDAK lagi layar hitam — jendela
  // penjelajah penuh tetap dirender dari SSR (lihat tubuh di bawah),
  // isi kerangka menyusul instan sebelum JavaScript tiba.
  if (pintuBertahan) return <><title>{'ELSA · Pintu Bertahan'}</title>{children}</>;
  if (tahap === 'lolos') return <><title>{judul}</title>{children}</>;

  const hasilCari = terakhir
    ? SITUS.filter((s) => (s.nama + ' ' + s.ringkas + ' ' + s.diskusi.join(' ')).toLowerCase().includes(terakhir.toLowerCase()))
    : [];

  const stripPasar = (
    <div className="mt-6 flex flex-wrap items-center gap-4 rounded-xl border border-white/10 bg-black/30 px-4 py-2.5 text-[11px] text-neutral-300">
      <span className="font-black text-neutral-100">ELSA / USDT</span>
      <span>harga kini <strong className="text-emerald-300">{pasar?.harga ? `$${pasar.harga}` : '—'}</strong></span>
      <span>volume 24j <strong className="text-cyan-300">{pasar?.volume ? `$${Math.round(pasar.volume).toLocaleString('en-US')}` : '—'}</strong></span>
      <span>holder on-chain <strong className="text-amber-300">{pasar?.holder ? pasar.holder.toLocaleString('id-ID') : '—'}</strong></span>
      <span className="text-neutral-500">diperbarui {pasar?.at ?? '—'}</span>
    </div>
  );

  const halamanSitus = (s: Situs) => (
    <div key={s.kunci} className="p-6">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`flex h-10 w-10 items-center justify-center rounded-lg text-[16px] font-black text-black ${s.warna}`}>{s.huruf}</span>
        <div>
          <div className="text-[16px] font-black text-neutral-100">{s.nama}</div>
          <div className="font-mono text-[11px] text-neutral-500">{s.url}</div>
        </div>
        <a href={s.url} target="_blank" rel="noreferrer" className="ml-auto rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-neutral-200 hover:bg-white/10">BUKA SITUS</a>
      </div>
      <p className="mt-4 max-w-3xl text-[13px] leading-relaxed text-neutral-300">{s.ringkas}</p>
      <div className="mt-5 max-w-3xl rounded-xl border border-white/10 bg-black/30 p-4">
        <div className="flex items-center gap-3">
          <span className="text-[11px] font-bold text-neutral-300">SUHU DISKUSI</span>
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
            <div className={`h-full ${s.warna}`} style={{ width: `${s.suhu}%` }} />
          </div>
          <span className="font-mono text-[12px] font-black text-neutral-100">{s.suhu}</span>
        </div>
        <div className="mt-1 text-[10px] text-neutral-500">umur diskusi: {s.umur}</div>
        <ul className="mt-3 space-y-1.5">
          {s.diskusi.map((d, i) => (
            <li key={i} className="flex items-start gap-2 text-[12px] leading-snug text-neutral-300">
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${s.warna}`} /><span>{d}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[10px] text-neutral-600">{CATATAN_SIKAP}</p>
      </div>
    </div>
  );

  const halamanHasil = terakhir ? (
    <div className="p-6">
      <div className="text-[13px] text-neutral-400">hasil pencarian untuk <strong className="text-neutral-100">&quot;{terakhir}&quot;</strong> — {hasilCari.length} laman terdaftar</div>
      <div className="mt-4 space-y-3">
        {hasilCari.map((s) => (
          <button key={s.kunci} onClick={() => setAktif(s.kunci)} className="block w-full max-w-3xl rounded-xl border border-white/10 bg-black/20 p-3 text-left hover:border-white/25 hover:bg-black/40">
            <div className="text-[14px] font-bold text-cyan-300">{s.nama}</div>
            <div className="font-mono text-[10px] text-emerald-500/80">{s.url}</div>
            <div className="mt-1 text-[12px] leading-snug text-neutral-400">{s.ringkas.slice(0, 150)}…</div>
          </button>
        ))}
        {hasilCari.length === 0 && <p className="text-[12px] text-neutral-500">tak ada laman terdaftar yang cocok.</p>}
      </div>
      <div className="mt-5 max-w-3xl rounded-xl border border-white/10 bg-black/30 p-3">
        <div className="text-[11px] font-bold text-neutral-300">cari di web</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {[
            { n: 'Google', u: `https://www.google.com/search?q=${encodeURIComponent(terakhir)}` },
            { n: 'Bing', u: `https://www.bing.com/search?q=${encodeURIComponent(terakhir)}` },
            { n: 'DuckDuckGo', u: `https://duckduckgo.com/?q=${encodeURIComponent(terakhir)}` },
          ].map((e) => (
            <a key={e.n} href={e.u} target="_blank" rel="noreferrer" className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-bold text-neutral-200 hover:bg-white/10">{e.n}</a>
          ))}
        </div>
      </div>
    </div>
  ) : null;

  const halamanPencarian = (
    <div className="flex flex-col items-center px-6 pt-16">
      <div className="text-[13px] font-bold tracking-widest text-neutral-500">KOIN YANG DIPELAJARI</div>
      <form
        className="mt-5 w-full max-w-xl"
        onSubmit={(e) => { e.preventDefault(); jalankanPencarian(query); }}
      >
        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-neutral-800/80 px-4 py-2.5">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari di web atau ketik alamat"
            className="min-w-0 flex-1 bg-transparent text-[13px] text-neutral-100 outline-none placeholder:text-neutral-500"
          />
          <button type="submit" className="rounded-full bg-white/10 px-4 py-1 text-[12px] font-black text-neutral-200 hover:bg-white/20">OK</button>
        </div>
      </form>
      <div className="mt-8 grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3">
        {SITUS.map((s) => (
          <button key={s.kunci} onClick={() => setAktif(s.kunci)} className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-black/20 p-3 text-left hover:border-white/25 hover:bg-black/40">
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[13px] font-black text-black ${s.warna}`}>{s.huruf}</span>
            <span className="min-w-0">
              <span className="block truncate text-[12px] font-bold text-neutral-100">{s.nama}</span>
              <span className="block truncate text-[10px] text-neutral-500">{s.url.replace(/^https:\/\//, '').split('/')[0]}</span>
            </span>
          </button>
        ))}
      </div>
      {stripPasar}
    </div>
  );

  const halamanKunci = (
    <div className={`flex h-full items-center justify-center px-6 ${goyang ? 'animate-[goyang_0.4s_ease]' : ''}`}>
      <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-black/40 p-7 text-center shadow-2xl">
        <svg viewBox="0 0 24 24" className="mx-auto h-10 w-10 text-neutral-300" fill="currentColor" aria-hidden>
          <path d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 5a3 3 0 1 1 6 0v3H9V7zm3 7a1.5 1.5 0 0 1 .9 2.7l.6 1.8h-3l.6-1.8A1.5 1.5 0 0 1 12 14z" />
        </svg>
        <div className="mt-3 text-[18px] font-black tracking-widest text-neutral-100">MICAPROFITA</div>
        <div className="mt-0.5 text-[11px] font-bold tracking-widest text-neutral-500">LAMAN TERKUNCI — MASUKKAN KODE</div>
        <form className="mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); cobaMasuk(); }}>
          <input
            type="password"
            value={sandi}
            onChange={(e) => setSandi(e.target.value)}
            placeholder="kode"
            className="w-full rounded-xl border border-white/15 bg-neutral-800/80 px-4 py-2.5 text-center font-mono text-[15px] tracking-[0.35em] text-neutral-100 outline-none focus:border-white/35"
          />
          <button type="submit" className="w-full rounded-xl bg-white/10 px-4 py-2.5 text-[13px] font-black text-neutral-100 hover:bg-white/20">MASUK</button>
        </form>
        {gagalN > 0 && (
          <div className="mt-3">
            <p className="text-[12px] font-black text-rose-400">SALAH — AKSES DITOLAK</p>
            <p className="mt-0.5 text-[10px] text-neutral-500">percobaan gagal: {gagalN}</p>
          </div>
        )}
      </div>
    </div>
  );

  const tabDaftar: { kunci: string; label: string; huruf: string; warna: string }[] = [
    { kunci: 'pencarian', label: 'Tab Baru', huruf: 'P', warna: 'bg-neutral-400' },
    ...SITUS.map((s) => ({ kunci: s.kunci, label: s.nama, huruf: s.huruf, warna: s.warna })),
    ...(terakhir ? [{ kunci: 'hasil', label: `Hasil: ${terakhir.slice(0, 14)}`, huruf: 'S', warna: 'bg-neutral-400' }] : []),
    ...(tahap === 'pindah' || tahap === 'kunci' ? [{ kunci: 'micaprofita', label: 'MICAPROFITA', huruf: 'M', warna: 'bg-white' }] : []),
  ];

  const isiAktif =
    aktif === 'pencarian' ? halamanPencarian
    : aktif === 'hasil' ? halamanHasil
    : aktif === 'micaprofita' ? halamanKunci
    : (() => { const s = SITUS.find((x) => x.kunci === aktif); return s ? halamanSitus(s) : halamanPencarian; })();

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-neutral-950 to-black p-3 sm:p-6">
      <title>{judul}</title>
      <style>{`@keyframes goyang { 0%,100% { transform: translateX(0); } 20%,60% { transform: translateX(-7px); } 40%,80% { transform: translateX(7px); } }`}</style>
      <div className="flex h-[88vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 shadow-[0_25px_80px_rgba(0,0,0,0.7)]">
        {/* bilah judul jendela */}
        <div className="flex items-center gap-2 border-b border-white/5 bg-neutral-950/80 px-4 py-2.5">
          <span className="h-3 w-3 rounded-full bg-rose-500" />
          <span className="h-3 w-3 rounded-full bg-amber-400" />
          <span className="h-3 w-3 rounded-full bg-emerald-400" />
          <span className="ml-3 text-[11px] font-bold text-neutral-500">
            {aktif === 'micaprofita' ? 'MICAPROFITA' : tabDaftar.find((t) => t.kunci === aktif)?.label ?? 'Tab Baru'} — Penjelajah
          </span>
          <span className="ml-auto flex items-center gap-3 text-[12px] text-neutral-600">
            <span>—</span><span>▢</span><span>×</span>
          </span>
        </div>

        {/* strip tab */}
        <div className="flex items-end gap-1 overflow-x-auto border-b border-white/5 bg-neutral-950/60 px-2 pt-1.5">
          {tabDaftar.map((t) => (
            <button
              key={t.kunci}
              onClick={() => setAktif(t.kunci)}
              className={`flex shrink-0 items-center gap-2 rounded-t-lg px-3 py-1.5 text-[12px] font-bold ${aktif === t.kunci ? 'bg-white/10 text-neutral-100' : 'text-neutral-500 hover:bg-white/5'}`}
            >
              <span className={`flex h-4 w-4 items-center justify-center rounded-sm text-[9px] font-black text-black ${t.warna}`}>{t.huruf}</span>
              <span className="max-w-[140px] truncate">{t.label}</span>
            </button>
          ))}
        </div>

        {/* bilah alamat */}
        <form
          className="flex items-center gap-2 border-b border-white/5 bg-neutral-950/80 px-3 py-2"
          onSubmit={(e) => { e.preventDefault(); jalankanPencarian(query); }}
        >
          <span className="flex items-center gap-1 text-[13px] text-neutral-600">
            <button type="button" aria-label="mundur" className="px-1 hover:text-neutral-400">←</button>
            <button type="button" aria-label="maju" className="px-1 hover:text-neutral-400">→</button>
            <button type="button" aria-label="muat ulang" className="px-1 hover:text-neutral-400" onClick={() => setAktif('pencarian')}>⟳</button>
          </span>
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-full border border-white/10 bg-neutral-800/70 px-4 py-1.5">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari di web atau ketik alamat"
              className="min-w-0 flex-1 bg-transparent text-[13px] text-neutral-100 outline-none placeholder:text-neutral-500"
            />
          </div>
          <button type="submit" className="rounded-full bg-white/10 px-4 py-1.5 text-[12px] font-black text-neutral-200 hover:bg-white/20">OK</button>
        </form>

        {/* bilah penanda buku — menu situs koin yang dipelajari */}
        <div className="flex items-center gap-1.5 overflow-x-auto border-b border-white/5 bg-neutral-950/60 px-3 py-1.5">
          {SITUS.map((s) => (
            <a key={s.kunci} href={s.url} target="_blank" rel="noreferrer" className="flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-[11px] font-bold text-neutral-400 hover:bg-white/5 hover:text-neutral-200">
              <span className={`flex h-3.5 w-3.5 items-center justify-center rounded-sm text-[8px] font-black text-black ${s.warna}`}>{s.huruf}</span>
              {s.nama}
            </a>
          ))}
        </div>

        {/* kandang halaman — memuat = rangka instan dari SSR, nol hitam */}
        <div className="min-h-0 flex-1 overflow-y-auto bg-neutral-900/80">
          {tahap === 'pindah' ? (
            <div className="flex h-full items-center justify-center">
              <div className="h-12 w-12 animate-spin rounded-full border-2 border-white/10 border-t-white/70" />
            </div>
          ) : tahap === 'memuat' ? (
            <RangkaIsi />
          ) : isiAktif}
        </div>
      </div>
    </div>
  );
}
