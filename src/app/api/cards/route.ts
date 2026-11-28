import { NextRequest, NextResponse } from "next/server";
import {
  createCard,
  getCardByIdOrCode,
  listCards,
  updateCardWalletMeta,
} from "@/lib/store";
import {
  createSaveToWalletUrl,
  isGoogleWalletConfigured,
  resolvePublicBaseUrl,
  syncCardToGoogleWallet,
} from "@/lib/google-wallet";

const EXPECTED_PIN = process.env.STUDIO_PIN?.trim() || "4490";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const codeOrId = searchParams.get("code") || searchParams.get("id");
  const pin = req.headers.get("x-studio-pin") || searchParams.get("pin");
  const baseUrl = resolvePublicBaseUrl(req.nextUrl.origin);
  const configured = isGoogleWalletConfigured();

  if (codeOrId) {
    const card = getCardByIdOrCode(codeOrId);
    if (!card) {
      return NextResponse.json(
        { error: "Stempelkarte nicht gefunden." },
        { status: 404 }
      );
    }
    const wallet = await createSaveToWalletUrl(card, baseUrl);
    return NextResponse.json({
      card: { ...card, email: pin === EXPECTED_PIN ? card.email : undefined },
      googleWalletConfigured: configured,
      saveToWalletUrl: wallet.url,
      demoModeReason: wallet.reason,
    });
  }

  const isAdmin = pin === EXPECTED_PIN;
  const cards = listCards().map((c) => ({
    ...c,
    email: isAdmin ? c.email : undefined,
  }));

  return NextResponse.json({
    cards,
    googleWalletConfigured: configured,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      customerName?: string;
      instagramHandle?: string;
      email?: string;
      initialStamps?: number;
    };

    const customerName = body.customerName?.trim();
    if (!customerName || customerName.length < 2) {
      return NextResponse.json(
        { error: "Bitte gib einen Namen (mind. 2 Zeichen) ein." },
        { status: 400 }
      );
    }

    const baseUrl = resolvePublicBaseUrl(req.nextUrl.origin);
    let card = createCard({
      customerName,
      instagramHandle: body.instagramHandle,
      email: body.email,
      initialStamps: body.initialStamps ?? 0,
      source: "web_demo",
    });

    const syncRes = await syncCardToGoogleWallet(card, baseUrl);
    if (syncRes.status !== "demo") {
      card =
        updateCardWalletMeta(card.id, {
          walletSyncStatus: syncRes.status,
          walletObjectId: syncRes.objectId,
          walletLastError: syncRes.error,
        }) ?? card;
    }

    const wallet = await createSaveToWalletUrl(card, baseUrl);

    return NextResponse.json(
      {
        card,
        googleWalletConfigured: isGoogleWalletConfigured(),
        saveToWalletUrl: wallet.url,
        demoModeReason: wallet.reason ?? syncRes.error,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Fehler beim Erstellen der Stempelkarte.",
      },
      { status: 500 }
    );
  }
}
