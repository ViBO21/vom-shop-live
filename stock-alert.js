// Készletértesítő: nem elérhető termékre e-mail feliratkozás (2026-12-29).
// A gombok data-stock-alert="<termék id>" data-stock-name="<név>" attribútummal
// érkeznek a shop/product sablonokból; ez a script a modalt és a küldést kezeli.
(() => {
  const en = () => document.documentElement.lang === "en";
  const T = (hu, eng) => (en() ? eng : hu);
  const style = document.createElement("style");
  style.textContent = `
.stock-alert-btn{width:100%;margin-top:8px;border:1.5px solid #176b3a;background:#eaf6ee;color:#176b3a;border-radius:11px;padding:11px 14px;font:inherit;font-weight:800;cursor:pointer}
.stock-alert-btn:hover{background:#d9efdf}
#stockAlertOverlay{position:fixed;inset:0;background:rgba(10,25,16,.55);z-index:3000;display:none;align-items:center;justify-content:center;padding:16px;overflow-y:auto;overscroll-behavior:contain}
#stockAlertOverlay.open{display:flex}
.stock-alert-box{background:#fff;color:#14231a;border-radius:18px;max-width:420px;width:100%;padding:26px;box-shadow:0 24px 60px rgba(0,0,0,.3);position:relative;box-sizing:border-box;margin:auto;max-height:calc(100dvh - 32px);overflow-y:auto}
.stock-alert-box h2{margin:0 34px 8px 0;font-size:22px}
.stock-alert-box p{color:#52665a;line-height:1.55;margin:0 0 16px;overflow-wrap:anywhere}
.stock-alert-box label{display:block;font-size:13px;font-weight:700;color:#52665a;margin-bottom:6px}
.stock-alert-box input{width:100%;box-sizing:border-box;padding:13px;border:1px solid #cfdcd2;border-radius:11px;font:inherit;font-size:16px}
.stock-alert-submit{width:100%;margin-top:14px;border:0;border-radius:11px;background:#176b3a;color:#fff;padding:14px;font:inherit;font-weight:800;cursor:pointer}
.stock-alert-submit:disabled{opacity:.55;cursor:wait}
.stock-alert-close{position:absolute;top:10px;right:10px;width:44px;height:44px;border:0;border-radius:50%;background:#eef4ef;font-size:18px;cursor:pointer}
.stock-alert-status{min-height:22px;margin-top:12px;font-size:14px;line-height:1.45}
.stock-alert-status.ok{color:#176b3a;font-weight:700}
.stock-alert-status.err{color:#a12b2b;font-weight:700}
@media(max-width:480px){.stock-alert-box{padding:22px 18px}.stock-alert-btn{min-height:44px;padding:11px 10px;font-size:14px;line-height:1.25}}`;
  document.head.appendChild(style);

  const overlay = document.createElement("div");
  overlay.id = "stockAlertOverlay";
  overlay.innerHTML = `<div class="stock-alert-box" role="dialog" aria-modal="true" aria-labelledby="stockAlertTitle">
    <button type="button" class="stock-alert-close" id="stockAlertClose" aria-label="Bezárás">×</button>
    <h2 id="stockAlertTitle"></h2>
    <p id="stockAlertText"></p>
    <label for="stockAlertEmail" id="stockAlertLabel"></label>
    <input id="stockAlertEmail" type="email" autocomplete="email" placeholder="email@pelda.hu">
    <button type="button" class="stock-alert-submit" id="stockAlertSubmit"></button>
    <div class="stock-alert-status" id="stockAlertStatus" aria-live="polite"></div>
  </div>`;
  document.body.appendChild(overlay);
  const $ = (id) => document.getElementById(id);
  let productId = null;

  function open(id, name) {
    productId = id;
    $("stockAlertTitle").textContent = T("Értesíts, ha elérhető", "Notify me when available");
    $("stockAlertText").textContent = T(
      `Add meg az e-mail-címedet, és szólunk, amint a(z) ${name} újra elérhető lesz.`,
      `Enter your email address and we will let you know as soon as ${name} is available again.`);
    $("stockAlertLabel").textContent = T("E-mail-cím", "Email address");
    $("stockAlertSubmit").textContent = T("Értesítést kérek", "Notify me");
    $("stockAlertSubmit").disabled = false;
    const st = $("stockAlertStatus"); st.textContent = ""; st.className = "stock-alert-status";
    // Bejelentkezett vásárlónál előtöltjük az e-mailt, ha elérhető.
    try {
      const raw = Object.keys(localStorage).filter((k) => k.includes("auth-token"))
        .map((k) => localStorage.getItem(k)).find(Boolean);
      const email = raw ? JSON.parse(raw)?.user?.email : "";
      if (email && !$("stockAlertEmail").value) $("stockAlertEmail").value = email;
    } catch { /* marad üres */ }
    overlay.classList.add("open");
    if (window.matchMedia && window.matchMedia("(pointer:fine)").matches) setTimeout(() => $("stockAlertEmail").focus(), 50);
  }
  function close() { overlay.classList.remove("open"); }
  $("stockAlertClose").addEventListener("click", close);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });

  async function submit() {
    const email = $("stockAlertEmail").value.trim().toLowerCase();
    const st = $("stockAlertStatus");
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      st.textContent = T("Adj meg érvényes e-mail-címet.", "Please enter a valid email address.");
      st.className = "stock-alert-status err"; return;
    }
    const btn = $("stockAlertSubmit");
    btn.disabled = true; btn.textContent = T("Feldolgozás…", "Processing…");
    try {
      const base = window.VOM_CONFIG?.supabaseUrl;
      if (!base) throw new Error("config");
      const res = await fetch(base + "/functions/v1/stock-alert", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, email, lang: en() ? "en" : "hu" }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || res.status);
      st.textContent = data.alreadyAvailable
        ? T("Ez a termék már elérhető, kosárba teheted.", "This product is already available, you can add it to your cart.")
        : data.alreadySubscribed
          ? T("Erre a termékre már feliratkoztál ezzel az e-mail-címmel.", "You are already subscribed for this product with this email address.")
          : T("Feliratkoztál! E-mailben szólunk, amint újra elérhető.", "Subscribed! We will email you as soon as it is available again.");
      st.className = "stock-alert-status ok";
      btn.textContent = T("Kész ✓", "Done ✓");
      setTimeout(close, 2200);
    } catch {
      st.textContent = T("Nem sikerült a feliratkozás. Próbáld újra később.", "Subscription failed. Please try again later.");
      st.className = "stock-alert-status err";
      btn.disabled = false; btn.textContent = T("Értesítést kérek", "Notify me");
    }
  }
  $("stockAlertSubmit").addEventListener("click", submit);
  $("stockAlertEmail").addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-stock-alert]");
    if (!b) return;
    e.preventDefault();
    open(b.dataset.stockAlert, b.dataset.stockName || T("termék", "product"));
  });
})();
