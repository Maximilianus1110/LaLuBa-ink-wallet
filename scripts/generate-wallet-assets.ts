import fs from "node:fs";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";

const ROOT = process.cwd();
const LOGO_SVG_PATH = path.join(ROOT, "public", "logo.svg");
const OUT_DIR = path.join(ROOT, "public", "wallet");

function extractUnmodifiedLogoInner(svgRaw: string): {
  defs: string;
  body: string;
} {
  const defsMatch = svgRaw.match(/<defs>([\s\S]*?)<\/defs>/);
  const defs = defsMatch ? defsMatch[1].trim() : "";

  const bodyWithoutWrapper = svgRaw
    .replace(/^[\s\S]*?<\/defs>/, "")
    .replace(/<\/svg>\s*$/, "")
    .trim();

  return { defs, body: bodyWithoutWrapper };
}

function renderSvgToPng(svg: string, outPngPath: string): void {
  const resvg = new Resvg(svg, {
    font: {
      loadSystemFonts: true,
      defaultFontFamily: "DejaVu Sans",
      sansSerifFamily: "DejaVu Sans",
      serifFamily: "DejaVu Serif",
    },
    fitTo: { mode: "original" },
  });
  const pngData = resvg.render();
  const pngBuffer = pngData.asPng();
  fs.writeFileSync(outPngPath, pngBuffer);
}

