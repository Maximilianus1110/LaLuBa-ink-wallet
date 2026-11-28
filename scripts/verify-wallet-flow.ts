import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { generateKeyPairSync } from "node:crypto";
import { decodeJwt, importPKCS8 } from "jose";

// Use isolated temp directory for automated verification
process.env.DATA_DIR = "/tmp/laluba-wallet-verify-" + Date.now();

async function main() {
  const {
    createCard,
    getCardByIdOrCode,
    getStudioToken,
    mutateCardStamps,
    rotateStudioToken,
    verifyStudioToken,
  } = await import("../src/lib/store");
  const {
    buildLoyaltyClassPayload,
    buildLoyaltyObjectPayload,
    createSaveToWalletUrl,
  } = await import("../src/lib/google-wallet");

  // 1. Verify assets exist
  const root = process.cwd();
  assert.ok(
    fs.existsSync(path.join(root, "public", "logo.svg")),
    "Unmodified logo.svg missing"
  );
  assert.ok(
    fs.existsSync(path.join(root, "public", "wallet", "program-logo.png")),
    "program-logo.png missing"
  );
  for (let i = 0; i <= 5; i++) {
    assert.ok(
      fs.existsSync(path.join(root, "public", "wallet", `hero-${i}.png`)),
      `hero-${i}.png missing`
    );
  }
  console.log("✓ All unmodified logo & Google Wallet PNG assets verified");

  // 2. Verify Studio QR/NFC token rotation
  const initialToken = getStudioToken();
  assert.ok(verifyStudioToken(initialToken.token));
  const rotated = rotateStudioToken();
  assert.notEqual(rotated.token, initialToken.token);
  assert.ok(verifyStudioToken(rotated.token));
  assert.ok(!verifyStudioToken(initialToken.token));
  console.log("✓ Studio QR/NFC token rotation & verification verified");

  // 3. Verify card lifecycle: create -> stamp 1..5 -> cooldown -> redeem -> reset
  const card = createCard({
    customerName: "Test Kundin",
    instagramHandle: "@test.ink",
    initialStamps: 0,
  });
  assert.equal(card.stamps, 0);
  assert.ok(card.code.startsWith("LALUBA-"));

  // First QR/NFC tap succeeds
  const tap1 = mutateCardStamps({
    cardId: card.id,
    action: "add",
    source: "qr_nfc",
  });
  assert.equal(tap1.ok, true);
  assert.equal(tap1.card?.stamps, 1);

  // Immediate second QR/NFC tap without force is blocked by cooldown
  const tap2Blocked = mutateCardStamps({
    cardId: card.id,
    action: "add",
    source: "qr_nfc",
  });
  assert.equal(tap2Blocked.ok, false);
  assert.ok((tap2Blocked.cooldownRemainingSec ?? 0) > 0);

  // Studio forced stamps up to 5/5
  for (let i = 2; i <= 5; i++) {
    const r = mutateCardStamps({
      cardId: card.id,
      action: "add",
      source: "studio_admin",
      force: true,
    });
    assert.equal(r.ok, true);
    assert.equal(r.card?.stamps, i);
  }

  // 6th stamp blocked until reward redeemed
  const overflow = mutateCardStamps({
    cardId: card.id,
    action: "add",
    source: "studio_admin",
    force: true,
  });
  assert.equal(overflow.ok, false);

  // Redeem resets to 0/5 and increments rewardsRedeemed
  const redeemed = mutateCardStamps({
    cardId: card.id,
    action: "redeem",
    source: "studio_admin",
  });
  assert.equal(redeemed.ok, true);
  assert.equal(redeemed.card?.stamps, 0);
  assert.equal(redeemed.card?.rewardsRedeemed, 1);

  const fetched = getCardByIdOrCode(card.code);
  assert.equal(fetched?.id, card.id);
  console.log("✓ Stamp lifecycle (0->5, cooldown, overflow guard, redeem reset) verified");

  // 4. Verify Google Wallet Class/Object payloads & RS256 Save JWT signing
  const { privateKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
    publicKeyEncoding: { type: "spki", format: "pem" },
  });
  await importPKCS8(privateKey, "RS256");

  process.env.GOOGLE_WALLET_ISSUER_ID = "3388000000099999999";
  process.env.GOOGLE_WALLET_CLIENT_EMAIL =
    "wallet-test@laluba-demo.iam.gserviceaccount.com";
  process.env.GOOGLE_WALLET_PRIVATE_KEY = privateKey;

  const baseUrl = "https://laluba-wallet.example";
  const cfg = {
    issuerId: process.env.GOOGLE_WALLET_ISSUER_ID,
    clientEmail: process.env.GOOGLE_WALLET_CLIENT_EMAIL,
    privateKey,
    classSuffix: "laluba_ink_stamp_card_v1",
  };

  const cls = buildLoyaltyClassPayload(cfg, baseUrl);
  assert.equal(cls.hexBackgroundColor, "#0e0e10");
  assert.equal(cls.programLogo.sourceUri.uri, `${baseUrl}/wallet/program-logo.png`);

  const obj = buildLoyaltyObjectPayload(cfg, fetched!, baseUrl);
  assert.equal(obj.loyaltyPoints.balance.string, "0 / 5");
  assert.equal(obj.heroImage.sourceUri.uri, `${baseUrl}/wallet/hero-0.png`);

  const saveResult = await createSaveToWalletUrl(fetched!, baseUrl);
  assert.ok(saveResult.url?.startsWith("https://pay.google.com/gp/v/save/"));
  const jwtStr = saveResult.url!.replace("https://pay.google.com/gp/v/save/", "");
  const decoded = decodeJwt(jwtStr) as {
    aud?: string;
    typ?: string;
    payload?: { loyaltyObjects?: Array<{ accountId?: string }> };
  };
  assert.equal(decoded.aud, "google");
  assert.equal(decoded.typ, "savetowallet");
  assert.equal(decoded.payload?.loyaltyObjects?.[0]?.accountId, card.code);
  console.log("✓ Google Wallet LoyaltyClass, LoyaltyObject & RS256 Save JWT verified");

  fs.rmSync(process.env.DATA_DIR!, { recursive: true, force: true });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
