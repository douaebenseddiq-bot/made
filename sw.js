// Offline mode: use the network first, fall back to the saved copy.
const CACHE = "made-v13";
const FILES = [
  "./",
  "404.html",
  "about.html",
  "assets/c001.webp",
  "assets/c002.webp",
  "assets/hero.svg",
  "assets/p001.svg",
  "assets/p001.webp",
  "assets/p002.svg",
  "assets/p002.webp",
  "assets/p003.svg",
  "assets/p003.webp",
  "assets/p004.svg",
  "assets/p004.webp",
  "assets/p005.svg",
  "assets/p005.webp",
  "assets/p006.svg",
  "assets/p006.webp",
  "assets/studio.webp",
  "cart.html",
  "catalog.html",
  "checkout.html",
  "contact.html",
  "creator-login.html",
  "creator.html",
  "css/base.css",
  "css/components.css",
  "css/tokens.css",
  "dashboard.html",
  "data/products.json",
  "design-system.html",
  "faq.html",
  "index.html",
  "js/components/charts.js",
  "js/components/data-table.js",
  "js/components/dom.js",
  "js/components/feedback.js",
  "js/components/nav.js",
  "js/components/product-card.js",
  "js/components/sidebar.js",
  "js/components/ui.js",
  "js/config.js",
  "js/data/products.js",
  "js/i18n.js",
  "js/pages/auth.js",
  "js/pages/cart.js",
  "js/pages/catalog.js",
  "js/pages/checkout.js",
  "js/pages/creator.js",
  "js/pages/dashboard.js",
  "js/pages/home.js",
  "js/pages/info.js",
  "js/pages/manage.js",
  "js/pages/orders.js",
  "js/pages/product.js",
  "js/pages/profile.js",
  "js/pages/studio.js",
  "js/pages/wishlist.js",
  "js/router.js",
  "js/services/auth.js",
  "js/services/manage.js",
  "js/services/shop.js",
  "js/theme.js",
  "login.html",
  "manage.html",
  "orders.html",
  "product.html",
  "profile.html",
  "signup.html",
  "studio.html",
  "wishlist.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Limit concurrent requests on small development servers.
    for (let start = 0; start < FILES.length; start += 4) {
      await cache.addAll(FILES.slice(start, start + 4));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => event.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(key => /^made-v\d+$/.test(key) && key !== CACHE).map(key => caches.delete(key))))
));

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
