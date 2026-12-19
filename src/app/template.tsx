'use client';

// ============================================================
// MICAPROFITA · TEMPEL HALAMAN (tahan-lemot, gerbang tetap hukum 29)
// Gerbang kini hidup di level templat — bukan di dalam page.tsx —
// sehingga arena berat (ribuan baris) TIDAK menghambat gerbang.
// Susunan: <Gerbang> <Suspense> isi </Suspense> </Gerbang>
//   · HTML SSR memperlihatkan jendela penjelajah instan (tanpa JS)
//   · chunk arena baru diunduh SETELAH gerbang dilewati
//   · Suspense menahan isi dengan rangka terlihat — nol layar hitam
// ============================================================
import { Suspense } from 'react';
import { Gerbang } from '@/components/elsa/gerbang';
import { RangkaLaman } from '@/components/elsa/rangka';

export default function Tempel({ children }: { children: React.ReactNode }) {
  return (
    <Gerbang>
      <Suspense fallback={<RangkaLaman />}>{children}</Suspense>
    </Gerbang>
  );
}
