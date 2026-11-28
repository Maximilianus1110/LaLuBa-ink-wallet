import { NextRequest, NextResponse } from "next/server";
import { BRAND_CONFIG, STAMP_RULES } from "@/config/brand";
import {
  isGoogleWalletConfigured,
  resolvePublicBaseUrl,
} from "@/lib/google-wallet";

export async function GET(req: NextRequest) {
  const baseUrl = resolvePublicBaseUrl(req.nextUrl.origin);
  return NextResponse.json({
    ok: true,
    brand: BRAND_CONFIG.brandName,
    maxStamps: STAMP_RULES.maxStamps,
    googleWalletConfigured: isGoogleWalletConfigured(),
    baseUrl,
    isHttpsBaseUrl: baseUrl.startsWith("https://"),
  });
}
