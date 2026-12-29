/* VOM OAuth belépés: Google / Facebook / Apple (Supabase Auth).
   A gombok csak akkor indítják a szolgáltatói folyamatot, ha a szolgáltató
   engedélyezve van a Supabase projektben; addig „Hamarosan” jelzést kapnak,
   így engedélyezés után kódmódosítás nélkül működnek. */
(function () {
  var PROVIDERS = [
    { id: "google", label: "Folytatás Google-lal", name: "Google",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.2-2.1 3.7-5.1 3.7-8.8z"/><path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z"/><path fill="#FBBC05" d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z"/><path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z"/></svg>' },
    { id: "facebook", label: "Folytatás Facebookkal", name: "Facebook",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4h-3v-3.5h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z"/></svg>' },
    { id: "apple", label: "Folytatás Apple-lel", name: "Apple",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#111" d="M17.05 12.54c-.03-2.89 2.36-4.27 2.47-4.34-1.35-1.97-3.44-2.24-4.18-2.27-1.78-.18-3.47 1.05-4.37 1.05-.9 0-2.29-1.02-3.77-1-1.94.03-3.72 1.13-4.72 2.86-2.01 3.49-.51 8.66 1.45 11.5.96 1.38 2.1 2.94 3.6 2.88 1.45-.06 2-.93 3.74-.93s2.25.93 3.78.9c1.56-.02 2.55-1.41 3.5-2.8 1.1-1.62 1.56-3.19 1.58-3.27-.03-.01-3.04-1.17-3.08-4.58zM14.16 4.06c.8-.97 1.34-2.31 1.19-3.65-1.15.05-2.55.77-3.38 1.74-.74.86-1.39 2.23-1.22 3.55 1.29.1 2.6-.65 3.41-1.64z"/></svg>' }
  ];
  var MARKER = "vom_oauth_return";
  var settingsPromise = null;

  function client() { return window.__vomAuthClient || null; }
  function statusEl() { return document.getElementById("authStatus"); }
  function setStatus(msg) { var el = statusEl(); if (el) el.textContent = msg; }

  function fetchSettings() {
    if (!settingsPromise) {
      var cfg = window.VOM_CONFIG || {};
      settingsPromise = fetch(cfg.supabaseUrl + "/auth/v1/settings", {
        headers: { apikey: cfg.supabaseAnonKey }
      }).then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return settingsPromise;
  }

  function injectStyle() {
    if (document.getElementById("vom-oauth-style")) return;
    var style = document.createElement("style");
    style.id = "vom-oauth-style";
    style.textContent =
      ".vom-oauth{display:grid;gap:9px;margin:16px 0 4px}" +
      ".vom-oauth-btn{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:48px;padding:10px 14px;border:1px solid #d7e0d8;border-radius:12px;background:#fff;color:#1d2921;font:inherit;font-weight:700;cursor:pointer}" +
      ".vom-oauth-btn:hover{border-color:#287e4a;background:#f4faf5}" +
      ".vom-oauth-btn:focus-visible{outline:3px solid #9fd3ae;outline-offset:2px}" +
      ".vom-oauth-btn svg{width:20px;height:20px;flex:0 0 auto}" +
      ".vom-oauth-btn[aria-disabled='true']{opacity:.62}" +
      ".vom-oauth-soon{font-size:11px;font-weight:700;color:#287e4a;background:#e8f4ec;border-radius:999px;padding:2px 8px}" +
      ".vom-oauth-sep{display:flex;align-items:center;gap:12px;margin:16px 0 2px;color:#718075;font-size:13px}" +
      ".vom-oauth-sep::before,.vom-oauth-sep::after{content:'';flex:1;height:1px;background:#e1e8e2}";
    document.head.appendChild(style);
  }

  function buildButtons() {
    var dialog = document.querySelector("#authOverlay .auth-dialog");
    var anchor = document.getElementById("authNameField");
    if (!dialog || !anchor || document.getElementById("vomOAuth")) return null;
    injectStyle();
    var wrap = document.createElement("div");
    wrap.id = "vomOAuth";
    var buttons = PROVIDERS.map(function (p) {
      return '<button type="button" class="vom-oauth-btn" data-provider="' + p.id + '">' +
        p.icon + "<span>" + p.label + "</span></button>";
    }).join("");
    wrap.innerHTML = '<div class="vom-oauth">' + buttons + "</div>" +
      '<div class="vom-oauth-sep"><span>vagy e-maillel</span></div>';
    dialog.insertBefore(wrap, anchor);
    wrap.querySelectorAll(".vom-oauth-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { startOAuth(btn.getAttribute("data-provider"), btn); });
    });
    return wrap;
  }

  function markAvailability(wrap) {
    fetchSettings().then(function (settings) {
      if (!settings || !settings.external) return;
      PROVIDERS.forEach(function (p) {
        var btn = wrap.querySelector('[data-provider="' + p.id + '"]');
        if (!btn) return;
        var enabled = !!settings.external[p.id];
        btn.setAttribute("aria-disabled", enabled ? "false" : "true");
        var badge = btn.querySelector(".vom-oauth-soon");
        if (!enabled && !badge) {
          badge = document.createElement("span");
          badge.className = "vom-oauth-soon";
          badge.textContent = "Hamarosan";
          btn.appendChild(badge);
        } else if (enabled && badge) {
          badge.remove();
        }
      });
    });
  }

  function syncVisibility(wrap) {
    var pw = document.getElementById("authPasswordField");
    var pw2 = document.getElementById("authPassword2Field");
    var submit = document.getElementById("authSubmit");
    var show = pw && pw2 && submit &&
      !pw.classList.contains("hide") &&
      pw2.classList.contains("hide") &&
      !submit.classList.contains("hide");
    wrap.style.display = show ? "" : "none";
  }

  function startOAuth(provider, btn) {
    var sb = client();
    var meta = PROVIDERS.filter(function (p) { return p.id === provider; })[0];
    if (!sb || !meta) { setStatus("Nem sikerült a művelet."); return; }
    setStatus("Feldolgozás…");
    fetchSettings().then(function (settings) {
      if (settings && settings.external && !settings.external[provider]) {
        setStatus((meta.id === "apple" ? "Az " : "A ") + meta.name + " belépés hamarosan elérhető. Addig e-maillel tudsz belépni.");
        return;
      }
      try { sessionStorage.setItem(MARKER, provider); } catch (e) {}
      var redirectTo = location.origin + location.pathname + location.search;
      return sb.auth.signInWithOAuth({ provider: provider, options: { redirectTo: redirectTo } })
        .then(function (res) {
          if (res && res.error) throw res.error;
        });
    }).catch(function () {
      try { sessionStorage.removeItem(MARKER); } catch (e) {}
      setStatus("Nem sikerült elindítani " + (meta.id === "apple" ? "az " : "a ") + meta.name + " belépést. Próbáld újra, vagy lépj be e-maillel.");
    });
  }

  function showSuccess() {
    var overlay = document.getElementById("regSuccessOverlay");
    var title = document.getElementById("regSuccessTitle");
    var text = document.getElementById("regSuccessText");
    if (!overlay || !title || !text) return;
    title.textContent = "Sikeres bejelentkezés";
    text.textContent = "Sikeres bejelentkezés.";
    overlay.classList.add("open");
    var ok = document.getElementById("regSuccessOk");
    if (ok) ok.focus();
  }

  function handleReturn() {
    var provider = null;
    try { provider = sessionStorage.getItem(MARKER); } catch (e) {}
    if (!provider) return;
    var hash = new URLSearchParams(location.hash.replace(/^#/, ""));
    var hasError = hash.get("error") || hash.get("error_code");
    var hasToken = hash.get("access_token");
    if (!hasError && !hasToken) return;
    try { sessionStorage.removeItem(MARKER); } catch (e) {}
    if (hasError) {
      history.replaceState(null, "", location.pathname + location.search);
      var authButton = document.getElementById("authButton");
      if (authButton) authButton.click();
      setTimeout(function () {
        setStatus("A belépés nem sikerült vagy megszakadt. Próbáld újra, vagy lépj be e-maillel.");
      }, 80);
      return;
    }
    var sb = client();
    if (!sb) return;
    var done = false;
    var finish = function (session) {
      if (done || !session) return;
      done = true;
      history.replaceState(null, "", location.pathname + location.search);
      showSuccess();
    };
    sb.auth.getSession().then(function (res) { finish(res && res.data && res.data.session); });
    sb.auth.onAuthStateChange(function (event, session) {
      if (event === "SIGNED_IN") finish(session);
    });
  }

  function init() {
    var wrap = buildButtons();
    if (wrap) {
      syncVisibility(wrap);
      markAvailability(wrap);
      var observer = new MutationObserver(function () { syncVisibility(wrap); });
      ["authPasswordField", "authPassword2Field", "authSubmit"].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) observer.observe(el, { attributes: true, attributeFilter: ["class"] });
      });
    }
    handleReturn();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
