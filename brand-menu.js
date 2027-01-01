/* VOM Márkák mega menü – minden nyilvános oldalon (2026-12-31)
   A menüsor „Márkák” pontja mega menüt nyit az összes márkával,
   termékszámmal, ABC sorrendben. Választáskor a márka
   aloldalára visz (termekek.html). */
(function () {
  var SUPABASE_URL = (window.VOM_CONFIG && window.VOM_CONFIG.supabaseUrl) || "https://gkbmlxplufepjmbttuzj.supabase.co";
  var SUPABASE_KEY = (window.VOM_CONFIG && window.VOM_CONFIG.supabaseAnonKey) || "sb_publishable_kMgB-4fxfnn18e3cswSxag_Z-upYIUZ";
  var ORG_ID = (window.VOM_CONFIG && window.VOM_CONFIG.organizationId) || "c5540e5b-5012-4316-aee1-cf43b18841c1";
  var CACHE_KEY = "vom_brand_menu_v1";

  function isEn() { return document.documentElement.lang === "en"; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var css = ""
    + ".brand-mega-wrap{display:block;position:relative;flex:0 0 auto}"
    + ".brand-mega-btn{display:inline-flex;align-items:center;gap:6px}"
    + ".brand-mega-btn .brand-mega-chev{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:transform .18s}"
    + ".brand-mega-btn[aria-expanded=\"true\"]{background:#eaf6ee;color:#176b3a}"
    + ".brand-mega-btn[aria-expanded=\"true\"] .brand-mega-chev{transform:rotate(180deg)}"
    + ".brand-mega-panel{position:fixed;top:clamp(8px,var(--brand-mega-top,150px),calc(100dvh - 180px));left:50%;transform:translateX(-50%);width:min(1180px,calc(100vw - 32px));max-height:calc(100dvh - var(--brand-mega-top,150px) - 16px);overflow:auto;background:#fff;border:1px solid #e3eae4;border-radius:20px;box-shadow:0 28px 60px rgba(16,46,32,.22);z-index:1200;text-align:left;padding:20px 24px 16px}"
    + ".brand-mega-panel[hidden]{display:none}"
    + ".brand-mega-head{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;margin-bottom:12px}"
    + ".brand-mega-head h3{margin:0;font-size:14px;font-weight:800;line-height:1.3;color:#176b3a}"
    + ".brand-mega-head p{margin:0;font-size:13px;font-weight:500;line-height:1.35;color:#66736a}"
    + ".brand-mega-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));column-gap:18px}"
    + ".brand-mega-item{display:flex;align-items:baseline;gap:7px;border:0;background:transparent;padding:5px 9px;font-family:inherit;font-size:14px;font-weight:500;line-height:1.35;color:#2c4636;cursor:pointer;text-align:left;border-radius:9px;white-space:nowrap;overflow:hidden}"
    + ".brand-mega-item span{overflow:hidden;text-overflow:ellipsis}"
    + ".brand-mega-item:hover,.brand-mega-item.active{background:#eaf6ee;color:#176b3a}"
    + ".brand-mega-item .brand-mega-count{margin-left:auto;font-size:12px;font-weight:600;color:#8aa291;flex:0 0 auto}"
    + ".brand-mega-foot{margin-top:12px;padding-top:12px;border-top:1px solid #e6eee8}"
    + ".brand-mega-foot button{border:0;background:transparent;padding:4px 0;font-family:inherit;font-size:14px;font-weight:700;line-height:1.3;color:#176b3a;cursor:pointer}"
    + ".brand-mega-empty{padding:18px 4px;font-size:14px;font-weight:500;line-height:1.35;color:#66736a}"
    + "@media(max-width:1180px){.brand-mega-grid{grid-template-columns:repeat(5,minmax(0,1fr))}}"
    + "@media(max-width:980px){.brand-mega-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}"
    + "@media(max-width:850px){.brand-mega-panel{left:12px;right:12px;transform:none;width:auto;padding:16px}.brand-mega-grid{grid-template-columns:repeat(2,minmax(0,1fr));column-gap:10px}.brand-mega-item{font-size:14px;padding:8px 9px}}"
    + "@media(max-width:640px){.brand-mega-panel{padding:14px}.brand-mega-item{min-height:44px;white-space:normal;overflow:visible;align-items:center}.brand-mega-item span{overflow:visible;text-overflow:clip;min-width:0;overflow-wrap:anywhere}.brand-mega-foot button{min-height:44px;padding:8px 0}}"
    + "@media(max-width:380px){.brand-mega-head h3,.brand-mega-item,.brand-mega-foot button{font-size:13px}.brand-mega-head p{font-size:12.5px}}"
    + ".brand-mega-head h3,.brand-mega-item,.brand-mega-foot button{font-family:inherit!important;font-size:14px!important;line-height:1.3!important}"
    + ".brand-mega-head h3{font-weight:800!important;color:#176b3a}.brand-mega-item{font-weight:500!important}.brand-mega-foot button{font-weight:700!important}"
    + "@media(max-width:380px){.brand-mega-head h3,.brand-mega-item,.brand-mega-foot button{font-size:13px!important}}";

  function loadBrands() {
    try {
      var cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      if (cached && Date.now() - cached.at < 10 * 60 * 1000 && cached.brands && cached.brands.length) {
        return Promise.resolve(cached.brands);
      }
    } catch (e) { /* cache nélkül megy tovább */ }
    var url = SUPABASE_URL + "/rest/v1/shop_products?select=brand"
      + "&organization_id=eq." + encodeURIComponent(ORG_ID)
      + "&active=eq.true&catalog_status=eq.ready&brand=not.is.null&order=brand";
    /* PostgREST oldalanként legfeljebb 1000 sort ad, ezért lapozunk. */
    function fetchPage(from) {
      return fetch(url, { headers: {
        apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY,
        "Range-Unit": "items", Range: from + "-" + (from + 999)
      } }).then(function (r) {
        if (!r.ok && r.status !== 206) throw new Error("brand fetch " + r.status);
        return r.json();
      }).then(function (rows) {
        return rows.length === 1000
          ? fetchPage(from + 1000).then(function (rest) { return rows.concat(rest); })
          : rows;
      });
    }
    return fetchPage(0)
      .then(function (rows) {
        var counts = {};
        rows.forEach(function (row) {
          var brand = (row.brand || "").trim();
          if (brand) counts[brand] = (counts[brand] || 0) + 1;
        });
        var brands = Object.keys(counts)
          .map(function (brand) { return { brand: brand, count: counts[brand] }; })
          .sort(function (a, b) { return a.brand.localeCompare(b.brand, "hu", { sensitivity: "base" }); });
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), brands: brands })); } catch (e) { /* nem baj */ }
        return brands;
      });
  }

  function init() {
    var row = document.querySelector(".shop-menu-row");
    if (!row || row.querySelector(".brand-mega-wrap")) return;
    var old = row.querySelector('[data-menu-scroll="brandStrip"], a[href$="#brandStrip"]');
    if (!old) return;

    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    var wrap = document.createElement("div");
    wrap.className = "brand-mega-wrap";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "shop-menu-item brand-mega-btn";
    btn.setAttribute("aria-haspopup", "true");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "brandMegaMenu");
    var panel = document.createElement("div");
    panel.className = "brand-mega-panel";
    panel.id = "brandMegaMenu";
    panel.hidden = true;
    panel.setAttribute("role", "menu");
    wrap.appendChild(btn);
    /* A panel a bodyba kerul (portal): a menüsor overflow-x:auto,
       mask/transform/backdrop-filter osai iOS Safariban/Chrome-ban
       levaghatjak a fixed panelt (Adam, 2027-01-01). */
    document.body.appendChild(panel);
    old.replaceWith(wrap);

    var open = false, brands = null, loading = null;
    var onShop = !!document.getElementById("brand") && !!document.getElementById("products");

    function btnLabel() {
      btn.innerHTML = "<span>" + (isEn() ? "Brands" : "Márkák") + "</span>"
        + '<svg class="brand-mega-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      panel.setAttribute("aria-label", isEn() ? "Brands" : "Márkák");
    }

    function render() {
      var en = isEn();
      if (!brands) {
        panel.innerHTML = '<div class="brand-mega-empty">' + (en ? "Loading brands…" : "Márkák betöltése…") + "</div>";
        return;
      }
      var selected = onShop ? document.getElementById("brand").value : (new URLSearchParams(location.search).get("brand") || "");
      panel.innerHTML =
        '<div class="brand-mega-head"><h3>' + (en ? "Brands" : "Márkák") + " (" + brands.length + ")</h3>"
        + "<p>" + (en ? "Choose a brand (A–Z), the number shows its products:" : "Válassz márkát (ABC sorrendben), a szám a termékeit mutatja:") + "</p></div>"
        + '<div class="brand-mega-grid">'
        + brands.map(function (x) {
            return '<button type="button" class="brand-mega-item' + (x.brand === selected ? " active" : "")
              + '" data-brand-mega="' + esc(x.brand) + '" role="menuitem" title="' + esc(x.brand) + '">'
              + "<span>" + esc(x.brand) + '</span><span class="brand-mega-count">' + x.count + "</span></button>";
          }).join("")
        + "</div>"
;
    }

    function position() {
      var header = document.querySelector("header.top");
      var top = header ? Math.round(header.getBoundingClientRect().bottom) + 8 : 150;
      top = Math.max(8, Math.min(top, Math.max(8, window.innerHeight - 180)));
      panel.style.setProperty("--brand-mega-top", top + "px");
    }

    function setOpen(next) {
      open = next;
      btn.setAttribute("aria-expanded", String(open));
      if (open) {
        document.dispatchEvent(new CustomEvent("vom-close-category-menu"));
        position();
        render();
        if (!brands && !loading) {
          loading = loadBrands().then(function (list) {
            brands = list;
            if (open) render();
          }).catch(function () {
            loading = null;
            if (open) {
              panel.innerHTML = '<div class="brand-mega-empty">'
                + (isEn() ? "Brands could not be loaded. Please try again." : "A márkák betöltése nem sikerült. Próbáld újra.")
                + "</div>";
            }
          });
        }
      }
      panel.hidden = !open;
      panel.style.display = open ? "block" : "none";
    }

    function select(brand) {
      setOpen(false);
      /* Ádám, 2026-12-31: márkaválasztás külön aloldalra visz,
         nem a főoldal alján lévő listára. */
      location.href = brand
        ? "./termekek.html?brand=" + encodeURIComponent(brand)
        : "./termekek.html";
    }

    btn.addEventListener("click", function () { setOpen(!open); });
    /* A Termékek menü eseménnyel zárja, nem szintetikus kattintással:
       az felbuborékolna a documentre és visszazárná a Termékek menüt,
       ezért kellett aloldalon kétszer kattintani (Ádám, 2026-12-31). */
    document.addEventListener("vom-close-brand-menu", function () { if (open) setOpen(false); });
    /* Mega menü csak kattintásra nyílik (Ádám, 2026-12-31) */
    panel.addEventListener("click", function (e) {
      var item = e.target.closest("[data-brand-mega]");
      if (item) return select(item.dataset.brandMega);
    });
    document.addEventListener("click", function (e) {
      if (open && !wrap.contains(e.target) && !panel.contains(e.target)) {
        /* A masik mega menu gombjara koppintva csak zarunk, a koppintast
           nem nyeljuk el: egy koppintassal valtson a menu. */
        var switching = e.target.closest && e.target.closest(".mega-btn,.brand-mega-btn");
        setOpen(false);
        if (!switching && window.matchMedia && window.matchMedia("(max-width:850px)").matches) {
          e.preventDefault(); e.stopPropagation();
        }
      }
    }, true);
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && open) { setOpen(false); btn.focus(); }
    });
    window.addEventListener("resize", function () { if (open) position(); });
    document.addEventListener("vom-language", function () { btnLabel(); if (open) render(); });
    new MutationObserver(function () { btnLabel(); if (open) render(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    btnLabel();
    /* Előtöltés, hogy nyitáskor azonnal látszódjon a lista. */
    loading = loadBrands().then(function (list) { brands = list; }).catch(function () { loading = null; });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
