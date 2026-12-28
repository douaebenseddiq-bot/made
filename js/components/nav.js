import { cartCount } from "../services/shop.js";
import { auth } from "../services/auth.js";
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
    this.root.innerHTML = `
      <a href="profile.html" aria-label="My profile">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6"/></svg>
      </a>
      <a href="index.html"><strong>MADE</strong></a>
      <button type="button" class="icon-button menu-button" data-nav="menu" aria-expanded="${open}" aria-controls="menu">Menu</button>
      <nav id="menu" aria-label="Main" class="${open ? "is-open" : ""}">
        <a href="index.html">Home</a>
        <a href="catalog.html">Catalog</a>
        ${auth.can("data:manage") ? '<a href="dashboard.html">Dashboard</a>' : ""}
        ${selling ? '<a href="studio.html">My studio</a>'
          : `<a href="cart.html">Cart (${cartCount()})</a><a href="orders.html">Orders</a>`}
        ${user?.role === "creator" ? `<button type="button" class="button button--secondary" data-nav="mode">Switch to ${selling ? "buying" : "selling"}</button>` : ""}
        ${user ? '<button type="button" class="icon-button" data-nav="logout">Log out</button>' : '<a href="login.html">Log in</a>'}
        <select data-nav="lang" class="language" aria-label="Language" data-no-translate>
          ${[["fr", "FR"], ["ar", "AR"], ["en", "EN"]].map(([code, label]) =>
            `<option value="${code}" ${code === document.documentElement.lang ? "selected" : ""}>${label}</option>`).join("")}
        </select>
        <button type="button" class="icon-button" data-nav="theme" aria-label="Dark mode" aria-pressed="${document.documentElement.dataset.theme === "dark"}">◐</button>
      </nav>`;
    if (user) {
      // textContent: a user's name is never parsed as HTML or translated.
      const name = Object.assign(document.createElement("span"), { className: "user-name", textContent: user.name });
      name.setAttribute("data-no-translate", "");
      this.root.querySelector('a[href="profile.html"]').append(name);
    }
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
      if (!button) return;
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
    document.body.insertAdjacentHTML("beforeend",
      `<footer class="footer"><strong>MADE</strong><p>A student demo marketplace. Products, creators and checkout are fictional.</p></footer>`);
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
}
