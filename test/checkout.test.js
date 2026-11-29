import assert from "node:assert/strict";
import handler, { buildSession } from "../netlify/functions/checkout.js";

const url = "https://shop.example";
import { PRODUCTS, SHIPPING, shippingCost } from "../public/products.js";
const [A] = PRODUCTS;
// Preise kommen aus products.js, nicht vom Browser
let s = buildSession([{ id: A.id, quantity: 2 }], url);
assert.equal(s.line_items[0].price_data.unit_amount, A.price);
assert.equal(s.line_items[0].quantity, 2);
assert.equal(s.shipping_options[0].shipping_rate_data.fixed_amount.amount, shippingCost(A.price * 2));
assert.equal(PRODUCTS.length, 1);
assert.equal(A.price, 4950);
assert.equal(SHIPPING.standard.price, 495);
// Versandregel
if (SHIPPING.freeFrom === null) assert.equal(shippingCost(10 ** 7), SHIPPING.standard.price);
else assert.equal(shippingCost(SHIPPING.freeFrom), 0);
assert.equal(s.success_url, "https://shop.example/danke.html?session_id={CHECKOUT_SESSION_ID}");
// Ungültige Eingaben
assert.throws(() => buildSession([], url), /leer/);
assert.throws(() => buildSession([{ id: "hack", quantity: 1 }], url), /Unbekannt/);
assert.throws(() => buildSession([{ id: A.id, quantity: 0 }], url), /Menge/);
assert.throws(() => buildSession([{ id: A.id, quantity: 99 }], url), /Menge/);
assert.throws(() => buildSession([{ id: A.id, quantity: 1.5 }], url), /Menge/);
// Handler
const post = (body) => new Request("http://x/api/checkout", { method: "POST", body: JSON.stringify(body) });
assert.equal((await handler(new Request("http://x/api/checkout"))).status, 405);
delete process.env.STRIPE_SECRET_KEY;
assert.equal((await handler(post({ items: [] }))).status, 500);
process.env.STRIPE_SECRET_KEY = "sk_test_dummy";
assert.equal((await handler(post({ items: [{ id: "x", quantity: 1 }] }))).status, 400);
console.log("Alle Tests bestanden.");
