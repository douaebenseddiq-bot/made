import { el, debounce } from "./dom.js";
import { field } from "./ui.js";
import { t } from "../i18n.js";

const button = (text, onclick, props = {}) =>
  el("button", { type: "button", className: "button button--secondary", onclick, ...props }, text);
const select = (label, options, onchange) =>
  field(label,
    el("select", { onchange }, ...options.map(([value, text]) => el("option", { value }, text))));

export function downloadCSV(name, rows) {
  // Quote every cell and defuse spreadsheet formulas.
  const cell = (v) => `"${String(v).replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`;
  const blob = new Blob(["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv" });
  const link = el("a", { href: URL.createObjectURL(blob), download: `${name}.csv` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function renderPager(root, page, pages, go) {
  root.className = "pager";
  root.hidden = pages < 2;
  root.replaceChildren(button("Previous", () => go(page - 1), { disabled: page <= 1 }),
    el("span", {}, `Page ${page} of ${pages}`),
    button("Next", () => go(page + 1), { disabled: page >= pages }));
}

// columns: { label, get(item), format?(value), person? }  filters: { label, options, test(item, value) }
export function createTable({ name, columns, rows, filters, actions }) {
  let page = 1, size = 5, sort = 0, direction = 1, term = "";
  const chosen = filters.map(() => "");
  const show = (column, item) => {
    const value = column.get(item);
    return String(column.format ? column.format(value) : value);
  };
  const results = () => rows()
    .filter((item) => filters.every((f, i) => !chosen[i] || f.test(item, chosen[i])) &&
      columns.some((c) => show(c, item).toLowerCase().includes(term)))
    .sort((a, b) => {
      const x = columns[sort].get(a), y = columns[sort].get(b);
      return direction * (typeof x === "number" ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true }));
    });
  const reset = () => { page = 1; refresh(); };

  const search = el("input", { type: "search", oninput: debounce(() => { term = search.value.trim().toLowerCase(); reset(); }, 200) });
  const toolbar = el("div", { className: "filters" },
    el("label", { className: "field" }, "Search", search),
    ...filters.map((f, i) => select(f.label, [["", "All"]], (e) => { chosen[i] = e.target.value; reset(); })),
    select("Rows per page", [["5", "5"], ["10", "10"], ["25", "25"]], (e) => { size = Number(e.target.value); reset(); }),
    button("Export CSV", () => downloadCSV(name, [columns.map((c) => t(c.label)),
      ...results().map((item) => columns.map((c) => show(c, item)))])));
  const head = el("tr"), body = el("tbody"), pager = el("nav"), count = el("p", { role: "status" });
  const root = el("div", {}, toolbar, count,
    el("div", { className: "table-wrap" }, el("table", {}, el("thead", {}, head), body)), pager);

  // Choices can change (a new category), so rebuild them and keep the selection.
  function fillFilters() {
    filters.forEach((f, i) => {
      const input = toolbar.querySelectorAll("select")[i];
      const options = typeof f.options === "function" ? f.options() : f.options;
      input.replaceChildren(...[["", "All"], ...options].map(([value, text]) => el("option", { value }, text)));
      if (!options.some(([value]) => value === chosen[i])) chosen[i] = "";
      input.value = chosen[i];
    });
  }

  function refresh() {
    fillFilters();
    const all = results();
    const pages = Math.max(1, Math.ceil(all.length / size));
    page = Math.min(page, pages);
    head.replaceChildren(...columns.map((c, i) => {
      const th = el("th", { scope: "col" }, el("button", { type: "button", onclick: () => {
        direction = sort === i ? -direction : 1;
        sort = i;
        reset();
        head.children[i].firstChild.focus();
      } }, el("span", {}, c.label), sort === i ? (direction > 0 ? " ▲" : " ▼") : ""));
      if (sort === i) th.ariaSort = direction > 0 ? "ascending" : "descending";
      return th;
    }), ...(actions ? [el("th", { scope: "col" }, "Actions")] : []));
    body.replaceChildren(...all.slice((page - 1) * size, page * size).map((item) => {
      const tr = el("tr", {}, ...columns.map((c) => {
        const td = el("td", {}, show(c, item));
        if (td.textContent.includes(" DH")) td.dir = "ltr";
        if (c.person) td.setAttribute("data-no-translate", "");
        return td;
      }));
      if (actions) tr.append(el("td", { className: "table-actions" }, ...actions(item)));
      return tr;
    }));
    count.textContent = all.length ? `${all.length} results` : "Nothing here yet.";
    renderPager(pager, page, pages, (next) => { page = next; refresh(); });
  }
  refresh();
  return { root, refresh };
}
