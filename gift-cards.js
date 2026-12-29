/* Ajándékkártya: vásárlás a főoldalon (kód e-mailben az ajándékozottnak),
   beváltás a checkout fizetési lépésében. Backend: gift-cards Edge Function. */
(function () {
  var AMOUNTS = [5000, 10000, 20000, 50000];
  var state = { amount: 10000, buyer_name: "", buyer_email: "", recipient_name: "", recipient_email: "", message: "", payment: "Banki átutalás", aszf: false };
  var gift = null; // {code, balance, last4}
  window.__vomGift = null;

  function en() { return document.documentElement.lang === "en"; }
  function T(hu, enTxt) { return en() ? enTxt : hu; }
  function money(n) { return new Intl.NumberFormat("hu-HU").format(Number(n) || 0) + " Ft"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function api(payload) {
    return fetch(window.VOM_CONFIG.supabaseUrl + "/functions/v1/gift-cards", {
      method: "POST",
      headers: { "Content-Type": "application/json", "apikey": window.VOM_CONFIG.supabaseAnonKey, "Authorization": "Bearer " + window.VOM_CONFIG.supabaseAnonKey },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json().then(function (d) { if (!r.ok) throw new Error(d.error || ("HTTP " + r.status)); return d; }); });
  }
  function cartTotal() {
    var el = document.getElementById("total");
    return el ? Number(String(el.textContent).replace(/[^\d]/g, "")) || 0 : 0;
  }
  window.__vomGiftCoversTotal = function () { return !!(gift && cartTotal() > 0 && gift.balance >= cartTotal()); };
  window.__vomGiftRedeem = function (reservationCode, totalAmount, email) {
    if (!gift) return Promise.resolve(null);
    var amount = Math.min(gift.balance, Math.round(Number(totalAmount) || 0));
    if (amount <= 0) return Promise.resolve(null);
    return api({ action: "redeem", code: gift.code, amount: amount, reservation_code: reservationCode, email: email })
      .then(function (d) { gift.balance = d.balance; window.__vomGift = gift; renderCheckout(); return d; });
  };
  window.__vomGiftClear = function () { gift = null; window.__vomGift = null; renderCheckout(); };

  var style = document.createElement("style");
  style.textContent =
    ".gift-section{margin:34px 0 8px;background:linear-gradient(135deg,#14532d,#1d7a43);color:#fff;border-radius:22px;padding:26px 22px}" +
    ".gift-section h2{margin:0 0 6px;font-size:clamp(22px,4vw,30px)}" +
    ".gift-section p{margin:0 0 16px;opacity:.92;line-height:1.55;max-width:640px}" +
    ".gift-amounts{display:flex;gap:10px;flex-wrap:wrap;margin:0 0 16px}" +
    ".gift-amounts button{min-height:48px;padding:10px 18px;border-radius:999px;border:2px solid rgba(255,255,255,.55);background:transparent;color:#fff;font:700 16px inherit;cursor:pointer}" +
    ".gift-amounts button.active{background:#fff;color:#14532d;border-color:#fff}" +
    ".gift-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}" +
    "@media(max-width:640px){.gift-grid{grid-template-columns:1fr}}" +
    ".gift-grid label{display:block;font-size:13px;margin:0 0 6px;opacity:.92}" +
    ".gift-grid input,.gift-grid textarea,.gift-grid select{width:100%;box-sizing:border-box;min-height:48px;border:0;border-radius:12px;padding:12px;font:inherit;color:#14201a;background:#fff}" +
    ".gift-grid textarea{min-height:64px;resize:vertical}" +
    ".gift-full{grid-column:1/-1}" +
    ".gift-aszf{display:flex;gap:10px;align-items:flex-start;margin:14px 0;font-size:14px;line-height:1.5;cursor:pointer}" +
    ".gift-aszf input{width:26px;height:26px;flex:0 0 26px;accent-color:#fff}" +
    ".gift-aszf a{color:#fff;font-weight:700}" +
    ".gift-buy{min-height:52px;padding:12px 26px;border:0;border-radius:999px;background:#fff;color:#14532d;font:800 16px inherit;cursor:pointer}" +
    ".gift-buy:disabled{opacity:.6;cursor:wait}" +
    ".gift-status{margin-top:12px;font-weight:700;line-height:1.5}" +
    ".gift-checkout{margin-top:16px;border-top:1px solid var(--line,#d8e2da);padding-top:14px}" +
    ".gift-checkout h4{margin:0 0 8px;font-size:16px}" +
    ".gift-code-row{display:flex;gap:8px}" +
    ".gift-code-row input{flex:1;min-width:0;min-height:48px;border:1px solid #9fc7ab;border-radius:12px;padding:12px;font:inherit;text-transform:uppercase}" +
    ".gift-code-row button{min-height:48px;padding:10px 18px;border:0;border-radius:12px;background:#176b3a;color:#fff;font:700 15px inherit;cursor:pointer}" +
    ".gift-code-status{margin-top:8px;font-size:14px;line-height:1.5}" +
    ".gift-code-status.ok{color:#176b3a;font-weight:700}" +
    ".gift-code-status.err{color:#b3261e;font-weight:700}" +
    ".gift-remove{background:none;border:0;color:#176b3a;font:700 14px inherit;cursor:pointer;padding:6px 0;text-decoration:underline}";
  document.head.appendChild(style);

  function field(id, label, value, type, placeholder) {
    return '<div><label for="' + id + '">' + label + '</label><input id="' + id + '" type="' + (type || "text") +
      '" value="' + esc(value) + '" placeholder="' + esc(placeholder || "") + '"></div>';
  }

  function renderSection() {
    var host = document.getElementById("ajandekkartya");
    if (!host) return;
    host.innerHTML =
      '<section class="gift-section"><h2>' + T("Ajándékkártya", "Gift card") + '</h2>' +
      '<p>' + T("Lepd meg szeretteidet VOM ajándékkártyával! A kódot e-mailben küldjük az ajándékozottnak, a fizetést személyesen egyeztetjük (átutalás, Revolut vagy készpénz). A kártya 1 évig érvényes, a fel nem használt egyenleg megmarad.",
        "Surprise someone with a VOM gift card! We email the code to the recipient and agree payment personally (bank transfer, Revolut or cash). The card is valid for 1 year and any remaining balance stays on it.") + '</p>' +
      '<div class="gift-amounts" role="radiogroup" aria-label="' + T("Összeg", "Amount") + '">' +
      AMOUNTS.map(function (a) {
        return '<button type="button" data-gift-amount="' + a + '" class="' + (state.amount === a ? "active" : "") + '" aria-pressed="' + (state.amount === a) + '">' + money(a) + '</button>';
      }).join("") + '</div>' +
      '<div class="gift-grid">' +
      field("giftRecipientName", T("Ajándékozott neve *", "Recipient name *"), state.recipient_name) +
      field("giftRecipientEmail", T("Ajándékozott e-mail-címe *", "Recipient email *"), state.recipient_email, "email", "email@pelda.hu") +
      field("giftBuyerName", T("A te neved *", "Your name *"), state.buyer_name) +
      field("giftBuyerEmail", T("A te e-mail-címed *", "Your email *"), state.buyer_email, "email", "email@pelda.hu") +
      '<div class="gift-full"><label for="giftMessage">' + T("Üzenet az ajándékozottnak (opcionális)", "Message to the recipient (optional)") + '</label>' +
      '<textarea id="giftMessage" maxlength="500">' + esc(state.message) + '</textarea></div>' +
      '<div><label for="giftPayment">' + T("Fizetési mód *", "Payment method *") + '</label><select id="giftPayment">' +
      ["Banki átutalás", "Revolut", "Készpénz"].map(function (p) {
        var label = en() ? ({ "Banki átutalás": "Bank transfer", "Készpénz": "Cash", "Revolut": "Revolut" }[p]) : p;
        return '<option value="' + p + '"' + (state.payment === p ? " selected" : "") + '>' + label + '</option>';
      }).join("") + '</select></div>' +
      '<input id="giftWebsite" type="text" autocomplete="off" tabindex="-1" aria-hidden="true" style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">' +
      '</div>' +
      '<label class="gift-aszf"><input type="checkbox" id="giftAszf"' + (state.aszf ? " checked" : "") + '><span>' +
      T('Elfogadom az <a href="./aszf.html" target="_blank" rel="noopener">Általános Szerződési Feltételeket</a> és megismertem az <a href="./adatvedelem.html" target="_blank" rel="noopener">Adatvédelmi tájékoztatót</a>. *',
        'I accept the <a href="./aszf.html" target="_blank" rel="noopener">Terms and Conditions</a> and I have read the <a href="./adatvedelem.html" target="_blank" rel="noopener">Privacy Notice</a>. *') +
      '</span></label>' +
      '<button type="button" class="gift-buy" id="giftBuy">' + T("Ajándékkártya vásárlása", "Buy gift card") + ' · ' + money(state.amount) + '</button>' +
      '<div class="gift-status" id="giftStatus" aria-live="polite"></div></section>';

    host.querySelectorAll("[data-gift-amount]").forEach(function (b) {
      b.addEventListener("click", function () { save(); state.amount = Number(b.dataset.giftAmount); renderSection(); });
    });
    document.getElementById("giftBuy").addEventListener("click", buy);
  }
  function save() {
    var g = function (id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; };
    if (document.getElementById("giftBuyerName")) {
      state.buyer_name = g("giftBuyerName"); state.buyer_email = g("giftBuyerEmail");
      state.recipient_name = g("giftRecipientName"); state.recipient_email = g("giftRecipientEmail");
      state.message = g("giftMessage"); state.payment = g("giftPayment") || state.payment;
      state.aszf = document.getElementById("giftAszf").checked;
    }
  }
  function status(text) { var el = document.getElementById("giftStatus"); if (el) el.textContent = text; }
  function buy() {
    save();
    if (!state.aszf) { status(T("Kérjük, fogadd el az Általános Szerződési Feltételeket.", "Please accept the Terms and Conditions.")); return; }
    if (state.buyer_name.length < 2 || state.recipient_name.length < 2 ||
        !/^\S+@\S+\.\S+$/.test(state.buyer_email) || !/^\S+@\S+\.\S+$/.test(state.recipient_email)) {
      status(T("Kérjük, add meg a neveket és érvényes e-mail-címeket.", "Please enter the names and valid email addresses.")); return;
    }
    var btn = document.getElementById("giftBuy");
    btn.disabled = true;
    status(T("Feldolgozás…", "Processing…"));
    api({
      action: "purchase", amount: state.amount,
      buyer_name: state.buyer_name, buyer_email: state.buyer_email,
      recipient_name: state.recipient_name, recipient_email: state.recipient_email,
      message: state.message, payment: state.payment, lang: en() ? "en" : "hu",
      website: document.getElementById("giftWebsite").value
    }).then(function (d) {
      status(T("Köszönjük! A " + money(d.amount) + " értékű ajándékkártya kódját e-mailben elküldtük neki: " + state.recipient_name +
        ". A fizetésről személyesen egyeztetünk veled.",
        "Thank you! We emailed the " + money(d.amount) + " gift card code to " + state.recipient_name +
        ". We will contact you personally about payment."));
      state.message = "";
    }).catch(function (e) {
      status(T("Nem sikerült a vásárlás. Kérjük, próbáld újra.", "The purchase failed. Please try again.") + " (" + e.message + ")");
    }).finally(function () { btn.disabled = false; });
  }

  function renderCheckout() {
    var host = document.getElementById("giftCheckout");
    if (!host) return;
    var total = cartTotal();
    var applied = gift ? Math.min(gift.balance, total || gift.balance) : 0;
    host.innerHTML =
      '<div class="gift-checkout"><h4>' + T("Ajándékkártya beváltása", "Redeem a gift card") + '</h4>' +
      (gift
        ? '<div class="gift-code-status ok">' + T("Ajándékkártya (…" + gift.last4 + "): −" + money(applied) +
            (total > applied ? " · " + T("Fizetendő: ", "To pay: ") + money(total - applied) : " · " + T("A rendelést teljes egészében fedezi.", "It covers the whole order.")) +
            (gift.balance > applied ? " · " + T("Megmaradó egyenleg: ", "Remaining balance: ") + money(gift.balance - applied) : ""),
            "Gift card (…" + gift.last4 + "): −" + money(applied) +
            (total > applied ? " · To pay: " + money(total - applied) : " · It covers the whole order.") +
            (gift.balance > applied ? " · Remaining balance: " + money(gift.balance - applied) : "")) + '</div>' +
          '<button type="button" class="gift-remove" id="giftRemove">' + T("Ajándékkártya eltávolítása", "Remove gift card") + '</button>'
        : '<div class="gift-code-row"><input id="giftCode" autocomplete="off" placeholder="VOM-XXXX-XXXX-XXXX" aria-label="' + T("Ajándékkártya kód", "Gift card code") + '">' +
          '<button type="button" id="giftApply">' + T("Beváltás", "Apply") + '</button></div>' +
          '<div class="gift-code-status" id="giftCodeStatus" aria-live="polite"></div>') +
      '</div>';
    var remove = document.getElementById("giftRemove");
    if (remove) remove.addEventListener("click", function () { window.__vomGiftClear(); });
    var apply = document.getElementById("giftApply");
    if (apply) apply.addEventListener("click", function () {
      var code = document.getElementById("giftCode").value.trim();
      var st = document.getElementById("giftCodeStatus");
      if (!code) return;
      apply.disabled = true;
      st.className = "gift-code-status";
      st.textContent = T("Ellenőrzés…", "Checking…");
      api({ action: "validate", code: code }).then(function (d) {
        if (!d.valid) {
          st.className = "gift-code-status err";
          st.textContent = d.expired ? T("Ez az ajándékkártya lejárt.", "This gift card has expired.")
            : d.balance <= 0 ? T("Ennek az ajándékkártyának elfogyott az egyenlege.", "This gift card has no balance left.")
            : T("Ez az ajándékkártya nem használható.", "This gift card cannot be used.");
          apply.disabled = false;
          return;
        }
        gift = { code: code.toUpperCase(), balance: d.balance, last4: d.last4 };
        window.__vomGift = gift;
        renderCheckout();
      }).catch(function () {
        st.className = "gift-code-status err";
        st.textContent = T("Érvénytelen ajándékkártya kód.", "Invalid gift card code.");
        apply.disabled = false;
      });
    });
  }

  renderSection();
  renderCheckout();
  window.addEventListener("vom-language", function () { save(); renderSection(); renderCheckout(); });
  // A kosárösszeg változásakor frissül a beváltott összeg kijelzése.
  var totalEl = document.getElementById("total");
  if (totalEl) new MutationObserver(function () { if (gift) renderCheckout(); })
    .observe(totalEl, { childList: true, characterData: true, subtree: true });
})();
