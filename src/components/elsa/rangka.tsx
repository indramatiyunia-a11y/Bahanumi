'use client';

// ============================================================
// MICAPROFITA · RANGKA MEMUAT (rangka-v1, tahan-lemot)
// Hukum tahan-lemot: internet selemot apapun WAJIB masuk mulus —
// dilarang keras layar hitam. Rangka ini tampil instan dari HTML
// SSR (sebelum JavaScript tiba), isi nyata menyusul tanpa kilatan.
// Tidak ada satu pun kata rahasia di sini — kerangka netral.
// ============================================================

// Rangka isi — di dalam jendela penjelajah gerbang (sebelum JS hidup)
export function RangkaIsi() {
  return (
    <div className="flex h-full min-h-[320px] flex-col items-center justify-center gap-4 px-6">
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-white/10 border-t-white/70" />
      <div className="h-3 w-44 animate-pulse rounded bg-white/10" />
      <div className="grid w-full max-w-md grid-cols-3 gap-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-white/[0.06]" style={{ animationDelay: `${i * 130}ms` }} />
        ))}
      </div>
      <div className="h-2 w-64 animate-pulse rounded bg-white/[0.05]" />
    </div>
  );
}

// Rangka halaman penuh — penahan tempat saat arena berat diunduh
export function RangkaLaman() {
  return (
    <div className="min-h-screen bg-neutral-950 p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="h-8 w-64 animate-pulse rounded-lg bg-white/10" />
          <div className="h-8 w-28 animate-pulse rounded-lg bg-white/[0.07]" />
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl bg-white/[0.07]" style={{ animationDelay: `${i * 120}ms` }} />
          ))}
        </div>
        <div className="h-44 animate-pulse rounded-xl bg-white/[0.05]" />
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-32 animate-pulse rounded-xl bg-white/[0.07]" style={{ animationDelay: `${i * 150}ms` }} />
          ))}
        </div>
        <div className="flex items-center gap-2 pt-1 text-[11px] text-neutral-500">
          <span className="h-3 w-3 animate-spin rounded-full border border-white/20 border-t-neutral-300" />
          <span>memuat halaman…</span>
          {/* automata-v1 (hukum 35): bila sinyal terlalu lemot untuk menyelesaikan
              pemuatan, pemilik tetap punya pintu informasi — tanpa satu pun kata rahasia */}
          <a href="/bertahan" className="ml-2 font-bold text-cyan-300/80 underline hover:text-cyan-200">
            sinyal lemot? buka pintu bertahan
          </a>
        </div>
      </div>
    </div>
  );
}