function buildProgramLogoSvg(logo: { defs: string; body: string }): string {
  // 660x660 circular-safe Google Wallet programLogo
  // Exact unmodified logo.svg (500x500) centered inside #0e0e10 surface
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 660 660" width="660" height="660">
  <defs>
    ${logo.defs}
    <radialGradient id="noirGlow" cx="50%" cy="50%" r="55%">
      <stop offset="0%" stop-color="#ff4c86" stop-opacity="0.16" />
      <stop offset="65%" stop-color="#0e0e10" stop-opacity="0" />
      <stop offset="100%" stop-color="#0e0e10" stop-opacity="0" />
    </radialGradient>
  </defs>
  <rect width="660" height="660" fill="#0e0e10" />
  <rect width="660" height="660" fill="url(#noirGlow)" />
  <circle cx="330" cy="330" r="306" fill="none" stroke="#ff4c86" stroke-opacity="0.28" stroke-width="2" />
  <g transform="translate(55, 55) scale(1.1)">
    ${logo.body}
  </g>
</svg>`;
}

function buildHeroBannerSvg(
  stamps: number,
  logo: { defs: string; body: string }
): string {
  const maxStamps = 5;
  const isComplete = stamps >= maxStamps;

  // 5 Stamp slots positioned on the right side of the 1032x336 hero banner
  const slotStartX = 412;
  const slotGap = 112;
  const slotY = 174;

  const stampSlots = Array.from({ length: maxStamps }, (_, idx) => {
    const cx = slotStartX + idx * slotGap;
    const isFilled = idx < stamps;

    if (isFilled) {
      return `
      <g>
        <circle cx="${cx}" cy="${slotY}" r="42" fill="#ff4c86" fill-opacity="0.18" />
        <circle cx="${cx}" cy="${slotY}" r="36" fill="#16161b" stroke="#ff4c86" stroke-width="2.4" />
        <path d="M ${cx} ${slotY - 21} Q ${cx + 4} ${slotY - 4} ${cx + 21} ${slotY} Q ${cx + 4} ${slotY + 4} ${cx} ${slotY + 21} Q ${cx - 4} ${slotY + 4} ${cx - 21} ${slotY} Q ${cx - 4} ${slotY - 4} ${cx} ${slotY - 21} Z" fill="url(#filledStampGrad)" stroke="#14090e" stroke-width="1.2" />
        <circle cx="${cx + 15}" cy="${slotY - 15}" r="2.2" fill="#eab8c9" />
        <text x="${cx}" y="${slotY + 58}" text-anchor="middle" fill="#eab8c9" font-family="DejaVu Sans, sans-serif" font-size="11" font-weight="700" letter-spacing="1.6">0${idx + 1}</text>
      </g>`;
    }

    return `
      <g>
        <circle cx="${cx}" cy="${slotY}" r="36" fill="#08080a" stroke="#5a4045" stroke-width="1.6" stroke-dasharray="5 5" />
        <path d="M ${cx} ${slotY - 16} Q ${cx + 3} ${slotY - 3} ${cx + 16} ${slotY} Q ${cx + 3} ${slotY + 3} ${cx} ${slotY + 16} Q ${cx - 3} ${slotY + 3} ${cx - 16} ${slotY} Q ${cx - 3} ${slotY - 3} ${cx} ${slotY - 16} Z" fill="none" stroke="#5a4045" stroke-width="1.3" />
        <text x="${cx}" y="${slotY + 58}" text-anchor="middle" fill="#6f6a6e" font-family="DejaVu Sans, sans-serif" font-size="11" font-weight="600" letter-spacing="1.6">0${idx + 1}</text>
      </g>`;
  }).join("\n");

  const statusText = isComplete
    ? "5 / 5 STEMPEL · BELOHNUNG JETZT EINLÖSBAR ✦"
    : `${stamps} / ${maxStamps} STEMPEL · NOCH ${maxStamps - stamps} BIS ZUM REWARD`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1032 336" width="1032" height="336">
  <defs>
    ${logo.defs}
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#08080a" />
      <stop offset="52%" stop-color="#0e0e10" />
      <stop offset="100%" stop-color="#171216" />
    </linearGradient>
    <radialGradient id="pinkHaloLeft" cx="18%" cy="50%" r="36%">
      <stop offset="0%" stop-color="#ff4c86" stop-opacity="0.18" />
      <stop offset="100%" stop-color="#0e0e10" stop-opacity="0" />
    </radialGradient>
    <radialGradient id="pinkHaloRight" cx="84%" cy="52%" r="42%">
      <stop offset="0%" stop-color="#ff4c86" stop-opacity="${isComplete ? "0.24" : "0.11"}" />
      <stop offset="100%" stop-color="#0e0e10" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="filledStampGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#ffd9df" />
      <stop offset="45%" stop-color="#ff4c86" />
      <stop offset="100%" stop-color="#c44d7b" />
    </linearGradient>
    <linearGradient id="accentLine" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#ff4c86" stop-opacity="0" />
      <stop offset="30%" stop-color="#ff4c86" stop-opacity="0.8" />
      <stop offset="70%" stop-color="#eab8c9" stop-opacity="0.8" />
      <stop offset="100%" stop-color="#ff4c86" stop-opacity="0" />
    </linearGradient>
  </defs>

  <!-- Base High-Contrast Pink Noir Canvas -->
  <rect width="1032" height="336" fill="url(#bgGrad)" />
  <rect width="1032" height="336" fill="url(#pinkHaloLeft)" />
  <rect width="1032" height="336" fill="url(#pinkHaloRight)" />

  <!-- Subtle architectural frame -->
  <rect x="14" y="14" width="1004" height="308" rx="14" fill="none" stroke="${
    isComplete ? "#ff4c86" : "#5a4045"
  }" stroke-opacity="${isComplete ? "0.65" : "0.45"}" stroke-width="1.5" />
  <rect x="0" y="0" width="1032" height="3" fill="url(#accentLine)" />

  <!-- Vertical divider separating unmodified LaLuBa.ink logo -->
  <line x1="336" y1="38" x2="336" y2="298" stroke="#ffffff" stroke-opacity="0.09" stroke-width="1" />

  <!-- Exact unmodified LaLuBa.ink SVG logo (500x500 scaled cleanly to 260x260) -->
  <g transform="translate(46, 38) scale(0.52)">
    ${logo.body}
  </g>

  <!-- Top Header Strip -->
  <text x="376" y="64" fill="#eab8c9" font-family="DejaVu Sans, sans-serif" font-size="12" font-weight="700" letter-spacing="3.2">DIGITALE STEMPELKARTE · FÜRTH &amp; NÜRNBERG</text>

  <rect x="376" y="80" width="606" height="32" rx="16" fill="#16161c" stroke="${
    isComplete ? "#ff4c86" : "#5a4045"
  }" stroke-opacity="${isComplete ? "0.8" : "0.55"}" stroke-width="1.2" />
  <text x="679" y="101" text-anchor="middle" fill="${
    isComplete ? "#ffd9df" : "#f2f0f1"
  }" font-family="DejaVu Sans, sans-serif" font-size="12.5" font-weight="700" letter-spacing="2.2">${statusText}</text>

  <!-- 5 Stamp Slots -->
  ${stampSlots}

  <!-- Reward Footer -->
  <line x1="376" y1="264" x2="982" y2="264" stroke="#ffffff" stroke-opacity="0.08" stroke-width="1" />
  <text x="376" y="293" fill="#ff4c86" font-family="DejaVu Sans, sans-serif" font-size="11.5" font-weight="700" letter-spacing="1.6">REWARD BEI 5 STEMPELN</text>
  <text x="982" y="293" text-anchor="end" fill="#f2f0f1" font-family="DejaVu Sans, sans-serif" font-size="13" font-weight="600">20 % Rabatt oder Gratis Mini-Wannado</text>
</svg>`;
}

function main(): void {
  if (!fs.existsSync(LOGO_SVG_PATH)) {
    throw new Error(`Unmodified logo not found at ${LOGO_SVG_PATH}`);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const logoRaw = fs.readFileSync(LOGO_SVG_PATH, "utf-8");
  const logo = extractUnmodifiedLogoInner(logoRaw);

  const programLogoSvg = buildProgramLogoSvg(logo);
  fs.writeFileSync(path.join(OUT_DIR, "program-logo.svg"), programLogoSvg);
  renderSvgToPng(programLogoSvg, path.join(OUT_DIR, "program-logo.png"));
  console.log("Generated public/wallet/program-logo.png (660x660)");

  for (let stamps = 0; stamps <= 5; stamps++) {
    const heroSvg = buildHeroBannerSvg(stamps, logo);
    fs.writeFileSync(path.join(OUT_DIR, `hero-${stamps}.svg`), heroSvg);
    renderSvgToPng(heroSvg, path.join(OUT_DIR, `hero-${stamps}.png`));
    console.log(`Generated public/wallet/hero-${stamps}.png (1032x336)`);
  }
}

main();
