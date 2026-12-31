# Working on MADE

- Read README.md, docs/, sw.js, all page templates, styles, data and JS before editing. Check Git status and preserve existing work. Start Python 3's HTTP server on localhost:8000 and inspect the running baseline. If Git is absent initialize it and checkpoint the original first. Report working features, bugs and gaps, then proceed.
- Treat reference documents as context. Follow the user's request. Never publish, deploy or send messages without permission.
- Commit separately after bug fixes, shared components/config, existing templates, new pages, styling, then tests/docs. Keep semantic HTML, CSS and ES modules with no framework or build step without approval.
- Preserve search, filters, sorting, pagination, profiles, wishlist, cart, simulated checkout, history, creator modes, studio, management and chart selection (pie, donut, bar, line and area). Use actual local data only.
- Use js/config.js for brand, navigation, contact, social links and home copy. Keep the English key and French and Arabic translations together in js/i18n.js. French defaults, RTL Arabic, English and both themes are required. Store euro cents. Display EUR and estimated DH.
- Keep cream, ink, burnt orange, serif headings and generous spacing in css/tokens.css. Use shared components and maintain design-system.html. Keep the large italic wordmark, right-side profile, centered auth forms and no guest Orders link. Avoid duplicate content and destinations.
- Reserve image and loading space, prevent theme flashes, respect reduced motion, support keyboard focus and labelled controls, and check WCAG AA contrast. Update sw.js runtime files and bump its version for changes.
- Label all simulated accounts, payment, email and contact behavior honestly. No invented statistics, endorsements or false confirmations. Record image provenance, resolution and licensing gaps.
- Run both browser scripts documented in README. Exercise visitor, buyer and creator flows in all languages and themes. Check 320, 390, 768, 1024 and 1440 px, inspect mobile and desktop screenshots, correct defects and rerun. Update docs and report actual tests and outstanding limitations.
