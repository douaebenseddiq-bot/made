import { el } from "./dom.js";

// One live region, so screen readers announce every message.
const toast = el("div", { className: "toast", role: "status" });
document.body.append(toast);
let timer;
export function notify(message) {
  toast.textContent = message;
  clearTimeout(timer); // a new message restarts the countdown
  timer = setTimeout(() => { toast.textContent = ""; }, 2500);
}
