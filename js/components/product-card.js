import { creators } from "../data/products.js";
import { getWishlist, toggleWishlist, quantityOf, setQuantity, findProduct } from "../services/shop.js";
import { renderNav } from "./nav.js";
import { el } from "./dom.js";
import { notify } from "./feedback.js";

export const formatPrice = (cents) =>
  new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" }).format(cents / 100);

export const creatorName = (id) =>
  creators.find((creator) => creator.id === id)?.name ?? "Unknown creator";

export function createProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const art = el("a", { href: `product.html?id=${product.id}`, tabIndex: -1, ariaHidden: "true" },
    el("img", { className: "product-card__art", src: product.images[0] ?? "", alt: "", loading: "lazy", decoding: "async", width: 400, height: 500 }));

  const title = document.createElement("h3");
  const link = document.createElement("a");
  link.href = `product.html?id=${encodeURIComponent(product.id)}`;
  link.textContent = product.name;
  title.append(link);

  const details = document.createElement("p");
  details.textContent = `${creatorName(product.creatorId)}, ${formatPrice(product.price)}`;

  card.append(art, title, details, createCartButton(product), " ", createWishButton(product.id));
  return card;
}

function paintWishButton(button) {
  const saved = getWishlist().includes(button.dataset.id);
  button.textContent = saved ? "♥ Saved" : "♡ Save";
  button.setAttribute("aria-pressed", saved);
}

function paintCartButton(button) {
  const product = findProduct(button.dataset.id);
  button.disabled = quantityOf(product.id) >= product.stock;
  button.textContent = product.stock === 0 ? "Sold out"
    : button.disabled ? "All stock in cart" : "Add to cart";
}

export function createWishButton(id) {
  const button = el("button", { type: "button", className: "button button--secondary" });
  button.dataset.action = "wish";
  button.dataset.id = id;
  paintWishButton(button);
  return button;
}

export function createCartButton(product) {
  const button = el("button", { type: "button", className: "button" });
  button.dataset.action = "add";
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
    const saved = setQuantity(id, quantityOf(id) + 1);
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
