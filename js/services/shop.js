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

// Stock is shared across sizes. Normalize old, unsized carts as the first variant.
export function getCart() {
  const cart = [];
  for (const item of read("made.cart")) {
    const p = findProduct(item?.productId);
    if (!p || !Number.isInteger(item.quantity) || item.quantity <= 0) continue;
    const size = p.sizes?.includes(item.size) ? item.size : p.sizes?.[0] ?? "";
    const used = cart.filter(i => i.productId === p.id).reduce((n,i) => n + i.quantity, 0);
    const quantity = Math.min(p.stock - used, item.quantity);
    if (quantity <= 0) continue;
    const line = cart.find(i => i.productId === p.id && i.size === size);
    if (line) line.quantity += quantity;
    else cart.push({ productId: p.id, size, quantity });
  }
  return cart;
}

export const quantityOf = (id, size) => getCart()
  .filter(i => i.productId === id && (size === undefined || size === i.size))
  .reduce((n,i) => n + i.quantity, 0);

export function setQuantity(productId, quantity, size = "") {
  const product = findProduct(productId);
  if (!product || !Number.isFinite(quantity)) return false;
  const cart = getCart().filter(i => i.productId !== productId || i.size !== size);
  const available = product.stock - quantityOf(productId) + quantityOf(productId, size);
  const safe = Math.min(Math.trunc(quantity), available);
  if (safe > 0) cart.push({ productId, size, quantity: safe });
  cart.sort((a,b) => a.productId.localeCompare(b.productId) || a.size.localeCompare(b.size));
  return write("made.cart", cart);
}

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
    const size = item?.size ?? findProduct(item?.productId)?.sizes?.[0] ?? "";
    if (item?.quantity > 0) setQuantity(item.productId, quantityOf(item.productId, size) + item.quantity, size);
  }
  write("made.wishlist", [...new Set([...getWishlist(), ...guest("made.wishlist").filter(findProduct)])]);
  write("made.orders", [...guest("made.orders"), ...getOrders()]);
  ["made.cart", "made.wishlist", "made.orders"].forEach((key) => localStorage.removeItem(key));
}
