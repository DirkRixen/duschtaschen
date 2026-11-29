// ============================================================
//  HIER PFLEGST DU DEINE PRODUKTE, PREISE UND VERSANDKOSTEN.
//  Diese Datei nutzt der Shop (Anzeige) UND die Bezahlfunktion
//  (Preisberechnung). Preise kommen also nie aus dem Browser.
//  Alle Beträge in CENT und als BRUTTO (inkl. MwSt.).
// ============================================================

export const SHOP = {
  name: "Duschtaschen.de",
  currency: "eur",
  // Kleinunternehmerregelung: keine MwSt. Wird das geändert, z. B. "inkl. 19 % MwSt." eintragen.
  vatNote: "Umsatzsteuerbefreit gemäß § 19 UStG (Kleinunternehmerregelung)",
  vatShort: "umsatzsteuerbefreit nach § 19 UStG",
  deliveryTime: "Lieferzeit 1–3 Werktage",
  maxQuantityPerProduct: 10,
  // In diese Länder wird geliefert (ISO-Codes):
  shippingCountries: ["DE"],
};

// Eigenschaften, die beide Taschen haben ("Alle Vorteile auf einen Blick")
export const FEATURES = [
  "Mit einem Griff alles dabei",
  "Intelligenter dreiteiliger Aufbau für einfaches Bestücken, Zusammenlegen und Verstauen",
  "Strapazierfähiges, abwischbares Außenmaterial (LKW-Plane)",
  "Wasserabweisend, UV-beständig und leicht zu reinigen",
  "Lüftungslöcher gegen Schimmelbildung",
  "Zugriff auf das Hygiene-Abteil im zusammengelegten wie im aufgeklappten Zustand",
  "Klettstreifen innen und außen für Namensstreifen",
  "Einfacher Schließmechanismus durch verstellbaren Clip",
  "Griffe zum Tragen und einfachen Aufhängen",
  "Karabiner mit Klettband als alternative Aufhängemethode",
  "Hochwertiger 3M-Reflexstreifen",
  "Kompaktes Packmaß zum einfachen Verstauen",
];

export const PRODUCTS = [
  {
    id: "duschtasche-rot",
    name: "Duschtasche rot",
    audience: "Für Einsatzkräfte, Camper & Outdoor",
    tagline: "Kulturbeutel und Tasche für Handtuch und Unterwäsche in einem: die All-in-one-Lösung.",
    quote: "Einsatzhygiene ist ein wichtiger Baustein zum Gesundheitsschutz",
    description:
      "Die Duschtasche vereint Kulturbeutel und Tasche für Handtuch und Unterwäsche. Durch den dreiteiligen Aufbau als Hängeregister kommt man jederzeit an alle wichtigen Utensilien heran. Wird die Tasche nicht benötigt, kann sie platzsparend zusammengerollt werden. Sie besteht aus wasserabweisender LKW-Plane und ist somit unempfindlich und leicht zu reinigen. Tragegriff und Klettband mit Karabiner ermöglichen unterschiedliche Aufhängeweisen.",
    price: 4950, // 49,50 €
    image: "img/duschtasche-rot.svg",
    badge: "Für Einsatz & Camping",
    details: ["Robuste, abwischbare LKW-Plane", "Hochwertiger 3M-Reflexstreifen", "Klettstreifen für Namensstreifen"],
  },
];

export const SHIPPING = {
  standard: { label: "Versand innerhalb Deutschlands", price: 495, minDays: 1, maxDays: 3 },
  // Ab diesem Warenwert ist der Versand kostenlos (null = nie kostenlos):
  freeFrom: null, // z. B. 10000 = ab 100 € versandkostenfrei
};

export function shippingCost(subtotal) {
  return SHIPPING.freeFrom !== null && subtotal >= SHIPPING.freeFrom ? 0 : SHIPPING.standard.price;
}

export function formatPrice(cents) {
  return (cents / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}
