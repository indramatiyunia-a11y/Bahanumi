'use client';

// tahan-lemot: galat render = layar berbicara + tombol nyala ulang,
// BUKAN layar hitam/putih mati
export default function Galat({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-950 p-6">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/40 p-7 text-center shadow-2xl">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 text-[18px] font-black text-rose-300">!</div>
        <div className="mt-3 text-[15px] font-black tracking-widest text-neutral-100">HALAMAN TERSANDUNG</div>
        <p className="mt-2 text-[12px] leading-relaxed text-neutral-400">
          Ada yang gagal saat merender. Data organ tetap hidup di server — tekan tombol di bawah untuk menyala ulang.
        </p>
        <button
          onClick={reset}
          className="mt-5 w-full rounded-xl bg-white/10 px-4 py-2.5 text-[13px] font-black text-neutral-100 hover:bg-white/20"
        >
          COBA LAGI
        </button>
        {/* automata-v1 (hukum 35): pintu bertahan — informasi penting mengalir
            tanpa JavaScript bila laman penuh tersandung */}
        <a href="/bertahan" className="mt-3 block text-[11px] font-bold text-cyan-300 underline hover:text-cyan-200">
          PINTU BERTAHAN — status hidup tanpa JavaScript → /bertahan
        </a>
      </div>
    </div>
  );
}
