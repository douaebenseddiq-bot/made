import { renderNav } from "../components/nav.js";
import { formatPrice } from "../components/product-card.js";
import { el } from "../components/dom.js";
import { getOrders, findProduct } from "../services/shop.js";

renderNav();
const orders = getOrders();
const newId = new URLSearchParams(location.search).get("new");
if (orders.some((o) => o.id === newId)) {
  document.querySelector("#message").textContent = `Simulated order ${newId} confirmed.`;
}

document.querySelector("#orders").append(...(orders.length
  ? orders.map((order) => el("section", {},
      el("h2", {}, order.id),
      el("p", {}, `${new Date(order.date).toLocaleDateString("en-IE")}, ${formatPrice(order.total)}`),
      el("ul", {}, ...order.items.map((i) => el("li", {},
        `${i.quantity} × ${findProduct(i.productId)?.name ?? "Removed product"}, ${formatPrice(i.unitPrice)} each`)))))
  : [el("p", {}, "No orders yet.")]));
