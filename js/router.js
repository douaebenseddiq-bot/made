import { site } from "./config.js";
// Dashboard and the five CRUD sections share one page shell. Each section's code is
// imported on first visit; its DOM is kept, so search, sort, page and drafts survive.
import { renderNav } from "./components/nav.js";
import { renderSidebar, markSidebar } from "./components/sidebar.js";
import { el } from "./components/dom.js";
import { auth } from "./services/auth.js";
import { t } from "./i18n.js";

const PAGES = { "dashboard.html": "dashboard", "studio.html": "studio", "manage.html": "manage" };
const views = new Map();
const main = document.querySelector("main");
let wanted;

const fileOf = (url) => url.pathname.split("/").pop();
const entityOf = (url) => url.searchParams.get("entity") ?? "";

async function show() {
  const url = new URL(location.href), page = PAGES[fileOf(url)], key = page + entityOf(url);
  if (!auth.can(page === "studio" ? "products:manage" : "data:manage")) return location.replace("creator-login.html");
  wanted = key;
  if (!views.has(key)) {
    const node = el("div");
    views.set(key, import(`./pages/${page}.js`).then((m) => ({ node, ...m.mount(node, entityOf(url)) })));
  } else (await views.get(key)).refresh?.();
  const view = await views.get(key);
  if (wanted !== key) return; // a newer click won
  if (!view.title) return location.replace("dashboard.html");
  main.replaceChildren(view.node);
  document.querySelectorAll(".toast").forEach(node => node.textContent = "");
  if (main.contains(document.activeElement) || document.activeElement.closest(".sidebar")) {
    main.tabIndex = -1;
    main.focus();
  }
  document.title = `${t(view.title)} | ${site.brand}`;
  renderNav();
  markSidebar();
}

document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (!link || event.button || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const url = new URL(link.href);
  if (url.origin !== location.origin || !PAGES[fileOf(url)] || url.hash) return;
  event.preventDefault();
  if (url.href !== location.href) history.pushState(null, "", url);
  show();
});
addEventListener("popstate", show);

renderNav();
if (auth.can("data:manage")) renderSidebar();
show();
