# LaLuBa.ink — Digitale Stempelkarte & Android Google Wallet Demo

Digitale Treue- und Stempelkarte für **LaLuBa.ink** (*Tattoo's by Laura*, Fürth / Nürnberg) im **High-Contrast Pink Noir** Design (`#0e0e10` / `#ff4c86` / `#eab8c9`) mit unverändertem Studio-Logo (`public/logo.svg`), **Google Wallet Loyalty API v1** Integration für Android sowie **QR-Code- & NFC-Chip-Stempel-Flow**.

---

## Features

- **High-Contrast Pink Noir Stempelkarten-Designs (`/design`)**:
  - 6 gerenderte Google Wallet Hero-Banner (`public/wallet/hero-0.png` bis `hero-5.png`, `1032×336 px`) + `program-logo.png` (`660×660 px`) inkl. SVG-Quellen.
  - Exakte Einbettung des unveränderten Original-Logos (`public/logo.svg` aus `LaLuBa-ink`).
- **5-Stempel-Treuelogik (`src/config/brand.ts`, `src/lib/store.ts`)**:
  - 1 Stempel pro Tattoo-Termin → bei **5/5 Stempeln**: **20 % Rabatt oder Gratis Mini-Wannado**.
  - Doppel-Tap-Cooldown (15 Sekunden bei QR/NFC) und sauberer Reset (`5 → 0`) beim Einlösen im Studio.
- **Android Google Wallet Integration (`src/lib/google-wallet.ts`)**:
  - **Interaktiver Simulator-Modus**: Funktioniert sofort ohne Google-Cloud-Zugangsdaten mit realistischer Android-Wallet-Vorschau (`src/components/AndroidWalletPreview.tsx`).
  - **Live-Wallet-Modus**: Signiert RS256-JWTs für *„Zu Google Wallet hinzufügen“* (`https://pay.google.com/gp/v/save/...`) und synchronisiert Stempel-Updates live per REST API (`loyaltyClass` / `loyaltyObject`) direkt auf das Android-Smartphone.
- **QR-Code & NFC-Chip Check-in (`/tap`)**:
  - Kund:innen scannen den Tresen-QR-Code oder halten ihr Android-Handy an den Studio-NFC-Tag (`/tap?t=<studioToken>`), um +1 Stempel abzuholen (inkl. Erstanlage für Neukund:innen).
- **Studio-Tresen & Admin-Panel (`/studio`)**:
  - PIN-geschützter Bereich (Standard-Demo-PIN: `4490`) mit Tresen-QR-Code, kopierbarer NFC-NDEF-URL, Token-Rotation und Kartenverwaltung (`+1`, `-1`, `Einlösen`).

---

## Architektur & Ablauf

```mermaid
flowchart LR
    Guest["Kund:in (Android)"] -->|"1. QR scannen oder NFC-Tag antippen"| Tap["/tap?t=<studioToken>"]
    Tap -->|"POST /api/tap"| Store["src/lib/store.ts\n(wallet-store.json)"]
    Store -->|"Neuer Stand (0..5 / 5)"| WalletAPI["src/lib/google-wallet.ts\n(OAuth2 + RS256 JWT)"]
    WalletAPI -->|"PUT loyaltyObject\nhero-0..5.png"| GWallet["Google Wallet App\n(Android Push-Update)"]
    Laura["Laura (/studio, PIN)"] -->|"Token rotieren / Stempel / Einlösen"| Store
```

---

## Voraussetzungen & Abhängigkeiten

- **Node.js** >= 20 (empfohlen: Node.js 22) & **npm**
- Für echte **Android Google Wallet** Tests (optional, sonst läuft der Simulator-Modus):
  - Kostenloses Google Pay & Wallet Console Konto (Demo-Modus)
  - Google Cloud Service Account mit aktivierter *Google Wallet API*
  - Öffentlich erreichbare **HTTPS-URL** (z. B. Vercel-Deployment oder `cloudflared` / `ngrok` Tunnel), damit Google-Server `program-logo.png` und `hero-0..5.png` abrufen können.
- Für **NFC-Chip-Tests** (optional): Android-Smartphone mit NFC + günstiger NTAG213/NTAG215 Sticker + kostenlose App *NFC Tools*.

---

## Installation & Lokal starten

```bash
git clone https://github.com/Maximilianus1110/LaLuBa-ink-wallet.git
cd LaLuBa-ink-wallet
npm install
cp .env.example .env.local
npm run dev
```

Öffne anschließend im Browser:
- **Wallet Demo & Karten-Erstellung**: `http://localhost:3000/`
- **Kunden QR-/NFC-Check-in**: `http://localhost:3000/tap?t=laluba-nfc-2026`
- **Design-System & Wallet-Assets**: `http://localhost:3000/design`
- **Studio-Admin (PIN `4490`)**: `http://localhost:3000/studio`
- **Android Test-Anleitung**: `http://localhost:3000/guide`

### Nützliche Skripte

| Befehl | Beschreibung |
| --- | --- |
| `npm run dev` | Startet den Next.js Entwicklungsserver |
| `npm run build` | Baut das Produktions-Bundle (`next build`) |
| `npm run start` | Startet den gebauten Produktionsserver |
| `npm run lint` | Prüft TypeScript-Typen mit `tsc --noEmit` |
| `npm run generate:assets` | Rendert `program-logo.png` (660×660) & `hero-0..5.png` (1032×336) neu aus `public/logo.svg` |
| `npm run test:wallet` | Testet Assets, Stempel-Lebenszyklus, Cooldown, Token-Rotation & RS256-Wallet-JWTs |

---

## Konfiguration (Umgebungsvariablen)

| Name | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_BASE_URL` | `string` | Request-Origin / `http://localhost:3000` | Öffentliche HTTPS-Basis-URL für Pass-Bilder (`hero-X.png`, `program-logo.png`) und QR/NFC-Links |
| `STUDIO_PIN` | `string` | `4490` | PIN zum Entsperren von `/studio` und der Admin-Endpunkte |
| `STUDIO_TAP_TOKEN` | `string` | `laluba-nfc-2026` | Initialer geheimer Token für die Tresen-QR-/NFC-URL (`/tap?t=...`) |
| `DATA_DIR` | `string` | `./data` (Fallback `/tmp/laluba-ink-wallet-data`) | Speicherort für `wallet-store.json` |
| `GOOGLE_WALLET_ISSUER_ID` | `string` | *(leer — Demo-Modus)* | Issuer ID aus der Google Pay & Wallet Console |
| `GOOGLE_WALLET_CLIENT_EMAIL` | `string` | *(leer — Demo-Modus)* | `client_email` aus dem Google Cloud Service Account JSON |
| `GOOGLE_WALLET_PRIVATE_KEY` | `string` | *(leer — Demo-Modus)* | `private_key` (PEM mit `\n` escaped) aus dem Service Account JSON |
| `GOOGLE_WALLET_CLASS_SUFFIX` | `string` | `laluba_ink_stamp_card_v1` | Suffix für die Google Wallet `LoyaltyClass` ID |

---

## Projektstruktur

```text
LaLuBa-ink-wallet/
├── docs/
│   └── ANDROID_WALLET_GUIDE.md      # Ausführliche Android Wallet & NFC Test-Anleitung
├── public/
│   ├── logo.svg                     # Unverändertes Original-Logo von LaLuBa.ink
│   ├── logo-original.png            # Original-PNG-Icon
│   └── wallet/                      # Gerenderte Google Wallet Assets (program-logo + hero-0..5)
├── scripts/
│   ├── generate-wallet-assets.ts    # SVG -> PNG Renderer (@resvg/resvg-js)
│   └── verify-wallet-flow.ts        # Automatisierter End-to-End Logik- & JWT-Test
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── cards/               # GET/POST Karten & /[id]/stamp Endpunkte
    │   │   ├── health/              # Konfigurationsstatus (ohne Secrets)
    │   │   ├── studio/config/       # PIN-Auth & Token-Rotation
    │   │   └── tap/                 # QR-Code / NFC-Chip Stempel-Endpunkt
    │   ├── design/page.tsx          # High-Contrast Pink Noir Showcase & Asset-Downloads
    │   ├── guide/page.tsx           # Interaktive Android & NFC Test-Anleitung
    │   ├── studio/page.tsx          # Lauras Tresen-QR, NFC-URL & Kundenverwaltung
    │   ├── tap/page.tsx             # Kunden Check-in Seite für QR & NFC
    │   ├── globals.css              # High-Contrast Pink Noir CSS Tokens
    │   ├── layout.tsx               # Bodoni Moda + Plus Jakarta Sans Layout
    │   └── page.tsx                 # Hauptseite mit Live Android Wallet Vorschau
    ├── components/
    │   ├── AndroidWalletPreview.tsx # Android Google Wallet Pass Simulator & JWT Modal
    │   ├── QrCodeCanvas.tsx         # QR-Code-Renderer (qrcode)
    │   └── SiteHeader.tsx           # Navigation mit unverändertem Logo
    ├── config/
    │   └── brand.ts                 # Marken-Konfiguration, Stempelregeln & Design-Tokens
    └── lib/
        ├── google-wallet.ts         # Google Wallet API v1 Client & RS256 JWT Signer
        ├── store.ts                 # Persistenter JSON-Store mit Seed-Daten & Cooldown
        └── types.ts                 # TypeScript Interfaces
```

---

## Ausführliche Android- & NFC-Anleitung

Siehe [docs/ANDROID_WALLET_GUIDE.md](docs/ANDROID_WALLET_GUIDE.md) oder direkt in der App unter `/guide`.

## Troubleshooting

- **„Google Wallet API-Keys sind noch nicht in .env.local hinterlegt“**: Erwartetes Verhalten im lokalen Demo-Modus. Der Simulator funktioniert vollständig; für echte Passes auf Android die drei `GOOGLE_WALLET_*`-Variablen setzen.
- **Google Wallet App zeigt kein Logo oder Hero-Bild an**: `NEXT_PUBLIC_BASE_URL` steht noch auf `http://localhost:3000`. Google-Server können `localhost` nicht erreichen — auf Vercel deployen oder einen HTTPS-Tunnel nutzen.
- **„Gerade erst gestempelt! Doppel-Tap-Schutz aktiv“**: Der 15-Sekunden-Cooldown in `src/lib/store.ts` (`STAMP_RULES.tapCooldownSeconds`) verhindert versehentliche Mehrfach-Stempel beim NFC-Tap. Im `/studio`-Admin-Panel kann jederzeit manuell gestempelt werden.
