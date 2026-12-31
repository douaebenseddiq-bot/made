import { products, categories, creators } from "../data/products.js";
import { el } from "../components/dom.js";
import { notify } from "../components/feedback.js";
import { formatPrice } from "../components/product-card.js";
import { auth } from "../services/auth.js";
import { allOrders } from "../services/manage.js";
import { t } from "../i18n.js";
import { createTable } from "../components/data-table.js";

const store = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const STATUS = ["Pending", "Shipped", "Cancelled"].map((s) => [s, s]);

// A simple list of records kept in one storage key (categories, creators).
function collection(title, key, list, fields, prefix, usedBy) {
  return {
    title, fields: () => fields, list: () => list,
    save(data, old) {
      const item = { ...old, ...data, id: old?.id ?? `${prefix}-${Date.now()}` };
      const next = old ? list.map((x) => (x === old ? item : x)) : [...list, item];
      store(key, next);
      list.splice(0, list.length, ...next);
    },
    remove(item) {
      if (products.some((p) => p[usedBy] === item.id)) throw new Error("It is still used by a product.");
      const next = list.filter((x) => x !== item);
      store(key, next);
      list.splice(0, list.length, ...next);
    },
  };
}

const count = (field, id) => products.filter((p) => p[field] === id).length;
const usage = (field) => ({ label: "Usage", options: [["used", "In use"], ["empty", "Unused"]],
  test: (x, v) => (count(field, x.id) > 0) === (v === "used") });
const col = (label, get, extra) => ({ label, get, ...extra });
const owner = ({ key }) => auth.users().find((u) => key.endsWith(`.${u.id}`))?.name ?? t("Guest");
const role = (u) => t(u.role === "creator" ? "Creator" : "Client");

const TABLES = {
  categories: {
    columns: [col("Name", (c) => c.name), col("Products", (c) => count("categoryId", c.id))],
    filters: [usage("categoryId"), { label: "Availability", options: [["yes", "In stock"], ["no", "Sold out"]],
      test: (c, v) => products.some((p) => p.categoryId === c.id && p.stock > 0) === (v === "yes") }],
  },
  creators: {
    columns: [col("Name", (c) => c.name, { person: true }), col("Biography", (c) => c.bio),
      col("Products", (c) => count("creatorId", c.id))],
    filters: [usage("creatorId"), { label: "Category", options: () => categories.map((c) => [c.id, c.name]),
      test: (c, v) => products.some((p) => p.creatorId === c.id && p.categoryId === v) }],
  },
  orders: {
    columns: [col("Order", (x) => x.order.id), col("Client", owner, { person: true }),
      col("Date", (x) => Date.parse(x.order.date), { format: (v) => new Date(v).toLocaleDateString(document.documentElement.lang) }),
      col("Total", (x) => x.order.total, { format: formatPrice }),
      col("Status", (x) => t(x.order.status ?? "Pending"))],
    filters: [{ label: "Status", options: STATUS, test: (x, v) => (x.order.status ?? "Pending") === v },
      { label: "Period", options: [["7", "Last 7 days"], ["30", "Last 30 days"], ["90", "Last 90 days"]],
        test: (x, v) => Date.now() - Date.parse(x.order.date) <= v * 864e5 }],
  },
  users: {
    columns: [col("Name", (u) => u.name, { person: true }), col("Email", (u) => u.email, { person: true }),
      col("Role", role)],
    filters: [{ label: "Role", options: [["user", "Client"], ["creator", "Creator"]], test: (u, v) => u.role === v },
      { label: "Account", options: [["demo", "Demo account"], ["new", "Registered"]],
        test: (u, v) => auth.isDefault(u.id) === (v === "demo") }],
  },
};

const saveOrders = (key, change) =>
  store(key, change(allOrders().filter((o) => o.key === key).map((o) => o.order)));

