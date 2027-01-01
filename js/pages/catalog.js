import { t } from "../i18n.js";
import { products, categories } from "../data/products.js";
import { renderNav } from "../components/nav.js";
import { createProductCard, creatorName } from "../components/product-card.js";
import { renderPager } from "../components/data-table.js";
import { el, debounce } from "../components/dom.js";

const search = document.querySelector("#search");
const category = document.querySelector("#category");
const sort = document.querySelector("#sort");

const stock = document.querySelector("#stock");

const PER_PAGE = 12;
let page = Math.trunc(Number(new URLSearchParams(location.search).get("page"))) || 1;
const sorters = {
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
  name: (a, b) => a.name.localeCompare(b.name),
};

// Always recompute from the full list, so clearing a filter restores items.
function render() {
  const term = search.value.trim().toLowerCase();
  const result = products.filter((p) =>
    (!stock.checked || p.stock > 0) &&
    (!category.value || p.categoryId === category.value) &&
    [p.name, t(p.description), t(creatorName(p.creatorId)), t(categories.find(c => c.id === p.categoryId)?.name ?? ""), ...p.tags].join(" ").toLowerCase().includes(term));
  if (sorters[sort.value]) result.sort(sorters[sort.value]);
  document.querySelector("#catalog").replaceChildren(...result.slice((page = Math.max(1, Math.min(page, Math.ceil(result.length / PER_PAGE)))) * PER_PAGE - PER_PAGE, page * PER_PAGE).map(createProductCard));
  renderPager(document.querySelector("#pager"), page, Math.ceil(result.length / PER_PAGE), (next) => { page = next; render(); });
  document.querySelector("#count").textContent =
    result.length ? `${result.length} results` : "No results. Try another search or category.";

  // Keep filters in the address, so reload, Back and shared links restore them.
  const params = new URLSearchParams();
  if (term) params.set("q", search.value.trim());
  if (category.value) params.set("category", category.value);
  if (sort.value) params.set("sort", sort.value);
  if (stock.checked) params.set("stock", "1");
  if (page > 1) params.set("page", page);
  history.replaceState(null, "", `${location.pathname}${params.size ? "?" : ""}${params}`);
}

renderNav();
category.append(...categories.map((c) => el("option", { value: c.id }, c.name)));
const start = new URLSearchParams(location.search);
search.value = start.get("q") ?? "";
category.value = start.get("category") ?? "";
sort.value = start.get("sort") ?? "";
stock.checked = start.has("stock");

document.querySelector("#clear").addEventListener("click", () => {
  search.value = category.value = sort.value = "";
  stock.checked = false;
  refilter();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.target.matches("input, select, textarea")) return;
  event.preventDefault();
  search.focus();
});
const refilter = () => { page = 1; render(); };
stock.addEventListener("change", refilter);
search.addEventListener("input", debounce(refilter));
category.addEventListener("change", refilter);
sort.addEventListener("change", refilter);
render();
