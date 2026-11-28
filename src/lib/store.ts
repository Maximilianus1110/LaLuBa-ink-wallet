import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { STAMP_RULES } from "@/config/brand";
import type {
  StampCard,
  StampEvent,
  StampEventSource,
  WalletStoreData,
} from "./types";

const DEFAULT_STUDIO_TOKEN =
  process.env.STUDIO_TAP_TOKEN?.trim() || "laluba-nfc-2026";

function resolveDataFilePath(): string {
  const preferredDir =
    process.env.DATA_DIR?.trim() || path.join(process.cwd(), "data");
  try {
    fs.mkdirSync(preferredDir, { recursive: true });
    fs.accessSync(preferredDir, fs.constants.W_OK);
    return path.join(preferredDir, "wallet-store.json");
  } catch {
    const fallbackDir = "/tmp/laluba-ink-wallet-data";
    fs.mkdirSync(fallbackDir, { recursive: true });
    return path.join(fallbackDir, "wallet-store.json");
  }
}

function createInitialSeedData(): WalletStoreData {
  const now = new Date();
  const hoursAgo = (h: number) =>
    new Date(now.getTime() - h * 3600 * 1000).toISOString();

  return {
    studioToken: DEFAULT_STUDIO_TOKEN,
    studioTokenUpdatedAt: now.toISOString(),
    cards: [
      {
        id: "sophie_m_demo",
        code: "LALUBA-1042",
        customerName: "Sophie M.",
        instagramHandle: "@sophie.inked",
        email: "sophie@example.de",
        stamps: 3,
        totalTattoos: 3,
        rewardsRedeemed: 0,
        createdAt: hoursAgo(720),
        updatedAt: hoursAgo(48),
        lastStampAt: hoursAgo(48),
        walletSyncStatus: "demo",
        history: [
          {
            id: "evt_seed_1",
            type: "created",
            source: "web_demo",
            delta: 0,
            stampsAfter: 0,
            note: "Digitale Stempelkarte erstellt",
            timestamp: hoursAgo(720),
          },
          {
            id: "evt_seed_2",
            type: "stamp_added",
            source: "qr_nfc",
            delta: 3,
            stampsAfter: 3,
            note: "3 Tattoo-Termine (Fine-Line & Script)",
            timestamp: hoursAgo(48),
          },
        ],
      },
      {
        id: "max_k_demo",
        code: "LALUBA-2088",
        customerName: "Max K.",
        instagramHandle: "@max.furth",
        stamps: 5,
        totalTattoos: 5,
        rewardsRedeemed: 0,
        createdAt: hoursAgo(1200),
        updatedAt: hoursAgo(12),
        lastStampAt: hoursAgo(12),
        walletSyncStatus: "demo",
        history: [
          {
            id: "evt_seed_3",
            type: "stamp_added",
            source: "qr_nfc",
            delta: 5,
            stampsAfter: 5,
            note: "5/5 Stempel gesammelt — Belohnung bereit!",
            timestamp: hoursAgo(12),
          },
        ],
      },
      {
        id: "lina_r_demo",
        code: "LALUBA-3194",
        customerName: "Lina R.",
        instagramHandle: "@lina.nbg",
        stamps: 1,
        totalTattoos: 1,
        rewardsRedeemed: 0,
        createdAt: hoursAgo(96),
        updatedAt: hoursAgo(96),
        lastStampAt: hoursAgo(96),
        walletSyncStatus: "demo",
        history: [
          {
            id: "evt_seed_4",
            type: "stamp_added",
            source: "qr_nfc",
            delta: 1,
            stampsAfter: 1,
            note: "Erster Tattoo-Termin gestempelt",
            timestamp: hoursAgo(96),
          },
        ],
      },
    ],
  };
}

let memoryStore: WalletStoreData | null = null;

