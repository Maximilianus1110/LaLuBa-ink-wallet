import React from "react";
import { Download, Palette, Sparkles } from "lucide-react";
import { BRAND_CONFIG, DESIGN_TOKENS } from "@/config/brand";

const SWATCHES = [
  { name: "Dunkelanthrazit (Wallet Card)", hex: "#0e0e10", role: "hexBackgroundColor & Card Surface" },
  { name: "Noir Jet Canvas", hex: "#08080a", role: "Base Layer & Dark Borders" },
  { name: "Neon-Pink Primary", hex: "#ff4c86", role: "Aktive Stempel, CTAs & Fokus" },
  { name: "Blush Pink Secondary", hex: "#eab8c9", role: "Sublines, Badges & Hairlines" },
  { name: "Bone White Text", hex: "#f2f0f1", role: "High-Contrast Typografie" },
  { name: "Muted Noir Text", hex: "#9a9598", role: "Labels & Metadaten" },
];

export default function DesignPage() {
  const states = [0, 1, 2, 3, 4, 5];

  return (
    <div className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6 lg:py-12">
      {/* Header */}
      <section className="pink-noir-card rounded-2xl p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#ff4c86]/35 bg-[#16161c] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#eab8c9] uppercase">
          <Palette className="h-3.5 w-3.5 text-[#ff4c86]" />
          <span>Design System · High-Contrast Pink Noir</span>
        </div>

        <h1 className="font-editorial mt-4 text-3xl font-semibold text-[#f2f0f1] sm:text-4xl">
          Stempelkarten-Designs &amp; Wallet-Assets
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#9a9598]">
          Alle Karten-Grafiken basieren auf der Design-Spezifikation von{" "}
          <strong className="text-[#f2f0f1]">{BRAND_CONFIG.brandName}</strong>{" "}
          (<em>High-Contrast Pink Noir</em>: Dunkelanthrazit{" "}
          <code>{DESIGN_TOKENS.surfaceCharcoal}</code> mit Neon-Pink{" "}
          <code>{DESIGN_TOKENS.neonPink}</code>, Blush{" "}
          <code>{DESIGN_TOKENS.blushPink}</code>, Bodoni Moda &amp; Plus
          Jakarta Sans). Das Original-Logo wird überall{" "}
          <strong className="text-[#eab8c9]">100 % unverändert</strong>{" "}
          eingebettet.
        </p>
      </section>

      {/* Brand Colors & Unmodified Logo */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="pink-noir-card rounded-2xl p-6 lg:col-span-5">
          <h2 className="font-editorial text-xl font-semibold text-[#f2f0f1]">
            Unverändertes Original-Logo &amp; Program-Icon
          </h2>
          <p className="mt-1 text-xs text-[#9a9598]">
            Google Wallet <code>programLogo</code> (660×660 px PNG) mit
            exakt übernommener Vektor-Geometrie aus{" "}
            <code>public/logo.svg</code>.
          </p>

          <div className="mt-5 flex flex-col items-center gap-4 rounded-xl border border-white/10 bg-[#08080a] p-6">
            <img
              src="/wallet/program-logo.png"
              alt="LaLuBa.ink Google Wallet Program Logo (660x660)"
              className="h-44 w-44 rounded-full border border-[#ff4c86]/40 object-cover shadow-[0_0_32px_rgba(255,76,134,0.2)]"
            />
            <div className="flex flex-wrap justify-center gap-2">
              <a
                href="/wallet/program-logo.png"
                download="laluba-program-logo-660x660.png"
                className="inline-flex items-center gap-1.5 rounded bg-[#ff4c86] px-3.5 py-1.5 text-xs font-bold tracking-wider text-[#08080a] uppercase hover:bg-[#eab8c9]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>PNG (660×660)</span>
              </a>
              <a
                href="/wallet/program-logo.svg"
                download="laluba-program-logo.svg"
                className="inline-flex items-center gap-1.5 rounded border border-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#e5e1e4] uppercase hover:border-[#ff4c86]"
              >
                <Download className="h-3.5 w-3.5" />
                <span>SVG</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pink-noir-card rounded-2xl p-6 lg:col-span-7">
          <h2 className="font-editorial text-xl font-semibold text-[#f2f0f1]">
            Farbpalette &amp; Typografie
          </h2>
          <p className="mt-1 text-xs text-[#9a9598]">
            Exakte Tokens aus <code>LaLuBa-ink/design/Design.md</code> &amp;{" "}
            <code>globals.css</code>.
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {SWATCHES.map((s) => (
              <div
                key={s.hex}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#08080a] p-3"
              >
                <div
                  className="h-11 w-11 shrink-0 rounded-lg border border-white/15"
                  style={{ backgroundColor: s.hex }}
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-[#f2f0f1]">
                    {s.name}
                  </div>
                  <div className="font-mono text-[11px] text-[#ff4c86]">
                    {s.hex}
                  </div>
                  <div className="truncate text-[11px] text-[#9a9598]">
                    {s.role}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-white/10 bg-[#08080a] p-4">
              <div className="text-[10px] font-semibold tracking-widest text-[#ff4c86] uppercase">
                Display Font
              </div>
              <div className="font-editorial mt-1 text-2xl font-semibold text-[#f2f0f1]">
                Bodoni Moda
              </div>
              <div className="text-xs text-[#9a9598]">
                High-Contrast Editorial Serif für Headlines &amp; Kartentitel
              </div>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#08080a] p-4">
              <div className="text-[10px] font-semibold tracking-widest text-[#eab8c9] uppercase">
                Body &amp; UI Font
              </div>
              <div className="mt-1 text-2xl font-semibold text-[#f2f0f1]">
                Plus Jakarta Sans
              </div>
              <div className="text-xs text-[#9a9598]">
                Klare geometrische Lesbarkeit für Stempel-Infos &amp; Labels
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* All 6 Google Wallet Hero Banners */}
      <section className="pink-noir-card rounded-2xl p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#f2f0f1]">
              Alle 6 Stempel-Stufen (Google Wallet Hero-Banners · 1032×336 px)
            </h2>
            <p className="mt-1 text-xs text-[#9a9598]">
              Jede Stufe wird automatisch als hochauflösendes PNG über{" "}
              <code>npm run generate:assets</code> aus{" "}
              <code>scripts/generate-wallet-assets.ts</code> gerendert und je
              nach Stempelstand im Google Wallet Pass verknüpft.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff4c86]/40 bg-[#16161c] px-3 py-1 text-[11px] font-semibold text-[#ffd9df]">
            <Sparkles className="h-3.5 w-3.5 text-[#ff4c86]" />
            0/5 bis 5/5 Stempel
          </span>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {states.map((stamps) => (
            <div
              key={stamps}
              className="overflow-hidden rounded-xl border border-white/10 bg-[#08080a]"
            >
              <img
                src={`/wallet/hero-${stamps}.png`}
                alt={`LaLuBa.ink Stempelkarte ${stamps} von 5`}
                className="w-full object-cover"
              />
              <div className="flex items-center justify-between gap-3 border-t border-white/[0.08] px-4 py-3">
                <div>
                  <div className="text-xs font-semibold text-[#f2f0f1]">
                    Stufe {stamps} / 5{" "}
                    {stamps === 5 && (
                      <span className="ml-1.5 rounded-full bg-[#ff4c86] px-2 py-0.5 text-[10px] font-bold text-[#08080a]">
                        REWARD AKTIV
                      </span>
                    )}
                  </div>
                  <div className="font-mono text-[11px] text-[#9a9598]">
                    /wallet/hero-{stamps}.png · 1032×336
                  </div>
                </div>
                <div className="flex gap-2">
                  <a
                    href={`/wallet/hero-${stamps}.png`}
                    download={`laluba-hero-${stamps}.png`}
                    className="inline-flex items-center gap-1 rounded border border-[#eab8c9]/35 px-2.5 py-1 text-[11px] font-semibold text-[#eab8c9] hover:border-[#ff4c86]"
                  >
                    <Download className="h-3 w-3" />
                    PNG
                  </a>
                  <a
                    href={`/wallet/hero-${stamps}.svg`}
                    download={`laluba-hero-${stamps}.svg`}
                    className="inline-flex items-center gap-1 rounded border border-white/15 px-2.5 py-1 text-[11px] font-semibold text-[#9a9598] hover:border-[#ff4c86] hover:text-[#f2f0f1]"
                  >
                    <Download className="h-3 w-3" />
                    SVG
                  </a>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
