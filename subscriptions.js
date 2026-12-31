/* Utánrendelés-emlékeztető (2026-12-31, Ádám döntése).
   Kosárba tételkor popup ajánlja fel az emlékeztetőt (30/60/90 nap,
   vagy egyedi dátum egyszeri emlékeztetőként),
   termékenként egyszer: elutasítás vagy feliratkozás után nem zaklat újra.
   Bejelentkezve nem kér elérhetőséget, vendégnél e-mailt (és nevet) kér.
   A fiók Rendeléseim részében termékenként módosítható (account.js).
   Backend: reorder-subscriptions Edge Function. Az e-mailben lévő
   újrarendelés-link (?reorder=id&qty=n) kosárba teszi a terméket,
   lemondás/szüneteltetés az e-mailek linkjeivel is lehetséges. */
(function () {
  function en() { return document.documentElement.lang === "en"; }
  function T(hu, eng) { return en() ? eng : hu; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function api(payload, token) {
    return fetch(window.VOM_CONFIG.supabaseUrl + "/functions/v1/reorder-subscriptions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "apikey": window.VOM_CONFIG.supabaseAnonKey,
        "Authorization": "Bearer " + (token || window.VOM_CONFIG.supabaseAnonKey)
      },
      body: JSON.stringify(payload)
    }).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok) throw new Error(d.error || ("HTTP " + r.status));
        return d;
      });
    });
  }
  function authUser() {
    try {
      var raw = Object.keys(localStorage).filter(function (k) { return k.includes("auth-token"); })
        .map(function (k) { return localStorage.getItem(k); }).find(Boolean);
      var parsed = raw ? JSON.parse(raw) : null;
      var user = parsed && parsed.user;
      if (!user || !user.email) return null;
      return {
        email: user.email,
        name: (user.user_metadata && (user.user_metadata.full_name || user.user_metadata.name)) || "",
        token: parsed.access_token || ""
      };
    } catch (e) { return null; }
  }

  // ---- Újrarendelés-link a shopban: kosárba teszi a terméket ----
  var params = new URLSearchParams(location.search);
  var reorderId = params.get("reorder");
  if (reorderId && /^[0-9a-f-]{36}$/i.test(reorderId) && /shop\.html$/.test(location.pathname)) {
    var qty0 = Math.max(1, Math.min(10, Number(params.get("qty")) || 1));
    try {
      var cart0 = JSON.parse(localStorage.getItem("vom_shop_cart") || "{}");
      cart0[reorderId] = Math.max(1, Math.min(100, (Number(cart0[reorderId]) || 0) + qty0));
      localStorage.setItem("vom_shop_cart", JSON.stringify(cart0));
    } catch (e) { /* localStorage nélkül is továbbmegyünk */ }
    params.delete("reorder"); params.delete("qty");
    var qs = params.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
    setTimeout(function () {
      if (window.__vomRefreshCart) window.__vomRefreshCart();
      if (window.VOMOpenCart) window.VOMOpenCart();
    }, 1200);
  }

  // ---- Popup kosárba tételkor ----
  var SEEN_KEY = "vom_reorder_popup_seen_v1";
  function seen() {
    try { return JSON.parse(localStorage.getItem(SEEN_KEY) || "{}") || {}; } catch (e) { return {}; }
  }
  function markSeen(id, state) {
    try {
      var s = seen(); s[id] = state;
      localStorage.setItem(SEEN_KEY, JSON.stringify(s));
    } catch (e) { /* ignore */ }
  }

  var style = document.createElement("style");
  style.textContent =
    "#vomReorderOverlay{position:fixed;inset:0;background:rgba(10,25,16,.55);z-index:9998;display:flex;align-items:flex-end;justify-content:center;padding:16px;box-sizing:border-box}" +
    "@media(min-width:641px){#vomReorderOverlay{align-items:center}}" +
    "#vomReorderPopup{background:#fff;color:#14201a;border-radius:20px;padding:22px;width:min(100%,440px);box-sizing:border-box;box-shadow:0 18px 50px rgba(0,0,0,.28);font-weight:400}" +
    "#vomReorderPopup h2{font-size:20px;margin:0 0 6px;font-weight:700}" +
    "#vomReorderPopup p{margin:0 0 14px;line-height:1.55;color:#405046}" +
    ".vom-re-intervals{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 14px}" +
    ".vom-re-intervals button{min-height:46px;padding:9px 16px;border-radius:999px;border:1.5px solid #b9d2c0;background:#fff;color:#14532d;font:inherit;font-weight:400;cursor:pointer}" +
    ".vom-re-intervals button.active{background:#176b3a;color:#fff;border-color:#176b3a}" +
    ".vom-re-field{margin:0 0 12px}.vom-re-field label{display:block;font-size:13px;margin:0 0 5px;color:#536258}" +
    ".vom-re-field input{width:100%;box-sizing:border-box;min-height:46px;border:1px solid #dce5de;border-radius:10px;padding:10px 12px;font:inherit;font-size:16px;color:#14201a;background:#fff}" +
    ".vom-re-actions{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}" +
    ".vom-re-actions button{flex:1;min-width:140px;min-height:50px;border-radius:999px;font:inherit;font-weight:400;cursor:pointer;padding:11px 18px}" +
    ".vom-re-yes{border:0;background:#176b3a;color:#fff}" +
    ".vom-re-no{border:1.5px solid #dce5de;background:#fff;color:#405046}" +
    ".vom-re-actions button:disabled{opacity:.6;cursor:wait}" +
    ".vom-re-status{margin-top:12px;line-height:1.5;color:#405046}" +
    ".vom-re-note{margin-top:10px;font-size:13px;color:#6b7a6e;line-height:1.5}";
  document.head.appendChild(style);

  var current = null; // {id, name}
  var interval = 30; // 30/60/90, vagy "custom" egyedi dátumnál
  var customDate = "";
  var overlay = null;
  function isoDate(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") +
      "-" + String(d.getDate()).padStart(2, "0");
  }
  function todayIso() { return isoDate(new Date()); }
  function defaultCustomDate() {
    var d = new Date(); d.setDate(d.getDate() + 30); return isoDate(d);
  }

  function closePopup(state) {
    if (current && state) markSeen(current.id, state);
    if (overlay) overlay.remove();
    overlay = null; current = null;
  }
  function renderPopup(statusText) {
    if (!overlay || !current) return;
    var user = authUser();
    var keepName = (document.getElementById("vomReName") || {}).value || "";
    var keepEmail = (document.getElementById("vomReEmail") || {}).value || "";
    var dateEl = document.getElementById("vomReDate");
    if (dateEl && dateEl.value) customDate = dateEl.value;
    if (!customDate) customDate = defaultCustomDate();
    overlay.innerHTML =
      '<div id="vomReorderPopup" role="dialog" aria-modal="true" aria-label="' +
        T("Utánrendelés-emlékeztető", "Reorder reminder") + '">' +
      "<h2>" + T("Emlékeztessünk utánrendelésre?", "Remind you to reorder?") + "</h2>" +
      "<p>" + T("Kosárba tetted: ", "You added: ") + "<strong>" + esc(current.name || T("a terméket", "this product")) + "</strong>. " +
        T("Szólunk e-mailben, mielőtt elfogyna. Nincs automatikus fizetés, bármikor lemondható.",
          "We will email you before you run out. No automatic payment, cancel anytime.") + "</p>" +
      '<div class="vom-re-intervals" role="radiogroup" aria-label="' + T("Emlékeztető gyakorisága", "Reminder frequency") + '">' +
      [30, 60, 90].map(function (d) {
        return '<button type="button" data-re-interval="' + d + '" class="' + (interval === d ? "active" : "") +
          '" aria-pressed="' + (interval === d) + '">' + d + " " + T("naponta", "days") + "</button>";
      }).join("") +
      '<button type="button" data-re-interval="custom" class="' + (interval === "custom" ? "active" : "") +
        '" aria-pressed="' + (interval === "custom") + '">' + T("Egyedi dátum", "Custom date") + "</button></div>" +
      (interval === "custom"
        ? '<div class="vom-re-field"><label for="vomReDate">' +
          T("Mikor emlékeztessünk? (egyszeri emlékeztető)", "When should we remind you? (one-time reminder)") +
          '</label><input id="vomReDate" type="date" min="' + todayIso() + '" value="' + esc(customDate) + '"></div>'
        : "") +
      (user ? "" :
        '<div class="vom-re-field"><label for="vomReName">' + T("Neved *", "Your name *") + '</label>' +
        '<input id="vomReName" autocomplete="name" maxlength="80" value="' + esc(keepName) + '"></div>' +
        '<div class="vom-re-field"><label for="vomReEmail">' + T("E-mail-címed *", "Your email *") + '</label>' +
        '<input id="vomReEmail" type="email" autocomplete="email" maxlength="254" value="' + esc(keepEmail) + '" placeholder="email@pelda.hu"></div>') +
      '<input id="vomReWebsite" type="text" autocomplete="off" tabindex="-1" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
      '<div class="vom-re-actions">' +
      '<button type="button" class="vom-re-yes" id="vomReYes">' + T("Emlékeztess", "Remind me") + "</button>" +
      '<button type="button" class="vom-re-no" id="vomReNo">' + T("Most nem", "Not now") + "</button>" +
      "</div>" +
      '<div class="vom-re-status" id="vomReStatus" aria-live="polite">' + esc(statusText || "") + "</div>" +
      '<div class="vom-re-note">' + T("A fiókodban a Rendeléseimnél bármikor módosíthatod termékenként.",
        "You can change this anytime per product under My orders in your account.") + "</div>" +
      "</div>";
    overlay.querySelectorAll("[data-re-interval]").forEach(function (b) {
      b.addEventListener("click", function () {
        interval = b.dataset.reInterval === "custom" ? "custom" : Number(b.dataset.reInterval);
        renderPopup();
      });
    });
    var dateInput = document.getElementById("vomReDate");
    if (dateInput) dateInput.addEventListener("change", function () { customDate = dateInput.value; });
    document.getElementById("vomReNo").addEventListener("click", function () { closePopup("declined"); });
    document.getElementById("vomReYes").addEventListener("click", submitPopup);
  }
  function popupStatus(text) {
    var el = document.getElementById("vomReStatus");
    if (el) el.textContent = text;
  }
  function submitPopup() {
    if (!current) return;
    var user = authUser();
    var name = user ? (user.name || user.email.split("@")[0]) :
      document.getElementById("vomReName").value.trim();
    var email = user ? user.email : document.getElementById("vomReEmail").value.trim();
    if (name.length < 2 || !/^\S+@\S+\.\S+$/.test(email)) {
      popupStatus(T("Kérjük, add meg a nevedet és egy érvényes e-mail-címet.",
        "Please enter your name and a valid email address."));
      return;
    }
    var isCustom = interval === "custom";
    if (isCustom) {
      var dateInput2 = document.getElementById("vomReDate");
      if (dateInput2 && dateInput2.value) customDate = dateInput2.value;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(customDate || "") || customDate < todayIso()) {
        popupStatus(T("Kérjük, válassz egy mai vagy későbbi dátumot.",
          "Please choose a date today or later."));
        return;
      }
    }
    var btn = document.getElementById("vomReYes");
    btn.disabled = true;
    popupStatus(T("Feldolgozás…", "Processing…"));
    var id = current.id;
    api({
      action: "create",
      product_id: id,
      name: name, email: email, qty: 1,
      interval_days: isCustom ? 30 : interval,
      mode: isCustom ? "once" : "interval",
      custom_date: isCustom ? customDate : "",
      lang: en() ? "en" : "hu",
      website: document.getElementById("vomReWebsite").value
    }, user && user.token).then(function (d) {
      markSeen(id, "subscribed");
      popupStatus(isCustom
        ? T("Köszönjük! Egyszeri emlékeztetőt küldünk ekkor: " + String(d.next_at).slice(0, 10) + ".",
            "Thank you! We will send a one-time reminder on " + String(d.next_at).slice(0, 10) + ".")
        : T("Köszönjük! " + interval + " naponta emlékeztetünk. Az első emlékeztető: " +
            String(d.next_at).slice(0, 10) + ".",
          "Thank you! We will remind you every " + interval + " days. First reminder: " +
            String(d.next_at).slice(0, 10) + "."));
      btn.textContent = T("Beállítva ✓", "Set ✓");
      setTimeout(function () { closePopup(null); }, 1600);
    }).catch(function (e) {
      btn.disabled = false;
      popupStatus(e.message === "product not available"
        ? T("Ez a termék jelenleg nem elérhető, ezért nem lehet rá emlékeztetőt kérni.",
            "This product is currently unavailable, so a reminder cannot be set.")
        : T("Nem sikerült beállítani. Kérjük, próbáld újra.", "Could not set the reminder. Please try again."));
    });
  }
  function openPopup(id, name) {
    if (!id || overlay) return;
    if (seen()[id]) return; // termékenként egyszer ajánljuk fel
    current = { id: id, name: name || "" };
    interval = 30;
    customDate = defaultCustomDate();
    overlay = document.createElement("div");
    overlay.id = "vomReorderOverlay";
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) closePopup("declined");
    });
    document.body.appendChild(overlay);
    renderPopup();
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && overlay) closePopup("declined");
  });

  function productNameFor(btn) {
    var card = btn.closest("article, .card, .fp-card, .product-card, li, div");
    var nameEl = card && card.querySelector(".fp-name, .name, h3, h2, a[href*='product.html']");
    if (nameEl && nameEl.textContent.trim()) return nameEl.textContent.trim();
    var h = document.querySelector(".detail-heading .name, h1.name, h1");
    return h ? h.textContent.trim() : "";
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-add],[data-fp-add],[data-chat-add],[data-related-add],#addCart");
    if (!btn || btn.disabled) return;
    var id = btn.dataset.add || btn.dataset.fpAdd || btn.dataset.chatAdd || btn.dataset.relatedAdd || "";
    if (!id && btn.id === "addCart") {
      var sel = document.querySelector(".variant-option.selected");
      id = (sel && sel.dataset.variantId) || params.get("id") || "";
    }
    if (!/^[0-9a-f-]{36}$/i.test(id || "")) return;
    var name = productNameFor(btn);
    // A kosárba tétel lefutása után, kis késleltetéssel jelenjen meg.
    setTimeout(function () { openPopup(id, name); }, 650);
  }, true);
})();
