import { renderNav } from "../components/nav.js";
import { site } from "../config.js";
import { t } from "../i18n.js";
import { state } from "../components/ui.js";
import { createTable } from "../components/data-table.js";
import { createProductCard } from "../components/product-card.js";
import { products, categories } from "../data/products.js";

renderNav();
const rate = document.querySelector("#rate");
if (rate) rate.textContent = `1 € ≈ ${site.dhPerEuro} DH`;
const form = document.querySelector("#contact");
form?.addEventListener("submit", event => {
  event.preventDefault();
  const {name, email, message} = Object.fromEntries(new FormData(form));
  form.querySelector("output").textContent = `${t("Preview only")}
${name} · ${email}
${message}`;
});
form?.addEventListener("input", () => { form.querySelector("output").textContent = ""; });

if (document.querySelector("#states")) {
  document.querySelector("#example").onclick = () => { document.querySelector("main input").value = ""; };
  if (products.length) document.querySelector(".product-grid").append(createProductCard(products[0]));
  document.querySelector("#states").append(state("Loading..."), state("Nothing here yet."), state("Please check this field.", true));
  document.querySelector("#table").append(createTable({name: "categories", rows: () => categories, filters: [],
    columns: [{label: "Name", get: c => t(c.name)}, {label: "Products", get: c => products.filter(p => p.categoryId === c.id).length}]
  }).root);
}
