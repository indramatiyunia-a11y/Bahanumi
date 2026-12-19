import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import PerisaiJson from "@/components/elsa/perisai-json";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  // HUKUM 29 (gerbang): DILARANG menaruh <title> di sini — judul tab
  // dikendalikan penuh oleh gerbang (src/components/elsa/gerbang.tsx)
  // agar nama laman tak bocor sebelum pengunjung lolos.
  description: "penjelajah web — halaman mulai. Koin yang dipelajari: ELSA (HeyElsa) di Base. Bukan nasihat keuangan.",
  keywords: ["Z.ai", "Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui", "AI development", "React"],
  authors: [{ name: "Z.ai Team" }],
  icons: {
    icon: "https://z-cdn.chatglm.cn/z-ai/static/logo.svg",
  },
  openGraph: {
    title: "Z.ai Code Scaffold",
    description: "AI-powered development with modern React stack",
    url: "https://chat.z.ai",
    siteName: "Z.ai",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Z.ai Code Scaffold",
    description: "AI-powered development with modern React stack",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
        {/* PERISAI JSON V1 — mandate 2026-12-18: "Error: Unexpected token '<', \"<!DOCTYPE \"... is not valid JSON" DILARANG terjadi lagi. json() klien dibersenjatai + GET bertransisi diulang sekali. */}
        <PerisaiJson />
      </body>
    </html>
  );
}
