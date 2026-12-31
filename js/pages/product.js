import { products } from "../data/products.js";
import { site } from "../config.js";
import { renderNav } from "../components/nav.js";
import { findProduct } from "../services/shop.js";
import { el } from "../components/dom.js";
import { createProductCard, formatPrice, creatorName, createWishButton, createCartButton } from "../components/product-card.js";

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

  const gallery = document.querySelector("#gallery");
  const art = el("img", { src: product.images[0], alt: product.name, width: 620, height: 620 });
  const frame = el("div", { className: "frame" }, art);
  const thumbs = el("div", { className: "thumbs" });
  const views = [...new Set(product.images)].map(src => ({src}));
  views.push({src: product.images[0], detail: true});
  views.forEach(({src, detail}, i) => {
    const button = el("button", { type: "button", ariaPressed: i === 0, title: detail ? "Details" : "View",
      onclick() {
        art.src = src;
        frame.classList.toggle("zoom", !!detail);
        for (const b of thumbs.children) b.ariaPressed = b === button;
      }
    }, el("img", {src, alt: detail ? "Details" : `Artwork ${i+1}`}));
    if (detail) button.className = "zoom";
    thumbs.append(button);
  });
  gallery.append(frame, thumbs);
  const add = createCartButton(product, product.sizes?.[0]);
  if (product.sizes?.length) {
    const group = el("fieldset", {}, el("legend", {}, "Size"));
    product.sizes.forEach((size, i) => group.append(el("label", {},
      el("input", {type:"radio", name:"size", value:size, checked:i === 0,
        onchange: () => { add.dataset.size = size; }}), el("bdi", {}, size))));
    document.querySelector("#sizes").append(group);
  }
  document.querySelector("#actions").append(add, createWishButton(id));
  const related = products.filter(p => p.id !== id && p.categoryId === product.categoryId).slice(0,4);
  if (related.length) document.querySelector("#related").append(el("h2", {}, "Related pieces"),
    el("div", {className:"product-grid"}, ...related.map(createProductCard)));
} else {
  document.querySelector(".detail").replaceChildren(el("h1", {}, "Product not found"), el("p", {}, "Go to the catalog to choose a product."));
}
