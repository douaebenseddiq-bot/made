import { el } from "./dom.js";

const LINKS = [["dashboard.html", "Dashboard"], ["studio.html", "Products"],
  ["manage.html?entity=categories", "Categories"], ["manage.html?entity=creators", "Creators"],
  ["manage.html?entity=orders", "Orders"], ["manage.html?entity=users", "Users"]];

export function renderSidebar() {
  const here = location.pathname.split("/").pop() + location.search;
  const nav = el("nav", { className: "sidebar", ariaLabel: "Dashboard" }, ...LINKS.map(([href, label]) => {
    const link = el("a", { href }, label);
    if (href === here) link.setAttribute("aria-current", "page");
    return link;
  }));
  const main = document.querySelector("main");
  const layout = el("div", { className: "layout" });
  main.before(layout);
  layout.append(nav, main);
}
