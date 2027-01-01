/* Ajándékkártya: vásárlás az ajandekkartya.html aloldalon (kód csak a fizetés jóváhagyása után megy e-mailben az ajándékozottnak),
   beváltás a checkout fizetési lépésében. Backend: gift-cards Edge Function. */
(function () {
  var AMOUNTS = [5000, 10000, 20000, 50000];
  var state = { amount: 10000, buyer_name: "", buyer_email: "", recipient_name: "", recipient_email: "", message: "", payment: "Banki átutalás", aszf: false };
  var gift = null; // {code, balance, last4}
  window.__vomGift = null;

  function en() { try { var l = localStorage.getItem("vom_shop_language_v2"); if (l) return l === "en"; } catch (e) {} return document.documentElement.lang === "en"; }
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
    ".gift-section{margin:10px 0 8px;color:#17231b}" +
    ".gift-section h1{margin:14px 0 8px;font-size:clamp(28px,4vw,38px);font-weight:600;color:#17231b}" +
    ".gift-lead{margin:0 0 24px;color:#405046;line-height:1.55;max-width:none;font-size:16.5px}" +
    ".gift-cards{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin:0 0 26px}" +
    "@media(max-width:900px){.gift-cards{grid-template-columns:1fr 1fr}}" +
    "@media(max-width:640px){.gift-cards{gap:10px}.gift-card{padding:12px 14px}.gift-card-amount{font-size:21px}.gift-buy{width:100%}}" +
    ".gift-card{position:relative;display:flex;flex-direction:column;aspect-ratio:1.586;border-radius:18px;border:2px solid transparent;padding:16px 18px;text-align:left;cursor:pointer;overflow:hidden;font:inherit;color:#fff;box-shadow:0 10px 24px rgba(20,53,35,.16);transition:transform .15s,box-shadow .15s}" +
    ".gift-card:hover{transform:translateY(-3px);box-shadow:0 16px 30px rgba(20,53,35,.22)}" +
    ".gift-card:focus-visible{outline:3px solid #43a96b;outline-offset:3px}" +
    ".gift-card.active{border-color:#176b3a;box-shadow:0 0 0 3px #bfe3cc,0 16px 30px rgba(20,53,35,.24)}" +
    ".gift-card:before,.gift-card:after{content:'';position:absolute;border-radius:50%;background:rgba(255,255,255,.14)}" +
    ".gift-card:before{width:190px;height:190px;right:-70px;top:-90px}" +
    ".gift-card:after{width:130px;height:130px;right:26px;bottom:-78px;background:rgba(255,255,255,.10)}" +
    ".gift-card-5000{background:linear-gradient(135deg,#7fb98e,#4c9464)}" +
    ".gift-card-10000{background:linear-gradient(135deg,#2e8b57,#176b3a)}" +
    ".gift-card-20000{background:linear-gradient(135deg,#14532d,#1d7a43)}" +
    ".gift-card-50000{background:linear-gradient(135deg,#0d3520,#14532d 58%,#8a6d2f)}" +
    ".gift-card-top{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:flex-start;gap:10px}" +
    ".gift-card-brand{font-weight:600;letter-spacing:.14em;font-size:15px;line-height:1.25}" +
    ".gift-card-brand small{display:block;letter-spacing:.04em;font-weight:400;font-size:11px;line-height:1.25;opacity:.88;margin-top:2px}" +
    ".gift-card-check{display:none;place-items:center;width:26px;height:26px;border-radius:50%;background:#fff;color:#176b3a;font-weight:700;flex:0 0 26px}" +
    ".gift-card.active .gift-card-check{display:grid}" +
    ".gift-card-amount{position:relative;z-index:1;display:block;margin-top:auto;padding-top:10px;font-size:clamp(22px,3vw,32px);line-height:1.15;font-weight:600;letter-spacing:.01em;white-space:nowrap}" +
    ".gift-card-label{position:relative;z-index:1;display:block;margin-top:3px;font-size:14px;line-height:1.3;font-weight:400;opacity:.94}" +
    ".gift-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;margin:0 0 26px}" +
    "@media(max-width:760px){.gift-steps{grid-template-columns:1fr}}" +
    ".gift-step{background:#fff;border:1px solid #e1e8e2;border-radius:14px;padding:16px 18px}" +
    ".gift-step b{display:block;font-weight:600;color:#176b3a;margin:0 0 5px}" +
    ".gift-step span{color:#405046;font-size:14px;line-height:1.55}" +
    ".gift-form{background:#fff;border:1px solid #e1e8e2;border-radius:18px;padding:24px;box-shadow:0 8px 24px rgba(20,35,28,.06)}" +
    ".gift-form h2{margin:0 0 16px;font-size:20px;font-weight:600}" +
    ".gift-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px}" +
    "@media(max-width:640px){.gift-grid{grid-template-columns:1fr}.gift-form{padding:18px}}" +
    ".gift-grid label{display:block;font-size:13px;font-weight:400;color:#536258;margin:0 0 5px}" +
    ".gift-grid input,.gift-grid textarea,.gift-grid select{width:100%;box-sizing:border-box;min-height:48px;border:1px solid #dce5de;border-radius:9px;padding:11px 12px;font:inherit;font-size:16px;font-weight:400;color:#17231b;background:#fff}" +
    ".gift-grid input:focus,.gift-grid textarea:focus,.gift-grid select:focus{outline:2px solid #bfe3cc;border-color:#43a96b}" +
    ".gift-grid select{appearance:none;-webkit-appearance:none;padding-right:42px;background-image:url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23176b3a' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\");background-repeat:no-repeat;background-position:right 14px center;cursor:pointer}" +
    ".gift-grid textarea{min-height:64px;resize:vertical}" +
    ".gift-full{grid-column:1/-1}" +
    ".gift-aszf{display:flex;gap:10px;align-items:flex-start;margin:16px 0;font-size:14px;line-height:1.55;cursor:pointer;color:#405046}" +
    ".gift-aszf input{width:22px;height:22px;flex:0 0 22px;margin:1px 0 0;accent-color:#176b3a}" +
    ".gift-aszf a{color:#176b3a}" +
    ".gift-buy{min-height:52px;padding:13px 28px;border:0;border-radius:999px;background:#176b3a;color:#fff;font:inherit;font-size:16px;font-weight:600;cursor:pointer}" +
    ".gift-buy:hover{background:#12572f}" +
    ".gift-buy:disabled{opacity:.6;cursor:wait}" +
    ".gift-status{margin-top:14px;font-weight:600;line-height:1.55;color:#176b3a}" +
    ".gift-checkout{margin-top:16px;border-top:1px solid var(--line,#d8e2da);padding-top:14px}" +
    ".gift-checkout h4{margin:0 0 8px;font-size:16px}" +
    ".gift-code-row{display:flex;gap:8px}" +
    ".gift-code-row input{flex:1;min-width:0;min-height:48px;border:1px solid #9fc7ab;border-radius:12px;padding:12px;font:inherit;font-size:16px;text-transform:uppercase}" +
    ".gift-code-row button{min-height:48px;padding:10px 18px;border:0;border-radius:12px;background:#176b3a;color:#fff;font:inherit;font-weight:600;cursor:pointer}" +
    ".gift-code-status{margin-top:8px;font-size:14px;line-height:1.5}" +
    ".gift-code-status.ok{color:#176b3a;font-weight:600}" +
    ".gift-code-status.err{color:#b3261e;font-weight:600}" +
    ".gift-remove{background:none;border:0;color:#176b3a;font:inherit;font-weight:600;cursor:pointer;padding:6px 0;min-height:44px;text-decoration:underline}";
  document.head.appendChild(style);

  function field(id, label, value, type, placeholder) {
    return '<div><label for="' + id + '">' + label + '</label><input id="' + id + '" type="' + (type || "text") +
      '" value="' + esc(value) + '" placeholder="' + esc(placeholder || "") + '"></div>';
  }

  function renderSection() {
    var host = document.getElementById("ajandekkartya");
    if (!host) return;
    host.innerHTML =
      '<section class="gift-section"><h1>' + T("Ajándékkártya", "Gift card") + '</h1>' +
      '<p class="gift-lead">' + T("Lepd meg szeretteidet VOM ajándékkártyával! Válassz összeget, a fizetést személyesen egyeztetjük (átutalás, Revolut vagy készpénz), és a kódot csak a fizetés jóváhagyása után küldjük e-mailben az ajándékozottnak. A kártya az aktiválástól 1 évig érvényes, a fel nem használt egyenleg megmarad.",
        "Surprise someone with a VOM gift card! Choose an amount, we agree payment personally (bank transfer, Revolut or cash), and we email the code to the recipient only after we approve the payment. The card is valid for 1 year from activation and any remaining balance stays on it.") + '</p>' +
      '<div class="gift-cards" role="radiogroup" aria-label="' + T("Összeg", "Amount") + '">' +
      AMOUNTS.map(function (a) {
        return '<button type="button" data-gift-amount="' + a + '" class="gift-card gift-card-' + a + (state.amount === a ? " active" : "") +
          '" role="radio" aria-checked="' + (state.amount === a) + '" aria-label="' + money(a) + '">' +
          '<span class="gift-card-top"><span class="gift-card-brand">VOM<small>' + T("Elérhető egészség", "Accessible health") + '</small></span>' +
          '<span class="gift-card-check" aria-hidden="true">✓</span></span>' +
          '<span class="gift-card-amount">' + money(a) + '</span>' +
          '<span class="gift-card-label">' + T("Ajándékkártya", "Gift card") + '</span></button>';
      }).join("") + '</div>' +
      '<div class="gift-steps">' +
      '<div class="gift-step"><b>1. ' + T("Válassz összeget", "Choose an amount") + '</b><span>' + T("5 000 és 50 000 Ft között, a fenti kártyák közül.", "Between HUF 5,000 and 50,000, from the cards above.") + '</span></div>' +
      '<div class="gift-step"><b>2. ' + T("Fizetés jóváhagyása", "Payment approval") + '</b><span>' + T("A fizetést személyesen egyeztetjük; a kódot csak a fizetés jóváhagyása után küldjük az ajándékozottnak, üzeneteddel együtt.", "We agree payment personally; we send the code to the recipient, together with your message, only after we approve the payment.") + '</span></div>' +
      '<div class="gift-step"><b>3. ' + T("Beváltható a shopban", "Redeemable in the shop") + '</b><span>' + T("A pénztárnál, az aktiválástól 1 évig érvényes, a maradék egyenleg megmarad.", "At checkout, valid for 1 year from activation, remaining balance stays on the card.") + '</span></div>' +
      '</div>' +
      '<div class="gift-form"><h2>' + T("Vásárlási adatok", "Purchase details") + '</h2><div class="gift-grid">' +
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
      '<div class="gift-status" id="giftStatus" aria-live="polite"></div></div></section>';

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
      status(T("Köszönjük! A " + money(d.amount) + " értékű ajándékkártya rendelésedet megkaptuk. A fizetésről személyesen egyeztetünk veled, és a kódot csak a fizetés jóváhagyása után küldjük e-mailben neki: " + state.recipient_name + ".",
        "Thank you! We received your " + money(d.amount) + " gift card order. We will contact you personally about payment, and we will email the code to " + state.recipient_name + " only after we approve the payment."));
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
          st.textContent = d.status === "pending" ? T("Ez az ajándékkártya még nem aktív, a fizetés jóváhagyására vár.", "This gift card is not active yet; it is awaiting payment approval.")
            : d.expired ? T("Ez az ajándékkártya lejárt.", "This gift card has expired.")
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
  document.addEventListener("vom-lang-change", function () { save(); renderSection(); renderCheckout(); });
  // A kosárösszeg változásakor frissül a beváltott összeg kijelzése.
  var totalEl = document.getElementById("total");
  if (totalEl) new MutationObserver(function () { if (gift) renderCheckout(); })
    .observe(totalEl, { childList: true, characterData: true, subtree: true });
})();
