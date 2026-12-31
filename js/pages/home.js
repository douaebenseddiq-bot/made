import { products, creators } from "../data/products.js";
import { renderNav } from "../components/nav.js";
import { auth } from "../services/auth.js";
import { createProductCard } from "../components/product-card.js";

renderNav();
if (auth.currentUser()) document.querySelector("#signup-cta")?.remove();

document.querySelector("#featured")
  ?.append(...products.filter((product) => product.featured).map(createProductCard));

for (const creator of creators) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = `creator.html?id=${creator.id}`;
  link.textContent = creator.name;
  item.append(link, Object.assign(document.createElement("p"), { textContent: creator.bio }));
  document.querySelector("#creators")?.append(item);
}
