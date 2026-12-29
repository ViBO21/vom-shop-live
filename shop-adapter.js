/* VOM statikus shop adapter SaaS DB-re.
   Használat: config után betölteni; sb = supabase.createClient(config.supabaseUrl, config.supabaseAnonKey)
   Minden lekérdezés organization_id-ra szűr; publikus olvasás RLS: aktív+ready. */
(function () {
  const cfg = window.VOM_CONFIG;
  if (!cfg || !cfg.organizationId) throw new Error("VOM_CONFIG.organizationId hiányzik");
  const org = cfg.organizationId, T = cfg.tables;
  const PRODUCT_COLS = "id,supplier,supplier_product_id,source_url,name,brand,description,image_url,image_urls,supplier_category,variant,supplier_price,supplier_currency,customer_price,customer_currency,eur_huf_rate,settlement_type,catalog_issue";
  // shop.html a category mezőt használja: supplier_category -> category normalizálás
  const isUnavailable = p => typeof p.catalog_issue === "string" && p.catalog_issue.startsWith("Beszállítónál nem elérhető");
  const normalize = p => ({ ...p, unavailable: isUnavailable(p), category: p.supplier_category || p.category || null,
    shop_categories: (p.shop_categories || []).map(y => y.category || y).filter(Boolean) });

  async function loadCategories(sb) {
    const { data, error } = await sb.from(T.categories)
      .select("slug,name,sort_order").eq("organization_id", org).eq("active", true).order("sort_order");
    if (error) throw error; return data || [];
  }
  async function loadProducts(sb, lite) {
    const all = [], page = 500;
    for (let from = 0; ; from += page) {
      const { data, error } = await sb.from(T.products)
        .select((lite?PRODUCT_COLS.replace("description,",""):PRODUCT_COLS) + ",shop_categories:" + T.productCategories + "(category:" + T.categories + "(slug,name))")
        .eq("organization_id", org).eq("active", true).eq("catalog_status", "ready")
        .order("name").range(from, from + page - 1);
      if (error) throw error; all.push(...(data || []));
      if (!data || data.length < page) break;
    }
    return all.map(normalize);
  }
  async function loadDescriptions(sb) {
    const all = [], page = 500;
    for (let from = 0; ; from += page) {
      const { data, error } = await sb.from(T.products).select("id,description")
        .eq("organization_id", org).eq("active", true).eq("catalog_status", "ready")
        .order("name").range(from, from + page - 1);
      if (error) throw error; all.push(...(data || []));
      if (!data || data.length < page) break;
    }
    return all;
  }
  async function loadRate(sb) {
    const { data, error } = await sb.from(T.exchangeRates)
      .select("mid_rate,rate_date").eq("base_currency", "EUR").eq("quote_currency", "HUF")
      .order("rate_date", { ascending: false }).limit(1);
    if (error) throw error; return (data && data[0]) || null;
  }
  async function loadProduct(sb, id) {
    const { data, error } = await sb.from(T.products).select(PRODUCT_COLS)
      .eq("organization_id", org).eq("id", id).eq("active", true).limit(1);
    if (error) throw error; return data && data[0] ? normalize(data[0]) : null;
  }
  async function submitReservation(sb, { name, email, phone, note, items, method, address }) {
    const { data, error } = await sb.rpc(cfg.submitRpc, {
      p_organization_id: org, p_customer_name: name, p_customer_email: email,
      p_customer_phone: phone, p_customer_note: note || null, p_items: items,
      p_fulfillment_method: method, p_delivery_address: method === "delivery" ? address : null });
    if (error) throw error; return data;
  }
  window.VOM_SHOP_ADAPTER = { loadCategories, loadProducts, loadDescriptions, loadRate, loadProduct, submitReservation, normalize, isUnavailable };
})();
