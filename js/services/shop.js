// The only file that touches localStorage. Pages call these functions.
import { products } from "../data/products.js";
import { auth } from "./auth.js";

// Each account has its own cart, wishlist and orders. Guests share the plain key.
function keyFor(key) {
  const user = auth.currentUser();
  return user ? `${key}.${user.id}` : key;
}

function read(key) {
  try {
    const value = JSON.parse(localStorage.getItem(keyFor(key)));
    return Array.isArray(value) ? value : [];
  } catch {
    return []; // damaged or blocked storage
  }
}

function write(key, value) {
  try {
    localStorage.setItem(keyFor(key), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export const findProduct = (id) => products.find((p) => p.id === id);

// Stored data can be stale or edited, so validate it on every read.
export const getCart = () =>
  read("made.cart").filter((item) => {
    const product = findProduct(item?.productId);
    return product && Number.isInteger(item.quantity) &&
      item.quantity > 0 && item.quantity <= product.stock;
  });

export function setQuantity(productId, quantity) {
  const product = findProduct(productId);
  if (!product) return false;
  const safe = Math.max(0, Math.min(Math.trunc(quantity) || 0, product.stock));
  const cart = getCart().filter((item) => item.productId !== productId);
  if (safe > 0) cart.push({ productId, quantity: safe });
  cart.sort((a, b) => a.productId.localeCompare(b.productId));
  return write("made.cart", cart);
}

export const quantityOf = (id) => getCart().find((i) => i.productId === id)?.quantity ?? 0;
export const cartCount = () => getCart().reduce((sum, i) => sum + i.quantity, 0);
export const cartTotal = () =>
  getCart().reduce((sum, i) => sum + findProduct(i.productId).price * i.quantity, 0);

export const getWishlist = () => read("made.wishlist").filter(findProduct);
export function toggleWishlist(id) {
  const list = getWishlist();
  return write("made.wishlist", list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
}

export const getOrders = () => read("made.orders").filter((o) => Array.isArray(o?.items));
export function placeOrder() {
  const items = getCart().map((i) => ({ ...i, unitPrice: findProduct(i.productId).price }));
  if (!items.length) return null;
  const order = { id: `M-${Date.now()}`, items, total: cartTotal(), date: new Date().toISOString() };
  if (!write("made.orders", [order, ...getOrders()])) return null;
  write("made.cart", []);
  return order;
}

// After log in or sign up, move what the guest saved into the account.
export function mergeGuestData() {
  if (!auth.currentUser()) return;
  const guest = (key) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  };
  for (const item of guest("made.cart")) {
    setQuantity(item?.productId, quantityOf(item?.productId) + item?.quantity);
  }
  write("made.wishlist", [...new Set([...getWishlist(), ...guest("made.wishlist").filter(findProduct)])]);
  write("made.orders", [...guest("made.orders"), ...getOrders()]);
  ["made.cart", "made.wishlist", "made.orders"].forEach((key) => localStorage.removeItem(key));
}
