import { cartCount } from "../services/shop.js";
import { auth } from "../services/auth.js";
import { site } from "../config.js";
import { link, icon } from "./ui.js";
import "../i18n.js";

class Header {
  constructor(root) {
    this.root = root;
  }

  render() {
    const open = this.root.querySelector("nav")?.classList.contains("is-open") ?? false;
    const user = auth.currentUser();
    const selling = auth.can("products:manage");
    document.documentElement.dataset.mode = selling ? "selling" : "buying";
    const workspace = /\/(studio|dashboard|manage)\.html$/.test(location.pathname);
    this.root.innerHTML = `
      <a class="brand" href="index.html" data-no-translate></a>
      <button class="icon-button menu-button" data-nav="menu" aria-label="Menu" aria-expanded="${open}" aria-controls="menu">${icon("menu")}</button>
      <nav id="menu" aria-label="Main" class="${open ? "is-open" : ""}">
        ${selling && !workspace ? '<a href="dashboard.html">Dashboard</a>' : ""}
        ${user && !selling ? '<a href="orders.html">Orders</a>' : ""}
        ${user?.role === "creator" ? `<button data-nav="mode">Switch to ${selling ? "buying" : "selling"}</button>` : ""}
        ${user ? '<button data-nav="logout">Log out</button>' : ""}
      </nav>
      <div class="tools">
        <select data-nav="lang" class="language" aria-label="Language">
          ${["fr","ar","en"].map(code => `<option value="${code}" ${code === document.documentElement.lang ? "selected" : ""}>${code.toUpperCase()}</option>`).join("")}
        </select>
        <button class="icon-button" data-nav="theme" aria-label="Dark mode" aria-pressed="${document.documentElement.dataset.theme === "dark"}">${icon("theme")}</button>
        ${selling ? "" : `<a href="wishlist.html" aria-label="Wishlist">${icon("wish")}</a>
          <a href="cart.html" aria-label="Cart (${cartCount()})">${icon("bag")}<small>${cartCount()}</small></a>`}
        <a href="${user ? "profile" : "login"}.html" aria-label="${user ? "My profile" : "Log in"}">${icon("profile")}</a>
      </div>`;
    this.root.querySelector(".brand").textContent = site.brand;
    if (/\/(signup|creator-login)\.html$/.test(location.pathname) && !user) {
      document.querySelector("main a[href='login.html']")?.parentElement.remove();
    }
    this.root.querySelector("nav").dir = document.documentElement.dir;
    this.root.querySelector("nav").prepend(...site.menu.map(link));
    if (user) this.root.querySelector(".tools a:last-child").title = user.name;
    const page = location.pathname.split("/").pop() || "index.html";
    this.root.querySelector(`a[href="${page}"]`)?.setAttribute("aria-current", "page");
  }

  setMenu(open) {
    this.root.querySelector("nav").classList.toggle("is-open", open);
    this.root.querySelector('[data-nav="menu"]').setAttribute("aria-expanded", open);
  }

  // Delegated events survive every re-render. Called once per page.
  listen() {
    this.root.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-nav]");
      if (!button) {
        if (event.target.closest("a")) this.setMenu(false);
        return;
      }
      const action = button.dataset.nav;
      if (action === "menu") this.setMenu(button.getAttribute("aria-expanded") !== "true");
      if (action === "mode") {
        auth.switchMode();
        location.href = auth.can("products:manage") ? "studio.html" : "catalog.html";
      }
      if (action === "logout") {
        auth.logOut();
        location.href = "index.html";
      }
      if (action === "theme") {
        const dark = document.documentElement.dataset.theme !== "dark";
        document.documentElement.dataset.theme = dark ? "dark" : "light";
        button.setAttribute("aria-pressed", dark);
        try { localStorage.setItem("made.theme", dark ? "dark" : "light"); } catch { /* blocked */ }
      }
    });
    this.root.addEventListener("change", (event) => {
      if (!event.target.matches('[data-nav="lang"]')) return;
      try { localStorage.setItem("made.lang", event.target.value); } catch { /* blocked */ }
      location.reload();
    });
    // Keep other open tabs in step when someone logs in or out.
    addEventListener("storage", (event) => {
      if (event.key === "made.session") location.reload();
    });
    document.addEventListener("keydown", (event) => {
      const button = this.root.querySelector('[data-nav="menu"]');
      if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") {
        this.setMenu(false);
        button.focus();
      }
    });
  }

  // One-time page furniture: skip link, footer, offline notice, service worker.
  setUpPage() {
    const main = document.querySelector("main");
    main.id = "main";
    document.body.insertAdjacentHTML("afterbegin", '<a class="skip" href="#main">Skip to content</a>');
    const footer = document.createElement("footer");
    footer.className = "footer";
    footer.append(...[...site.footer, ...site.socials].map(link));
    if (site.email) footer.append(link([`mailto:${site.email}`, site.email]));
    footer.append(Object.assign(document.createElement("p"), { textContent: "Demo marketplace · DH prices are estimates." }));
    document.body.append(footer);
    const notice = Object.assign(document.createElement("p"),
      { className: "offline", textContent: "You are offline. Saved pages still work." });
    notice.setAttribute("role", "status");
    const update = () => { notice.hidden = navigator.onLine; };
    addEventListener("online", update);
    addEventListener("offline", update);
    update();
    this.root.append(notice);
    this.notice = notice;
    navigator.serviceWorker?.register("sw.js").catch(console.error);
  }
}

let header;
export function renderNav() {
  // Selling mode cannot buy.
  if (auth.can("products:manage") && /\/(cart|checkout)\.html$/.test(location.pathname)) {
    location.replace("studio.html");
  }
  const root = document.querySelector("#site-header");
  if (!root) return;
  if (header) {
    header.render();
    root.append(header.notice);
    return;
  }
  header = new Header(root);
  header.render();
  header.listen();
  header.setUpPage();
  document.documentElement.classList.remove("pending");
}
