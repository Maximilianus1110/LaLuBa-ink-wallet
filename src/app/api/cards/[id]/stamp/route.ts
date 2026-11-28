import { NextRequest, NextResponse } from "next/server";
import {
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

const EXPECTED_PIN = process.env.STUDIO_PIN?.trim() || "4490";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await req.json()) as {
      action?: "add" | "remove" | "redeem";
      pin?: string;
      token?: string;
      note?: string;
      force?: boolean;
    };

    const headerPin = req.headers.get("x-studio-pin");
    const suppliedPin = (body.pin ?? headerPin ?? "").trim();
    const isPinValid = suppliedPin === EXPECTED_PIN;
    const isTokenValid = verifyStudioToken(body.token);

    if (!isPinValid && !isTokenValid) {
      return NextResponse.json(
        { error: "Nicht autorisiert. Ungültige Studio-PIN oder Token." },
        { status: 401 }
      );
    }

    const action = body.action ?? "add";
    if (!["add", "remove", "redeem"].includes(action)) {
      return NextResponse.json(
        { error: "Ungültige Aktion." },
        { status: 400 }
      );
    }

    const res = mutateCardStamps({
      cardId: id,
      action,
      source: isPinValid ? "studio_admin" : "qr_nfc",
      note: body.note,
      force: body.force ?? isPinValid,
    });

    if (!res.ok || !res.card) {
      return NextResponse.json(
        {
          error: res.error || "Stempel-Aktion fehlgeschlagen.",
          card: res.card,
          cooldownRemainingSec: res.cooldownRemainingSec,
        },
        { status: res.cooldownRemainingSec ? 429 : 400 }
      );
    }

    const baseUrl = resolvePublicBaseUrl(req.nextUrl.origin);
    const syncRes = await syncCardToGoogleWallet(res.card, baseUrl);
    const updatedCard =
      syncRes.status !== "demo"
        ? updateCardWalletMeta(res.card.id, {
            walletSyncStatus: syncRes.status,
            walletObjectId: syncRes.objectId,
            walletLastError: syncRes.error,
          }) ?? res.card
        : res.card;

    const wallet = await createSaveToWalletUrl(updatedCard, baseUrl);

    return NextResponse.json({
      card: updatedCard,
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
            : "Fehler bei der Stempel-Verarbeitung.",
      },
      { status: 500 }
    );
  }
}