const ENTITIES = {
  categories: collection("Categories", "made.categories", categories,
    [["name", "Name"]], "cat", "categoryId"),
  creators: collection("Creators", "made.creators", creators,
    [["name", "Name"], ["bio", "Biography"]], "c", "creatorId"),
  orders: {
    title: "Orders",
    list: allOrders,
    fields: (old) => old ? [["status", "Status", "select", STATUS]] : [
      ["customer", "Client", "select", auth.users().map((u) => [u.id, u.name])],
      ["product", "Product", "select", products.map((p) => [p.id, p.name])],
      ["quantity", "Quantity", "number"],
    ],
    values: (item) => ({ status: item.order.status ?? "Pending" }),
    save(data, old) {
      if (old) {
        return saveOrders(old.key, (list) =>
          list.map((o) => (o.id === old.order.id ? { ...o, status: data.status } : o)));
      }
      const product = products.find((p) => p.id === data.product);
      const quantity = Number(data.quantity);
      const order = { id: `M-${Date.now()}`, date: new Date().toISOString(), status: "Pending",
        total: product.price * quantity,
        items: [{ productId: product.id, quantity, unitPrice: product.price }] };
      saveOrders(`made.orders.${data.customer}`, (list) => [order, ...list]);
    },
    remove: (item) => saveOrders(item.key, (list) => list.filter((o) => o.id !== item.order.id)),
  },
  users: {
    title: "Users",
    list: () => auth.users(),
    locked: (u) => auth.isDefault(u.id),
    fields: (old) => [["name", "Name"], ["email", "Email", "email"],
      ["password", "Password (8 characters or more)", "password", null, !old]],
    values: (u) => ({ name: u.name, email: u.email }),
    save: (data, old) => auth.saveUser(data, old?.id),
    remove: (u) => auth.deleteUser(u.id),
  },
};

class CrudPage {
  #editing = null;

  constructor(config, root) {
    this.config = config;
    this.table = createTable({ ...config.table, name: config.title.toLowerCase(), rows: config.list,
      actions: (item) => this.actions(item) });
    this.heading = el("h2");
    this.form = el("form");
    this.error = el("p", { className: "error", role: "alert" });
    root.append(this.table.root, this.heading, this.form);
  }

  actions(item) {
    if (this.config.locked?.(item)) return [el("span", {}, "Demo account")];
    return [["Edit", () => this.open(item)], ["Delete", () => this.remove(item)]].map(([text, onclick]) =>
      el("button", { type: "button", className: "button button--secondary", onclick }, text));
  }

  open(item = null) {
    this.#editing = item;
    const values = item ? this.config.values?.(item) ?? item : {};
    this.heading.textContent = item ? "Edit" : "Add";
    this.error.textContent = "";
    const fields = this.config.fields(item).map(([name, label, type = "text", options, required = true]) => {
      const input = type === "select"
        ? el("select", {}, ...options.map(([value, text]) => el("option", { value }, text)))
        : el("input", { type });
      Object.assign(input, { name, required });
      if (type === "text") input.pattern = ".*\\S.*";
      if (type === "number") Object.assign(input, { min: "1", step: "1" });
      if (type === "password") input.minLength = 8;
      if (values[name] !== undefined) input.value = values[name];
      return el("label", { className: "field" }, label, input);
    });
    const cancel = el("button", { type: "button", className: "button button--secondary" }, "Cancel");
    cancel.addEventListener("click", () => this.open());
    this.form.replaceChildren(...fields, el("button", { className: "button" }, "Save"), " ", cancel, this.error);
    if (item && this.form.isConnected) this.form.querySelector("input, select").focus();
  }

  async run(action, message) {
    if (!auth.can("data:manage")) return;
    try {
      await action();
      this.open();
      this.table.refresh();
      notify(message);
    } catch (error) {
      this.error.textContent = error.message;
    }
  }

  remove(item) {
    if (confirm(t("Delete this item? This cannot be undone."))) {
      this.run(() => this.config.remove(item), "Deleted");
    }
  }

  // Coming back: reload rows and choices, keeping anything typed in the form.
  refresh() {
    this.table.refresh();
    const draft = [...new FormData(this.form)];
    this.open(this.#editing);
    for (const [name, value] of draft) {
      const field = this.form.elements[name];
      if (field && (field.tagName !== "SELECT" || [...field.options].some((o) => o.value === value))) field.value = value;
    }
  }

  start() {
    this.form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(this.form));
      for (const key in data) if (key !== "password") data[key] = data[key].trim();
      this.run(() => this.config.save(data, this.#editing), "Saved");
    });
    this.open();
  }
}

export function mount(root, entity) {
  if (!Object.hasOwn(ENTITIES, entity)) return {};
  const config = { ...ENTITIES[entity], table: TABLES[entity] };
  const content = el("div");
  root.append(el("h1", {}, config.title), content);
  const page = new CrudPage(config, content);
  page.start();
  return { title: config.title, refresh: () => page.refresh() };
}
