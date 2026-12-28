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

// Fade items in when they scroll into view, then stop watching them.
const observer = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    target.classList.add("reveal");
    observer.unobserve(target);
  }
});
export const revealOnScroll = (node) => observer.observe(node);
