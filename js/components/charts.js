import { el } from "./dom.js";

const COLORS = ["var(--blue)", "var(--pink)", "#2a9d8f", "#e9a23b", "#8b6fd6", "#6b7280"];
const svg = (tag, attrs = {}, ...children) => {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
  node.append(...children);
  return node;
};
const text = (x, y, value, anchor = "middle") => svg("text", { x, y, "text-anchor": anchor }, String(value));
const tip = (node, value) => (node.append(svg("title", {}, value)), node);
const short = (s) => (s.length > 13 ? `${s.slice(0, 12)}…` : s);
const frame = (...nodes) => svg("svg", { viewBox: "0 0 400 220", direction: "ltr" }, ...nodes);
const axis = () => svg("path", { d: "M40 10V180H390", fill: "none", stroke: "var(--muted)" });
const top = (data) => Math.max(1, ...data.map((d) => d[1]));

// data is [[label, value], ...]; format turns a value into text.
export function line(data, format) {
  const x = (i) => 40 + (data.length > 1 ? (i * 340) / (data.length - 1) : 170);
  const y = (v) => 180 - (v / top(data)) * 150;
  return frame(axis(), text(40, 20, format(top(data)), "start"),
    svg("polyline", { points: data.map((d, i) => `${x(i)},${y(d[1])}`).join(" "), fill: "none", stroke: COLORS[0], "stroke-width": 3 }),
    ...data.map((d, i) => tip(svg("circle", { cx: x(i), cy: y(d[1]), r: 4, fill: COLORS[0] }), `${d[0]}: ${format(d[1])}`)),
    text(40, 200, data[0][0], "start"), ...(data.length > 1 ? [text(390, 200, data.at(-1)[0], "end")] : []));
}

export function columns(data, format) {
  const w = 350 / data.length;
  return frame(axis(), ...data.flatMap(([label, v], i) => {
    const h = (v / top(data)) * 145, x = 40 + i * w;
    return [tip(svg("rect", { x: x + w * 0.15, y: 180 - h, width: w * 0.7, height: h, fill: COLORS[0] }), `${label}: ${format(v)}`),
      text(x + w / 2, 175 - h, format(v)), text(x + w / 2, 198, short(label))];
  }));
}

export function bars(data, format) {
  return frame(...data.slice(0, 6).flatMap(([label, v], i) => [
    text(0, i * 36 + 24, short(label), "start"),
    tip(svg("rect", { x: 100, y: i * 36 + 8, width: (v / top(data)) * 220, height: 22, fill: COLORS[1] }), `${label}: ${format(v)}`),
    text(400, i * 36 + 24, format(v), "end")]));
}

export function doughnut(data, format) {
  const total = data.reduce((sum, d) => sum + d[1], 0);
  let start = 0;
  return frame(...data.flatMap(([label, v], i) => {
    const part = (v / total) * 100, color = COLORS[i % COLORS.length];
    const ring = svg("circle", { cx: 100, cy: 110, r: 70, fill: "none", stroke: color, "stroke-width": 36,
      pathLength: 100, "stroke-dasharray": `${part} ${100 - part}`, "stroke-dashoffset": -start, transform: "rotate(-90 100 110)" });
    start += part;
    return [tip(ring, `${label}: ${format(v)}`), svg("rect", { x: 210, y: 40 + i * 26, width: 14, height: 14, fill: color }),
      text(232, 52 + i * 26, `${short(label)} ${Math.round(part)}%`, "start")];
  }));
}

// points are [[label, x, y], ...]
export function scatter(points, xName, yName) {
  const mx = Math.max(1, ...points.map((p) => p[1])), my = Math.max(1, ...points.map((p) => p[2]));
  return frame(axis(), text(390, 200, `${xName} → ${Math.round(mx)} €`, "end"), text(44, 20, `${yName} ↑ ${my}`, "start"),
    ...points.map(([label, x, y]) => tip(svg("circle", { cx: 40 + (x / mx) * 340, cy: 180 - (y / my) * 145, r: 6,
      fill: COLORS[1], stroke: "var(--ink)" }), `${label}: ${x} €, ${y}`)));
}

export const chartCard = (title, chart) =>
  el("figure", { className: "chart reveal" }, el("figcaption", {}, title), chart ?? el("p", {}, "No sales in this period."));
