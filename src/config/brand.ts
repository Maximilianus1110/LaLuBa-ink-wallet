export const BRAND_CONFIG = {
  brandName: "LaLuBa.ink",
  artistName: "Laura",
  subtitle: "Tattoo's by Laura",
  location: "Fürth / Nürnberg",
  locationShort: "Fürth bei Nürnberg",
  instagramHandle: "@laluba.ink",
  instagramUrl: "https://www.instagram.com/laluba.ink/",
  websiteRepoUrl: "https://github.com/Maximilianus1110/LaLuBa-ink",
  walletRepoUrl: "https://github.com/Maximilianus1110/LaLuBa-ink-wallet",
  coordinates: {
    latitude: 49.4771,
    longitude: 10.9886,
  },
} as const;

export const STAMP_RULES = {
  maxStamps: 5,
  stampUnitLabel: "Tattoo-Termin",
  rewardTitle: "20 % Rabatt oder Gratis Mini-Wannado",
  rewardShort: "20% / Mini-Wannado",
  rewardDescription:
    "Sammle 5 Stempel (1 Stempel pro Tattoo-Termin bei Laura) und sichere dir beim nächsten Termin 20 % Rabatt oder ein kostenloses Mini-Wannado.",
  tapCooldownSeconds: 15,
} as const;

/**
 * High-Contrast Pink Noir Design Tokens
 * Aligned with LaLuBa-ink/design/Design.md & globals.css
 */
export const DESIGN_TOKENS = {
  canvas: "#08080a",
  surfaceLowest: "#050506",
  surfaceCharcoal: "#0e0e10",
  surfaceCard: "#131315",
  surfaceElevated: "#1a1a1e",
  neonPink: "#ff4c86",
  neonPinkBright: "#ff4081",
  blushPink: "#eab8c9",
  blushLight: "#f8b4d9",
  mutedRose: "#d9789b",
  boneWhite: "#f2f0f1",
  textPrimary: "#e5e1e4",
  textMuted: "#9a9598",
  outlinePink: "rgba(255, 76, 134, 0.35)",
  outlineSubtle: "rgba(255, 255, 255, 0.1)",
} as const;
