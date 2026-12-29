/* Előfizetéses utánrendelés-emlékeztető (2026-12-29).
   Termékoldalon feliratkozás 30/60/90 napos emlékeztetőre; az e-mailben
   lévő újrarendelés-link (?reorder=id&qty=n) kosárba teszi a terméket.
   Backend: reorder-subscriptions Edge Function. Lemondás/szüneteltetés
   az e-mailekben lévő linkekkel bármikor lehetséges. */
(function () {
  function en() { return document.documentElement.lang === "en"; }
  function T(hu, eng) { return en() ? eng : hu; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function api(payload) {
    return fetch(window.VOM_CONFIG.supabaseUrl + "/functions/v1/reorder-subscriptions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": window.VOM_CONFIG.supabaseAnonKey,
        "Authorization": "Bearer " + window.VOM_CONFIG.supabaseAnonKey
      },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok) throw new Error(d.error || ("HTTP " + r.status));
        return d;
      });
    });
  }

  // ---- Újrarendelés-link a shopban: kosárba teszi a terméket ----
  var params = new URLSearchParams(location.search);
  var reorderId = params.get("reorder");
  if (reorderId && /^[0-9a-f-]{36}$/i.test(reorderId) && /shop\.html$/.test(location.pathname)) {
    var qty = Math.max(1, Math.min(10, Number(params.get("qty")) || 1));
    try {
      var cart = JSON.parse(localStorage.getItem("vom_shop_cart") || "{}");
      cart[reorderId] = Math.max(1, Math.min(100, (Number(cart[reorderId]) || 0) + qty));
      localStorage.setItem("vom_shop_cart", JSON.stringify(cart));
    } catch (e) { /* localStorage nélkül is továbbmegyünk */ }
    params.delete("reorder"); params.delete("qty");
    var qs = params.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
    setTimeout(function () {
      if (window.__vomRefreshCart) window.__vomRefreshCart();
      if (window.VOMOpenCart) window.VOMOpenCart();
    }, 1200);
  }

  // ---- Feliratkozás a termékoldalon ----
  var productId = params.get("id");
  if (!productId || !/product\.html$/.test(location.pathname)) return;

  var style = document.createElement("style");
  style.textContent =
    "#vomSubscribe{margin:26px 0;background:linear-gradient(135deg,#14532d,#1d7a43);color:#fff;border-radius:20px;padding:24px}" +
    "#vomSubscribe h2{font-size:21px;margin:0 0 6px}" +
    "#vomSubscribe p{margin:0 0 16px;opacity:.94;line-height:1.55;max-width:640px}" +
    ".vom-sub-intervals{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 16px}" +
    ".vom-sub-intervals button{min-height:48px;padding:10px 18px;border-radius:999px;border:2px solid rgba(255,255,255,.55);background:transparent;color:#fff;font:700 16px inherit;cursor:pointer}" +
    ".vom-sub-intervals button.active{background:#fff;color:#14532d;border-color:#fff}" +
    ".vom-sub-grid{display:grid;grid-template-columns:1fr 1fr 120px;gap:12px}" +
    "@media(max-width:640px){.vom-sub-grid{grid-template-columns:1fr}#vomSubscribe{padding:18px}}" +
    ".vom-sub-grid label{display:block;font-size:13px;margin:0 0 6px;opacity:.94}" +
    ".vom-sub-grid input{width:100%;box-sizing:border-box;min-height:48px;border:0;border-radius:12px;padding:12px;font:inherit;font-size:16px;color:#14201a;background:#fff}" +
    ".vom-sub-btn{margin-top:16px;min-height:52px;padding:12px 26px;border:0;border-radius:999px;background:#fff;color:#14532d;font:800 16px inherit;cursor:pointer}" +
    ".vom-sub-btn:disabled{opacity:.6;cursor:wait}" +
    ".vom-sub-status{margin-top:12px;font-weight:700;line-height:1.5}" +
    ".vom-sub-note{margin-top:10px;font-size:13px;opacity:.85;line-height:1.5}";
  document.head.appendChild(style);

  var section = document.createElement("section");
  section.id = "vomSubscribe";
  var reviews = document.getElementById("vomReviews");
  var content = document.getElementById("content");
  if (reviews) reviews.before(section);
  else if (content) content.after(section);
  else document.querySelector("main")?.appendChild(section);

  var interval = 30;
  var done = false;

  function authPrefill() {
    try {
      var raw = Object.keys(localStorage).filter(function (k) { return k.includes("auth-token"); })
        .map(function (k) { return localStorage.getItem(k); }).find(Boolean);
      var user = raw ? (JSON.parse(raw) || {}).user : null;
      return {
        email: (user && user.email) || "",
        name: (user && user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)) || ""
      };
    } catch (e) { return { email: "", name: "" }; }
  }
  function selectedProductId() {
    var sel = document.querySelector(".variant-option.selected");
    return (sel && sel.dataset.variantId) || productId;
  }
  function productName() {
    var h = document.querySelector(".detail-heading .name, h1.name, h1");
    return h ? h.textContent.trim() : "";
  }

  function render() {
    var pre = authPrefill();
    var keep = {
      name: (document.getElementById("vomSubName") || {}).value || pre.name,
      email: (document.getElementById("vomSubEmail") || {}).value || pre.email,
      qty: (document.getElementById("vomSubQty") || {}).value || "1"
    };
    section.innerHTML =
      "<h2>" + T("Utánrendelés-emlékeztető", "Reorder reminder") + "</h2>" +
      "<p>" + T("Sose fogyj ki belőle! Feliratkozás után a választott időközönként e-mailben emlékeztetünk, egy kattintással újra kosárba teheted. Nincs automatikus fizetés, bármikor lemondható.",
        "Never run out! Subscribe and we will email you a reminder at the interval you choose, with one-click reordering. No automatic payment, cancel anytime.") + "</p>" +
      '<div class="vom-sub-intervals" role="radiogroup" aria-label="' + T("Emlékeztető gyakorisága", "Reminder frequency") + '">' +
      [30, 60, 90].map(function (d) {
        return '<button type="button" data-sub-interval="' + d + '" class="' + (interval === d ? "active" : "") +
          '" aria-pressed="' + (interval === d) + '">' + d + " " + T("naponta", "days") + "</button>";
      }).join("") + "</div>" +
      '<div class="vom-sub-grid">' +
      '<div><label for="vomSubName">' + T("Neved *", "Your name *") + '</label>' +
      '<input id="vomSubName" autocomplete="name" maxlength="80" value="' + esc(keep.name) + '"></div>' +
      '<div><label for="vomSubEmail">' + T("E-mail-címed *", "Your email *") + '</label>' +
      '<input id="vomSubEmail" type="email" autocomplete="email" maxlength="254" value="' + esc(keep.email) + '" placeholder="email@pelda.hu"></div>' +
      '<div><label for="vomSubQty">' + T("Darabszám", "Quantity") + '</label>' +
      '<input id="vomSubQty" type="number" min="1" max="10" value="' + esc(keep.qty) + '"></div>' +
      "</div>" +
      '<input id="vomSubWebsite" type="text" autocomplete="off" tabindex="-1" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
      '<button type="button" class="vom-sub-btn" id="vomSubBtn"' + (done ? " disabled" : "") + ">" +
      (done ? T("Feliratkozva ✓", "Subscribed ✓") : T("Emlékeztess", "Remind me")) + "</button>" +
      '<div class="vom-sub-status" id="vomSubStatus" aria-live="polite"></div>' +
      '<div class="vom-sub-note">' + T("Az emlékeztető e-mailekben halasztás, szüneteltetés és lemondás link is lesz.",
        "Reminder emails include snooze, pause and cancel links.") + "</div>";
    section.querySelectorAll("[data-sub-interval]").forEach(function (b) {
      b.addEventListener("click", function () { interval = Number(b.dataset.subInterval); render(); });
    });
    document.getElementById("vomSubBtn").addEventListener("click", submit);
  }

  function status(text) {
    var el = document.getElementById("vomSubStatus");
    if (el) el.textContent = text;
  }
  function submit() {
    var name = document.getElementById("vomSubName").value.trim();
    var email = document.getElementById("vomSubEmail").value.trim();
    var qty = Math.max(1, Math.min(10, Number(document.getElementById("vomSubQty").value) || 1));
    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) {
      status(T("Kérjük, add meg a nevedet és egy érvényes e-mail-címet.",
        "Please enter your name and a valid email address."));
      return;
    }
    var btn = document.getElementById("vomSubBtn");
    btn.disabled = true;
    status(T("Feldolgozás…", "Processing…"));
    api({
      action: "create",
      product_id: selectedProductId(),
      name: name, email: email, qty: qty,
      interval_days: interval,
      lang: en() ? "en" : "hu",
      website: document.getElementById("vomSubWebsite").value
    }).then(function (d) {
      done = true;
      render();
      status(T("Köszönjük! " + interval + " naponta emlékeztetünk" +
          (productName() ? " erre: " + productName() : "") +
          ". Az első emlékeztető: " + String(d.next_at).slice(0, 10) +
          ". Visszaigazoló e-mailt is küldtünk, benne a lemondás linkkel.",
        "Thank you! We will remind you every " + interval + " days" +
          (productName() ? " about " + productName() : "") +
          ". First reminder: " + String(d.next_at).slice(0, 10) +
          ". We also sent a confirmation email with a cancel link."));
    }).catch(function (e) {
      btn.disabled = false;
      status(e.message === "product not available"
        ? T("Ez a termék jelenleg nem elérhető, ezért nem lehet rá feliratkozni.",
            "This product is currently unavailable, so you cannot subscribe to it.")
        : T("Nem sikerült a feliratkozás. Kérjük, próbáld újra.", "Subscription failed. Please try again.") +
          " (" + e.message + ")");
    });
  }

  render();
  new MutationObserver(function () { render(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
