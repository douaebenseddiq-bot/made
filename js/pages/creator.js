import { site } from "../config.js";
import { creators, products } from "../data/products.js";
import { renderNav } from "../components/nav.js";
import { createProductCard } from "../components/product-card.js";

renderNav();
const id = new URLSearchParams(location.search).get("id");
const creator = creators.find((c) => c.id === id);
document.querySelector("#name").textContent = creator?.name ?? "Creator not found";
document.querySelector("#bio").textContent = creator?.bio ?? "Choose a creator from the homepage.";
document.title = `${creator?.name ?? "Creator not found"} | ${site.brand}`;
const works = products.filter(p => p.creatorId === id);
const grid = document.querySelector("#works");
if (works.length) grid.append(...works.map(createProductCard));
else if (creator) grid.textContent = "Nothing here yet.";
