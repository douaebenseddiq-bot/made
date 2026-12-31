export function allOrders() {
  return Object.keys(localStorage)
    .filter((key) => key === "made.orders" || key.startsWith("made.orders."))
    .flatMap((key) => {
      try {
        return JSON.parse(localStorage.getItem(key))
          .filter((o) => Array.isArray(o?.items))
          .map((order) => ({ order, key }));
      } catch {
        return [];
      }
    });
}
