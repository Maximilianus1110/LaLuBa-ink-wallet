import { NextRequest, NextResponse } from "next/server";
import {
  createCard,
  getCardByIdOrCode,
  mutateCardStamps,
  updateCardWalletMeta,
  verifyStudioToken,
} from "@/lib/store";
import {
  createSaveToWalletUrl,
  isGoogleWalletConfigured,
  resolvePublicBaseUrl,
  syncCardToGoogleWallet,
} from "@/lib/google-wallet";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      token?: string;
      cardId?: string;
      customerName?: string;
      instagramHandle?: string;
      email?: string;
      force?: boolean;
    };

    if (!verifyStudioToken(body.token)) {
      return NextResponse.json(
        {
          error:
            "Ungültiger oder abgelaufener Studio-QR/NFC-Token. Bitte scanne den aktuellen Code am Tresen.",
        },
        { status: 403 }
      );
    }

    const baseUrl = resolvePublicBaseUrl(req.nextUrl.origin);
    let card = body.cardId ? getCardByIdOrCode(body.cardId) : null;

    if (!card) {
      const name = body.customerName?.trim();
      if (!name || name.length < 2) {
        return NextResponse.json(
          {
            error:
              "Keine Karte verknüpft. Bitte gib deinen Namen ein, um deine Stempelkarte mit dem ersten Stempel zu starten.",
            needsRegistration: true,
          },
          { status: 400 }
        );
      }

      card = createCard({
        customerName: name,
        instagramHandle: body.instagramHandle,
        email: body.email,
        initialStamps: 1,
        source: "qr_nfc",
      });
    } else {
      const stampRes = mutateCardStamps({
        cardId: card.id,
        action: "add",
        source: "qr_nfc",
        note: "Stempel via Studio QR-Code / NFC-Chip",
        force: body.force,
      });

      if (!stampRes.ok || !stampRes.card) {
        const wallet = await createSaveToWalletUrl(
          stampRes.card ?? card,
          baseUrl
        );
        return NextResponse.json(
          {
            error: stampRes.error,
            card: stampRes.card ?? card,
            cooldownRemainingSec: stampRes.cooldownRemainingSec,
            googleWalletConfigured: isGoogleWalletConfigured(),
            saveToWalletUrl: wallet.url,
          },
          { status: stampRes.cooldownRemainingSec ? 429 : 400 }
        );
      }
      card = stampRes.card;
    }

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

    return NextResponse.json({
      stamped: true,
      card,
      googleWalletConfigured: isGoogleWalletConfigured(),
      saveToWalletUrl: wallet.url,
      demoModeReason: wallet.reason ?? syncRes.error,
    });
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error
            ? err.message
            : "Fehler beim Einlösen des QR-/NFC-Stempels.",
      },
      { status: 500 }
    );
  }
}
