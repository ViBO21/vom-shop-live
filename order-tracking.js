// Rendeléskövetés kóddal + e-maillel, vendégként is (2026-12-29).
(() => {
  const en = () => document.documentElement.lang === "en";
  const T = (hu, eng) => (en() ? eng : hu);
  const style = document.createElement("style");
  style.textContent = `
#orderTrackOverlay{position:fixed;inset:0;background:rgba(10,25,16,.55);z-index:3000;display:none;align-items:center;justify-content:center;padding:16px}
#orderTrackOverlay.open{display:flex}
.order-track-box{background:#fff;color:#14231a;border-radius:18px;max-width:520px;width:100%;max-height:92vh;overflow:auto;padding:26px;box-shadow:0 24px 60px rgba(0,0,0,.3);position:relative}
.order-track-box h2{margin:0 34px 8px 0;font-size:22px}
.order-track-box p{color:#52665a;line-height:1.55;margin:0 0 16px}
.order-track-box label{display:block;font-size:13px;font-weight:700;color:#52665a;margin:12px 0 6px}
.order-track-box input{width:100%;box-sizing:border-box;padding:13px;border:1px solid #cfdcd2;border-radius:11px;font:inherit;font-size:16px;text-transform:uppercase}
.order-track-box input[type=email]{text-transform:none}
.order-track-submit{width:100%;margin-top:16px;border:0;border-radius:11px;background:#176b3a;color:#fff;padding:14px;font:inherit;font-weight:800;cursor:pointer}
.order-track-submit:disabled{opacity:.55;cursor:wait}
.order-track-close{position:absolute;top:12px;right:12px;width:38px;height:38px;border:0;border-radius:50%;background:#eef4ef;font-size:18px;cursor:pointer}
.order-track-status{min-height:22px;margin-top:12px;font-size:14px;line-height:1.45}
.order-track-status.err{color:#a12b2b;font-weight:700}
.order-track-steps{display:flex;margin:20px 0 6px}
.order-track-step{flex:1;text-align:center;position:relative;font-size:11px;font-weight:700;color:#8aa293;padding-top:30px;line-height:1.3}
.order-track-step::before{content:"";position:absolute;top:11px;left:0;right:0;height:3px;background:#dbe7de}
.order-track-step:first-child::before{left:50%}.order-track-step:last-child::before{right:50%}
.order-track-step i{position:absolute;top:0;left:50%;transform:translateX(-50%);width:24px;height:24px;border-radius:50%;background:#eef4ef;border:2px solid #cfdcd2;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:12px;color:#52665a;z-index:1}
.order-track-step.done{color:#176b3a}.order-track-step.done::before{background:#176b3a}
.order-track-step.done i{background:#176b3a;border-color:#176b3a;color:#fff}
.order-track-step.current{color:#0f3d24}.order-track-step.current i{background:#fff;border-color:#176b3a;color:#176b3a;box-shadow:0 0 0 4px #d9efdf}
.order-track-rejected{background:#fdecec;color:#a12b2b;border-radius:11px;padding:14px;font-weight:700;margin-top:16px}
.order-track-meta{margin-top:16px;border-top:1px solid #e3eee6;padding-top:14px;font-size:14px;line-height:1.7}
.order-track-meta ul{margin:6px 0;padding-left:18px}`;
  document.head.appendChild(style);

  const overlay = document.createElement("div");
  overlay.id = "orderTrackOverlay";
  overlay.innerHTML = `<div class="order-track-box" role="dialog" aria-modal="true" aria-labelledby="orderTrackTitle">
    <button type="button" class="order-track-close" id="orderTrackClose" aria-label="Bezárás">×</button>
    <h2 id="orderTrackTitle"></h2>
    <p id="orderTrackText"></p>
    <label for="orderTrackCode" id="orderTrackCodeLabel"></label>
    <input id="orderTrackCode" autocomplete="off" placeholder="VOM-XXXXXXXX">
    <label for="orderTrackEmail" id="orderTrackEmailLabel"></label>
    <input id="orderTrackEmail" type="email" autocomplete="email" placeholder="email@pelda.hu">
    <button type="button" class="order-track-submit" id="orderTrackSubmit"></button>
    <div class="order-track-status" id="orderTrackStatus" aria-live="polite"></div>
    <div id="orderTrackResult"></div>
  </div>`;
  document.body.appendChild(overlay);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function labels() {
    $("orderTrackTitle").textContent = T("Rendelés követése", "Track your order");
    $("orderTrackText").textContent = T(
      "Add meg a rendelési kódodat és azt az e-mail-címet, amivel rendeltél. Bejelentkezés nem szükséges.",
      "Enter your order code and the email address you ordered with. No sign-in needed.");
    $("orderTrackCodeLabel").textContent = T("Rendelési kód", "Order code");
    $("orderTrackEmailLabel").textContent = T("E-mail-cím", "Email address");
    $("orderTrackSubmit").textContent = T("Állapot lekérése", "Check status");
  }
  function open(code) {
    labels();
    if (code) $("orderTrackCode").value = code;
    overlay.classList.add("open");
    setTimeout(() => $(code ? "orderTrackEmail" : "orderTrackCode").focus(), 50);
  }
  function close() { overlay.classList.remove("open"); }
  $("orderTrackClose").addEventListener("click", close);
  overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  window.__vomOpenOrderTracking = open;

  // Footer link beszúrása az Információ oszlopba.
  const links = document.querySelector(".vom-footer-links");
  if (links) {
    const a = document.createElement("a");
    a.href = "#rendeles-kovetes";
    a.id = "orderTrackFooterLink";
    a.textContent = T("Rendelés követése", "Track your order");
    a.addEventListener("click", (e) => { e.preventDefault(); open(); });
    links.appendChild(a);
    new MutationObserver(() => { a.textContent = T("Rendelés követése", "Track your order"); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  const STEPS = [
    ["new", "Új", "New"],
    ["review", "Ellenőrzés alatt", "Under review"],
    ["procurement", "Beszerzés alatt", "Being sourced"],
    ["ordered", "Megrendelve", "Ordered"],
    ["completed", "Teljesítve", "Completed"],
  ];
  function render(order) {
    const idx = STEPS.findIndex(([s]) => s === order.status);
    let html = "";
    if (order.status === "rejected") {
      html += `<div class="order-track-rejected">${esc(T("Rendelésed elutasítva. Kérdés esetén írj nekünk: adam.nemes21@gmail.com", "Your order was rejected. Questions? Email us: adam.nemes21@gmail.com"))}</div>`;
    } else {
      html += `<div class="order-track-steps">` + STEPS.map(([, hu, eng], i) => {
        const cls = i < idx ? "done" : i === idx ? "current" : "";
        const mark = i < idx || order.status === "completed" ? "✓" : String(i + 1);
        return `<div class="order-track-step ${order.status === "completed" ? "done" : cls}"><i>${mark}</i>${esc(T(hu, eng))}</div>`;
      }).join("") + `</div>`;
    }
    const date = order.submitted_at ? new Date(order.submitted_at).toLocaleDateString(en() ? "en-GB" : "hu-HU") : "";
    const total = order.total_amount != null
      ? (order.currency==="EUR"?Number(order.total_amount):Math.round(Number(order.total_amount))).toLocaleString(en() ? "en-GB" : "hu-HU") + " " + (order.currency === "EUR" ? "EUR" : "Ft") : "";
    const fulfillment = order.fulfillment_method === "delivery"
      ? T("Házhoz szállítás", "Home delivery") : T("Személyes átvétel", "Personal pickup");
    html += `<div class="order-track-meta">
      <div><strong>${esc(order.reservation_code)}</strong>${date ? " · " + esc(date) : ""}</div>
      <div>${esc(fulfillment)}${total ? " · " + esc(T("Végösszeg", "Total")) + ": <strong>" + esc(total) + "</strong>" : ""}</div>
      ${order.items?.length ? "<ul>" + order.items.map((i) =>
        `<li>${esc(i.product_name)}${i.variant ? " (" + esc(i.variant) + ")" : ""} × ${esc(i.quantity)}</li>`).join("") + "</ul>" : ""}
    </div>`;
    $("orderTrackResult").innerHTML = html;
  }

  async function submit() {
    const code = $("orderTrackCode").value.trim().toUpperCase();
    const email = $("orderTrackEmail").value.trim();
    const status = $("orderTrackStatus");
    status.className = "order-track-status";
    $("orderTrackResult").innerHTML = "";
    if (!code || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.classList.add("err");
      status.textContent = T("Add meg a rendelési kódot és érvényes e-mail-címet.", "Enter your order code and a valid email address.");
      return;
    }
    const btn = $("orderTrackSubmit");
    btn.disabled = true;
    status.textContent = T("Lekérdezés…", "Checking…");
    try {
      const base = (window.VOM_CONFIG && window.VOM_CONFIG.supabaseUrl) || "https://gkbmlxplufepjmbttuzj.supabase.co";
      const res = await fetch(base + "/functions/v1/order-tracking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.order) {
        status.classList.add("err");
        status.textContent = T(
          "Nem találtunk ilyen rendelést. Ellenőrizd a kódot és az e-mail-címet.",
          "We could not find that order. Check the code and email address.");
        return;
      }
      status.textContent = "";
      render(data.order);
    } catch {
      status.classList.add("err");
      status.textContent = T("Hiba történt, próbáld újra később.", "Something went wrong, please try again later.");
    } finally { btn.disabled = false; }
  }
  $("orderTrackSubmit").addEventListener("click", submit);
  [$("orderTrackCode"), $("orderTrackEmail")].forEach((el) =>
    el.addEventListener("keydown", (e) => { if (e.key === "Enter") submit(); }));

  const params = new URLSearchParams(location.search);
  if (params.has("track")) open(params.get("track") || "");
})();
