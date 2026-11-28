import { NextRequest, NextResponse } from "next/server";
import { getCardByIdOrCode } from "@/lib/store";
import {
  createSaveToWalletUrl,
  isGoogleWalletConfigured,
  resolvePublicBaseUrl,
} from "@/lib/google-wallet";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const card = getCardByIdOrCode(id);
  if (!card) {
    return NextResponse.json(
      { error: "Stempelkarte nicht gefunden." },
      { status: 404 }
    );
  }

  const baseUrl = resolvePublicBaseUrl(req.nextUrl.origin);
  const wallet = await createSaveToWalletUrl(card, baseUrl);

  return NextResponse.json({
    card: { ...card, email: undefined },
    googleWalletConfigured: isGoogleWalletConfigured(),
    saveToWalletUrl: wallet.url,
    demoModeReason: wallet.reason,
  });
}
