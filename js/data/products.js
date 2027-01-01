import { state } from "../components/ui.js";
// Fictional demo data lives in data/products.json. Prices are in euro cents.
// Creators' changes are kept in this browser and replace the demo list.
// Append only new batches to an older Studio snapshot. Remember the import so
// a later Studio deletion stays deleted, including across page reloads.
function saved(key, seed) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    const marker = key + ".imported";
    if (!Array.isArray(list)) {
      const current = [...new Set(seed.map(item => item.batch).filter(Boolean))];
      if (current.length) localStorage.setItem(marker, JSON.stringify(current));
      return seed;
    }
    const batches = new Set(JSON.parse(localStorage.getItem(marker) || "[]"));
    const fresh = seed.filter(item => item.batch && !batches.has(item.batch));
    if (!fresh.length) return list;
    const ids = new Set(list.map(item => item.id));
    const merged = [...fresh.filter(item => !ids.has(item.id)), ...list];
    try {
      localStorage.setItem(key, JSON.stringify(merged));
      localStorage.setItem(marker, JSON.stringify([...new Set([...batches, ...fresh.map(item => item.batch)])]));
    } catch { /* Keep this view usable even if storage is full. */ }
    return merged;
  } catch {
    return seed;
  }
}

async function loadData() {
  const message = state("Loading...");
  // Only show the message if loading is slow, so it never flashes.
  const slow = setTimeout(() => document.body.prepend(message), 400);

  try {
    const response = await fetch("data/products.json");
    // fetch only rejects on network errors, so check for 404 and friends too.
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (![data.products,data.categories,data.creators].every(Array.isArray)) throw new Error("Invalid catalog");
    clearTimeout(slow);
    message.remove();
    data.products = saved("made.catalog", data.products);
    data.categories = saved("made.categories", data.categories);
    data.creators = saved("made.creators", data.creators);
    return data;
  } catch (error) {
    console.error(error);
    clearTimeout(slow);
    document.body.prepend(message);
    message.replaceWith(state("Products could not be loaded. Please reload the page.", true));
    return { categories: [], creators: [], products: [] };
  }
}

// Modules that import these wait until the data has arrived.
export const { categories, creators, products } = await loadData();
