import { el } from "./dom.js";
import { t } from "../i18n.js";

const paths = {
  profile: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21a8 7 0 0 1 16 0",
  wish: "M12 21 3.5 12C-2 5 7 0 12 6 17 0 26 5 20.5 12Z",
  bag: "M4 8H20L21 21H3ZM8 10V6a4 4 0 1 1 8 0v4",
  theme: "M21 14A9 9 0 0 1 10 3 9 9 0 1 0 21 14Z",
  menu: "M3 6H21M3 12H21M3 18H21",
  arrow: "M3 12H21M14 5L21 12 14 19",
  plus: "M12 4V20M4 12H20"
};
export const icon = name => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="${paths[name]}"/></svg>`;
export function state(message, error = false) {
  return el("p", { className: error ? "error" : "state", role: error ? "alert" : "status" }, t(message));
}
export const field = (label, control) => el("label", { className: "field" }, label, control);
export const link = ([href, label]) => el("a", { href }, label);
