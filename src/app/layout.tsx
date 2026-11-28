import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";

const bodoniModa = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LaLuBa.ink — Digitale Stempelkarte & Android Wallet Demo",
  description:
    "High-Contrast Pink Noir Stempelkarte für LaLuBa.ink (Tattoo's by Laura, Fürth / Nürnberg). Mit Google Wallet Integration, QR-Code & NFC-Chip Stempel-Flow.",
  icons: {
    icon: "/logo-original.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#08080a",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className={`${bodoniModa.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen bg-[#08080a] text-[#f2f0f1] selection:bg-[#ff4c86] selection:text-[#08080a]">
        <SiteHeader />
        <main className="pb-20">{children}</main>
      </body>
    </html>
  );
}
