// Simulated accounts: everything stays in this browser, so this is not real security.
const DEFAULT_USERS = [
  { id: "u-admin", name: "Noor Vale", email: "admin@app.com", role: "creator", creatorId: "c001", manager: true,
    passwordHash: "240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9" },
  { id: "u-user", name: "User", email: "user@app.com", role: "user",
    passwordHash: "e606e38b0d8c19b24cf0ee3808183162ea7cd63ff7912dbb22b5e803286b4446" },
];

async function hash(text) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

// Each role lists what it may do.
const PERMISSIONS = { creator: ["products:manage"], user: [] };

class AuthService {
  // A creator in buying mode has no more rights than a client.
  can(permission) {
    if (read("made.session", null)?.mode === "buying") return false;
    const user = this.currentUser();
    if (permission === "data:manage") return user?.manager === true;
    return PERMISSIONS[user?.role]?.includes(permission) ?? false;
  }

  users() {
    return this.#users();
  }

  isDefault(id) {
    return DEFAULT_USERS.some((u) => u.id === id);
  }

  async saveUser({ name, email, password }, id) {
    const clean = email.toLowerCase();
    const passwordHash = password ? await hash(password) : null;
    if (this.#users().some((u) => u.email === clean && u.id !== id)) {
      throw new Error("An account with this email already exists. Log in instead.");
    }
    const saved = read("made.users", []);
    const old = saved.find((u) => u.id === id);
    const user = { role: "user", ...old, id: old?.id ?? `u-${Date.now()}`, name, email: clean,
      passwordHash: passwordHash ?? old?.passwordHash };
    localStorage.setItem("made.users",
      JSON.stringify(old ? saved.map((u) => (u === old ? user : u)) : [...saved, user]));
  }

  deleteUser(id) {
    localStorage.setItem("made.users",
      JSON.stringify(read("made.users", []).filter((u) => u.id !== id)));
  }

  switchMode() {
    if (this.currentUser()?.role !== "creator") return;
    const session = read("made.session", {});
    session.mode = session.mode === "buying" ? "selling" : "buying";
    localStorage.setItem("made.session", JSON.stringify(session));
  }

  #users() {
    return [...DEFAULT_USERS, ...read("made.users", [])];
  }

  currentUser() {
    const session = read("made.session", null);
    return this.#users().find((u) => u.id === session?.userId) ?? null;
  }

  #start(user) {
    localStorage.setItem("made.session", JSON.stringify({ userId: user.id }));
    return user;
  }

  async signUp({ name, email, password }) {
    const clean = email.trim().toLowerCase();
    const passwordHash = await hash(password);
    if (this.#users().some((u) => u.email === clean)) {
      throw new Error("An account with this email already exists. Log in instead.");
    }
    const user = { id: `u-${Date.now()}`, name: name.trim(), email: clean, role: "user", passwordHash };
    localStorage.setItem("made.users", JSON.stringify([...read("made.users", []), user]));
    return this.#start(user);
  }

  async logIn({ email, password }, portal = "client") {
    const passwordHash = await hash(password);
    const user = this.#users().find((u) =>
      u.email === email.trim().toLowerCase() && u.passwordHash === passwordHash);
    if (!user) throw new Error("Wrong email or password.");
    if ((user.role === "creator") !== (portal === "creator")) {
      throw new Error(portal === "creator"
        ? "This is a client account. Use the client log in."
        : "This is a creator account. Use the creator log in.");
    }
    return this.#start(user);
  }

  logOut() {
    localStorage.removeItem("made.session");
  }
}

export const auth = new AuthService();
