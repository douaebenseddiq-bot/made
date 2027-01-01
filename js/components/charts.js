import { el } from "./dom.js";

// Theme colours only: see --c1 to --c10 in tokens.css.
const color = (i) => `var(--c${(i % 10) + 1})`;
const svg = (tag, attrs = {}, ...children) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...children);
  return node;
};
const text = (x, y, value, anchor = "middle") => svg("text", { x, y, "text-anchor": anchor }, String(value));
const short = (s) => (s.length > 13 ? `${s.slice(0, 12)}…` : s);
const frame = (...nodes) => svg("svg", { viewBox: "0 0 400 230", direction: "ltr", role: "group" }, ...nodes);
const top = (data) => Math.max(1, ...data.map((d) => d[1]));

// One shared tooltip for mouse, touch and keyboard.
const bubble = el("div", { className: "tooltip", hidden: true });
document.body.append(bubble);
const tip = (node, value) => {
  node.setAttribute("tabindex", "0");
  node.setAttribute("aria-label", value);
  const show = () => {
    const box = node.getBoundingClientRect();
    bubble.textContent = value;
    bubble.hidden = false;
    bubble.style.left = `${Math.max(8, Math.min(box.x + box.width / 2 - bubble.offsetWidth / 2, innerWidth - bubble.offsetWidth - 8))}px`;
    bubble.style.top = `${Math.max(8, box.y - bubble.offsetHeight - 6)}px`;
  };
  const hide = () => { bubble.hidden = true; };
  for (const name of ["pointerenter", "focus", "click"]) node.addEventListener(name, show);
  for (const name of ["pointerleave", "blur"]) node.addEventListener(name, hide);
  return node;
};
addEventListener("scroll", () => { bubble.hidden = true; }, { passive: true });

// Axes with three gridlines, value labels and axis titles.
const axes = (max, format, xTitle) => [
  ...[0, 0.5, 1].flatMap((p) => [
    svg("path", { d: `M55 ${180 - p * 150}H390`, stroke: "var(--line)", fill: "none" }),
    text(50, 184 - p * 150, format(max * p), "end")]),
  text(222, 225, xTitle)];

// data is [[label, value, tooltip], ...]
function trend(data, format, xTitle, filled) {
  const max = top(data);
  const x = (i) => 55 + (data.length > 1 ? (i * 335) / (data.length - 1) : 167);
  const y = (v) => 180 - (v / max) * 150;
  const points = data.map((d, i) => `${x(i)},${y(d[1])}`).join(" ");
  const c = color(filled ? 1 : 0);
  return frame(...axes(max, format, xTitle),
    ...(filled ? [svg("polygon", { points: `${x(0)},180 ${points} ${x(data.length - 1)},180`, fill: c, "fill-opacity": 0.35 })] : []),
    svg("polyline", { points, fill: "none", stroke: c, "stroke-width": 3 }),
    ...data.map((d, i) => tip(svg("circle", { cx: x(i), cy: y(d[1]), r: data.length > 40 ? 2 : 4, fill: c }), d[2])),
    text(55, 200, data[0][0], "start"), ...(data.length > 1 ? [text(390, 200, data.at(-1)[0], "end")] : []));
}
export const line = (data, format, xTitle) => trend(data, format, xTitle, false);
export const area = (data, format, xTitle) => trend(data, format, xTitle, true);

export function columns(data, format, xTitle) {
  const max = top(data), w = 335 / data.length;
  return frame(...axes(max, format, xTitle), ...data.flatMap(([label, v, hint], i) => {
    const h = (v / max) * 150, x = 55 + i * w;
    return [tip(svg("rect", { x: x + w * 0.2, y: 180 - h, width: w * 0.6, height: h, fill: color(0) }), hint),
      text(x + w / 2, 200, short(label))];
  }));
}

// Pie and doughnut share the geometry: a pie is a ring as wide as its radius.
function circle(data, hole, selected) {
  const total = data.reduce((sum, d) => sum + d[1], 0);
  const r = hole ? 65 : 42, width = hole ? 36 : 84;
  let start = 0;
  const graph = frame(...data.flatMap(([label, v, hint], i) => {
    const part = (v / total) * 100;
    // Arc paths render cleanly; a single 100% slice stops just short of closing.
    const point = (p) => { const a = (p / 50 - 0.5) * Math.PI; return `${100 + r * Math.cos(a)} ${112 + r * Math.sin(a)}`; };
    const slice = svg("path", { d: `M${point(start)}A${r} ${r} 0 ${part > 50 ? 1 : 0} 1 ${point(start + Math.min(part, 99.99))}`,
      fill: "none", stroke: color(i), "stroke-width": width, opacity: selected && selected !== label ? 0.3 : 1 });
    start += part;
    return [v ? tip(slice, hint) : slice, svg("rect", { x: 205, y: 40 + i * 24, width: 13, height: 13, fill: color(i) }),
      text(225, 51 + i * 24, `${short(label)}: ${v} (${Math.round(part)}%)`, "start")];
  }));
  graph.setAttribute("viewBox", `0 0 400 ${Math.max(230, 45 + data.length * 24)}`);
  return graph;
}
export const doughnut = (data) => circle(data, true);
export const pie = (data, selected) => circle(data, false, selected);

export const chartCard = (title, chart, legend, note) =>
  el("figure", { className: "chart" }, el("figcaption", {}, title),
    ...(legend ? [el("p", { className: "legend" }, el("span", { className: `key key--${legend[0]}` }), legend[1])] : []),
    chart || el("p", {}, "No sales in this period."), ...(note ? [el("p", { className: "note" }, note)] : []));
