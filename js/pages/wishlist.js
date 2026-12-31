import { renderNav } from "../components/nav.js";
import { createProductCard } from "../components/product-card.js";
import { findProduct, getWishlist } from "../services/shop.js";

function render() {
  const cards = getWishlist().map((id) => createProductCard(findProduct(id)));
  document.querySelector("#wishlist").replaceChildren(...cards);
  document.querySelector("#empty").hidden = cards.length > 0;
}

document.addEventListener("wishlist:change", render);
renderNav();
render();
