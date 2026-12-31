import { creators } from "../data/products.js";
import { getWishlist, toggleWishlist, quantityOf, setQuantity, findProduct } from "../services/shop.js";
import { renderNav } from "./nav.js";
import { el } from "./dom.js";
import { notify } from "./feedback.js";

import { site } from "../config.js";
import { icon } from "./ui.js";
import { t, lang } from "../i18n.js";

const amount = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
export const formatPrice = cents =>
  `${amount.format(cents / 100)} € · ≈ ${amount.format(Math.round(cents * site.dhPerEuro) / 100)} DH`;

export const creatorName = (id) =>
  creators.find((creator) => creator.id === id)?.name ?? "Unknown creator";

export function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const link = el("a", { href: `product.html?id=${encodeURIComponent(product.id)}` },
    el("img", { className: "product-card__art", src: product.images[0], alt: "", loading: "lazy", width: 620, height: 620 }),
    el("h3", {}, product.name));
  card.append(link, createWishButton(product.id), el("p", {}, creatorName(product.creatorId)),
    el("bdi", {}, formatPrice(product.price)), createCartButton(product));
  return card;
}

function paintWishButton(button) {
  const saved = getWishlist().includes(button.dataset.id);
  button.innerHTML = icon("wish");
  button.ariaLabel = t(saved ? "Remove from wishlist" : "Save to wishlist");
  button.setAttribute("aria-pressed", saved);
}

function paintCartButton(button) {
  const product = findProduct(button.dataset.id);
  button.disabled = quantityOf(product.id) >= product.stock;
  button.textContent = product.stock === 0 ? "Sold out"
    : button.disabled ? "All stock in cart" : product.sizes?.length && !button.dataset.size ? "Choose a size" : "Add to cart";
}

export function createWishButton(id) {
  const button = el("button", { type: "button", className: "button button--secondary" });
  button.dataset.action = "wish";
  button.dataset.id = id;
  paintWishButton(button);
  return button;
}

export function createCartButton(product, size = "") {
  const button = el("button", { type: "button", className: "button" });
  button.dataset.action = "add";
  button.dataset.size = size;
  button.dataset.id = product.id;
  paintCartButton(button);
  return button;
}

// Event delegation: one listener handles every card button, including ones added later.
document.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;

  if (action === "add") {
    const size = button.dataset.size;
    if (findProduct(id).sizes?.length && !size) {
      location.href = `product.html?id=${encodeURIComponent(id)}`;
      return;
    }
    const saved = setQuantity(id, quantityOf(id, size) + 1, size);
    notify(saved ? `${findProduct(id).name} added to cart` : "Your browser blocked saving.");
    renderNav();
    paintCartButton(button);
  }

  if (action === "wish") {
    if (!toggleWishlist(id)) return notify("Your browser blocked saving.");
    notify(getWishlist().includes(id) ? "Saved to wishlist" : "Removed from wishlist");
    paintWishButton(button);
    renderNav(); // refresh the counter
    document.dispatchEvent(new CustomEvent("wishlist:change"));
  }
});
