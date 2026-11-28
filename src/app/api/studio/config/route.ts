import { NextRequest, NextResponse } from "next/server";
import { getStudioToken, rotateStudioToken } from "@/lib/store";
import {
  isGoogleWalletConfigured,
  resolvePublicBaseUrl,
} from "@/lib/google-wallet";

const EXPECTED_PIN = process.env.STUDIO_PIN?.trim() || "4490";

export async function GET(req: NextRequest) {
  const pin = req.headers.get("x-studio-pin") || req.nextUrl.searchParams.get("pin");
  if (pin !== EXPECTED_PIN) {
    return NextResponse.json(
      { authorized: false, error: "Ungültige Studio-PIN." },
      { status: 401 }
    );
  }

  const { token, updatedAt } = getStudioToken();
  const baseUrl = resolvePublicBaseUrl(req.nextUrl.origin);
  return NextResponse.json({
    authorized: true,
    studioToken: token,
    studioTokenUpdatedAt: updatedAt,
    tapUrl: `${baseUrl}/tap?t=${encodeURIComponent(token)}`,
    googleWalletConfigured: isGoogleWalletConfigured(),
    baseUrl,
  });
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as { pin?: string; action?: string };
  const pin = req.headers.get("x-studio-pin") || body.pin;
  if (pin !== EXPECTED_PIN) {
    return NextResponse.json(
      { authorized: false, error: "Ungültige Studio-PIN." },
      { status: 401 }
    );
  }

  if (body.action === "rotate_token") {
    const next = rotateStudioToken();
    const baseUrl = resolvePublicBaseUrl(req.nextUrl.origin);
    return NextResponse.json({
      authorized: true,
      studioToken: next.token,
      studioTokenUpdatedAt: next.updatedAt,
      tapUrl: `${baseUrl}/tap?t=${encodeURIComponent(next.token)}`,
    });
  }

  return NextResponse.json({ error: "Unbekannte Aktion." }, { status: 400 });
}
