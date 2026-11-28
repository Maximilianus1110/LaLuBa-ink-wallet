import { importPKCS8, SignJWT } from "jose";
import { BRAND_CONFIG, DESIGN_TOKENS, STAMP_RULES } from "@/config/brand";
import type { StampCard } from "./types";

const WALLET_API_BASE = "https://walletobjects.googleapis.com/walletobjects/v1";
const WALLET_SCOPE = "https://www.googleapis.com/auth/wallet_object.issuer";

export interface GoogleWalletEnvConfig {
  issuerId: string;
  clientEmail: string;
  privateKey: string;
  classSuffix: string;
}

export function getGoogleWalletConfig(): GoogleWalletEnvConfig | null {
  const issuerId = process.env.GOOGLE_WALLET_ISSUER_ID?.trim() || "";
  const clientEmail = process.env.GOOGLE_WALLET_CLIENT_EMAIL?.trim() || "";
  const rawPrivateKey = process.env.GOOGLE_WALLET_PRIVATE_KEY?.trim() || "";
  const classSuffix =
    process.env.GOOGLE_WALLET_CLASS_SUFFIX?.trim() ||
    "laluba_ink_stamp_card_v1";

  if (!issuerId || !clientEmail || !rawPrivateKey) {
    return null;
  }

  const privateKey = rawPrivateKey.replace(/\\n/g, "\n");
  return { issuerId, clientEmail, privateKey, classSuffix };
}

export function isGoogleWalletConfigured(): boolean {
  return getGoogleWalletConfig() !== null;
}

export function resolvePublicBaseUrl(requestOrigin?: string): string {
  const configured = process.env.NEXT_PUBLIC_BASE_URL?.trim();
  if (configured && configured.length > 0) {
    return configured.replace(/\/+$/, "");
  }
  if (requestOrigin && requestOrigin.length > 0) {
    return requestOrigin.replace(/\/+$/, "");
  }
  return "http://localhost:3000";
}

export function getClassId(cfg: GoogleWalletEnvConfig): string {
  return `${cfg.issuerId}.${cfg.classSuffix}`;
}

export function getObjectId(cfg: GoogleWalletEnvConfig, cardId: string): string {
  const sanitized = cardId.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `${cfg.issuerId}.laluba_card_${sanitized}`;
}

export function buildLoyaltyClassPayload(
  cfg: GoogleWalletEnvConfig,
  baseUrl: string
) {
  const classId = getClassId(cfg);
  return {
    id: classId,
    issuerName: BRAND_CONFIG.brandName,
    programName: `${BRAND_CONFIG.brandName} Stempelkarte`,
    programLogo: {
      sourceUri: {
        uri: `${baseUrl}/wallet/program-logo.png`,
      },
      contentDescription: {
        defaultValue: {
          language: "de",
          value: "LaLuBa.ink Tattoo's by Laura Logo",
        },
      },
    },
    hexBackgroundColor: DESIGN_TOKENS.surfaceCharcoal,
    reviewStatus: "UNDER_REVIEW",
    countryCode: "DE",
    homepageUri: {
      uri: baseUrl,
      description: `${BRAND_CONFIG.brandName} Stempelkarte`,
    },
    locations: [
      {
        latitude: BRAND_CONFIG.coordinates.latitude,
        longitude: BRAND_CONFIG.coordinates.longitude,
      },
    ],
    localizedProgramName: {
      defaultValue: {
        language: "de",
        value: "LaLuBa.ink Stempelkarte",
      },
    },
    localizedIssuerName: {
      defaultValue: {
        language: "de",
        value: "LaLuBa.ink · Tattoo's by Laura",
      },
    },
  };
}

export function buildLoyaltyObjectPayload(
  cfg: GoogleWalletEnvConfig,
  card: StampCard,
  baseUrl: string
) {
  const clampedStamps = Math.max(0, Math.min(STAMP_RULES.maxStamps, card.stamps));
  const isRewardReady = clampedStamps >= STAMP_RULES.maxStamps;
  const remaining = STAMP_RULES.maxStamps - clampedStamps;
  const classId = getClassId(cfg);
  const objectId = getObjectId(cfg, card.id);

  return {
    id: objectId,
    classId,
    state: "ACTIVE",
    accountId: card.code,
    accountName: card.customerName,
    loyaltyPoints: {
      label: "Stempel",
      balance: {
        string: `${clampedStamps} / ${STAMP_RULES.maxStamps}`,
      },
    },
    secondaryLoyaltyPoints: {
      label: "Belohnung",
      balance: {
        string: isRewardReady ? "EINLÖSBAR ✦" : STAMP_RULES.rewardShort,
      },
    },
    heroImage: {
      sourceUri: {
        uri: `${baseUrl}/wallet/hero-${clampedStamps}.png`,
      },
      contentDescription: {
        defaultValue: {
          language: "de",
          value: `${clampedStamps} von ${STAMP_RULES.maxStamps} Stempeln gesammelt`,
        },
      },
    },
    barcode: {
      type: "QR_CODE",
      value: `${baseUrl}/tap?card=${encodeURIComponent(card.id)}`,
      alternateText: card.code,
    },
    textModulesData: [
      {
        id: "reward_status",
        header: isRewardReady ? "Belohnung freigeschaltet" : "Nächster Meilenstein",
        body: isRewardReady
          ? `5/5 Stempel voll! Zeige diese Karte bei Laura im Studio für ${STAMP_RULES.rewardTitle}.`
          : `Noch ${remaining} Tattoo-Termin${
              remaining === 1 ? "" : "e"
            } bis zu deinem Reward: ${STAMP_RULES.rewardTitle}.`,
      },
      {
        id: "studio_info",
        header: "Studio & Kontakt",
        body: `${BRAND_CONFIG.brandName} — ${BRAND_CONFIG.subtitle} (${BRAND_CONFIG.location}) · ${BRAND_CONFIG.instagramHandle}`,
      },
      {
        id: "stats",
        header: "Deine Historie",
        body: `Tattoos gesamt: ${card.totalTattoos} · Eingelöste Rewards: ${card.rewardsRedeemed}`,
      },
    ],
    linksModuleData: {
      uris: [
        {
          uri: `${baseUrl}/tap?card=${encodeURIComponent(card.id)}`,
          description: "Stempel-Status & Karte im Browser öffnen",
          id: "open_card_web",
        },
        {
          uri: BRAND_CONFIG.instagramUrl,
          description: `Instagram ${BRAND_CONFIG.instagramHandle}`,
          id: "instagram",
        },
      ],
    },
  };
}