function loadStore(): WalletStoreData {
  if (memoryStore) return memoryStore;
  const filePath = resolveDataFilePath();
  if (fs.existsSync(filePath)) {
    try {
      const raw = fs.readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw) as WalletStoreData;
      if (parsed && Array.isArray(parsed.cards) && parsed.studioToken) {
        memoryStore = parsed;
        return memoryStore;
      }
    } catch {
      // Fall back to fresh seed data if corrupted
    }
  }
  memoryStore = createInitialSeedData();
  saveStore(memoryStore);
  return memoryStore;
}

function saveStore(data: WalletStoreData): void {
  memoryStore = data;
  const filePath = resolveDataFilePath();
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), "utf-8");
  fs.renameSync(tmpPath, filePath);
}

function generateCardCode(existingCodes: Set<string>): string {
  for (let i = 0; i < 20; i++) {
    const num = crypto.randomInt(1000, 9999);
    const candidate = `LALUBA-${num}`;
    if (!existingCodes.has(candidate)) return candidate;
  }
  return `LALUBA-${Date.now().toString().slice(-4)}`;
}

function slugifyId(name: string): string {
  const clean = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 18);
  const rand = crypto.randomBytes(3).toString("hex");
  return `${clean || "guest"}_${rand}`;
}

export function getStudioToken(): { token: string; updatedAt: string } {
  const store = loadStore();
  return {
    token: store.studioToken,
    updatedAt: store.studioTokenUpdatedAt,
  };
}

export function rotateStudioToken(): { token: string; updatedAt: string } {
  const store = loadStore();
  const next = `laluba-${crypto.randomBytes(4).toString("hex")}`;
  store.studioToken = next;
  store.studioTokenUpdatedAt = new Date().toISOString();
  saveStore(store);
  return { token: next, updatedAt: store.studioTokenUpdatedAt };
}

export function verifyStudioToken(token: string | null | undefined): boolean {
  if (!token) return false;
  const store = loadStore();
  return token.trim() === store.studioToken;
}

