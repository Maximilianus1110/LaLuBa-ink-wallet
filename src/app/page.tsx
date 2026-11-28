"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Nfc,
  Plus,
  QrCode,
  RotateCcw,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { BRAND_CONFIG, STAMP_RULES } from "@/config/brand";
import type { StampCard } from "@/lib/types";
import { AndroidWalletPreview } from "@/components/AndroidWalletPreview";

const STORAGE_CARD_KEY = "laluba_wallet_active_card_id";
const DEMO_STUDIO_PIN = "4490";

export default function HomePage() {
  const [cards, setCards] = useState<StampCard[]>([]);
  const [activeCard, setActiveCard] = useState<StampCard | null>(null);
  const [saveToWalletUrl, setSaveToWalletUrl] = useState<string | null>(null);
  const [googleWalletConfigured, setGoogleWalletConfigured] = useState(false);
  const [demoModeReason, setDemoModeReason] = useState<string | undefined>();
  const [baseUrl, setBaseUrl] = useState<string>("https://laluba-wallet.example");

  const [customerName, setCustomerName] = useState("");
  const [instagramHandle, setInstagramHandle] = useState("");
  const [email, setEmail] = useState("");
  const [creating, setCreating] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const selectCard = useCallback(async (cardId: string) => {
    try {
      const res = await fetch(`/api/cards/${encodeURIComponent(cardId)}`);
      if (!res.ok) return;
      const data = (await res.json()) as {
        card: StampCard;
        googleWalletConfigured: boolean;
        saveToWalletUrl: string | null;
        demoModeReason?: string;
      };
      setActiveCard(data.card);
      setGoogleWalletConfigured(data.googleWalletConfigured);
      setSaveToWalletUrl(data.saveToWalletUrl);
      setDemoModeReason(data.demoModeReason);
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_CARD_KEY, data.card.id);
      }
    } catch {
      // Ignore network hiccup on initial load
    }
  }, []);

  const loadInitialData = useCallback(async () => {
    try {
      const [healthRes, cardsRes] = await Promise.all([
        fetch("/api/health"),
        fetch("/api/cards"),
      ]);

      if (healthRes.ok) {
        const h = (await healthRes.json()) as {
          googleWalletConfigured: boolean;
          baseUrl: string;
        };
        setGoogleWalletConfigured(h.googleWalletConfigured);
        setBaseUrl(h.baseUrl);
      }

      if (cardsRes.ok) {
        const data = (await cardsRes.json()) as {
          cards: StampCard[];
          googleWalletConfigured: boolean;
        };
        setCards(data.cards);
        setGoogleWalletConfigured(data.googleWalletConfigured);

        const savedId =
          typeof window !== "undefined"
            ? localStorage.getItem(STORAGE_CARD_KEY)
            : null;
        const target =
          data.cards.find((c) => c.id === savedId) ?? data.cards[0] ?? null;
        if (target) {
          await selectCard(target.id);
        }
      }
    } catch {
      // ignore
    }
  }, [selectCard]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  const handleCreateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (customerName.trim().length < 2) {
      setFeedback({
        type: "err",
        text: "Bitte gib mindestens 2 Zeichen für deinen Namen ein.",
      });
      return;
    }

    setCreating(true);
    try {
      const res = await fetch("/api/cards", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          instagramHandle: instagramHandle.trim() || undefined,
          email: email.trim() || undefined,
          initialStamps: 0,
        }),
      });
      const data = (await res.json()) as {
        card?: StampCard;
        error?: string;
        googleWalletConfigured?: boolean;
        saveToWalletUrl?: string | null;
        demoModeReason?: string;
      };
      if (!res.ok || !data.card) {
        setFeedback({
          type: "err",
          text: data.error || "Karte konnte nicht erstellt werden.",
        });
        return;
      }

      setActiveCard(data.card);
      setCards((prev) => [data.card!, ...prev]);
      setGoogleWalletConfigured(Boolean(data.googleWalletConfigured));
      setSaveToWalletUrl(data.saveToWalletUrl ?? null);
      setDemoModeReason(data.demoModeReason);
      localStorage.setItem(STORAGE_CARD_KEY, data.card.id);
      setCustomerName("");
      setInstagramHandle("");
      setEmail("");
      setFeedback({
        type: "ok",
        text: `Stempelkarte ${data.card.code} erstellt! Du kannst jetzt rechts deine Android Wallet Vorschau testen.`,
      });
    } finally {
      setCreating(false);
    }
  };

  const simulateStudioAction = async (action: "add" | "redeem") => {
    if (!activeCard) return;
    setSimulating(true);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/cards/${encodeURIComponent(activeCard.id)}/stamp`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action,
            pin: DEMO_STUDIO_PIN,
            force: true,
            note:
              action === "add"
                ? "Demo-Stempel (NFC / QR Simulation)"
                : "Demo-Belohnung eingelöst (20 % / Mini-Wannado)",
          }),
        }
      );
      const data = (await res.json()) as {
        card?: StampCard;
        error?: string;
        saveToWalletUrl?: string | null;
        googleWalletConfigured?: boolean;
        demoModeReason?: string;
      };
      if (!res.ok || !data.card) {
        setFeedback({
          type: "err",
          text: data.error || "Aktion nicht möglich.",
        });
        return;
      }

      setActiveCard(data.card);
      setCards((prev) =>
        prev.map((c) => (c.id === data.card!.id ? data.card! : c))
      );
      setSaveToWalletUrl(data.saveToWalletUrl ?? null);
      setGoogleWalletConfigured(Boolean(data.googleWalletConfigured));
      setDemoModeReason(data.demoModeReason);
      setFeedback({
        type: "ok",
        text:
          action === "add"
            ? `✦ Stempel ${data.card.stamps}/${STAMP_RULES.maxStamps} verbucht & Wallet-Pass aktualisiert!`
            : `✦ Belohnung eingelöst! Neue Runde gestartet (0/${STAMP_RULES.maxStamps}).`,
      });
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Brand Intro, Card Selector, Creation & Simulator */}
        <div className="space-y-6 lg:col-span-7">
          {/* Hero Intro */}
          <section className="pink-noir-card rounded-2xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#ff4c86]/35 bg-[#16161c] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#eab8c9] uppercase">
                <Sparkles className="h-3.5 w-3.5 text-[#ff4c86]" />
                {BRAND_CONFIG.location} · High-Contrast Pink Noir
              </span>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold tracking-wider uppercase ${
                  googleWalletConfigured
                    ? "border border-emerald-400/40 bg-emerald-500/10 text-emerald-300"
                    : "border border-[#eab8c9]/30 bg-[#16161c] text-[#eab8c9]"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    googleWalletConfigured ? "bg-emerald-400" : "bg-[#ff4c86]"
                  }`}
                />
                {googleWalletConfigured
                  ? "Google Wallet Live-API aktiv"
                  : "Interaktiver Android-Demo-Modus"}
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-center">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl border border-[#ff4c86]/30 bg-[#08080a] p-2">
                {/* Exact unmodified original LaLuBa.ink logo */}
                <img
                  src="/logo.svg"
                  alt="LaLuBa.ink — Tattoo's by Laura"
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h1 className="font-editorial text-3xl leading-tight font-semibold tracking-tight text-[#f2f0f1] sm:text-4xl">
                  Digitale Stempelkarte für{" "}
                  <span className="italic text-[#ff4c86]">LaLuBa.ink</span>
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-[#9a9598]">
                  {STAMP_RULES.rewardDescription}
                </p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.08] bg-[#08080a] p-3.5">
                <div className="text-[10px] font-semibold tracking-[0.14em] text-[#9a9598] uppercase">
                  Sammeln
                </div>
                <div className="mt-1 text-sm font-semibold text-[#f2f0f1]">
                  5 Stempel = 1 Reward
                </div>
                <div className="mt-0.5 text-xs text-[#9a9598]">
                  1 Stempel pro Tattoo-Termin
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#08080a] p-3.5">
                <div className="text-[10px] font-semibold tracking-[0.14em] text-[#9a9598] uppercase">
                  Belohnung
                </div>
                <div className="mt-1 text-sm font-semibold text-[#ff4c86]">
                  20 % Rabatt
                </div>
                <div className="mt-0.5 text-xs text-[#9a9598]">
                  oder Gratis Mini-Wannado
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#08080a] p-3.5">
                <div className="text-[10px] font-semibold tracking-[0.14em] text-[#9a9598] uppercase">
                  Im Studio
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-[#eab8c9]">
                  <QrCode className="h-3.5 w-3.5" />
                  <span>QR &amp; NFC-Chip</span>
                </div>
                <div className="mt-0.5 text-xs text-[#9a9598]">
                  Live-Update im Android Wallet
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Demo Controls & Card Switcher */}
          <section className="pink-noir-card rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-xl font-semibold text-[#f2f0f1]">
                  Demo-Karten &amp; Stempel-Simulator
                </h2>
                <p className="mt-0.5 text-xs text-[#9a9598]">
                  Wähle eine Beispiel-Karte oder simuliere direkt einen QR-/NFC-Stempel.
                </p>
              </div>
              <Link
                href="/guide"
                className="text-xs font-semibold tracking-wider text-[#eab8c9] uppercase underline underline-offset-4 hover:text-[#ff4c86]"
              >
                Android Test-Anleitung →
              </Link>
            </div>

            {/* Card Chips */}
            <div className="mt-4 flex flex-wrap gap-2">
              {cards.map((c) => {
                const isSelected = activeCard?.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => selectCard(c.id)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      isSelected
                        ? "border-[#ff4c86] bg-[#ff4c86]/15 text-[#ffd9df]"
                        : "border-white/10 bg-[#08080a] text-[#9a9598] hover:border-[#eab8c9]/40 hover:text-[#f2f0f1]"
                    }`}
                  >
                    <span>{c.customerName}</span>
                    <span className="rounded-full bg-[#1a1a1e] px-2 py-0.5 font-mono text-[10px] text-[#ff4c86]">
                      {c.stamps}/{STAMP_RULES.maxStamps}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Simulator Action Buttons */}
            {activeCard && (
              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={simulating || activeCard.stamps >= STAMP_RULES.maxStamps}
                  onClick={() => simulateStudioAction("add")}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded bg-[#ff4c86] px-4 py-2 text-xs font-bold tracking-wider text-[#08080a] uppercase transition hover:bg-[#eab8c9] disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <Nfc className="h-4 w-4" />
                  <span>+1 Stempel simulieren (NFC / QR)</span>
                </button>

                <button
                  type="button"
                  disabled={simulating || activeCard.stamps < STAMP_RULES.maxStamps}
                  onClick={() => simulateStudioAction("redeem")}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded border border-[#eab8c9]/45 bg-[#131315] px-4 py-2 text-xs font-semibold tracking-wider text-[#eab8c9] uppercase transition hover:border-[#ff4c86] hover:bg-[#ff4c86]/10 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>5/5 Reward einlösen &amp; Reset</span>
                </button>

                <Link
                  href="/tap?t=laluba-nfc-2026"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded border border-white/15 bg-[#08080a] px-4 py-2 text-xs font-semibold tracking-wider text-[#e5e1e4] uppercase transition hover:border-[#ff4c86]/60"
                >
                  <QrCode className="h-3.5 w-3.5 text-[#ff4c86]" />
                  <span>Kunden-Tap-Seite öffnen</span>
                </Link>
              </div>
            )}

            {feedback && (
              <div
                className={`mt-4 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-xs ${
                  feedback.type === "ok"
                    ? "border-[#ff4c86]/45 bg-[#ff4c86]/10 text-[#ffd9df]"
                    : "border-red-400/40 bg-red-500/10 text-red-200"
                }`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#ff4c86]" />
                <span>{feedback.text}</span>
              </div>
            )}

            {/* Recent Stamp History */}
            {activeCard && activeCard.history.length > 0 && (
              <div className="mt-5 border-t border-white/[0.08] pt-4">
                <div className="text-[11px] font-semibold tracking-[0.14em] text-[#9a9598] uppercase">
                  Letzte Aktivität · {activeCard.code}
                </div>
                <ul className="mt-2.5 space-y-2">
                  {activeCard.history.slice(0, 3).map((evt) => (
                    <li
                      key={evt.id}
                      className="flex items-center justify-between gap-3 rounded-lg bg-[#08080a] px-3 py-2 text-xs"
                    >
                      <span className="text-[#e5e1e4]">{evt.note}</span>
                      <span className="shrink-0 font-mono text-[10px] text-[#9a9598]">
                        Stand {evt.stampsAfter}/5
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          {/* Create Personal Stamp Card Form */}
          <section className="pink-noir-card rounded-2xl p-6">
            <div className="flex items-center gap-2.5">
              <UserPlus className="h-5 w-5 text-[#ff4c86]" />
              <h2 className="font-editorial text-xl font-semibold text-[#f2f0f1]">
                Eigene Stempelkarte erstellen
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#9a9598]">
              Erstelle direkt eine persönliche Karte mit eigenem QR-Code und
              Google-Wallet-Pass-Vorschau.
            </p>

            <form
              onSubmit={handleCreateCard}
              className="mt-4 grid gap-3 sm:grid-cols-3"
            >
              <div>
                <label
                  htmlFor="customerName"
                  className="mb-1 block text-[11px] font-semibold tracking-wider text-[#eab8c9] uppercase"
                >
                  Name *
                </label>
                <input
                  id="customerName"
                  type="text"
                  required
                  placeholder="z. B. Lea M."
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full rounded border border-white/15 bg-[#08080a] px-3 py-2 text-sm text-[#f2f0f1] placeholder:text-[#9a9598]/60 focus:border-[#ff4c86] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="instagramHandle"
                  className="mb-1 block text-[11px] font-semibold tracking-wider text-[#9a9598] uppercase"
                >
                  Instagram (optional)
                </label>
                <input
                  id="instagramHandle"
                  type="text"
                  placeholder="@dein.insta"
                  value={instagramHandle}
                  onChange={(e) => setInstagramHandle(e.target.value)}
                  className="w-full rounded border border-white/15 bg-[#08080a] px-3 py-2 text-sm text-[#f2f0f1] placeholder:text-[#9a9598]/60 focus:border-[#ff4c86] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1 block text-[11px] font-semibold tracking-wider text-[#9a9598] uppercase"
                >
                  E-Mail (optional)
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="lea@mail.de"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded border border-white/15 bg-[#08080a] px-3 py-2 text-sm text-[#f2f0f1] placeholder:text-[#9a9598]/60 focus:border-[#ff4c86] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-3 pt-1">
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded bg-[#f2f0f1] px-5 py-2 text-xs font-bold tracking-[0.12em] text-[#08080a] uppercase transition hover:bg-[#eab8c9] disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  <span>
                    {creating
                      ? "Wird erstellt…"
                      : "Stempelkarte anlegen & Vorschau laden"}
                  </span>
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* Right Column: Android Google Wallet Live Mockup */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          {activeCard ? (
            <AndroidWalletPreview
              card={activeCard}
              saveToWalletUrl={saveToWalletUrl}
              googleWalletConfigured={googleWalletConfigured}
              demoModeReason={demoModeReason}
              baseUrl={baseUrl}
            />
          ) : (
            <div className="pink-noir-card rounded-2xl p-8 text-center text-sm text-[#9a9598]">
              Lade Stempelkarten-Vorschau…
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
