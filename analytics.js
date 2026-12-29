/* VOM Google Analytics with prior cookie consent (Consent Mode v2).
   The Google tag is only loaded after the visitor accepts analytics cookies.
   Advertising storage stays denied: this is visit statistics only. */
(function () {
  "use strict";
  var MEASUREMENT_ID = "G-XMYBQNN7J7";
  var CONSENT_KEY = "vom_cookie_consent_v1";
  var LANG_KEY = "vom_shop_language_v2";

  var TEXT = {
    hu: {
      title: "Sütik és látogatottsági statisztika",
      body: "A webshop működéséhez szükséges tárolás mellett csak az Ön hozzájárulásával használunk Google Analytics sütiket, hogy lássuk, hányan és honnan érkeznek az oldalra, és mit néznek meg. Hirdetési célú sütiket nem használunk.",
      privacy: "Adatvédelmi tájékoztató",
      accept: "Elfogadom",
      reject: "Elutasítom",
      settings: "Cookie beállítások",
      label: "Cookie hozzájárulás"
    },
    en: {
      title: "Cookies and visit statistics",
      body: "Besides the storage needed for the shop to work, we only use Google Analytics cookies with your consent, to see how many visitors arrive, where they come from and what they view. We do not use advertising cookies.",
      privacy: "Privacy notice",
      accept: "Accept",
      reject: "Reject",
      settings: "Cookie settings",
      label: "Cookie consent"
    }
  };

  function lang() {
    try { return localStorage.getItem(LANG_KEY) === "en" ? "en" : "hu"; }
    catch (e) { return "hu"; }
  }
  function storedConsent() {
    try {
      var raw = localStorage.getItem(CONSENT_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      return typeof parsed.analytics === "boolean" ? parsed : null;
    } catch (e) { return null; }
  }
  function saveConsent(analytics) {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify({ analytics: analytics, ts: new Date().toISOString() }));
    } catch (e) { /* private mode: banner simply returns next visit */ }
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    functionality_storage: "granted",
    security_storage: "granted",
    wait_for_update: 500
  });

  var tagLoaded = false;
  function loadAnalytics() {
    window["ga-disable-" + MEASUREMENT_ID] = false;
    gtag("consent", "update", {
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    if (tagLoaded) return;
    tagLoaded = true;
    var script = document.createElement("script");
    script.async = true;
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(MEASUREMENT_ID);
    document.head.appendChild(script);
    gtag("js", new Date());
    gtag("config", MEASUREMENT_ID, { anonymize_ip: true });
  }
  function disableAnalytics() {
    window["ga-disable-" + MEASUREMENT_ID] = true;
    gtag("consent", "update", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
    // Remove GA cookies already set on this host / parent domains.
    var host = location.hostname;
    var domains = ["", host, "." + host];
    var parts = host.split(".");
    for (var i = 1; i < parts.length - 1; i++) domains.push("." + parts.slice(i).join("."));
    document.cookie.split(";").forEach(function (pair) {
      var name = pair.split("=")[0].trim();
      if (name === "_ga" || name.indexOf("_ga_") === 0 || name === "_gid" || name === "_gat") {
        domains.forEach(function (domain) {
          document.cookie = name + "=; Max-Age=0; path=/; SameSite=Lax" + (domain ? "; domain=" + domain : "");
        });
      }
    });
  }

  var banner = null;
  function renderBanner() {
    var t = TEXT[lang()];
    if (!banner) {
      banner = document.createElement("section");
      banner.id = "vomCookieBanner";
      banner.setAttribute("data-no-translate", "");
      banner.setAttribute("role", "region");
      document.body.appendChild(banner);
    }
    banner.setAttribute("aria-label", t.label);
    banner.innerHTML =
      '<strong class="vom-cookie-title"></strong>' +
      '<p class="vom-cookie-body"></p>' +
      '<div class="vom-cookie-actions">' +
      '<button type="button" class="vom-cookie-reject"></button>' +
      '<button type="button" class="vom-cookie-accept"></button>' +
      "</div>";
    banner.querySelector(".vom-cookie-title").textContent = t.title;
    var body = banner.querySelector(".vom-cookie-body");
    body.textContent = t.body + " ";
    var link = document.createElement("a");
    link.href = "./adatvedelem.html";
    link.textContent = t.privacy;
    body.appendChild(link);
    body.appendChild(document.createTextNode("."));
    var accept = banner.querySelector(".vom-cookie-accept");
    var reject = banner.querySelector(".vom-cookie-reject");
    accept.textContent = t.accept;
    reject.textContent = t.reject;
    accept.addEventListener("click", function () { choose(true); });
    reject.addEventListener("click", function () { choose(false); });
  }
  function hideBanner() {
    if (banner) { banner.remove(); banner = null; }
  }
  function choose(analytics) {
    saveConsent(analytics);
    hideBanner();
    if (analytics) loadAnalytics(); else disableAnalytics();
  }
  function showBanner() {
    renderBanner();
    var accept = banner.querySelector(".vom-cookie-accept");
    if (accept) accept.focus({ preventScroll: true });
  }

  var style = document.createElement("style");
  style.textContent =
    "#vomCookieBanner{position:fixed;left:16px;bottom:16px;z-index:2147482000;max-width:520px;width:calc(100vw - 32px);box-sizing:border-box;background:#fff;color:#17231b;border:1px solid #d5e0d7;border-radius:18px;box-shadow:0 18px 48px rgba(15,61,36,.28);padding:18px;font:15px/1.55 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif}" +
    "#vomCookieBanner .vom-cookie-title{display:block;font-size:17px;margin-bottom:6px}" +
    "#vomCookieBanner .vom-cookie-body{margin:0;color:#3d4a41}" +
    "#vomCookieBanner .vom-cookie-body a{color:#176b3a;font-weight:650}" +
    "#vomCookieBanner .vom-cookie-actions{display:flex;gap:10px;margin-top:14px}" +
    "#vomCookieBanner button{flex:1;min-height:48px;border-radius:999px;font:inherit;font-weight:750;cursor:pointer;padding:10px 16px}" +
    "#vomCookieBanner .vom-cookie-accept{border:0;background:#176b3a;color:#fff}" +
    "#vomCookieBanner .vom-cookie-accept:hover{background:#12572f}" +
    "#vomCookieBanner .vom-cookie-reject{border:2px solid #176b3a;background:#fff;color:#176b3a}" +
    "#vomCookieBanner .vom-cookie-reject:hover{background:#eef6f0}" +
    "#vomCookieBanner button:focus-visible{outline:3px solid #43a96b;outline-offset:2px}" +
    ".vom-cookie-settings-link{background:none;border:0;padding:0;font:inherit;color:inherit;cursor:pointer;text-align:left}" +
    "@media(max-width:700px){#vomCookieBanner{left:12px;right:12px;width:auto;bottom:calc(84px + env(safe-area-inset-bottom,0px));padding:16px}}" +
    "@media(prefers-color-scheme:dark){#vomCookieBanner{background:#17211a;color:#f2f7f2;border-color:#304235}#vomCookieBanner .vom-cookie-body{color:#c8d6ca}#vomCookieBanner .vom-cookie-body a{color:#63d38b}#vomCookieBanner .vom-cookie-reject{background:transparent;color:#63d38b;border-color:#63d38b}#vomCookieBanner .vom-cookie-reject:hover{background:#1e2d22}}";
  document.head.appendChild(style);

  // "Cookie settings" link in the footer so consent can be withdrawn anytime.
  function addSettingsLink() {
    if (document.querySelector(".vom-cookie-settings-link")) return;
    var host = document.querySelector(".vom-footer-links") || document.querySelector("footer");
    if (!host) return;
    var inFooterLinks = host.classList && host.classList.contains("vom-footer-links");
    var button = document.createElement("button");
    button.type = "button";
    button.className = "vom-cookie-settings-link";
    button.setAttribute("data-no-translate", "");
    button.textContent = TEXT[lang()].settings;
    if (inFooterLinks) {
      button.style.cssText = "display:inline-flex;align-items:center;min-height:36px;padding:2px 0;font:650 14px inherit;color:inherit";
    } else {
      button.style.cssText = "display:inline-block;padding:10px 6px;color:inherit;text-decoration:underline";
    }
    button.addEventListener("click", showBanner);
    if (!inFooterLinks) host.appendChild(document.createTextNode(" · "));
    host.appendChild(button);
  }

  window.vomCookieSettings = showBanner;
  window.addEventListener("vom-language", function () {
    if (banner) renderBanner();
    var link = document.querySelector(".vom-cookie-settings-link");
    if (link) link.textContent = TEXT[lang()].settings;
  });

  function init() {
    addSettingsLink();
    var consent = storedConsent();
    if (consent && consent.analytics) loadAnalytics();
    else if (!consent) renderBanner();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();
