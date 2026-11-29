# Duschtaschen.de – Webshop mit Stripe Checkout

Statischer Shop + eine Netlify-Funktion, die die Stripe-Bezahlseite öffnet.
Kein Server, keine Datenbank. Bestellungen siehst du im Stripe-Dashboard.

## Aufbau
| Datei | Zweck |
|---|---|
| `public/products.js` | **Produkt, Preis, Vorteile, Versandkosten, Lieferländer, Steuerhinweis**, hier anpassen |
| `public/img/` | Bilder: `duschtasche-rot.svg` (Produkt), `hero.svg` (Startbild), `story.svg` (aufgeklappt). Durch echte Fotos ersetzen, z. B. `.jpg`, und Pfade in products.js / index.html anpassen |
| `public/index.html` | Startseite (Texte, Vorteile, Entstehung, Vertriebspartner) |
| `public/styles.css` | Design: Farben und Schrift ganz oben |
| `public/impressum.html`, `datenschutz.html`, `agb.html`, `widerruf.html`, `gewaehrleistung.html`, `versand.html` | Impressum und Rechtstexte (vor dem Start prüfen lassen) |
| `netlify/functions/checkout.js` | Erstellt die Stripe-Checkout-Sitzung (Preise werden serverseitig berechnet) |

## Einrichtung
1. **Stripe-Konto** anlegen (stripe.com), Geschäftsdaten hinterlegen.
   Unter *Einstellungen → Zahlungsmethoden* z. B. PayPal, Klarna, Apple Pay aktivieren.
2. **Code zu GitHub** hochladen, dann bei **Netlify** „Add new site → Import from Git“.
   (Ohne GitHub: `npm install` und `npx netlify deploy --prod`.)
3. In Netlify unter *Site configuration → Environment variables* setzen:
   - `STRIPE_SECRET_KEY` = `sk_test_…` (zum Testen) bzw. später `sk_live_…`
   - `SITE_URL` = deine Shop-Adresse, z. B. `https://mein-shop.netlify.app`
4. Neu deployen, Testkauf mit Testkarte `4242 4242 4242 4242`, beliebiges Datum/CVC.
5. Wenn alles passt: Live-Schlüssel eintragen. Fertig.

Optional: In Stripe unter *Einstellungen → E-Mails* „Erfolgreiche Zahlungen“ aktivieren und
Benachrichtigungen für neue Zahlungen einschalten, damit du von jeder Bestellung erfährst.

## Lokal testen
```
npm install
cp .env.example .env   # Schlüssel eintragen
npx netlify dev        # http://localhost:8888
npm test               # Tests der Bezahlfunktion
```

## Rechtliches (Deutschland)
Impressum, AGB, Widerrufsbelehrung, Datenschutz, Gewährleistung und Lieferbedingungen sind
ausgefüllt (Kleinunternehmer nach § 19 UStG, Versand 4,95 € nur innerhalb Deutschlands).
Vor dem Livegang bitte von einem Rechtstexte-Service oder Anwalt prüfen lassen.
Bereits umgesetzt: Button „Zahlungspflichtig bestellen“, Steuer- und Versandhinweis am Preis,
Pflicht-Checkbox für AGB/Widerruf, keine Tracking-Cookies, Schrift lokal eingebunden.
