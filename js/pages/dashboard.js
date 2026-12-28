import { products, categories, creators } from "../data/products.js";
import { renderNav } from "../components/nav.js";
import { renderSidebar } from "../components/sidebar.js";
import { el } from "../components/dom.js";
import { auth } from "../services/auth.js";
import { allOrders } from "../services/manage.js";
import { formatPrice, creatorName } from "../components/product-card.js";
import { line, columns, bars, doughnut, scatter, chartCard } from "../components/charts.js";
import { downloadCSV } from "../components/data-table.js";
import { t } from "../i18n.js";

// Cancelled orders are not sales. One entry per order line.
function sales(days, categoryId) {
  const since = days ? new Date().setHours(0, 0, 0, 0) - (days - 1) * 864e5 : 0;
  return allOrders()
    .filter(({ order }) => order.status !== "Cancelled" && new Date(order.date) >= since)
    .flatMap(({ order, key }) => order.items.map((i) => ({
      date: order.date.slice(0, 10),
      client: auth.users().find((u) => key.endsWith(`.${u.id}`))?.name ?? t("Guest"),
      product: products.find((p) => p.id === i.productId),
      quantity: i.quantity,
      total: i.quantity * i.unitPrice,
    })))
    .filter((s) => !categoryId || s.product?.categoryId === categoryId);
}

const group = (list, key, value = (s) => s.total) => {
  const map = new Map();
  for (const s of list) map.set(key(s), (map.get(key(s)) ?? 0) + value(s));
  return [...map].sort((a, b) => b[1] - a[1]);
};

function start() {
  renderNav();
  renderSidebar();
  const select = (label, options) => {
    const input = el("select", {}, ...options.map(([value, text]) => el("option", { value }, text)));
    return [el("label", { className: "field" }, label, input), input];
  };
  const [periodField, period] = select("Period", [["0", "All time"], ["7", "Last 7 days"], ["30", "Last 30 days"], ["90", "Last 90 days"]]);
  const [categoryField, category] = select("Category", [["", "All"], ...categories.map((c) => [c.id, c.name])]);
  const exportButton = el("button", { type: "button", className: "button button--secondary" }, "Export CSV");
  const stats = el("ul", { className: "makers" });
  const grid = el("div", { className: "chart-grid" });
  document.querySelector("#content").append(
    el("div", { className: "filters" }, periodField, categoryField, exportButton), stats, grid);

  const current = () => sales(Number(period.value), category.value);
  function render() {
    const list = current();
    const sum = list.reduce((n, s) => n + s.total, 0);
    const cards = [["Revenue", formatPrice(sum), "manage.html?entity=orders"],
      ["Products", products.filter((p) => !category.value || p.categoryId === category.value).length, "studio.html"],
      ["Categories", categories.length, "manage.html?entity=categories"],
      ["Creators", creators.length, "manage.html?entity=creators"],
      ["Orders", allOrders().length, "manage.html?entity=orders"],
      ["Users", auth.users().length, "manage.html?entity=users"]];
    stats.replaceChildren(...cards.map(([label, count, href]) =>
      el("li", {}, el("a", { href }, String(count)), el("p", {}, label))));
    const has = list.length > 0;
    const byDay = group(list, (s) => s.date).sort((a, b) => a[0].localeCompare(b[0]));
    const points = products.filter((p) => !category.value || p.categoryId === category.value).map((p) =>
      [p.name, p.price / 100, list.filter((s) => s.product?.id === p.id).reduce((n, s) => n + s.quantity, 0)]);
    grid.replaceChildren(
      chartCard("Revenue over time", has && line(byDay, formatPrice) || null),
      chartCard("Units sold by product", has && columns(group(list, (s) => s.product?.name ?? t("Removed product"), (s) => s.quantity).slice(0, 5), String) || null),
      chartCard("Revenue by category", has && doughnut(group(list, (s) => categories.find((c) => c.id === s.product?.categoryId)?.name ?? "?"), formatPrice) || null),
      chartCard("Top clients", has && bars(group(list, (s) => s.client), formatPrice) || null),
      chartCard("Price and units sold", scatter(points, t("Price"), t("Units"))));
  }
  period.addEventListener("change", render);
  category.addEventListener("change", render);
  exportButton.addEventListener("click", () => downloadCSV("sales", [["Date", "Client", "Product", "Creator", "Quantity", "Total"].map(t),
    ...current().map((s) => [s.date, s.client, s.product?.name ?? t("Removed product"),
      s.product ? creatorName(s.product.creatorId) : "", s.quantity, formatPrice(s.total)])]));
  render();
}

if (!auth.can("data:manage")) location.replace("creator-login.html");
else start();
