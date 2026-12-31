import { products, creators, categories } from "../data/products.js";
import { renderNav } from "../components/nav.js";
import { site } from "../config.js";
import { icon, state } from "../components/ui.js";
import { el } from "../components/dom.js";
import { createProductCard } from "../components/product-card.js";

renderNav();
for (const node of document.querySelectorAll("[data-copy]")) node.textContent = site.home[node.dataset.copy];
document.querySelector(".hero a").insertAdjacentHTML("beforeend", icon("arrow"));

const featured = products.filter(p => p.featured);
const choices = document.querySelector("#choices");
function filter(id) {
  for (const button of choices.children) button.ariaPressed = button.value === id;
  const list = featured.filter(p => !id || p.categoryId === id);
  document.querySelector("#featured").replaceChildren(...(list.length ? list.map(createProductCard) : [state("Nothing here yet.")]));
}
for (const c of [{id:"",name:"All"}, ...categories.filter(c => featured.some(p => p.categoryId === c.id))]) {
  choices.append(el("button", {value: c.id, onclick: () => filter(c.id)}, c.name));
}
filter("");

for (const creator of creators) {
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = `creator.html?id=${creator.id}`;
  link.textContent = creator.name;
  if (creator.image) item.append(el("img", {src:creator.image, alt:"", width:110, height:110, loading:"lazy"}));
  item.append(link, Object.assign(document.createElement("p"), { textContent: creator.bio }));
  document.querySelector("#creators")?.append(item);
}
