# Android Google Wallet & NFC-Chip Test-Anleitung (LaLuBa.ink)

Diese Anleitung führt dich Schritt für Schritt durch beide Test-Stufen:
1. **Sofort-Test im Browser** (ohne Google-Cloud-Konto)
2. **Echte Android Google Wallet Demo** (inkl. Live-Push-Update bei jedem Stempel & NFC-Chip am Studio-Tresen)

---

## 1. Sofort-Test im Browser (Simulator-Modus)

1. Starte die App lokal (`npm run dev`) oder öffne dein Vercel-Deployment.
2. Auf **`/`** siehst du rechts die **Android Google Wallet Vorschau** und links deine Demo-Karten (`Sophie M.`, `Max K.`, `Lina R.`).
3. Erstelle eine eigene Testkarte (Name + optional `@instagram`) oder klicke auf **`+1 Stempel simulieren (NFC / QR)`**.
4. Beobachte, wie sich im Android-Wallet-Mockup sowohl `loyaltyPoints` (`0 / 5` → `5 / 5`) als auch das eingebettete `hero-0.png` bis `hero-5.png` live aktualisieren.
5. Öffne **`/studio`** mit der Demo-PIN **`4490`**, um den druckbaren Studio-QR-Code und die kopierbare NFC-Chip-URL (`/tap?t=...`) zu sehen.

---

## 2. Echte Android Google Wallet Demo einrichten (ca. 5 Min.)

> **Wichtig zur Bild-URL:** Google Wallet lädt `program-logo.png` und `hero-0..5.png` serverseitig herunter. Deshalb **muss** `NEXT_PUBLIC_BASE_URL` auf eine öffentlich erreichbare `https://`-URL zeigen (z. B. Vercel oder ein lokaler HTTPS-Tunnel).

