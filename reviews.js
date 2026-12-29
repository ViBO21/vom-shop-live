// Termékértékelések: csillagok, vélemények, beküldő űrlap (2026-12-29).
// Új vélemény moderálás után jelenik meg (SaaS admin /shop-reviews).
(() => {
  const productId = new URLSearchParams(location.search).get("id");
  if (!productId) return;
  const en = () => document.documentElement.lang === "en";
  const T = (hu, eng) => (en() ? eng : hu);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const stars = (n, cls = "") =>
    `<span class="vom-stars ${cls}" aria-label="${n}/5">${[1, 2, 3, 4, 5].map((i) =>
      `<span class="${i <= Math.round(n) ? "on" : ""}">★</span>`).join("")}</span>`;

  const style = document.createElement("style");
  style.textContent = `
#vomReviews{margin:26px 0;background:#fff;border:1px solid #e4ebe5;border-radius:20px;padding:24px;color:#26342b}
#vomReviews h2{font-size:21px;margin:0 0 6px}
.vom-reviews-summary{display:flex;flex-wrap:wrap;gap:18px;align-items:center;margin:10px 0 18px}
.vom-reviews-avg{font-size:40px;font-weight:850;line-height:1}
.vom-stars{color:#d5ddd7;font-size:20px;letter-spacing:2px}
.vom-stars .on{color:#f2a900}
.vom-stars.big{font-size:26px}
.vom-reviews-dist{min-width:200px;flex:1;max-width:320px}
.vom-reviews-dist-row{display:flex;align-items:center;gap:8px;font-size:13px;color:#647269;margin:3px 0}
.vom-reviews-bar{flex:1;height:8px;background:#edf1ed;border-radius:99px;overflow:hidden}
.vom-reviews-bar i{display:block;height:100%;background:#f2a900;border-radius:99px}
.vom-review{border-top:1px solid #edf1ed;padding:16px 0}
.vom-review-head{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.vom-review-name{font-weight:800}
.vom-review-date{color:#7a887e;font-size:13px}
.vom-review-verified{background:#176b3a;color:#fff;border-radius:99px;padding:2px 9px;font-size:12px;font-weight:700}
.vom-review-title{font-weight:800;margin:8px 0 4px}
.vom-review-text{color:#46534a;line-height:1.7;margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
.vom-reviews-empty{color:#647269;line-height:1.6}
#vomReviewForm{border-top:1px solid #edf1ed;margin-top:8px;padding-top:20px}
#vomReviewForm h3{margin:0 0 12px;font-size:17px}
.vom-star-picker{display:flex;gap:4px;margin:4px 0 14px}
.vom-star-picker button{appearance:none;border:0;background:none;font-size:36px;line-height:1;color:#d5ddd7;cursor:pointer;padding:4px;min-width:44px;min-height:44px}
.vom-star-picker button.on{color:#f2a900}
.vom-review-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#vomReviewForm label{display:block;font-size:13px;font-weight:700;color:#52665a;margin-bottom:12px}
#vomReviewForm input,#vomReviewForm textarea{width:100%;box-sizing:border-box;margin-top:5px;padding:12px;border:1px solid #cfdcd2;border-radius:11px;font:inherit;font-size:16px;background:#fff;color:#14231a}
#vomReviewForm textarea{min-height:110px;resize:vertical}
.vom-review-submit{border:0;border-radius:11px;background:#176b3a;color:#fff;padding:14px 22px;font:inherit;font-weight:800;cursor:pointer;min-height:48px}
.vom-review-submit:disabled{opacity:.55;cursor:wait}
.vom-review-status{min-height:22px;margin-top:12px;font-size:14px;line-height:1.45}
.vom-review-status.ok{color:#176b3a;font-weight:700}
.vom-review-status.err{color:#a12b2b;font-weight:700}
.vom-review-note{color:#7a887e;font-size:12px;line-height:1.5;margin-top:10px}
@media(max-width:640px){#vomReviews{padding:18px}.vom-review-grid{grid-template-columns:1fr}}`;
  document.head.appendChild(style);

  const section = document.createElement("section");
  section.id = "vomReviews";
  const content = document.getElementById("content");
  if (content) content.after(section);
  else document.querySelector("main")?.appendChild(section);

  let data = null;
  let rating = 0;
  let submitted = false;

  function authPrefill() {
    try {
      const raw = Object.keys(localStorage).filter((k) => k.includes("auth-token"))
        .map((k) => localStorage.getItem(k)).find(Boolean);
      const user = raw ? JSON.parse(raw)?.user : null;
      return {
        email: user?.email || "",
        name: user?.user_metadata?.full_name || user?.user_metadata?.name || "",
      };
    } catch { return { email: "", name: "" }; }
  }

  function render() {
    const pre = authPrefill();
    const keep = {
      name: document.getElementById("vomReviewName")?.value ?? pre.name,
      email: document.getElementById("vomReviewEmail")?.value ?? pre.email,
      title: document.getElementById("vomReviewTitle")?.value ?? "",
      text: document.getElementById("vomReviewText")?.value ?? "",
    };
    let summary = "";
    let list = "";
    if (data && data.count > 0) {
      summary = `<div class="vom-reviews-summary">
        <div><div class="vom-reviews-avg">${String(data.average).replace(".", en() ? "." : ",")}</div>
        ${stars(data.average, "big")}
        <div class="vom-review-date">${data.count} ${T("értékelés alapján", "reviews")}</div></div>
        <div class="vom-reviews-dist">${data.distribution.map((d) => `
          <div class="vom-reviews-dist-row"><span>${d.star} ★</span>
          <span class="vom-reviews-bar"><i style="width:${data.count ? Math.round(d.count / data.count * 100) : 0}%"></i></span>
          <span>${d.count}</span></div>`).join("")}</div></div>`;
      list = data.reviews.map((r) => `<article class="vom-review">
        <div class="vom-review-head">${stars(r.rating)}
        <span class="vom-review-name">${esc(r.name)}</span>
        ${r.verified ? `<span class="vom-review-verified">✓ ${T("Igazolt vásárló", "Verified buyer")}</span>` : ""}
        <span class="vom-review-date">${esc(String(r.created_at).slice(0, 10))}</span></div>
        ${r.title ? `<p class="vom-review-title">${esc(r.title)}</p>` : ""}
        <p class="vom-review-text">${esc(r.text)}</p></article>`).join("");
    } else if (data) {
      list = `<p class="vom-reviews-empty">${T(
        "Még nincs értékelés erről a termékről. Légy te az első, aki véleményt ír!",
        "No reviews for this product yet. Be the first to write one!")}</p>`;
    } else {
      list = `<p class="vom-reviews-empty">${T("Értékelések betöltése…", "Loading reviews…")}</p>`;
    }
    section.innerHTML = `
      <h2>${T("Értékelések", "Reviews")}</h2>
      ${summary}${list}
      <form id="vomReviewForm" novalidate>
        <h3>${T("Írd meg a véleményed", "Write your review")}</h3>
        <div class="vom-star-picker" role="radiogroup" aria-label="${T("Értékelés csillaggal", "Star rating")}">
          ${[1, 2, 3, 4, 5].map((i) => `<button type="button" data-star="${i}"
            class="${i <= rating ? "on" : ""}" role="radio" aria-checked="${i === rating}"
            aria-label="${i} ${T("csillag", "stars")}">★</button>`).join("")}
        </div>
        <div class="vom-review-grid">
          <label>${T("Neved", "Your name")}<input id="vomReviewName" autocomplete="name" maxlength="80" value="${esc(keep.name)}"></label>
          <label>${T("E-mail-címed (nem jelenik meg)", "Your email (not published)")}
            <input id="vomReviewEmail" type="email" autocomplete="email" maxlength="254" value="${esc(keep.email)}"></label>
        </div>
        <label>${T("Cím (nem kötelező)", "Title (optional)")}<input id="vomReviewTitle" maxlength="120" value="${esc(keep.title)}"></label>
        <label>${T("Véleményed", "Your review")}<textarea id="vomReviewText" maxlength="2000">${esc(keep.text)}</textarea></label>
        <input id="vomReviewWebsite" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"
          style="position:absolute;left:-9999px;width:1px;height:1px;opacity:0">
        <button type="submit" class="vom-review-submit" id="vomReviewSubmit" ${submitted ? "disabled" : ""}>
          ${submitted ? T("Elküldve ✓", "Submitted ✓") : T("Értékelés küldése", "Submit review")}</button>
        <div class="vom-review-status" id="vomReviewStatus" aria-live="polite"></div>
        <p class="vom-review-note">${T(
          "A véleményed moderálás után jelenik meg az oldalon. Az e-mail-címedet nem tesszük közzé.",
          "Your review will appear after moderation. Your email address is not published.")}</p>
      </form>`;
    section.querySelectorAll("[data-star]").forEach((b) =>
      b.addEventListener("click", () => { rating = Number(b.dataset.star); render(); }));
    document.getElementById("vomReviewForm").addEventListener("submit", submit);
  }

  async function api(payload) {
    const base = window.VOM_CONFIG?.supabaseUrl;
    if (!base) throw new Error("config");
    const res = await fetch(base + "/functions/v1/product-reviews", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const out = await res.json().catch(() => ({}));
    if (!res.ok || !out.ok) throw Object.assign(new Error(out.error || res.status), { code: out.error });
    return out;
  }

  async function load() {
    try {
      data = await api({ action: "list", product_id: productId });
      if (data.count > 0) {
        const ld = document.createElement("script");
        ld.type = "application/ld+json";
        ld.textContent = JSON.stringify({
          "@context": "https://schema.org", "@type": "Product",
          aggregateRating: { "@type": "AggregateRating", ratingValue: data.average, reviewCount: data.count },
        });
        document.head.appendChild(ld);
      }
    } catch { data = { average: 0, count: 0, distribution: [], reviews: [] }; }
    render();
  }

  async function submit(e) {
    e.preventDefault();
    const st = document.getElementById("vomReviewStatus");
    const fail = (hu, eng) => { st.textContent = T(hu, eng); st.className = "vom-review-status err"; };
    const name = document.getElementById("vomReviewName").value.trim();
    const email = document.getElementById("vomReviewEmail").value.trim();
    const title = document.getElementById("vomReviewTitle").value.trim();
    const text = document.getElementById("vomReviewText").value.trim();
    if (!rating) return fail("Válassz csillagot az értékeléshez.", "Please select a star rating.");
    if (name.length < 2) return fail("Add meg a nevedet.", "Please enter your name.");
    if (!/^\S+@\S+\.\S+$/.test(email)) return fail("Adj meg érvényes e-mail-címet.", "Please enter a valid email address.");
    if (text.length < 10) return fail("Írj legalább egy mondatot a véleményedbe.", "Please write at least one sentence.");
    const btn = document.getElementById("vomReviewSubmit");
    btn.disabled = true; btn.textContent = T("Küldés…", "Submitting…");
    try {
      await api({
        action: "submit", product_id: productId, rating, name, email, title, text,
        lang: en() ? "en" : "hu",
        website: document.getElementById("vomReviewWebsite").value,
      });
      submitted = true;
      render();
      const st2 = document.getElementById("vomReviewStatus");
      st2.textContent = T(
        "Köszönjük! A véleményed moderálás után jelenik meg az oldalon.",
        "Thank you! Your review will appear after moderation.");
      st2.className = "vom-review-status ok";
    } catch (err) {
      btn.disabled = false; btn.textContent = T("Értékelés küldése", "Submit review");
      if (err.code === "already reviewed") {
        fail("Ezzel az e-mail-címmel már értékelted ezt a terméket.",
          "You have already reviewed this product with this email address.");
      } else {
        fail("Nem sikerült elküldeni. Próbáld újra később.", "Submission failed. Please try again later.");
      }
    }
  }

  render();
  load();
  // Nyelvváltáskor újrarendereljük (a shop HU/EN kapcsolója html lang-et állít).
  new MutationObserver(() => render())
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
