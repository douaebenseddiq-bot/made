import { renderNav } from "../components/nav.js";
import { formatPrice } from "../components/product-card.js";
import { el } from "../components/dom.js";
import { getCart, findProduct, setQuantity, cartTotal } from "../services/shop.js";

const root = document.querySelector("#cart");

function row({ productId, quantity }) {
  const product = findProduct(productId);
  const input = el("input", { type: "number", min: 0, max: product.stock, value: quantity });
  input.dataset.id = productId;
  const step = (label, change) => {
    const button = el("button", { type: "button", className: "button button--secondary",
      id: `${change}-${productId}`, ariaLabel: `${label} quantity of ${product.name}`,
      disabled: quantity + change > product.stock }, change > 0 ? "+" : "−");
    Object.assign(button.dataset, { action: "step", id: productId, quantity: quantity + change });
    return button;
  };
  const remove = el("button", { type: "button", className: "button button--secondary" }, "Remove");
  Object.assign(remove.dataset, { action: "remove", id: productId });
  return el("div", { className: "row" },
    el("a", { href: `product.html?id=${productId}` }, product.name),
    el("label", { className: "field" }, `Quantity (max ${product.stock})`, input),
    step("Decrease", -1), step("Increase", 1),
    el("span", {}, formatPrice(product.price * quantity)),
    remove);
}

function update(id, quantity) {
  setQuantity(id, quantity);
  renderNav();
  render();
}

function render() {
  const cart = getCart();
  if (!cart.length) {
    root.replaceChildren(el("p", {}, "Your cart is empty. ",
      el("a", { href: "catalog.html" }, "Browse the catalog")));
    return;
  }
  root.replaceChildren(...cart.map(row),
    el("h2", {}, `Total: ${formatPrice(cartTotal())}`),
    el("a", { href: "checkout.html" }, "Go to checkout"));
}

// One listener on the container survives every re-render of the rows.
root.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id, quantity } = button.dataset;
  if (action === "remove") update(id, 0);
  if (action === "step") {
    update(id, Number(quantity));
    document.getElementById(button.id)?.focus(); // keep keyboard users in place
  }
});
root.addEventListener("change", (event) => {
  if (event.target.matches("input[data-id]")) {
    update(event.target.dataset.id, event.target.valueAsNumber);
  }
});

renderNav();
render();
