// Erstellt eine Stripe-Checkout-Sitzung. Der Browser schickt nur
// Produkt-IDs und Mengen; Preise werden hier aus products.js gelesen.
import Stripe from "stripe";
import { PRODUCTS, SHOP, SHIPPING, shippingCost } from "../../public/products.js";

export function buildSession(items, siteUrl) {
  if (!Array.isArray(items) || items.length === 0) throw new Error("Warenkorb ist leer.");

  const lineItems = [];
  let subtotal = 0;
  for (const { id, quantity } of items) {
    const product = PRODUCTS.find((p) => p.id === id);
    const qty = Number(quantity);
    if (!product) throw new Error(`Unbekanntes Produkt: ${id}`);
    if (!Number.isInteger(qty) || qty < 1 || qty > SHOP.maxQuantityPerProduct) {
      throw new Error(`Ungültige Menge für ${product.name}.`);
    }
    subtotal += product.price * qty;
    lineItems.push({
      quantity: qty,
      price_data: {
        currency: SHOP.currency,
        unit_amount: product.price,
        product_data: {
          name: product.name,
          description: product.tagline,
          images: siteUrl.startsWith("https://") && !product.image.endsWith(".svg")
            ? [`${siteUrl}/${product.image}`]
            : undefined,
          metadata: { product_id: product.id },
        },
      },
    });
  }

  const ship = SHIPPING.standard;
  const shipPrice = shippingCost(subtotal);

  return {
    mode: "payment",
    locale: "de",
    line_items: lineItems,
    shipping_address_collection: { allowed_countries: SHOP.shippingCountries },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          display_name: shipPrice === 0 ? `${ship.label}, kostenlos` : ship.label,
          fixed_amount: { amount: shipPrice, currency: SHOP.currency },
          delivery_estimate: {
            minimum: { unit: "business_day", value: ship.minDays },
            maximum: { unit: "business_day", value: ship.maxDays },
          },
        },
      },
    ],
    phone_number_collection: { enabled: false },
    billing_address_collection: "auto",
    // Rechnung/Beleg per E-Mail von Stripe:
    invoice_creation: { enabled: true },
    success_url: `${siteUrl}/danke.html?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${siteUrl}/?abgebrochen=1#warenkorb`,
  };
}

export default async (req) => {
  if (req.method !== "POST") return new Response("Method Not Allowed", { status: 405 });

  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return json({ error: "Shop ist noch nicht eingerichtet (STRIPE_SECRET_KEY fehlt)." }, 500);

  const siteUrl = (process.env.SITE_URL || process.env.URL || new URL(req.url).origin).replace(/\/$/, "");

  let params;
  try {
    const body = await req.json();
    params = buildSession(body.items, siteUrl);
  } catch (err) {
    return json({ error: err.message || "Ungültige Anfrage." }, 400);
  }

  try {
    const stripe = new Stripe(key);
    const session = await stripe.checkout.sessions.create(params);
    return json({ url: session.url });
  } catch (err) {
    console.error("Stripe-Fehler:", err);
    return json({ error: "Die Bezahlung konnte gerade nicht gestartet werden. Bitte versuche es erneut." }, 502);
  }
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export const config = { path: "/api/checkout" };
