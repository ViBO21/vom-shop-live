/* VOM Termékek (kategória) mega menü – nyilvános aloldalakon (2026-12-31)
   A menüsor „Termékek” pontja aloldalon is mega menüt nyit a fő kategóriákkal
   és alkategóriákkal; választáskor a kategória aloldalára visz (termekek.html).
   A shop.html saját mega menüje változatlan, ott ez a script nem fut. */
(function () {
  var SUPABASE_URL = (window.VOM_CONFIG && window.VOM_CONFIG.supabaseUrl) || "https://gkbmlxplufepjmbttuzj.supabase.co";
  var SUPABASE_KEY = (window.VOM_CONFIG && window.VOM_CONFIG.supabaseAnonKey) || "sb_publishable_kMgB-4fxfnn18e3cswSxag_Z-upYIUZ";
  var ORG_ID = (window.VOM_CONFIG && window.VOM_CONFIG.organizationId) || "c5540e5b-5012-4316-aee1-cf43b18841c1";
  var CACHE_KEY = "vom_category_menu_v1";
  var MAIN_ORDER = ["Étrendkiegészítők","Gyerekeknek","Natúrkozmetikumok","Élelmiszerek","KETO","Készülékek","Tisztítószerek","Eszközök","Kortalanul"];

  function isEn() { return document.documentElement.lang === "en"; }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var CAT_EN={"Gyerekeknek": "For children", "Összes gyerektermék": "All children's products", "Készülékek": "Devices", "VÍZTISZTÍTÁS": "Water purification", "Prémium kulacsok": "Premium bottles", "KETO": "Keto", "KETO ELEKTROLITOK": "Keto electrolytes", "GYÁRTÓK": "Brands", "Csaptelepek": "Taps", "Szűrőbetétek": "Filter cartridges", "Étrendkiegészítők": "Supplements", "VITAMINOK": "Vitamins", "B-vitaminok": "B vitamins", "KÖZÉRZET ÉS EMÉSZTÉST JAVÍTÓ KÉSZÍTMÉNYEK": "Well-being & digestion", "C-vitamin": "Vitamin C", "GYÓGYNÖVÉNY KIVONATOK": "Herbal extracts", "ÁSVÁNYI ANYAGOK": "Minerals", "Szerves magnézium": "Organic magnesium", "MULTIVITAMINOK": "Multivitamins", "Vitaminok Nőknek": "Vitamins for women", "Natúrkozmetikumok": "Natural cosmetics", "Sminkelés": "Makeup", "Ajak": "Lips", "Élelmiszerek": "Food", "KONZERVEK ÉS KÉSZÉTELEK": "Canned & ready meals", "Test": "Body", "Arc- és Testápolás": "Face & body care", "Szérum": "Serum", "Arcmaszk": "Face mask", "Vitamin csomagok": "Vitamin packs", "Kiegészítők": "Accessories", "Szappanok és kézmosók": "Soaps & hand wash", "Szem": "Eyes", "EGYÉB KIEGÉSZÍTŐK": "Other supplements", "Superfood": "Superfoods", "Tisztítószerek": "Cleaning products", "Öblítők (ruhákhoz)": "Fabric softeners", "Fürdősók és olajok": "Bath salts & oils", "Felnőtt fürdősók": "Bath salts for adults", "Mosószerek": "Laundry detergents", "Zuhanyszűrők": "Shower filters", "Arc": "Face", "Víztisztítók": "Water purifiers", "Víztakarékosság": "Water saving", "Hidratáló / Arckrém": "Moisturizer / face cream", "Fog- és szájápolás": "Dental & oral care", "Kollagén készítmények": "Collagen products", "KETO KOLLAGÉNEK": "Keto collagen", "KETO SZELETEK, SNACK-EK": "Keto bars & snacks", "Elektrolitok": "Electrolytes", "Általános tisztító-, ablak-, és felmosószerek": "General, window & floor cleaners", "KETO FEHÉRJÉK": "Keto proteins", "Vizes alapú arctisztító": "Water-based cleanser", "Multivitamin komplexek": "Multivitamin complexes", "D-vitamin": "Vitamin D", "Fürdőszobai tisztítószerek": "Bathroom cleaners", "Hajápolás": "Hair care", "CUKOR HELYETT": "Sugar alternatives", "OLAJOK, ZSÍROK, ECETEK": "Oils, fats & vinegars", "Vitaminok Gyermekeknek": "Vitamins for children", "Omega-3, Krill olaj": "Omega-3 & krill oil", "ITALOK": "Drinks", "Aminosavak": "Amino acids", "Mosogatószerek": "Dishwashing detergents", "Bélfóra": "Gut flora", "MCT OLAJOK": "MCT oils", "Irodai víztisztítók": "Office water purifiers", "Multivitaminok sportolók részére": "Multivitamins for athletes", "Körmök": "Nails", "EGÉSZSÉGES ÉDESSÉGEK": "Healthy sweets", "Szemránckrém": "Eye cream", "Sampon": "Shampoo", "Fürdés": "Bath & shower", "Diéta, Fitness": "Diet & fitness", "Testápoló / Testpermet": "Body lotion / body spray", "KETO KIEGÉSZÍTŐK": "Keto supplements", "Vörös és feketeáfonya": "Cranberry & bilberry", "Cink": "Zinc", "Kálcium-magnézium": "Calcium & magnesium", "Gyerek fürdősók": "Bath salts for children", "Balzsam / Hajmaszk": "Conditioner / hair mask", "Csepke Baby tisztítószerek": "Csepke Baby cleaning products", "EDZÉS ELŐTTI ÉS UTÁNI KÉSZÍTMÉNYEK": "Pre- & post-workout", "Eszközök": "Accessories", "TRUE DARK KÉKFÉNY BLOKKOLÓ SZEMÜVEGEK": "True Dark blue-light glasses", "K-vitamin": "Vitamin K", "Vízlágyítók": "Water softeners", "Gingko és Ginseng": "Ginkgo & ginseng", "Eszencia": "Essence", "Toner": "Toner", "Q-10 koenzim": "Coenzyme Q10", "Ashwagandha": "Ashwagandha", "Kurkuma és Gyömbér": "Turmeric & ginger", "Finish és Hajfixálás": "Finish & styling", "Kálium": "Potassium", "FOLYÉKONY VITAMINOK ÉS GYÓGYNÖVÉNYEK": "Liquid vitamins & herbs", "Vitaminok": "Vitamins", "FEHÉRJE": "Protein", "Tejsavó fehérje koncentrátumok": "Whey protein concentrates", "Anitoxidánsok": "Antioxidants", "Antioxidánsok": "Antioxidants", "Biohacker csomagok": "Biohacker packs", "Vitaminok Férfiaknak": "Vitamins for men", "Vitaminok Házi Kedvenceknek": "Vitamins for pets", "Probléma szerint": "By concern", "Akne, pattanás ellen": "Acne & blemishes", "Vaskészítmények": "Iron products", "Fényvédő krémek": "Sunscreens", "Szódakészítő gépek": "Soda makers", "E-vitamin": "Vitamin E", "Krómkészítmények": "Chromium products", "Hidrogénes víz készítők": "Hydrogen water makers", "GLUTÉNMENTES": "Gluten-free", "Lutein": "Lutein", "Gyógynövények": "Herbs", "Ásványianyag komplexek": "Mineral complexes", "Növényi fehérje készítmények": "Plant protein products", "A-vitamin": "Vitamin A", "Macskakarom": "Cat's claw", "Szemöldök": "Eyebrows", "Konyhai tisztítószerek és zsíroldók": "Kitchen cleaners & degreasers", "UV lámpák": "UV lamps", "KREATINOK": "Creatine", "Vitaminok Kismamáknak": "Vitamins for moms-to-be", "Béta-karotin": "Beta-carotene", "Napvédelem": "Sun protection", "Tappancsbarát termékek": "Paw-friendly products", "Citromfű és macskagyökér (Valeriana)": "Lemon balm & valerian", "Máriatövis": "Milk thistle", "Sminklemosás / Olajos lemosó": "Makeup removal / cleansing oil", "Szelén": "Selenium", "Kortalanul": "Timeless beauty", "Jód": "Iodine", "Hámlasztó": "Exfoliator", "Sensitive illat- és allergénmentes tisztítószerek": "Sensitive fragrance- & allergen-free cleaners", "Folyékony vitaminok": "Liquid vitamins", "Immunerősítők": "Immune boosters", "Alvást támogatók": "Sleep support", "Illóolajok": "Essential oils", "Shakerek és kiegészítők": "Shakers & accessories"};
const catEn=seg=>{const t=String(seg||"").trim();if(CAT_EN[t])return CAT_EN[t];if(typeof CAT_KEEP!=="undefined"&&CAT_KEEP.has(t))return t;const letters=t.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g,"");if(letters.length>2&&letters===letters.toUpperCase())return catSentence(t);return t};
  var CAT_HU={"Anitoxidánsok":"Antioxidánsok","Gingko és Ginseng":"Ginkgo és ginseng","Ásványianyag komplexek":"Ásványianyag-komplexek","Hidrogénes víz készítők":"Hidrogénes vízkészítők","Vitaminok Nőknek":"Vitaminok nőknek","Vitaminok Gyermekeknek":"Vitaminok gyermekeknek","Vitaminok Férfiaknak":"Vitaminok férfiaknak","Vitaminok Kismamáknak":"Vitaminok kismamáknak","Vitaminok Házi Kedvenceknek":"Vitaminok házi kedvenceknek","Kurkuma és Gyömbér":"Kurkuma és gyömbér","KETO SZELETEK, SNACK-EK":"Keto szeletek és snackek","Általános tisztító-, ablak-, és felmosószerek":"Általános tisztító-, ablak- és felmosószerek","Arc- és Testápolás":"Arc- és testápolás","Hidratáló / Arckrém":"Hidratáló / arckrém","Testápoló / Testpermet":"Testápoló / testpermet","Balzsam / Hajmaszk":"Balzsam / hajmaszk","Sminklemosás / Olajos lemosó":"Sminklemosás / olajos lemosó","Omega-3, Krill olaj":"Omega-3 és krillolaj","Diéta, Fitness":"Diéta és fitness","MCT OLAJOK":"MCT olajok","KETO":"Keto","KREATINOK":"Kreatinok","Finish és Hajfixálás":"Finish és hajfixálás","Citromfű és macskagyökér (Valeriana)":"Citromfű és macskagyökér (valeriana)","TRUE DARK KÉKFÉNY BLOKKOLÓ SZEMÜVEGEK":"True Dark kékfény blokkoló szemüvegek"};
  var CAT_KEEP=new Set(["Faith in Nature","Gal","Puhdistamo","Nature's Answer","Nature&#039;s Answer","Nordic Kings","Beauty of Joseon","Live Orals","It's Skin","It&#039;s Skin","COSRX","Kneipp","Benton","Jasön","Pyunkang Yul","Go-Keto","Purito","Perfect Keto","Coxir","SKIN1004","RC Mannesmann","Cellhappyco","Jarrow","Ashwagandha","Lutein","Superfood","Toner","Eszencia"]);
  var catSentence=t=>{const keep={MCT:"MCT",UV:"UV"};const words=t.toLowerCase().split(/(\s+|\/)/).map(w=>keep[w.toUpperCase()]&&/^[a-z]+$/.test(w)?keep[w.toUpperCase()]:w).join("");return words.charAt(0).toUpperCase()+words.slice(1)};

  var catParts = function (name) { return String(name || "").split(">").map(function (x) { return x.trim(); }).filter(Boolean); };
  var catMain = function (name) { return catParts(name)[0] || ""; };
  var catShort = function (name) { var p = catParts(name); return p[p.length - 1] || name; };
  var catHu = function (seg) {
    var t = String(seg || "").trim().replace(/\s+/g, " ");
    if (!t) return t;
    if (CAT_HU[t]) return CAT_HU[t];
    if (CAT_KEEP.has(t)) return t;
    var letters = t.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, "");
    if (letters.length > 2 && letters === letters.toUpperCase()) return catSentence(t);
    return t.charAt(0).toUpperCase() + t.slice(1);
  };
  var conv = function (seg) { return isEn() ? catEn(seg) : catHu(seg); };
  var mainLabel = function (main) { return conv(main); };

  var ICONS = [
    [/gyerek/i, '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.5c1 1.4 2.2 2 3.5 2s2.5-.6 3.5-2"/><path d="M9 9.5h.01M15 9.5h.01"/>'],
    [/étrend|vitamin/i, '<path d="M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7Z"/><path d="m7 7 10 10"/>'],
    [/natúrkozmet|kozmet/i, '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z"/><path d="M19 15.5l.8 2.2 2.2.8-2.2.8L19 21.5l-.8-2.2-2.2-.8 2.2-.8Z"/>'],
    [/készülék|eszköz/i, '<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0Z"/><path d="M12 17v4"/>'],
    [/keto|testsúly|diéta/i, '<path d="M12 21c-4.5-1.6-7-5.4-7-10V5.5C5 4 6.2 3 7.6 3.4 10 4 12 6 12 8c0-2 2-4 4.4-4.6C17.8 3 19 4 19 5.5V11c0 4.6-2.5 8.4-7 10Z"/>'],
    [/tisztító/i, '<path d="M10 8h4v13h-4z"/><path d="M10 8V5h6l3-2M10 12H6.5a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1H10"/>'],
    [/élelmiszer|étel/i, '<path d="M12 8c.6-2.4 2.4-4 5-4-.3 2.7-1.9 4.5-4.4 4.7"/><path d="M12 8c-1.2-1-3-1.4-4.6-.7C4.9 8.4 4 11.5 5.2 15c1.1 3.2 3 6 4.8 6 1 0 1.3-.5 2-.5s1 .5 2 .5c1.8 0 3.7-2.8 4.8-6 1.2-3.5.3-6.6-2.2-7.7C15 6.6 13.2 7 12 8Z"/>'],
    [/kortalan|szépség/i, '<path d="M12 20.5S4 15.5 4 9.6A4.4 4.4 0 0 1 12 6a4.4 4.4 0 0 1 8 3.6c0 5.9-8 10.9-8 10.9Z"/>']
  ];
  function icon(main) {
    var hit = null;
    ICONS.forEach(function (x) { if (!hit && x[0].test(main)) hit = x; });
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (hit ? hit[1] : '<path d="M4 8l8-4 8 4v8l-8 4-8-4Z"/><path d="M4 8l8 4 8-4M12 12v8"/>') + "</svg>";
  }

  var css = ""
    + ".cat-mega-wrap{display:block;position:relative;flex:0 0 auto}"
    + ".cat-mega-wrap .mega-btn{font-family:inherit}"
    + ".cat-mega-wrap .mega-btn[aria-expanded=\"true\"]{background:#10552d}"
    + ".cat-mega-wrap .mega-chev{transition:transform .18s}"
    + ".cat-mega-wrap .mega-btn[aria-expanded=\"true\"] .mega-chev{transform:rotate(180deg)}"
    + ".cat-mega-panel{position:fixed;top:clamp(8px,var(--cat-mega-top,150px),calc(100dvh - 180px));left:50%;transform:translateX(-50%);width:min(1320px,calc(100vw - 32px));max-height:calc(100dvh - var(--cat-mega-top,150px) - 16px);display:grid;grid-template-columns:258px minmax(0,1fr);grid-template-rows:minmax(0,1fr);background:#fff;border:1px solid #e3eae4;border-radius:20px;box-shadow:0 28px 60px rgba(16,46,32,.22);z-index:1200;overflow:hidden;text-align:left;font-family:-apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif}"
    + ".cat-mega-panel[hidden]{display:none}"
    + ".cat-mega-left{padding:14px 10px;border-right:1px solid #edf1ee;overflow-y:auto;min-height:0}"
    + ".cat-mega-main{display:flex;align-items:center;gap:12px;width:100%;border:0;background:transparent;border-radius:14px;padding:10px 12px;font-family:inherit;font-size:14px;font-weight:700;line-height:1.3;color:#24382b;cursor:pointer;text-align:left}"
    + ".cat-mega-main svg{width:21px;height:21px;flex:0 0 21px;fill:none;stroke:#5b7a66;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}"
    + ".cat-mega-main:hover{background:#f2f7f3}"
    + ".cat-mega-main.active{background:#eaf6ee;color:#176b3a}"
    + ".cat-mega-main.active svg{stroke:#176b3a}"
    + ".cat-mega-main .cat-mega-count{margin-left:auto;font-size:12px;font-weight:600;color:#8aa291}"
    + ".cat-mega-label{min-width:0;overflow-wrap:break-word}"
    + ".cat-mega-sub-count{margin-left:auto;padding-left:10px;font-size:12px;font-weight:600;color:#8aa291;flex:0 0 auto}"
    + ".cat-mega-right{padding:20px 26px 14px;overflow-y:auto;min-height:0;background:linear-gradient(180deg,#fbfdfb,#f5f9f6);display:flex;flex-direction:column}"
    + ".cat-mega-right h3,.cat-mega-title{margin:0 0 2px;font-size:14px;font-weight:800;line-height:1.3;color:#176b3a}"
    + ".cat-mega-hint{margin:0 0 10px;font-size:13px;font-weight:500;line-height:1.35;color:#7d8f83}"
    + ".cat-mega-subs{columns:3;column-gap:10px}"
    + ".cat-mega-sub{display:flex;align-items:center;gap:8px;width:100%;break-inside:avoid;border:0;background:transparent;padding:4px 9px;margin-bottom:1px;font-family:inherit;font-size:14px;font-weight:500;line-height:1.35;color:#2c4636;cursor:pointer;text-align:left;border-radius:11px}"
    + ".cat-mega-sub::before{content:\"\";width:5px;height:5px;flex:0 0 5px;border-radius:50%;background:#b9d3c0}"
    + ".cat-mega-sub:hover{background:#e9f5ec;color:#12572f}"
    + ".cat-mega-foot{display:flex;flex:0 0 auto;gap:28px;flex-wrap:wrap;margin-top:12px;padding:12px 0 2px;border-top:1px solid #e6eee8}"
    + ".cat-mega-foot button{border:0;background:transparent;padding:4px 0;font-family:inherit;font-size:14px;font-weight:700;line-height:1.3;color:#176b3a;cursor:pointer}"
    + ".cat-mega-foot button:hover{text-decoration:underline}"
    + ".cat-mega-foot .cat-mega-all{color:#33513e}"
    + ".cat-mega-empty{grid-column:1/-1;padding:26px 30px;font-family:inherit;font-size:14px;font-weight:600;line-height:1.35;color:#6b7d70}"
    + "@media(min-width:1180px){.cat-mega-subs{columns:4}}"
    + "@media(max-width:850px){.cat-mega-panel{left:12px;right:12px;transform:none;width:auto;grid-template-columns:150px minmax(0,1fr)}.cat-mega-left{padding:10px 6px}.cat-mega-main{padding:9px 8px;font-size:14px;gap:7px}.cat-mega-main svg{display:none}.cat-mega-right{padding:14px 14px 10px}.cat-mega-subs{columns:1}.cat-mega-sub{font-size:14px;padding:7px 8px}}"
    + "@media(max-width:640px){.cat-mega-panel{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}.cat-mega-left{display:flex;flex-direction:row;gap:6px;overflow-x:auto;overflow-y:hidden;padding:10px;border-right:0;border-bottom:1px solid #edf1ee;scrollbar-width:none;-webkit-overflow-scrolling:touch}.cat-mega-left::-webkit-scrollbar{display:none}.cat-mega-main{width:auto;flex:0 0 auto;min-height:44px;padding:9px 12px;white-space:nowrap}.cat-mega-main .cat-mega-count{margin-left:6px}.cat-mega-right{padding:14px 14px 10px}.cat-mega-sub{min-height:44px;padding:8px 9px;font-size:14px}.cat-mega-foot button{min-height:44px;padding:8px 0}}"
 + "@media(max-width:850px){.cat-mega-panel{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr)}.cat-mega-left{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;overflow:visible;padding:10px;border-right:0;border-bottom:1px solid #edf1ee}.cat-mega-main{width:100%;min-width:0;min-height:44px;padding:8px 10px;white-space:normal;text-align:left;justify-content:flex-start;gap:6px;font-size:14px;line-height:1.3;box-sizing:border-box}.cat-mega-main>span:first-of-type{min-width:0;overflow-wrap:break-word;-webkit-hyphens:auto;hyphens:auto}.cat-mega-main .cat-mega-count{margin-left:auto;flex:0 0 auto}.cat-mega-right{overflow-y:auto;min-height:0}}"
    + ".cat-mega-group{break-inside:avoid;margin:0 0 10px}"
    + ".cat-mega-group-head{display:flex;align-items:center;width:100%;border:0;background:transparent;padding:5px 9px;font-family:inherit;font-size:14px;font-weight:800;line-height:1.3;color:#176b3a;cursor:pointer;text-align:left;border-radius:11px}"
    + "button.cat-mega-group-head:hover{background:#e9f5ec}"
    + ".cat-mega-group-head.active{background:#eaf6ee}"
    + ".cat-mega-group .cat-mega-sub{padding-left:22px}"
    + "@media(max-width:850px){.cat-mega-group{margin-bottom:6px}.cat-mega-group-head{min-height:44px;padding:8px 9px;font-size:14px}.cat-mega-group .cat-mega-sub{padding-left:24px}}"
    + ".cat-mega-section{display:none;flex-direction:column;min-height:0;flex:0 0 auto}"
    + ".cat-mega-section.active{display:flex}"
    + ".cat-mega-title{display:flex;align-items:center;width:100%;border:0;background:transparent;padding:4px 9px;margin:0 0 2px;font-family:inherit;font-size:14px;font-weight:800;line-height:1.3;color:#176b3a;cursor:pointer;text-align:left;border-radius:11px;box-sizing:border-box}"
    + ".cat-mega-title:hover{background:#e9f5ec;text-decoration:underline}"
    + ".cat-mega-title .cat-mega-sub-count{margin-left:8px;padding-left:0}"
    + "@media(max-width:850px){.cat-mega-section{display:block;flex:0 0 auto;padding:0 0 14px;margin:0 0 14px;border-bottom:1px solid #e6eee8}.cat-mega-section:last-of-type{border-bottom:0;margin-bottom:0}.cat-mega-title{min-height:44px;padding:8px 9px}}"
    + "@media(max-width:380px){.cat-mega-main,.cat-mega-right h3,.cat-mega-title,.cat-mega-group-head,.cat-mega-sub,.cat-mega-foot button{font-size:13px}.cat-mega-main{padding:8px}.cat-mega-hint{font-size:12.5px}}"
    + ".cat-mega-main,.cat-mega-right h3,.cat-mega-title,.cat-mega-group-head,.cat-mega-sub,.cat-mega-foot button{font-family:inherit!important;font-size:14px!important;line-height:1.3!important}"
    + ".cat-mega-main{font-weight:700!important}.cat-mega-right h3,.cat-mega-title,.cat-mega-group-head{font-weight:800!important;color:#176b3a}.cat-mega-sub{font-weight:500!important}.cat-mega-sub.active{font-weight:700!important}.cat-mega-foot button{font-weight:700!important}"
    + "@media(max-width:380px){.cat-mega-main,.cat-mega-right h3,.cat-mega-title,.cat-mega-group-head,.cat-mega-sub,.cat-mega-foot button{font-size:13px!important}}";

  function buildTree(cats) {
    var groups = {};
    (cats || []).forEach(function (c) {
      if (!c || c.slug === "other") return;
      var main = catMain(c.name);
      if (!main || main === "GYÁRTÓK") return;
      if (!groups[main]) groups[main] = [];
      groups[main].push(c);
    });
    /* Gyerekeknek virtuális fő kategória (Ádám, 2027-01-01): minden
       gyerekeknek szóló termék egy helyen, nem csak a multivitaminok. */
    var kidsItems = [{ slug: "main:Gyerekeknek", name: "Gyerekeknek > Összes gyerektermék" }];
    (cats || []).forEach(function (c) {
      var short = catShort(c.name);
      if (/gyermekeknek|gyerek fürdősók|csepke baby/i.test(short)) {
        kidsItems.push({ slug: c.slug, name: "Gyerekeknek > " + short });
      }
    });
    groups["Gyerekeknek"] = kidsItems;
    return Object.keys(groups).map(function (main) {
      return { main: main, items: groups[main].sort(function (a, b) { return catShort(a.name).localeCompare(catShort(b.name), "hu"); }) };
    }).sort(function (a, b) {
      var ra = MAIN_ORDER.indexOf(a.main), rb = MAIN_ORDER.indexOf(b.main);
      if (ra < 0) ra = 99;
      if (rb < 0) rb = 99;
      return ra - rb || b.items.length - a.items.length || a.main.localeCompare(b.main, "hu");
    });
  }


  /* Darabszámok az alkategóriák mellett (Ádám, 2027-01-01): ág-összesítve,
     a termekek.html szűrőjével egyezően. A gyerektermékeknél a leírás is
     számít, ezért azokhoz külön, szűrt lekérdezés megy. */
  var KIDS_NAME = /gyerek|gyermek|kisgyerek|baba|baby|\bkids?\b|\bchildren\b|naturkind/i;
  var KIDS_DESC = /(gyerekeknek|gyermekeknek|kisgyerekeknek|gyereknek|gyermeknek|babáknak|csecsemőknek|gyerekek számára|gyermekek számára|tinédzsereknek|tinédzserek számára|tinédzserek és|iskolás|gimnazistáknak|for children|for kids|children's|(?:^|[^\d])[2-9]\s*éves kor alatt|(?:^|[^\d])(?:[3-9]|1[0-5])\+\s*éves|(?:^|[^\d])(?:[3-9]|1[0-5])\s*éves kortól|(?:^|[^\d])(?:[3-9]|1[0-2])\s*[-–]\s*\d+\s*éves)/i;
  var KIDS_NEG = /(nem ajánlott|nem javasolt|not recommended|elérhetetlen|elzárva|távol|csak felnőttek|ajánljuk még|változatát ajánljuk|gyermekorvossal|mielőtt|gyermekeknek válaszd|gyermekeknek, illetve|gyerekeknek, illetve)/i;
  function isKidsProduct(p) {
    var base = [p.name, p.variant || "", p.brand || "", p.supplier_category || ""]
      .concat((p.shop_categories || []).map(function (x) { return x.name; })).join(" ");
    if (KIDS_NAME.test(base)) return true;
    if (/nőknek|férfiaknak|nőiesség|szenior|50\+/i.test(p.name || "")) return false;
    var desc = String(p.description || "").replace(/<[^>]+>/g, " ");
    return desc.split(/[.!?\n\r]+/).some(function (s) { return KIDS_DESC.test(s) && !KIDS_NEG.test(s); });
  }
  var pathKey = function (parts) {
    return parts.map(function (x) { return x.trim().toLocaleLowerCase("hu"); }).join(">");
  };
  var COUNTS_CACHE_KEY = "vom_category_counts_v1";
  function loadCounts(cats) {
    try {
      var cached = JSON.parse(sessionStorage.getItem(COUNTS_CACHE_KEY) || "null");
      if (cached && Date.now() - cached.at < 10 * 60 * 1000 && cached.counts) {
        return Promise.resolve(cached.counts);
      }
    } catch (e) { /* cache nélkül megy tovább */ }
    var headers = { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY };
    var base = SUPABASE_URL + "/rest/v1/shop_products?organization_id=eq." + encodeURIComponent(ORG_ID)
      + "&active=eq.true&catalog_status=eq.ready&order=name";
    var liteUrl = base + "&select=id,supplier,name,brand,variant,supplier_category,"
      + "shop_categories:shop_product_categories(category:shop_categories(slug,name))";
    function fetchPaged(url) {
      function page(from) {
        return fetch(url, { headers: Object.assign({ Range: from + "-" + (from + 999) }, headers) })
          .then(function (r) {
            if (!r.ok && r.status !== 206) throw new Error("counts fetch " + r.status);
            return r.json();
          })
          .then(function (rows) {
            return rows.length === 1000
              ? page(from + 1000).then(function (rest) { return rows.concat(rest); })
              : rows;
          });
      }
      return page(0);
    }
    var kidsPats = ["gyerekeknek", "gyermekeknek", "kisgyerekeknek", "gyereknek", "gyermeknek",
      "babáknak", "csecsemőknek", "gyerekek számára", "gyermekek számára", "tinédzsereknek",
      "tinédzserek számára", "tinédzserek és", "iskolás", "gimnazistáknak", "for children", "for kids",
      "éves kor", "éves kortól"];
    var kidsUrl = base + "&select=id,description&or=("
      + kidsPats.map(function (p) { return "description.ilike.*" + encodeURIComponent(p) + "*"; }).join(",")
      + ")";
    return Promise.all([fetchPaged(liteUrl), fetchPaged(kidsUrl).catch(function () { return []; })])
      .then(function (res) {
        var descById = {};
        res[1].forEach(function (r) { descById[r.id] = r.description; });
        var slugByPath = {};
        (cats || []).forEach(function (c) { slugByPath[pathKey(catParts(c.name))] = c.slug; });
        var bySlug = {}, byPath = {}, byMain = {}, kids = 0, seen = {};
        res[0].forEach(function (p) {
          var key = [p.supplier, p.name, p.brand || "", p.variant || ""].join("|");
          if (seen[key]) return;
          seen[key] = true;
          p.shop_categories = (p.shop_categories || [])
            .map(function (y) { return y.category || y; }).filter(Boolean);
          if (descById[p.id]) p.description = descById[p.id];
          var seenSlug = {}, seenPath = {}, seenMain = {};
          p.shop_categories.forEach(function (c) {
            var parts = catParts(c.name);
            if (!parts.length) return;
            seenMain[parts[0]] = true;
            for (var i = 1; i <= parts.length; i++) {
              var pk = pathKey(parts.slice(0, i));
              seenPath[pk] = true;
              if (i >= 2 && slugByPath[pk]) seenSlug[slugByPath[pk]] = true;
            }
            if (c.slug) seenSlug[c.slug] = true;
          });
          Object.keys(seenSlug).forEach(function (s) { bySlug[s] = (bySlug[s] || 0) + 1; });
          Object.keys(seenPath).forEach(function (s) { byPath[s] = (byPath[s] || 0) + 1; });
          Object.keys(seenMain).forEach(function (s) { byMain[s] = (byMain[s] || 0) + 1; });
          if (isKidsProduct(p)) kids++;
        });
        var counts = { bySlug: bySlug, byPath: byPath, byMain: byMain, kids: kids };
        try {
          sessionStorage.setItem(COUNTS_CACHE_KEY, JSON.stringify({ at: Date.now(), counts: counts }));
        } catch (e) { /* nem baj */ }
        return counts;
      });
  }

  function loadCategories() {
    try {
      var cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) || "null");
      if (cached && Date.now() - cached.at < 10 * 60 * 1000 && cached.cats && cached.cats.length) {
        return Promise.resolve(cached.cats);
      }
    } catch (e) { /* cache nélkül megy tovább */ }
    var url = SUPABASE_URL + "/rest/v1/shop_categories?select=slug,name,sort_order"
      + "&organization_id=eq." + encodeURIComponent(ORG_ID)
      + "&active=eq.true&order=sort_order";
    return fetch(url, { headers: { apikey: SUPABASE_KEY, Authorization: "Bearer " + SUPABASE_KEY } })
      .then(function (r) {
        if (!r.ok) throw new Error("category fetch " + r.status);
        return r.json();
      })
      .then(function (cats) {
        try { sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), cats: cats })); } catch (e) { /* nem baj */ }
        return cats;
      });
  }

  function init() {
    var row = document.querySelector(".shop-menu-row");
    if (!row || row.querySelector(".cat-mega-wrap")) return;
    /* Shopban a saját mega menü fut, ott nem nyúlunk hozzá. */
    if (document.getElementById("megaWrap")) return;
    var old = row.querySelector("a.mega-btn");
    if (!old) return;

    var style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    var wrap = document.createElement("div");
    wrap.className = "cat-mega-wrap";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = old.className;
    btn.innerHTML = old.innerHTML;
    btn.setAttribute("aria-haspopup", "true");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-controls", "catMegaMenu");
    var panel = document.createElement("div");
    panel.className = "cat-mega-panel";
    panel.id = "catMegaMenu";
    panel.hidden = true;
    panel.setAttribute("role", "menu");
    wrap.appendChild(btn);
    /* A panel a bodyba kerul (portal): a menüsor overflow-x:auto,
       mask/transform/backdrop-filter osai iOS Safariban/Chrome-ban
       levaghatjak a fixed panelt (Adam, 2027-01-01). */
    document.body.appendChild(panel);
    old.replaceWith(wrap);

    var open = false, tree = null, loading = null, activeMain = "", counts = null;

    function btnLabel() {
      var span = btn.querySelector("span");
      if (span) span.textContent = isEn() ? "Products" : "Termékek";
      panel.setAttribute("aria-label", isEn() ? "Product categories" : "Termékkategóriák");
    }

    function render() {
      var en = isEn();
      if (!tree) {
        panel.innerHTML = '<div class="cat-mega-empty">' + (en ? "Loading categories…" : "Kategóriák betöltése…") + "</div>";
        return;
      }
      if (!tree.length) {
        panel.innerHTML = '<div class="cat-mega-empty">' + (en ? "Categories could not be loaded. Please try again." : "A kategóriák betöltése nem sikerült. Próbáld újra.") + "</div>";
        return;
      }
      if (!tree.some(function (g) { return g.main === activeMain; })) activeMain = tree[0].main;
      var activeGroup = tree.filter(function (g) { return g.main === activeMain; })[0] || tree[0];
      function megaGroupsFor(group) {
        var subsWithParent = group.items.filter(function (x) { return catParts(x.name).length > 1; });
        var subsRaw = subsWithParent.length ? subsWithParent : group.items;
        /* Csoportosítás a középső szint szerint (Ádám, 2027-01-01):
           a középső kategória fejléc (kattintva az egész ág termékeit
           mutatja), alatta az alkategóriák. */
        var subLabelOf = function (x) { return catParts(x.name).slice(2).map(conv).join(" \u203a "); };
        var groupsMap = {};
        subsRaw.forEach(function (x) {
          var parts = catParts(x.name);
          var mid = parts[1] || parts[0] || "";
          var key = mid.toLocaleLowerCase("hu");
          if (!groupsMap[key]) groupsMap[key] = { mid: mid, head: null, subs: [] };
          if (parts.length <= 2) groupsMap[key].head = x;
          else groupsMap[key].subs.push(x);
        });
        return Object.keys(groupsMap).map(function (key) {
          var g = groupsMap[key];
          g.subs.sort(function (a, b) {
            return subLabelOf(a).localeCompare(subLabelOf(b), en ? "en" : "hu", { sensitivity: "base" });
          });
          return g;
        }).sort(function (a, b) {
          if (a.mid.indexOf("Összes") === 0) return -1;
          if (b.mid.indexOf("Összes") === 0) return 1;
          return conv(a.mid).localeCompare(conv(b.mid), en ? "en" : "hu", { sensitivity: "base" });
        });
      }
      var countOf = function (value) {
        if (!counts) return null;
        if (value === "main:Gyerekeknek") return counts.kids;
        if (value.indexOf("path:") === 0) return counts.byPath[pathKey(catParts(value.slice(5)))] || 0;
        if (value.indexOf("main:") === 0) return counts.byMain[value.slice(5)] || 0;
        return counts.bySlug[value] || 0;
      };
      var countSpan = function (value) {
        var n = countOf(value);
        return n === null ? "" : '<span class="cat-mega-sub-count">' + n + "</span>";
      };
      var countTitle = function (value) {
        var n = countOf(value);
        return n === null ? "" : " – " + n + (en ? " products" : " termék");
      };
      var left = '<div class="cat-mega-left">' + tree.map(function (g) {
        var mainCount = countOf("main:" + g.main);
        return '<button type="button" class="cat-mega-main' + (g.main === activeGroup.main ? " active" : "")
          + '" data-cat-mega-main="' + esc(g.main) + '" title="' + esc(mainLabel(g.main) + countTitle("main:" + g.main)) + '">' + icon(g.main)
          + "<span>" + esc(mainLabel(g.main)) + '</span><span class="cat-mega-count">'
          + (mainCount === null
            ? (g.items.filter(function (x) { return catParts(x.name).length > 1; }).length || g.items.length)
            : mainCount)
          + "</span></button>";
      }).join("") + "</div>";
      /* Minden fő kategória saját szakaszt kap: desktopon az aktív látszik
         (hoverre/fókuszra vált), mobilon mind egymás alatt görgethető.
         A jobb oldali cím külön aloldalra visz; a bal oszlop csak panelt vált (Ádám, 2027-01-01). */
      var sections = tree.map(function (group) {
        var megaGroups = megaGroupsFor(group);
        var active = group.main === activeGroup.main;
        var subLabelOf = function (x) { return catParts(x.name).slice(2).map(conv).join(" \u203a "); };
        return '<section class="cat-mega-section' + (active ? " active" : "") + '">'
          + '<h3><button type="button" class="cat-mega-title" data-cat-mega-view="' + esc(group.main)
          + '" title="' + esc(mainLabel(group.main) + countTitle("main:" + group.main)) + '">'
          + '<span class="cat-mega-label">' + esc(mainLabel(group.main)) + "</span>"
          + countSpan("main:" + group.main) + "</button></h3>"
          + (active && megaGroups.length
            ? '<p class="cat-mega-hint">' + (en ? "Choose a category (A–Z):" : "Válassz kategóriát (ABC sorrendben):") + "</p>"
            : "")
          + (megaGroups.length
            ? '<div class="cat-mega-subs">'
              + megaGroups.map(function (g) {
                  /* Fejléc mindig kattintható (Ádám, 2027-01-01): ha nincs
                     saját kategóriasora, az ág útvonala visz a termékekhez. */
                  var headValue = g.head ? g.head.slug : "path:" + group.main + ">" + g.mid;
                  var headTitle = g.head ? catParts(g.head.name).map(conv).join(" \u203a ")
                    : [group.main, g.mid].map(conv).join(" \u203a ");
                  var head = '<button type="button" class="cat-mega-group-head" data-cat-mega-cat="' + esc(headValue)
                    + '" title="' + esc(headTitle + countTitle(headValue)) + '"><span class="cat-mega-label">'
                    + esc(conv(g.mid)) + "</span>" + countSpan(headValue) + "</button>";
                  return '<div class="cat-mega-group">' + head
                    + g.subs.map(function (x) {
                        return '<button type="button" class="cat-mega-sub" data-cat-mega-cat="' + esc(x.slug)
                          + '" title="' + esc(catParts(x.name).map(conv).join(" \u203a ") + countTitle(x.slug))
                          + '"><span class="cat-mega-label">' + esc(subLabelOf(x)) + "</span>"
                          + countSpan(x.slug) + "</button>";
                      }).join("") + "</div>";
                }).join("") + "</div>"
            : "")
          + "</section>";
      }).join("");
      var right = '<div class="cat-mega-right">' + sections
        + '<div class="cat-mega-foot"><button type="button" class="cat-mega-all" data-cat-mega-all>'
        + (en ? "View all →" : "Összes megtekintése →") + "</button></div></div>";
      panel.innerHTML = left + right;
    }

    function position() {
      var header = document.querySelector("header.top");
      var top = header ? Math.round(header.getBoundingClientRect().bottom) + 8 : 150;
      top = Math.max(8, Math.min(top, Math.max(8, window.innerHeight - 180)));
      panel.style.setProperty("--cat-mega-top", top + "px");
    }

    function closeBrand() {
      document.dispatchEvent(new CustomEvent("vom-close-brand-menu"));
    }

    function setOpen(next) {
      open = next;
      btn.setAttribute("aria-expanded", String(open));
      if (open) {
        closeBrand();
        position();
        render();
        if (!tree && !loading) ensureLoaded();
      }
      panel.hidden = !open;
      panel.style.display = open ? "grid" : "none";
    }

    function select(value) {
      setOpen(false);
      /* Ádám, 2026-12-31: kategóriaválasztás külön aloldalra visz. */
      location.href = value
        ? "./termekek.html?category=" + encodeURIComponent(value)
        : "./termekek.html";
    }

    btn.addEventListener("click", function () { setOpen(!open); });
    document.addEventListener("vom-close-category-menu", function () { if (open) setOpen(false); });
    /* Mega menü csak kattintásra nyílik (Ádám, 2026-12-31) */
    panel.addEventListener("mouseover", function (e) {
      if (!window.matchMedia("(hover:hover) and (pointer:fine)").matches) return;
      var m = e.target.closest("[data-cat-mega-main]");
      if (m && m.dataset.catMegaMain !== activeMain) { activeMain = m.dataset.catMegaMain; render(); }
    });
    /* Koppintáskor/egérkattintáskor a fókusz nem válthat panelt: a render()
       kicserélné a koppintott gombot, a kattintás célpontja kikerülne a
       DOM-ból, és a kívülre-kattintás kezelő bezárná a menüt (Ádám,
       2027-01-01, telefonon eltűnt a lenyílt menü). Érintésnél a click
       kezelő vált; fókuszra csak billentyűzetes navigációnál váltunk. */
    var lastPointerAt = 0;
    panel.addEventListener("pointerdown", function () { lastPointerAt = Date.now(); }, true);
    panel.addEventListener("focusin", function (e) {
      if (Date.now() - lastPointerAt < 700) return;
      var m = e.target.closest("[data-cat-mega-main]");
      if (m && m.dataset.catMegaMain !== activeMain) { activeMain = m.dataset.catMegaMain; render(); }
    });
    panel.addEventListener("click", function (e) {
      var sub = e.target.closest("[data-cat-mega-cat]");
      if (sub) return select(sub.dataset.catMegaCat);
      var view = e.target.closest("[data-cat-mega-view]");
      if (view) return select("main:" + view.dataset.catMegaView);
      if (e.target.closest("[data-cat-mega-all]")) return select("");
      var m = e.target.closest("[data-cat-mega-main]");
      /* Bal oszlop csak panelt vált, nem navigál (Ádám, 2027-01-01);
         kattintható a jobb oldali kategória. */
      if (m) {
        if (m.dataset.catMegaMain !== activeMain) { activeMain = m.dataset.catMegaMain; render(); }
        if (window.matchMedia("(max-width:850px)").matches) {
          var right = panel.querySelector(".cat-mega-right");
          var sec = panel.querySelector(".cat-mega-section.active");
          if (right && sec) right.scrollTop += sec.getBoundingClientRect().top - right.getBoundingClientRect().top;
        }
        return;
      }
    });
    document.addEventListener("click", function (e) {
      /* DOM-ból kikerült célpont (render koppintás közben) nem kívülre kattintás */
      if (open && e.target.isConnected && !wrap.contains(e.target) && !panel.contains(e.target)) {
        /* A masik mega menu gombjara koppintva csak zarunk, a koppintast
           nem nyeljuk el: egy koppintassal valtson a menu. */
        var switching = e.target.closest && e.target.closest(".mega-btn,.brand-mega-btn");
        setOpen(false);
        /* Mobilon a bezaro koppintas ne aktivalja az alatta levo linket */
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

    function ensureLoaded() {
      loading = loadCategories().then(function (cats) {
        tree = buildTree(cats);
        if (open) render();
        return loadCounts(cats).then(function (c) {
          counts = c;
          if (open) render();
        }).catch(function () { /* darabszám nélkül is működik a menü */ });
      }).catch(function () {
        loading = null;
        tree = [];
        if (open) render();
      });
    }

    btnLabel();
    ensureLoaded();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
