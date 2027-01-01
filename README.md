# MADE

A static art and handmade-object marketplace template in HTML, CSS and browser JavaScript modules. French is the default. Arabic uses RTL and English is available in the header. No build or runtime package installation.

## Start locally

Run `python3 -m http.server 8000 --bind localhost` from this directory, then visit [localhost:8000](http://localhost:8000). On Windows use `py -3` or a full Python 3 path if the Store alias is unavailable. For IPv6-only localhost use `--bind ::1`. Opening the HTML directly will break module and JSON loading.

| Demo role | Entry | Email | Demo password |
| --- | --- | --- | --- |
| Buyer | [Login](login.html) | user@app.com | user123 |
| Creator with management access | [Creator login](creator-login.html) | admin@app.com | admin123 |

Use fictional details only. Registration creates a local buyer. The profile icon opens login or your signed-in profile. Switch modes in the creator menu to shop. Visitors can check out and see their simulated receipt. The Orders navigation link appears for signed-in buyers.

## What works

- Home selection filters, creator pages, catalog search with the / shortcut, category, availability, sort, pagination and shareable filter URLs.
- Product views, detail zoom, optional sizes, related pieces, wishlist, cart, simulated checkout, receipts and order history. Sizes share stock. Completing a simulation does not consume stock.
- Studio edits for the signed-in creator. Management tables for categories, creators, users and orders support search, filters, sorting, pagination and CSV export. Default accounts are locked. Creator records are public profiles, separate from login accounts.
- Dashboard overview and chart picker. Line shows revenue, bar shows units by product, donut shows order status, pie shows current product categories, area shows order volume. Dates use UTC. Cancelled orders are excluded from sales. No sample sales are seeded.
- [About](about.html), [Contact](contact.html), [FAQ](faq.html), [404](404.html) and [component reference](design-system.html). Contact previews text locally. It sends nothing.
- Theme and language preferences persist. After a successful online service worker install, cached pages and assets work offline.

## Customize

1. Edit [js/config.js](js/config.js) for brand, menus, home text, contact and the fixed demonstration conversion (11 DH per euro). Leave contact and social entries empty until verified. Social links use pairs of URL and label. DH estimates are calculated from integer euro cents, never used to calculate the cart.
2. Change [css/tokens.css](css/tokens.css) for colors, font stacks, spacing and breakpoints. Shared styles live in base.css and components.css. Check [design-system.html](design-system.html) after changing a component.
3. Use English UI text as the key. Add an English|French|Arabic row in [js/i18n.js](js/i18n.js) and handle variable text in PATTERNS. Keep product and person names as entered. Update static title fallbacks if rebranding.
4. Add a product to [data/products.json](data/products.json) using a unique id, existing creatorId and categoryId, a name, description, positive integer price in cents, nonnegative integer stock, tags array, featured boolean and a nonempty images array of relative paths. Optional sizes are strings. The first image is the card cover. Add more images for additional thumbnails. Creators can have an optional image. For a permanent change edit the JSON and assets directly.
5. Browser edits override the corresponding JSON lists via made.catalog, made.categories and made.creators. Test seed changes in a fresh profile. Back up any local data you need before clearing site storage. Guest cart, favorites and orders merge into the next signed-in account on that browser.
6. For another page, copy about.html, set the title and main content, reuse js/pages/info.js or import renderNav in a new page module, and add a link in config. Register every new runtime file in sw.js, remove stale entries and increment CACHE. Test offline from a fresh browser.

## Test

With the server running, use Node with the optional `playwright` package available to Node and installed Edge. Run `node docs/test.cjs` and `node docs/checks.cjs` from the root. Set the CHANNEL environment variable to chrome for installed Chrome. Use `node docs/contrast.cjs` for contrast checks. These optional development tools are independent of the template. Tests use isolated browser contexts and overwrite screenshot samples in [docs/screenshots](docs/screenshots). See [test coverage](docs/planning.md).

## Hosting and limits

Only publish with the owner's permission. Serve the root HTML files, assets/, css/, data/, js/ and sw.js over HTTPS from an isolated origin. Use JavaScript and JSON MIME types, revalidate sw.js, and configure the host's 404 response to use 404.html. For nested missing paths, set a base href pointing to the hosted root in that file. Python's basic server uses its own error page. Keep .git, editor files and test tooling private.

All data and access checks are client-side. There is no secure authentication, backend inventory, payment, shipment, email, or contact delivery. Anyone with access to this browser can inspect or modify the data. Before real commerce, replace the demo services with server-enforced accounts, permissions, orders and inventory, and connect payment and messaging providers.

## Licensing and photography

No source license was supplied. Confirm ownership and choose a license before redistribution. Product and creator photos currently use external Pinterest CDN URLs; exact pin ownership, authorization and redistribution rights remain unverified. Replace them with owned/licensed originals before real commerce or publication. The legacy SVG illustrations have no documented license. See [image inventory and provenance](docs/images.md).
