import { site } from "../config.js";
import { renderNav } from "../components/nav.js";
import { findProduct } from "../services/shop.js";
import { el } from "../components/dom.js";
import { formatPrice, creatorName, createWishButton, createCartButton } from "../components/product-card.js";

renderNav();

const id = new URLSearchParams(window.location.search).get("id");
const product = findProduct(id);
const setText = (selector, text) => {
  const element = document.querySelector(selector);
  if (element) element.textContent = text;
};

if (product) {
  document.title = `${product.name} | ${site.brand}`;
  setText("#name", product.name);
  document.querySelector("#creator").append("By ",
    el("a", { href: `creator.html?id=${product.creatorId}` }, creatorName(product.creatorId)));
  setText("#price", formatPrice(product.price));
  setText("#description", product.description);
  setText("#stock", product.stock > 0 ? `${product.stock} in stock` : "Sold out");

  document.querySelector("#name").before(
    el("img", { className: "product-hero", src: product.images[0] ?? "", alt: `Artwork: ${product.name}` }));
  document.querySelector("#actions").append(createCartButton(product), " ", createWishButton(id));
} else {
  setText("#name", "Product not found");
  setText("#description", "Go to the catalog to choose a product.");
}
