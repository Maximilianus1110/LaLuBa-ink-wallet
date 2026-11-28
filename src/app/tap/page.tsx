"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Nfc,
  QrCode,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { STAMP_RULES } from "@/config/brand";
import type { StampCard } from "@/lib/types";
import { AndroidWalletPreview } from "@/components/AndroidWalletPreview";

const STORAGE_CARD_KEY = "laluba_wallet_active_card_id";

function TapPageInner() {
  const searchParams = useSearchParams();
  const tokenFromUrl = searchParams.get("t") || "";
  const cardFromUrl = searchParams.get("card") || "";

  const [studioToken, setStudioToken] = useState(tokenFromUrl);
  const [card, setCard] = useState<StampCard | null>(null);
  const [saveToWalletUrl, setSaveToWalletUrl] = useState<string | null>(null);
  const [googleWalletConfigured, setGoogleWalletConfigured] = useState(false);
  const [demoModeReason, setDemoModeReason] = useState<string | undefined>();
  const [lookupCode, setLookupCode] = useState(cardFromUrl);
  const [customerName, setCustomerName] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "ok" | "err" | "info";
    text: string;
  } | null>(null);

  const loadCard = useCallback(async (idOrCode: string) => {
    const res = await fetch(`/api/cards/${encodeURIComponent(idOrCode)}`);
    if (!res.ok) return null;
    const data = (await res.json()) as {
      card: StampCard;
      googleWalletConfigured: boolean;
      saveToWalletUrl: string | null;
      demoModeReason?: string;
    };
    setCard(data.card);
    setGoogleWalletConfigured(data.googleWalletConfigured);
    setSaveToWalletUrl(data.saveToWalletUrl);
    setDemoModeReason(data.demoModeReason);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_CARD_KEY, data.card.id);
    }
    return data.card;
  }, []);

  useEffect(() => {
    if (tokenFromUrl) setStudioToken(tokenFromUrl);
  }, [tokenFromUrl]);

  useEffect(() => {
    const savedId =
      cardFromUrl ||
      (typeof window !== "undefined"
        ? localStorage.getItem(STORAGE_CARD_KEY)
        : null);
    if (savedId) {
      loadCard(savedId);
    }
  }, [cardFromUrl, loadCard]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (!lookupCode.trim()) return;
    const found = await loadCard(lookupCode.trim());
    if (!found) {
      setMessage({
        type: "err",
        text: `Keine Karte mit ID/Code „${lookupCode.trim()}“ gefunden.`,
      });
    } else {
      setMessage({
        type: "ok",
        text: `Karte ${found.code} (${found.customerName}) verknüpft!`,
      });
    }
  };

  const handleClaimStamp = async (forceDemo = false) => {
    if (!studioToken) {
      setMessage({
        type: "err",
        text: "Kein Studio-QR/NFC-Token in der URL (?t=...). Scanne den Code im Studio oder nutze unten den Demo-Tap-Button.",
      });
      return;
    }

    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch("/api/tap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: studioToken,
          cardId: card?.id,
          customerName: !card ? customerName.trim() : undefined,
          instagramHandle: !card ? instagramHandle.trim() : undefined,
          force: forceDemo,
        }),
      });

      const data = (await res.json()) as {
        stamped?: boolean;
        card?: StampCard;
        error?: string;
        googleWalletConfigured?: boolean;
        saveToWalletUrl?: string | null;
        demoModeReason?: string;
      };

      if (data.card) {
        setCard(data.card);
        localStorage.setItem(STORAGE_CARD_KEY, data.card.id);
      }
      if (data.saveToWalletUrl !== undefined) {
        setSaveToWalletUrl(data.saveToWalletUrl ?? null);
      }
      if (data.googleWalletConfigured !== undefined) {
        setGoogleWalletConfigured(data.googleWalletConfigured);
      }
      if (data.demoModeReason) {
        setDemoModeReason(data.demoModeReason);
      }

      if (!res.ok || !data.stamped || !data.card) {
        setMessage({
          type: "err",
          text: data.error || "Stempel konnte nicht verbucht werden.",
        });
        return;
      }

      setMessage({
        type: "ok",
        text:
          data.card.stamps >= STAMP_RULES.maxStamps
            ? "✦ 5/5 Stempel komplett! Deine Belohnung ist jetzt im Studio einlösbar."
            : `✦ Stempel ${data.card.stamps}/${STAMP_RULES.maxStamps} erfolgreich gesammelt!`,
      });
    } finally {
      setLoading(false);
    }
  };

  const activateDemoToken = () => {
    setStudioToken("laluba-nfc-2026");
    setMessage({
      type: "info",
      text: "Demo-NFC/QR-Token (laluba-nfc-2026) geladen. Jetzt kannst du +1 Stempel testen!",
    });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
        <div className="space-y-6 lg:col-span-7">
          <section className="pink-noir-card rounded-2xl p-6 sm:p-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ff4c86]/40 bg-[#16161c] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#eab8c9] uppercase">
              <Nfc className="h-3.5 w-3.5 text-[#ff4c86]" />
              <span>QR-Code &amp; NFC-Chip Check-in</span>
            </div>

            <h1 className="font-editorial mt-4 text-3xl font-semibold text-[#f2f0f1]">
              Studio-Stempel abholen
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#9a9598]">
              Scanne den QR-Code am Studio-Tresen oder halte dein Android-Handy
              an den NFC-Chip. Dein Stempel wird verbucht und automatisch an
              dein Google Wallet gesendet.
            </p>

            {/* Studio Token Status */}
            <div className="mt-5 rounded-xl border border-white/10 bg-[#08080a] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs">
                  <QrCode className="h-4 w-4 text-[#ff4c86]" />
                  <span className="font-semibold text-[#f2f0f1]">
                    Studio-Session:
                  </span>
                  {studioToken ? (
                    <span className="rounded bg-[#ff4c86]/15 px-2 py-0.5 font-mono text-[11px] text-[#ffd9df]">
                      Token erkannt ({studioToken})
                    </span>
                  ) : (
                    <span className="text-[#9a9598]">
                      Kein Token in URL (?t=...)
                    </span>
                  )}
                </div>

                {!studioToken && (
                  <button
                    type="button"
                    onClick={activateDemoToken}
                    className="rounded border border-[#eab8c9]/40 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#eab8c9] uppercase hover:border-[#ff4c86]"
                  >
                    Demo-NFC-Tap laden
                  </button>
                )}
              </div>
            </div>

            {/* Active Card Action OR New Customer Registration */}
            {card ? (
              <div className="mt-6 space-y-4">
                <div className="rounded-xl border border-[#ff4c86]/35 bg-[#131315] p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-semibold tracking-wider text-[#9a9598] uppercase">
                        Verknüpfte Stempelkarte
                      </div>
                      <div className="font-editorial mt-0.5 text-xl font-semibold text-[#f2f0f1]">
                        {card.customerName}
                      </div>
                      <div className="font-mono text-xs text-[#eab8c9]">
                        {card.code} · {card.stamps} / {STAMP_RULES.maxStamps} Stempel
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setCard(null);
                        localStorage.removeItem(STORAGE_CARD_KEY);
                      }}
                      className="text-xs text-[#9a9598] underline hover:text-[#f2f0f1]"
                    >
                      Wechseln
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={loading || !studioToken || card.stamps >= STAMP_RULES.maxStamps}
                  onClick={() => handleClaimStamp(false)}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#ff4c86] px-6 py-3 text-xs font-bold tracking-[0.14em] text-[#08080a] uppercase shadow-[0_8px_24px_-4px_rgba(255,76,134,0.45)] transition hover:bg-[#eab8c9] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {loading
                      ? "Stempel wird verbucht…"
                      : card.stamps >= STAMP_RULES.maxStamps
                      ? "5/5 Stempel voll — Im Studio einlösen!"
                      : "Jetzt +1 Tattoo-Stempel abholen"}
                  </span>
                </button>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                <div className="rounded-xl border border-white/10 bg-[#08080a] p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-[#eab8c9] uppercase">
                    <UserPlus className="h-4 w-4 text-[#ff4c86]" />
                    <span>Neu hier? Karte starten &amp; 1. Stempel erhalten</span>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Dein Name *"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="rounded border border-white/15 bg-[#0e0e10] px-3 py-2 text-sm text-[#f2f0f1] placeholder:text-[#9a9598]/60 focus:border-[#ff4c86] focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Instagram @name (optional)"
                      value={instagramHandle}
                      onChange={(e) => setInstagramHandle(e.target.value)}
                      className="rounded border border-white/15 bg-[#0e0e10] px-3 py-2 text-sm text-[#f2f0f1] placeholder:text-[#9a9598]/60 focus:border-[#ff4c86] focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={loading || !studioToken || customerName.trim().length < 2}
                    onClick={() => handleClaimStamp(false)}
                    className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded bg-[#ff4c86] px-5 py-2 text-xs font-bold tracking-[0.12em] text-[#08080a] uppercase transition hover:bg-[#eab8c9] disabled:opacity-45"
                  >
                    <span>Karte anlegen &amp; 1. Stempel verbuchen</span>
                  </button>
                </div>

                <form
                  onSubmit={handleLookup}
                  className="rounded-xl border border-white/10 bg-[#08080a] p-4"
                >
                  <label
                    htmlFor="lookupCode"
                    className="block text-xs font-semibold tracking-wider text-[#9a9598] uppercase"
                  >
                    Schon eine Karte? Code eingeben (z. B. LALUBA-1042)
                  </label>
                  <div className="mt-2 flex gap-2">
                    <input
                      id="lookupCode"
                      type="text"
                      placeholder="LALUBA-1042"
                      value={lookupCode}
                      onChange={(e) => setLookupCode(e.target.value)}
                      className="flex-1 rounded border border-white/15 bg-[#0e0e10] px-3 py-2 font-mono text-sm text-[#f2f0f1] placeholder:text-[#9a9598]/60 focus:border-[#ff4c86] focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="rounded border border-[#eab8c9]/45 px-4 py-2 text-xs font-semibold tracking-wider text-[#eab8c9] uppercase hover:border-[#ff4c86]"
                    >
                      Laden
                    </button>
                  </div>
                </form>
              </div>
            )}

            {message && (
              <div
                className={`mt-5 flex items-start gap-2.5 rounded-xl border p-3.5 text-xs ${
                  message.type === "ok"
                    ? "border-[#ff4c86]/50 bg-[#ff4c86]/12 text-[#ffd9df]"
                    : message.type === "info"
                    ? "border-[#eab8c9]/40 bg-[#131315] text-[#eab8c9]"
                    : "border-red-400/40 bg-red-500/10 text-red-200"
                }`}
              >
                {message.type === "err" ? (
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-300" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#ff4c86]" />
                )}
                <span>{message.text}</span>
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-between gap-2 border-t border-white/[0.08] pt-4 text-xs text-[#9a9598]">
              <Link href="/studio" className="hover:text-[#eab8c9]">
                Studio-QR &amp; NFC-URL verwalten →
              </Link>
              <Link href="/guide" className="hover:text-[#eab8c9]">
                Wie beschreibe ich den NFC-Chip? →
              </Link>
            </div>
          </section>
        </div>

        <div className="lg:col-span-5">
          {card ? (
            <AndroidWalletPreview
              card={card}
              saveToWalletUrl={saveToWalletUrl}
              googleWalletConfigured={googleWalletConfigured}
              demoModeReason={demoModeReason}
            />
          ) : (
            <div className="pink-noir-card rounded-2xl p-8 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#ff4c86]/30 bg-[#08080a] p-2">
                <img
                  src="/logo.svg"
                  alt="LaLuBa.ink"
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="mt-4 text-sm text-[#e5e1e4]">
                Verknüpfe links deine Karte (z. B. Demo-Code{" "}
                <code className="font-mono text-[#ff4c86]">LALUBA-1042</code>)
                oder starte als neuer Gast.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function TapPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-5xl px-4 py-12 text-center text-sm text-[#9a9598]">
          Lade QR &amp; NFC Check-in…
        </div>
      }
    >
      <TapPageInner />
    </Suspense>
  );
}
