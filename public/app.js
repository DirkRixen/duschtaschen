import { PRODUCTS, FEATURES, SHOP, SHIPPING, shippingCost, formatPrice } from "./products.js";

const $ = (sel) => document.querySelector(sel);
const STORAGE_KEY = "cart-v1";

// ---------- Warenkorb-Zustand ----------
let cart = loadCart();

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
    const clean = {};
    for (const p of PRODUCTS) {
      const q = Number(raw[p.id]);
      if (Number.isInteger(q) && q > 0) clean[p.id] = Math.min(q, SHOP.maxQuantityPerProduct);
    }
    return clean;
  } catch {
    return {};
  }
}

function saveCart() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch { /* privater Modus */ }
}

function setQty(id, qty) {
  qty = Math.max(0, Math.min(SHOP.maxQuantityPerProduct, qty));
  if (qty === 0) delete cart[id];
  else cart[id] = qty;
  saveCart();
  renderCart();
}

// ---------- Darstellung ----------
function renderProducts() {
  $("[data-products]").classList.toggle("products-single", PRODUCTS.length === 1);
  $("[data-products]").innerHTML = PRODUCTS.map((p) => `
    <article class="product">
      <div class="product-media">
        ${p.badge ? `<span class="badge">${p.badge}</span>` : ""}
        <img src="${p.image}" alt="${p.name}" width="800" height="800" loading="lazy">
      </div>
      <div class="product-body">
        <div class="product-top">
          <div><p class="audience">${p.audience}</p><h3>${p.name}</h3></div>
          <p class="price">${formatPrice(p.price)}</p>
        </div>
        <p class="tagline">${p.tagline}</p>
        ${p.quote ? `<blockquote class="quote">„${p.quote}“</blockquote>` : ""}
        <p class="price-note">${SHOP.vatNote}, zzgl. <a href="versand.html">Versand</a><br>${SHOP.deliveryTime}</p>
        <p class="desc">${p.description}</p>
        <ul class="details">${p.details.map((d) => `<li>${d}</li>`).join("")}</ul>
        <button class="btn btn-dark btn-block" data-add="${p.id}">In den Warenkorb</button>
      </div>
    </article>`).join("");
}

function renderCart() {
  const entries = PRODUCTS.filter((p) => cart[p.id]).map((p) => ({ ...p, qty: cart[p.id] }));
  const count = entries.reduce((n, e) => n + e.qty, 0);
  const subtotal = entries.reduce((s, e) => s + e.price * e.qty, 0);
  const ship = shippingCost(subtotal);

  $("[data-cart-count]").textContent = count;
  $("[data-cart-count]").classList.toggle("has-items", count > 0);
  $("[data-cart-empty]").hidden = count > 0;
  $("[data-cart-filled]").hidden = count === 0;
  if (count === 0) return;

  $("[data-cart-items]").innerHTML = entries.map((e) => `
    <li class="cart-item">
      <img src="${e.image}" alt="" width="64" height="64">
      <div class="ci-info">
        <strong>${e.name}</strong>
        <span>${formatPrice(e.price)} pro Stück</span>
      </div>
      <div class="qty" role="group" aria-label="Menge ${e.name}">
        <button data-dec="${e.id}" aria-label="Eins weniger">−</button>
        <span aria-live="polite">${e.qty}</span>
        <button data-inc="${e.id}" aria-label="Eins mehr" ${e.qty >= SHOP.maxQuantityPerProduct ? "disabled" : ""}>+</button>
      </div>
      <span class="ci-total">${formatPrice(e.price * e.qty)}</span>
    </li>`).join("");

  $("[data-subtotal]").textContent = formatPrice(subtotal);
  $("[data-shipping]").textContent = ship === 0 ? "kostenlos" : formatPrice(ship);
  $("[data-total]").textContent = formatPrice(subtotal + ship);

  const hint = $("[data-free-hint]");
  if (SHIPPING.freeFrom !== null && ship > 0) {
    hint.hidden = false;
    hint.textContent = `Noch ${formatPrice(SHIPPING.freeFrom - subtotal)} bis zum kostenlosen Versand.`;
  } else hint.hidden = true;
}

function showNotice(text, kind = "info") {
  const n = $("[data-notice]");
  n.textContent = text;
  n.className = `notice notice-${kind}`;
  n.hidden = false;
}

// ---------- Bezahlen ----------
async function checkout(btn) {
  btn.disabled = true;
  const label = btn.textContent;
  btn.textContent = "Weiterleitung zu Stripe …";
  try {
    const items = Object.entries(cart).map(([id, quantity]) => ({ id, quantity }));
    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.url) throw new Error(data.error || "Unbekannter Fehler.");
    window.location.href = data.url;
  } catch (err) {
    showNotice(err.message, "error");
    btn.textContent = label;
    btn.disabled = !$("[data-consent]").checked;
  }
}

// ---------- Ereignisse ----------
document.addEventListener("click", (ev) => {
  const t = ev.target.closest("button");
  if (!t) return;
  if (t.dataset.add) {
    setQty(t.dataset.add, (cart[t.dataset.add] || 0) + 1);
    t.textContent = "✓ Hinzugefügt";
    setTimeout(() => (t.textContent = "In den Warenkorb"), 1400);
  } else if (t.dataset.inc) setQty(t.dataset.inc, cart[t.dataset.inc] + 1);
  else if (t.dataset.dec) setQty(t.dataset.dec, cart[t.dataset.dec] - 1);
  else if ("checkout" in t.dataset) checkout(t);
});

document.addEventListener("change", (ev) => {
  if (ev.target.matches("[data-consent]")) $("[data-checkout]").disabled = !ev.target.checked;
});

// ---------- Start ----------
renderProducts();
$("[data-features]").innerHTML = FEATURES.map((f) => `<li>${f}</li>`).join("");
$("[data-total-note]").textContent = SHOP.vatShort;
renderCart();
$("[data-year]").textContent = new Date().getFullYear();
const freeText = SHIPPING.freeFrom !== null
  ? `Gratis Versand ab ${formatPrice(SHIPPING.freeFrom).replace(",00", "")}`
  : SHOP.deliveryTime;
$("[data-free-shipping]").textContent = freeText;
$("[data-announcement]").textContent = freeText;
if (new URLSearchParams(location.search).has("abgebrochen")) {
  showNotice("Die Bezahlung wurde abgebrochen. Dein Warenkorb ist noch da.");
}
