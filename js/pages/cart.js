import { renderNav } from "../components/nav.js";
import { formatPrice } from "../components/product-card.js";
import { el } from "../components/dom.js";
import { getCart, findProduct, setQuantity, quantityOf, cartTotal } from "../services/shop.js";

const root = document.querySelector("#cart");

function row({ productId, quantity, size }, index) {
  const product = findProduct(productId);
  const max = product.stock - quantityOf(productId) + quantity;
  const input = el("input", { type: "number", min: 0, max, value: quantity });
  input.dataset.id = productId;
  input.dataset.size = size;
  const step = (label, change) => {
    const button = el("button", { type: "button", className: "button button--secondary",
      id: `${change}-${index}`, ariaLabel: `${label} quantity of ${product.name}`,
      disabled: quantity + change > max }, change > 0 ? "+" : "−");
    Object.assign(button.dataset, { action: "step", id: productId, size, quantity: quantity + change });
    return button;
  };
  const remove = el("button", { type: "button", className: "button button--secondary" }, "Remove");
  Object.assign(remove.dataset, { action: "remove", id: productId, size });
  const repeated = index > 0 && getCart()[index-1].productId === productId;
  return el("div", { className: "row" },
    repeated ? el("span", {}, product.name, " ", size) :
      el("a", { href: `product.html?id=${productId}` }, el("img", {src: product.images[0], alt: "", width: 80, height: 80}), product.name, el("small", {}, size)),
    el("label", { className: "field" }, `Quantity (max ${max})`, input),
    step("Decrease", -1), step("Increase", 1),
    el("span", {}, formatPrice(product.price * quantity)),
    remove);
}

function update(id, quantity, size) {
  setQuantity(id, quantity, size);
  renderNav();
  render();
}

function render() {
  const cart = getCart();
  if (!cart.length) {
    root.replaceChildren(el("p", {}, "Your cart is empty. ",
      el("a", { href: "catalog.html?stock=1" }, "Browse the catalog")));
    return;
  }
  root.replaceChildren(...cart.map(row),
    el("h2", {}, `Total: ${formatPrice(cartTotal())}`),
    el("a", { className: "button", href: "checkout.html" }, "Go to checkout"));
}

// One listener on the container survives every re-render of the rows.
root.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id, quantity } = button.dataset;
  if (action === "remove") update(id, 0, button.dataset.size);
  if (action === "step") {
    update(id, Number(quantity), button.dataset.size);
    document.getElementById(button.id)?.focus(); // keep keyboard users in place
  }
});
root.addEventListener("change", (event) => {
  if (event.target.matches("input[data-id]")) {
    update(event.target.dataset.id, event.target.valueAsNumber, event.target.dataset.size);
  }
});

renderNav();
render();
