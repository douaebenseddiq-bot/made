// Runs before the page paints, so dark mode never flashes white.
document.documentElement.classList.add("pending");
let theme;
try { theme = localStorage.getItem("made.theme"); } catch { /* storage blocked */ }
document.documentElement.dataset.theme =
  theme ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");

// Language and direction, also set before the first paint. French is the default.
let lang;
try { lang = localStorage.getItem("made.lang"); } catch { /* storage blocked */ }
document.documentElement.lang = ["fr", "ar", "en"].includes(lang) ? lang : "fr";
document.documentElement.dir = document.documentElement.lang === "ar" ? "rtl" : "ltr";
