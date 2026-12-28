import { renderNav } from "../components/nav.js";
import { createProductCard, formatPrice } from "../components/product-card.js";
import { el } from "../components/dom.js";
import { auth } from "../services/auth.js";
import { findProduct, getCart, getWishlist, cartTotal } from "../services/shop.js";

function renderCart() {
  const cart = getCart();
  const root = document.querySelector("#my-cart");
  if (!cart.length) return root.replaceChildren(el("p", {}, "Your cart is empty."));
  root.replaceChildren(
    el("ul", {}, ...cart.map((i) => el("li", {}, `${i.quantity} × ${findProduct(i.productId).name}`))),
    el("p", {}, `Total: ${formatPrice(cartTotal())}. `, el("a", { href: "cart.html" }, "Edit cart")));
}

function renderWishlist() {
  const cards = getWishlist().map((id) => createProductCard(findProduct(id)));
  document.querySelector("#wishlist").replaceChildren(...cards);
  document.querySelector("#empty").hidden = cards.length > 0;
}

const user = auth.currentUser();
if (!user) {
  location.replace("login.html");
} else {
  renderNav();
  for (const [label, value] of [["Name", user.name], ["Email", user.email], ["Account", user.role === "creator" ? "Creator" : "Client"]]) {
    document.querySelector("#info").append(el("dt", {}, label), el("dd", {}, value));
  }
  renderCart();
  renderWishlist();
  document.addEventListener("wishlist:change", renderWishlist);
  // Card buttons are handled on document first, so the cart is already updated here.
  window.addEventListener("click", (event) => {
    if (event.target.closest('[data-action="add"]')) renderCart();
  });
}
