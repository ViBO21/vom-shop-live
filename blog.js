/* VOM blog termékkártyák: élő katalógusból, kulcsszó alapján (2026-12-29) */
(function () {
  var boxes = document.querySelectorAll("[data-blog-products]");
  if (!boxes.length) return;
  var norm = function (v) {
    return String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var money = function (n) {
    return new Intl.NumberFormat("hu-HU", { style: "currency", currency: "HUF", maximumFractionDigits: 0 }).format(n);
  };
  function price(p, rate) {
    if (p.customer_currency === "EUR") {
      return rate ? money(Number(p.customer_price) * rate) : null;
    }
    return money(Number(p.customer_price));
  }
  function render(box, products, rate) {
    var kws = (box.getAttribute("data-blog-products") || "").split("|").map(norm).filter(Boolean);
    var prefer = norm(box.getAttribute("data-prefer") || "");
    var excl = ["krem","fenyvedo","zuhany","szurobetet","szappan","sampon","tusfurdo","testapolo","arcmaszk","szemkornyek","hajfestek","dezodor","cream","maszk","haj"];
    var scored = products
      .filter(function (p) { return p.image_url && !p.unavailable; })
      .map(function (p) {
        var name = norm(p.name), brand = norm(p.brand);
        var hit = kws.some(function (k) { return name.indexOf(k) !== -1; })
          && !excl.some(function (k) { return name.indexOf(k) !== -1; });
        if (!hit) return null;
        var score = 0;
        if (prefer && brand.indexOf(prefer) !== -1) score += 10;
        if (kws.some(function (k) { return name.indexOf(k) === 0; })) score += 3;
        return { p: p, score: score };
      })
      .filter(Boolean)
      .sort(function (a, b) { return b.score - a.score || a.p.name.localeCompare(b.p.name, "hu"); });
    var chosen = [], brands = {};
    for (var i = 0; i < scored.length && chosen.length < 3; i++) {
      var b = norm(scored[i].p.brand);
      if (brands[b] && scored.length > 3) continue;
      brands[b] = true;
      chosen.push(scored[i].p);
    }
    if (chosen.length < 3) {
      for (var j = 0; j < scored.length && chosen.length < 3; j++) {
        if (chosen.indexOf(scored[j].p) === -1) chosen.push(scored[j].p);
      }
    }
    if (!chosen.length) {
      box.innerHTML = '<p class="pempty">Jelenleg nincs elérhető kapcsolódó termék – nézz körül a <a href="./shop.html">webshopban</a>.</p>';
      return;
    }
    box.innerHTML = chosen.map(function (p) {
      var pr = price(p, rate);
      return '<a class="pcard" href="./product.html?id=' + encodeURIComponent(p.id) + '">'
        + '<span class="ph"><img loading="lazy" decoding="async" src="' + esc(p.image_url) + '" alt="' + esc(p.name) + '"></span>'
        + '<span class="pb"><span class="pn">' + esc(p.name) + (p.variant ? " · " + esc(p.variant) : "") + "</span>"
        + (p.brand ? '<span class="pbrand">' + esc(p.brand) + "</span>" : "")
        + (pr ? '<span class="pprice">' + esc(pr) + "</span>" : "")
        + '<span class="pbtn">Megnézem</span></span></a>';
    }).join("");
  }
  try {
    var sb = window.supabase.createClient(window.VOM_CONFIG.supabaseUrl, window.VOM_CONFIG.supabaseAnonKey);
    Promise.all([
      window.VOM_SHOP_ADAPTER.loadProducts(sb, true),
      window.VOM_SHOP_ADAPTER.loadRate(sb)
    ]).then(function (res) {
      var rate = res[1] && res[1].mid_rate ? Number(res[1].mid_rate) : null;
      boxes.forEach(function (box) { render(box, res[0], rate); });
    }).catch(function () {
      boxes.forEach(function (box) {
        box.innerHTML = '<p class="pempty">A termékek most nem tölthetők be – <a href="./shop.html">irány a webshop</a>.</p>';
      });
    });
  } catch (e) { /* config hiányában a statikus link marad */ }
})();
