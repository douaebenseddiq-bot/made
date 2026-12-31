import { products, categories } from "../data/products.js";
import { t } from "../i18n.js";
import { createTable } from "../components/data-table.js";
import { formatPrice, creatorName } from "../components/product-card.js";
import { el } from "../components/dom.js";
import { notify } from "../components/feedback.js";
import { auth } from "../services/auth.js";

// Static markup only: no user data goes through innerHTML.
const MARKUP = String.raw`
    <h1>My studio</h1>
    <div id="mine"></div>
    <h2 id="form-title">Add a product</h2>
    <form id="product">
      <input type="hidden" name="id">
      <label class="field">Name <input name="name" required pattern=".*\S.*"></label>
      <label class="field">Description <textarea name="description" required></textarea></label>
      <label class="field">Price in euros <input name="price" type="number" min="0.01" step="0.01" required></label>
      <label class="field">Stock <input name="stock" type="number" min="0" step="1" required></label>
      <label class="field">Category <select name="categoryId"></select></label>
      <label class="field">Sizes (comma separated) <input name="sizes"></label>
      <label class="field">Artwork <select name="image"></select></label>
      <p><button class="button">Save product</button> <button type="reset" class="button button--secondary">Cancel</button></p>
    </form>`;

class Studio {
  #list = [...products];

  constructor(creatorId, view) {
    this.view = view;
    this.creatorId = creatorId;
    this.form = view.querySelector("#product");
    this.root = view.querySelector("#mine");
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
      products.splice(0, products.length, ...list);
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
      filters: [{ label: "Category", options: () => categories.map((c) => [c.id, c.name]), test: (p, v) => p.categoryId === v },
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
    fields.sizes.value = product.sizes?.join(", ") ?? "";
    fields.image.value = product.images[0];
    this.view.querySelector("#form-title").textContent = `Edit ${product.name}`;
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
      sizes: [...new Set(data.sizes.split(",").map(s => s.trim()).filter(Boolean))],
      categoryId: data.categoryId,
      images: old?.images[0] === data.image ? old.images : [data.image],
    };
    const list = old ? this.#list.map((p) => (p.id === old.id ? product : p)) : [...this.#list, product];
    this.persist(list, `${product.name} saved`);
  }

  refresh() {
    this.#list = [...products];
    this.fillCategories();
    this.table.refresh();
  }

  fillCategories() {
    const select = this.form.elements.categoryId, chosen = select.value;
    select.replaceChildren(...categories.map((c) => el("option", { value: c.id }, c.name)));
    if (categories.some((c) => c.id === chosen)) select.value = chosen;
  }

  start() {
    this.fillCategories();
    this.form.elements.image.append(...[...new Set([...products.map(p => p.images[0]), ...[1,2,3,4,5,6].map(n => `assets/p00${n}.svg`)])]
      .map((value, i) => el("option", { value }, `Artwork ${i+1}`)));
    this.form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.save();
    });
    this.form.addEventListener("reset", () => {
      this.form.elements.id.value = "";
      this.view.querySelector("#form-title").textContent = "Add a product";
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

export function mount(root) {
  root.innerHTML = MARKUP;
  const studio = new Studio(auth.currentUser().creatorId, root);
  studio.start();
  return { title: "My studio", refresh: () => studio.refresh() };
}