export function listCards(): StampCard[] {
  const store = loadStore();
  return [...store.cards].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export function getCardByIdOrCode(idOrCode: string): StampCard | null {
  const store = loadStore();
  const needle = idOrCode.trim().toLowerCase();
  return (
    store.cards.find(
      (c) =>
        c.id.toLowerCase() === needle || c.code.toLowerCase() === needle
    ) ?? null
  );
}

export function createCard(input: {
  customerName: string;
  instagramHandle?: string;
  email?: string;
  initialStamps?: number;
  source?: StampEventSource;
}): StampCard {
  const store = loadStore();
  const existingCodes = new Set(store.cards.map((c) => c.code));
  const now = new Date().toISOString();
  const stamps = Math.max(
    0,
    Math.min(STAMP_RULES.maxStamps, Math.floor(input.initialStamps ?? 0))
  );

  const history: StampEvent[] = [
    {
      id: `evt_${crypto.randomBytes(4).toString("hex")}`,
      type: "created",
      source: input.source ?? "web_demo",
      delta: stamps,
      stampsAfter: stamps,
      note:
        stamps > 0
          ? `Karte erstellt mit ${stamps} Start-Stempel(n)`
          : "Digitale Stempelkarte erstellt",
      timestamp: now,
    },
  ];

  const card: StampCard = {
    id: slugifyId(input.customerName),
    code: generateCardCode(existingCodes),
    customerName: input.customerName.trim(),
    instagramHandle: input.instagramHandle?.trim() || undefined,
    email: input.email?.trim() || undefined,
    stamps,
    totalTattoos: stamps,
    rewardsRedeemed: 0,
    createdAt: now,
    updatedAt: now,
    lastStampAt: stamps > 0 ? now : undefined,
    walletSyncStatus: "demo",
    history,
  };

  store.cards.unshift(card);
  saveStore(store);
  return card;
}

export function updateCardWalletMeta(
  cardId: string,
  meta: {
    walletSyncStatus: StampCard["walletSyncStatus"];
    walletObjectId?: string;
    walletLastError?: string;
  }
): StampCard | null {
  const store = loadStore();
  const card = store.cards.find((c) => c.id === cardId);
  if (!card) return null;
  card.walletSyncStatus = meta.walletSyncStatus;
  if (meta.walletObjectId) card.walletObjectId = meta.walletObjectId;
  card.walletLastError = meta.walletLastError;
  saveStore(store);
  return card;
}

export function mutateCardStamps(input: {
  cardId: string;
  action: "add" | "remove" | "redeem";
  source: StampEventSource;
  note?: string;
  force?: boolean;
}): {
  ok: boolean;
  card?: StampCard;
  error?: string;
  cooldownRemainingSec?: number;
} {
  const store = loadStore();
  const card = store.cards.find(
    (c) =>
      c.id.toLowerCase() === input.cardId.trim().toLowerCase() ||
      c.code.toLowerCase() === input.cardId.trim().toLowerCase()
  );
  if (!card) {
    return { ok: false, error: "Stempelkarte wurde nicht gefunden." };
  }

  const now = new Date();
  const nowIso = now.toISOString();

  if (input.action === "add") {
    if (
      input.source === "qr_nfc" &&
      !input.force &&
      card.lastStampAt
    ) {
      const elapsedSec = Math.floor(
        (now.getTime() - new Date(card.lastStampAt).getTime()) / 1000
      );
      if (elapsedSec < STAMP_RULES.tapCooldownSeconds) {
        return {
          ok: false,
          card,
          cooldownRemainingSec: STAMP_RULES.tapCooldownSeconds - elapsedSec,
          error: `Gerade erst gestempelt! Doppel-Tap-Schutz aktiv (${
            STAMP_RULES.tapCooldownSeconds - elapsedSec
          }s).`,
        };
      }
    }

    if (card.stamps >= STAMP_RULES.maxStamps) {
      return {
        ok: false,
        card,
        error:
          "Stempelkarte ist bereits voll (5/5)! Bitte zuerst die Belohnung im Studio einlösen.",
      };
    }

    card.stamps += 1;
    card.totalTattoos += 1;
    card.lastStampAt = nowIso;
    card.updatedAt = nowIso;
    card.history.unshift({
      id: `evt_${crypto.randomBytes(4).toString("hex")}`,
      type: "stamp_added",
      source: input.source,
      delta: 1,
      stampsAfter: card.stamps,
      note:
        input.note?.trim() ||
        (card.stamps === STAMP_RULES.maxStamps
          ? "5. Stempel erhalten — Belohnung freigeschaltet!"
          : `Stempel ${card.stamps}/${STAMP_RULES.maxStamps} gesammelt`),
      timestamp: nowIso,
    });
  } else if (input.action === "remove") {
    if (card.stamps <= 0) {
      return { ok: false, card, error: "Stempelstand ist bereits bei 0." };
    }
    card.stamps -= 1;
    card.totalTattoos = Math.max(0, card.totalTattoos - 1);
    card.updatedAt = nowIso;
    card.history.unshift({
      id: `evt_${crypto.randomBytes(4).toString("hex")}`,
      type: "stamp_removed",
      source: input.source,
      delta: -1,
      stampsAfter: card.stamps,
      note: input.note?.trim() || "Stempel durch Studio korrigiert",
      timestamp: nowIso,
    });
  } else if (input.action === "redeem") {
    if (card.stamps < STAMP_RULES.maxStamps) {
      return {
        ok: false,
        card,
        error: `Für die Einlösung werden ${STAMP_RULES.maxStamps} Stempel benötigt (aktuell ${card.stamps}/${STAMP_RULES.maxStamps}).`,
      };
    }
    card.stamps = 0;
    card.rewardsRedeemed += 1;
    card.updatedAt = nowIso;
    card.history.unshift({
      id: `evt_${crypto.randomBytes(4).toString("hex")}`,
      type: "reward_redeemed",
      source: input.source,
      delta: -STAMP_RULES.maxStamps,
      stampsAfter: 0,
      note:
        input.note?.trim() ||
        `Belohnung eingelöst (${STAMP_RULES.rewardTitle}) — neue Runde gestartet!`,
      timestamp: nowIso,
    });
  }

  saveStore(store);
  return { ok: true, card };
}
