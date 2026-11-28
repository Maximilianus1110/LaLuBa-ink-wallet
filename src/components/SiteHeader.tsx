"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Palette, QrCode, ShieldCheck, Wallet } from "lucide-react";

const NAV_ITEMS = [
  { href: "/", label: "Wallet Demo", icon: Wallet },
  { href: "/tap", label: "QR & NFC", icon: QrCode },
  { href: "/design", label: "Designs", icon: Palette },
  { href: "/studio", label: "Studio", icon: ShieldCheck },
  { href: "/guide", label: "Anleitung", icon: BookOpen },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.09] bg-[#08080a]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#ff4c86]/35 bg-[#0e0e10] p-1 transition group-hover:border-[#ff4c86]">
            {/* Unmodified original LaLuBa.ink vector logo */}
            <img
              src="/logo.svg"
              alt="LaLuBa.ink — Tattoo's by Laura"
              className="h-full w-full object-contain"
            />
          </div>
          <div className="leading-tight">
            <div className="font-editorial text-base font-semibold tracking-tight text-[#f2f0f1]">
              LaLuBa<span className="text-[#ff4c86]">.ink</span>
            </div>
            <div className="text-[10px] font-semibold tracking-[0.18em] text-[#9a9598] uppercase">
              Wallet Stempelkarte
            </div>
          </div>
        </Link>

        <nav
          aria-label="Hauptnavigation"
          className="flex items-center gap-1 overflow-x-auto"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded px-3 py-1.5 text-xs font-semibold tracking-wider uppercase transition ${
                  active
                    ? "bg-[#ff4c86] text-[#08080a]"
                    : "text-[#e5e1e4]/80 hover:bg-[#131315] hover:text-[#eab8c9]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
                <span className="sm:hidden">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
