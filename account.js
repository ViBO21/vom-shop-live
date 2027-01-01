/* VOM vásárlói fiók – 2026-12-29 */
(function(){
"use strict";
const $=id=>document.getElementById(id);
const en=()=>document.documentElement.lang==="en";
const t=(hu,enText)=>en()?enText:hu;
const esc=s=>String(s??"").replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const money=n=>new Intl.NumberFormat(en()?"en-GB":"hu-HU",{style:"currency",currency:"HUF",maximumFractionDigits:0}).format(Number(n)||0);
// Eurós termék ára forintra váltva jelenik meg (zárójelben az euróösszeg),
// árfolyam nélkül euróban – soha nem euróérték forintként.
const eurMoney=n=>new Intl.NumberFormat(en()?"en-GB":"hu-HU",{style:"currency",currency:"EUR",minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(n)||0);
const priceText=(amount,currency,rate)=>{const v=Number(amount)||0;if(String(currency||"HUF").toUpperCase()!=="EUR")return money(v);const r=Number(rate)||0;return r>0?money(v*r)+" ("+eurMoney(v)+")":eurMoney(v)};
let user=null,orders=[];const openOrderCodes=new Set();
const statusMap={new:["Új","New"],review:["Ellenőrzés alatt","Under review"],procurement:["Beszerzés alatt","Being sourced"],ordered:["Megrendelve","Ordered"],completed:["Teljesítve","Completed"],rejected:["Elutasítva","Rejected"]};

function ensurePanel(){
 if($("accountPanel"))return;
 const dialog=document.querySelector(".auth-dialog");
 if(!dialog)return;
 const style=document.createElement("style");
 style.textContent=`
 .acct-sec{border-top:1px solid #e3ece5;margin-top:18px;padding-top:16px}
 .acct-sec h3{margin:0 0 10px;font-size:17px}
 .acct-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px 16px}.acct-field.wide{grid-column:1/-1}
 @media(max-width:520px){.acct-grid{grid-template-columns:1fr}}
 .acct-addr{grid-column:1/-1}.acct-addr h4{margin:8px 0 2px;font-size:15px}.acct-addr-grid{display:grid;grid-template-columns:1.1fr 120px 1fr 1.3fr;gap:14px 16px}.acct-addr-grid .acct-field{min-width:0}@media(max-width:900px){.acct-addr-grid{grid-template-columns:1fr 120px 1fr}.acct-addr-grid .acct-field:last-child{grid-column:1/-1}}@media(max-width:560px){.acct-addr-grid{grid-template-columns:120px 1fr}.acct-addr-grid .acct-field:first-child{grid-column:1/-1}.acct-addr-grid .acct-field:last-child{grid-column:1/-1}}
 .acct-same{display:flex;align-items:center;justify-content:flex-start;gap:9px;font-size:14px;font-weight:400;color:#405046;margin:10px 0 2px;cursor:pointer}.acct-same input{width:20px;height:20px;flex:0 0 auto;margin:0;padding:0;accent-color:#176b3a}
 .acct-field label{display:block;font-size:13px;font-weight:400;color:#536258;margin:0 0 5px}
 .acct-field input,.acct-field textarea,.acct-field select{width:100%;min-height:46px;padding:10px 12px;border:1px solid #dce5de;border-radius:8px;background:#fff;color:#1d2921;font:inherit;font-weight:400;box-sizing:border-box}.acct-field select{appearance:none;-webkit-appearance:none;padding-right:38px;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23176b3a' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 12px center;cursor:pointer}.acct-field select:focus{outline:2px solid #bfe3cc;border-color:#43a96b}.acct-field select:disabled{cursor:default}
 .acct-row{display:flex;gap:9px;flex-wrap:wrap;margin-top:12px}
 .acct-row button{flex:1;min-width:140px;min-height:46px;border-radius:9px;border:1px solid #176b3a;background:#176b3a;color:#fff;font-weight:400;cursor:pointer;padding:10px}
 .acct-row button.secondary{background:#eef6f0;color:#176b3a}
 .acct-toggle{display:flex;align-items:center;justify-content:space-between;gap:14px;background:#f2f8f3;border:1px solid #d8e9dc;border-radius:12px;padding:14px;margin-top:14px;cursor:pointer}
 .acct-toggle strong{display:block;font-weight:400}.acct-toggle small{color:#637267;line-height:1.4}
 .acct-switch{position:relative;flex:0 0 auto;width:54px;height:30px}
 .acct-switch input{position:absolute;opacity:0;inset:0;cursor:pointer;z-index:2}
 .acct-switch span{position:absolute;inset:0;background:#cbd8ce;border-radius:999px;transition:.2s}
 .acct-switch span:before{content:"";position:absolute;width:24px;height:24px;left:3px;top:3px;background:#fff;border-radius:50%;transition:.2s;box-shadow:0 1px 4px #0003}
 .acct-switch input:checked+span{background:#176b3a}
 .acct-switch input:checked+span:before{transform:translateX(24px)}
 .acct-card{border:1px solid #e0e9e2;border-radius:12px;padding:13px;margin:10px 0;background:#fbfdfb}
 .acct-card-head{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap}
 .acct-badge{background:#e7f4ea;color:#176b3a;border-radius:999px;padding:3px 9px;font-size:12px;font-weight:400}
 .acct-muted{color:#6b7a6e;font-size:13px;line-height:1.5}
 .acct-items{margin:8px 0;padding-left:18px;color:#405046;font-size:14px;line-height:1.55}
 .acct-fav{display:flex;gap:11px;align-items:center}
 .acct-fav img{width:54px;height:54px;object-fit:contain;border-radius:8px;background:#fff}
 .acct-fav a{color:#176b3a;font-weight:400;text-decoration:none}
 .acct-small-btn{border:1px solid #176b3a;background:#fff;color:#176b3a;border-radius:8px;padding:8px 12px;min-height:44px;font-weight:400;cursor:pointer}
 .acct-reminder{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:4px 0 8px 18px;font-size:13px;color:#405046;font-weight:400}
 .acct-reminder select{appearance:none;-webkit-appearance:none;min-height:44px;border:1px solid #cfddd2;border-radius:9px;padding:7px 34px 7px 12px;font:inherit;font-size:14px;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%23176b3a' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 11px center;color:#1d2921;font-weight:400;cursor:pointer}
 .acct-reminder select:hover{border-color:#43a96b}
 .acct-reminder select:focus{outline:2px solid #bfe3cc;border-color:#43a96b}
 .acct-reminder input[type="date"]{min-height:44px;box-sizing:border-box;border:1px solid #cfddd2;border-radius:9px;padding:7px 10px;font:inherit;font-size:14px;background:#fff;color:#1d2921;font-weight:400}
 .acct-orders-wrap{border:1px solid #e1e8e2;border-radius:12px;overflow:hidden}
 table.acct-orders{display:table;width:100%;border-collapse:collapse;font-size:14px}
 table.acct-orders th{text-align:left;font-weight:400;color:#536258;background:#f2f6f2;padding:12px 14px;border-bottom:1px solid #e1e8e2;white-space:nowrap}
 table.acct-orders td{padding:13px 14px;border-bottom:1px solid #edf2ed;color:#24382b;vertical-align:middle}
 table.acct-orders tbody tr.acct-order-row:nth-child(4n+1){background:#fbfdfb}
 table.acct-orders td.acct-num{white-space:nowrap}
 table.acct-orders td.acct-amount{white-space:nowrap;text-align:right}
 table.acct-orders th.acct-amount{text-align:right}
 .acct-order-status{color:#287e4a;white-space:nowrap}
 .acct-details-btn{display:inline-flex;align-items:center;gap:6px;border:1px solid #176b3a;background:#fff;color:#176b3a;border-radius:8px;padding:7px 12px;min-height:44px;font:inherit;font-size:13px;font-weight:400;cursor:pointer;white-space:nowrap}
 .acct-details-btn:hover{background:#eef6f0}
 .acct-details-btn svg{width:13px;height:13px;transition:transform .18s}
 .acct-details-btn[aria-expanded="true"] svg{transform:rotate(180deg)}
 table.acct-orders tr.acct-order-details>td{background:#fbfdfb;padding:6px 14px 16px}
 .acct-order-meta{color:#6b7a6e;font-size:13px;margin:8px 0 4px}
 @media(max-width:760px){
  .acct-orders-wrap{border:0;overflow:visible}
  table.acct-orders,table.acct-orders tbody,table.acct-orders tr,table.acct-orders td{display:block;width:100%}
  table.acct-orders thead{display:none}
  table.acct-orders tr.acct-order-row{border:1px solid #e1e8e2;border-radius:12px;padding:12px 14px;margin:0 0 10px;background:#fff}
  table.acct-orders tr.acct-order-row td{border:0;padding:3px 0;display:flex;justify-content:space-between;gap:14px}
  table.acct-orders tr.acct-order-row td:before{content:attr(data-label);color:#6b7a6e;font-size:13px}
  table.acct-orders tr.acct-order-row td.acct-amount{text-align:right}
  table.acct-orders tr.acct-order-details{border:1px solid #e1e8e2;border-top:0;border-radius:0 0 12px 12px;margin:-11px 0 10px}
  table.acct-orders tr.acct-order-details>td{padding:6px 14px 14px}
  .acct-reminder{margin-left:0;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center}
  .acct-reminder>span{grid-column:1/-1}
  .acct-reminder select{min-width:0;width:100%;font-size:16px}
  .acct-reminder input[type="date"]{grid-column:1/-1;width:100%;font-size:16px}
  .acct-fav{flex-wrap:wrap}.acct-fav>div{min-width:0;flex:1}
  .acct-fav a,.acct-items li{overflow-wrap:anywhere}
  .acct-field input,.acct-field textarea,.acct-field select{font-size:16px}
 }
 .acct-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:4px 0 6px}
 .acct-tab{border:1px solid #dce5de;background:#fff;color:#405046;border-radius:999px;padding:9px 16px;font:inherit;font-size:14px;font-weight:400;cursor:pointer}
 .acct-tab:hover{background:#eef6f0;color:#176b3a}
 .acct-tab.active{background:#176b3a;border-color:#176b3a;color:#fff}
 .acct-panel-sec{display:none}.acct-panel-sec.active{display:block}
 `;
 document.head.appendChild(style);
 const panel=document.createElement("div");
 panel.id="accountPanel";panel.className="hide";
 panel.innerHTML=`
 <nav class="acct-tabs" aria-label="Fiók menü">
  <button type="button" class="acct-tab active" data-acct-tab="profile"><span data-acct="profile"></span></button>
  <button type="button" class="acct-tab" data-acct-tab="orders"><span data-acct="orders"></span></button>
  <button type="button" class="acct-tab" data-acct-tab="favorites"><span data-acct="favorites"></span></button>
  <button type="button" class="acct-tab" data-acct-tab="settings"><span data-acct="settings"></span></button>
 </nav>
 <div class="acct-sec acct-panel-sec active" data-acct-section="profile"><h3 data-acct="profile"></h3>
  <div class="acct-grid">
   <div class="acct-field"><label for="acctName" data-acct="name"></label><input id="acctName" autocomplete="name"></div>
   <div class="acct-field"><label for="acctPhone" data-acct="phone"></label><input id="acctPhone" autocomplete="tel" inputmode="tel"></div>
   <div class="acct-field wide"><label for="acctEmail" data-acct="email"></label><input id="acctEmail" type="email" autocomplete="email"></div>
   <div class="acct-addr"><h4 data-acct="address"></h4><div class="acct-addr-grid">
    <div class="acct-field"><label for="acctDeliveryCountry" data-acct="country"></label><select id="acctDeliveryCountry" autocomplete="country"></select></div>
    <div class="acct-field"><label for="acctDeliveryPostcode" data-acct="postcode"></label><input id="acctDeliveryPostcode" autocomplete="postal-code" inputmode="numeric"></div>
    <div class="acct-field"><label for="acctDeliveryCity" data-acct="city"></label><input id="acctDeliveryCity" autocomplete="address-level2"></div>
    <div class="acct-field"><label for="acctDeliveryStreet" data-acct="street"></label><input id="acctDeliveryStreet" autocomplete="street-address"></div>
   </div></div>
   <div class="acct-addr"><h4 data-acct="billingAddress"></h4>
    <label class="acct-same"><input type="checkbox" id="acctBillingSame"><span data-acct="billingSame"></span></label>
    <label class="acct-same"><input type="checkbox" id="acctBillingCompany"><span data-acct="billingCompany"></span></label>
    <div id="acctCompanyFields" class="hide"><div class="acct-addr-grid">
    <div class="acct-field"><label for="acctCompanyName" data-acct="companyName"></label><input id="acctCompanyName" autocomplete="billing organization"></div>
    <div class="acct-field"><label for="acctTaxNumber" data-acct="taxNumber"></label><input id="acctTaxNumber" autocomplete="off" placeholder="12345678-1-23"></div>
    </div></div>
    <div class="acct-addr-grid">
    <div class="acct-field"><label for="acctBillingCountry" data-acct="country"></label><select id="acctBillingCountry" autocomplete="billing country"></select></div>
    <div class="acct-field"><label for="acctBillingPostcode" data-acct="postcode"></label><input id="acctBillingPostcode" autocomplete="billing postal-code" inputmode="numeric"></div>
    <div class="acct-field"><label for="acctBillingCity" data-acct="city"></label><input id="acctBillingCity" autocomplete="billing address-level2"></div>
    <div class="acct-field"><label for="acctBillingStreet" data-acct="street"></label><input id="acctBillingStreet" autocomplete="billing street-address"></div>
   </div></div>
  </div>
  <div class="acct-row"><button type="button" id="acctSave"></button></div>
 </div>
 <div class="acct-sec acct-panel-sec" data-acct-section="orders"><h3 data-acct="orders"></h3><div id="acctOrders" class="acct-muted"></div></div>
 <div class="acct-sec acct-panel-sec" data-acct-section="favorites"><h3 data-acct="favorites"></h3><div id="acctFavorites" class="acct-muted"></div></div>
 <div class="acct-sec acct-panel-sec" data-acct-section="settings"><h3 data-acct="settings"></h3>
  <label class="acct-toggle" style="margin-top:0"><span><strong data-acct="newProducts"></strong><small data-acct="newProductsHint"></small></span>
   <span class="acct-switch"><input type="checkbox" id="acctNewProducts"><span></span></span></label>
  <h4 data-acct="password" style="margin:22px 0 10px;font-size:15px;font-weight:400"></h4>
  <form id="acctPasswordForm" method="post" action="#" autocomplete="on" onsubmit="return false"><div class="acct-field"><label for="acctNewPassword" data-acct="newPassword"></label>
  <input id="acctNewPassword" name="new-password" type="password" autocomplete="new-password" minlength="8"></div>
  <div class="acct-row"><button type="button" class="secondary" id="acctPasswordSave"></button></div></form>
 </div>`;
 const status=$("authStatus");
 dialog.insertBefore(panel,status);
 $("acctSave").addEventListener("click",saveProfile);
 $("acctBillingSame").addEventListener("change",syncBillingSame);
 $("acctBillingCompany").addEventListener("change",syncBillingCompany);
 ["acctDeliveryPostcode","acctDeliveryCity","acctDeliveryStreet"].forEach(id=>$(id).addEventListener("input",()=>{if($("acctBillingSame").checked)copyDeliveryToBilling()}));
 $("acctDeliveryCountry").addEventListener("change",()=>{if($("acctBillingSame").checked)copyDeliveryToBilling()});
 $("acctNewProducts").addEventListener("change",saveSubscription);
 $("acctPasswordSave").addEventListener("click",savePassword);
 panel.addEventListener("click",onPanelClick);
 panel.addEventListener("change",async e=>{
  const sel=e.target.closest("[data-reminder-interval]");
  const dateInput=e.target.closest("[data-reminder-date]");
  if(!sel&&!dateInput)return;
  const wrap=(sel||dateInput).closest(".acct-reminder");
  if(!wrap)return;
  const productId=wrap.dataset.reminderProduct;
  const select=wrap.querySelector("[data-reminder-interval]");
  const dateEl=wrap.querySelector("[data-reminder-date]");
  if(sel&&dateEl)dateEl.classList.toggle("hide",sel.value!=="custom");
  const btn=wrap.querySelector("[data-reminder-toggle]");
  if(!btn||btn.dataset.reminderActive!=="1")return;
  if(dateInput&&select.value!=="custom")return;
  if(select.value==="custom"&&(!dateEl.value||dateEl.value<todayIso())){
   setStatus(t("Válassz mai vagy későbbi dátumot.","Choose a date today or later."));return}
  try{await updateReminder(productId,"active",select.value,dateEl?dateEl.value:"");
   setStatus(t("Emlékeztető módosítva ✓","Reminder updated ✓"));loadOrders();}
  catch(err){setStatus(t("Nem sikerült módosítani az emlékeztetőt.","Could not update the reminder."))}
 });
 panel.querySelectorAll("[data-acct-tab]").forEach(btn=>btn.addEventListener("click",()=>showAcctTab(btn.dataset.acctTab,true)));
 const tabFromHash={"#adataim":"profile","#rendeleseim":"orders","#kedvencek":"favorites","#beallitasok":"settings","#orders":"orders","#favorites":"favorites","#settings":"settings"};
 if(tabFromHash[location.hash])showAcctTab(tabFromHash[location.hash],false);
 labelPanel();
}
function showAcctTab(name,pushHash){
 const panel=$("accountPanel");if(!panel)return;
 panel.querySelectorAll("[data-acct-tab]").forEach(b=>b.classList.toggle("active",b.dataset.acctTab===name));
 panel.querySelectorAll("[data-acct-section]").forEach(sec=>sec.classList.toggle("active",sec.dataset.acctSection===name));
 if(pushHash){const hashes={profile:"#adataim",orders:"#rendeleseim",favorites:"#kedvencek",settings:"#beallitasok"};
  try{history.replaceState(null,"",location.pathname+location.search+(hashes[name]||""))}catch(e){}}
}
function labelPanel(){
 const labels={profile:t("Adataim","My details"),name:t("Teljes név","Full name"),phone:t("Telefonszám","Phone number"),
 email:t("E-mail-cím","Email address"),address:t("Szállítási cím","Delivery address"),billingAddress:t("Számlázási cím","Billing address"),
 country:t("Ország","Country"),postcode:t("Irányítószám","Postcode"),city:t("Település","Town / city"),street:t("Utca, házszám","Street, house number"),
 billingSame:t("Számlázási cím azonos a szállítási címmel","Billing address is the same as delivery address"),
 billingCompany:t("Cégként kérem a számlát","I need an invoice for a company"),
 companyName:t("Cégnév *","Company name *"),taxNumber:t("Adószám *","Tax number *"),
 newProducts:t("Értesíts új termékekről","Notify me about new products"),
 newProductsHint:t("E-mailt küldünk, ha új termék érkezik a shopba.","We will email you when new products arrive in the shop."),
 orders:t("Rendeléseim","My orders"),favorites:t("Kedvencek","Favorites"),settings:t("Beállítások","Settings"),
 password:t("Jelszócsere","Change password"),newPassword:t("Új jelszó (legalább 8 karakter)","New password (at least 8 characters)")};
 document.querySelectorAll("[data-acct]").forEach(el=>{el.textContent=labels[el.dataset.acct]||""});
 if(window.VOM_COUNTRIES){VOM_COUNTRIES.fill($("acctDeliveryCountry"),$("acctDeliveryCountry")?.value,en()?"en":"hu");VOM_COUNTRIES.fill($("acctBillingCountry"),$("acctBillingCountry")?.value,en()?"en":"hu")}
 if($("acctSave"))$("acctSave").textContent=t("Adatok mentése","Save details");
 if($("acctPasswordSave"))$("acctPasswordSave").textContent=t("Jelszó módosítása","Change password");

}
function setStatus(msg){const s=$("authStatus");if(s)s.textContent=msg}
function client(){return window.__vomAuthClient}

function countryCode(v){return window.VOM_COUNTRIES&&VOM_COUNTRIES.valid(v)?String(v).toUpperCase():"HU"}
function parseAddress(meta,prefix){
 const country=countryCode(meta[prefix+"_country"]);
 const structured={country,postcode:meta[prefix+"_postcode"]||"",city:meta[prefix+"_city"]||"",street:meta[prefix+"_street"]||""};
 if(structured.postcode||structured.city||structured.street)return structured;
 const legacy=String(meta[prefix+"_address"]||"").trim();
 const m=legacy.match(/^(\d{4})\s*,?\s+([^,]+),\s*(.+)$/)||legacy.match(/^(\d{4})\s*,\s*([^,]+),\s*(.+)$/);
 return m?{country,postcode:m[1],city:m[2].trim(),street:m[3].trim()}:{country,postcode:"",city:"",street:legacy};
}
function readAddress(prefix){
 return {country:countryCode($(prefix+"Country")?.value),postcode:$(prefix+"Postcode").value.trim(),city:$(prefix+"City").value.trim(),street:$(prefix+"Street").value.trim()};
}
function writeAddress(prefix,a){
 if(window.VOM_COUNTRIES)VOM_COUNTRIES.fill($(prefix+"Country"),countryCode(a.country),en()?"en":"hu");
 else if($(prefix+"Country"))$(prefix+"Country").value=countryCode(a.country);
 $(prefix+"Postcode").value=a.postcode||"";$(prefix+"City").value=a.city||"";$(prefix+"Street").value=a.street||"";
}
function composeAddress(a){
 const parts=[a.postcode&&a.city?a.postcode+" "+a.city:(a.postcode||a.city),a.street].filter(Boolean);
 if(!parts.length)return "";
 if(window.VOM_COUNTRIES)parts.push(VOM_COUNTRIES.name(countryCode(a.country),en()?"en":"hu"));
 return parts.join(", ");
}
function partialAddress(a){const n=[a.postcode,a.city,a.street].filter(Boolean).length;return (n>0&&n<3)||(n===0&&countryCode(a.country)!=="HU")}
function copyDeliveryToBilling(){writeAddress("acctBilling",readAddress("acctDelivery"))}
function syncBillingCompany(){$("acctCompanyFields").classList.toggle("hide",!$("acctBillingCompany").checked)}
function syncBillingSame(){
 const same=$("acctBillingSame").checked;
 if(same)copyDeliveryToBilling();
 ["acctBillingCountry","acctBillingPostcode","acctBillingCity","acctBillingStreet"].forEach(id=>{$(id).disabled=same;$(id).style.opacity=same?".65":""});
}
async function saveProfile(){
 if(!user)return;
 const name=$("acctName").value.trim(),phone=$("acctPhone").value.trim(),
 email=$("acctEmail").value.trim();
 const delivery=readAddress("acctDelivery");
 if($("acctBillingSame").checked)copyDeliveryToBilling();
 const billing=readAddress("acctBilling");
 if(name.length<2)return setStatus(t("Add meg a teljes nevedet.","Please enter your full name."));
 if(!/^\S+@\S+\.\S+$/.test(email))return setStatus(t("Adj meg érvényes e-mail-címet.","Please enter a valid email address."));
 if(partialAddress(delivery)||partialAddress(billing))return setStatus(t("A címet teljesen add meg: ország, irányítószám, település, utca, házszám.","Please complete the address: country, postcode, town, street and house number."));
 const companyOn=$("acctBillingCompany").checked,companyName=$("acctCompanyName").value.trim(),taxNumber=$("acctTaxNumber").value.trim();
 if(companyOn&&(!companyName||taxNumber.replace(/[^0-9A-Za-z]/g,"").length<8))return setStatus(t("Céges számlához add meg a cégnevet és az adószámot.","For a company invoice, please enter the company name and tax number."));
 if(companyOn&&!composeAddress(billing))return setStatus(t("Céges számlához add meg a teljes számlázási címet is.","For a company invoice, please also enter the full billing address."));
 setStatus(t("Mentés…","Saving…"));
 const payload={data:{full_name:name,phone,
  delivery_country:delivery.country,delivery_postcode:delivery.postcode,delivery_city:delivery.city,delivery_street:delivery.street,delivery_address:composeAddress(delivery),
  billing_country:billing.country,billing_postcode:billing.postcode,billing_city:billing.city,billing_street:billing.street,billing_address:composeAddress(billing),
  billing_same_as_delivery:$("acctBillingSame").checked,
  billing_company:companyOn,company_name:companyName,tax_number:taxNumber,
  new_product_email:$("acctNewProducts").checked}};
 if(email.toLowerCase()!==(user.email||"").toLowerCase())payload.email=email;
 const {data,error}=await client().auth.updateUser(payload);
 if(error)return setStatus(t("Hiba: ","Error: ")+error.message);
 user=data.user||user;
 setStatus(payload.email
  ?t("Adatok mentve. Az új e-mail-címet a kiküldött levélben erősítsd meg.","Details saved. Confirm your new email address in the email we sent.")
  :t("Adatok mentve.","Details saved."));
}
async function saveSubscription(){
 if(!user)return;
 const on=$("acctNewProducts").checked;
 setStatus(on?t("Feliratkozás mentése…","Saving subscription…"):t("Leiratkozás mentése…","Saving unsubscription…"));
 const {data,error}=await client().auth.updateUser({data:{new_product_email:on}});
 if(error){$("acctNewProducts").checked=!on;return setStatus(t("Hiba: ","Error: ")+error.message)}
 user=data.user||user;
 setStatus(on?t("Feliratkoztál az új termék értesítésekre.","You are subscribed to new product notifications.")
            :t("Leiratkoztál az új termék értesítésekről.","You are unsubscribed from new product notifications."));
}
async function savePassword(){
 const password=$("acctNewPassword").value;
 if(password.length<8)return setStatus(t("A jelszó legalább 8 karakter legyen.","Password must be at least 8 characters."));
 setStatus(t("Jelszó módosítása…","Changing password…"));
 const {error}=await client().auth.updateUser({password});
 if(error)return setStatus(t("Hiba: ","Error: ")+error.message);
 $("acctNewPassword").value="";
 setStatus(t("Jelszó módosítva.","Password changed."));
}

function isoDate(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function todayIso(){return isoDate(new Date())}
function reminderControl(productId,sub){
 const active=sub&&sub.status==="active";
 const isCustom=!!(sub&&sub.mode==="once");
 const interval=sub?sub.interval_days:30;
 const def=new Date();def.setDate(def.getDate()+30);
 const customDate=(sub&&(sub.custom_date||String(sub.next_at||"").slice(0,10)))||isoDate(def);
 return `<div class="acct-reminder" data-reminder-product="${esc(productId)}"><span>${t("Utánrendelés-emlékeztető:","Reorder reminder:")}</span>
  <select data-reminder-interval="${esc(productId)}" aria-label="${t("Emlékeztető gyakorisága","Reminder frequency")}">
   ${[30,60,90].map(d=>`<option value="${d}"${!isCustom&&interval===d?" selected":""}>${d} ${t("naponta","days")}</option>`).join("")}
   <option value="custom"${isCustom?" selected":""}>${t("Egyedi dátum","Custom date")}</option>
  </select>
  <input type="date" data-reminder-date="${esc(productId)}" class="${isCustom?"":"hide"}" min="${todayIso()}" value="${esc(customDate)}" aria-label="${t("Emlékeztető dátuma","Reminder date")}">
  <button type="button" class="acct-small-btn" data-reminder-toggle="${esc(productId)}" data-reminder-active="${active?"1":"0"}">${active?t("Kikapcsolás","Turn off"):t("Bekapcsolás","Turn on")}</button>
  ${active?`<span class="acct-muted">${t("Következő:","Next:")} ${esc(String(sub.next_at||"").slice(0,10))}${isCustom?t(" (egyszeri)"," (one-time)"):""}</span>`:""}
 </div>`;
}
async function updateReminder(productId,status,interval,customDate){
 const {data:sessionData}=await client().auth.getSession();
 const token=sessionData?.session?.access_token;
 const isCustom=interval==="custom";
 const res=await fetch(window.VOM_CONFIG.supabaseUrl+"/functions/v1/reorder-subscriptions",{
  method:"POST",headers:{"Content-Type":"application/json","apikey":window.VOM_CONFIG.supabaseAnonKey,"Authorization":"Bearer "+token},
  body:JSON.stringify({action:"update",product_id:productId,status,interval_days:isCustom?30:Number(interval),
   mode:isCustom?"once":"interval",custom_date:isCustom?(customDate||""):"",lang:en()?"en":"hu"})});
 const data=await res.json().catch(()=>({}));
 if(!res.ok)throw new Error(data.error||res.status);
 return data;
}
async function loadOrders(){
 const box=$("acctOrders");if(!box.querySelector(".acct-orders"))box.textContent=t("Rendelések betöltése…","Loading orders…");
 try{
  const {data:sessionData}=await client().auth.getSession();
  const token=sessionData?.session?.access_token;
  const res=await fetch(window.VOM_CONFIG.supabaseUrl+"/functions/v1/customer-account",{
   method:"POST",headers:{"Content-Type":"application/json","apikey":window.VOM_CONFIG.supabaseAnonKey,"Authorization":"Bearer "+token},
   body:JSON.stringify({action:"orders"})});
  const data=await res.json().catch(()=>({}));
  if(!res.ok)throw new Error(data.error||res.status);
  orders=data.orders||[];
  let reminders={};
  try{
   const rres=await fetch(window.VOM_CONFIG.supabaseUrl+"/functions/v1/reorder-subscriptions",{
    method:"POST",headers:{"Content-Type":"application/json","apikey":window.VOM_CONFIG.supabaseAnonKey,"Authorization":"Bearer "+token},
    body:JSON.stringify({action:"list"})});
   const rdata=await rres.json().catch(()=>({}));
   (rdata.subscriptions||[]).forEach(x=>{reminders[x.product_id]=x});
  }catch(e){/* emlékeztetők nélkül is megjelennek a rendelések */}
  if(!orders.length){box.textContent=t("Még nincs rendelésed.","You have no orders yet.");return}
  const chev='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  box.innerHTML=`<div class="acct-orders-wrap"><table class="acct-orders"><thead><tr>
   <th>${t("Azonosító","Order ID")}</th><th>${t("Dátum","Date")}</th>
   <th class="acct-amount">${t("Fizetendő összeg","Amount payable")}</th>
   <th>${t("Állapot","Status")}</th><th></th></tr></thead><tbody>`+
  orders.map((o,i)=>{
   const st=statusMap[o.status]||[o.status,o.status];
   const isOpen=openOrderCodes.has(o.reservation_code||String(i));
   const d=o.submitted_at?new Date(o.submitted_at):null;
   const date=d?d.toLocaleDateString(en()?"en-GB":"hu-HU")+" "+d.toLocaleTimeString(en()?"en-GB":"hu-HU",{hour:"2-digit",minute:"2-digit"}):"";
   return `<tr class="acct-order-row">
    <td data-label="${t("Azonosító","Order ID")}">${esc(o.reservation_code)}</td>
    <td class="acct-num" data-label="${t("Dátum","Date")}">${esc(date)}</td>
    <td class="acct-amount" data-label="${t("Fizetendő összeg","Amount payable")}">${money(o.total_amount)}</td>
    <td data-label="${t("Állapot","Status")}"><span class="acct-order-status">${esc(en()?st[1]:st[0])}</span></td>
    <td data-label=""><button type="button" class="acct-details-btn" data-order-details="${i}" aria-expanded="${isOpen}">${t("Részletek","Details")}${chev}</button></td></tr>
   <tr class="acct-order-details${isOpen?"":" hide"}" data-order-details-row="${i}"><td colspan="5">
    <div class="acct-order-meta">${o.fulfillment_method==="delivery"?t("Házhoz szállítás","Home delivery"):t("Személyes átvétel","Personal pickup")}${o.payment_method?`<br>${t("Fizetés","Payment")}: ${esc(o.payment_method)}`:""}${o.billing_address?`<br>${t("Számlázási cím","Billing address")}: ${esc(o.billing_address)}`:""}${o.company_name?`<br>${t("Cégnév","Company name")}: ${esc(o.company_name)}`:""}${o.tax_number?`<br>${t("Adószám","Tax number")}: ${esc(o.tax_number)}`:""}${o.gift_card?`<br>${t("Ajándékkártya","Gift card")}: ${esc(o.gift_card)}`:""}${o.customer_note?`<br>${t("Megjegyzés","Note")}: ${esc(o.customer_note)}`:""}</div>
    <ul class="acct-items">${(o.items||[]).map(it=>`<li>${esc(it.product_name)}${it.variant?" · "+esc(it.variant):""} × ${Number(it.quantity)||1}${it.unit_customer_price!=null?` – ${esc(priceText(Number(it.unit_customer_price)*(Number(it.quantity)||1),it.customer_currency,it.eur_huf_rate))}`:""}</li>${it.shop_product_id?reminderControl(it.shop_product_id,reminders[it.shop_product_id]):""}`).join("")}</ul>
    <button type="button" class="acct-small-btn" data-reorder="${i}">${t("Újrarendelés","Reorder")}</button>
   </td></tr>`;
  }).join("")+"</tbody></table></div>";
 }catch(e){if(!box.querySelector(".acct-orders"))box.textContent=t("A rendelések most nem tölthetők be.","Orders cannot be loaded right now.")}
}
async function loadFavorites(){
 const box=$("acctFavorites");
 let ids=[];try{ids=JSON.parse(localStorage.getItem("vom_shop_favorites")||"[]")}catch{}
 if(!ids.length){box.textContent=t("Még nincs kedvenc terméked.","No favorite products yet.");return}
 box.textContent=t("Kedvencek betöltése…","Loading favorites…");
 try{
  const url=window.VOM_CONFIG.supabaseUrl+"/rest/v1/shop_products?select=id,name,variant,image_url,customer_price,customer_currency,eur_huf_rate,catalog_issue&id=in.("+ids.map(encodeURIComponent).join(",")+")";
  const res=await fetch(url,{headers:{"apikey":window.VOM_CONFIG.supabaseAnonKey,"Authorization":"Bearer "+window.VOM_CONFIG.supabaseAnonKey}});
  const rows=await res.json();
  if(!res.ok||!Array.isArray(rows)||!rows.length)throw new Error("empty");
  box.innerHTML=rows.map(p=>`<div class="acct-card acct-fav">${p.image_url?`<img src="${esc(p.image_url)}" alt="">`:""}
   <div style="flex:1"><a href="./product.html?id=${encodeURIComponent(p.id)}">${esc(p.name)}${p.variant?" · "+esc(p.variant):""}</a>
   <div class="acct-muted">${p.catalog_issue?t("Nem elérhető","Unavailable"):esc(priceText(p.customer_price,p.customer_currency,p.eur_huf_rate))}</div></div>
   ${p.catalog_issue?"":`<button type="button" class="acct-small-btn" data-fav-add="${esc(p.id)}">${t("Kosárba","Add to cart")}</button>`}</div>`).join("");
 }catch(e){box.textContent=t("A kedvencek most nem tölthetők be.","Favorites cannot be loaded right now.")}
}
function addToCart(items){
 let cart={};try{cart=JSON.parse(localStorage.getItem("vom_shop_cart")||"{}")}catch{}
 let added=0;
 for(const it of items){
  if(!it.id)continue;
  if(!(it.id in cart)&&Object.keys(cart).length>=50)continue;
  cart[it.id]=Math.min(100,(Number(cart[it.id])||0)+(Number(it.quantity)||1));added++;
 }
 localStorage.setItem("vom_shop_cart",JSON.stringify(cart));
 if(window.__vomRefreshCart)window.__vomRefreshCart();
 else if(window.updateHeaderCart)window.updateHeaderCart();
 setStatus(added?t("Kosárba téve ✓","Added to cart ✓"):t("Nem sikerült kosárba tenni.","Could not add to cart."));
}
function onPanelClick(e){
 const details=e.target.closest("[data-order-details]");
 if(details){const row=document.querySelector(`[data-order-details-row="${details.dataset.orderDetails}"]`);
  if(row){const open=row.classList.toggle("hide")===false;details.setAttribute("aria-expanded",String(open));
   const o=orders[Number(details.dataset.orderDetails)];const code=o?.reservation_code||details.dataset.orderDetails;
   if(open)openOrderCodes.add(code);else openOrderCodes.delete(code)}return}
 const reorder=e.target.closest("[data-reorder]");
 if(reorder){const o=orders[Number(reorder.dataset.reorder)];
  addToCart((o?.items||[]).map(it=>({id:it.shop_product_id,quantity:it.quantity})));return}
 const rem=e.target.closest("[data-reminder-toggle]");
 if(rem){
  const productId=rem.dataset.reminderToggle;
  const wrap=rem.closest(".acct-reminder");
  const sel=wrap?wrap.querySelector("[data-reminder-interval]"):null;
  const dateEl=wrap?wrap.querySelector("[data-reminder-date]"):null;
  const turningOn=rem.dataset.reminderActive!=="1";
  if(turningOn&&sel&&sel.value==="custom"&&(!dateEl||!dateEl.value||dateEl.value<todayIso())){
   setStatus(t("Válassz mai vagy későbbi dátumot.","Choose a date today or later."));return}
  rem.disabled=true;
  updateReminder(productId,turningOn?"active":"cancelled",sel?sel.value:30,dateEl?dateEl.value:"")
   .then(()=>{setStatus(turningOn?t("Emlékeztető bekapcsolva ✓","Reminder turned on ✓"):t("Emlékeztető kikapcsolva ✓","Reminder turned off ✓"));loadOrders();})
   .catch(()=>{rem.disabled=false;setStatus(t("Nem sikerült módosítani az emlékeztetőt.","Could not update the reminder."))});
  return}
 const fav=e.target.closest("[data-fav-add]");
 if(fav)addToCart([{id:fav.dataset.favAdd,quantity:1}]);
}
window.__vomLoadAccount=function(session){
 ensurePanel();labelPanel();
 const mode=window.__vomAuthMode?window.__vomAuthMode():"login";
 if(mode==="reset"||mode==="forgot"){$("accountPanel").classList.add("hide");return}
 user=session?.user||null;
 const panel=$("accountPanel");
 panel.classList.toggle("hide",!user);
 // Bejelentkezve a régi e-mail/jelszó mezők helyett a fiókpanel látszik.
 ["authEmail","authPassword"].forEach(id=>{const el=$(id);if(el?.closest(".field"))el.closest(".field").classList.toggle("hide",!!user)});
 if(!user)return;
 const meta=user.user_metadata||{};
 $("acctName").value=meta.full_name||meta.name||"";
 $("acctPhone").value=meta.phone||"";
 $("acctEmail").value=user.email||"";
 const delivery=parseAddress(meta,"delivery"),billing=parseAddress(meta,"billing");
 writeAddress("acctDelivery",delivery);writeAddress("acctBilling",billing);
 $("acctBillingSame").checked=meta.billing_same_as_delivery===true||(!composeAddress(billing)&&!!composeAddress(delivery));
 syncBillingSame();
 $("acctBillingCompany").checked=meta.billing_company===true;
 $("acctCompanyName").value=meta.company_name||"";
 $("acctTaxNumber").value=meta.tax_number||"";
 syncBillingCompany();
 $("acctNewProducts").checked=meta.new_product_email===true;
 loadOrders();loadFavorites();
};
window.__vomAccountRelabel=function(){ensurePanel();labelPanel()};
window.addEventListener("vom-language",()=>{if($("accountPanel"))labelPanel()});
document.addEventListener("vom-lang-change",()=>{if($("accountPanel"))labelPanel()});
document.addEventListener("DOMContentLoaded",ensurePanel);
})();
