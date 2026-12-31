/* VOM statikus shop adapter SaaS DB-re.
   Használat: config után betölteni; sb = supabase.createClient(config.supabaseUrl, config.supabaseAnonKey)
   Minden lekérdezés organization_id-ra szűr; publikus olvasás RLS: aktív+ready. */
(function () {
  const cfg = window.VOM_CONFIG;
  if (!cfg || !cfg.organizationId) throw new Error("VOM_CONFIG.organizationId hiányzik");
  const org = cfg.organizationId, T = cfg.tables;
  const PRODUCT_COLS = "id,supplier,supplier_product_id,source_url,name,brand,description,image_url,image_urls,supplier_category,variant,supplier_price,supplier_currency,customer_price,customer_currency,eur_huf_rate,settlement_type,catalog_issue,created_at";
  // shop.html a category mezőt használja: supplier_category -> category normalizálás
  const isUnavailable = p => typeof p.catalog_issue === "string" && p.catalog_issue.startsWith("Beszállítónál nem elérhető");
  const normalize = p => ({ ...p, unavailable: isUnavailable(p), category: p.supplier_category || p.category || null,
    shop_categories: (p.shop_categories || []).map(y => y.category || y).filter(Boolean) });

  async function loadCategories(sb) {
    for (let attempt = 0; ; attempt++) {
      try {
        const { data, error } = await sb.from(T.categories)
          .select("slug,name,sort_order").eq("organization_id", org).eq("active", true).order("sort_order");
        if (error) throw error; return data || [];
      } catch (e) {
        if (attempt >= 1) throw e;
        await new Promise(r => setTimeout(r, 600));
      }
    }
  }
  // Oldalak párhuzamosan (4-esével), hibánál egyszer újrapróbálva:
  // soros lekérésnél minden oldal ~1,5 mp, így a katalógus 5+ mp-ig nem jelent meg.
  async function loadPaged(makeQuery) {
    const page = 500, batch = 4, all = [];
    async function fetchPage(from) {
      for (let attempt = 0; ; attempt++) {
        try {
          const { data, error } = await makeQuery().range(from, from + page - 1);
          if (error) throw error;
          return data || [];
        } catch (e) {
          if (attempt >= 1) throw e;
          await new Promise(r => setTimeout(r, 600));
        }
      }
    }
    for (let base = 0; ; base += page * batch) {
      const pages = await Promise.all(
        Array.from({ length: batch }, (_, i) => fetchPage(base + i * page)));
      let done = false;
      for (const rows of pages) {
        all.push(...rows);
        if (rows.length < page) { done = true; break; }
      }
      if (done) break;
    }
    return all;
  }
  async function loadProducts(sb, lite) {
    const cols = (lite ? PRODUCT_COLS.replace("description,", "") : PRODUCT_COLS)
      + ",shop_categories:" + T.productCategories + "(category:" + T.categories + "(slug,name))";
    const all = await loadPaged(() => sb.from(T.products).select(cols)
      .eq("organization_id", org).eq("active", true).eq("catalog_status", "ready")
      .order("name"));
    return all.map(normalize);
  }
  async function loadDescriptions(sb) {
    return loadPaged(() => sb.from(T.products).select("id,description")
      .eq("organization_id", org).eq("active", true).eq("catalog_status", "ready")
      .order("name"));
  }
  async function loadRate(sb) {
    // Árfolyamhiba ne blokkolja a terméklista megjelenését.
    try {
      const { data, error } = await sb.from(T.exchangeRates)
        .select("mid_rate,rate_date").eq("base_currency", "EUR").eq("quote_currency", "HUF")
        .order("rate_date", { ascending: false }).limit(1);
      if (error) throw error; return (data && data[0]) || null;
    } catch { return null; }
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
