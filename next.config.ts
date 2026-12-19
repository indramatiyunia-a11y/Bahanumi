import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // 2026-12-15 — OOM berulang: Turbopack membengkak >1.4GB RSS saat kompilasi
  // halaman raksasa → OOM killer bunuh next-server → crash loop. Batas memori
  // turbo 900MB paksa GC agresif sebelum kernel menembak (sandbox 4GB dibagi
  // penambang + browser + penjaga).
  turbopackMemoryLimit: 900 * 1024 * 1024,
};

export default nextConfig;
