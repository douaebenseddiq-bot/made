// Offline mode: use the network first, fall back to the saved copy.
const CACHE = "made-v6";
const FILES = ["./", "js/router.js", "js/components/data-table.js", "js/components/charts.js", "creator-login.html", "studio.html", "dashboard.html", "manage.html", "js/i18n.js", "js/components/sidebar.js", "js/pages/dashboard.js", "js/pages/manage.js", "js/services/manage.js", "assets/hero.svg", "assets/p001.svg", "assets/p002.svg", "assets/p003.svg", "assets/p004.svg", "assets/p005.svg", "assets/p006.svg", "cart.html", "catalog.html", "checkout.html", "creator.html", "css/base.css", "css/components.css", "css/tokens.css", "data/products.json", "design-system.html", "index.html", "js/components/dom.js", "js/components/feedback.js", "js/components/nav.js", "js/components/product-card.js", "js/data/products.js", "js/pages/studio.js", "js/pages/auth.js", "js/pages/cart.js", "js/pages/catalog.js", "js/pages/checkout.js", "js/pages/creator.js", "js/pages/home.js", "js/pages/orders.js", "js/pages/product.js", "js/pages/profile.js", "js/pages/wishlist.js", "js/services/auth.js", "js/services/shop.js", "js/theme.js", "login.html", "orders.html", "product.html", "profile.html", "signup.html", "wishlist.html"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    } catch {
      return (await cache.match(request, { ignoreSearch: true })) ?? Response.error();
    }
  })());
});
