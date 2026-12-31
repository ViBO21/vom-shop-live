/* VOM országlista – 2026-12-31 */
(function(){
"use strict";
const CODES="AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TA TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW".split(" ");
const cache={};
function langOf(lang){return lang==="en"?"en":"hu"}
function name(code,lang){
 code=String(code||"HU").toUpperCase();lang=langOf(lang);
 try{
  if(!cache[lang])cache[lang]=new Intl.DisplayNames([lang],{type:"region"});
  return cache[lang].of(code)||code;
 }catch(e){return code==="HU"?(lang==="en"?"Hungary":"Magyarország"):code}
}
function valid(code){return CODES.indexOf(String(code||"").toUpperCase())>=0}
function fill(select,selected,lang){
 if(!select)return;
 lang=langOf(lang||document.documentElement.lang);
 selected=valid(selected)?String(selected).toUpperCase():(valid(select.value)?select.value:"HU");
 const rest=CODES.filter(c=>c!=="HU").map(c=>({code:c,label:name(c,lang)}))
  .sort((a,b)=>a.label.localeCompare(b.label,lang));
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
 select.innerHTML=[{code:"HU",label:name("HU",lang)}].concat(rest)
  .map(o=>'<option value="'+o.code+'">'+esc(o.label)+'</option>').join("");
 select.value=selected;
}
window.VOM_COUNTRIES={codes:CODES.slice(),name:name,valid:valid,fill:fill,defaultCode:"HU"};
})();
