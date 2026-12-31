import { renderNav } from "../components/nav.js";
import { auth } from "../services/auth.js";
import { mergeGuestData } from "../services/shop.js";

renderNav();
if (auth.currentUser()) location.replace("profile.html");

const form = document.querySelector("#auth");
const isSignUp = Boolean(form.elements.confirm);

// Each rule returns a message, or "" when the value is fine.
const rules = {
  name: (v) => (v.trim() ? "" : "Enter your name."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email, like name@example.com."),
  password: (v) => {
    if (!v) return "Enter your password.";
    return isSignUp && v.length < 8 ? "Use at least 8 characters." : "";
  },
  confirm: (v) => (v === form.elements.password.value ? "" : "The passwords do not match."),
};

function validate(input) {
  const message = rules[input.name](input.value);
  document.querySelector(`#${input.name}-error`).textContent = message;
  input.setAttribute("aria-invalid", Boolean(message));
  return !message;
}

// Delegated: one listener validates every field as the person types.
form.addEventListener("input", (event) => {
  validate(event.target);
  if (event.target.name === "password" && form.elements.confirm?.value) validate(form.elements.confirm);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const inputs = [...form.querySelectorAll("input")];
  const invalid = inputs.filter((input) => !validate(input));
  if (invalid.length) return invalid[0].focus();

  try {
    const values = Object.fromEntries(new FormData(form));
    await (isSignUp ? auth.signUp(values) : auth.logIn(values, form.dataset.portal));
    mergeGuestData();
    location.href = auth.can("products:manage") ? "studio.html" : "profile.html";
  } catch (error) {
    document.querySelector("#form-error").textContent = error.message;
  }
});
