import { el } from "./dom.js";

const LINKS = [["dashboard.html", "Dashboard"], ["studio.html", "Products"],
  ["manage.html?entity=categories", "Categories"], ["manage.html?entity=creators", "Creators"],
  ["manage.html?entity=orders", "Orders"], ["manage.html?entity=users", "Users"]];

export function markSidebar() {
  const here = location.pathname.split("/").pop() + location.search;
  for (const link of document.querySelectorAll(".sidebar a")) {
    if (link.getAttribute("href") === here) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

export function renderSidebar() {
  const nav = el("nav", { className: "sidebar", ariaLabel: "Dashboard" },
    ...LINKS.map(([href, label]) => el("a", { href }, label)));
  const main = document.querySelector("main");
  const layout = el("div", { className: "layout" });
  main.before(layout);
  layout.append(nav, main);
}
