import { state } from "../components/ui.js";
// Fictional demo data lives in data/products.json. Prices are in euro cents.
// Creators' changes are kept in this browser and replace the demo list.
function saved(key) {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list : null;
  } catch {
    return null;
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
    data.products = saved("made.catalog") ?? data.products;
    data.categories = saved("made.categories") ?? data.categories;
    data.creators = saved("made.creators") ?? data.creators;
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
