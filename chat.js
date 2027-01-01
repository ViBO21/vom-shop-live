/* VOM „Segíthetek?” chat az aloldalakon (blog, cikkek, ÁSZF, adatvédelem, kapcsolat).
   Ugyanaz a felület, keresőlogika és beszélgetés-mentés (vom_shop_chat_memory_v1),
   mint a shop főoldalán. A katalógus csak az első megnyitáskor töltődik be,
   és minden hiba a chaten belül marad: az aloldalt nem ronthatja el. */
(function () {
"use strict";
try {
if (document.getElementById("vomChatLauncher") || document.getElementById("vomProductChatLauncher")) return;
var SUPABASE_URL = (window.VOM_CONFIG && window.VOM_CONFIG.supabaseUrl) || "https://gkbmlxplufepjmbttuzj.supabase.co";
var SUPABASE_KEY = (window.VOM_CONFIG && window.VOM_CONFIG.supabaseAnonKey) || "sb_publishable_kMgB-4fxfnn18e3cswSxag_Z-upYIUZ";
var ORG_ID = (window.VOM_CONFIG && window.VOM_CONFIG.organizationId) || "c5540e5b-5012-4316-aee1-cf43b18841c1";
var PREVIEW_MODE = false;
const $ = id => document.getElementById(id);
let products = [], rate = null, lastChatProducts = [], chatHistory = [], chatRestored = false;
let catalogPromise = null, catalogReady = false;
function isEn() { try { return localStorage.getItem("vom_shop_language_v2") === "en"; } catch (e) { return false; } }
function T(hu, en) { return isEn() ? en : hu; }
function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function money(v, cur) {
  const n = Number(v);
  if (!Number.isFinite(n)) return "";
  if (cur === "EUR") return n.toLocaleString("hu-HU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " EUR";
  return Math.round(n).toLocaleString("hu-HU") + " Ft";
}
function priceInfo(p) {
  if (p.customer_currency === "EUR") {
    const r = Number(rate || p.eur_huf_rate || 0), h = r ? Number(p.customer_price) * r : null;
    return { main: h !== null ? money(h) : T("Árfolyamra vár", "Waiting for exchange rate"), huf: h };
  }
  return { main: money(p.customer_price, p.customer_currency), huf: Number(p.customer_price) };
}
function vomImg(url, w) {
  try {
    const u = new URL(url);
    if (u.hostname === "cdn.shopify.com") { u.searchParams.set("width", String(w || 600)); return u.toString(); }
  } catch (e) {}
  return url;
}

var css = ""
+ "#vomChatLauncher{display:inline-flex;align-items:center;gap:8px;position:fixed;right:24px;bottom:calc(var(--vom-chat-bottom,22px) + env(safe-area-inset-bottom,0px));z-index:1000;border:0;border-radius:999px;padding:13px 19px;background:#176b3a;color:#fff;font:700 14px inherit;cursor:pointer;box-shadow:0 10px 28px rgba(16,46,32,.28);transition:bottom .25s ease,background .15s}"
+ "#vomChatLauncher:hover{background:#12572f}"
+ "#vomChatLauncher svg{flex:0 0 auto;display:block}"
+ "body.vom-chat-open #vomChatLauncher{display:none!important}"
+ "#vomChatPanel{position:fixed;right:24px;bottom:calc(var(--vom-chat-bottom,22px) + 54px);z-index:1001;width:min(430px,calc(100vw - 32px));height:min(620px,calc(100dvh - 96px));max-height:calc(100dvh - var(--vom-chat-bottom,22px) - 74px);display:none;flex-direction:column;background:#fff;border:1px solid #e1e8e2;border-radius:18px;box-shadow:0 24px 60px rgba(16,46,32,.25);overflow:hidden;text-align:left}"
+ "#vomChatPanel.open{display:flex}"
+ ".vom-chat-head{flex:0 0 auto;padding:14px 16px;background:#176b3a;color:#fff;display:flex;justify-content:space-between;align-items:center;gap:10px}"
+ ".vom-chat-head strong{font-size:15px}.vom-chat-head small{display:block;opacity:.85;margin-top:3px;font-size:12px}"
+ "#vomChatClose{border:0;background:transparent;color:#fff;font-size:22px;cursor:pointer;min-width:44px;min-height:44px}"
+ ".vom-chat-clear{border:1px solid #ffffff88;background:transparent;color:#fff;border-radius:8px;padding:6px 9px;font:inherit;font-size:11px;cursor:pointer;min-height:40px;margin-left:auto}"
+ ".vom-chat-clear:hover{background:#ffffff22}"
+ "#vomChatMessages{flex:1;min-height:0;overflow:auto;padding:14px;background:#f6f8f6;display:flex;flex-direction:column;gap:8px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}"
+ ".vom-chat-message{max-width:88%;padding:10px 12px;border-radius:13px;font-size:13px;line-height:1.45;white-space:pre-wrap}"
+ ".vom-chat-message.bot{align-self:flex-start;background:#fff;border:1px solid #e1e8e2;color:#1d2921}"
+ ".vom-chat-message.user{align-self:flex-end;background:#176b3a;color:#fff;border:0}"
+ ".vom-chat-actions{flex:0 0 auto;padding:12px;border-top:1px solid #e1e8e2;background:#fff}"
+ "#vomChatForm{display:flex;gap:8px;align-items:stretch}"
+ "#vomChatInput{min-width:0;flex:1;border:1px solid #dce5de;border-radius:9px;padding:11px;font:inherit;font-size:14px}"
+ "#vomChatForm button{border:0;border-radius:9px;padding:10px 13px;background:#176b3a;color:#fff;font:inherit;font-weight:700;cursor:pointer}"
+ "#vomChatForm button:hover{background:#12572f}"
+ ".vom-chat-footnote{font-size:10px;color:#7a887e;margin:8px 2px 0;line-height:1.35}"
+ ".vom-chat-messenger{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 10px;padding:11px;border-radius:10px;background:#0084ff;color:#fff;text-decoration:none;font-size:13px;font-weight:700}"
+ ".vom-chat-messenger:hover{background:#0073e0}"
+ ".vom-chat-contact-link{align-self:flex-start;display:inline-flex;align-items:center;padding:9px 12px;border-radius:10px;background:#176b3a;color:#fff;text-decoration:none;font-size:12px;font-weight:700}"
+ ".vom-chat-contact-link:hover{background:#10552d}"
+ ".vom-chat-card{align-self:flex-start;display:flex;gap:11px;width:94%;max-width:94%;padding:10px;background:#fff;border:1px solid #e1e8e2;border-radius:13px;box-sizing:border-box}"
+ ".vom-chat-card img{width:58px;height:58px;flex:0 0 58px;object-fit:contain;border-radius:9px;background:#fff}"
+ ".vom-chat-card-body{min-width:0;flex:1}"
+ ".vom-chat-card-name{display:block;color:#1d2921;text-decoration:none;font-size:13px;font-weight:700;line-height:1.35}"
+ ".vom-chat-card-name:hover{text-decoration:underline;color:#176b3a}"
+ ".vom-chat-card-meta{font-size:11px;color:#718076;margin:2px 0}"
+ ".vom-chat-card-price{font-size:14px;font-weight:800;color:#176b3a;margin:3px 0 7px}"
+ ".vom-chat-card-actions{display:flex;gap:7px;flex-wrap:wrap}"
+ ".vom-chat-card-actions a,.vom-chat-card-actions button{border-radius:8px;padding:8px 11px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;text-decoration:none}"
+ ".vom-chat-card-view{border:1px solid #176b3a;background:#fff;color:#176b3a}"
+ ".vom-chat-card-add{border:0;background:#176b3a;color:#fff}"
+ ".vom-chat-card-add:hover:not(:disabled){background:#12572f}"
+ ".vom-chat-card-add:disabled{background:#c9d4cc;cursor:not-allowed}"
+ ".vom-chat-card-unavail{display:inline-block;background:#f3e2e2;color:#8a2b2b;border:1px solid #e5bcbc;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700}"
+ "@media(max-width:850px){"
+ " #vomChatLauncher{right:12px;--vom-chat-bottom:12px}"
+ " #vomChatPanel{left:0!important;right:0!important;top:0!important;bottom:0!important;width:auto!important;height:100dvh!important;max-height:none!important;border-radius:0;border:0}"
+ " #vomChatPanel.keyboard-open{height:var(--vom-chat-visible-height,100dvh)!important;bottom:var(--vom-chat-visible-bottom,0)!important;top:auto!important}"
+ " .vom-chat-head{padding:13px 16px}"
+ " .vom-chat-actions{padding:10px 12px calc(10px + env(safe-area-inset-bottom))}"
+ " #vomChatInput{font-size:16px;min-height:46px}"
+ " #vomChatForm button{font-size:14px;min-width:76px}"
+ " .vom-chat-message{max-width:92%}.vom-chat-card{width:100%;max-width:100%}"
+ "}"
+ "@media(max-width:480px){.vom-chat-head{flex-wrap:wrap}.vom-chat-head>div{min-width:0;flex:1}.vom-chat-clear{min-height:44px}.vom-chat-message,.vom-chat-card-name,.vom-chat-card-meta{overflow-wrap:anywhere}.vom-chat-card-actions a,.vom-chat-card-actions button{min-height:44px}}"
 + "@media(prefers-reduced-motion:reduce){#vomChatLauncher{transition:none}}";

function greeting() {
  return T("Szia! Miben segíthetek? Kérdezhetsz termékekről, márkákról vagy kategóriákról. Ádámnak az alábbi Messenger gombbal tudsz írni.",
           "Hi! How can I help? Ask about products, brands or categories. You can message Ádám with the Messenger button below.");
}
function applyLang() {
  var en = isEn();
  var l = $("vomChatLauncher"); if (!l) return;
  l.setAttribute("aria-label", en ? "Need help?" : "Segíthetek?");
  l.querySelector("span").textContent = en ? "Need help?" : "Segíthetek?";
  $("vomChatPanel").setAttribute("aria-label", en ? "VOM product assistant" : "VOM termékasszisztens");
  $("vomChatTitle").textContent = en ? "VOM product assistant" : "VOM termékasszisztens";
  $("vomChatSub").textContent = en ? "I can help you find your way around" : "Segítek eligazodni a kínálatban";
  $("vomChatClear").textContent = en ? "Clear conversation" : "Beszélgetés törlése";
  $("vomChatClose").setAttribute("aria-label", en ? "Close" : "Bezárás");
  $("vomChatMessenger").textContent = en ? "💬 Message Ádám on Messenger" : "💬 Üzenet Ádámnak Messengerben";
  $("vomChatInput").placeholder = en ? "Type your question…" : "Írd be a kérdésed…";
  $("vomChatSend").textContent = en ? "Send" : "Küldés";
  $("vomChatFootnote").textContent = en
    ? "Answers are based on the shop's current product catalog. Messages typed here do not reach Ádám – use the Messenger button above for a personal message."
    : "A válaszok a webshop aktuális termékkatalógusából készülnek. Az itt írt üzenetek nem jutnak el Ádámhoz – személyes üzenethez használd a fenti Messenger gombot.";
  var g = $("vomChatGreeting"); if (g) g.textContent = greeting();
}

function inject() {
  var style = document.createElement("style");
  style.id = "vom-chat-subpage-style";
  style.textContent = css;
  document.head.appendChild(style);
  var wrap = document.createElement("div");
  wrap.innerHTML =
    '<button id="vomChatLauncher" type="button" aria-expanded="false" aria-label="Segíthetek?">'
    + '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1.1L3 20l1.1-5.3A8.5 8.5 0 1 1 21 11.5Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>'
    + '<span>Segíthetek?</span></button>'
    + '<section id="vomChatPanel" aria-label="VOM termékasszisztens">'
    + '<div class="vom-chat-head"><div><strong id="vomChatTitle">VOM termékasszisztens</strong><small id="vomChatSub">Segítek eligazodni a kínálatban</small></div>'
    + '<button class="vom-chat-clear" id="vomChatClear" type="button">Beszélgetés törlése</button>'
    + '<button id="vomChatClose" type="button" aria-label="Bezárás">×</button></div>'
    + '<div id="vomChatMessages"><div class="vom-chat-message bot" id="vomChatGreeting"></div></div>'
    + '<div class="vom-chat-actions">'
    + '<a class="vom-chat-messenger" id="vomChatMessenger" href="https://www.messenger.com/t/1059830291" target="_blank" rel="noopener noreferrer">💬 Üzenet Ádámnak Messengerben</a>'
    + '<form id="vomChatForm"><input id="vomChatInput" placeholder="Írd be a kérdésed…" autocomplete="off" required>'
    + '<button type="submit" id="vomChatSend">Küldés</button></form>'
    + '<p class="vom-chat-footnote" id="vomChatFootnote"></p>'
    + '</div></section>';
  while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
  applyLang();
}

/* Katalógus: csak az első megnyitáskor, REST-en, lapozva (mint a Márkák menü). */
function fetchJson(url, from) {
  return fetch(url, { headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY,
      "Range-Unit": "items", Range: from + "-" + (from + 499) } })
    .then(function (r) { if (!r.ok && r.status !== 206) throw new Error("catalog " + r.status); return r.json(); });
}
function loadPaged(url) {
  /* Oldalak párhuzamosan, mint a shop adapterben. */
  function batch(base) {
    var starts = [base, base + 500, base + 1000, base + 1500];
    return Promise.all(starts.map(function (from) { return fetchJson(url, from); }))
      .then(function (pages) {
        var all = [], done = false;
        pages.forEach(function (rows) { all.push.apply(all, rows); if (rows.length < 500) done = true; });
        return done ? all : batch(base + 2000).then(function (rest) { return all.concat(rest); });
      });
  }
  return batch(0);
}
function loadCatalog() {
  if (catalogReady) return Promise.resolve(true);
  if (catalogPromise) return catalogPromise;
  var cols = "id,supplier,source_url,name,brand,description,image_url,supplier_category,variant,customer_price,customer_currency,eur_huf_rate,catalog_issue"
    + ",shop_categories:shop_product_categories(category:shop_categories(slug,name))";
  var url = SUPABASE_URL + "/rest/v1/shop_products?select=" + encodeURIComponent(cols)
    + "&organization_id=eq." + encodeURIComponent(ORG_ID)
    + "&active=eq.true&catalog_status=eq.ready&order=name";
  var rateUrl = SUPABASE_URL + "/rest/v1/exchange_rates?select=mid_rate,rate_date"
    + "&base_currency=eq.EUR&quote_currency=eq.HUF&order=rate_date.desc&limit=1";
  catalogPromise = Promise.all([
    loadPaged(url),
    fetchJson(rateUrl, 0).catch(function () { return []; })
  ]).then(function (res) {
    var rows = res[0] || [];
    rate = (res[1] && res[1][0] && res[1][0].mid_rate) || null;
    var normalized = rows.map(function (p) {
      p.unavailable = typeof p.catalog_issue === "string" && p.catalog_issue.indexOf("Beszállítónál nem elérhető") === 0;
      p.category = p.supplier_category || null;
      p.shop_categories = (p.shop_categories || []).map(function (y) { return y.category || y; }).filter(Boolean);
      return p;
    });
    /* Ugyanaz a duplikátum-összevonás, mint a shopban. */
    var groups = new Map();
    normalized.forEach(function (item) {
      var handle = "";
      try { handle = new URL(item.source_url || "").pathname.split("/").filter(Boolean).pop() || ""; } catch (e) {}
      var key = [item.supplier, item.name, item.brand || "", item.variant || "", item.image_url || ""].join("|");
      var current = groups.get(key);
      var suffixed = /-\d+$/.test(handle);
      var curSuffixed = false;
      if (current) { try { curSuffixed = /-\d+$/.test(new URL(current.source_url || "").pathname.split("/").filter(Boolean).pop() || ""); } catch (e) {} }
      if (!current || (curSuffixed && !suffixed)) groups.set(key, item);
    });
    products = Array.from(groups.values());
    catalogReady = true;
    return true;
  }).catch(function () { catalogPromise = null; return false; });
  return catalogPromise;
}
function ensureCatalog() {
  return loadCatalog().then(function (ok) {
    if (ok) { try { chatRestoreMemory(); } catch (e) {} }
    return ok;
  });
}

inject();

const CHAT_MEMORY_KEY="vom_shop_chat_memory_v1";
function saveChatMemory(){try{localStorage.setItem(CHAT_MEMORY_KEY,JSON.stringify({updatedAt:Date.now(),items:chatHistory.slice(-60)}))}catch{}}
function chatSay(text,who="bot",restore=false){const box=$("vomChatMessages"),node=document.createElement("div");node.className="vom-chat-message "+who;node.textContent=text;box.appendChild(node);box.scrollTop=box.scrollHeight;if(!restore){chatHistory.push({type:"text",text,who});saveChatMemory()}}
function chatRestoreMemory(){
 if(chatRestored)return;chatRestored=true;
 try{
  const saved=JSON.parse(localStorage.getItem(CHAT_MEMORY_KEY)||"null");
  if(!saved||Date.now()-Number(saved.updatedAt)>7*24*60*60*1000||!Array.isArray(saved.items))return;
  chatHistory=saved.items.slice(-60);
  for(const item of chatHistory){
   if(item.type==="text")chatSay(item.text,item.who,true);
   else if(item.type==="contact")chatShowContactLink(true);
   else if(item.type==="products"){
    const restored=(item.ids||[]).map(id=>products.find(p=>p.id===id)).filter(Boolean);
    if(restored.length)chatRenderProducts(restored,item.matched||[],true,true,item.intro||"");
   }
  }
  const lastProductEvent=[...chatHistory].reverse().find(x=>x.type==="products");
  if(lastProductEvent)lastChatProducts=(lastProductEvent.ids||[]).map(id=>products.find(p=>p.id===id)).filter(Boolean);
 }catch{}
}
function chatPlainText(value){return String(window.decodeEntities?decodeEntities(value||""):value||"").replace(/<\/?[^>]+>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#39;/g,"'").replace(/\s+/g," ").trim()}
function chatTokens(value){return chatPlainText(value).toLocaleLowerCase("hu").normalize("NFD").replace(/[\u0300-\u036f]/g,"").split(/[^\p{L}\p{N}]+/u).filter(Boolean)}
// Shared catalog search for the chat assistant (shop + product page).
// Question words are filtered out, ingredient names are matched through
// Hungarian/English synonym groups, and results are relevance-ranked.
const CHAT_SYNONYM_GROUPS=[
 ["kalium","potassium","potassio"],
 ["magnezium","magnesium","magnesio"],
 ["kalcium","calcium","calcio"],
 ["vas","iron","ferro"],
 ["cink","zinc","zinco"],
 ["szelen","selenium","selenio"],
 ["jod","iodine","iodio"],
 ["krom","chromium"],
 ["rez","copper"],
 ["mangan","manganese"],
 ["molibden","molybdenum"],
 ["boron","bor"],
 ["krem","silicon","silica","szilicium"],
 ["natrium","sodium"],
 ["klorid","chloride"],
 ["foszfor","phosphorus"],
 ["feherje","protein","proteina"],
 ["kollagen","collagen","collagene"],
 ["rost","fiber","fibre"],
 ["omega","halolaj","epa","dha"],
 ["probiotikum","probiotic","probiotici"],
 ["prebiotikum","prebiotic"],
 ["enzim","enzyme","enzima"],
 ["antioxidans","antioxidant"],
 ["elektrolit","electrolyte","electrolytes","elettroliti"],
 ["kreatin","creatine","creatina"],
 ["kurkuma","turmeric","kurkumin","curcumin","curcuma"],
 ["gyomber","ginger","zenzero"],
 ["fokhagyma","garlic","aglio"],
 ["ginzeng","ginseng"],
 ["melatonin","melatonina"],
 ["biotin","biotina"],
 ["folat","folate","folsav","folic"],
 ["niacin","niacina"],
 ["riboflavin","riboflavina"],
 ["tiamin","thiamin","thiamine","tiamina"],
 ["piridoxin","pyridoxine"],
 ["kobalamin","cobalamin"],
 ["aszkorbinsav","ascorbic"],
 ["kolekalciferol","cholecalciferol"],
 ["tokoferol","tocopherol"],
 ["menakinon","menaquinone"],
 ["retinol","retinolo"],
 ["lutein","luteina"],
 ["zeaxantin","zeaxanthin"],
 ["likopin","lycopene"],
 ["koenzim","coenzyme","q10","ubikinon","ubiquinone"],
 ["glutation","glutathione","glutatione"],
 ["taurin","taurine","taurina"],
 ["glicin","glycine","glicina","glicinat","glycinate"],
 ["lizin","lysine","lisina"],
 ["triptofan","tryptophan","triptofano"],
 ["teanin","theanine","teanina"],
 ["karnozin","carnosine"],
 ["inozitol","inositol","inositolo"],
 ["kolin","choline","colina"],
 ["lecitin","lecithin","lecitina"],
 ["klorella","chlorella"],
 ["csalan","nettle","ortica"],
 ["mariatovis","silymarin","szilimarin","cardo"],
 ["articsoka","artichoke","carciofo"],
 ["edesgyoker","licorice","liquirizia"],
 ["borsmenta","peppermint","menta"],
 ["kamilla","chamomile","camomilla"],
 ["levendula","lavender","lavanda"],
 ["citromfu","melissa"],
 ["kasvirag","echinacea"],
 ["propolisz","propolis","propoli"],
 ["mehpempo","royal"],
 ["viragpor","pollen","polline"],
 ["almaecet","aceto"],
 ["c-vitamin","ascorbico"],
 ["d-vitamin","d3"],
 ["b-vitamin","b-complex","b-komplex"],
 ["multivitamin","multivitaminico"],
 ["vitamin","vitamina","vitamine"],
 ["asvanyi","mineral","minerali"],
 ["kapszula","capsule","capsules","capsula"],
 ["tabletta","tablet","tablets","compressa","compresse"],
 ["por","powder","polvere"],
 ["olaj","oil","olio"],
 ["csepp","drops","gocce"],
 ["italpor","shake","frullato"],
 ["vegan","vegano"],
 ["glutenmentes","gluten"],
 ["cukormentes","sugar"],
 ["izület","izulet","joint","articolazioni"],
 ["alvás","alvas","sleep","sonno"],
 ["immun","immune","immunitario"],
 ["emesztes","digestive","digestione"],
 ["haj","hair","capelli"],
 ["skin","pelle"],
 ["csont","bone","ossa"],
 ["sziv","heart","cuore"],
 ["agy","brain","cervello"],
 ["energia","energy"]
];
const CHAT_SYNONYM_MAP=(()=>{const m=new Map();for(const g of CHAT_SYNONYM_GROUPS)for(const t of g)m.set(t,g);return m})();
const CHAT_STOPWORDS=new Set(("keresek szeretnek szeretnem milyen melyik melyikben miben mit mi tudsz tudna ajanlasz ajanlani ajanlj ajanlanal ajanlat termek termeket termekek termekrol termeknel neked nekem kerlek van vannak vagy es egy ami amit rola mondj mutass mutat mutasson talalhato nalatok nalunk kinalatban kinalat arra valo lehet kapni leirasa leiras tudni az a azt is hogyan mely hogyan legtobb legkevesebb legmagasabb legalacsonyabb legnagyobb legkisebb legerosebb legjobb legolcsobb legdragabb tobb kevesebb per adag adagonkent adagban tartalmaz tartalmazo tartalmazza mennyit mennyi mennyiben erdemes jo rossz hatas hatasa mire segit segitenek hasznaljak szedjek szedni kellene kene szerint velemeny tapasztalat kerdes kerdezem ismeretlen erdekel erdeklodom szeretnek venni vasarolni rendeles rendelni kosarba tudom tudunk volna lenne legyen vannak-e van-e the and for with what which most highest lowest best per serving dose contains contain looking search find show recommend please product products supplement supplements").split(/\s+/));
function chatNormalizeText(value){return String(value||"").replace(/<\/?[^>]+>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/&quot;/gi,'"').replace(/&#39;/g,"'").toLocaleLowerCase("hu").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g," ").trim()}
function chatStemToken(t){let x=t;for(const suffix of ["okkal","ekkel","kent","nak","nek","ban","ben","bol","rol","tol","hoz","hez","nal","nel","val","vel","ba","be","ra","re","at","et","ot","ok","ek","ak","unk","juk","tok","tek"])if(x.length>=suffix.length+3&&x.endsWith(suffix)){x=x.slice(0,-suffix.length);break}return x}
function chatQueryGroups(question){
 const raw=chatNormalizeText(question).split(/[^a-z0-9]+/).filter(Boolean);
 const groups=[];const seen=new Set();
 for(let i=0;i<raw.length;i++){
  const t=raw[i];
  // "c vitamin" / "d3 vitamin" style queries: keep the letter with vitamin.
  if((t==="c"||t==="d"||t==="b"||t==="a"||t==="e"||t==="k")&&/^vitamin/.test(raw[i+1]||"")){const key=t+"-vitamin";if(!seen.has(key)){seen.add(key);groups.push({label:key,terms:CHAT_SYNONYM_MAP.get(key)||[t,"vitamin"]})}i++;continue}
  if(t.length<2||CHAT_STOPWORDS.has(t))continue;
  if(/^vitamin/.test(t)&&groups.length)continue; // "c vitamint": letter group already added
  if(/^(feherje|protein)(por|port|porok)?$/.test(t)&&t.length>7){for(const key of ["feherje","por"])if(!seen.has(key)){seen.add(key);groups.push({label:key,terms:CHAT_SYNONYM_MAP.get(key)||[key]})}continue}
  const stem=chatStemToken(t);
  if(CHAT_STOPWORDS.has(stem))continue;
  const terms=CHAT_SYNONYM_MAP.get(t)||CHAT_SYNONYM_MAP.get(stem)||[stem];
  const key=terms[0];
  if(seen.has(key))continue;
  seen.add(key);
  groups.push({label:t,terms});
 }
 return groups;
}
function chatIngredientAmount(text,terms){
 // Amount stated after the ingredient name ("kálium 317 mg"), converted
 // to mg. The most frequently stated value wins, which filters out
 // serving sizes and daily-reference mentions. Approximate by design:
 // labels differ, so callers add a caveat.
 const plain=chatNormalizeText(text);
 const counts=new Map();
 for(const term of terms){
  let idx=plain.indexOf(term);
  while(idx>=0){
   const window=plain.slice(idx+term.length,idx+term.length+40);
   const m=window.match(/(\d+(?:[.,]\d+)?)\s*(mcg|ug|mg|g)\b/);
   if(m){
    let v=parseFloat(m[1].replace(",","."));
    if(m[2]==="g")v*=1000;else if(m[2]==="mcg"||m[2]==="ug")v/=1000;
    if(v>0&&v<=10000)counts.set(v,(counts.get(v)||0)+1);
   }
   idx=plain.indexOf(term,idx+term.length);
  }
 }
 let best=0,bestCount=0;
 for(const [v,c] of counts)if(c>bestCount||(c===bestCount&&v<best)){best=v;bestCount=c}
 return best;
}
function chatSearchProducts(items,question){
 const groups=chatQueryGroups(question);
 if(!groups.length)return {found:[],matched:[],groups,superlative:false};
 const q=chatNormalizeText(question);
 const superlative=/legtobb|legmagasabb|legnagyobb|legerosebb|most|highest/.test(q);
 const scored=(items||[]).map(p=>{
  const nameText=chatNormalizeText([p.name,p.brand,p.variant].filter(Boolean).join(" "));
  const catText=chatNormalizeText([...(p.shop_categories||[]).map(x=>x.name),p.category].filter(Boolean).join(" "));
  const descText=chatNormalizeText(p.description||"");
  const nameTokens=new Set(nameText.split(/[^a-z0-9]+/).filter(Boolean).map(chatStemToken));
  const catTokens=new Set(catText.split(/[^a-z0-9]+/).filter(Boolean).map(chatStemToken));
  let score=0,matchedGroups=0,nameHit=false;const matched=[];
  for(const g of groups){
   let hit=false;
   for(const term of g.terms){
    const stem=chatStemToken(term);
    const inText=(text,tokens)=>term.length<4?tokens.has(stem):text.includes(term);
    if(inText(nameText,nameTokens)){score+=12;hit=true;nameHit=true;break}
    if(inText(catText,catTokens)){score+=8;hit=true;break}
    if(term.length<4?new RegExp("(^|[^a-z0-9])"+term+"([^a-z0-9]|$)").test(descText):descText.includes(term)){
     const freq=Math.min(5,descText.split(term).length-1);
     score+=2+freq;hit=true;break;
    }
   }
   if(hit){matchedGroups++;matched.push(g.label)}
  }
  const coverage=groups.length?matchedGroups/groups.length:0;
  const qualifies=nameHit||coverage>=0.5||(groups.length===1&&matchedGroups===1);
  let amount=0;
  if(superlative&&qualifies)amount=chatIngredientAmount([p.name,p.description].filter(Boolean).join(" "),groups[0].terms);
  return {p,score:score+coverage*20,qualifies,matched,amount};
 }).filter(x=>x.qualifies&&x.score>0);
 scored.sort((a,b)=>{
  if(superlative&&(b.amount-a.amount))return b.amount-a.amount;
  return b.score-a.score;
 });
 const found=scored.slice(0,8);
 return {found:found.map(x=>x.p),matched:[...new Set(found.flatMap(x=>x.matched))],groups,superlative,amounts:found.map(x=>x.amount)};
}
function chatSearchIntro(result){
 if(result.superlative&&result.groups.length)
  return "A leírásban szereplő "+result.groups[0].label+" mennyiség alapján ezeket találtam (a pontos adagonkénti értéket a termék címkéjén ellenőrizd):";
 return "Ezeket a termékeket találtam a katalógus nevében vagy leírásában"+(result.matched&&result.matched.length?" (egyező kifejezés: "+result.matched.join(", ")+")":"")+":";
}
function chatAnswer(question){
 const q=question.toLocaleLowerCase("hu").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
 if(/(^|\s)(adam|adammal|adamnak)(\s|$)/.test(q)||/^(vele|emberrel|szemelyes segitseg)$/.test(q))return {type:"contact",text:"Rendben! Itt tudsz közvetlenül üzenetet küldeni Ádámnak Messengerben:"};
 // Follow-up questions must stay within the product set returned by the
 // immediately preceding catalog search; never run a fresh broad search.
 if(lastChatProducts.length&&/(legolcs[oó]bb|legdr[aá]g[aá]bb|olcs[oó]bb|dr[aá]g[aá]bb|[aá]r szerint|mennyibe kerül|melyik kerül kevesebbe)/.test(q)){
  const ranked=lastChatProducts.slice().sort((a,b)=>{
   const price=p=>{const x=priceInfo(p);return Number.isFinite(Number(x.huf))?Number(x.huf):Infinity};
   return price(a)-price(b);
  });
  const cheapest=ranked[0],amount=priceInfo(cheapest).main;
  return {type:"recommendation",product:cheapest,products:ranked,text:"Az előzőleg megjelenített találatok közül a legolcsóbb: "+cheapest.name+" – "+amount+". Az összehasonlítást az aktuális, forintban megjelenített tájékoztató ár alapján végeztem."};
 }
 if(lastChatProducts.length&&/melyiket|melyik a jobb|melyik jobb|mit ajanlasz|mit ajánlasz|mely(i|ik) ajanl|melyik val[oó]|melyik vegyem|melyik lenne|ajanlasz ezek|aj[aá]nlan[aá]l/.test(q)){
  const chosen=lastChatProducts[0];
  return {type:"recommendation",product:chosen,products:lastChatProducts,text:"A korábban keresett termékek közül ezt emelném ki elsőként. A részletes leírását a termékre kattintva tudod megnézni. Ha megírod, mi a legfontosabb szempontod, pontosabban is össze tudom hasonlítani őket."};
 }
 if(/rendeles allapota|rendelesem|hol tart|statusz/.test(q))return {type:"text",text:"A rendelésed állapotáról Ádám tud tájékoztatni Messengerben a fenti gombbal, vagy e-mailben: info@vomshop.hu. Írd meg a rendelési kódodat (pl. VOM-XXXXXXXX), és utánanézünk."};
 if(/szallitas|szallitasi|atvetel|kiszallitas|fut[aá]r/.test(q))return {type:"text",text:"Személyes átvétel Budapesten, egyeztetett helyen lehetséges. Szállítás esetén a módot, díjat és határidőt a rendelés visszaigazolásában egyeztetjük. Fizetés: átutalás, Revolut vagy készpénz."};
 if(q==="termeket keresek")return {type:"text",text:"Írd meg, milyen terméket, összetevőt vagy márkát keresel (pl. magnézium, kollagén, C-vitamin), és megmutatom a találatokat képpel és árral."};
 if(/szia|hell[oó]|j[oó] napot/.test(q))return {type:"text",text:"Szia! A termékkatalógus nevében és leírásában tudok keresni. Kérdezhetsz összetevőkről, kiszerelésről, márkákról vagy a termékek leírásában szereplő tulajdonságokról."};
 if(/foglal|rendel|kos[aá]r|v[aá]s[aá]rol/.test(q))return {type:"text",text:PREVIEW_MODE?"Az előnézeti oldalon a foglalásküldés tesztelési okból le van tiltva. A működő webshopban a kosárból tudod elküldeni a foglalást; ez még nem végleges megrendelés.":"A termékeket tedd a kosárba, majd add meg az elérhetőségeidet és küldd el a foglalást. Ez még nem végleges megrendelés."};
 if(/kateg[oó]ri/.test(q))return {type:"text",text:"A kategóriák között a kereső alatti gombokkal vagy a kategóriaszűrővel tudsz böngészni. Terméknévre, márkára és a termékleírásban szereplő kifejezésekre is rákereshetek."};
 const result=chatSearchProducts(products,q);
 if(result.found.length)return {type:"products",products:result.found,matched:result.matched,intro:chatSearchIntro(result)};
 if(/adagol|d[oó]zis|mell[eé]khat[aá]s|gy[oó]gyszer|terhess|szoptat|diagn[oó]zis|kezel[eé]s|autoimmun|cukorbeteg|v[eé]rnyom[aá]s/.test(q))return {type:"contact",text:"A katalógusban nem találtam olyan termékleírást, amely ezt a kérdést megbízhatóan megválaszolná. Egészségügyi állapothoz, gyógyszerszedéshez vagy adagoláshoz kapcsolódó tanácsot nem adok találgatás alapján. Ilyen kérdésben kezelőorvossal egyeztess."};
 return {type:"text",text:"A katalógusban most nem találtam egyértelmű egyezést a termékek nevében vagy leírásában. Próbálj meg egy konkrét összetevőt, márkát vagy terméktulajdonságot megadni."};
}
function chatRenderProducts(items,matched=[],preserveContext=false,restore=false,introText=""){
 if(!preserveContext)lastChatProducts=items.slice();
 const introString=introText||("Ezeket a termékeket találtam a katalógus nevében vagy leírásában"+(matched.length?" (egyező kifejezés: "+matched.join(", ")+")":"")+":");
 if(!restore){chatHistory.push({type:"products",ids:items.map(p=>p.id),matched,intro:introString});saveChatMemory()}
 const box=$("vomChatMessages"),intro=document.createElement("div");intro.className="vom-chat-message bot";intro.textContent=introString;box.appendChild(intro);
 items.forEach(p=>{const card=document.createElement("div");card.className="vom-chat-card";const unavail=!!p.unavailable;card.innerHTML=(p.image_url?'<img src="'+esc(vomImg(p.image_url,600))+'" alt="" loading="lazy" decoding="async">':'')+'<div class="vom-chat-card-body"><a class="vom-chat-card-name" href="./product.html?id='+encodeURIComponent(p.id)+'">'+esc(p.name)+'</a>'+([p.brand,p.variant].filter(Boolean).length?'<div class="vom-chat-card-meta">'+esc([p.brand,p.variant].filter(Boolean).join(" · "))+'</div>':'')+(unavail?'<span class="vom-chat-card-unavail">'+T("Nem elérhető","Unavailable")+'</span>':'')+'<div class="vom-chat-card-price">'+esc(priceInfo(p).main)+'</div><div class="vom-chat-card-actions"><a class="vom-chat-card-view" href="./product.html?id='+encodeURIComponent(p.id)+'">Megnézem</a><button type="button" class="vom-chat-card-add" data-chat-add="'+esc(p.id)+'"'+(unavail?' disabled':'')+'>'+(unavail?T('Nem elérhető','Unavailable'):T('Kosárba','Add to cart'))+'</button></div></div>';card.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{saveChatMemory();$("vomChatPanel")?.classList.remove("open");document.body.classList.remove("vom-chat-open");$("vomChatLauncher")?.setAttribute("aria-expanded","false")}));box.appendChild(card)});
 box.scrollTop=box.scrollHeight;
}
function updateChatViewport(){
 const panel=$("vomChatPanel");if(!panel)return;
 const mobile=window.matchMedia("(max-width: 850px)").matches;
 const vv=window.visualViewport;
 if(!mobile||!vv){panel.classList.remove("keyboard-open");return}
 const keyboardOpen=vv.height<window.innerHeight*0.78;
 if(keyboardOpen){
  panel.style.setProperty("--vom-chat-visible-height",Math.max(220,Math.floor(vv.height-20))+"px");
  panel.style.setProperty("--vom-chat-visible-bottom",Math.max(8,Math.floor(window.innerHeight-vv.offsetTop-vv.height+8))+"px");
  panel.classList.add("keyboard-open");
 }else{
  panel.classList.remove("keyboard-open");
  panel.style.removeProperty("--vom-chat-visible-height");
  panel.style.removeProperty("--vom-chat-visible-bottom");
 }
}
if(window.visualViewport){window.visualViewport.addEventListener("resize",updateChatViewport);window.visualViewport.addEventListener("scroll",updateChatViewport)}
window.addEventListener("resize",updateChatViewport);
$("vomChatLauncher").addEventListener("click",()=>{const open=$("vomChatPanel").classList.toggle("open");document.body.classList.toggle("vom-chat-open",open);$("vomChatLauncher").setAttribute("aria-expanded",String(open));updateChatViewport();if(open&&window.matchMedia("(min-width: 851px)").matches)$("vomChatInput").focus()});
$("vomChatClose").addEventListener("click",()=>{$("vomChatPanel").classList.remove("open");document.body.classList.remove("vom-chat-open");$("vomChatLauncher").setAttribute("aria-expanded","false");saveChatMemory()});
$("vomChatClear")?.addEventListener("click",()=>{chatHistory=[];lastChatProducts=[];try{localStorage.removeItem(CHAT_MEMORY_KEY)}catch{}$("vomChatMessages").innerHTML='<div class="vom-chat-message bot" id="vomChatGreeting"></div>';applyLang()});
window.addEventListener("beforeunload",saveChatMemory);
function chatShowContactLink(restore=false){
 const box=$("vomChatMessages"),link=document.createElement("a");link.href="https://www.messenger.com/t/1059830291";link.target="_blank";link.rel="noopener noreferrer";link.className="vom-chat-contact-link";link.textContent=T("Üzenet küldése Ádámnak Messengerben","Send Ádám a message on Messenger");box.appendChild(link);box.scrollTop=box.scrollHeight;
 if(!restore){chatHistory.push({type:"contact"});saveChatMemory()}
}
function chatAsk(q){chatSay(q,"user");const result=chatAnswer(q);if(result.type==="products"){chatRenderProducts(result.products,result.matched,false,false,result.intro)}else if(result.type==="recommendation"){chatSay(result.text,"bot");chatRenderProducts(result.products||[result.product],["az előző keresésed találatai közül"],true)}else if(result.type==="contact"){chatSay(result.text);chatShowContactLink()}else{chatSay(result.text,"bot")}}

/* --- Események (a shop logikája, aloldali kosárkezeléssel) --- */
$("vomChatForm").addEventListener("submit", function (e) {
  e.preventDefault();
  var q = $("vomChatInput").value.trim();
  if (!q) return;
  $("vomChatInput").value = "";
  ensureCatalog().then(function (ok) {
    if (!ok) {
      chatSay(q, "user");
      chatSay(T("Most nem tudtam betölteni a termékkatalógust. Próbáld újra kicsit később, vagy írj Ádámnak Messengerben.",
                "I could not load the product catalog right now. Please try again shortly, or message Ádám on Messenger."));
      return;
    }
    chatAsk(q);
  });
});
$("vomChatMessages").addEventListener("click", function (e) {
  var b = e.target.closest ? e.target.closest("[data-chat-add]") : null;
  if (!b || b.disabled) return;
  var id = b.getAttribute("data-chat-add");
  var cart = {};
  try { cart = JSON.parse(localStorage.getItem("vom_shop_cart") || "{}") || {}; } catch (err) { cart = {}; }
  if (!(id in cart) && Object.keys(cart).length >= 50) {
    chatSay(T("A kosár legfeljebb 50 különböző terméket tartalmazhat.",
              "The cart can contain at most 50 different products."));
    return;
  }
  cart[id] = Math.min(100, (Number(cart[id]) || 0) + 1);
  try { localStorage.setItem("vom_shop_cart", JSON.stringify(cart)); } catch (err) {}
  var badge = document.getElementById("headerCartCount");
  if (badge) badge.textContent = Object.values(cart).reduce(function (a, v) { return a + (Number(v) || 0); }, 0);
  var old = b.textContent;
  b.textContent = T("Kosárban ✓", "In cart ✓");
  setTimeout(function () { b.textContent = old; }, 1600);
});
/* Megnyitáskor töltjük a katalógust és állítjuk vissza a beszélgetést. */
$("vomChatLauncher").addEventListener("click", function () { ensureCatalog(); });
/* Nyelvváltás követése. */
document.querySelectorAll("#vomLanguageSwitcher button").forEach(function (b) {
  b.addEventListener("click", function () { setTimeout(applyLang, 0); });
});
window.addEventListener("storage", function (e) {
  if (e.key === "vom_shop_language_v2") applyLang();
});
/* Cookie-banner fölé emelkedés, mint a shopban. */
function liftAboveBanner() {
  try {
    var lift = window.innerWidth <= 850 ? 12 : 22;
    document.querySelectorAll('[class*="cookie"],[id*="cookie"]').forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.height > 0 && r.bottom > window.innerHeight - 4 && r.width > window.innerWidth * 0.5) {
        lift = Math.max(lift, Math.ceil(window.innerHeight - r.top) + 12);
      }
    });
    document.documentElement.style.setProperty("--vom-chat-bottom", lift + "px");
  } catch (e) {}
}
liftAboveBanner();
setInterval(liftAboveBanner, 1500);
window.addEventListener("resize", liftAboveBanner);
if (new URLSearchParams(location.search).get("openChat") === "1") {
  setTimeout(function () { var l = $("vomChatLauncher"); if (l) l.click(); }, 150);
}
} catch (e) { /* a chat hibája nem érintheti az aloldalt */ }
})();
