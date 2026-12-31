import { renderNav } from "../components/nav.js";
import { formatPrice } from "../components/product-card.js";
import { getCart, findProduct, cartCount, cartTotal, placeOrder } from "../services/shop.js";

renderNav();
const form = document.querySelector("#checkout");
const summary = document.querySelector("#summary");

if (cartCount()) {
  summary.textContent = `${cartCount()} item(s), total ${formatPrice(cartTotal())}`;
  summary.before(...getCart().map(item => {
    const row = document.createElement("p");
    row.textContent = `${item.quantity} × ${findProduct(item.productId).name} ${item.size} · ${formatPrice(findProduct(item.productId).price * item.quantity)}`;
    return row;
  }));
} else {
  summary.textContent = "Your cart is empty.";
  form.hidden = true;
}

// The browser validates the fields before "submit" fires. Name and email are never stored.
form.addEventListener("submit", (event) => {
  event.preventDefault(); // stay in JavaScript instead of reloading
  const order = placeOrder();
  if (order) location.href = `orders.html?new=${order.id}`;
  else summary.textContent = "The order could not be saved.";
});
