# Template scope and verification

The old phase-one plan has been superseded. See [README](../README.md) for current functionality and limits. No build pipeline or backend is part of the template.

## Repeatable browser checks

Run from the root against http://localhost:8000 using isolated Playwright contexts. Tests default to installed Edge. They do not use existing browser profiles.

- `node docs/test.cjs` exercises French, Arabic RTL and English with light and dark preferences. It measures document overflow at 320, 390, 768, 1024 and 1440 px on the principal screens, then interacts at desktop width. The browser uses reduced motion. Wide data tables have their own scroll regions.
- The visitor journey covers home filters, informational routes, contact preview, public creator, catalog pagination, category, stock, sorting, empty search, wishlist, related products, gallery zoom, two sizes, quantity, removal and guest checkout. The account journey covers invalid and valid signup, guest wishlist transfer, profile, logout, buyer login and another simulated purchase.
- Creator checks cover login, studio product creation, editing and removal, five chart selections, period/category controls, CSV download, management navigation, table sorting and searching, form actions and buying/selling mode changes. This is a flow suite, not exhaustive validation of every cell, field or CSV value.
- `node docs/checks.cjs` enables service workers and checks offline product retrieval, skip link, menu keyboard controls, protected routes, wrong password, empty cart and checkout, missing product, sold-out state, search shortcut, reload and the stock limit shared by sizes.
- `node docs/contrast.cjs` checks the nine core text/background pairs plus primary button colors in both themes at a 4.5:1 threshold. Minimum ratios were 5.45:1 in light mode and 5.95:1 in dark mode.

## Visual review

The [screenshots](screenshots/) folder contains the home, catalog, product, login and dashboard at 390 and 1440 px in French light and Arabic dark modes. Dashboard totals are the result of simulated orders made by the tests. Screenshots capture the viewport, not the full scrollable page.

Remaining manual verification includes physical devices, additional browser engines, translation review by native speakers, screen reader testing and an end-to-end accessibility audit. No hosted error routing or production integrations were tested.
