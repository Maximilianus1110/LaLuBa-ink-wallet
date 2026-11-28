import React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Nfc,
  Smartphone,
  Terminal,
} from "lucide-react";

export default function GuidePage() {
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8 sm:px-6 lg:py-12">
      <section className="pink-noir-card rounded-2xl p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#ff4c86]/35 bg-[#16161c] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#eab8c9] uppercase">
          <BookOpen className="h-3.5 w-3.5 text-[#ff4c86]" />
          <span>Schritt-für-Schritt Test-Anleitung</span>
        </div>

        <h1 className="font-editorial mt-4 text-3xl font-semibold text-[#f2f0f1] sm:text-4xl">
          Android Google Wallet &amp; NFC-Chip testen
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#9a9598]">
          So testest du die digitale Stempelkarte zuerst in Sekunden im Browser
          und anschließend live in der echten{" "}
          <strong className="text-[#f2f0f1]">Google Wallet App</strong> auf
          einem Android-Smartphone inklusive QR-Code &amp; NFC-Chip.
        </p>
      </section>

      {/* Step 1: Instant Browser Test */}
      <section className="pink-noir-card rounded-2xl p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ff4c86] text-xs font-bold text-[#08080a]">
            1
          </span>
          <h2 className="font-editorial text-xl font-semibold text-[#f2f0f1]">
            Sofort-Test ohne Google-Cloud-Konto (Simulator-Modus)
          </h2>
        </div>

        <ol className="mt-4 space-y-2.5 text-sm text-[#e5e1e4]">
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4c86]" />
            <span>
              Öffne die{" "}
              <Link href="/" className="text-[#eab8c9] underline">
                Startseite (Wallet Demo)
              </Link>{" "}
              und lege eine Testkarte an (oder wähle <em>Sophie M.</em>).
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4c86]" />
            <span>
              Klicke auf <strong>+1 Stempel simulieren</strong> und beobachte,
              wie sich sowohl der Punktestand (<code>0/5</code> →{" "}
              <code>5/5</code>) als auch das gerenderte{" "}
              <code>hero-X.png</code> im Android-Mockup live aktualisieren.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#ff4c86]" />
            <span>
              Öffne den{" "}
              <Link href="/studio" className="text-[#eab8c9] underline">
                Studio-Bereich (/studio)
              </Link>{" "}
              mit der Demo-PIN <code className="font-mono text-[#ff4c86]">4490</code>
              , um den Tresen-QR-Code und die NFC-Chip-URL zu sehen.
            </span>
          </li>
        </ol>
      </section>

      {/* Step 2: Live Google Wallet Android Demo */}
      <section className="pink-noir-card rounded-2xl p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ff4c86] text-xs font-bold text-[#08080a]">
            2
          </span>
          <h2 className="font-editorial text-xl font-semibold text-[#f2f0f1]">
            Echte Android Google Wallet Demo einrichten (ca. 5 Minuten, kostenlos)
          </h2>
        </div>

        <div className="mt-4 rounded-xl border border-[#eab8c9]/30 bg-[#131315] p-4 text-xs leading-relaxed text-[#ffd9df]">
          <div className="flex items-center gap-2 font-semibold text-[#ff4c86]">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Wichtig: Öffentliche HTTPS-URL erforderlich</span>
          </div>
          <p className="mt-1 text-[#e5e1e4]">
            Die Server von Google Wallet laden <code>program-logo.png</code> und{" "}
            <code>hero-X.png</code> direkt von deinem Server herunter. Auf{" "}
            <code>http://localhost:3000</code> funktioniert das nicht — deploye
            die App einfach kostenlos auf <strong>Vercel</strong> oder starte
            lokal einen HTTPS-Tunnel (z. B.{" "}
            <code>cloudflared tunnel --url http://localhost:3000</code>) und
            trage diese URL als <code>NEXT_PUBLIC_BASE_URL</code> ein.
          </p>
        </div>

        <ol className="mt-5 space-y-4 text-sm text-[#e5e1e4]">
          <li>
            <strong className="text-[#eab8c9]">
              A) Google Pay &amp; Wallet Console öffnen:
            </strong>
            <p className="mt-1 text-xs text-[#9a9598]">
              Melde dich unter{" "}
              <a
                href="https://pay.google.com/business/console"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#eab8c9] underline"
              >
                pay.google.com/business/console
              </a>{" "}
              an, erstelle ein Business-Profil für <em>LaLuBa.ink</em> und wähle{" "}
              <strong>Google Wallet API → Demo-Modus aktivieren</strong> (keine
              App-Store-Freigabe für Tests nötig!). Notiere dir oben rechts deine{" "}
              <strong>Issuer ID</strong>.
            </p>
          </li>

          <li>
            <strong className="text-[#eab8c9]">
              B) Google Cloud Service Account erstellen:
            </strong>
            <p className="mt-1 text-xs text-[#9a9598]">
              Aktiviere in der Google Cloud Console die{" "}
              <strong>Google Wallet API</strong>, erstelle einen Service Account,
              lade den JSON-Key herunter und füge die{" "}
              <code>client_email</code> in der Google Pay &amp; Wallet Console
              unter <em>Benutzer / Berechtigungen</em> als{" "}
              <strong>Entwickler / Admin</strong> hinzu.
            </p>
          </li>

          <li>
            <strong className="text-[#eab8c9]">
              C) Test-Nutzer (Android Google-Konto) freischalten:
            </strong>
            <p className="mt-1 text-xs text-[#9a9598]">
              Im Demo-Modus können nur freigeschaltete Gmail-Konten den Pass
              speichern. Füge in der Google Wallet Console unter{" "}
              <em>Demo-Modus → Testkonten</em> die Gmail-Adresse deines
              Android-Handys hinzu.
            </p>
          </li>

          <li>
            <strong className="text-[#eab8c9]">
              D) Umgebungsvariablen in <code>.env.local</code> (oder Vercel) setzen:
            </strong>
            <pre className="mt-2 overflow-x-auto rounded-lg border border-white/10 bg-[#050506] p-3.5 font-mono text-[11px] leading-relaxed text-[#eab8c9]">
{`NEXT_PUBLIC_BASE_URL=https://deine-domain.vercel.app
STUDIO_PIN=4490
GOOGLE_WALLET_ISSUER_ID=3388000000022xxxxxx
GOOGLE_WALLET_CLIENT_EMAIL=wallet-bot@dein-projekt.iam.gserviceaccount.com
GOOGLE_WALLET_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----\\n"`}
            </pre>
          </li>

          <li>
            <strong className="text-[#eab8c9]">
              E) Auf dem Android-Smartphone testen:
            </strong>
            <p className="mt-1 text-xs text-[#9a9598]">
              Öffne die App auf deinem Android-Handy, erstelle deine Karte und
              tippe auf <strong>„Zu Google Wallet hinzufügen“</strong>. Die
              Karte erscheint im High-Contrast Pink Noir Design direkt in Google
              Wallet. Wenn du danach im Studio stempelst, aktualisiert sich der
              Pass automatisch per Push!
            </p>
          </li>
        </ol>
      </section>

      {/* Step 3: NFC Chip + QR Setup */}
      <section className="pink-noir-card rounded-2xl p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ff4c86] text-xs font-bold text-[#08080a]">
            3
          </span>
          <h2 className="font-editorial text-xl font-semibold text-[#f2f0f1]">
            NFC-Chip &amp; QR-Code am Studio-Tresen einrichten
          </h2>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#08080a] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#ff4c86] uppercase">
              <Nfc className="h-4 w-4" />
              <span>NFC-Chip beschreiben</span>
            </div>
            <ul className="mt-2.5 space-y-1.5 text-xs text-[#9a9598]">
              <li>• Empfohlener Tag: <strong className="text-[#f2f0f1]">NTAG213 oder NTAG215</strong> Sticker/Aufsteller (ca. 0,50 €).</li>
              <li>• Kostenlose Android-App <strong>NFC Tools</strong> installieren.</li>
              <li>• Unter <em>Schreiben → Datensatz hinzufügen → URL/URI</em> die exakte Tap-URL aus <code>/studio</code> einfügen (<code>https://.../tap?t=...</code>).</li>
              <li>• Auf den Sticker schreiben — fertig! Funktioniert auf jedem Android-Handy ohne Spezial-Terminal.</li>
            </ul>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#08080a] p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#eab8c9] uppercase">
              <Smartphone className="h-4 w-4" />
              <span>Warum NDEF-URL statt Smart Tap?</span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-[#9a9598]">
              Googles internes <em>Wallet Smart Tap</em>-Protokoll erfordert
              teure zertifizierte Kassenterminals und ein Google-Partner-Review.
              Mit einem NDEF-URL-NFC-Sticker am Tresen hält der Gast einfach
              sein entsperrtes Android-Handy dran → der Browser öffnet{" "}
              <code>/tap</code> → Stempel wird verbucht → Google Wallet API
              pusht das neue Hero-Bild (<code>hero-X.png</code>) direkt aufs
              Handy.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center gap-2 rounded-lg border border-white/10 bg-[#050506] px-4 py-3 font-mono text-xs text-[#9a9598]">
          <Terminal className="h-4 w-4 shrink-0 text-[#ff4c86]" />
          <span>
            Lokal prüfen: <code>npm run test:wallet</code> testet Store, QR/NFC
            Token &amp; API-Endpunkte automatisiert.
          </span>
        </div>
      </section>
    </div>
  );
}