export async function createSaveToWalletUrl(
  card: StampCard,
  baseUrl: string
): Promise<{
  url: string | null;
  objectId?: string;
  reason?: string;
}> {
  const cfg = getGoogleWalletConfig();
  if (!cfg) {
    return {
      url: null,
      reason:
        "Google Wallet API-Keys sind noch nicht in .env.local hinterlegt (Demo-Modus aktiv).",
    };
  }

  const key = await importPKCS8(cfg.privateKey, "RS256");
  const loyaltyClass = buildLoyaltyClassPayload(cfg, baseUrl);
  const loyaltyObject = buildLoyaltyObjectPayload(cfg, card, baseUrl);

  const claims = {
    iss: cfg.clientEmail,
    aud: "google",
    typ: "savetowallet",
    origins: [baseUrl],
    payload: {
      loyaltyClasses: [loyaltyClass],
      loyaltyObjects: [loyaltyObject],
    },
  };

  const token = await new SignJWT(claims)
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuedAt()
    .sign(key);

  return {
    url: `https://pay.google.com/gp/v/save/${token}`,
    objectId: loyaltyObject.id,
  };
}

async function getGoogleAccessToken(cfg: GoogleWalletEnvConfig): Promise<string> {
  const key = await importPKCS8(cfg.privateKey, "RS256");
  const now = Math.floor(Date.now() / 1000);

  const assertion = await new SignJWT({
    scope: WALLET_SCOPE,
  })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(cfg.clientEmail)
    .setSubject(cfg.clientEmail)
    .setAudience("https://oauth2.googleapis.com/token")
    .setIssuedAt(now)
    .setExpirationTime(now + 3600)
    .sign(key);

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Google OAuth Fehler (${res.status}): ${body}`);
  }

  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error("Google OAuth lieferte kein access_token zurück.");
  }
  return data.access_token;
}

async function upsertGoogleWalletResource(
  accessToken: string,
  resourcePath: "loyaltyClass" | "loyaltyObject",
  id: string,
  payload: Record<string, unknown>
): Promise<void> {
  const encodedId = encodeURIComponent(id);
  const checkRes = await fetch(`${WALLET_API_BASE}/${resourcePath}/${encodedId}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (checkRes.status === 404) {
    const createRes = await fetch(`${WALLET_API_BASE}/${resourcePath}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!createRes.ok) {
      const text = await createRes.text();
      throw new Error(
        `Google Wallet ${resourcePath} POST Fehler (${createRes.status}): ${text}`
      );
    }
    return;
  }

  if (!checkRes.ok) {
    const text = await checkRes.text();
    throw new Error(
      `Google Wallet ${resourcePath} GET Fehler (${checkRes.status}): ${text}`
    );
  }

  const updateRes = await fetch(
    `${WALLET_API_BASE}/${resourcePath}/${encodedId}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );
  if (!updateRes.ok) {
    const text = await updateRes.text();
    throw new Error(
      `Google Wallet ${resourcePath} PUT Fehler (${updateRes.status}): ${text}`
    );
  }
}

export async function syncCardToGoogleWallet(
  card: StampCard,
  baseUrl: string
): Promise<{
  status: "demo" | "synced" | "error";
  objectId?: string;
  error?: string;
}> {
  const cfg = getGoogleWalletConfig();
  if (!cfg) {
    return { status: "demo" };
  }

  try {
    const accessToken = await getGoogleAccessToken(cfg);
    const classPayload = buildLoyaltyClassPayload(cfg, baseUrl);
    const objectPayload = buildLoyaltyObjectPayload(cfg, card, baseUrl);

    await upsertGoogleWalletResource(
      accessToken,
      "loyaltyClass",
      classPayload.id,
      classPayload
    );
    await upsertGoogleWalletResource(
      accessToken,
      "loyaltyObject",
      objectPayload.id,
      objectPayload
    );

    return {
      status: "synced",
      objectId: objectPayload.id,
    };
  } catch (err) {
    return {
      status: "error",
      error: err instanceof Error ? err.message : "Unbekannter Wallet-Sync-Fehler",
    };
  }
}
