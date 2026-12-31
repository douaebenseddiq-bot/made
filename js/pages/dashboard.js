import { products, categories, creators } from "../data/products.js";
import { el } from "../components/dom.js";
import { auth } from "../services/auth.js";
import { allOrders } from "../services/manage.js";
import { formatPrice, creatorName } from "../components/product-card.js";
import { line, area, columns, doughnut, pie, chartCard } from "../components/charts.js";
import { downloadCSV } from "../components/data-table.js";
import { t } from "../i18n.js";

// Cancelled orders are not sales. One entry per order line.
function sales(days, categoryId) {
  const since = days ? new Date().setUTCHours(0, 0, 0, 0) - (days - 1) * 864e5 : 0;
  return allOrders()
    .filter(({ order }) => order.status !== "Cancelled" && new Date(order.date) >= since)
    .flatMap(({ order, key }) => order.items.map((i) => ({
      id: order.id,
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

const STATUSES = ["Pending", "Shipped", "Cancelled"];
const DAY = 864e5;

export function mount(root) {
  const select = (label, options) => {
    const input = el("select", {}, ...options.map(([value, text]) => el("option", { value }, text)));
    return [el("label", { className: "field" }, label, input), input];
  };
  const [periodField, period] = select("Period", [["0", "All time"], ["7", "Last 7 days"], ["30", "Last 30 days"], ["90", "Last 90 days"]]);
  const [categoryField, category] = select("Category", [["", "All"]]);
  const [chartField, chartType] = select("Chart type", [["all","Overview"], ["0","Line"], ["1","Bar"], ["2","Donut"], ["3","Pie"], ["4","Area"]]);
  chartType.id = "chart-type";
  const exportButton = el("button", { type: "button", className: "button button--secondary" }, "Export CSV");
  const stats = el("ul", { className: "makers" });
  const grid = el("div", { className: "chart-grid" });
  root.append(el("h1", {}, "Dashboard"),
    el("div", { className: "filters" }, periodField, categoryField, chartField, exportButton), stats, grid);

  const current = () => sales(Number(period.value), category.value);

  // Every day in the range, including days with no sales, so trends are honest.
  function daily(list, days) {
    const today = new Date().toISOString().slice(0, 10);
    const first = days ? new Date(Date.parse(today) - (days - 1) * DAY).toISOString().slice(0, 10)
      : list.reduce((min, s) => (s.date < min ? s.date : min), today);
    const out = [];
    for (let time = Date.parse(first); time <= Date.parse(today); time += DAY) {
      const date = new Date(time).toISOString().slice(0, 10);
      const mine = list.filter((s) => s.date === date);
      out.push({ date, revenue: mine.reduce((n, s) => n + s.total, 0), orders: new Set(mine.map((s) => s.id)).size,
        units: mine.reduce((n, s) => n + s.quantity, 0) });
    }
    return out;
  }

  function render() {
    const chosen = category.value;
    category.replaceChildren(el("option", { value: "" }, "All"),
      ...categories.map((c) => el("option", { value: c.id }, c.name)));
    category.value = categories.some((c) => c.id === chosen) ? chosen : "";
    const days = Number(period.value), list = current();
    const inCategory = products.filter((p) => !category.value || p.categoryId === category.value);
    const cards = [["Revenue", formatPrice(list.reduce((n, s) => n + s.total, 0)), "manage.html?entity=orders"],
      ["Products", inCategory.length, "studio.html"], ["Categories", categories.length, "manage.html?entity=categories"],
      ["Creators", creators.length, "manage.html?entity=creators"], ["Orders", new Set(list.map(s => s.id)).size, "manage.html?entity=orders"],
      ["Users", auth.users().length, "manage.html?entity=users"]];
    stats.replaceChildren(...cards.map(([label, count, href]) =>
      el("li", {}, el("strong", {}, String(count)), el("p", {}, label))));

    const has = list.length > 0, series = daily(list, days);
    const units = group(list, (s) => s.product?.name ?? t("Removed product"), (s) => s.quantity).slice(0, 5);
    const since = days ? Date.parse(new Date().toISOString().slice(0, 10)) - (days - 1) * DAY : 0;
    const orders = allOrders().map((o) => o.order).filter((o) => Date.parse(o.date) >= since &&
      (!category.value || o.items.some((i) => inCategory.some((p) => p.id === i.productId))));
    const statuses = STATUSES.map((status) => {
      const n = orders.filter((o) => (o.status ?? "Pending") === status).length;
      return [t(status), n, `${t(status)}: ${n}`];
    });
    const shares = categories.map((c) => {
      const n = products.filter((p) => p.categoryId === c.id).length;
      return [t(c.name), n, `${t(c.name)}: ${n}`];
    });
    const chosenName = categories.find((c) => c.id === category.value)?.name;
    grid.replaceChildren(
      chartCard("Revenue over time", has && line(series.map((d) => [d.date, d.revenue,
        `${d.date}: ${formatPrice(d.revenue)}, ${t("Units")}: ${d.units}`]), v => `${Number((v / 100).toFixed(2))} €`, t("Date")), ["1", "Revenue"]),
      chartCard("Units sold by product", has && columns(units.map(([name, n]) => [name, n, `${name}: ${n}`]),
        (v) => (Number.isInteger(v) ? String(v) : ""), t("Product")), ["1", "Units"]),
      chartCard("Orders by status", orders.length && doughnut(statuses)),
      chartCard("Products by category", products.length && pie(shares, chosenName && t(chosenName)), null,
        "Current catalog. The period does not apply."),
      chartCard("Order volume over time", has && area(series.map((d) => [d.date, d.orders, `${d.date}: ${d.orders}`]),
        (v) => (Number.isInteger(v) ? String(v) : ""), t("Date")), ["2", "Orders"]));
    const charts = [...grid.children];
    if (chartType.value !== "all") grid.replaceChildren(charts[Number(chartType.value)]);
    else {
      grid.replaceChildren(charts[0], charts[3]);
      if (has) grid.append(charts[1], charts[4]);
      if (orders.length) grid.append(charts[2]);
    }
  }
  chartType.addEventListener("change", render);
  period.addEventListener("change", render);
  category.addEventListener("change", render);
  exportButton.addEventListener("click", () => downloadCSV("sales", [["Date", "Client", "Product", "Creator", "Quantity", "Total"].map(t),
    ...current().map((s) => [s.date, s.client, s.product?.name ?? t("Removed product"),
      s.product ? creatorName(s.product.creatorId) : "", s.quantity, formatPrice(s.total)])]));
  render();
  return { title: "Dashboard", refresh: render };
}