### Schritt A: Google Pay & Wallet Console (Demo-Modus)
1. Öffne [pay.google.com/business/console](https://pay.google.com/business/console) mit deinem Google-Konto.
2. Lege ein Business-Profil für **LaLuBa.ink** an.
3. Wähle **Google Wallet API** und aktiviere den **Demo-Modus** *(kein langwieriger Store-Review nötig!)*.
4. Kopiere oben rechts deine **Issuer ID** (z. B. `3388000000022xxxxxx`).

### Schritt B: Google Cloud Service Account & Berechtigung
1. Öffne die [Google Cloud Console](https://console.cloud.google.com/) und wähle (oder erstelle) ein Projekt.
2. Aktiviere die **Google Wallet API** (`walletobjects.googleapis.com`).
3. Gehe zu *IAM & Verwaltung → Dienstkonten → Dienstkonto erstellen* (z. B. `laluba-wallet-bot`).
4. Erstelle unter *Schlüssel → Schlüssel hinzufügen* einen **JSON-Key** und lade die Datei herunter.
5. Gehe zurück in die **Google Pay & Wallet Console → Benutzer / Berechtigungen** und füge die `client_email` aus der JSON-Datei als **Entwickler** (oder Admin) hinzu.

### Schritt C: Test-Nutzer für dein Android-Handy freischalten
Solange die Klasse im Demo-Modus (`UNDER_REVIEW`) läuft, dürfen nur freigeschaltete Testkonten den Pass in Google Wallet speichern:
1. Öffne in der Google Pay & Wallet Console den Punkt **Google Wallet API → Demo-Modus → Testkonten**.
2. Trage dort die **Gmail-Adresse** ein, mit der dein Android-Smartphone in der Google Wallet App angemeldet ist.

### Schritt D: `.env.local` (oder Vercel Environment Variables) setzen

Falls du lokal testest, starte zuerst einen HTTPS-Tunnel (z. B. mit Cloudflare):
```bash
cloudflared tunnel --url http://localhost:3000
```
Trage die ausgegebene `https://....trycloudflare.com`-URL (oder deine Vercel-URL) in `.env.local` ein:

```env
NEXT_PUBLIC_BASE_URL=https://dein-tunnel-oder-vercel.app
STUDIO_PIN=4490
STUDIO_TAP_TOKEN=laluba-nfc-2026
GOOGLE_WALLET_ISSUER_ID=3388000000022xxxxxx
GOOGLE_WALLET_CLIENT_EMAIL=laluba-wallet-bot@dein-projekt.iam.gserviceaccount.com
GOOGLE_WALLET_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nDEIN_KEY_MIT_ESCAPED_NEWLINES\n-----END PRIVATE KEY-----\n"
```

Starte den Server danach neu (`npm run dev`). Unter `/api/health` sollte nun `"googleWalletConfigured": true` und `"isHttpsBaseUrl": true` erscheinen.

### Schritt E: Auf dem Android-Smartphone testen
1. Öffne deine `https://`-URL im Chrome-Browser auf deinem Android-Smartphone.
2. Lege eine Stempelkarte an (z. B. deinen eigenen Namen).
3. Tippe auf **`Zu Google Wallet hinzufügen`** — die Google Wallet App öffnet sich und speichert den **LaLuBa.ink Pink Noir Pass** direkt im Wallet!
4. Öffne nun am Laptop `/studio` (PIN `4490`) oder scanne den Studio-QR-Code (`/tap?t=...`) und füge `+1 Stempel` hinzu: `src/lib/google-wallet.ts` sendet automatisch ein `PUT /loyaltyObject` an Google Wallet, sodass sich Punkte und Hero-Banner auf deinem Android-Handy aktualisieren.

---

## 3. NFC-Chip & QR-Code am Studio-Tresen einrichten

### Warum ein Standard-NDEF-NFC-Sticker?
Googles internes *Wallet Smart Tap*-Protokoll erfordert zertifizierte Zahlungsterminals und ein Partner-Onboarding. Ein normaler **NTAG213 / NTAG215 NFC-Sticker** (ca. 0,50 €) mit gespeicherter URL funktioniert dagegen auf **jedem** entsperrten Android-Smartphone sofort ohne Zusatzhardware:

1. Öffne **`/studio`** (PIN `4490`) und kopiere deine aktuelle **NFC-URL** (z. B. `https://deine-domain.app/tap?t=laluba-nfc-2026`).
2. Installiere auf Android die kostenlose App **NFC Tools**.
3. Gehe in *NFC Tools* auf **Schreiben → Datensatz hinzufügen → URL / URI** und füge die kopierte URL ein.
4. Tippe auf **Schreiben** und halte das Smartphone an den NFC-Sticker.
5. **Fertig!** Wenn Kund:innen nach dem Tattoo-Termin ihr Handy an den Sticker halten (oder den QR-Code aus `/studio` scannen), öffnet sich `/tap`, verbucht `+1 Stempel` und aktualisiert die Google Wallet Karte.

> **Sicherheitstipp:** Über den Button **„Token rotieren“** in `/studio` kannst du den QR-/NFC-Token jederzeit erneuern, falls ein alter Link weitergegeben wurde.

---

## 4. Fehlerbehebung (Troubleshooting)

| Symptom | Ursache | Lösung |
| --- | --- | --- |
| Button zeigt *„(Demo)“* statt echten Wallet-Link | `GOOGLE_WALLET_*` Variablen nicht gesetzt | `.env.local` / Vercel Env prüfen (`GET /api/health`) |
| Google Wallet meldet *„Something went wrong / 403“* | Gmail-Adresse nicht als Testkonto eingetragen oder Service Account fehlt in Wallet Console | Gmail unter *Demo-Modus → Testkonten* und `client_email` unter *Berechtigungen* hinzufügen |
| Bilder (`hero-X.png`) fehlen im Android Wallet | `NEXT_PUBLIC_BASE_URL` ist `http://localhost:3000` | Öffentliche `https://`-URL (Vercel / Cloudflare Tunnel) verwenden |
| `429 Too Many Requests` beim NFC-Tap | 15-Sekunden-Cooldown gegen versehentlichen Doppel-Tap | 15 Sek. warten oder manuell über `/studio` stempeln |
