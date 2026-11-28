"use client";

import React, { useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  MoreVertical,
  Sparkles,
  Smartphone,
  X,
} from "lucide-react";
import { BRAND_CONFIG, STAMP_RULES } from "@/config/brand";
import type { StampCard } from "@/lib/types";
import { QrCodeCanvas } from "./QrCodeCanvas";

interface AndroidWalletPreviewProps {
  card: StampCard;
  saveToWalletUrl: string | null;
  googleWalletConfigured: boolean;
  demoModeReason?: string;
  baseUrl?: string;
}

export function AndroidWalletPreview({
  card,
  saveToWalletUrl,
  googleWalletConfigured,
  demoModeReason,
  baseUrl = "https://laluba-wallet.example",
}: AndroidWalletPreviewProps) {
  const [showJsonModal, setShowJsonModal] = useState(false);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  const clampedStamps = Math.max(0, Math.min(STAMP_RULES.maxStamps, card.stamps));
  const isRewardReady = clampedStamps >= STAMP_RULES.maxStamps;
  const remaining = STAMP_RULES.maxStamps - clampedStamps;
  const barcodeValue = `${baseUrl}/tap?card=${encodeURIComponent(card.id)}`;

  const openDemoSheet = () => {
    setShowJsonModal(true);
    dialogRef.current?.showModal();
  };

  const closeDemoSheet = () => {
    dialogRef.current?.close();
    setShowJsonModal(false);
  };

  return (
    <div className="flex flex-col items-center">
      {/* Realistic Android Phone Shell */}
      <div className="w-full max-w-[360px] rounded-[2.2rem] border border-white/15 bg-[#050506] p-3 shadow-[0_24px_60px_-12px_rgba(255,76,134,0.22)]">
        {/* Android Status & Google Wallet Header */}
        <div className="mb-2 flex items-center justify-between px-3 pt-1 text-[11px] text-[#9a9598]">
          <span className="font-semibold text-[#e5e1e4]">14:20</span>
          <div className="h-3 w-3 rounded-full bg-[#1a1a1e] ring-1 ring-white/10" />
          <span className="flex items-center gap-1 text-[10px] tracking-wider uppercase">
            <Smartphone className="h-3 w-3 text-[#ff4c86]" />
            Android Wallet
          </span>
        </div>

        <div className="mb-3 flex items-center justify-between px-2 text-[#e5e1e4]">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#131315]">
            <ArrowLeft className="h-4 w-4 text-[#9a9598]" />
          </span>
          <span className="text-xs font-semibold tracking-wide text-[#e5e1e4]">
            Google Wallet
          </span>
          <button
            type="button"
            onClick={openDemoSheet}
            title="Pass-Details & API-Payload ansehen"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#131315] transition hover:bg-[#1a1a1e]"
          >
            <MoreVertical className="h-4 w-4 text-[#9a9598]" />
          </button>
        </div>

        {/* Google Wallet Loyalty Card (hexBackgroundColor: #0e0e10) */}
        <div className="overflow-hidden rounded-3xl border border-[#ff4c86]/35 bg-[#0e0e10] text-[#f2f0f1] shadow-inner">
          {/* Top Issuer Row */}
          <div className="flex items-center gap-3 px-4 pt-4 pb-3">
            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[#ff4c86]/40 bg-[#0e0e10]">
              <img
                src="/wallet/program-logo.png"
                alt="LaLuBa.ink Logo"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-medium text-[#eab8c9]">
                {BRAND_CONFIG.brandName}
              </div>
              <div className="font-editorial truncate text-base font-semibold text-[#f2f0f1]">
                {BRAND_CONFIG.brandName} Stempelkarte
              </div>
            </div>
            {isRewardReady && (
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#ff4c86] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#08080a] uppercase">
                <Sparkles className="h-3 w-3" />
                5/5
              </span>
            )}
          </div>

          <div className="mx-4 h-px bg-white/[0.08]" />

          {/* Customer Name & Code */}
          <div className="px-4 pt-3">
            <div className="text-[10px] font-semibold tracking-[0.14em] text-[#9a9598] uppercase">
              Kund:in
            </div>
            <div className="mt-0.5 flex items-baseline justify-between gap-2">
              <span className="font-editorial text-lg font-semibold text-[#f2f0f1]">
                {card.customerName}
              </span>
              <span className="font-mono text-[11px] text-[#eab8c9]">
                {card.code}
              </span>
            </div>
          </div>

          {/* Loyalty Points & Reward (Google Wallet Two-Column Layout) */}
          <div className="grid grid-cols-2 gap-3 px-4 pt-3 pb-3">
            <div>
              <div className="text-[10px] font-semibold tracking-[0.12em] text-[#9a9598] uppercase">
                Stempel
              </div>
              <div className="mt-0.5 text-lg font-bold text-[#ff4c86]">
                {clampedStamps} / {STAMP_RULES.maxStamps}
              </div>
            </div>
            <div className="text-right">
              <div className="text-[10px] font-semibold tracking-[0.12em] text-[#9a9598] uppercase">
                Belohnung
              </div>
              <div
                className={`mt-0.5 text-xs font-bold ${
                  isRewardReady ? "text-[#ff4c86]" : "text-[#f2f0f1]"
                }`}
              >
                {isRewardReady ? "JETZT EINLÖSBAR ✦" : STAMP_RULES.rewardShort}
              </div>
            </div>
          </div>

          {/* QR Barcode Area (Google Wallet Standard White Backing) */}
          <div className="mx-4 mb-3 flex flex-col items-center rounded-2xl bg-[#f2f0f1] px-3 py-3 text-[#08080a]">
            <QrCodeCanvas
              value={barcodeValue}
              size={128}
              darkColor="#08080a"
              lightColor="#f2f0f1"
              alt={`QR-Code für ${card.code}`}
            />
            <span className="mt-1.5 font-mono text-[11px] font-bold tracking-widest text-[#08080a]">
              {card.code}
            </span>
          </div>

          {/* Official Google Wallet Hero Image (1032x336 rendered PNG) */}
          <div className="border-t border-white/[0.08] bg-[#08080a]">
            <img
              src={`/wallet/hero-${clampedStamps}.png`}
              alt={`Stempelstand ${clampedStamps} von 5`}
              className="w-full object-cover"
            />
          </div>
        </div>

        {/* Status Note inside Phone */}
        <div className="mt-3 px-2 text-center text-[11px] text-[#9a9598]">
          {isRewardReady ? (
            <span className="font-semibold text-[#eab8c9]">
              ✦ 5/5 Stempel voll! Bei Laura einlösen für 20 % Rabatt oder Gratis Mini-Wannado.
            </span>
          ) : (
            <span>
              Noch <strong className="text-[#f2f0f1]">{remaining}</strong>{" "}
              Tattoo-Termin{remaining === 1 ? "" : "e"} bis zur Belohnung.
            </span>
          )}
        </div>
      </div>

      {/* Add to Google Wallet Action */}
      <div className="mt-5 flex w-full max-w-[360px] flex-col gap-2.5">
        {googleWalletConfigured && saveToWalletUrl ? (
          <a
            href={saveToWalletUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[#ff4c86] px-6 py-3 text-xs font-bold tracking-[0.12em] text-[#08080a] uppercase shadow-[0_8px_24px_-4px_rgba(255,76,134,0.45)] transition hover:bg-[#eab8c9]"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>Zu Google Wallet hinzufügen</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : (
          <button
            type="button"
            onClick={openDemoSheet}
            className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[#ff4c86] px-6 py-3 text-xs font-bold tracking-[0.12em] text-[#08080a] uppercase shadow-[0_8px_24px_-4px_rgba(255,76,134,0.45)] transition hover:bg-[#eab8c9]"
          >
            <Smartphone className="h-4 w-4" />
            <span>Zu Google Wallet hinzufügen (Demo)</span>
          </button>
        )}

        <button
          type="button"
          onClick={openDemoSheet}
          className="inline-flex items-center justify-center gap-1.5 rounded border border-[#eab8c9]/35 bg-[#0e0e10] px-4 py-2 text-[11px] font-semibold tracking-wider text-[#eab8c9] uppercase transition hover:border-[#ff4c86] hover:bg-[#ff4c86]/10"
        >
          Google Wallet Pass-Daten &amp; Live-Setup ansehen
        </button>
      </div>

      {/* Pass Details & Demo-Mode Explanation Modal */}
      <dialog
        ref={dialogRef}
        onClick={(e) => {
          if (e.target === dialogRef.current) closeDemoSheet();
        }}
      >
        {showJsonModal && (
          <div className="rounded-xl border border-[#ff4c86]/40 bg-[#0e0e10] p-6 text-left shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] text-[#ff4c86] uppercase">
                  Google Wallet Loyalty API v1
                </p>
                <h3 className="font-editorial mt-1 text-xl font-semibold text-[#f2f0f1]">
                  Pass-Payload für {card.customerName}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeDemoSheet}
                aria-label="Schließen"
                className="rounded-full border border-white/15 p-1.5 text-[#9a9598] hover:border-[#ff4c86] hover:text-[#f2f0f1]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!googleWalletConfigured && (
              <div className="mt-4 rounded-lg border border-[#ff4c86]/35 bg-[#ff4c86]/10 p-3.5 text-xs leading-relaxed text-[#ffd9df]">
                <strong className="block font-semibold text-[#ff4c86]">
                  Interaktiver Demo-Modus aktiv
                </strong>
                {demoModeReason ||
                  "Es sind noch keine Google Cloud Wallet Zugangsdaten hinterlegt."}{" "}
                Trage deine kostenlose Google Wallet Demo Issuer ID + Service
                Account JSON in <code>.env.local</code> ein (Anleitung unter{" "}
                <a href="/guide" className="underline text-[#eab8c9]">
                  /guide
                </a>
                ), damit der Button einen echten signierten{" "}
                <code>pay.google.com/gp/v/save/...</code> Link öffnet.
              </div>
            )}

            <div className="mt-4 overflow-x-auto rounded-lg border border-white/10 bg-[#050506] p-3.5 font-mono text-[11px] leading-relaxed text-[#eab8c9]">
              <pre>
                {JSON.stringify(
                  {
                    classId: "<ISSUER_ID>.laluba_ink_stamp_card_v1",
                    objectId: `<ISSUER_ID>.laluba_card_${card.id}`,
                    hexBackgroundColor: "#0e0e10",
                    accountName: card.customerName,
                    accountId: card.code,
                    loyaltyPoints: {
                      label: "Stempel",
                      balance: `${clampedStamps} / ${STAMP_RULES.maxStamps}`,
                    },
                    secondaryLoyaltyPoints: {
                      label: "Belohnung",
                      balance: isRewardReady
                        ? "EINLÖSBAR ✦"
                        : STAMP_RULES.rewardShort,
                    },
                    heroImage: `/wallet/hero-${clampedStamps}.png`,
                    programLogo: "/wallet/program-logo.png",
                    barcode: {
                      type: "QR_CODE",
                      value: barcodeValue,
                    },
                  },
                  null,
                  2
                )}
              </pre>
            </div>

            <div className="mt-4 flex justify-end gap-2">
              <a
                href="/guide"
                className="rounded border border-[#eab8c9]/40 px-4 py-2 text-xs font-semibold tracking-wider text-[#eab8c9] uppercase hover:border-[#ff4c86]"
              >
                Android Setup-Anleitung
              </a>
              <button
                type="button"
                onClick={closeDemoSheet}
                className="rounded bg-[#ff4c86] px-4 py-2 text-xs font-bold tracking-wider text-[#08080a] uppercase hover:bg-[#eab8c9]"
              >
                Schließen
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
