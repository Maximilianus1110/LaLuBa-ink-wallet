"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Check,
  Copy,
  KeyRound,
  Minus,
  Nfc,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { STAMP_RULES } from "@/config/brand";
import type { StampCard } from "@/lib/types";
import { QrCodeCanvas } from "@/components/QrCodeCanvas";

const STORAGE_PIN_KEY = "laluba_studio_pin";

export default function StudioPage() {
  const [pinInput, setPinInput] = useState("");
  const [authorizedPin, setAuthorizedPin] = useState<string | null>(null);
  const [tapUrl, setTapUrl] = useState("");
  const [studioToken, setStudioToken] = useState("");
  const [cards, setCards] = useState<StampCard[]>([]);
  const [search, setSearch] = useState("");
  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [busyCardId, setBusyCardId] = useState<string | null>(null);

  const loadStudioData = useCallback(async (pin: string) => {
    setErrorMsg(null);
    const [cfgRes, cardsRes] = await Promise.all([
      fetch("/api/studio/config", { headers: { "x-studio-pin": pin } }),
      fetch("/api/cards", { headers: { "x-studio-pin": pin } }),
    ]);

    if (!cfgRes.ok) {
      setAuthorizedPin(null);
      localStorage.removeItem(STORAGE_PIN_KEY);
      setErrorMsg("Ungültige Studio-PIN. (Demo-PIN: 4490)");
      return false;
    }

    const cfg = (await cfgRes.json()) as {
      tapUrl: string;
      studioToken: string;
    };
    setTapUrl(cfg.tapUrl);
    setStudioToken(cfg.studioToken);
    setAuthorizedPin(pin);
    localStorage.setItem(STORAGE_PIN_KEY, pin);

    if (cardsRes.ok) {
      const cData = (await cardsRes.json()) as { cards: StampCard[] };
      setCards(cData.cards);
    }
    return true;
  }, []);

  useEffect(() => {
    const saved =
      typeof window !== "undefined"
        ? localStorage.getItem(STORAGE_PIN_KEY)
        : null;
    if (saved) {
      loadStudioData(saved);
    }
  }, [loadStudioData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    await loadStudioData(pinInput.trim());
  };

  const handleRotateToken = async () => {
    if (!authorizedPin) return;
    const res = await fetch("/api/studio/config", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-studio-pin": authorizedPin,
      },
      body: JSON.stringify({ action: "rotate_token" }),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        tapUrl: string;
        studioToken: string;
      };
      setTapUrl(data.tapUrl);
      setStudioToken(data.studioToken);
      setStatusMsg(
        "Neuer Studio QR-/NFC-Token generiert! Bitte NFC-Chip ggf. mit der neuen URL überschreiben."
      );
    }
  };

  const handleCopyTapUrl = async () => {
    if (!tapUrl) return;
    await navigator.clipboard.writeText(tapUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCardAction = async (
    cardId: string,
    action: "add" | "remove" | "redeem"
  ) => {
    if (!authorizedPin) return;
    setBusyCardId(cardId);
    setStatusMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/cards/${encodeURIComponent(cardId)}/stamp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-studio-pin": authorizedPin,
        },
        body: JSON.stringify({ action, force: true }),
      });
      const data = (await res.json()) as { card?: StampCard; error?: string };
      if (!res.ok || !data.card) {
        setErrorMsg(data.error || "Aktion fehlgeschlagen.");
        return;
      }
      setCards((prev) =>
        prev.map((c) => (c.id === data.card!.id ? data.card! : c))
      );
      setStatusMsg(
        `${data.card.customerName}: Stand aktualisiert auf ${data.card.stamps}/${STAMP_RULES.maxStamps}.`
      );
    } finally {
      setBusyCardId(null);
    }
  };

  if (!authorizedPin) {
    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <div className="pink-noir-elevated rounded-2xl p-6 sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#ff4c86]/40 bg-[#16161c] px-3 py-1 text-[11px] font-semibold tracking-wider text-[#eab8c9] uppercase">
            <ShieldCheck className="h-3.5 w-3.5 text-[#ff4c86]" />
            <span>Studio Tresen &amp; Admin</span>
          </div>
          <h1 className="font-editorial mt-4 text-2xl font-semibold text-[#f2f0f1]">
            Lauras Studio-Bereich
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#9a9598]">
            Geschützt per <code>STUDIO_PIN</code>. Für die Demo lautet die
            Standard-PIN <strong className="font-mono text-[#ff4c86]">4490</strong>.
          </p>

          <form onSubmit={handleLogin} className="mt-5 space-y-3">
            <div className="relative">
              <KeyRound className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#9a9598]" />
              <input
                type="password"
                placeholder="Studio-PIN eingeben (Demo: 4490)"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full rounded border border-white/15 bg-[#08080a] py-2 pr-3 pl-9 text-sm text-[#f2f0f1] focus:border-[#ff4c86] focus:outline-none"
              />
            </div>

            {errorMsg && (
              <p className="text-xs text-red-300">{errorMsg}</p>
            )}

            <button
              type="submit"
              className="w-full rounded bg-[#ff4c86] py-2.5 text-xs font-bold tracking-[0.14em] text-[#08080a] uppercase transition hover:bg-[#eab8c9]"
            >
              Entsperren
            </button>
          </form>
        </div>
      </div>
    );
  }

  const filtered = cards.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.customerName.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      (c.instagramHandle?.toLowerCase().includes(q) ?? false)
    );
  });

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-semibold text-[#f2f0f1]">
            Studio-Tresen &amp; Kartenverwaltung
          </h1>
          <p className="mt-1 text-xs text-[#9a9598]">
            QR-Code zum Scannen, NFC-Chip-URL und direkte Stempel-Verwaltung für Laura.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            localStorage.removeItem(STORAGE_PIN_KEY);
            setAuthorizedPin(null);
          }}
          className="rounded border border-white/15 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-[#9a9598] uppercase hover:border-[#ff4c86] hover:text-[#f2f0f1]"
        >
          Sperren
        </button>
      </div>

      {/* Counter QR Code & NFC Chip URL */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="pink-noir-card flex flex-col items-center rounded-2xl p-6 text-center lg:col-span-5">
          <div className="text-[11px] font-semibold tracking-[0.16em] text-[#ff4c86] uppercase">
            Tresen-Aufsteller · QR-Code
          </div>
          <div className="mt-4 rounded-2xl bg-[#f2f0f1] p-4">
            <QrCodeCanvas
              value={tapUrl}
              size={200}
              darkColor="#08080a"
              lightColor="#f2f0f1"
              alt="LaLuBa.ink Studio Stempel QR-Code"
            />
          </div>
          <p className="mt-3 text-xs text-[#9a9598]">
            Kund:innen scannen diesen Code direkt nach dem Tattoo-Termin, um +1
            Stempel abzuholen.
          </p>
        </div>

        <div className="pink-noir-card flex flex-col justify-between rounded-2xl p-6 lg:col-span-7">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#ff4c86]/35 bg-[#16161c] px-3 py-1 text-[11px] font-semibold tracking-wider text-[#eab8c9] uppercase">
              <Nfc className="h-3.5 w-3.5 text-[#ff4c86]" />
              <span>NFC-Chip NDEF URL (NTAG213 / NTAG215)</span>
            </div>

            <h2 className="font-editorial mt-3 text-xl font-semibold text-[#f2f0f1]">
              URL für den Studio-NFC-Chip
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#9a9598]">
              Schreibe diese URL mit der App <em>NFC Tools</em> (Android) auf
              einen günstigen NTAG215-Sticker am Tresen. Sobald ein Android-Handy
              drangehalten wird, öffnet sich automatisch die Stempel-Seite.
            </p>

            <div className="mt-4 rounded-xl border border-white/10 bg-[#08080a] p-3.5">
              <div className="text-[10px] font-semibold tracking-wider text-[#9a9598] uppercase">
                Aktuelle Tap-URL (Token: {studioToken})
              </div>
              <div className="mt-1 break-all font-mono text-xs text-[#eab8c9]">
                {tapUrl}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleCopyTapUrl}
                className="inline-flex items-center gap-1.5 rounded bg-[#ff4c86] px-4 py-2 text-xs font-bold tracking-wider text-[#08080a] uppercase hover:bg-[#eab8c9]"
              >
                {copied ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copied ? "Kopiert!" : "NFC-URL kopieren"}</span>
              </button>

              <button
                type="button"
                onClick={handleRotateToken}
                className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-[#08080a] px-4 py-2 text-xs font-semibold tracking-wider text-[#e5e1e4] uppercase hover:border-[#ff4c86]"
              >
                <RefreshCw className="h-3.5 w-3.5 text-[#ff4c86]" />
                <span>Token rotieren</span>
              </button>
            </div>
          </div>

          {(statusMsg || errorMsg) && (
            <div
              className={`mt-4 rounded-lg border px-3.5 py-2.5 text-xs ${
                errorMsg
                  ? "border-red-400/40 bg-red-500/10 text-red-200"
                  : "border-[#ff4c86]/45 bg-[#ff4c86]/10 text-[#ffd9df]"
              }`}
            >
              {errorMsg || statusMsg}
            </div>
          )}
        </div>
      </section>

      {/* Customer Cards List */}
      <section className="pink-noir-card rounded-2xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-editorial text-xl font-semibold text-[#f2f0f1]">
            Aktive Stempelkarten ({filtered.length})
          </h2>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[#9a9598]" />
            <input
              type="text"
              placeholder="Name, @Insta oder Code…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded border border-white/15 bg-[#08080a] py-2 pr-3 pl-9 text-xs text-[#f2f0f1] focus:border-[#ff4c86] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {filtered.map((c) => {
            const busy = busyCardId === c.id;
            const isFull = c.stamps >= STAMP_RULES.maxStamps;
            return (
              <div
                key={c.id}
                className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-[#08080a] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-editorial text-lg font-semibold text-[#f2f0f1]">
                      {c.customerName}
                    </span>
                    <span className="font-mono text-xs text-[#eab8c9]">
                      {c.code}
                    </span>
                    {c.instagramHandle && (
                      <span className="text-xs text-[#9a9598]">
                        {c.instagramHandle}
                      </span>
                    )}
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                        c.walletSyncStatus === "synced"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : c.walletSyncStatus === "error"
                          ? "bg-red-500/15 text-red-300"
                          : "bg-[#1a1a1e] text-[#9a9598]"
                      }`}
                    >
                      Wallet: {c.walletSyncStatus}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-[#9a9598]">
                    Tattoos gesamt: {c.totalTattoos} · Eingelöste Rewards:{" "}
                    {c.rewardsRedeemed}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <div className="mr-2 rounded-full border border-[#ff4c86]/35 bg-[#131315] px-3 py-1 font-mono text-xs font-bold text-[#ff4c86]">
                    {c.stamps} / {STAMP_RULES.maxStamps}
                  </div>

                  <button
                    type="button"
                    disabled={busy || c.stamps <= 0}
                    onClick={() => handleCardAction(c.id, "remove")}
                    title="1 Stempel abziehen"
                    className="inline-flex h-9 w-9 items-center justify-center rounded border border-white/15 bg-[#131315] text-[#e5e1e4] hover:border-[#ff4c86] disabled:opacity-35"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={busy || isFull}
                    onClick={() => handleCardAction(c.id, "add")}
                    className="inline-flex h-9 items-center gap-1 rounded bg-[#ff4c86] px-3 text-xs font-bold text-[#08080a] uppercase hover:bg-[#eab8c9] disabled:opacity-35"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Stempel</span>
                  </button>

                  <button
                    type="button"
                    disabled={busy || !isFull}
                    onClick={() => handleCardAction(c.id, "redeem")}
                    className="inline-flex h-9 items-center gap-1 rounded border border-[#eab8c9]/45 bg-[#131315] px-3 text-xs font-semibold text-[#eab8c9] uppercase hover:border-[#ff4c86] disabled:opacity-35"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Einlösen</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
