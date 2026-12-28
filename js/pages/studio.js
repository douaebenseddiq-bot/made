import { products, categories } from "../data/products.js";
import { renderSidebar } from "../components/sidebar.js";
import { t } from "../i18n.js";
import { renderNav } from "../components/nav.js";
import { createTable } from "../components/data-table.js";
import { formatPrice, creatorName } from "../components/product-card.js";
import { el } from "../components/dom.js";
import { notify } from "../components/feedback.js";
import { auth } from "../services/auth.js";

class Studio {
  #list = [...products];

  constructor(creatorId) {
    this.creatorId = creatorId;
    this.form = document.querySelector("#product");
    this.root = document.querySelector("#mine");
  }

  // Only ever returns a product that belongs to this creator.
  find(id) {
    return this.#list.find((p) => p.id === id && p.creatorId === this.creatorId);
  }

  persist(list, message) {
    if (!auth.can("products:manage")) return;
    try {
      localStorage.setItem("made.catalog", JSON.stringify(list));
      this.#list = list;
      this.form.reset();
      this.table.refresh();
      notify(message);
    } catch {
      notify("Your browser blocked saving.");
    }
  }

  createTable() {
    const col = (label, get, extra) => ({ label, get, ...extra });
    this.table = createTable({
      name: "products",
      rows: () => this.#list.filter((p) => p.creatorId === this.creatorId),
      columns: [col("Name", (p) => p.name), col("Creator", (p) => creatorName(p.creatorId), { person: true }),
        col("Category", (p) => t(categories.find((c) => c.id === p.categoryId)?.name ?? "")),
        col("Price", (p) => p.price, { format: formatPrice }), col("Stock", (p) => p.stock)],
      filters: [{ label: "Category", options: categories.map((c) => [c.id, c.name]), test: (p, v) => p.categoryId === v },
        { label: "Availability", options: [["yes", "In stock"], ["no", "Sold out"]], test: (p, v) => (p.stock > 0) === (v === "yes") }],
      actions: (p) => ["Edit", "Delete"].map((label) => {
        const button = el("button", { type: "button", className: "button button--secondary" }, label);
        Object.assign(button.dataset, { action: label.toLowerCase(), id: p.id });
        return button;
      }),
    });
    this.root.append(this.table.root);
  }

  edit(product) {
    const fields = this.form.elements;
    for (const name of ["id", "name", "description", "stock", "categoryId"]) fields[name].value = product[name];
    fields.price.value = product.price / 100;
    fields.image.value = product.images[0];
    document.querySelector("#form-title").textContent = `Edit ${product.name}`;
    fields.name.focus();
  }

  save() {
    const data = Object.fromEntries(new FormData(this.form));
    const old = this.find(data.id);
    const product = {
      tags: [], featured: false, ...old,
      id: old?.id ?? `p-${Date.now()}`,
      creatorId: this.creatorId,
      name: data.name.trim(),
      description: data.description.trim(),
      price: Math.round(Number(data.price) * 100),
      stock: Number(data.stock),
      categoryId: data.categoryId,
      images: [data.image],
    };
    const list = old ? this.#list.map((p) => (p.id === old.id ? product : p)) : [...this.#list, product];
    this.persist(list, `${product.name} saved`);
  }

  start() {
    this.form.elements.categoryId.append(...categories.map((c) => el("option", { value: c.id }, c.name)));
    this.form.elements.image.append(...[1, 2, 3, 4, 5, 6].map((n) =>
      el("option", { value: `assets/p00${n}.svg` }, `Artwork ${n}`)));
    this.form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.save();
    });
    this.form.addEventListener("reset", () => {
      this.form.elements.id.value = "";
      document.querySelector("#form-title").textContent = "Add a product";
    });
    this.root.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-action]");
      const product = button && this.find(button.dataset.id);
      if (!product) return;
      if (button.dataset.action === "edit") this.edit(product);
      else if (confirm(t(`Delete ${product.name}? This cannot be undone.`))) {
        this.persist(this.#list.filter((p) => p !== product), `${product.name} deleted`);
      }
    });
    this.createTable();
  }
}

if (!auth.can("products:manage")) {
  location.replace("creator-login.html");
} else {
  renderNav();
  if (auth.can("data:manage")) renderSidebar();
  new Studio(auth.currentUser().creatorId).start();
}
