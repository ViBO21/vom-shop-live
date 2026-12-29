// Elhagyott kosár emlékeztető (2026-12-29): ha ismert az e-mail
// (bejelentkezett vásárló vagy checkoutban megadott cím), a kosár
// tartalmát elmentjük; 4 óra változatlanság után egyszeri e-mail megy,
// ha nem érkezett rendelés. Kosár ürítése/rendelés törli az emlékeztetőt.
(() => {
  const EMAIL_RE = /^\S+@\S+\.\S+$/;
  let lastSentSig = "";
  let timer = null;

  function knownEmail() {
    try {
      const raw = Object.keys(localStorage).filter((k) => k.includes("auth-token"))
        .map((k) => localStorage.getItem(k)).find(Boolean);
      const email = raw ? JSON.parse(raw)?.user?.email : "";
      if (email && EMAIL_RE.test(email)) return email.toLowerCase();
    } catch { /* vendég */ }
    const field = document.getElementById("customerEmail");
    const typed = (field?.value || "").trim().toLowerCase();
    if (EMAIL_RE.test(typed)) {
      try { localStorage.setItem("vom_shop_email", typed); } catch { /* ok */ }
      return typed;
    }
    try {
      const saved = (localStorage.getItem("vom_shop_email") || "").trim().toLowerCase();
      if (EMAIL_RE.test(saved)) return saved;
    } catch { /* ok */ }
    return "";
  }

  function cartItems() {
    try {
      const cart = JSON.parse(localStorage.getItem("vom_shop_cart") || "{}");
      return Object.entries(cart)
        .map(([id, qty]) => ({ id, qty: Math.max(1, Math.min(100, Number(qty) || 1)) }))
        .filter((i) => /^[0-9a-f-]{36}$/i.test(i.id));
    } catch { return []; }
  }

  async function post(payload) {
    const base = window.VOM_CONFIG?.supabaseUrl;
    if (!base) return;
    try {
      await fetch(base + "/functions/v1/abandoned-cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      });
    } catch { /* csendes: emlékeztető nem kritikus */ }
  }

  function sync() {
    const email = knownEmail();
    if (!email) return;
    const items = cartItems();
    const lang = document.documentElement.lang === "en" ? "en" : "hu";
    const sig = email + "|" + lang + "|" + items.map((i) => i.id + ":" + i.qty).sort().join(",");
    if (sig === lastSentSig) return;
    lastSentSig = sig;
    if (!items.length) post({ action: "clear", email });
    else post({ action: "save", email, lang, items });
  }

  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(sync, 3000);
  }

  // Kosár- és e-mail-változás figyelése + oldal elhagyása.
  const origSet = localStorage.setItem.bind(localStorage);
  localStorage.setItem = (k, v) => { origSet(k, v); if (k === "vom_shop_cart") schedule(); };
  const origRemove = localStorage.removeItem.bind(localStorage);
  localStorage.removeItem = (k) => { origRemove(k); if (k === "vom_shop_cart") schedule(); };
  document.addEventListener("input", (e) => {
    if (e.target?.id === "customerEmail") schedule();
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) sync(); });
  window.addEventListener("pagehide", sync);
  setInterval(sync, 60000);
  schedule();
})();
